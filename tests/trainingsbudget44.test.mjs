import {oudeBeginstand} from './beginstand.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_day_events:B,world_training:T,world_finance:F,world_deals:D}=await engine();
// Het oorspronkelijke programma van € 9.000 en de bijbehorende vijf lonen horen bij de selectie van 2.46.1.
const sample=oudeBeginstand(23901,null);
function start(cash){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=1;t.cash=cash;
 return {w,t};
}
test('Training · een vrije plek op het trainingsveld is nog geen geld voor de vijfde loonweek',()=>{
 const {w,t}=start(99.449),plan=F.payPressure44(w,t,null,{fee:9});
 assert.equal(plan.day,17);
 assert.equal(plan.without,0);
 assert.equal(plan.extra,8.725);
 const original=JSON.stringify(w);
 assert.equal(B.proposal12(w,t),null);
 assert.equal(JSON.stringify(w),original);
 t.cash+=plan.extra;
 const best=B.proposal12(w,t);
 assert.ok(best);assert.equal(best.fee,9);assert.equal(F.payPressure44(w,t,null,{fee:best.fee}),null);
 assert.ok(T.bookTraining42(w,t,best.p,best.attr));
 assert.equal(F.round9(t.cash),99.174);
});
test('Training · ook een open voorstel kan de ruimte beperken. Na intrekken opnieuw afwegen',()=>{
 const {w,t}=start(108.174);
 const a=B.proposal12(w,t);
 assert.ok(a);
 w.tenders28=[{buyer:t.id,owner:'free',id:'optie',year:w.year,due:3,until:4,fee:0,deal:{weekly:.5,fee:9}}];
 assert.ok(F.payPressure44(w,t,null,{fee:a.fee}).extra>0);
 assert.equal(B.proposal12(w,t),null);
 w.tenders28=[];
 const b=B.proposal12(w,t);
 assert.equal(b.p.id,a.p.id);assert.equal(b.attr,a.attr);
});
test('Training · de beoordeling laat vrijwillig risico, bevoegdheid en de werkelijke boeking apart',()=>{
 const {w,t}=start(108.173),plan=B.proposal12(w,t);
 assert.ok(plan);
 const q=F.payPressure44(w,t,null,{fee:plan.fee});
 assert.equal(q.extra,.001);
 const other=structuredClone(w),u=other.teams[t.id];other.club=t.id;other.unemployed20=null;
 assert.equal(B.proposal12(other,u),null);
 assert.ok(T.scheduleTraining(other,plan.p.id,plan.attr));
 assert.ok(T.bookTraining42(w,t,plan.p,plan.attr));
 assert.deepEqual(t.course12,other.training);assert.equal(t.cash,u.cash);
 assert.equal(T.bookTraining42(w,t,plan.p,plan.attr),false);
 assert.equal(t.cash,u.cash);
});

test('Training · actuele selectie, één euro verschil op de vijfde betaaldag sluit aan op de echte boekingen',()=>{
 const w=C.createWorld(null,23901),t=w.teams.c0;
 w.day=1;
 const candidate=B.proposal12(w,t);
 assert.ok(candidate&&candidate.fee>0);
 const fee=candidate.fee;
 function throughWeekFive(state){
  const team=state.teams.c0;
  state.teams={c0:team};
  F.licence9(state,team);
  for(let week=1;week<=5;week++){
   state.day=D.payDay11(state,week);
   F.month11(state,week/52);
   D.payroll21(state,week/52,team);
  }
  assert.equal(state.day,17);
  return F.round9(team.cash-(team.playerDue11||0)-(team.salaryDue22||0));
 }
 // Bepaal de lopende lasten buiten de begroting om, zonder transfer of kaartverkoop.
 const existing=F.round9(t.cash-throughWeekFive(structuredClone(w)));
 assert.ok(existing>0);
 t.cash=F.round9(existing+fee-.001);
 const pressure=F.payPressure44(w,t,null,{fee});
 assert.equal(pressure.day,17);
 assert.equal(pressure.extra,.001);
 assert.equal(pressure.without,0);
 t.cash=F.round9(existing+fee);
 assert.equal(F.payPressure44(w,t,null,{fee}),null);
 assert.ok(T.bookTraining42(w,t,candidate.p,candidate.attr));
 assert.equal(F.round9(t.cash),existing);
 assert.equal(throughWeekFive(w),0);
 assert.equal(t.playerDue11||0,0);
 assert.equal(t.salaryDue22||0,0);
});
