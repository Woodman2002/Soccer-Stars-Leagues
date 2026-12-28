import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,world_licence:V}=await engine();

const sample=C.createWorld('c0',23901);
sample.day=119;
F.month11(sample,36/52);D.payroll21(sample,36/52);
function crisis(){
 const w=structuredClone(sample),t=w.teams.c25;
 t.cash=0;t.playerDue11=20;t.licenceYear9=w.year;
 t.watch11={lateYear:w.year,lateDay:112,level:5,shortfall:18};
 return {w,t};
}
test('Weekherstel · bij aanhoudend loon na de tweede bouwvergadering kan het bestuur zelf ingrijpen',()=>{
 const {w,t}=crisis();
 const book=t.flows.liquidation||0,initial=t.flows.playerPaid11;
 const advice=G.recoveryPlan44(w,t);
 assert.ok(advice.gap>20&&advice.gap<22);
 assert.deepEqual(advice.choice,['training']);
 assert.ok(!F.agree11(w,t).ok);
 assert.equal(t.cash,0);
 assert.equal(t.playerDue11,20);
 V.distress22(w);
 assert.equal(t.cash,2);
 assert.equal(t.playerDue11,0);
 assert.equal(F.round9(t.flows.liquidation-book),22);
 assert.equal(F.round9(t.flows.playerPaid11-initial),20);
 assert.ok(!t.watch11||t.watch11.level<2);
 const copy=JSON.parse(JSON.stringify(w));
 V.distress22(copy);
 assert.equal(copy.teams.c25.cash,2);
 assert.equal(copy.teams.c25.flows.liquidation,t.flows.liquidation);
});
test('Weekherstel · eigenaar kan dezelfde keuze maken of afwijzen en krijgt geen ongevraagde verkoop',()=>{
 const {w,t}=crisis(),advice=G.recoveryPlan44(w,t);
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
 assert.deepEqual(G.recoveryPlan44(w,t),advice);
 assert.equal(G.weeklyReview44(w,t,V.report11(w,t)),null);
 V.distress22(w);
 assert.equal(t.cash,0);assert.equal(t.playerDue11,20);
 assert.equal(G.emergencySale(w,t,advice.choice[0]),true);
 assert.equal(t.cash,2);assert.equal(t.playerDue11,0);
});
test('Weekherstel · geen automatische verkoop bij enkel rood, onvoldoende bezit, bouwdag of bestuurlijk mandaat',()=>{
 const {w,t}=crisis();
 t.playerDue11=0;t.cash=-6;
 assert.equal(G.recoveryPlan44(w,t),null);
 t.playerDue11=9e6;
 assert.deepEqual(G.recoveryPlan44(w,t).choice,[]);
 t.cash=0;t.playerDue11=20;
 for(const day of [7,14,20,91,118]){
  w.day=day;assert.equal(G.weeklyReview44(w,t),null);
 }
 w.day=119;t.policy21={};
 assert.equal(G.weeklyReview44(w,t),null);
 assert.equal(t.playerDue11,20);
});
test('Weekherstel · alleen een gedekte en tijdige vordering rechtvaardigt wachten',()=>{
 const {w,t}=crisis(),other=w.teams.c3;
 other.cash=500000;
 const x={year:w.year,day:122,amount:30,from:t.id,to:other.id};
 (w.globe20.bills??=[]).push(x);
 const plan=G.recoveryPlan44(w,t);
 assert.equal(plan.claims,30);assert.deepEqual(plan.choice,[]);
 assert.equal(t.cash,0);assert.equal(t.playerDue11,20);
 x.day++;assert.equal(G.recoveryPlan44(w,t).claims,0);
 x.day--;other.cash=0;
 assert.equal(G.recoveryPlan44(w,t).claims,0);
 assert.deepEqual(G.recoveryPlan44(w,t).choice,['training']);
});
test('Weekherstel · het risicobeleid kan een eerste verkoop uitstellen',()=>{
 const {w,t}=crisis();
 delete t.watch11;
 t.board20.finance=.1;t.board20.risk=.9;t.board20.patience=.8;
 const a={...V.report11(w,t),recurring:-5};
 assert.deepEqual(G.recoveryPlan44(w,t,a).choice,[]);
 t.board20.finance=.95;
 assert.deepEqual(G.recoveryPlan44(w,t,a).choice,['training']);
});
test('Kasplanning · ook de tweede betaaldag na een premie telt en wordt nooit voorbij het seizoen geplaatst',()=>{
 const {w,t}=crisis();
 t.playerDue11=0;delete t.watch11;
 const next=D.payDay11(w,37);
 const sample=F.paymentCalendar43(w,t)[0].events.filter(e=>e.kind==='pay'&&e.day>w.day);
 const first=sample[0],second=sample[1];
 assert.equal(first.day,next);assert.ok(first.cash>second.cash);
 const fee=4;
 t.cash=F.round9(fee-first.cash);
 const risk=F.payPressure44(w,t,null,{fee});
 assert.equal(risk.first,second.day);
 assert.ok(risk.day>=second.day&&risk.day<=D.payDay11(w,41));
 t.cash+=10;
 assert.equal(F.payPressure44(w,t,null,{fee}),null);
});
