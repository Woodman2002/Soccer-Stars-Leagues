import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T,world_training:B,world_deals:D,core_ai:A}=await engine();
const sample=C.createWorld('c0',249037);
const H=B.health21;
function prepare(type){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=6;
 const f=T.fixture(w,w.day,t.id,'c1',type,type==='friendly'?'Voorbereiding':'Nederland/0');
 const plan=H.plan14(w,t,t.roster,f,false,true);
 const m=C.matchFor(w,f);
 const before=t.roster.map(p=>({p,health:H.read(w,p),fit:p.fit,life:p.life20?.min||0}));
 A.simulate(m);
 assert.notEqual(C.commitMatch(w,f,m.score,m.winner,m),false);
 const active=before.filter(({p})=>H.read(w,p).load>0);
 assert.ok(active.length>=5);
 for(const {p,health,fit,life} of active){
  const h=H.read(w,p);
  assert.ok(h.rhythm>health.rhythm&&h.acute>health.acute&&p.fit<fit,p.name);
  const minutes=type==='friendly'?C.usage14.summary(w,p).byCompetition.Oefenwedstrijd.minutes:p.life20.min-life;
  assert.ok(minutes>0);
  assert.ok(Math.abs(h.load-health.load-minutes)<.02,p.name+' '+h.load+' '+minutes);
  const row=D.develop12(w,t,structuredClone(p));
  assert.equal(row.minutes,type==='friendly'?0:minutes);
  assert.equal(row.starts,type==='friendly'?0:p.starts||0);
  assert.equal((p.growth12?.measured42||0)>0,type==='league');
 }
 return plan;
}
test('34-04 · Oefenminuten bouwen echt ritme en belasting op, tellen apart en blijven uit de officiële jaarontwikkeling',()=>{
 const spar=prepare('friendly'),league=prepare('league');
 assert.ok(spar.importance<league.importance);
 const young=spar.rows.filter(r=>r.p.age<25);
 assert.ok(young.length);
 for(const row of young)assert.ok(row.growth>league.rows.find(r=>r.p.id===row.p.id).growth);
});
test('34-14 · Eén trainingsblok van de voorbereiding tot na de eerste speelronde, twee controlemomenten per dag',()=>{
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[0];
 delete w.invitation;
 const f=T.fixture(w,8,'c0','c1','friendly','Voorbereiding');
 assert.ok(B.scheduleTraining(w,p.id,'aim','++-++++'));
 const plan=w.training;
 const first=w.fixtures.filter(x=>x.type==='league'&&[x.h,x.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 assert.ok(first&&first.day<=plan.due);
 D.instructionDay42(w);
 assert.equal(p.growth12?.work42?.[0]||0,0);
 for(let day=1;day<=28;day++){
  w.day=day;
  H.prepare(w);C.recover(w,t);D.instructionDay42(w);
  const snapshot=structuredClone({fit:p.fit,work:p.growth12,health:p.health21,plan});
  H.prepare(w);C.recover(w,t);D.instructionDay42(w);
  assert.deepEqual({fit:p.fit,work:p.growth12,health:p.health21,plan},snapshot);
  assert.equal(p.growth12.work42[0],day);
  if(day===f.day){
   assert.equal(plan.slots49[1],'w');
   const m=C.matchFor(w,f);A.simulate(m);C.commitMatch(w,f,m.score,m.winner,m);
  }
  if(day===first.day){
   const m=C.matchFor(w,first);A.simulate(m);C.commitMatch(w,first,m.score,m.winner,m);
  }
 }
 assert.equal(plan.slots49[2],'o');
 assert.equal(plan.slots49.length,7);
 assert.equal(plan.trained21+plan.rest21+[...plan.slots49].filter(x=>x==='x').length,7);
 B.completeTraining(w);B.completeTraining(w);
 assert.ok(!w.training);
 assert.equal(p.blocks,1);assert.equal(p.life20.block24.sessions,plan.trained21);
 assert.equal(p.life20.block24.day,28);
});
