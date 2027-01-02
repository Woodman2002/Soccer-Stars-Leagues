// Vind een werkelijk gespeeld paar treffers. Geen score of voorgekookte
// uitkomst instellen. Bewaar vóór beide doelpunten de nog rollende bal.
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_clock:K,core_ai:A,core_match:M,core_physics:F,core_replay:R,world_career:C,world_competitions:T}=await engine();
function settle(m){
 const hits=[];
 while(m.phase==='rolling')M.tick(m,(kind,d,q)=>{
  if(d?.side===-1||q?.side===-1){
   const b=m.board[10];
   hits.push([kind,Math.round(b.x),Math.round(b.y)]);
  }
 });
 return hits;
}
function shield(m,a){
 // Vijf plaatsen bij het eigen doel. De rest van het bord blijft staan.
 for(const x of [784,698,618])for(const y of [240,184,296,210,270,156,324]){
  for(let i=5;i<10;i++){
   const k=structuredClone(m);
   if(k.board.some((p,j)=>j!==i&&!p.off21&&Math.hypot(p.x-x,p.y-y)<p.r+F.R))continue;
   if(k.board[i].off21)continue;
   const d=k.board[i],old=[d.x,d.y];
   Object.assign(d,{x,y});
   const alt=structuredClone(k);
   assert.ok(M.shoot(k,a));settle(k);
   if(k.score[0]!==m.score[0]||k.score[1]!==m.score[1])continue;
   const next=A.computerShot(alt);
   assert.ok(M.shoot(alt,next));settle(alt);
   const piece=t=>[t.type,t.slot,t.angle,t.power];
   return {i,old,x,y,original:piece(a),blocked:k.score,choice:piece(next),score:alt.score};
  }
 }
}
function find(seed){
 const w=C.createWorld(null,seed);
 const pair=C.matchFor(w,T.fixture(w,0,'c23','c30','friendly','Niveau')).teams;
 const m=M.createMatch(...pair,{seed,perHalf:20,first:0});
 M.setupCoaches(m,[]);m.coaches17=[true,true];m.recordReplays=true;
 let home;
 while(m.phase!=='done'){
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const turn=m.turn,count=m.count;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||m.turn!==turn||m.count!==count)continue;
  M.autoSub(m,turn);
  const a=A.computerShot(m),before=structuredClone(m);
  assert.ok(M.shoot(m,a));
  if(a.skip21)continue;
  const snapshot=structuredClone(m),hits=settle(m);
  if(!m.kick||m.phase!=='aim'||m.score[turn]===before.score[turn])continue;
  const contacts=[];R.replayFrames(m.lastShot,contacts);
  const row={contacts,snapshot,score:m.score.slice(),goals:structuredClone(m.goals),shot:m.count,actor:m.lastShot.player,turn:m.turn,hits};
  if(turn===0&&m.actions20.at(-1).bank&&hits.some(e=>e[0]==='rail')&&!home){
   const alt=shield(before,a);
   if(alt)home={...row,alt,before};
  }
  if(home&&turn===1)return {seed,home,away:row};
 }
}
for(let seed=23901;seed<=23920;seed++){
 const data=find(seed);
 if(data){console.log(JSON.stringify(data));process.exitCode=0;break}
 if(seed===23920)throw Error('Geen herhaalbaar paar');
}
