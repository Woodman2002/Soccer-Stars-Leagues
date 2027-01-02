function prefersLoan29(p){
 if(p.loan||p.contract<2)return false;
 const u=persona20(p),m=p.mood17;
 const growth=Math.max(0,modCorePlayers.projection49(p)-overall(p));
 return u.loyal+u.security+u.minutes*(1-rate17(p))+growth/(growth+10)>
  u.ambition+u.risk+Math.max(0,p.age-25)/(p.contract+Math.max(1,p.age-25))+(m?.state===3?1-u.patience:0);
}
// A proposal takes up real scouting and negotiation time. The calendar
// carries only this day's chosen leads to settlement, never a saved order.
function rent20(w,orders){
 const due=w.rentRequests49?.filter(r=>r.review49&&r.review49<=w.day);
 if(!w.globe20||!modWorldMarket.windowOpen(w)||orders&&!orders.size&&!due?.length)return;
 modWorldRecruitment.withViews14(w,()=>loanSearch42(w).settle(orders,due));
 if(due?.length)modWorldLoans.endReview49(w);
 for(const row of orders?.values()||[])if(row.direct49)modWorldLoans.passOffer49(w,row.direct49);
}
// Public loan adverts are the lender's decision. A manager can also
// ask about a player the club knows, without a public price or wage.
function listedLoan49(w,t,p){
 const R=modWorldRecruitment;
 if(controls42(w,t))return modWorldLoans.advertised49(w,t,p);
 if(recoverySale11(w,t)||p.available20===w.year||p.mood17?.promise20?.kind==='loan'||p.mood17?.state>=1)return true;
 const forecast=R.view14(w,t);
 if(forecast.thin||forecast.pressure>0)return false;
 const minutes=p.mood17?.recent?.length?rate17(p):R.minutes42(w,t,p,undefined,'now').share;
 const level=overall(p),growth=Math.max(0,potential12(w,t,p).estimate-level);
 return minutes<Math.max(target17[p.mood17?.role]||0,forecast.plan.youth*growth/(growth+5))||
   forecast.pressure<0&&wage(p)>modCorePlayers.scale11(level)&&minutes<forecast.plan.finance
}
function loanSearch42(w){
 const L=modWorldLoans,R=modWorldRecruitment;
 // A club without admission can lend out a player. As a borrower it
 // can still assemble its first five before the registration cut-off.
 // Keep the fixture check in shortlist and loanPermit11 at settlement.
 const teams=Object.values(w.teams).filter(t=>!controls42(w,t)&&!t.insolvent22&&t.withdrawn22!==w.year);
 const offers=[],index=new Map();
 function eligible(t,p){
  return L.canLend29(w,t,p)&&!L.pendingLoan44(w,t,p);
 }
 for(const t of teams)for(const p of t.roster)if(eligible(t,p)){
  const entry={p,t,listed:listedLoan49(w,t,p)};
  index.set(p.id,entry);
  if(entry.listed)offers.push(entry);
 }
 // A managed club decides for itself who goes on the public list.
 // Another club can still make a direct enquiry after scouting.
 for(const t of Object.values(w.teams))if(controls42(w,t)&&!t.insolvent22&&t.withdrawn22!==w.year)
  for(const p of t.roster)if(eligible(t,p)){
   const entry={p,t,human:true,listed:L.advertised49(w,t,p)};
   index.set(p.id,entry);
   if(entry.listed)offers.push(entry);
  }
 // Availability and an advertisement are different decisions. A buyer
 // can ask about another known player in today's contacts. Don't add
 // that name to another club's search or allocate a second conversation.
 // A partner can introduce a young professional who has no public
 // advert. The introduction belongs only to this buyer and this day.
 // No broadening of the advert list, scout reports or settlement rights.
 let leads,subsidised;
 function recommend49(buyer,seen){
  if(!w.partners49)return;
  leads??=[...index.values()];
  const pool=L.supportedOnly49(w,buyer)?(subsidised??=leads.filter(x=>x.p.contract>1)):leads;
  const row=modWorldMarket.partners49.tip(w,buyer,pool,seen);
  if(row)return {t:row.t,p:row.p,buyer,day:w.day,year:w.year};
 }
 function introduced(buyer,{p,t},options){
  const tip=options?.tip49;
  return tip?.p===p&&tip.t===t&&tip.buyer===buyer&&tip.day===w.day&&
   tip.year===w.year&&modWorldMarket.partners49.mutual49(w,buyer,t);
 }
 // Only our own current scouting contacts may lead to a private placement.
 // Knowing another club's public squad does not reveal who they follow,
 // their bank balance or their views on our players. Evaluate at most
 // one actual destination per lender. All other prospects stay private.
 function propose49(controlled){
  if(w.custom||w.finished||!w.follow28||!modWorldMarket.windowOpen(w))return;
  const pool=new Map(),busy=new Set(),contacted=new Set();
  for(const r of w.rentRequests49||[])if((r.named49||r.fromOffer49)&&r.year===w.year){
   if(!r.closed&&r.until>=w.day)busy.add(r.owner);
   if((r.day<=26)===(w.day<=26))contacted.add(r.owner+':'+r.buyer);
  }
  for(const peer of Object.values(w.teams)){
   if(peer.insolvent22||peer.withdrawn22===w.year||modWorldLicence.banned(peer,w.year))continue;
   for(const q of peer.roster)for(const [id,until] of Object.entries(w.follow28[q.id]||{})){
    if(until<w.day||id===peer.id||busy.has(id)||contacted.has(id+':'+peer.id))continue;
    if(!pool.has(id))pool.set(id,new Set());
    pool.get(id).add(peer);
   }
  }
  for(const t of teams){
   const peers=pool.get(t.id);
   if(!peers||controlled(t)||!R.attention14(w,t,'markt'))continue;
   const depth=R.view14(w,t),plan=depth.plan,distress=recoverySale11(w,t);
   // A club can look for income, keep a commitment or arrange meaningful
   // development. Keeping its own matchday cover remains an alternative.
   let choice,score=0;
   for(const p of t.roster){
    if(!index.has(p.id)||!L.placementRoom49(w,t,p))continue;
    const wants=p.mood17?.promise20?.kind==='loan'||p.mood17?.request==='Verhuur';
    const pressure=distress||depth.wageRoom<0;
    const years=p.contract-1,growth=years>0?Math.max(0,potential12(w,t,p).estimate-overall(p)):0;
    if(!wants&&!pressure&&!growth)continue;
    const home=R.minutes42(w,t,p,undefined,'now').share;
    const develop=plan.youth*growth/(growth+5)*years/(1+years);
    const relief=pressure?plan.finance*wage(p)/Math.max(.001,modCorePlayers.scale11(overall(p))):0;
    const cost=home*plan.ambition+Math.max(0,depth.pressure+1)*plan.rotation;
    if(Number(wants)+develop+relief<=cost)continue;
    for(const buyer of peers){
     if(linked21(w,t.id,buyer.id)||L.requested49(w,t,buyer,p)||!L.hasLoanFixtures14(w,buyer,w.day,
        p.contract===1?L.halfLoanEnd42(w):undefined))continue;
     const group=buyer.roster.filter(q=>q.coverSlot==null&&q.contract>0);
     const ahead=group.reduce((n,q)=>n+bound20(.5+(R.signal42(w,q,buyer)-overall(p))/5),0);
     const access=1/(1+Math.exp(ahead-5));
     const gain=Math.max(0,access-home);
     const rank=gain*(Number(wants)+develop)+relief*access-cost;
     if(rank>score){score=rank;choice={t,p,buyer}}
    }
   }
   if(!choice)continue;
   const {p,buyer}=choice;
   const consent=proposal(w,buyer,p,t,2,undefined,'loan');
   if(!consent?.willing)continue;
   const review=L.review42(w,t,buyer,p);
   // Only now is there a concrete conversation. The recipient assesses
   // interest on its own report, and can decline even an affordable offer.
   let best;
   const end42=p.contract===1?L.halfLoanEnd42(w):undefined;
   for(const share of [1,.75,.5,0]){
    const pact=L.offer27(w,t,buyer,p,share,false,null,2,review);
    if(!pact.ok)continue;
    const fee=L.loanFee12(w,p,share,false,t,buyer,review);
    const bid={...choice,share,fee,pact,end42};
    if(pact.penalty42)bid.pact27={penalty42:pact.penalty42};
    const grade=L.preference42(w,t,buyer,p,bid,consent);
    if(grade.ownerScore<=(best?.score??0))continue;
    best={...bid,score:grade.ownerScore};
   }
   if(!best)continue;
   // Same provisional interest as in the manager's destination list.
   // Never shop for a different price or club using a failed money check.
   const d=R.bidDepth44(w,buyer,R.view14(w,buyer),best.fee),need=R.recruitmentNeed(buyer,d);
   if(L.interest42(buyer,review.report,best.fee,need).interest>0&&L.loanPermit11(w,buyer,p,best).ok)
    L.inviteRequest49(w,best,0,true);
  }
 }
 // The recipient chooses among privately offered names on the same
 // public indicators. No sale search, permanent knowledge or extra call.
 function direct49(buyer,level){
  let best,score=Infinity;
  for(const r of w.rentRequests49||[]){
   if(r.named49!=='auto'||r.buyer!==buyer.id||r.closed||!L.offered49(w,r))continue;
   const entry=index.get(r.id);
   if(!entry)continue;
   const signal=R.signal42(w,entry.p,entry.t);
   const fit=Math.abs(signal-level);
   if(fit<score){score=fit;best=r}
  }
  return best;
 }
 function contacts(buyer,options){
  if(!options)return offers;
  const found=[];
  for(const id of options.seen){
   if(options.pledged.has(id))continue;
   const x=index.get(id);
   if(!x)continue;
   const r=options.direct49;
   if(r?.id===id){
    if(r.owner===x.t.id&&r.buyer===buyer.id&&L.offered49(w,r))found.push({...x,held49:r});
   }else if(x.listed||R.known42(w,buyer,x.p,x.t)||introduced(buyer,x,options))found.push(x);
  }
  return found;
 }
 // The seller can indicate availability without revealing his minimum
 // price. Only the public signal is used to allocate new contacts.
 for(const x of offers)x.estimate=modCorePlayers.valueFrom(R.signal42(w,x.p,x.t));
 offers.sort((a,b)=>a.estimate-b.estimate||a.p.id.localeCompare(b.p.id));
 // One club can discuss multiple possible terms. Only its favourite
 // affordable proposal for each player goes on the shortlist.
 function discuss(buyer,depth,need,{p,t,prospect,held49,route},options,promotion){
  const answer=proposal(w,buyer,p,t,2,undefined,'loan');
  if(!answer?.willing)return null;
  const side=controls42(w,t)?1:0;
  const review=L.review42(w,t,buyer,p,prospect,route);
  // The condition refers to the same buyer, year and table as the
  // transfer premium. Never reuse a quote or a salary across dossiers.
  review.promotion49=promotion;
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
    if(x.bid?.loan||!R.stillPossible42(w,buyer,x))continue;
    const estimate=R.report9(w,buyer,x.p);
    const fee=x.fee+x.deal.fee;
    const confidence=estimate.confidence/100;
    const together=x.p.id===p.id?0:R.recruitScore(buyer,estimate,x.fee,next)*confidence;
    review.options.push(L.alternative49(depth.plan,fee,x.deal,x.fit*confidence,together));
   }
  }
  const build=need.build??R.building42(w,buyer,need,options?.heldBids,options?.heldPay,options?.delayedPay,options?.school);
  let best,longTerm;
  // The clubs can discuss the same terms without a playing-time goal.
  // Keep the original contact and price. A refusal by the player stands.
  function agreement(share,option,custom=null){
   const first=L.offer27(w,t,buyer,p,share,option,custom,side,review);
   if(first.ok||!first.goal||first.preference<0)return first;
   const alternative={...(custom??first.proposed),goal:0};
   // Omitting a promise cannot turn its contingent recall into a free right.
   if(alternative.cause42==='minutes'){
    alternative.rights&=2;
    alternative.cause42='any';
   }
   return L.offer27(w,t,buyer,p,share,option,alternative,side,review);
  }
  function consider(terms,pact){
   if(!pact.ok||Math.max(0,funds)<L.upfront42(terms)+(options?.weeks??0)*wage(p)*terms.share)return;
   if(pact.penalty42)terms.pact27={penalty42:pact.penalty42};
   const grade=L.tenant42(w,buyer,p,pact,terms,review,promotion);
   const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);
   if(score<=(best?.score??0)||!L.loanPermit11(w,buyer,p,terms).ok)return;
   best={p,t,buyer,prospect,...terms,pact,score};
  }
  if(held49){
   const fixed=L.pendingTerms49(w,held49,buyer,p,t,review);
   if(fixed)consider(fixed.terms,fixed.pact);
   if(best)best.held49=held49;
  }else for(const share of [1,.75,.5,0]){
   const fee=L.loanFee12(w,p,share,false,t,buyer,review);
   // Reservations can leave a deficit before this quote. Then review
   // only a plain loan entirely borne by its present employer.
   if(funds<fee&&(fee!==0||share!==0))continue;
   const term=p.contract===1?{end42:L.halfLoanEnd42(w)}:{};
   consider({share,fee,...term},agreement(share,false));
   if(funds<0||p.contract===1||w.day>=L.optionDay14(w))continue;
   if(longTerm===undefined){
    const quote=review.quote=modWorldPrices.terms28(w,t,p,0,buyer);
    const agreed17=(!quote.replace||side===1)&&L.optionDeal14(w,buyer,p,t);
    if(!agreed17){longTerm=null;continue}
    review.limit=modWorldPrices.buyerLimit28(w,buyer,p);
    longTerm={agreed17,option:quote.ask};
   }
   if(!longTerm)continue;
   const {agreed17,option}=longTerm;
   const basis={owner:t.id,agreed17,option,share,fee:L.loanFee12(w,p,share,true,t,buyer,review)};
   const optional=agreement(share,true);
   for(const must of [false,true]){
    // Match the commitment to the actual job. The player and owner
    // must evaluate that very condition before accepting a deal.
    let clause;
    if(must){
     const goal=modWorldBoard.currentGoal45(w,buyer);
     const trigger42=review.future?.uncertainty>review.future?.conviction?'games':
      goal?.type==='rank'&&goal.target===1&&buyer.division<4?'title':
      buyer.division>0&&(goal?.type==='up'||buyer.board20.risk>buyer.board20.finance)?'promotion':
      buyer.division===0&&(goal?.type==='europe'||buyer.board20.finance>buyer.board20.risk)?'europe':'date';
     let games42=0;
     if(trigger42==='games'){
      const path=review.calendar49??=R.minutes42(w,buyer,prospect,undefined,'now');
      const available=(path.official49??path).available;
      if(!available)continue;
      games42=Math.max(1,Math.round(answer.share42*available));
     }
     clause={goal:optional.proposed.goal,rights:0,must28:true,trigger42,games42,
      split42:buyer.board20.finance>t.board20.finance};
    }
    const pact=must?agreement(share,true,clause):optional;
    if(!pact.ok)continue;
    const offer=L.priced28(w,buyer,p,basis,{...clause,goal:pact.goal,rights:pact.rights,
     penalty42:pact.penalty42,refund42:pact.refund42,cause42:pact.cause42},side,review,must);
    if(offer)consider(offer,pact);
   }
  }
  return best&&Object.assign(best,L.preference42(w,t,buyer,p,best,answer))
 }
 function shortlist(buyer,depth,need,options,promotion){
  // The condition is sporting, independent of price, wages and the
  // form of payment. Reuse it only for this buyer's current search.
  // Settlement starts a fresh shortlist, including after a reply.
  let chance;
  promotion??=()=>chance??=modWorldPrices.promotionView42(w,buyer);
  if(!index.size||modWorldLicence.banned(buyer,w.year)||L.availablePlaces(w,buyer)<=0||!L.hasLoanFixtures14(w,buyer))return [];
  const scout=staff20(buyer),dossiers=[];
  const leads=[];
  const {resources}=L.resources42(w,buyer,depth,options?.held);
  for(const {p,t,human,listed,held49} of contacts(buyer,options)){
   if(!eligible(t,p)||!!human!==!!controls42(w,t)||t.withdrawn22===w.year)continue;
   if(!held49&&L.requested49(w,t,buyer,p,false)||human&&modWorldIncoming.both42(w).some(o=>o.buyer===buyer.id&&o.id===p.id))continue;
   if(t===buyer||buyer.offers22?.some(o=>o.id===p.id)||linked21(w,buyer.id,t.id)||
      !options&&!R.known42(w,buyer,p,t))continue;
   const prospect=R.report9(w,buyer,p,scout);
   const {interest,place}=L.interest42(buyer,prospect,0,need);
   if(interest<=0)continue;
   leads.push({p,t,prospect,listed,interest,place,held49});
  }
  // A positive balance and permission to pay are not a season plan.
  // Can the club still be in deficit even with a fully funded arrival,
  // every remaining gate and the income from completing registration?
  // Use only an available player from this search. All such reports
  // cover the same dates at zero cost. Never consult a future quote.
  const C=modWorldCompetitions;
  const gap=C.registrationGap42(w,buyer);
  let supported=L.supportedOnly49(w,buyer);
  if(!supported&&gap>0&&Number.isFinite(gap)&&(!buyer.pending22||gap===1)&&C.registrationPeriod30(w,buyer.country)){
   const ready=leads.find(({prospect:p})=>p.contract>1&&!(p.injuredUntil>w.day||p.suspended20>w.day));
   if(ready){
    const trial=modWorldFinance.commitment42(w,buyer,ready.prospect,{loan:true,share:0,fee:0});
    supported=trial.rows[0]?.remaining&&trial.rows[0].upside<0;
   }
  }
  // Only the actual AI search records a conversation. A quote, preview
  // or acceptance check must not change the club's future search order.
  const calls=options?.calls49??options?.recall49?.(supported);
  const last=new Map();
  if(Array.isArray(calls?.entries))for(const entry of calls.entries){
   if(!Array.isArray(entry))continue;
   const [id,parent,day]=entry;
   if(typeof id==='string'&&typeof parent==='string'&&Number.isInteger(day)&&day>=0&&day<=w.day)
    last.set(id,{parent,day});
  }
  for(const {p,t,prospect,listed,interest,place,held49} of leads){
   // An advert gives both desks the rent at full wages without an
   // option. Private enquiries still start with the scout's estimate.
   // No advance player consent or check of a seller's other terms.
   const route=listed&&!supported?L.pathway42(w,t,buyer,p):undefined;
   const weeks=52*L.remaining42(w,p);
   const expected=held49?held49.fee+held49.share*held49.weekly*weeks:supported?0:listed?L.loanFee12(w,p,1,false,t,buyer,{pathway:route})+wage(p)*weeks:
    Math.round(prospect.week17*weeks);
   const cost=expected/Math.max(1,resources);
   // A previous loan may make a promise credible. It does not buy a place on this shortlist.
   // A low wage alone is no advantage when the borrower cannot pay
   // any of it. Ask about useful placements first. Other leads can
   // still surface through a direct approach or a later reassessment.
   const opportunity=supported?L.developmentLead49(w,buyer,p,prospect,place):0;
   // An uncertain or low growth estimate is not a refusal from the
   // lender. Keep these players available when better leads run out.
   // The club has limited time for direct enquiries. An explicit offer
   // signals availability. For a known, unlisted player use only public
   // playing time or squad size. An adventurous buyer may still enquire.
   // A placement paid by the lender already uses this player's minutes.
   const opening=held49||supported||index.get(p.id).listed?1:modWorldMarket.partners49.opening(w,t,p);
   const likelihood=opening+(1-opening)*depth.plan.risk;
   const candidate=supported?interest*(opportunity||1):
    (interest-Math.log1p(cost)*depth.plan.finance)*likelihood;
   const call=last.get(p.id);
   const tried=call?.parent===t.id?call.day:-1;
   if(candidate>0)dossiers.push({p,t,prospect,route,candidate,tried,likely:opportunity>0,held49});
  }
  dossiers.sort((a,b)=>Number(b.likely)-Number(a.likely)||a.tried-b.tried||b.candidate-a.candidate||a.p.id.localeCompare(b.p.id));
  const reach=2+Math.floor(scout.market/34),choices=[];
  for(const dossier of dossiers.slice(0,reach)){
   const bid=discuss(buyer,depth,need,dossier,options,promotion);
   if(bid)choices.push(bid);
   else if(calls)last.set(dossier.p.id,{parent:dossier.t.id,day:w.day});
  }
  if(calls)calls.entries=Array.from(last,([id,x])=>[id,x.parent,x.day]);
  return choices.sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id));
 }
 function settle(orders,due=[]){
  const desks=[],fallback=[],awaiting=new Set();
  // Prefer other discussions if a rival is awaiting a reply. Keep the
  // full desk in case the alternative is taken in the next round.
  function available(bids){
   return awaiting.size?bids.filter(bid=>!awaiting.has(bid.p)):bids;
  }
  function compare(t,bids,round){
   const choices=(orders?.get(t)?.choices||[]).filter(x=>R.stillPossible42(w,t,x));
   const best=Math.max(0,...available(bids).map(x=>x.score));
   if(choices.length&&choices[0].fit>=best){
    fallback.push({buyer:t,choices,lost:true});
   }else if(bids.length)round.push(bids);
  }
  // The earlier conversation is rechecked at its quoted terms. A fresh
  // bid must still compete. A club without new contacts gets no search.
  function reconsider(r,buyer,depth,options){
   const t=w.teams[r.owner],p=t.roster.find(x=>x.id===r.id);
   if(!p||r.review49>w.day)return null;
   if(!r.named49&&r.desk49!=='auto')return L.pendingTerms49(w,r,buyer,p,t);
   const item={t,p,prospect:R.report9(w,buyer,p),held49:r};
   return discuss(buyer,depth,R.recruitmentNeed(buyer,depth),item,options);
  }
  for(const r of due)if(r.desk49!=='auto'){
   const bid=reconsider(r,w.teams[r.buyer]);
   if(bid)desks.push([bid]);
  }
  for(const buyer of teams){
   const past=due.filter(r=>r.buyer===buyer.id&&r.desk49==='auto');
   if(orders&&!orders.has(buyer)&&!past.length)continue;
   const options=orders?.get(buyer),depth={...R.view14(w,buyer)};
   // Only previously discussed alternatives survive. Changes to a player's
   // situation, another transfer or a bill require fresh consent.
   if(options){
    options.seen=options.discussed;
    depth.wageRoom-=options.heldPay;
   }
   const choices=orders&&!options?[]:shortlist(buyer,depth,R.recruitmentNeed(buyer,depth),options);
   for(const r of past){
    const bid=reconsider(r,buyer,depth,options);
    if(bid)choices.push(bid);
   }
   compare(buyer,choices,desks);
  }
  // Compare concurrent offers on the same roster. Winners of a round
  // never share a club. Reassess the alternatives at affected clubs
  // before the next round, including release, financing and player consent.
  for(let pending=desks;pending.length;){
   const changed=new Set(),signed=new Set(),failed=new Set();
   const proposals=pending.map(bids=>{
    const free=available(bids);
    // Without a viable alternative, a competing proposal is still possible.
    return free.length?free:bids;
   });
   for(const best of L.matches42(w,proposals)){
    const {p,t,buyer,share,fee,pact,option=null,agreed17=null,must28=false}=best;
    if(controls42(w,t)){
     if(L.inviteRequest49(w,best)){
      signed.add(buyer);
      awaiting.add(p);
     }else failed.add(best);
     continue;
    }
    if((!best.held49||best.held49.named49)&&L.waitForCover49(w,best)){
     signed.add(buyer);awaiting.add(p);continue;
    }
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
    if(signed.has(buyer)&&!controls42(w,buyer))continue;
    const remaining=[];
    for(const bid of choices){
     if(bid.p.loan||failed.has(bid))continue;
     if(!changed.has(buyer)&&!changed.has(bid.t)){remaining.push(bid);continue}
     if(!eligible(bid.t,bid.p)||bid.t.withdrawn22===w.year||L.availablePlaces(w,buyer)<=0)continue;
     const options=orders?.get(buyer);
     // A change elsewhere in the squad does not erase the introduction.
     // Only a previously discussed bid is here. Recheck all its terms.
     if(!bid.held49&&!listedLoan49(w,bid.t,bid.p)&&
        (!options||!R.known42(w,buyer,bid.p,bid.t)&&!introduced(buyer,bid,options)))continue;
     const depth={...R.view14(w,buyer)};
     depth.wageRoom-=options?.heldPay||0;
     const current=bid.held49?reconsider(bid.held49,buyer,depth,options):
      discuss(buyer,depth,R.recruitmentNeed(buyer,depth),bid,options);
     if(current)remaining.push(current);
    }
    compare(buyer,remaining,next);
   }
   pending=next;
  }
  if(fallback.length){
   // A winning loan may have moved a seller or the player himself.
   for(const desk of fallback)desk.choices=desk.choices.filter(x=>R.stillPossible42(w,desk.buyer,x));
   R.resolveBids42(w,fallback);
  }
 }
 return {offers,recommend49,shortlist,settle,propose49,direct49};
}
