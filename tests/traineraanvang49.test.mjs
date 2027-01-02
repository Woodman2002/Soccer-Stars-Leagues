import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_coach_finance:F,world_finance:M,world_coach_market:H,
 world_jobs:J,world_coach_talk:T,hall32:B,world_competitions:L}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const sample=C.createWorld('c23',123);
function outgoing(){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=172;w.finished=true;
 J.cover(w,t);B.sync(w);
 const cash=t.cash,job=H.coachReview(w,t,1,1);
 assert.equal(job.name,'Fredrik Jacobsen');
 assert.equal(job.fee,11);
 assert.equal(job.year,2);
 return {w,t,cash,job}
}
function start(w,t,cash){
 // The isolated handover controls only the amount left in the treasury.
 w.year=2;w.day=0;w.finished=false;
 t.cash=cash;t.flows={};
 D.startCareer21(w);
}

test('Nieuwe aanstelling. Handtekening, opening, ontvangst en kaspost vallen in het juiste jaar',()=>{
 const {w,t,cash,job}=outgoing(),contract=t.boss20.deal21;
 assert.equal(t.cash,cash);
 assert.equal(t.flows.coach||0,0);
 assert.equal(t.boss20.earned21||0,0);
 assert.equal(F.forthcoming49(w,t),contract);
 assert.equal(M.reserved44(w,t),job.fee);
 assert.equal(t.salaryDue22||0,0);
 for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,
  Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
 assert.ok(C.newSeason(w));
 assert.equal(t.ledger.year,1);
 assert.equal(t.ledger.coach||0,0);
 assert.equal(t.opening,t.ledger.closing);
 assert.equal(t.cash,M.round9(t.opening-job.fee));
 assert.equal(t.flows.coach,job.fee);
 assert.equal(t.boss20.earned21,job.fee);
 assert.equal(t.boss20.name,job.name);
 assert.equal(t.boss20.deal21.startDay34,0);
 assert.equal(M.reserved44(w,t),0);
 assert.equal(F.forthcoming49(w,t),null);
 assert.ok(S.validWorld(w));
 const reloaded=JSON.parse(JSON.stringify(w));
 D.init20(reloaded);B.sync(reloaded);T.migrate(reloaded);
 assert.ok(S.validWorld(reloaded));
 D.startCareer21(reloaded);
 assert.equal(reloaded.teams.c0.cash,t.cash);
 assert.equal(reloaded.teams.c0.boss20.earned21,job.fee);
 assert.equal(reloaded.teams.c0.flows.coach,job.fee);
});

test('Kas tekort op de ingangsdag. Oud loon gaat voor, de restschuld volgt de persoon na vertrek',()=>{
 const {w,t,job}=outgoing();
 const employee=t.boss20,prior=w.private21.cash;
 t.unpaid22=[{user:true,id:'me',year:1,day:172,amount:2,text:'Salaris'}];
 t.salaryDue22=2;
 start(w,t,3.5);
 assert.equal(w.private21.cash,M.round9(prior+2));
 assert.equal(t.cash,0);
 assert.equal(t.flows.coach,1.5);
 assert.equal(t.flows.coach21,-2);
 assert.equal(employee.earned21,1.5);
 assert.equal(t.salaryDue22,9.5);
 const bill=t.unpaid22[0];
 assert.deepEqual([bill.year,bill.day,bill.amount,bill.text,bill.id],[2,0,9.5,'Tekengeld',employee.id]);
 D.startCareer21(w);
 assert.equal(t.unpaid22.length,1);
 // The appointment ends while the old employer still owes part of the fee.
 w.globe20.coaches.push(employee);
 J.cover(w,t);B.sync(w);
 const next=t.boss20,initial=next.earned21;
 t.cash=10;
 D.settleSalary22(w,t);D.settleSalary22(w,t);
 assert.equal(employee.earned21,job.fee);
 assert.equal(next.earned21,initial);
 assert.equal(t.cash,.5);
 assert.equal(t.flows.coach,job.fee);
 assert.equal(t.salaryDue22,0);
 assert.equal(w.private21.cash,M.round9(prior+2));
});

test('Een al betaalde oude aanstelling en een verdwenen werkgever betalen geen tweede keer',()=>{
 for(const old of [true,false]){
  const {w,t,job}=outgoing();
  if(old){
   delete t.boss20.deal21.arrival49;
   t.boss20.deal21.sign=0;
   t.boss20.earned21=job.fee;
  }else t.insolvent22=true;
  const before=t.boss20.earned21||0;
  start(w,t,830);
  assert.equal(t.boss20.earned21||0,before);
  assert.equal(t.cash,830);
  assert.equal(t.flows.coach||0,0);
  assert.equal(t.salaryDue22||0,0);
 }
});

test('Ook bij een getekende eigen verlenging reserveert de club eenmaal en op de werkelijke datum',()=>{
 const w=C.createWorld('c0',13),t=w.teams.c0;
 T.first(w);
 const first=T.current(w,w.club);
 assert.equal(T.propose(w,first,{...first.terms,years:1,sign:7}),'');
 assert.equal(T.sign(w,first),'');
 w.day=100;
 const r=T.invite(w,t);
 assert.ok(T.bargain(w,r));
 const req={...r.terms,years:2,pay:Math.ceil(.78*r.terms.pay),sign:8};
 assert.equal(T.propose(w,r,req),'');
 const prior=t.cash;
 assert.equal(F.forthcoming49(w,t),null);
 assert.equal(T.sign(w,r),'');
 assert.equal(w.private21.next.sign,8);
 assert.equal(t.cash,prior);
 assert.equal(t.salaryDue22||0,0);
 function plan(){
  const q=M.commitment42(w,t,null,{},undefined,2);
  return {cash:t.cash,free:q.free,held:q.reserved,backing:q.backing,closing:M.budgetForecast(w,t).closing,
   line:M.bridgeLine44(w,t).yearEnd44,coach:M.wagePlan10(w,t).coach,rows:q.rows,calendar:M.paymentCalendar43(w,t,null,{},q)}
 }
 const fee=plan();
 assert.equal(fee.coach,w.private21.next.pay);
 w.private21.next.sign=0;
 const base=plan();
 assert.equal(fee.cash,base.cash);assert.equal(base.closing,fee.closing);
 assert.equal(M.round9(base.free-fee.free),8);
 assert.equal(M.round9(fee.held-base.held),8);
 assert.equal(M.round9(base.backing-fee.backing),8);
 assert.equal(M.round9(base.line-fee.line),8);
 assert.equal(fee.rows[0].cash,base.rows[0].cash);
 assert.equal(fee.rows[1].instalments,base.rows[1].instalments);
 assert.equal(fee.rows[1].fixed,base.rows[1].fixed+8);
 assert.equal(fee.rows[2].fixed,base.rows[2].fixed);
 for(const [i,row] of base.rows.entries()){
  assert.equal(M.round9(row.cash-fee.rows[i].cash),i?8:0);
  for(const [j,event] of base.calendar[i].events.entries()){
   const actual=fee.calendar[i].events[j];
   assert.equal(actual.day,event.day);
   assert.equal(M.round9(event.cash-actual.cash),i?8:0);
  }
 }
});

test('Eigenaar ziet en betaalt dezelfde vrije kas, ook bij minder dan één euro verschil',()=>{
 const state=structuredClone(sample),t=state.teams.c0;
 t.owner20='Consortium';
 const price=D.shareQuote22(state,t,51).ask;
 D.payPrivate21(state,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(state,t,51,price);
 state.day=40;
 for(const missing of [0,.001]){
  const w=structuredClone(state),u=w.teams.c0;
  const o=D.ownerCandidates21(w,u).find(x=>x.id==='F123-ITA-1');
  const q=F.hire49(w,u,o,o.pay,2);
  u.cash=M.round9(q.cost-missing);
  const updated=D.ownerCandidates21(w,u).find(x=>x.id===o.id);
  const check=F.hire49(w,u,updated,updated.pay,2);
  assert.equal(check.cost,q.cost);
  assert.equal(M.round9(check.upfront-check.room),missing);
  const reply=D.offerOwner21(w,u,o.id,updated.pay,updated.freedom,2);
  if(missing){
   assert.ok(check.issue);
   assert.equal(reply,check.issue);
   assert.equal(u.cash,M.round9(q.cost-missing));
  }else{
   assert.equal(check.issue,'');
   assert.match(reply,/Aangesteld/);
   assert.equal(u.cash,0);
  }
 }
});
