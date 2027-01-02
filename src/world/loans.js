// world/loans.js
const modWorldLoans=(()=>{
const {banned}=modWorldLicence;
const {recordDeal}=modWorldDeals;
const {overall,value,wage}=modCorePlayers;

// The arrival day belongs to one calendar. Bring the two rosters up to
// date before moving this player, so neither the buyer's nor the seller's
// last match date can give them additional rest or make them lose it.
function handoff12(w,from,to,p,loan=false,forward=false){
 if(from&&to&&!loan&&!p.loan&&!forward&&p.terms20?.step42===true)modWorldDeals.keptStep42(w,from,to,p);
 if(from)modWorldCareer.recover(w,from);
 if(to&&to!==from)modWorldCareer.recover(w,to);
 if(loan){
  modWorldDeals.cycle12(w,p).loan=to.id;
  // A loan can end before the first eligible match. Keep only the
  // parent's attitude and a pointer to a still unanswered verdict.
  const r=p.rel21,m=p.mood17;
  if(from&&m?.club===from.id&&r?.club===from.id&&r.boss===from.boss20?.id){
   const {boss,feel,settled,link,review:v}=r,room={boss,feel,settled,link};
   if(r.ask==='review'&&v?.kept===false&&!v.cancelled&&v.club===from.id&&v.coach===boss)
    room.review=[v.kind,v.year,v.day];
   if(validRoom49(room))m.roomLoan49=room;
  }
 }
}
// A loan in the final year ends as the last six contract months open.
// There is no purchase right over a future free agent.
const halfLoanEnd42=w=>Math.ceil(end16(w)/2);
const loanEnd42=(w,p)=>p.loan?.end42??(p.contract===1?halfLoanEnd42(w):end16(w));
const remaining42=(w,p)=>Math.max(0,modWorldDeals.portion11(w,loanEnd42(w,p))-modWorldDeals.portion11(w));
// Check the smallest positive rental fee (k€) and annual wage outlay
// (€1) separately. This changes where a club looks, never its licence.
function supportedOnly49(w,t){
 const V=modWorldLicence;
 return !V.banned(t,w.year)&&!V.permit11(w,t,'loan',1,0).ok&&
  !V.permit11(w,t,'loan',0,.001).ok;
}
// Does the current employer have a reason to fund additional playing
// time? Estimate it from the borrower's own report and public minutes.
// The actual employer still assesses growth, coaching and the full quote.
function developmentLead49(w,t,p,report,place){
 const returning=Math.max(0,report.contract-1);
 const growth=Math.max(0,report.potential-overall(report));
 const use=p.mood17?.recent;
 const minutes=use?.length?modWorldDeals.rate17(p):null;
 const share=Math.min(1,5/place);
 const opportunity=minutes==null?share:Math.max(0,share-minutes);
 const level=w.strength?.[t.country]?.[t.division]??t.prestige;
 const challenge=1/(1+((level-overall(report)-4)/22)**2);
 return returning/(1+returning)*growth/(growth+5)*opportunity*challenge;
}
function loanFee12(w,p,share,withOption=false,parent=null,club=null,review=null,returnChance=withOption?.5:1){
 const remaining=remaining42(w,p),payroll=wage(p)*52*remaining;
 const reference=modCorePlayers.scale11(overall(p))*52;
 const service=Math.sqrt(reference*value(p)/Math.max(1,1+p.contract));
 const role=modWorldDeals.target17[p.mood17?.role]??.5;
 const price=service*(role+(1-role)/(p.contract+2))*Math.sqrt(remaining)+(1-share)*payroll+
  (withOption?service*remaining*(1-role)/(1+p.contract):0);
 if(!parent||!club||parent===club||!payroll)return Math.max(1,Math.round(price));
 const path=review?.pathway??pathway42(w,parent,club,p);
 const home=path.home;
 const gain=Math.max(0,path.gain);
 const progress=Math.max(0,path.prospect);
 const growth=Math.max(0,modWorldDeals.potential12(w,parent,p).estimate-overall(p));
 const board=parent.board20;
 const returnYears=Math.max(0,p.contract-1);
 const training=modWorldFacilities.effective(club,'training');
 const guidance=profile27(club).youth;
 // Expected development has value only while the parent will still
 // hold the contract. A convincing route can justify paying every euro.
 const teaching=(growth/(growth+5))*Math.min(gain,progress)*board.youth*(1+guidance+training/10)*
  returnYears/(1+returnYears)*returnChance;
 // The wage share already removes that part of the reimbursement
 // from the quote. Concede part of the remaining service fee only if
 // shedding wages relieves a real constraint. A minute in a new lineup
 // is not a euro of wage relief.
 const margin=parent.outside42?
  parent.receipts42-modWorldAbroad.tuition(parent)-modWorldAbroad.payroll42(w,parent):
  52*modWorldRecruitment.view14(w,parent).wageRoom;
 const shortfall=Math.max(0,-margin);
 const funds=Math.max(0,parent.cash-modWorldDeals.due20(w,parent));
 const pressure=modWorldDeals.recoverySale11(w,parent)?1:shortfall/(shortfall+funds+payroll);
 const saving=payroll*share;
 const relief=saving*pressure*(board.finance+(1-board.finance)*(1-home))+
  teaching*(payroll+service);
 if(relief>=price)return 0;
 return Math.max(1,Math.round(price-relief));
}
// A loan ends with this season. The old calendar may still have real
// club games after day 164. A new club can also register its first five
// before the draw, which is exactly when it can first receive fixtures.
function hasLoanFixtures14(w,t,from=w.day,until=end16(w)+1){
 if(!t||w.finished||w.custom||t.insolvent22||t.withdrawn22===w.year)return false;
 // Voluntarily skipping the entire competitive year also rules out a
 // season loan, even when the new club has booked exhibition games.
 // The last application can be considered on day 17, but no longer
 // after registration has closed, even on that same calendar day.
 if(t.pending22)return w.registered42!==w.year&&t.founded21?.wait42!==w.year&&t.division===4&&
  from<modWorldCompetitions.cupDays[0]&&modWorldCompetitions.cupDays[0]<until;
 return modWorldRecruitment.fixtures14(w,t).some(f=>!f.sc&&!f.withdrawn22&&f.type!=='intl'&&f.day>=from&&
  f.day<until&&f.day<=end16(w)&&(f.h===t.id||f.a===t.id));
}
// The promise needs a legal registration day and a possible borrower
// with football left to play. Interest, price and consent may still change.
function loanCalendar42(w,owner,p,days){
 if(w.finished||w.custom)return false;
 const last=p.contract===1?halfLoanEnd42(w)-1:end16(w),limit=Math.min(last,w.day+days);
 let from=Math.max(w.day,p.injuredUntil||0);
 while(from<=limit&&!modWorldMarket.windowOpen({day:from}))from++;
 if(from>limit)return false;
 const available=t=>t&&t!==owner&&!banned(t,w.year)&&!modWorldDeals.linked21(w,owner.id,t.id)&&
  !t.insolvent22&&t.withdrawn22!==w.year;
 if(w.fixtures.some(f=>!f.sc&&!f.withdrawn22&&f.type!=='intl'&&f.day>=from&&f.day<=last&&
    [f.h,f.a].some(id=>{const t=w.teams[id];return available(t)&&!t.pending22})))return true;
 return from<modWorldCompetitions.cupDays[0]&&Object.values(w.teams).some(t=>t.pending22&&available(t)&&hasLoanFixtures14(w,t,from));
}
// A purchase is a separate promise from a recall right. The default for
// agreements predating these fields is the original full escrow.
const triggers42={date:'Op de vaste koopdatum',games:'Na het afgesproken aantal duels',promotion:'Bij promotie',europe:'Bij Europees ticket',title:'Bij het kampioenschap'};
const security42={none:'Geen vooruitbetaling',half:'Half in depot',full:'Volledig in depot',part:'Halve koopsom vooruit',paid:'Volledig vooruit'};
const returns42={legacy:'Restduur bij terughalen, anders niets',rest:'Resterende looptijd',none:'Geen teruggave',half:'Halve huursom',full:'Hele huursom'};
const deposit42=l=>l?.purchase42?.deposit??(l?.must28?l.option:0);
const upfront42=l=>(l.fee||0)+deposit42(l)+(l.purchase42?.advance||0);
const due42=l=>l?.option?l.option-deposit42(l)-(l.purchase42?.advance||0):0;
function securityDemand42(w,t,parent,price){
 const available=Math.max(0,t.cash-modWorldDeals.due20(w,t)-(t.salaryDue22||0)-(t.playerDue11||0));
 const scrutiny=parent.board20.finance*(1-parent.board20.risk);
 const distress=!!(modWorldCoachFinance.arrears45(w,t)||t.watch11?.level>=3||t.ledger?.closing<0);
 const exposure=Math.max(0,price-available)/Math.max(1,price);
 return scrutiny*(exposure+Number(distress));
}
function purchase42(w,t,parent,price,custom,side){
 const trigger=custom.trigger42??'date',games=trigger==='games'?custom.games42:0;
 const security=custom.security42??'full';
 if(!Object.hasOwn(triggers42,trigger)||!Object.hasOwn(security42,security)||
  trigger==='games'&&(!Number.isSafeInteger(games)||games<1)||trigger==='promotion'&&!t.division||
  trigger==='title'&&t.division===4)return null;
 const advance=security==='paid'?price:security==='part'?Math.ceil(price/2):0;
 const deposit=security==='full'?price:security==='half'?Math.ceil(price/2):0;
 const later=custom.split42?Math.floor((price-deposit-advance)/2):0;
 // A seller can accept the risk. A borrower cannot unilaterally compel
 // credit, particularly after arrears. An instalment increases exposure.
 const risk=securityDemand42(w,t,parent,price);
 if(side!==1&&risk*(price-deposit-advance+later)>price*parent.board20.risk)return null;
 return {trigger,games,advance,deposit,later};
}
function validRoom49(room){
 const v=room?.review;
 return typeof room?.boss==='string'&&!!room.boss&&
  Object.keys(room).every(k=>['boss','feel','settled','link','review'].includes(k))&&
  [room.feel,room.settled].every(n=>Number.isFinite(n)&&n>=0&&n<=100)&&
  Number.isFinite(room.link)&&Math.abs(room.link)<=18&&
  (v===undefined||Array.isArray(v)&&v.length===3&&typeof v[0]==='string'&&
   Object.hasOwn(modWorldDeals.relations21.label,v[0])&&v.slice(1).every(n=>Number.isSafeInteger(n)&&n>=0));
}
function valid42(l){
 const x=l.purchase42,a=l.pact27;
 const m=l.paused17;
 if(m?.roomLoan49!==undefined&&(!a||m.club!==l.owner||!validRoom49(m.roomLoan49)))return false;
 if(m?.pendingLoan49!==undefined&&(!a||m.club!==l.owner||typeof m.pendingLoan49!=='string'||
    !m.pendingLoan49||m.placed49===l.year))return false;
 if(a?.firstChance49!==undefined&&(a.firstChance49!==true||!(l.fee>0)||l.must28||x||l.outside42||l.abroad44))return false;
 const impact=a?.reaction49;
 if(impact!=null&&(!Array.isArray(impact)||impact.length!==2||typeof impact[0]!=='string'||
   !Number.isInteger(impact[1])||impact[1]<0||impact[1]>20))return false;
 const invite=a?.invite44;
 if(invite!=null&&(![1,2].includes(invite.by)||!Number.isSafeInteger(invite.day)||invite.day<l.start||
   !Number.isSafeInteger(invite.until)||invite.until<invite.day||l.must28||x||l.outside42||l.abroad44))return false;
 if(a?.refund42!=null&&!Object.hasOwn(returns42,a.refund42)||
    a?.penalty42!=null&&(!Number.isSafeInteger(a.penalty42)||a.penalty42<0||!Number.isSafeInteger(a.penalty42*1000))||
    a?.cause42!=null&&!['any','minutes','injuries','poor'].includes(a.cause42))return false;
 if(!x)return true;
 return !!a&&a.rights===0&&!!l.agreed17?.willing&&Number.isSafeInteger(l.option)&&l.option>0&&
  Object.hasOwn(triggers42,x.trigger)&&!!l.must28===(x.trigger==='date'||!!x.met)&&
  [x.games,x.advance,x.deposit,x.later,x.base??0].every(n=>Number.isSafeInteger(n)&&n>=0)&&
  (x.trigger!=='games'||x.games>0)&&x.advance+x.deposit+x.later<=l.option;
}
function clauses42(l){
 return {...(l.end42?{end42:l.end42}:{}),...(l.must28?{must28:true}:{}),...(l.purchase42?{purchase42:{...l.purchase42}}:{})};
}
function budget42(l){
 const penalty=l.pact27?.penalty42;
 return {...l.agreed17,loan:true,share:l.share,fee:upfront42(l),option:l.option,...clauses42(l),
  ...(penalty?{penalty42:penalty}:{})};
}
// include loans/koopkans.js
// The lender can invest in his returning player. A compulsory purchase
// carries no unilateral option, and no training asset if the player leaves.
function saleChance49(w,club,p,custom,review,desk){
 const {trigger42:trigger,games42:games}=custom;
 if(!trigger||trigger==='date')return 1;
 const key=trigger==='games'?desk+games:trigger;
 const cache=review&&(review.outcomes49??=new Map());
 if(cache?.has(key))return cache.get(key);
 const chance=conditionChance49(w,club,p,trigger,games,review?.promotion49);
 cache?.set(key,chance);
 return chance;
}
// Both clubs can negotiate the same protection. First price the actual
// agreement, then test it against the normal lending rules, including a
// deferred payment. Only an advance reaches the parent. Ask for one if
// it bridges an immediate bill and the parent can also afford a return.
function settlementChoice49(w,t,parent,price,fee,custom){
 const terms={...custom};
 for(const key of ['none','half','full']){
  terms.security42=key;
  if(purchase42(w,t,parent,price,terms,0))break;
 }
 const short=modWorldFinance.dueNow42(w,parent)+modWorldCoachFinance.arrears45(w,parent)-parent.cash-fee;
 if(short>0){
  const closing=modWorldFinance.budgetForecast(w,parent)?.prudent29;
  if(closing+fee>=0){
   const half=terms.security42!=='full'&&short<=Math.ceil(price/2);
   return half?'part':'paid';
  }
 }
 return terms.security42;
}
function priced28(w,t,p,terms,custom,side,review=null,negotiate=false){
 if(terms&&p.contract===1){
  if(terms.option!=null||terms.must28||custom?.must28||w.day>=halfLoanEnd42(w))return null;
  terms={...terms,end42:halfLoanEnd42(w)};
 }
 if(!terms||!custom)return terms;
 const must=!!custom.must28,parent=w.teams[terms.owner];
 if(!parent)return null;
 const floor=must?loanFee12(w,p,terms.share,false,parent,t,review,1-saleChance49(w,t,p,custom,review,'owner')):terms.fee;
 let price=terms.option;
 if(must&&price!=null){
  const quote=review?(review.quote??=modWorldPrices.terms28(w,parent,p,0,t)):modWorldPrices.terms28(w,parent,p,0,t);
  const confidence=parent.board20.finance+t.board20.negotiation;
  const concession=confidence/(confidence+parent.board20.negotiation+parent.board20.patience+.001);
  price=Math.round(quote.ask-(quote.ask-quote.floor)*concession);
 }
 const fee=custom.fee28??floor,option=custom.price28??price;
 if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(fee*1000)||
    price==null&&(option!=null||must)||price!=null&&(!Number.isSafeInteger(option)||option<1||!Number.isSafeInteger(option*1000)))return null;
 // The quote already reflects actual salary relief and the value of
 // development. Neither prior dealings nor a pledge pays this invoice.
 if(side!==1&&(fee<floor||price!=null&&option+fee<price+floor))return null;
 if(side!==2&&(fee>floor+Math.max(0,terms.interest||0)*wage(p)*(1+t.board20.risk)||price!=null&&option>Math.max(price,review?.limit??modWorldPrices.buyerLimit28(w,t,p))))return null;
 if(must&&(custom.rights!==0||!terms.agreed17||w.day>=optionDay14(w)||
    side!==2&&option+fee>(review?.limit??modWorldPrices.buyerLimit28(w,t,p))))return null;
 const offer={...terms,fee,option};
 // Pass the proposed early termination charge into the same forecast
 // used by both desks. sign27 writes the full pact only after acceptance.
 if(custom.penalty42)offer.pact27={penalty42:custom.penalty42};
 if(must){
  if(negotiate)custom={...custom,security42:settlementChoice49(w,t,parent,option,fee,custom)};
  const purchase=purchase42(w,t,parent,option,custom,side);
  if(!purchase)return null;
  offer.purchase42=purchase;
  if(purchase.trigger==='date')offer.must28=true;
 }
 if(side===1){
  const assessment=review42(w,parent,t,p);
  assessment.promotion49=review?.promotion49;
  const pact=offer27(w,parent,t,p,terms.share,option!=null,custom,side,assessment);
  if(!pact.ok||tenant42(w,t,p,pact,offer,assessment).score<=0)return null;
 }
 return offer;
}
function deposit28(w,t,p){
 const l=p.loan,n=deposit42(l),advance=l?.purchase42?.advance;
 if(n)modWorldDeals.post20(t,'depot14',-n);
 if(advance){
  modWorldDeals.post20(t,'term20',-advance);
  modWorldDeals.post20(w.teams[l.owner],'term20',advance);
 }
}
function loanPermit11(w,t,p,terms){
 if(p.contract===1&&(terms.end42!==halfLoanEnd42(w)||terms.option!=null||terms.must28||terms.purchase42))return {ok:false,reason:'In het laatste contractjaar kan alleen korte huur zonder koopafspraak.'};
 if(!hasLoanFixtures14(w,t,w.day,terms.end42))return {ok:false,reason:'De huurclub heeft dit seizoen geen wedstrijden meer.'};
 const part=wage(p)*terms.share,price=terms.fee+(terms.must28||terms.purchase42?terms.option:0);
 const weekly=Math.max(part,terms.must28||terms.purchase42?terms.agreed17.weekly:0);
 if(!modWorldDeals.withinOwner21(t,price,weekly,w))return {ok:false,reason:'De huursom, koopafspraak of het weekloon valt buiten het bestuursbudget.'};
 // The licence can restrict the total commitment during recovery.
 // Otherwise only cash due on signature competes with current invoices.
 const permit=modWorldLicence.permit11(w,t,'loan',t.watch11?.level>=3?price:upfront42(terms),52*weekly*(terms.end42?remaining42(w,p):1));
 if(!permit.ok)return permit;
 const check=modWorldFinance.commitment42(w,t,p,budget42(terms));
 return {ok:check.ok,reason:check.reason,warning:check.warning};
}
const optionDay14=w=>Math.max(164,finals16(w));
// Calendars announce the right before its first day. Permission and
// affordability are checked separately, including on the day of purchase.
function optionalPurchase49(w,p){
 const l=p.loan;
 return !!l&&Number.isFinite(l.option)&&l.option>=0&&l.year===w.year&&!l.must28&&!l.purchase42&&!l.end42&&!!w.teams[l.owner];
}
// A new option is agreed before the exercise period opens. Its quoted
// price is all inclusive. Do not add a separate signing fee at exercise.
function optionDeal14(w,club,p,parent){
 if(p.contract===1||w.day>=optionDay14(w))return null;
 const deal=modWorldDeals.proposal(w,club,p,parent,3,undefined,'option');
 return deal?.willing?{...deal,options20:modWorldDeals.options20(w,club,p,{}),fee:0}:null
}
function canLend29(w,t,p){
 // Availability is separate from the owner's decision about a specific
 // borrower. A first-team player can move for acceptable terms.
 // A loan does not extinguish the registration permanently. Use the
 // same legal gate, then the actual duration, salary share and return
 // rights in offer27. A hypothetical zero-price sale is not a loan.
 return modWorldDeals.canRelease11(w,t,p)&&(p.contract>=2||p.contract===1&&w.day<halfLoanEnd42(w))&&!(p.injuredUntil>w.day);
}
// An immediate domestic loan must not pre-empt the player's decision
// on a live purchase or authorised foreign proposal. The lender checks
// its own pending deals. The new borrower receives no private terms.
function pendingLoan44(w,parent,p){
 const M=modWorldMarket,B=modWorldAbroad;
 if(w.tenders28?.some(x=>x.id===p.id&&x.owner===parent.id&&x.due>=w.day&&M.tender28(w,x)))return true;
 if(w.crossBids42?.some(x=>x.id===p.id&&x.from===parent.id&&x.authorized&&x.year===w.year&&x.due>=w.day&&
    B.check42(w,B.employer42(w,x.to),parent,p,x,false).deal))return true;
 return !!((w.offers.length||w.otherBids14?.offers?.length||w.teams[w.owner21?.active]?.offers22?.length)&&M.strongest14(w,p));
}
function loanTerms(w,owner,id,share=1,withOption=true,custom=null){
 if(![0,.5,.75,1].includes(share)||typeof withOption!=='boolean')return null;
 const parent=w.teams[owner],club=w.teams[w.club],index=parent?.roster.findIndex(q=>q.id===id)??-1,p=parent?.roster[index];
 if(banned(club,w.year)||!p||parent===club||!modWorldMarket.windowOpen(w)||!canLend29(w,parent,p)||
    modWorldDeals.linked21(w,w.club,owner)||
    w.offers.some(o=>o.id===id)||pendingLoan44(w,parent,p)||availablePlaces(w,club)<=0||
    p.contract===1&&(withOption||!hasLoanFixtures14(w,club,w.day,halfLoanEnd42(w)))||!hasLoanFixtures14(w,club)||
    !modWorldDeals.proposal(w,club,p,parent,2,undefined,'loan')?.willing)return null;
 let option=null,agreed17=null;
 if(withOption){
  const quote=modWorldPrices.terms28(w,parent,p,0,club);
  if(quote.replace||!(agreed17=optionDeal14(w,club,p,parent)))return null;
  option=quote.ask;
 }
 if(custom&&!offer27(w,parent,club,p,share,withOption,custom,2).ok)return null;
 return priced28(w,club,p,{owner,share,agreed17,fee:loanFee12(w,p,share,withOption,parent,club),option,year:w.year,start:w.day},custom,2);
}
function borrow(w,owner,id,share=1,withOption=true,custom=null){
 return borrow49(w,owner,id,share,withOption,custom);
}
function borrow49(w,owner,id,share,withOption,custom,held49){
 if(!modWorldMarket.marketDesk49(w))return false;
 const terms=loanTerms(w,owner,id,share,withOption,custom),club=w.teams[w.club];
 if(!terms)return false;
 const parent=w.teams[owner],i=parent.roster.findIndex(p=>p.id===id),p=parent.roster[i];
 const pact=offer27(w,parent,club,p,share,withOption,custom,2);
 if(!custom&&pact.penalty42)terms.pact27={penalty42:pact.penalty42};
 if(!pact.ok||!loanPermit11(w,club,p,terms).ok)return false;
 const base=modWorldDeals.world42(w);
 if(requested49(base,parent,club,p,false))return false;
 if(waitForCover49(base,{...terms,p,t:parent,buyer:club,pact,held49}))return true;
 handoff12(w,parent,club,p,true);parent.roster.splice(i,1);
 modWorldMarket.cashDay44(w,club,upfront42(terms),parent);
 club.cash-=terms.fee;parent.cash+=terms.fee;modWorldDeals.relations21.exit(w,parent,p,true);p.loan={...terms,paused17:p.mood17};sign27(w,parent,club,p,pact);deposit28(w,club,p);modWorldDeals.reset17(p,modWorldRecruitment.minutes42(w,club,p,undefined,'now').role,club.id,w.year);club.roster.push(p);loanChange22(w);recordDeal(w,p,owner,club.id,terms.fee,'Huur');modWorldMarket.lost14(w,p,club);return true;
}
// Exercising an existing option changes the employer as well.
function buyLoan(w,id){
 if(!modWorldMarket.marketDesk49(w))return false;
 const club=w.teams[w.club],p=club.roster.find(q=>q.id===id);
 return exerciseOption(w,club,p);
}
function optionPermit14(w,club,p){
 const l=p?.loan;
 const no=reason=>({ok:false,reason});
 if(!l||!club?.roster.includes(p)||!w.teams[l.owner]||l.owner===club.id||modWorldDeals.linked21(w,club.id,l.owner)||
    !Number.isFinite(l.option)||l.option<0||l.year!==w.year||w.day<optionDay14(w)||!modWorldMarket.windowOpen(w)||w.custom)
  return no('De koopoptie is nu niet beschikbaar.');
 if(l.purchase42&&!l.must28)return no('Deze afspraak hangt af van de overeengekomen prestatie.');
 if(l.must28)return club.insolvent22||w.teams[l.owner].insolvent22?no('De registratie is niet meer mogelijk.'):{ok:true};
 if(l.agreed17?.willing===false)return no('De speler heeft geen akkoord gegeven.');
 // Existing options survive a closed transfer list or an empty fixture
 // list. A legacy agreement may have no separate salary negotiation.
 const existing=wage(p)*(l.share??1),weekly=l.agreed17?.weekly??wage(p);
 const extra=weekly-existing;
 if(!Number.isFinite(weekly)||weekly<=0)return no('Controleer het overeengekomen weekloon.');
 if(!modWorldDeals.withinOwner21(club,l.option,extra,w))return no('De koopoptie of het weekloon valt buiten het bestuursbudget.');
 const permit=modWorldMarket.permitBid11(w,club,l.option,0,extra,false,true);
 if(!permit.ok)return permit;
 const reserved=l.option+modWorldDeals.due20(w,club);

 // The wage plan already includes the loan share. Replace it with the
 // full contractual wage, including when the difference is zero or negative.
 const assessment=modWorldFinance.signingAssessment49(w,club,{...p,week17:weekly},reserved,52*existing,w.day,undefined,l.agreed17??{years:3});
 return assessment.ok?permit:no(assessment.reason);
}
function exerciseOption(w,club,p,final=false){
 if(!final&&!optionPermit14(w,club,p).ok)return false;
 const l=p.loan;
 // Evaluate time in the actual loan role before signing a different one.
 const summary=settle27(w,w.teams[l.owner],club,p,l.must28?'mandatory':'option');
 modWorldDeals.relations21.parentPurchase49(w,w.teams[l.owner],p);
 const start=modWorldDeals.portion11(w,l.start),now=modWorldDeals.portion11(w);
 const preLoanPay=wage(p)*52*(start+Math.max(0,now-start)*(1-(l.share??1)));
 if(!final){
 club.payAdjustment=(club.payAdjustment||0)-preLoanPay;
 w.teams[l.owner].payAdjustment=(w.teams[l.owner].payAdjustment||0)+preLoanPay;
 if(l.agreed17){
  const correction=52*now*(wage(p)-l.agreed17.weekly);
  club.payAdjustment+=correction;modWorldDeals.sign17(p,club,w,l.agreed17);
 }
 }else if(l.agreed17){
  modWorldDeals.sign17(p,club,w,l.agreed17);
  p.contract=l.agreed17.years+1;
 }
 const seller=w.teams[l.owner],advance=l.purchase42?.advance||0,later=l.purchase42?.later||0;
 const deposit=deposit42(l);
 modWorldMarket.cashDay44(w,club,due42(l)-later,seller);
 club.cash-=due42(l)-later;
 seller.cash+=l.option-advance-later;
 if(deposit)modWorldFinance.flow(club,'depot14',deposit);
 if(advance+later){
  modWorldFinance.flow(club,'term20',advance+later);
  modWorldFinance.flow(seller,'term20',-advance-later);
 }
 if(later)w.globe20.bills.push({year:w.year+1,day:1,to:club.id,from:seller.id,amount:later,name:p.name});
 if(!l.agreed17)p.contract=4;
 recordDeal(w,p,l.owner,club.id,l.option,'Koopoptie');
 if(summary)p.life20.events.at(-1)[6]=summary;
 delete p.loan;loanChange22(w);
 modWorldRecruitment.invalidate14(club);modWorldRecruitment.invalidate14(w.teams[l.owner]);
 w.moves++;return true;
}
// A rented player lives in exactly one active roster, including fitness and appearances.
function outgoingLoans(w){
 return Object.values(w.teams).concat(modWorldAbroad.schools42(w)).filter(t=>t.id!==w.club)
  .flatMap(t=>t.roster.filter(p=>p.loan?.owner===w.club).map(p=>({p,t})));
}
// A reserve place belongs to the loan's parent, even if the manager changes jobs.
// Rebuild from real loans after loading and invalidate after each loan change.
const reservations22=new WeakMap();
function loanChange22(w){reservations22.delete(w.teams)}
function loanIndex49(w){
 let index=reservations22.get(w.teams);
 if(!index){
  const counts=new Map(),claims=new Map(),tenants=new Map();
  for(const t of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))for(const p of t.roster){
   const id=p.loan?.owner;
   if(id){if(!counts.has(id))counts.set(id,[]);counts.get(id).push(p)}
   // A conditional purchase can become binding without changing the
   // player's registration. Check its current status at the forecast.
   const prior=p.sellOn?.club;
   if(id)tenants.set(p,t);
   if(id&&prior&&p.loan.option>0){
    if(!claims.has(prior))claims.set(prior,[]);
    claims.get(prior).push(p);
   }
  }
  index={counts,claims,tenants};reservations22.set(w.teams,index);
 }
 return index;
}
// A purchase obligation is still reserved until its actual reversal.
// An ownership conflict prevents delivery unless the conflict ends first.
// A conflict can block the purchase without ending either club.
// Previous match minutes still belong to this loan, also at year-end.
function purchaseBlock49(w,t,parent){
 if(t.insolvent22||parent.insolvent22)return 'closing';
 return modWorldDeals.linked21(w,t.id,parent.id)?'conflict':null;
}
function blockedPurchase49(w,p){
 if(!p.loan?.must28)return false;
 const parent=w.teams[p.loan.owner],tenant=loanIndex49(w).tenants.get(p);
 return !!(parent&&tenant&&purchaseBlock49(w,tenant,parent));
}
function resaleLoans49(w,t){return loanIndex49(w).claims.get(t.id)}
function onLoan22(w,team){
 return loanIndex49(w).counts.get(team.id)||[];
}
function availablePlaces(w,team){
 // Only the distinct shirt numbers limit registration. A returnee
 // retains a place independently of the current manager.
 return 99-team.roster.length-onLoan22(w,team).length-modWorldMarket.commitments14(w,team).incoming.length-modWorldMarket.summers42(w,team).incoming.length;
}
// Preview and acceptance use the same buyer, current scout report,
// authorisation and player consent. A reply needs only this one buyer.
function destination49(w,team,t,p,share,withOption){
 if(!t||t===team||banned(t,w.year)||t.insolvent22||t.withdrawn22===w.year||availablePlaces(w,t)<=0||
    !hasLoanFixtures14(w,t,w.day,p.contract===1?halfLoanEnd42(w):undefined)||modWorldDeals.linked21(w,team.id,t.id))return null;
 const fee=loanFee12(w,p,share,withOption,team,t);
 const R=modWorldRecruitment,prospect=R.report9(w,t,p);
 const depth=R.bidDepth44(w,t,R.view14(w,t),fee);
 const {interest,place}=interest42(t,prospect,fee,R.recruitmentNeed(t,depth));
 if(interest<=0||!modWorldDeals.proposal(w,t,p,team,2,undefined,'loan')?.willing)return null;
 const option=withOption?modWorldPrices.askingPrice(w,team,p,0,t):null;
 return {t,place,fee,share,option,interest,...(p.contract===1?{end42:halfLoanEnd42(w)}:{})};
}
function mayOffer49(w,team,p,share,withOption){
 return [0,.5,.75,1].includes(share)&&typeof withOption==='boolean'&&!w.custom&&!w.finished&&
  modWorldMarket.windowOpen(w)&&(!withOption||p?.contract>1&&w.day<optionDay14(w))&&
  canLend29(w,team,p)&&!pendingLoan44(w,team,p);
}
function loanDestinations(w,id,share=1,withOption=false){
 const team=w.teams[w.club],p=team.roster.find(p=>p.id===id);
 if(!mayOffer49(w,team,p,share,withOption))return [];
 return Object.values(w.teams).map(t=>destination49(w,team,t,p,share,withOption))
  .filter(x=>x&&loanPermit11(w,x.t,p,x).ok&&(!withOption||optionDeal14(w,x.t,p,team)))
  .sort((a,b)=>a.place-b.place||b.interest-a.interest);
}
// Price the final conditions before testing affordability. The indicative
// fee on the overview can differ from a concrete agreement.
function lenderTerms49(w,owner,t,p,share,withOption,custom){
 if(!mayOffer49(w,owner,p,share,withOption))return null;
 const agreement=destination49(w,owner,t,p,share,withOption);
 if(!agreement)return null;
 const pact=offer27(w,owner,t,p,share,withOption,custom,1);
 if(!pact.ok)return null;
 const agreed17=withOption?optionDeal14(w,t,p,owner):null;
 if(withOption&&!agreed17)return null;
 const priced=priced28(w,t,p,{...agreement,agreed17,owner:owner.id},custom??pact.proposed,1);
 return priced&&loanPermit11(w,t,p,priced).ok?{pact,priced,agreed17}:null;
}
// include loans/aanvragen.js
function lend(w,id,borrower,share=1,withOption=false,custom=null){
 if(!modWorldMarket.marketDesk49(w))return false;
 const owner=w.teams[w.club],t=w.teams[borrower],p=owner.roster.find(q=>q.id===id);
 const terms=lenderTerms49(w,owner,t,p,share,withOption,custom);
 if(!terms)return false;
 const {pact,priced,agreed17}=terms,fee=priced.fee;
 // A completed loan closes every competing bid for this player in
 // this office, including those behind the currently opened bid.
 const keep=[];
 for(const o of [w.incoming,...w.inbox28||[]])if(o){
  if(o.id===id)modWorldMarket.logBid(w,o,'Ingetrokken');else keep.push(o);
 }
 w.incoming=keep.shift()||null;
 if(w.inbox28)w.inbox28=keep;
 handoff12(w,owner,t,p,true);owner.roster.splice(owner.roster.indexOf(p),1);
 modWorldMarket.cashDay44(w,t,upfront42(priced),owner);
 t.cash-=fee;owner.cash+=fee;p.loan={owner:owner.id,year:w.year,start:w.day,startsAtLoan:p.starts||0,fee,share,option:priced.option,...clauses42(priced)};
 deposit28(w,t,p);sign27(w,owner,t,p,pact);if(agreed17)p.loan.agreed17=agreed17;
 modWorldDeals.relations21.exit(w,owner,p,true);p.loan.paused17=p.mood17;modWorldDeals.reset17(p,modWorldRecruitment.minutes42(w,t,p,undefined,'now').role,t.id,w.year);t.roster.push(p);loanChange22(w);recordDeal(w,p,owner.id,t.id,fee,'Verhuur');
 return true;
}
// Loan agreements live on the existing loan. Rights are independent bits:
// 1 = parent can recall, 2 = borrower can return. Missing terms are legacy.
const clamp27=n=>Math.min(1,Math.max(0,n));
const labels27=['Geen van beide clubs','Alleen de verhuurder','Alleen de huurclub','Beide clubs'];
function eligibleShare49(route){
 const {available,minutes}=route.official49??route;
 return available?clamp27(minutes/(90*available)):0;
}
function chances27(w,t,p,pledge=false){
 const knows=t.roster.includes(p)||p.loan?.owner===t.id;
 const report=knows?p:modWorldRecruitment.report9(w,t,p);
 const route=modWorldRecruitment.minutes42(w,t,report,undefined,'now',undefined,
  p.contract===1?halfLoanEnd42(w):undefined);
 return pledge?eligibleShare49(route):route.share;
}
function profile27(t){
 const b=t.board20||{},s=modWorldDeals.staff20(t);
 return {youth:((b.youth??.5)+s.youth/100)/2,patience:b.patience??.5,finance:b.finance??.5,
  risk:b.risk??.5,relations:((b.tradition??.5)+s.social/100)/2,now:b.immediate??.5};
}
function memory27(w,parent,club){
 const r=parent.loanLinks27?.[club.id];
 if(!r)return {trust:0,n:0};
 const decay=1/(1+Math.max(0,w.year-r[0])/(1+4*profile27(parent).relations));
 return {trust:r[1]*decay/(.75+r[2]*decay),n:r[3],year:r[0],sum:r[1]*decay,mass:r[2]*decay};
}
// Compare two actual routes for this player. A start in a short cup
// campaign is not worth a season of league minutes. Use the same challenge
// curve as development, based on competition strength known at this date.
function pathway42(w,parent,buyer,p){
 const R=modWorldRecruitment,D=modWorldDeals,u=D.persona20(p);
 const until=p.contract===1?halfLoanEnd42(w):undefined;
 const staying=R.minutes42(w,parent,p,undefined,'now',undefined,until);
 // The player and his current employer know his own game. A scout
 // overestimating him can persuade the borrower, not all three parties.
 const moving=R.minutes42(w,buyer,p,undefined,'now',undefined,until);
 const home=staying.share,away=moving.share;
 // Only eligible competitive minutes can fulfil a loan goal. A player
 // missing half the fixtures can still play every minute of the rest.
 const minutesHome=(staying.official49??staying).minutes,minutesAway=(moving.official49??moving).minutes;
 const limited49=!!moving.official49||moving.available!==moving.games;
 const playableShare49=eligibleShare49(moving);
 const possible=90*Math.max(1,staying.games,moving.games);
 const gain=(minutesAway-minutesHome)/possible;
 const environment=t=>{
  const strength=(t.outside42?t.market42:w.strength?.[t.country]?.[t.division])??t.prestige;
  const level=t.outside42?Math.max(0,t.facilities?.training??0):modWorldFacilities.effective(t,'training');
  const staff=((t.manager??50)/100+level/10)/2;
  const challenge=1/(1+((strength-overall(p)-4)/22)**2);
  return {strength,staff,challenge};
 };
 const here=environment(parent),there=environment(buyer);
 const stage=Math.tanh((there.strength-here.strength)/22);
 const training=there.staff-here.staff;
 const useful=(place,time)=>time*place.challenge*(1+place.staff)/possible;
 const prospect=useful(there,minutesAway)-useful(here,minutesHome);
 const request=p.mood17?.request==='Verhuur'||p.mood17?.promise20?.kind==='loan';
 const unsettled=request||p.available20===w.year||p.mood17?.state>=2;
 const recent=p.mood17?.eligible?D.rate17(p):home;
 const missed=Math.max(0,(D.target17[p.mood17?.role]??home)-recent);
 // Playing in a stronger competition offers exposure only for actual
 // appearances. Loyalty and the value of the current role survive a move.
 const stageValue=stage*(stage<0?minutesHome:minutesAway)/possible;
 const attachment=u.loyal*home*(unsettled?1-u.risk:1);
 // Missing a promised role can increase the value of recovered minutes.
 // It cannot make a smaller opportunity more attractive. An explicit
 // loan request and the training environment remain independent motives.
 const recovered=Math.min(missed,Math.max(0,gain));
 const motivation=(request?u.minutes:0)+recovered*u.fight*(1-u.patience);
 const competition=u.ambition*(stageValue+Math.min(0,there.challenge-here.challenge)*(1-u.adapt));
 const development=u.pro*(prospect+training)/(1+Number(p.age>29)*u.security);
 const player=gain*u.minutes+competition+development+motivation-attachment-
  Math.max(0,-gain)*u.security*(1-u.risk);
 const willing=player>=0;
 const reason=willing?'':minutesHome>minutesAway?
  p.name+' verwacht hier '+Math.round(minutesAway)+' minuten en bij de huidige club '+Math.round(minutesHome)+'. Hij blijft liever.':
  p.name+' wil bij de huidige club blijven. Niveau, training en zijn rol wegen zwaarder.';
 return {home,away,minutesHome,minutesAway,possible,stage,training,prospect,gain,player,willing,reason,request,recent,
  credibility:moving.credibility,limited49,playableShare49,track:there.challenge,homeTrack:here.challenge};
}
// Compare both distributions of five places. A reserve can also lose
// opportunities, even if a more senior player drops out of the first five.
// Express foregone progression in the same units as selection gain. The
// remaining upside is spread over seasons before maturity. Unavailable
// players and borrowed talent create no claim on the club's future.
function missedMinutes42(w,t,p){
 const pool=modWorldRecruitment.squad42(w,t),group=[...pool.five,...pool.bench];
 const plan=modWorldRecruitment.plans14(w,t);
 const allocation=rows=>modWorldRecruitment.allocation42(t,rows,0,plan.rotation);
 const proposed=new Map(allocation([...group,p]).map(x=>[x.p.id,x.share]));
 let investment=0,broken=0,largest=0,player=null;
 for(const {p:x,share} of allocation(group)){
  if(x.loan||modWorldMarket.agreement14(w,x))continue;
  const after=proposed.get(x.id)??0,lost=Math.max(0,share-after);
  if(lost<=0)continue;
  const target=modWorldDeals.target17[x.mood17?.role]??0;
  const potential=Math.max(0,modWorldDeals.potential12(w,t,x).estimate-overall(x));
  const held=x.contract/(x.contract+1);
  investment+=lost*potential*held/Math.max(1,25-x.age);
  // Personal undertakings (including the role) are already assessed
  // by the calendar. Do not charge the same lost minute twice.
  if(x.mood17?.promise20?.kind!=='minutes')
   broken+=Math.max(0,Math.min(share,target)-after)*modWorldDeals.persona20(x).minutes;
  if(lost>largest){largest=lost;player=x.name}
 }
 const season=remaining42(w,p);
 return {investment:season*investment,broken:season*broken,player,largest};
}
// Compare the same published matches with and without this player.
// A credible substitute can be valuable even if the best five play
// almost all the minutes when fit. Never give an empty place a rating.
function exposure42(w,t,p,profile){
 const R=modWorldRecruitment,slots=R.matchGroup42-5;
 const until=p.loan?.end42??(p.contract===1?halfLoanEnd42(w):Infinity);
 const ready=x=>Math.max(x.suspended20||0,R.expectedReturn49(w,t,x),
   w.nationalCamp&&modWorldInternationalDuty.awayOnDuty(w,x)?w.nationalCamp.end+1:0);
 const start=ready(p),r=overall(p);
 let games=0,shortage=0,benchRisk=0,benchQuality49=0,loss=0,complete=0;
 let pool,changes;
 for(const f of R.fixtures14(w,t)){
  const day=f.day;
  if(f.sc||f.withdrawn22||f.type==='intl'||day<w.day||day>=until||f.h!==t.id&&f.a!==t.id)continue;
  games++;
  if(start>day)continue;
  if(!changes){
   const book=modWorldMarket.commitments14(w,t);
   // Only signed changes and dated returns can alter the group.
   changes=[w.day,...book.incoming.map(x=>x.start),...book.outgoing.map(x=>x.start),
    ...t.roster.map(x=>x.loan?.end42),...onLoan22(w,t).map(x=>x.loan.end42)]
    .filter(Number.isFinite).sort((a,b)=>a-b);
   pool=new Map();
  }
  const from=changes.findLast(d=>d<=day);
  if(!pool.has(from)){
   const others=R.roster42(w,t,'window',undefined,false,from).players.filter(x=>x.id!==p.id);
   pool.set(from,others.map(x=>({from:ready(x),level:overall(x)})).sort((a,b)=>b.level-a.level));
  }
  const group=pool.get(from).filter(x=>x.from<=day),n=group.length;
  if(n<5){shortage++;continue}
  // Measure the change in the best available five on the days for
  // which there actually is a substitute. When no five can be fielded
  // the existing shortage test handles that fixture instead.
  loss+=Math.max(0,r-group[4].level);
  complete++;
  if(n<R.matchGroup42)benchRisk+=1/(n-4);
  if(n<=5)continue;
  // With the starter gap valued separately, only the replacement up
  // to the fifth player's level can be lost. Intervening reserves shift
  // one place, so only the two ends of the occupied bench differ.
  const edge=group[4].level,last=group[Math.min(n,R.matchGroup42)-1].level;
  if(r>last)benchQuality49+=(R.reserveFit49(edge,Math.min(edge,r))-R.reserveFit49(edge,last))/slots;
 }
 const scale=games?(profile.now+1-profile.risk)/games:0;
 return {scarcity:complete?loss/complete:0,shortage:shortage*scale,benchRisk:benchRisk*scale,benchQuality49:benchQuality49*scale,
  total:(shortage+benchRisk+benchQuality49)*scale};
}
// One assessment per prospect, shared by wage splits, optional and mandatory
// purchases. It belongs to this desk only. Never reuse it after a roster move.
function borrower49(w,club,p,report){
 const b=profile27(club);
 const impact=modWorldRecruitment.impact42(w,club,report,'now',undefined,p.contract===1?halfLoanEnd42(w):undefined);
 const blocked=club.roster.find(x=>x.id===(impact.displaced?.id??impact.displaced));
 const blockedGrowth=blocked&&!blocked.loan?Math.max(0,modWorldDeals.potential12(w,club,blocked).estimate-overall(blocked)):0;
 // A missing starter has no invented rating. If next year's five is
 // incomplete, the present improvement is the only observed comparison.
 const gap=Math.max(0,impact.nextVacancy?impact.gain:impact.successor);
 // Compare the same future roster with and without this loan. The
 // borrower never owned the temporary gain. Only a retained player's
 // credible risk of leaving can cost an existing place next year.
 let atRisk=0;
 if(blocked&&!blocked.loan&&blocked.contract>1&&!modWorldMarket.agreement14(w,blocked)){
  const next=modWorldRecruitment.squad42(w,club,1);
  const mood=blocked.mood17;
  const message=mood?.departure42?.status==='open'||mood?.state>=2;
  const frustrated=message||mood?.eligible&&modWorldDeals.rate17(blocked)<(modWorldDeals.target17[mood.role]??0);
  if(frustrated&&next.five.some(q=>q.id===blocked.id)){
   const alternative=next.bench[0];
   const loss=alternative?Math.max(0,overall(blocked)-overall(alternative)):Math.max(0,blockedGrowth);
   atRisk=loss*modWorldDeals.persona20(blocked).minutes*(message?1:1-modWorldDeals.rate17(blocked));
  }
 }
 const competition=missedMinutes42(w,club,report);
 // A last-year loan ends before the second half. Keep the scout's
 // estimate, but do not promise time after the player has returned.
 const chance=impact.share;
 competition.conflict49=impact.conflict49||0;
 return {b,chance,blockedGrowth,gap,atRisk,report,competition,blocked:blocked&&!blocked.loan?blocked:null};
}
function review42(w,parent,club,p,report=modWorldRecruitment.report9(w,club,p),assessed){
 const a=profile27(parent),borrower=borrower49(w,club,p,report);
 const path=assessed??pathway42(w,parent,club,p),home=path.home;
 const available=parent.roster.filter(q=>q!==p&&!Number.isInteger(q.coverSlot)&&modWorldEmergency.playable(w,parent,q));
 const need=available.length;
 const nextRole=modWorldRecruitment.squad42(w,parent,1).five.some(q=>q.id===p.id);
 const cover=Math.max(0,modWorldRecruitment.saleView49(w,parent,p).pressure+1);
 const {shortage,benchRisk,benchQuality49,scarcity}=exposure42(w,parent,p,a);
 // One replacement changes one of five slots. Do not flatten the
 // difference between a close reserve and losing the only star.
 const parentGap=scarcity/5;
 // A board seeking emergency proceeds can accept the extra exposure.
 // The player and receiving club still have to agree.
 const scrutiny=modWorldDeals.recoverySale11(w,parent)?1-a.risk:1;
 const needNow=(cover*(a.now+home)*(1+parentGap)+shortage+benchRisk+benchQuality49)*scrutiny;
 const route=modWorldDeals.target17[p.mood17?.role]??home;
 const pathway={...path,needNow,nextRole,route,parentGap,scarcity,shortage,benchRisk,benchQuality49};
 const guidance=path.training;
 // Keep the borrower's own estimate when the official window differs
 // from the schedule. Never disclose the player's private assessment.
 const goalChance49=path.limited49?eligibleShare49(modWorldRecruitment.minutes42(w,club,report,undefined,
  'now',undefined,p.contract===1?halfLoanEnd42(w):undefined)):borrower.chance;
 // Compare the same official fixtures at the lower end of the report.
 // Reuse it for different prices, wage shares and purchase clauses.
 const low=modWorldRecruitment.lowerReport49(report);
 const lowerShare49=low===report?goalChance49:eligibleShare49(modWorldRecruitment.minutes42(w,club,low,
  undefined,'now',undefined,p.contract===1?halfLoanEnd42(w):undefined));
 return {...borrower,a,home,guidance,goalChance49,lowerShare49,needParent:need,mem:memory27(w,parent,club),pathway};
}
// Compare against staying before accepting terms. A competing bidder
// can change the ranking, not the player's minimum for consent.
function playerChoice44(u,base,weight,promise,time,credibility){
 const covered=Math.min(time,promise)*credibility;
 return base-weight*(u.minutes*(promise-covered)+u.security*Math.max(0,promise-time));
}
// Conditions on new proposals only. An existing loan may still have an
// older clause, including a recall contingent on a later conversation.
function exitProblem49({rights,goal,cause42,penalty42}){
 if(cause42==='minutes'&&(!goal||!(rights&1)))return 'Terughalen bij te weinig speeltijd vereist een speelbelofte en een opzegrecht voor de verhuurder.';
 if(cause42==='injuries'&&!(rights&1))return 'Terughalen bij blessures vereist een opzegrecht voor de verhuurder.';
 if(cause42==='poor'&&!(rights&2))return 'Terugsturen bij terugval vereist een opzegrecht voor de huurclub.';
 if(penalty42&&!rights)return 'Zonder eenzijdig opzegrecht is er geen opzegvergoeding.';
 return '';
}
// Discuss protection for the concrete risk. An injury clause covers
// the parent, a minutes clause protects development, a form clause
// gives the borrower recourse when its scout is uncertain.
function exitProposal49(a,b,pathway,report,rights,goal,share,weekly,fee){
 const back=!!(rights&1),send=!!(rights&2);
 const uncertainty=1-(report?.confidence??100)/100;
 const depth=pathway.shortage+pathway.benchRisk;
 const cause42=back&&depth>0&&a.now>a.risk?'injuries':
  send&&uncertainty>b.risk?'poor':
  back&&goal&&depth===0&&a.youth>a.now?'minutes':'any';
 // A club that needs the player or counts on salary relief can ask
 // the other party for a pay week to find a replacement. A costless
 // loan must not silently acquire a contingent debt.
 const exposed=back&&b.now>b.risk&&share>0||send&&a.finance>a.risk&&share>0;
 const penalty42=exposed&&cause42==='any'?Math.round(weekly):0;
 const refund42=back&&fee>0&&b.finance>a.finance&&b.finance>b.risk&&b.now>b.risk?'full':
  a.finance>b.finance?'none':b.finance>a.patience?'rest':
  send&&fee>0&&b.finance>a.risk?'half':'legacy';
 return {rights,goal,refund42,cause42,penalty42};
}
function offer27(w,parent,club,p,share,option,custom=null,side=0,review=null){
 // Minutes that the borrower grants can also block an owned prospect.
 // Value the concrete player displaced and the situation after return.
 const {a,b,home,chance,goalChance49,lowerShare49=goalChance49,mem,needParent,pathway,blocked,competition,report}=review??review42(w,parent,club,p);
 const conditional=!!custom?.must28;
 const purchase=conditional?saleChance49(w,club,p,custom,review,'owner'):0;
 const development=competition.investment;
 const cost42=b.youth*development/(1+development);
 const duration=(p.contract-1)/Math.max(1,p.contract);
 const returnValue=duration*a.youth*pathway.prospect;
 const trust=mem.trust;
 const concern=a.youth*(1-home)+a.now*.32+(1-a.patience)*.35-trust*.55;
 const risk=b.finance*share*.58+(1-chance)*.68+b.risk*.23;
 const rights=+(concern> .35+b.now*.24+Number(option)*.14)+2*Number(risk>.36+a.finance*.27);
 // Only the part above what a weaker showing can support is at risk.
 // Leave the central estimate, quoted price, explicit promises, player
 // response and transfer ranking alone.
 const desired=concern>.22+b.now*.21?goalChance49*(.50+.32*a.youth+.12*b.risk):0;
 const goal=Math.round(100*(desired-(1-b.risk)*Math.max(0,desired-lowerShare49)));
 const quoted=custom?.fee28??loanFee12(w,p,share,option&&!conditional,parent,club,{pathway},conditional?1-purchase:undefined);
 const proposed=exitProposal49(a,b,pathway,report,rights,goal,share,wage(p),quoted);
 const deal=custom||proposed;
 if(!Number.isInteger(deal.rights)||deal.rights<0||deal.rights>3||!Number.isInteger(deal.goal)||deal.goal<0||deal.goal>100)return {ok:false,reason:'Ongeldige huurafspraak.'};
 // Clubs assess terms before a signature. A bad experience can be overcome
 // by a better opportunity or a credible right of recall.
 const refund42=deal.refund42??'legacy',penalty42=deal.penalty42??0,cause42=deal.cause42??'any';
 if(!valid42({pact27:{refund42,penalty42,cause42}}))return {ok:false,reason:'Controleer de vergoeding voor voortijdige beëindiging.'};
 const back=!!(deal.rights&1),send=!!(deal.rights&2),target=deal.goal/100;
 const problem=exitProblem49(deal);
 if(problem)return {ok:false,reason:problem,proposed};
 // The largest payment at risk on a unilateral termination differs by
 // initiator. Value the actual rent relative to the remaining wage bill.
 // Restitution on mutual consent is not a unilateral exposure.
 const wages=Math.max(1,52*wage(p)*remaining42(w,p));
 const exposure=penalty42/wages;
 const rent=quoted/(quoted+wages);
 const backRefund=refund42==='none'?0:refund42==='half'?rent/2:rent;
 const sendRefund=refund42==='legacy'?0:backRefund;
 const reserve=back&&cause42!=='minutes'&&(cause42!=='injuries'||parent.roster.some(x=>x!==p&&x.injuredUntil>w.day));
 const freeSend=send&&cause42!=='poor';
 const protectionCost=a.finance*Math.max(back?backRefund+exposure:0,send?Math.max(0,sendRefund-exposure):0);
 const player=modWorldDeals.persona20(p);
 // A promise lends confidence to an improvement, never a second set of
 // minutes. A purchase can provide a career path beyond the short loan.
 const realistic=Math.min(chance,pathway.away);
 const time=pathway.playableShare49,covered=Math.min(goalChance49,time);
 const portion=time>0?Math.min(covered,target)/time:0;
 // Each party discounts the part of this promise it can actually use.
 // The player knows this coach. The parent knows earlier placements.
 const arrears=modWorldCoachFinance.arrears45(w,club);
 const risk49=Math.max((club.watch11?.level||0)/6,arrears/(arrears+Math.max(1,wage(p)*52)));
 const reputation=(club.boss20?.words14||0)/10;
 const personal=(modWorldDeals.relations21.bond(club,p)-50)/50;
 const doubt=Math.max(0,risk49*player.security-personal-reputation*player.loyal);
 const credibility49=pathway.credibility/(1+doubt);
 const reassurance=portion*credibility49;
 const assurance=player.minutes*Math.max(0,pathway.gain)*reassurance/(2+Number(freeSend));
 const security=Number(option)*player.security*realistic*(conditional?purchase:reassurance);
 const base=pathway.player+assurance+security-player.security*Number(freeSend)*(1-realistic)*(1-player.risk);
 const service=pathway.minutesAway/pathway.possible;
 const preference=playerChoice44(player,base,service,target,time,credibility49);
 // Losing the last substitute and being short for a fixture are
 // different risks. The missing place is already in needNow.
 const lostDepth=Number(needParent<5)*home;
 const protection=reserve?1/(1+exposure):0;
 const standby=pathway.needNow/(1+protection)+pathway.parentGap*home;
 const futureLoss=pathway.nextRole&&option&&p.available20!==w.year?a.patience*(1-home)*(conditional?purchase:.5):0;
 // Salary relief is real. Recall protection offsets exposure but does
 // not generate revenue. Retaining a healthy starter is always an option.
 const uncertainty=Math.max(0,risk49*a.finance-trust*a.relations-reputation*a.youth);
 const promised=service*portion*Math.max(0,pathway.prospect)/(1+uncertainty);
 const ownerValue=pathway.gain*(.36+a.youth*.38)+share*a.finance*.45+
  promised*a.youth*.42-(freeSend?.12:0)-Math.max(0,target-covered)*.3+
  returnValue*(conditional?1-purchase:option?.4:1)-home*a.now*.35-
  lostDepth*a.now-.12*protectionCost-standby-futureLoss;
 const valueOfService=modCorePlayers.scale11(overall(p))*52*remaining42(w,p);
 const compensation=a.finance*Math.log1p(quoted/Math.max(1,valueOfService));
 const tenantValue=chance*.55+b.risk*.35+(freeSend?.25:0)+(option?.15*(conditional?purchase:1):0)-
  Math.max(0,target-goalChance49)*(.8+b.now)-Number(reserve)*b.now*.22-cost42-
  .12*b.finance*Math.max(send?Math.max(0,exposure-sendRefund):0,back?Math.max(0,rent-backRefund-exposure):0);
 const reason=preference<0?pathway.reason||p.name+' vindt de rol en de zekerheid van deze huur te beperkt.':
  side!==1&&ownerValue+compensation<0?
  parent.name+' houdt hem liever zelf voor de beschikbare minuten, de bezetting en zijn ontwikkeling.' :
  side!==2&&tenantValue<-.05-b.patience*.2?club.name+' vindt de speelbelofte of het risico op terughalen te groot.':'';
 return {ok:!reason,reason,rights:deal.rights,goal:deal.goal,refund42,penalty42,cause42,preference,preferenceBase44:base,proposed,trust,ownerValue,tenantValue,count:mem.n,cost42,chance,goalChance49,lowerShare49,home,
  ...(pathway.limited49?{playableShare49:time}:{}),doubt49:doubt,minutesHome:pathway.minutesHome,minutesAway:pathway.minutesAway,possible:pathway.possible,blocked:competition.player||blocked?.name,standby,development};
}
// Interest is based on the receiving club's estimate, including the place
// it reports to a manager offering a loan. The parent never discloses a rank.
function interest42(buyer,report,fee,need){
 const estimate=overall(report),place=1+buyer.roster.filter(q=>overall(q)>estimate).length;
 // The desk must be able to fund this quote. Compare the full rental
 // price and wage split in tenant42, once. A higher fee in exchange for
 // a lower salary share cannot reduce the same player's football value.
 const R=modWorldRecruitment;
 const interest=fee>Math.max(0,R.spending44(buyer,need.depth))?-Infinity:
  R.recruitScore(buyer,report,0,need,true)-Math.max(0,place-5)*.4;
 return {place,interest}
}
// Keep reserves distinct from recurring headroom. The published wage
// plan already includes the part of cash released by this board. An
// unsigned player sale is neither an income stream nor collateral.
function resources42(w,t,depth=modWorldRecruitment.view14(w,t),held=0){
 const head=Math.max(0,t.cash-modWorldDeals.due20(w,t)-(t.playerDue11||0)-(t.salaryDue22||0));
 const due=t.roster.reduce((n,x)=>n+(x.loan?.must28?due42(x.loan):0),0);
 const authorised=modWorldDeals.careerSupport21(w,t).room;
 const funds=head-due-held;
 const recurring=52*depth.wageRoom-head*authorised;
 const planned=(recurring+Math.max(0,funds)*authorised)/52;
 const resources=Math.max(0,funds)+Math.max(0,recurring)*(1-modWorldDeals.portion11(w));
 return {funds,planned,recurring,authorised,resources};
}
// Compare the same contract twice. Its support is the part of the
// remaining cash this board would put towards a multi-year wage gap.
function alternative49(plan,fee,deal,score,together){
 const support=plan.risk*plan.ambition+Math.tanh(Math.max(0,score)/8)*plan.insight;
 return {fee,weekly:deal.weekly,years:deal.years,support,score,competes:Math.max(0,score-Math.max(0,together))};
}
function affordable49(x,funds,room){
 if(x.fee>funds)return false;
 return x.weekly<=room||x.years>0&&x.support>0&&52*x.years*(x.weekly-room)<=(funds-x.fee)*x.support;
}
// A credible alternative is a prospect already being followed or a
// proposal made at this desk. A free agent can still ask a signing fee.
// The club uses the same wage estimate and term as its scouting report.
function foregone42(w,t,p,depth=modWorldRecruitment.view14(w,t),need=modWorldRecruitment.recruitmentNeed(t,depth)){
 const options=[],{funds,planned}=resources42(w,t,depth);
 const group=[...need.players,p];
 const withLoan=modWorldRecruitment.recruitmentNeed(t,{...depth,roster:group});
 for(const [id,[owner,until]] of Object.entries(t.search28||{})){
  if(id===p.id||until<w.day)continue;
  const s=w.teams[owner]||modWorldAbroad.employer42(w,owner),x=(owner==='free'?w.free:s?.roster)?.find(q=>q.id===id);
  if(!x||x.young42||s===t||x.loan||modWorldMarket.agreement14(w,x)||!modWorldRecruitment.known42(w,t,x,s))continue;
  const report=modWorldRecruitment.report9(w,t,x);
  const quote=modWorldDeals.contractQuote({...report,contract:s?x.contract:0});
  if(s&&modWorldDeals.linked21(w,t.id,s.id))continue;
  const known=s?modWorldPrices.publicAsk42(w,s,x,t):undefined;
  const price=s?Math.min(modWorldPrices.clause28(x),known??modCorePlayers.value(report)):0;
  const fee=price+quote.fee,weekly=quote.weekly;
  if(fee>funds||!modWorldDeals.withinOwner21(t,price,weekly,w)||
     !modWorldMarket.permitBid11(w,t,price,quote.fee,weekly).ok)continue;
  const access=!s||x.available20===w.year||known!=null?1:1/Math.max(1,x.contract);
  const confidence=report.confidence/100*access;
  const score=modWorldRecruitment.recruitScore(t,report,fee,need)*confidence;
  if(score<=0)continue;
  const together=modWorldRecruitment.recruitScore(t,report,fee,withLoan)*confidence;
  const option=alternative49(depth.plan,fee,quote,score,together);
  if(affordable49(option,funds,planned))options.push(option);
 }
 return options;
}
// One result can make several purchases binding. An individual match
// target belongs to that player only. Fixed debts are in the cash plan
// already. An advance and a deposit left the buyer on the signing day.
function linkedPurchases49(w,buyer,p,trigger){
 let other=0,otherLater=0;
 if(trigger==='games')return {other,otherLater};
 // A title entails first place, including the direct promotion place
 // below the top flight. In the top flight a ticket also needs a licence.
 const triggers=new Set([trigger]);
 if(trigger==='title'){
  if(buyer.division>0)triggers.add('promotion');
  else if(modWorldCompetitions.europeanEligible44(w,buyer.id))triggers.add('europe');
 }
 for(const q of buyer.roster){
  const l=q.loan;
  if(q.id===p.id||!l?.purchase42||l.must28||!triggers.has(l.purchase42.trigger))continue;
  const parent=w.teams[l.owner];
  if(parent?.insolvent22||modWorldDeals.linked21(w,buyer.id,l.owner))continue;
  other+=due42(l);
  otherLater+=l.purchase42.later||0;
 }
 // A signed transfer premium can fall due on the same opening day.
 // Do not anticipate a second promotion or a different deadline.
 if(triggers.has('promotion'))for(const x of w.globe20?.bills||[]){
  if(x.to!==buyer.id||!x.conditional||x.year!==w.year+1||(x.day??1)>1||x.base!==buyer.division)continue;
  other+=x.amount;otherLater+=x.amount;
 }
 return {other,otherLater};
}
// A performance clause can require a purchase even if the scout turns
// out to be wrong. Check the agreed amount against the same cash plan
// the user sees, before treating a smaller rental fee as a saving.
// The deposit and advance are already gone. The deferred part competes
// with other invoices on day one. A carried gap is one exposure, not two.
function purchaseRisk49(w,buyer,p,terms,review,plan,promotion){
 const F=modWorldFinance,clause=terms.purchase42;
 const chance=clause.trigger==='promotion'&&promotion?promotion():
  saleChance49(w,buyer,review.report,{trigger42:clause.trigger,games42:clause.games},review,'buyer');
 const due=due42(terms),later=clause.later||0;
 if(!due)return {chance,due,later,gap:0,penalty:0};
 const [end,next]=F.commitment42(w,buyer,p,budget42(terms)).rows;
 const close=end.cash,open=next.dayOne44;
 const {other,otherLater}=linkedPurchases49(w,buyer,p,clause.trigger);
 const freeClose=Math.max(0,close-(other-otherLater)),freeOpen=Math.max(0,open-other);
 const gap=F.round9(Math.max(0,due-later-freeClose,due-freeOpen));
 // Charge only the incremental liquidity shortfall. No booking,
 // automatic veto or credit for a higher division before licensing.
 const penalty=chance*(1-plan.risk)*gap/terms.option;
 return {chance,due,later,close,open,other,otherLater,gap,penalty};
}
// Value an insurance player against the portion of a normal reserve's
// work the scout expects him to cover. A credible right to keep him
// can protect the investment. No payment or extra minutes are posted.
function service49(w,buyer,report,need,chance,cost,retention,access,school){
 const d=need.depth,R=modWorldRecruitment;
 const share=clamp27(chance/modWorldDeals.target17[2]);
 if(share===1)return {idle:0,overlap:0,work:1};
 const x=R.marginal42(buyer,report,need);
 const ready=d.ready42??need.players.length;
 const urgent=Math.min(x.shifts?.now||0,Math.max(0,5-ready));
 // Keeping his contract only protects the *additional* role that the
 // scout expects once the registered departures and returns take effect.
 // Neither an obligation nor an option can fill the same job twice.
 const now=Math.max(urgent,share);
 const later=retention>0?clamp27(access/modWorldDeals.target17[2]):0;
 const unused=Math.max(0,1-now-retention*Math.max(0,later-now));
 const reference=52*(1-modWorldDeals.portion11(w))*modCorePlayers.scale11(overall(report));
 const idle=unused*cost/Math.max(.001,reference);
 const overlap=unused*d.plan.insight*R.overlap49(w,buyer,report,need,school,true,true);
 // Part of the emergency duty is already carried by reserves who
 // rank ahead. An unavailable colleague cannot help. The remaining
 // need includes the board's forecast of absences, rest and rotation.
 const open=need.coverPlan?.immediate||0;
 let before=x.rank;
 if(x.rank>5&&ready>5){
  const date=d.coverDay42,returns=d.absences42?.returnDays;
  for(let i=0;i<x.rank;i++){
   const q=need.ranked[i].p;
   if(returns?.get(q.id)>date||q.loan?.end42<=date)before--;
  }
 }
 const ahead=Math.max(0,Math.min(before,ready)-5);
 const work=ahead?1-unused*ahead/(ahead+open):1;
 return {idle,overlap,work};
}
function tenant42(w,buyer,p,pact,terms,review,promotion){
 const {report,b,atRisk=0,chance}=review;
 const depth=review.depth??=modWorldRecruitment.bidDepth44(w,buyer,modWorldRecruitment.view14(w,buyer),terms.fee);
 const need=review.need??=modWorldRecruitment.recruitmentNeed(buyer,depth);
 const {interest}=interest42(buyer,report,terms.fee,need);
 if(interest<=0||terms.option&&!terms.agreed17)return {score:-Infinity};
 const {funds,planned,recurring,authorised,resources}=resources42(w,buyer,depth,review.held);
 const plan=depth.plan,fraction=remaining42(w,p),weekly=terms.share*wage(p);
 const room=Math.max(0,planned),due=upfront42(terms)+(terms.must28?due42(terms):0);
 const burden=(terms.fee+weekly*52*fraction)/(1+resources);
 let retention=Number(!!terms.must28),upside=0,purchase49;
 if(terms.option){
  const limit=review.limit??=modWorldPrices.buyerLimit28(w,buyer,p);
  if(!review.future){
   const promise=Math.max(0,report.potential-need.q)*plan.youth+Math.max(0,overall(report)-need.q)*plan.ambition;
   const access=modWorldRecruitment.minutes42(w,buyer,report,undefined,'next').share;
   const conviction=(promise*access+Math.max(0,depth.pressure))*(plan.confidence+plan.insight);
   const salary=terms.agreed17.weekly;
   const uncertainty=(1-plan.insight)*(1-plan.risk)+(1-access)+(1-report.confidence/100)+
    Math.max(0,salary-depth.wageRoom)/Math.max(.001,salary);
   review.future={conviction,uncertainty,access};
  }
  const {conviction,uncertainty}=review.future;
  // The rental fee and the agreed wage share are costs of this season.
  // Both are in burden and service49. Only the strike price is still
  // due if the player stays. Cash limits and deposits remain separate.
  const benefit=(limit-terms.option)/Math.max(1,limit);
  const confidence=conviction/(1+conviction+uncertainty);
  if(terms.purchase42&&!terms.must28)purchase49=purchaseRisk49(w,buyer,p,terms,review,plan,promotion);
  const likelihood=purchase49?.chance??confidence;
  const credit=terms.purchase42?.later||0;
  const exposure=terms.must28||terms.purchase42?(uncertainty*(1-plan.risk)+(terms.option-credit*plan.risk)/Math.max(1,resources)*plan.finance)*
    (terms.must28?1:likelihood):0;
  upside=likelihood*benefit*(conviction+plan.ambition)-exposure-(purchase49?.penalty??0);
  if(!terms.must28)retention=purchase49?likelihood:confidence*Math.min(1,limit/terms.option);
 }
 const pressure=report.week17/Math.max(.001,report.week17+room);
 const loss=chance*atRisk*(1-retention)*b.patience*(1+b.finance*pressure)/(1+b.now);
 const other=review.options??=foregone42(w,buyer,report,depth,need);
 const after=Math.max(0,funds-due);
 const roomAfter=(recurring+after*authorised)/52-weekly;
 const missed=Math.max(0,...other.map(x=>
  !affordable49(x,funds,planned)?0:affordable49(x,after,roomAfter)?x.competes:x.score));
 const continuity=missed*b.patience*(1-retention);
 const competition=review.competition;
 // Compare the same lost commitments as in a permanent negotiation.
 // A temporary addition only competes during the agreed loan period.
 const promises=(competition.conflict49||0)*plan.insight*(3+plan.ambition)*fraction;
 const opportunity=competition.investment*b.youth+(competition.broken+promises)*b.relations;
 // Short service cannot solve the vacancy after the return date.
 const service=terms.end42?fraction/Math.max(.001,1-modWorldDeals.portion11(w)):1;
 const {idle,overlap,work}=service49(w,buyer,report,need,chance,terms.fee+weekly*52*fraction,retention,review.future?.access??0,review.school);
 // Test the same outlay against two budgets. A wealthy club can afford
 // an unused player but still find better uses for his salary and fee.
 const value=Math.max(0,interest-overlap)*work*service;
 const score=value-Math.max(burden,idle)*(1+plan.finance)+upside-loss-continuity-opportunity;
 // Like a permanent signing, overspending is a voluntary decision.
 // Weigh only the remaining loan weeks and the contractual instalments.
 // A free loan does not take on the pre-existing salary deficit.
 const support=plan.risk*plan.ambition+Math.tanh(Math.max(0,score)/8)*plan.insight;
 const extra=Math.min(weekly,Math.max(0,-roomAfter))*52*fraction;
 const deficit=extra>after*support;
 // The secured line can fund an immediate ordinary rental, never a
 // purchase deposit or a recurring salary. The line already reserves
 // existing instalments. Other simultaneous bids still consume room.
 const financing=due>0&&due>Math.max(0,funds)&&!terms.must28&&!terms.purchase42&&
  buyer.cash<due+(review.held||0)&&modWorldFinance.bridgeRoom44(w,buyer,weekly)>=due+(review.held||0);
 const unfunded=due>Math.max(0,funds)&&!financing||deficit;
 // The current squad's own cash gap is not created by this arrival.
 // Compare the increment at pay dates even when the bench is full.
 const timing=unfunded?null:modWorldFinance.payPressure44(w,buyer,p,budget42(terms),
  review.heldBids==null&&review.heldPay==null?null:{held:review.heldBids??0,heldPay:review.heldPay??0,delayedPay:review.delayedPay??0,school:review.school});
 return {score:unfunded?-Infinity:score-(timing?.penalty??0),loss,interest,burden,continuity,opportunity,resources,roomAfter,extra,unfunded,timing,purchase49,idle,overlap,work};
}
// Compare a concrete loan with keeping this contract. The wage does not
// change when the clubs split its cost. A future option is not a cash receipt.
function preference42(w,parent,buyer,p,offer,answer){
 const {pact,fee,option,must28}=offer;
 const u=modWorldDeals.persona20(p);
 // All offers are compared with the same option of staying. The
 // reliability of a promise only affects the minutes it can cover.
 const weight=pact.minutesAway/Math.max(1,pact.possible);
 // Re-evaluate the original terms, never deduct credibility twice.
 const player=playerChoice44(u,pact.preferenceBase44,weight,pact.goal/100,
  pact.playableShare49??answer.share42,answer.credibility42/(1+(pact.doubt49??0)));
 const salary=52*wage(p)*remaining42(w,p);
 const proceeds=fee+(must28?option:0);
 const basis=salary+(must28?value(p):0);
 const ownerScore=pact.ownerValue+parent.board20.finance*Math.log1p(proceeds/Math.max(1,basis));
 return {player,ownerScore}
}
// All clubs nominate their best available choice before anyone moves.
// A club appearing on both sides, or releasing several players, must
// refresh its remaining dossiers after its first transaction.
function matches42(w,desks){
 const proposals=new Map();
 const tie=x=>modCoreRandom.hash([w.seed,w.year,w.day,x.p.id,x.buyer.id,'huur'].join('/'));
 const compare=(a,b)=>b.player+b.ownerScore-(a.player+a.ownerScore)||tie(a)-tie(b)||
  a.p.id.localeCompare(b.p.id)||a.buyer.id.localeCompare(b.buyer.id);
 for(const choices of desks){
  const best=choices.sort((a,b)=>b.score-a.score||tie(a)-tie(b)||a.p.id.localeCompare(b.p.id))[0];
  if(!best)continue;
  const old=proposals.get(best.p.id);
  if(!old||compare(best,old)<0)proposals.set(best.p.id,best)
 }
 const occupied=new Set();
 return [...proposals.values()].sort(compare).filter(({t,buyer})=>{
  if(occupied.has(t)||occupied.has(buyer))return false;
  occupied.add(t);occupied.add(buyer);return true;
 })
}
function sign27(w,parent,club,p,terms){
 const old=p.usage14?.rows?.findLast(r=>r[0]===w.year&&r[1]===club.id&&r[2]==='*');
 const a=p.loan.pact27={rights:terms.rights,goal:terms.goal,start:overall(p),home:terms.home??chances27(w,parent,p)};
 // A paid loan buys at least the opportunity to field this player.
 // New domestic contracts only. An existing option or a previous spell at
 // this club cannot consume that opportunity. No new usage counter.
 if(p.loan.fee>0&&!p.loan.must28&&!p.loan.purchase42)a.firstChance49=true;
 if(a.goal)a.reaction49=[club.boss20?.id||club.id,0];
 if(old)a.base=[old[7],old[8]];
 if(p.loan.purchase42)p.loan.purchase42.base=old?.[10]||0;
 if(terms.refund42)a.refund42=terms.refund42;
 if(terms.penalty42)a.penalty42=terms.penalty42;
 if(terms.cause42)a.cause42=terms.cause42;
}
function progress27(w,club,p){
 const l=p.loan,a=l?.pact27;
 const row=p.usage14?.rows?.findLast(r=>r[0]===w.year&&r[1]===club.id&&r[2]==='*');
 const minutes=Math.max(0,(row?.[7]||0)-(a?.base?.[0]||0)),available=Math.max(0,(row?.[8]||0)-(a?.base?.[1]||0));
 const share=available?clamp27(minutes/available):null;
 const pledge=a?.pledge;
 const since=pledge?available-pledge[1]:0;
 const follow=since>0?clamp27((minutes-pledge[0])/since):null;
 const target=(a?.goal||0)/100;
 const gap=available?Math.max(0,target-share):0;
 const missed=follow!=null?Math.max(0,pledge[2]/100-follow):0;
 return {minutes,available,share,follow,target,gap,missed,since,change:a?overall(p)-a.start:0};
}
// Role satisfaction already covers the ordinary workload. Only the
// additional undertaking can cost the signing coach extra trust. Keep
// a single recoverable balance, including after a save or early return.
function reaction49(w,t,p,q){
 const a=p.loan.pact27,old=a.reaction49;
 if(!old||old[0]!==(t.boss20?.id||t.id)||!q.available||q.available===a.seen)return;
 const role=modWorldDeals.target17[p.mood17?.role]??0;
 const short=Math.min(q.gap,Math.max(0,q.target-role));
 if(!short&&!old[1])return;
 const u=modWorldDeals.persona20(p);
 const evidence=q.available/(q.available+90*(1+3*u.patience));
 const progress=Math.tanh(Math.max(0,q.change)/3)*u.pro;
 const loss=Math.round(short*(8+12*(1-u.patience))*u.minutes*evidence/(1+progress));
 if(loss===old[1])return;
 modWorldDeals.relations21.ensure(w,t,p);
 const change=Math.min(loss-old[1],Math.floor(p.life20.trust));
 p.life20.trust=Math.min(100,p.life20.trust-change);
 old[1]+=change;
}
function eligible27(w,t,p,side){
 const l=p?.loan;
 if(!l||!t.roster.includes(p)||l.year!==w.year||w.finished||!w.teams[l.owner]||![1,2].includes(side))return 'Deze huur is niet actief.';
 if(l.must28||l.purchase42)return 'Bindende of voorwaardelijke koopverplichting. Geen eenzijdige opzegging.';
 const a=l.pact27,q=progress27(w,t,p);
 if(side===1&&a?.cause42==='minutes'&&(!q.available||q.gap<=0&&!q.missed))return 'De afspraak over inzetbare minuten is niet geschonden.';
 if(side===1&&a?.cause42==='injuries'&&!w.teams[l.owner].roster.some(x=>x.injuredUntil>w.day))return 'Er zijn geen blessures bij de verhuurder.';
 if(side===2&&a?.cause42==='poor'&&(!(q.available>0)||q.change>=0&&q.gap<=0))return 'Er is geen terugval of tekort aan speeltijd gemeten.';
 if(!(l.pact27?.rights&side))return 'Deze club heeft geen eenzijdig beëindigingsrecht.';
 return '';
}
// A single decaying relationship per ordered pair, not a second transaction log.
function settle27(w,parent,t,p,end){
 const a=p.loan.pact27;if(!a)return;
 const q=progress27(w,t,p),style=profile27(parent),n=q.available/90;
 modWorldDeals.relations21.placement49(w,parent,p,n>0||end==='mandatory'||end==='option',end);
 if(n>0&&end!=='closing'){
  reaction49(w,t,p,q);
  const prior=memory27(w,parent,t),weight=n/(n+1+style.patience*3);
  // A token goal cannot erase the alternative of staying at home.
  // Give credit for real growth even when it came through training.
  const delivery=q.share-a.home;
  const growth=Math.tanh(q.change/3)*style.youth*(q.change<0?q.share:1);
  // The same missing minute can fall under both commitments. Count
  // the larger shortfall, with less evidence for a recent assurance.
  const renewed=q.since>0?q.missed*q.since/(q.since+180):0;
  const mark=Math.tanh(delivery+growth-Math.max(q.gap,renewed)*(1+style.relations+style.now));
  (parent.loanLinks27??={})[t.id]=[w.year,+((prior.sum||0)+weight*mark).toFixed(4),+((prior.mass||0)+weight).toFixed(4),prior.n+1];
 }
 return [a.goal,q.minutes,q.available,q.change,end,a.pledge?.[2]||0,q.follow==null?null:Math.round(q.follow*100)];
}
function refund27(w,l){
 // Each pay week spans either d or d+1 calendar days. Both divide
 // this time scale exactly, so a half euro survives the date ratio.
 const d=Math.floor(end16(w)/52),scale=52*d*(d+1);
 const through=l.end42?modWorldDeals.portion11(w,l.end42):1;
 const ticks=day=>Math.max(0,Math.round((through-modWorldDeals.portion11(w,day))*scale));
 const left=ticks(l.start);
 if(!left)return 0;
 const remaining=Math.min(left,ticks(w.day)),euros=1000*l.fee;
 // Split before multiplying so large valid fees stay in the safe range.
 const rest=euros%left;
 return ((euros-rest)/left*remaining+Math.round(rest*remaining/left))/1000;
}
// Use the very same official, eligible minutes as the original loan promise.
// A tactical omission counts. Illness, suspension and duty elsewhere do not.
function protected49(w,l){
 if(!l?.pact27?.firstChance49)return false;
 const index=loanIndex49(w);
 const player=index.counts.get(l.owner)?.find(p=>p.loan===l);
 return !!player&&progress27(w,index.tenants.get(player),player).available===0;
}
// Positive means parent pays borrower. A penalty follows the initiator,
// while the refund of rent, if agreed, always goes to the borrower.
function settlement42(w,l,side,mutual=false){
 // The initiating party matters even when both clubs agree to end early.
 const a=l.pact27,mode=side===1&&protected49(w,l)?'full':a?.refund42||'legacy';
 const refund=mode==='full'?l.fee:mode==='half'?l.fee/2:mode==='rest'||mode==='legacy'&&side===1?refund27(w,l):0;
 const penalty=mutual?0:a?.penalty42||0;
 return {refund,penalty,net:modWorldFinance.round9(refund+(side===1?penalty:-penalty))};
}
// A request follows the active loan, not an inbox entry or the former coach.
// The next match is the last opportunity before a fresh selection decision.
function negotiable44(w,t,p){
 const l=p?.loan,parent=w.teams[l?.owner];
 return !!(l?.pact27&&parent&&w.teams[t.id]===t&&t.roster.includes(p)&&l.year===w.year&&!w.finished&&
  !l.must28&&!l.purchase42&&!parent.insolvent22&&!t.insolvent22&&(!l.end42||l.end42>w.day)&&
  !modWorldDeals.linked21(w,t.id,parent.id));
}
function invitation44(w,t,p,side){
 const offer=p?.loan?.pact27?.invite44;
 if(!offer||offer.by!==3-side||offer.day>w.day||offer.until<w.day||!negotiable44(w,t,p))return null;
 const parent=w.teams[p.loan.owner];
 if(!controlled27(w,side===1?parent.id:t.id)||controlled27(w,side===1?t.id:parent.id))return null;
 return offer;
}
// A negotiated termination is still optional until both sides agree.
// Existing unilateral rights are settled under the original contract.
function refundRoom44(w,p,by){
 const l=p?.loan,parent=w.teams[l?.owner],F=modWorldFinance;
 if(!parent)return false;
 const due=settlement42(w,l,by,true).net;
 if(due<=0)return true;
 const today=F.shortTerm42(w,parent);
 const bill=F.round9(due+today.licence+today.arrears+F.dueNow42(w,parent));
 return F.round9(F.bridgeRoom44(w,parent,wage(p)*(l.share??1),bill))>=bill;
}
function invite44(w,t,p,by){
 if(!negotiable44(w,t,p)||by===1&&!refundRoom44(w,p,by))return false;
 const l=p.loan,parent=w.teams[l.owner],from=by===1?parent:t,to=by===1?t:parent;
 if(![1,2].includes(by)||controlled27(w,from.id)||!controlled27(w,to.id))return false;
 let until=l.end42?l.end42-1:end16(w);
 for(const f of w.fixtures)if(!f.sc&&f.day>=w.day&&[f.h,f.a].some(id=>id===t.id||id===parent.id))until=Math.min(until,f.day);
 const msg=from.name+' wil de huur van '+p.name+' in overleg beëindigen. Zonder akkoord loopt de huur door.';
 l.pact27.invite44={by,day:w.day,until};
 say27(w,p,by,'Zullen we de huur samen beëindigen? We zien te weinig ruimte voor speeltijd.');
 return {loan27:[p.id,to.id,l.start,t.id,by],msg};
}
const consent44=Symbol('wederzijdse toestemming');
function answer44(w,t,p,side,yes){
 if(!modWorldDeals.validOffice49(w))return false;
 const offer=invitation44(w,t,p,side);
 if(!offer||typeof yes!=='boolean')return false;
 if(!yes){
  delete p.loan.pact27.invite44;
  say27(w,p,side,'We houden de huidige huurafspraak aan.');
  return 'Het voorstel is afgewezen. De huur van '+p.name+' loopt door.';
 }
 if(!refundRoom44(w,p,offer.by))return false;
 return end27(w,t,p,offer.by,false,true,false,consent44);
}
function mutual42(w,t,p,side){
 const l=p?.loan,parent=w.teams[l?.owner];
 if(!negotiable44(w,t,p)||
  ![1,2].includes(side)||controlled27(w,side===1?t.id:parent.id)||!refundRoom44(w,p,side))return false;
 const q=progress27(w,t,p),cost=settlement42(w,l,side,true);
 const weeks=52*remaining42(w,p);
 const room=weeks*l.share*wage(p);
 const home=chances27(w,parent,p),chance=chances27(w,t,p);
 if(side===2)return (home>chance||q.gap>0||p.injuredUntil>w.day)&&recallRoom49(w,parent,cost.net,room)&&modWorldFinance.bridgeRoom44(w,parent,wage(p)*(p.loan.share??1),cost.net+room)>=cost.net+room;
 const tenant=profile27(t);
 const saving=(cost.net+room)/Math.max(.001,wage(p)*weeks)-chance;
 const benefit=Math.max(q.gap,home-chance,saving*(1+tenant.finance),p.injuredUntil>w.day?1-chance:0);
 return benefit>exposure42(w,t,p,tenant).total;
}
// A loan retains its own wage boundary. Use the same payroll adjustment
// in a board comparison and at the actual return, including short loans.
function earnedShare49(w,p,early){
 const l=p.loan,end=Math.min(early?w.day:end16(w),l.end42??end16(w));
 const duration=Math.max(0,modWorldDeals.portion11(w,end)-modWorldDeals.portion11(w,l.start));
 return wage(p)*52*duration*(l.share??1);
}
// Compare the registration outcomes on copies only. No ticket sales,
// unsigned sponsors, future player sales or other clubs' cash can fund
// today's refund. Don't count a player's wage twice at his parent.
function recallBook49(w,parent,group,entry){
 const F=modWorldFinance,active=!entry||!!group;
 if(!entry&&!group)return F.bridgeLine44(w,parent);
 const t={...parent,division:active?parent.division:4,pending22:!active,
  site37:entry&&parent.site37?{...parent.site37,desk42:null}:parent.site37,roster:parent.roster.slice()};
 const teams={};
 for(const a of Object.values(w.teams))teams[a.id]=a===parent?t:{...a,site37:null};
 const local=entry?{...w,teams,registered42:w.year,
  globe20:{...w.globe20,bills:(w.globe20.bills||[]).filter(x=>x.from!==t.id)}}:{...w,teams};
 for(const {tenant,p,due} of group||[]){
  t.cash=F.round9(t.cash-due);
  t.payAdjustment=(t.payAdjustment||0)-earnedShare49(w,p,true);
  t.roster.push({...p,loan:null,mood17:p.loan.paused17});
  const guest=teams[tenant.id];
  guest.roster=guest.roster.filter(a=>a!==p);
 }
 if(entry)F.groundYear42(local,true);
 const budget=F.bridgeLine44(local,t);
 if(entry||group.length<2)return budget;
 // A return can make a second return useful on the same fixtures.
 // Evaluate the five together, with each player's own return date.
 let service49=0;
 for(const {p,service} of group){
  const home=t.roster.find(x=>x.id===p.id);
  const forecast=modWorldRecruitment.minutes42(local,t,home,undefined,'now',undefined,p.loan.end42);
  service49+=service*forecast.share;
 }
 return {...budget,service49};
}
// This is the board's spending decision. A unilateral clause already
// signed remains enforceable by either party, including in an overdraft.
function recallRoom49(w,parent,due,pay){
 const F=modWorldFinance;
 if(due>0){
  const today=F.shortTerm42(w,parent);
  if(due>F.round9(parent.cash-today.arrears-F.dueNow42(w,parent)-today.licence))return false;
 }
 return modWorldLicence.permit11(w,parent,'recall',due,pay).ok;
}
function recallPlan49(w,parent,options,gap,entry=true){
 const F=modWorldFinance,policy=profile27(parent);
 const outside=recallBook49(w,parent,null,entry),seen=new Set();
 let best=0,selected;
 function compare(group){
  const key=group.map(x=>x.p.id).sort().join('/');
  if(seen.has(key))return;
  seen.add(key);
  const due=F.round9(group.reduce((n,x)=>n+x.due,0));
  const pay=F.round9(group.reduce((n,x)=>n+x.cost-x.due,0));
  // An existing right is not a new contract. Protect invoices already
  // due and the recovery budget for optional outlays.
  if(!recallRoom49(w,parent,due,pay))return;
  const inside=recallBook49(w,parent,group,entry);
  // A cost-free return may improve an existing deficit even when the
  // earlier debt is not settled by admission. Never worsen that gap.
  if(due+pay>0?inside.shortage||inside.today44<0:inside.shortage>outside.shortage)return;
  // Value the sporting service using the same scale as a loan proposal.
  // An operating loss can be reduced, but sporting ambition alone cannot
  // fund a deficit. The comparison never creates a credit line.
  const service=inside.service49??group.reduce((n,x)=>n+x.service,0);
  const margin=inside.bankEnd44-outside.bankEnd44;
  const exposure=Math.max(0,-inside.bankEnd44)-Math.max(0,-outside.bankEnd44);
  const sport=Math.min(Math.max(0,inside.bankEnd44),service);
  const score=margin-exposure*policy.finance*(1-policy.risk)+sport*(policy.now+policy.risk)/(1+policy.finance);
  if(score>best){best=score;selected=group}
 }
 // As in the transfer shortlist, compare a complete group around each
 // candidate. A low fee today and a low full-season cost can differ.
 const cheap=options.slice().sort((a,b)=>a.cost-b.cost||a.due-b.due||a.p.id.localeCompare(b.p.id));
 const liquid=cheap.slice().sort((a,b)=>a.due-b.due);
 for(const x of cheap){
  if(gap===1)compare([x]);
  else for(const pool of [cheap,liquid])compare([x,...pool.filter(y=>x!==y).slice(0,gap-1)]);
 }
 return selected;
}
// Playing-time reviews require actual matches. The registration decision
// instead needs the five eligible players left after the last signatures.
// Recheck a borrower that loses a player. Each real return consumes one
// existing loan, so even reciprocal loans cannot trigger an endless loop.
function recallEntry49(w){
 const K=modWorldCompetitions,news=[];
 if(!w.globe20||w.finished||w.custom||w.registered42===w.year||w.day!==K.cupDays[0]-1)return news;
 const queue=new Set(),loans=new Map();
 for(const tenant of Object.values(w.teams))for(const p of tenant.roster){
  const l=p.loan;
  if(!(l?.pact27?.rights&1)||l.start>=w.day||l.year!==w.year||l.end42<=w.day||tenant.insolvent22||tenant.withdrawn22===w.year)continue;
  const parent=w.teams[l.owner];
  if(!parent||parent===tenant||parent.insolvent22||parent.withdrawn22===w.year||parent.founded21?.wait42===w.year||
    controlled27(w,parent.id)||parent.pending22&&parent.division!==4)continue;
  if(!loans.has(parent))loans.set(parent,[]);
  loans.get(parent).push({tenant,p});queue.add(parent);
 }
 for(const parent of queue){
  queue.delete(parent);
  const gap=K.registrationGap42(w,parent);
  if(!gap||!Number.isFinite(gap)||!K.registrationPeriod30(w,parent.country))continue;
  const options=[];
  for(const {p,tenant} of loans.get(parent)){
   if(p.injuredUntil>w.day||p.suspended20>w.day||p.coverSlot!=null||!(p.contract>0)||eligible27(w,tenant,p,1))continue;
   const due=settlement42(w,p.loan,1).net,weeks=52*remaining42(w,p);
   const cost=due+weeks*wage(p)*(p.loan.share??1);
   // The fifth shirt is vacant today. Use the level on the original
   // agreement, never a hidden recovery date or another club's forecast.
   const service=weeks*modCorePlayers.scale11(p.loan.pact27.start??overall(p));
   options.push({p,tenant,due,cost,service});
  }
  if(options.length<gap)continue;
  for(const {p,tenant} of recallPlan49(w,parent,options,gap)||[]){
   const text=end27(w,tenant,p,1);
   if(!text)break;
   if(loans.has(tenant))queue.add(tenant);
   if(controlled27(w,tenant.id))news.push(tenant.name+' · '+text+' De verhuurder had te weinig spelers voor de inschrijving.');
  }
 }
 return news;
}
// A new absence can make an agreed recall valuable even if the player
// is doing well at the other club. Compare the actual fixture and both
// payrolls. A successful loan is worth keeping when only a bench role
// awaits him. A coach chooses his own returns in a controlled office.
function recallFixture49(w){
 const news=[],playing=new Set(),E=modWorldEmergency,R=modWorldRecruitment;
 if(!w.globe20||w.finished||w.custom||w.registered42!==w.year)return news;
 for(const f of w.fixtures)if(f.day===w.day&&!f.sc&&!f.withdrawn22&&f.type!=='intl'&&f.type!=='friendly'){
  playing.add(w.teams[f.h]);playing.add(w.teams[f.a]);
 }
 const queue=new Set(playing);
 for(const parent of queue){
  queue.delete(parent);
  if(!parent||parent.pending22||parent.insolvent22||parent.withdrawn22===w.year||controlled27(w,parent.id))continue;
  const ready=parent.roster.filter(x=>E.playable(w,parent,x)).length;
  if(ready>=R.matchGroup42||ready>=5&&!parent.roster.some(x=>E.registered(parent,x)&&!E.playable(w,parent,x)))continue;
  const gap=Math.max(1,5-ready),options=[];
  for(const p of onLoan22(w,parent)){
   const l=p.loan,a=l.pact27,tenant=loanIndex49(w).tenants.get(p);
   if(!a||l.start>=w.day||l.end42<=w.day||!tenant||tenant.outside42||tenant.insolvent22||
      tenant.withdrawn22===w.year||!E.playable(w,tenant,p)||eligible27(w,tenant,p,1))continue;
   const due=settlement42(w,l,1).net,weeks=52*remaining42(w,p);
   const cost=due+weeks*wage(p)*(l.share??1);
   let service=weeks*modCorePlayers.scale11(a.start??overall(p));
   if(gap===1){
    const stay=R.minutes42(w,parent,p,undefined,'now');
    const usage=progress27(w,tenant,p);
    if(ready>=5&&stay.share<=Math.max(a.home,usage.share??usage.target))continue;
    service*=stay.share;
   }
   options.push({p,tenant,due,cost,service});
  }
  if(options.length<gap)continue;
  for(const {p,tenant} of recallPlan49(w,parent,options,gap,false)||[]){
   const text=end27(w,tenant,p,1);
   if(!text)break;
   if(playing.has(tenant))queue.add(tenant);
   loanNews49(w,news,tenant.id,parent.id,text+' De bezetting bij '+parent.name+' is te krap voor de wedstrijd van vandaag.');
  }
 }
 return news;
}
function end27(w,t,p,side=0,forced=false,mutual=false,paid=false,consent=null){
 if(!modWorldDeals.validOffice49(w))return false;
 const l=p.loan;
 if(!l||!t.roster.includes(p)||side&&(mutual?consent!==consent44&&!mutual42(w,t,p,side):eligible27(w,t,p,side)))return false;
 const parent=w.teams[l.owner],early=!!side||!!forced;
 if(l.must28||l.purchase42){
  if(!forced&&!paid)return false;
  const advance=l.purchase42?.advance;
  if(deposit42(l))modWorldDeals.post20(t,'depot14',deposit42(l));
  if(advance){
   modWorldDeals.post20(parent,'term20',-advance);
   modWorldDeals.post20(t,'term20',advance);
  }
 }
 const salary=earnedShare49(w,p,early);
 const end=forced==='conflict'?'conflict':forced?'closing':mutual?'mutual':side===1?'recall':side===2?'return':'normal';
 const result=settle27(w,parent,t,p,end);
 if(side){
  const {refund,penalty,net}=settlement42(w,l,side,mutual);
  if(net>0)modWorldMarket.cashDay44(w,parent,net,t);
  if(net<0)modWorldMarket.cashDay44(w,t,-net,parent);
  parent.cash=modWorldFinance.round9(parent.cash-net);t.cash=modWorldFinance.round9(t.cash+net);
  modWorldFinance.flow(parent,'sales',-refund);modWorldFinance.flow(t,'signings',-refund);
  modWorldFinance.flow(parent,'term20',refund-net);modWorldFinance.flow(t,'term20',net-refund);
  result.push(net,penalty);
 }
 if(!paid){
  t.payAdjustment=(t.payAdjustment||0)+salary;
  parent.payAdjustment=(parent.payAdjustment||0)-salary;
 }
 handoff12(w,t,parent,p);loanChange22(w);
 modWorldDeals.relations21.exit(w,t,p,true);modWorldDeals.log20(w,p,'Terug na huur',parent.id,0,t.id);
 if(result)p.life20.events.at(-1)[6]=result;
 modWorldListings.close49(w,p);
 parent.roster.push(p);t.roster.splice(t.roster.indexOf(p),1);p.mood17=l.paused17;delete p.loan;
 const room=p.mood17?.roomLoan49;
 if(room)delete p.mood17.roomLoan49;
 if(w.training?.id===p.id&&w.training.club===t.id)w.training=null;
 if(t.course12?.id===p.id)delete t.course12;
 modWorldRecruitment.invalidate14(t);modWorldRecruitment.invalidate14(parent);
 if(side){
  // Before the first eligible opportunity this is the same working
  // relationship. Repeated returns must not wash out trust or distrust.
  const resume=result?.[2]===0&&p.life20.coach21?.find(x=>
   x[0]===parent.boss20?.id&&x[2]===w.year&&x[3]===parent.id);
  modWorldDeals.relations21.ensure(w,parent,p);
  if(resume)p.life20.trust=resume[1];
  if(resume&&room?.boss===parent.boss20.id){
   const r=p.rel21;
   r.feel=room.feel;r.link=room.link;r.settled=room.settled;
   if(room.review){
    const [kind,year,day]=room.review;
    const past=p.life20.pacts34?.find(x=>x.kind===kind&&x.year===year&&x.day===day&&
     x.club===parent.id&&x.coach===room.boss&&x.kept===false&&!x.cancelled);
    if(past){r.review={...past};r.ask='review'}
   }
  }
  const unavailable=parent.pending22?' De club moet nog worden toegelaten.':
   !modWorldEmergency.playable(w,parent,p)?' Hij is nog niet inzetbaar.':'';
  p.joined17=w.year;
  return (side===1?parent.name+' haalt '+p.name+' terug van '+t.name:t.name+' stuurt '+p.name+' terug naar '+parent.name).replace(/\.$/,'')+'. De huur is beëindigd.'+unavailable+
   (result[7]?' Verrekening aan '+(result[7]>0?t:parent).name+' · '+modWorldMarket.cash(Math.abs(result[7]))+'.':'');
 }
 return true;
}
function say27(w,p,from,text){
 const a=p.loan.pact27;
 (a.log??=[]).push([w.day,from,text]);
 if(a.log.length>4)a.log.shift();
}
// A follow-up covers future minutes only. Neither party can replace
// the original target. The offer shown in both offices is the one
// recorded in the loan, including after a warning or a direct request.
function confirmed49(a){
 return a?.pledge?.[1]===0&&a.pledge[2]===a.goal;
}
function followUp49(q,a){
 // Confirming terms before a first opportunity leaves the club free
 // to make a real follow-up later. Also applies to older careers.
 if(q.share===1||a?.pledge&&!confirmed49(a))return null;
 return Math.min(100,Math.max(Math.round(100*q.target),Math.round(50*(1+(q.share??0)))));
}
function reply49(w,t,p,q){
 const a=p.loan.pact27,parent=w.teams[p.loan.owner],tenant=profile27(t);
 const target=q.target||(.5*a.home+.25*profile27(parent).youth);
 const trust=memory27(w,parent,t).trust;
 const future=chances27(w,t,p,true),goal=followUp49(q,a);
 const willing=future+tenant.relations*.25+trust*.2-tenant.now*.32;
 return goal!=null&&future>q.share&&willing>Math.max(goal/100,target)*.65?'commit':
  future<target&&tenant.patience+trust<.55?'honest':'explain';
}
function talk27(w,t,p,side,kind){
 if(!modWorldDeals.validOffice49(w))return false;
 const l=p.loan,a=l?.pact27,parent=w.teams[l?.owner];
 if(!a||!parent||!t.roster.includes(p)||w.finished||l.year!==w.year)return false;
 const q=progress27(w,t,p),b=profile27(parent),trust=memory27(w,parent,t).trust;
 const key=side===1?'fromParent':'fromClub';
 if(a[key]===q.available&&!(side===2&&a.warning!=null&&a.answered!==a.warning))return false;
 const contact=kind==='request'||kind==='plan';
 if(![1,2].includes(side)||side===1&&!contact||side===2&&!['explain','commit','honest'].includes(kind))return false;
 if(kind==='request'&&(!q.available||q.share>=1))return false;
 // The tenant decides on a request just as it would on a warning
 // from another AI club. A human with both jobs must answer in person.
 if(kind==='request'){
  a.warning=q.available;
  a.fromParent=q.available;
  say27(w,p,1,'We willen dat hij meer speelt. Wat kunnen jullie toezeggen?');
  if(controlled27(w,parent.id)&&controlled27(w,t.id))return true;
  kind=reply49(w,t,p,q);
  side=2;
 }
 let text,answer;
 if(side===1){
  text='Welke rol zien jullie voor hem?';
  answer=chances27(w,t,p,true)>.65?'Hij zit dicht bij de basis. Zijn fitheid en de tegenstander blijven meewegen.':
   'Er staat stevige concurrentie op zijn plek. We kunnen nu geen extra minuten beloven.';
 }else{
  if(kind==='commit'){
   const goal=followUp49(q,a);
   if(goal==null)return false;
   a.pledge=[q.minutes,q.available,goal];
   text=confirmed49(a)?'We bevestigen de afspraak over '+goal+'% speeltijd.':'Vanaf nu zeggen wij '+goal+'% van zijn beschikbare minuten toe.';
   answer=confirmed49(a)?'Dank voor de bevestiging. De afspraak blijft hetzelfde.':
    trust<-.1||q.gap>b.patience?'We willen eerst zien of die afspraak wordt nagekomen.':'Dank voor de toezegging. We volgen zijn minuten vanaf vandaag.';
  }else if(kind==='honest'){
   text='Zijn concurrenten krijgen voorlopig de voorkeur. Ik kan geen extra minuten beloven.';
   answer=q.gap>0?'We waarderen de openheid, maar de oorspronkelijke afspraak blijft staan.':'Dank voor de eerlijkheid. Wij bekijken of dit nog de juiste plek is.';
  }else{
   text='Ik wil zijn belasting en de concurrentie in de selectie toelichten.';
   answer=p.injuredUntil>w.day?'Herstel gaat voor. Niet inzetbare minuten tellen we niet mee.':
    b.patience+trust>q.gap+.2?'Dat begrijpen we. We kijken hoe zijn rol zich ontwikkelt.':'We kijken naar de minuten die hij wél kon spelen.';
  }
  // A credible explanation can buy time once. Another message cannot
  // indefinitely postpone a review. Minutes already missed still count.
  if(kind==='explain'&&a.reviewAt==null&&a.warning!=null&&(p.injuredUntil>w.day||b.patience+trust>q.gap+.2)){
   a.reviewAt=q.available+90*(1+b.patience+Math.max(0,trust));
   answer+=' We geven hem tijd tot de volgende evaluatie.';
  }
  if(kind==='honest')a.limited=[q.minutes,q.available];
  else delete a.limited;
  a.answered=a.warning??-1;
 }
 a[side===1?'fromParent':'fromClub']=q.available;
 say27(w,p,side,text);
 if(side===1||!contact&&!controlled27(w,parent.id))say27(w,p,3-side,answer);
 return true;
}
function controlled27(w,id){
 return modWorldDeals.controls42(w,id);
}
// Do not infer the office from the first words of the letter. A manager
// can work elsewhere and may even represent both sides of an old loan.
function loanNews49(w,news,tenant,owner,msg){
 for(const office32 of [tenant,owner])if(controlled27(w,office32)){
  if(news)news.push({office32,msg});
  else modWorldMarket.note(w,msg,office32);
 }
}
function purchaseNews49(w,news,t,p,l,completed,blocked=false){
 if(!controlled27(w,t.id)&&!controlled27(w,l.owner))return;
 let msg;
 if(completed)msg=t.name+' neemt '+p.name+' definitief over volgens de koopafspraak voor '+modWorldFinance.cash(l.option)+'.';
 else{
  const owner=w.teams[l.owner];
  const reason=t.insolvent22||owner.insolvent22?'faillissement':'een belangenconflict';
  msg=(blocked?'De overname van '+p.name+' vervalt door '+reason+'.':
   'De koopvoorwaarde voor '+p.name+' is niet gehaald.')+' Hij gaat terug naar '+owner.name+'.'+refundNews49(t,l);
 }
 loanNews49(w,news,t.id,l.owner,'Huur · '+msg);
}
function refundNews49(t,l){
 const deposit=deposit42(l),advance=l.purchase42?.advance||0;
 if(!deposit&&!advance)return '';
 const source=deposit&&advance?'Depot en voorschot':deposit?'Depot':'Voorschot';
 return ' '+source+' terug naar '+t.name+' · '+modWorldFinance.cash(deposit+advance)+'.';
}
function finishShort42(w){
 const news=[];
 if(w.custom||w.finished||w.day<halfLoanEnd42(w))return news;
 for(const t of Object.values(w.teams))for(const p of t.roster.slice()){
  const l=p.loan;
  if(!l?.end42||w.day<l.end42)continue;
  const parent=w.teams[l.owner];
  if(!parent||!end27(w,t,p))continue;
  modWorldDeals.relations21.ensure(w,parent,p);
  p.joined17=w.year;
  // Actual service is a lead. The former borrower must still compete
  // with the employer and other bidders under the usual rules.
  (t.search28??={})[p.id]=[parent.id,end16(w)];
  if(controlled27(w,t.id)||controlled27(w,parent.id)){
   const why=p.terms20?.extend?' De verhuurder heeft een verlengoptie.':' Een voorcontract kan nu worden besproken.';
   loanNews49(w,news,t.id,parent.id,'De korte huur van '+p.name+' bij '+t.name+' is afgelopen. Hij is terug bij '+parent.name+'.'+why);
  }
 }
 return news;
}
// Evaluate each new period of eligibility once, never on a calendar reroll.
function review27(w){
 const news=[];
 if(!w.globe20||w.finished)return news;
 for(const t of Object.values(w.teams)){
  for(const p of t.roster.slice()){
   const l=p.loan,a=l?.pact27;
   if(!a||l.year!==w.year||l.start>=w.day)continue;
   const parent=w.teams[l.owner],q=progress27(w,t,p);
   if(a.invite44&&!invitation44(w,t,p,3-a.invite44.by))delete a.invite44;
   if(!parent||!q.available||q.available===a.seen)continue;
   modWorldDeals.relations21.placement49(w,parent,p,true);
   reaction49(w,t,p,q);
   a.seen=q.available;
   const userA=controlled27(w,parent.id),userB=controlled27(w,t.id);
   const owner=profile27(parent),tenant=profile27(t),trust=memory27(w,parent,t).trust;
   const chance=chances27(w,parent,p),need=parent.roster.filter(x=>modWorldEmergency.playable(w,parent,x)).length;
   const exposure=q.available/90,playing=q.share;
   const evidence=exposure/(exposure+1+3*owner.patience);
   const target=q.target||(.5*a.home+.25*owner.youth);
   const shortfall=Math.max(0,target-playing);
   // A repeated target before the first eligible minute conveys no
   // new evidence. A later promise can reveal a different shortfall.
   // Count overlapping missing minutes once, as in the final review.
   const distinct=q.since>0&&!confirmed49(a);
   const renewed=distinct?q.missed*q.since/(q.since+90):0;
   const patience=owner.patience+trust*.38;
   const improved=distinct&&q.follow>=a.pledge[2]/100;
   const level=Math.max(shortfall*(q.target?1.22:.58),renewed)+Math.max(0,chance-playing)*.28;
   const pressure=level*evidence*(.84+owner.youth*.45+owner.now*.22)*(improved?.4:1);
   const relief=a.warning!=null&&q.available-a.warning<90*(.4+owner.patience*1.6)&&!renewed||
     a.reviewAt!=null&&q.available<a.reviewAt&&!renewed;
   // A stated lack of opportunities matters only if later selection bears it out.
   const recent=a.limited&&q.available>a.limited[1]?(q.minutes-a.limited[0])/(q.available-a.limited[1]):null;
   const outlook=recent==null?0:Math.max(0,Math.min(target,chance)-recent)*owner.youth*evidence;
   const recall=pressure+.35*outlook+.17*Math.max(0,chance-a.home)+.12*Math.max(0,6-need)-.14*l.share*owner.finance-.28*owner.finance*settlement42(w,l,1).net/Math.max(1,parent.cash,l.fee);
   const threshold=.27+.44*patience+.11*(1-owner.risk);
   const risk=tenant.finance*l.share*wage(p)/Math.max(.001,t.roster.reduce((s,x)=>s+wage(x),0)/t.roster.length);
   const send=(1-playing)*(.33+risk*.52+tenant.now*.34)*exposure/(exposure+2.6)-chances27(w,t,p)*.33-(l.option?.13:0)+tenant.finance*settlement42(w,l,2).net/Math.max(1,t.cash,l.fee);
   const wantsRecall=!userA&&!relief&&recall>threshold&&
    recallRoom49(w,parent,settlement42(w,l,1,!!eligible27(w,t,p,1)).net,
     modWorldFinance.round9(52*remaining42(w,p)*wage(p)*l.share));
   const wantsReturn=!userB&&send>.49+.36*tenant.patience+.14*tenant.relations+
    exposure42(w,t,p,tenant).total;
   const action=wantsRecall&&pressure>0&&!eligible27(w,t,p,1)?1:wantsReturn&&!eligible27(w,t,p,2)?2:0;
   if(!action&&!a.invite44&&(wantsRecall||wantsReturn)){
    const by=wantsRecall?1:2;
    if(userA||userB){
     const letter=invite44(w,t,p,by);
     if(letter){news.push(letter);continue}
    }else if(mutual42(w,t,p,by)&&end27(w,t,p,by,false,true))continue;
   }
   if(action){
    const reason=action===1?'Te weinig speeltijd bij de huurclub.':'De huurclub ziet te weinig perspectief op speeltijd.';
    const msg=end27(w,t,p,action);
    if(msg&&(userA||userB))loanNews49(w,news,t.id,parent.id,msg+' '+reason);
    continue;
   }
   if(!userB&&a.warning!=null&&a.answered!==a.warning){
    const reply=reply49(w,t,p,q);
    if(talk27(w,t,p,2,reply)&&userA)news.push({office32:parent.id,msg:t.name+' over '+p.name+' · '+a.log.at(-1)[2]});
   }
   if(!userA&&a.warning==null&&pressure> .095+.20*patience+.14*(1-owner.relations)&&shortfall>0){
    a.warning=q.available;
    const message='We zijn ontevreden over zijn speeltijd. Hij speelde '+Math.round(100*playing)+'% van de beschikbare minuten.'+(q.target?' We spraken '+a.goal+'% af.':'')+' Welke rol zien jullie voor hem?';
    say27(w,p,1,message);
    if(userB)news.push({loan27:[p.id,t.id,l.start],msg:parent.name+' over '+p.name+' · '+message+' Reageer via Transfers → Huur.'});
   }
  }
 }
 return news;
}
function condition42(w,t,p,positions){
 const l=p.loan,x=l.purchase42;
 if(l.must28)return true;
 if(!x)return false;
 let met=false;
 if(x.trigger==='games'){
  const row=p.usage14?.rows?.findLast(r=>r[0]===w.year&&r[1]===t.id&&r[2]==='*');
  met=(row?.[10]||0)-(x.base||0)>=x.games;
 }else if(positions){
  const pos=positions[t.id];
  met=x.trigger==='promotion'?pos?.division>t.division:x.trigger==='europe'?w.nextEntries41?.some(ids=>ids.includes(t.id)):
   x.trigger==='title'&&pos?.division<4&&pos?.place===1;
 }
 if(met)x.met=l.must28=true;
 return !!met;
}
// Defer performance clauses until the actual licensed field is available.
// Payroll has then been settled for both clubs. Never accrue it a second time.
function resolve42(w,positions){
 const signed=new Set();
 for(const t of Object.values(w.teams))for(const p of t.roster.slice()){
  const l=p.loan;if(!l?.purchase42&&!l?.must28)continue;
  const parent=w.teams[l.owner];
  const met=condition42(w,t,p,positions);
  const blocked=met&&parent&&purchaseBlock49(w,t,parent);
  if(met&&!blocked){
   if(exerciseOption(w,t,p,true)){
    signed.add(p.id);
    purchaseNews49(w,null,t,p,l,true);
   }
  }else if(end27(w,t,p,0,blocked,false,true))purchaseNews49(w,null,t,p,l,false,met);
 }
 return signed;
}
function returnLoans(w,closing=null,paid=false){
 const news=[];
 for(const club of modWorldAbroad.schools42(w))for(const p of club.roster.slice()){
  const l=p.loan;
  if(!l?.abroad44||closing&&closing!==l.owner)continue;
  if(modWorldAbroad.returnBorrowed44(w,club,p,closing,paid)&&controlled27(w,l.owner))
   news.push({office32:l.owner,msg:p.name+' naar '+w.teams[l.owner].name});
 }
 for(const club of Object.values(w.teams)){
  for(const p of club.roster.slice()){
   if(!p.loan||closing&&closing!==club.id&&closing!==p.loan.owner)continue;
   const l=p.loan;
   if(l.outside42){
    const owner=modWorldAbroad.employer42(w,l.owner);
    if(!paid){
     const through=closing?modWorldDeals.portion11(w):1;
     const duration=Math.max(0,through-modWorldDeals.portion11(w,l.start));
     club.payAdjustment=(club.payAdjustment||0)+wage(p)*52*duration*(l.share??1);
    }
    if(controlled27(w,club.id))news.push({office32:club.id,msg:p.name+' naar '+owner.name});
    modWorldAbroad.return42(w,club,p);loanChange22(w);modWorldRecruitment.invalidate14(club);
    continue;
   }
   const owner=w.teams[l.owner];
   if(end27(w,club,p,0,!!closing,false,paid)){
    const msg=closing?p.name+' · faillissement van '+w.teams[closing].name+'.'+refundNews49(club,l):
     p.name+' naar '+owner.name+(l.option==null?'':' · koopoptie niet gelicht');
    loanNews49(w,news,club.id,owner.id,msg);
   }
  }
 }
 // A withdrawal or bankruptcy closes outside the annual mail round.
 if(closing)for(const {office32,msg} of news)modWorldMarket.note(w,'Einde huur · '+msg,office32);
 return news;
}
function reviewLoanOptions(w){
 const messages=[];
 for(const t of Object.values(w.teams))for(const p of t.roster)if(p.loan?.purchase42?.trigger==='games')condition42(w,t,p);
 if(w.day<optionDay14(w)||!modWorldMarket.windowOpen(w))return messages;
 for(const t of Object.values(w.teams))for(const p of t.roster.slice()){
  const l=p.loan;
  if(!l?.must28)continue;
  if(exerciseOption(w,t,p)){
   purchaseNews49(w,messages,t,p,l,true);
  }else{
   const parent=w.teams[l.owner],blocked=parent&&purchaseBlock49(w,t,parent);
   if(blocked&&end27(w,t,p,0,blocked))purchaseNews49(w,messages,t,p,l,false,true);
  }
 }
 for(const t of Object.values(w.teams)){
  if(controlled27(w,t.id)||!t.roster.some(p=>p.loan?.option!=null))continue;
  for(const p of t.roster){
   const l=p.loan;
   if(l?.option==null||l.must28||l.purchase42||!modWorldRecruitment.watchCover42(w,t)&&
      !modWorldRecruitment.attention14(w,t,'optie/'+p.id)&&w.day<end16(w))continue;
   const d=modWorldRecruitment.depth12(w,t),risk=modWorldRecruitment.exposure14(w,t,d);
   const next=modWorldRecruitment.minutes42(w,t,p,undefined,'next').share;
   const usage=p.mood17?.eligible?modWorldDeals.rate17(p):0;
   const role=modWorldRecruitment.reserve14(w,t,p,d);
   const extra=(l.agreed17?.weekly??wage(p))-wage(p)*(l.share??1);
   const capacity=modWorldFinance.bridgeRoom44(w,t,extra,l.option);
   if(capacity<l.option)continue;
   const cost=l.option/Math.max(1,capacity);
   const interest=(value(p)-l.option)/Math.max(1,l.option)+usage+
    role.value*.14+(risk.gap+next)*d.plan.insight-.7*cost*(1+d.plan.finance);
   if(interest<=0||l.agreed17?.willing===false)continue;
   if(exerciseOption(w,t,p)&&controlled27(w,l.owner))
    messages.push({office32:l.owner,msg:'Huur · '+t.name+' licht de koopoptie op '+p.name+' voor '+modWorldFinance.cash(l.option)+'.'});
  }
 }
 return messages;
}

return {offerReview49,placementRoom49,offered49,recipient49,passOffer49,protected49,recallFixture49,waiting49,withdraw49,waitForCover49,endRequests49,endReview49,pendingTerms49,exitProblem49,closeRentDesk49,advertised49,advertise49,requests49,replyRequest49,inviteRequest49,requested49,pruneRequests49,validRequests49,confirmed49,followUp49,recallEntry49,blockedPurchase49,resaleLoans49,supportedOnly49,developmentLead49,pendingLoan44,refundRoom44,halfLoanEnd42,finishShort42,remaining42,resources42,pathway42,foregone42,alternative49,valid42,securityDemand42,returns42,security42,triggers42,deposit42,upfront42,due42,clauses42,budget42,settlement42,mutual42,invitation44,answer44,resolve42,tenant42,matches42,preference42,interest42,borrower49,review42,canLend29,priced28,deposit28,optionDeal14,refund27,sign27,offer27,labels27,progress27,eligible27,talk27,end27,controlled27,review27,memory27,optionDay14,optionalPurchase49,optionPermit14,loanCalendar42,hasLoanFixtures14,handoff12,loanFee12,loanPermit11,loanChange22,onLoan22,availablePlaces,borrow,buyLoan,lend,loanDestinations,loanTerms,outgoingLoans,returnLoans,reviewLoanOptions};
})();
