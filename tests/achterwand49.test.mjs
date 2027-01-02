import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_clock:K,core_ai:A,core_match:M,core_players:U,world_career:C}=await engine();
const {core_ai:R}=await engine('world/game-round.js');
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
function defence(task='enough',y=221){
 const m=M.createMatch(teams.c0,teams.c1,{seed:123,first:0,perHalf:6});
 m.kick=false;m.turn=1;m.half=2;m.clock.elapsed=Math.round(.8*m.clock.regular);
 m.stakes=[null,{draw:task,target19:1}];
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=60});
 Object.assign(m.board[0],{x:84,y});Object.assign(m.board[10],{x:45,y:285});
 Object.assign(M.active(m,0),{aim:64,power:57,fit:100});
 m.board[0].m=U.bodyMass(M.active(m,0));
 M.advanceAim(m,K.preparation(m));
 return m;
}
function decide(m){
 const before=structuredClone(m),trace={};
 const chosen=A.chooseShot(m,92,A.defaultWeights,trace);
 assert.deepEqual(m,before);
 assert.deepEqual(R.chooseShot(m,92),chosen);
 const review=trace.coverSearch;
 if(review){
  assert.ok(review.checked+review.reserved<=review.limit);
  assert.ok(review.limit<=trace.budget);
 }
 return {chosen,trace};
}
function move(m,a){
 assert.ok(M.shoot(m,a));
 let steps=0;
 while(m.phase==='rolling'){M.tick(m);steps++}
 return steps;
}
test('05-07 · vóór de keuze ook een kaats via het zijnet voorzien en een dekkingslijn terugvinden',()=>{
 const m=defence(),{chosen,trace}=decide(m);
 assert.ok(trace.coverSearch?.extra>0);
 const attacking=trace.finalists.find(x=>x.reply?.type==='via zijnet'&&x.reply.goal===0);
 assert.ok(attacking);
 assert.equal(trace.finalists[0].reply.goal,-1);
 assert.equal(chosen.type,'terugzakken');
 // Both plays are launched with the intended input, without a draw
 // for the hand. The opponent recomputes its move on the actual board.
 const open=structuredClone(m);
 for(const [u,a] of [[open,attacking],[m,chosen]]){
  move(u,a);
  assert.equal(u.turn,0);
  M.advanceAim(u,K.preparation(u));
  move(u,A.chooseShot(u,92));
 }
 assert.deepEqual(open.score,[1,0]);
 assert.deepEqual(m.score,[0,0]);
});
test('05-08 · andere standstaak geeft dekking op, een andere ligging kan de verdediging verslaan',()=>{
 const attack=defence('needWin'),idle=defence(),different=defence('enough',222);
 const a=decide(attack),d=decide(idle);
 assert.ok(a.trace.plan.chase>d.trace.plan.chase);
 assert.notEqual(a.chosen.slot,d.chosen.slot);
 for(const m of [different,attack]){
  move(m,A.chooseShot(m,92));M.advanceAim(m,K.preparation(m));
  move(m,A.chooseShot(m,92));assert.deepEqual(m.score,[1,0]);
 }
});
test('05-08 · een langere uitrol kan de tegenzet vóór tijd wegnemen',()=>{
 const m=defence();
 m.clock.elapsed=K.boundary(m)-250;
 const {chosen,trace}=decide(m),first=trace.finalists[0];
 assert.ok(trace.coverSearch?.extra>0);
 assert.ok(first.steps+K.reaction(m,0)>=trace.left);
 assert.equal(first.reply,undefined);
 const steps=move(m,chosen);
 assert.ok(steps+K.reaction(m,0)>=trace.left);
 if(m.phase==='aim')M.advanceAim(m,K.preparation(m));
 assert.equal(m.phase,'done');
 assert.deepEqual(m.score,[0,0]);
});
