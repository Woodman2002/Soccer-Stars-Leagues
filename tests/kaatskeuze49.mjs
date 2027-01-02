import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_physics:F,core_replay:R}=await engine('world/game-round.js');
const {data_clubs:{clubs},core_players:Q}=await engine();
const team=(id,seed)=>Q.teamFrom(clubs.find(c=>c.id===id),seed);
const base=M.createMatch(team('c103',23901),team('c33',23908),{first:0,perHalf:20,seed:23901});
function test(m,a,kind){
 const copy=structuredClone(m),p=M.active(m,a.slot),b=copy.board[a.slot];
 const dist=(x,y)=>Math.hypot(x.x-y.x,x.y-y.y);
 const opening=copy.board.map(({x,y})=>[x,y]);
 const initial=copy.board[10];
 const gap=dist(b,initial)-b.r-initial.r;
 const ray=P.releaseAngle(p,a.angle);
 const sideOffset=Math.abs((initial.x-b.x)*Math.sin(ray)-(initial.y-b.y)*Math.cos(ray));
 assert.ok(M.shoot(copy,a));
 const projection=F.cloneBoard(copy.board);
 const sim=F.settle(projection);
 while(copy.phase==='rolling')M.tick(copy);
 const shot=copy.lastShot;
 assert.equal(sim.goal,shot.goal);
 assert.equal(shot.check23[0],sim.steps);
 const film=R.pack21({shots20:[shot]}),record=R.load21({film21:JSON.parse(JSON.stringify(film))}).shots20[0];
 const events=[],result=R.replayFrames(record,events);
 const final=result.frames.at(-1);
 assert.equal(result.goal,sim.goal);assert.equal(final.step,sim.steps);
 assert.equal(R.digest23(final.board),R.digest23(projection));
 const ball=final.board[10];
 return {kind,who:p.name,slot:a.slot,angle:ray,power:a.power,gap,sideOffset,goal:sim.goal,ball:[ball.x,ball.y],
  shift:Math.hypot(ball.x-opening[10][0],ball.y-opening[10][1]),
  events:events.map(({kind,a,b,step})=>[step,kind,a,b])};
}
for(const [name,actor,ball,obstacle,angle,power] of [
 ['vrij',[310,240],[490,240],null,0,.7],
 ['halve blokkade',[310,240],[490,240],[395,267],0,.7],
 ['vlak ervoor',[310,240],[490,240],[395,240],0,.7],
 ['dun',[310,276.9],[490,240],null,0,.7],
 ['net mis',[310,277.1],[490,240],null,0,.7],
 ['bovenband',[390,280],[390,120],null,-Math.PI/2,.7],
 ['retour via verdediger',[310,240],[490,240],[606,240],0,.7],
 ['eigen doel',[245,240],[150,240],null,Math.PI,.7],
 ['zacht',[444,240],[490,240],null,0,.07]
]){
 const m=structuredClone(base);
 m.recordReplays=true;m.kick=false;m.coaches17=[true,true];
 const xy=[actor,[81,84],[97,393],[208,349],[330,412],obstacle||[763,80],[789,393],[592,71],[487,385],[646,400],ball];
 m.board.forEach((v,i)=>{[v.x,v.y]=xy[i]});
 for(const [i,p] of m.board.entries())for(const q of m.board.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.r+q.r);
 M.advanceAim(m,K.preparation(m));
 assert.ok(!M.autoSub(m,m.turn));
 const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
 const manual=test(m,{slot:0,angle,power},'voorgeschreven');
 const planned=test(m,a.intent,a.type);
 const played=test(m,a,'computer');
 const human=test(m,{slot:a.slot,angle:a.angle,power:a.power},'computer');
 assert.deepEqual(human,played);
 console.log(JSON.stringify({name,xy,finalists:name==='eigen doel'?trace.finalists:undefined,probes:trace.trials.length,forecast:trace.trials.filter(x=>x.goal===m.turn).length,manual,planned,played}));
}
