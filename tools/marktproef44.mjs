// Isolated desk comparisons on the same initial world, no match simulation.
// Run from the project with SSL_SITE set to the extracted site being tested.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_recruitment:R,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901),original=D.aiDeal;
const rows=[];
for(const cash of [3,20,80]){
 const times=[];
 let benchmark;
 for(let round=0;round<6;round++){
  const w=structuredClone(sample),t=w.teams.c32;
  t.roster.splice(2);
  w.teams={c0:{...w.teams.c0,roster:[]},[t.id]:t};w.globe20.nations={};
  for(const p of t.roster)p.contract=2;
  t.cash=cash;
  const records=[];
  D.aiDeal=(...args)=>{
   const d=original(...args);
   if(!args[3])records.push([args[2].id,d?.weekly,args[9].rejection,args[9].duration,args[9].proposedWeekly]);
   return d;
  };
  const before=process.cpuUsage();
  try{for(let i=0;i<5;i++){w.day=i;R.recruitBetweenSeasons(w,()=>.999,true)}}finally{D.aiDeal=original}
  const elapsed=process.cpuUsage(before);
  const stats={team:t.name,cash_eur:cash*1000,calls:records.length,
   candidates:new Set(records.map(v=>v[0])).size,terms:new Set(records.map(v=>JSON.stringify(v))).size,players:t.roster.length};
  if(round===0)benchmark=stats;
  else {
   assert.deepEqual(stats,benchmark);
   times.push(Math.round((elapsed.user+elapsed.system)/1000));
  }
 }
 rows.push({...benchmark,cpu_ms:times,median_ms:times.slice().sort((a,b)=>a-b)[2]});
}
console.log(JSON.stringify(rows,null,2))
