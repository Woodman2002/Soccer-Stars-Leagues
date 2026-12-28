// Meet officiële wedstrijdwerkers uit uitgepakte Pages-ZIP's, vanuit de projectmap.
// git show f4699b8:src/bundles.json > old-bundles.json
// node tools/duelmeting.mjs --manifest old-bundles.json --control oud/site --site oud/site --version 2.47 --out oud.jsonl --jobs 3
// node tools/duelmeting.mjs --reference old-bundles.json --control oud/site --site nieuw/site --version 2.48 --out nieuw.jsonl --jobs 3
// --pairs 1 --only sterkte70-70,hand1 voor de rookproef. --resume voor een onderbroken reeks.
// Dezelfde twee elftallen en aftrapzijde per seed, elk eenmaal links en rechts.
// Schotkeuze en balbeweging zijn ongewijzigd. De kunstmatige hand is één aparte invoerroute.
import assert from 'node:assert/strict';
import {availableParallelism,cpus} from 'node:os';
import {createHash} from 'node:crypto';
import {readFileSync,appendFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';

const sha=s=>createHash('sha256').update(s).digest('hex');
const hashOld='f87327a608e287efa6358c74546c372a2d3870a1203c258121471ec1fc3360cb';
const cases=[
 ...[[70,70],[72,68],[75,65],[80,60],[85,55],[45,45],[60,60],[75,75],[90,90]]
  .map(([a,b])=>({name:'sterkte'+a+'-'+b,a,b,level:null})),
 ...[[0,0],[.5,.02],[1,.04],[2,.08],[4,.12]]
  .map(([angle,power])=>({name:'hand'+angle,a:70,b:70,angle,power,level:65})),
 ...[28,40,48,52,68,80,90,92]
  .map(level=>({name:'niveau'+level,a:70,b:70,angle:1,power:.04,level}))
];
const file='world/game-worker.js';
const actionColumns=['side','kick','xg1000','for','against','attempt','on','miss','bank','own','blocked',
 'cover','distance','speed','aimStep','fit','chosenPower','launchPower','searchUs','shootUs','prepareTicks','budgetTicks','actualAngleDelta','intentAngleDelta','type','half','turn'];
const fraction=v=>Math.round(v*1000)/1000;

async function engine(site,digest,map){
 globalThis.self??={};
 const code=readFileSync(resolve(site,file),'utf8');
 assert.equal(sha(code),digest,'De werkbundel is intussen veranderd');
 assert.equal([...code.matchAll(/^const module\d+=/gm)].length,map.length,'Verkeerde bundelvolgorde');
 const expose=map.map((id,i)=>JSON.stringify(id)+':module'+i);
 const source=code+'\nexport default {'+expose.join(',')+'};';
 const m=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
 return {M:m['core/match.js'],A:m['core/ai.js'],U:m['core/players.js'],K:m['core/clock.js'],
  P:m['core/physics.js'],X:m['core/random.js'],clubs:m['data/clubs.js'].clubs};
}

// The previous controller aims, then a separate input device perturbs direction
// and relative pull independently. A real user is NOT sampled. No game RNG calls.
function handInput(control,m,c,seed,attempt){
 const a=control.A.chooseShot(m,65);
 if(a.skip21)return a;
 const r=control.X.random(control.X.hash('hand/'+seed+'/'+attempt));
 const z=Math.sqrt(-2*Math.log(1-r())),phase=r()*2*Math.PI;
 const angle=a.angle+c.angle*z*Math.cos(phase)*Math.PI/180;
 const power=Math.min(1,Math.max(.035,a.power*(1+c.power*z*Math.sin(phase))));
 return {slot:a.slot,angle,power,probeAim:{angle:a.angle,power:a.power}};
}
function pair(game,control,c,seed,verify){
 const {M,K,A,P,U}=game;
 const rng=control.X.random(control.X.hash('clubs/'+seed)),n=control.clubs.length;
 const a=Math.floor(rng()*n),b=(a+1+Math.floor(rng()*(n-1)))%n;
 const teams=[a,b].map((id,i)=>control.U.teamFrom({...control.clubs[id],rating:i?c.b:c.a},seed+i*7));
 const original=sha(JSON.stringify(teams));
 const games=[];
 for(const side of [0,1]){
  const m=M.createMatch(teams[side],teams[1-side],{seed,perHalf:20});
  assert.equal(P.HZ,120);assert.equal(m.clock.regular,240*P.HZ);
  M.setupCoaches(m,[]);
  const before=verify?structuredClone(m):null;
  m.coaches17=[true,true];
  const shots=[],skips=[],limits=[];
  const total=[0,0],goals=[0,0];
  let attempt=0;
  while(m.phase!=='done'){
   assert(m.count<500);
   if(m.phase==='break'){
    M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);
    continue;
   }
   assert.equal(m.phase,'aim');
   const s=m.turn,count=m.count,toward=s===side,synthetic=toward&&c.level!==null;
   const prepare=Math.max(0,K.preparation(m)-m.clock.aim);
   const budget=Math.min(K.turnLimit(m)-m.clock.aim,K.boundary(m)-m.clock.elapsed);
   M.advanceAim(m,prepare);
   if(m.phase!=='aim'||s!==m.turn||count!==m.count){
    limits.push([+!toward,prepare,budget]);continue;
   }
   const start=performance.now();
   M.autoSub(m,s);
   const a=synthetic?handInput(control,m,c,seed,attempt++):(A.computerShot??A.chooseShot)(m,c.level);
   const search=Math.round(1000*(performance.now()-start));
   if(a.skip21){
    assert(M.shoot(m,a));skips.push([+!toward,search,prepare,budget]);continue;
   }
   const kick=+m.kick,p=M.active(m,a.slot);
   const speed=fraction(U.powerLimit(p)),step=fraction(U.angleIncrement(p)*180/Math.PI),fit=fraction(p.fit);
   const distance=fraction(Math.hypot(m.board[10].x-(s?0:P.W),m.board[10].y-P.H/2));
   const score=m.score.slice(),actions=m.actions20?.length||0;
   const aimed=a.intent??a.probeAim??a;
   const delta=x=>fraction(Math.atan2(Math.sin(x),Math.cos(x))*180/Math.PI);
   const released=delta(U.releaseAngle(p,a.angle)-U.releaseAngle(p,aimed.angle));
   // Do not pass diagnostics to the match or the chance model.
   const input=synthetic?{slot:a.slot,angle:a.angle,power:a.power}:a;
   const fire=performance.now();
   assert(M.shoot(m,input));
   const shoot=Math.round(1000*(performance.now()-fire));
   // Freeze the pre-motion estimate. The real outcome below comes from tick and the scoreboard.
   const xg=m.tracking?.xg10;
   if(kick)assert(xg==null);else assert(Number.isInteger(xg)&&xg>=0&&xg<=1000);
   while(m.phase==='rolling')M.tick(m);
   assert.equal(m.actions20.length,actions+1);
   const row=m.actions20.at(-1),goal=m.score[s]-score[s],against=m.score[1-s]-score[1-s];
   assert.equal(row.xg,xg??0);assert.equal(row.s,s);
   assert.equal(row.goal,goal?s:against?1-s:-1);
   goals[s]+=goal;goals[1-s]+=against;total[s]+=row.xg;
   shots.push([+!toward,kick,row.xg,goal,against,+row.attack,+row.on,+row.miss,+row.bank,+row.ownGoal22,+(row.stop!=null),
    row.cover,distance,speed,step,fit,fraction(aimed.power),fraction(a.power),search,shoot,prepare,budget,released,delta(a.angle-aimed.angle),a.type??'hand',row.h,count]);
  }
  assert.deepEqual(m.score,goals);
  assert.deepEqual(m.expected.map(x=>x[1]),total);
  if(before){
   A.simulate(before);
   assert.deepEqual(m,before,'Afwijking van de gewone AI-simulatie');
  }
  games.push({side,first:m.first,score:[m.score[side],m.score[1-side]],turns:m.count,
   stats:[m.stats[side],m.stats[1-side]],shots,skips,limits});
 }
 assert.equal(sha(JSON.stringify(teams)),original);
 return {row:c.name,seed,original,quality:teams.map(control.U.quality),clubs:teams.map(t=>t.id),games,verify};
}
if(!isMainThread){
 const {site,control,meta}=workerData;
 const active=await engine(site,meta.worker,meta.manifest);
 const old=meta.worker===hashOld?active:await engine(control,hashOld,meta.controlMap);
 parentPort.on('message',job=>{
  const c=cases.find(x=>x.name===job.row);
  try{parentPort.postMessage(pair(active,old,c,job.seed,job.verify))}
  catch(e){throw Error(job.row+' seed '+job.seed+' '+e.message+' '+e.stack?.split('\n').slice(1,4).join(' ').slice(0,600))}
 });
}else{
 const {values:v}=parseArgs({options:{
  control:{type:'string'},site:{type:'string',default:'dist/site'},version:{type:'string'},out:{type:'string'},
  jobs:{type:'string',default:'1'},pairs:{type:'string',default:'150'},first:{type:'string',default:'24820001'},
  manifest:{type:'string',default:'src/bundles.json'},reference:{type:'string'},resume:{type:'boolean'},only:{type:'string'}
 }});
 const first=Number(v.first),pairs=Number(v.pairs),jobs=Number(v.jobs);
 assert(v.control&&v.out&&v.version,'Geef --control, --out, --version');
 assert([first,pairs,jobs].every(x=>Number.isSafeInteger(x)&&x>0)&&first+pairs<2**32&&jobs<=availableParallelism());
 const selected=v.only?v.only.split(','):cases.map(c=>c.name);
 const series=cases.filter(x=>selected.includes(x.name));
 assert(selected.length&&series.length===selected.length,'Onbekende of dubbele reeks');
 const site=resolve(v.site),control=resolve(v.control);
 const source=readFileSync(resolve(site,file)),old=readFileSync(resolve(control,file));
 assert.equal(sha(old),hashOld,'Gebruik de oorspronkelijke 2.47 Pages-ZIP');
 const manifest=JSON.parse(readFileSync(v.manifest))[file];
 const controlMap=v.reference?JSON.parse(readFileSync(v.reference))[file]:manifest;
 const meta={version:v.version,worker:sha(source),reference:hashOld,manifest,controlMap,
  script:sha(readFileSync(new URL(import.meta.url))),series,first,pairs,actionColumns,
  seconds:240,hz:120,jobs,refresh:35,node:process.version,cpu:cpus()[0]?.model};
 const done=new Set(),key=x=>x.row+'/'+x.seed;
 if(v.resume){
  const body=readFileSync(v.out,'utf8');
  assert(body.endsWith('\n'),'Bewaar de beschadigde regel apart en hervat vanaf het laatste complete seedpaar');
  const [stamp,...rows]=body.trimEnd().split('\n').map(s=>JSON.parse(s));
  assert.deepEqual(stamp.meta,meta,'Andere meetreeks of spelversie');
  for(const x of rows)if(x.games){
   assert(!done.has(key(x))&&x.games.length===2);done.add(key(x));
  }
 }else writeFileSync(v.out,JSON.stringify({meta})+'\n',{flag:'wx'});
 const todo=[];
 for(const c of series)for(let seed=first;seed<first+pairs;seed++){
  const task={row:c.name,seed,verify:c.level===null&&seed===first};
  if(!done.has(key(task)))todo.push(task);
 }
 assert.equal(done.size+todo.length,pairs*series.length);
 const start=Date.now(),total=todo.length;
 const log=info=>appendFileSync(v.out,JSON.stringify(info)+'\n');
 console.error('Start',new Date(start).toISOString(),meta.version,meta.worker,jobs,'werkdraden',2*total,'duels');
 if(total){
  const tasks=Array.from({length:Math.min(jobs,total)},()=>new Promise((resolve,reject)=>{
   // Renew long-running JS isolates between complete seed pairs. Nothing inside
   // a match is changed or dropped. A worker receives the exact same site hash.
   let w,age=0;
   function run(){
    if(!todo.length){w.terminate().then(resolve,reject);return}
    if(age>=meta.refresh){w.terminate().then(spawn,reject);return}
    age++;
    w.postMessage(todo.shift());
   }
   function spawn(){
    if(!todo.length){resolve();return}
    w=new Worker(new URL(import.meta.url),{workerData:{site,control,meta}});
    age=0;
    w.on('error',reject);w.on('message',x=>{
     log(x);done.add(key(x));
     if(done.size%pairs===0)console.error(done.size*2,'duels gereed na',((Date.now()-start)/1000).toFixed(1),'s');
     run();
    });run();
   }
   spawn();
  }));
  await Promise.all(tasks);
  log({end:new Date().toISOString(),start:new Date(start).toISOString(),count:2*total,elapsed:Date.now()-start});
 }
}
