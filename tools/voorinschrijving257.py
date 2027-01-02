"""Verlengingen voor een kwetsbare opening, ook bij clubs die hun selectie tijdig aanvulden."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json

from eerste10_257 import bron, WORKER
from betalingsvolgorde49 import records, export


def beslissingen(root,year,monitor):
    # De ontwikkelregels van het voorgaande jaar staan naast de besluiten van het nieuwe.
    rows=defaultdict(list)
    with gzip.open(root/f'season-{year}-events.jsonl.gz') as f:
        for line in f:
            if not any(k in line for k in (b'"event":"renewal"',b'"event":"signed"',b'"event":"retention"')):
                continue
            x=json.loads(line)
            if x['year']==year and (x['club'],x['player']) in monitor:
                rows[x['club'],x['player']].append(x)
    return rows


def run(root, register, out):
    clubs=records(register/'vergelijking','clubs')
    rows=[]
    for year in range(2,11):
        old=bron(root,year-1,'last-match')
        new=bron(root,year,'opening')
        weak={i for i in new if len(new[i]['roster'])<5}
        assert weak=={i for i in new if int(clubs[year,i]['fit_open'])<5}
        monitor={(i,p['id']) for i in weak for p in old[i]['roster']}
        events=beslissingen(root,year-1,monitor) if monitor else {}
        with gzip.open(root/f'season-{year}-players.json.gz') as f:
            report=json.load(f)
        assert report['build']==WORKER and report['seed']==23901 and report['year']==year
        retired={r[0] for r in report['retirements'] if r[2]==year-1}
        elsewhere={p['id']:t['name'] for t in new.values() for p in t['roster']}
        for i in sorted(weak):
            team=clubs[year,i]
            previous=clubs[year-1,i]
            assert team['club']==old[i]['name']==new[i]['name']
            start={p['id']:p for p in new[i]['roster']}
            for p in old[i]['roster']:
                key=p['id']
                history=events.get((i,key),[])
                ret=[x for x in history if x['event']=='retention']
                ren=[x for x in history if x['event']=='renewal']
                signed=[x for x in history if x['event']=='signed']
                moves=Counter(v['decision'] for x in ren for v in x['review']['variants44'])
                if key in retired:
                    assert key not in elsewhere
                line=dict(jaar=year,id=i,club=team['club'],eerder_gespeeld=previous['gespeeld'],
                          eerder_resultaat=previous['gewone_opbouw'],eerder_achterstand=previous['loon_slot'],
                          speler=key,naam=p['name'],leeftijd=p['age'],rating=p['rating'],
                          contract=p['contract'],gehuurd_van=p.get('owner',''),wens=p.get('request',''),
                          weekloon=round(1000*p['weekly']),laatste_grond=ret[-1].get('cause','') if ret else '',
                          onderzoeken=len(ren),varianten=sum(moves.values()),mogelijk=moves['possible'],
                          dekking_ontbreekt=moves['funding'],getekend=len(signed),
                          gebleven=int(key in start),gestopt=int(key in retired),
                          elders='' if key in start else elsewhere.get(key,''),spelers_open=len(start),
                          inzetbaar_17=team['fit17'],gemist=team['gemist'],failliet=team['boedel'])
                rows.append(line)
    out.mkdir(exist_ok=True,parents=True)
    export(out,'voorinschrijving',rows)
    for seen in [0,1]:
        selection=[r for r in rows if int(r['gemist'])==seen]
        left=[r for r in selection if not r['gebleven']]
        own=[r for r in left if not r['gehuurd_van']]
        print('gemist',seen,'clubjaren',len({(r['jaar'],r['id']) for r in selection}),
              'spelers',len(selection),'weg',len(left),'eigen',len(own))
        print(Counter((r['contract'],bool(r['onderzoeken']),bool(r['mogelijk']),bool(r['getekend'])) for r in own))
        print(Counter(r['laatste_grond'] for r in own).most_common(8))


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    for k in ('root','register','out'):
        args.add_argument(k,type=Path)
    run(**vars(args.parse_args()))
