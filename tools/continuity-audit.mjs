// The shipped worker has no audit dependency. Observe only completed calls,
// never propose a transfer, read future injury dates for AI or draw randomness.
import {appendFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
export function observeContinuity({licence,competitions,finance,players},w,dir){
 const records=[],last=new Map();
 function record(stage){
  for(const t of Object.values(w.teams)){
   const current=t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==t.id);
   const fit=current.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day));
   const owns=current.filter(p=>!p.loan),signed=owns.filter(p=>p.contract>1);
   const facts=[t.cash,t.playerDue11||0,t.salaryDue22||0,t.debt20||0,t.watch11?.level||0,t.pending22||false,
    fit.length,signed.length,t.deadline22?.day??null,t.flows?.missions29||0,t.insolvent22||false];
   const signature=JSON.stringify(facts);
   if(stage==='day'&&last.get(t.id)===signature&&w.day%7!==0)continue;
   last.set(t.id,signature);
   const snapshot=stage!=='day'||w.day%7===0||w.day===172;
   const b=snapshot&&!t.insolvent22?finance.budgetForecast(w,t):null;
   const g=t.site37?.desk42;
   records.push([w.year,w.day,stage,t.id,...facts,b?.closing??null,b?.remaining11??null,
    b?.operations??null,b?.maintenance??null,b?.income??null,b?.instalments??null,
    snapshot?current.map(p=>[p.id,players.overall(p),p.contract,players.wage(p),p.loan?.owner||null,
     fit.includes(p),p.mood17?.departure42?.cause||null,p.mood17?.departure42?.status||null,p.mood17?.state??null]):null,
    stage==='registration'?[g?.limit,g?.dates,g?.invoices,g?.payLimit]:null,
    t.flows?.playerPaid11||0,t.flows?.fixed11||0,t.flows?.sponsor20||0,t.flows?.wageCovered42||0,t.watch11?.deadline??null]);
  }
 }
 function watch(object,key,stage){
  const inner=object[key];
  object[key]=function(...args){
   const value=inner.apply(this,args);
   record(stage);
   if(stage==='registration'||w.day%14===0)flush();
   return value;
  };
 }
 function flush(){
  if(!records.length)return;
  appendFileSync(dir+'/continuity-'+records[0][0]+'.jsonl.gz',gzipSync(records.map(x=>JSON.stringify(x)).join('\n')+'\n',{level:1}));
  records.length=0;
 }
 watch(licence,'distress22','day');
 watch(competitions,'registration22','registration');
 if(!w.day)record('opening');
 return {flush,record};
}
