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
 if(loan)modWorldDeals.cycle12(w,p).loan=to.id;
}
// A loan in the final year ends as the last six contract months open.
// There is no purchase right over a future free agent.
const halfLoanEnd42=w=>Math.ceil(end16(w)/2);
const loanEnd42=(w,p)=>p.loan?.end42??(p.contract===1?halfLoanEnd42(w):end16(w));
const remaining42=(w,p)=>Math.max(0,modWorldDeals.portion11(w,loanEnd42(w,p))-modWorldDeals.portion11(w));
function loanFee12(w,p,share,withOption=false,parent=null,club=null,review=null){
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
 const board=parent.board20,trust=memory27(w,parent,club).trust;
 const returnYears=Math.max(0,p.contract-1);
 const training=modWorldFacilities.effective(club,'training');
 const guidance=profile27(club).youth;
 // Expected development has value only while the parent will still
 // hold the contract. A convincing route can justify paying every euro.
 const teaching=(growth/(growth+5))*Math.min(gain,progress)*board.youth*(1+guidance+training/10)*
  returnYears/(1+returnYears)*(1+trust*.5)*(withOption?.5:1);
 // The wage share already removes that part of the reimbursement
 // from the quote. Concede part of the remaining service fee only if
 // shedding wages relieves a real constraint. A minute in a new lineup
 // is not a euro of wage relief.
 const margin=parent.outside42?
  parent.receipts42-52*parent.roster.reduce((s,x)=>s+(x.young42?0:wage(x)),0)-
   modWorldAbroad.loanWages42(w,parent)-(parent.payAdjustment||0):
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
function valid42(l){
 const x=l.purchase42,a=l.pact27;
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
 return {...l.agreed17,loan:true,share:l.share,fee:upfront42(l),option:l.option,...clauses42(l)};
}
function priced28(w,t,p,terms,custom,side,review=null){
 if(terms&&p.contract===1){
  if(terms.option!=null||terms.must28||custom?.must28||w.day>=halfLoanEnd42(w))return null;
  terms={...terms,end42:halfLoanEnd42(w)};
 }
 if(!terms||!custom)return terms;
 const must=!!custom.must28,parent=w.teams[terms.owner];
 if(!parent)return null;
 const floor=must?loanFee12(w,p,terms.share,false,parent,t,review):terms.fee;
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
 const demand=modWorldPrices.bond28(w,t,parent)+.35*Math.min(review?.chance??chances27(w,t,p),custom.goal/100);
 const saving=52*wage(p)*terms.share*remaining42(w,p);
 const room=Math.max(0,demand)*Math.min(saving,floor)*.36;
 if(side!==1&&(fee<Math.ceil(floor-room)||price!=null&&option+fee<price+floor-room))return null;
 if(side!==2&&(fee>floor+Math.max(0,terms.interest||0)*wage(p)*(1+t.board20.risk)||price!=null&&option>Math.max(price,review?.limit??modWorldPrices.buyerLimit28(w,t,p))))return null;
 if(must&&(custom.rights!==0||!terms.agreed17||w.day>=optionDay14(w)||
    side!==2&&option+fee>(review?.limit??modWorldPrices.buyerLimit28(w,t,p))))return null;
 const offer={...terms,fee,option};
 if(must){
  const purchase=purchase42(w,t,parent,option,custom,side);
  if(!purchase)return null;
  offer.purchase42=purchase;
  if(purchase.trigger==='date')offer.must28=true;
 }
 if(side===1){
  const assessment=review42(w,parent,t,p);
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
 return !!p&&!p.loan&&(p.contract>=2||p.contract===1&&w.day<halfLoanEnd42(w))&&!(p.injuredUntil>w.day)&&!modWorldMarket.agreement14(w,p);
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
    !modWorldDeals.sellerOpen11(w,parent,p)||!modWorldDeals.proposal(w,club,p,parent,2,undefined,'loan')?.willing)return null;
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
 const terms=loanTerms(w,owner,id,share,withOption,custom),club=w.teams[w.club];
 if(!terms)return false;
 const parent=w.teams[owner],i=parent.roster.findIndex(p=>p.id===id),p=parent.roster[i];
 const pact=offer27(w,parent,club,p,share,withOption,custom,2);
 if(!pact.ok||!loanPermit11(w,club,p,terms).ok)return false;
 handoff12(w,parent,club,p,true);parent.roster.splice(i,1);
 modWorldMarket.cashDay44(w,club,upfront42(terms),parent);
 club.cash-=terms.fee;parent.cash+=terms.fee;modWorldDeals.relations21.exit(w,parent,p,true);p.loan={...terms,paused17:p.mood17};sign27(w,parent,club,p,pact);deposit28(w,club,p);modWorldDeals.reset17(p,modWorldRecruitment.minutes42(w,club,p,undefined,'now').role,club.id,w.year);club.roster.push(p);loanChange22(w);recordDeal(w,p,owner,club.id,terms.fee,'Huur');modWorldMarket.lost14(w,p,club);return true;
}
// Exercising an existing option changes the employer as well.
function buyLoan(w,id){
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
 if(!modWorldFinance.sustainableSigning(w,club,{...p,week17:weekly},reserved,52*existing,w.day,undefined,l.agreed17??{years:3}))
  return no('Na betaling van de koopoptie is er onvoldoende ruimte voor het afgesproken loon.');
 return permit
}
function exerciseOption(w,club,p,final=false){
 if(!final&&!optionPermit14(w,club,p).ok)return false;
 const l=p.loan;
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
 const summary=settle27(w,w.teams[l.owner],club,p,l.must28?'mandatory':'option');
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
function onLoan22(w,team){
 let counts=reservations22.get(w.teams);
 if(!counts){
  counts=new Map();
  for(const t of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))for(const p of t.roster){
   const id=p.loan?.owner;
   if(id){if(!counts.has(id))counts.set(id,[]);counts.get(id).push(p)}
  }
  reservations22.set(w.teams,counts)
 }
 return counts.get(team.id)||[];
}
function availablePlaces(w,team){
 // Only the distinct shirt numbers limit registration. A returnee
 // retains a place independently of the current manager.
 return 99-team.roster.length-onLoan22(w,team).length-modWorldMarket.commitments14(w,team).incoming.length-modWorldMarket.summers42(w,team).incoming.length;
}
function loanDestinations(w,id,share=1,withOption=false){
 if(![0,.5,.75,1].includes(share)||typeof withOption!=='boolean')return [];
 const team=w.teams[w.club],index=team.roster.findIndex(p=>p.id===id),p=team.roster[index];
 if(!canLend29(w,team,p)||pendingLoan44(w,team,p)||p.contract===1&&withOption||!modWorldDeals.canRelease11(w,team,p)||w.custom||w.finished||
    !modWorldMarket.windowOpen(w)||withOption&&w.day>=optionDay14(w)||p.injuredUntil>w.day)return [];

 return Object.values(w.teams).filter(t=>t!==team&&!banned(t,w.year)&&availablePlaces(w,t)>0&&hasLoanFixtures14(w,t,w.day,p.contract===1?halfLoanEnd42(w):undefined))
  .map(t=>{
   const fee=loanFee12(w,p,share,withOption,team,t);
   // No separate cash veto on the lender's screen. The exact terms,
   // including wage share, are checked by loanPermit11 below.
   const prospect=modWorldRecruitment.report9(w,t,p);
   const depth=modWorldRecruitment.bidDepth44(w,t,modWorldRecruitment.view14(w,t),fee);
   const need=modWorldRecruitment.recruitmentNeed(t,depth);
   const {interest,place}=interest42(t,prospect,fee,need);
   const option=withOption&&interest>0?modWorldPrices.askingPrice(w,team,p,0,t):null;
   return {t,place,fee,share,option,interest,...(p.contract===1?{end42:halfLoanEnd42(w)}:{})};
  })
  .filter(x=>x&&x.interest>0&&modWorldDeals.proposal(w,x.t,p,team,2,undefined,'loan')?.willing&&!modWorldDeals.linked21(w,team.id,x.t.id)&&loanPermit11(w,x.t,p,x).ok&&(!withOption||optionDeal14(w,x.t,p,team)))
  .sort((a,b)=>a.place-b.place||b.interest-a.interest);
}
function lend(w,id,borrower,share=1,withOption=false,custom=null){
 if(modWorldDeals.linked21(w,w.club,borrower))return false;
 const agreement=loanDestinations(w,id,share,withOption).find(x=>x.t.id===borrower);
 if(!agreement)return false;
 const owner=w.teams[w.club],{t}=agreement;
 const p=owner.roster.find(q=>q.id===id);
 const pact=offer27(w,owner,t,p,share,withOption,custom,1);
 if(!pact.ok)return false;
 const agreed17=withOption?optionDeal14(w,t,p,owner):null;
 if(withOption&&!agreed17||!modWorldDeals.canRelease11(w,owner,p))return false;
 const priced=priced28(w,t,p,{...agreement,agreed17,owner:owner.id},custom??{rights:pact.rights,goal:pact.goal},1);
 if(!priced||!loanPermit11(w,t,p,priced).ok)return false;
 const fee=priced.fee;
 handoff12(w,owner,t,p,true);owner.roster.splice(owner.roster.indexOf(p),1);
 modWorldMarket.cashDay44(w,t,upfront42(priced),owner);
 t.cash-=fee;owner.cash+=fee;p.loan={owner:owner.id,year:w.year,start:w.day,startsAtLoan:p.starts||0,fee,share,option:priced.option,...clauses42(priced)};
 deposit28(w,t,p);sign27(w,owner,t,p,pact);if(agreed17)p.loan.agreed17=agreed17;
 modWorldDeals.relations21.exit(w,owner,p,true);p.loan.paused17=p.mood17;modWorldDeals.reset17(p,modWorldRecruitment.minutes42(w,t,p,undefined,'now').role,t.id,w.year);t.roster.push(p);loanChange22(w);recordDeal(w,p,owner.id,t.id,fee,'Verhuur');
 if(w.incoming?.id===id){(w.bidLog??=[]).unshift({club:w.club,year:w.year,day:w.day,name:w.incoming.name,amount:w.incoming.price,incoming:true,other:w.incoming.buyer,state:'Ingetrokken'});w.incoming=null;}
 if(w.saleListings)delete w.saleListings[id];
 return true;
}
// Loan agreements live on the existing loan. Rights are independent bits:
// 1 = parent can recall, 2 = borrower can return. Missing terms are legacy.
const clamp27=n=>Math.min(1,Math.max(0,n));
const labels27=['Geen van beide clubs','Alleen de verhuurder','Alleen de huurclub','Beide clubs'];
function chances27(w,t,p){
 const knows=t.roster.includes(p)||p.loan?.owner===t.id;
 const report=knows?p:modWorldRecruitment.report9(w,t,p);
 return modWorldRecruitment.minutes42(w,t,report,undefined,'now',undefined,
  p.contract===1?halfLoanEnd42(w):undefined).share;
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
 const minutesHome=staying.minutes,minutesAway=moving.minutes;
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
  credibility:moving.credibility,track:there.challenge,homeTrack:here.challenge};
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
  broken+=Math.max(0,Math.min(share,target)-after)*modWorldDeals.persona20(x).minutes;
  if(lost>largest){largest=lost;player=x.name}
 }
 const season=remaining42(w,p);
 return {investment:season*investment,broken:season*broken,player,largest};
}
// Only dates for which this player could fill a vacant starting place
// create an extra exposure. A suspension ending before the first match
// and a season-long absence have different consequences. Use the same
// medical forecast a manager receives, without inventing cover players.
function exposure42(w,t,p,profile,bench=false){
 const pool=t.roster.filter(x=>x!==p&&x.contract>0&&!Number.isInteger(x.coverSlot));
 const required=bench?7:5;
 if(pool.filter(x=>!x.loan?.end42&&modWorldEmergency.playable(w,t,x)).length>=required)return 0;
 const ready=x=>Math.max(x.suspended20||0,x.injuredUntil>w.day?
   w.day+modWorldTraining.health21.interval14(t,x,w.day).estimate:0,
   w.nationalCamp&&modWorldInternationalDuty.awayOnDuty(w,x)?w.nationalCamp.end+1:0);
 const others=pool.map(x=>[ready(x),x.loan?.end42??Infinity]),available=ready(p);
 const until=p.contract===1?halfLoanEnd42(w):Infinity;
 let games=0,uncovered=0;
 for(const f of modWorldRecruitment.fixtures14(w,t)){
  if(f.sc||f.withdrawn22||f.type==='intl'||f.day<w.day||f.h!==t.id&&f.a!==t.id)continue;
  if(f.day>=until)continue;
  games++;
  if(available>f.day)continue;
  const n=others.reduce((sum,[from,to])=>sum+Number(from<=f.day&&f.day<to),0);
  // One extra colleague can only cover one position. Losing the final
  // substitute is more serious than losing one of two. Missing starters
  // are assessed separately.
  if(bench){if(n>=5&&n<7)uncovered+=1/(n-4)}
  else if(n<5)uncovered++;
 }
 return games?uncovered/games*(profile.now+1-profile.risk):0;
}
// One assessment per prospect, shared by wage splits, optional and mandatory
// purchases. It belongs to this desk only. Never reuse it after a roster move.
function review42(w,parent,club,p,report=modWorldRecruitment.report9(w,club,p)){
 const a=profile27(parent),b=profile27(club);
 const path=pathway42(w,parent,club,p),home=path.home;
 const impact=modWorldRecruitment.impact42(w,club,report,'now');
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
 const available=parent.roster.filter(q=>q!==p&&!Number.isInteger(q.coverSlot)&&modWorldEmergency.playable(w,parent,q));
 const need=available.length;
 const nextRole=modWorldRecruitment.squad42(w,parent,1).five.some(q=>q.id===p.id);
 const substitute=available.sort((x,y)=>overall(y)-overall(x))[4];
 const scarcity=substitute?Math.max(0,overall(p)-overall(substitute)):0;
 const parentGap=scarcity/(1+scarcity);
 const cover=Math.max(0,modWorldRecruitment.view14(w,parent).pressure+1);
 const shortage=exposure42(w,parent,p,a),benchRisk=exposure42(w,parent,p,a,true);
 // A board seeking emergency proceeds can accept the extra exposure.
 // The player and receiving club still have to agree.
 const scrutiny=modWorldDeals.recoverySale11(w,parent)?1-a.risk:1;
 const needNow=(cover*(a.now+home)*(1+parentGap)+shortage+benchRisk)*scrutiny;
 const route=modWorldDeals.target17[p.mood17?.role]??home;
 const pathway={...path,needNow,nextRole,route,parentGap,scarcity,shortage,benchRisk};
 const guidance=path.training;
 const competition=missedMinutes42(w,club,report);
 // A last-year loan ends before the second half. Keep the scout's
 // estimate, but do not promise time after the player has returned.
 const chance=p.contract===1?modWorldRecruitment.minutes42(w,club,report,undefined,'now',undefined,halfLoanEnd42(w)).share:impact.share;
 return {a,b,home,chance,blockedGrowth,gap,atRisk,guidance,needParent:need,report,competition,mem:memory27(w,parent,club),
  pathway,blocked:blocked&&!blocked.loan?blocked:null};
}
// Compare against staying before accepting terms. A competing bidder
// can change the ranking, not the player's minimum for consent.
function playerChoice44(u,base,weight,promise,time,credibility){
 const covered=Math.min(time,promise)*credibility;
 return base-weight*(u.minutes*(promise-covered)+u.security*Math.max(0,promise-time));
}
function offer27(w,parent,club,p,share,option,custom=null,side=0,review=null){
 // Minutes that the borrower grants can also block an owned prospect.
 // Value the concrete player displaced and the situation after return.
 const {a,b,home,chance,mem,needParent,pathway,blocked,competition}=review??review42(w,parent,club,p);
 const retained=!!custom?.must28;
 const development=competition.investment;
 const cost42=b.youth*development/(1+development);
 const duration=(p.contract-1)/Math.max(1,p.contract);
 const returnValue=duration*a.youth*pathway.prospect;
 const trust=mem.trust;
 const concern=a.youth*(1-home)+a.now*.32+(1-a.patience)*.35-trust*.55;
 const risk=b.finance*share*.58+(1-chance)*.68+b.risk*.23;
 const rights=+(concern> .35+b.now*.24+Number(option)*.14)+2*Number(risk>.36+a.finance*.27);
 const goal=concern>.22+b.now*.21?Math.round(100*chance*(.50+.32*a.youth+.12*b.risk)):0;
 const proposed={rights,goal,refund42:a.finance>b.finance?'none':b.finance>a.patience?'rest':'legacy',cause42:'any',penalty42:0};
 const deal=custom||proposed;
 if(!Number.isInteger(deal.rights)||deal.rights<0||deal.rights>3||!Number.isInteger(deal.goal)||deal.goal<0||deal.goal>100)return {ok:false,reason:'Ongeldige huurafspraak.'};
 // Clubs assess terms before a signature. A bad experience can be overcome
 // by a better opportunity or a credible right of recall.
 const refund42=deal.refund42??'legacy',penalty42=deal.penalty42??0,cause42=deal.cause42??'any';
 if(!valid42({pact27:{refund42,penalty42,cause42}}))return {ok:false,reason:'Controleer de vergoeding voor voortijdige beëindiging.'};
 const back=!!(deal.rights&1),send=!!(deal.rights&2),target=deal.goal/100;
 const refund=refund42==='full'?1:refund42==='none'?0:.5;
 const exposure=penalty42/Math.max(1,52*wage(p));
 const protectionCost=(back?a.finance*(refund+exposure):0)+(send?a.finance*refund:0);
 const player=modWorldDeals.persona20(p);
 // A promise lends confidence to an improvement, never a second set of
 // minutes. A purchase can provide a career path beyond the short loan.
 const realistic=Math.min(chance,pathway.away);
 const reassurance=pathway.away>0?Math.min(realistic,target)/pathway.away*pathway.credibility:0;
 const assurance=player.minutes*Math.max(0,pathway.gain)*reassurance*(1+trust)/(2+Number(send));
 const security=Number(option)*player.security*realistic*(retained?1:reassurance);
 const base=pathway.player+assurance+security-player.security*Number(send)*(1-realistic)*(1-player.risk);
 const service=pathway.minutesAway/pathway.possible;
 const preference=playerChoice44(player,base,service,target,pathway.away,pathway.credibility);
 // Losing the last substitute and being short for a fixture are
 // different risks. The missing place is already in needNow.
 const lostDepth=Number(needParent<5)*home;
 const protection=back?1/(1+exposure):0;
 const standby=pathway.needNow/(1+protection)+pathway.parentGap*home;
 const futureLoss=pathway.nextRole&&option&&p.available20!==w.year?a.patience*(1-home)*(retained?1:.5):0;
 // Salary relief is real. Recall protection offsets exposure but does
 // not generate revenue. Retaining a healthy starter is always an option.
 const promised=service*reassurance*Math.max(0,pathway.prospect);
 const ownerValue=pathway.gain*(.36+a.youth*.38)+share*a.finance*.45+trust*(.65+a.relations*.55)+
  promised*a.youth*.42-(send?.12:0)-Math.max(0,target-realistic)*.3+
  returnValue*(retained?0:option?.4:1)-home*a.now*.35-
  lostDepth*a.now-.12*protectionCost-standby-futureLoss;
 const valueOfService=modCorePlayers.scale11(overall(p))*52*remaining42(w,p);
 const quoted=custom?.fee28??loanFee12(w,p,share,option&&!retained,parent,club,{pathway});
 const compensation=a.finance*Math.log1p(quoted/Math.max(1,valueOfService));
 const tenantValue=chance*.55+b.risk*.35+(send?.25:0)+(option?.15:0)+trust*.22-
  Math.max(0,target-chance)*(.8+b.now)-Number(back)*b.now*.22-cost42-
  .12*b.finance*((send?exposure:0)+(back?1-refund:0));
 const reason=preference<0?pathway.reason||p.name+' vindt de rol en de zekerheid van deze huur te beperkt.':
  side!==1&&ownerValue+compensation<0?
  parent.name+' houdt hem liever zelf voor de beschikbare minuten, de bezetting en zijn ontwikkeling.' :
  side!==2&&tenantValue<-.05-b.patience*.2?club.name+' vindt de speelbelofte of het risico op terughalen te groot.':'';
 return {ok:!reason,reason,rights:deal.rights,goal:deal.goal,refund42,penalty42,cause42,preference,preferenceBase44:base,proposed,trust,ownerValue,tenantValue,count:mem.n,priority:trust*(1+a.relations)*2,cost42,chance,home,minutesHome:pathway.minutesHome,minutesAway:pathway.minutesAway,possible:pathway.possible,blocked:competition.player||blocked?.name,standby,development};
}
// Interest is based on the receiving club's estimate, including the place
// it reports to a manager offering a loan. The parent never discloses a rank.
function interest42(buyer,report,fee,need){
 const estimate=overall(report),place=1+buyer.roster.filter(q=>overall(q)>estimate).length;
 const interest=modWorldRecruitment.recruitScore(buyer,report,fee,need,true)-Math.max(0,place-5)*.4;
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
  const price=s?Math.min(modWorldPrices.clause28(x),w.saleListings?.[id]?.ask??modCorePlayers.value(report)):0;
  const fee=price+quote.fee,weekly=quote.weekly;
  if(fee>funds||!modWorldDeals.withinOwner21(t,price,weekly,w))continue;
  const access=!s||x.available20===w.year||w.saleListings?.[id]?1:1/Math.max(1,x.contract);
  const confidence=report.confidence/100*access;
  const score=modWorldRecruitment.recruitScore(t,report,fee,need)*confidence;
  if(score<=0)continue;
  const plan=depth.plan;
  const support=plan.risk*plan.ambition+Math.tanh(score/8)*plan.insight;
  if(weekly>planned&&52*quote.years*(weekly-planned)>(funds-fee)*support)continue;
  const together=modWorldRecruitment.recruitScore(t,report,fee,withLoan)*confidence;
  options.push({fee,weekly,score,competes:Math.max(0,score-Math.max(0,together))});
 }
 return options;
}
function tenant42(w,buyer,p,pact,terms,review){
 const {report,b,atRisk=0,chance}=review;
 const depth=review.depth??=modWorldRecruitment.bidDepth44(w,buyer,modWorldRecruitment.view14(w,buyer),terms.fee);
 const need=review.need??=modWorldRecruitment.recruitmentNeed(buyer,depth);
 const {interest}=interest42(buyer,report,terms.fee,need);
 if(interest<=0||terms.option&&!terms.agreed17)return {score:-Infinity};
 const {funds,planned,recurring,authorised,resources}=resources42(w,buyer,depth,review.held);
 const plan=depth.plan,fraction=remaining42(w,p),weekly=terms.share*wage(p);
 const room=Math.max(0,planned),due=upfront42(terms)+(terms.must28?due42(terms):0);
 const burden=(terms.fee+weekly*52*fraction)/(1+resources);
 let retention=Number(!!terms.must28),upside=0;
 if(terms.option){
  const limit=review.limit??=modWorldPrices.buyerLimit28(w,buyer,p);
  if(!review.future){
   const promise=Math.max(0,report.potential-need.q)*plan.youth+Math.max(0,overall(report)-need.q)*plan.ambition;
   const access=modWorldRecruitment.minutes42(w,buyer,report,undefined,'next').share;
   const conviction=(promise*access+Math.max(0,depth.pressure))*(plan.confidence+plan.insight);
   const salary=terms.agreed17.weekly;
   const uncertainty=(1-plan.insight)*(1-plan.risk)+(1-access)+(1-report.confidence/100)+
    Math.max(0,salary-depth.wageRoom)/Math.max(.001,salary);
   review.future={conviction,uncertainty};
  }
  const {conviction,uncertainty}=review.future;
  const benefit=(limit-terms.option-terms.fee)/Math.max(1,limit);
  const confidence=conviction/(1+conviction+uncertainty);
  const credit=terms.purchase42?.later||0;
  const exposure=terms.must28||terms.purchase42?(uncertainty*(1-plan.risk)+(terms.option-credit*plan.risk)/Math.max(1,resources)*plan.finance)*
    (terms.must28?1:confidence):0;
  upside=confidence*benefit*(conviction+plan.ambition)-exposure;
  if(!terms.must28)retention=confidence*Math.min(1,limit/(terms.option+terms.fee));
 }
 const pressure=report.week17/Math.max(.001,report.week17+room);
 const loss=chance*atRisk*(1-retention)*b.patience*(1+b.finance*pressure)/(1+b.now);
 const other=review.options??=foregone42(w,buyer,report,depth,need);
 const after=Math.max(0,funds-due);
 const roomAfter=(recurring+after*authorised)/52-weekly;
 const missed=Math.max(0,...other.map(x=>
  x.fee>after||x.weekly>roomAfter?x.score:x.competes));
 const continuity=missed*b.patience*(1-retention);
 const competition=review.competition;
 const opportunity=competition.investment*b.youth+competition.broken*b.relations;
 // Short service cannot solve the vacancy after the return date.
 const service=terms.end42?fraction/Math.max(.001,1-modWorldDeals.portion11(w)):1;
 const score=(interest+pact.priority)*service-burden*(1+plan.finance)+upside-loss-continuity-opportunity;
 // Like a permanent signing, overspending is a voluntary decision.
 // Weigh only the remaining loan weeks and the contractual instalments.
 // A free loan does not take on the pre-existing salary deficit.
 const support=plan.risk*plan.ambition+Math.tanh(Math.max(0,score)/8)*plan.insight;
 const extra=weekly>0?Math.max(0,-roomAfter)*52*fraction:0;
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
 return {score:unfunded?-Infinity:score-(timing?.penalty??0),loss,interest,burden,continuity,opportunity,resources,roomAfter,extra,unfunded,timing};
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
 const player=playerChoice44(u,pact.preferenceBase44,weight,pact.goal/100,answer.share42,answer.credibility42);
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
 if(n>0&&end!=='closing'){
  const prior=memory27(w,parent,t),weight=n/(n+1+style.patience*3);
  const commitment=q.target||a.home;
  const delivery=q.share-commitment;
  const growth=Math.tanh(q.change/3)*style.youth*q.share;
  const reliability=q.since>0?(q.follow-a.pledge[2]/100)*Math.min(1,q.since/180):0;
  const mark=Math.tanh(delivery*(q.target?1.5:1)+q.share*.52+growth+reliability*(1+style.relations)-q.gap*style.now);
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
// Positive means parent pays borrower. A penalty follows the initiator,
// while the refund of rent, if agreed, always goes to the borrower.
function settlement42(w,l,side,mutual=false){
 const a=l.pact27,mode=a?.refund42||'legacy';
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
 if(side===2)return (home>chance||q.gap>0||p.injuredUntil>w.day)&&modWorldFinance.bridgeRoom44(w,parent,wage(p)*(p.loan.share??1),cost.net+room)>=cost.net+room;
 const tenant=profile27(t);
 const saving=(cost.net+room)/Math.max(.001,wage(p)*weeks)-chance;
 const benefit=Math.max(q.gap,home-chance,saving*(1+tenant.finance),p.injuredUntil>w.day?1-chance:0);
 return benefit>exposure42(w,t,p,tenant)+exposure42(w,t,p,tenant,true);
}
function end27(w,t,p,side=0,closing=false,mutual=false,paid=false,consent=null){
 const l=p.loan;
 if(!l||!t.roster.includes(p)||side&&(mutual?consent!==consent44&&!mutual42(w,t,p,side):eligible27(w,t,p,side)))return false;
 const parent=w.teams[l.owner],early=!!side||closing;
 if(l.must28||l.purchase42){
  if(!closing&&!paid)return false;
  const advance=l.purchase42?.advance;
  if(deposit42(l))modWorldDeals.post20(t,'depot14',deposit42(l));
  if(advance){
   modWorldDeals.post20(parent,'term20',-advance);
   modWorldDeals.post20(t,'term20',advance);
  }
 }
 const end=Math.min(early?w.day:end16(w),l.end42??end16(w));
 const duration=Math.max(0,modWorldDeals.portion11(w,end)-modWorldDeals.portion11(w,l.start));
 const salary=wage(p)*52*duration*(l.share??1);
 const result=settle27(w,parent,t,p,closing?'closing':mutual?'mutual':side===1?'recall':side===2?'return':'normal');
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
 parent.roster.push(p);t.roster.splice(t.roster.indexOf(p),1);p.mood17=l.paused17;delete p.loan;
 if(w.training?.id===p.id&&w.training.club===t.id)w.training=null;
 if(t.course12?.id===p.id)delete t.course12;
 modWorldRecruitment.invalidate14(t);modWorldRecruitment.invalidate14(parent);
 if(side){
  modWorldDeals.relations21.ensure(w,parent,p);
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
function talk27(w,t,p,side,kind){
 const l=p.loan,a=l?.pact27,parent=w.teams[l?.owner];
 if(!a||!parent||!t.roster.includes(p)||w.finished||l.year!==w.year)return false;
 const q=progress27(w,t,p),b=profile27(side===1?t:parent),trust=memory27(w,parent,t).trust;
 const key=side===1?'fromParent':'fromClub';
 if(a[key]===q.available&&!(side===2&&a.warning!=null&&a.answered!==a.warning))return false;
 const v=chances27(w,t,p),need=Math.max(q.target,a.home*.7);
 const contact=kind==='request'||kind==='plan';
 if(side===1&&!contact||side===2&&!['explain','commit','honest'].includes(kind))return false;
 if(kind==='request'&&(!q.available||q.share>=1))return false;
 let text,answer;
 if(side===1){
  text=kind==='plan'?'Welke rol zien jullie voor hem?':'We willen dat hij meer speelt. Wat kunnen jullie toezeggen?';
  const willing=v+b.relations*.25+trust*.2-b.now*.32>need*.65;
  if(kind==='request'&&willing&&v>q.share){
   const goal=Math.min(100,Math.round(100*Math.max(v*.84,Math.min(v,q.target))));
   if(goal/100>q.share&&!a.pledge){
    a.pledge=[q.minutes,q.available,goal];
    answer='We zeggen vanaf nu '+goal+'% van de beschikbare minuten toe. We beoordelen zijn rol opnieuw.';
   }
  }
  answer??=v>.65?'Hij zit dicht bij de basis. Zijn fitheid en de tegenstander blijven meewegen.':
   'Er staat stevige concurrentie op zijn plek. We kunnen nu geen extra minuten beloven.';
  if(kind==='request')a.warning=q.available;
 }else{
  if(kind==='commit'){
   if(a.pledge||q.share===1)return false;
   const goal=Math.min(100,Math.max(a.goal,Math.round(100*((q.share??0)+.5*(1-(q.share??0))))));
   a.pledge=[q.minutes,q.available,goal];text='Vanaf nu zeggen wij '+goal+'% van zijn beschikbare minuten toe.';
   answer=trust<-.1||q.gap>b.patience?'We willen eerst zien of die afspraak wordt nagekomen.':'Dank voor de toezegging. We volgen zijn minuten vanaf vandaag.';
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
 a[key]=q.available;
 say27(w,p,side,text);say27(w,p,3-side,answer);return true;
}
function controlled27(w,id){
 return modWorldDeals.controls42(w,id);
}
// Evaluate each new period of eligibility once, never on a calendar reroll.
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
   news.push('De korte huur van '+p.name+' bij '+t.name+' is afgelopen. Hij is terug bij '+parent.name+'.'+why);
  }
 }
 return news;
}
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
   a.seen=q.available;
   const userA=controlled27(w,parent.id),userB=controlled27(w,t.id);
   const owner=profile27(parent),tenant=profile27(t),trust=memory27(w,parent,t).trust;
   const chance=chances27(w,parent,p),need=parent.roster.filter(x=>modWorldEmergency.playable(w,parent,x)).length;
   const exposure=q.available/90,playing=q.share;
   const evidence=exposure/(exposure+1+3*owner.patience);
   const target=q.target||(.5*a.home+.25*owner.youth);
   const shortfall=Math.max(0,target-playing);
   const renewed=q.since>0?q.missed*q.since/(q.since+90):0;
   const patience=owner.patience+trust*.38;
   const improved=q.follow!=null&&q.follow>=a.pledge[2]/100;
   const level=shortfall*(q.target?1.22:.58)+renewed+Math.max(0,chance-playing)*.28;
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
   const wantsRecall=!userA&&!relief&&recall>threshold;
   const wantsReturn=!userB&&send>.49+.36*tenant.patience+.14*tenant.relations+
    exposure42(w,t,p,tenant)+exposure42(w,t,p,tenant,true);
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
    if(msg&&(userA||userB))news.push(msg+' '+reason);
    continue;
   }
   if(!userB&&a.warning!=null&&a.answered!==a.warning){
    const future=chances27(w,t,p);
    const reply=future>=target&&future>playing&&tenant.relations>tenant.now?'commit':
     future<target&&tenant.patience+trust<.55?'honest':'explain';
    if(talk27(w,t,p,2,reply)&&userA)news.push(t.name+' over '+p.name+' · '+a.log.at(-2)[2]);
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
  if(condition42(w,t,p,positions)&&!t.insolvent22&&!parent?.insolvent22&&!modWorldDeals.linked21(w,t.id,l.owner)){
   if(exerciseOption(w,t,p,true))signed.add(p.id);
  }else end27(w,t,p,0,false,false,true);
 }
 return signed;
}
function returnLoans(w,closing=null,paid=false){
 const names=[];
 for(const club of modWorldAbroad.schools42(w))for(const p of club.roster.slice()){
  const l=p.loan;
  if(!l?.abroad44||closing&&closing!==l.owner)continue;
  if(modWorldAbroad.returnBorrowed44(w,club,p,closing,paid)&&controlled27(w,l.owner))
   names.push(p.name+' naar '+w.teams[l.owner].name);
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
    if(controlled27(w,club.id))names.push(p.name+' naar '+owner.name);
    modWorldAbroad.return42(w,club,p);loanChange22(w);modWorldRecruitment.invalidate14(club);
    continue;
   }
   const owner=w.teams[l.owner];
   if(end27(w,club,p,0,!!closing,false,paid)&&(controlled27(w,club.id)||controlled27(w,owner.id)))names.push(p.name+' naar '+owner.name);
  }
 }
 return names;
}
function reviewLoanOptions(w){
 const messages=[];
 for(const t of Object.values(w.teams))for(const p of t.roster)if(p.loan?.purchase42?.trigger==='games')condition42(w,t,p);
 if(w.day<optionDay14(w)||!modWorldMarket.windowOpen(w))return messages;
 for(const t of Object.values(w.teams))for(const p of t.roster.slice()){
  const l=p.loan;
  if(!l?.must28)continue;
  if(exerciseOption(w,t,p)){
   if(controlled27(w,l.owner)||controlled27(w,t.id))
    messages.push(t.name+' neemt '+p.name+' definitief over volgens de koopafspraak.');
  }else if(modWorldDeals.linked21(w,t.id,l.owner)||t.insolvent22||w.teams[l.owner]?.insolvent22){
   end27(w,t,p,0,true);
   if(controlled27(w,l.owner)||controlled27(w,t.id))messages.push('Registratie van '+p.name+' vervalt. Het depot is terugbetaald.');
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
   if(exerciseOption(w,t,p)&&(controlled27(w,l.owner)||controlled27(w,t.id)))
    messages.push(t.name+' licht de koopoptie op '+p.name+'.');
  }
 }
 return messages;
}

return {pendingLoan44,refundRoom44,halfLoanEnd42,finishShort42,remaining42,resources42,pathway42,foregone42,valid42,securityDemand42,returns42,security42,triggers42,deposit42,upfront42,due42,clauses42,budget42,settlement42,mutual42,invitation44,answer44,resolve42,tenant42,matches42,preference42,interest42,review42,canLend29,priced28,deposit28,optionDeal14,refund27,sign27,offer27,labels27,progress27,eligible27,talk27,end27,controlled27,review27,memory27,optionDay14,optionPermit14,loanCalendar42,hasLoanFixtures14,handoff12,loanFee12,loanPermit11,loanChange22,onLoan22,availablePlaces,borrow,buyLoan,lend,loanDestinations,loanTerms,outgoingLoans,returnLoans,reviewLoanOptions};
})();
