// Sensitivity analysis only. The angle offsets do not change the game.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {engine} from '../tests/bundle.mjs';
const {core_ai:A,core_match:M,core_players:P}=await engine();
const {home:h}=JSON.parse(execFileSync(process.execPath,['tests/rodakaats49.mjs'],{encoding:'utf8',maxBuffer:16777216}));
const trace={},chosen=A.computerShot(structuredClone(h.before),null,A.defaultWeights,trace);
const [,slot,angle,power]=h.alt.original;
assert.deepEqual([chosen.slot,chosen.angle,chosen.power],[slot,angle,power]);
function replay(m,a){
 const b=structuredClone(m);
 assert.ok(M.shoot(b,a));
 const d=b.board[a.slot];
 const heading=Math.atan2(d.vy,d.vx);
 const hits=[];
 while(b.phase==='rolling')M.tick(b,(kind,p,q)=>{
  if(p.side===-1||q?.side===-1)hits.push(kind);
 });
 const diff=Math.atan2(Math.sin(heading-a.angle),Math.cos(heading-a.angle));
 assert.ok(Math.abs(diff)<=P.angleIncrement(M.active(m,a.slot))/2+1e-10);
 return {degrees:+(heading*180/Math.PI).toFixed(6),hits,score:b.score};
}
const shifts=[-1.5,-1,-.5,0,.5,1,1.5];
const results=shifts.map(delta=>({delta,...replay(h.before,{slot,angle:angle+delta*Math.PI/180,power})}));
assert.deepEqual(results[3].score,h.score);
const shield=structuredClone(h.before);
Object.assign(shield.board[h.alt.i],{x:h.alt.x,y:h.alt.y});
const blocked=replay(shield,{slot,angle,power});
assert.deepEqual(blocked.score,h.alt.blocked);
const others=trace.finalists.slice(0,6).map(a=>{
 const directions=shifts.map(delta=>replay(h.before,{slot:a.slot,angle:a.angle+delta*Math.PI/180,power:a.power}));
 return {slot:a.slot,angle:a.angle,power:a.power,role:a.type,robust:a.robust,risk:a.risk,goals:directions.filter(x=>x.score[0]>h.before.score[0]).length};
});
console.log(JSON.stringify({actor:h.actor,step:P.angleIncrement(M.active(h.before,slot))*180/Math.PI,results,blocked,others},null,2));
