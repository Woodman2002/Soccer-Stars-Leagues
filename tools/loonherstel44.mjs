// Re-evaluate only one hearing at a time from the seventh attempt.
// No future outcomes, transfer bids or calendar steps enter the decision.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_licence:V,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const old='164bb7b3ce75b2da149a2e6a1ccdb324ca3e93ff40f1cd6b3c85a828458c05c8';
const folder=process.argv[2]||'../Onderzoek-2.44/poging7/sim-23901-20';
for(const day of [112,119,126,133,140,147,154,161,168]){
 const {build,w,seed}=deserialize(gunzipSync(readFileSync(folder+'/before-1-'+day+'.v8.gz')));
 assert.equal(build,old);assert.equal(seed,23901);assert.equal(w.day,day);
 // Restore only the regular due instalment of fixed income and wages.
 for(let week=1;week<=52;week++)if(D.payDay11(w,week)===day){
  F.month11(w,week/52);D.payroll21(w,week/52);
 }
 const rows=Object.values(w.teams).filter(t=>t.playerDue11||t.salaryDue22).map(t=>{
  const a=V.report11(w,t);
  const plan=G.recoveryPlan44?.(w,t,a);
  return {t,start:t.site37.history?.length||0,before:{due:a.arrears,cash:a.cash,level:t.watch11?.level,loan:F.agree11(w,t).ok},plan};
 });
 V.distress22(w);
 for(const {t,start,before,plan} of rows){
  const sold=t.site37.history?.slice(start).filter(x=>x[2]==='sale')||[];
  const result={due:F.round9((t.playerDue11||0)+(t.salaryDue22||0)),cash:t.cash,level:t.watch11?.level,last:t.lastSale?.kind,sold};
  console.log(JSON.stringify({day,club:t.name,before,plan,result}));
  if(G.recoveryPlan44&&plan?.choice.length&&!before.loan){
   assert.equal(result.due,0);assert.ok(result.cash>=0);
   assert.equal(F.round9(before.cash+plan.proceeds-before.due),result.cash);
  }
  if(G.recoveryPlan44&&day===140&&t.name==='Greuther Fürth')assert.equal(result.due,0);
  if(day===140&&t.name==='Heist')assert.equal(result.due,before.due);
 }
}
