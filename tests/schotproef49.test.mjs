import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_practice:Q,core_practice:D,core_players:P}=await engine('ui/game.js','ui/replay-practice.js');
const {core_match:M}=await engine('world/game-round.js');

function play(m,input){
 const prev=structuredClone(m),a=Q.comparisonShot49(m,input);
 assert.deepEqual(m,prev);
 // Independent game worker, ordinary match without practice flag.
 delete prev.practice;
 assert.equal(M.shoot(prev,input),true);
 assert.equal(a.angle,Math.atan2(prev.board[0].vy,prev.board[0].vx));
 let n=0;
 while(prev.phase==='rolling'){
  assert.deepEqual(a.frames[n],{step:n,board:prev.board.map(({x,y})=>({x,y}))});
  M.tick(prev);
  n++;
 }
 assert.equal(n,a.frames.length);
 const s=prev.score;
 assert.equal(a.result,s[0]?'Doelpunt':s[1]?'Eigen doelpunt':prev.actions20.at(-1).miss?'Bal gemist':'Bal geraakt');
 return a;
}
for(const near of [false,true])for(const blocked of [false,true]){
 test('N-16 · '+(near?'smalle opening':'verre bal')+(blocked?' met verdediger':' vrij')+' komt bij iedere stap overeen met de rondeworker',()=>{
  const boards=[false,true].map(fine=>Q.comparisonPitch49(near,blocked,fine));
  for(const m of boards){
   assert.ok(D.validScene(D.readScene(m)));
   assert.equal(P.overall(M.active(m,0)),69);
  }
  const twin=structuredClone(boards[0]);
  Object.assign(M.active(twin,0),{power:40,aim:98});
  assert.deepEqual(twin,boards[1]);
  const input=Q.example49(boards[0]);
  assert.deepEqual(Q.example49(boards[1]),input);
  const out=boards.map(m=>play(m,input));
  assert.deepEqual(out.map(r=>r.result),blocked?['Bal gemist','Bal gemist']:near?['Bal geraakt','Doelpunt']:['Doelpunt','Bal gemist']);
  if(near){
   const errors=out.map(x=>Math.abs(x.angle-input.angle));
   assert.ok(errors[0]>errors[1]&&errors[1]>0);
  }else assert.deepEqual(out.map(x=>x.angle),[0,0]);
  for(const m of boards){
   assert.equal(play(m,{...input,power:.035}).result,'Bal gemist');
   for(const angle of [1,-.027,Math.PI])play(m,{...input,angle});
   for(const power of [-1,.034,1.1,Infinity,NaN])assert.equal(Q.comparisonShot49(m,{...input,power}),null);
   assert.equal(Q.comparisonShot49(m,{...input,angle:NaN}),null);
  }
 });
}
test('N-16 · dezelfde verdediger kan juist bij een kopse botsing de bal het doel in sturen',()=>{
 const m=Q.comparisonPitch49(false,true,false);
 m.board[7].y=240;
 assert.ok(D.validScene(D.readScene(m)));
 assert.equal(play(m,Q.example49(m)).result,'Doelpunt');
});
