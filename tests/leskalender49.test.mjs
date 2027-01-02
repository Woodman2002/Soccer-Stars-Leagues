import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/team-picker.js');
const {world_career:C,world_education:E,world_deals:D}=await engine();

test('286 · Een voorbereide ochtend met les kan worden bewaard. Doorspoelen of na laden verder spelen boekt dezelfde betaling, training en uitkomst.',()=>{
 const w=C.createWorld('c0',23901);
 assert.ok(S.validWorld(w));assert.equal(w.education49,undefined);
 assert.ok(D.payPrivate21(w,10,'Spaargeld voor de proef'));
 assert.ok(E.enrol(w,E.offer(w,'me','tactics',50,true)).ok);
 const advance=(w,day)=>C.advance(w,{until:day,arrive:day,stop:false});
 advance(w,1);assert.equal(w.prepared,1);
 assert.ok(w.teams.c0.lesson49);assert.equal(E.current(w)[0].done,1);
 assert.equal(w.private21.cash,9.913);assert.ok(S.validWorld(w));
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy));
 advance(copy,1);
 assert.equal(copy.private21.cash,9.913);assert.equal(copy.private21.entries.length,w.private21.entries.length);
 assert.deepEqual(copy.education49,w.education49);
 for(const key of ['cash','flows','lesson49'])assert.deepEqual(copy.teams.c0[key],w.teams.c0[key]);
 advance(copy,2);assert.equal(copy.teams.c0.lesson49,undefined);
 advance(copy,3);advance(w,3);
 assert.equal(copy.prepared,3);assert.ok(S.validWorld(copy));assert.ok(S.validWorld(w));
 assert.deepEqual(copy.private21.entries,w.private21.entries);
 assert.deepEqual(copy.education49,w.education49);
 assert.deepEqual(copy.teams.c0.flows,w.teams.c0.flows);
 assert.deepEqual(copy.teams.c0.preAcademy42,w.teams.c0.preAcademy42);
 assert.equal(copy.teams.c0.assistant40.name,w.teams.c0.assistant40.name);
 const changes=[
  w=>w.teams.c0.lesson49={id:'me',year:1,day:3,name:'Buitenstaander',youth:99,social:99},
  w=>w.education49.people.me.plans[0].lessons[0][2]=999,
  w=>w.education49.people.me.plans[0].state='passed',
  w=>w.education49.last=[1,4],
 ];
 for(const change of changes){
  const corrupt=structuredClone(copy);change(corrupt);
  assert.equal(S.validWorld(corrupt),false);
 }
});
