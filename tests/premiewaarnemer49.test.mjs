import test from 'node:test';
import assert from 'node:assert/strict';
import {observeLineups} from '../tools/lineup-audit.mjs';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

test('13-08 en 26-18 · eigen speler en huurling behouden identieke premies met en zonder waarnemer',async()=>{
 const {world_deals:deals,world_tactics:tactics}=await engine();
 const sample=oudeBeginstand(23901),rows=new Map();
 function roll(loan){
  const w=structuredClone(sample),t=w.teams.c0,p=t.roster.at(-1),owner=loan?w.teams.c1:t;
  p.terms20={appearance:31,goal28:12};
  if(loan)p.loan={owner:owner.id,share:.75};
  rows.clear();
  const play=(minutes,goals,type='league')=>{
   const id=rows.size;
   rows.set(id,{teams:[{entries:[{id:p.id,owner:owner.id}]}]});
   deals.record20(w,t,p,{id,type,sc:[goals,0]},{playerEvents:[[{goals}],[]]},0,0,minutes);
  };
  play(19.999,0);play(20,2);play(40,1,'friendly');play(2,1,'cup');
  assert.equal(owner.flows.bonus,-67);
  return JSON.stringify(w);
 }
 const alone=[roll(false),roll(true)];
 observeLineups({tactics,deals},rows);
 for(const loan of [false,true]){
  assert.ok(roll(loan)===alone[Number(loan)]);
  const entries=[...rows.values()].map(x=>x.teams[0].entries[0]);
  assert.deepEqual(entries.map(e=>e.bonus49),[0,55,0,12]);
  assert.deepEqual(entries.map(e=>e.goals49),[0,2,1,1]);
  assert.deepEqual(entries.map(e=>e.minutes),[19.999,20,40,2]);
  assert.ok(entries.every(e=>e.owner===(loan?'c1':'c0')));
 }
});
