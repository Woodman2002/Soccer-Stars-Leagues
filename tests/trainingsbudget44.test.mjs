import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_day_events:B,world_training:T,world_finance:F}=await engine();
const sample=C.createWorld(null,23901);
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
