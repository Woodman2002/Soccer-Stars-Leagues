// The ability to field a team is checked at registration and kick-off.
// A signed agreement, a loan or insolvency can prevent a new sale.
// A shortage is a real risk for whoever decides, not a transfer veto.
function canRelease11(w,t,p){
 return !!t&&!t.insolvent22&&!!p&&!p.loan&&p.coverSlot==null&&p.contract>0&&
  t.roster.includes(p)&&!modWorldMarket.agreement14(w,p)
}
// A closed registration is distinct from a quiet week or a cup draw
// still to come. Check the real calendar as well as the admission flag.
function noFixtures45(w,t){
 if(w.finished||w.custom||!t?.pending22||t.outside42||t.insolvent22||
    (w.registered42!==w.year&&t.founded21?.wait42!==w.year))return false;
 return !modWorldRecruitment.fixtures14(w,t).some(f=>!f.sc&&!f.withdrawn22&&
  f.day>=w.day&&(f.h===t.id||f.a===t.id));
}
function noFieldRisk45(w,t,p){
 return p?.contract===1&&!p.terms20?.extend&&noFixtures45(w,t)&&canRelease11(w,t,p);
}
function releaseRisk42(w,t,p,departures){
 const later=modWorldMarket.deferred14(w,t.id);
 if(noFixtures45(w,t)){
  const next=modWorldRecruitment.entryGroup43(w,t,1);
  const available=next.filter(x=>x.id!==p.id&&!departures?.has(x.id)).length;
  return {later,available,short:Math.max(0,5-available),next45:true,
   expires45:noFieldRisk45(w,t,p),option45:p.contract===1&&!!p.terms20?.extend};
 }
 let available=later?modWorldRecruitment.handover42(w,t,164,p,departures):0;
 if(later)return {later,available,short:Math.max(0,5-available)};
 for(const x of t.roster){
  if(x===p||x.contract<=0||x.loan?.owner===t.id||departures?.has(x.id)||x.coverSlot!=null)continue;
  if(!modWorldEmergency.playable(
    w.finished&&x.health21?.[0]===w.year+1?{year:w.year+1,day:0}:w,t,x))continue;
  available++;
 }
 return {later,available,short:Math.max(0,5-available)}
}
function combinedSale42(w,t,p,departures){
 if(!canRelease11(w,t,p))return false;
 const offer=departures?.get?.(p.id)?.best;
 if(controls42(w,t)||offer&&offer.fee>=modWorldPrices.clause28(p))return true;
 const gap=releaseRisk42(w,t,p,departures);
 // Zero exposure cannot require a positive appetite for sporting risk.
 // The buyer, the contract and the actual fee still need approval.
 if(gap.expires45)return true;
 // A team may still have seven for today's match but be selling
 // one of the last five signed for registration. A player already
 // leaving in summer cannot create this second loss.
 const b=t.board20;
 let forward=0;
 if(p.contract>1&&!w.finished&&!w.custom&&
    (w.day>17||w.registered42===w.year||t.founded21?.wait42===w.year)){
  const next=modWorldRecruitment.entryGroup43(w,t,1);
  if(next.some(x=>x.id===p.id)){
   const remaining=next.filter(x=>x.id!==p.id&&!departures?.has(x.id)).length;
   if(remaining<5&&remaining<gap.available){
    // Time to negotiate and risk appetite influence this assessment.
    // Charge only the incremental shortage, never both losses in full.
    const time=Math.max(0,end16(w)-w.day)+17;
    forward=(Math.min(5,gap.available)-remaining)*(b.ambition+b.patience)*(1-b.risk)/(1+time/26);
   }
  }
 }
 if(gap.available>=7&&!forward)return true;
 const distress=recoverySale11(w,t);
 const start=gap.later?164:w.day;
 const dates=modWorldRecruitment.fixtures14(w,t).filter(f=>!f.sc&&!f.withdrawn22&&f.day>=start&&
  (f.h===t.id||f.a===t.id)).map(f=>f.day);
 // Prior to a new draw the club can still miss registration.
 const time=dates.length?Math.min(...dates)-start:Math.max(0,end16(w)-start);
 const urgency=1/(1+time/7);
 // Losing one of two substitutes is a smaller exposure than losing
 // the last one. Only the current marginal decision is priced here.
 // Only a right that could actually survive until the next entry
 // can cost this club a place. Keep a live extension option at risk.
 const cover=gap.available>=7?0:gap.short||b.immediate/(gap.available-4);
 const pressure=forward+cover*(urgency+b.ambition+b.patience*(1-b.risk));
 const promised=offer&&p.terms20?.step42===true&&modWorldPrices.stepUp42(w,t,departures.get(p.id).buyer);
 const exit=promised||p.mood17?.request==='Transfer'||p.available20===w.year;
 const available=offer?(offer.deal?.options20?.split?Math.ceil(offer.fee/2):offer.fee):0;
 const saving=available/(available+Math.max(1,modCorePlayers.value(p)));
 const relief=(distress?1+b.finance:0)+b.risk*(exit?1+b.finance:.5)+saving*b.finance;
 return relief>pressure
}
// Depth is a sporting preference of the AI board. A club with overdue
// payroll, an overdraft or an uncovered recovery plan may trade depth for
// liquidity. A completed sale can remove that need before the next offer.
function recoverySale11(w,t){
 if(modWorldCoachFinance.arrears45(w,t)>0)return true;
 if(t.cash<0&&(t.outside42||!modWorldFinance.bridgeLine44(w,t).backed))return true;
 const watch=t.watch11;
 return !!(watch?.level>=3&&(watch.deficit>0||watch.shortfall>0)&&
  (t.cash<due20(w,t)||(modWorldFinance.budgetForecast(w,t)?.closing??0)<0))
}
function sellerOpen11(w,t,p,buyer=null){
 if(!canRelease11(w,t,p))return false;
 if(controls42(w,t)||p.exit20||Number.isFinite(modWorldPrices.clause28(p)))return true;
 if(p.terms20?.step42===true&&modWorldPrices.stepUp42(w,t,buyer))return true;
 if(t.roster.length<=5&&!combinedSale42(w,t,p))return false;
 if(noFieldRisk45(w,t,p)||recoverySale11(w,t))return true;
 const d=modWorldMarket.deferred14(w,t.id)?modWorldRecruitment.opening14(w,t):modWorldRecruitment.view14(w,t),plan=d.plan;
 const willing=p.mood17?.request==='Transfer'||p.mood17?.state===3||p.available20===w.year;
 const timing=w.finished?0:unitWindow14(w);
 const reserve=modWorldRecruitment.reserve14(w,t,p,d);
 // The board can hear an offer even for its last reserve. An injury
 // cluster, poor alternatives and a short deadline can change its answer.
 const exposure=Math.max(0,d.pressure+1)*(.45+plan.insight*.45+timing*.3)+
   Math.max(0,reserve.value)*.28;
 const tolerance=1+plan.risk*2+plan.confidence*.5+(willing?1.45:0)+
  Number(p.contract===1)*plan.finance;
 return exposure<tolerance;
}
function unitWindow14(w){
 return w.day<=26?bound20(w.day/26):w.day>=164?bound20((w.day-164)/(end16(w)-164)):0;
}
// Review sale candidates before the transfer desks open. An asking
// price is not income. Only an accepted offer changes the books.
function advertise43(w,t,p){
 if(p.available20!==w.year){
  p.available20=w.year;
  p.recovery43={year:w.year,day:w.day,club:t.id};
  w.globe20.activity.advertised=(w.globe20.activity.advertised||0)+1;
 }
}
function listingAge43(w,t,p){
 const ad=p.recovery43;
 return p.available20===w.year&&ad?.year===w.year&&ad.club===t.id?Math.max(0,w.day-ad.day):0;
}
function listForRecovery11(w,t){
 if(controls42(w,t)||t.insolvent22||!t.roster.length)return;
 const b=t.board20,watch=t.watch11;
 const forecast=modWorldFinance.wagePlan10(w,t);
 const exposed=Math.max(0,52*forecast.weekly-forecast.capacity);
 const cash=t.cash-due20(w,t);
 const covered=cash<0&&modWorldFinance.bridgeLine44(w,t).backed;
 const gap=Math.max(0,(t.salaryDue22||0)+(t.playerDue11||0)-(covered?0:cash),watch?.shortfall||0,(watch?.deficit||0)*b.finance,
   exposed-Math.max(0,cash)*careerSupport21(w,t).room);
 if(!gap)return;
 if(!exposed&&!modWorldCoachFinance.arrears45(w,t)&&(cash>=0||covered)&&!(watch?.level>=3))return;
 const candidates=[];
 const start=modWorldMarket.deferred14(w,t.id)?164:w.day;
 const weeks=52*(1-portion11(w,start));
 for(const p of t.roster){
  if(!canRelease11(w,t,p)||p.joined17===w.year||modWorldMarket.activeSale42(w,t,p))continue;
  const decision=retention20(w,t,p);
  // Wages earned before the handover remain payable. A high asking
  // price with no response is poor evidence of a feasible rescue.
  const saving=wage(p)*weeks,ask=modWorldPrices.askingPrice(w,t,p);
  const silence=listingAge43(w,t,p)/(1+liveInterest42(w,t,p).length);
  const price=ask/(1+silence/(1+26*b.patience));
  const importance=noFieldRisk45(w,t,p)?0:Math.max(0,decision.contribution)+(decision.starter?b.ambition*5:0)+Math.max(0,potential12(w,t,p).estimate-overall(p))*b.youth*(p.age<24?.6:0);
  const benefit=Math.min(price,gap)+Math.min(saving,exposed)*(1+b.finance);
  candidates.push({p,price,saving,score:benefit/(1+importance*(1+b.risk))})
 }
 let wanted=gap;const proposed=new Set();
 for(const {p,price,saving} of candidates.sort((a,b)=>b.score-a.score)){
  if(wanted<=0)break;
  if(!combinedSale42(w,t,p,proposed))continue;
  proposed.add(p.id);
  advertise43(w,t,p);
  wanted-=price+Math.min(saving,exposed)
 }
}
function wageCover29(w,t,p){
 const d=retention20(w,t,p);
 return d.retain&&(d.starter||d.cover>0)&&d.pressure<=0&&netRoom44(w,t,0,.001)>0;
}
// Timing of a voluntary extension. The agent and licensing tests have
// already checked this exact package. Compare the cost of committing
// today with the exposure if the player is still unsigned in the summer.
// Staff, age and the other contracts are evidence, not vetoes.
function continuity42(w,t,p,d,offer){
 const b=t.board20,ability=overall(p);
 const salary=w.labour11?.[ability]||base17(p);
 const contract=offer.years-portion11(w);
 const effective=offer.weekly+offer.fee/(52*contract);
 const saving=Math.log(salary/effective);
 const headroom=netRoom44(w,t,offer.weekly-wage(p),offer.fee);
 const remaining=Math.max(0,headroom-(t.playerDue11||0)-(t.salaryDue22||0));
 const outlay=offer.fee+52*(offer.weekly-wage(p))*(1-portion11(w));
 const squeeze=Math.max(0,d.pressure)*(1+b.finance)+Math.asinh(outlay/Math.max(1,remaining));
 const service=(1+b.growth)*Math.tanh((potential12(w,t,p).estimate-ability)/10);
 const decline=contract/(1+Math.exp((31-p.age)/3))*(1-b.risk/2);
 const cover=Math.tanh(d.cover/3),gap=Math.tanh((d.successor||0)/5);
 const vacancy=Math.tanh(d.anticipated);
 const stake=d.starter?d.access+gap:cover+d.access;
 const job=stake*(1+b.ambition)+d.insight*vacancy;
 const freeSoon=Math.min(1,2*w.day/end16(w));
 const exposure=freeSoon+Math.log1p(liveInterest42(w,t,p).length);
 const urgency=exposure*Math.max(0,stake)*(.5+b.skill);
 // Compare the cost of covering this job against committing to the
 // incumbent. A cheaper player can be a sensible stopgap. The estimated
 // cost of recruitment is never added to the budget as sale proceeds.
 const price=modCorePlayers.value(p);
 const replacement=Math.max(0,stake)*price/(price+52*contract*effective);
 const protection=replacement*d.insight*(b.finance+b.growth);
 const value=job+urgency+service*b.youth+saving*(1+b.finance)+protection;
 const timing=modWorldFinance.payPressure44(w,t,p,offer.renew?offer:{...offer,renew:true});
 const wait=squeeze*(1+b.finance-b.risk/2)+decline+b.patience*(1-freeSoon)+(timing?.penalty??0);
 return {value,wait,margin:value-wait,timing}
}
function planWindow20(w){
 if(!w.globe20||w.finished)return;
 modWorldPrices.refresh28(w);
 const a=w.globe20.activity,closing=w.day===end16(w);
 for(const t of Object.values(w.teams)){
  if(w.day===0||w.day===164||closing){
   // A repayment or fulfilled promise after the last match must still
   // reach the player before the final conversation, on every desk.
   for(const p of t.roster)if(p.mood17&&!p.loan&&(!closing||p.mood17.departure42?.status==='open')&&!modWorldMarket.agreement14(w,p))reviewLevel41(w,t,p);
  }
  if(controls42(w,t)||t.insolvent22)continue;
  if(modWorldMarket.canBuy14(w,t.id)&&(w.day===0||w.day===164||recoverySale11(w,t)))listForRecovery11(w,t);
  if(closing){modWorldMarket.finalReview42(w,t);continue}
  // Review next summer's core while a full sale window is still ahead.
  // Never defer an actual expiring contract to make room for this review.
  const forward=w.day===164;
  // Review threatened jobs at opening, at the end of the first window
  // and before agents may commit elsewhere, even between normal visits.
  const checkpoint=w.day===0||w.day===26||w.day===Math.ceil(end16(w)/2)-1||w.day===end16(w)-1;
  const alert=(checkpoint||forward)&&(modWorldRecruitment.watchCover42(w,t)||
    modWorldRecruitment.entryGroup43(w,t,1).length<5);
  if(!forward&&!alert&&!modWorldRecruitment.attention14(w,t,'contract'))continue;
  const review=[];
  for(const p of t.roster){
   if(p.loan||p.contract!==1&&!(forward&&p.contract===2)||p.coverSlot!=null||['sale','leave','bid'].includes(p.mood17?.promise20?.kind)||w.preBids42?.some(x=>x.id===p.id)||modWorldMarket.agreement14(w,p)||modWorldMarket.activeSale42(w,t,p))continue;
   // A signing from this summer may have taken on a different job.
   // Do not immediately renegotiate the deal at the same desk.
   if(p.joined17===w.year&&(p.role42?.day===w.day||
    !p.starts&&!(p.seasonStats?.year===w.year&&p.seasonStats.minutes>0)&&!(alert&&w.day>0)))continue;
   // A failed search is not a permanent ban on keeping the player.
   // Promises, active offers and actual sales were excluded above.
   const advertised=p.available20===w.year;
   if(advertised){
    if(t.policy21||modWorldPrices.publicAsk42(w,t,p)!=null)continue;
    const age=listingAge43(w,t,p);
    const wait=Math.max(0,Math.min(end16(w)-w.day,26*t.board20.patience));
    const legacy=!p.recovery43&&w.day===end16(w)-1;
    if((p.review29!==w.year||recoverySale11(w,t))&&age<=wait&&!legacy)continue;
   }
   if(p.terms20?.extend&&p.mood17?.state!==3&&wageCover29(w,t,p))continue;
   const d=modWorldDeals.retention20(w,t,p);
   if(p.contract>1&&(!d.starter&&d.cover<=0||d.contribution<=0))continue;
   review.push({p,d,advertised});
  }
  // An inexpensive fringe renewal must not take first refusal simply
  // because it appeared first in the database. Refresh after each deal.
  review.sort((x,y)=>x.p.contract-y.p.contract||y.d.contribution-x.d.contribution||x.p.id.localeCompare(y.p.id));
  let changed=false;
  for(const item of review){
   const {p,advertised}=item;
   const d=changed?modWorldDeals.retention20(w,t,p):item.d,offer=d.retain||d.bridge?modWorldDeals.renewPlan20(w,t,p,d):null;
   const early=p.contract>1;
   const costOfWaiting=early?(1-d.insight)+t.board20.patience+d.pressure:0;
   if(offer&&offer.years>p.contract&&continuity42(w,t,p,d,offer).margin>costOfWaiting){
    changed=true;
    modWorldMarket.cashDay44(w,t,offer.fee);
    modWorldFinance.splitPastWages(w,t,wage(p),t,offer.weekly);
    t.cash-=offer.fee;modWorldFinance.flow(t,'fees',offer.fee);modWorldDeals.sign17(p,t,w,offer);
    a.early=(a.early||0)+1
   }else if(!advertised&&!offer&&(!early||p.mood17?.request==='Transfer')&&
     (!d.retain||recoverySale11(w,t)||d.pressure>0&&t.cash<due20(w,t)+52*wage(p)||
     forward&&d.contribution>0&&t.board20.finance>t.board20.patience)&&sellerOpen11(w,t,p)){
    advertise43(w,t,p);p.review29=w.year
   }
  }
 }
}

