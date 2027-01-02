// Meet de volgorde, raming en toezegging bij alle echte huurtransacties.
// Draai alleen de openingsmarkt van dezelfde werkloze trainer als huurloop49.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
const [base,mode]=process.argv.slice(2);
if(base!=='controle')assert([undefined,'marge','kosten','duur'].includes(mode));
const hashes=['8ad180ca40a5cf5b6df0bdce7bac9dd773f9e3b80abe49db50ceeacc6b0650f0',
              'f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b'];
const hash=x=>createHash('sha256').update(x).digest('hex');
const seed=23901;
const old=JSON.parse(file('docs/meting-3.0/duur327/villa/breed.json'));
assert.equal(old.build,hashes[0]);
const cases=new Set(old.rows.filter(r=>r.finalRank>5).map(r=>r.key));
assert.equal(cases.size,7);
async function run(){
 const open=d=>JSON.parse(unpack(file(base+'/1-'+d+'.json.gz')));
 const key='world/game-worker.js';
 let source=file(process.env.SSL_SITE+'/'+key,'utf8');
 const build=hash(source);
 assert(hashes.includes(build));assert.equal(process.versions.node,open(0).node);
 function before(mark,s){
  assert.equal(source.split(mark).length,2,mark);
  source=source.replace(mark,s+'\n'+mark);
 }
 before('best={p,t,buyer,prospect,...terms,pact,score};','globalThis.min329.terms.set(pact,review);');
 before('changed.add(t);changed.add(buyer);signed.add(buyer);','globalThis.min329.sign(w,best);');
 before('const rank=rows.findIndex(x=>x.p===p);',
  'if(globalThis.min329?.trace)globalThis.min329.trace(rows,p,count,load,rotation);');
 if(mode==='marge'){
  before('const expected=Math.round(prospect.week17*52*L.remaining42(w,p));',
   'globalThis.min329.contact(w,buyer,p,prospect);');
  before('const review=L.review42(w,t,buyer,p,prospect);',
   'globalThis.min329.contact(w,buyer,p,prospect,true);');
 }
 const benchmark=mode==='kosten'||mode==='duur';
 if(benchmark){
  before('return {...borrower,a,home,guidance,goalChance49,needParent:need,mem:memory27(w,parent,club),pathway};',
   'globalThis.min329?.time(w,club,p,report,goalChance49);');
  before('const review=L.review42(w,t,buyer,p,prospect);','globalThis.min329.discussions++;');
  before('const deal=custom||proposed;\n if(!Number.isInteger(deal.rights)',
   'globalThis.min329?.proposal(goal,custom);');
 }
 const list=JSON.parse(file('src/bundles.json'))[key];
 assert.equal((source.match(/^const module\d+=/gm)||[]).length,list.length);
 const names=list.map((s,i)=>'module'+i+' as '+s.split('.')[0].replace(/[/-]/g,'_'));
 globalThis.self={};
 const {world_career:C,world_loans:L,world_recruitment:R,world_emergency:E,core_players:Q}=await import('data:text/javascript;base64,'+
  Buffer.from(source+'\nexport {'+names.join(',')+'};\n//# sourceURL=huurminuten329.js').toString('base64'));
 const w=C.createWorld(null,seed);w.exact=true;w.perHalf=20;
 const signs=[],checks=[],risk=[],seen=[new Map(),new Map()],timed=[],durations=[];
 const features=p=>[p.power,p.aim,p.mass,p.stamina,p.fit,p.profile];
 const focus=(w,t,p,until,details=false)=>{
  const periods=[];
  globalThis.min329.trace=(rows,x,count,load,rotation)=>{
   const i=rows.findIndex(y=>y.p===x),row=rows[i];
   const sum=rows.reduce((s,q)=>s+q.share,0);
   assert(Math.abs(sum-5)<1e-8);
   periods.push({count,rank:i+1,share:row.share,...details&&{load,rotation,score:row.score,value:row.value,
    boundary:rows.slice(4,7).map(y=>[y.p.id,y.score,y.value,y.share]),sum}});
  };
  const path=R.minutes42(w,t,p,undefined,'now',undefined,until);
  delete globalThis.min329.trace;
  const {available,minutes}=path.official49??path;
  const share=available?minutes/90/available:0;
  assert(Math.abs(periods.reduce((s,y)=>s+y.share*y.count*90,0)-path.minutes)<1e-7);
  return {games:path.games,available,minutes,share,firstFive:path.firstFive,rank:periods[0]?.rank,conflict:path.conflict49,
    ...(details||periods.length!==1)&&{periods}};
 };
 const cpu=()=>{const t=process.threadCpuUsage();return t.user+t.system};
 globalThis.min329={terms:new WeakMap(),discussions:0,offers:0,automatic:0,
 proposal(goal,custom){this.offers++;if(goal>0&&!custom)this.automatic++},
 time(w,t,p,report,central){
  if(!(report.margin49>0&&report.confidence<100))return;
  const start=cpu(),begin=mode==='duur'?process.hrtime.bigint():0n,s={...report};
  for(const k of ['power','aim','mass','stamina'])s[k]=Math.max(1,s[k]-s.margin49);
  const path=R.minutes42(w,t,s,undefined,'now',undefined,p.contract===1?L.halfLoanEnd42(w):undefined);
  const {minutes,available}=path.official49??path;
  const share=available?Math.min(1,Math.max(0,minutes/(90*available))):0;
  const duration=begin?Number(process.hrtime.bigint()-begin)/1000:0;
  const cost=cpu()-start;
  if(begin)durations.push(duration);
  assert(Number.isFinite(share)&&Number.isFinite(central));
  timed.push(cost);
 },
 contact(w,buyer,p,s,second=false){
  const key=[w.day,buyer.id,p.id].join('/'),pool=seen[Number(second)];
  if(!pool.has(key))pool.set(key,Q.overall(s)-Q.overall(p));
 },sign(w,x){
  const {p,t,buyer,prospect:s,pact:a}=x,r=this.terms.get(a);
  assert(r,p.name);
  const until=p.contract===1?L.halfLoanEnd42(w):undefined;
  const interest=r.a.youth*(1-r.home)+r.a.now*.32+(1-r.a.patience)*.35-r.mem.trust*.55;
  const factor=.50+.32*r.a.youth+.12*r.b.risk;
  const projected=interest>.22+r.b.now*.21?Math.round(100*r.goalChance49*factor):0;
  const detail=cases.has(p.id);
  const report=focus(w,buyer,s,until,detail),full=focus(w,buyer,p,until,detail);
  if(mode==='marge'){
   // Dezelfde typische marge als bij recruitScore. Een gevoeligheidstoets
   // met de kennis van de huurder, geen kennis van de echte kwaliteiten.
   const shares=[-1,-.5,.5,1].map(f=>{
    const changed={...s};
    for(const k of ['power','aim','mass','stamina'])changed[k]=Math.max(1,Math.min(99,s[k]+f*s.margin49));
    return focus(w,buyer,changed,until).share;
   });
   risk.push({id:p.id,shares,depth:r.depth.ready42,gap:r.need.coverPlan?.immediate||0,
    concern:interest,threshold:.22+r.b.now*.21,ownerYouth:r.a.youth,tenantRisk:r.b.risk});
  }
  signs.push({id:p.id,name:p.name,from:t.id,club:buyer.id,day:w.day,until,goal:a.goal,proposed:a.proposed.goal,
    projected,factor,chance:r.chance,goalChance:r.goalChance49,playerShare:r.pathway.playableShare49,
    assessment:Q.overall(s),actual:Q.overall(p),confidence:s.confidence,margin:s.margin49,report,full,
    ...detail&&{seen:features(s),real:features(p),role:r.b.now,ownerYouth:r.a.youth,tenantRisk:r.b.risk,interest,
     peers:buyer.roster.map(y=>[y.id,y.name,Q.overall(y)])}});
 }};
 const ids=a=>a.map(p=>p.id);
 function check(){
  const o=open(w.day),m=JSON.parse(file(base+'/1-'+w.day+'-opslag.json'));
  assert.equal(o.build,hashes[0]);
  assert(w.exact&&w.perHalf===20&&!w.owner21?.active&&!w.coach&&w.unemployed20&&w.year===1&&w.seed===seed);
  const different=o.clubs.filter(row=>{
   const t=w.teams[row.id],team=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
   return t.cash!==row.cash||team.filter(p=>E.playable(w,t,p)).length!==row.ready||JSON.stringify(ids(team))!==JSON.stringify(row.roster);
  });
  const fixtures=w.fixtures.filter(f=>f.sc).map(f=>[f.id,f.h,f.a,f.sc,f.winner]);
  const moves=(w.globe20.transfers||[]).filter(m=>m[0]===w.year&&m[7]==='Huur');
  const bytes=JSON.stringify(w);
  const row={day:w.day,clubs:o.clubs.length,changes:ids(different),fixtures:fixtures.length,
   results:hash(JSON.stringify(fixtures))===m.gameHash,moves:JSON.stringify(moves)===JSON.stringify(o.moves),
   size:Buffer.byteLength(bytes)===m.bytes,world:hash(bytes)};
  checks.push(row);
  console.error(JSON.stringify(row));
 }
 check();
 let total=0;
 for(const until of [16,18,26]){
  const start=cpu();
  C.advance(w,{until,stop:false});
  total+=cpu()-start;
  check();
 }
 const close=[];
 for(const t of Object.values(w.teams))for(const p of t.roster)if(p.loan){
  const detail=cases.has(p.id);
  close.push({id:p.id,club:t.id,goal:p.loan.pact27?.goal??0,day:p.loan.start,
   ...focus(w,t,p,p.loan.end42,detail),...detail&&{peers:t.roster.filter(x=>x!==p).map(y=>[y.id,y.name,Q.overall(y)])}});
 }
 const summer={seed,build,checks,signs,close};
 if(benchmark){
  timed.sort((a,b)=>a-b);
  assert(timed.length>0);
  const {discussions,offers,automatic}=globalThis.min329;
  const spent=timed.reduce((a,b)=>a+b,0);
  const quantile=(xs,f)=>xs[Math.floor(f*xs.length)];
  durations.sort((a,b)=>a-b);
  const wall=mode==='duur'?{total:durations.reduce((a,b)=>a+b,0),p50:quantile(durations,.5),
    p95:quantile(durations,.95),p99:quantile(durations,.99)}:undefined;
  console.log(JSON.stringify({seed,build,basis:hash(JSON.stringify(summer)),discussions,offers,automatic,
   count:timed.length,total,spent,average:spent/timed.length,p50:quantile(timed,.5),p95:quantile(timed,.95),wall}));
  return;
 }
 const stages=seen.map(pool=>{
  const difference=[...pool.values()];
  return {n:pool.size,total:difference.reduce((a,b)=>a+b,0),higher:difference.filter(x=>x>0).length,
   lower:difference.filter(x=>x<0).length};
 });
 console.log(JSON.stringify(mode==='marge'?{seed,build,basis:hash(JSON.stringify(summer)),stages,risk}:summer));
}
if(base==='controle')check(mode||'docs/meting-3.0/duur327/minuten');else await run().catch(e=>{console.error(e.message,e.stack.split('\n').slice(0,8).map(x=>x.slice(0,180)));process.exit(1)});

// Hercontrole van de waarnemingen, zonder de openingsmarkt opnieuw te spelen.
// De minuten van na dag 27 komen uitsluitend uit het bestaande Villa-dossier.
function check(folder){
 const read=name=>JSON.parse(unpack(file(folder+'/'+name+'.json.gz')));
 const a=read('8ad'),b=read('f5'),m=read('marge');
 assert.deepEqual([a.build,b.build,m.build],[...hashes,hashes[1]]);
 assert.equal(hash(JSON.stringify(b)),m.basis);
 assert.deepEqual({...a,build:b.build},b);
 for(const name of ['kosten','duur']){
  const cost=JSON.parse(file(folder+'/'+name+'.json'));
  assert.deepEqual([cost.build,cost.seed,cost.basis,cost.discussions,cost.offers,cost.automatic,cost.count],
    [b.build,seed,m.basis,2781,12993,5121,3869]);
  assert(cost.spent>=0&&cost.total>0&&cost.average===cost.spent/cost.count);
  if(name==='duur')assert(cost.wall.total>0&&cost.wall.p50>0&&cost.wall.p95>=cost.wall.p50&&cost.wall.p99>=cost.wall.p95);
 }
 for(const p of a.checks)assert(p.clubs===272&&!p.changes.length&&p.results&&p.moves&&p.size);
 const map=(arr,key='id')=>{const indexes=new Map(arr.map(x=>[x[key],x]));assert.equal(indexes.size,arr.length);return indexes};
 const outcomes=map([...old.rows,...old.skipped],'key'),forecast=map(a.close),risk=map(m.risk);
 assert.deepEqual([outcomes.size,forecast.size,map(a.signs).size,risk.size],[96,96,94,94]);
 for(const x of a.close){
  const q=outcomes.get(x.id);
  assert.deepEqual([x.club,x.day,x.goal/100],[q.club,q.day,q.target]);
  if(q.from.startsWith('ext'))assert(!q.target&&!risk.has(x.id));
 }
 const positive=[];
 const same=(x,y)=>assert(Math.abs(x-y)<1e-8);
 for(const row of a.signs){
  const {id,report,full}=row,late=forecast.get(id),q=outcomes.get(id),r=risk.get(id);
  assert.deepEqual([row.day,row.club,row.from,row.goal],[q.day,q.club,q.from,late.goal]);
  same(.50+.32*r.ownerYouth+.12*r.tenantRisk,row.factor);
  const target=r.concern>r.threshold?Math.round(100*row.factor*report.share):0;
  assert.deepEqual([row.projected,row.proposed,row.goal],[target,target,target]);
  same(row.goalChance,report.share);
  same(row.playerShare,full.share);
  for(const z of [report,full,late]){
   assert(z.available>0);
   same(z.share,z.minutes/(90*z.available));
   assert(z.rank>5?z.firstFive===0:z.firstFive===z.available);
   if(z.periods){
    same(z.periods.reduce((sum,p)=>sum+90*p.count*p.share,0),z.minutes);
    for(const period of z.periods)if(period.sum)same(period.sum,5);
   }
  }
  same(q.minutes/q.available,q.share);
  if(!target)continue;
  assert(q.target<=report.share);
  positive.push({id,naam:q.name,club:q.team,dag:q.day,eind:q.ended,oud:cases.has(id),
   doel:q.target,verschil:row.assessment-row.actual,vertrouwen:row.confidence,marge:row.margin,
   clubrang:report.rank,spelerrang:full.rank,eindrang:late.rank,
   rapport:report.share,eigen:full.share,sluiting:late.share,werkelijk:q.share,
   beschikbaar:q.available,gemist:q.share<q.target,laag:r.shares[0],half:r.shares[1],hoog:r.shares[3]});
 }
 const group=rows=>{
  const count=fn=>rows.filter(fn).length;
  const mean=k=>rows.length?rows.reduce((s,x)=>s+x[k],0)/rows.length:null;
  return {aantal:rows.length,gemist:count(x=>x.gemist),doel:mean('doel'),rapport:mean('rapport'),eigen:mean('eigen'),
   sluiting:mean('sluiting'),werkelijk:mean('werkelijk')};
 };
 const scope={alle:()=>true,gemist:x=>x.gemist,gehaald:x=>!x.gemist,zeven:x=>x.oud,
  bankRapport:x=>x.clubrang>5,bankSpeler:x=>x.spelerrang>5,bankSluiting:x=>x.eindrang>5,vijfSluiting:x=>x.eindrang<=5,
  risicoSpeler:x=>x.eigen<x.doel,risicoSluiting:x=>x.sluiting<x.doel,risicoHalf:x=>x.half<x.doel,risicoLaag:x=>x.laag<x.doel};
 const groups=Object.fromEntries(Object.entries(scope).map(([k,fn])=>[k,group(positive.filter(fn))]));
 assert.deepEqual([groups.alle.aantal,groups.alle.gemist,groups.zeven.gemist,groups.bankSluiting.aantal,groups.bankSluiting.gemist],[89,12,7,8,8]);
 const stages=[...m.stages,{n:a.signs.length,total:a.signs.reduce((s,x)=>s+x.assessment-x.actual,0),
  higher:a.signs.filter(x=>x.assessment>x.actual).length,lower:a.signs.filter(x=>x.assessment<x.actual).length}];
 assert.deepEqual([groups.bankRapport.aantal,groups.bankSpeler.aantal,groups.vijfSluiting.gemist],[2,4,4]);
 assert.deepEqual([groups.risicoSpeler.aantal,groups.risicoSpeler.gemist,groups.risicoLaag.aantal,
  groups.risicoLaag.gemist,groups.risicoHalf.aantal,groups.risicoHalf.gemist],[5,4,12,7,4,3]);
 assert.deepEqual(positive.filter(x=>x.eindrang>5&&!x.oud).map(x=>x.naam),['Tiago Costa']);
 const rows=positive.filter(x=>x.gemist||x.doel>x.eigen||x.doel>x.sluiting||x.doel>x.laag);
 console.log(JSON.stringify({seed,stages,groups,rows},null,1));
}
