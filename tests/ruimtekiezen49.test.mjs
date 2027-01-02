import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const lib=await engine();
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_physics:F,world_career:C,world_competitions:T}=lib;
const w=C.createWorld(null,23901);
const pair=C.matchFor(w,T.fixture(w,0,'c23','c30','friendly','Niveau')).teams;
function pitch({manager,mass,x=300,dx=110,dy=-140}={}){
 const teams=structuredClone(pair);
 if(manager){
  const home=teams[0];home.manager=manager;
  home.boss20.craft32=Object.fromEntries(Object.keys(home.staff20).map(k=>[k,manager]));
 }
 const m=M.createMatch(...teams,{seed:23901,perHalf:20,first:0});
 m.kick=false;m.half=2;m.score=[1,0];m.clock.elapsed=Math.round(m.clock.regular*.8);
 const pos=[[110,120],[139,287],[212,365],[x+dx,240+dy],[550,434],[x+100,240],[x+100,180],[x+100,300],[x+160,230],[640,95],[x,240]];
 m.board.forEach((v,i)=>{[v.x,v.y]=pos[i]});
 for(const [i,p] of m.board.entries())for(const q of m.board.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.r+q.r);
 if(mass){M.active(m,1).mass=mass;m.board[1].m=P.bodyMass(M.active(m,1))}
 M.advanceAim(m,K.preparation(m));
 return m;
}
function action(m,a){
 const u=structuredClone(m);
 assert.ok(M.shoot(u,a));
 const speed=[u.board[a.slot].vx,u.board[a.slot].vy];
 while(u.phase==='rolling')M.tick(u);
 const ball=u.board[10],disc=u.board[a.slot];
 return {speed,ball:[ball.x,ball.y],disc:[disc.x,disc.y],score:u.score};
}
const piece=e=>[e.slot,e.type,e.angle,e.power];
test('X-05 · de tweede schijf kan zelf terugspelen of de lijn naar het eigen doel sluiten',()=>{
 const m=pitch(),trace={};
 const aim=A.direct13(m,trace);
 const actions=trace.finalists.filter(a=>a.slot===1);
 const close=actions.find(a=>a.type==='dekking');
 assert.ok(close);
 assert.equal(aim.slot,1);
 const before=action(m,aim),guard=action(m,close);
 // The keeper in the middle at x+100 covers the full direct goal cone.
 assert.ok(F.GOAL*100/(F.W-300)<F.R+F.BALL);
 assert.deepEqual(guard.ball,[300,240]);
 assert.ok(guard.disc[0]<100&&Math.abs(guard.disc[1]-240)<F.R);
 assert.ok(before.ball[0]<110&&Math.hypot(before.ball[0]-110,before.ball[1]-120)<120);
 assert.deepEqual(before.score,[1,0]);assert.deepEqual(guard.score,[1,0]);
 const rows=[];
 for(const change of [{},{manager:15},{manager:85},{mass:20},{mass:90}]){
  const u=pitch(change),tr={};
  if(change.manager){
   assert.deepEqual(m.teams.map(t=>t.roster),u.teams.map(t=>t.roster));
   assert.deepEqual(m.board,u.board);
  }
  u.clock=structuredClone(m.clock);
  const a=A.direct13(u,tr),same=action(u,aim),actual=action(u,a);
  if(!change.mass){assert.deepEqual(same,before);assert.equal(tr.sight,trace.sight)}
  else{assert.deepEqual(same.speed,before.speed);assert.notDeepEqual(same.ball,before.ball)}
  rows.push({change,aim:piece(a),level:tr.level,budget:tr.budget,same:same.ball,actual:actual.ball});
 }
 console.log('X-05',JSON.stringify({before,guard,rows}));
 assert.ok(new Set(rows.filter(r=>r.change.manager||!r.change.mass).map(r=>r.level)).size===3);
});
test('05-06 · ook bij bereikbare bal en een echte doelpoging in de zoeklijst mag de trainer afschermen',()=>{
 const m=pitch({x:425,dx:45,dy:0}),trace={};
 const a=A.direct13(m,trace);
 assert.ok(trace.trials.some(t=>t.type==='doel'));
 const v=action(m,a);
 assert.deepEqual(v.ball,[425,240]);assert.ok(v.disc[0]<100&&Math.abs(v.disc[1]-240)<F.R);
 assert.deepEqual(v.score,[1,0]);
});
test('05-01 · de beslisroute leest geen ongeziene uitkomst, appgegevens of privéinstructie',()=>{
 const m=pitch(),t={};
 const a=A.direct13(m,t),n=structuredClone(m);
 const forbid=(obj,keys)=>{for(const key of keys)Object.defineProperty(obj,key,{configurable:true,get(){throw Error('Privéveld '+key)}})};
 forbid(n,['pending21','breakDraft','lastShot','shots20','seed','winner','resolution','future','expected']);
 for(const team of n.teams){
  forbid(team,['private','line14','cash','debt','scouts','credits','budget']);
  for(const p of team.roster)forbid(p,['ability12','potential','offer','salary','nextInjury','retirement','contract']);
 }
 const other={};
 assert.deepEqual(A.direct13(n,other),a);
 assert.deepEqual(other,t);
 for(const key of ['observed','trials','finalists'])assert.ok(!(key in n));
});
