"""Verbind de zoekwaarneming op een afzonderlijke ochtend met de echte jaarregistratie."""
from argparse import ArgumentParser
import csv
import json
from pathlib import Path
from buitenbalans49 import write, unique


def read(folder, table):
    with (folder/f'{table}.csv').open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def run(folder, days):
    employers=unique(read(folder,'werkgevers'), lambda row:(int(row['S']),row['werkgever']))
    sources=unique(read(folder,'bronnen'), lambda row:int(row['S']))
    registered=read(folder,'mutaties')
    result=[]
    for path in days:
        data=json.loads(path.read_text())
        year=data['jaar']
        assert data['dag']==0 and (data['worker'],str(data['seed']))==(sources[year]['worker'],sources[year]['startgetal'])
        teams=unique(data['clubs'],lambda t:t['id'])
        assert set(teams)=={t for y,t in employers if y==year}
        for team,t in sorted(teams.items()):
            assert (t['jaar'],t['dag'])==(year,0)
            offers=t['pogingen']
            free=[p for p in offers if p['via']=='vrij']
            assert len(free)==int(bool(t.get('ingediend'))) and len(free)<=1
            targets=[p for p in offers if p['via']=='werkgever']
            assert len(targets)+len(free)==len(offers)
            # Een tegenprijs kan tot een nieuw aanbod leiden. De eerste
            # reactie zegt nog niets over de uiteindelijke overeenkomst.
            counter=[p for p in targets if p.get('tegenbod') is not None]
            matches=[m for m in registered if int(m['S'])==year and m['naar']==team
                and any(p['id']==m['id'] for p in offers) and m['route'] in ('vrij','koop','huur')]
            result.append(dict(S=year,werkgever=team,actief=t['actief'],kas=t['kas'],ruimte=t.get('ruimte',''),
                status=t['status'],contacten=len(t['contacten']),opties=len(t['opties']),
                pogingen=len(offers),via_werkgever=len(targets),geen_bezwaar=sum(not p['afwijzing'] for p in targets),
                tegenprijs=len(counter),via_vrij=len(free),kandidaten=','.join(p['id'] for p in offers),
                ook_in_jaar=','.join(f"{r['id']}/{r['route']}/{r['dag']}" for r in matches)))
    unique(result, lambda row:(row['S'],row['werkgever']))
    write(folder,'zoeken',result)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('map',type=Path)
    args.add_argument('dagen',type=Path,nargs='+')
    opt=args.parse_args()
    run(opt.map, opt.dagen)
