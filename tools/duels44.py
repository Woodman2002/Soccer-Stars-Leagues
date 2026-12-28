"""Herbereken wedstrijden, speelminuten en recettes uit de eigen afgesloten SSL-proef.
Na toernooi44.mjs, dossier43.mjs en competities43.py:
python3 tools/duels44.py dist/sim-23901-20 ../Onderzoek-2.44/data
De V8-bestanden komen uitsluitend uit deze lokale, vertrouwde proef.
"""
import csv
import gzip
import hashlib
import os
import re
import json
import math
import subprocess
import sys
from collections import Counter, defaultdict
from itertools import combinations, permutations
from pathlib import Path
from statistics import mean

# Only read archived fixtures. The compact reports are decoded by the tested
# game reader. No day, decision, AI evaluation or match is advanced.
ARCHIVE = """
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from './tests/bundle.mjs';
const {core_match_stats:S,data_nations:N}=await engine();
const [dir,y,build,stop='172-close']=process.argv.slice(1);
function load(day){
 const z=deserialize(gunzipSync(readFileSync(dir+'/before-'+y+'-'+day+'.v8.gz')));
 assert.equal(z.build,build);
 assert.equal(z.w.seed,23901);assert.equal(z.w.year,+y);assert.equal(z.w.day,parseInt(day));
 assert.ok(z.w.perHalf===20&&z.w.exact&&z.w.unemployed20&&!z.w.owner21?.active&&!z.w.coach);
 return z.w;
}
const early=load(26),end=load(stop);
const calendar=f=>({id:f.id,day:f.day,h:f.h,a:f.a,type:f.type,code:f.code,stage:f.stage,group:f.group,ko:f.ko,source:f.source21});
const planned=new Map(early.fixtures.map(f=>[f.id,calendar(f)]));
// Do not fold a subsequent change of date into the day-26 programme.
const latest=f=>({...calendar(f),originalDay:f.originalDay,postponedFor:f.postponedFor});
const closed=end.fixtures.map(latest);
const exits=(end.withdrawals22||[]).filter(x=>x.year===end.year);
for(const day of new Set(exits.filter(x=>x.cancelled11.length).map(x=>x.day))){
 const prior=load(day);
 // Withdrawals erase unplayed fixtures. Preserve their last dated record,
 // including any move that preceded the cancellation.
 const lost=new Set(exits.filter(x=>x.day===day).flatMap(x=>x.cancelled11));
 for(const f of prior.fixtures)if(lost.has(f.id)){
  if(!planned.has(f.id))planned.set(f.id,calendar(f));
  closed.push(latest(f));
 }
}
const clubs={};
for(const [id,t] of Object.entries(early.teams)){
 const a=t.commerce9,r=end.globe20.clubs[id]||{};
 clubs[id]={min:r.minutes42??0,skill:r.quality42??0,registered:t.roster.length,
  sale:a?.year===early.year?{money:a.money,deal:a.deal,partner:a.partner,rate:a.perMatch42||0,
    shirt:a.shirt,scarf:a.scarf,members:a.members,covered:a.covered}:null};
}
const archived={};
for(const f of end.fixtures)if(f.sc){
 const r=f.analysis21||f.packed23&&S.unpackReport23(f.packed23);
 assert.equal(!!f.forfeit14,!r,f.id);
 if(!r){
  assert.ok(!f.stats&&!f.expected&&!f.goals?.length&&!f.changes?.length&&!f.injuries21?.length&&!f.attendance&&!f.sales9);
  archived[f.id]={};
  continue;
 }
 assert(S.validStats(f.stats)&&!f.quick13);
 const sides=[0,1].map(s=>{
  const players=r.rows.filter(p=>p.s===s);
  const a=r.actions.filter(x=>x[1]===s);
  const sum=k=>players.reduce((n,p)=>n+(p.v[k]||0),0);
  return {stats:f.stats[s],actions:a.length,shots:sum('fires'),xg:a.reduce((n,x)=>n+x[7],0),playerXg:sum('xg21'),
   rows:players.map(p=>[p.id,p.minutes,p.start,p.load])};
 });
 archived[f.id]={duration:r.duration,sides};
}
const post=stop==='172-close'?deserialize(readFileSync(dir+'/after-'+y+'.v8')):null;
if(post)assert.equal(post.build,build);
console.log(JSON.stringify({planned:[...planned.values()],closed,clubs,archived,market:early.strength,
 next:post?.w.strength,names:Object.fromEntries(N.nations.map(n=>['n'+n.c,n.n])),
 euro:early.euroGroups,national:early.natGroups,winners:end.winners,
 tours:early.tournaments.map(({start,count,title,places})=>({start,count,title,places}))}));
"""
TIERS = ['D1', 'D2', 'D3', 'D4', 'Wachtkamer']
EUROPE = ['Champions League', 'Europa League', 'Conference League']
DAYS = [27,34,48,55,62,76,83,90,104,111,118,132,139,146]
KINDS = {'league':'Competitie','wait':'Wachtkamer','cup':'Beker','intl':'Interland',
         'playoff':'Promotieplay-off','decider':'Beslissingsduel','friendly':'Oefenduel'}
HISTORY = ['herkomst','seizoen','dag','competitie','partij','tegenstander','beschikbaar','tegen_beschikbaar',
           'score','oorzaak','duel','zijde','uitslag_soort','partijcode','tegenstandercode','vervallen_voor_stand',
           'prijzen_eur','acties','schoten','xG','speelminuten','opmerking']


def read(file):
    with (gzip.open if file.suffix=='.gz' else open)(file,'rt',encoding='utf-8') as f:
        return json.load(f)


def export(folder,name,rows):
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        fields = HISTORY if name=='verstek44' else (list(rows[0]) if rows else ['opmerking'])
        writer=csv.DictWriter(f,fieldnames=fields,delimiter=';')
        writer.writeheader()
        for row in rows:
            writer.writerow({k:str(round(v,6)).replace('.',',') if isinstance(v,float) else v for k,v in row.items()})


def indexed(rows):
    data={x['id']:x for x in rows}
    assert len(data)==len(rows),'Dubbele duelcode'
    return data


def jsround(x):
    return math.floor(x+.5)


def euros(amount):
    return jsround((amount or 0)*1000)


def pct(a,b):
    return 100*a/b if b else None


def near(a,b):
    return math.isclose(a,b,abs_tol=1e-7,rel_tol=1e-12)


def archive(root,y,build,stop='172-close'):
    return json.loads(subprocess.check_output(
        ['node','--input-type=module','-e',ARCHIVE,str(root),str(y),build,stop]))


def label(f):
    kind=f['type']
    return EUROPE[int(f['code'])] if kind=='euro' else f['code'] if kind=='intl' else KINDS[kind]


def signature(f):
    return tuple(f.get(k) for k in ('day','h','a','type','code','stage'))


def game_version(build):
    site=Path(os.environ.get('SSL_SITE') or 'dist/site')
    assert hashlib.sha256((site/'world/game-worker.js').read_bytes()).hexdigest()==build,'Onjuiste spelmotor'
    # An archived run may use a different release than the current checkout.
    version=re.search(r'<p class="bottomnote">([0-9]+(?:[.][0-9]+)+) · ',(site/'ui/game.js').read_text(encoding='utf-8'))
    assert version,'Spelversie ontbreekt op het openingsscherm'
    return version[1]


def historical():
    rows=[]
    for y,d,kind,club,count in [(6,51,'Beker','FC Dordrecht',4),(7,118,'Competitie','Roeselare',4),
                                (9,27,'Competitie','Lommel',4)]+[
               (y,d,'Wereldkampioenschap','Nieuw-Caledonië',3) for y in [4,8] for d in [40,43,69,97]]:
        intl=count==3
        rows.append(dict(herkomst='2.43 · opdracht',seizoen=y,dag=d,competitie=kind,partij=club,
                         tegenstander='Onbekend',beschikbaar=count,tegen_beschikbaar=9 if intl else None,
                         score='0–3' if intl else 'Onbekend',oorzaak='Minder dan vijf inzetbare spelers',
                         uitslag_soort='reglementair',opmerking='De naam van de tegenstander ontbreekt.' if intl else
                         'Persoonsdossier, tegenstander en afzonderlijke uitslag ontbreken. De kalender bepaalt de wedstrijdsoort.'))
    return sorted(rows,key=lambda x:(x['seizoen'],x['dag']))


def dates(level,n,size):
    if n<2:
        return [],True
    count=2*((n+1)//2*2-1)
    if level<4:
        assert count<=14
        return [{2:41,5:70,8:96}.get(i,d) if level else d for i,d in enumerate(DAYS[:count])],True
    if n==2:
        return [153,157],True
    days=list(DAYS)
    if count>len(days):
        days.extend([22,31,45,58,86,99,114,124,138])
    if count>len(days):
        days.extend(d for d in range(21 if size>64 else 20,147)
                    if d not in days+[18,51,79,107,135,150,37,65,93,121,128,143])
    days.sort()
    full=count<=len(days)
    if not full:
        count//=2
    assert count<=len(days)
    return [days[jsround(k*(len(days)-1)/(count-1))] for k in range(count)],full


def dated_programme(y,known,games,closed,cancelled):
    """Match the original draw to the last record and the results independently."""
    assert set(closed)==set(games)|set(cancelled),(y,'Onvolledige laatste kalender')
    for key,f in closed.items():
        if key in games:
            assert signature(games[key])==signature(f),(y,key,'Uitslag wijkt af van de laatste kalender')
        supplied='originalDay' in f or 'postponedFor' in f
        if key not in known:
            assert not supplied,(y,key,'Uitstel zonder geplande afspraak')
            continue
        plan=known[key]
        if plan['day']==f['day']:
            assert not supplied and signature(f)==signature(plan),(y,key,'Afwijking van het programma')
            continue
        assert f.get('originalDay')==plan['day'] and f.get('postponedFor') in (plan['h'],plan['a']),(
            y,key,'Onjuist of ontbrekend uitstelbewijs')
        assert plan['type']=='league' and signature(f)==signature(dict(plan,day=f['day'])),(
            y,key,'Alleen de competitiedatum mag veranderen')
        # International duty ends on day 44, 73 or 98. As in postpone44
        # reserve a recovery day and avoid both teams' adjacent fixtures.
        window={41:(39,44),70:(68,73),96:(96,98)}.get(plan['day'])
        assert window and any(g['type']=='intl' and window[0]<=g['day']<=window[1]
                              for g in closed.values()),(y,key,'Geen interlandperiode')
        busy={g['day'] for k,g in closed.items() if k!=key and
              {g['h'],g['a']}.intersection((f['h'],f['a']))}
        day=window[1]+2
        while any(abs(day-d)<2 for d in busy):
            day+=1
        assert f['day']==day,(y,key,'Onjuiste inhaaldatum',f['day'],day)


def calendars(doc,games,raw):
    y=doc['year']
    known=indexed(raw['planned'])
    closed=indexed(raw['closed'])
    initial=indexed(doc['games'])
    active=set()
    for c,tiers in doc['fields'].items():
        assert len(tiers)==5
        for d,ids in enumerate(tiers):
            assert len(ids)==len(set(ids)) and not active.intersection(ids)
            active.update(ids)
            for i in ids:
                t=doc['statements'][i]
                assert (t['country'],t['level'],t['excluded'])==(c,d+1,False)
    assert active=={i for i,t in doc['statements'].items() if not t['excluded']}
    cancelled={}
    void=set()
    for e in doc['exits']:
        who=e['club']
        assert doc['statements'][who]['departure'] and e['year']==y and e['day']>26
        for key in e['cancelled11']:
            assert key not in games and key not in cancelled,(y,who,key)
            f=closed[key]
            assert who in (f['h'],f['a']) and f['day']>=e['day']
            cancelled[key]=e
        for key in e['played11']:
            f=games[key]
            assert who in (f['h'],f['a']) and f['day']<=e['day'] and f.get('withdrawn')
            void.add(key)
        for f in e['voided']:
            assert len([k for k in e['cancelled11'] if signature(known[k])==signature(f)])==1
    assert void=={k for k,f in games.items() if f.get('withdrawn')}
    assert {e['club'] for e in doc['exits']}=={i for i,t in doc['statements'].items() if t['departure']}
    for k in known.keys()-games.keys():
        assert k in cancelled,(y,k,'Vervallen zonder intrekking')
    dated_programme(y,known,games,closed,cancelled)
    assert set(initial)=={k for k,f in [*games.items(),*known.items()] if f['type'] in ('league','wait')}
    for k,f in initial.items():
        assert signature(f)==signature(known[k])
    tiers_out=[]
    byes=[]
    seen=set()
    for c,tiers in doc['fields'].items():
        for d,ids in enumerate(tiers):
            level=TIERS[d]
            n=len(ids)
            events=[f for f in initial.values() if f['h'] in ids]
            plans,twice=dates(d,n,sum(map(len,tiers)))
            expected=Counter(permutations(ids,2))
            pairs=Counter((f['h'],f['a']) for f in events)
            if twice:
                assert pairs==expected,(y,c,level,pairs-expected,expected-pairs)
            else:
                assert all(pairs[h,a]+pairs[a,h]==1 for h,a in expected)
            for k,day in enumerate(plans):
                pairs_today=[f for f in events if f['stage']==k]
                sides=[i for f in pairs_today for i in [f['h'],f['a']]]
                assert len(sides)==2*(n//2)==len(set(sides)),(y,c,d,k)
                assert all(f['day']==day and f['code']==(c+'/'+str(d) if d<4 else c) for f in pairs_today)
                for i in sorted(set(ids)-set(sides)):
                    byes.append(dict(seizoen=y,land=c,niveau=level,ronde=k+1,dag=day,club_id=i,
                                     club=doc['statements'][i]['name']))
            assert all(f['stage'] in range(len(plans)) for f in events)
            seen.update(f['id'] for f in events)
            closed=[games[f['id']] for f in events if f['id'] in games]
            played=[f for f in closed if not f.get('forfeit')]
            tiers_out.append(dict(seizoen=y,land=c,niveau=level,clubs=n,gepland=len(events),
              vrije_beurten=len(plans)*(n%2),geannuleerd=len(events)-len(closed),
              gespeeld=len(played),reglementair=len(closed)-len(played),
              gespeeld_later_geschrapt=sum(bool(f.get('withdrawn')) for f in played),
              meetellend=sum(not f.get('withdrawn') for f in closed),basisplaatsen=10*len(played)))
    assert seen==set(initial)
    return tiers_out,byes,cancelled


def groups(doc,planned,games,cancelled):
    """Check draw coverage before looking at results or walkovers."""
    known=indexed(planned['planned'])
    expected=set()
    rows=[]
    def pool(kind,code,number,ids,days):
        fixtures=[f for f in known.values() if f['type']==kind and f['code']==code and f.get('group')==number]
        assert len(set(ids))==len(ids)
        actual=Counter(frozenset((f['h'],f['a'])) for f in fixtures)
        assert actual==Counter(frozenset(pair) for pair in combinations(ids,2)),(code,number,ids)
        for k in range(len(ids)-1+len(ids)%2):
            day=[f for f in fixtures if f['stage']==k]
            assert len(day)==len(ids)//2 and all(f['day']==days[k] for f in day)
            assert len(set(i for f in day for i in [f['h'],f['a']]))==2*len(day)
        expected.update(f['id'] for f in fixtures)
        rows.append(dict(seizoen=doc['year'],toernooi=EUROPE[int(code)] if kind=='euro' else code,
              groep=number+1,deelnemers=len(ids),codes=' / '.join(ids),gepland=len(fixtures),
              gespeeld=sum(f['id'] in games and not games[f['id']].get('forfeit') for f in fixtures),
              verstek=sum(bool(games.get(f['id'],{}).get('forfeit')) for f in fixtures),
              geannuleerd=sum(f['id'] in cancelled for f in fixtures)))
    for k,pools in enumerate(planned['euro']):
        assert Counter(doc['entries'][k])==Counter(i for group in pools for i in group)
        for num,ids in enumerate(pools):
            pool('euro',str(k),num,ids,[37,65,93])
    for t in planned['tours']:
        for num in range(t['start'],t['start']+t['count']):
            pool('intl',t['title'],num,planned['national'][num],[40,43,69,72,97])
    assert expected=={i for i,f in known.items() if f['type'] in ('euro','intl') and f.get('group') is not None}
    assert expected=={i for i,f in games.items() if f['type']=='euro' and f['stage']<3 or
            f['type']=='intl' and f['stage']<5 and not f.get('tie')} | {i for i in cancelled if i in expected}
    for t in planned['tours']:
        title=t['title']
        n=t['places']
        prior=None
        round_no=0
        while n>=2:
            knockout=[f for f in games.values() if f['type']=='intl' and f['code']==title and f['stage']==6+round_no]
            assert len(knockout)*2==n
            paired={x for f in knockout for x in (f['h'],f['a'])}
            assert len(paired)==n and (prior is None or paired==prior)
            assert all(f['day']==162+2*round_no and f.get('winner') in (f['h'],f['a']) for f in knockout)
            prior={f['winner'] for f in knockout}
            round_no+=1
            n//=2
        assert prior=={planned['winners'][title]}
    return rows


def playoffs(doc,games):
    slots={}
    for i,t in doc['statements'].items():
        if t.get('place'):
            key=(t['country'],t['division'],t['place'])
            assert key not in slots
            slots[key]=i
    planned={}
    for c in doc['fields']:
        for d in range(4):
            h=slots.get((c,d,7))
            a=slots.get((c,d+1,2))
            if h and a:
                planned[c,d]=(h,a)
    actual=[f for f in games.values() if f['type']=='playoff']
    assert len(planned)==len(actual)
    assert planned=={(f['code'],f['stage']):(f['h'],f['a']) for f in actual}
    assert all(f['day']==161 and f.get('winner') in (f['h'],f['a']) for f in actual)


def price(f,s):
    if f['type']=='cup':
        return 30000*(1+f['stage'])**2 if f.get('winner')==[f['h'],f['a']][s] else 0
    if f['type']!='euro':
        return 0
    k=int(f['code'])
    stage=f['stage']
    winner=stage==5 and f.get('winner')==[f['h'],f['a']][s]
    result=0 if stage==5 or (f.get('forfeit') or {}).get('double') else (
        550 if f['sc'][s]>f['sc'][1-s] else 180 if f['sc'][s]==f['sc'][1-s] else 0)
    return 1000*sum(jsround(v*[1,.38,.19][k]) for v in
                    [{0:4300,3:5200,5:6800}.get(stage,0),result,5000 if winner else 0])


def receipts(f,sale):
    if f.get('forfeit') or f['type'] in ('intl','friendly'):
        assert not any(f.get(k) for k in ['attendance','capacity','sales','gate'])
        return Counter()
    a=f['sales']
    attendance,capacity=f['attendance'],f['capacity']
    assert attendance==a['single']+a['served'] and 0<=attendance<=capacity
    assert 0<=a['served']<=a['holders']<=capacity-a['single']
    assert euros(a['net'])==a['single']*a['price']==euros(f.get('gate'))
    assert euros(a['cost'])==23*a['shirts']+6*a['scarves']
    assert euros(a['revenue'])==sale['shirt']*a['shirts']+sale['scarf']*a['scarves']
    assert a['holders']==(min(capacity,sale['members']) if f['id'] in sale['covered'] else 0)
    bonus=euros(sale['rate']*attendance/capacity) if f['type']=='euro' and capacity else 0
    assert bonus==euros(a.get('sponsor42')),(f['id'],bonus,a.get('sponsor42'))
    result=Counter({k:euros(a[k]) for k in ['net','released','hospitality','revenue','cost','organisation']})
    result.update(visitors=attendance,capacity=capacity,bonus=bonus,dates=1)
    result['margin']=sum(result[k] for k in ['net','released','hospitality','revenue'])-result['cost']-result['organisation']
    return result


def side(f,s,raw,lineup):
    if f.get('forfeit'):
        assert not raw and not lineup and not f.get('stats') and not f.get('injuries')
        assert not any(f.get(k) for k in ['xg','shots','goals','changes'])
        return Counter(),{}
    r=raw['sides'][s]
    stats=r['stats']
    assert f['stats'] and stats[0]==r['actions']
    assert r['shots']==stats[2]==stats[3]+stats[4]==f['shots'][s]
    assert r['xg']==r['playerXg']==f['xg'][s][1]
    assert f['goals']==sum(f['sc'])
    rows=r['rows']
    actual={p:minutes for p,minutes,_,_ in rows}
    assert len(actual)==len(rows) and sum(x[2] for x in rows)==5
    assert all(0<=m<=raw['duration']+1e-7 for m in actual.values())
    assert sum(actual.values())<=5*raw['duration']+1e-7
    metrics=Counter(actions=stats[0],shots=stats[2],on=stats[3],blocked=stats[7],xg=r['xg'],
                    goals=f['sc'][s],starts=5,minutes=sum(actual.values()),load=sum(x[3] for x in rows))
    if f['type']=='intl':
        assert not lineup
        return metrics,actual
    assert lineup['score']==f['sc'] and not lineup['quick'] and lineup['day']==f['day']
    team=lineup['teams'][s]
    entries={p['id']:p for p in team['entries']}
    assert team['club']==[f['h'],f['a']][s]
    assert len(entries)==len(team['entries'])==team['bench']+5
    assert len(entries)+len(team['unavailable'])==team['registered']
    assert all(not x['id'] in entries for x in team['unavailable'])
    assert {k for k,p in entries.items() if p['start']}=={x[0] for x in rows if x[2]}
    assert set(actual)<=entries.keys()
    for k,p in entries.items():
        assert near(actual.get(k,0),p['minutes']),(f['id'],k,actual.get(k,0),p['minutes'])
    metrics['skill']=sum(p['rating']*p['minutes'] for p in entries.values())
    metrics['eligible']=len(entries)
    metrics['bench']=team['bench']
    for k in ['injured','suspended','duty']:
        metrics[k]=sum(bool(x[k]) for x in team['unavailable'])
    return metrics,actual


def absence(y,f,rows,version):
    day=f['day']
    info=f['forfeit']
    sides=f['absence']
    assert [t['id'] for t in sides]==[f['h'],f['a']]
    numbers=[]
    for t in sides:
        people=indexed(t['roster'])
        usable=0
        for p in people.values():
            reasons=[]
            if f['type']!='intl':
                if not p.get('contract') or p.get('owner')==t['id']:
                    reasons.append('Geen speelrecht')
                if (p.get('injury') or 0)>day:
                    reasons.append('Blessure')
                if (p.get('suspension') or 0)>day:
                    reasons.append('Schorsing')
                if p['duty']:
                    reasons.append('Oproep')
            assert p['available']==(not reasons),(y,f['id'],p)
            usable+=p['available']
            rows.append(dict(seizoen=y,dag=day,duel=f['id'],partij=t['name'],partijcode=t['id'],
                speler=p['name'],speler_id=p['id'],speelbaar=p['available'],reden=' / '.join(reasons),
                contract=p.get('contract'),uitleenclub=p.get('owner'),fitheid=p.get('fit'),
                hersteld_vanaf=p.get('injury'),schorsing_tot=p.get('suspension'),opgeroepen=p['duty'],
                kas_eur=euros(t['cash']) if 'cash' in t else None))
        numbers.append(usable)
    absent=[n<5 for n in numbers]
    assert numbers==info['available'] and any(absent) and absent==info['absent']
    assert all(absent)==info['double']
    assert f['sc']==info['score']==([0,0] if all(absent) else [0,3] if absent[0] else [3,0])
    if not all(absent):
        assert info['winner']==int(absent[0])
    assert f.get('winner')==(None if info.get('winner') is None else sides[info['winner']]['id'])
    first=absent.index(True)
    a,b=sides[first],sides[1-first]
    return dict(herkomst=version+' · meting',seizoen=y,dag=day,competitie=label(f),partij=a['name'],
        tegenstander=b['name'],beschikbaar=numbers[first],tegen_beschikbaar=numbers[1-first],
        score='–'.join(str(f['sc'][s]) for s in [first,1-first]),oorzaak=info['reason'],duel=f['id'],
        zijde=['thuis','uit'][first],uitslag_soort='dubbel verstek' if all(absent) else 'reglementair',
        partijcode=a['id'],tegenstandercode=b['id'],vervallen_voor_stand=bool(f.get('withdrawn')),
        prijzen_eur=sum(euros(n) for n in f.get('prizes') or []),acties=0,schoten=0,xG=0,speelminuten=0,
        opmerking='Selectie op de speeldag' if f['type']=='intl' else 'Volledige clubselectie op de speeldag')


def portion(day):
    def payday(n):
        return jsround(172*n/52)
    if day==172:
        return 1
    n=day*52//172
    n+=int(payday(n+1)<=day)
    return (n+(day-payday(n))/(payday(n+1)-payday(n)))/52


def book(y,i,t,b,sale,v,d,e,levels,day):
    # Rebuild league and total result from individual sales records. Amounts
    # stored as kEUR are converted once per posting, at the whole euro.
    for key,amount in dict(gate=v['net']+v['released'],catering37=v['hospitality'],event9=-v['organisation'],
            goods9=-v['cost'],merch9=v['revenue'],cup=v['cup'],europe=e['prize'],
            prizes=v['cup']+e['prize'],leagueNet41=d['margin'],
            leagueTrade42=d['hospitality']+d['revenue']-d['cost']).items():
        assert euros(b.get(key))==amount,(y,i,key,amount,b.get(key))
    assert d['dates']==b.get('leagueDates41',0)
    sale=sale or {}
    passes=euros(sale.get('money'))
    assert passes>=v['released']==d['released']
    if t.get('sponsor') is not None:
        assert euros(t['sponsor'])==e['bonus']
    deal=sale.get('deal',0)
    fill=v['visitors']/v['capacity'] if v['capacity'] else 0
    if sale.get('partner')=='vast' and deal>0:
        sponsor=euros(deal+e['bonus']/1000)
        fixed=euros(deal)
    elif sale.get('partner')=='publiek' and deal>0:
        sponsor=fixed=euros(deal*(.54+.62*fill))
        assert not e['bonus']
    else:
        sponsor=fixed=0
        assert not e['bonus']
    due=euros(sponsor/1000*portion(day))
    basic=euros(fixed/1000*portion(day))
    assert due==euros(b.get('sponsor20')),(y,i,day,due,b.get('sponsor20'),sale,fill)
    pos=t.get('place')
    level=t['level']-1
    merit=0
    if pos and level<4:
        rating=jsround(sorted(levels,reverse=True)[level])
        base=.62*2.95**((rating-50)/10)
        pool=.41*base*(52*8.6*.985**level)
        merit=1000*jsround(pool*.065*(9-pos))
        pts=t['points']
        assert pts['earned']==d['points']==pts['total']+pts['deducted'],(y,i,pts,d['points'])
    assert merit==euros(b.get('merit')),(y,i,pos,merit,b.get('merit'))
    move='geen eindplaats' if not pos else 'promotie' if t['next']<level else 'degradatie' if t['next']>level else 'gelijk'
    fixed_income=euros(b.get('income'))-euros(b.get('wageAid42'))
    rights=euros(b['rights']) if 'rights' in b else None
    if rights is not None:
        assert fixed_income==rights+euros(b.get('venue42'))
    regular=fixed_income+merit+basic+d['margin']
    eu=e['margin']+e['prize']+due-basic
    return dict(seizoen=y,land=t['country'],niveau=TIERS[level],club_id=i,club=t['name'],
        uitgesloten=t['excluded'],teruggetrokken_op=day if t['departure'] else None,plaats=pos,overgang=move,
        minuten=d['minutes'],gewogen_rating=d['skill']/d['minutes'] if d['minutes'] else None,
        punten=(t.get('points') or {}).get('earned'),aftrek=(t.get('points') or {}).get('deducted'),
        rechten_eur=rights,rechten_en_huur_eur=fixed_income,plaatsgeld_eur=merit,partner=sale.get('partner'),contract_eur=euros(deal),
        sponsor_eur=due,sponsor_zonder_Europabonus_eur=basic,alle_thuisduels=v['dates'],
        alle_bezoekers=v['visitors'],alle_plaatsen=v['capacity'],alle_bezetting_pct=pct(v['visitors'],v['capacity']),
        seizoenkaarten_eur=passes,teruggestort_eur=passes-v['released'],alle_netto_eur=v['margin'],
        competitie_thuis=d['dates'],competitie_bezoek=d['visitors'],competitie_plaatsen=d['capacity'],
        competitie_bezetting_pct=pct(d['visitors'],d['capacity']),competitie_los_eur=d['net'],
        competitie_seizoenkaarten_eur=d['released'],competitie_horeca_eur=d['hospitality'],
        competitie_winkel_eur=d['revenue'],competitie_inkoop_eur=d['cost'],competitie_organisatie_eur=d['organisation'],
        competitie_netto_eur=d['margin'],boek_netto_eur=euros(b.get('leagueNet41')),
        regulier_eur=regular,bekerprijzen_eur=v['cup'],overige_netto_eur=v['margin']-d['margin']-e['margin'],
        Europa_thuis=e['dates'],Europa_bezoek=e['visitors'],Europa_plaatsen=e['capacity'],
        Europa_netto_eur=e['margin'],Europa_prijzen_eur=e['prize'],Europabonus_eur=due-basic,Europa_totaal_eur=eu)


def competition(doc,raw,teams,record,rs,ledger,campaigns,out):
    y=doc['year']
    exits={x['club']:x for x in doc['exits']}
    clubs=doc['statements']
    entrants={i:k for k,ids in enumerate(doc.get('entries') or []) for i in ids}
    assert len(entrants)==sum(map(len,doc.get('entries') or []))
    assert entrants=={i:t['competition'] for i,t in clubs.items() if t.get('competition') is not None}
    entries=Counter()
    units=Counter()
    levels=defaultdict(list)
    assert set(ledger)==set(clubs)==set(raw['clubs'])
    for i,t in clubs.items():
        c=t['country']
        d,e=teams[i],record[i]
        before=raw['clubs'][i]
        assert near(before['min'],d['minutes']) and near(before['skill'],d['skill']),(y,i,d,before)
        if t.get('place') and d['minutes']:
            assert t['division']==t['level']-1
            levels[c,t['division']].append(d['skill']/d['minutes'])
        money=book(y,i,t,ledger[i]['ledger'] or {},before['sale'],rs[i],d,e,
                   raw['market'][c],exits.get(i,{}).get('day',172))
        out['recettes44'].append(money)
        if i not in entrants:
            assert not e['count']
            continue
        k=entrants[i]
        entries[c]+=1
        earned=e['units']+40*(k==0)
        units[c]+=earned
        campaign=campaigns[y,i]
        assert (campaign['toernooi'],int(campaign['Europa_eur']),int(campaign['wedstrijden']),
               int(campaign['losse_kaarten_eur']))==(EUROPE[k],e['prize'],e['count'],e['net'])
        assert near(float(campaign['punten'].replace(',','.')),earned/20)
        planned_winner=raw['winners'].get(EUROPE[k])
        assert not e['champion'] or planned_winner==i
        latest='teruggetrokken' if t['departure'] else 'kampioen' if planned_winner==i else (
                'finalist' if e['final'] else 'halve finale' if e['semi'] else 'groep' if e['count'] else 'geen wedstrijd')
        out['europanetto44'].append(dict(seizoen=y,land=c,club_id=i,club=t['name'],toernooi=EUROPE[k],eindfase=latest,
             duels=e['count'],gespeeld=e['games'],acties=e['actions'],schoten=e['shots'],xG=e['xg']/1000,
             goals=e['goals'],minuten=e['minutes'],bezoekers=e['visitors'],capaciteit=e['capacity'],
             bezetting_pct=pct(e['visitors'],e['capacity']),prijzen_eur=e['prize'],los_eur=e['net'],
             horeca_eur=e['hospitality'],winkel_eur=e['revenue'],inkoop_eur=e['cost'],organisatie_eur=e['organisation'],
             netto_thuis_eur=e['margin'],sponsortarief_eur=euros(before['sale'].get('rate')),
             bonus_opgebouwd_eur=e['bonus'],bonus_betaald_eur=money['Europabonus_eur'],
             Europa_totaal_eur=money['Europa_totaal_eur'],regulier_eur=money['regulier_eur'],bijdrage=earned/20))
    for c in doc['fields']:
        if doc['coefficients'] is not None:
            n=entries[c]
            value=((100*units[c]+n)//(2*n))/1000 if n else 0
            assert value==doc['coefficients'][c],(y,c,n,units[c],value,doc['coefficients'][c])
        for d,level in enumerate(TIERS):
            old=raw['market'][c][d]
            new=raw['next'][c][d]
            sample=levels[c,d]
            target=mean(sample) if sample else None
            expected=old+(target-old)*(.025 if d==4 else .065) if sample else old
            assert near(expected,new),(y,c,level,old,new,expected,len(sample))
            row=next(x for x in out['roosters44'] if (x['seizoen'],x['land'],x['niveau'])==(y,c,level))
            row.update(marktniveau_start=old,meetellende_clubs=len(sample),gemiddelde_inzet=target,
                       marktniveau_berekend=expected,marktniveau_volgende_opening=new)


def validate_minutes(y,players,clocks,rows):
    people=indexed(players['rows']+players['external42'])
    count=0
    for i in sorted(set(people)|set(clocks)):
        p=people.get(i)
        club,inter=clocks[i]
        if p:
            a=p.get('actualClubMinutes',0)
            b=p.get('intl',0)
            assert near(a,club) and near(b,inter),(y,i,a,club,b,inter)
            count+=1
        if not (club or inter):
            continue
        rows.append(dict(seizoen=y,speler_id=i,speler=p and p['name'],status=p and p['status'],
            club_minuten=club,club_dossier=p and a,interland_minuten=inter,interland_dossier=p and b,
            dossier_beschikbaar=bool(p)))
    assert not (set(clocks)-set(people)),(y,'Ontbrekende minuten',set(clocks)-set(people))
    return count


def season(root,doc,dossier,campaigns,out,build,version):
    y=doc['year']
    assert (root/f'after-{y}.v8').is_file()
    def load(suffix):
        item=read(root/f'season-{y}{suffix}')
        assert (item['year'],item['seed'],item['build'])==(y,23901,build)
        return item
    report=load('.json')
    match=report['matches']
    assert report['day']==172 and report['finished'] and not match['missing'] and match['perHalf']==20
    lines=load('-lineups.json.gz')
    assert lines['perHalf']==20 and not lines['missing']
    ledger=load('-cash.json.gz')['clubs']
    duels=read(root/f'duels-{y}.json.gz')
    assert duels['year']==y and duels['build']==build
    games=indexed(duels['results'])
    assert doc['valid']==match['games']==len(games)==dossier['games']
    assert Counter(f['type'] for f in games.values())==match['byType']
    assert Counter('%s-%s'%tuple(f['sc']) for f in games.values())==match['scores']
    lineups=indexed(lines['games'])
    assert len(lineups)==lines['recorded']
    assert set(lineups)=={i for i,f in games.items() if not f.get('forfeit') and f['type']!='intl'}
    assert lines['forfeits']==sum(1 for f in games.values() if f.get('forfeit') and f['type']!='intl')
    raw=archive(root,y,build)
    assert set(games)==set(raw['archived'])
    tiers,byes,cancelled=calendars(doc,games,raw)
    out['roosters44'].extend(tiers)
    out['vrije-rondes44'].extend(byes)
    out['groepsduels44'].extend(groups(doc,raw,games,cancelled))
    playoffs(doc,games)
    occupied=set()
    clocks=defaultdict(lambda:[0,0])
    clubs=doc['statements']
    planned=indexed(raw['planned'])
    confirmed=indexed(raw['closed'])
    names={**raw['names'],**{i:t['name'] for i,t in clubs.items()}}
    for key,e in cancelled.items():
        f=confirmed[key]
        winner=next((x['winner'] for x in e['voided'] if signature(x)==signature(f)),None)
        out['annuleringen44'].append(dict(seizoen=y,dag=f['day'],duel=key,competitie=label(f),code=f['code'],
            oorspronkelijke_dag=planned[key]['day'],uitgesteld_voor_id=f.get('postponedFor'),
            thuis=names[f['h']],uit=names[f['a']],uitvaller=names[e['club']],uitval_op=e['day'],
            rechtstreeks_door=names.get(winner),gepland_dag26=f['type'] in ('league','wait')))
    teams=defaultdict(Counter)
    euro=defaultdict(Counter)
    receipts_by_club=defaultdict(Counter)
    totals=Counter()
    defaults=dossier['forfeits']
    for i,f in sorted(games.items(),key=lambda z:(z[1]['day'],z[0])):
        kind=f['type']
        ids=[f['h'],f['a']]
        day=f['day']
        ff=f.get('forfeit')
        played=int(not ff)
        void=bool(f.get('withdrawn'))
        for who in ids:
            assert (who,day) not in occupied,(y,i,who,day,'Dubbele wedstrijd')
            occupied.add((who,day))
        if kind=='cup':
            assert {clubs[x]['country'] for x in ids}=={f['code']}
            assert day==[18,51,79,107,135,150][f['stage']] or (day==20 and f['stage']==0)
            assert f.get('winner') in ids
        if ff:
            archived=[x for x in defaults if signature(x)==signature(f)]
            assert len(archived)==1 and archived[0]['sc']==f['sc'] and archived[0]['forfeit14']==ff
            out['verstek44'].append(absence(y,f,out['verzuim44'],version))
        sale=raw['clubs'].get(f['h'],{}).get('sale')
        cash=receipts(f,sale)
        pair=[]
        for s,who in enumerate(ids):
            r=raw['archived'][i]
            m,times=side(f,s,r,lineups.get(i))
            pair.append(m)
            if kind!='friendly':
                for p,n in times.items():
                    clocks[p][int(kind=='intl')]+=n
            double=ff and ff['double']
            goals=f['sc'][s]-f['sc'][1-s]
            m.update(count=1,games=played,awarded=f['sc'][s]*(1-played),forfeits=1-played,
                     withdrawn=int(void),sparse=int(played and m['eligible']==5),xg_away=m['xg']*s)
            totals.update(m)
            amount=price(f,s)
            assert amount==euros((f.get('prizes') or [0,0])[s]),(y,i,s,amount,f.get('prizes'))
            if kind=='intl':
                continue
            assert not clubs[who]['excluded']
            book_metrics=receipts_by_club[who]
            if not s:
                book_metrics.update(cash)
            if kind=='cup':
                book_metrics['cup']+=amount
            if kind in ('league','wait'):
                points=0 if double or void or goals<0 else 1 if goals==0 else 3
                teams[who].update(m)
                teams[who]['points']+=points
                if not s:
                    teams[who].update(cash)
            if kind=='euro':
                e=euro[who]
                k=int(f['code'])
                assert who in doc['entries'][k]
                stage=f['stage']
                assert day==[37,65,93,121,128,143][stage]
                champion=stage==5 and f.get('winner')==who
                units=[20,12,7][k]*(0 if double or goals<0 else 1 if not goals else 2)
                units+=[40,20,10][k]*((stage in (3,5))+champion)
                e.update(m)
                e.update(units=units,prize=amount,champion=champion,semi=stage in (3,4),final=stage==5)
                if not s:
                    e.update(cash)
        row=dict(seizoen=y,dag=day,duel=i,competitie=label(f),code=f['code'],fase=f['stage'],
                 oorspronkelijke_dag=planned[i]['day'] if i in planned else day,
                 uitgesteld_voor_id=confirmed[i].get('postponedFor'),
                 uitgesteld_voor=names.get(confirmed[i].get('postponedFor')),
                 soort=kind,land=clubs.get(f['h'],{}).get('country'),
                 niveau=TIERS[clubs[f['h']]['level']-1] if kind in ('league','wait') else None,
                 thuis=names.get(f['h'],f['h']),uit=names.get(f['a'],f['a']),thuis_id=f['h'],uit_id=f['a'],
                 score='–'.join(map(str,f['sc'])),gespeeld=played,reglementair=1-played,ingetrokken=int(void),
                 klok=raw['archived'][i].get('duration',0),bezoek=cash['visitors'],plaatsen=cash['capacity'],
                 bezet_pct=pct(cash['visitors'],cash['capacity']),sponsortarief_eur=euros((sale or {}).get('rate')),
                 sponsor_eur=cash['bonus'],los_eur=cash['net'],abonnement_eur=cash['released'],
                 horeca_eur=cash['hospitality'],winkel_eur=cash['revenue'],inkoop_eur=cash['cost'],
                 organisatie_eur=cash['organisation'],netto_eur=cash['margin'])
        for s,m in enumerate(pair):
            suffix=['_thuis','_uit'][s]
            for k,q in [('starts','basis'),('minutes','minuten'),('load','belasting'),('actions','acties'),
                        ('goals','goals'),('awarded','toegekend'),('shots','schoten'),('on','op_doel'),
                        ('blocked','geblokt'),('eligible','beschikbaar'),('bench','bank'),('injured','geblesseerd'),
                        ('duty','opgeroepen'),('suspended','geschorst')]:
                observed=k in m or k not in ('eligible','bench','injured','duty','suspended')
                row[q+suffix]=m[k] if observed else ff['available'][s] if ff and k=='eligible' else None
            row['xG'+suffix]=m['xg']/1000
            row['prijzen_eur'+suffix]=price(f,s)
        out['duels44'].append(row)
    assert totals['count']==2*match['games'] and totals['games']==2*match['withStats']
    assert totals['forfeits']==2*len(defaults)==2*match['forfeits']
    for k,q in [('goals','recordedGoals'),('awarded','awardedGoals'),('shots','shots'),('on','onTarget'),('blocked','blocked')]:
        assert totals[k]==match[q],(y,k,totals[k],match[q])
    assert [totals['xg']-totals['xg_away'],totals['xg_away']]==[euros(n) for n in match['xg']]
    assert totals['starts']==10*match['withStats']
    competition(doc,raw,teams,euro,receipts_by_club,ledger,campaigns,out)
    people=validate_minutes(y,load('-players.json.gz'),clocks,out['minuten44'])
    for row in tiers:
        ids=doc['fields'][row['land']][TIERS.index(row['niveau'])]
        m=Counter()
        for i in ids:
            m.update(teams[i])
        assert row['basisplaatsen']==m['starts']
        row.update(minuten=m['minutes'],acties=m['actions'],schoten=m['shots'],xG=m['xg']/1000,
              goals=m['goals'],toegekend=m['awarded'],precies_vijf=m['sparse'],reservespelers=m['bench'],
              bezoek=m['visitors'],plaatsen=m['capacity'],netto_eur=m['margin'])
    league=[r for r in tiers if r['niveau']!='Wachtkamer']
    out['controle44'].append(dict(seizoen=y,gespeeld=match['withStats'],reglementair=match['forfeits'],
          geannuleerd=len(cancelled),ingetrokken=totals['withdrawn']//2,basis_competitie=sum(r['basisplaatsen'] for r in league),
          acties=totals['actions'],schoten=totals['shots'],xG=totals['xg']/1000,goals=totals['goals'],
          toegekend=totals['awarded'],minuten=totals['minutes'],dossiers=people,
          incidenten_precies_vijf=totals['sparse'],alleen_vijf_competitie=sum(r['precies_vijf'] for r in league)))
    print('Afgesloten en aangesloten',y,out['controle44'][-1],flush=True)


def num(x,prec=0):
    return '—' if x is None else f'{x:,.{prec}f}'.translate(str.maketrans(',.','.,'))


def total(rows,k):
    return sum(x[k] for x in rows)


def money(rows,k,per=None):
    if per==0:
        return '—'
    return num(total(rows,k)/1e6/(per or 1),3)


def markdown(o):
    lines=[]
    def line(s):
        lines.extend([s,''])
    def table(labels,rows):
        def show(cols):
            assert len(cols)==len(labels),(labels,cols)
            return '| '+' | '.join(str(x) for x in cols)+' |'
        lines.extend([show(labels),show(['---']*len(labels))])
        lines.extend(show(x) for x in rows)
        lines.append('')
    years=o['controle44']
    tiers=o['roosters44']
    countries=list(dict.fromkeys(r['land'] for r in tiers))
    eu=o['europanetto44']
    books=[r for r in o['recettes44'] if not r['uitgesloten']]
    line('## Wedstrijden, speelbaarheid en ontvangsten')
    line(f"Van S1 tot en met S{len(years)} zijn {num(total(years,'gespeeld'))} wedstrijden uitgespeeld, "
         f"{num(total(years,'reglementair'))} reglementair beslist en {num(total(years,'geannuleerd'))} geplande "
         "duels geschrapt vóór de aftrap. De kolom ‘ingetrokken’ markeert uitslagen die door latere terugtrekking "
         "in het archief bleven. Ze tellen mee in de gespeelde of toegekende uitslagen en vallen weg uit de competitiestand.")
    table(['Seizoen','Gespeeld','Verstek','Afgelast','Ingetrokken','Acties','Schoten','xG','Goals','Toegekend'],
          [['S'+str(r['seizoen']),*[num(r[k],1 if k=='xG' else 0) for k in
            ['gespeeld','reglementair','geannuleerd','ingetrokken','acties','schoten','xG','goals','toegekend']]] for r in years])
    line("Voor elk duel zijn de acties van beide teams uit het opgeslagen wedstrijdverslag geteld. "
         "Schoten per speler sluiten aan op de schoten van het team en de verdeling op en naast doel. "
         "De som van de xG per actie sluit in duizendsten aan op de spelers, teams en seizoentotalen. "
         "De toegekende doelpunten bij verstek staan apart. Een geschrapt toekomstig duel levert geen score op.")
    line('### Van inschrijving naar basisplaatsen')
    line("Acht landen met vier afdelingen van acht clubs spelen samen 1.792 competitieduels. "
         "Tien starters per aftrap geven 17.920 basisplaatsen. Hier is per jaar nagerekend welke clubs op dag 26 "
         "waren ingeschreven, op welke datum elk paar thuis en uit stond en wie bij een oneven veld vrij was. "
         "De laatste kolom telt gespeelde teamwedstrijden met precies vijf inzetbare spelers. "
         "De wachtkamer, beker, play-offs en beslissingsduels vallen buiten deze tabel.")
    calendar=[]
    for y in range(1,len(years)+1):
        a=[r for r in tiers if r['seizoen']==y and r['niveau']!='Wachtkamer']
        assert len(a)==32
        plan=total(a,'gepland')
        losses=total(a,'geannuleerd')+total(a,'reglementair')
        starts=total(a,'basisplaatsen')
        assert starts==10*(plan-losses)
        calendar.append([f'S{y}',sum(r['clubs']<8 for r in a),total(a,'vrije_beurten'),num(plan),
                         total(a,'geannuleerd'),total(a,'reglementair'),num(starts),num(17920-starts),total(a,'precies_vijf')])
    table(['Seizoen','Kleiner veld','Vrij','Gepland','Afgelast','Verstek','Basis','Tekort','Zonder reserve'],calendar)
    moved=[r for r in o['duels44'] if r['uitgesteld_voor_id']]
    line(f"Bij {num(len(moved))} uitslagen week de speeldatum af van het oorspronkelijke programma. "
         "De controle koppelt elke verplaatsing aan een interlandperiode, een van beide clubs en de eerste vrije datum "
         "met een hersteldag. De loting en vrije beurten volgen het oorspronkelijke programma. In duels44.csv staat "
         "naast de oorspronkelijke datum ook de werkelijke speeldag. Eventuele afgelastingen staan afzonderlijk in annuleringen44.csv.")
    if moved:
        table(['Seizoen','Oorspronkelijk','Gespeeld op','Aantal'],
              [[f'S{y}',before,after,n] for (y,before,after),n in sorted(Counter(
                  (r['seizoen'],r['oorspronkelijke_dag'],r['dag']) for r in moved).items())])
    line("De oude proef meldde in S7 en S9 telkens 17.770 basisplaatsen. Een verkleining van acht naar zeven clubs zou "
         "56 − 42 = 14 duels kosten. Met de ene bekende reglementaire competitieuitslag in elk van beide jaren verklaart "
         "dat rekenkundig 150 ontbrekende basisplaatsen. Het oude rooster op dag 26 ontbreekt. De precieze verdeling "
         "van die veertien duels over vacatures en latere intrekkingen blijft daardoor onzeker. De elf historische "
         "gevallen in verstek44.csv bevatten uitsluitend de bekende gegevens. Onbekende tegenstanders blijven onbekend.")
    exceptions=[x for x in tiers if x['niveau']!='Wachtkamer' and
        (x['clubs']!=8 or x['geannuleerd'] or x['reglementair'] or x['gespeeld_later_geschrapt'])]
    if exceptions:
        table(['Seizoen','Land','Klasse','Clubs','Gepland','Vrij','Afgelast','Verstek','Uit stand','Basis'],
              [[r['seizoen'],r['land'],r['niveau'],r['clubs'],r['gepland'],r['vrije_beurten'],r['geannuleerd'],
                r['reglementair'],r['gespeeld_later_geschrapt'],r['basisplaatsen']] for r in exceptions])
    line(f"De aftrap en de spelersklok zijn gekoppeld aan de werkelijke wissels en uitval. "
         f"De {num(total(years,'minuten'),2)} geregistreerde spelersminuten sluiten aan op de loopbanen en interlands. "
         f"Er zijn {num(total(years,'dossiers'))} jaardossiers gecontroleerd, ook zonder speeltijd. "
         "Elke clubopstelling is teruggelegd naast de speelbare selectie en het wedstrijdverslag. "
         "Afgelastingen, reglementaire uitslagen en schattingen voor buitenlandse werkgevers leveren geen gespeelde minuut op.")
    line("### Werkelijk spel en competitiepeil")
    line("Acties, schoten, xG en doelpunten zijn gemiddelden per gespeeld duel, voor de twee teams samen. "
         "De bezetting is de verhouding tussen het totale bezoek en alle beschikbare plaatsen. "
         "Het marktniveau volgt per club de rating tijdens de werkelijk gespeelde minuten. "
         "Van de afstand tot het gemiddelde van de clubs met een eindplaats wordt jaarlijks 6,5% verwerkt en in de "
         "wachtkamer 2,5%. Voor elk land en niveau sluit de herberekening aan op de volgende opening.")
    rows=[]
    for c in countries:
        for d in TIERS:
            a=[r for r in tiers if r['land']==c and r['niveau']==d]
            n=total(a,'gespeeld')
            rows.append([c,d,num(n),*[num(total(a,k)/n if n else None,2) for k in ['acties','schoten','xG','goals']],
                         num(pct(total(a,'bezoek'),total(a,'plaatsen')),1),num(a[0]['marktniveau_start'],2),
                         num(a[-1]['marktniveau_volgende_opening'],2)])
    table(['Land','Niveau','Duels','Acties','Schoten','xG','Goals','Bezet %','Start','Slot'],rows)
    line('### Van kassabon tot jaarboek')
    line("Netto thuisopbrengst is de som van losse kaarten, het vrijgevallen deel van abonnementen, horeca en "
         "winkelomzet, na inkoop en organisatie. Per clubjaar zijn zowel het volledige thuisprogramma als de "
         "afzonderlijke competitieboekingen gecontroleerd. Bezoek telt alleen de aanwezige abonnementhouders mee. "
         "Ongebruikte abonnementstermijnen gaan terug naar de koper. Plaatsgeld volgt de markt van de gespeelde klasse. "
         "Bij een publiekscontract telt de bezetting van alle thuisduels. Een apart "
         "Europees tarief telt per thuisduel naar rato van bezoek en capaciteit. Een tussentijdse terugtrekking "
         "begrenst de sponsorafrekening tot het verstreken contractdeel.")
    line("Bedragen in miljoenen euro. Regulier omvat rechten, zaalhuur, plaatsgeld, netto competitieduels en sponsoring zonder "
         "de afzonderlijke Europese bonus. Europa omvat prijzen, netto Europese thuisopbrengsten en de betaalde "
         "Europese bonus. Het gaat om direct toerekenbare ontvangsten na wedstrijdkosten. "
         "Spelerslonen, gedeelde kosten, transfers en gemiste alternatieven zijn hier niet toegerekend.")
    labels=['Groep','Clubjaren','Rechten en huur','Plaatsgeld','Sponsor¹','Thuis netto','Regulier','Europa','Regulier per clubjaar']
    def banking(c,a):
        return [c,num(len(a)),*[money(a,k) for k in ('rechten_en_huur_eur','plaatsgeld_eur','sponsor_zonder_Europabonus_eur',
                'competitie_netto_eur','regulier_eur','Europa_totaal_eur')],money(a,'regulier_eur',len(a))]
    table(labels,[banking(c,[r for r in books if r['land']==c]) for c in countries]+
                [banking(d,[r for r in books if r['niveau']==d]) for d in TIERS]+
                [banking(m,[r for r in books if r['overgang']==m]) for m in ['promotie','gelijk','degradatie','geen eindplaats']])
    line("¹ Sponsoring exclusief de afzonderlijke Europese bonus. Elke indeling gebruikt dezelfde actieve clubjaren. "
         "De overgang betreft de indeling ná het onderzochte jaar. Een verschil tussen groepen bewijst geen oorzakelijk effect.")
    if eu:
        line('### Europese deelnemers en eindrondes')
        line("Per campagne zijn de speelminuten, prijzen, kaarten, sponsorbonus en coëfficiëntbijdrage opnieuw "
             "aangesloten. De laatste ronde duidt de uitschakeling aan, met aparte rijen voor verliezend finalist "
             "en kampioen. De prijzen en netto inkomsten zijn gemiddelden per deelname in miljoenen euro.")
        phases=[]
        for cup in EUROPE:
            for stage in ['alle','groep','halve finale','finalist','kampioen','teruggetrokken','geen wedstrijd']:
                a=[r for r in eu if r['toernooi']==cup and (stage=='alle' or r['eindfase']==stage)]
                if not a:
                    continue
                phases.append([cup,stage,len(a),num(pct(total(a,'bezoekers'),total(a,'capaciteit')),1),
                         *[money(a,k,len(a)) for k in ['prijzen_eur','netto_thuis_eur','bonus_betaald_eur','Europa_totaal_eur']]])
        table(['Toernooi','Fase','Deelnames','Bezet %','Prijzen','Thuis netto','Bonus','Netto totaal'],phases)
        line("Voor de drie toernooien staan hieronder de acties en kansen van beide teams samen per gespeeld duel. "
             "Bij landen telt elke eigen deelnemer één keer per gespeeld duel, uitsluitend met de eigen acties en kansen.")
        rows=[]
        for category in EUROPE+countries:
            a=[r for r in eu if r['toernooi']==category or r['land']==category]
            n=total(a,'gespeeld')/(2 if category in EUROPE else 1)
            rows.append([category,num(n),*[num(total(a,k)/n if n else None,2) for k in ['acties','schoten','xG','goals']],
                         money(a,'Europa_totaal_eur',len(a))])
        table(['Groep','Duels','Acties','Schoten','xG','Goals','Netto per deelname'],rows)
    line("De bronbestanden duels44.csv, minuten44.csv, roosters44.csv en vrije-rondes44.csv geven de telling per duel, "
         "speler en seizoen. De koppeling gebruikt seizoen én duelcode. Het bestand groepsduels44.csv controleert de groepslotingen. Het bestand annuleringen44.csv toont verwijderde afspraken. "
         "De bestanden verstek44.csv en verzuim44.csv leggen vast welke uitslagen zijn toegekend en welke spelers in deze proef "
         "beschikbaar waren. De bestanden recettes44.csv en europanetto44.csv geven de bedragen in hele euro’s per clubjaar en campagne.")
    return '\n'.join(lines)


def main(root,folder):
    if not __debug__:
        raise RuntimeError('Voer de controle uit zonder -O.')
    rosters=read(folder/'roosters44.json.gz')
    results=read(folder/'uitslagen43.json')
    assert 1<=len(rosters)==len(results)<=10
    with (folder/'competities43-campagnes.csv').open(encoding='utf-8-sig',newline='') as f:
        campaigns={(int(r['seizoen']),r['club_id']):r for r in csv.DictReader(f,delimiter=';') if r.get('club_id')}
    out=defaultdict(list)
    out['verstek44']=historical()
    build=read(root/'season-1.json')['build']
    version=game_version(build)
    for y,(doc,summary) in enumerate(zip(rosters,results),1):
        assert doc['year']==summary['year']==y and (root/f'season-{y+1}-opening.json.gz').is_file()
        season(root,doc,summary,campaigns,out,build,version)
    assert len(campaigns)==len(out['europanetto44'])
    text=markdown(out)
    for name in ['verzuim44','annuleringen44']:
        out.setdefault(name,[])
    for name,rows in out.items():
        export(folder,name,rows)
    (folder/'duels44.md').write_text(text,encoding='utf-8')


if __name__=='__main__':
    main(Path(sys.argv[1]),Path(sys.argv[2]))
