// Test the same two lines in attack and defence. No data goes back to a game.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const lib=await engine();
const {core_ai:A,core_match:M,core_players:U,core_physics:P,core_clock:K,core_strategy:G,core_formations:F,world_career:C}=lib;
const {core_ai:worker}=await engine('world/game-round.js');
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
const fixture=()=>M.createMatch(teams.c0,teams.c1,{seed:123,first:0,perHalf:6});
function scenario(y,side,task,level=92){
 const m=fixture();
 m.kick=false;m.turn=side;m.half=2;m.clock.elapsed=Math.round(.8*m.clock.regular);
 m.stakes=[null,null];m.stakes[side]={draw:task,target19:1};
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=60});
 Object.assign(m.board[0],{x:84,y});Object.assign(m.board[10],{x:45,y:285});
 Object.assign(M.active(m,0),{aim:64,power:57,fit:100});
 m.board[0].m=U.bodyMass(M.active(m,0));
 for(const [i,p] of m.board.entries())for(const q of m.board.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.r+q.r);
 const planned=F.adapt21(m,side,true);
 M.advanceAim(m,K.preparation(m));
 assert.equal(m.turn,side);assert.equal(m.phase,'aim');
 const pressure=G.gamePlan(m,side).pressure;
 const trace={},a=A.chooseShot(m,level,A.defaultWeights,trace);
 assert.deepEqual(worker.chooseShot(m,level),a);
 return {m,trace,a,pressure,planned:planned?.name};
}
function play(source,shot){
 const m=structuredClone(source),before=m.turn;
 assert.ok(M.shoot(m,shot));
 const hits=[];
 while(m.phase==='rolling')M.tick(m,(kind,x,y)=>{
  if(x===m.board[10]||y===m.board[10]||x===m.board[shot.slot])hits.push([kind,Math.round(x.x),Math.round(x.y)]);
 });
 const goal=m.score[before]>source.score[before]?before:m.score[1-before]>source.score[1-before]?1-before:-1;
 return {m,hits,goal};
}
function brief(x){
 return x&&[x.slot,x.type,+x.power.toFixed(5),+x.angle.toFixed(6)];
}
function line(m,shot){
 const {m:u,hits,goal}=play(m,shot);
 const summary={choice:brief(shot),goal,contacts:hits.slice(0,6)};
 if(goal<0&&u.phase==='aim'&&u.turn!==m.turn){
  M.advanceAim(u,K.preparation(u));
  if(u.phase==='aim'&&u.turn!==m.turn){
   const reply=A.chooseShot(u,92);
   if(!reply.skip21){
    const r=play(u,reply);
    summary.reply=brief(reply);summary.after=r.goal;summary.next=r.hits.slice(0,6);
   }
  }
 }
 return summary;
}
const offsets=[0,-1,1,-2,2,-4,4,-8,8,-12,12,-16,16,-24,24];
const old={slot:0,angle:2.688990322140416,power:1,type:'via zijnet'};
if(process.argv.includes('--tijd')){
 const site=process.argv[process.argv.indexOf('--tijd')+1];
 assert.ok(site&&site!=='--tijd');
 process.env.SSL_SITE=site;
 const {core_ai:prior}=await engine('world/game-round.js');
 const rows=[];
 for(const n of [0,1,2,3])for(const offset of offsets){
  const y=222+offset,{m}=scenario(y,1,'enough');
  for(const [key,api] of (n%2?[['old',prior],['new',worker]]:[['new',worker],['old',prior]])){
   const t=process.cpuUsage(),start=performance.now(),trace={};
   const a=api.chooseShot(m,92,api.defaultWeights,trace);
   const elapsed=performance.now()-start,{user,system}=process.cpuUsage(t);
   if(n)rows.push({key,y,n,shot:brief(a),cpu:(user+system)/1000,elapsed,decision:trace.coverSearch});
  }
 }
 console.log(JSON.stringify(rows));process.exitCode=0;
}else for(const offset of offsets){
 const y=222+offset;
 for(const side of [0,1])for(const task of ['enough','needWin']){
  const {m,trace,a,pressure,planned}=scenario(y,side,task);
  const routes=trace.finalists.map(e=>({aim:brief(e),risk:e.risk,goal:e.goal,threat:e.threat,
   reply:brief(e.reply),replyGoal:e.reply?.goal,follow:brief(e.follow),route:!!e.route,pressure:e.pressure}));
  const current=line(m,a);
  if(trace.coverSearch)current.search=trace.coverSearch;
  const repeat=side===0?line(m,old):null;
  const danger=side===1?trace.finalists.map(e=>line(m,e)).filter(x=>x.after===0):[];
  console.log(JSON.stringify({y,side,task,planned,pressure,current,repeat,danger,routes}));
 }
}
