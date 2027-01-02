"""Controleer en vat de gekoppelde reeksen van niveaureeks.mjs veld49 samen."""
import argparse
import collections
import gzip
import json
from pathlib import Path
from statistics import mean

def block(games):
    d=[x['score'][0]-x['score'][1] for x in games]
    return dict(n=len(games),win=sum(x>0 for x in d),draw=d.count(0),loss=sum(x<0 for x in d),
                diff=mean(d),range=[min(d),max(d)])

def team(games,i):
    totals=collections.Counter()
    for x in games:
        for k,v in x['rows'][i].items():
            if k!='ms':totals[k]+=v
    n=totals['shots']
    assert totals['kick']<=n and totals['success']<=totals['clear']<=n
    per_game={k:round(totals[k]/len(games),3) for k in ['attack','on','goal','own','miss','bank','counter','clear','success','subs','waste']}
    per_move={k:round(totals[k]/n,3) for k in ['sight','tactics','depth','tries','aim','power','reply']}
    return dict(rating=mean(mean(x['initial'][i]) for x in games),trainer=mean(x['trainer'][i] for x in games),
                actions=n,open_play=n-totals['kick'],moves_per_game=n/len(games),xg=totals['xg']/1000/len(games),
                ready_seconds=round(totals['ready']/120/n,3),per_game=per_game,per_move=per_move,
                conversion=[totals['success'],totals['clear']],totals=totals)

def report(source,count,*,games_by_key=None):
    records=collections.defaultdict(dict)
    headers=set()
    for path in source:
        op=gzip.open if path.suffix=='.gz' else open
        title=None
        with op(path,'rt') as f:
            for line in f:
                obj=json.loads(line)
                if 'mode' in obj:
                    assert obj['mode']=='veld49' and obj['largeAt']==400 and obj['amount']==1
                    title=obj
                    headers.add((title['game'],title['version'],json.dumps(title['cases'])))
                    continue
                assert title and isinstance(title['exhibition'],bool)
                tag='los' if title['exhibition'] else 'loopbaan'
                key=(tag,obj['name'])
                seed=obj['seed']
                assert seed==title['first'] and obj['name'] in {a[0] for a in title['cases']}
                assert seed not in records[key],(path,key,seed)
                r=obj['results']
                assert len(r)==4 and {(x['first'],x['side']) for x in r}=={(0,0),(1,0),(0,1),(1,1)}
                assert len({x['teams'] for x in r})==1
                for x in r:
                    assert all(x['score'][i]==x['rows'][i]['goal']+x['rows'][1-i]['own'] for i in [0,1])
                    if games_by_key is not None:
                        k=(tag,obj['name'],seed,x['side'],x['first'])
                        assert k not in games_by_key
                        games_by_key[k]=x
                records[key][seed]=r
    assert len(headers)==1,headers
    game,version,cases=headers.pop()
    assert set(records)=={(t,c[0]) for t in ('los','loopbaan') for c in json.loads(cases)}
    results={}
    for (mode,fixture),pairs in sorted(records.items()):
        assert sorted(pairs)==list(range(23901,23901+count)),(mode,fixture,sorted(pairs))
        games=[g for k in sorted(pairs) for g in pairs[k]]
        # Drop a whole starting world at a time, keeping both ends and both kickoffs together.
        omitted=[block([g for k,q in pairs.items() if k!=seed for g in q]) for seed in pairs]
        results.setdefault(mode,{})[fixture]=dict(**block(games),
            omit_one_diff=[min(x['diff'] for x in omitted),max(x['diff'] for x in omitted)],
            omit_one_wins=[min(x['win'] for x in omitted),max(x['win'] for x in omitted)],
            side=[block([x for x in games if x['side']==i]) for i in [0,1]],
            first=[block([x for x in games if x['first']==i]) for i in [0,1]],
            teams=[team(games,i) for i in [0,1]])
    return dict(worker=game,node=version,n_seeds=count,results=results)

if __name__=='__main__':
    arg=argparse.ArgumentParser()
    arg.add_argument('--seeds',type=int,default=16)
    arg.add_argument('input',nargs='+',type=Path)
    opt=arg.parse_args()
    print(json.dumps(report(opt.input,opt.seeds),ensure_ascii=False,indent=2))
