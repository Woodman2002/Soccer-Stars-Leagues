"""Vergelijk spelers zonder transfersom op de eerste dag na de zomerperiode."""
import csv,gzip,json,re,sys
import vrijeperiodes49
from pathlib import Path
from statistics import mean
from collections import Counter,defaultdict

def number(s):return float(s.replace(',','.')) if s else None
def rating(group):
    return round(mean(sorted((p['rating'] for p in group),reverse=True)[:5]),1)if len(group)>=5 else None

def study(sim,book,out):
    def read(name):
        with (book/(name+'.csv')).open(encoding='utf-8-sig',newline='')as f:return list(csv.DictReader(f,delimiter=';'))
    def state(year,stage):
        with gzip.open(sim/f'season-{year}-{stage}.json.gz')as f:return json.load(f)
    out.mkdir(exist_ok=True,parents=True)
    opens={y:state(y,'opening')for y in range(1,6)}
    july={y:state(y,'deadline') for y in range(1,5)}
    last={y:state(y,'last-match')for y in range(1,5)}
    assert len({s['build']for s in [*opens.values(),*july.values(),*last.values()]})==1
    original=vrijeperiodes49.world(sim)
    assert original['build']==opens[1]['build']
    agreements=vrijeperiodes49.contracts(original)
    samples={}
    for y in opens:
        for stage,series in [('opening',opens),('deadline',july),('last-match',last)]:
            if y not in series:continue
            w=series[y]
            # Save the roster evidence before any ranking or filtering.
            samples[f'{y}-{stage}']={'build':w['build'],'day':w['day'],'clubs':{
                k:[t['annualCapacity'],t['division'],[[p['id'],p['rating']]for p in t['roster']]]
                for k,t in w['clubs'].items()}}
    snapshot=json.dumps(samples,ensure_ascii=False,separators=(',',':')).encode()
    (out/'selecties.json.gz').write_bytes(gzip.compress(snapshot,mtime=0))
    assert all(v['day']==27 for v in july.values())
    start={(y,k):t for y,s in opens.items()for k,t in s['clubs'].items()}
    finish={(y,k):t for y,s in july.items()for k,t in s['clubs'].items()}
    budget={(y,k):round(t['annualCapacity']*1000)for (y,k),t in start.items()}
    lower={y:set(k for k in opens[y]['clubs'] if budget[y,k]<=sorted(budget[y,c] for c in opens[y]['clubs'])[67]) for y in opens}
    tx={(int(a['seizoen']),int(a['dag']),a['speler'],a['naar']):a for a in read('markt43-transacties')if a['route']in ('vrij','voorcontract')}
    free=read('markt43-vrijgave')
    def key(r):return int(r['seizoen']),int(r['dag']),r['speler'],r['winnaar'],r['route']
    bids=defaultdict(dict)
    for r in read('markt43-bieders'):
        if r['route'] in ('vrij','voorcontract'):
            assert r['bieder'] not in bids[key(r)]
            bids[key(r)][r['bieder']]=r
    decisions={}
    for r in read('markt44-besluit'):
        if r['route']=='vrij' and r['winnaar']:
            assert key(r) not in decisions
            decisions[key(r)]=r
    rivals=[]
    def chosen(y,d,p,t,mode,s):
        # The bidder log lists submitted packages. A live decision can also
        # be immediate, or the club may no longer be able to pay at settlement.
        k=(y,d,p,t,mode)
        offers=bids[k]
        accepted={}
        if mode=='vrij':
            r=decisions[k]
            submitted,valid=int(r['bieders']),int(r['geldig'])
            for bidder,day in re.findall(r'([a-zA-Z0-9]+) d([0-9]+|[?])',r['gelijktijdig_geldig']):
                accepted[bidder]=int(day) if day!='?' else None
            assert len(accepted)==valid and t in accepted,k
            if not offers:
                assert submitted==valid==1
                # With no tender row, use the agreed years in the contract.
                # The registration may include the current partial season.
                years,weekly=agreements[y,d,p,t]
                assert weekly==number(s['weekloon'])
                offers={t:{**s,'jaren':years}}
        else:
            assert t in offers,k
            submitted,valid=int(offers[t]['bieders']),int(offers[t]['geldige_voorstellen'])
        assert 1<=valid<=submitted==len(offers),k
        stamp=(y+1,0) if mode=='voorcontract' else (y,d)
        assert agreements[stamp[0],stamp[1],p,t]==(int(offers[t]['jaren']),number(offers[t]['weekloon'])),k
        for bidder,a in offers.items():
            active=bidder in accepted if mode=='vrij' else True if bidder==t or valid==submitted else None
            rivals.append(dict(year=y,day=d,route=mode,id=p,name=s['naam'],winner=t,bidder=bidder,
                club=start[y,bidder]['name'] if (y,bidder) in start else a.get('naam_club',s['nieuwe_werkgever']),
                small=bidder in lower[y] if (y,bidder)in start else None,valid=active,sent=accepted.get(bidder),
                weekly=number(a['weekloon']),bonus=number(a['tekengeld']),role=a['rol'],
                years=a['jaren']))
        return submitted-1,valid-1
    pre={(int(x['eindseizoen']),x['speler'],x['naar']):int(x['dag']) for x in read('markt44-voorcontract')if x['afloop']=='registered'}
    remaining={p['id']:p['rating']for p in opens[5]['freeRegistration42']}
    records=[];summer=defaultdict(list)
    for a in free:
        p,o,t,k=a['speler'],a['van'],a['naar'],a['bron']
        y,d=int(a['seizoen']),int(a['dag'])
        year,day=(int(a['tekent_seizoen']),int(a['tekent_dag']))if t else (5,0)
        s=tx.pop((year,day,p,t))if t else {}
        deal=k=='Voorcontract'
        mode='voorcontract' if deal else 'vrij'
        if t:assert s['route']==mode and s['naam']==a['naam'] and number(s['som'])==0
        decision=pre[year,p,t]if deal else day
        submitted,active=chosen(year-int(deal),decision,p,t,mode,s)if t else (None,None)
        old=last[y]['clubs'].get(o) if d==172 and y in last else None
        new=finish.get((year,t)) if day<=26 else None
        future=finish.get((y+1,o)) if old else None
        hold=lambda club:next((z for z in club['roster']if z['id']==p),None)if club else None
        prev=hold(old)
        other=hold(new)
        after=[z for z in new['roster']if z['id']!=p] if other else []
        original=rating(new['roster']) if other else None
        without=rating(after)
        plus=round(original-without,1) if original is not None and without is not None else None
        age=(year-y)*173+day-d if not deal and a['status']!='gestopt' else None
        assert age is None or age>=0
        row=dict(id=p,name=a['naam'],source=k,opening=y,release=d,outcome=a['status'],old=o,fromName=a['vorige_werkgever'],
                 oldLevel=prev['rating']if prev else None,oldFive=rating(old['roster'])if prev else None,
                 successors=rating(future['roster'])if future and prev else None,
                 newCount=sum(z['id']not in {b['id']for b in old['roster']}for z in future['roster'])if future and prev else None,
                 wait=age,year=year if t else None,day=day if t else None,decision=decision if t else None,
                 club=t,to=a['nieuwe_werkgever'],level=int(s['rating'])if t else remaining.get(p),salary=number(a['weekloon']),
                 bonus=number(a['tekengeld']),package=number(s.get('pakket_euro')),submitted=submitted,competitors=active,
                 small=t in lower[year] if (year,t)in start else None,room=budget.get((year,t)),
                 minutes=number(a['minuten_seizoen']),inSquad=bool(other)if new else None,five=original,otherFive=without,gain=plus)
        if other:summer[year,t].append(row)
        records.append(row)
    assert not tx
    assert {a['id']for a in records if a['outcome']=='nog vrij'}==set(remaining)
    cohort=[]
    for key,m in finish.items():
        y,t=key;a=summer[key];members={z['id']for z in a}
        assert len(a)==len(members)
        before=[x for x in m['roster'] if x['id']not in members]
        yearEnd=last[y]['clubs'][t]
        end=opens[y+1]['clubs'][t]
        cohort.append(dict(year=y,id=t,club=m['name'],division=start[key]['division'],capacity=budget[key],small=t in lower[y],
             free=sum(z['source']!='Voorcontract'for z in a),pre=sum(z['source']=='Voorcontract'for z in a),
             without=rating(before),five=rating(m['roster']),size=len(m['roster']),
             minutes=sum(z['minutes']or 0 for z in a),fees=sum(z['bonus']or 0 for z in a),
             payroll=sum((z['salary']or 0)*52 for z in a),opening=rating(start[key]['roster']),
             end=rating(yearEnd['roster']),nextYear=rating(end['roster']),nextLevel=end['division']))
    for name,rows in [('clubs',cohort),('aanbod',records),('biedingen',rivals)]:
        with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
            writer=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter=';',lineterminator='\n')
            writer.writeheader();writer.writerows(rows)
    vrijeperiodes49.study(sim,out,original)
    print(opens[1]['build'],len(records),len(cohort),Counter(r['source']for r in records))
if __name__=='__main__':study(*map(Path,sys.argv[1:]))
