// Same opening rosters, both directions, both kickoffs. Data go to stdout only.
// SSL_SITE=/.../dist/site node tools/niveaureeks.mjs [first seed] [seed count]
import {meting} from './verdediging49.mjs';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const first=Number(process.argv[2]||23901),amount=Number(process.argv[3]||16);
assert.ok(Number.isInteger(amount)&&amount>0&&Number.isInteger(first));
const {world_career:C,world_competitions:T,data_clubs:B,core_players:Q}=await engine();
const round=await engine('world/game-round.js');
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_physics:F}=round;
const block=process.argv[4]==='dekking'?meting(round):null;
const aim=process.argv.includes('--richten')?(await import('./richtproef49.mjs')).meting:null;
if(aim)assert.equal(process.argv[4],'veld49');
const digest=text=>createHash('sha256').update(text).digest('hex');
const game=digest(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-round.js'));
// The old series is retained for reproducing the original investigation.
const staff=process.argv[4]==='trainer';
const fixedPitch=staff||!!block||process.argv[4]==='vast';
const coupled=fixedPitch||process.argv[4]==='gekoppeld';
const reverse=coupled||process.argv[4]==='spiegel';
const helmond=process.argv[4]==='helmond';
const comparison=process.argv[4]==='veld49',exhibition=process.argv[5]==='los';
const cases=comparison?[
 ['Real–Helmond','c103','c33'],['Bayern–Helmond','c68','c33'],['Real–MVV','c103','c32'],
 ['Roda–Helmond','c23','c33'],['Roda–Ajax','c23','c2'],['Real–Barcelona','c103','c102']
]:staff?[[15,85],[50,50],[85,15]].map(([a,b])=>['trainer '+a+'–'+b,'c23','c30',[70,70],[a,b]]):block?[45,60,75,90].map(x=>[x+'–'+x,'c23','c30',[x,x]]):helmond?[
 ['Bayern–Helmond','c68','c33'],['Barcelona–Helmond','c102','c33'],['Roda–Helmond','c23','c33']
]:reverse?[
 ['73–67','c23','c30',[73,67]],['67–73','c23','c30',[67,73]],['70–70','c23','c30',[70,70]]
]:[['Real–MVV','c103','c32'],['Roda–TOP','c23','c30'],['Roda–Ajax','c23','c2'],
 ['73–67','c23','c30',[73,67]],['70–70','c23','c30',[70,70]]];
function report(m,side,verify){
 // A prepared pair already includes an opening for both teams. The
 // mounted-start trial keeps all five places identical for every quality.
 if(!fixedPitch)M.setupCoaches(m,[]);
 m.coaches17=[true,true];
 const before=verify?structuredClone(m):null;
 const beforeBoard=fixedPitch?m.board.map(({x,y,r})=>[x,y,r]):null;
 const opening=coupled?digest(JSON.stringify([side,1-side].map(s=>m.active21[s].points))):undefined;
 const initial=[side,1-side].map(s=>m.on[s].map(i=>P.overall(m.teams[s].roster[i])));
 const teams=digest(JSON.stringify([side,1-side].map(s=>m.teams[s].roster.map(p=>[p.id,p.power,p.aim,p.mass,p.stamina,p.fit]))));
 const trainer=[side,1-side].map(s=>m.teams[s].manager);
 const rows=[0,1].map(()=>({shots:0,attack:0,on:0,goal:0,own:0,bank:0,counter:0,miss:0,waste:0,ms:0}));
 if(comparison)for(const t of rows)Object.assign(t,{sight:0,tactics:0,depth:0,tries:0,ready:0,aim:0,power:0,xg:0,clear:0,success:0,reply:0,kick:0,subs:0});
 const detail=aim?[]:undefined;
 const motion=createHash('sha256');
 while(m.phase!=='done'){
  assert.ok(m.count<500);
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const s=m.turn,count=m.count,t=rows[+(s!==side)];
  const prepare=K.preparation(m);
  M.advanceAim(m,Math.max(0,prepare-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  const start=performance.now();
  M.autoSub(m,s);
  const previous=block?.vooraf(m),trace=block||comparison?{}:null;
  const a=A.computerShot(m,null,A.defaultWeights,trace);
  t.ms+=performance.now()-start;
  if(comparison&&!a.skip21){
   t.sight+=trace.sight;t.tactics+=trace.tactics;t.depth+=trace.budget;t.tries+=trace.trials.length;
   t.ready+=m.clock.aim;t.kick+=+m.kick;
   t.aim+=Math.abs(Math.atan2(Math.sin(a.angle-a.intent.angle),Math.cos(a.angle-a.intent.angle)))*180/Math.PI;
   t.power+=Math.abs(a.power-a.intent.power);
   t.reply+=+!!trace.finalists?.some(x=>x.reply);
  }
  const measure=aim?.(round,m,a,trace);
  const score=m.score.slice();
  assert.ok(M.shoot(m,a));
  if(a.skip21){t.waste++;continue}
  while(m.phase==='rolling')M.tick(m);
  if(measure)detail.push(measure(m));
  const row=m.actions20.at(-1);
  assert.equal(row.s,s);
  if(comparison){
   t.xg+=row.xg||0;
   t.subs=m.subs[s];
   if(row.xg>=400){t.clear++;if(m.score[s]>score[s])t.success++}
  }
  t.shots++;t.goal+=m.score[s]-score[s];t.own+=m.score[1-s]-score[1-s];
  for(const field of ['attack','on','miss','bank'])t[field]+=Number(!!row[field]);
  if(row.counter)t.counter++;
  block?.daarna(m,previous,trace,t,row);
  motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
 }
 const score=[m.score[side],m.score[1-side]];
 assert.equal(score[0],rows[0].goal+rows[1].own);
 assert.equal(score[1],rows[1].goal+rows[0].own);
 if(verify){
  A.simulate(before);
  assert.deepEqual(m,before);
 }
 for(const r of rows)r.ms=Math.round(r.ms*100)/100;
 const board49=fixedPitch?digest(JSON.stringify(beforeBoard)):undefined;
 return {side,detail,opening,board49,first:+(m.first!==side),initial,teams,trainer,score,rows,motion:motion.digest('hex')};
}
console.log(JSON.stringify({first,amount,cases,game,version:process.versions.node,largeAt:comparison?400:undefined,exhibition:comparison?exhibition:undefined,mode:process.argv[4]}));
for(let seed=first;seed<first+amount;seed++){
 const w=comparison&&exhibition?null:C.createWorld(null,seed);
 // Creating a fresh fixture also changes its id. In a career that id
 // feeds the preparation of the two coaches. Freeze the entire prepared
 // pair before varying player levels, not just the eleven positions.
 const fixed=coupled?C.matchFor(w,T.fixture(w,0,'c23','c30','friendly','Niveau')).teams:null;
 const control=fixed?digest(JSON.stringify(fixed)):undefined;
 const positions=[];
 for(const [name,left,right,levels,managers] of cases){
  // The standalone match uses seed and seed + 7. Keep each roster
  // intact when we reverse the ends and the first player.
  const pair=comparison&&exhibition?[left,right].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),seed+7*i)):fixed?structuredClone(fixed):C.matchFor(w,T.fixture(w,0,left,right,'friendly','Niveau')).teams;
  // Factor trials use the same underlying players, managers and formation
  // as Roda–TOP. All four qualities are set explicitly, with no club bonus.
  if(levels)pair.forEach((t,s)=>{
   for(const p of t.roster)for(const k of ['power','aim','mass','stamina'])p[k]=levels[s];
   t.rating=levels[s];
   if(managers){
    t.manager=managers[s];
    t.boss20.craft32=Object.fromEntries(Object.keys(t.staff20).map(k=>[k,managers[s]]));
   }
  });
  const results=[];
  for(const side of [0,1])for(const kickoff of [0,1]){
   const m=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:kickoff});
   assert.equal(m.clock.regular,240*F.HZ);
   if(staff)for(const [i,t] of m.teams.entries()){
    assert.equal(t.staff20.management,managers[i===side?0:1]);
    assert.deepEqual(t.roster.map(p=>p.id),fixed[i===side?0:1].roster.map(p=>p.id));
   }
   const flipped=helmond?structuredClone(m):null;
   const measurements=report(m,side,seed===first&&side===0&&kickoff===0);
   if(fixedPitch){
    const place=side*2+kickoff;
    positions[place]??=measurements.board49;
    assert.equal(positions[place],measurements.board49);
   }
   if(helmond){
    // Leave club IDs, players, reputation, coaches, schedule and RNG
    // untouched. Only swap the two labels before the opening decision.
    const [a,b]=flipped.teams;
    [a.name,b.name]=[b.name,a.name];
    const other=report(flipped,side,false);
    const omitTimes=d=>({...d,rows:d.rows.map(({ms,...r})=>r)});
    assert.deepEqual(omitTimes(other),omitTimes(measurements));
    measurements.swapped=other.motion;
   }
   results.push(measurements);
  }
  assert.equal(new Set(results.map(r=>r.teams)).size,1);
  if(coupled){
   const before=structuredClone(pair);
   for(const [i,t] of before.entries()){
    if(staff){
     t.manager=fixed[i].manager;
     if(fixed[i].boss20.craft32)t.boss20.craft32=fixed[i].boss20.craft32;else delete t.boss20.craft32;
    }
    t.rating=fixed[i].rating;
    for(const [n,p] of t.roster.entries())for(const k of ['power','aim','mass','stamina'])p[k]=fixed[i].roster[n][k];
   }
   assert.deepEqual(before,fixed);
  }
  console.log(JSON.stringify({name,seed,control,results}));
 }
}
