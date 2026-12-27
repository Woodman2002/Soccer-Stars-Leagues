// Isolate admission on the last morning. Both copies use the same actual
// pupil, competing offer, liquidity and injury dates as youth-replies42.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_competitions:K,world_finance:F,talent29:T}=await engine();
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
for(const wage of [null,.001,9]){
 const db=structuredClone(w),t=db.teams.c95,p=T.list(db,t).find(x=>x.id===id);
 const before=t.cash;
 const reply=wage===null?null:T.offer(db,t,t,p,wage,2);
 const forecast=K.registrationBudget43(db,t);
 C.advance(db,{until:17,single:true});
 const acquired=t.roster.find(x=>x.id===id);
 const s=F.settlement(db,t),b=F.budgetForecast(db,t);
 const matches=db.fixtures.filter(f=>f.h===t.id||f.a===t.id);
 const expected=acquired?forecast.entered:forecast.absent;
 console.log(JSON.stringify({club:t.name,opponent:w.teams.c98.name,pupil:p.name,id,wage,reply,acquired:!!acquired,eligible:!t.pending22,before,cash:t.cash,fixtures:matches.length,settlement:s,forecast:expected,budget:b}));
 assert.equal(db.day,18);
 assert.equal(!!acquired,wage===9);
 assert.equal(!t.pending22,!!acquired);
 assert.equal(matches.length>0,!!acquired);
 assert.equal(s.income,expected.income);
}
