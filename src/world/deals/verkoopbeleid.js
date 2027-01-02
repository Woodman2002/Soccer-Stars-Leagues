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
 if(w.finished||w.custom||!t||(!t.pending22&&w.day<164)||t.outside42||t.insolvent22||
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
function fixtureRisk46(w,t,p,departures){
 return modWorldRecruitment.fixtureRisk46(w,t,p,departures);
}
// A fit loanee can count today but leave before a known fixture. A
// signed departure can have the same effect. Most teams have enough
// permanent cover, so only project the calendar if that cover can fail.
function possibleLoss46(w,t,gap){
 if(gap.short)return true;
 let reserves=gap.available-5;
 for(const x of t.roster)if(x.loan?.end42>w.day&&--reserves<0)return true;
 return !!w.forward14?.length&&modWorldMarket.commitments14(w,t).outgoing.length>reserves;
}
// A bid cannot finance a replacement with an unpaid instalment or
// somebody else's sell-on share. Still allow a board to take a risk.
function uncovered46(w,t,p,risk,available,start){
 const dues=modWorldCoachFinance.arrears45(w,t)+modWorldFinance.dueNow42(w,t);
 const room=Math.max(0,t.cash+available-dues);
 const days=risk.first-start;
 const wageBill=wage(p)*52*(1-portion11(w));
 const roomShare=room?room/(room+wageBill):0;
 // This is an estimate after paying all old obligations. Retain the
 // current licence restrictions until the next actual review.
 const cleared={...t,cash:room,playerDue11:0,salaryDue22:0};
 const canRecruit=days>0&&room>0&&modWorldLicence.permit11(w,cleared,'transfer',0,52*wage(p)).ok;
 const b=t.board20;
 // Estimate exposure. Time and free cash buy an opportunity to
 // replace, never an agreement. A registration ban also covers loans.
 const exposure=canRecruit?1-roomShare*days/(days+1):1;
 return Math.log1p(risk.games)*exposure*(1+b.ambition-b.risk*b.ambition);
}
// Only the continuing registration that can be sold today. A club
// option remains a choice. The old wage runs to the handover date.
function saleWeek49(w,t,p,level){
 if(!(p?.contract>1)||!canRelease11(w,t,p))return 0;
 return p.terms20?.adjust?modWorldFinance.levelPay49(wage(p),t.division,level):wage(p);
}
function payrollRelief49(saving,shortfall,capacity){
 return shortfall>0?Math.min(shortfall,saving)/(shortfall+Math.max(0,capacity)):0;
}
function combinedSale42(w,t,p,departures,listening=false,projected,payrollRelief=null,expectedNet=0){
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
 const risk=projected||(possibleLoss46(w,t,gap)?fixtureRisk46(w,t,p,departures):null);
 if(gap.available>=7&&!forward&&!risk?.games)return true;
 const distress=recoverySale11(w,t);
 const start=gap.later?164:w.day;
 const dates=modWorldRecruitment.fixtures14(w,t).filter(f=>!f.sc&&!f.withdrawn22&&f.day>=start&&
  (f.h===t.id||f.a===t.id)).map(f=>f.day);
 // Prior to a new draw the club can still miss registration.
 let time=dates.length?Math.min(...dates)-start:Math.max(0,end16(w)-start);
 if(gap.short>1&&distress&&!risk?.games&&!gap.later&&!gap.option45){
  if(gap.next45)time+=17;
  else if(w.registered42!==w.year&&start<=17)time=Math.min(time,17-start);
 }
 const urgency=1/(1+time/7);
 // Losing one of two substitutes is a smaller exposure than losing
 // the last one. Only the current marginal decision is priced here.
 // Only a right that could actually survive until the next entry
 // can cost this club a place. Keep a live extension option at risk.
 const cover=gap.available>=7?0:gap.short||b.immediate/(gap.available-4);
 const importance=b.ambition+b.patience*(1-b.risk);
 // An expiring sixth player is cover until his return date. Charge the
 // larger of bench loss now and a missing starter later, not both in full.
 const later=risk?.games?1/(1+(risk.first-start)/7)+importance:0;
 const promised=offer&&p.terms20?.step42===true&&modWorldPrices.stepUp42(w,t,departures.get(p.id).buyer);
 const exit=promised||p.mood17?.request==='Transfer'||p.available20===w.year;
 const now=offer?(offer.deal?.options20?.split?Math.ceil(offer.fee/2):offer.fee):0;
 const available=offer&&w.teams[p.sellOn?.club]?Math.max(0,now-resaleShare(p,t.id,offer.fee)):now;
 // The club may already lack starters before this approach. Recovering
 // overdue wages can make recruitment possible again. Price the *existing*
 // vacancies less heavily in proportion to the cash they would recover.
 // Never write down a new vacancy, a second simultaneous departure, or a
 // match this very sale would forfeit. Neither an advertisement nor a
 // prospective sale pays a bill or lifts a licence restriction.
 let prior=0;
 if(distress&&gap.short>1&&!risk?.games&&!gap.later&&!gap.option45){
  const debt=modWorldCoachFinance.arrears45(w,t)+modWorldFinance.dueNow42(w,t)-t.cash;
  if(debt>0){
   const initial=departures?.size>1?releaseRisk42(w,t,p):gap;
   const cash=offer?available:listening?debt:expectedNet;
   prior=Math.max(0,initial.short-1)*Math.min(1,cash/debt);
  }
 }
 // Repaying creditors can restore room for recruitment. It does not
 // provide replacements. The patient board’s concern about rebuilding
 // an entire side survives even if it could clear every overdue bill.
 const pressure=forward+Math.max(cover*(urgency+importance)-prior*(urgency+b.ambition),later);
 const missed=!listening&&risk?.games?uncovered46(w,t,p,risk,available,start):0;
 // Before the buyer names a price use the upper bound of a sale's
 // contribution. The concrete offer must always pass the full test.
 const saving=listening&&(risk?.games||prior>0)?1:available/(available+Math.max(1,modCorePlayers.value(p)));
 // The opening of negotiations may also respond to actual wages at
 // risk. A concrete offer still has to clear the full sale checks.
 const relief=(distress?1:payrollRelief??0)*(1+b.finance)+b.risk*(exit?1+b.finance:.5)+saving*b.finance;
 if(relief>pressure+missed)return true;
 // A binding bid must pass the same sporting check as a listing. If
 // the wage saving can still matter, reprice it on the live roster.
 // Intervening sales and new fixture obligations can change the answer.
 if(distress||payrollRelief!=null||w.finished||w.custom||t.outside42||p.available20!==w.year||
    !w.pyramid?.[t.country]&&modWorldFinance.sportingLevel49(w,t)==null)return false;
 const plan=modWorldFinance.commitment42(w,t);
 if(!plan.outlook.field49)return false;
 const next=plan.rows.find(x=>x.cover);
 const wages=52*(wage(p)*(1-portion11(w,start))+saleWeek49(w,t,p,plan.outlook.field49.division));
 return relief+payrollRelief49(wages,-next.cash,next.income-next.fixed)*(1+b.finance)>pressure+missed;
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
function sellerOpen11(w,t,p,buyer=null,proposal=!!buyer){
 if(!canRelease11(w,t,p))return false;
 if(controls42(w,t)||p.exit20||Number.isFinite(modWorldPrices.clause28(p)))return true;
 if(p.terms20?.step42===true&&modWorldPrices.stepUp42(w,t,buyer))return true;
 // A concrete fee can change the risk assessment. Leave the desk
 // open for proposals. Re-evaluate the exact terms before signing.
 if(t.roster.length<=5&&!combinedSale42(w,t,p,null,proposal))return false;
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
// Re-check a concrete sale at the actual desk. Other branches (sales
// by human decision, buyouts and offers with no shortage) retain their
// existing rules. A replacement projected by a scout is not a signing.
function deliveryRisk46(w,t,p,buyer,fee,options20){
 if(!t||controls42(w,t)||fee>=modWorldPrices.clause28(p))return false;
 const gap=releaseRisk42(w,t,p);
 if(!possibleLoss46(w,t,gap))return false;
 const risk=fixtureRisk46(w,t,p);
 const review=gap.short>1&&!gap.later&&!gap.option45&&!gap.expires45&&recoverySale11(w,t);
 return !!(risk.games||review)&&!combinedSale42(w,t,p,new Map([[p.id,{buyer,best:{p,fee,deal:{options20}}}]]),false,risk);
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
// An old promise may lack a publication date. Its verdict only proves
// availability by then. Never use this evidence to reprice or release
// the player. A change of desk, contract or employer breaks the trail.
function reviewAge49(w,t,p){
 if(p.recovery43)return listingAge43(w,t,p);
 const sale=p.life20?.pacts34?.find(e=>e.kind==='sale');
 if(!sale||sale.kept!==true||sale.cancelled||sale.club!==t.id||sale.season!==w.year||sale.year!==w.year||
    !sale.coach||sale.coach==='me'||sale.coach!==t.boss20?.id||
    !Number.isInteger(sale.day)||sale.day<0||sale.day>w.day||p.mood17?.club!==t.id||
    w.owner21?.book?.some(x=>x.id===t.id&&x.year===w.year)||
    p.role42?.year===w.year&&!(p.role42.day<sale.day)||
    !p.life20.events||p.life20.events.some(([y,d,k])=>y===w.year&&d>=sale.day&&
     ['Terug na huur','Einde huur','Contract','Verlenging','Contract ontbonden'].includes(k)))return 0;
 return w.day-sale.day;
}
function listForRecovery11(w,t,review){
 if(controls42(w,t)||t.insolvent22||!t.roster.length)return;
 const b=t.board20,watch=t.watch11;
 const forecast=modWorldFinance.wagePlan10(w,t);
 const cash=t.cash-due20(w,t);
 const covered=cash<0&&modWorldFinance.bridgeLine44(w,t).backed;
 let urgent=Math.max(0,(t.salaryDue22||0)+(t.playerDue11||0)-(covered?0:cash),watch?.shortfall||0,(watch?.deficit||0)*b.finance);
 // Distinguish money due now from the cash needed at the next
 // registration. Even this season's remaining wages are not cash today.
 let immediate=!covered&&modWorldMarket.windowOpen(w,t.id)?
  Math.max(0,(t.salaryDue22||0)+(t.playerDue11||0)+modWorldFinance.dueNow42(w,t)-t.cash):0;
 let funds=Math.max(0,cash),exposed=Math.max(0,52*forecast.weekly-forecast.capacity);
 let shortfall=0,capacity=0;
 // The last window follows the table and play-offs. Price the roster on
 // the books next season, including signed returns and departing loans.
 // Earmark upcoming bills only once. A projected transfer is not money.
 const closing=forecast.outlook.field49&&!w.finished&&!modWorldFinance.closed11(w,t);
 if(closing){
  const [now,next]=modWorldFinance.commitment42(w,t).rows;
  funds=Math.max(0,Math.min(cash,now.cash-next.instalments));
  const cover=next.cover;
  const replacement=cover.starters+cover.upgrade*b.ambition+cover.rotation*(1-b.immediate+b.immediate*b.ambition);
  capacity=next.income-next.fixed;
  exposed=Math.max(0,next.payroll+replacement-capacity);
  urgent=Math.max(urgent,-now.cash,-next.dayOne44);
  shortfall=Math.max(0,-next.cash);
  if(review)Object.assign(review,{funds,signed:next.payroll,replacement,shortfall,urgent,immediate,candidates:[]});
 }
 const gap=Math.max(urgent,shortfall,exposed-funds*careerSupport21(w,t).room);
 if(!gap)return;
 if(!closing&&!exposed&&!modWorldCoachFinance.arrears45(w,t)&&(cash>=0||covered)&&!(watch?.level>=3))return;
 const candidates=[];
 const start=modWorldMarket.deferred14(w,t.id)?164:w.day;
 const weeks=52*(1-portion11(w,start));
 for(const p of t.roster){
  if(!canRelease11(w,t,p)||p.joined17===w.year||modWorldMarket.activeSale42(w,t,p))continue;
  const decision=retention20(w,t,p);
  // Wages earned before the handover remain payable. A high asking
  // price with no response is poor evidence of a feasible rescue.
  const remaining=wage(p)*weeks,next=closing?52*saleWeek49(w,t,p,forecast.outlook.field49.division):0;
  const saving=remaining+next;
  // Price a potential listing as such. Otherwise the very premium paid
  // to pry away an unlisted player can make one advert seem sufficient.
  const ask=shortfall>0&&next?modWorldPrices.terms28(w,t,p,0,null,
   {...modWorldPrices.position(w,t,p),listed:true,shortfall49:shortfall,level49:forecast.outlook.field49.division}).ask:modWorldPrices.askingPrice(w,t,p);
  const silence=listingAge43(w,t,p)/(1+liveInterest42(w,t,p).length);
  const gross=ask/(1+silence/(1+26*b.patience));
  const price=w.teams[p.sellOn?.club]?Math.max(0,gross-resaleShare(p,t.id,gross)):gross;
  const importance=noFieldRisk45(w,t,p)?0:Math.max(0,decision.contribution)+(decision.starter?b.ambition*5:0)+Math.max(0,potential12(w,t,p).estimate-overall(p))*b.youth*(p.age<24?.6:0);
  const benefit=Math.min(price,gap)+Math.min(saving,exposed)*(1+b.finance);
  const score=benefit/(1+importance*(1+b.risk));
  candidates.push({p,price,saving,remaining,score});
  if(review?.candidates)review.candidates.push({id:p.id,price,next,remaining,score});
 }
 let wanted=gap;const proposed=new Set();
 for(const {p,price,saving,remaining} of candidates.sort((a,b)=>b.score-a.score)){
  if(wanted<=0&&urgent<=0){
   if(immediate<=0)break;
   if(!price)continue;
  }
  // Only a signed wage at risk can outweigh sporting exposure. Future
  // savings cannot settle an earlier invoice or pay the licence.
  const relief=payrollRelief49(saving,shortfall,capacity);
  if(!combinedSale42(w,t,p,proposed,false,null,relief,price))continue;
  proposed.add(p.id);
  advertise43(w,t,p);
  wanted-=price+Math.min(saving,exposed);
  immediate-=price;
  urgent-=price+remaining;
  shortfall=Math.max(0,shortfall-price-saving);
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
 // Only the final contract year leads into the free negotiation window.
 // A longer deal may still attract a real buyer or justify an early renewal.
 const freeSoon=p.contract===1?Math.min(1,w.day/Math.ceil(end16(w)/2)):0;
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
  // Price a mutual exit only after an unsuccessful public search.
  // Never negotiate on behalf of a controlled club.
  const listed=t.roster.filter(p=>p.available20===w.year&&p.recovery43?.day<w.day);
  for(const p of listed)modWorldMarket.separation.consider(w,t,p);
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
    const age=reviewAge49(w,t,p);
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

