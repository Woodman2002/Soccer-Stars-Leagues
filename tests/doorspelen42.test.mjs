import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const main=await engine(),round=await engine('world/game-round.js');
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const ui=await engine('ui/game.js','ui/desk.js');
const w=main.world_career.createWorld('c0',23901);
const shock=1;
function fixture(e,n,subs,days=2){
 const m=e.core_match.createMatch(w.teams.c0,w.teams.c1,{seed:23901,perHalf:20});
 assert.equal(e.core_clock.durationFor(m.perHalf),240);
 m.teams[0].roster.length=n;m.subs[0]=subs;m.count=3;
 const p=m.teams[0].roster[0];
 const issue={kind:'Kneuzing',days,severity:days<4?1:2};
 e.core_players.injuryLoad12(p,issue);
 m.injuries21=[{...issue,s:0,id:0,done:true,count:1}];
 return {m,p};
}
// Select a contact using the unmodified physical assessment itself.
// This is an isolated exposure test. It never sets an outcome in play.
function contact(m,p,keep){
 const {core_random:X,core_players:P}=main;
 const x=structuredClone(p),spend=P.exert12(x,0,shock);
 for(let seed=1;seed<100000;seed++){
  const r=X.random(X.hash([seed,'zorg12',m.count,0,0,x.contacts12,0].join('/')));
  const issue=P.assess12(x,spend,shock,r);
  if(keep(issue)){m.seed=seed;return {issue,fit:x.fit}}
 }
 assert.fail('Geen voorbeeld gevonden');
}
function hit(e,m,p){
 e.core_match.physical21(m,p,0,0,shock);
 e.core_match.injured21(m);
}
test('Na een lichte tik kan een nieuwe botsing tot uitval leiden, met dezelfde belasting in alle drie de spelbundels',()=>{
 const rows=[];
 for(const e of [main,round,ui]){
  const {m,p}=fixture(e,7,0);
  const {issue,fit}=contact(m,p,x=>x?.severity===3);
  hit(e,m,p);
  assert.equal(p.hurt21,3);assert.equal(p.absence21,issue.days);
  assert.ok(Math.abs(p.fit-fit*.72/.97)<1e-8);
  assert.equal(m.injuries21.length,2);
  assert.equal(m.subs[0],1);assert.ok(m.on[0][0]>=5);
  assert.equal(m.injuries21[0].days,2);
  rows.push([m.seed,p.fit,p.injury12,m.on,m.used,m.subs]);
  e.core_match.injured21(m);assert.equal(m.subs[0],1);
 }
 assert.deepEqual(rows[1],rows[0]);assert.deepEqual(rows[2],rows[0]);
});
test('Een lege bank of opgebruikte wissels maken dezelfde uitval voelbaar op het veld',()=>{
 for(const [n,subs] of [[5,0],[9,2]]){
  const {m,p}=fixture(main,n,subs);
  contact(m,p,x=>x?.severity===3);hit(main,m,p);
  assert.ok(p.out21&&m.board[0].off21);
  assert.equal(m.subs[0],subs);
  const value=structuredClone(p);
  main.core_match.physical21(m,p,0,1,shock);
  assert.deepEqual(p,value);
 }
});
test('Geen verergering zonder nieuw letsel en geen verkorting bij een lichtere tik',()=>{
 for(const keep of [i=>!i,i=>i?.severity===1]){
  const {m,p}=fixture(main,6,0,8),{fit}=contact(m,p,keep);
  hit(main,m,p);
  assert.equal(p.fit,fit);assert.equal(p.absence21,8);
  assert.equal(m.injuries21.length,1);assert.equal(m.subs[0],0);
 }
});
test('Meer dan één impact in dezelfde beurt leidt hooguit tot één noodwissel per speler',()=>{
 const {m,p}=fixture(main,7,0);
 Object.assign(m.injuries21[0],{done:false,count:m.count});
 contact(m,p,x=>x?.severity===3);hit(main,m,p);
 assert.equal(m.injuries21.length,1);
 assert.equal(m.injuries21[0].severity,3);
 assert.equal(m.subs[0],1);
});
