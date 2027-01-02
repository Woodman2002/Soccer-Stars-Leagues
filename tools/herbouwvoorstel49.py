"""Controleer op de oorspronkelijke route het verschil tussen interesse,
een opgevraagde prijs, een bod en het ondertekende contract."""
from pathlib import Path
import gzip
import json
import sys
from collections import Counter
from herbouwboek49 import data,write


def amount(x):
    return round(x*1000) if x is not None else None


def inspect(src,report,out):
    base=data(report,'route')
    meta=base['choice']['meta']
    team=meta['id']
    targets={x['id']:x['name'] for x in base['choice']['choice']['listed']}
    traces=[]
    choices=[]
    for year in (meta['year'],meta['year']+1):
        register=data(src,f'season-{year}-opening')
        assert register['build']==meta['build'] and register['year']==year
        clubs=register['clubs']
        def club(k):
            return clubs[k]['name']if k in clubs else k
        first=year==meta['year']
        key='einde'if first else 'voorwedstrijd'
        path=next(x for x in base['rows']if x['kind']=='behoud'and x['stage']==key)
        ids=Counter(x[2]for x in path['tx'])
        players={**targets,**{x[2]:x[3]for x in path['tx']if ids[x[2]]>1}}
        tokens=tuple(b'"player":"'+k.encode()+b'"'for k in players)
        counter=Counter()
        with gzip.open(src/f'season-{year}-events.jsonl.gz')as f:
            for line in f:
                if not any(token in line for token in tokens):
                    continue
                x=json.loads(line)
                if x['year']!=year:
                    continue
                if not first and x['day']>=27:
                    break
                pid=x.get('player')
                if pid not in players:
                    continue
                event=x['event']
                counter[pid,event]+=1
                if event not in ['transfer-proposal','signed','negotiation','renewal']:
                    continue
                traces.append(dict(jaar=year,dag=x['day'],speler=players[pid],id=pid,stap=event,
                 werkgever=club(x.get('prior')or x.get('owner')),club=club(x.get('club')),rol=x.get('role'),
                 loon=amount(x.get('weekly')),getekend_voor=x.get('years'),tekengeld=amount(x.get('signing')),
                 transfersom=amount(x.get('fee'))if event=='transfer-proposal'else None,
                 afkoop_oud=amount(x.get('previousExit45')if event=='signed'else x.get('exit45')),
                 afkoop_nieuw=amount(x.get('buyout45')),akkoord=x.get('accepted'),
                 afwijzing=x.get('rejection'),toelichting=x.get('reason')))
        for pid,name in players.items():
            n=lambda event:counter[pid,event]
            choices.append(dict(jaar=year,id=pid,speler=name,tot_dag=172 if first else 26,
             prijs_opgevraagd=n('fee-opening'),onderhandeling=n('negotiation'),voorstel=n('transfer-proposal'),
             verlenging_besproken=n('renewal'),getekend=n('signed')))
    out.mkdir(parents=True,exist_ok=True)
    write(out,'markt',choices)
    write(out,'gesprekken',traces)


if __name__=='__main__':
    inspect(*map(Path,sys.argv[1:]))
