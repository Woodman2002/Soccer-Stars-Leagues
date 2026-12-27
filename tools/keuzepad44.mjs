// One disputed final registration. Rebuild identical inputs for every branch.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:K,world_finance:F,world_deals:D,talent29:T,core_players:P}=await engine();
const id='p1gmrbub-1',w=C.createWorld('c95',23901),school=w.teams.c95;
school.cash=2479;
w.teams.c98.cash=1720;
w.day=1;
C.academy14.open(w);
for(const t of Object.values(w.teams))F.licence9(w,t);
w.day=17;
for(const p of school.roster.slice(4))p.injuredUntil=80;
assert.equal(T.offer(w,w.teams.c98,school,T.list(w,school).find(x=>x.id===id),6.5,2,true),'');
C.advance(w,{until:17,single:true});
assert.deepEqual(w.youthReply42,[[school.id,id]]);
const pick=(v,c)=>{
 const t=v.teams[c],p=t.roster.find(a=>a.id===id);
 const q=F.settlement(v,t);
 const dates=v.fixtures.filter(f=>f.h===t.id||f.a===t.id);
 const fit=t.roster.filter(x=>!(x.injuredUntil>v.day||x.suspended20>v.day));
 return {club:t.name,cash:t.cash,debt:t.debt20||0,credit:F.credit9(v,t),available:fit.length,
  sign:p?.name,weekly:p?.week17,roster:t.roster.length,wages:F.playerCost11(v,t).payroll,
  bench:fit.map(P.overall).sort((a,b)=>b-a).slice(5),entered:!t.pending22,
  schedule:dates.length,rights:q.rights,rent:q.venue42,
  first:dates.map(f=>f.day).sort((a,b)=>a-b)[0]};
};
const read=v=>['c95','c98'].map(c=>pick(v,c));
const start=JSON.stringify(w);const results=[];
for(const wage of [null,.001,9]){
 const v=JSON.parse(start),t=v.teams.c95,p=T.list(v,t).find(x=>x.id===id);
 const today=read(v);
 if(wage!=null)assert.equal(T.offer(v,t,t,p,wage,2),'');
 const prediction=K.registrationBudget43(v,t);
 C.advance(v,{until:17,single:true});
 const entry=read(v);
 assert.equal(!!entry[0].sign,wage===9);assert.equal(entry[0].entered,wage===9);
 assert.equal(entry[0].rights,(wage===9?prediction.entered:prediction.absent).rights);
 assert.ok(entry.filter(q=>q.sign).length<=1);
 // Isolated next settlement, never a forecast of the subsequent season.
 const due=D.payDay11(v,6);assert.ok(due>=v.day);
 v.day=due;
 F.month11(v,6/52);D.payroll21(v,6/52);
 results.push({wage,today,entry,payday:due,paid:read(v),newSchedule:entry[0].schedule-entry[1].schedule});
}
assert.equal(JSON.stringify(w),start);
console.log(JSON.stringify(results,null,2));
