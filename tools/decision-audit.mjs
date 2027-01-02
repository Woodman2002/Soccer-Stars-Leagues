// Test observer only. Wrap exported decision points, record the return value
// of the real call exactly once and keep all observations outside the save.
import {appendFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
export function observeDecisions(audit,w,dir){
 const {deals,loans,prices,players,recruitment,market,abroad}=audit;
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
  const inner=obj?.[name];if(!inner)return;
  obj[name]=function(...args){return fn(args,()=>inner.apply(this,args))}
 }
 // The price of a near-term shortfall is an input to a judgement, not
 // a refusal or a signing. Keep only actual incremental shortfalls, once
 // per distinct set of conditions. No second call or input mutation.
 const risks=new Set();
 wrap(audit.finance,'payPressure44',([world,t,p,terms],run)=>{
  const risk=run();
  if(!risk||!p||!t||world.year!==w.year||world.day!==w.day||w.teams[t.id]!==t)return risk;
  const {day:peakDay,...effect}=risk;
  const row={year:w.year,day:w.day,event:'payment-risk44',club:t.id,player:p.id,cash:t.cash,
   risk:t.board20?.risk,finance:t.board20?.finance,
   route:terms.academy44?'academy':terms.renew?'renew':terms.loan?'loan':terms.summer42?'summer':'deal',
   fee:terms.fee||0,weekly:terms.weekly,years:terms.years,role:terms.role,share:terms.share,
   mandatory:terms.must28||undefined,instalment:terms.instalment||undefined,start:terms.start,
   peakDay,...effect};
  const key=JSON.stringify(row);
  if(!risks.has(key)){risks.add(key);events.push(row)}
  return risk;
 });
 function flush(){
  if(!events.length)return;
  const file=dir+'/season-'+w.year+'-events.jsonl.gz';
  appendFileSync(file,gzipSync(events.map(row=>JSON.stringify(row)).join('\n')+'\n',{level:1}));
  events.length=0;reports.clear();pricesSeen.clear();risks.clear();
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
 // Record only club decisions already made by the real search. A
 // discussed option can still be rejected or lost before settlement.
 wrap(deals,'loanSearch42',(_,run)=>{
  const search=run(),rank=search.shortlist;
  search.shortlist=function(t,depth,need,options){
   const bids=rank.apply(this,arguments);
   if(bids.length&&options&&!options.discussed){
    const choices=options.choices.map(x=>[x.p.id,x.seller?.id||'free',x.fee,x.deal.weekly,x.fit,!!x.bid?.loan]);
    record('loan-list',t,bids[0].p,{choices,held:options.held,heldPay:options.heldPay,
     chosen:bids[0].score>(choices[0]?.[4]??0),options:bids.map(x=>[x.p.id,x.t.id,x.fee,x.share,x.score,q(x.prospect),x.prospect.confidence,x.pact.minutesHome,x.pact.minutesAway])});
   }
   return bids
  };
  return search
 });
 // The new wage and contract length can immediately change a valuation.
 // Capture the guide before the signature. Keep scouting, negotiation,
 // a submitted offer and registration distinct even for same-day deals.
 const guide=p=>({marketValue:players.value?.(p),previous:p.week17??p.prior20?.wage,contract:p.contract,
  reference:w.labour11?.[q(p)]??players.scale11?.(q(p))});
 wrap(prices,'openingFee42',([,t,p,s,report,,ask,limit],run)=>{
  const reply=run();
  record('fee-opening',t,p,{...guide(p),prior:s.id,ask,limit,openingFee:reply.fee,
   estimate:q(report),competition:reply.competition});
  return reply;
 });
 wrap(market,'feeRace42',([,s,p,t,current,fee],run)=>{
  const reply=run();
  if(reply.competition)record('fee-counter',t,p,{prior:s.id,marketValue:players.value(p),
   original:fee,previousAsk:current.ask,counter:reply.ask});
  return reply;
 });
 // The submitted terms need not survive a second move on the same day.
 // Record only scalar prices, before replacing the old terms and after
 // the real signature. An explicit zero distinguishes absence from a
 // missing observation in an earlier run.
 const right45=p=>Math.min(p.exit20||Infinity,p.terms20?.buyout||Infinity);
 const exit45=p=>Number.isFinite(right45(p))?right45(p):0;
 const quote45=options=>({buyout45:options?.buyout||0,dropPrice45:options?.dropPrice42||0});
 // A later renewal can rewrite the clauses, even before the next
 // checkpoint. Copy scalar commitments at each signature. An absent
 // terms49 field in an older archive means unknown, not zero.
 const clauses49=x=>({appearance:x?.appearance||0,goal28:x?.goal28||0,promotion:x?.promotion||0,
  title28:x?.title28||0,europe28:x?.europe28||0,adjust:!!x?.adjust,extend:!!x?.extend});
 wrap(deals,'sign17',([p,t,,deal],run)=>{
  const before=guide(p),prior=p.mood17?.club??p.prior20?.club,age=p.age,previousExit45=exit45(p);
  const previousTerms49=clauses49(p.terms20);
  const r=run();
  record('signed',t,p,{...before,prior,age,previousTerms49,terms49:clauses49(p.terms20),previousExit45,exit45:exit45(p),...quote45(p.terms20),opening:deal.opening42,weekly:p.week17,
   years:p.contract,signing:deal.fee,role:deal.role});
  return r;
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
 wrap(deals,'aiDeal',(args,run)=>{
  const [,t,p,s,fee,,,guaranteed=fee,report]=args,review=args[9]??{};
  // The recruitment desk itself reads the rejection to distinguish a
  // payment problem from a refusal. Always keep its original reference.
  const cash=t.cash;
  args[9]=review;
  const d=run();
  record('negotiation',t,p,{...guide(p),opening:d?.opening42,...review,cash,guaranteed,plays:s?.id,owner:p.loan?.owner??s?.id,
   report:reports.get(t.id+'/'+p.id)??(report?[q(report),report.confidence]:null),
   fee,accepted:!!d,weekly:d?.weekly,role:d?.role,years:d?.years,signing:d?.fee,alternatives:Object.keys(w.follow28?.[p.id]||{})});
  return d
 });
 wrap(deals,'retention20',([,t,p,pending],run)=>{
  const d=run(),request=p.mood17?.departure42;
  if(!pending&&p.contract===1)record('retention',t,p,{cash:t.cash,arrears:t.playerDue11||0,
   listed:p.available20===w.year,retain:d.retain,exit:d.exit,bridge:d.bridge,shortage:d.shortage,
   contribution:d.contribution,request:p.mood17?.request,cause:request?.cause,status:request?.status,
   promise:p.mood17?.promise20?.kind});
  return d
 });
 wrap(deals,'renewPlan20',(args,run)=>{
  const [,t,p,assessment]=args;
  const review=args[5]??={};
  if(t.watch11?.level||t.playerDue11||t.roster.length<=7||assessment?.shortage>0)review.variants44=[];
  const rivals=[...(w.preBids42||[]),...(w.tenders28||[]),...(w.crossBids42||[])].filter(x=>x.id===p.id)
   .map(x=>[x.to??x.buyer,x.day??null,x.due]);
  const d=run();record('renewal',t,p,{previous:p.week17,oldRole:p.mood17?.role,oldYears:p.contract,
   cash:t.cash,arrears:t.playerDue11||0,watch:t.watch11?.level,rivals,accepted:!!d,weekly:d?.weekly,signing:d?.fee,
   years:d?.years,role:d?.role,pressure:assessment?.pressure,request:p.mood17?.request,
   listed:p.available20===w.year,review});
  return d
 });
 for(const key of ['practice12','develop12'])wrap(deals,key,([,t,p,skill],run)=>{
  const before=q(p),res=run();
  if(before!==q(p)||key==='develop12'){
   record(key,t,p,{owner:p.loan?.owner??t?.id,before,skill,reasons:res?.reasons,minutes:res?.minutes});
   if(t&&!t.outside42&&t.roster.includes(p))track(t,key)
  }
  return res
 });
 wrap(loans,'review27',(_,run)=>{snapshot('before-loan-review');const r=run();snapshot('loan-review');return r});
 wrap(deals,'rent20',(_,run)=>{const r=run();snapshot('loan');return r});
 wrap(audit.youth,'review',(_,run)=>{
  const r=run();snapshot('academy');
  function youth(t,p){
   if(p.race29?.offers?.length)record('academy-offers',t,p,{offers:p.race29.offers.map(x=>[x.club,x.weekly,x.years,x.role]),due:p.race29.due});
  }
  for(const t of Object.values(w.teams))for(const p of t.intake14?.players||[])youth(t,p);
  for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])if(p.young42)youth(n.employer42,p);
  return r
 });
 // Only observe real proposals. A hold is neither a contract nor proof of
 // acceptance. Retain the winning registration separately from all offers.
 wrap(market,'preBid42',([,t,s,p,b],run)=>{
  const reply=run();
  const known44=reply.deal?w.preBids42?.find(o=>o.id===p.id&&o.to===t.id)?.known44:undefined;
  record('pre-offer',t,p,{known44,...guide(p),prior:s.id,age:p.age,weekly:b.weekly,signing:b.sign,years:b.years,role:b.role,
   reason:reply.reason,due:reply.due,submitted:!!reply.deal});
  return reply;
 });
 wrap(market,'resolvePre42',(_,run)=>{
  const bids=(w.preBids42||[]).filter(o=>o.due<=w.day);
  const r=run();
  for(const [id,rows] of Object.entries(Object.groupBy(bids,x=>x.id))){
   const seller=w.teams[rows[0].from]||abroad.employer42(w,rows[0].from);
   const p=seller?.roster.find(x=>x.id===id);
   const target=w.summer42?.find(x=>x.id===id);
   record('pre-decision',seller,p,{player:id,winner:target?.to,kept:p?.contract>1,assessment:r?.get(id),
    offers:rows.map(x=>[x.to,x.weekly,x.years,x.role,x.sign])});
  }
  return r;
 });
 // Observe the actual candidate check once. An earlier enquiry isn't
 // a competing offer. A rejected, expired or unfunded bid is not valid.
 const dates=new WeakMap(),crossChecks=new WeakMap();
 let comparing;
 wrap(market,'liveCandidate44',([,p,x],run)=>{
  const result=run();
  if(comparing?.player===p.id)comparing.bids.push({club:x.buyer,day:dates.get(x)??x.searchDay42??null,
   due:x.due,owner:x.owner,fee:x.fee,valid:!!result});
  return result;
 });
 wrap(market,'live28',([,p],run)=>{
  const previous=comparing;
  comparing={player:p.id,bids:[]};
  const winner=run();
  record('live-choices44',winner?.buyer,p,{bids:comparing.bids});
  comparing=previous;
  return winner;
 });
 wrap(abroad,'check42',([,,,,bid],run)=>{
  const result=run();
  if(bid?.due!=null)crossChecks.set(bid,{valid:!result.reason,reason:result.reason});
  return result;
 });
 wrap(recruitment,'combinations44',([,t,options,held,heldPay,heldLater],run)=>{
  const result=run();
  record('package44',t,null,{cash:t.cash,held,heldPay,heldLater:heldLater||undefined,
   options:options.map(x=>[x.p.id,x.seller?.id||'free',x.deal.weekly,x.deal.fee,x.deal.years,x.fee,x.fit]),
   alternatives:result.alternatives,chosen:result.selected?.map(x=>x.p.id)});
  return result;
 });
 wrap(market,'endPre42',([,t],run)=>{
  const before=(w.summer42||[]).filter(x=>x.from===t.id||x.to===t.id);
  const result=run();
  for(const x of before)if(!w.summer42?.includes(x))
   record('pre-cancel44',t,null,{player:x.id,from:x.from,to:x.to,signing:x.signing,signed:x.day});
  return result;
 });
 wrap(market,'arrivePre42',(_,run)=>{
  const due=(w.summer42||[]).slice();
  const r=run();
  for(const o of due){
   const t=w.teams[o.to]||abroad.employer42(w,o.to);
   const p=t?.roster.find(x=>x.id===o.id);
   const why=p?'registered':w.globe20?.retired?.some(x=>x[0]===o.id)?'retired':
    !t||t.insolvent22?'employer':w.free.some(x=>x.id===o.id&&x.prior20?.club===o.from)?'linked':'registration';
   record('pre-arrival',t,p,{player:o.id,to:o.to,prior:o.from,signed:o.day,registered:!!p,why,weekly:o.weekly,signing:o.signing,years:o.years,role:o.role});
  }
  return r;
 });
 wrap(market,'hold28',([,t,b],run)=>{
  const right=exit45(b.p);
  const held=run();
  const offer=held&&w.tenders28?.find(o=>o.id===b.p.id&&o.buyer===t.id);
  if(offer&&!dates.has(offer))dates.set(offer,w.day);
  if(!b.seller){
   const d=b.deal;
   record('free-proposal',t,b.p,{...guide(b.p),opening:d.opening42,held,age:b.p.age,prior:b.p.prior20?.club,origin:b.p.origin42?.employer,weekly:d.weekly,signing:d.fee,role:d.role,years:d.years,
    due:held?w.tenders28?.find(o=>o.id===b.p.id&&o.buyer===t.id)?.due:undefined});
  }else{
   const d=b.deal;
   record('transfer-proposal',t,b.p,{...guide(b.p),exit45:right,...quote45(d.options20),prior:b.seller.id,age:b.p.age,held,due:offer?.due,split:!!d.options20?.split,sellOn:b.sellOn,
    fee:b.fee,guaranteed:b.fee,weekly:d.weekly,opening:d.opening42,signing:d.fee,years:d.years,role:d.role});
  }
  return held;
 });
 wrap(market,'resolve28',(_,run)=>{
  const due=(w.tenders28||[]).filter(o=>o.due<=w.day&&o.owner==='free');
  const r=run();
  for(const [id,bids] of Object.entries(Object.groupBy(due,o=>o.id))){
   if(w.tenders28?.some(o=>o.id===id))continue;
   const winner=bids.find(o=>(w.teams[o.buyer]?.roster??w.globe20?.nations?.['n'+o.buyer.slice(3)]?.depth21)?.some(p=>p.id===id));
   record('free-resolution',null,null,{player:id,winner:winner?.buyer??null,
    offers:bids.map(o=>[o.buyer,o.deal.weekly,o.deal.years,o.deal.role,o.deal.fee])});
   if(winner&&w.teams[winner.buyer])track(w.teams[winner.buyer],'free-tender');
  }
  return r;
 });
 wrap(deals,'bid42',([,t,p,offer,report,options],run)=>{
  const d=run();
  if(p.origin42||t.outside42)record('international-terms',t,p,{
   age:p.age,origin:p.origin42?.employer,prior:p.prior20?.club,estimate:report&&q(report),renew:!!options?.renew,
   willing:offer?.willing,reason:offer?.reason,demand:offer?.weekly,minimum:offer?.minimum,role:offer?.role,
   share:offer?.share42,stage:offer?.stage42,reference:offer?.reference42,accepted:!!d,weekly:d?.weekly,fee:d?.fee});
  return d;
 });
 for(const key of ['candidate42','expiryCandidate42'])wrap(abroad,key,([,t,s,p,report],run)=>{
  const b=run();
  record('international-search',t,p,{from:s.id,age:p.age,estimate:q(report),confidence:report.confidence,expiry:key==='expiryCandidate42',
   feasible:!!b,fit:b?.fit,loan:b?.bid?.loan,fee:b?.fee,weekly:b?.deal.weekly});
  return b;
 });
 wrap(abroad,'submit42',([,t,s,p,b],run)=>{
  const answer=run();
  record('international-offer',t,p,{...guide(p),from:s.id,age:p.age,fee:b.fee,weekly:b.weekly,sign:b.sign,expiry:b.expiry,loan:b.loan,
   refused:answer.reason||undefined,counter:answer.counter,due:answer.due});
  return answer;
 });
 wrap(abroad,'activate42',(_,run)=>{
  const bids=(w.expiring42||[]).filter(o=>o.year===w.year-1);
  const r=run();
  for(const o of bids)record('international-expiry',null,null,{player:o.id,club:o.to,from:o.from,
   free:w.free.some(p=>p.id===o.id),live:!!(w.tenders28?.some(x=>x.id===o.id&&x.buyer===o.to)||w.offers?.some(x=>x.id===o.id&&x.state!=='done'))});
  return r;
 });
 wrap(abroad,'settle42',(_,run)=>{
  const due=(w.crossBids42||[]).filter(o=>o.year===w.year&&o.due<=w.day);
  const mark=w.foreignFlows42?.length||0;
  const r=run(),flows=w.foreignFlows42?.slice(mark)||[];
  for(const [id,bids] of Object.entries(Object.groupBy(due,o=>o.id))){
   const moved=flows.find(x=>x.id===id);
   record('cross-resolution',null,null,{player:id,offers:bids,flow:moved??null,
    valid44:bids.map(b=>crossChecks.get(b)??{valid:false,reason:b.authorized?'not available':'no permission'})});
   if(moved&&w.teams[moved.club])track(w.teams[moved.club],'cross-market');
  }
  return r;
 });
 return {flush,close(reason){snapshot(reason);flush()}};
}
