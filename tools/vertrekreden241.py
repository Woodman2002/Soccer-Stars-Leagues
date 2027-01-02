"""40-28. Koppel sportieve markeringen na een lagere indeling aan het spelersdossier."""
import argparse,csv,gzip,json,subprocess
from collections import Counter,defaultdict
from pathlib import Path
BUILDS={
'2.41':'787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d',
'121':'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
'257':'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'}
def load(root,y,k='opening'):
    with gzip.open(root/f'season-{y}-{k}.json.gz','rt') as f:return json.load(f)
def roster(data):
    allp={p['id']:(c,p)for c,t in data['clubs'].items()for p in t['roster']}
    assert len(allp)==sum(len(t['roster'])for t in data['clubs'].values())
    return allp
def node(code,*args,ids):
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',code,*args],input=json.dumps(sorted(ids)).encode()))
def cases(root,sig):
    prev=load(root,1);op=load(root,2)
    for y in range(2,11):
        post=load(root,y,'after-window');nu=load(root,y+1)
        for report,yr,day in [(prev,y-1,0),(op,y,0),(post,y,28),(nu,y+1,0)]:
            assert (report['build'],report['seed'], report['year'],report['day']) ==(sig,23901,yr,day)
        a,b,n=map(roster,(op,post,nu))
        for id,(c,p) in a.items():
            if not p.get('sporting') or prev['clubs'][c]['division']>=op['clubs'][c]['division']:continue
            assert p['request']=='Transfer'
            bp,q=b.get(id,('vrij' if any(r[0]==id for r in post['free']) else 'ontbreekt',{}))
            np,r=n.get(id,('vrij' if any(r[0]==id for r in nu['free']) else 'ontbreekt',{}))
            kind='weg' if bp!=c else 'wens' if q.get('sporting') else 'geen'
            dd=nu['clubs'][c]['division']-op['clubs'][c]['division']
            yield y,id,c,p,q,r,kind,bp,np,dd,op['clubs'][c]['name']
        prev,op=op,nu


# Alleen vertrouwde lokale archieven. Lees uitsluitend de loopbaan van de onderzochte spelers.
READ=r"""import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
const [base,sig]=process.argv.slice(1);
const grab=f=>{
 const b=read(base+'/'+f),s=deserialize(f.endsWith('.gz')?unpack(b):b);
 assert.equal(s.build,sig);
 assert.equal(s.w.seed,23901);
 return s.w
};
const want=new Set(JSON.parse(read(0,'utf8')));
const report={};
function take(id,l){
 if(!want.has(id))return;
 assert.ok(!report[id]);
 report[id]={events:l.events.filter(x=>x[2]!=='Prijs'&&x[2]!=='Blessure'),retired:l.end26};
}
{
 const w=grab('after-10.v8');
 assert.equal(w.year,11);assert.equal(w.day,0);
 for(const t of Object.values(w.teams))for(const p of t.roster)take(p.id,p.life20);
 for(const p of w.free)take(p.id,p.life20);
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])take(p.id,p.life20);
 for(const row of w.globe20.retired)if(want.has(row[0]))take(row[0],JSON.parse(row[9]));
}
process.stdout.write(JSON.stringify(report));"""

# Bewaarde basisopstellingen en reservespelers van de eerste competitieronde.
DAY=r"""import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
const [base,sig]=process.argv.slice(1);
const result={};
for(const y of [2,3]){
 const load=f=>deserialize(unpack(read(base+'/'+f)));
 const pre=load('voor-'+y+'.v8.gz');
 assert.equal(pre.build,sig);
 assert.deepEqual([pre.w.year,pre.w.day,pre.w.seed],[y,14,23901]);
 const {jobs,fixtures}=load('start-'+y+'-27.gz');
 const scores=JSON.parse(read(base+'/scores-'+y+'-27.json'));
 const games=JSON.parse(unpack(read(base+'/season-'+y+'-lineups.json.gz'))).games;
 const dat={};
 function save(teams,k){
  for(const t of teams)for(const p of t.roster){
   const m=p.mood17;const row=dat[p.id]??={};
   assert.ok(!row[k]);row[k]=[t.id,+!!m?.sport41,m?.request||'',m?.promise20?.kind||'',m?.promise20?.day14,m?.promise20?.hard,m?.run];
  }
 }
 save(Object.values(pre.w.teams),14);
 assert.equal(jobs.length,scores.length);
 for(const [i,m] of jobs.entries()){
  const [a,b]=m.teams;
  const f=fixtures.find(x=>x.h===a.id&&x.a===b.id);
  assert.equal(f.day,27);
  const g=games.find(x=>x.id===f.id);
  assert.deepEqual(g.score,scores[i]);
  for(let j=0;j<2;j++)assert.deepEqual(g.teams[j].entries.map(x=>x.id),m.teams[j].roster.map(x=>x.id));
  save(m.teams,27);
 }
 result[y]=dat;
}
process.stdout.write(JSON.stringify(result));"""

# Toon de feitelijke argumenten van de 2.41-beslissing bij de administratieve
# overgang. Geen simulatie, geen advance(), geen volgende speeldag of wedstrijd.
REVIEW=r"""import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
const [base,sig]=process.argv.slice(1);
const key='world/game-worker.js',code=read(base+'/dist/site/'+key,'utf8');
const hash=createHash('sha256').update(code).digest('hex');
if(sig)assert.equal(hash,sig);
const files=JSON.parse(read(base+'/src/bundles.json'))[key];
const ref=f=>{const i=files.indexOf(f);assert.ok(i>=0);return 'module'+i};
const points=new Map();
const src=code.slice(0,code.indexOf('const '+ref('world/browser-pool.js')+'='))
.replace('return {ageRivalries41,','return {levelChoice41,ageRivalries41,')
.replace('const {leave}=levelChoice41(w,t,p,persona20(p),closing);','const witness=levelChoice41(w,t,p,persona20(p),closing);const {leave}=witness;if(closing&&t.change20===-1)points.set(p.id,witness);')
.replace('return {pressure,leave:europe.hard||league.hard||pressure>3};','return {pressure,leave:europe.hard||league.hard||pressure>3,step:league.step,league:league.pressure,europe:europe.pressure,setback:setback*u.ambition,security,attachment,trust,continental:!!continental,contract:p.contract,belief,offers,doubt,hard:league.hard||europe.hard};');
const [C,D,P]=new Function('self','points',src+'\nreturn ['+['world/career.js','world/deals.js','core/players.js'].map(ref).join(',')+'];')({},points);
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
const root=base+'/dist/sim-23901-20/';
const y=Number(process.argv[3]),extra=process.argv[4];
const path=y===2?root+'after-1.v8':y===3?extra:root+'voor-'+(y-1)+'-172.v8.gz';
const s=deserialize(path.endsWith('.gz')?unpack(read(path)):read(path)),w=s.w;
assert.equal(s.build,sig);assert.equal(s.node,process.versions.node);assert.equal(w.seed,23901);
if(y>3){
 assert.deepEqual([w.day,w.year,w.finished],[172,y-1,true]);
 assert.ok(w.fixtures.every(f=>f.sc));
 assert.ok(C.newSeason(w));
}
assert.deepEqual([w.day,w.year],[0,y]);
const opening=JSON.parse(unpack(read(root+'season-'+y+'-opening.json.gz')));
const out={};
for(const t of Object.values(w.teams)){
 const a=opening.clubs[t.id];
 const facts=t.roster.map(p=>[p.id,p.contract,P.wage(p),P.overall(p),p.mood17?.sport41,p.mood17?.request]);
 assert.equal(a.division,t.division+1);
 assert.equal(a.cash,t.cash);
 assert.deepEqual(facts,a.roster.map(p=>[p.id,p.contract,p.weekly,p.rating,p.sporting,p.request]));
 if(t.change20!==-1)continue;
 for(const p of t.roster)if(p.mood17?.sport41){
  const c=D.levelChoice41(w,t,p);
  out[p.id]={before:points.get(p.id),after:c};
 }
}
process.stdout.write(JSON.stringify(out));"""

# Eén gerichte vergelijking per worker, zonder wedstrijd of seizoensverloop.
DIRECT=r"""import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
const [base,sig]=process.argv.slice(1);
const key='world/game-worker.js',code=read(base+'/dist/site/'+key,'utf8');
const hash=createHash('sha256').update(code).digest('hex');
if(sig)assert.equal(hash,sig);
const files=JSON.parse(read(base+'/src/bundles.json'))[key];
const ref=f=>{const i=files.indexOf(f);assert.ok(i>=0);return 'module'+i};
const [C,D,P]=new Function('self',code.slice(0,code.indexOf('const '+ref('world/browser-pool.js')+'='))+'\nreturn ['+['world/career.js','world/deals.js','core/players.js'].map(ref).join(',')+'];')({});
const w=C.createWorld('c0',23901),t=w.teams.c1,id=sig?'pqe1hl-1':'p1ad8vj-7',p=t.roster.find(a=>a.id===id);
t.division=1;D.movement11(w,t,{division:0});
const m=p.mood17,path=[],before=[p.contract,p.week17];
const record=i=>path.push([i,m.state,m.request||'',!!m.sport41,m.departure42?.status||'',D.proposal(w,t,p,t,4,7).willing,m.departure42?.reason||'']);
record(0);
for(let i=1;i<=30;i++){
 const before=m.sport41;D.track17(w,t,p,1,90,true);
 if(before!==m.sport41||[1,6,30].includes(i))record(i);
}
if(!sig){
 assert.equal(m.departure42.cause,'Degradatie');
 assert.equal(m.departure42.status,'open');
 assert.equal(m.state,0);assert.equal(m.request,'Transfer');
 assert.ok(m.sport41);
 t.division=0;D.movement11(w,t,{division:1});
 record('promotie');
 assert.equal(m.departure42.status,'closed');
 assert.equal(path.at(-2)[5],false);
 assert.equal(path.at(-1)[5],true);
}else{
 assert.ok(path[0][3]);assert.equal(path.at(-1)[3],false);
 assert.equal(path.at(-1)[5],true);
}
assert.deepEqual(before,[p.contract,p.week17]);
console.log(JSON.stringify({hash,id,name:p.name,rating:P.overall(p),path}));"""

def save(out,name,entries):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        csvout=csv.DictWriter(f,fieldnames=entries[0],delimiter=';',lineterminator='\n')
        csvout.writeheader()
        csvout.writerows(entries)


def details(y,out,id):
    one=out[id]
    old=one.get('before',{})
    now=one['after']
    fields=dict(jaar=y,speler=id)
    for label,row in [('slot',old),('start',now)]:
        for name in ['leave','pressure','step','league','europe','setback','security','attachment','trust','continental','contract','belief','offers','doubt','hard']:
            v=row.get(name,'')
            fields[label+'_'+name]=round(v,8) if isinstance(v,float) else int(v) if type(v)==bool else v
    return fields

def openings(root,extra,out):
    sig=BUILDS['2.41']
    rows=[]
    for y in range(2,11):
        data=node(REVIEW,root,sig,str(y),extra,ids=[])
        print('Opening',y,len(data),Counter(x['after']['leave'] for x in data.values()),flush=True)
        for id in sorted(data):rows.append(details(y,data,id))
    save(out,'afweging',rows)
    return {(r['jaar'],r['speler']):r for r in rows}

def summary(base,key,extra):
    sig=BUILDS[key]
    folder=base/'dist/sim-23901-20'
    pop=list(cases(folder,sig))
    ids=set(x[1] for x in pop)
    log=node(READ,folder,sig,ids=ids)
    assert set(log)==ids
    days=node(DAY,folder,sig,ids=ids) if key=='2.41' else {}
    sheets=defaultdict(list)
    if key=='2.41':
        for y in range(2,11):
            lineups=load(folder,y,'lineups')
            assert lineups['build']==sig and lineups['year']==y
            for match in lineups['games']:
                if match['day']>=28 or match['type'] not in ('league','cup'):continue
                for team in match['teams']:
                    for x in team['entries']:
                        sheets[y,x['id'],team['club']].append((match['day'],match['type'],int(x['start'])))
    rows=[]
    for y,id,c,p,q,r,k,bp,np,dd,name in pop:
        events=[x for x in log[id]['events'] if x[0]==y]
        summer=[x for x in events if x[1]<28]
        rest=[x for x in events if x[1]>=28]
        close=[x for x in summer if x[2]=='Vertrekwens afgerond' and x[3]==c]
        pause=[x for x in summer if x[2]=='Vertrek uitgesteld' and x[3]==c]
        early=[x for x in log[id]['events'] if x[0]<y and x[2]=='Vertrekwens' and x[3]==c]
        if key!='2.41' and k=='geen':assert len(close)==1
        if key=='2.41' and k=='geen':assert not close and not pause
        s=days.get(str(y),{}).get(id,{})
        def flag(day):
            row=s.get(str(day))
            if not row:return ''
            return row[1] if row[0]==c else 'andere club'
        def changes(ev):
            return ' | '.join(str(x[1])+' '+x[2]+' '+(x[3] or '') for x in ev)
        row=dict(proef=key,jaar=y,club=c,naam=name,speler=id,naam_speler=p['name'],dag28=k,
                 registratie28=bp,eigenaar28=q.get('owner',''),verzoek28=q.get('request',''),
                 afspraak28=q.get('promise',''),volgende=np,zelfde=int(c==np),divisieverschil=dd,
                 sportief_volgende=int(bool(r.get('sporting'))),verzoek_volgende=r.get('request',''))
        if key=='2.41':
            state=extra[y,id]
            sheet=sheets[y,id,c]
            if k=='geen':
                assert len(sheet)==1
                if y in (2,3):assert flag(14)==state['start_leave']
            row.update(blad=' | '.join(f'{day} {kind} {start}' for day,kind,start in sheet),
                       keuze_dag0=state['start_leave'],vlag14=flag(14),vlag_aftrap27=flag(27),
                       zomer=changes(summer),later=changes(rest),einde=log[id].get('retired') or '')
        else:
            row.update(laatste_aanleiding=early[-1][5] if early else '',
                       uitgesteld=pause[-1][1] if pause else '',afgesloten=close[-1][1] if close else '',
                       reden=close[-1][5] if close else '',zomer=changes(summer))
        rows.append(row)
    expected={'2.41':(243,415,240,209),'121':(338,492,47,45),'257':(290,456,62,52)}
    counts=Counter(r['dag28'] for r in rows)
    erased=[r for r in rows if r['dag28']=='geen']
    assert (counts['weg'],counts['wens'],counts['geen'],sum(r['zelfde'] for r in erased))==expected[key]
    if key=='2.41':
        assert len(rows)==len(extra)==898
        assert sum(r['keuze_dag0']==0 for r in erased)==105
        assert sum(r['verzoek28']=='Transfer' for r in erased)==8
        assert sum(r['zelfde'] and r['sportief_volgende'] for r in erased)==33
        assert sum('Transfer' in r['zomer'] for r in erased)==2
        assert all(r['jaar']==r['einde'] for r in erased if r['volgende']=='ontbreekt')
    else:
        assert all(r['afspraak28']=='promotion' and r['uitgesteld']!="" for r in rows
                   if r['dag28']=='wens' and not r['verzoek28'])
    print(key,len(ids),'personen',Counter(r['dag28']for r in rows),flush=True)
    return rows

def compare(base,actual,out):
    rows=[]
    for version,source,sig in [('2.41',base,BUILDS['2.41']),('huidig',actual,'')]:
        case=node(DIRECT,source,sig,ids=[])
        for step in case['path']:
            n,mood,request,sporting,status,willing,reason=step
            rows.append(dict(versie=version,speler=case['id'],naam=case['name'],rating=case['rating'],
                             moment=n,stemming=mood,verzoek=request,sportief=int(sporting),status=status,
                             bespreekbaar=int(willing),reden=reason,worker=case['hash']))
    save(out,'mechanisme',rows)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ['historisch','opening3','proef121','proef257']:parser.add_argument(name,type=Path)
    parser.add_argument('--actueel',type=Path,default=Path('.'))
    parser.add_argument('--uit',type=Path,required=True)
    a=parser.parse_args()
    out=a.uit;out.mkdir(parents=True,exist_ok=True)
    extra=openings(a.historisch,a.opening3,out)
    historical=summary(a.historisch,'2.41',extra)
    later=summary(a.proef121,'121',{})+summary(a.proef257,'257',{})
    save(out,'overgangen',historical)
    save(out,'latere_proeven',later)
    compare(a.historisch,a.actueel,out)

if __name__=='__main__':main()

