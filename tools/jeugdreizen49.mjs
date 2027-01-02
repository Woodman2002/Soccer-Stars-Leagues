// node tools/jeugdreizen49.mjs [--ae] [--ronde]. Read an actual worker via SSL_SITE.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
const ae=process.argv.includes('--ae'),site=process.env.SSL_SITE||'dist/site';
const hash=createHash('sha256').update(readFileSync(site+'/world/game-worker.js')).digest('hex');
assert.equal(ae,hash==='9106a47e31e04e74aa656d60ebb519cab3ae0edcf1017bba284009375f4e3545');
const round=process.argv.includes('--ronde');
function inspect(code){
 // Only observe calls in the temporary test module. Do not select a
 // candidate, change the budget, skip an offer or affect the draw.
 const key='function aiObserve(w,t,choice,plan){';
 assert.equal(code.split(key).length,2);
 return code.replace(key,key+
  'if(choice?.p&&w===globalThis.watchWorld49)globalThis.watchVisits49.push([t.id,choice.p.id,choice.reserve||0]);');
}
const {world_career:C,world_deals:D,world_licence:V,world_market:M,world_finance:F,world_competitions:K,world_recruitment:R,talent29:T,world_birthdays:B}=await engine('world/game-worker.js',undefined,round?inspect:undefined);
const euro=x=>Math.round(x*1000),ids=['c233','c235','c234'];
const target=(p,seller)=>({p,seller,fee:0,reserve:0});
const printed=(proef,x)=>console.log(JSON.stringify({proef,versie:ae?'AE':'3.0',...x}));
printed('bron',{hash});
const w=C.createWorld('c0',23901);
if(round){
 // Let the regular youth round independently choose its targets. Only
 // the due dates are visited directly, with no transfer in the interim.
 w.day=1;C.academy14.open(w);
 for(;w.day<=26;w.day++){
  const before=Object.values(w.teams).map(t=>[t,t.cash,t.flows?.missions29||0,t.flows?.projects||0]);
  const opening=structuredClone(w);
  T.review(w);
  const trips=before.filter(([t])=>t.mission29?.[3]===w.day);
  if(!trips.length)continue;
  for(const [t,cash,fee,projects] of trips){
   const [id,due,origin,start,price]=t.mission29;
   const {p,t:s}=T.locate(w,id);
   assert.ok(p&&s.id===origin&&s!==t&&T.seen(w,t,s,p));
   assert.equal(euro(cash-t.cash),euro(price));
   assert.equal(euro(t.flows.missions29-fee),euro(price));
   assert.equal(euro(t.flows.projects-projects),euro(price));
   const score=receive(w,t,p,due,price);
   printed('jeugdronde',{club:t.name,school:s.name,speler:p.name,leeftijd:p.age,start,due,euro:euro(price),...score});
   w.day=start;
   // Identical day, except that only the price of this trip remains.
   const copy=structuredClone(opening),small=copy.teams[t.id];
   small.cash=price;
   globalThis.watchWorld49=copy;globalThis.watchVisits49=[];
   T.review(copy);
   const attempts=globalThis.watchVisits49.filter(([club])=>club===t.id);
   const same=attempts.find(row=>row[1]===id);
   assert.ok(same&&same[2]===0);
   assert.equal(euro((small.flows?.missions29||0)-fee),ae?euro(price):0);
   assert.equal(euro(small.cash),ae?0:euro(price));
   printed('jeugdronde kleine kas',{club:t.name,speler:p.name,zelfdeKandidaat:!!same,
    opzij:same?euro(same[2]):null,kas:euro(price),betaald:euro((small.flows?.missions29||0)-fee)});
   delete globalThis.watchWorld49;delete globalThis.watchVisits49;
  }
  break;
 }
 assert.ok(w.day<=26);
}else{
 const teams=ids.map(id=>w.teams[id]);
 // As in restart-probe.mjs, build three restarts, not a reconstruction of AE year ten.
 w.year=9;D.init20(w);
 for(const t of teams)t.cash=-1e7;
 w.day=21;V.distress22(w);w.day=35;V.distress22(w);
 w.finished=true;w.day=172;
 for(const t of teams){
  assert.ok(t.insolvent22);
  V.restart22(w,t);F.openBooks(t);
  assert.equal(t.roster.length,7);assert.equal(t.cash,t.debt20);assert.equal(euro(t.cash),5000);
 }
 const register=B.playerRegistry(w);
 for(const t of Object.values(w.teams))if(!teams.includes(t))M.intake12(w,t,w.year,register);
 w.year++;V.openRestarts43?.(w);K.setupSeason(w);D.init17(w);D.init20(w);
 assert.equal(w.day,0);
 for(const t of teams)assert.equal(t.licence.action,ae?'bankrupt':'ok');
 const variants=ae?[false,true]:[false];
 for(const repair of variants){
  const first=structuredClone(w);
  if(repair)for(const id of ids)first.teams[id].licence.action='ok';
  const base=year(structuredClone(first),0);
  // Stop offering leads after the first or second paid visit. The AI
  // may decline every one. No contract is signed in this sensitivity check.
  for(const offered of (ae&&!repair?[1]:[1,2])){
   const trip=year(structuredClone(first),offered);
   for(const id of ids){
    const a=base[id],b=trip[id];
    assert.equal(a.cost,0);
    assert.equal(a.cash-b.cash,b.cost);
    for(const k of ['gate','salary','coach','income','service','operations','settled','debt','remaining'])assert.equal(a[k],b[k],k);
    if(b.action==='bankrupt')assert.equal(b.cost,0);
    if(b.action==='ok'&&id!=='c234')assert.ok(b.visits.length);
    printed('herstart',{club:b.club,herstel:repair,actie:b.action,maximum:offered,reizen:b.visits,prijs:b.cost,zonder:a.cash,met:b.cash,
     zonderBesluit:a.ruling,metBesluit:b.ruling,loon:b.salary,trainer:b.coach,schuld:b.debt,doorlopend:b.remaining,hoorzitting:b.hearing});
   }
  }
 }
}
function receive(v,t,p,due,price){
 const before=R.report9(v,t,p).confidence, paid=[t.cash,t.flows.missions29,t.flows.projects];
 v.day=due-1;T.reviewAI(v,t);assert.equal(T.prior(v,t,p),0);
 v.day=due;T.reviewAI(v,t);T.reviewAI(v,t);
 assert.deepEqual([t.cash,t.flows.missions29,t.flows.projects],paid);
 return score(v,t,p,before,price);
}
function score(v,t,p,before,price){
 const knowledge=T.prior(v,t,p),after=R.report9(v,t,p).confidence;
 assert.equal(knowledge,52);assert.ok(after>before);
 if(!ae){
  const reports=t.scoutReports42.filter(x=>x.rows.some(r=>r.id===p.id));
  assert.equal(reports.length,1);assert.equal(reports[0].price29,price);
  assert.equal(reports[0].rows[0].basis29,after);
 }
 return {voor:before,na:after,kennis:knowledge};
}
function year(v,limit){
 const teams=ids.map(id=>v.teams[id]),records={},missions=new Map();
 for(const t of teams)records[t.id]={club:t.name,action:t.licence.action,visits:[]};
 let week=1;
 const end=D.payDay11(v,52);
 for(v.day=1;v.day<=end;v.day++){
  F.saleDay9(v);
  for(const t of teams){
   if(!limit)continue;
   const done=missions.get(t),row=records[t.id];
   if(done){
    const {due,p,price,before}=done;
    assert.ok(v.day<=due);
    const paid=[t.cash,t.flows.projects,t.flows.missions29];
    T.reviewAI(v,t);T.reviewAI(v,t);
    assert.deepEqual([t.cash,t.flows.projects,t.flows.missions29],paid);
    if(v.day<due)assert.equal(T.prior(v,t,p),0);
    else{
     Object.assign(row.visits.at(-1),score(v,t,p,before,price));
     missions.delete(t);
    }
    continue;
   }
   if(row.visits.length>=limit||!M.windowOpen(v))continue;
   // Isolate the ordinary decision whether to buy a report, given a
   // visible lead. This does not predict whom the whole market would pick.
   const lead=T.prospects(v,t).find(({p})=>!T.prior(v,t,p));
   if(row.action==='bankrupt')assert.ok(!lead);
   if(!lead)continue;
   const {t:s,p}=lead,plan=R.plans14(v,t),cash=t.cash;
   assert.ok(s!==t&&T.seen(v,t,s,p)&&T.list(v,s).includes(p));
   const q=T.quote(v,t,s.country,true);
   // Expose an identical candidate on the same day. Alter only cash,
   // so the scout lottery, manager and wage sheet cannot explain a change.
   const compare=limit===1&&v.day===2&&t.id!=='c234';
   if(compare){
    const small=structuredClone(t),mirror={...v,teams:{...v.teams,[t.id]:small}};
    small.cash=q.price;
    const r=T.quote(mirror,small,s.country,true);
    assert.equal(r.reason,'');
    T.aiObserve(mirror,small,target(p,s),plan);
    assert.equal(!!small.mission29,ae);
    assert.equal(euro(small.cash),ae?0:euro(q.price));
    printed('kleine kas',{club:t.name,dag:v.day,speler:p.name,kas:euro(q.price),betaald:euro(small.flows.missions29||0),
     naLoon:r.afterPay43==null?null:euro(r.afterPay43),bijSlot:r.afterClose43==null?null:euro(r.afterClose43)});
   }
   T.aiObserve(v,t,target(p,s),plan);
   if(compare)assert.ok(t.mission29);
   if(!t.mission29){assert.equal(t.cash,cash);continue}
   assert.equal(q.reason,'');assert.equal(t.mission29[0],p.id);
   assert.equal(euro(cash-t.cash),euro(q.price));assert.equal(t.mission29[1],q.due);
   missions.set(t,{due:q.due,p,price:q.price,before:R.report9(v,t,p).confidence});
   row.visits.push({speler:p.name,leeftijd:p.age,school:s.name,vertrek:v.day,terug:q.due,kas:euro(cash),prijs:euro(q.price),
    naLoon:q.afterPay43==null?null:euro(q.afterPay43),bijSlot:q.afterClose43==null?null:euro(q.afterClose43)});
  }
  if(D.payDay11(v,week)===v.day){F.month11(v,week/52);D.payroll21(v,week/52);week++}
  if(v.day===17){K.registration22(v);v.registered42=v.year}
  for(const f of v.fixtures)if(f.day===v.day&&teams.includes(v.teams[f.h]))F.gameSales9(v,f,v.teams[f.h],v.teams[f.a]);
 }
 assert.equal(week,53);v.day=end;
 for(const t of teams){
  const f=t.flows,row=records[t.id],sponsor=F.paidSponsor11(v,t);
  F.endSales9(v,t);
  const b=F.settlement(v,t);
  t.ledger={...b,division:4,gate:t.gateIncome||0,payroll:f.playerPaid11||0,prizes:0,leagueNet41:t.commerce9.leagueNet41};
  t.cash+=b.income-F.paidIncome11(v,t)+b.merit+b.transition-b.operating-b.maintenance-b.interest;
  D.financial20(v,t);F.settlePlayers11(v,t);D.settleSalary22(v,t);
  const gate=t.ledger.gate+(f.merch9||0)+(f.goods9||0)+(f.catering37||0)+f.event9;
  Object.assign(row,{cash:euro(t.cash),gate:euro(gate),cost:euro(f.missions29||0),debt:euro(t.debt20),
   salary:euro(f.playerPaid11),coach:euro(f.coachPaid11),income:euro(f.fixed11+sponsor),service:euro(f.finance20+f.principal20),
   operations:euro(b.operating+b.maintenance+b.interest),settled:euro((t.salaryDue22||0)+(t.playerDue11||0)),remaining:t.roster.filter(p=>p.contract>1).length});
  assert.equal(row.cost,euro(f.projects||0));
  assert.equal(row.cost,row.visits.reduce((sum,z)=>sum+z.prijs,0));assert.ok(!missions.has(t));
  assert.equal(row.settled,0);assert.equal(row.remaining,0);
 }
 // Assign the same test table on both sides. No promotion money before the hearing.
 v.finished=true;
 const positions={};
 for(const c in K.initialCo){
  const tiers=v.pyramid[c]=[0,1,2,3,4].map(d=>K.division(v,c,d));
  if(c==='België')tiers[4]=['c233','c235','c236','c237','c234'];
  tiers.forEach((g,d)=>g.forEach((id,i)=>positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
 }
 V.licenceReview(v,positions,()=>{});
 for(const t of teams){
  const row=records[t.id];row.ruling=t.licence.action;
  if(!ae&&row.cash<0){
   const evidence=t.licence.review43;
   assert.equal(euro(evidence.cash),row.cash);assert.equal(euro(evidence.shortfall),-row.cash);
   assert.equal(evidence.contracts,0);
   row.hearing={kas:euro(evidence.cash),tekort:euro(evidence.shortfall),krediet:euro(evidence.credit),
    vorderingen:euro(evidence.near),rechten:euro(evidence.players),dekking:euro(evidence.total),onvoldoende:evidence.failed};
  }
 }
 return records;
}
