// Recompute after the morning market and before kickoff. A completed
// negotiation, withdrawn offer or dismissed coach must not stop time.
function calendarReplies(w,allDays=false){
 const live=day=>allDays?day>=w.day:day===w.day;
 const list=[];
 if(w.custom||w.finished)return list;
 if(w.private21?.settlementDue34)for(const t of Object.values(w.teams)){
  for(const bill of t.unpaid22||[]){
   const s=bill.settlement34;
   if(bill.user&&s?.dueYear===w.year&&live(s.dueDay))list.push({kind:'settlement',club:t.id,day:s.dueDay});
  }
 }
 for(const x of w.preBids42||[]){
  if(x.year!==w.year||!live(x.due)||!modWorldDeals.controls42(w,x.from))continue;
  const p=w.teams[x.from]?.roster.find(p=>p.id===x.id);
  if(p&&!modWorldMarket.agreement14(w,p)){
   const existing=list.find(r=>r.id===p.id);
   if(existing)existing.day=Math.min(existing.day,x.due);
   else list.push({kind:'pre',club:x.from,id:p.id,name:p.name,day:x.due});
  }
 }
 for(const r of modWorldLoans.requests49(w,true))if(live(r.until)){
  const p=w.teams[r.owner].roster.find(p=>p.id===r.id);
  list.push({kind:'rentRequest',club:modWorldLoans.recipient49(r),...(r.named49?{lender49:r.owner}:{}),buyer:r.buyer,id:r.id,name:p.name,year:r.year,day:r.until,until:r.until,started:r.day});
 }
 const desks=new Set([!w.unemployed20&&w.club,w.owner21?.active]);
 for(const club of desks)if(club)
  for(const a of modWorldPlayerDialogue.dates49(w,w.teams[club]))if(live(a.day))list.push(a);
 if(!w.unemployed20||w.owner21?.active){
  for(const a of modWorldMarket.partners49.replies49(w))if(live(a.day))list.push(a);
  for(const t of Object.values(w.teams))for(const p of t.roster){
   const inv=p.loan?.pact27?.invite44;
   if(!inv||!live(inv.until)||!modWorldLoans.invitation44(w,t,p,3-inv.by))continue;
   const club=inv.by===1?t.id:p.loan.owner;
   list.push({kind:'loan',club,id:p.id,name:p.name,day:inv.until});
  }
 }
 return list;
}
