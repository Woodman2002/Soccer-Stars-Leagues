import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T,core_strategy:S,core_ai:A}=await engine();

test('Dezelfde wedstrijd met en zonder geschatte ervaring vóór de start houdt dezelfde zetten en uitslag',()=>{
 const w=C.createWorld(null,23901);
 w.day=6;
 const f=T.fixture(w,6,'c0','c1','friendly','Voorbereiding');
 const no=structuredClone(w);
 assert.ok(w.teams.c0.roster.some(p=>p.exposure42>0));
 for(const p of no.teams.c0.roster)p.exposure42=0;
 const actual=C.matchFor(w,f),other=C.matchFor(no,f);
 assert.equal(S.fieldReading42(actual,0),S.fieldReading42(other,0));
 assert.deepEqual(S.gamePlan(actual,0,true),S.gamePlan(other,0,true));
 const a=A.simulate(actual),b=A.simulate(other);
 for(const key of ['open18','actions20','score','stats'])assert.deepEqual(a[key],b[key]);
});

test('Tactisch inzicht gebruikt activiteit in deze carrière zonder haar als officiële wedstrijden te boeken',()=>{
 const w=C.createWorld(null,23901);
 w.day=6;
 const f=T.fixture(w,6,'c0','c1','friendly','Voorbereiding');
 const t=w.teams.c0;
 for(const p of t.roster){
  Object.assign(p.life20,{min:135,countryMin21:45,outside42:270});
  p.exposure42=10000;
 }
 const m=C.matchFor(w,f);
 assert.equal(m.teams[0].roster.length,t.roster.length);
 for(const p of m.teams[0].roster)assert.equal(p.readingMinutes42,450);
 const base=S.fieldReading42(m,0);
 for(const p of t.roster){
  assert.equal(p.life20.min,135);
  assert.equal(p.life20.countryMin21,45);
  delete p.life20.outside42;
 }
 const local=C.matchFor(w,f);
 for(const p of local.teams[0].roster)assert.equal(p.readingMinutes42,180);
 assert.ok(S.fieldReading42(local,0)<base);
});
