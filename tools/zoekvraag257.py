"""Koppel de voorcontractbiedingen uit de eerste historische carrière aan de toenmalige selectie."""
import gzip,json,sys,csv
from io import StringIO
from pathlib import Path
from collections import Counter
base=Path(sys.argv[1])/'sim-23901-20'
def raw(path,year=1):
    with gzip.open(base/(path+'.json.gz'))as f:data=json.load(f)
    assert data['build']=='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f' and data['year']==year and data['seed']==23901
    return data

def load(s,year=1):
    return raw(f'season-{year}-{s}',year)['clubs']

retired={r[0]for r in raw('season-2-players',2)['retirements']}
checkpoints={}
fit={}
for d in (84,98,112,126,140,154,164):
    data=raw(f'wacht-1-{d}')
    assert data['day']==d
    fit[d]={x['id']:{p[0]for p in x['contracts'] if not p[3]and not p[4]}for x in data['clubs']}
    checkpoints[d]={x['id']:{p[0] for p in x['contracts']}for x in data['clubs']}

first=load('opening')
last=load('opening',2)
after=load('after-window')
endname={p['id']:p['name'] for t in last.values() for p in t['roster']}
squadAt={k:0 for k in first}
hold={}
names={k:t['name']for k,t in first.items()}
# A prospect can have signed after the first opening, so also try year two.
pnames={p['id']:p['name'] for t in first.values() for p in t['roster']}
roster={k:[[p['id'],p['rating'],p.get('owner')or k,p.get('weekly'),p['contract']]for p in t['roster']]for k,t in first.items()}
ledger,events={},[]
with gzip.open(base/'season-1-events.jsonl.gz')as stream:
    for m in stream:
        if b'"squad":' not in m and b'"pre-offer"'not in m and b'"pre-decision"'not in m:continue
        row=json.loads(m)
        if row.get('year')!=1:continue
        d,k,kind=row['day'],row.get('club'),row['event']
        if 'squad'in row and k in roster:
            roster[k]=row['squad']
            squadAt[k]=d
            if d<=27:hold[k]=[p[0]for p in row['squad']]
            continue
        i=row.get('player')
        if not (27<=d<164):continue
        if kind=='pre-offer' and row.get('submitted') and k in roster:
            group=roster[k]
            event=dict(day=d,id=k,club=names[k],player=i,name=pnames.get(i)or endname.get(i),source=row['prior'],owner=names.get(row['prior']),
                role=row['role'],years=row['years'],weekly=round(row['weekly']*1000),signing=round(row['signing']*1000),
                count=len(group),loans=sum(p[2]!=k for p in group),expiring=sum(p[2]==k and p[4]==1 for p in group),
                squad_start=squadAt[k],squad=group,decision=None,won=False,retired=i in retired)
            events.append(event)
            ledger[k,i]=event
        if kind=='pre-decision':
            for b in row.get('offers',[]):
                e=ledger.get((b[0],i))
                if e is not None and e['decision'] is None:
                    e.update(decision=d,won=row.get('winner')==b[0])

same=sum(set(hold.get(k,[p['id']for p in t['roster']]))=={p['id']for p in after[k]['roster']}for k,t in first.items())
assert same==len(first)==272
for e in events:
    d,k=e['day'],e['id']
    e['season2']=any(p['id']==e['player'] for p in last[k]['roster'])
    assert e['decision'] is not None
    ids=[p[0] for p in e.pop('squad')]
    assert len(set(ids))==e['count'] and d>=84
    prior=max(x for x in checkpoints if x<=d)
    post=min(x for x in checkpoints if x>d)
    before=checkpoints[prior].get(k)
    after=checkpoints[post].get(k)
    e.update(before=prior,after=post,count_before=len(before) if before else None,
             count_after=len(after) if after else None,
             common=len(before&after&set(ids)) if before and after else None,
             ready_before=len(fit[prior][k]) if before else None,
             ready_after=len(fit[post][k]) if after else None,
             exact=bool(before and after and before==after==set(ids)),group=' '.join(ids))
print('compared',sum(e['common'] is not None for e in events))
print('both',Counter((r['exact'],r['won'],r['season2'])for r in events if (r['common']or 0)>=10))
print('all',len(events),'distinct',len({(x['id'],x['player'])for x in events}))
print('broad',Counter((r['decision']is not None,r['won'],r['season2'])for r in events if r['count']>=10))
print('rest',Counter((r['decision']is not None,r['won'],r['season2'])for r in events if r['count']<10))
assert len(events)==231
print('bids, same names and at least ten available twice',Counter(r['won']for r in events
      if r['exact'] and min(r['ready_before'],r['ready_after'])>=10))
buf=StringIO()
writer=csv.DictWriter(buf,fieldnames=events[0],lineterminator='\n')
writer.writeheader()
writer.writerows(events)
if len(sys.argv)>2:Path(sys.argv[2]).write_bytes(gzip.compress(buf.getvalue().encode(),mtime=0))

