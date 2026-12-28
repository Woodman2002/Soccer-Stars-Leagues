// Sinds de nieuwe openingsmarkt is de eerdere verzamelreden uitgesplitst naar concrete beletselen.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,core_players:Q}=await engine();
const sample=C.createWorld(null,23901);
test('Een vrije voorganger bewaart zijn echte beslisgrond, zonder verzonnen gespeelde wedstrijden of contract',()=>{
 const w=sample;
 const causes=new Set();
 for(const p of w.free){
  assert.ok(['surplus','terms','perspective','replacement','wait','funds','payPolicy','refusedRole'].includes(p.prior20.exit42));
  assert.ok(p.age-p.prior20.oldYears42>=17);
  causes.add(p.prior20.exit42);
  assert.equal(p.mood17,undefined);assert.equal(p.week17,undefined);
  assert.equal(p.life20?.gp||0,0);assert.equal(p.starts,0);
  assert.equal(p.prior20.share42,undefined);
 }
 assert.ok(causes.size>1);
 assert.ok(causes.has('funds')&&causes.has('replacement'));
 assert.equal(w.moves,0);
 assert.deepEqual(C.createWorld('c23',23901).free,w.free);
 assert.deepEqual(C.createWorld('c236',23901).free,w.free);
});
test('Een baan van een andere speler kan maar één eerder dienstverband verklaren',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 const old=structuredClone(t.roster[0]);
 w.day=172;
 let found=false;
 const jobs=new Set();
 for(const a of Object.values(w.teams)){
  if(a===t)continue;
  for(const x of a.roster)if(x.age>17)jobs.add({t:a,p:x,reach:1});
 }
 const before=JSON.stringify(w);
 for(const x of t.roster){
  const n=jobs.size;
  if(M.openingJob42(w,t,x,1,jobs)){
   assert.equal(jobs.size,n-1);found=true;break;
  }
  assert.equal(jobs.size,n);
 }
 assert.ok(found);assert.deepEqual(old,t.roster[0]);
 assert.equal(JSON.stringify(w),before);
 assert.equal(M.openingJob42(w,t,t.roster[0],1,new Set()),false);
});
test('Verwachte uren bij de vorige club tellen mee voor de rol zonder overnemen van de nieuwe werknemer',()=>{
 const w=structuredClone(sample),t=w.teams.c36,x=t.roster[2];
 const p=structuredClone(w.free[0]);
 p.contract=1;
 const ids=t.roster.map(x=>x.id),money=t.cash;
 w.day=172;
 const copy={...w,teams:{...w.teams}};
 M.openingExit42(copy,t,p,x,t.manager,1);
 const former=copy.teams[t.id];
 assert.equal(former.roster.length,ids.length);
 assert.ok(!former.roster.some(a=>a.id===x.id));
 assert.equal(p.week17,D.initialWage12(former,p,p.mood17.role,1));
 assert.equal(p.mood17.role,D.fitRole(former,p));
 assert.equal(Q.wage(p),p.week17);
 assert.equal(t.cash,money);assert.deepEqual(t.roster.map(a=>a.id),ids);
});
