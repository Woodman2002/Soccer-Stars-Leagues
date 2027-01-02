"""Controleer de geschreven tabellen rechtstreeks uit de afgesloten archieven."""
from pathlib import Path
import csv,gzip,json,statistics
from collections import Counter
root=Path(__file__).resolve().parent
def raw(name):
 data={}
 with gzip.open(root/(name+'.jsonl.gz'),'rt') as f:
  for line in f:
   q=json.loads(line)
   if 'game' in q:
    seed=q['first'];mode='los' if q['exhibition'] else 'loopbaan'
    continue
   assert seed==q['seed']
   for g in q['results']:
    tag=(mode,q['name'],seed,g['side'],g['first'])
    assert tag not in data
    data[tag]=g
 return data
old,new=raw('voor'),raw('na')
assert set(old)==set(new) and len(old)==768
old96,new96=raw('voor-96'),raw('na-96')
assert set(old96)==set(new96) and len(new96)==96
for k in new96:
 for data,control in ((old,old96),(new,new96)):
  assert all(data[k][f]==control[k][f] for f in ('teams','initial','trainer','side','first','score','motion'))
  for side in [0,1]:
   assert {f:x for f,x in data[k]['rows'][side].items() if f!='ms'}=={f:x for f,x in control[k]['rows'][side].items() if f!='ms'}
paren=json.loads((root/'paren.json').read_text())
for k in old:
 assert all(old[k][f]==new[k][f] for f in ('teams','initial','trainer','side','first'))
names=sorted({k[1] for k in old})
def count(data,mode=None,name=None):
 games=[g for k,g in data.items() if (not name or k[1]==name) and (not mode or k[0]==mode)]
 goals=[g['score'][0]-g['score'][1] for g in games]
 total=lambda f:sum(r[f] for g in games for r in g['rows'])
 out=dict(n=len(games),w=sum(d>0 for d in goals),g=goals.count(0),v=sum(d<0 for d in goals),saldo=round(statistics.mean(goals),4),laag=min(goals),hoog=max(goals))
 out.update({k:total(k) for k in ['shots','kick','attack','on','goal','own','miss','counter','waste','clear','success']})
 out['missedclear']=out['clear']-out['success']
 out['angle']=round(total('aim')/total('shots'),4)
 out['power']=round(total('power')/total('shots')*100,4)
 out['time']=round(statistics.median(sum(r['ms'] for r in g['rows']) for g in games),2)
 return out
with (root/'uitslagen16.csv').open(encoding='utf8',newline='') as f:
 cols=['uitgave','groep','duel',*count(old)]
 reader=csv.DictReader(f)
 assert reader.fieldnames==cols
 tab=list(reader)
 cursor=iter(tab)
 for mode in [None,'los','loopbaan']:
  for name in [None,*names]:
   for stamp,data in enumerate((old,new)):
    x=count(data,mode,name)
    row=dict(uitgave=['voor','na'][stamp],groep=mode or 'samen',duel=name or 'alle',**x)
    assert next(cursor)=={k:str(v) for k,v in row.items()}
    if mode and not name:
     assert x['time']==paren['modes'][mode]['times'][stamp]['median_ms_per_game']
    if not mode:print(name,stamp,'/'.join(str(x[k]) for k in ['w','g','v']),x['saldo'],x['laag'],x['hoog'])
 assert next(cursor,None) is None
def detail(title,data,kick):
 d=[t for g in data.values() for t in g['detail'] if kick or not t['kick']]
 n=lambda f:sum(bool(f(t)) for t in d)
 a=[len(d),n(lambda t:t['minimum']==.035),n(lambda t:t['minimum']<.1),n(lambda t:t['power']==.035),n(lambda t:t['power']<.1),n(lambda t:t['given']==.035),n(lambda t:t['given']<.1),n(lambda t:t['power']==1),n(lambda t:t['power']<.1 and t['given']<.1),min(t['power'] for t in d)]
 print(title,'totaal' if kick else 'veld',a)
 assert all(.035<=t[m]<=1 for t in d for m in ['minimum','power','given'])
 if not kick:
  print('Gunstige lijnen gepland, werkelijk, gebleven, verloren, gewonnen, >=.4 gemist',n(lambda t:t['exact']==1),n(lambda t:t['both']==1),n(lambda t:t['both']==1 and t['exact']==1),n(lambda t:t['both']!=1 and t['exact']==1),n(lambda t:t['both']==1 and t['exact']!=1),n(lambda t:t['both']!=1 and t['xg']>=400))
  print('Type korte plannen',Counter(t['type'] for t in d if t['power']<.1))
for title,data in [('voor96',old96),('na96',new96),('na768',new)]:
 for kick in [False,True]:detail(title,data,kick)
for stamp,data in enumerate((old,new)):
 grouped=Counter()
 for k,g in data.items():
  if g['rows'][0]['waste']+g['rows'][1]['waste']:print('Overgeslagen',stamp,k)
  samples=data[(k[0],k[1],k[2],0,0)]
  assert g['teams']==samples['teams'] and g['initial']==samples['initial'] and g['trainer']==samples['trainer']
  if k[3]==0 and k[4]==0:grouped[(k[0],k[1])]+=1
 assert len(grouped)==12 and set(grouped.values())=={16}
