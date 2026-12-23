// Run separately for each built site, optionally with SSL_SITE set.
// Repeated player assessments under fixed circumstances, not played seasons.
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_deals:D,core_players:P,talent29:T}=await engine();
// Optional second build supplies unmodified cohorts and coaching context.
// Only the annual development function follows the selected build above.
const reference=process.env.SSL_REFERENCE;
async function comparison(){
 const original=process.env.SSL_SITE;
 try{
  process.env.SSL_SITE=reference;
  return await engine();
 }finally{
  if(original===undefined)delete process.env.SSL_SITE;
  else process.env.SSL_SITE=original;
 }
}
const seed=23901,w=C.createWorld(null,seed),teams=Object.values(w.teams);
const players=teams.flatMap(t=>t.roster);
const mean=a=>Number((a.reduce((s,n)=>s+n,0)/a.length).toFixed(4));
const start={
 players:players.length,young:players.filter(p=>p.age<=20).length,
 youngNinth:teams.filter(t=>t.roster.at(-1).age<=20).length,
 benchPatterns:new Set(teams.map(t=>t.roster.slice(5).map(p=>P.overall(p)-t.rating).join('/'))).size,
 five:mean(teams.map(P.quality)),bench:mean(teams.flatMap(t=>t.roster.slice(5)).map(P.overall)),
 annualWages:mean(teams.map(t=>t.roster.reduce((s,p)=>s+P.wage(p),0)*52))
};
const school=(world,career=C,youth=T)=>{
 world.day=1;
 career.academy14.open(world);
 return Object.values(world.teams).flatMap(t=>youth.list(world,t).map(p=>({p,t})));
};
const altered=structuredClone(w);
for(const t of Object.values(altered.teams))for(const p of t.roster)p.mass=p.stamina=p.power=p.aim=99;
const normal=school(w),changed=school(altered);
const intake={n:normal.length,mean:mean(normal.map(x=>P.overall(x.p))),altered:mean(changed.map(x=>P.overall(x.p)))};
const exposure=[];
for(const level of [60,85,93])for(const prior of [0,4500,13500])for(const minutes of [0,450,1350,1800]){
 const t=w.teams.c0;
 const values=players.map(({id})=>{
  const p={id,age:21,fit:100,contract:3,mass:level,aim:level,power:level,stamina:level};
  D.year20(w,t,p)[4]=minutes;
  p.life20.min=prior+minutes;
  const d=D.develop12(w,t,p);
  return d.delta.reduce((x,y)=>x+y,0)/4;
 });
 exposure.push({level,prior,minutes,change:mean(values)});
}
function assess(career,youth){
 return [23902,23903,23904,23905,23906].map(value=>{
 const world=career.createWorld(null,value);
 const outcomes=school(world,career,youth).map(({p,t})=>{
  const ratings=[P.overall(p)];
  for(let i=1;i<=10;i++){
   world.year=i;
   D.year20(world,t,p)[4]=900;
   p.life20.min+=900;
   ratings.push(D.develop12(world,t,p).after);
   p.age++;
  }
  return {id:p.id,club:t.id,first:ratings[0],end:ratings.at(-1),peak:Math.max(...ratings),ratings,
   aptitude:mean(Object.keys(P.attributes).map(k=>P.ability12(p,k)))};
 });
 return {seed:value,n:outcomes.length,meanGrowth:mean(outcomes.map(x=>x.end-x.first)),
  start90:outcomes.filter(x=>x.first>=90).length,end90:outcomes.filter(x=>x.end>=90).length,
  reached90:outcomes.filter(x=>x.peak>=90).length,reached93:outcomes.filter(x=>x.peak>=93).length,
  reached95:outcomes.filter(x=>x.peak>=95).length,examples:outcomes.sort((a,b)=>b.peak-a.peak).slice(0,5)};
 });
}
const sensitivity=assess(C,T),other=reference?await comparison():null;
const referenceCohorts=other?assess(other.world_career,other.talent29):undefined;
console.log(JSON.stringify({seed,start,intake,exposure,sensitivity,referenceCohorts},null,2));
