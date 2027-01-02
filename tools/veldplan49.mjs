// Anders dan veldlezen49 wordt hier geen zoekactie uitgevoerd. Volg de
// gearchiveerde opdrachten en meet het plan op het beslismoment, vóór de
// actuele zet en zonder latere informatie uit de partij in het plan.
import {engine} from '../tests/bundle.mjs';
import {strict as assert} from 'node:assert';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
const {data_clubs:B,core_players:Q,world_career:C,world_competitions:T}=await engine();
const {core_clock:K,core_match:M,core_players:P,core_execution:E,core_strategy:S}=await engine('world/game-round.js');
const digest=b=>createHash('sha256').update(b).digest('hex');
const read=f=>(f.endsWith('.gz')?unpack(file(f)):file(f)).toString().trim().split('\n').map(l=>JSON.parse(l));
const [meta,...observed]=read(process.argv[3]),matches=new Map(observed.map(g=>[g.motion,g]));
assert.equal(meta.archive,digest(file(process.argv[2])));
assert.equal(meta.game,digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-round.js')));
assert.equal(matches.size,48);
assert.equal(observed.length,48);
const report=new Map(),totals={boards:0,late:0,otherLimit:0,changedMode:0,changedPressure:0,changedOpposition:0,
 released:0,skips:0,originalSkips:0};
let head,w;
function plan(m,s){
 const p=S.gamePlan(m,s),q=S.gamePlan(m,1-s);
 const gap=S.fieldStrength(m,s)-S.fieldStrength(m,1-s);
 const {management,adapt,attack,defence}=p.skills;
 const coach=.42*management+.18*adapt+.40*(p.pressure>0?attack:defence);
 let players=0,count=0;
 for(let i=5*s;i<5*s+5;i++){
  const h=M.active(m,i);
  if(m.board[i].off21||h.out21||h.fit<=0)continue;
  players+=.8*P.precision12(h)+.2*P.insight(h);
  ++count;
 }
 return {gap,sight:count?players/count:p.field,tactics:.32*coach+.68*p.field,
  mode:p.mode,pressure:p.pressure,reply:q.pressure};
}
function verify(m,t){
 const s=m.turn,changed=structuredClone(m);
 assert.equal(t.side,s);assert.equal(t.count,m.count);assert.equal(t.limit,K.turnLimit(m));
 assert.equal(t.aimTime,m.clock.aim);assert.ok(t.aimTime<t.limit);
 for(let i=5*s;i<5*s+5;i++){
  const active=M.active(changed,i),from=M.active(m,(i+5)%10);
  Object.assign(active,{aim:from.aim,power:from.power,mass:from.mass,stamina:from.stamina});
  changed.board[i].m=P.bodyMass(active);
 }
 assert.equal(t.otherLimit,K.turnLimit(changed));
 changed.limit21=t.limit;
 assert.deepEqual(K.timing(m),K.timing(changed));
 assert.equal(E.pressure(m),E.pressure(changed));
 const {ticks,normal}=K.timing(m),study=Math.sqrt(Math.min(1,(m.clock.aim||ticks)/Math.max(1,normal)));
 const focus=m.ko||K.objective19(m,s).stake||m.context?.[s]?.importance>.6;
 const readings=[plan(m,s),plan(changed,s)];
 for(const [row,game] of [m,changed].entries()){
  const a=readings[row];
  assert.deepEqual(t.read[row],{sight:a.sight,tactics:a.tactics});
  for(const [column,trial] of t.table[row].entries()){
   const breadth=Math.max(0,(readings[column].tactics-42)/40);
   assert.equal(trial.budget,Math.round((18+breadth*(focus?38:30))*t.limit/1030*study));
   if(trial.skip){totals.skips++;continue}
   const [slot,angle,power]=trial.intent,player=M.active(game,slot);
   assert.equal(Math.floor(slot/5),s);
   assert.equal(trial.aim,player.aim);
   assert.ok(Math.abs(P.releaseAngle(player,angle)-angle)<1e-10);
   assert.ok(power>=E.minPower&&power<=1);
   const v=E.release(game,{slot,angle,power},player);
   // JSON bewaart -0 als 0.
   assert.deepEqual([slot,Object.is(v.angle,-0)?0:v.angle,v.power],trial.release);
   totals.released++;
  }
 }
 totals.boards++;
 totals.late+=+(t.otherLimit<=t.aimTime);
 totals.otherLimit+=+(t.otherLimit!==t.limit);
 for(const [name,k] of [['changedMode','mode'],['changedPressure','pressure'],['changedOpposition','reply']]){
  totals[name]+=+(readings[0][k]!==readings[1][k]);
 }
 return readings;
}
function include(m,name,side,t,readings){
 const [p,q]=readings,a=t.table[0][0],b=t.table[0][1],s=m.turn,gap=m.score[s]-m.score[1-s];
 const state=gap>0?'voor':gap<0?'achter':'gelijk';
 const team=name.split('–')[s^side];
 for(const group of ['alle',state,...(gap!==0&&K.progress(m)>.75?['laat '+state]:[])]){
  const key=[name,team,group].join(',');
  const r=report.get(key)||{n:0,gap:0,pressure:0,other:0,protect:0,balance:0,chase:0,plan:0,choice:0,
   attempts:0,on:0,goals:0,against:0,altAttempts:0,altOn:0,altGoals:0,altAgainst:0};
  r.n++;r.gap+=p.gap;r.pressure+=p.pressure;r.other+=q.pressure;
  r.protect+=+(p.mode==='Afsluiten');r.balance+=+(p.mode==='Balans houden');r.chase+=+(p.mode==='Druk zetten');
  r.plan+=+(p.mode!==q.mode);r.choice+=+(JSON.stringify(a.intent)!==JSON.stringify(b.intent));
  r.attempts+=a.attempt||0;r.on+=a.on||0;r.goals+=a.goal||0;r.against+=a.own||0;
  r.altAttempts+=b.attempt||0;r.altOn+=b.on||0;r.altGoals+=b.goal||0;r.altAgainst+=b.own||0;
  report.set(key,r);
 }
}
for(const r of read(process.argv[2])){
 if(r.mode){
  head=r;assert.equal(meta.game,r.game);
  if(!head.exhibition&&head.first<23905)w=C.createWorld(null,head.first);
  continue;
 }
 const mode=head.exhibition?'los':'loopbaan',seed=r.seed;
 if(seed>=23905)continue;
 const [,l,h]=head.cases.find(a=>a[0]===r.name);
 const pair=head.exhibition?[l,h].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),seed+7*i)):
  C.matchFor(w,T.fixture(w,0,l,h,'friendly','Niveau')).teams;
 const code=mode==='los'?seed-23901:23904-seed;
 const g=r.results.find(g=>2*g.side+g.first===code);
 const saved=matches.get(g.motion);
 assert.ok(saved&&matches.delete(g.motion));
 assert.deepEqual([saved.mode,saved.name,saved.seed,saved.side,saved.first],[mode,r.name,seed,g.side,g.first]);
 const m=M.createMatch(pair[g.side],pair[1-g.side],{seed,perHalf:20,first:g.side^g.first});
 M.setupCoaches(m,[]);m.coaches17=[true,true];
 let i=0,j=0;
 while(m.phase!=='done'){
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const s=m.turn,count=m.count;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  M.autoSub(m,s);
  const d=g.detail[i],skip=!d||d.count!==count,turn=m.kick?null:saved.turns[j++];
  if(turn)include(m,r.name,g.side,turn,verify(m,turn));
  if(skip){
   assert.ok(turn?.table[0][0].skip&&M.shoot(m,{skip21:true}));
   totals.originalSkips++;continue;
  }
  i++;
  assert.equal(d.side,s);assert.equal(d.kick,m.kick);
  const p=M.active(m,d.slot);
  assert.equal(p.fit,d.fit);assert.equal(p.aim,d.aim);
  const a=E.release(m,{slot:d.slot,angle:d.angle,power:d.power,type:d.type},p);
  assert.equal(a.power,d.given);
  assert.equal(Math.round((a.angle-d.angle)/P.angleIncrement(p))||0,d.steps);
  const initial=m.score.slice();
  assert.ok(M.shoot(m,a));
  while(m.phase==='rolling')M.tick(m);
  const row=m.actions20.at(-1),goal=m.score[s]-initial[s],against=m.score[1-s]-initial[1-s];
  assert.equal(row.xg,d.xg);assert.equal(goal-against,d.kick?0:d.both);
  if(turn){
   const b=turn.table[0][0];
   assert.deepEqual(b.intent,[d.slot,d.angle,d.power]);
   assert.deepEqual([b.goal,b.own,b.xg,b.attempt,b.on,b.miss],[goal,against,row.xg,!!row.attack,!!row.on,!!row.miss]);
  }
 }
 assert.equal(i,g.detail.length);assert.equal(j,saved.turns.length);
 assert.deepEqual(m.score.map((_,i)=>m.score[i^g.side]),g.score);
}
assert.equal(matches.size,0);
assert.deepEqual([totals.boards,totals.late,totals.originalSkips],[1532,6,1]);
assert.equal(totals.boards*4,totals.released+totals.skips);
console.error(JSON.stringify(totals));
console.log('duel,ploeg,situatie,beurten,krachtverschil,druk,druk_andere_kwaliteiten,afsluiten,balans,aanvallen,ander_plan_andere_kwaliteiten,andere_keuze_andere_lezing,pogingen,op_doel,voor,tegen,andere_lezing_pogingen,andere_lezing_op_doel,andere_lezing_voor,andere_lezing_tegen');
for(const [key,r] of [...report].sort()){
 assert.equal(r.n,r.protect+r.balance+r.chase);
 const mean=v=>(v/r.n).toFixed(3);
 console.log([key,r.n,mean(r.gap),mean(r.pressure),mean(r.other),r.protect,r.balance,r.chase,r.plan,r.choice,
  r.attempts,r.on,r.goals,r.against,r.altAttempts,r.altOn,r.altGoals,r.altAgainst].join(','));
}
