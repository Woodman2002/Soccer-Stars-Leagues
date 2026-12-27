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

test('Europees enkel en dubbel verstek. Voetbal, prijzengeld en coëfficiënt zonder dubbele boeking',()=>{
 for(const both of [false,true]){
  const w=structuredClone(sample),s=w.teams.c0,t=w.teams.c34;
  w.day=51;w.year=2;
  for(const a of both?[s,t]:[s])for(const p of a.roster.slice(4))p.suspended20=52;
  w.euroGroups=[[[s.id,t.id]],[],[]];
  const f=K.fixture(w,w.day,s.id,t.id,'euro','0',0);
  const old=[s,t].map(a=>a.cash);
  const report=()=>[s,t].flatMap(a=>a.roster.map(p=>[p.id,p.fit,p.life20?.min,p.life20?.gp,p.goals,p.suspended20]));
  const before=report();
  const m=C.matchFor(w,f);
  assert.equal(m.forfeit14.double,both);
  assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
  assert.deepEqual(report(),before);
  assert.deepEqual(f.sc,both?[0,0]:[0,3]);
  const expected=[4300,both?4300:4850];
  assert.deepEqual(f.prizes,expected);
  assert.ok(!f.stats&&!f.goals&&!f.gate&&!f.expected&&!f.changes&&!f.sales9);
  const co=K.europeContribution(w);
  assert.equal(co[s.country],2);assert.equal(co[t.country],both?2:4);
  const table=K.table([s.id,t.id],[f],w.teams);
  assert.equal(table.find(x=>x.id===t.id).pts,both?0:3);
  assert.equal(table.find(x=>x.id===s.id).pts,0);
  for(const [side,a] of [s,t].entries()){
   F.creditPrize(a,f,side);assert.equal(F.round9(a.cash-old[side]),expected[side]);
  }
  assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
  console.log({both,score:f.sc,prizes:f.prizes,points:[co[s.country],co[t.country]]});
 }
});

test('Oude tijdelijke invaller opent geen nieuwe inschrijving of nieuwe wedstrijd',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=17;t.roster.length=5;
 t.roster[4].coverSlot=0;
 const trial=JSON.parse(JSON.stringify(w));
 const club=trial.teams[t.id],f=K.fixture(trial,17,t.id,'c0','cup',t.country,0,true);
 const shortage=C.shortage14(trial,f);
 const g=K.registrationGap42(trial,club);
 console.log('Tijdelijke kracht',club.name,'tekort',g,'beschikbaar',shortage?.available?.[0]);
 assert.equal(g,1);
 assert.equal(shortage?.available[0],4);
 assert.equal(C.matchFor(trial,f).forfeit14.available[0],4);
 delete club.roster[4].coverSlot;
 assert.equal(K.registrationGap42(trial,club),0);
 assert.equal(C.shortage14(trial,f),null);
 assert.equal(C.matchFor(trial,f).phase,'aim');
});
