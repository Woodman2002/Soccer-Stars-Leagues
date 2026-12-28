// The shipped worker has no audit dependency. Read quotes and actual outcomes,
// never propose a transfer, read future injury dates for AI or draw randomness.
import {journal44} from './posten44-audit.mjs';
import {appendFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
export function observeContinuity({licence,competitions,finance,players,facilities:G,deals,loans,abroad},w,dir){
 const journal=deals&&journal44({licence,finance,deals,loans},w,dir);
 const records=[],last=new Map(),evidence=new Map();
 const dayEnd=!!abroad?.day42,works=new Map();
 // Keep the compact longitudinal table compatible. The secondary time line
 // captures rejected requests, counterfactuals and the terms immediately
 // before each sale. Serialize now, before the next mutation of the books.
 function evidence44(t,event,data){
  if(!evidence.has(w.year))evidence.set(w.year,[]);
  evidence.get(w.year).push(JSON.stringify({year:w.year,day:w.day,id:t.id,event,division:t.division,
   cash:t.cash,players:t.playerDue11||0,coach:t.salaryDue22||0,watch:t.watch11?.level||0,pending:!!t.pending22,...data}));
 }
 // Match proceeds are already booked on entry. Capture the exact
 // settlement of outstanding wages separately from the other daily flows.
 const due46=t=>t&&!t.insolvent22&&(t.playerDue11||t.salaryDue22);
 const state46=t=>({cash:t.cash,players:t.playerDue11||0,coach:t.salaryDue22||0,watch:t.watch11?.level||0});
 if(deals?.match20){
  const match=deals.match20;
  deals.match20=function(world,f,teams){
   const entries=[];
   if(world===w&&f.prizes&&f.type!=='intl')for(const [i,team] of teams.entries()){
    const t=w.teams[team.id];
    if(f.prizes[i]>0&&due46(t))entries.push([t,{route:'prize',fixture:f.id,prize:f.prizes[i],before:state46(t)}]);
   }
   const result=match.apply(this,arguments);
   for(const [t,data] of entries)evidence44(t,'wagePayment46',data);
   return result;
  };
 }
 if(deals?.openingRecovery45){
  const open=deals.openingRecovery45;
  deals.openingRecovery45=function(world,t){
   const before=world===w&&t.cash>0&&due46(t)?state46(t):null;
   const result=open.apply(this,arguments);
   if(before)evidence44(t,'wagePayment46',{route:'opening',fixture:null,prize:0,before});
   return result;
  };
 }
 function site(t){
  const g=t.site37;
  return {seats:g?.seats,rent:g?.rent42,service:g?.service42,exit:g?.exit44,right:g?.right42,
   mode:g?.mode,academy:t.support35?.academy?.mode,medical:t.support35?.medical?.mode,
   maintenance:t.facilities?.maintenance,rental:g?.letting42?.rate,support:t.support20};
 }
 // cancel() and considerBuilding() have local callers. The actual history
 // entry gives the non-refundable cost, including work already completed.
 // A project may have started last year. Never count a quote as a refund.
 function projects(){
  if(!G)return;
  for(const t of Object.values(w.teams))if(t.construction){
   works.set(t.id,{index:t.site37?.history?.length||0,costs:new Map(G.jobs(t).map(j=>[j.kind,j.cost]))});
  }
 }
 function cancellations(t,forced=false){
  const prev=works.get(t.id);
  if(!prev)return;
  const history=t.site37?.history||[];
  while(prev.index<history.length){
   const [,kind,type,,loss]=history[prev.index++];
   if(type!=='cancel'||!prev.costs.has(kind))continue;
   const cost=prev.costs.get(kind);
   evidence44(t,'cancel',{kind,forced,cost,loss,refund:finance.round9(cost-loss),closing:!!w.finished});
  }
 }
 function finishProjects(){
  for(const id of works.keys())cancellations(w.teams[id]);
  works.clear();
 }
 if(G){
  const close=G.closeProjects;
  G.closeProjects=function(world,t){
   cancellations(t);
   const result=close.apply(this,arguments);
   cancellations(t,true);
   return result;
  };
  const finish=licence.finishClosures22;
  licence.finishClosures22=function(){
   finishProjects();
   return finish.apply(this,arguments);
  };
 }
 function documents(t){
  if(!G||t.insolvent22)return;
  const plan=finance.commitment42(w,t);
  const projection=finance.paymentCalendar43(w,t,null,{},plan);
  const years=plan.rows.map((r,i)=>{
   const {year,first,deepest,recovery}=projection[i];
   return {year,payroll:r.payroll,fixed:r.fixed,income:r.income,instalments:r.instalments,cash:r.cash,
    downside:r.downside,dayOne:r.dayOne44,first,deepest,recovery:recovery?.day};
  });
  const property=Object.fromEntries(Object.keys(G.buildings).map(k=>[k,G.saleValue(w,t,k)]));
  evidence44(t,'opening',{dayEnd,site:site(t),property,years,free:plan.free,reserved:plan.reserved,bank:finance.agree11(w,t),
   role:!!t.policy21,roster:t.roster.map(p=>[p.id,p.age,p.contract,p.joined17,players.wage(p),
   p.loan?.owner,p.loan?.share,players.overall(p),p.coverSlot??null]),licence:t.licence});
 }
 function before(stage){
  if(!G||stage==='day'&&w.day%7)return;
  for(const t of Object.values(w.teams)){
   if(t.insolvent22)continue;
   if(stage==='registration'){
    const entry=competitions.registrationBudget43(w,t);
    evidence44(t,'entry',{entry,roster:t.roster.map(p=>[p.id,p.contract,p.injuredUntil,p.suspended20,p.loan?.owner,p.coverSlot]),
     venues:t.absent9,sponsor:t.sponsor42?.signed,site:site(t)});
    continue;
   }
   if(!t.watch11&&!t.deadline22&&t.cash>=0&&!t.salaryDue22&&!t.playerDue11)continue;
   const report=licence.report11(w,t);
   const payroll=finance.shortTerm42(w,t);
   evidence44(t,'review',{report,payroll,credit:finance.agree11(w,t),due:finance.dueNow42(w,t),deadline:t.deadline22?.day,
    board:t.board20&&[t.board20.risk,t.board20.patience,t.board20.finance,t.board20.debt,t.board20.investment],
    site:site(t),property:Object.fromEntries(Object.keys(G.buildings).map(k=>[k,G.saleValue(w,t,k)])),
    expendable:deals&&t.roster.filter(p=>deals.canRelease11(w,t,p)).map(p=>p.id)});
  }
 }
 if(G?.weeklyReview44){
  const review=G.weeklyReview44;
  G.weeklyReview44=function(...args){
   const result=review.apply(this,args);
   if(result)evidence44(args[1],'weeklyRecovery',{plan:result});
   return result;
  };
 }
 if(G)for(const method of ['saleTerms11','serviceTerms44','emergencySale','endService44']){
  const inner=G[method];if(!inner)continue;
  G[method]=function(...args){
   const [,t,kind]=args;
   if(!t||w.teams[t.id]!==t)return inner.apply(this,args);
   cancellations(t);
   const state={kind:kind||'stand',cash:t.cash,players:t.playerDue11||0,coach:t.salaryDue22||0,
    watch:t.watch11?.level||0,site:site(t)};
   const result=inner.apply(this,args);
   if(method==='saleTerms11'){
    const p=result;
    evidence44(t,'alternative',{...state,terms:p?{sale:p.sale,paid:p.paid,remaining:p.remaining,closing:p.closing,
     saving:p.saving,operations:p.operations42,rent:p.rent42,exit:p.exit44,rebuild:p.rebuild42,support:p.support42}:null});
   }else if(method==='serviceTerms44'){
    if(result)evidence44(t,'serviceQuote',{...state,terms:result});
   }else evidence44(t,method==='emergencySale'?'sale':'settled',{before:state,ok:!!result,after:site(t),
    receipt:t.lastSale,liquidating:!!args[5]?.liquidating,closing:!!w.finished});
   return result;
  };
 }
 function record(stage){
  if(stage==='before-close')projects();
  journal?.snapshot(stage);
  for(const t of Object.values(w.teams)){
   if(stage==='opening')documents(t);
   const current=t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==t.id);
   const fit=current.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day));
   const owns=current.filter(p=>!p.loan),signed=owns.filter(p=>p.contract>1);
   const facts=[t.cash,t.playerDue11||0,t.salaryDue22||0,t.debt20||0,t.watch11?.level||0,t.pending22||false,
    fit.length,signed.length,t.deadline22?.day??null,t.flows?.missions29||0,t.insolvent22||false];
   const f=t.flows||{};
   const signature=JSON.stringify([...facts,f.playerCost11,f.coachPaid11,f.liquidation,t.site37?.mode,t.site37?.history?.length]);
   if(stage==='day'&&last.get(t.id)===signature&&w.day%7!==0&&w.day!==17)continue;
   last.set(t.id,signature);
   const snapshot=stage!=='day'||w.day%7===0||w.day===172;
   const b=snapshot&&!t.insolvent22?finance.budgetForecast(w,t):null;
   const g=t.site37?.desk42;
   records.push([w.year,w.day,stage,t.id,...facts,b?.closing??null,b?.remaining11??null,
    b?.operations??null,b?.maintenance??null,b?.income??null,b?.instalments??null,
    snapshot?current.map(p=>[p.id,players.overall(p),p.contract,players.wage(p),p.loan?.owner||null,
     fit.includes(p),p.mood17?.departure42?.cause||null,p.mood17?.departure42?.status||null,p.mood17?.state??null]):null,
    stage==='registration'?[g?.limit,g?.dates,g?.invoices,g?.payLimit]:null,
    t.flows?.playerPaid11||0,t.flows?.fixed11||0,t.flows?.sponsor20||0,t.flows?.wageCovered42||0,t.watch11?.deadline??null,
    {division:t.division,wages:f.playerCost11||0,coach:f.coachPaid11||0,liquidation:f.liquidation||0,
     site:snapshot?site(t):undefined,ground:f.serviceExit44||0,
     pay:!!deals&&w.day>0&&deals.payDay11(w,Math.round(52*deals.portion11(w)))===w.day}]);
  }
 }
 function watch(object,key,stage){
  const inner=object[key];
  object[key]=function(...args){
   if(stage==='day')projects();
   before(stage);
   const controls=stage==='day'&&dayEnd?Object.values(w.teams).filter(t=>t.watch11?.level>=2||t.playerDue11||t.salaryDue22)
    .map(t=>[t,{cash:t.cash,watch:t.watch11?.level||0,players:t.playerDue11||0,coach:t.salaryDue22||0}]):null;
   const value=inner.apply(this,args);
   if(controls){
    for(const [t,pre] of controls){
     cancellations(t);
     evidence44(t,'hearing',{before:pre,insolvent:!!t.insolvent22,passes:w.day===18?t.commerce9?.money:undefined});
    }
    return value;
   }
   if(stage==='day')finishProjects();
   record(stage);
   if(stage==='registration'||w.day%14===0)flush();
   return value;
  };
 }
 function flush(){
  journal?.flush();
  for(const [year,rows] of evidence)appendFileSync(dir+'/herstel-'+year+'.jsonl.gz',
   gzipSync(rows.join('\n')+'\n',{level:1}));
  evidence.clear();
  if(!records.length)return;
  appendFileSync(dir+'/continuity-'+records[0][0]+'.jsonl.gz',gzipSync(records.map(x=>JSON.stringify(x)).join('\n')+'\n',{level:1}));
  records.length=0;
 }
 watch(licence,'distress22','day');
 watch(competitions,'registration22','registration');
 // After the hearing, the board may cancel works, sell a facility or
 // buy out service. Later transfers and gates can also settle wages.
 // Keep a single daily closing balance, plus the separate decision log.
 if(dayEnd){
  const end=abroad.day42;
  abroad.day42=function(world){
   const result=end.apply(this,arguments);
   if(world===w){
    finishProjects();
    record('day');
    if(w.day%14===0)flush();
   }
   return result;
  };
 }
 if(!w.day)record('opening');
 return {flush,record};
}
