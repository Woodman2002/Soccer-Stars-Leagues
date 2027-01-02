"""Herhaalbare controle op uitvoer van xg-audit.mjs --standard.

Het spel ontvangt geen uitkomsten of bijstellingen uit deze controle.
"""
import json
from pathlib import Path
from argparse import ArgumentParser
from statistics import median
from math import sqrt

def split(rows,label,key):
    buckets={}
    for row in rows:
        k=key(row)
        buckets.setdefault(k,[]).append(row)
    for k in sorted(buckets,key=str):
        group=buckets[k]
        n=len(group)
        observed=sum(r['y'] for r in group)
        z=1.96
        p=observed/n
        mean=(p+z*z/(2*n))/(1+z*z/n)
        d=z*sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n)
        pred=sum(r['x'] for r in group)/1000
        shots=sum(r['shot'] for r in group) if 'shot' in group[0] else None
        print(f'{label} {k} | {n} | {shots if shots is not None else "–"} | {pred:.3f} | {observed} | {pred/n:.3f} | {max(0,mean-d):.3f}–{min(1,mean+d):.3f}')

def group(r):
    n=r['x']
    return 'nul' if n==0 else 'een' if n==1000 else str((n-1)//200+1)

def timing(rows,games):
    if not rows or 'newUs' not in rows[0]:return
    for k in ['oldUs','newUs']:
        group=sorted(sum(r[k] for r in g['rows'])/len(g['rows']) for g in games if g['rows'])
        print(k,'gemiddeld per beurt, mediaan / p95 / max van duelgemiddelden',
              sum(r[k] for r in rows)/len(rows),median(group),group[int(.95*len(group))],group[-1])
        q=sorted(r[k] for r in rows)
        print(k,'p50 / p95 / p99 / maximum',median(q),q[int(.95*len(q))],q[int(.99*len(q))],q[-1])

def analyse(path):
    with open(path) as f:
        meta=json.loads(next(f))
        games=[json.loads(line) for line in f]
    assert len(games)==meta['games']
    rows=[dict(r,game=g['id'],level=g['level'] or 'eigen trainer',move=i) for g in games for i,r in enumerate(g['rows'])]
    assert all(r['samples']==40 and 0<=r['x']<=1000 for r in rows)
    if meta['paired']:
        assert all(g['grades']['deltas']==[] and not g['grades']['star'] for g in games)
    print(path,meta)
    print('Groep | zetten | pogingen | som xG | goals | gem. xG | Wilson 95% goalfractie')
    split(rows,'geheel',lambda r:'alle')
    split(rows,'xG',group)
    split(rows,'horizontaal',lambda r:'laatste derde' if r['dist']<=280 else 'middelste derde' if r['dist']<=560 else 'eigen derde')
    split(rows,'waargenomen',lambda r:'band' if r['bank'] else 'meerdere contacten' if r['contact']>1 else 'overige')
    split(rows,'richtvermogen',lambda r:'<60' if r['precision']<60 else '60–79' if r['precision']<80 else '80+')
    split(rows,'trainer',lambda r:r['level'])
    split(rows,'kracht',lambda r:'maximum' if r['power']==1 else '98,5–100%' if r['power']>.985 else 'lager')
    split(rows,'keuze',lambda r:r['kind'] or 'onbekend')
    if 'shot' in rows[0]:
        split([r for r in rows if r['shot']],'alleen pogingen',group)
    for label,check in [
        ('goal bij nul',lambda r:r['x']==0 and r['y']),
        ('gemist bij één',lambda r:r['x']==1000 and not r['y']),
        ('gemist vanaf 0,80',lambda r:r['x']>=800 and not r['y']),
        ('oude 0,999 gemist',lambda r:r['old']==999 and not r['y']),
        ('oude 1,000 raak nieuwe onder 0,30',lambda r:r['old']==1000 and r['x']<300 and r['y'])]:
        items=[(r['game'],r['move'],r['x'],r['kind']) for r in rows if check(r)]
        print(label,len(items),items[:4])
    for key in ['x','old']:
        brier=sum((r[key]/1000-r['y'])**2 for r in rows)/len(rows)
        print(key,'Brier',round(brier,6))
    losses=[]
    for g in games:
        expected=[sum(r['x'] for r in g['rows'] if r['s']==s)/1000 for s in (0,1)]
        if (expected[0]-expected[1])*(g['score'][0]-g['score'][1])<0:losses.append((g['id'],expected,g['score']))
    print('Meer xG en verloren',len(losses),losses[:2])
    timing(rows,games)
if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('bronnen',nargs='+',type=Path)
    for path in args.parse_args().bronnen:analyse(path)
