// Test observer only. Wrap exported decision points, record the return value
// of the real call exactly once and keep all observations outside the save.
import {appendFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
export function observeDecisions(audit,w,dir){
 const {deals,loans,prices,players,recruitment}=audit;
 const q=players.overall,events=[],last=new Map();
 let reports=new Map(),pricesSeen=new Set();
 const top=t=>{
  const five=t.roster.map(p=>[p.id,q(p)]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return {five,rating:five.length===5?five.reduce((s,p)=>s+p[1],0)/5:null}
 };
 function record(event,club,p,data){
  events.push({year:w.year,day:w.day,event,club:club?.id,player:p?.id,rating:p&&q(p),...data})
 }
 function wrap(obj,name,fn){
  const inner=obj[name];if(!inner)return;
  obj[name]=function(...args){return fn(args,()=>inner.apply(this,args))}
 }
 function flush(){
  if(!events.length)return;
  const file=dir+'/season-'+w.year+'-events.jsonl.gz';
  appendFileSync(file,gzipSync(events.map(row=>JSON.stringify(row)).join('\n')+'\n',{level:1}));
  events.length=0;reports.clear();pricesSeen.clear();
 }
 function track(t,reason){
  const before=last.get(t.id),after=top(t);
  const squad=t.roster.map(p=>[p.id,q(p),p.loan?.owner||t.id,p.week17,p.contract]);
  const key=JSON.stringify(squad);
  if(before?.key===key)return;
  if(before){
   const old=new Map(before.squad.map(row=>[row[0],row])),next=new Set(squad.map(row=>row[0]));
   const out=before.squad.filter(row=>!next.has(row[0])),arrive=squad.filter(row=>!old.has(row[0]));
   const change=squad.filter(row=>old.has(row[0])&&old.get(row[0])[1]!==row[1]);
   record(reason,t,null,{before:before.top,after,out,arrive,change,squad});
  }
  last.set(t.id,{key,squad,top:after})
 }
 function snapshot(reason){for(const t of Object.values(w.teams))track(t,reason)}
 snapshot('opening');
 wrap(recruitment,'recruitBetweenSeasons',([world],run)=>{
  flush();snapshot('before-market');
  const result=run();snapshot('market');return result
 });
 wrap(prices,'ceiling28',([,t,report],run)=>{
  const limit=run();reports.set(t.id+'/'+report.id,[q(report),report.confidence,limit]);return limit
 });
 wrap(prices,'follow28',([,t,p,,fit],run)=>{
  const result=run();if(fit>=0&&Number.isFinite(fit)){
   const key=t.id+'/'+p.id;
   if(!pricesSeen.has(key)){
    pricesSeen.add(key);
    record('follow',t,p,{fit:+fit.toFixed(2),plays:p.mood17?.club,owner:p.loan?.owner??p.mood17?.club})
   }
  }return result
 });
 wrap(deals,'aiDeal',([,t,p,s,fee,,,,report],run)=>{
  const d=run();
  record('negotiation',t,p,{plays:s?.id,owner:p.loan?.owner??s?.id,
   report:reports.get(t.id+'/'+p.id)??(report?[q(report),report.confidence]:null),
   fee,accepted:!!d,weekly:d?.weekly,role:d?.role,years:d?.years,signing:d?.fee,alternatives:Object.keys(w.follow28?.[p.id]||{})});
  return d
 });
 wrap(deals,'renewPlan20',([,t,p,assessment],run)=>{
  const d=run();record('renewal',t,p,{previous:p.week17,accepted:!!d,weekly:d?.weekly,signing:d?.fee,
   years:d?.years,role:d?.role,pressure:assessment?.pressure,request:p.mood17?.request});
  return d
 });
 for(const key of ['practice12','develop12'])wrap(deals,key,([,t,p,skill],run)=>{
  const before=q(p),res=run();
  if(before!==q(p)||key==='develop12'){
   record(key,t,p,{owner:p.loan?.owner??t?.id,before,skill,reasons:res?.reasons,minutes:res?.minutes});
   if(t?.roster.includes(p))track(t,key)
  }
  return res
 });
 wrap(loans,'review27',(_,run)=>{snapshot('before-loan-review');const r=run();snapshot('loan-review');return r});
 wrap(deals,'rent20',(_,run)=>{const r=run();snapshot('loan');return r});
 wrap(audit.youth,'review',(_,run)=>{
  const r=run();snapshot('academy');
  for(const t of Object.values(w.teams))for(const p of t.intake14?.players||[]){
   if(p.race29?.offers?.length)record('academy-offers',t,p,{offers:p.race29.offers.map(x=>[x.club,x.weekly,x.years,x.role]),due:p.race29.due});
  }
  return r
 });
 return {flush,close(reason){snapshot(reason);flush()}};
}
