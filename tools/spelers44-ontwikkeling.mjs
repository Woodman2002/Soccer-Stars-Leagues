// Controlled training and learning comparisons. All scenarios start from
// identical visible attributes and use the same annual production method.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,core_players:Q}=await engine();
const sample=C.createWorld(null,23901),t=sample.teams.c0;
const keys=Object.keys(Q.attributes);
const ids=Object.values(sample.teams).flatMap(t=>t.roster).filter(p=>p.age===25);
const score=p=>keys.reduce((s,k)=>s+Q.ability12(p,k),0)/4;
const pairs=[];
for(const group of Object.values(Object.groupBy(ids,Q.overall))){
 if(group.length<2)continue;
 group.sort((a,b)=>score(a)-score(b));pairs.push([group[0],group.at(-1)]);
}
const [slow,quick]=pairs.sort(([a,b],[x,y])=>score(y)-score(x)-score(b)+score(a))[0];
assert.equal(Q.overall(slow),Q.overall(quick));
const level=Q.overall(slow);
const world={...sample,year:2,day:172};
const reports=[];
for(const original of [slow,quick]){
 for(const [role,prior,games,difference,previous] of [
  ['eerder doorgebroken',9000,900,0,1200],['laat doorgebroken',0,900,0,0],
  ['nieuwe uitdaging',9000,900,20,1200],['langdurige reserve',0,0,0,0]
 ]){
  function assess(minutes,drills,j){
   const key=keys[j],p={id:original.id,age:25,contract:3,fit:100,aim:level,power:level,mass:level,stamina:level,
    development:[{year:1,minutes:previous,before:level,after:level}]};
   D.year20(world,t,p)[4]=minutes;
   p.life20.min=prior+minutes;
   p.life20.challenge42=Array(4).fill(level+4-difference);
   const c=D.cycle12(world,p);
   c.work42=[172,172,drills,drills*.75];
   c.measured42=minutes;c.test42=Array(4).fill(minutes*(level+4));
   // Equal spacing over [0,1). The gain roll and loss roll are separate.
   // Their expectations add because these levels cannot reach either bound.
   const n=512;
   let gain=0,net=0;
   for(let i=0;i<n;i++){
    const u=(i+.5)/n;
    let k=0;
    gain+=D.grow20(world,t,p,key,()=>!k++?u:.99999999)-level;
    k=0;
    net+=D.grow20(world,t,p,key,()=>++k<=2?u:.5)-level;
   }
   const actual=D.develop12(world,t,p);
   assert.equal(D.develop12(world,t,p),actual);
   return {gain:gain/n,loss:(gain-net)/n,net:net/n,draw:actual.delta[j]};
  }
  for(const [j,key] of keys.entries()){
   const base=assess(0,172,j),play=assess(games,172,j),rest=assess(games,0,j);
   assert.equal(rest.gain,0);
   const aptitude=Q.ability12(original,key);
   reports.push({name:original.name,id:original.id,age:25,level,role,key,prior,games,aptitude,
    rate:.1+.65*aptitude+(1.52*aptitude)**4,room:Math.sqrt(1-(level/99)**2),practice:base.gain,
    match:play.gain-base.gain,loss:play.loss,net:play.net,draw:play.draw});
  }
 }
}
for(const p of [slow,quick]){
 for(const k of keys){
  const [early,late,fresh,reserve]=reports.filter(x=>x.id===p.id&&x.key===k);
  assert.ok(late.match>=fresh.match&&fresh.match>=early.match&&early.match>=0);
  assert.equal(reserve.match,0);
 }
}
console.log(JSON.stringify(reports,null,2));
