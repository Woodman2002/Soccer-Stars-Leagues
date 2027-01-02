import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_recruitment:R,world_deals:D,world_loans:B,world_licence:L}=await engine();
// Nine signed players before seven contracts lapse. The current Feyenoord starts with eight.
const sample=oudeBeginstand(23901);
function squad(n=9,base=sample){
 const w=structuredClone(base),t=w.teams.c1;
 t.roster=t.roster.slice(0,n);
 for(const p of t.roster)Object.assign(p,{age:25,contract:3,fit:100,injuredUntil:0,suspended20:0});
 return {w,t,read:()=>R.recruitmentNeed(t,R.depth12(w,t))};
}
test('Bankplanning · actuele gaten vragen direct aandacht, ook met vijf of zes fitte profs',()=>{
 for(const n of [0,4,5,6]){
  const {w,t,read}=squad(n);
  const a=read();
  assert.ok(a.coverPlan?.immediate>=7-n);
  for(const day of [0,2,16,25,26,34,88,164]){
   w.day=day;
   assert.equal(R.attention14(w,t,'markt'),true);
  }
  assert.equal(t.roster.length,n);
 }
});
test('Bankplanning · een betaalbare invaller heeft zijn eigen zoekrichting, ook na een dure eerste aanwinst',()=>{
 const {w,t,read}=squad(5);
 const d=R.depth12(w,t);
 d.wageRoom=.7;
 const poor=R.recruitmentNeed(t,d);
 assert.ok(poor.coverPlan.reference<poor.q);
 d.wageRoom=100;
 const rich=R.recruitmentNeed(t,d);
 assert.ok(rich.coverPlan.reference>poor.coverPlan.reference);
 assert.equal(poor.q,rich.q);
 assert.equal(R.building42(w,t,read()).places,2);
});
test('Bankplanning · dreigende gaten vóór de zomer, bestaande toezeggingen en terugkerende huurspelers',()=>{
 const {w,t,read}=squad(9);
 assert.equal(t.roster.length,9);
 assert.equal(read().coverPlan,null);
 for(const p of t.roster.slice(0,7))p.contract=1;
 const thin=read().coverPlan;
 assert.ok(thin.future>0&&thin.immediate===0);
 assert.equal(R.attention14(w,t,'markt'),true);
 const u=w.teams.c3,p=u.roster[0];
 w.preBids42=[{id:p.id,from:u.id,to:t.id,year:w.year,weekly:3,years:2}];
 assert.equal(read().coverPlan.future,thin.future);
 w.summer42=[{...w.preBids42[0],summer42:true}];
 assert.ok((read().coverPlan?.future??0)<thin.future);
 const held=read().coverPlan?.future??0;
 w.summer42.push({id:t.roster[0].id,from:t.id,to:u.id,year:w.year,weekly:2,years:2,summer42:true});
 assert.ok(read().coverPlan.future>held);
 const outgoing=read().coverPlan.future;
 const loan=u.roster[1];loan.contract=2;loan.loan={owner:t.id};B.loanChange22(w);
 assert.ok((read().coverPlan?.future??0)<outgoing);
});
test('Bankplanning · schorsingen tellen mee, een manager of verbod blijft beslissend',()=>{
 const {w,t,read}=squad();
 t.roster.slice(0,3).forEach(p=>p.suspended20=40);
 assert.ok(read().coverPlan.immediate>=1);
 t.roster.forEach(p=>p.suspended20=0);
 assert.equal(read().coverPlan,null);
 w.club=t.id;t.roster.length=5;
 assert.ok(D.controls42(w,t)&&!R.mandate14(w,t));
 t.watch11={ban:true,level:6};assert.ok(L.banned(t,w.year));
});
test('Bankplanning · ook langdurige contracten kunnen samen een opvolgingsvraag opleveren',()=>{
 const {w,t,read}=squad(9);
 assert.equal(R.watchCover42(w,t),false);
 for(const p of t.roster.slice(0,4))p.age=38;
 assert.equal(R.watchCover42(w,t),true);
 assert.ok(read().coverPlan.future>0);
 assert.equal(R.squad42(w,t,1).players.length,9);
 assert.ok(t.roster.every(p=>p.contract===3));
});
test('Dezelfde selectie kan meer dan twee wissels nodig hebben bij opeenvolgende wedstrijden',()=>{
 const {w,t,read}=squad(8);
 function check(gap){
  w.fixtures=Array.from({length:9},(_,i)=>({day:27+gap*i,h:t.id,a:'c3',type:'league'}));
  const n=read();
  return {rest:n.depth.rest,pressure:n.depth.pressure,gap:n.coverPlan?.immediate||0};
 }
 const before=structuredClone(t),light=check(7),heavy=check(2);
 assert.ok(heavy.pressure>light.pressure&&heavy.rest>light.rest);
 assert.ok(heavy.gap>light.gap&&heavy.gap>0);
 assert.deepEqual(t,before);
 for(const p of t.roster)p.fit=60;
 assert.ok(check(2).gap>heavy.gap);
});

test('Bankplanning · actuele beginselectie met acht profs telt de eerste twee uitvallers mee',()=>{
 const base=C.createWorld('c0',23901);
 const {t,read}=squad(8,base);
 assert.equal(t.roster.length,8);
 assert.equal(read().coverPlan,null);
 t.roster[0].suspended20=40;
 const first=read();
 assert.equal(first.depth.available,7);
 assert.ok(first.coverPlan.immediate>0&&first.coverPlan.immediate<1);
 t.roster[1].suspended20=40;
 const second=read();
 assert.equal(second.depth.available,6);
 assert.ok(second.coverPlan.immediate>first.coverPlan.immediate&&second.coverPlan.immediate>=1);
});

test('Bankplanning · vijf om te spelen en ruimte voor twee wissels in beide ramingen',()=>{
 const w=C.createWorld(null,23901);
 let extra=0;
 for(const t of Object.values(w.teams)){
  const d=R.depth12(w,t),later=R.opening14(w,t,d);
  assert.ok(d.target>=7&&later.target>=7,t.name);
  assert.ok(later.gap>=7-later.expected,t.name);
  const a=R.exposure14(w,t,d);
  assert.ok(a.gap>=7-a.expected,t.name);
  if(d.target>7)extra++;
  const current={...t,roster:t.roster.slice(0,6)};
  const six=R.depth12(w,current);
  assert.ok(six.pressure>=1&&six.thin,t.name);
  assert.equal(current.roster.length,6);
 }
 assert.ok(extra>0);
});
test('Bankplanning · een wissel tekort is geen reden voor uitsluiting of een gratis contract',()=>{
 for(const size of [4,5,6,7,9]){
  const {w,t}=squad(size);
  const before=JSON.stringify(t),current=R.registration43(w,t,0);
  assert.equal(current.missing,Math.max(0,5-size));
  assert.equal(current.bench.length,Math.max(0,size-5));
  const plan=R.depth12(w,t);
  assert.ok(plan.target>=7);
  assert.equal(JSON.stringify(t),before);
 }
});
