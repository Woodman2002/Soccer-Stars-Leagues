// Externe diagnose op de gewone rondeworker. Geen partij- of carrièrewijzigingen.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:T}=await engine();
const {core_ai:A,core_match:M,core_players:P,core_physics:F,core_clock:K,core_execution:E}=await engine('world/game-round.js');
const w=C.createWorld(null,23901);
const base=C.matchFor(w,T.fixture(w,0,'c23','c30','friendly','Kiezen'));
function setup(name,level,mass,star=false){
 const sides=structuredClone(base.teams);
 if(level){
  const u=sides[0];
  u.manager=level;u.boss20.craft32=Object.fromEntries(Object.keys(u.staff20).map(k=>[k,level]));
 }
 const m=M.createMatch(...sides,{seed:23901,first:0,perHalf:20});
 const hard=[[36,236],[90,155],[280,188],[134,306],[190,404],[465,237],[581,124],[770,186],[770,245],[770,304],[300,236]];
 const closed=[[100,240],[280,240],[80,40],[70,397],[35,310],[156,240],[765,160],[765,220],[765,280],[765,340],[431,240]];
 const empty=[[115,240],[280,240],[80,40],[70,397],[35,310],[173,240],[765,50],[765,430],[665,88],[665,390],[431,240]];
 const thin=[[207,240],[90,155],[42,91],[134,306],[190,404],[777,240],[581,124],[762,42],[615,390],[779,411],[348,240]];
 const places=({hard,closed,empty,thin})[name];
 if(places){m.kick=false;m.board.forEach((v,i)=>{[v.x,v.y]=places[i]})}
 for(const [i,p] of m.board.entries())for(const q of m.board.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.r+q.r);
 if(star)for(let i=0;i<5;i++){
  const n=star==='even'?70:i?63:98;
  for(const k of ['power','aim','mass','stamina'])M.active(m,i)[k]=n;
 }
 if(mass)for(let i=0;i<5;i++)M.active(m,i).mass=mass;
 // A changed player after setup also needs their actual disc mass.
 for(let i=0;i<10;i++){
  const real=P.bodyMass(M.active(m,i));
  if(!star&&!mass)assert.equal(real,m.board[i].m);
  m.board[i].m=real;
 }
 M.advanceAim(m,K.preparation(m));
 return m;
}
function result(m,a){
 const u=structuredClone(m);
 assert.ok(M.shoot(u,a));while(u.phase==='rolling')M.tick(u);
 const r=u.actions20.at(-1),v=u.board[10];
 return [u.score[0]-u.score[1],+r.attack,+r.on,+r.bank,...[v.x,v.y].map(n=>Number(n.toFixed(3)))];
}
const piece=a=>[a.type,a.slot,...[a.angle*180/Math.PI,a.power].map(x=>Number(x.toFixed(4)))];
function choose(m,diff=null){
 const trace={},a=A.computerShot(m,diff,undefined,trace);
 const {chosen,level,sight,study,grid,budget,trials,finalists,depth,plan}=trace;
 assert.ok(trials.length);
 const turn=finalists[0];
 const variants=[-1.5,-1,-.5,0,.5,1,1.5].map(x=>result(m,{...chosen,angle:chosen.angle+x*Math.PI/180})[0]);
 return {level,sight,study,grid,budget,depth,distinct:new Set(trials.map(t=>t.type)).size,explored:trials.length,
   final:piece(chosen),actual:piece(a),intent:result(m,chosen),outcome:result(m,a),variants,pressure:plan.pressure,kind:turn.reply?.type,follow:!!turn.follow,
   alternatives:finalists.slice(0,5).map(e=>[...piece(e),e.score,e.risk?.avg,e.reply?.type])};
}
for(const name of ['hard','closed','empty','thin','start']){
 const m=setup(name);
 for(const read of [null,...Array.from({length:61},(_,i)=>i+36)]){
  const r=choose(m,read);
  console.log(JSON.stringify({name,read,...r}));
 }
}
for(const name of ['hard','closed','empty','thin']){
 for(const manager of [15,50,85])for(const mass of [null,20,90]){
  const m=setup(name,manager,mass);
  console.log(JSON.stringify({name,manager,mass,...choose(m)}));
 }
 for(const star of ['even','star']){
  const m=setup(name,null,null,star);
  console.log(JSON.stringify({name,star,...choose(m)}));
 }
}
