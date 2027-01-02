// Meet dezelfde vijf werkdagen met en zonder de laatste eigen afwijzingen.
// Eén wijziging op de kopie, geen alternatieve spelers- of financiële toets.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_recruitment:R,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901),original=D.aiDeal;
const rows=[];
for(const cash of [3,20,80]){
 const trials=[[],[]],first=[];
 for(let round=0;round<=6;round++)for(const memory of round%2?[0,1]:[1,0]){
  const w=structuredClone(sample),t=w.teams.c32;
  t.roster.splice(2);
  w.teams={c0:{...w.teams.c0,roster:[]},[t.id]:t};w.globe20.nations={};
  for(const p of t.roster)p.contract=2;
  t.cash=cash;
  const records=[];
  D.aiDeal=(...args)=>{
   const d=original(...args);
   if(!args[3])records.push([w.day,args[2].id,d?.weekly,d?.fee,d?.role,args[9].rejection,args[9].duration,args[9].proposedWeekly,args[9].proposedSigning]);
   return d;
  };
  const before=process.cpuUsage();
  try{
   for(let day=0;day<5;day++){
    w.day=day;
    if(!memory)delete t.quoted43;
    R.recruitBetweenSeasons(w,()=>.999,true);
   }
  }finally{D.aiDeal=original}
  const elapsed=process.cpuUsage(before);
  const stats={team:t.name,cash:cash*1000,memory,calls:records.length,
   candidates:new Set(records.map(v=>v[1])).size,terms:new Set(records.map(v=>JSON.stringify(v.slice(1)))).size,
   roster:t.roster.map(p=>p.id),remaining:Math.round(t.cash*1000),records};
  if(!round)first[memory]=stats;
  else{
   assert.deepEqual(stats,first[memory]);
   trials[memory].push(Math.round((elapsed.user+elapsed.system)/1000));
  }
 }
 assert.deepEqual(...first.map(z=>z.records.filter(r=>!r[0])));
 for(const [memory,c]of first.entries())rows.push({...c,cpu:trials[memory]});
}
console.log(JSON.stringify(rows));
