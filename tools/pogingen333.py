"""Herleid de versie en het laatste vastgelegde meetpunt van de metingen rond huur."""
from pathlib import Path
import gzip
import json
import csv
from collections import Counter
import sys


def main(work,target,*,partial=False):
    paths='doorloop nieuw huidig duur717-met duur717-zonder reeks volledig hoofd boeken zelfstandig selectie waarborg zonderdag actueel controlehuur definitief zondercontact slot336 slot337 zonder337 slot338 slot339 zonder339 slot340 slot341 slot342 slot343 zonder343 vrij717 vrij8921'.split()
    results=[]
    for name in paths:
        root=work/name
        checks=sorted((json.loads(p.read_text()) for p in root.glob('*-opslag.json')),key=lambda r:(r['year'],r['day'],r['finished']))
        if partial and not checks and not root.exists():
            print('Nog niet gestart',name)
            continue
        assert checks,name
        last=checks[-1]
        fields=('seed','build','ui','round','node','ingreep')
        signature={k:last.get(k) for k in fields}
        assert all(all(r.get(k)==signature[k] for k in fields) for r in checks)
        played=Counter()
        for row in checks:
            assert row['games']>=played[row['year']]
            played[row['year']]=row['games']
        reload=root/f"herlaad-{last['year']}.json"
        opening=''
        if reload.exists():
            status=json.loads(reload.read_text())
            assert status['valid'] and status['day']==0 and status['year']==last['year']
            assert all(status.get(k)==signature[k] for k in fields)
            opening=status['worldHash']
        results.append(dict(poging=name,**signature,jaar=last['year'],dag=last['day'],uitslagen=sum(played.values()),
                            meetpunten=len(checks),laatste_jaar_uitslagen=last['games'],laatste_jaar_hash=last['gameHash'],
                            laatste_opening=opening))
    for day in [19,27,41,55,69]:
        a,b=[json.loads((work/k/f'1-{day}-opslag.json').read_text()) for k in ['reeks','volledig']]
        assert a['gameHash']==b['gameHash']
        a,b=[json.load(gzip.open(work/k/f'1-{day}.json.gz')) for k in ['reeks','volledig']]
        assert all(a.get(k)==b.get(k) for k in a.keys()|b.keys() if k not in ('ui','opstellingen','build'))
    with target.open('w') as f:
        writer=csv.DictWriter(f,fieldnames=results[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(results)
    for r in results:print(r['poging'],r['jaar'],r['dag'],r['uitslagen'])


if __name__=='__main__':
    args=sys.argv[1:]
    partial=args[-1:]==['--tussenstand']
    main(*map(Path,args[:-1] if partial else args),partial=partial)
