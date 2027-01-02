"""Herlees de dagelijkse toezichtswijzigingen tot en met de inschrijving."""
import csv
import gzip
import json
from pathlib import Path
import sys
from antwerp49 import entries, save


def supervision(src, season, team_ids):
    records={t:[] for t in team_ids}
    expect={t.encode('ascii') for t in team_ids}
    with gzip.open(src/f'continuity-{season}.jsonl.gz','rb') as f:
        for line in f:
            a,d,event,cid,*_=line.split(b',',4)
            if int(a[1:])!=season:
                continue
            if int(d)>17:
                break
            if cid[1:-1] in expect and event in (b'"opening"',b'"day"',b'"registration"'):
                records[cid[1:-1].decode('ascii')].append(json.loads(line))
    for t,steps in sorted(records.items()):
        first,last=entries(steps)
        assert last[10]<5 and {0,7,14}.issubset({r[1] for r in steps if r[2]=='day'})
        for r in steps:
            if r[1]==17 and r[2]=='day':
                continue
            yield dict(S=season,club=t,dag=r[1],moment=r[2],toezicht=r[8],
                fit=r[10],kas=round(r[4]*1000),spelers_open=round(r[5]*1000),
                trainer_open=round(r[6]*1000),failliet=int(bool(r[14])))


if __name__=='__main__':
    source,dest=map(Path,sys.argv[1:])
    with (dest/'clubs.csv').open(encoding='utf-8-sig',newline='') as f:
        short=[r for r in csv.DictReader(f,delimiter=';') if int(r['fit17'])<5]
    save(dest,'toezicht',[q for y in sorted(set(int(t['S']) for t in short))
                          for q in supervision(source,y,[r['club'] for r in short if int(r['S'])==y])])
