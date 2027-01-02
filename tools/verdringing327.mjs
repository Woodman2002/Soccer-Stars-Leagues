// Eerste 27 dagen van de tweede zomer, startwaarde 717. De drie
// bewerkingen lezen de bestanden van de duurproef zonder ze te wijzigen.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const digest=x=>createHash('sha256').update(x).digest('hex');
const [mode,base='../scratch/controle327']=process.argv.slice(2);
assert(['proef','kantoren','advies'].includes(mode),'Kies proef, kantoren of advies.');
const root=resolve(base),arch=root+'/duur717-met',state=root+'/bewaking/barcelona717';
const hash='f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b';
const now=root+'/sterk/dist/site',site=root+'/kracht/dist/site';
const read=x=>JSON.parse(unpack(file(arch+'/'+x+'.json.gz')));
if(mode==='proef')await replay();
else await offices();

async function replay(){
const latestHash=digest(file(now+'/world/game-worker.js'));
assert.equal(latestHash,'d4e6bda7624274ffbae9d47bac53107b7fb995c38cb0bcf96cbd0d2fab93539b');
process.env.SSL_SITE=now;
const modern=await engine();
process.env.SSL_SITE=site;
const {source,w}=deserialize(unpack(file(state+'/laatste.v8.gz')));
assert.equal(source.build,hash);assert.equal(source.seed,717);assert.equal(w.seed,717);assert.equal(digest(file(site+'/world/game-worker.js')),hash);
assert.equal(w.year,2);assert.equal(w.day,0);assert(w.exact&&w.perHalf===20&&!source.ingreep&&w.unemployed20&&!w.coach);
function observe(src){
 const prepend=(mark,code)=>{
  assert.equal(src.split(mark).length,2,mark);
  src=src.replace(mark,code+'\n'+mark);
 };
 prepend('const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);',
  'globalThis.q717.hold(pact,terms,grade,review);');
 prepend('changed.add(t);changed.add(buyer);signed.add(buyer);','globalThis.q717.win(best);');
 return src;
}
const old=await engine(undefined,undefined,observe);
const {world_career:C,world_loans:L,world_emergency:E}=old;
const grade=new WeakMap(),all=[],checks=[],probes=[],reviewed=new Set(),fragile=new Set();
let viable=0,shifted=0;
function pick(x,fields){return Object.fromEntries(fields.split(' ').map(k=>[k,x?.[k]]))}
function advice(world,m,bid,terms,review){
 const {world_loans:L,world_recruitment:R,core_players:Q}=m;
 const b=world.teams[bid.buyer.id],t=world.teams[bid.t.id],p=t.roster.find(y=>y.id===bid.p.id);
 const report=review.report,aim=bid.pact.goal;
 const path=(club,x)=>R.minutes42(world,club,x,undefined,'now',undefined,x===report||x===p?terms.end42:x.loan?.end42,x===report?aim:0);
 const route=path(b,report),own=path(b,p);
 function brief(x){
  const u=x.official49??x;
  return {play:u.minutes,max:90*u.available,five:x.firstFive};
 }
 const other=b.roster.filter(x=>x.contract>0&&x.coverSlot==null).map(x=>{
  const baseline=brief(path(b,x)),available=baseline.max;
  const add=skill=>brief(path({...b,roster:[...b.roster,{...skill,loan:{...terms,owner:t.id,year:world.year,start:world.day}}]},x));
  const next=add(report),known=add(p);
  const c=R.claim49(world,b,x,baseline.max/90);
  const goal=x.loan?.pact27?.goal;
  const pr=x.loan&&L.progress27(world,b,x);
  return {id:x.id,name:x.name,age:x.age,skill:Q.overall(x),role:x.mood17?.role,roleClaim:c.role,goal,
   previous:pr&&[pr.minutes,pr.available],required:c.loan*baseline.max/90,available,before:baseline.play,next:next.play,known:known.play,
   rank:[baseline.five,next.five,known.five],loan:x.loan?.owner,contract:x.contract};
 });
 return {at:world.day,skill:Q.overall(p),report:Q.overall(report),margin:report.margin49,
  suggested:brief(route),personal:brief(own),aim,pressure:route.conflict49,over:route.overbooked,
  promised:route.otherClaims*90+route.claim49,other};
}
function live(best,terms,review){
 // Alternatieve doelen en oudere voorwaarden alleen op een afzonderlijke kopie.
 const u=structuredClone(w),b=u.teams[best.buyer.id],t=u.teams[best.t.id],p=t.roster.find(x=>x.id===best.p.id);
 const {world_loans:L,world_recruitment:R,core_players:Q}=modern;
 const custom={...pick(best.pact,'goal rights penalty42 cause42 refund42'),fee28:terms.fee};
 const local=structuredClone(terms),forecast=structuredClone(review.report);
 const r=L.review42(u,t,b,p,forecast);
 Object.assign(r,pick(review,'held heldBids heldPay delayedPay options school'));
 const signs=[0,1,2].map(side=>pick(L.offer27(u,t,b,p,best.share,false,custom,side,r),'ok goal reason blocked ownerValue tenantValue preference'));
 const result=L.tenant42(u,b,p,best.pact,local,r);
 const fresh=L.offer27(u,t,b,p,best.share,false,null,0,r);
 const rows=advice(u,modern,best,local,r);
 const below=R.lowerReport49(forecast);
 const low=R.minutes42(u,b,below,undefined,'now',undefined,local.end42);
 const check={
  score:result.score,opportunity:result.opportunity,interest:result.interest,
  report:Q.overall(forecast),low:Q.overall(below),min:low.minutes,
  competition:r.competition,signs,
  fresh:pick(fresh,'ok goal cause42 rights preference reason ownerValue tenantValue'),
  advice:rows,
 };
 const prior=b.roster.filter(x=>x.loan&&x.loan.pact27);
 if(prior.length){
  for(const x of prior)x.loan.pact27.goal=0;
  const cancel=L.review42(u,t,b,p,forecast);
  Object.assign(cancel,pick(review,'held heldBids heldPay delayedPay options school'));
  const no=L.tenant42(u,b,p,best.pact,local,cancel);
  check.noGoal={pressure:cancel.competition.conflict49,score:no.score,opportunity:no.opportunity};
 }
 return check;
}
globalThis.q717={
 hold(pact,terms,g,r){
  grade.set(pact,{terms,g,r});
  if(!reviewed.has(r)){
   reviewed.add(r);
   if(Number.isFinite(g.score)&&g.score<=0&&g.opportunity>0&&g.score+g.opportunity>0)fragile.add(r);
  }
  if(Number.isFinite(g.score)){
   viable++;
   if(g.score<=0&&g.score+g.opportunity>0)shifted++;
  }
 },
 win(best){
  const {p,t,buyer:b,pact}=best;
  const {g,r,terms}=grade.get(pact);
  const row={
   day:w.day,p:p.name,id:p.id,club:b.name,buyer:b.id,from:t.id,price:best.fee,wage:best.share,
   entry:best.score,goal:pact.goal,blocked:pact.blocked,
   desk:pick(g,'interest score burden opportunity idle loss continuity'),history:r.competition,
   profile:pick(r.depth.plan,'insight ambition rotation risk'),relations:r.b.relations,weight:L.remaining42(w,p),
   ...advice(w,old,best,terms,r)};
  const factor=row.profile.insight*(3+row.profile.ambition)*row.relations*row.weight;
  row.costs={promise:row.history.conflict49*factor,own:row.history.broken*row.relations,development:row.history.investment*r.b.youth};
  assert(Math.abs(Object.values(row.costs).reduce((a,b)=>a+b,0)-g.opportunity)<1e-8);
  if(['c41','c109','c111'].includes(b.id)){
   console.error(w.day,b.name,p.name,r.competition.conflict49,g.score);
   if(!terms.option)probes.push({name:p.name,club:b.name,...live(best,terms,r)});
  }
  all.push(row);
 }
};
function check(day){
 const saved=read('2-'+day),target=JSON.parse(file(arch+'/2-'+day+'-opslag.json'));
 assert.equal(saved.build,hash);assert.equal(saved.seed,717);assert.equal(w.day,day);
 for(const x of saved.clubs){
  const t=w.teams[x.id],players=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
  assert.deepEqual([t.cash,players.map(p=>p.id),players.filter(p=>E.playable(w,t,p)).length],[x.cash,x.roster,x.ready]);
 }
 assert.deepEqual((w.globe20.transfers||[]).filter(m=>m[0]===2&&m[7]==='Huur'),saved.moves);
 const played=w.fixtures.filter(f=>f.sc);
 assert.equal(played.length,saved.games);assert.equal(Buffer.byteLength(JSON.stringify(w)),target.bytes);
 assert.equal(digest(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))),target.gameHash);
 checks.push({day,clubs:saved.clubs.length,loans:saved.moves.length,bytes:target.bytes,games:played.length});
 console.error('Controle',day,all.length);
}
check(0);
const pool=roundPool(1,site);
assert.equal(pool.hash,source.round);
try{
 for(const until of [16,18,26]){
  await C.advanceInBatches(w,{until,stop:false},matches=>pool.batch(matches));check(until+1);
 }
}finally{await pool.close()}
const booked=read('2-27').moves.filter(m=>m[4].startsWith('c')&&m[5].startsWith('c'));
assert.deepEqual(booked.map(m=>m[2]).sort(),all.map(row=>row.id).sort());
const y=read('2-172-slot'),close=read('season-2-players');
const results=new Map(y.loans.map(l=>[l.id,{...pick(l,'club available minutes target promise'),end:null}]));
for(const [id,a] of y.settled)results.set(id,{club:a[5],available:a[6][2],minutes:a[6][1],target:a[6][0]/100,end:a[1],why:a[6][4]});
for(const r of all){
 if(results.get(r.id)?.club===r.buyer)r.done=results.get(r.id);
 for(const x of r.other){
  if(x.loan&&results.get(x.id)?.club===r.buyer)x.done=results.get(x.id);
  if(!x.loan){
   const person=close.rows.find(p=>p.id===x.id);
   if(person?.team===r.buyer&&!person.loanMinutes&&!close.market.some(mm=>mm[0]===2&&mm[1]>=r.day&&mm[2]===x.id))x.stayed=person.actualClubMinutes;
  }
 }
}
console.log(JSON.stringify({source,latestHash,checks,reviewed:reviewed.size,fragile:fragile.size,viable,shifted,probes,all}));
}

async function offices(){
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const site=process.env.SSL_SITE=mode==='advies'?(process.env.SSL_SITE||'dist/site'):now;
const build=createHash('sha256').update(file(site+'/world/game-worker.js')).digest('hex');
if(mode==='kantoren'){
 assert.equal(build,'d4e6bda7624274ffbae9d47bac53107b7fb995c38cb0bcf96cbd0d2fab93539b');
 assert.equal(digest(file(site+'/ui/game.js')),'eb32f5faa560c16d3cbcc76d487e484f60e452c73926bb020311798b430cdccb');
}
const {world_loans:L,world_market:M,world_deals:D,world_recruitment:R,core_players:Q,ui_transfer_terms:T}=await engine('ui/game.js','ui/month.js');
const examples=[];
const short=x=>x.replaceAll(/<[^>]*>/g,' ').replaceAll(/\s+/g,' ').trim();
for(const day of [8,9,18]){
 const saved=deserialize(unpack(file(state+'/2-'+day+'.v8.gz')));
 assert.equal(saved.source.build,hash);
 for(const {w:original,deal:d} of [saved,saved.second].filter(Boolean)){
  assert(original.seed===717&&original.year===2&&original.day===day);
  const {id,from,to,fee,share,choice:{rights,goal,cause42,refund42,penalty42}}=d;
  const custom={rights,goal,cause42,refund42,penalty42,fee28:fee};
  const shots=[];
  for(const side of ['trainer huurder','trainer verhuurder','eigenaar huurder']){
   const base=structuredClone(original);
   const seller=side==='trainer verhuurder',owner=side==='eigenaar huurder';
   if(owner)base.owner21={active:to};
   else{base.club=seller?from:to;base.unemployed20=false}
   const w=owner?D.office42(base,base.teams[to]):base;
   const t=w.teams[from],b=w.teams[to],p=t.roster.find(x=>x.id===id);
   assert(M.marketDesk49(w));
   if(mode==='advies'){
    const view=short(T.squadOutlook.forecast(w,b,p,undefined,'now',d.end42,goal));
    const named=view.includes('Endri Zhegrova');
    assert.equal(named,d.name==='Pablo Ramos'&&!seller);
    if(named)assert(view.includes('63%')&&view.includes('56% → 28%'));
    shots.push({side,named,view:named?view:undefined});
    continue;
   }
   const report=R.report9(w,b,p);
   const r=L.review42(w,t,b,p,report),q=L.offer27(w,t,b,p,share,false,custom,seller?1:2,r);
   const context=R.minutes42(w,b,report,undefined,'now',undefined,d.end42,goal);
   const staffing=!seller&&!owner?{
    opinion:short(T.squadOutlook.forecast(w,b,p,undefined,'now',d.end42,goal)),
    places:short(T.squadOutlook.transfer(w,b,p,w.day,d.end42,Q.wage(p)*share)),
   }:undefined;
   const before=[b.cash,t.cash];
   const ok=seller?L.lend(w,id,to,share,false,custom):L.borrow(w,from,id,share,false,custom);
   const after=[b.cash,t.cash],moved=b.roster.includes(p)&&!!p.loan;
   const shot={side,ok,moved,skill:Q.overall(report),consent:q.ok,pressure:context.conflict49,
    total:90*context.otherClaims+context.claim49,over:context.overbooked,blocked:q.blocked,
    price:[before[0]-after[0],after[1]-before[1]],held:!!base.rentRequests49,staffing};
   if(moved){
    assert(ok&&shot.price.every(x=>Math.abs(x-fee)<1e-8)&&p.loan.pact27.goal===goal);
    shot.current=b.roster.filter(x=>x.loan).map(x=>{
     const forecast=R.minutes42(w,b,x,undefined,'now');
     return {name:x.name,goal:x.loan.pact27.goal,role:x.mood17.role,minutes:forecast.minutes,available:forecast.available*90};
    });
   }
   shots.push(shot);
  }
  examples.push({name:d.name,day,fee,shots});
 }
}
assert.equal(examples.length,4);
console.log(JSON.stringify({build,examples}));
}
