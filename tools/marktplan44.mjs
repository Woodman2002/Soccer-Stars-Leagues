// Repeatable isolated cases. The primary career never reads these worlds.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);
const result={};
{
 const w=structuredClone(sample),t=w.teams.c237,p=w.free[0];
 w.day=17;
 w.free=[p];
 Object.assign(t,{pending22:true,roster:[],cash:42.809,licenceYear9:w.year});
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 t.board20.risk=1;
 const terms={weekly:.1,years:1,fee:0};
 for(const independent of [true,false]){
  if(!independent)t.site37.letting42.rate=0;
  const before=JSON.stringify(t),plan=F.commitment42(w,t,p,terms),row=plan.rows[0];
  assert.equal(JSON.stringify(t),before);
  result[independent?'ordinary':'withoutRent']={name:t.name,cash:t.cash,p:p.name,income:row.income,cashForecast:row.cash,
   downside:row.downside,comparison:row.registration42,accepted:plan.ok};
 }
}
if(R.combinations44){
 const w=structuredClone(sample),t=w.teams.c32;
 t.cash=20;t.roster.splice(2);
 for(const p of t.roster)p.contract=2;
 w.teams={c0:{...w.teams.c0,roster:[]},c32:t};w.globe20.nations={};
 const before=new Set(t.roster.map(p=>p.id)),checks=R.combinations44;
 let assessed;
 R.combinations44=(world,buyer,offers,...rest)=>{
  const result=checks(world,buyer,offers,...rest);
  if(buyer===t)assessed={options:offers.map(x=>[x.p.id,x.p.name,x.deal.weekly,x.deal.fee,x.deal.years,x.fit]),
   alternatives:result.alternatives,chosen:result.selected?.map(x=>x.p.id)};
  return result;
 };
 try{R.recruitBetweenSeasons(w,()=>.999,true)}finally{R.combinations44=checks}
 const signed=t.roster.filter(p=>!before.has(p.id)).map(p=>p.id);
 const waiting=w.tenders28?.filter(o=>o.buyer===t.id).map(o=>[o.id,o.due]);
 assert.ok(assessed.alternatives.some(r=>r.ok)&&assessed.alternatives.some(r=>!r.ok));
 assert.equal(assessed.chosen.length,3);
 result.MVV={...assessed,signed,waiting,cashAfter:t.cash};
}
console.log(JSON.stringify(result,null,2))
