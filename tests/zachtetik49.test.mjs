import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {engine} from './bundle.mjs';
const lib=await engine(),round=await engine('world/game-round.js');
const {core_players:P,data_clubs:B}=lib;
const team=(n,s)=>P.teamFrom(B.clubs.find(t=>t.id===n),s);

function setup({core_match:M},id,side,gap){
 const m=M.createMatch(team(id,23901),team(id,23901),{first:side,perHalf:20,seed:23901});
 m.kick=false;
 const positions=[[393-gap,240],[50,60],[120,60],[50,420],[120,420],[640,150],[640,330],[480,420],[600,60],[750,420],[430,240]];
 m.board.forEach((v,i)=>{
  const [x,y]=positions[side&&i<10?(i+5)%10:i];
  Object.assign(v,{x:side?840-x:x,y});
 });
 return m;
}

for(const [kind,bundle] of [['wereld',lib],['ronde',round]]){
 const {core_match:M,core_physics:F,core_ai:A}=bundle;
 test(kind+' · de computer kan over een korte aanloop doseren met elke schijf',()=>{
  for(const id of ['c103','c33'])for(const side of [0,1])for(const gap of [.2,5,16]){
   const m=setup(bundle,id,side,gap),t={},slot=side*5;
   const cmd=A.computerShot(m,null,A.defaultWeights,t),p=M.active(m,slot);
   const speed=P.powerLimit(p),tap=t.trials.find(a=>a.type==='zachte tik'&&a.slot===slot);
   assert.ok(tap);
   const [x,y]=t.observed[slot],[bx,by]=t.observed[10];
   const reach=Math.max(0,Math.hypot(x-bx,y-by)-F.R-F.BALL)+6;
   assert.ok(F.rollDistance(speed*tap.power)>=reach);
   assert.ok(tap.power===.035||F.rollDistance(speed*(tap.power-1/256))<reach,
      JSON.stringify({id,side,gap,reach,planned:tap.power,distance:F.rollDistance(speed*tap.power)}));
   assert.ok(t.trials.some(a=>a.power===1));
   for(const a of [...t.trials,cmd.intent,cmd]){
    assert.ok(a.power>=.035&&a.power<=1);
    assert.ok(Math.abs(P.releaseAngle(M.active(m,a.slot),a.angle)-a.angle)<1e-10);
   }
   const human=structuredClone(m);
   assert.ok(M.shoot(human,{slot,angle:tap.angle,power:tap.power}));
   while(human.phase==='rolling')M.tick(human);
   const b=F.cloneBoard(m.board);
   F.launch(b,tap,speed);F.settle(b);
   assert.equal(human.board[10].x,b[10].x);
   assert.equal(human.board[10].y,b[10].y);
  }
 });
}
