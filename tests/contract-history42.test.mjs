import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_recruitment:R,world_market:M}=await engine();
const sample=C.createWorld('c0',23901);
test('Publieke herkomst van een vrije buitenlandse speler blijft zichtbaar in de eerste selectie',()=>{
 const w=structuredClone(sample),t=B.employer42(w,'extBRA'),p=structuredClone(t.roster[0]);
 p.contract=0;delete p.mood17;delete p.week17;
 p.prior20={club:t.id,year:1,wage:6};p.development=[{year:1,outside42:1260}];w.year=2;
 const seen=()=>R.signal42(w,p,null);
 const known=seen();
 assert.ok(known>t.market42);
 t.market42-=6;assert.equal(seen(),known-6);
 p.prior20.wage=80;Object.assign(p,{mass:1,stamina:1,aim:1,power:1,potential:2});
 assert.equal(seen(),known-6);
 p.development[0].outside42=0;assert.ok(seen()<t.market42);
 delete p.prior20;p.school29=[t.id,1,86];
 assert.equal(seen(),R.signal42(w,p,t));
 p.school29[2]=1;assert.equal(seen(),R.signal42(w,p,t));
});
test('Een vers éénjarig contract en een vers vierjarig contract hebben geen fictief loonverleden',()=>{
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[0];
 p.age=19;p.contract=1;
 const wage=D.initialWage12(t,p,3);
 p.contract=4;assert.equal(wage,D.initialWage12(t,p,3));
 assert.notEqual(wage,D.initialWage12(t,p,3,2));
 for(const team of Object.values(w.teams))for(const x of team.roster){
  if(x.age===17)assert.equal(x.week17,D.initialWage12(team,x,x.mood17.role,0));
 }
});
test('De resterende duur van een nieuwe werknemer bepaalt niet of zijn voorganger destijds kon vertrekken',()=>{
 const w=structuredClone(sample);
 const prior=duration=>{
  const arrivals=Object.values(w.teams).flatMap(t=>t.roster.map(p=>({p,t,duration})));
  return M.initialFreeAgents(w,arrivals).map(x=>[x.name,x.age,x.prior20.wage])
 };
 const one=prior(1);assert.ok(one.length>0);assert.deepEqual(one,prior(4));
});
