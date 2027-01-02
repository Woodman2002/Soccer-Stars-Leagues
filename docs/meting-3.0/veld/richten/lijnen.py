"""Herbereken de uitkomsten van de reeds gemeten risicoparen."""
import json,collections,csv
from pathlib import Path
src=Path(__file__).parent
header,*items=[json.loads(line) for line in (src/'lijnen.jsonl').read_text().splitlines()]
n=header['N']
totals={x['id']:x for x in items if 'total' in x}
pos=collections.defaultdict(list)
start=header['first']
planned={f'{seed}/{l}/{r}/{side}/{kick}' for seed in range(start,start+header['count']) for l,r in header['cases'] for side in range(2) for kick in range(2)}
assert set(totals)==planned
assert len(totals)==sum('total' in x for x in items)
pairs=[x for x in items if 'n' in x]
for x in pairs:
    assert x['id'] in totals
    current=totals[x['id']]
    assert current['baseline']==x['baseline']
    for k in ['withRisk','withoutRisk']:
        assert 0<=x[k]['goals']+x[k]['own']<=n
    pos[x['id']].append(x)
assert len(pairs)==len({(x['id'],x['n']) for x in pairs})
for rid,game in totals.items():
    assert len(pos[rid])==game['different']<=game['total']
    seed,left,right,side,starts=rid.split('/')
    assert (int(seed)-start+int(side)+int(starts))%2==int(not game['baseline'])
    assert len({x['board'] for x in pos[rid]})==len(pos[rid])
blocks=collections.Counter()
for rid,game in totals.items():
    seed,left,right,side,starts=rid.split('/')
    blocks[(game['baseline'],int(side)^int(starts))]+=1
print('Voortzetting en absolute aftrap',blocks)
assert len(set(blocks.values()))==1
def summarize(label,keep):
    n_games=sum(keep(k) for k in totals)
    n_moves=sum(g['total'] for k,g in totals.items() if keep(k))
    p=[g for g in pairs if keep(g['id'])]
    delta=lambda x,k:x['withRisk'][k]-x['withoutRisk'][k]
    out=dict(deel=label,duels=n_games,zonder_aftrap=n_moves,gewijzigd=len(p))
    for k in ['goals','own','exact','played']:
        out['met_'+k]=sum(x['withRisk'][k] for x in p)
        out['zonder_'+k]=sum(x['withoutRisk'][k] for x in p)
    changes=[delta(x,'goals')-delta(x,'own') for x in p]
    out.update(positief=sum(d>0 for d in changes),gelijk=changes.count(0),negatief=sum(d<0 for d in changes))
    out['saldo_per_wijziging']=round(sum(changes)/(len(p)*n),6)
    out['saldo_per_keuze']=round(sum(changes)/(n_moves*n),6)
    return out
out=[summarize('alle',lambda k:True)]
for seed in range(start,start+header['count']):out.append(summarize(str(seed),lambda k:k.startswith(str(seed)+'/')))
for left,right in header['cases']:out.append(summarize(left+'/'+right,lambda k:('/'+left+'/'+right+'/') in k))
for active in (True,False):out.append(summarize('vervolg met' if active else 'vervolg zonder',lambda k:totals[k]['baseline']==active))
with open(src/'lijnen.csv','w',encoding='utf-8',newline='') as stream:
    writer=csv.DictWriter(stream,fieldnames=out[0].keys(),lineterminator=chr(10));writer.writeheader();writer.writerows(out)
for row in out:print(row['deel'],row['gewijzigd'],row['saldo_per_wijziging'],row['saldo_per_keuze'])
print('Met keuze overslaan',sum(any(q[k].get('skip') for k in ('withRisk','withoutRisk')) for q in pairs))
print('Verschillende bordhashes',len({q['board'] for q in pairs}))
print('Gelijke richting en speler, verschillende kracht',sum(all(q['withRisk'].get(k)==q['withoutRisk'].get(k) for k in ('slot','angle')) for q in pairs))
