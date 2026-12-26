import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {originalApplicants} from './original-applicants.mjs';
const {world_career:C,world_abroad:B,world_international:I,core_players:Q,world_deals:D}=await engine();
test('Oudere lichtingen solliciteren eerst. Geen extra werklozen, andere aanleg of verdwenen identiteit na inlezen',()=>{
 const old=originalApplicants(C,I),w=C.createWorld('c0',23901);
 assert.deepEqual(w.free,old.free);
 const born=new Set(w.free.map(p=>p.id));
 let without=0,withJob=0;
 for(const t of B.schools42(old)){
  const pros=t.roster.filter(p=>!p.young42);
  const current=B.employer42(w,t.id),actual=current.roster.filter(p=>!p.young42);
  for(const p of pros){
   assert.ok(Number.isInteger(p.age));
   assert.ok(Object.values(D.persona20(p)).every(Number.isFinite));
  }
  const jobs=I.priorJobs42(t,pros);
  const key=p=>[p.id,p.age,p.aim,p.mass,p.stamina,p.power,p.contract,p.week17,p.nat];
  assert.deepEqual(jobs.map(key),actual.map(key));
  const others=pros.filter(p=>!jobs.includes(p));
  without+=others.length;withJob+=jobs.length;
  for(const p of others)assert.ok(!born.has(p.id));
  const pupils=s=>s.roster.filter(p=>p.young42).map(p=>[p.id,Q.overall(p)]);
  assert.deepEqual(pupils(current),pupils(t));
 }
 assert.ok(without&&withJob);
 const saved=JSON.parse(JSON.stringify(old));
 delete saved.externalRegistry42;
 B.migrate42(saved);
 for(const t of B.schools42(old))assert.deepEqual(B.employer42(saved,t.id).roster.map(p=>p.id),t.roster.map(p=>p.id));
});
test('Een sollicitant kan bij andere concurrentie werk vinden. De keuze verandert de kandidaat niet',()=>{
 const t={board20:{youth:.7},style:.65};
 // Keep career stage the same across competitors. A missing age is
 // invalid in the player registry and leaves career preferences undefined.
 for(const age of [19,26,34]){
 const players=Array.from({length:14},(_,i)=>({id:'job'+i,age,contract:1,aim:72,power:72,mass:72,stamina:72,potential:77}));
 const p=players[0];Object.assign(p,{aim:50,power:50,mass:50,stamina:50,potential:53});
 const original=structuredClone(p);
 assert.ok(!I.priorJobs42(t,players).includes(p));
 for(const q of players.slice(1))Object.assign(q,{aim:33,power:33,mass:33,stamina:33,potential:38});
 assert.ok(I.priorJobs42(t,players).includes(p));
 assert.deepEqual(p,original);
 assert.deepEqual(I.priorJobs42(t,[]),[]);
 }
});
