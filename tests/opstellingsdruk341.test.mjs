import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_emergency:E,world_training:T,core_players:Q}=await engine();

test('Openbare niveauverschillen sturen de vijf posities. Economische reputatie en privégegevens van de tegenpartij blijven erbuiten',()=>{
 const w=C.createWorld(null,23901),t=w.teams.c47,u=w.teams.c45;
 const f=w.fixtures.filter(g=>g.type==='league'&&[g.h,g.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 assert.ok([f.h,f.a].includes(u.id));
 const valid=t.roster.filter(p=>E.playable(w,t,p));
 function plan(){
  const q=T.health21.plan14(w,t,valid,f,false,true);
  return {pressure:q.pressure,players:q.players.slice(0,5).map(x=>x.id)};
 }
 function actual(){
  const copy=structuredClone(w),g=copy.fixtures.find(x=>x.id===f.id);
  const m=C.matchFor(copy,g),i=Number(g.a===t.id);
  return {public41:m.public41,players:m.on[i].map(j=>m.teams[i].roster[j].id)};
 }
 const start=plan(),kickoff=actual(),own=t.prestige,other=u.prestige;
 assert.deepEqual(kickoff.players,start.players);
 assert.equal(kickoff.public41[Number(f.a===u.id)],Q.quality(u));
 u.prestige=other-10;
 assert.deepEqual(actual(),kickoff);
 assert.deepEqual(plan(),start);
 t.prestige=own+10;
 assert.deepEqual(plan(),start);
 t.prestige=own;u.prestige=other;
 // Dezelfde beste vijf, andere volgorde, fitheid, stemming en medische toestand.
 u.roster.reverse();
 for(const x of u.roster){
  x.fit=52;x.mood17.state=3;
  x.health21=[w.year,w.day,0,0,0,60];
 }
 assert.deepEqual(plan(),start);
 // Controle dat de vergelijking wel degelijk op het publieke niveau reageert.
 for(const x of u.roster)for(const k of ['power','aim','mass','stamina'])x[k]-=10;
 assert.ok(plan().pressure>start.pressure);
 for(const x of u.roster)for(const k of ['power','aim','mass','stamina'])x[k]+=20;
 assert.ok(plan().pressure<start.pressure);
});
