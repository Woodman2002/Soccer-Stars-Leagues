"""Spelers, plaats vier en vijf en de wereldtop. Alleen opgeslagen waarnemingen.

python3 -B tools/topgeneraties257.py ../scratch docs/meting-3.0/duur257/topgeneraties
"""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean
import csv
import gzip
import hashlib
import json
import re
import subprocess

VERSIONS = {
    '2.41': ('trainer241', 10, '787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d'),
    '68': ('controle68', 4, 'd4ede470668f3ab5aa01de540b22fe5dcb7bcd2855ff663a388a206de0d6de79'),
    '121': ('controle121', 10, '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'),
    '257': ('controle257', 10, 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'),
}
CUTS = (70,80,85,90,93,95)
EIGHT = {'extNED','extBEL','extENG','extESP','extPOR','extGER','extITA','extFRA'}
STUDY = Path(__file__).resolve().parents[1]/'docs/meting-3.0'

# Extract only the registration, actual traits and career archive. An old
# national depth chart in 2.41 does not describe an external employer.
EXTRACT = """
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const [file,build,season,old,last]=process.argv.slice(1);
const bytes=fs.readFileSync(file==='-'?0:file);
const data=require('node:v8').deserialize(file.endsWith('.gz')?z.gunzipSync(bytes):bytes),w=data.w;
assert.deepEqual([data.build,data.seed,data.half,w.year,w.day,w.seed],[build,23901,20,+season,0,23901]);
let players=[],retired=[];
function add(a,kind,club){
 for(const p of a||[])players.push([p.id,p.name,p.age,p.birth?.year,p.power,p.aim,p.mass,p.stamina,
    kind||(p.young42?'X':'E'),club,p.school29?.slice(0,3),p.potential]);
}
for(const t of Object.values(w.teams)){
 add(t.roster,'C',t.id);if(!+old)add(t.intake14?.players,'A',t.id)
}
if(!+old)for(const n of Object.values(w.globe20.nations))add(n.depth21,null,n.employer42?.id);
add(w.free,'F',null);
if(+last)for(const row of w.globe20.retired){
 const life=JSON.parse(row[9]);
 retired.push([row[0],row[1],row[3],life.end26,life.outside||false,row[8]]);
}
console.log(JSON.stringify([players,retired]));
"""


def require(condition,*args):
    if not condition:
        raise ValueError(args)


def get_state(folder,year,build,old,last):
    file=folder/('before-1-0.v8.gz' if year==1 else f'after-{year-1}.v8')
    args=[build,str(year),str(int(old)),str(int(last))]
    cmd=['node','-e',EXTRACT]
    if file.exists():
        return json.loads(subprocess.check_output([*cmd,str(file),*args]))
    with subprocess.Popen(['zstd','-dc',str(file)+'.zst'],stdout=subprocess.PIPE) as stream:
        raw=subprocess.check_output([*cmd,'-',*args],stdin=stream.stdout)
    require(stream.returncode==0,file)
    return json.loads(raw)


def read_csv(path):
    with path.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


def avg(seq):
    a=list(seq)
    return round(mean(a),3) if a else None


def counts(seq):
    vals=[p['r'] for p in seq]
    return {f'vanaf_{cut}':sum(x>=cut for x in vals) for cut in CUTS}


def above(reg,cut,types='CEF'):
    return {k for k,p in reg.items() if p['g'] in types and p['r']>=cut}


def scope(p):
    if not p:return 'ontbreekt'
    if p['g']=='C':return 'vijf' if p['rank']<=5 else 'reserve'
    return {'E':'extern','F':'vrij','X':'externe leerling','A':'leerling'}[p['g']]


class Study:
    def __init__(self,root,version,tables):
        self.v=version
        name,self.n,self.build=VERSIONS[version]
        self.path=root/name/'dist/sim-23901-20'
        self.old=version=='2.41'
        worker=(self.path.parent/'site/world/game-worker.js').read_bytes()
        require(hashlib.sha256(worker).hexdigest()==self.build,version,'andere motor')
        formula=(b'market*.796+individual+4.4*(x.education-.46)+1.4*(x.path-.5)+2.4*pop' if self.old
                 else b'27+53*clamp(education,0,1)**1.35+individual+2.4*pop')
        require(formula in worker,version,'instroom')
        self.out=tables
        self.openings=[]
        self.ranks=[]
        self.leaders=[]
        self.clubs={}
        self.retired={}
        self.first={}
        self.academy={}
        self.played=defaultdict(Counter)
        self.ranks28={}

    def add(self,table,**kw):
        self.out[table].append({'proef':self.v,**kw})

    def read(self,year,kind):
        with gzip.open(self.path/f'season-{year}-{kind}.json.gz') as f:d=json.load(f)
        require((d['year'],d['seed'],d.get('build',self.build))==(year,23901,self.build),self.v,kind,year)
        return d

    def opening(self,y,states=True):
        d=self.read(y,'opening')
        require(d['day']==0 and len(d['clubs'])==272,self.v,y)
        reg={}
        def add(a,g,club=None,rank=None,tie=False):
            k=a['id']
            require(k not in reg and not a.get('owner'),k)
            reg[k]=dict(id=k,g=g,club=club,rank=rank,tie=tie,r=a['rating'],age=a.get('age'),
                        weekly=a.get('weekly'),name=a.get('name'))
        order={}
        for club,t in d['clubs'].items():
            self.clubs.setdefault(club,t['name'])
            roster=sorted(t['roster'],key=lambda x:(-x['rating'],x['id']))
            order[club]=[r['id'] for r in roster]
            ties=Counter(r['rating'] for r in roster)
            for i,a in enumerate(roster,1):add(a,'C',club,i,ties[a['rating']]>1)
        if self.old:
            for k,r,*rest in d['free']:add({'id':k,'rating':r},'F')
        else:
            for x in d['external42']:add(x,'X' if x.get('young42') else 'E',x['club'])
            for x in d['freeRegistration42']:add(x,'F')
            for x in d['academy42']:add(x,'A',x['club'])
            require(len(d['externalEconomy42'])==87,self.v,y)
        if states and (not self.old or y==self.n+1):
            raw,end=get_state(self.path,y,self.build,self.old,y==self.n+1)
            require(len(raw)==len(reg)==len(set(a[0] for a in raw)),self.v,y,len(raw),len(reg))
            for k,name,age,birth,a,b,c,e,g,club,school,pot in raw:
                p=reg[k];attrs=[a,b,c,e]
                require((p['g'],p['club'],p['r'])==(g,club,(sum(attrs)+2)//4),self.v,y,k,p,attrs)
                require(p['age'] in (age,None) and p['name'] in (name,None),self.v,y,k)
                p.update(name=name,age=age,birth=birth,attrs=attrs,school=school,pot=pot)
            if end:
                self.retired={k:(age,year,out,club,name) for k,name,age,year,out,club in end}
                require(not self.retired.keys()&reg.keys(),self.v,'actief en gestopt')
        self.openings.append(reg)
        self.ranks.append(order)
        score={k:sum(reg[key]['r'] for key in ids[:5]) for k,ids in order.items() if len(ids)>=5}
        self.leaders.append(sorted(score,key=lambda k:(-score[k],k))[:5])
        for k in reg:self.first.setdefault(k,y)
        print(self.v,'opening',y,len(reg),flush=True)

    def verify(self):
        end=self.openings[-1]
        for j,r in enumerate(self.openings,1):
            missing=set(r)-end.keys()-self.retired.keys()
            require(not missing,self.v,j,'onverklaarde uitstroom',len(missing),sorted(missing)[:4])
        require(set(self.leaders[0])=={'c34','c68','c102','c103','c170'},self.v)
        if self.v in ('68','121'):
            for ref in read_csv(STUDY/'wereldtop'/self.v/'spelers44-wereld.csv'):
                r=self.openings[int(ref['opening'])-1]
                for cut in [85,90,93,95]:
                    require(len(above(r,cut))==int(ref[f'{cut}+']),self.v,cut)
        if self.v in ('2.41','257'):
            for ref in read_csv(STUDY/'duur257/aanvoer/vergelijking.csv'):
                if ref['proef']==self.v:
                    r=self.openings[int(ref['opening'])-1]
                    require(len(above(r,90,'C'))==int(ref['vanaf90']),self.v,ref)
        if self.v=='257':
            for ref in read_csv(STUDY/'duur257/aanvoer/opening.csv'):
                r=self.openings[int(ref['opening'])-1]
                if ref['groep']=='beste vijf':a=[p for p in r.values() if scope(p)=='vijf']
                elif ref['groep']=='wereld':a=list(r.values())
                else:continue
                for field,n in counts(a).items():require(n==int(ref[field]),self.v,ref,field)
        print(self.v,'controles geslaagd',flush=True)

    def groups(self):
        for y,r in enumerate(self.openings,1):
            fixed=set(self.leaders[0]);active=set(self.leaders[y-1])
            pools=defaultdict(list)
            for k,a in r.items():
                club=a['club'];g=a['g']
                if g=='C':
                    pools['speelbaar'].append(a)
                    if a['rank']<=5:
                        pools['vijf'].append(a)
                        if a['rank']>=4:pools[f"plaats {a['rank']}"].append(a)
                        for leaders,name in [(fixed,'vaste top'),(active,'dagtop')]:
                            if club in leaders:
                                pools[name].append(a)
                                if a['rank']>=4:pools[f"{name} {a['rank']}"].append(a)
                if g=='F':pools['vrij'].append(a)
                if self.old:continue
                pools['met leerlingen'].append(a)
                if g in 'CEF':pools['wereld'].append(a)
                else:pools['leerlingen'].append(a)
                if g=='E':
                    pools['extern'].append(a)
                    if club not in EIGHT:pools['extern 79'].append(a)
            for tag,group in pools.items():
                self.add('standen',opening=y,groep=tag,n=len(group),gem_rating=avg(p['r'] for p in group),
                         gem_leeftijd=avg(p['age'] for p in group if p['age'] is not None),
                         **counts(group))
                if self.old or tag not in ['wereld','extern 79','extern','vijf','plaats 4','plaats 5','leerlingen']:continue
                birth=defaultdict(list)
                for p in group:birth[p['birth']//5*5].append(p)
                for first,cohort in sorted(birth.items()):
                    top=[p['attrs'] for p in cohort if p['r']>=90]
                    self.add('geboorte',opening=y,groep=tag,vanaf_jaar=first,tot_jaar=first+4,n=len(cohort),**counts(cohort),
                        **{k+'_90':avg(x[j] for x in top) for j,k in enumerate(['kracht','precisie','massa','conditie'])})
                if tag in ['wereld','vijf','extern','plaats 4','plaats 5']:
                    for cut in CUTS[3:]:
                        high=[p['attrs'] for p in group if p['r']>=cut]
                        self.add('profiel',opening=y,groep=tag,grens=cut,n=len(high),
                          **{k:avg(a[j] for a in high) for j,k in enumerate(['kracht','precisie','massa','conditie'])},
                          alle_vier=sum(min(a)>=cut for a in high),minstens_een_99=sum(max(a)==99 for a in high),
                          gem_spreiding=avg(max(a)-min(a) for a in high))
            if not self.old:
                sel=sorted(pools['wereld'],key=lambda x:(-x['r'],x['id']))
                for i,p in enumerate(sel[:5],1):
                    self.add('wereldvijf',opening=y,plek=i,id=p['id'],naam=p['name'],rating=p['r'],leeftijd=p['age'],
                             club=p['club'],clubplek=p['rank'],gelijk=sum(q['r']==p['r'] for q in sel)>1)

    def transitions(self):
        regs=self.openings
        for tag in (['speelbaar'] if self.old else ['wereld','speelbaar','vijf','extern 79']):
            for cut in CUTS:
                def group(r):
                    if tag=='wereld':return above(r,cut)
                    if tag=='speelbaar':return above(r,cut,'C')
                    if tag=='vijf':return {k for k in above(r,cut,'C') if r[k]['rank']<=5}
                    return {k for k in above(r,cut,'E') if r[k]['club'] not in EIGHT}
                sets=[group(r) for r in regs]
                seen=set()
                for y,current in enumerate(sets):
                    entered=current-seen;seen|=current
                    if not entered:continue
                    for duration in sorted({0,2,5,10,self.n-y}):
                        z=y+duration
                        if z>self.n:continue
                        retained=entered&sets[z]
                        stayed=set.intersection(entered,*sets[y:z+1])
                        left=entered-retained
                        absent=left-regs[z].keys()
                        lower={k for k in left-absent if regs[z][k]['r']<cut}
                        self.add('generaties',groep=tag,grens=cut,eerst=y+1,na_jaren=duration,aantal=len(entered),
                                 startleeftijd=avg(regs[y][k]['age'] for k in sorted(entered)),behoud=len(retained),
                                 onafgebroken=len(stayed),gestopt=len(absent),lager=len(lower),
                                 elders_op_niveau=len(left-absent-lower))
                a,b=sets[0],sets[-1]
                end=regs[-1]
                gone=a-end.keys()
                low={k for k in a-b-gone if end[k]['r']<cut}
                outside=a-b-gone-low
                new=b-a
                earlier={k for k in new if k in regs[0]}
                over={k for k in earlier if regs[0][k]['r']>=cut}
                first_pro={k for k in new if k not in regs[0] or regs[0][k]['g'] in 'AX'}
                moved=over-first_pro
                climbed=earlier-over-first_pro
                require(len(a)==len(a&b)+len(gone)+len(low)+len(outside),tag,cut)
                require(len(b)==len(a&b)+len(first_pro)+len(moved)+len(climbed),tag,cut)
                self.add('balans',groep=tag,grens=cut,start=len(a),behoud=len(a&b),
                         gestopt=len(gone),lager=len(low),elders_op_niveau=len(outside),gestegen=len(climbed),
                         al_op_niveau_elders=len(moved),nieuwe_prof=len(first_pro),einde=len(b))
            if tag not in ['wereld','speelbaar']:continue
            ids=set().union(*(above(r,90,'CEF' if tag=='wereld' else 'C') for r in regs))
            for k in sorted(ids):
                first=next(r[k] for r in regs if k in r)
                last=next(r[k] for r in reversed(regs) if k in r)
                stop=self.retired.get(k)
                def cell(p):
                    if not p:return ''
                    return p['g']+str(p['r'])+('/'+str(p['rank']) if p['g']=='C' else '')
                self.add('loopbanen',groep=tag,id=k,naam=last['name'] or first['name'],startclub=first['club'],
                         eerste_opening=self.first[k],opleider=(last.get('school') or [''])[0],
                         opleiding_jaar=(last.get('school') or [None,None])[1],
                         laatste_club=last['club'],stopjaar=stop[1] if stop else None,stopleeftijd=stop[0] if stop else None,
                         **{f'S{i+1}':cell(regs[i].get(k)) if i<len(regs) else '' for i in range(11)})

    def prospects(self):
        # One first qualifying sighting per threshold and person. Restrict
        # realised outcomes to a full three-year horizon in every run.
        for cut,floor in [(90,85),(93,90),(95,93)]:
            observed=set()
            for y,r in enumerate(self.openings):
                observed.update(above(r,cut))
                for k,p in sorted(r.items()):
                    if k in observed or p['g'] not in 'CEF' or p['age']>23 or p['r']<floor:continue
                    observed.add(k)
                    follow=[reg.get(k) for reg in self.openings[y+1:y+4]]
                    success=next((i for i,x in enumerate(follow,1) if x and x['g'] in 'CEF' and x['r']>=cut),None)
                    self.add('kandidaten',grens=cut,id=k,naam=p['name'],eerste_opening=y+1,groep=scope(p),
                             werkgever=p['club'],rang=p['rank'],leeftijd=p['age'],rating=p['r'],raming=p['pot'],
                             volgjaren=len(follow),bereikt_na=success,beste_vervolg=max((x['r'] for x in follow if x),default=None),
                             na_drie=follow[-1]['r'] if len(follow)==3 and follow[-1] else None,
                             laatste_groep=scope(follow[-1]) if follow else None)


    def pupils(self):
        for y in range(1,self.n+1):
            with gzip.open(self.path/f'spelers44-{y}.jsonl.gz') as f:
                for line in f:
                    if not re.search(rb'"(leerling|keuze|bod|antwoord|vrij contract|route)"',line[:50]):continue
                    year,day,kind,k,t,*x=json.loads(line)
                    if kind=='leerling':
                        if year==x[0] and k not in self.academy:
                            self.academy[k]=dict(start=year,club=t,name=x[1],age=x[3],r=x[4],known=0,
                                                  bids=0,no=0,contract=None,exit=None)
                        if k in self.academy and x[9]:
                            a=self.academy[k];a['known']=max(a['known'],len(x[9]))
                    elif k in self.academy:
                        a=self.academy[k]
                        if kind=='keuze' and x[6] is False:a['no']+=1
                        if kind=='bod' and not x[4]:a['bids']+=1
                        if (kind=='antwoord' and x[0] or kind=='vrij contract') and a['contract'] is None:
                            a['contract']=(year,day,x[0] if kind=='antwoord' else t)
                        if kind=='route' and x[2]=='outside':a['exit']=x[4]
        group=defaultdict(list)
        for k,a in sorted(self.academy.items()):
            side='extern' if a['club'].startswith('ext') else 'speelbaar'
            ratings=[r[k]['r'] for r in self.openings if k in r and r[k]['g'] in 'CEF']
            a['peak']=max(ratings,default=0)
            group[side,a['start']].append(a)
            if a['r']<80 and a['peak']<90:continue
            end=self.openings[-1].get(k)
            first=a['contract']
            self.add('leerlingen',id=k,naam=a['name'],opleiding=a['club'],jaar=a['start'],leeftijd=a['age'],
                     rating=a['r'],bekend_max=a['known'],biedingen=a['bids'],weigeringen=a['no'],
                     contract_seizoen=first[0] if first else None,dag=first[1] if first else None,
                     werkgever=first[2] if first else None,uit_opleiding_zonder_contract=a['exit'],
                     hoogste_profopening=a['peak'] or None,eindgroep=scope(end),eindrating=end['r'] if end else None)
        for (side,y),a in sorted(group.items()):
            for cut in CUTS:
                high=[x for x in a if x['r']>=cut]
                self.add('instroom',opleiding=side,jaar=y,grens=cut,leerlingen=len(a),boven_grens=len(high),
                         bekend=sum(x['known']>0 for x in high),bod=sum(x['bids']>0 for x in high),
                         weigering=sum(x['no']>0 for x in high),getekend=sum(bool(x['contract']) for x in high),
                         afgehaakt=sum(x['exit'] is not None for x in high),
                         later_op_grens=sum(x['peak']>=cut for x in a),
                         later_van_lager=sum(x['peak']>=cut>x['r'] for x in a))

    def games(self,y):
        m=self.read(y,'lineups')
        require(m['perHalf']==20 and m['missing']==0,self.v,y)
        groups=defaultdict(Counter)
        matches=0
        for match in m['games']:
            if match['type']!='league':continue
            matches+=1
            for team in match['teams']:
                club=team['club']
                rows=team['entries']
                require(len(set(x['id'] for x in rows))==len(rows) and sum(x['start'] for x in rows)==5,self.v,y,club)
                for x in rows:
                    idx=x['id']
                    for a in [self.played[y,club,idx],groups[max(c for c in (0,*CUTS) if c<=x['rating'])]]:
                        a['count']+=1
                        a['starts']+=int(x['start'])
                        if not self.old:
                            a['sub']+=int(not x['start'] and x['minutes']>0)
                            a['min']+=x['minutes']
        require(sum(t['starts'] for t in groups.values())==10*matches,self.v,y)
        for cut,a in sorted(groups.items()):
            self.add('competitie',seizoen=y,ondergrens=cut,wedstrijden=matches,inzetbaar=a['count'],
                     basis=a['starts'],ingevallen=None if self.old else a['sub'],
                     ongebruikt=None if self.old else a['count']-a['starts']-a['sub'],
                     minuten=None if self.old else round(a['min'],1))
        d=self.read(y,'after-window')
        require(d['day']==28,self.v,y,d['day'])
        self.ranks28[y]={club:{a['id']:(i,a['rating'],a.get('owner')) for i,a in enumerate(
            sorted(t['roster'],key=lambda x:(-x['rating'],x['id'])),1)} for club,t in d['clubs'].items()}

    def slots(self):
        for y in range(1,self.n+1):
            self.games(y)
            r=self.openings[y-1];after=self.openings[y]
            old=self.ranks[y-1];new=self.ranks[y]
            fixed=set(self.leaders[0]);active=set(self.leaders[y-1])
            grouped=defaultdict(list)
            for club,ids in old.items():
                for j in [4,5]:
                    def at(keys):return keys[j-1] if len(keys)>=j else None
                    k=at(ids);n=at(new[club]);p=r.get(k);q=after.get(n)
                    pre=r.get(n);post=after.get(k)
                    def step(row):
                        if not row:return None
                        return row['rank'] if row['club']==club else None
                    if not k:exit_='vacant'
                    elif k==n:exit_='blijft'
                    elif post is None:exit_='gestopt'
                    elif post['club']==club:exit_='andere rang'
                    elif post['g']=='C':exit_='andere club'
                    else:exit_=scope(post)
                    if not n:entry='vacant'
                    elif k==n:entry='blijft'
                    elif step(pre):entry='eigen vijf' if step(pre)<=5 else 'eigen reserve'
                    elif pre and pre['g']=='C':entry='andere club'
                    elif not pre:entry='nog afwezig'
                    else:entry=scope(pre)
                    info=self.played[y,club,k];updated=self.ranks28[y][club].get(k)
                    window=sorted(self.ranks28[y][club].items(),key=lambda x:x[1][0])
                    hired,terms=window[j-1] if len(window)>=j else (None,(None,None,None))
                    before=old[club][:5];later=new[club][:5]
                    joined=n in later and n not in before
                    vacancy=k not in later and k in before
                    if club in fixed:
                        self.add('plaatsen',seizoen=y,club=club,naam=self.clubs[club],rang=j,
                          speler=k,naam_start=p['name'] if p else None,start=p['r'] if p else None,
                          leeftijd=p['age'] if p else None,zelfde_rating=p['tie'] if p else None,
                          rang_dag28=updated[0] if updated else None,speler_dag28=hired,rating_dag28=terms[1],
                          huur_dag28=bool(terms[2] and terms[2]!=club),inzetbaar=info['count'],basis=info['starts'],
                          minuten=round(info['min'],1) if not self.old else None,vervolg=exit_,volgende_club=post['club'] if post else None,
                          volgende_rang=step(post),volgende_rating=post['r'] if post else None,opvolger=n,
                          naam_volgend=q['name'] if q else None,eind=q['r'] if q else None,nieuwe_leeftijd=q['age'] if q else None,
                          herkomst=entry,vorige_club=pre['club'] if pre else None,vorige_rang=step(pre),
                          vorige_rating=pre['r'] if pre else None,nieuw_in_vijf=joined,uit_vijf=vacancy,
                          bron_opleiding=(q.get('school') or [None])[0] if q else None)
                    for tag in ['alle']+(['vaste top'] if club in fixed else [])+(['dagtop'] if club in active else []):
                        grouped[tag,j].append((p,q,exit_,entry,joined,vacancy,info,post,terms))
            for (tag,j),rows in sorted(grouped.items()):
                a,b,e,i,joined,vacancy,info,post,terms=zip(*rows)
                left=Counter(e);right=Counter(i)
                self.add('wissels',seizoen=y,groep=tag,rang=j,plekken=len(a),vacant_start=left['vacant'],
                    zelfde=left['blijft'],gestopt=left['gestopt'],andere_rang=left['andere rang'],
                    verhuist=left['andere club'],vrij=left['vrij'],extern=left['extern'],uit_vijf=sum(vacancy),
                    nieuw_in_vijf=sum(joined),uit_andere_club=right['andere club'],uit_reserve=right['eigen reserve'],
                    uit_vijfde_of_hoger=right['eigen vijf'],uit_vrij=right['vrij'],uit_extern=right['extern'],
                    uit_opleiding=right['leerling']+right['externe leerling'],nog_afwezig=right['nog afwezig'],
                    vacant_eind=right['vacant'],daling=sum(x['r']>z['r'] for x,z in zip(a,b) if x and z),
                    stijging=sum(x['r']<z['r'] for x,z in zip(a,b) if x and z),
                    dubbelen=sum(bool(p and p['tie']) for p in a),inzetbaar=sum(x['count'] for x in info),
                    basis=sum(x['starts'] for x in info),huur_dag28=sum(bool(t[2]) for t in terms),
                    gemiddelde_dag28=avg(t[1] for t in terms if t[1] is not None))


    def supply(self):
        # The annual files are also available for 2.41. Use the same
        # observed school cohort, not a reconstruction from player names.
        enrolled={};promoted=set();retirement=set();first_job={}
        details=defaultdict(dict)
        for y in range(1,self.n+1):
            data=self.read(y,'players')
            retirement.update(e[0] for e in data['retirements'])
            for year,day,k,name,source,to,fee,way,rating,*rest in sorted(data['market']):
                if rating<75 or not {source,to}.intersection(self.leaders[0]):continue
                self.add('verkeer',seizoen=year,dag=day,id=k,naam=name,van=source,naar=to,
                         route=way,bedrag_duizend=fee,rating=rating)
            for x in data['rows']+data.get('external42',[]):
                k=x['id']
                if x.get('entry') and x['entry']<=self.n:
                    entry=(x['entry'],x['entryRating'],x['origin'])
                    require(enrolled.setdefault(k,entry)==entry,self.v,k,entry)
                    if x.get('promoted'):promoted.add(k)
                    if x['status'] in ['active','external']:
                        first_job.setdefault(k,(y,x['team']))
                    details[k][y]=(x['team'],x['rating'],x.get('minutes'),x.get('starts'),x['status'])
        if self.old:
            gone=above(self.openings[0],90,'C')-self.openings[-1].keys()
            require(len(gone)==22 and gone-retirement=={'phy3v75-3','p1lyxk78-4'},gone)
            if self.retired:
                require(all(not self.retired[k][2] for k in gone),'uitstroom 2.41')
        if self.academy:
            require(set(enrolled)==set(self.academy),self.v,len(enrolled),len(self.academy))
            for k,(y,r,t) in enrolled.items():
                a=self.academy[k]
                require((a['start'],a['r'],a['club'])==(y,r,t),self.v,k,a,r)
        groups=defaultdict(list)
        for k,(y,r,t) in sorted(enrolled.items()):
            group='extern' if t.startswith('ext') else 'speelbaar'
            groups[group,y].append(k)
            high=next((x[k] for x in self.openings if k in x and x[k]['g']=='C' and x[k]['r']>=90),None)
            if not high and r<90:continue
            last=self.openings[-1].get(k)
            person=next((x[k] for x in self.openings if k in x and x[k]['g'] in 'CEF' and x[k]['name']),{})
            self.add('opleidingsroute',id=k,naam=person.get('name'),opleiding=t,jaar=y,start=r,
                eerste_jaarbestand_prof=(first_job.get(k) or [None,None])[0],ploeg_jaarbestand=(first_job.get(k) or [None,None])[1],
                eerste_opening_90=next((j+1 for j,x in enumerate(self.openings) if high and x.get(k) is high),None),
                laatste_club=last['club'] if last else None,rating_slot=last['r'] if last else None,
                laatste_plek=last['rank'] if last else None)
            for j,(club,rating,minutes,starts,status) in sorted(details[k].items()):
                self.add('doorbraak',id=k,naam=person.get('name'),seizoen=j,club_jaarbestand=club,
                    status=status,rating=rating,minuten=minutes,basis=starts)
        for (group,y),ids in sorted(groups.items()):
            self.add('opleidingen',school=group,jaar=y,aantal=len(ids),vervolg_openingen=self.n-y+1,
                     **counts([{'r':enrolled[k][1]} for k in ids]),
                     promotie_80=sum(k in promoted and enrolled[k][1]>=80 for k in ids),
                     ergens_op_90=sum(any(k in r and r[k]['g']=='C' and r[k]['r']>=90 for r in self.openings) for k in ids),
                     bij_slot_op_90=sum(k in self.openings[-1] and self.openings[-1][k]['g']=='C' and
                                        self.openings[-1][k]['r']>=90 for k in ids))

    def market(self):
        # The selected clubs are the same in all four starts. Keep the
        # first observation of each kind per club, player and season.
        leaders=self.leaders[0]
        pattern=re.compile(rb'"club":"('+b'|'.join(t.encode() for t in leaders)+rb')"')
        types={'fee-opening','negotiation','signed','pre-offer','free-proposal','transfer-proposal'}
        for y in range(1,self.n+1):
            reg=self.openings[y-1];after=self.openings[y]
            people=self.read(y,'players')
            names={x['id']:x['name'] for x in people['rows']+people['external42']}
            chosen=defaultdict(dict)
            with gzip.open(self.path/f'season-{y}-events.jsonl.gz') as f:
                for line in f:
                    if not pattern.search(line[:85]):continue
                    x=json.loads(line)
                    if x['year']!=y or x['event'] not in types or x['club'] not in leaders:continue
                    row=chosen[x['club'],x['player']]
                    row.setdefault(x['event'],x)
                    if x['event']=='negotiation' and x.get('accepted'):row['viable']=True
                    if x['event'] in ('free-proposal','transfer-proposal') and x.get('held'):row['held']=True
            for club in leaders:
                # Include every newcomer in those two slots, even if no
                # negotiation was logged (for instance a returning loan).
                for k in self.ranks[y][club][3:5]:
                    if k not in self.ranks[y-1][club][:5]:chosen.setdefault((club,k),{})
                fifth=reg[self.ranks[y-1][club][4]]['r']
                a=Counter()
                for (buyer,k),rows in sorted(chosen.items()):
                    if buyer!=club:continue
                    s=rows.get('fee-opening')
                    if s and s.get('estimate') is not None:
                        a['priced']+=1
                        real=s['rating']>=fifth;seen=s['estimate']>=fifth
                        if real:a['real']+=1
                        if seen:a['seen']+=1
                        if real and not seen:a['under']+=1
                        if seen and not real:a['over']+=1
                        if real and s.get('limit',0)<s.get('ask',0):a['short']+=1
                    h=rows.get('negotiation')
                    if h and h['rating']>=fifth:
                        a['met']+=1
                        reason='ok' if h['accepted'] else h.get('rejection') or 'onbekend'
                        a[reason]+=1
                        if rows.get('viable'):a['possible']+=1
                        if rows.get('held'):a['bid']+=1
                        if k in self.ranks[y][club][:5]:a['arrive']+=1
                    p=reg.get(k);q=after.get(k)
                    point=q and q['club']==club and q['rank'] in (4,5) and k not in self.ranks[y-1][club][:5]
                    refused=h and h['rating']>=fifth and h.get('rejection')=='player'
                    misread=s and s.get('estimate') is not None and (s['estimate']>=fifth)!=(s['rating']>=fifth)
                    if not (point or refused or (misread and h)):continue
                    wage=rows.get('signed',{}).get('weekly')
                    pre=rows.get('pre-offer')
                    self.add('dossiers',seizoen=y,club=club,grens_vijfde=fifth,id=k,
                       naam=names.get(k) or (q or {}).get('name') or (p or {}).get('name'),
                       vak='nieuwe vierde of vijfde' if point else 'weigering' if refused else 'scouting',
                       prijsdag=s['day'] if s else None,rating_prijs=s['rating'] if s else None,
                       schatting=s.get('estimate') if s else None,limiet=s.get('limit') if s else None,
                       vraagprijs=s.get('ask') if s else None,overlegdag=h['day'] if h else None,
                       rating_overleg=h['rating'] if h else None,raming_overleg=(h.get('report') or [None])[0] if h else None,
                       eerste_toets='haalbaar' if h and h.get('accepted') else
                       h.get('rejection') if h else None,reden=h.get('reason') if h else None,
                       ooit_haalbaar=int(bool(rows.get('viable'))) if h else None,
                       ingediend=int(bool(rows.get('held'))),
                       voorcontractdag=pre['day'] if pre else None,
                       voorcontract_ingediend=pre.get('submitted') if pre else None,
                       loon_bij_handtekening=wage,volgende_club=q['club'] if q else None,
                       volgende_plek=q['rank'] if q else None,volgende_rating=q['r'] if q else None)
                require(a['real']-a['under']+a['over']==a['seen'],self.v,y)
                self.add('markt',seizoen=y,club=club,grens_vijfde=fifth,prijsvergelijkingen=a['priced'],
                   op_niveau=a['real'],volgens_scout=a['seen'],onderschat=a['under'],overschat=a['over'],
                   limiet_onder_vraag=a['short'],onderhandelingen_op_niveau=a['met'],eerste_haalbaar=a['ok'],
                   speler=a['player'],loon=a['wage'],overige=a['met']-a['ok']-a['player']-a['wage'],
                   ooit_haalbaar=a['possible'],bod=a['bid'],volgende_vijf=a['arrive'])
            print(self.v,'markt',y,flush=True)


def output(folder,tables):
    folder.mkdir(exist_ok=True,parents=True)
    total=0
    for name,rows in tables.items():
        dest=folder/(name+'.csv')
        with dest.open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
            writer.writeheader()
            writer.writerows(rows)
        total+=dest.stat().st_size
        print(name,len(rows),'regels')
    print(total,'bytes')


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('bron',type=Path)
    parser.add_argument('doel',type=Path)
    parser.add_argument('--deel',choices=['spelers','markt','opleidingen'])
    args=parser.parse_args()
    tables=defaultdict(list)
    for version in VERSIONS:
        full=version in ['121','257']
        if not full and args.deel=='markt':continue
        s=Study(args.bron,version,tables)
        with_states=args.deel in (None,'spelers')
        for y in range(1,s.n+2):s.opening(y,states=with_states)
        if with_states:
            s.verify()
            s.groups();s.transitions();s.slots()
            if not s.old:s.prospects();s.pupils()
        if args.deel!='markt':s.supply()
        if full and args.deel in (None,'markt'):s.market()
    output(args.doel,tables)


if __name__=='__main__':main()
