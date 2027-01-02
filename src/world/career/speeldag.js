// A stop is a single point on the calendar. Looking at another date does
// not enter this function. The worker and the offline fallback both do.
function marketDeadline346(w){
 const last=o=>o.state==='counter'&&o.expires===w.day;
 return w.offers.some(last)||w.teams[w.owner21?.active]?.offers22?.some(last)||
  modWorldIncoming.both42(w).some(o=>o.until===w.day)||
  w.crossBids42?.some(o=>o.year===w.year&&!o.authorized&&o.due===w.day&&
   modWorldDeals.controls42(w,o.from)&&w.teams[o.from]?.roster.some(p=>p.id===o.id));
}
function moments346(w,options,stop){
 const clock=modWorldMarket.clock346;
 const to=options.minute346;
 if(stop&&Number.isInteger(to)&&(to<=clock.now(w)||to>=clock.midnight))return true;
 for(;;){
  const next=clock.next(w,stop&&!!options.interactive346);
  if(stop&&Number.isInteger(to)&&(next==null||to<next)){
   w.minute346=to;clock.settle(w);return true;
  }
  if(next==null)return false;
  if(next===clock.midnight){
   w.minute346=clock.midnight-1;
   clock.missed(w);
   if(stop)return true;
   continue;
  }
  w.minute346=next;
  const reports=clock.deliver(w),transfers=clock.settle(w);
  let friendly=false;
  for(const x of (w.friendlyRequests||[]).slice()){
   if(x.at346!==next||!w.friendlyRequests.includes(x))continue;
   friendly=true;delete x.at346;
   const messages=[];
   reviewFriendly(w,x,messages);
   for(const msg of messages)note(w,msg);
  }
  // Calendar preferences affect pauses only. Deliver *all* simultaneous
  // events first, even if a single one of them is enough to stop the clock.
  const prefs=options.stops346;
  if(stop&&(!prefs||clock.deadline(w)&&next===clock.evening||
   reports&&prefs.reports||transfers&&(prefs.transfers||marketDeadline346(w))||
   friendly&&(prefs.friendly||w.friendlyRequests?.some(x=>x.until===w.day))))return true;
 }
}
