function prefersLoan29(p){
 if(p.loan||p.contract<2)return false;
 const u=persona20(p),m=p.mood17;
 const growth=Math.max(0,p.potential-overall(p));
 return u.loyal+u.security+u.minutes*(1-rate17(p))+growth/(growth+10)>
  u.ambition+u.risk+Math.max(0,p.age-25)/(p.contract+Math.max(1,p.age-25))+(m?.state===3?1-u.patience:0);
}
// A proposal takes up real scouting and negotiation time. The calendar
// carries only this day's chosen leads to settlement, never a saved order.
function rent20(w,orders){
 if(!w.globe20||!modWorldMarket.windowOpen(w)||orders&&!orders.size)return;
 return modWorldRecruitment.withViews14(w,()=>loanSearch42(w).settle(orders));
}
function loanSearch42(w){
 const L=modWorldLoans,R=modWorldRecruitment;
 // A club without admission can lend out a player. As a borrower it
 // can still assemble its first five before the registration cut-off.
 // Keep the fixture check in shortlist and loanPermit11 at settlement.
 const teams=Object.values(w.teams).filter(t=>!controls42(w,t)&&!t.insolvent22&&t.withdrawn22!==w.year);
 const offers=[];
 function offered(t,p){
  if(!t.roster.includes(p)||!L.canLend29(w,t,p)||L.pendingLoan44(w,t,p)||!sellerOpen11(w,t,p))return false;
  if(recoverySale11(w,t)||p.available20===w.year||p.mood17?.promise20?.kind==='loan'||p.mood17?.state>=1)return true;
  const forecast=R.view14(w,t);
  if(forecast.thin||forecast.pressure>0)return false;
  const minutes=p.mood17?.recent?.length?rate17(p):R.minutes42(w,t,p,undefined,'now').share;
  const level=overall(p),growth=Math.max(0,potential12(w,t,p).estimate-level);
  return minutes<Math.max(target17[p.mood17?.role]||0,forecast.plan.youth*growth/(growth+5))||
    forecast.pressure<0&&wage(p)>modCorePlayers.scale11(level)&&minutes<forecast.plan.finance
 }
 for(const t of teams)for(const p of t.roster)if(offered(t,p))offers.push({p,t});
 // The seller can indicate availability without revealing his minimum
 // price. Only the public signal is used to allocate new contacts.
 for(const x of offers)x.estimate=modCorePlayers.valueFrom(R.signal42(w,x.p,x.t));
 offers.sort((a,b)=>a.estimate-b.estimate||a.p.id.localeCompare(b.p.id));
 // One club can discuss multiple possible terms. Only its favourite
 // affordable proposal for each player goes on the shortlist.
 function discuss(buyer,depth,need,{p,t,prospect},options){
  const answer=proposal(w,buyer,p,t,2,undefined,'loan');
  if(!answer?.willing)return null;
  const review=L.review42(w,t,buyer,p,prospect);
  // Settlement starts with a fresh view. An earlier offer cannot grant
  // credit, nor should a small positive balance hide a current quote.
  depth=R.bidDepth44(w,buyer,depth);
  if(need.depth!==depth)need={...need,depth};
  review.depth=depth;review.need=need;review.held=options?.held||0;
  // held can include payroll already in the calendar. Only concurrent
  // bids are an extra commitment there, with their own weekly amount.
  review.heldBids=options?.heldBids;
  review.heldPay=options?.heldPay;
  review.delayedPay=options?.delayedPay;
  review.school=options?.school;
  const funds=R.spending44(buyer,depth,w)-modWorldFinance.dueNow42(w,buyer)-(options?.held||0);
  const also=options?.choices;
  if(also?.length){
   const next=R.recruitmentNeed(buyer,{...depth,roster:[...need.players,prospect]});
   review.options=L.foregone42(w,buyer,prospect,depth,need);
   for(const x of also){
    if(x.p.loan||x.bid?.loan||!(x.seller?.roster||w.free).includes(x.p))continue;
    const estimate=R.report9(w,buyer,x.p);
    const fee=x.fee+x.deal.fee;
    if(fee>funds||x.deal.weekly>depth.wageRoom&&52*x.deal.weekly+fee>funds)continue;
    const together=x.p.id===p.id?0:R.recruitScore(buyer,estimate,x.fee,next);
    const score=x.fit*estimate.confidence/100;
    review.options.push({fee,weekly:x.deal.weekly,score,competes:Math.max(0,score-Math.max(0,together))});
   }
  }
  const build=need.build??R.building42(w,buyer,need,options?.heldBids,options?.heldPay,options?.delayedPay,options?.school);
  let best,longTerm;
  function consider(terms,pact){
   if(!pact.ok||funds<L.upfront42(terms)+(options?.weeks??0)*wage(p)*terms.share)return;
   const grade=L.tenant42(w,buyer,p,pact,terms,review);
   const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);
   if(score<=(best?.score??0)||!L.loanPermit11(w,buyer,p,terms).ok)return;
   best={p,t,buyer,prospect,...terms,pact,score};
  }
  for(const share of [1,.75,.5,0]){
   const fee=L.loanFee12(w,p,share,false,t,buyer,review);
   if(funds<fee)continue;
   const term=p.contract===1?{end42:L.halfLoanEnd42(w)}:{};
   consider({share,fee,...term},L.offer27(w,t,buyer,p,share,false,null,0,review));
   if(p.contract===1||w.day>=L.optionDay14(w))continue;
   if(longTerm===undefined){
    const quote=review.quote=modWorldPrices.terms28(w,t,p,0,buyer);
    const agreed17=!quote.replace&&L.optionDeal14(w,buyer,p,t);
    if(!agreed17){longTerm=null;continue}
    review.limit=modWorldPrices.buyerLimit28(w,buyer,p);
    longTerm={agreed17,option:quote.ask};
   }
   if(!longTerm)continue;
   const {agreed17,option}=longTerm;
   const basis={owner:t.id,agreed17,option,share,fee:L.loanFee12(w,p,share,true,t,buyer,review)};
   const optional=L.offer27(w,t,buyer,p,share,true,null,0,review);
   for(const must of [false,true]){
    const pact=must?L.offer27(w,t,buyer,p,share,true,{goal:optional.goal,rights:0,must28:true},0,review):optional;
    if(!pact.ok)continue;
    const risk=must?L.securityDemand42(w,buyer,t,option):0;
    const security42=risk>t.board20.risk?'full':risk>0?'half':'none';
    const trigger42=review.future?.uncertainty>review.future?.conviction?'games':
     buyer.division>0&&buyer.board20.risk>buyer.board20.finance?'promotion':
     buyer.division===0&&buyer.board20.finance>buyer.board20.risk?'europe':'date';
    const offer=L.priced28(w,buyer,p,basis,{goal:pact.goal,rights:pact.rights,must28:must,trigger42,
     games42:Math.max(1,Math.round(answer.share42*R.fixtures14(w,buyer).filter(f=>!f.sc&&!f.withdrawn22&&f.type!=='intl'&&(f.h===buyer.id||f.a===buyer.id)).length)),
     security42,split42:buyer.board20.finance>t.board20.finance},0,review);
    if(offer)consider(offer,pact);
   }
  }
  return best&&Object.assign(best,L.preference42(w,t,buyer,p,best,answer))
 }
 function shortlist(buyer,depth,need,options){
  if(!offers.length||modWorldLicence.banned(buyer,w.year)||L.availablePlaces(w,buyer)<=0||!L.hasLoanFixtures14(w,buyer))return [];
  const scout=staff20(buyer),dossiers=[];
  const {resources}=L.resources42(w,buyer,depth,options?.held);
  for(const {p,t} of offers){
   if(t===buyer||buyer.offers22?.some(o=>o.id===p.id)||linked21(w,buyer.id,t.id)||
      (options?!options.seen.has(p.id)||options.pledged.has(p.id):!R.known42(w,buyer,p,t)))continue;
   const prospect=R.report9(w,buyer,p,scout);
   // Initial ranking uses an indicative cost from the scout. Actual fees
   // and the wage split are only discovered by discussing the terms.
   const expected=Math.round(prospect.week17*52*L.remaining42(w,p));
   const {interest}=L.interest42(buyer,prospect,0,need);
   if(interest<=0)continue;
   const cost=expected/Math.max(1,resources);
   const candidate=interest+L.memory27(w,t,buyer).trust*(1+depth.plan.insight)-Math.log1p(cost)*depth.plan.finance;
   if(candidate>0)dossiers.push({p,t,prospect,candidate});
  }
  dossiers.sort((a,b)=>b.candidate-a.candidate||a.p.id.localeCompare(b.p.id));
  const reach=2+Math.floor(scout.market/34),choices=[];
  for(const dossier of dossiers.slice(0,reach)){
   const bid=discuss(buyer,depth,need,dossier,options);
   if(bid)choices.push(bid);
  }
  return choices.sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id));
 }
 function settle(orders){
  const desks=[],fallback=[];
  // A losing bidder may still have a real purchase on the desk. Do not
  // automatically sign the second-best rental after losing the favourite.
  function compare(t,bids){
   const choices=(orders?.get(t)?.choices||[]).filter(x=>R.stillPossible42(w,t,x));
   const best=Math.max(0,...bids.map(x=>x.score));
   if(choices.length&&choices[0].fit>=best){
    fallback.push({buyer:t,choices,lost:true});
    return false;
   }
   return bids.length>0;
  }
  for(const buyer of teams){
   if(orders&&!orders.has(buyer))continue;
   const options=orders?.get(buyer),depth={...R.view14(w,buyer)};
   // Only previously discussed alternatives survive. Changes to a player's
   // situation, another transfer or a bill require fresh consent.
   if(options){
    options.seen=options.discussed;
    depth.wageRoom-=options.heldPay;
   }
   const choices=shortlist(buyer,depth,R.recruitmentNeed(buyer,depth),options);
   if(compare(buyer,choices))desks.push(choices);
  }
  // Compare concurrent offers on the same roster. Winners of a round
  // never share a club. Reassess the alternatives at affected clubs
  // before the next round, including release, financing and player consent.
  for(let pending=desks;pending.length;){
   const changed=new Set(),signed=new Set();
   for(const best of L.matches42(w,pending)){
    const {p,t,buyer,share,fee,pact,option=null,agreed17=null,must28=false}=best;
    changed.add(t);changed.add(buyer);signed.add(buyer);
    modWorldMarket.cashDay44(w,buyer,L.upfront42(best),t);
    L.handoff12(w,t,buyer,p,true);
    t.roster.splice(t.roster.indexOf(p),1);
    relations21.exit(w,t,p,true);p.loan={owner:t.id,year:w.year,start:w.day,share,option,fee,paused17:p.mood17,...(option?{agreed17}:{}),...L.clauses42(best)};L.deposit28(w,buyer,p);L.sign27(w,t,buyer,p,pact);
    reset17(p,R.minutes42(w,buyer,p,undefined,'now').role,buyer.id,w.year);buyer.roster.push(p);L.loanChange22(w);
    R.invalidate14(t);R.invalidate14(buyer);
    buyer.cash-=fee;t.cash+=fee;recordDeal(w,p,t.id,buyer.id,fee,'Huur');modWorldMarket.lost14(w,p,buyer)
   }
   const next=[];
   for(const choices of pending){
    const {buyer}=choices[0];
    if(signed.has(buyer))continue;
    const remaining=[];
    for(const bid of choices){
     if(bid.p.loan)continue;
     if(!changed.has(buyer)&&!changed.has(bid.t)){remaining.push(bid);continue}
     if(!offered(bid.t,bid.p)||L.availablePlaces(w,buyer)<=0)continue;
     const options=orders?.get(buyer),depth={...R.view14(w,buyer)};
     depth.wageRoom-=options?.heldPay||0;
     const current=discuss(buyer,depth,R.recruitmentNeed(buyer,depth),bid,options);
     if(current)remaining.push(current);
    }
    if(compare(buyer,remaining))next.push(remaining);
   }
   pending=next;
  }
  if(fallback.length){
   // A winning loan may have moved a seller or the player himself.
   for(const desk of fallback)desk.choices=desk.choices.filter(x=>R.stillPossible42(w,desk.buyer,x));
   R.resolveBids42(w,fallback);
  }
 }
 return {offers,shortlist,settle};
}
