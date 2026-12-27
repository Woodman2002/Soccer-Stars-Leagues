import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,core_players:P,
       core_match:M,core_ai:A}=await engine();

test('Eenzelfde wachtclub kan vier keer doorschuiven. Een D1-club kan even ver zakken',()=>{
 const w=C.createWorld('c0',23901),country=w.teams.c0.country;
 const lower=w.teams[K.division(w,country,4)[0]],upper=w.teams.c0;
 const actual=t=>[t.cash,t.prestige,t.roster.map(p=>[p.id,P.overall(p),p.week17,p.contract])];
 const clubs=[lower,upper];
 const original=clubs.map(actual);
 const rows=[];
 // Feed ordered tables to the same placement step, without generating a
 // match or representing these controlled inputs as played seasons.
 for(let round=0;round<24;round++){
  const positions={};
  for(const name in K.initialCo){
   const priority=i=>i===lower.id?-1:i===upper.id?1:0;
   const tiers=Array.from({length:5},(_,d)=>K.division(w,name,d).sort((a,b)=>priority(a)-priority(b)));
   w.pyramid[name]=tiers;
   tiers.forEach((g,d)=>g.forEach((cid,i)=>{
    positions[cid]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)};
   }));
  }
  K.reseat11(w,positions);
  rows.push(clubs.map(t=>t.division));
  assert.deepEqual(rows.at(-1),[Math.max(3-round,0),Math.min(round+1,4)]);
  assert.deepEqual(clubs.map(actual),original);
  for(let d=0;d<4;d++)assert.equal(K.division(w,country,d).length,8);
  w.year++;
 }
 console.log(clubs.map(t=>t.name),rows.slice(0,4),rows.at(-1));
});

test('Labels bij de aftrap veranderen geen enkele berekende wedstrijdactie',()=>{
 const w=C.createWorld('c0',23901);
 const run=marked=>{
  const teams=structuredClone([w.teams.c0,w.teams.c1]);
  if(marked)Object.assign(teams[0],{consecutiveTitles:20,historicLabel:'Ooit klein',favorite:true,desiredResult:'verlies'});
  const m=M.createMatch(...teams,{seed:23901,first:0,perHalf:20});
  const result=A.simulate(m);
  for(const obj of [result,m]){
   const t=obj.teams?.[0];
   if(t)for(const k of ['consecutiveTitles','historicLabel','favorite','desiredResult'])delete t[k];
  }
  return {result,m};
 };
 const settled=run(false);
 assert.deepEqual(run(true),settled);
 console.log('Aftrap',settled.m.teams.map(t=>t.name),'uitslag',settled.m.score,'ticks',settled.m.clock.regular);
});
