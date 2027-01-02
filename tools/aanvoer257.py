"""Aanvoer en opvolging in proef 257. Lees de lokale bronbestanden zonder speldagen te simuleren."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
import csv
import gzip
import json
from math import exp
from pathlib import Path
from statistics import median, mean
import subprocess

BUILD='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
CUTS=(70,80,85,90,93,95)
NAMES={'C':'speelbaar','E':'extern','A':'opleiding','X':'externe opleiding','F':'vrij','-':'uit register'}
EIGHT={'nBEL','nGER','nENG','nFRA','nITA','nNED','nPOR','nESP'}
# As in leeftijdsgolf49.mjs, use the saved world for birth years and individual
# skills. No source code from a checkpoint is executed. Do not retain the data
# from the previous V8 process in memory when opening the next one.
ATTRIBUTES="""
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const [,dir,s,b]=process.argv,y=Number(s);
const data=deserialize(y===1?gunzipSync(file(dir+'/before-1-0.v8.gz')):file(dir+'/after-'+(y-1)+'.v8'));
const w=data.w;
assert.deepEqual([data.build,data.seed,data.half,w.year,w.day,w.seed],[b,23901,20,y,0,23901]);
const rows=[];
function add(a,g,club){
 for(const p of a||[])rows.push([p.id,g|| (p.young42?'X':'E'),club,p.birth.year,p.age,
  [p.power,p.aim,p.mass,p.stamina],p.potential,p.school29?.slice(0,5),p.name,p.week17]);
}
for(const t of Object.values(w.teams)){
 add(t.roster,'C',t.id);add(t.intake14?.players,'A',t.id)
}
for(const n of Object.values(w.globe20.nations))add(n.depth21,null,n.employer42?.id);
add(w.free,'F',null);
const exits=[];
for(const [id,,,,,,,,,record] of w.globe20.retired||[]){
 const life=JSON.parse(record);
 if(life.end26===y-1)exits.push(id)
}
console.log(JSON.stringify([rows,exits]));
"""


def load(path,y,stage):
    with gzip.open(path / f'season-{y}-{stage}.json.gz') as f:
        d=json.load(f)
    assert (d['build'],d['year'],d['seed'])==(BUILD,y,23901)
    return d


def opening(path,y):
    d=load(path,y,'opening')
    assert d['day']==0 and len(d['clubs'])==272 and len(d['externalEconomy42'])==87
    rows={}
    def add(x,g,club=None,rank=None):
        assert x['id'] not in rows and not x.get('owner')
        rows[x['id']]=dict(x,g=g,club=club,rank=rank)
    for k,t in d['clubs'].items():
        for rank,x in enumerate(sorted(t['roster'],key=lambda x:(-x['rating'],x['id'])),1):
            add(x,'C',k,rank)
    for x in d['external42']:add(x,'X' if x.get('young42') else 'E',x['club'])
    for x in d['academy42']:add(x,'A',x['club'])
    for x in d['freeRegistration42']:add(x,'F')
    assert {x[0] for x in d['free']}=={k for k,p in rows.items() if p['g']=='F'}
    market=load(path,y,'market-opening')['rows']['players']
    waiting={p['id']:p for p in market if not p['club']}
    assert set(waiting)=={k for k,p in rows.items() if p['g']=='F'}
    for k,data in waiting.items():
        # The market audit treats a mutual exit as a year-end exit. Use
        # the recorded calendar day as searchYears41 does, before preferences.
        prior=rows[k].get('previous') or {}
        since=data['since']
        if prior.get('exit42')=='mutual':
            assert 0<=prior['day']<=172 and prior['year']==rows[k]['since']
            since=prior['year']+prior['day']/172
        rows[k].update(waiting=max(0,y-since),audit_wait=data['waiting'],since_market=since)
    raw,exits=json.loads(subprocess.check_output(['node','--input-type=module','-e',ATTRIBUTES,
                                                 str(path),str(y),BUILD]))
    assert len({x[0] for x in raw})==len(rows)==len(raw)
    for k,g,t,birth,age,a,pot,school,name,weekly in raw:
        p=rows[k]
        assert (g,t,age,(sum(a)+2)//4)==(p['g'],p['club'],p['age'],p['rating']),(k,y)
        if g in 'CE':assert p['weekly']==weekly and weekly>0
        p.update(birth=birth,attrs=a,school=school,name=name,potential=pot)
    return rows,set(exits),d['externalEconomy42']


def avg(values):
    seq=list(values)
    return round(mean(seq),2) if seq else None


def med(values):
    seq=list(values)
    return round(median(seq),2) if seq else None


def stats(group):
    pay=[round(x['weekly']*1000) for x in group if x.get('weekly') is not None]
    return dict(n=len(group),leeftijd=avg(x['age'] for x in group),rating=avg(x['rating'] for x in group),
                mediaan_rating=med(x['rating'] for x in group),betaald=len(pay),weekloon=avg(pay),
                mediaan_weekloon=med(pay),**{'vanaf_'+str(c):sum(x['rating']>=c for x in group) for c in CUTS})


def generation(p):
    if p['school']:return 'extern opgeleid' if p['school'][0].startswith('ext') else 'speelbaar opgeleid'
    if p['id'].startswith('herstart-'):return 'doorstart'
    return 'oorspronkelijke spelers'


def emit(out,name,rows):
    with (out / (name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        w.writeheader()
        w.writerows(rows)


def draw_interval(education,target):
    # The source uses U(0,1) for the logistic draw and a sum of three
    # further uniform draws. Bound the latter on each interval using its
    # exact CDF. Include both extremes of the possible cohort term.
    def cdf(t):
        return (t**3-3*max(0,t-1)**3+3*max(0,t-2)**3)/6
    step=1/64
    mass=[cdf((i+1)*step)-cdf(i*step) for i in range(3*64)]
    assert abs(sum(mass)-1)<1e-10
    base=target-27-53*education**1.35
    def tail(x):
        return sum(m/(1+exp((x-6*(i*step-1.5))/3.25)) for i,m in enumerate(mass))
    return tail(base+1.2),tail(base-1.2-6*step)


def admissions(path,files):
    offers=defaultdict(Counter)
    schools={}
    training=defaultdict(list)
    for y in range(1,11):
        with gzip.open(path / f'spelers44-{y}.jsonl.gz') as f:
            for line in f:
                # The audit also contains very large national line-ups.
                if not any(k in line[:55] for k in (b'"instroom"',b'"leerling"',b'"bod"',b'"keuze"',b'"antwoord"',b'"route"',b'"vrij contract"')):
                    continue
                year,day,kind,key,t,*a=json.loads(line)
                if kind=='instroom':
                    if 1<=t<=9:training[t+1,key.startswith('ext')].append(tuple(a))
                elif kind=='leerling':
                    cohort,name,nat,age,level,*fields=a
                    if year==cohort:
                        schools.setdefault(key,dict(year=cohort,club=t,name=name,rating=level,age=age))
                    if fields[4] is not None:
                        offers[key]['known']=max(offers[key]['known'],len(fields[4]))
                elif kind=='bod' and not a[4]:offers[key]['bid']+=1
                elif kind=='keuze':
                    offers[key]['review']+=1
                    if a[6] is False:offers[key]['refusal']+=1
                elif kind=='antwoord' and a[0]:offers[key]['signed']+=1
                elif kind=='vrij contract':offers[key]['free']+=1
                elif kind=='route':
                    offers[key][a[2]]+=1
                    if a[2]=='outside':
                        offers[key]['end_age']=a[0]
                        offers[key]['end_rating']=a[4]
    for k,p in schools.items():
        if p['rating']<80:continue
        s=offers[k]
        files['talenten'].append(dict(id=k,naam=p['name'],opleiding=p['club'],start=p['year'],rating=p['rating'],
             bekend_max=s['known'],biedingen=s['bid'],getoetst=s['review'],geweigerd=s['refusal'],
             getekend=s['signed'],via_vrij=s['free'],gestopt=s['outside'],laatste_rating=s.get('end_rating')))
    for (year,ext),items in sorted(training.items()):
        assert all(0<=e<=1 for e,_ in items)
        assert len(items)==sum(x['year']==year and x['club'].startswith('ext')==ext for x in schools.values())
        files['instroom'].append(dict(jaargang=year,school='extern' if ext else 'speelbaar',aantal=len(items),
              opleiding=round(mean(e for e,r in items),4),max_opleiding=round(max(e for e,r in items),4),
              hoog=sum(e>=.8 for e,r in items),zeer_hoog=sum(e>=.9 for e,r in items),
              vanaf_84_5=sum(r>=84.5 for e,r in items),hoog_vanaf_84_5=sum(e>=.8 and r>=84.5 for e,r in items),
              zeer_hoog_vanaf_84_5=sum(e>=.9 and r>=84.5 for e,r in items)))
    for external in (False,True):
        data=[pair for (_,g),items in training.items() if g==external for pair in items]
        for target in [84.5,89.5]:
            bounds={e:draw_interval(e,target) for e in {edu for edu,_ in data}}
            files['kansen'].append(dict(school='extern' if external else 'speelbaar',
               vanaf=target,aantal=len(data),waargenomen=sum(r>=target for e,r in data),
               verwachting_min=round(sum(bounds[e][0] for e,r in data),4),
               verwachting_max=round(sum(bounds[e][1] for e,r in data),4)))
    for (year,clubgroup) in sorted({(x['year'],x['club'].startswith('ext')) for x in schools.values()}):
        group=[dict(p,id=k) for k,p in schools.items() if p['year']==year and p['club'].startswith('ext')==clubgroup]
        stars=[offers[p['id']] for p in group if p['rating']>=80]
        files['lichting'].append(dict(jaargang=year,school='extern' if clubgroup else 'speelbaar',
              **stats(group),bekend_80=sum(bool(s['known']) for s in stars),bod_80=sum(bool(s['bid']) for s in stars),
              weigering_80=sum(bool(s['refusal']) for s in stars),getekend_80=sum(bool(s['signed']) for s in stars),
              via_vrij_80=sum(bool(s['free']) for s in stars),gestopt_80=sum(bool(s['outside']) for s in stars)))
    return schools,offers


def market(path,files,y,expected,totals):
    d=load(path,y,'players')
    moves={(x[1],x[2],x[4],x[5]):x for x in d['market'] if x[7] in ('Huur','Transfer')}
    flows=d['externalFlows42']
    assert len(flows)==int(expected['extern'])
    assert sum(max(0,x['fee']) for x in flows)*1000==int(expected['verkocht'])
    assert sum(max(0,-x['fee']) for x in flows)*1000==int(expected['gekocht'])
    grouped=defaultdict(list)
    for x in flows:
        r=moves[x['day'],x['id'],x['from'],x['to']]
        assert r[0]==y and r[6]==x['price'] and (r[7]=='Huur')==x['loan']
        origin,dest=x['from'].startswith('ext'),x['to'].startswith('ext')
        assert origin or dest
        direction='tussen externe clubs' if origin and dest else 'naar speelbaar' if origin else 'naar extern'
        grouped[r[7],direction].append(dict(x,rating=r[8]))
    for (kind,direction),items in sorted(grouped.items()):
        files['grensverkeer'].append(dict(seizoen=y,soort=kind,richting=direction,**stats(items),
            koopsom_of_huur=sum(x['price'] for x in items)*1000,tekengeld=sum(x['signing'] for x in items)*1000))
        totals[kind,direction].extend(items)


def available(files,y,regs):
    before=regs[y-1]
    after=regs[y] if y<len(regs) else {}
    free=defaultdict(list)
    for k,p in before.items():
        if p['g']=='F':
            free['alle'].append(p)
            prior=p.get('previous') or {}
            free[('extern' if prior['club'].startswith('ext') else 'speelbaar') if prior.get('club') else 'zonder vorige werkgever'].append(p)
    for group,players in free.items():
        previous=[(p.get('previous') or {}).get('wage') for p in players]
        has_next=y<len(regs)
        nextpaid=[after[p['id']] for p in players if after.get(p['id'],{}).get('g') in ('C','E')]
        counts=Counter(after.get(p['id'],{}).get('g','-') for p in players)
        assert sum(counts[g] for g in 'CEF-')==len(players)
        files['vrij'].append(dict(opening=y,herkomst=group,**stats(players),
             wacht_seizoenen=avg(p['waiting'] for p in players),audit_wacht=avg(p['audit_wait'] for p in players),
             wederzijds=sum((p.get('previous') or {}).get('exit42')=='mutual' for p in players),
             weer_vrij=sum(after.get(p['id'],{}).get('g')=='F' and after[p['id']]['since_market']!=p['since_market'] for p in players) if has_next else None,
             mediaan_vorig_weekloon=med(round(1000*x) for x in previous if x is not None),
             volgende_speelbaar=counts['C'] if has_next else None,volgende_extern=counts['E'] if has_next else None,
             volgende_vrij=counts['F'] if has_next else None,gestopt=counts['-'] if has_next else None,mediaan_nieuw_weekloon=med(round(1000*x['weekly']) for x in nextpaid)))

def history(path,old,regs,files):
    for version in ('2.41','257'):
        for year in range(1,12):
            if version=='2.41':
                with gzip.open(old/f'season-{year}-opening.json.gz') as f:d=json.load(f)
                assert (d['build'],d['seed'],d['day'],d['year'])==(
                  '787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d',23901,0,year)
            else:d=load(path,year,'opening')
            allplayers=[p for t in d['clubs'].values() for p in t['roster']]
            active={p['id']:p for p in allplayers}
            assert len(active)==len(allplayers) and len(d['clubs'])==272
            top={k for k,p in active.items() if p['rating']>=90}
            if year==1:original=active;first=top
            retained=len(first&top)
            climbed=len((top-first)&original.keys())
            new=len(top-original.keys())
            assert retained+climbed+new==len(top)
            files['vergelijking'].append(dict(proef=version,opening=year,profcontracten=len(active),vanaf90=len(top),
                uit_begintop=retained,gezakt=len((first-top)&active.keys()),uit_selecties=len(first-active.keys()),
                gestegen=climbed,buiten_beginselecties=new,mediaan_leeftijd=med(active[k]['age'] for k in top),
                mediaan_weekloon=med(round(1000*active[k]['weekly']) for k in top)))
    assert files['vergelijking'][0]['vanaf90']==36 and files['vergelijking'][10]['vanaf90']==18
    first=regs[0]
    for k,p in sorted(first.items()):
        if p['g']!='E' or p['rating']<90:continue
        y=next(y for y,r in enumerate(regs,1) if r.get(k,{}).get('g')!='E')
        last=regs[y-2][k]
        hired=next((year for year,r in enumerate(regs,1) if r.get(k,{}).get('g')=='C'),None)
        nextclub=regs[hired-1][k] if hired else None
        event=None
        if nextclub:
            for year in range(1,hired+1):
                found=[a for a in load(path,year,'players')['market'] if a[2]==k and a[4]=='free']
                if found:
                    event=min(found,key=lambda r:r[1])
                    break
            assert event and event[5]==nextclub['club'] and event[6]==0 and event[7]=='Transfervrij'
        files['buitentop'].append(dict(id=k,naam=p['name'],leeftijd_start=p['age'],rating_start=p['rating'],
              club_start=p['club'],laatste_externe_opening=y-1,rating=last['rating'],loon=round(1000*last['weekly']),
              volgende=NAMES[regs[y-1].get(k,{}).get('g','-')],jaar=event[0] if event else None,
              dag=event[1] if event else None,route=event[7] if event else None,club=event[5] if event else None,
              eerste_speelbare_opening=hired,loon_nieuwe_opening=round(1000*nextclub['weekly']) if nextclub else None))


def decisions(path,out):
    """Read actual pre-contract comparisons separately from the closing ledger."""
    rows=[]
    for year in range(1,11):
        with gzip.open(path / f'season-{year}-events.jsonl.gz') as f:
            for line in f:
                if b'"event":"pre-decision"' not in line[:70]:
                    continue
                x=json.loads(line)
                assert x['year']==year and x['event']=='pre-decision'
                q=x.get('assessment')
                if not q:continue  # no valid alternative
                renewal=q.get('renewal')
                assert q['valid']>0 and q['choice'] in ('move','renew','wait')
                assert bool(renewal)==(q['home']=='offer')
                assert bool(x.get('winner'))==(q['choice']=='move')
                assert x['kept']==(q['choice']=='renew')
                rows.append(dict(seizoen=year,dag=x['day'],speler=x['player'],rating=x['rating'],
                      werkgever=x['club'],geldige_alternatieven=q['valid'],behoud=q['home'],
                      weekloon=round(1000*renewal[0]) if renewal else None,
                      tekengeld=round(1000*renewal[3]) if renewal else None,
                      besluit=q['choice'],naar=x.get('winner')))
    assert len({(r['seizoen'],r['dag'],r['speler']) for r in rows})==len(rows)
    emit(out,'voorcontracten',rows)
    print(len(rows),'besluiten bij een geldig voorcontract')


def collect(path,out,old):
    files=defaultdict(list)
    regs=[]
    for year in range(1,12):
        current,exits,economy=opening(path,year)
        if regs:
            gone=set(regs[-1])-set(current)
            assert gone<=exits,(year,len(gone),len(exits),list(gone-exits)[:4])
        regs.append(current)
        reasons=Counter()
        for t in economy:
            reasons.update((t.get('last') or {}).get('contracts',{}))
        files['werkgevers'].append(dict(opening=year,negatieve_kas=sum(t['cash']<0 for t in economy),
           opleiding=avg(t['education'] for t in economy),bereik=avg(t['reach'] for t in economy),
           verlengd=reasons['renewed'],geld=reasons['funds'],niet_nodig=reasons['notNeeded'],
           perspectief=reasons['perspective'],geen_akkoord=reasons['noDeal']))
        print('Opening',year,len(current),flush=True)
    history(path,old,regs,files)
    with (Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur257/jaartelling.csv').open(encoding='utf-8-sig') as f:
        summary=list(csv.DictReader(f))
    assert len(summary)==10
    schools,offers=admissions(path,files)
    encountered=set()
    totals=defaultdict(list)
    for year,reg in enumerate(regs,1):
        if year<=10:market(path,files,year,summary[year-1],totals)
        available(files,year,regs)
        groups=defaultdict(list)
        for k,p in reg.items():
            groups['wereld'].append(p)
            if p['rating']>=90:groups['wereld vanaf 90'].append(p)
            groups[NAMES[p['g']]].append(p)
            if p.get('country') and p['country'] not in EIGHT:groups['79 externe landen '+NAMES[p['g']]].append(p)
            if p.get('rank') and p['rank']<=5:groups['beste vijf'].append(p)
            if p.get('rank') in (4,5):groups['plaats vier en vijf'].append(p)
            if p['g'] in 'CF' and k not in encountered:
                groups['eerst in speelbaar of vrij'].append(p)
                if year>1:
                    groups['nieuw zichtbaar uit '+('bestaande profgroep' if k in regs[0] and not p['school'] else generation(p))].append(p)
                encountered.add(k)
        for g,items in sorted(groups.items()):
            files['opening'].append(dict(opening=year,groep=g,**stats(items)))
        for (birth,status) in sorted({(x['birth'],x['g']) for x in reg.values()}):
            persons=[x for x in reg.values() if x['birth']==birth and x['g']==status]
            files['generaties'].append(dict(opening=year,geboortejaar=birth,groep=NAMES[status],**stats(persons)))
        for c in CUTS:
            cohort={k for k,p in reg.items() if p['rating']>=c}
            initial={k for k,p in regs[0].items() if p['rating']>=c}
            first=initial-cohort
            others=cohort-initial
            retained=len(initial&cohort)
            lost=sum(k not in reg for k in first)
            assert retained+lost+sum(k in reg for k in first)==len(initial)
            assert retained+len(others)==len(cohort)
            files['opvolging'].append(dict(opening=year,vanaf=c,start=len(initial),behouden=retained,
                 gestopt=lost,teruggezakt=len(first)-lost,opgeklommen=sum(k in regs[0] for k in others),
                 later_in_register=sum(k not in regs[0] for k in others),totaal=len(cohort),
                 sterkste_vijf=sum((reg[k].get('rank') or 999)<=5 for k in cohort),
                 plaats_vier_vijf=sum(reg[k].get('rank') in (4,5) for k in cohort)))
        for g in ('C','E','A','X','F','wereld'):
            for low,high in ((70,80),(80,85),(85,90),(90,100)):
                items=[x for x in reg.values() if (g=='wereld' or x['g']==g) and low<=x['rating']<high]
                if not items:continue
                files['profiel'].append(dict(opening=year,groep=NAMES.get(g,g),vanaf=low,tot=high-1,**stats(items),
                       **{label:avg(x['attrs'][i] for x in items)
                          for i,label in enumerate(['kracht','precisie','massa','conditie'])}))
        if year>1:
            prev=regs[year-2]
            transitions=defaultdict(list)
            for k in sorted(reg.keys()|prev.keys()):
                original=prev.get(k)
                future=reg.get(k)
                a=original['g'] if original else '-'
                b=future['g'] if future else '-'
                transitions[a,b].append((original,future))
            for (a,b),subset in sorted(transitions.items()):
                old=[x for x,z in subset if x]
                new=[z for x,z in subset if z]
                files['wissels'].append(dict(seizoen=year-1,van=NAMES[a] if a!='-' else 'nieuw',naar=NAMES[b],
                      n=len(subset),leeftijd_oud=avg(x['age'] for x in old),rating_oud=avg(x['rating'] for x in old),
                      mediaan_weekloon_oud=med(round(1000*x['weekly']) for x in old if x.get('weekly')),
                      rating_nieuw=avg(x['rating'] for x in new),
                      mediaan_weekloon_nieuw=med(round(1000*x['weekly']) for x in new if x.get('weekly')),
                      oud80=sum(x['rating']>=80 for x in old),nieuw80=sum(x['rating']>=80 for x in new),
                      oud90=sum(x['rating']>=90 for x in old),nieuw90=sum(x['rating']>=90 for x in new)))
    for k in ('C','E'):
        first={cid for cid,p in regs[0].items() if p['g']==k}
        for cut in CUTS:
            top={cid for cid in first if regs[0][cid]['rating']>=cut}
            for dest in 'CEFAX-':
                members=[cid for cid in top if regs[-1].get(cid,{}).get('g','-')==dest]
                if not members:continue
                files['behoud'].append(dict(van=NAMES[k],vanaf=cut,naar=NAMES[dest],aantal=len(members),
                        nog_boven=sum(regs[-1].get(cid,{}).get('rating',0)>=cut for cid in members),
                        leeftijd_start=avg(regs[0][cid]['age'] for cid in members),
                        leeftijd_slot=avg(regs[-1][cid]['age'] for cid in members if cid in regs[-1]),
                        beginloon=med(round(1000*regs[0][cid]['weekly']) for cid in members),
                        eindloon=med(round(1000*regs[-1][cid]['weekly']) for cid in members if dest in 'CE')))
    top={k for r in regs for k,x in r.items() if x['rating']>=90}
    for k in sorted(top):
        pathrow=[r.get(k) for r in regs]
        first=next(p for p in pathrow if p)
        s=offers[k]
        files['top'].append(dict(id=k,naam=first['name'],geboren=first['birth'],groep=generation(first),
            school=(first.get('school') or [None])[0],instroom=schools.get(k,{}).get('rating'),
            bekende_clubs=s['known'],biedingen=s['bid'],afgewezen=s['refusal'],getekend=s['signed'],
            **{f'S{y}':p['g']+str(p['rating']) if p else '' for y,p in enumerate(pathrow,1)}))
    assert sum(r['n'] for r in files['grensverkeer'])==sum(int(x['extern']) for x in summary)
    assert all(r['getekend']+r['via_vrij']+r['gestopt']==1 for r in files['talenten'])
    for (kind,direction),items in sorted(totals.items()):
        files['internationaal'].append(dict(soort=kind,richting=direction,**stats(items),
            koopsom_of_huur=sum(x['price'] for x in items)*1000,tekengeld=sum(x['signing'] for x in items)*1000))
    for name,rows in files.items():emit(out,name,rows)
    print(len(top),'spelers ooit 90+ bij opening,',sum(map(len,files.values())),'regels')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--voorcontracten',action='store_true',help='Lees ook alle besluitlogboeken')
    args.add_argument('bron',type=Path)
    args.add_argument('doel',type=Path)
    args.add_argument('proef241',type=Path)
    if not __debug__:args.error('Gebruik Python zonder -O')
    opt=args.parse_args()
    opt.doel.mkdir(exist_ok=True,parents=True)
    collect(opt.bron,opt.doel,opt.proef241)
    if opt.voorcontracten:decisions(opt.bron,opt.doel)

