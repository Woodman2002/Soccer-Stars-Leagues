// Capture the actual simulated prehistory. The same seed built without the
// audit hook must give the identical opening; all sensitivity checks use copies.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
const {world_career:C,world_deals:D}=await engine();
const seed=Number(process.argv[2]||23904);
const selected=process.argv.slice(3);
const records=[],renew=D.renewPlan20,base=C.createWorld(null,seed);
try{
 D.renewPlan20=function(...args){
  const [w,t,p,d,,audit]=args;
  if(w.year!==0||!audit||!selected.includes(p.name))return renew.apply(this,args);
  audit.variants44=[];
  const old=structuredClone([w,t,p,d]);
  const answer=renew.apply(this,args);
  records.push({name:p.name,club:t.name,person:p.id,old,audit,answer});
  return answer;
 };
 const watched=C.createWorld(null,seed);
 assert.ok(isDeepStrictEqual(base,watched),'Audit veranderde de openingswereld');
}finally{D.renewPlan20=renew}
for(const name of selected){
 const p=base.free.find(x=>x.name===name);
 assert.ok(p,name);
 const record=records.find(r=>r.person===p.id&&r.old[1].id===p.prior20.club);
 assert.ok(record,'Geen eerdere verlengingspoging '+name);
 const {old,audit,answer}=record;
 const test=multiplier=>{
  const [w,t,x,d]=structuredClone(old);
  const review={variants44:[]};
  const add=multiplier*p.prior20.wage*52;
  t.cash+=add;
  const q=renew(w,t,x,d,undefined,review);
  return {extraCash:add,initialCash:old[1].cash,plan:q&&[q.weekly,q.fee,q.years],problems:review.funding,first:review.variants44[0]};
 };
 const scenarios=[0,1,2,4,8].map(test);
 assert.deepEqual(scenarios[0].plan,answer&&[answer.weekly,answer.fee,answer.years]);
 assert.deepEqual(scenarios[0].first,audit.variants44[0]);
 const variants=[];
 for(const t of Object.values(base.teams)){
  const quote=(x,initial)=>{const y={...x,prior20:{...x.prior20,wage:initial}};
   const q=D.negotiate20(base,t,y,D.proposal(base,t,y,null,3),{});
   return q&&[q.willing,q.weekly,q.fee,q.role,q.years]};
  const actual=quote(p,p.prior20.wage),without=quote(p,0);
  if(actual&&without&&!isDeepStrictEqual(actual,without))variants.push([t.name,actual,without]);
 }
 console.log(JSON.stringify({name,id:p.id,club:record.club,prior:p.prior20,audit,scenarios,variants}));
}
