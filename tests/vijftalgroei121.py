"""Herbereken de eerste onder-55-groep uit individuele spelers en toets alle groepen."""
from collections import Counter
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
data = json.loads((root/'vijftalgroei121.json').read_text())
market = json.loads((root/'vrijeverkoop121.json').read_text())
assert data['bron']==market['bron']
total = data['alle']
assert [total['mogelijk'],total['meetbaar']]==[2720,2637]
for key in ('mogelijk','meetbaar','gestegen','gedaald','wissels','ook_gebleven','duurder','duurder_zonder_stijging'):
    assert total[key]==sum(z[key] for z in data['per_jaar'])
for group in [total,data['eerste'],data['laag'],data['laag_vijf_jaar'],data['groei'],*data['per_jaar'],*data['andere_volgorde'].values()]:
    counts = group['bronnen']
    assert sum(x['plaatsen'] for x in counts.values())==group['meetbaar']*5
    assert group['wissels']==group['meetbaar']*5-counts['blijver']['plaatsen']
    assert abs(sum(x['gemiddeld'] for x in counts.values())-group['groei'])<.00005
    for route,x in group['zonder'].items():
        assert x['sterkere_vijf']+x['zelfde_vijfsterkte']==x['volledig']<=x['clubjaren']<=x['spelers']
        assert x['jaarwinst_weg']<=min(x['sterkere_vijf'],x['jaarwinst'])
        assert counts[route]['plaatsen']<=x['spelers']
for name in ('eerste','alle'):
    for key in ('meetbaar','gestegen','gedaald','groei','duurder','zonder'):
        assert data[name][key]==data['andere_volgorde'][name][key]
small = data['eerste_clubs']
assert data['lage_start']==len(small)==len({r['club'] for r in small})==38
placed = Counter()
for r in small+data['grootste']:
    stayed,lost,new = r['behouden'],r['buiten_vijf'],r['nieuw']
    assert len(stayed)+len(lost)==5 and len(lost)==len(new)==r['verdrongen']
    assert len({p[0] for p in stayed+lost+new})==5+len(lost)
    assert round(r['start']*5)==sum(p[1] for p in stayed+lost)
    assert round(r['eind']*5)==sum(p[2] for p in stayed)+sum(p[3] for p in new)
    assert r['verschil']==round(r['eind']-r['start'],1)
    assert r['gebleven']==sum(p[2] for p in lost)
    assert set(r['weekloon_reserves'])=={p[0] for p in lost if p[2]}
    assert set(r['koopsommen'])=={p[0] for p in new if p[2]=='koop'}
    for k,g in r['bijdrage'].items():
        if k=='blijver':
            result=sum(q-old for _,old,q in stayed)
        else:
            result=sum(q-sum(p[1] for p in lost)/len(lost) for _,_,kind,q,_ in new if kind==k)
        assert abs(g-result/5)<.0000051
    if r in small:
        assert r['jaar']==1 and r['start']<55
        assert set(r['minuten'])=={p[0] for p in new}
        assert set(r['minuten_reserves'])==set(r['weekloon_reserves'])
        placed.update(p[2] for p in new)
        placed['blijver']+=len(stayed)
assert sum(x['verdrongen'] for x in small)==63
assert sum(x['gebleven'] for x in small)==47
assert sum(x['jaarloon'][1]>x['jaarloon'][0] for x in small)==32
assert sum(m>0 for x in small for m in x['minuten'].values())==61
assert sum(m>0 for x in small for m in x['minuten_reserves'].values())==22
assert sum(sum(x['weekloon_reserves'].values()) for x in small)==21670
assert sum(sum(x['koopsommen'].values()) for x in small)==2811000
assert all(placed[k]==x['plaatsen'] for k,x in data['eerste']['bronnen'].items())
assert [r['naam'] for r in market['dossiers']]==[r['naam'] for r in data['doorverkopen']]
assert sum(r['beste_vijf'] is True for r in data['doorverkopen'])==2
print('2.637 vergelijkingen van twee volledige vijftallen. 38 clubs na seizoen één per plaats gecontroleerd.')
