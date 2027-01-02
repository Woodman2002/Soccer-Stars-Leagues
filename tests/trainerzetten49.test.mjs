import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_execution:E}=await engine('world/game-round.js');
const opened=JSON.parse(gunzipSync(file('docs/meting-3.0/veld/traineropeningen.json.gz'))).items;
function fresh(seed,i,level){
 const [a,b]=structuredClone(opened.find(g=>g.seed===seed).pair);
 for(const t of [a,b]){
  t.manager=t===a?level:50;
  t.boss20.craft32=Object.fromEntries(Object.keys(t.staff20).map(k=>[k,t.manager]));
  t.rating=70;
  for(const p of t.roster)p.power=p.aim=p.mass=p.stamina=70;
 }
 const m=M.createMatch(...(i<2?[a,b]:[b,a]),{seed,first:i%2,perHalf:20});m.coaches17=[true,true];return m;
}
function prepare(m){
 M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
 M.autoSub(m,m.turn);
 const t={};
 const a=A.computerShot(m,null,A.defaultWeights,t);
 return {m,a,t,who:M.active(m,a.slot).name};
}
function play(m,a){
 const n=structuredClone(m);
 assert.ok(M.shoot(n,a));
 while(n.phase==='rolling')M.tick(n);
 return n;
}
const [header,...games]=gunzipSync(file('docs/meting-3.0/veld/trainerzetten.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
function testCoach(seed,index,count,expected){
 const branches=[15,85].map(level=>{
  const record=games.find(r=>r.seed===seed&&r.index===index&&r.managers[0]===level&&r.managers[1]===50);
  let m=fresh(seed,index,level);
  for(let n=0;n<count;n++){
   const {a}=prepare(m);
   m=play(m,a);
  }
  const picked=prepare(m),{a,t}=picked;
  // Link this independent match to the archived decision and its starting ball.
  const row=Object.fromEntries(header.columns.map((k,i)=>[k,record.turns[count][i]]));
  assert.deepEqual([m.count,m.clock.elapsed,m.clock.aim,m.board[10].x,m.board[10].y,t.sight,t.tactics,t.trials.length,
   t.chosen.slot,t.chosen.power,t.chosen.angle,a.power,a.angle],
   [row.count,row.elapsed,row.aim,row.x,row.y,row.sight,row.plan,row.trials,row.slot,row.intentPower,row.intentAngle,row.power,row.angle]);
  assert.equal(picked.who,expected.who);
  return picked;
 });
 const [one,two]=branches;
 const twin=b=>[b.m.board,b.m.clock,b.m.on,b.m.turn,b.m.score,b.m.teams.map(t=>t.roster.map(p=>[p.id,p.fit])),
  b.t.sight,b.t.observed,b.t.grid,b.t.localGrid,K.turnLimit(b.m)];
 assert.deepEqual(twin(one),twin(two));
 assert.ok(two.t.trials.length>one.t.trials.length&&two.t.tactics>one.t.tactics);
 assert.notDeepEqual(one.a.intent,two.a.intent);
 // Cross both coaches with both plans at the same instant.
 for(const b of branches){
  for(const other of branches){
   assert.deepEqual(E.release(other.m,b.t.chosen,M.active(other.m,b.a.slot)),b.a);
   const measured=m=>play({...m,recordReplays:true,measure23:true},b.a);
   const p=measured(b.m),q=measured(other.m);
   // The engine records the whole trajectory and the final board before
   // the managers can respond to a goal by changing their formations.
   assert.ok(p.lastShot.check23&&Number.isInteger(p.lastShot.digest23));
   assert.deepEqual([p.score,p.clock,p.lastShot.check23,p.lastShot.digest23],
    [q.score,q.clock,q.lastShot.check23,q.lastShot.digest23]);
   if(p.lastShot.valid&&b!==other){
    assert.notDeepEqual(p.active21,q.active21);
    assert.notDeepEqual(p.board,q.board);
   }else assert.deepEqual(p.board,q.board);
  }
 }
 const outcomes=branches.map(b=>play(b.m,b.a)),score=m=>m.score.join('-');
 assert.deepEqual(outcomes.map(score),expected.now);
 assert.deepEqual(branches.map(b=>score(play(b.m,b.a.intent))),expected.aim);
 if(expected.reply){
  const options=outcomes.map(prepare);
  assert.deepEqual(options.map(x=>x.who),expected.reply);
  // Transfer the released shot as well as the intended shot to the other
  // position. The natural reply may get a different fitness or aiming time.
  const transfer=(b,alternative)=>score(play(b.m,alternative.a));
  const exact=(b,alternative)=>score(play(b.m,alternative.a.intent));
  const matrix=fn=>options.map(b=>options.map(other=>fn(b,other)));
  assert.deepEqual(matrix(transfer),expected.released);
  assert.deepEqual(matrix(exact),expected.planned);
  if(expected.third){
   const third=options.map(b=>prepare(play(b.m,b.a)));
   assert.deepEqual(third.map(b=>score(play(b.m,b.a))),expected.third);
  }
 }
}
test('05-29 · Sander Willems, een zachtere pass geeft Joep de Jong de treffer niet meer',()=>{
 testCoach(23912,3,0,{who:'Sander Willems',aim:['0-0','0-0'],now:['0-0','0-0'],
  reply:['Joep de Jong','Noah de Haan'],released:[['1-0','0-0'],['0-0','0-0']],planned:[['0-0','0-0'],['0-0','0-0']],third:['1-0','0-1']});
});
test('05-29 · Koen Hendriks, de extra aanval geeft Joep Prins een doelpunt',()=>{
 testCoach(23904,2,1,{who:'Koen Hendriks',aim:['0-0','0-0'],now:['0-0','0-0'],
  reply:['Joep Prins','Joep Prins'],released:[['0-0','0-0'],['0-0','1-0']],planned:[['0-0','0-0'],['0-0','1-0']]});
});
test('05-29 · Noah Kuipers, uitvoering draait het resultaat van de keuze om',()=>{
 testCoach(23901,1,3,{who:'Noah Kuipers',aim:['0-0','1-0'],now:['1-0','0-0']});
});
test('05-29 · afzonderlijke wegen van spelersinzicht naar bedenktijd, zicht en planning',()=>{
 const m=fresh(23901,0,50);
 // The stable individual insight comes from the identifier. Use existing
 // identifiers from other starts, with every recorded playing attribute fixed.
 const ids=[...new Set(opened.flatMap(g=>g.pair.flatMap(t=>t.roster.map(p=>p.id))))];
 const by=id=>P.insight({id});
 const available=ids.filter(id=>!m.teams.some(t=>t.roster.some(p=>p.id===id))).sort((a,b)=>by(a)-by(b));
 const players=n=>n.on[0].map(i=>n.teams[0].roster[i]);
 const input={slot:0,angle:.12,power:.83};
 const views=[available.slice(0,5),available.slice(-5)].map(names=>{
  const v=structuredClone(m);
  players(v).forEach((p,i)=>{p.id=names[i]});
  const sight=players(v).reduce((s,p)=>s+.8*P.precision12(p)+.2*P.insight(p),0)/5;
  const time=K.fieldTicks(players(v));
  assert.equal(K.turnLimit(v),time);
  // Fixed release instant and full attention, no extra time pressure.
  M.advanceAim(v,500);
  assert.equal(E.pressure(v),0);
  const a=E.release(v,input,M.active(v,0));
  const t={};A.computerShot(v,null,A.defaultWeights,t);
  assert.ok(Math.abs(t.sight-sight)<1e-8);
  const balanced={...v,limit21:K.turnLimit(m)},frozen={};
  A.computerShot(balanced,null,A.defaultWeights,frozen);
  assert.equal(t.sight,frozen.sight);
  assert.equal(t.tactics,frozen.tactics);
  assert.equal(t.study,frozen.study);
  const result={ids:names.map(by),time,sight,plan:t.tactics,normal:t.budget,sameTime:frozen.budget};
  console.log('05-29',JSON.stringify(result));
  return {...result,release:a,board:play(v,a).board};
 });
 const [weak,strong]=views;
 assert.ok(weak.time<strong.time&&weak.sight<strong.sight&&weak.plan<strong.plan);
 assert.ok(weak.normal<strong.normal&&strong.normal-weak.normal>strong.sameTime-weak.sameTime);
 assert.deepEqual(weak.release,strong.release);
 assert.deepEqual(weak.board,strong.board);
});
