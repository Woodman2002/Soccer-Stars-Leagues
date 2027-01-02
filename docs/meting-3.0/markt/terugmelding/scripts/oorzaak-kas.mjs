import assert from 'node:assert/strict';
const ids={'prwp43c-0':'c65','ph4yccl-0':'c164'};
const diary=[];
globalThis.gronden257=diary;
globalThis.begroting257=(args,result)=>{
 const [w,t,p,fee,relief,start,budget,terms]=args;
 if(!p||ids[p.id]!==t?.id)return result;
 const record={day:w.day,p:p.id,t:t.id,terms:{weekly:terms?.weekly,duration:terms?.years,start,fee,relief},budget:!!budget,ok:result.ok,reason:result.reason,
  kas:t.cash,reserved:result.reserved,upfront:result.upfront,years:result.rows?.map(({year,income,payroll,fixed,cash,without,delta})=>({year,income,payroll,fixed,cash,without,delta})),
  crew:t.roster.map(x=>[x.id,x.name]), other:(w.tenders28||[]).filter(o=>o.buyer===t.id).map(o=>[o.id,o.due,o.deal.weekly,o.deal.fee])};
 if(JSON.stringify(record)!==JSON.stringify(diary.at(-1)))diary.push(record);
 return result;
};
globalThis.melding257=(w,x,gate,value)=>{
 if(x&&ids[x.id]===x.buyer&&x.owner==='free')diary.push({day:w.day,p:x.id,t:x.buyer,gate,value});
};
export function instrumentDetail(input){
 function replace(a,b){
  assert.equal(input.split(a).length,2,a);
  input=input.replace(a,b);
 }
 const exact='return signingAssessment49(...args).ok;';
 replace(exact,'return globalThis.begroting257(args,signingAssessment49(...args)).ok;');
 const comp='const r=module37.liveCandidate44(w,p,x);';
 replace(comp,comp+'\n globalThis.melding257(w,x,"vergelijking",!!r);');
 const sale='function recordDeal(w,p,from,to,fee,type,by32){';
 replace(sale,sale+'\n if(["c203","c65","c164"].some(c=>from===c||to===c))globalThis.gronden257.push({day:w.day,p:p.id,name:p.name,from,to,fee,type});');
 return input;
}
