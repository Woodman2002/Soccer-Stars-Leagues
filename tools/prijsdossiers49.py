"""Vergelijk de vijf historische doorverkopen met beslissingen uit de actuele programmaversie."""
import json
from argparse import ArgumentParser
from pathlib import Path
from snelleroutes49 import load, single

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
args=ArgumentParser(description=__doc__)
for field in ('dossiers','meting','doel'):
    args.add_argument(field,type=Path)
opt=args.parse_args()
archive=json.loads((root/'vijfroutes.json').read_text())
measured=json.loads(opt.dossiers.read_text())
assert len(archive)==len(measured)==5

def opening(data,p):
    return [dict(club=o['club'],dag=o['day'],loon=round(1000*o['wage']),tekengeld=1000*o['signing'],rol=o['role'],duur=o['years'])
            for o in data['bids'] if o['player']==p and not o.get('owner') and o['held']]

def check(before,after):
    # De historische transacties komen opnieuw uit de periodebestanden.
    # Alleen de tweede afweging op de gekopieerde stand mag verschillen.
    same=lambda row:{k:v for k,v in row.items() if not k.startswith('andere_') and k!='vergelijking'}
    assert same(before)==same(after)
    for k in ['vrij','koop']:
        assert after[k]['akkoord'] and not after[k]['een_euro']
    p=after['id']
    y=after['jaar']
    first=load(opt.meting,y,0,p)
    second=load(opt.meting,y,after['andere_start'],p)
    assert first['build']==second['build']==after['vergelijking']
    assert not first['original'] and not second['original']
    sign=first['signs']
    bids=opening(first,p)
    joined=None
    if sign:
        arrival=sign[0]
        if arrival['before'].get('seller')=='free' or any(b['club']==arrival['club'] for b in bids):
            assert arrival['paidDemand'] and arrival['accepted']
            matched=single(x for x in bids if x['club']==arrival['club'] and x['loon']==round(1000*arrival['weekly']) and x['tekengeld']==round(1000*arrival['signing']))
            joined=dict(**matched,komst=arrival['day'],afkoop=round(1000*arrival['terms'].get('buyout',0)))
    target=after['koop']['club']
    limit=after['koop']['dag_komst']
    buyer=[dict(dag=day['day'],type=x[7],speler=x[3],van=x[4],bedrag=1000*x[6])
           for day in second['closing'] if day['day']<=limit for x in day['tx'] if x[5]==target]
    proposals=[dict(dag=x['day'],prijs=1000*x['fee'],loon=round(1000*x['wage']),tekengeld=1000*x['signing'])
               for x in second['bids'] if x['player']==p and x['club']==target and x['held']]
    prices=[dict(dag=x['day'],schatting=x['estimate'],vraag=1000*x['ask'],overweging=1000*x['fee'])
            for x in second['prices'] if x['club']==target]
    return dict(naam=after['naam'],id=p,jaar=y,vrije_biedingen=bids,vrije_komst=joined,start_vergelijking=second['before'],
        laatste_dag=limit,beoogde_koper=target,prijsverkenning=prices,bod_koper=proposals,
        beoordeling=after['andere_beoordeling'],transacties_koper=buyer,club_na_vergelijking=after['andere_club'])

rows=[check(a,b) for a,b in zip(archive,measured,strict=True)]
out=dict(bron=archive[0]['bron'],vergelijking=measured[0]['vergelijking'],dossiers=rows)
assert all(a['bron']==out['bron'] and a['vergelijking']==out['vergelijking'] for a in measured)
opt.doel.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print('Tien oorspronkelijke handtekeningen en vijf onafhankelijke vergelijkingen nagerekend.')
