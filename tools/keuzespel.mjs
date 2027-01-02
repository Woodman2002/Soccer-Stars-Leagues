// Herhaal een volledig duel uit niveaureeks. De extra vertakkingen
// worden pas na de beslissing doorgerekend en alleen naar stdout geschreven.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:T}=await engine();
const {core_clock:K,core_ai:A,core_match:M,core_players:P}=await engine('world/game-round.js');
const [n='23912',home='c103',away='c32',start='1']=process.argv.slice(2);
const seed=Number(n),first=Number(start);
const w=C.createWorld(null,seed),pair=C.matchFor(w,T.fixture(w,0,home,away,'friendly','Niveau')).teams;
const m=M.createMatch(...pair,{seed,perHalf:20,first});
M.setupCoaches(m,[]);m.coaches17=[true,true];
const initial=structuredClone(m),motion=createHash('sha256');
const report={seed,home,away,first,trainers:m.teams.map(t=>t.manager),turns:[]};
function shoot(x,a){
 const old=x.score.slice();
 assert.ok(M.shoot(x,a));
 if(a.skip21)return {pass:true};
 const b=x.board[a.slot],vx=b.vx,vy=b.vy;
 const original=m.turn;
 while(x.phase==='rolling')M.tick(x);
 const r=x.actions20.at(-1);
 return {vx,vy,goal:x.score[original]>old[original],own:x.score[1-original]>old[1-original],
  on:r.on,attempt:r.attack,bank:r.bank,noTouch:r.miss,exposed:!!r.exposed,ball:[x.board[10].x,x.board[10].y]};
}
while(m.phase!=='done'){
 if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
 const s=m.turn,count=m.count;
 M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
 if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
 M.autoSub(m,s);
 const trace={},before=structuredClone(m),a=A.computerShot(m,null,undefined,trace);
 assert.deepEqual(m,before);
 assert.deepEqual(a,A.computerShot(m));
 const turn={count,s,kick:m.kick,half:m.half,time:m.clock.elapsed,aim:m.clock.aim,score:m.score.slice(),
  board:m.board.map(b=>[b.x,b.y]),observed:trace.observed,grid:trace.grid,
  powerLimit:a.skip21?null:P.powerLimit(M.active(m,a.slot)),step:a.skip21?null:P.angleIncrement(M.active(m,a.slot)),
  fit:a.skip21?null:M.active(m,a.slot).fit,command:a};
 if(!a.skip21){
  turn.exact=shoot(structuredClone(m),a.intent);
  const x=structuredClone(m);
  x.board.forEach((b,i)=>{[b.x,b.y]=trace.observed[i]});
  turn.read=shoot(x,a.intent);
  turn.alternatives=trace.finalists.slice(0,4).map(({slot,angle,power,type,score,goal})=>({slot,angle,power,type,score,goal}));
  turn.trials=trace.trials.length;
 }
 turn.actual=shoot(m,a);
 report.turns.push(turn);
 if(!a.skip21)motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
}
A.simulate(initial);
assert.deepEqual(initial,m);
report.motion=motion.digest('hex');report.score=m.score;
console.log(JSON.stringify(report));
