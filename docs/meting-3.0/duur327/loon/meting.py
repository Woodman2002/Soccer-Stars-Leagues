"""Herleid de loonopbouw uit de oorspronkelijke spelersdossiers en kasboeken.

python3 -B docs/meting-3.0/duur327/loon/meting.py ../scratch
"""
import csv
import gzip
import json
import hashlib
import subprocess
import sys
from collections import Counter, defaultdict, namedtuple
from fractions import Fraction
from pathlib import Path
from statistics import mean

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[3]/'tools'))
from topgeneraties257 import VERSIONS, require
from vrijeverkoop121 import weeks
from contractuitleg49 import money
from loongeneratie49 import rounded

# Als loonboek49.mjs, uitsluitend uit het bewaarde slot en zonder tussenbestanden.
JOBS = """
const [file,code]=process.argv.slice(1),{w,build,seed}=require('node:v8').deserialize(require('node:fs').readFileSync(file));
const assert=require('node:assert/strict');
assert.deepEqual([build,seed,w.year,w.day,w.exact,w.perHalf,!!w.unemployed20],[code,23901,11,0,true,20,true]);
const all={},keep=new Set(['Contract','Verlenging','Optie gelicht','Jeugdcontract','Contract afgelopen','Einde contract',
 'Contract ontbonden','Faillissement','Terug na huur','Koopoptie','Huur','Verhuur','Einde huur','Transfer','Transfervrij']);
function add(p){
 const rows=p.life20?.events?.filter(e=>e[0]<=10&&keep.has(e[2]))||[];
 if(!rows.length)return;
 assert.ok(!all[p.id]);all[p.id]=[p.name,rows];
}
for(const t of Object.values(w.teams)){t.roster.forEach(add);t.intake14?.players?.forEach(add)}
w.free.forEach(add);
for(const t of Object.values(w.globe20.nations))(t.depth21||[]).forEach(add);
for(const [id,name,,,,,,,,archive] of w.globe20.retired)add({id,name,life20:JSON.parse(archive)});
process.stdout.write(JSON.stringify(all));
"""
SHORT = """
const [file,code,y,d]=process.argv.slice(1),{w,build,seed}=require('node:v8').deserialize(
 require('node:zlib').gunzipSync(require('node:fs').readFileSync(file)));
require('node:assert/strict').deepEqual([build,seed,w.year,w.day],[code,23901,+y,+d]);
const rows=[];
for(const t of Object.values(w.teams))for(const p of t.roster)if(p.loan){
 rows.push([p.id,p.loan.owner,t.id,p.loan.start,p.loan.share??1,p.week17]);
}
process.stdout.write(JSON.stringify(rows));
"""
PARTS = [weeks(i) for i in range(172)]+[Fraction(52)]
SIGN = ('Contract','Verlenging','Jeugdcontract')
END = ('Contract afgelopen','Einde contract','Contract ontbonden','Faillissement')
Row = namedtuple('Row','year club player age rating rate weeks signed kind role start')
Move = namedtuple('Move','year day club player kind old new note')
def table(path):
    with gzip.open(path,'rt',encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))

def write(path,rows):
    with (HERE/path).open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter=';',lineterminator='\n')
        w.writeheader()
        for row in rows:
            w.writerow({k:round(x,4) if type(x) is float else x for k,x in row.items()})

def run(root,version):
    folder,years,code=VERSIONS[version]
    site=root/folder/'dist'
    sim=site/'sim-23901-20'
    require(hashlib.sha256((site/'site/world/game-worker.js').read_bytes()).hexdigest()==code)
    jobs=json.loads(subprocess.check_output(['node','-e',JOBS,str(sim/'after-10.v8'),code]))
    groups=HERE.parent/('routes'+version)
    books={(int(t['jaar']),t['id']):t for t in table(groups/'geld.csv.gz')}
    require(len(books)==2720)
    gross=[]; moves=[]; loan=defaultdict(Counter); names={}; errors=Counter(); source=Counter()
    prior={}; basics={}; refs={}
    for year in range(1,years+1):
        def read(stage):
            with gzip.open(sim/f'season-{year}-{stage}.json.gz') as f:
                data=json.load(f)
            require((data['year'],data['seed'],data['build'])==(year,23901,code))
            return data
        start=read('opening')
        clubs=start['clubs']
        initial={}
        info={}; tag={}
        def add(p,where):
            if p['id'] not in info:
                info[p['id']]=p['age'],p.get('before') or p['rating']
                tag[p['id']]=where
        for cid,t in clubs.items():
            for i,p in enumerate(t['roster']):
                require(not p.get('owner') and p['contract']>0,p)
                initial[p['id']]=(cid,money(p['weekly']))
                names[p['id']]=p['name']
                add(p,'club')
            require(sum(52*money(p['weekly']) for p in t['roster'])==int(books[year,cid]['lonen_jaar']),(year,cid))
        if year>1:
            for pid in sorted(set(prior)|set(initial)):
                a,pay=prior.get(pid,(None,0))
                b,new=initial.get(pid,(None,0))
                if a and a!=b:moves.append(Move(year,0,a,pid,'Uit bij opening',pay,0,b))
                if b and a!=b:moves.append(Move(year,0,b,pid,'In bij opening',0,new,a))
                if a==b and pay!=new:moves.append(Move(year,0,b,pid,'Wijziging bij opening',pay,new,''))
        prior={}
        for p in start['external42']+start['academy42']:
            add(p,'extern/opleiding')
        for p in read('market-opening')['rows']['players']:
            add(p,'markt')
            if p.get('reference'):
                r=p['rating']
                require(refs.setdefault((year,r),money(p['reference'])/52)==money(p['reference'])/52)
        basics.update({(year,id):pair for id,pair in info.items()})
        data=read('players')
        leases={}
        for p in data['externalFlows42']:
            if p.get('loan') and p['from'] in clubs:
                leases[p['id'],p['from'],p['to'],p['day']]=Fraction(str(p['share'])),None
        for stage in ['deadline','after-window','last-match']:
            snap=read(stage)
            for cid,t in snap['clubs'].items():
                for p in t['roster']:
                    if p.get('owner'):
                        starts=[d for y,d,k,b,_,a,*_ in jobs[p['id']][1] if y==year and
                                d<=snap['day'] and k in ('Huur','Verhuur') and a==p['owner'] and b==cid]
                        key=p['id'],p['owner'],cid,max(starts)
                        pair=Fraction(str(p['share'])),money(p['weekly'])
                        require(leases.setdefault(key,pair)==pair,key)
                    add(p,stage)
        for p in data['rows']+data['external42']:
            add(p,'slot')
        for pid in sorted(set(initial)|set(jobs)):
            name,events=jobs.get(pid,(names.get(pid),[]))
            names[pid]=name
            history=[e for e in events if e[0]<year and e[2] in SIGN]
            now=[e for e in events if e[0]==year]
            if not now and pid not in initial: continue
            team,rate=initial.get(pid,(None,0))
            signed,kind,role=(history[-1][0],history[-1][2],history[-1][5]) if history else (0,'Start','')
            last=0; tenant=None; share=0
            for event in now+[[year,172,'slot',None,0,None]]:
                y,day,route,employer,amount,origin=event[:6]
                require(last<=day<=172,event)
                if day>last:
                    duration=PARTS[day]-PARTS[last]
                    if team in clubs and rate:
                        age,rating=info[pid]
                        gross.append(Row(year,team,pid,age,rating,rate,float(duration),signed,kind,role,last))
                        source[tag[pid]]+=1
                    if tenant and share:
                        shifted=share*rate*duration
                        if tenant in clubs:loan[year,tenant]['in' if team in clubs else 'extern_in']+=shifted
                        if team in clubs:loan[year,team]['uit' if tenant in clubs else 'extern_uit']-=shifted
                    last=day
                if route=='slot':break
                if route in SIGN:
                    new=money(amount)
                    if team in clubs and team!=employer:
                        moves.append(Move(year,day,team,pid,'Vertrek',rate,0,employer))
                    if employer in clubs:
                        old=rate if team==employer else 0
                        kind=next((e[2] for e in now if e[1]==day and e[3]==employer and e[2] in
                                 ('Jeugdcontract','Transfervrij','Koopoptie','Transfer')),route) if route=='Contract' else route
                        if old!=new or route=='Verlenging':
                            moves.append(Move(year,day,employer,pid,kind,old,new,origin))
                    team,rate,signed,role=employer,new,year,origin
                    tenant=None
                elif route in END:
                    if team in clubs:moves.append(Move(year,day,team,pid,route,rate,0,origin))
                    team,rate,tenant=None,0,None
                elif route in ('Huur','Verhuur') and (origin in clubs or employer in clubs):
                    key=pid,origin,employer,day
                    if key not in leases:
                        for date in (17,19,22):
                            tmp=sim/f'before-{year}-{date}.v8.gz'
                            if date<=day or not tmp.exists():continue
                            raw=subprocess.check_output(['node','-e',SHORT,str(tmp),code,str(year),str(date)])
                            for p,a,b,d,s,w in json.loads(raw):
                                pair=Fraction(str(s)),money(w)
                                require(leases.setdefault((p,a,b,d),pair)==pair)
                            if key in leases:break
                        print('Korte huur',year,key,leases[key],flush=True)
                    share,pay=leases[key]
                    if origin not in clubs:
                        team,rate=origin,pay
                    require(team==origin and (pay is None or rate==pay),(team,rate,pay,pid,event))
                    tenant=employer
                elif route in ('Terug na huur','Einde huur'):
                    tenant=None
                elif route=='Koopoptie' and team!=employer:
                    if team in clubs:moves.append(Move(year,day,team,pid,'Vertrek',rate,0,employer))
                    if employer in clubs:moves.append(Move(year,day,employer,pid,route,0,rate,origin))
                    team,signed,kind,tenant=employer,year,route,None
            if team in clubs and rate:prior[pid]=(team,rate)
        total=Counter()
        for r in gross:
            if r.year==year:total[r.club]+=Fraction(r.weeks).limit_denominator(10000)*r.rate
        for cid in clubs:
            amt=total[cid]+sum(loan[year,cid].values())
            actual=int(books[year,cid]['spelersloon'])
            if actual!=rounded(amt): errors[year,cid]=(actual-rounded(amt),str(amt))
        print(version,year,len(gross),len(moves),len(errors),list(errors.items())[:2],flush=True)
    print(source,flush=True)
    require(not errors,errors)
    require(len(basics) and all(t.player in names for t in moves))
    return books,gross,moves,loan,names,basics,refs,sim,jobs

def cell_effect(a,b,key):
    # Vaste weekprijs per cel. Geef beide perioden gelijk gewicht als er overlap is.
    def cells(group):
        counts=Counter(); values=Counter()
        for r in group:
            k=key(r)
            counts[k]+=r.weeks; values[k]+=r.weeks*r.rate
        return counts,{k:values[k]/v for k,v in counts.items()},sum(counts.values())
    x,u,m=cells(a);y,v,n=cells(b)
    between=within=overlap=0
    for k in x.keys()|y.keys():
        r=u.get(k,v.get(k));s=v.get(k,r)
        between+=(y[k]/n-x[k]/m)*(r+s)/2
        within+=(s-r)*(y[k]/n+x[k]/m)/2
        if x[k] and y[k]:overlap+=(y[k]/n+x[k]/m)/2
    return between,within,overlap

def changes(a,b,z,band):
    rating=cell_effect(a,b,lambda x:x.rating)[0]
    age=cell_effect(a,b,lambda x:band(x.age))[0]
    joint,within,overlap=cell_effect(a,b,lambda x:(x.rating,band(x.age)))
    return (rating+joint-age)*z/2,(age+joint-rating)*z/2,within*z,overlap

def rate(rows,f):
    return sum(r.weeks*f(r) for r in rows)/sum(r.weeks for r in rows)

def breakdown(version,books,gross,moves,loan,names,basics,refs,files,jobs):
    path=HERE.parent/('routes'+version)
    control={(r['klasse'],r['periode']):float(r['spelersloon']) for r in table(path/'tijdvakken.csv.gz')
             if r['land']==r['groep']=='alle' and r['weging']=='clubjaren'}
    seg=[]; differences=[]; signs=[]; schedules=[]; pairs=[]; strata=[]; entrants=[]
    clubyears=defaultdict(list)
    for r in gross:clubyears[r.year,r.club].append(r)
    events=defaultdict(list)
    for m in moves:events[m.year,m.club].append(m)
    closes=Counter()
    for (y,c),book in sorted(books.items()):
        costs=int(book['lonen_jaar'])
        # Het verschil van slot tot volgende opening is al in nieuw jaarloon opgenomen.
        begin=closes[y-1,c] if y>1 else costs/52
        opening=[e for e in events[y,c] if 'bij opening' in e.kind]
        require(round(begin*52)+52*sum(e.new-e.old for e in opening)==costs,(y,c,begin,costs,opening))
        closes[y,c]=begin+sum(e.new-e.old for e in events[y,c])
        predicted=begin*52+sum((e.new-e.old)*(52-PARTS[e.day]) for e in events[y,c])
        actual=sum(r.rate*r.weeks for r in clubyears[y,c])
        require(abs(predicted-actual)<.0001,(y,c,predicted,actual))
    for level in ('alle','1','2','3','4','5'):
        ids={(y,c) for (y,c),r in books.items() if level in ('alle',r['administratief'])}
        count=Counter(y for y,c in ids)
        both=[]
        for i in [0,1]:
            yy=range(i*5+1,i*5+6); days=sum(count[y] for y in yy)
            mask={(y,c) for y,c in ids if y in yy}
            tag=['1-5','6-10'][i]
            rows=[r for k in sorted(mask) for r in clubyears[k]]
            weeks=sum(r.weeks for r in rows)
            average=rate(rows,lambda r:r.rate)
            per=weeks/52/days
            costs=sum(int(books[k]['spelersloon']) for k in mask)/days
            require(abs(costs-control[level,tag])<.0001,(version,level,tag))
            transfers={k:float(sum(loan[j][k] for j in sorted(mask))/days) for k in ['in','uit','extern_in','extern_uit']}
            net=sum(transfers.values())
            rounding=costs-net-average*per*52
            require(abs(rounding)<=.501)
            both.append((rows,per,average,net,rounding,costs))
            base=lambda r:620*2.95**((r.rating-50)/10)
            reference=lambda r:refs.get((r.year,r.rating),base(r))
            seg.append(dict(klasse=level,periode=tag,jaren=days,spelersloon=costs,eigen_jaren=per,leeftijd=rate(rows,lambda r:r.age),
                rating=rate(rows,lambda r:r.rating),weekloon=average,schaal=rate(rows,base),referentie=rate(rows,reference),
                weekloon_80plus=sum(r.rate*r.weeks for r in rows if r.rating>=80)/weeks,
                eigen_jaren_80plus=sum(r.weeks for r in rows if r.rating>=80)/52/days,
                eigen_jaren_geen_opening=sum(r.weeks for r in rows if (r.year,r.player) not in basics)/52/days,
                huur_netto=net,afronding=rounding,**transfers))
            # Ook de hele verdeling en het aandeel van klassewisselaars.
            for dim,key in [('rating',lambda r:r.rating//5*5),('jaar',lambda r:r.year),
                          ('begin',lambda r:books[1,r.club]['administratief']),
                          ('zelfde_klasse',lambda r:('gelijk' if books[max(1,r.year-1),r.club]['administratief']==books[r.year,r.club]['administratief'] else 'gewisseld'))]:
                groups=defaultdict(list)
                for r in rows:groups[key(r)].append(r)
                for k,subset in sorted(groups.items()):
                    strata.append(dict(klasse=level,periode=tag,kenmerk=dim,groep=k,
                        eigen_jaren=sum(r.weeks for r in subset)/52/days,
                        bedrag=sum(r.weeks*r.rate for r in subset)/days,
                        weekloon=rate(subset,lambda r:r.rate),rating=rate(subset,lambda r:r.rating),
                        leeftijd=rate(subset,lambda r:r.age),schaal=rate(subset,base),referentie=rate(subset,reference)))
        (a,m,u,na,ra,ca),(b,n,v,nb,rb,cb)=both
        size=(n-m)*(u+v)*26
        z=(m+n)*26
        band=lambda age:sum(age>t for t in (20,24,28,32))
        r,h,w,p=changes(a,b,z,band)
        er,eh,ew,ep=changes(a,b,z,lambda age:age)
        require(abs(cb-ca-(size+r+h+w+nb-na+rb-ra))<.0001)
        require(abs(cb-ca-(size+er+eh+ew+nb-na+rb-ra))<.0001)
        differences.append(dict(klasse=level,verschil=cb-ca,omvang=size,rating=r,leeftijd=h,binnen_groep=w,overlap=p,
                                huur=nb-na,afronding=rb-ra,rating_per_jaar=er,leeftijd_per_jaar=eh,binnen_per_jaar=ew,overlap_per_jaar=ep))
        for mode,key in [('persoon',lambda r:r.player),('persoon_rating',lambda r:(r.player,r.rating)),
                         ('persoon_club_rating',lambda r:(r.player,r.club,r.rating))]:
            x=defaultdict(list);y=defaultdict(list)
            for row in a:x[key(row)].append(row)
            for row in b:y[key(row)].append(row)
            old=[];new=[];nameset=set()
            for k in sorted(x.keys()&y.keys()):
                old.append(rate(x[k],lambda r:r.rate));new.append(rate(y[k],lambda r:r.rate));nameset.add(x[k][0].player)
            pairs.append(dict(klasse=level,zelfde=mode,paren=len(old),personen=len(nameset),
                week_1=mean(old),week_2=mean(new),stijgingen=sum(u<v for u,v in zip(old,new)),
                dalingen=sum(u>v for u,v in zip(old,new))))
        # Tweede, onafhankelijke toerekening. Een besluit verhoogt of verlaagt het
        # lopende loon tot een volgend besluit het weer verandert. Wissel eerst
        # de populatie van clubplaatsen, daarna de verplichtingen per contract.
        weights={y:(-1 if y<=5 else 1)*count[y]/sum(j for i,j in count.items() if (i<=5)==(y<=5)) for y in count}
        totals=Counter()
        for y in range(1,11):
            weight=sum(weights[t] for t in range(y,11))
            if y>1:
                prev=mean(closes[y-1,c] for t,c in ids if t==y-1)
                reclass=(mean(closes[y-1,c] for t,c in ids if t==y)-prev)*52*weight
                terms=0
                for t,c in sorted(books):
                    if t!=y:continue
                    incoming=int((y,c) in ids)-int((y-1,c) in ids)
                    if not incoming:continue
                    effect=incoming*(closes[y-1,c]-prev)*52*weight/count[y]
                    terms+=effect
                    entrants.append(dict(klasse=level,jaar=y,id=c,club=books[y,c]['club'],
                        van=books[y-1,c]['administratief'],naar=books[y,c]['administratief'],
                        jaarbedrag_einde=closes[y-1,c]*52,klasse_einde=prev*52,
                        bijdrage=effect,na_overgang=books[y,c]['lonen_jaar'],opgebouwd=books[y,c]['spelersloon']))
                require(abs(terms-reclass)<.0001)
                totals['Andere clubplaatsen']+=reclass
            else:reclass=0
            tally=Counter();amounts=Counter()
            for t,c in sorted(ids):
                if t!=y:continue
                for ev in events[y,c]:
                    tally[ev.kind]+=1
                    exposure=(weight*52-weights[y]*float(PARTS[ev.day]))/count[y]
                    delta=(ev.new-ev.old)*exposure
                    totals[ev.kind]+=delta
                    amounts[ev.kind]+=ev.new-ev.old
            renewals=[ev for t,c in sorted(ids) if t==y for ev in events[y,c] if ev.kind=='Verlenging']
            moved=[ev for ev in renewals if y>1 and books[y-1,ev.club]['administratief']!=books[y,ev.club]['administratief']]
            schedules.append(dict(klasse=level,jaar=y,plaatsen=count[y],gewogen_wisseling=reclass,
                verlengingen=tally['Verlenging'],netto_verlenging=amounts['Verlenging']*52/count[y],
                wijziging=amounts['Wijziging bij opening']*52/count[y],
                hoger=sum(ev.new>ev.old for ev in renewals),lager=sum(ev.new<ev.old for ev in renewals),
                wisselaars=len(moved),netto_verlenging_wisselaars=sum(ev.new-ev.old for ev in moved)*52/count[y],
                andere=(sum(amounts.values())-amounts['Verlenging']-amounts['Wijziging bij opening'])*52/count[y]))
        require(abs(sum(totals.values())+nb-na+rb-ra-(cb-ca))<.0001)
        signs.append(dict(klasse=level,verschil=cb-ca,**{k:totals[k] for k in sorted({m.kind for m in moves}|{'Andere clubplaatsen'})},
                          huur=nb-na,afronding=rb-ra))
    for name,rows in [('standen',seg),('ontleding',differences),('besluiten',signs),('overgangen',schedules),('paren',pairs),('deelgroepen',strata),('klassewissel',entrants)]:
        write(name+version+'.csv',rows)
    if version=='257':leaders(files,entrants,books,jobs)

def leaders(files,entrants,books,jobs):
    examples=[]
    for level in '234':
        changes=[r for r in entrants if r['klasse']==r['naar']==level]
        top=max(changes,key=lambda r:r['bijdrage'])
        c=top['id']; y=top['jaar']
        t=json.load(gzip.open(files/f'season-{y}-opening.json.gz'))['clubs'][c]
        star=max(t['roster'],key=lambda p:p['weekly'])
        p=star['id']
        history=[e for e in jobs[p][1] if e[0]<y and e[2] in ('Contract','Verlenging') and e[3]==c]
        first=history[0]
        # Ook het bod en de werkelijke handtekening van de eerste keuze.
        echo={};pid=p.encode()
        with gzip.open(files/f'season-{first[0]}-events.jsonl.gz','rb') as lines:
            for line in lines:
                if pid not in line:continue
                x=json.loads(line)
                if (x.get('year'),x.get('club'),x.get('player'))!=(first[0],c,p):continue
                if x['day']>first[1]:break
                echo[x['event']]=x
                if x['event']=='signed' and x['day']==first[1]:break
        signature=echo['signed']
        require(signature['weekly']==first[4])
        initial=echo['renewal'] if first[2]=='Verlenging' else echo['transfer-proposal']
        require(initial['weekly']==first[4])
        examples.append(dict(klasse=level,jaar=y,club=t['name'],cid=c,speler=star['name'],id=p,
              rating=star['rating'],week=money(star['weekly']),ruim=money(t['annualCapacity']),
              bruto_opening=money(t['annualWages']),opbouw=books[y,c]['spelersloon'],te_laat=books[y,c]['te_laat'],
              eerste_jaar=first[0],eerste_bod=initial['day'],eerste_tekening=first[1],soort=first[2],
              rating_bij_tekenen=signature['rating'],leeftijd=signature['age'],vorig=money(signature['previous']),
              referentie=money(signature['reference']),inzet=money(signature.get('opening',initial.get('opening'))),
              eerste_week=money(first[4]),som=money(initial.get('fee')),teken=money(signature['signing']),
              duur=signature['years'],rol=signature['role'],bij_club=' / '.join(
               f'{e[0]}.{e[1]} {money(e[4])}' for e in history)))
    write('hoogste.csv',examples)

CONTROL=r"""
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const [world,site,manifest,basis,engine,selection]=process.argv.slice(1);
const d=JSON.parse(fs.readFileSync(manifest))['world/game-worker.js'].indexOf('world/deals.js');
assert(d>=0);
const src=fs.readFileSync(site+'/world/game-worker.js','utf8');
assert.equal(require('node:crypto').createHash('sha256').update(src).digest('hex'),engine);
globalThis.self={};
(async()=>{
const code=src+'\nexport {module'+d+' as D}';
const {D}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const {w,build,seed}=require('node:v8').deserialize(z.gunzipSync(fs.readFileSync(world)));
assert.deepEqual([build,seed,w.year,w.day,w.exact,w.perHalf],[basis,23901,2,0,true,20]);
const out=[];
for(const [cid,pid,years,role] of JSON.parse(selection)){
 const t=w.teams[cid],p=t.roster.find(x=>x.id===pid),decision=D.retention20(w,t,p),review={variants44:[]};
 const q=D.renewPlan20(w,t,p,decision,undefined,review);
 const result=model=>D.proposal(model,t,p,t,years,role);
 const raw=result(w),noIndex=result({...w,labour11:[]}),noPeers=result({...w,labour42:{pool:w.labour42.pool}}),noPool=result({...w,labour42:{jobs:w.labour42.jobs}});
 const accepted=!!(q&&(decision.retain||decision.bridge));
 const a=accepted&&review.variants44.find(x=>x.decision==='possible'&&x.weekly===q.weekly);
 out.push({club:cid,speler:pid,oud:p.week17,eerder:p.contract,rol:p.mood17.role,eerste_inzet:q?.opening42,tekst:raw.reason,
   behoud:decision.retain,overbrugging:decision.bridge,druk:decision.pressure,vraag:raw.weekly,zonder_koopkracht:noIndex.weekly,
   zonder_banen:noPeers.weekly,zonder_schaarste:noPool.weekly,akkoord:accepted,week:q?.weekly,teken:q?.fee,jaren:q?.years,nieuw:q?.role,stap:!!q?.options20?.step42,
   saldi:a?.balances?.map(b=>b[1]).join('/')});
}
process.stdout.write(JSON.stringify(out));
})().catch(err=>{console.error(err.message);process.exit(1)})
"""

def actual(root):
    ref=VERSIONS['257'][2]
    new='8ad180ca40a5cf5b6df0bdce7bac9dd773f9e3b80abe49db50ceeacc6b0650f0'
    chk=root/'controle257'
    files=chk/'dist/sim-23901-20'
    def opening(year):
        x=json.load(gzip.open(files/f'season-{year}-opening.json.gz'))
        require(x['build']==ref and x['day']==0 and x['year']==year and x['seed']==23901)
        return x['clubs']
    first,clubs=opening(1),opening(2)
    def index(rows):
        return {p['id']:p for t in rows.values() for p in t['roster']}
    former,current=index(first),index(clubs)
    candidates=defaultdict(list);seen={}
    with gzip.open(files/'season-2-events.jsonl.gz','rb') as lines:
        for line in lines:
            x=json.loads(line)
            if x['year']!=2:continue
            if x['day']>0:break
            kind=x['event']
            if kind not in ('renewal','signed','retention'):continue
            c,p=x['club'],x['player']
            seen[c,p,kind]=x
            if kind=='renewal' and x['accepted']:
                candidates[clubs[c]['division']].append((money(x['weekly'])-money(x['previous']),c,p))
    cases=[];details=[]; records=[]
    for level in (2,3,4):
        rise,c,p=max(candidates[level])
        a,b=current[p],clubs[c]
        e,r,s=[seen[c,p,k] for k in ('renewal','retention','signed')]
        require(e['weekly']==s['weekly'] and e['previous']==a['weekly'])
        cases.append((c,p,e['years'],e['role']))
        details.append(dict(klasse=level,club=b['name'],cid=c,speler=a['name'],id=p,
            keuzes=len(candidates[level]),rating1=former[p]['rating'],rating2=a['rating'],leeftijd=a['age'],
            week1=money(former[p]['weekly']),week2=money(a['weekly']),referentie=money(s['reference']),
            inzet=money(s['opening']),nieuw=money(e['weekly']),verschil_jaar=52*rise,
            teken=money(e['signing']),oud=e['oldYears'],duur=e['years'],rol1=e['oldRole'],rol2=e['role'],
            behoud=r['retain'],overbrugging=r['bridge'],kas=money(r['cash']),
            loonruimte=money(b['annualCapacity']),bruto_opening=money(b['annualWages']),
            raming='/'.join(str(money(v[1])) for v in e['review']['variants44'][0]['balances'])))
    workers=[(chk/'dist/site',chk/'src/bundles.json',ref),
              (root/'controle327/definitief',HERE.parents[3]/'src/bundles.json',new)]
    for site,manifest,stamp in workers:
        args=['node','-e',CONTROL,files/'before-2-0.v8.gz',site,manifest,ref,stamp,json.dumps(cases)]
        result=json.loads(subprocess.check_output(args))
        require(len(result)==len(cases))
        for original,row in zip(details,result):
            require(row['speler']==original['id'] and row['club']==original['cid'])
            if stamp==ref:
                require([money(row[k]) for k in ('oud','eerste_inzet','week','teken')]==
                        [original[k] for k in ('week2','inzet','nieuw','teken')])
            for name in ['oud','eerste_inzet','vraag','zonder_koopkracht','zonder_banen','zonder_schaarste','week','teken']:
                if row.get(name) is not None:row[name]=money(row[name])
            row['saldi']='/'.join(str(money(v)) for v in row['saldi'].split('/')) if row.get('saldi') else None
            records.append(dict(worker=stamp,**row))
    write('eerste.csv',details)
    write('vergelijking.csv',records)

if __name__=='__main__':
    for version in (sys.argv[2:] or ['257','121']):
        breakdown(version,*run(Path(sys.argv[1]),version))
    if '257' in sys.argv[2:] or len(sys.argv)==2:actual(Path(sys.argv[1]))
