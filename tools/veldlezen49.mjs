// Paired single-turn comparisons after the entire reference series is complete.
// Only the two values returned by clubReading can be overridden. Never replace
// player attributes in the reference match, inspect a future roll or rescore it.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {meting} from './richtproef49.mjs';
const file='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
const digest=b=>createHash('sha256').update(b).digest('hex');
const game=digest(readFileSync(site+'/'+file));
const base=await engine(file),{core_match:M,core_players:P,core_clock:K,core_ai:A}=base;
const {world_career:C,world_competitions:T,data_clubs:B,core_players:Q}=await engine();
const {core_ai:probe}=await engine(file,null,code=>{
 const read='const reading=clubReading(m,side,plan20);',key='return {planningGrid,landmark,';
 for(const marker of [read,key])assert.equal(code.split(marker).length,2);
 return code.replace(read,'const reading=m.observation49??clubReading(m,side,plan20);')
  .replace(key,'return {read49:(m,s)=>clubReading(m,s,positionPlan(m,s)),planningGrid,landmark,');
});
const source=readFileSync(process.argv[2]);
const start=Number(process.argv[3]||23901),amount=Number(process.argv[4]||4);
assert.ok(Number.isInteger(amount)&&amount>0&&amount<=16);
const output=r=>console.log(JSON.stringify(r));
output({game,node:process.versions.node,start,amount,archive:digest(source)});
function swap(m){
 const copy=structuredClone(m);
 for(let i=0;i<5;i++){
  const j=5*m.turn+i,p=M.active(copy,j),q=M.active(m,i+5*(1-m.turn));
  for(const key of ['power','aim','mass','stamina'])p[key]=q[key];
  copy.board[j].m=P.bodyMass(p);
 }
 return copy;
}
function play(m,read,ref){
 const copy=structuredClone(m),s=m.turn;
 copy.observation49=read;
 const trace={},a=probe.computerShot(copy,null,probe.defaultWeights,trace);
 if(ref)assert.deepEqual(a,ref);
 assert.equal(trace.sight,read.sight);assert.equal(trace.tactics,read.tactics);
 delete copy.observation49;
 const budget=trace.budget,n=trace.trials.length;
 if(a.skip21)return {budget,n,skip:true};
 const p=M.active(copy,a.slot);
 const release=[a.slot,a.angle,a.power];
 const seen=trace.trials.find(t=>t.slot===a.slot&&t.angle===a.intent.angle&&t.power===a.intent.power);
 const heading=Math.atan2(Math.sin(a.angle-a.intent.angle),Math.cos(a.angle-a.intent.angle));
 assert.ok(M.shoot(copy,a));
 while(copy.phase==='rolling')M.tick(copy);
 const row=copy.actions20.at(-1);
 assert.equal(row.s,s);
 return {budget,n,type:a.type,intent:[a.slot,a.intent.angle,a.intent.power],release,
  predicted:seen?.goal===s,attempt:!!row.attack,on:!!row.on,miss:!!row.miss,
  goal:copy.score[s]-m.score[s],own:copy.score[1-s]-m.score[1-s],
  xg:row.xg||0,angle:Math.abs(heading)*180/Math.PI,aim:p.aim};
}
function compare(m,a){
 const s=m.turn,changed=swap(m),limit=K.turnLimit(m);
 // Use the time on the clock at the decision, also for the alternative
 // players. A substitution after the turn started cannot change its length.
 const otherLimit=K.turnLimit(changed);
 changed.limit21=limit;
 assert.ok(m.clock.aim<limit);
 const own=probe.read49(m,s),other=probe.read49(changed,s);
 const out={count:m.count,side:s,read:[own,other],aimTime:m.clock.aim,limit,otherLimit};
 // Each row has identical physical conditions. Only the read differs within it.
 out.table=[[play(m,own,a),play(m,other)],[play(changed,own),play(changed,other)]];
 return out;
}
let header,fixture,games=0;
for(const line of gunzipSync(source).toString().trim().split('\n')){
 const r=JSON.parse(line);
 if(r.mode){
  assert.equal(r.game,game);
  header=r;
  if(r.first<start||r.first>=start+amount)continue;
  const w=r.exhibition?null:C.createWorld(null,r.first);
  fixture=([,l,h])=>r.exhibition?[l,h].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),r.first+7*i)):
   C.matchFor(w,T.fixture(w,0,l,h,'friendly','Niveau')).teams;
  continue;
 }
 if(r.seed<start||r.seed>=start+amount)continue;
 const mode=header.exhibition?'los':'loopbaan';
 const pair=fixture(header.cases.find(x=>x[0]===r.name));
 // Select one of the four starts by seed alone. Opposite order in career.
 const k=(r.seed-23901)%4^(header.exhibition?0:3);
 const g=r.results.find(t=>t.side===k>>1&&t.first===(k&1));
 const m=M.createMatch(pair[g.side],pair[1-g.side],{seed:r.seed,perHalf:20,first:g.first^g.side});
 M.setupCoaches(m,[]);m.coaches17=[true,true];
 const turns=[],motion=createHash('sha256');
 let index=0;
 while(m.phase!=='done'){
  assert.ok(m.count<500);
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const s=m.turn,count=m.count;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  M.autoSub(m,s);
  const trace={},a=A.computerShot(m,null,A.defaultWeights,trace),turn=meting(base,m,a,trace);
  let paired;
  if(!m.kick){paired=compare(m,a);turns.push(paired)}
  assert.ok(M.shoot(m,a));
  if(!turn)continue;
  while(m.phase==='rolling')M.tick(m);
  const d=turn(m);
  // Compare the archival representation. JSON writes −0 as 0.
  assert.deepEqual(JSON.parse(JSON.stringify(d)),g.detail[index++]);
  if(paired?.table){
   const b=paired.table[0][0];
   assert.equal(d.both,b.goal-b.own);assert.equal(d.xg,b.xg);
  }
  motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
 }
 assert.equal(index,g.detail.length);assert.equal(motion.digest('hex'),g.motion);
 output({mode,name:r.name,seed:r.seed,side:g.side,first:g.first,score:g.score,motion:g.motion,turns});
 games++;
}
assert.equal(games,12*amount);
