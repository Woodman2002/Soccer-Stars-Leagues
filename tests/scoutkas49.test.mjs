import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_finance:F,world_recruitment:R,world_coach_talk:H,world_jobs:J,talent29:T}=await engine();

const sample=C.createWorld('c0',123);
function commitment(security42='half',trigger42='date'){
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,trigger42,security42,split42:true}));
 w.day=1;C.academy14.open(w);
 const [{p:lead,t:school}]=T.prospects(w,t);
 assert.ok(T.list(w,school).includes(lead));
 const reserve=F.reserved44(w,t),fee=T.quote(w,t,school.country,true).price;
 return {w,t,school,lead,fee,reserve,p};
}

test('H-022 · de voor vandaag verplichte koopsom houdt voorrang, depot en latere termijn worden niet dubbel gereserveerd',()=>{
 const {w,t,school,lead,fee,reserve,p}=commitment(),{deposit,later}=p.loan.purchase42;
 assert.ok(deposit>0&&later>0&&later<reserve);
 assert.equal(reserve,p.loan.option-deposit);
 w.day=L.optionDay14(w);
 const today=reserve-later;
 const send=()=>T.start(w,school.country,'power',null,0,{},lead.id);
 t.cash=F.round9(today+fee-.001);
 assert.match(T.quote(w,t,school.country,true).reason,/gereserveerd/);
 assert.equal(send(),false);assert.equal(T.orders42(w).length,0);assert.ok(!t.flows.missions29);
 const bill={year:w.year,day:w.day,to:t.id,from:'c2',amount:3};
 w.globe20.bills.push(bill);t.cash=F.round9(today+fee);
 assert.equal(send(),false);
 t.cash=F.round9(today+fee+bill.amount);
 assert.ok(send());assert.equal(t.cash,today+bill.amount);
 assert.equal(t.flows.missions29,fee);
});

test('H-022 · gereserveerd geld dat op de betaaldag gedekt is, blijft bereikbaar',()=>{
 const {w,t,school,lead,fee,reserve}=commitment();
 const bill={year:w.year+1,day:1,to:t.id,from:'c2',amount:3};
 w.globe20.bills.push(bill);
 const total=F.reserved44(w,t);
 assert.equal(total,reserve+bill.amount);t.cash=total;
 const q=T.quote(w,t,school.country,true);
 assert.equal(q.reason,'');assert.equal(q.later49.drawing,true);assert.ok(!q.later49.peak);
 assert.equal(q.later49.unknown,false);assert.equal(t.cash,total);
 assert.ok(T.start(w,school.country,'power',null,0,{},lead.id));
 assert.equal(t.cash,F.round9(total-fee));
 const order=w.scout;
 w.day=order.due;T.complete(w);T.complete(w);
 assert.equal(order.results[0][1],lead.id);
 assert.equal(t.cash,F.round9(total-fee));assert.equal(t.flows.missions29,fee);
});

test('H-022 · een latere termijn maakt alleen het echte extra tekort zichtbaar',()=>{
 const {w,t,school,lead,fee,reserve}=commitment();
 t.cash=reserve;
 const quote=()=>T.quote(w,t,school.country,true);
 const left=F.paymentCalendar43(w,t)[1].events.find(x=>x.day===1&&x.kind==='invoice').cash;
 assert.ok(left>fee);
 const edge=F.round9(reserve-left+fee);
 t.cash=edge;assert.ok(!quote().later49.peak);
 t.cash=F.round9(edge-.001);
 const q=quote();
 assert.equal(q.later49.year,w.year+1);assert.equal(q.later49.day,1);
 assert.equal(q.later49.peak,.001);assert.equal(q.later49.extra,.001);
 assert.ok(!q.payday44&&q.afterClose43>0);
 t.cash=1000;
 const r=quote();
 assert.equal(r.later49.peak,F.round9(edge-t.cash));
 assert.equal(r.later49.extra,fee);assert.equal(r.reason,'');
 // The additional risk is a reason to consider waiting, never a ban.
 assert.ok(T.start(w,school.country,'power',null,0,{},lead.id));
 assert.equal(t.cash,F.round9(1000-fee));
});

test('H-022 · de AI ziet op dezelfde dag het verschil tussen gedekte en ongedekte huurkoop',()=>{
 const {w,t,school,lead,fee,reserve}=commitment('part');
 assert.ok(reserve>0);
 w.unemployed20={};
 const watch=()=>T.aiObserve(w,t,{p:lead,seller:school,fee:0,reserve:0},R.plans14(w,t));
 let visit;
 for(w.day=1;w.day<=26;w.day++){
  t.cash=500;
  const q=T.quote(w,t,school.country,true);
  assert.ok(!q.payday44&&q.afterClose43>0&&q.later49.peak>fee);
  watch();assert.ok(!t.mission29);assert.equal(t.cash,500);assert.ok(!t.flows.missions29);
  t.cash=reserve;watch();
  if(t.mission29){visit=t.mission29;break}
 }
 assert.equal(visit?.[0],lead.id);
 assert.equal(t.cash,F.round9(reserve-fee));assert.equal(t.flows.missions29,fee);
 w.day=visit[1];T.reviewAI(w,t);T.reviewAI(w,t);
 assert.equal(T.prior(w,t,lead),52);assert.equal(t.cash,F.round9(reserve-fee));assert.equal(t.flows.missions29,fee);
});

test('H-022 · een voldaan depot of een voorwaardelijke koop blokkeert geen beschikbare reis',()=>{
 for(const [security,trigger] of [['full','date'],['half','europe']]){
  const {w,t,school,lead,fee,reserve,p}=commitment(security,trigger);
  assert.equal(reserve,0);assert.ok(p.loan.purchase42.deposit>0);
  assert.equal(!!p.loan.must28,trigger==='date');
  t.cash=fee;
  assert.ok(T.start(w,school.country,'power',null,0,{},lead.id));
  assert.equal(t.cash,0);assert.equal(t.flows.missions29,fee);
 }
});

test('H-022 · na een getekende trainerswissel blijven ook afkoop en tekengeld apart',()=>{
 const w=C.createWorld('c0',13),t=w.teams.c3;
 w.day=40;J.cover(w,t);
 w.private21.contract.buy=0;assert.ok(H.apply(w,t.id));w.day+=4;J.coachInterest(w);
 const r=H.current(w,t.id);
 w.private21.contract.buy=9;assert.ok(H.bargain(w,r));
 assert.equal(H.propose(w,r,{...r.terms,start:2,pay:Math.ceil(.78*r.terms.pay),sign:2}),'');
 assert.equal(H.sign(w,r),'');assert.equal(F.reserved44(w,t),11);
 t.cash=11;
 const q=T.quote(w,t,t.country,true);
 assert.equal(q.reason,'');assert.equal(q.later49.drawing,true);
 assert.equal(q.later49.unknown,false);
 assert.equal(t.cash,11);assert.equal(F.reserved44(w,t),11);
});

test('H-022 · het scoutingsvenster onderscheidt gereserveerd geld van een verwacht tekort',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 const sheet={querySelectorAll:()=>[],querySelector(){},setAttribute(){},showModal(){}},quote={};
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}},
  querySelector:k=>k==='#sheet'?sheet:k==='#quote29'?quote:null};
 globalThis.location=new URL('https://localhost/');
 globalThis.localStorage={getItem:()=>null};
 const {ui_career:page}=await engine('ui/game.js','ui/team-picker.js',src=>
  src.replace('return {careerAction,getW,','return {readScout(world,id){w=world;return assignment29(id)},careerAction,getW,'));
 const {w,t,school,lead,fee,reserve,p}=commitment();
 function show(cash){
  t.cash=cash;quote.innerHTML='';
  assert.ok(page.readScout(w,lead.id));
  assert.equal(t.cash,cash);assert.equal(T.orders42(w).length,0);
  return quote.innerHTML;
 }
 const safe=show(reserve);
 assert.match(safe,/Vrij na reserveringen en betaling/);
 assert.match(safe,/gereserveerd geld.+Volgens de begroting kun je op tijd betalen/);
 assert.doesNotMatch(safe,/uitstellen/);
 assert.match(safe,/sendscout/);
 const pressure=show(1000),risk=T.quote(w,t,school.country,true).later49;
 const payment=C.dateLabel({year:w.year+1},1);
 assert.ok(pressure.includes('Op '+payment+' in seizoen 2 kom je naar verwachting '+F.cash(risk.peak)+' tekort.'));
 assert.ok(pressure.includes('Deze reis vergroot dat tekort met '+F.cash(risk.extra)+'.'));
 assert.match(pressure,/uitstellen/);
 assert.match(pressure,/sendscout/);
 const first=show(F.round9(1000+risk.peak-.001));
 assert.ok(first.includes('Door deze reis kom je op '+payment+' in seizoen 2 naar verwachting '+F.cash(.001)+' tekort.'));
 assert.doesNotMatch(first,/vergroot dat tekort/);
 assert.doesNotMatch(show(reserve+fee+10),/gereserveerd geld|naar verwachting|uitstellen/);
 w.day=L.optionDay14(w);
 const today=show(reserve-p.loan.purchase42.later);
 assert.match(today,/nu opeisbaar/);assert.doesNotMatch(today,/sendscout/);
});
