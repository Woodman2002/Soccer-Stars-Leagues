// Proef met dossier 10. Gescheiden kopieën. Geen tijdstap, wedstrijd of betaling buiten de
// aangeboden contracten. De makelaar en de jeugdcommissie mogen afwijzen.
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const sim=process.env.SIM||'../Onderzoek-2.44/poging10/sim-23901-20';
const {world_deals:D,world_recruitment:R,world_emergency:E,world_market:M,world_finance:F,talent29:Y,core_random:{random,hash}}=await engine();
const worker=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const original='67ca772bdc45ee6021e3dca35a4ce55c65edb347f83790e8dc3c6d25286fe09a';
const id='c246',day=Number(process.argv[2]||35);
const data=file(join(sim,'before-3-'+day+'.v8.gz'));
function read(){
 const s=deserialize(gunzipSync(data)),w=s.w,t=w.teams[id];
 assert.equal(s.build,original);
 assert.equal(w.seed,23901);assert.equal(w.perHalf,20);
 assert.ok(w.exact&&w.unemployed20&&!w.coach&&!w.owner21?.active);
 assert.equal(w.year,3);assert.equal(w.day,day);assert.equal(t.name,'Moreirense');
 return {w,t};
}
const fresh=(w,t)=>t.roster.filter(p=>E.playable(w,t,p)).length;
const round=n=>Number.isFinite(n)?Number(n.toFixed(5)):null;
const dates=w=>w.fixtures.map(f=>[f.id,f.h,f.a,f.day,f.sc,f.winner,f.originalDay]);
function risk(w,t,p,terms){
 const result=F.commitment42(w,t,p,terms);
 const row=result.rows[0];
 const pay=F.paymentCalendar43(w,t,p,terms,{today:t.cash-terms.fee,rows:[{...row,without:row.cash}]},172)[0];
 const at=e=>({day:e.day,cash:e.cash,without:e.without});
 const first=pay.events.find(e=>e.cash<0),newGap=pay.events.find(e=>e.cash<0&&e.without>=0);
 return {allowed:result.ok,reason:result.reason,expected:row.cash,downside:row.downside,home:row.home45,
  first:first&&at(first),newGap:newGap&&at(newGap)};
}
const logs={worker,original,day};
for(const route of ['prijs','marktEnJeugd','alleenJeugd']){
 const {w,t}=read(),initial=dates(w),line=logs[route]={before:{count:t.roster.length,fit:fresh(w,t),cash:t.cash}};
 const ids=new Set(t.roster.map(p=>p.id));
 const junior=new Set(Y.list(w,t).map(p=>p.id));
 if(route==='prijs'){
  const d=R.view14(w,t),need=R.recruitmentNeed(t,d);
  line.interested=R.attention14(w,t,'jeugd');line.passes=F.passes45(w,t);
  line.own=Y.list(w,t).map(p=>{
   const value=Y.wanted(w,t,t,p,d,need);
   const request=Y.ask(w,t,t,p,undefined,1);
   const obstacle=Y.blocked(w,t,t,p,request);
   const terms=Y.approach42(w,t,t,p,d,value)?.q;
   return {id:p.id,name:p.name,score:round(value),request:request.weekly,fee:request.fee,obstacle,cost:risk(w,t,p,request),
    ai:terms&&{years:terms.years,weekly:terms.weekly,fee:terms.fee,willing:terms.accept}};
  });
 }else{
  const price=D.aiDeal,score=R.strategy42,delay=M.hold28,offer=Y.offer,conclude=Y.conclude;
  const negotiations=[],reviews=[],proposals=[],firsts=[],answers=[],quotes=[];
  const estimate=F.sustainableSigning;
  F.sustainableSigning=function(a,b,p,fee,relief,start,budget,terms,...r){
   const ok=estimate(a,b,p,fee,relief,start,budget,terms,...r);
   if(b===t&&p&&terms&&terms.years===1&&w.free.some(q=>q.id===p.id)){
    quotes.push({id:p.id,name:p.name,ok,terms:structuredClone({...terms,weekly:p.week17,fee:fee-D.due20(w,t),start,relief})});
   }
   return ok;
  };
  D.aiDeal=function(a,b,p,s,f,r,flags,g,report,q={},years){
   const value=price(a,b,p,s,f,r,flags,g,report,q,years);
   if(b===t)negotiations.push({id:p.id,name:p.name,from:s?.id||'free',years:q.duration,weekly:q.proposedWeekly,fee:q.proposedSigning,reject:q.rejection,ready:!!value});
   return value;
  };
  R.strategy42=function(a,b,p,n,v,o){
   const g=score(a,b,p,n,v,o);
   if(b===t)reviews.push({id:p.id,name:p.name,years:o.deal.years,wage:o.deal.weekly,fee:o.deal.fee,sport:round(v),score:round(g.score)});
   return g;
  };
  M.hold28=function(a,b,x,...r){
   const wait=delay(a,b,x,...r);
   if(b===t)proposals.push({id:x.p.id,name:x.p.name,from:x.seller?.id||'free',years:x.deal.years,weekly:x.deal.weekly,fee:x.deal.fee,wait});
   return wait;
  };
  Y.offer=function(a,b,s,p,wage,years,ai){
   const error=offer(a,b,s,p,wage,years,ai);
   if(b===t)firsts.push({id:p.id,name:p.name,from:s.id,wage,years,ai,error});
   return error;
  };
  Y.conclude=function(a,b,p){
   const result=conclude(a,b,p);
   if(b===t)answers.push({id:p.id,name:p.name,accepted:result});
   return result;
  };
  if(route==='marktEnJeugd')R.recruitBetweenSeasons(w,random(hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
  line.afterSearch={count:t.roster.length,fit:fresh(w,t),cash:t.cash};
  Y.review(w);
  F.sustainableSigning=estimate;
  Object.assign(D,{aiDeal:price});Object.assign(R,{strategy42:score});Object.assign(M,{hold28:delay});Object.assign(Y,{offer,conclude});
  Object.assign(line,{negotiations,reviews,proposals,firsts,answers});
  if(quotes.length){
   // Price on another original copy. No registration is present here.
   const before=read();
   line.costs=quotes.map(({id,name,ok,terms})=>{
    const p=before.w.free.find(a=>a.id===id);
    const proposal={...p,week17:terms.weekly};
    const options=Object.keys(terms.options20||{}).filter(k=>terms.options20[k]);
    return {id,name,ok,options,fee:terms.fee,weekly:terms.weekly,...risk(before.w,before.t,proposal,terms)};
   });
  }
  line.after={count:t.roster.length,fit:fresh(w,t),cash:t.cash,waiting:w.tenders28?.filter(x=>x.buyer===id).map(x=>[x.id,x.due])||[],
   gained:t.roster.filter(p=>!ids.has(p.id)).map(p=>({id:p.id,name:p.name,weekly:p.week17,years:p.contract,own:junior.has(p.id),fit:E.playable(w,t,p)}))};
  assert.equal(new Set(t.roster.map(p=>p.id)).size,t.roster.length);
  for(const p of line.after.gained){
   assert.ok(p.years>0&&p.weekly>0&&!w.free.some(q=>q.id===p.id)&&!Y.list(w,t).some(q=>q.id===p.id));
   assert.ok(proposals.some(q=>q.id===p.id)||firsts.some(q=>q.id===p.id&&!q.error));
  }
 }
 assert.equal(w.day,day);assert.equal(w.year,3);assert.deepEqual(dates(w),initial);
}
if(worker===original&&day===35){
 assert.equal(logs.marktEnJeugd.after.count,5);assert.equal(logs.marktEnJeugd.after.fit,4);
 assert.equal(logs.alleenJeugd.after.count,5);assert.equal(logs.alleenJeugd.after.fit,4);
 assert.equal(logs.prijs.own.filter(p=>p.obstacle.includes('tekort')).length,5);
}
console.log(JSON.stringify(logs,null,2));
