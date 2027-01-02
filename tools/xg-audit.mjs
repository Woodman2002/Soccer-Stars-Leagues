// Test only. Run after building. Outputs JSONL, one line per completed game.
// --reference compares the chance models on exactly the same pre-shot positions.
// --probes adds hypothetical inputs to frozen positions. They never enter the match.
import {readFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';

const {values:arg} = parseArgs({options:{
  seed:{type:'string', default:'538931'}, games:{type:'string', default:'15'},
  site:{type:'string',default:'dist/site'}, reference:{type:'string'},
  timing:{type:'boolean'}, study:{type:'boolean'}, boundary:{type:'boolean'}, standard:{type:'boolean'},
  probes:{type:'boolean'}, paired:{type:'boolean'}, validate:{type:'boolean'}, world:{type:'string'},
  fine:{type:'string'}, only:{type:'string'}, mirror:{type:'boolean'}
}});
const seed=Number(arg.seed), games=Number(arg.games);
assert(Number.isSafeInteger(seed) && Number.isSafeInteger(games) && games>0);
const target='world/game-worker.js';
const manifest=JSON.parse(readFileSync('src/bundles.json'))[target];
const hash=data=>createHash('sha256').update(data).digest('hex');
globalThis.self={};
async function load(path) {
  const code=readFileSync(path+'/'+target, 'utf8');
  // The reference ZIP for 2.47 predates the execution module. Never index
  // an unknown worker with a mismatching manifest.
  const map=hash(code)==='f87327a608e287efa6358c74546c372a2d3870a1203c258121471ec1fc3360cb'?
    manifest.filter(path=>path!=='core/execution.js'):manifest;
  assert.equal([...code.matchAll(/^const module\d+=/gm)].length,map.length,'Afwijkend werkpakket');
  const modules=map.map((name,i)=>JSON.stringify(name)+':module'+i);
  const source=code+'\nexport default {'+modules.join(',')+'};';
  const imported=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  return {...imported.default, hash:hash(code)};
}
const worker=await load(arg.site);
const ref=arg.reference ? await load(arg.reference) : worker;
const {'world/career.js':career,'core/match.js':M,'core/ai.js':AI,
       'core/chance.js':chance,'core/physics.js':P,'core/players.js':players,'core/execution.js':execution,
       'core/match-stats.js':stats,'core/random.js':random}=worker;
// Explore narrower legal powers on disagreements or at the power limit.
// No result or RNG state is touched by these diagnostic trials.
function study(board,s,a,p,result){
  if(!arg.study&&!arg.boundary)return {};
  // These optional diagnostics concern only the historical thresholds.
  if(result.samples)result=chance.estimate10(board,s,a,p);
  const boundary=arg.boundary && a.power>.985 && result.test23[4]>0 &&
    (result.test23[13]===0||result.test23[13]===2);
  if(!boundary&&(!arg.study||result.test23[13]!==1))return {};
  const pair=gap=>[-1,1].map(dir=>{
    const limit=a.power>.985?-1:a.power<.036?1:0;
    const power=a.power*(1+gap*(limit?limit*(dir===1?.5:1):dir));
    assert(power!==a.power&&power>=.035&&power<=1);
    const copy=P.cloneBoard(board);
    P.launch(copy,{slot:a.slot,angle:players.releaseAngle(p,a.angle),power},players.powerLimit(p));
    return +(P.settle(copy).goal===s);
  });
  if(boundary)return {edge:pair(.005),outer:result.test23[13]};
  const direction=pair(.015),inner=pair(.005);
  return {direction,inner};
}
const method=chance.estimateChance?'estimateChance':'estimate10';
const reference=ref['core/chance.js'].estimateChance??ref['core/chance.js'].estimate10;
const current=chance[method];
// Compare physical velocities, including launch rounding. The old model
// excluded the intended shot. Under the new model legal clipping can give
// that shot substantial mass without knowledge of the actual execution.
function validate(board,s,a,p,spread){
  const launch=P.launch,copy=P.cloneBoard(board),speed=players.powerLimit(p);
  const key=b=>[b[a.slot].vx,b[a.slot].vy].join(',');
  launch(copy,{...a,angle:players.releaseAngle(p,a.angle)},speed);
  const seen=new Set(execution?[]:[key(copy)]);
  P.launch=(b,sample,limit)=>{
    assert.notEqual(b,board);
    assert.equal(sample.slot,a.slot);
    assert.equal(limit,speed);
    assert(sample.power>=.035&&sample.power<=1);
    launch(b,sample,limit);
    assert(!seen.has(key(b)));
    seen.add(key(b));
  };
  try{
    const result=current(board,s,a,p,spread);
    if(execution){
      assert.ok(seen.size>0&&seen.size<=result.samples);
      assert.equal(result.test23[13],result.samples);
      assert.equal(result.test23[0]+result.test23[1]+result.test23[2],result.goals);
      assert.equal(result.xg,Math.round(1000*result.goals/result.samples));
      if(arg.mirror){
        P.launch=launch;
        const reflected=P.cloneBoard(board);
        for(const disc of reflected){disc.y=P.H-disc.y;disc.vy=-disc.vy}
        const mirror=current(reflected,s,{...a,angle:-a.angle},p,spread);
        assert.deepEqual([mirror.samples,mirror.goals,mirror.xg],[result.samples,result.goals,result.xg]);
      }
    }else assert.equal(seen.size-1,12+2*(result.test23.length-13));
    return result;
  }finally{P.launch=launch}
}
assert(!arg.validate||!arg.timing,'Measure timing and validate in separate runs');
assert(!arg.mirror||arg.validate,'--mirror vereist --validate');
const estimate=arg.validate ? validate : current;
// This independent integral is deliberately test-only. Sample every normal
// turn of a chosen batch, before knowing if it will be an attempt or a goal.
const fine=Number(arg.fine||0);
const only=arg.only==null?null:Number(arg.only);
assert(only==null||Number.isSafeInteger(only)&&only>=0&&only<games);
assert(!arg.fine||Number.isSafeInteger(fine)&&fine>1&&!arg.timing&&execution);
function halton(i,base){
  let value=0,place=1;
  while(i){place/=base;value+=place*(i%base);i=Math.floor(i/base)}
  return value;
}
const draws=Array.from({length:fine},(_,i)=>{
  const r=Math.sqrt(-2*Math.log(halton(i+1,2))),a=2*Math.PI*halton(i+1,3);
  return [r*Math.cos(a),r*Math.sin(a)];
});
function integral(board,side,a,p,sigma){
  const speed=players.powerLimit(p);
  let hits=0,half;
  for(let i=0;i<fine;i++){
    const [z,r]=draws[i],copy=P.cloneBoard(board);
    const power=Math.max(.035,Math.min(1,a.power+sigma.power*r));
    const angle=players.releaseAngle(p,a.angle+sigma.angle*z);
    P.launch(copy,{slot:a.slot,power,angle},speed);
    if(P.settle(copy,side).goal===side)hits++;
    if(i===Math.floor(fine/2)-1)half=hits;
  }
  return {fine,hits,half};
}
// Main-thread CPU time in microseconds. Alternate measurement order by game.
const cpu=()=>{const {user,system}=process.threadCpuUsage();return user+system};
function timed(fn,board,s,a,p,spread){
  const before=cpu(),result=fn(board,s,a,p,spread);
  return [result,cpu()-before];
}
const log=r=>console.log(JSON.stringify(r));

function analyse(report,expected) {
  const total=[0,0], rows=[];
  for(const [j,a] of report.actions.entries()){
    const data=report.extra23[j],s=a[1],x=a[7];
    total[s]+=x;
    if(data[4]&256){assert.equal(x,0);continue}
    const [same,one,two,wide,close,near,refined]=data[8];
    rows.push({s,x,y:+(a[9]===s),shot:+!!(a[8]&1),on:+!!(a[8]&2),own:+!!(a[8]&256),bank:+!!(a[8]&4),contact:data[5].length/3,
      pow:data[2],dist:Math.abs((s?0:P.W)-a[5]),angle:Math.abs(a[6]-P.H/2),cover:a[10],
      open:data[10],same,one,two,wide,close,...(near>2?{samples:near}:{near,refined})});
  }
  for(const s of [0,1]){
    assert.equal(total[s],expected[s][1]);
    assert.equal(report.rows.reduce((n,r)=>n+(r.s===s&&r.v.xg21||0),0),total[s]);
    assert.equal(rows.reduce((n,r)=>n+(r.s!==s?r.x:0),0),expected[1-s][1]);
  }
  return rows;
}
if(arg.world){
  // Use only trusted, local V8 checkpoints. Accept both a world and simulate.mjs format.
  const snapshot=deserialize(readFileSync(arg.world)),w=snapshot.w||snapshot;
  log({year:w.year,day:w.day,seed:w.seed,hash:snapshot.build,reader:worker.hash});
  for(const f of w.fixtures.filter(f=>f.sc)){
    if(!f.analysis21&&!f.packed23){log({id:f.id,missing:true});continue}
    const report=f.analysis21||stats.unpackReport23(f.packed23);
    log({id:f.id,score:f.sc,rows:analyse(report,f.expected)});
  }
  process.exitCode=0;
}else{
  log({seed,games,timing:!!arg.timing,standard:!!arg.standard,mirror:!!arg.mirror,boundary:!!arg.boundary,worker:worker.hash,reference:ref.hash,paired:!!arg.paired,study:!!arg.study,synthetic:!!arg.probes,validate:!!arg.validate});
  const teams=Object.values(career.createWorld('c0', seed).teams);
  const next=random.random(seed);
  for(let i=0;i<games;i++){
    const home=Math.floor(next()*teams.length);
    const away=(home+1+Math.floor(next()*(teams.length-1)))%teams.length;
    if(only!=null&&i!==only)continue;
    const perHalf=arg.standard?20:[6,10,16,20,25][i%5],level=arg.standard?null:[40,65,92,null][i%4];
    const game=()=>{
      const m=M.createMatch(teams[home],teams[away],{seed:random.hash(seed+'/'+i),perHalf,ko:!arg.standard&&i%7===0});
      m.recordReplays=!!arg.paired||!arg.boundary;
      return m;
    };
    const m=game(),original=arg.paired ? game() : null;
    const input=[],probes=[],noise=random.random(random.hash(seed+'/probes/'+i));
    chance[method]=(board,s,a,p,spread)=>{
      let result,old,timing;
      if(arg.timing){
        const first=i%2 ? reference : estimate,second=i%2 ? estimate : reference;
        const left=timed(first,board,s,a,p,spread),right=timed(second,board,s,a,p,spread);
        const [current,previous]=i%2 ? [right,left] : [left,right];
        result=current[0];old=previous[0].xg;
        timing={newUs:current[1],oldUs:previous[1]};
      }else{
        result=estimate(board,s,a,p,spread);
        old=reference===estimate ? result.xg : reference(board,s,a,p,spread).xg;
      }
      const [, , , , , , ,range,fit,precision,power,mass,speed]=result.test23;
      const check=fine?integral(board,s,a,p,spread):null;
      input.push({...study(board,s,a,p,result),...timing,...check,old,kind:a.type,range,fit,precision,power,mass,speed,spread});
      if(arg.probes){
        const alternatives=AI.candidates(m,board,s,level??m.teams[s].manager);
        // Legal geometric aims, without ranking them on any simulated result.
        for(const kind of ['doel','bal via band','combinatie','dubbele band','afwijking']){
          const action=kind==='afwijking' ? {...a,power:Math.max(.035,Math.min(1,a.power*(.91+.18*noise()))),
            angle:a.angle+(noise()<.5?-1:1)*players.angleIncrement(p)} : alternatives.find(v=>v.type===kind);
          if(!action)continue;
          const actor=M.active(m,action.slot),sigma=execution?.spread(actor,execution.pressure(m));
          const variant=estimate(board,s,action,actor,sigma),x=variant.xg;
          const old=reference===estimate ? x : reference(board,s,action,actor,sigma).xg;
          const copy=P.cloneBoard(board);
          const release=execution?execution.release(m,action,actor):action;
          P.launch(copy,{...release,angle:players.releaseAngle(actor,release.angle)},players.powerLimit(actor));
          probes.push({...study(board,s,action,actor,variant),kind,x,old,y:+(P.settle(copy).goal===s)});
        }
      }
      return result;
    };
    const levels=level ? [level,level] : null;
    AI.simulate(m,levels);
    assert.equal(m.phase,'done');
    const report=stats.report21(m);
    const rows=analyse(report,m.expected);
    assert.equal(rows.length,input.length);
    // The intent passed to the estimator deliberately contains no AI labels.
    const measured=m.actions20.filter(a=>a.origin&&!(a.detail23[4]&256));
    assert.equal(rows.length,measured.length);
    rows.forEach((v,j)=>Object.assign(v,input[j],{kind:input[j].kind??measured[j].kind}));
    const outcomes=({winner,score,seed,on,subs,stats,clock,series,goals,injuries21,shots20,board,teams})=>
      ({winner,score,seed,on,subs,stats,clock,series,goals,injuries21,board,teams,
        replays:(shots20||[]).map(({xg21,...shot})=>shot)});
    const digest=hash(JSON.stringify(outcomes(m)));
    let grades;
    if(arg.paired){
      // Intervention on xG only. All other code, decisions and inputs are identical.
      chance[method]=arg.reference ? reference : (...args)=>({...estimate(...args),xg:0});
      AI.simulate(original,levels);
      assert.deepEqual(outcomes(m),outcomes(original));
      if(!arg.reference)assert(original.expected.every(row=>row[1]===0));
      const prev=stats.report21(original);
      const old=analyse(prev,original.expected);
      if(arg.reference)assert.deepEqual(old.map(a=>a.x),rows.map(a=>a.old));
      const changed=report.rows.map(r=>{
        const before=prev.rows.find(other=>other.s===r.s&&other.i===r.i);
        return (r.grade??0)-(before.grade??0);
      });
      grades={players:changed.length,deltas:changed.filter(Boolean),
        star:report.rows.find(r=>r.motm)?.id!==prev.rows.find(r=>r.motm)?.id};
    }
    chance[method]=current;
    log({id:i,perHalf,level,score:m.score,home,away,digest,grades,rows,probes});
  }
}
