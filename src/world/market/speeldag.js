// Transfers and friendly replies use the same local game clock. Day numbers
// stay integral. The day still belongs to the season calendar, not Date.now().
const clock346=(()=>{
 const start=9*60,midnight=24*60,evening=22*60;
 const now=w=>w.minute346??start;
 const show=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const stamp=n=>n.minute346==null?'':' · '+show(n.minute346);
 const deadline=w=>!w.custom&&!w.finished&&(w.day===26||w.day===end16(w));
 // Separate calendar signal for an actual response from either human
 // desk. Both desks share the inbox. Don't persist a pending stop or
 // infer one from a bid which might already have been withdrawn.
 const transfers=new WeakMap();
 function transfer(w,message,club){
  const entry=note(w,message,club);
  transfers.set(w.news,entry);
  return entry;
 }
 const lastTransfer=w=>transfers.get(w.news);
 // The underlying report is already available in its department. Only
 // the non-urgent notification moves to the afternoon. Never hold an
 // invitation, medical decision, licence warning or reaction deadline.
 const reports=new WeakMap();
 function report(w,message,hour,club,study346){
  const item=note(w,message,club);
  if(study346)item.study346=study346;
  reports.set(item,hour*60);
 }
 function plan(w){
  for(let i=0;i<w.news.length;){
   const item=w.news[i];
   if(item.day!==w.day||item.year!==w.year)break;
   const at=reports.get(item);
   if(!(at>now(w))){i++;continue}
   (w.post346??=[]).unshift({at,msg:item.msg,club:item.office32,...item.study346&&{study346:item.study346}});
   w.news.splice(i,1);
  }
 }
 function deliver(w){
  if(!w.post346)return false;
  const before=w.post346.length;
  for(const item of w.post346)if(item.at<=now(w)){
   const entry=note(w,item.msg,item.club);
   if(item.study346)entry.study346=item.study346;
  }
  w.post346=w.post346.filter(item=>item.at>now(w));
  if(!w.post346.length)delete w.post346;
  return before>(w.post346?.length||0);
 }
 // A missed callback stays in the outbox until the cutoff or an actual
 // signing elsewhere. It cannot participate in a comparison in the meantime.
 const contender=o=>o.state==='open'&&o.at346!==midnight;
 const timed=o=>o.state==='open'&&o.at346!=null;
 function later(w,o){
  return timed(o)&&o.due===w.day&&o.at346>now(w);
 }
 // The response interval is fixed for this conversation, independent of
 // price or outcome. Withdrawing or reloading cannot reroll the interval.
 function delay(w,from,to,id){
  return 30*(1+hash([w.seed,w.year,w.day,from,to,id,'reply'].join('/'))%8);
 }
 const arrival=(w,o)=>now(w)+delay(w,w.club,o.owner,o.id);
 function send(w,o){
  if(!o||o.state!=='open'||o.due!==w.day||o.at346!=null)return;
  const at=arrival(w,o);
  if(at>=midnight&&o.expires>w.day){
   o.due=w.day+1;
   return;
  }
  // 24:00 denotes a missed cutoff. Never register or charge this deal.
  o.at346=Math.min(midnight,at);
  if(o.at346<midnight){
   // Share a single review slot, including on a save between submissions.
   for(const [,list] of entries14(w))for(const other of list){
    if(other.id===o.id&&later(w,other)&&other.at346<midnight)
     o.at346=other.at346=Math.max(other.at346,o.at346);
   }
  }
 }
 function waiting(w,id){
  return entries14(w).some(([,list])=>list.some(o=>o.id===id&&contender(o)&&later(w,o)));
 }
 function next(w,closing=true){
  if(w.custom||w.finished)return;
  let at=closing&&deadline(w)&&now(w)<evening?evening:Infinity;
  // The player compares outstanding offers together. Do not stop on
  // a reply which must still wait for the other desk.
  const groups=new Map();
  for(const [,list] of entries14(w))for(const o of list)if(later(w,o)){
   if(o.at346===midnight)at=Math.min(at,midnight);
   else groups.set(o.id,Math.max(o.at346,groups.get(o.id)||0));
  }
  for(const time of groups.values())at=Math.min(at,time);
  for(const item of w.post346||[])at=Math.min(at,item.at);
  for(const r of w.friendlyRequests||[])if(r.due===w.day&&r.at346>now(w))at=Math.min(at,r.at346);
  return Number.isFinite(at)?at:undefined;
 }
 function settle(w){
  // Take all simultaneous replies out of the queue before comparing the
  // two offices. No daily training, AI recruitment or payroll at this step.
  const due=[];
  for(const [club,list] of entries14(w)){
   for(const o of [...list])if(timed(o)&&o.due===w.day&&o.at346<=now(w)){
    delete o.at346;
    due.push([club,o]);
   }
  }
  if(!due.length)return;
  const offices=new Set(due.map(([t])=>t));
  for(const [t,list] of entries14(w)){
   if(list.some(o=>contender(o)&&due.some(([,other])=>o.id===other.id)))offices.add(t);
  }
  for(const t of offices){
   if(!w.unemployed20&&t.id===w.club)settleOffers(w);
   else modWorldDeals.ownerDesk22(w,t,settleOffers);
  }
  resolve28(w);
  for(const [t,o] of due){
   if(o.state==='done'&&o.reason17&&!w.news.some(n=>n.day===w.day&&n.year===w.year&&n.minute346===now(w)&&n.msg.includes(o.name)))
    note(w,o.name+' · '+o.reason17,t.id);
  }
  return true;
 }
 function missed(w){
  for(const [club,list] of entries14(w))for(const o of [...list]){
   if(!timed(o)||o.at346!==midnight||o.due!==w.day)continue;
   const desk=!w.unemployed20&&club.id===w.club?w:modWorldDeals.office42(w,club);
   o.reason17='Geen akkoord vóór het verstrijken van de termijn.';
   delete o.at346;o.state='done';
   logBid(desk,o,'Verlopen');list.splice(list.indexOf(o),1);
   note(desk,o.name+' · '+o.reason17,club.id);
  }
 }
 return {now,show,stamp,deadline,delay,arrival,contender,send,next,settle,missed,waiting,later,report,plan,deliver,transfer,lastTransfer,start,evening,midnight};
})();
