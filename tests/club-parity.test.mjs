import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,world_competitions:T,core_ai:A,data_clubs:database}=await engine();

test('Alle clubs houden dezelfde markt, begroting en rivaliteiten na verwisseling van alle clubnamen',()=>{
 const reference=C.createWorld(null,24105);
 const original=database.clubs.map(c=>c.name);
 let changed;
 try{
  for(const [i,t] of database.clubs.entries())t.name=original[(i+23)%original.length];
  changed=C.createWorld(null,24105);
 }finally{
  for(const [i,t] of database.clubs.entries())t.name=original[i];
 }
 assert.notEqual(changed.teams.c23.name,reference.teams.c23.name);
 assert.deepEqual(changed.globe20.rivals,reference.globe20.rivals);
 for(const id of Object.keys(reference.teams)){
  const a=reference.teams[id],b=changed.teams[id];
  assert.deepEqual(F.wagePlan10(reference,a),F.wagePlan10(changed,b));
  assert.deepEqual(F.settlement(reference,a,{place:4}),F.settlement(changed,b,{place:4}));
  assert.deepEqual(D.proposal(reference,a,reference.free[0],null),D.proposal(changed,b,changed.free[0],null));
 }
 for(const ids of [['c23','c32'],['c3','c23'],['c33','c68']]){
  const [a,b]=[reference,changed].map(w=>{
   w.day=6;
   const f=T.fixture(w,6,...ids,'friendly','Voorbereiding');
   return A.simulate(C.matchFor(w,f));
  });
  for(const key of ['open18','actions20','score','stats'])assert.deepEqual(a[key],b[key]);
 }
});

test('Geen beschermde ondergrens voor een oude derby, ook niet bij het hervatten van een carrière',()=>{
 const w=C.createWorld(null,24106),g=w.globe20;
 assert.ok(Object.keys(g.rivals).length>0);
 const old=Object.keys(g.rivals);
 // Recreate the floor in a pre-2.41 save, then compare with a relationship
 // of the same intensity that arose entirely through matches.
 for(const k of old)Object.assign(g.rivals[k],{base:6,n:6});
 D.rival20(w,'c23','c3',6);
 for(let i=0;i<11;i++){
  D.ageRivalries41(g);
  const fresh=D.rivalry20(w,'c3','c23');
  assert.ok(fresh<6);
  for(const key of old){
   const [a,b]=key.split('/');
   assert.equal(D.rivalry20(w,a,b),fresh);
   assert.equal(D.rivalry20(w,b,a),fresh);
  }
  D.init20(w);
 }
 assert.equal(Object.keys(g.rivals).length,0);
 D.rival20(w,'c23','c32',2);
 assert.equal(D.rivalry20(w,'c32','c23'),2);
});
