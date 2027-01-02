"""Vergelijk de extra gebeurtenissen met de oorspronkelijke, anders gemeten eerste zomer van proef 257."""
import collections,gzip,json
from pathlib import Path
from kansen import analyse
root=Path('bewijs')
raw=json.loads((root/'v257.json').read_text())
ref=json.load(gzip.open(root/'v257-regulier.json.gz'))
checks=json.loads((root/'v257-waarborg.json').read_text())
assert ref['build']==checks['build']=='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
assert ref['seed']==23901==checks['seed']
assert [c['day']for c in checks['checks']]==[17,19,22,27]
assert all(c['expected']==c['world']for c in checks['checks'])
assert ref['opener']==checks['n']==len(raw['players'])
assert {p['id']:p['name']for p in raw['players']}=={p['id']:p['name']for p in ref['players']}
total,detail=analyse(raw,'v257')
original={p['id']:p for p in ref['players']if p['day']is not None}
assert set(original)=={p['id']for p in detail}
events={p['id']:p['events']for p in raw['players']}
mismatches=[];counts=collections.Counter()
for p in detail:
    q=original[p['id']];E=events[p['id']];active=p['links']
    def check(field,value):
        counts[field]+=1
        if q[field]!=value:mismatches.append(dict(player=p['naam'],field=field,stored=q[field],observed=value))
    for k,j in {'winner':'club','day':'tekendag','first':'eerste'}.items():check(k,p[j])
    for k,j in {'followers':'volger','beforeOffer':'eerderDanBod','beforeDecision':'eerderDanKeuze','terms':'onderzocht','revisited':'naEersteDag','proposals':'anderBod','simultaneous':'inLaatsteRonde','eligible':'geldig'}.items():check(k,active[j])
    check('trace',[dict(day=e['d'],club=e['c'],due=e.get('due'))for e in E if e['k']=='b'and e['held']])
    rounds=[(r['day'],r.get('winner'),[[x['club'],x['valid']]for x in r['bids']if x['owner']=='free'])for r in q['rounds']]
    observed=[(r['d'],r.get('c'),r['trials'])for r in E if r['k']=='r']
    if rounds!=observed:mismatches.append(dict(player=p['naam'],field='rounds',stored=rounds,observed=observed))
    counts['rounds']+=1
out=dict(total=total,velden=counts,afwijkingen=len(mismatches),verschil=mismatches)
(root/'v257-controle.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
print(json.dumps(total),sum(counts.values()),len(mismatches))
(root/'v257-detail.json.gz').write_bytes(gzip.compress(json.dumps(detail,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
assert not mismatches,[(x['player'],x['field'])for x in mismatches[:6]]
