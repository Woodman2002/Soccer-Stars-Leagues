"""Kleine onafhankelijke controle op berekening en aansluiting van de dossiers."""
from fractions import Fraction
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/markt'


def read(name):
    return json.loads((root/(name+'.json')).read_text())


routes = read('vrijeverkoop121')
invoices = read('vrijetermijnen121')
vega = read('vega49')
assert routes['bron']==invoices['build']==vega['bron']!=vega['nu']
assert [r[0] for r in routes['per_jaar']]==list(range(1,11))
assert [sum(group) for group in zip(*routes['per_jaar'])][1:]==[84,52,19]
items = routes['dossiers']
assert len(items)==len({(r['jaar'],r['id']) for r in items})==19
assert sum(r['van'] is None and bool(r['opleiding']) for r in items)==10
assert sum(r['vrij']['afkoop']==r['som'] for r in items)==12
assert sum(r['koper_in_beeld']<=r['vrij']['tekent'] for r in items)==1
assert sum(r['koop']['route']=='internationaal' for r in items)==1

# Count each elapsed day against the actual duration of its pay week.
dates = [int(i*172/52+.5) for i in range(53)]
elapsed = [Fraction(0)]
for start,end in zip(dates,dates[1:]):
    for day in range(start,end):
        elapsed.append(elapsed[-1]+Fraction(1,end-start))
assert elapsed[-1]==52
total = Fraction(0)
for x in items:
    a,b = x['vrij'],x['koop']
    assert 0<=a['bod']<=a['tekent']<=b['bod']<=b['tekent']<=26 and a['club']!=b['club']
    assert a['schatting']>0 and b['schatting']>0
    assert a['kennis']>0 and (b['kennis'] or b['route']=='internationaal')
    wage = a['loon']*(elapsed[b['tekent']]-elapsed[a['tekent']])
    future = b['loon']*(52*b['jaren']-elapsed[b['tekent']])
    margin = x['som']-a['tekengeld']-wage
    total += margin
    assert abs(float(wage)-x['loon_tot_vertrek'])<.0051
    assert abs(float(margin)-x['netto'])<.0051
    assert abs(float(wage+a['tekengeld']+b['tekengeld'])-x['speler'])<.0051
    assert abs(float(future+b['tekengeld']+x['som'])-x['koper'])<.0051
assert round(float(total),2)==44843110.17
assert sum(x['som'] for x in items)==46607000
assert [x['termijn'] for x in items if x['termijn']]==[5000]
assert [x['voorwaardelijk'] for x in items if x['voorwaardelijk']]==[181000]
assert [(x['naam'],x['winstaandeel']) for x in items if x['winstaandeel']]==[('Danny Johnson',20)]
assert [(x['kas'],x['termijn']) for x in invoices['verschil']]==[(5000,5000),(-5000,-5000),(0,0),(0,0)]
earlier = read('vijfroutes')
assert len(earlier)==5 and [x['id'] for x in earlier]==[x['id'] for x in items[:5]]
for x,r in zip(items,earlier):
    for stage in ['vrij','koop']:
        for k in ('club','schatting','loon','rol','tekengeld','jaren'):
            assert x[stage][k]==r[stage][k]
        assert [x[stage]['bod'],x[stage]['tekent']]==[r[stage]['dag_bod'],r[stage]['dag_komst']]
        assert r[stage]['akkoord'] and not r[stage]['een_euro']
    assert [x['som'],x['netto'],x['koper']]==[r['som'],r['netto'],r['koper_vast']]

short = min(items,key=lambda x:x['koop']['tekent']-x['vrij']['tekent'])
req = vega['aanvraag']
assert short['id']==req['id'] and short['vrij']['aanvraag']==[req['year'],req['day']]
assert len(vega['tests'])==len(vega['transfers'])==2
for i,k in enumerate(['vrij','koop']):
    q,step,move = vega['tests'][i],short[k],vega['transfers'][i]
    assert [q['dag'],q['club'],round(q['loon']*1000),q['teken']*1000]==[step['bod'],step['club'],step['eerste_loon'],step['tekengeld']]
    assert [move[0],move[1],move[2],move[5],move[6]]==[short['jaar'],step['tekent'],short['id'],step['club'],q['som']]
    assert q['som']*1000==(short['som'] if i else 0)
    for version in ('oud','nu'):
        test = q[version]
        assert test['ondergrens_boven_euro'] and not test['een_euro']
        assert test['akkoord'] and test['geldig']
print('19 dossiers. Twee besluiten per speler, 5 eerdere controles en 2 facturen bevestigd.')
