import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_coach_talk:U,ui_club_start:I,world_career:C,world_board:B,world_coach_talk:T}=await engine('ui/game.js','ui/career.js');

test('Roda · zestien starts met wisselende opdrachten en reserves, elke opdracht ligt vast bij heropenen',()=>{
 const sizes={},roda={},goals={},tasks=new Set();
 const count=(table,key)=>table[key]=(table[key]||0)+1;
 for(let seed=23901;seed<=23916;seed++){
  const w=C.createWorld('c23',seed),t=w.teams.c23,plan=B.clubObjective(w);
  for(const club of Object.values(w.teams)){
   assert.ok(club.roster.length>=7&&club.roster.length<=11);
   count(sizes,club.roster.length);
  }
  count(roda,t.roster.length);count(goals,plan.goals[0].label);
  for(const g of plan.goals.slice(1))tasks.add(g.type);
  const c=I.challengeData(w,t);
  assert.equal(c.bench,t.roster.length-5);
  assert.equal(c.cover,c.bench-2);
  assert.equal(c.goal.label,plan.goals[0].label);
  const reload=JSON.parse(JSON.stringify(w));
  B.openGoals45(reload);
  assert.deepEqual(B.clubObjective(reload).goals,JSON.parse(JSON.stringify(plan.goals)));
 }
 assert.ok(Object.keys(sizes).length===5&&Object.keys(roda).length>1);
 assert.ok(Object.keys(goals).length>=3&&tasks.size>=4);
 console.log('16 starts, 23901–23916',{sizes,roda,goals,tasks:[...tasks].sort()});
});

test('Bij uitval telt de werkelijke bank mee, apart van het aantal wissels',()=>{
 const w=C.createWorld('c23',23901),t=w.teams.c23;
 for(const [fit,text] of [[8,'één uitvaller'],[7,'nog één wissel'],[6,'alleen de basisvijf'],[5,'basisspeler tekort'],[4,'vijf inzetbare spelers nodig']]){
  const c=I.challengeData(w,t);
  assert.equal(c.fit,fit);
  assert.equal(c.bench,Math.max(0,fit-5));
  assert.equal(c.cover,Math.max(0,fit-7));
  assert.ok(I.challenge(w,t).includes(text));
  t.roster[fit-1][fit%2?'suspended20':'injuredUntil']=2;
 }
});

test('Een eerste aanbod mag één keer worden getekend. Meteen verlengen stuit op het lopende contract',()=>{
 const w=C.createWorld('c23',23901),t=w.teams.c23;
 assert.ok(T.first(w));
 const r=T.current(w,t.id),before=JSON.stringify(w);
 assert.match(U.conversation(w,r),/showMarks49/);
 assert.equal(JSON.stringify(w),before);
 assert.equal(T.sign(w,r),'');
 const signed=structuredClone(w.private21.contract),balance=w.private21.cash;
 assert.ok(signed.until>w.year);
 assert.ok(T.sign(w,r));
 assert.equal(T.invite(w,t).state,'Uitgesteld');
 assert.deepEqual(w.private21.contract,signed);
 assert.equal(w.private21.cash,balance);
 assert.doesNotMatch(U.conversation(w,r),/showMarks49/);
});
