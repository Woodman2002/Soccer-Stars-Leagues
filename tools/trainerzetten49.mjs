// Bekijk opvallende duels uit trainer.jsonl en vast.jsonl met de actuele rondeworker.
// De waarnemingen blijven buiten de wedstrijd en de carrière.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';

const base='docs/meting-3.0',digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const [version,...rows]=file(base+'/trainer.jsonl','utf8').trim().split('\n').map(JSON.parse);
const {items}=JSON.parse(gunzipSync(file(base+'/veld/traineropeningen.json.gz')));
const {core_clock:K,core_ai:A,core_match:M,core_execution:E}=await engine('world/game-round.js');
const worker=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-round.js'))).digest('hex');
const teamKeys=['power','aim','mass','stamina'];
const opening=items.map(({seed,pair})=>{
 const games=rows.filter(r=>r.seed===seed);
 assert.equal(games.length,3);
 assert.ok(games.every(x=>x.control===digest(pair)));
 return {seed,pair,games};
});
assert.equal(opening.length,version.amount);
const gap=r=>r.score[0]-r.score[1];
const all=opening.flatMap(({seed,games,pair})=>games[0].results.map((r,index)=>({
 seed,pair,index,group:games.map(g=>g.results[index]),change:gap(games[2].results[index])-gap(r)
})));
const ordered=all.slice().sort((a,b)=>a.change-b.change);
// Eén volledige wereld én het eerste gelijke verschil en de uitersten.
// Bepaal de selectie vóór het bekijken van de afzonderlijke zetten.
const chosen=[...new Set([...all.slice(0,4),all.find(x=>!x.change),ordered[0],ordered.at(-1)])];
const columns=['half','count','club','elapsed','aim','left','limit','sight','plan','budget','trials','depth','risk','x','y','seenX','seenY','player','slot','type','intentAngle','intentPower','angle','power','fit','rush','attack','on','goal','against','ownGoal','counter','bank','miss','converted'];
function replay({pair,seed,index},managers,reference,levels,rosterSeed){
 const sides=structuredClone(pair),side=Math.floor(index/2),kickoff=index%2;
 // Switch only the five starters. Keep their genuine playing attributes,
 // the original bench, the coaches and the opposing squad unchanged.
 if(rosterSeed){
  const five=opening.find(q=>q.seed===rosterSeed).pair[0].roster.slice(0,5);
  sides[0].roster.splice(0,5,...structuredClone(five));
  const all=sides.flatMap(t=>t.roster.map(p=>p.id));
  assert.equal(new Set(all).size,all.length);
 }else for(const [j,t] of sides.entries()){
  for(const p of t.roster)for(const k of teamKeys)p[k]=levels?.[j]??70;
  if(levels){t.rating=levels[j];continue}
  t.rating=70;t.manager=managers[j];
  t.boss20.craft32=Object.fromEntries(Object.keys(t.staff20).map(k=>[k,t.manager]));
 }
 const m=M.createMatch(sides[side],sides[1-side],{seed,perHalf:20,first:kickoff});
 m.coaches17=[true,true];
 const order=[side,1-side];
 const board=digest(m.board.map(({x,y,r})=>[x,y,r]));
 const people=digest(order.map(s=>m.teams[s].roster.map(p=>[p.id,p.power,p.aim,p.mass,p.stamina,p.fit])));
 const plan=digest(order.map(s=>m.active21[s].points));
 assert.deepEqual(order.map(s=>m.teams[s].manager),managers);
 if(!levels&&!rosterSeed)assert.deepEqual(order.map(s=>m.teams[s].staff20.management),managers);
 const motion=createHash('sha256'),turns=[],skipped=[0,0];
 while(m.phase!=='done'){
  assert.ok(m.count<500);
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const s=m.turn,count=m.count;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  const club=Number(s!==side);
  M.autoSub(m,s);
  const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
  if(a.skip21){assert.ok(M.shoot(m,a));skipped[club]++;continue}
  const player=M.active(m,a.slot),ball=m.board[10],score=m.score.slice();
  const selected=trace.finalists?.find(q=>q.slot===a.slot&&q.angle===a.intent.angle&&q.power===a.intent.power);
  const row=[m.half,count,club,m.clock.elapsed,m.clock.aim,trace.left,K.turnLimit(m),trace.sight,trace.tactics,trace.budget,
   trace.trials.length,trace.depth,selected?.risk,ball.x,ball.y,...trace.observed[10],player.id,a.slot,a.type,
   a.intent.angle,a.intent.power,a.angle,a.power,player.fit,E.pressure(m)];
  // Houd de speler, het moment en de gekozen invoer gelijk. Verander de
  // trainers na het plannen en vóór loslaten zonder de echte stand te raken.
  const altered={...m,teams:m.teams.map(t=>{
   const level=t.manager<=50?85:15,skills=Object.fromEntries(Object.keys(t.staff20).map(k=>[k,level]));
   return {...t,manager:level,staff20:skills,boss20:{...t.boss20,craft32:skills}};
  })};
  for(const frozen of [true,false]){
   const check=x=>K.turnLimit(frozen?x:{...x,limit21:null});
   assert.equal(check(altered),check(m));
  }
  assert.deepEqual(E.release(altered,trace.chosen,player),a);
  assert.ok(M.shoot(m,a));
  while(m.phase==='rolling')M.tick(m);
  const action=m.actions20.at(-1);
  assert.equal(action.s,s);
  row.push(+!!action.attack,+!!action.on,m.score[s]-score[s],m.score[1-s]-score[1-s],+!!action.ownGoal22,
   +!!action.counter,+!!action.bank,+!!action.miss,+!!action.converted);
  assert.equal(row.length,columns.length);
  turns.push(row);
  motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
 }
 const result={seed,index,managers,levels,rosterSeed,side,kickoff,people,board,plan,score:order.map(s=>m.score[s]),motion:motion.digest('hex'),skipped,turns};
 if(reference){
  assert.deepEqual([side,kickoff,managers,people,board,plan,result.score,result.motion],
   [reference.side,reference.first^side,reference.trainer,reference.teams,reference.board49,reference.opening,reference.score,reference.motion]);
 }
 return result;
}
const args=process.argv.slice(2);
const players=args.includes('--spelers'),five=args.includes('--vijftal');
assert.ok(!(players&&five));
const sample=five?chosen.slice(0,4):chosen;
const options=sample.map(g=>g.seed+'-'+g.index);
for(const arg of args)assert.ok(['--spelers','--vijftal',...options].includes(arg),'Onbekende keuze '+arg);
const requested=args.filter(x=>!x.startsWith('--'));
const [fixed,...games]=file(base+'/vast.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(version.game,fixed.game);
function variants(trial){
 if(five){
  const managers=trial.pair.map(t=>t.manager);
  const records=opening.slice(0,2).map(({seed})=>replay(trial,managers,null,null,seed));
  assert.notEqual(records[0].people,records[1].people);
  return records;
 }
 if(players){
  const group=games.filter(g=>g.seed===trial.seed);
  assert.equal(group.length,3);
  assert.ok(group.every(g=>g.control===digest(trial.pair)));
  return group.map(g=>{
   const ref=g.results[trial.index];
   return replay(trial,ref.trainer,ref,ref.initial.map(q=>q[0]));
  });
 }
 // Laat de tegenstander dezelfde trainer houden bij de extra kopieën.
 const records=trial.group.map(ref=>replay(trial,ref.trainer,ref));
 for(const skill of [15,85])records.push(replay(trial,[skill,50]));
 return records;
}
const selected=sample.filter(t=>!requested.length||requested.includes(t.seed+'-'+t.index));
console.log(JSON.stringify({version:players?fixed:version,mode:five?'vijftal':players?'speler':'trainer',
 worker,columns,groups:selected.map(({seed,index})=>[seed,index])}));
for(const trial of selected){
 const records=variants(trial);
 for(const k of ['board','plan',players||five?'managers':'people'])assert.equal(new Set(records.map(r=>JSON.stringify(r[k]))).size,1);
 for(const r of records)console.log(JSON.stringify(r));
 console.error(trial.seed,trial.index,records.map(r=>r.score.join('-')).join(' '));
}
