"""Onderzoek 40-35. Lees alleen vertrouwde lokale archieven. Geen speldagen of spelcode."""
from collections import Counter, defaultdict
from datetime import date, timedelta
from pathlib import Path
from statistics import median, mean
from argparse import ArgumentParser
import csv
import gzip
import io
import json
import subprocess

BUILD = {121: '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
         257: 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'}
DOC = Path(__file__).resolve().parents[1] / 'docs/meting-3.0'
LEAVE = {'Contract afgelopen', 'Einde contract', 'Contract ontbonden', 'Faillissement',
         'Jeugdopleiding verlaten', 'Jeugdopleiding onderbroken'}
JOBS = {'Contract', 'Jeugdcontract', 'Verlenging'}
END = (11, 0)
# Pick only labour records. The index of retired people contains a JSON copy of
# the same career history, including the last day. No saved program is run.
READ = """
const {build,seed,half,w}=require('node:v8').deserialize(require('node:fs').readFileSync(process.argv[1]));
const keep=new Set(JSON.parse(process.argv[2])),people=[];
function add(id,name,kind,p,l){
 people.push([id,name,kind,p.birth,p.school29?.[0],l?.end26,l?.endDay44,
  !!l?.job29,(l?.events||[]).filter(e=>keep.has(e[2])).map(e=>[...e.slice(0,5),e[6]])]);
}
for(const t of Object.values(w.teams)){
 for(const p of t.roster)add(p.id,p.name,'C',p,p.life20);
 for(const p of t.intake14?.players||[])add(p.id,p.name,'A',p,p.life20);
}
for(const n of Object.values(w.globe20.nations))
 for(const p of n.depth21||[])add(p.id,p.name,p.young42?'X':'E',p,p.life20);
for(const p of w.free)add(p.id,p.name,'F',p,p.life20);
for(const [id,name,,,,,,,,body] of w.globe20.retired){
 const l=JSON.parse(body);
 add(id,name,'-',l,l);
}
console.log(JSON.stringify({build,seed,half,year:w.year,day:w.day,world:w.seed,people,
 seasons:w.history.map(h=>[h.year,!!h.aug16]),tx:w.globe20.transfers.filter(t=>t[4]==='free')}));
"""


def data(src, n, y, stage):
    with gzip.open(src / f'season-{y}-{stage}.json.gz') as f:
        d = json.load(f)
    assert (d['build'],d['year'],d['seed']) == (BUILD[n],y,23901)
    return d


def when(y,d):
    return date(2025+y,7,5) + timedelta(days=d)


def age(birth, stamp):
    now = when(*stamp)
    return now.year-birth['year']-int(now.month*100+now.day < birth['key'])


def eur(x):
    return round(x*1000) if x is not None else None


def employer(t):
    return 'E' if t.startswith('ext') else 'C'


def number(start,end):
    return (end[0]-start[0])*172 + end[1]-start[1]


def yearly(src,n):
    regs,states,seen,moves = {},{},{},{}
    for y in range(1,12):
        o = data(src,n,y,'opening')
        m = data(src,n,y,'market-opening')
        assert o['day']==m['day']==0 and len(o['clubs'])==272 and len(o['externalEconomy42'])==87
        reg = regs[y] = {}
        def add(p,kind,club=None):
            k = p['id']
            assert k not in reg and not p.get('owner')
            reg[k] = dict(p,g=kind,t=club)
            if kind in 'CF':
                seen.setdefault(k,(y,kind))
        for club,t in o['clubs'].items():
            for p in t['roster']:
                add(p,'C',club)
        for p in o['external42']:
            add(p,'X' if p.get('young42') else 'E',p['club'])
        for p in o['academy42']:
            add(p,'A',p['club'])
        for p in o['freeRegistration42']:
            add(p,'F')
        assert {p[0] for p in o['free']}=={k for k,p in reg.items() if p['g']=='F'}
        players = m['rows']['players']
        assert len({p['id'] for p in players})==len(players)==sum(p['g'] in 'CF' for p in reg.values())
        for p in players:
            q = reg[p['id']]
            assert (q['t'],q['age'],q['rating'])==(p['club'],p['age'],p['rating'])
            if not p['club']:
                assert eur(p.get('lastPay'))==eur(52*q['previous']['wage'] if q.get('previous') else None)
                q['audit'] = p['waiting']
        if y==11:
            continue
        d = data(src,n,y,'players')
        states[y] = {p['id']:p['rating'] for p in d['rows']+d['external42']}
        for row in d['market']:
            if row[4]=='free':
                key = (row[2],y,row[1],row[5])
                assert row[0]==y and row[7]=='Transfervrij' and not row[6] and key not in moves
                moves[key] = row
    return regs,states,seen,moves


def origin(start,k,school):
    if k in start:
        return {'C':'speelbaar S1','F':'vrij S1','E':'extern S1','X':'externe jeugd S1'}[start[k]['g']]
    if school:
        return 'nieuwe externe jeugd' if school.startswith('ext') else 'nieuwe speelbare jeugd'
    assert k.startswith('herstart-'), k
    return 'doorstart'


def reconstruct(src,n):
    events = sorted(LEAVE|JOBS|{'Voorcontract uitgevoerd','Huur','Transfervrij','Doorstart'})
    raw = json.loads(subprocess.check_output(['node','-e',READ,src/'after-10.v8',json.dumps(events)]))
    assert (raw['build'],raw['seed'],raw['world'],raw['half'],raw['year'],raw['day']) == (BUILD[n],23901,23901,20,11,0)
    assert raw['seasons']==[[y,False] for y in range(10,0,-1)]
    regs,states,seen,moves = yearly(src,n)
    tx = {(r[2],r[0],r[1],r[5]):r for r in raw['tx']}
    assert len(tx)==len(raw['tx']) and {x:r for x,r in tx.items() if x[1]<11}==moves
    people,spells,pre,ends,opened = {},[],[],{},{}
    changes = []
    for k,name,final,birth,school,stop,day,job,history in raw['people']:
        assert k not in people and regs[11].get(k,{}).get('g','-')==final
        source = origin(regs[1],k,school)
        if stop:
            ends[k] = (stop,day)
        first = seen.get(k,(None,None))
        person = people[k] = dict(proef=n,id=k,naam=name,oorsprong=source,eerste=first[0],markt=first[1])
        done = {(y,d,t) for y,d,e,t,*_ in history if e=='Voorcontract uitgevoerd'}
        recorded = {(y,d,t) for y,d,e,t,*_ in history if e=='Transfervrij'}
        s1 = regs[1].get(k,{})
        paid = (s1['t'],eur(s1['weekly'])) if s1.get('g') in ('C','E') else None
        active = None
        previous = (1,0)
        visible = 'start' if s1.get('g') in ('C','F') else None
        contact = (1,0,'start',s1['t']) if visible else None
        # The initial free stock has prior20, yet no departure event in S1.
        if s1.get('g')=='F':
            r = s1['previous']
            paid = (r['club'],eur(r['wage']))
            history.insert(0,[1,0,'start',r['club'],0,r.get('exit42')])
        def transition(year,route,before,after):
            if (before and before.startswith('ext')) or (after and after.startswith('ext')):
                changes.append((year,k,route,before,after))

        def finish(end,out,t=None,salary=None,level=None):
            start = (active['s'],active['d'])
            assert start<=end<=END
            active.update(eind_s=end[0],eind_d=end[1],uit=out,naar=t,nieuw=salary,
                          wacht=number(start,end),kalender=(when(*end)-when(*start)).days)
            # Select the first day-zero observation inside this spell.
            # An executed pre-contract never enters the public opening list.
            obs = []
            for year in range(start[0],end[0]+1):
                if (start<(year,0) or active['reden']=='start') and (year,0)<=end:
                    p = regs[year].get(k)
                    assert p and p['g']=='F' and (year,k) not in opened,(year,k,active,p)
                    old = p.get('previous') or {}
                    assert (old.get('club'),eur(old.get('wage'))) == (active['van'] if active['oud'] else None,active['oud']), (year,k,active,p)
                    assert age(birth,(year,0))==p['age'],(year,k,birth,p)
                    opened[year,k] = active
                    obs.append(year)
            if obs:
                moment = (obs[0],0)
                rating = regs[obs[0]][k]['rating']
                sample = 'opening'
            elif level is not None:
                moment,rating,sample = end,level,'ondertekening'
            else:
                assert stop==start[0] and day==172 and k in states[stop], (k,active)
                moment,rating,sample = end,states[stop][k],'slot'
            active.update(peiling=sample,meet_s=moment[0],meet_d=moment[1],leeftijd=age(birth,moment),
                          niveau=rating,openingen=len(obs))
            if active['oud']:
                transition(start[0],'afloop',active['van'],None)
            if t:
                transition(end[0],'vrij',None,t)
            spells.append(active)
        for y,d,e,t,value,tag in history:
            assert previous<=(y,d)<=END,(k,previous,(y,d))
            # Contractual pay may change at promotion and relegation.
            # Start each season from the real wage at that opening.
            if paid and previous[0]<y:
                current = regs[y][k]
                assert current['t']==paid[0]
                paid = (current['t'],eur(current['weekly']))
            previous = (y,d)
            if e in LEAVE or e=='start':
                assert active is None
                if e.startswith('Jeugd'):
                    assert not paid
                elif not paid:
                    # An insolvency restart creates a paid squad directly.
                    p = regs[y][k]
                    assert p['g']=='C' and k.startswith('herstart-')
                    paid = (p['t'],eur(p['weekly']))
                assert not paid or paid[0]==t,(k,paid,t,e)
                active = dict(person,s=y,d=d,reden=e,grond=tag,van=t,oud=paid[1] if paid else None,
                              eerder=visible or 'eerste vrij')
                paid = None
            if e in JOBS:
                if active:
                    assert e=='Contract' and (y,d,t) in recorded
                    recorded.remove((y,d,t))
                    row = tx.pop((k,y,d,t))
                    assert row[3]==name and not row[6] and row[7]=='Transfervrij'
                    if (y,d,t) in done:
                        done.remove((y,d,t))
                        assert (active['s'],active['d'])==(y-1,172) and d==0
                        transition(y-1,'zomer',active['van'],t)
                        pre.append(active)
                    else:
                        finish((y,d),employer(t),t,eur(value),row[8])
                        visible = visible or 'vrij'
                        contact = contact or (active['s'],active['d'],'vrij',None)
                    active = None
                elif not paid:
                    if school:
                        transition(y,'jeugd',None,t)
                    else:
                        assert k.startswith('herstart-') and employer(t)=='C'
                elif paid[0]!=t:
                    transition(y,'koop',paid[0],t)
                paid = (t,eur(value))
                if employer(t)=='C':
                    visible = visible or 'betaald'
                    contact = contact or (y,d,e,t)
            if e in ('Huur','Doorstart') and employer(t)=='C':
                visible = visible or 'betaald'
                contact = contact or (y,d,e,t)
        assert not done and not recorded
        if stop and paid:
            transition(stop,'pensioen',paid[0],None)
        if active:
            if stop:
                finish((stop,day),'werk' if job else 'stop')
            else:
                assert final=='F'
                finish(END,'vrij')
            visible = visible or 'vrij'
            contact = contact or (active['s'],active['d'],'vrij',None)
        if first[0]:
            assert contact and contact[:2]<=(first[0],0),(k,contact,first)
        fact = contact or (None,None,None,None)
        person.update(eerder=visible,feit_s=fact[0],feit_d=fact[1],feit=fact[2],club=fact[3],slot=final)
    assert not tx
    assert sum(p['uit'] in 'CE' for p in spells)+len(pre)==len(raw['tx'])
    assert len(pre)==(2468 if n==257 else 2220)
    assert set(opened)=={(y,k) for y,r in regs.items() for k,p in r.items() if p['g']=='F'}
    for y,r in regs.items():
        assert r.keys()<=people.keys()
        if y<11:
            assert all(ends[k][0]==y for k in r.keys()-regs[y+1].keys())
    assert sum(p['openingen'] for p in spells)==len(opened)
    print(n,len(people),len(spells),'vrije periodes',len(pre),'voorcontracten',Counter(a['uit'] for a in spells),flush=True)
    return regs,people,spells,opened,pre,changes


def avg(rows,key):
    return round(mean(p[key] for p in rows),2) if rows else None


def med(rows,key):
    values = [p[key] for p in rows if p.get(key) is not None]
    return median(values) if values else None


def groups(rows,key):
    grouped = defaultdict(list)
    for row in rows:
        grouped[key(row)].append(row)
    return sorted(grouped.items())


def segment(p):
    g = p['oorsprong']
    if g in ('speelbaar S1','vrij S1'):
        return 'vanaf start zichtbaar'
    if g in ('extern S1','externe jeugd S1'):
        return 'later zichtbaar uit S1'
    return 'later ontstaan'


def outcome(rows):
    returns = [p for p in rows if p['uit'] in 'CE']
    known = [p for p in returns if p['oud']]
    eligible = [p for p in rows if number((p['s'],p['d']),END)>=172]
    def at_year(p):
        if (p['eind_s'],p['eind_d']) <= ((p['s']+1,p['d']) if p['d'] else (p['s'],172)):
            return p['uit']
        return 'vrij'
    today = Counter(p['uit'] for p in rows)
    later = Counter(map(at_year,eligible))
    assert sum(today[k] for k in ('C','E','stop','werk','vrij'))==len(rows)
    return dict(n=len(rows),personen=len({p['id'] for p in rows}),
                leeftijd=avg(rows,'leeftijd'),niveau=avg(rows,'niveau'),vanaf80=sum(p['niveau']>=80 for p in rows),
                vorig_gevuld=sum(bool(p['oud']) for p in rows),vorig=med(rows,'oud'),
                C=today['C'],E=today['E'],ander_werk=today['werk'],gestopt=today['stop'],open=today['vrij'],
                nieuw=med(returns,'nieuw'),paar=len(known),lager=sum(p['nieuw']<p['oud'] for p in known),
                verschil=med([dict(x=p['nieuw']-p['oud']) for p in known],'x'),
                spel_baan=med(returns,'wacht'),dagen_baan=med(returns,'kalender'),
                spel_stop=med([p for p in rows if p['uit'] in ('stop','werk')],'wacht'),
                spel_open=med([p for p in rows if p['uit']=='vrij'],'wacht'),
                jaar_n=len(eligible),jaar_C=later['C'],jaar_E=later['E'],
                jaar_uit=later['stop']+later['werk'],jaar_vrij=later['vrij'])


def flow(n,a,b,regs,spells,opened):
    counts = Counter((regs[a].get(k,{}).get('g','+'),regs[b].get(k,{}).get('g','-'))
                     for k in regs[a].keys()|regs[b].keys())
    r = dict(proef=n,start=a,slot=b)
    for g in 'EF':
        before = sum(x['g']==g for x in regs[a].values())
        after = sum(x['g']==g for x in regs[b].values())
        r[g+'_start'],r[g+'_slot'] = before,after
        r[g+'_beide'] = counts[g,g]
        incoming = {x+'_naar_'+g: counts[x,g] for x in '+CEFAX' if x!=g}
        outgoing = {g+'_naar_'+x: counts[g,x] for x in 'CEFAX-' if x!=g}
        r.update(incoming,**outgoing)
        assert before-sum(outgoing.values())==counts[g,g]==after-sum(incoming.values())
    active = [p for p in spells if a<=p['s']<b and p['reden']!='start']
    done = [p for p in spells if a<=p['eind_s']<b and p['uit']!='vrij']
    assert r['F_start']+len(active)-len(done)==r['F_slot']
    r.update(opnieuw_vrij=sum(opened[a,k] is not opened[b,k] for k in regs[a] if (a,k) in opened and (b,k) in opened),
             vrijgekomen=len(active),afloop_E=sum(p['reden']=='Einde contract' for p in active),
             afloop_C=sum(p['reden']=='Contract afgelopen' for p in active),
             ontbonden=sum(p['reden']=='Contract ontbonden' for p in active),
             failliet=sum(p['reden']=='Faillissement' for p in active),
             leerling=sum(not p['oud'] for p in active),
             baan_C=sum(p['uit']=='C' for p in done),baan_E=sum(p['uit']=='E' for p in done),
             uitgestroomd=sum(p['uit'] in ('stop','werk') for p in done))
    return r


def verify(n,regs,people,spells,opened):
    def read(rel):
        with (DOC/rel).open(encoding='utf-8-sig',newline='') as f:
            return list(csv.DictReader(f,delimiter=';'))
    if n==121:
        test = {(p['id'],p['s']):p for p in spells if p['reden']=='Einde contract' and p['s']<=9}
        assert len(test)==677
        for row in read('buiten121/vrij.csv'):
            p = test.pop((row['id'],int(row['S'])))
            assert (p['van'],p['grond'])==(row['werkgever'],row['reden'])
            if p['eind_s']>=10:
                assert row['uitkomst']=='nog vrij'
            else:
                result = {'C':'club','E':'extern','werk':'gestopt','stop':'gestopt'}[p['uit']]
                assert (result,p['eind_s'],p['eind_d'],p['naar'] or '')==(row['uitkomst'],int(row['jaar']),int(row['dag']),row['naar'])
        assert not test
    else:
        for row in read('duur257/aanvoer/vrij.csv'):
            if row['herkomst']!='alle':
                continue
            y = int(row['opening'])
            group = [p for p in regs[y].values() if p['g']=='F']
            assert len(group)==int(row['n'])
            assert avg(group,'age')==float(row['leeftijd']) and avg(group,'rating')==float(row['rating'])
            if y<11:
                moved = Counter(regs[y+1].get(p['id'],{}).get('g','-') for p in group)
                for code,col in zip('CEF-',('volgende_speelbaar','volgende_extern','volgende_vrij','gestopt')):
                    assert moved[code]==int(row[col])
        first = Counter(p['oorsprong'] for p in people.values() if (p['eerste'] or 0)>1)
        assert first['extern S1']==708 and sum(first.values())==2547


def study(out,n,src):
    regs,people,spells,opened,pre,changes = reconstruct(src,n)
    verify(n,regs,people,spells,opened)
    if n==121:
        with (DOC/'buiten121/mutaties.csv').open(encoding='utf-8-sig',newline='') as f:
            before = Counter((int(r['S']),r['id'],r['route'],r['van'] if r['route'] not in ('vrij','jeugd') else None,
                              r['naar'] if r['route'] not in ('pensioen','afloop') else None)
                             for r in csv.DictReader(f,delimiter=';') if r['route']!='huur')
        here = Counter(row for row in changes if row[0]<10)
        assert before==here,(len(before-here),len(here-before),list(before-here)[:4],list(here-before)[:4])
    for y in range(1,11):
        old = {k:p['t'] for k,p in regs[y].items() if p['g']=='E'}
        new = {k:p['t'] for k,p in regs[y+1].items() if p['g']=='E'}
        active = old.copy()
        tally = Counter()
        for year,k,route,before,after in changes:
            if year!=y:
                continue
            left = before and before.startswith('ext')
            joined = after and after.startswith('ext')
            if left:
                assert active.pop(k)==before
            if joined:
                assert k not in active
                active[k] = after
            tally[route,'intern' if left and joined else 'uit' if left else 'in'] += 1
        assert active==new,(n,y,len(active),len(new))
        out['extern'].append(dict(proef=n,S=y,begin=len(old),jeugd=tally['jeugd','in'],vrij=tally['vrij','in'],
                 gekocht=tally['koop','in'],zomer_in=tally['zomer','in'],verkocht=tally['koop','uit'],
                 zomer_uit=tally['zomer','uit'],pensioen=tally['pensioen','uit'],vrijgekomen=tally['afloop','uit'],
                 slot=len(new),intern_koop=tally['koop','intern'],intern_zomer=tally['zomer','intern']))
    spells.sort(key=lambda p:(p['s'],p['d'],p['id']))
    out['periodes'].extend(spells)
    first = {}
    for p in spells:
        first.setdefault(p['id'],p)
    for what,rows in [('periodes',spells),('eerste periode',list(first.values())),
                      ('eerste peiling vrij',[p for p in spells if p['openingen'] and p['markt']=='F' and p['eerste']==p['meet_s']])]:
        for label,func in [('alle',lambda p:'totaal'),('basis',segment),('herkomst',lambda p:p['oorsprong']),
                           ('vrijgave',lambda p:p['reden']),('eerder op markt',lambda p:p['eerder']),
                           ('vorig werk',lambda p:employer(p['van']) if p['oud'] else 'school'),
                           ('meetmoment',lambda p:p['peiling']),
                           ('niveau',lambda p:'80+' if p['niveau']>=80 else '60-79' if p['niveau']>=60 else 'onder 60'),
                           ('leeftijd',lambda p:'t/m 22' if p['leeftijd']<23 else '23-29' if p['leeftijd']<30 else '30+')]:
            for group,items in groups(rows,func):
                out['terugkeer'].append(dict(proef=n,selectie=what,indeling=label,groep=group,**outcome(items)))
    for label,low,high in [('S1-4',1,4),('S5-8',5,8),('S9',9,9),('S10',10,10)]:
        ext = [p for p in spells if p['reden']=='Einde contract' and low<=p['s']<=high]
        out['terugkeer'].append(dict(proef=n,selectie='extern afgelopen',indeling='seizoen',groep=label,**outcome(ext)))
    # Locate previously employed professionals reaching the old C/F market
    # for the first time, including temporary work between two openings.
    identified = []
    for k,p in sorted(people.items()):
        y = p['eerste']
        if not y:
            continue
        x = regs[y][k]
        spell = opened.get((y,k),{})
        identified.append(dict(p,leeftijd=x['age'],niveau=x['rating'],loon=eur(x.get('weekly')),
                               vorig=spell.get('oud'),dienst=x['t'],wacht=number((spell['s'],spell['d']),(y,0)) if spell else None,
                               einde=spell.get('uit'),nieuw=spell.get('nieuw')))
    out['personen'].extend(identified)
    for p in sorted(people.values(),key=lambda x:x['id']):
        if not p['eerste']:
            out['personen'].append(p)
    for group,items in groups(people.values(),lambda p:p['oorsprong']):
        status = Counter(p['markt'] for p in items)
        no = [p for p in items if not p['markt']]
        out['oorsprong'].append(dict(proef=n,groep=group,wereld=len(items),eerste_C=status['C'],eerste_F=status['F'],
                    geen_peiling=len(no),toch_huur=sum(p['feit']=='Huur' for p in no),
                    toch_anders=sum(bool(p['feit']) and p['feit']!='Huur' for p in no),
                    huur_voor_F=sum(p['markt']=='F' and p['feit']=='Huur' for p in items),
                    C_slot=sum(p['slot']=='C' for p in items),E_slot=sum(p['slot']=='E' for p in items),
                    F_slot=sum(p['slot']=='F' for p in items),in_opleiding=sum(p['slot'] in 'AX' for p in items),
                    gestopt=sum(p['slot']=='-' for p in items)))
    for (period,g,status),items in groups(identified,lambda p:('S1' if p['eerste']==1 else 'S2-11',p['oorsprong'],p['markt'])):
        out['zicht'].append(dict(proef=n,periode=period,groep=g,eerste=status,n=len(items),
                leeftijd=avg(items,'leeftijd'),niveau=avg(items,'niveau'),loon=med(items,'loon'),vorig=med(items,'vorig'),
                mediaan_wacht=med(items,'wacht'),nieuw=med(items,'nieuw'),
                eerste_feit_huur=sum(p['feit']=='Huur' for p in items),
                eerste_feit_vrij=sum(p['feit']=='vrij' for p in items),
                eerste_feit_betaald=sum(p['eerder']=='betaald' and p['feit']!='Huur' for p in items)))
    for y,r in regs.items():
        for status in 'EF':
            rows = []
            for k,p in r.items():
                if p['g']!=status:
                    continue
                q = people[k]
                free = opened.get((y,k))
                last = employer(free['van']) if free and free['oud'] else 'school' if free else 'E'
                rows.append(dict(q,loon=eur(p.get('weekly')),leeftijd=p['age'],niveau=p['rating'],laatste=last,
                    oud=free and free['oud'],wacht=number((free['s'],free['d']),(y,0)) if free else None,
                    audit=p.get('audit'),nieuw=free and free['nieuw'],uit=free and free['uit']))
            for label,func in [('alle',lambda p:'totaal'),('basis',segment),('herkomst',lambda p:p['oorsprong']),
                               ('voorganger',lambda p:p['laatste'])]:
                for group,items in groups(rows,func):
                    dest = Counter(x['uit'] for x in items)
                    out['standen'].append(dict(proef=n,opening=y,status=status,indeling=label,groep=group,n=len(items),
                        leeftijd=avg(items,'leeftijd'),niveau=avg(items,'niveau'),vanaf80=sum(p['niveau']>=80 for p in items),
                        loon=med(items,'loon'),vorig=med(items,'oud'),nieuw=med(items,'nieuw'),
                        wacht=avg(items,'wacht') if status=='F' else None,
                        audit=round(172*mean(p['audit'] for p in items),2) if status=='F' else None,
                        eerste_zicht=sum(p['eerste']==y for p in items),
                        wacht_nul=sum(p['wacht']==0 for p in items),
                        wacht_min_jaar=sum((p['wacht'] or 0)>=172 for p in items),
                        naar_C=dest['C'],naar_E=dest['E'],stop=dest['werk']+dest['stop'],open=dest['vrij']))
    for a,b in [(y,y+1) for y in range(1,11)]+[(1,5),(5,11),(1,11)]:
        both = flow(n,a,b,regs,spells,opened)
        out['balans'].append(both)
        rows = [r for r in out['extern'] if r['proef']==n and a<=r['S']<b]
        totals = Counter()
        for row in rows:
            totals.update(row)
        assert totals['vrij']==both['baan_E'] and totals['vrijgekomen']==both['afloop_E']
        to_free = totals['vrijgekomen']-totals['vrij']
        from_clubs = both['afloop_C']+both['ontbonden']+both['failliet']-both['baan_C']
        paid = totals['gekocht']-totals['verkocht']
        summer = totals['zomer_in']-totals['zomer_uit']
        assert both['F_start']+to_free+from_clubs+both['leerling']-both['uitgestroomd']==both['F_slot']
        assert both['E_start']-to_free+paid+summer+totals['jeugd']-totals['pensioen']==both['E_slot']
        out['samen'].append(dict(proef=n,start=a,slot=b,E_begin=both['E_start'],E_eind=both['E_slot'],
             E_via_vrij=-to_free,E_via_koop=paid,E_via_voorcontract=summer,E_direct_jeugd=totals['jeugd'],
             E_gestopt=-totals['pensioen'],F_begin=both['F_start'],F_eind=both['F_slot'],
             F_via_extern=to_free,F_via_speelbaar=from_clubs,F_direct_jeugd=both['leerling'],
             F_gestopt=-both['uitgestroomd']))
    print(n,len(identified),'eerste peilingen',len(pre),'vooraf afgesproken',len(opened),'vrije registraties',flush=True)


def save(out,folder):
    folder.mkdir(exist_ok=True,parents=True)
    for name,rows in out.items():
        buf = io.StringIO(newline='')
        w = csv.DictWriter(buf,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
        raw = buf.getvalue().encode('utf-8-sig')
        ext = '.csv'
        if name in ('personen','periodes'):
            raw = gzip.compress(raw,mtime=0)
            ext += '.gz'
        (folder/(name+ext)).write_bytes(raw)


if __name__=='__main__':
    args = ArgumentParser()
    args.add_argument('bron',type=Path,help='Map met controle121 en controle257')
    args.add_argument('doel',type=Path)
    opt = args.parse_args()
    outputs = defaultdict(list)
    for version in (257,121):
        study(outputs,version,opt.bron/f'controle{version}/dist/sim-23901-20')
    save(outputs,opt.doel)
