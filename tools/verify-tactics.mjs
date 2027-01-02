// node tools/verify-tactics.mjs [output directory] [sample repetitions] [built site] [matrix|walls] [seconds per half] [--legacy42].
// Full physical matches, no changes to the worker or in-game RNG. Repetitions are per scenario.
import {readFileSync,writeFileSync,mkdirSync,appendFileSync,unlinkSync,mkdtempSync,rmdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';

// Select the old attribution explicitly for a pre-change worker. Never infer
// the expected rule from the scorer reported by the implementation under test.
const args=process.argv.slice(2),legacy=args.at(-1)==='--legacy42';
if(legacy)args.pop();
const [out='dist/tactics',count='24',site='dist/site',mode='matrix',seconds]=args;
const fixed={30:6,60:10,90:16,120:20,150:25}[seconds];
assert(seconds==null||Number.isInteger(fixed));
const n=Number(count);
assert(Number.isSafeInteger(n)&&n>0&&['matrix','walls'].includes(mode));
const name='world/game-worker.js';
const map=JSON.parse(readFileSync('src/bundles.json'))[name];
const dir=mkdtempSync('dist/tactics-'),file=dir+'/load.mjs';
globalThis.self={};
const source=readFileSync(site+'/'+name,'utf8');
const aliases=map.map((id,i)=>'module'+i+' as '+id.split('.')[0].replace(/[/-]/g,'_'));
writeFileSync(file,source+'\nexport {'+aliases.join(',')+'};\n');
let worker;
try{worker=await import(pathToFileURL(file))}
finally{unlinkSync(file);rmdirSync(dir)}
const {core_match:M,core_clock:C,core_players:players,core_formations:F,core_penalties:PK,
 core_match_stats:stats,core_physics:P,core_replay:R,core_ai:AI,data_clubs:{clubs}}=worker;
const sorted=clubs.filter(c=>!c.empty22).sort((a,b)=>a.rating-b.rating);
const teams=[sorted.at(-1),sorted[sorted.length>>1],sorted[0]];
const start=performance.now(),digest=createHash('sha256').update(source).digest('hex');
const wall=[.25,.375,.5,.625,.75].map(y=>[.04,y]);
const high=[.17,.33,.50,.67,.83].map(y=>[.45,y]);
assert(F.legal(wall)&&F.legal(high));
mkdirSync(out);
const films=[],groups={},goals=[],chosen={},tried={};
function add(map,key,amount=1){map[key]=(map[key]||0)+amount}
// Reconstruct every goal twice. Check the packed film using the game's verifier,
// then inspect impacts at the original 120 Hz, before momentum exchange.
function inspect(m,a,shot,event,scenario){
 const replay=R.replayFrames(R.load21({film21:R.pack21({shots20:[shot]})}).shots20[0]);
 assert.equal(replay.goal,event.side);
 const b=P.cloneBoard(shot.board),hits=[],wire=[],path=[],rails=[];
 let tick=0,result=-2;
 while(result===-2&&++tick<=1200){
  result=P.step(b,(kind,p,q)=>{
   const ball=p.side===-1?p:q?.side===-1?q:null;
   if(!ball){
    if(q)wire.push([tick,p.side*5+p.slot,q.side*5+q.slot]);
    return;
   }
   const data=[tick,Math.round(ball.x),Math.round(ball.y)];
   if(kind==='disc'){
    const disc=p===ball?q:p;
    const free=P.settle([{...ball}]).goal;
    hits.push({at:data,side:disc.side,slot:disc.slot,free});
   }else rails.push([kind,...data]);
  },shot.rules);
  if(tick%8===0||result!==-2)path.push([Math.round(b[10].x),Math.round(b[10].y)]);
 }
 assert.equal(result,event.side);
 assert.equal(tick,replay.frames.at(-1).step);
 assert.equal(a.goal,result);
 assert.equal(a.ownGoal22,event.own);
 assert(hits.length);
 const s=event.side,last=hits.at(-1),side=shot.turn,slot=shot.slot%5;
 const actor=shot.on[side][slot];
 assert.equal(side,a.s);
 assert.equal(actor,a.actor);
 assert.equal(shot.player,m.teams[side].roster[actor].name);
 assert.equal(event.own,side!==s);
 assert.equal(a.converted,side===s);
 if(!event.own)assert(a.attack&&a.on);
 // Independent pass reconstruction, using physical contacts before momentum exchange.
 const touches=hits.filter((h,i)=>!i||hits[i-1].side!==h.side||hits[i-1].slot!==h.slot);
 const end=touches.findLastIndex(h=>h.side===side),prev=touches[end-1];
 const scorer=legacy||event.own||end<0?actor:shot.on[side][touches[end].slot];
 const assist=!event.own&&prev?.side===side&&(!legacy||touches[end].slot===slot)
  ?shot.on[side][prev.slot]:null;
 assert.equal(event.player,m.teams[side].roster[scorer].name);
 assert.equal(event.assist346,legacy||assist===null?undefined:m.teams[side].roster[assist].name);
 assert.equal(a.scorer346,scorer===actor?undefined:scorer);
 assert.equal(!!a.assist,assist!==null);
 assert.equal(a.creator,assist??undefined);
 assert.notEqual(assist,scorer);
 // Keep deflections as physical descriptions, separate from goal credit.
 const causal=hits.findLastIndex(h=>h.side===s);
 const retained=causal!==-1&&causal<hits.length-1&&hits.slice(causal+1).every(h=>h.free===s);
 assert(!event.pushed22);
 const pushed=!!(a.detail23[4]&128);
 if(pushed)assert(hits.length===1&&last.side!==side&&wire.some(([t,p,q])=>t<=hits[0].at[0]&&[p,q].includes(last.slot+5*last.side)));
 const kind=event.own?'self':pushed?'pushed':causal<0?'indirect':last.side!==s&&!retained?'offTarget':
            retained?'onTarget':hits.length>1?'multiple':'single';
 goals.push({scenario,seed:m.seed,n:a.n,shot:a.kind,turn:a.s,side:s,player:event.player,
  kind,actor,scorer,own:event.own,pushed,assist,hits,wire,rails,path,bank:a.bank,counter:a.counter});
 films.push(shot);
}
function verifyAttribution(m,report,events){
 // A roster index may be zero. Preserve it across the packed report and
 // verify each player's counters, even when two players have the same name.
 const restored=stats.unpackReport23(stats.packReport23(report));
 assert(stats.validReport(restored));
 const present=restored.rows.map(r=>[r.s,r.i]);
 for(const row of restored.actions)if(row[9]<0)assert.equal(row[13],undefined);
 const goalRows=restored.actions.filter(a=>a[9]>=0);
 assert.equal(goalRows.length,events.length);
 for(const [index,g] of events.entries()){
  const row=goalRows[index];
  assert.deepEqual([row[0],row[1],row[2],row[9],row[12]],[g.n,g.turn,g.actor,g.side,g.assist??-1]);
  assert.equal(row[13],g.scorer===g.actor?undefined:g.scorer);
  for(const id of [g.actor,g.scorer,g.assist])if(id!==null)assert(present.some(([s,i])=>s===g.turn&&i===id));
 }
 for(const {s,i,v} of restored.rows){
  const credited=events.filter(g=>g.turn===s&&g.scorer===i);
  const sumFor=key=>m.actions20.reduce((sum,a)=>sum+(a.s===s&&a[key]===i?a.xg||0:0),0);
  assert.equal(v.goals||0,credited.filter(g=>!g.own).length);
  assert.equal(v.ownGoals||0,credited.filter(g=>g.own).length);
  assert.equal(v.bankGoals21||0,credited.filter(g=>!g.own&&g.bank).length);
  assert.equal(v.assists21||0,events.filter(g=>g.turn===s&&g.assist===i).length);
  assert.equal(v.xg21||0,sumFor('actor'));
  assert.equal(v.xa21||0,sumFor('creator'));
 }
}
function play(scenario,seed,perHalf,{pair=[0,1],shape,pattern,ko=false,reverse=false}={}){
 perHalf=fixed??perHalf;
 const [left,right]=pair.map(k=>players.teamFrom(teams[k],seed));
 if(shape)left.formation=shape;
 const focus=+reverse;
 const m=M.createMatch(...(reverse?[right,left]:[left,right]),{seed,first:seed%2,perHalf,ko});
 const halfSeconds=m.clock.regular/(2*P.HZ);
 if(fixed)assert.equal(halfSeconds,Number(seconds));
 m.recordReplays=true;m.coaches17=[true,true];
 const ctr={},firstGoal=goals.length;
 while(m.phase!=='done'){
  assert(m.count<500);
  if(m.phase==='penalties'){PK.automateSeries(m);continue}
  if(m.phase==='break'){
   for(let s=0;s<2;s++)M.autoSub(m,s);
   if(shape)assert(F.plan21(m,focus,shape,'Test'));
   M.resumeHalf(m);continue;
  }
  assert.equal(m.phase,'aim');
  const side=m.turn;
  M.advanceAim(m,Math.max(0,C.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||side!==m.turn)continue;
  M.autoSub(m,side);
  if(shape)assert(F.plan21(m,focus,shape,'Test'));
  const trace={};
  let action;
  if(pattern&&side===focus&&!m.kick){
   const pool=AI.candidates(m,m.board,side,m.teams[side].manager);
   const p=pool.find(x=>x.type===pattern);
   if(p){action=p;add(ctr,'forced')}
  }
  if(!action){
   action=AI.direct13(m,trace);
   if(!m.kick){
    for(const trial of trace.trials||[])add(tried,trial.type);
    add(chosen,action.type);
    if((trace.plan?.repeated||0)>0)add(ctr,'repeatRead');
    if(trace.plan?.block>.1)add(ctr,'blockRead');
    if(trace.plan?.press>.1)add(ctr,'pressRead');
    if(trace.plan?.banks>.32)add(ctr,'bankRead');
   }
  }
  const pos=m.actions20?.length||0;
  assert(M.shoot(m,action));
  while(m.phase==='rolling')M.tick(m);
  const a=m.actions20?.[pos];
  if(a){
   add(ctr,'fired');
   if(a.counter)add(ctr,'counter');
   if(!a.detail23[5].length)add(ctr,'offBall');
   if(a.attack)add(ctr,'shots');
   if(a.goal>=0){
    inspect(m,a,m.lastShot,m.goals.at(-1),scenario);
    if(a.detail23[4]&128)add(ctr,'physicalPush');
   }
  }
 }
 const report=stats.report21(m);
 verifyAttribution(m,report,goals.slice(firstGoal));
 const total=k=>report.rows.reduce((sum,r)=>sum+(r.v[k]||0),0);
 assert.equal(total('goals')+total('ownGoals'),m.score[0]+m.score[1]);
 assert.equal(total('ownGoals'),m.goals.filter(g=>g.own).length);
 assert.equal(total('pushed22'),m.goals.filter(g=>g.pushed22).length);
 assert.equal(total('assists21'),(m.actions20||[]).filter(a=>a.assist).length);
 if(m.series)for(const shot of m.penReplays21)R.replayFrames(shot);
 const gf=m.score[focus],ga=m.score[1-focus],outcome={
  games:1,gf,ga,win:+(gf>ga),draw:+(gf===ga),loss:+(gf<ga),extra:+(m.half>2),
  penalties:+!!m.series,penaltyShots:m.penReplays21?.length||0,zero:+!(ga+gf),own:total('ownGoals'),
  pushed:total('pushed22'),assists:total('assists21'),blocks:total('blocks'),changes:m.shapeEvents21?.length||0,...ctr};
 const group=groups[scenario]??={};
 for(const [k,v] of Object.entries(outcome))add(group,k,v);
 appendFileSync(out+'/matches.jsonl',JSON.stringify({seed,scenario,perHalf,halfSeconds,pair,reverse,ko,...outcome})+'\n');
}
function flush(){
 const result={worker:digest,mode,attribution:legacy?'legacy42':'current',node:process.versions.node,repetitions:n,teams:teams.map(c=>[c.name,c.rating]),
  elapsedSec:Math.round((performance.now()-start)/1000),groups,tried,chosen,goals:goals.length};
 writeFileSync(out+'/summary.json',JSON.stringify(result,null,2));
 writeFileSync(out+'/goals.jsonl',goals.map(g=>JSON.stringify(g)).join('\n')+'\n');
 writeFileSync(out+'/films.json.gz',gzipSync(JSON.stringify(films)));
 console.log(JSON.stringify({matches:Object.values(groups).reduce((a,r)=>a+r.games,0),goals:goals.length,elapsed:result.elapsedSec}));
}
// Matched seeds for tactical alternatives. Alternate sides and first possession.
for(let j=0;j<n;j++){
 if(mode==='walls'){
  const shapes={wall,second:[.195,.375,.5,.625,.805].map(y=>[.08,y]),
   partial:[[.045,.355],[.045,.5],[.045,.645],[.15,.25],[.16,.71]],balance:F.forms.Balans};
  for(const [label,shape] of Object.entries(shapes))for(const team of [0,1,2])for(const reverse of [false,true]){
   assert(F.legal(shape));
   play(label+team,128500+j,10,{shape,reverse,pair:[team,team]});
  }
  flush();continue;
 }
 const seed=60400+j;
 for(const reverse of [false,true]){
  // With fixed duration vary the seed instead of replaying the same opening five times.
  for(const [i,length] of [6,10,16,20,25].entries())
   play(fixed?'fixed'+(i+1):'time'+length,seed+(fixed?i*n:0),length,{reverse,ko:j%3===0});
  for(const [label,shape] of Object.entries({wall,high,balance:F.forms.Balans,low:F.forms['Laag blok'],attack:F.forms['Alles vooruit']}))
   play(label,seed+10000,10,{shape,reverse,pair:[1,1]});
  for(const pair of [[0,2],[0,1],[1,2]])play('strength'+pair.join(''),seed+20000,10,{pair,reverse});
 }
 for(const pattern of ['doel','bal via band','dubbele band','combinatie','doorkaatsen'])
  play(pattern,seed+30000,10,{pair:[0,0],reverse:j%4>=2,pattern});
 flush();
}
