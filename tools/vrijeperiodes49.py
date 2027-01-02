"""Koppel de vier onderzochte seizoenen opnieuw aan de bewaarde brongegevens.

Lees alleen vertrouwde lokale opnamen. Voor de controle van oude werkgevers
worden spelers in de jeugd en de buitenlandse groepen apart gehouden.
"""
import csv
import gzip
import json
import subprocess
import sys
from collections import Counter, defaultdict
from datetime import date, timedelta
from pathlib import Path


def world(sim):
    # The opening of season five is our observation boundary in both runs.
    code = """
const {build,w}=require('node:v8').deserialize(require('node:fs').readFileSync(process.argv[1]));
const retired={},leave=[],played=[],contracts=[];
const labels=new Set(['Contract ontbonden','Contract afgelopen','Einde contract','Jeugdopleiding verlaten','Jeugdopleiding onderbroken','Faillissement']);
function collect(id,a){
 for(const [year,day,event,club,value,terms]of a?.events||[]){
  if(labels.has(event))leave.push([id,year,day,event,club,value]);
  if(event==='Contract')contracts.push([id,year,day,club,value,terms]);
 }
 for(const [year,club,,,minutes]of a?.years||[])played.push([id,year,club,minutes]);
}
for(const t of Object.values(w.teams))for(const p of [...t.roster,...(t.intake14?.players||[])])collect(p.id,p.life20);
for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])collect(p.id,p.life20);
for(const p of w.free)collect(p.id,p.life20);
for(const row of w.globe20.retired){
 const id=row[0],a=JSON.parse(row[9]);
 retired[id]=[a.end26,a.endDay44];
 collect(id,a);
}
const years=w.history.map(h=>[h.year,!!h.aug16]);
console.log(JSON.stringify({build,year:w.year,seed:w.seed,day:w.day,years,retired,leave,played,contracts,tx:w.globe20.transfers}));
"""
    return json.loads(subprocess.check_output(['node','-e',code,sim/'after-4.v8']))


def contracts(original):
    # A proposal records full years. Late registrations can contain one
    # more season covering the short remainder of the current competition.
    wanted={(y,d,p,t) for y,d,p,_,o,t,*_ in original['tx'] if o=='free'}
    found={}
    for p,y,d,t,weekly,label in original['contracts']:
        key=(y,d,p,t)
        if key in wanted:
            assert key not in found and label.endswith(' jr')
            found[key]=(int(label.split()[-2]),round(weekly*1000))
    assert wanted==found.keys()
    return found


def calendar(y,d):
    return date(2025+y,7,5)+timedelta(days=d)


def study(sim,folder,original=None):
    with (folder/'aanbod.csv').open(encoding='utf-8-sig',newline='') as f:
        rows=list(csv.DictReader(f,delimiter=';'))
    original=original or world(sim)
    agreements=contracts(original)
    assert (original['year'],original['day'],original['seed'])==(5,0,23901)
    assert original['years']==[[y,False] for y in range(4,0,-1)]
    signed={}
    moved=defaultdict(list)
    for y,d,p,name,old,t,price,kind,rating in original['tx']:
        if old!='free':
            moved[y,p,old].append((d,t,kind))
            continue
        assert not price and (y,d,p,t) not in signed
        signed[y,d,p,t]=(name,rating)
    labels={'Contract afgelopen':'Contractafloop','Einde contract':'Extern afgelopen',
            'Jeugdopleiding verlaten':'Uit opleiding','Jeugdopleiding onderbroken':'Uit opleiding'}
    release={}
    for p,y,d,reason,o,fee in original['leave']:
        assert (p,y,d,o) not in release
        release[p,y,d,o]=(labels.get(reason,reason),round(fee*1000) if reason=='Contract ontbonden' else None)
    minutes=Counter()
    for p,y,t,n in original['played']:
        minutes[p,y,t]+=n
    groups=defaultdict(dict)
    free={}
    weekly=defaultdict(dict)
    opening={}
    closing={}
    countries={}
    def read(y,stage):
        with gzip.open(sim/f'season-{y}-{stage}.json.gz') as f:
            s=json.load(f)
        assert s['build']==original['build'] and s['year']==y and s['seed']==23901
        return s

    for y in range(1,6):
        w=read(y,'opening')
        assert w['day']==0
        free[y,0]={p['id']:p['rating'] for p in w['freeRegistration42']}
        for c,t in w['clubs'].items():
            countries.setdefault(c,t['country'])
            assert countries[c]==t['country']
            opening[y,c]={p['id']:p['rating'] for p in t['roster']}
        for key in ('academy42','external42'):
            for z in w[key]:
                status='academy' if key=='academy42' else 'externalAcademy' if z.get('young42') else 'external'
                groups[y,0,status,z['club']][z['id']]=z['rating']
        if y==5:
            break
        for stage in ('deadline','after-window','last-match'):
            s=read(y,stage)
            free[y,s['day']]={p:q for p,q,*_ in s['free']}
        year=read(y,'players')
        for z in year['rows']+year['external42']:
            if z['status']=='free':
                continue
            key=(y,172,z['status'],z['team'])
            assert (y,z['id']) not in closing
            closing[y,z['id']]=key
            groups[key][z['id']]=z['rating']
        # Only the named snapshots include complete registered squads.
        # A non-snapshot observation often has a null roster.
        with gzip.open(sim/f'continuity-{y}.jsonl.gz') as f:
            for line in f:
                rec=json.loads(line)
                if rec[21] is None or rec[2] not in ('day','opening'):
                    continue
                assert rec[0]==y
                key=(rec[1],int(rec[2]=='day'))
                team={r[0]:r[1] for r in rec[21]}
                assert len(team)==len(rec[21])
                weekly[y,rec[3]][key]=team

    samples={}
    def save(y,d,phase,section,club,roster):
        key=f'{y}/{d}/{phase}/{section}/{club}'
        samples.setdefault(key,roster)
        assert samples[key]==roster
        return key

    def start(y,section,c):
        roster=opening[y,c] if section=='active' else groups[y,0,section,c]
        return save(y,0,'opening',section,c,roster)

    def near(y,d,c,before):
        days=weekly[y,c]
        choices=[k for k in days if (k<(d,1))==before]
        day,end=(max if before else min)(choices)
        assert abs(day-d)<=7
        return save(y,day,'dag' if end else 'opening','active',c,days[day,end])

    periods=[]
    initial=free[1,0].copy()
    for a in rows:
        p,o,t,k=a['id'],a['old'],a['club'],a['source']
        y,d=int(a['opening']),int(a['release'])
        pre=k=='Voorcontract'
        old_before=old_after=dest=fee=contract=onward=None
        if k=='Startvoorraad':
            assert (y,d)==(1,0) and p in initial
            del initial[p]
        else:
            reason,fee=release.pop((p,y,d,o))
            assert reason==k or pre and reason in ('Contractafloop','Extern afgelopen')
            if d==172:
                key=closing[y,p]
                assert key[3]==o
                section=key[2]
                old_before=save(y,d,'slot',section,o,groups[key])
                old_after=start(y+1,section,o)
            else:
                assert reason in ('Faillissement','Contract ontbonden')
                old_before=near(y,d,o,True)
                old_after=near(y,d,o,False)
            assert p in samples[old_before]
            assert p not in samples[old_after]

        if t:
            stop=(int(a['year']),int(a['day']))
            ty,td=stop
            assert a['outcome']=='getekend'
            assert signed[ty,td,p,t]==(a['name'],int(a['level']))
            del signed[ty,td,p,t]
            contract=agreements[ty,td,p,t]
            assert contract[1]==float(a['salary'])
            if ty<=4 and not t.startswith('ext'):
                assert abs(float(a['minutes'])-minutes[p,ty,t])<=.000051
            if pre:
                assert stop==(y+1,0)
                dest=start(ty,'external' if t.startswith('ext') else 'active',t)
            elif t.startswith('ext'):
                dest=save(ty,172,'slot','external',t,groups[ty,172,'external',t])
            else:
                dest=near(ty,td,t,False)
            # Do not silently drop a genuine registration because the player
            # was sold or loaned out before the next team snapshot.
            if p not in samples[dest]:
                limit=int(dest.split('/')[1])
                onward=min(r for r in moved[ty,p,t] if td<=r[0]<=limit)
        elif a['outcome']=='gestopt':
            stop=tuple(original['retired'][p])
        else:
            assert a['outcome']=='nog vrij' and p in free[5,0]
            stop=(5,0)
        assert (y,d)<=stop<=(5,0)

        # A signing is evidence of quality on that day. Earlier free lists
        # take precedence. No future rating is copied backwards.
        first=None
        if not pre:
            for stamp,offer in free.items():
                if (y,d)<=stamp<=stop and p in offer:
                    first=(*stamp,'vrij',offer[p])
                    break
        if first is None:
            assert t
            first=(*stop,'aansluiting',int(a['level']))
        steps=days=None
        if not pre:
            steps=(stop[0]-y)*173+stop[1]-d
            days=(calendar(*stop)-calendar(y,d)).days
            if a['wait']:
                assert int(a['wait'])==steps
        periods.append(dict(player=p,release=[y,d],end=stop,steps=steps,days=days,
                            rating=first,previous=old_before,following=old_after,destination=dest,
                            exitFee=fee,contract=contract,onward=onward))
    assert not signed and not initial and not release
    data={'build':original['build'],'countries':countries,'periods':periods,'samples':samples}
    packed=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
    (folder/'vrijeperiodes.json.gz').write_bytes(gzip.compress(packed,mtime=0))
    print(original['build'],len(periods),len(samples),Counter(z['rating'][2] for z in periods))


if __name__=='__main__':
    study(*map(Path,sys.argv[1:]))
