// Gerichte herhaling op de geteste wedstrijdcode. De uitslag staat open.
// SSL_SITE=/pad/naar/dist/site node tests/opbouwtik49.mjs
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const world=await engine(),round=await engine('world/game-round.js');
const {core_physics:F,core_players:P,core_match:M,data_clubs:{clubs}}=world;
const team=(id,seed)=>P.teamFrom(clubs.find(c=>c.id===id),seed);
const base=M.createMatch(team('c103',23901),team('c33',23908),{first:0,perHalf:20,seed:23901});
function scene(x,y,deg,gap){
 const m=structuredClone(base);
 m.recordReplays=true;m.kick=false;m.coaches17=[true,true];
 m.score=[2,1];m.half=2;m.clock.elapsed=Math.round(m.clock.regular*.85);m.count=24;
 for(const t of m.teams)for(const p of t.roster)p.fit=83;
 const a=deg*Math.PI/180,r=gap+m.board[0].r+m.board[10].r;
 const pos=[[x-r*Math.cos(a),y-r*Math.sin(a)],[170,256],[293,319],[311,121],[443,298],
  [769,31],[774,99],[732,169],[790,221],[705,271],[x,y]];
 m.board.forEach((v,i)=>{[v.x,v.y]=pos[i]});
 for(const [i,p] of m.board.entries()){
  assert.ok(p.x>=p.r&&p.x<=F.W-p.r&&p.y>=p.r&&p.y<=F.H-p.r&&F.fitsCorner(p.x,p.y,p.r));
  for(const q of m.board.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.r+q.r);
 }
 return m;
}
function play(lib,m,save=false){
 const {core_clock:K,core_ai:A,core_match:B}=lib;
 const side=m.turn;
 B.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
 assert.equal(m.turn,side);assert.equal(m.phase,'aim');
 const changed=!!B.autoSub(m,side);
 const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
 const name=B.active(m,a.slot).name;
 for(const cmd of [a.intent,a]){
  assert.ok(cmd.power>=.035&&cmd.power<=1);
  assert.equal(P.releaseAngle(B.active(m,a.slot),cmd.angle),cmd.angle);
 }
 if(save){
  const expected=cmd=>{
   const copy=structuredClone(m);
   assert.ok(B.shoot(copy,cmd));
   while(copy.phase==='rolling')B.tick(copy);
   return {power:cmd.power,angle:cmd.angle,slot:cmd.slot,score:copy.score,
    ticks:copy.lastShot.check23[0],xg:copy.lastShot.xg21,board:copy.board.map(({x,y})=>[x,y])};
  };
  assert.equal(a.type,'zachte tik');
  assert.ok(a.intent.power<.1&&a.power<.1);
  console.log(JSON.stringify({m,name,type:a.type,intent:expected(a.intent),release:expected(a)}));
 }
 assert.ok(B.shoot(m,a));
 while(m.phase==='rolling')B.tick(m);
 assert.equal(m.lastShot.power,a.power);
 const b=m.board[10];
 return {name,changed,options:trace.trials.length,type:a.type,intent:a.intent,power:a.power,
  angle:a.angle,x:b.x,y:b.y,score:m.score.slice(),digest:m.lastShot.digest23};
}
for(const [id,x,y,deg,gap] of [
 [1,670,12,-35,8],[2,670,12,-30,8],[19,681,12,-35,8],[47,670,12,-30,12],[137,670,12,-30,16]
]){
 const m=scene(x,y,deg,gap),parallel=structuredClone(m),moves=[];
 if(process.argv.includes('--invoer')){
  if(id===2)assert.deepEqual(play(world,m,true),play(round,parallel));
  continue;
 }
 while(moves.length<4&&m.phase==='aim'&&!m.kick){
  const step=play(world,m);
  assert.deepEqual(play(round,parallel),step);
  moves.push(step);
 }
 console.log(JSON.stringify({id,x,y,deg,gap,moves}));
}
