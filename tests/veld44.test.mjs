import {engine} from './bundle.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:K,world_deals:D,world_finance:F,world_recruitment:R,core_clock:Clock,
 core_match:M,core_players:P,core_ai:A,core_strategy:S}=await engine();
const sample=C.createWorld(null,23901);
test('Vrije trainer heeft geen beslisrol, ook de navigatieclub voert eigen beleid',()=>{
 const w=structuredClone(sample),t=w.teams[w.club],withJob=C.createWorld('c0',23901);
 assert.equal(Object.values(w.teams).filter(t=>D.controls42(w,t.id)).length,0);
 assert.equal(Object.values(withJob.teams).filter(t=>D.controls42(withJob,t.id)).length,1);
 assert.ok(D.controls42(withJob,'c0'));
 const observe=()=>[F.budgetForecast(w,t),R.registration43(w,t),D.retention20(w,t,t.roster[0])];
 const before=observe();
 w.club='c0';
 assert.deepEqual(observe(),before);
 console.log('Vrij',t.name,t.boss20.name,'PSV',w.teams.c0.boss20.name,'in loondienst',withJob.teams.c0.boss20.id);
});
test('Precisie bij gelijke tijd, kracht, veld en coach. Alleen de echte richtstap beïnvloedt de uitvoering',()=>{
 const w=structuredClone(sample);
 w.day=6;
 const f=K.fixture(w,6,'c0','c1','friendly','Voorbereiding');
 const source=C.matchFor(w,f),side=source.turn,slots=source.on[side];
 const records=[];
 for(const aim of [40,65,90]){
  const m=structuredClone(source);
  for(const id of slots)m.teams[side].roster[id].aim=aim;
  m.limit21=960;
  const trace={},a=A.direct13(m,trace);
  assert.equal(Clock.turnLimit(m),960);
  const slot=side*5,p=M.active(m,slot);
  const err=Array.from({length:3600},(_,i)=>{const a=i*Math.PI/1800;return Math.abs(P.releaseAngle(p,a)-a)});
  const natural=slots.reduce((n,id)=>n+P.timeContribution(m.teams[side].roster[id]),0);
  const clone=structuredClone(m),shot={slot,power:1,angle:1.923};
  clone.score[side]=3;
  assert(M.shoot(m,shot)&&M.shoot(clone,shot));assert.deepEqual(m.board,clone.board);
  const b=m.board[slot];
  const speed=Math.hypot(b.vx,b.vy);
  records.push({aim,natural,sight:trace.sight,level:trace.tactics,budget:trace.budget,trials:trace.trials.length,
   act:[a.slot,a.angle,a.power],grid:trace.grid,meanDegree:err.reduce((a,b)=>a+b)/3600*180/Math.PI,speed});
 }
 console.log('precisie',JSON.stringify(records));
 const [l,h]=[records[0],records[2]];
 assert(l.meanDegree>h.meanDegree&&l.sight<h.sight&&l.level<h.level&&l.grid>h.grid&&l.budget<h.budget);
 assert(Math.abs(l.speed-h.speed)<1e-8&&l.natural<h.natural);
});
test('Bij vier spelers tellen medische oorzaken en schorsingen afzonderlijk. Geen privéstatistiek of fictief schot',()=>{
 for(const [name,day] of [['FC Dordrecht',51],['Roeselare',118],['Lommel',27]]){
  const w=structuredClone(sample),t=Object.values(w.teams).find(t=>t.name.includes(name));
  assert(t,name);w.day=day;
  const type=day===51?'cup':'league';
  const f=K.fixture(w,day,t.id,'c0',type,type==='cup'?t.country:t.country+'/'+t.division,1);
  t.roster.slice(4).forEach((p,i)=>{p[i%2?'suspended20':'injuredUntil']=day+1});
  const first=t.roster.map(p=>[p.id,p.fit,p.life20?.min,p.suspended20]);
  const m=C.matchFor(w,f);assert.equal(m.forfeit14.available[0],4);
  const v=structuredClone(w);v.teams[t.id].roster[4].injuredUntil=day;
  assert.equal(C.matchFor(v,f).phase,'aim');
  C.commitMatch(w,f,m.score,m.winner,m);
  const cash=w.teams.c0.cash;
  assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
  assert.equal(w.teams.c0.cash,cash);
  assert.deepEqual(f.sc,[0,3]);assert(!f.expected&&!f.stats&&!f.goals&&!f.attendance);
  assert.deepEqual(t.roster.map(p=>[p.id,p.fit,p.life20?.min,p.suspended20]),first);
 }
});
