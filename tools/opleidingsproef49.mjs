// Fixed squad and budget. Replicate independent annual applications,
// evaluate one real first-contract decision per cohort, and keep the
// unedited intake for separate comparisons of teaching and early quality.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_deals:D,world_market:M,world_recruitment:R,world_birthdays:B,
 core_players:P,core_random:{random,hash},talent29:Y}=await engine();
const sample=C.createWorld(null,23901);
const N=Number(process.argv[2]||256);
assert.ok(Number.isInteger(N)&&N>0);
const amount=a=>+a.toFixed(5);
const mean=a=>a.length?amount(a.reduce((s,n)=>s+n,0)/a.length):null;
const count=(a,threshold)=>a.filter(n=>n>=threshold).length;
const cases={
 basis:{},opleiding:{academy:8},netwerk:{scout:8},staf:{coach:85},veld:{training:8},extra:{care:1},
 samen:{academy:8,scout:8,coach:85,training:8,care:1}
};
const reference=[];
for(const [name,{academy=3,scout=3,coach=50,training=3,care=0}] of Object.entries(cases)){
 const base=structuredClone(sample),t=base.teams.c27;
 if(process.argv[3]!=null){t.cash=Number(process.argv[3]);assert.ok(Number.isFinite(t.cash))}
 base.day=1;
 t.academy=academy-1;t.facilities.training=training-1;t.facilities.scouting=scout-1;
 t.site37.academy.state=t.site37.scouting.state=t.site37.training.state=100;
 t.boss20.craft32={...D.staff20(t),youth:coach};
 t.support35={academy:{mode:care,previous:care,year:1,day:0}};
 const x=Y.staff(t),n=Y.expected49(t,x);
 const entry=[],peak=[],contracts=[],selection=[],international=[],changes=[],high=[],routes=[];
 let empty=0,proposed=0,eligible=0,paired=0,offset=0;
 const actual=player=>{
  const c=D.cycle12(base,player);
  c.work42=[172,172,172,172*x.education];
  const result=D.develop12(base,t,player);
  return result.after-result.before;
 };
 for(let i=0;i<N;i++){
  // The school enrols the unaltered candidate group. Neither the decision
  // nor its price below is allowed to change the next comparison.
  const w={...base,seed:23901+i,teams:{...base.teams},free:base.free.slice(),news:[]};
  const source=w.teams[t.id]=structuredClone(t);delete source.intake14;delete source.cohort14;
  M.intake12(w,source,0,B.playerRegistry(w));
  const group=Y.list(w,source),values=group.map(P.overall);
  if(!group.length)empty++;
  else peak.push(Math.max(...values));
  entry.push(...values);
  international.push(...group.filter(p=>p.nat!=='NED').map(p=>p.id));
  if(name==='basis')reference.push(structuredClone(group));
  const same=reference[i],here=new Map(group.map(p=>[p.id,p]));
  for(const p of same){
   if(here.has(p.id)){offset+=P.overall(here.get(p.id))-P.overall(p);paired++}
   changes.push(actual(structuredClone(p)));
  }
  if(!group.length)continue;
  const d=R.depth12(w,source),need=R.recruitmentNeed(source,d);
  let highScore=0,best;
  for(const p of group){
   const score=Y.wanted(w,source,source,p,d,need);
   if(score>0)eligible++;
   if(P.overall(p)>=70)high.push(p.id);
   if(score>highScore){
    const proposal=Y.approach42(w,source,source,p,d,score);
    if(proposal&&proposal.score>highScore){best=proposal;highScore=proposal.score}
   }
  }
  if(!best)continue;
  const {p,q}=best;
  selection.push(P.overall(p));
  const error=Y.offer(w,source,source,p,q.weekly,q.years,true);
  assert.equal(error,'');
  proposed++;
  if(p.race29){w.day=p.race29.due;Y.conclude(w,source,p)}
  if(p.school29?.[4]===source.id){
   contracts.push(p.school29[6]);routes.push(q.minutes);
  }
 }
 console.log(JSON.stringify({profile:name,cohorts:N,club:t.name,quality:P.quality(t),budget:t.cash,education:amount(x.education),
  reach:amount(x.reach),expected:amount(n),total:entry.length,empty,mean:mean(entry),highest:Math.max(...entry),
  firstOfClass:mean(peak),lowestBest:Math.min(...peak),abroad:international.length,above70:high.length,
  paired,pairedEntryDifference:paired?amount(offset/paired):null,standardGrowth:mean(changes),
  considered:eligible,proposed,meanSelected:mean(selection),contracts:contracts.length,meanContract:mean(contracts),
  estimatedMinutes:mean(routes)}));
}
// Four rounded components determine a rating. Measure truncation separately
// from genuinely high entry rolls, including at a theoretical perfect school.
const populations=[.25,.5,.75,1];
for(const grade of populations){
 const raw=[],rounded=[];let near=0,one=0,four=0;
 for(let i=0;i<50000;i++){
  const seed=hash('jeugdproef/'+i),r=random(seed);
  const x=Y.entry42(sample,'c27',i,grade,r);
  const p=P.player(sample.teams.c27,seed,x,i,true,seed);
  const marks=[p.power,p.aim,p.mass,p.stamina];
  raw.push(x);rounded.push(P.overall(p));
  if(marks.includes(99))one++;
  if(marks.every(x=>x===99))four++;
  if(P.overall(p)===99&&x<99)near++;
 }
 console.log(JSON.stringify({education:grade,population:raw.length,raw99:count(raw,99),anyAttribute99:one,all99:four,roundedUpTo99:near,
  measured:Object.fromEntries([90,93,95,99].map(k=>[k,count(rounded,k)])),best:Math.max(...rounded)}));
}
