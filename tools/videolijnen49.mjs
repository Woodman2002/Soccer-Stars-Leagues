// Meet één wijziging in een tijdelijke kopie van de rondeworker.
// De standaardmotor, publieke bundels en spelbestanden blijven ongemoeid.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='docs/meting-3.0/veld/video',site=process.env.SSL_SITE||'dist/site';
const [first,amount]=process.argv.slice(2).map(Number);
assert.ok(Number.isInteger(first)&&Number.isInteger(amount)&&first>=23909&&amount>0&&first+amount<=23933);
const hash=x=>createHash('sha256').update(x).digest('hex');
const file='world/game-round.js',game=hash(readFileSync(site+'/'+file));
const {data_clubs:B,core_players:Q}=await engine();
const standard=await engine(file);
const source='n=Math.min(Math.round(cap*read**rank),hi-lo+1)';
const replacement='n=Math.min(Math.max(deep&&rank===0?3:0,Math.round(cap*read**rank)),hi-lo+1)';
const trial=await engine(file,null,code=>{
 assert.equal(code.split(source).length,2);
 return code.replace(source,replacement);
});
const list=['Oostende–Boavista','Helmond–Roeselare','MVV–Eindhoven','Roda–TOP','Charleroi–Sint-Truiden','Barcelona–Roeselare'];
const starts=[];
for(const begin of [23901,23917]){
 const [meta,...rows]=gunzipSync(readFileSync(dir+'/duels-'+begin+'.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s));
 assert.equal(meta.engines[1],game);
 for(const row of rows){
  if(row.seed<first||row.seed>=first+amount||!list.includes(row.name))continue;
  const [,l,r]=meta.list.find(([label])=>label===row.name);
  const pair=[l,r].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),row.seed+7*i));
  assert.equal(hash(JSON.stringify(pair)),row.teams);
  starts.push({row,pair});
 }
}
assert.equal(starts.length,amount*list.length);
console.log(JSON.stringify({first,amount,game,source,replacement,worker:hash(readFileSync(site+'/world/game-worker.js')),node:process.versions.node}));
function play(bundle,initial){
 const m=structuredClone(initial);
 const start=process.cpuUsage();
 bundle.core_ai.simulate(m);
 const use=process.cpuUsage(start);
 assert.equal(m.phase,'done');
 const sum=k=>m.stats[0][k]+m.stats[1][k];
 return {us:use.user+use.system,score:m.score,shots:sum(0),contact:sum(1),attempts:sum(2),on:sum(3),
  big:m.actions20.filter(a=>a.xg>=400).length,xg:m.expected.map(x=>x[1]),motion:hash(JSON.stringify(m.actions20))};
}
// De twee motoren draaien om en om als eerste. Gebruik één proefpartij
// per motor om het inlezen van de modules buiten de meting te houden.
const M=standard.core_match;
// Controleer afzonderlijk de keuzes vanaf precies dezelfde borden.
// Gebruik per startwaarde één vaste combinatie van kant en aftrap, met
// alle vier combinaties per viertal. De gewone partij bepaalt het vervolg.
function decisions(initial){
 const m=structuredClone(initial),K=standard.core_clock,V=standard.core_chance,E=standard.core_execution;
 m.coaches17=[true,true];
 const stats={turns:0,tests:0,extra:0,fewer:0,different:0,good:0,alternative:0,
              gained:0,lost:0,xg:0,otherXg:0,noBall:0,otherNoBall:0,goal:0,otherGoal:0};
 const same=(a,b)=>a?.skip21===b?.skip21&&a?.angle===b?.angle&&a?.power===b?.power&&a?.slot===b?.slot;
 while(m.phase!=='done'){
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const {turn:s,count,kick}=m;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  M.autoSub(m,s);
  const a={},b={},agent=standard.core_ai,probe=trial.core_ai;
  const cmd=agent.computerShot(m,null,agent.defaultWeights,a);
  const move=probe.computerShot(m,null,probe.defaultWeights,b);
  for(const key of ['observed','budget','sight','tactics','grid','localGrid','study','plan'])assert.deepEqual(a[key],b[key]);
  if(kick)assert.ok(same(cmd,move));
  if(!kick&&!move.skip21){
   const p=M.active(m,move.slot),step=standard.core_players.angleIncrement(p);
   assert.ok(Math.abs(move.intent.angle/step-Math.round(move.intent.angle/step))<1e-8);
   assert.ok(move.intent.power>=E.minPower&&move.intent.power<=1);
  }
  if(!kick){
   stats.turns++;stats.tests+=a.trials.length;
   stats.extra+=b.trials.length-a.trials.length;
   stats.fewer+=Number(a.trials.length>b.trials.length);
   stats.different+=Number(!same(cmd.intent,move.intent));
   const estimate=action=>{
    if(action.skip21)return 0;
    const p=M.active(m,action.slot);
    return V.estimateChance(m.board,s,action.intent,p,E.spread(p,E.pressure(m))).xg;
   };
   const x=estimate(cmd),y=same(cmd.intent,move.intent)?x:estimate(move);
   stats.xg+=x;stats.otherXg+=y;
   stats.good+=Number(x>=400);stats.alternative+=Number(y>=400);
   stats.gained+=Number(y>=400&&x<400);stats.lost+=Number(y<400&&x>=400);
   if(!move.skip21){
    const copy=structuredClone(m);
    assert.ok(M.shoot(copy,move));
    while(copy.phase==='rolling')M.tick(copy);
    const line=copy.actions20.at(-1);
    assert.equal(y,line.xg);
    stats.otherNoBall+=Number(line.miss);stats.otherGoal+=Number(line.goal===s);
   }
  }
  assert.ok(M.shoot(m,cmd));
  while(m.phase==='rolling')M.tick(m);
  if(!kick&&!cmd.skip21){
   const line=m.actions20.at(-1);
   stats.noBall+=Number(line.miss);stats.goal+=Number(line.goal===s);
  }
 }
 return {score:m.score,stats};
}
const choices=process.argv[4]==='keuzes';
const warm=M.createMatch(...starts[0].pair,{seed:first,perHalf:20,first:0});
M.setupCoaches(warm,[]);
if(!choices){play(standard,warm);play(trial,warm)}
for(const {row:{seed,name,results},pair} of starts){
 for(const saved of results){
  const {side,first:kick}=saved;
  if(choices&&side*2+kick!==(seed-first)%4)continue;
  const initial=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:side^kick});
  M.setupCoaches(initial,[]);
  assert.equal(initial.clock.regular,240*standard.core_physics.HZ);
  assert.equal(hash(JSON.stringify(initial.board)),saved.opening);
  if(choices){
   const {score,stats}=decisions(initial);
   assert.deepEqual(saved.score,[score[side],score[1-side]]);
   console.log(JSON.stringify({name,seed,side,first:kick,...stats}));
   continue;
  }
  const flip=Boolean((seed+side+kick)%2);
  const [a,b]=(flip?[trial,standard]:[standard,trial]).map(bundle=>play(bundle,initial));
  const [base,changed]=flip?[b,a]:[a,b];
  for(const entry of [base,changed]){
   if(side){entry.score.reverse();entry.xg.reverse()}
  }
  assert.deepEqual(base.score,saved.score);
  assert.deepEqual(base.xg,saved.rows.map(r=>r.xg));
  assert.equal(base.shots,saved.rows[0].shots+saved.rows[1].shots);
  console.log(JSON.stringify({seed,name,side,first:kick,base,changed}));
 }
}
