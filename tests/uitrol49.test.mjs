import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';

const {core_physics:P}=await engine('world/game-round.js');
const {H,W,GOAL,POST,BALL,R}=P;

function compare(board){
 const live=P.cloneBoard(board),ball=live.at(-1),near=[Infinity,Infinity];
 let goal,steps=0;
 do{
  goal=P.step(live);steps++;
  const dy=Math.max(0,Math.abs(ball.y-H/2)-GOAL);
  for(const s of [0,1])near[s]=Math.min(near[s],Math.hypot((s?0:W)-ball.x,dy));
 }while(goal===-2&&steps<1200);
 assert.notEqual(goal,-2);
 for(const side of [-1,0,1]){
  const trial=P.cloneBoard(board);
  assert.deepEqual(P.settle(trial,side),{steps,goal,near:near[side]??Infinity});
  assert.deepEqual(trial,live);
 }
}

test('38-02/08 · de vrije baan door beide doelen stopt op tijd voor paal, lijn, zij- en achternet',()=>{
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const piece=(x,y,vx,vy,isBall=false)=>({
   ...P.body(sx>0?x:W-x,H/2+sy*y,isBall?BALL:R,isBall?.68:2,isBall?-1:+(sx<0),isBall?10:0),
   vx:sx*vx,vy:sy*vy
  });
  const ball=(x,y,vx=0,vy=0)=>piece(x,y,vx,vy,true);
  for(const v of [-1050,-143,-7,11,460,1600]){
   for(const dy of [-1e-5,0,1e-5])compare([ball(BALL,GOAL-POST-BALL+dy,v,0)]);
   for(const x of [-21,-POST,R]){
    compare([piece(x,13,v,90),ball(104,41,-30)]);
    compare([piece(x,0,v,0),ball(76,0,-80)]);
   }
  }
  compare([piece(-11,0,18,0),ball(220,0)]);
  compare([piece(-8,0,0,0),ball(275,5,-1500)]);
 }
});

test('38-02/08 · binnen alle vier de hoekbogen en bij het uitrollen naar een volgende hoek',()=>{
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const piece=(x,y,vx,vy,isBall)=>({
   ...P.body(sx>0?x:W-x,sy>0?y:H-y,isBall?BALL:R,isBall?.68:2,isBall?-1:0,isBall?10:0),
   vx:sx*vx,vy:sy*vy
  });
  for(const [vx,vy] of [[11,2],[-39,44],[.001,-300],[-460,-900],[1900,0],[0,1800],[700,730]]){
   compare([piece(24,22,vx,vy,true)]);
   compare([piece(36,38,vx,vy,false),piece(130,113,-40,-20,true)]);
  }
 }
});

test('38-08 · twee netcontacten in één tijdstap, tegelijk en in beide volgordes',()=>{
 for(const sx of [-1,1])for(const sy of [-1,1])for(const delta of [-1e-5,0,1e-5]){
  const disc={...P.body(sx>0?-5.8:W+5.8,H/2+sy*(GOAL-POST-R-29.2+delta),R,2,+(sx<0),0),
   vx:-sx*600,vy:sy*600};
  const board=[disc,P.body(W/2,H/2,BALL,.68,-1,10)];
  const live=P.cloneBoard(board),hits=[];
  for(let n=1;n<=6;n++)assert.equal(P.step(live,kind=>hits.push([n,kind])),-2);
  assert.deepEqual(hits,[[6,'rail'],[6,'rail']]);
  assert.ok(live[0].vx*sx>0&&live[0].vy*sy<0);
  compare(board);
 }
});
