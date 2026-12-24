// world/loans.js
const modWorldLoans=(()=>{
const {banned}=modWorldLicence;
const {recordDeal}=modWorldDeals;
const {overall,value,wage}=modCorePlayers;

// The arrival day belongs to one calendar. Bring the two rosters up to
// date before moving this player, so neither the buyer's nor the seller's
// last match date can give them additional rest or make them lose it.
function handoff12(w,from,to,p,loan=false){
 if(from)modWorldCareer.recover(w,from);
 if(to&&to!==from)modWorldCareer.recover(w,to);
 if(loan)modWorldDeals.cycle12(w,p).loan=to.id;
}
function loanFee12(w,p,share,withOption=false,parent=null,club=null,review=null){
 const payroll=wage(p)*52*(1-modWorldDeals.portion11(w));
 const remaining=1-modWorldDeals.portion11(w);
 const reference=modCorePlayers.scale11(overall(p))*52;
 const service=Math.sqrt(reference*value(p)/Math.max(1,1+p.contract));
 const role=modWorldDeals.target17[p.mood17?.role]??.5;
 const price=service*(role+(1-role)/(p.contract+2))*Math.sqrt(remaining)+(1-share)*payroll+
  (withOption?service*remaining*(1-role)/(1+p.contract):0);
 if(!parent||!club||parent===club||!payroll)return Math.max(1,Math.round(price));
 const home=p.mood17?.recent?.length?modWorldDeals.rate17(p):review?.home??chances27(w,parent,p);
 const gain=Math.max(0,(review?.chance??chances27(w,club,p))-home);
 const growth=Math.max(0,modWorldDeals.potential12(w,parent,p).estimate-overall(p));
 const board=parent.board20,trust=memory27(w,parent,club).trust;
 const returnYears=Math.max(0,p.contract-1);
 const training=modWorldFacilities.effective(club,'training');
 const guidance=profile27(club).youth;
 // Expected development has value only while the parent will still
 // hold the contract. A convincing route can justify paying every euro.
 const teaching=(growth/(growth+5))*gain*board.youth*(1+guidance+training/10)*
  returnYears/(1+returnYears)*(1+trust*.5)*(withOption?.5:1);
 const relief=payroll*share*gain*(board.finance+(1-home)*board.patience+Number(modWorldDeals.recoverySale11(w,parent)))+
  teaching*(payroll+service);
 if(relief>=price)return 0;
 return Math.max(1,Math.round(price-relief));
}
// A loan ends with this season. The old calendar may still have real
// club games after day 164. A new club can also register its first five
// before the draw, which is exactly when it can first receive fixtures.
function hasLoanFixtures14(w,t){
 if(!t||w.finished||w.custom||t.insolvent22||t.withdrawn22===w.year)return false;
 if(t.pending22)return t.division===4&&w.day<modWorldCompetitions.cupDays[0];
 return modWorldRecruitment.fixtures14(w,t).some(f=>!f.sc&&!f.withdrawn22&&f.type!=='intl'&&f.day>=w.day&&
  f.day<=end16(w)&&(f.h===t.id||f.a===t.id));
}
function priced28(w,t,p,terms,custom,side,review=null){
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
 const saving=52*wage(p)*terms.share*(1-modWorldDeals.portion11(w));
 const room=Math.max(0,demand)*Math.min(saving,floor)*.36;
 if(side!==1&&(fee<Math.ceil(floor-room)||price!=null&&option+fee<price+floor-room))return null;
 if(side!==2&&(fee>floor+Math.max(0,terms.interest||0)*wage(p)*(1+t.board20.risk)||price!=null&&option>Math.max(price,review?.limit??modWorldPrices.buyerLimit28(w,t,p))))return null;
 if(must&&(custom.rights!==0||!terms.agreed17||w.day>=optionDay14(w)||
    side!==2&&option+fee>(review?.limit??modWorldPrices.buyerLimit28(w,t,p))))return null;
 const offer={...terms,fee,option,...(must?{must28:true}:{})};
 if(side===1){
  const assessment=review42(w,parent,t,p);
  const pact=offer27(w,parent,t,p,terms.share,option!=null,custom,side,assessment);
  if(!pact.ok||tenant42(w,t,p,pact,offer,assessment).score<=0)return null;
 }
 return offer;
}
function deposit28(w,t,p){
 if(p.loan?.must28)modWorldDeals.post20(t,'depot14',-p.loan.option);
}
function loanPermit11(w,t,p,terms){
 if(terms.must28){
  const total=terms.fee+terms.option,weekly=Math.max(wage(p)*terms.share,terms.agreed17.weekly);
  if(!modWorldDeals.withinOwner21(t,total,weekly,w)||!modWorldMarket.permitBid11(w,t,total,0,weekly).ok||
    t.cash<total+modWorldDeals.due20(w,t))
    return {ok:false,reason:'Onvoldoende dekking voor de huursom, verplichte aankoop en het loon.'};
 }
 if(!hasLoanFixtures14(w,t))return {ok:false,reason:'De huurclub heeft dit seizoen geen wedstrijden meer.'};
 const part=wage(p)*terms.share;
 if(!modWorldDeals.withinOwner21(t,terms.fee,part,w))return {ok:false,reason:'De huursom of het weekloon valt buiten het bestuursbudget.'};
 const permit=modWorldLicence.permit11(w,t,'loan',terms.fee,52*part);
 if(!permit.ok)return permit;
 const fee=terms.fee+(terms.must28?terms.option:0);
 if(!modWorldFinance.commitment42(w,t,p,{...terms.agreed17,loan:true,share:terms.share,fee,must28:terms.must28,option:terms.option}).ok)
  return {ok:false,reason:terms.must28?'De loonsom na verplichte overname past niet in de meerjarenbegroting.':
   'Na de huursom en openstaande termijnen is er onvoldoende ruimte voor dit loonaandeel.'};
 return permit
}
const optionDay14=w=>Math.max(164,finals16(w));
// A new option is agreed before the exercise period opens. Its quoted
// price is all inclusive. Do not add a separate signing fee at exercise.
function optionDeal14(w,club,p,parent){
 if(w.day>=optionDay14(w))return null;
 const deal=modWorldDeals.proposal(w,club,p,parent,3,undefined,'option');
 return deal?.willing?{...deal,options20:modWorldDeals.options20(w,club,p,{}),fee:0}:null
}
function canLend29(w,t,p){
 // Availability is separate from the owner's decision about a specific
 // borrower. A first-team player can move for acceptable terms.
 return !!p&&!p.loan&&p.contract>=2&&!(p.injuredUntil>w.day)&&!modWorldMarket.agreement14(w,p);
}
function loanTerms(w,owner,id,share=1,withOption=true,custom=null){
 if(![0,.5,.75,1].includes(share)||typeof withOption!=='boolean')return null;
 const parent=w.teams[owner],club=w.teams[w.club],index=parent?.roster.findIndex(q=>q.id===id)??-1,p=parent?.roster[index];
 if(banned(club,w.year)||!p||parent===club||!modWorldMarket.windowOpen(w)||!canLend29(w,parent,p)||
    modWorldDeals.linked21(w,w.club,owner)||
    w.offers.some(o=>o.id===id)||availablePlaces(w,club)<=0||!hasLoanFixtures14(w,club)||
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
 if(!pact.ok||!loanPermit11(w,club,p,terms).ok||club.cash<terms.fee+(terms.must28?terms.option:0)+modWorldDeals.due20(w,club))return false;
 handoff12(w,parent,club,p,true);parent.roster.splice(i,1);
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
 if(club.cash<reserved)return no('De clubkas dekt de koopoptie en openstaande termijnen niet.');
 // The wage plan already includes the loan share. Replace it with the
 // full contractual wage, including when the difference is zero or negative.
 if(!modWorldFinance.sustainableSigning(w,club,{...p,week17:weekly},reserved,52*existing,w.day,undefined,l.agreed17??{years:3}))
  return no('Na betaling van de koopoptie is er onvoldoende ruimte voor het afgesproken loon.');
 return permit
}
function exerciseOption(w,club,p){
 if(!optionPermit14(w,club,p).ok)return false;
 const l=p.loan;
 const start=modWorldDeals.portion11(w,l.start),now=modWorldDeals.portion11(w);
 const preLoanPay=wage(p)*52*(start+Math.max(0,now-start)*(1-(l.share??1)));
 club.payAdjustment=(club.payAdjustment||0)-preLoanPay;
 w.teams[l.owner].payAdjustment=(w.teams[l.owner].payAdjustment||0)+preLoanPay;
 if(l.agreed17){
  const correction=52*now*(wage(p)-l.agreed17.weekly);
  club.payAdjustment+=correction;modWorldDeals.sign17(p,club,w,l.agreed17);
 }
 const summary=settle27(w,w.teams[l.owner],club,p,l.must28?'mandatory':'option');
 if(l.must28)modWorldFinance.flow(club,'depot14',l.option);else club.cash-=l.option;w.teams[l.owner].cash+=l.option;if(!l.agreed17)p.contract=4;recordDeal(w,p,l.owner,club.id,l.option,'Koopoptie');if(summary)p.life20.events.at(-1)[6]=summary;delete p.loan;loanChange22(w);
 modWorldRecruitment.invalidate14(club);modWorldRecruitment.invalidate14(w.teams[l.owner]);
 w.moves++;return true;
}
// A rented player lives in exactly one active roster, including fitness and appearances.
function outgoingLoans(w){
 return Object.values(w.teams).filter(t=>t.id!==w.club)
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
  for(const t of Object.values(w.teams))for(const p of t.roster){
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
 return 99-team.roster.length-onLoan22(w,team).length-modWorldMarket.commitments14(w,team).incoming.length;
}
function loanDestinations(w,id,share=1,withOption=false){
 if(![0,.5,.75,1].includes(share)||typeof withOption!=='boolean')return [];
 const team=w.teams[w.club],index=team.roster.findIndex(p=>p.id===id),p=team.roster[index];
 if(!p||p.contract<2||p.loan||!modWorldDeals.canRelease11(w,team,p)||w.custom||w.finished||
    !modWorldMarket.windowOpen(w)||withOption&&w.day>=optionDay14(w)||p.injuredUntil>w.day)return [];

 return Object.values(w.teams).filter(t=>t!==team&&!banned(t,w.year)&&availablePlaces(w,t)>0&&hasLoanFixtures14(w,t))
  .map(t=>{
   const fee=loanFee12(w,p,share,withOption,team,t);
   if(t.cash<fee+modWorldDeals.due20(w,t))return null;
   const prospect=modWorldRecruitment.report9(w,t,p),depth=modWorldRecruitment.view14(w,t);
   const need=modWorldRecruitment.recruitmentNeed(t,depth);
   const {interest,place}=interest42(t,prospect,fee,need);
   const option=withOption&&interest>0?modWorldPrices.askingPrice(w,team,p,0,t):null;
   return {t,place,fee,share,option,interest};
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
 if(!priced||!loanPermit11(w,t,p,priced).ok||t.cash<priced.fee+(priced.must28?priced.option:0)+modWorldDeals.due20(w,t))return false;
 const fee=priced.fee;
 handoff12(w,owner,t,p,true);owner.roster.splice(owner.roster.indexOf(p),1);
 t.cash-=fee;owner.cash+=fee;p.loan={owner:owner.id,year:w.year,start:w.day,startsAtLoan:p.starts||0,fee,share,option:priced.option,...(priced.must28?{must28:true}:{})};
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
 return modWorldRecruitment.minutes42(w,t,report,undefined,'now').share;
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
// One assessment per prospect, shared by wage splits, optional and mandatory
// purchases. It belongs to this desk only. Never reuse it after a roster move.
function review42(w,parent,club,p,report=modWorldRecruitment.report9(w,club,p)){
 const a=profile27(parent),b=profile27(club),home=chances27(w,parent,p);
 const impact=modWorldRecruitment.impact42(w,club,report,'now');
 const blocked=club.roster.find(x=>x.id===(impact.displaced?.id??impact.displaced));
 const blockedGrowth=blocked&&!blocked.loan?Math.max(0,modWorldDeals.potential12(w,club,blocked).estimate-overall(blocked)):0;
 // A missing starter has no invented rating. If next year's five is
 // incomplete, the present improvement is the only observed comparison.
 const gap=Math.max(0,impact.nextVacancy?impact.gain:impact.successor);
 return {a,b,home,chance:impact.share,blockedGrowth,gap,report,mem:memory27(w,parent,club)};
}
function offer27(w,parent,club,p,share,option,custom=null,side=0,review=null){
 // Minutes that the borrower grants can also block an owned prospect.
 // Value the concrete player displaced and the situation after return.
 const {a,b,home,chance,blockedGrowth,mem}=review??review42(w,parent,club,p);
 const retained=!!custom?.must28;
 const cost42=chance*b.youth*blockedGrowth/(5+blockedGrowth);
 const duration=(p.contract-1)/Math.max(1,p.contract);
 const returnValue=duration*a.youth*Math.max(0,chance-home);
 const trust=mem.trust;
 const concern=a.youth*(1-home)+a.now*.32+(1-a.patience)*.35-trust*.55;
 const risk=b.finance*share*.58+(1-chance)*.68+b.risk*.23;
 const rights=+(concern> .35+b.now*.24+Number(option)*.14)+2*Number(risk>.36+a.finance*.27);
 const goal=concern>.22+b.now*.21?Math.round(100*chance*(.50+.32*a.youth+.12*b.risk)):0;
 const proposed={rights,goal};
 const deal=custom||proposed;
 if(!Number.isInteger(deal.rights)||deal.rights<0||deal.rights>3||!Number.isInteger(deal.goal)||deal.goal<0||deal.goal>100)return {ok:false,reason:'Ongeldige huurafspraak.'};
 // Clubs assess terms before a signature. A bad experience can be overcome
 // by a better opportunity or a credible right of recall.
 const back=!!(deal.rights&1),send=!!(deal.rights&2),target=deal.goal/100;
 const protection=back?.43:0;
 const ownerValue=(chance-home)*(.36+a.youth*.38)+share*a.finance*.45+protection+trust*(.65+a.relations*.55)+
  Math.min(chance,target)*a.youth*.42-(send?.12:0)-Math.max(0,target-chance)*.3+
  returnValue*(retained?0:option?.4:1)-home*a.now*.35;
 const tenantValue=chance*.55+b.risk*.35+(send?.25:0)+(option?.15:0)+trust*.22-
  Math.max(0,target-chance)*(.8+b.now)-Number(back)*b.now*.22-cost42;
 const reason=side!==1&&ownerValue<-.16-a.risk*.22?
  parent.name+' wil meer zekerheid over speeltijd of een terughaalrecht.' :
  side!==2&&tenantValue<-.05-b.patience*.2?club.name+' vindt de speelbelofte of het risico op terughalen te groot.':'';
 return {ok:!reason,reason,rights:deal.rights,goal:deal.goal,proposed,trust,ownerValue,tenantValue,count:mem.n,priority:trust*(1+a.relations)*2-cost42,cost42,chance,home};
}
// Interest is based on the receiving club's estimate, including the place
// it reports to a manager offering a loan. The parent never discloses a rank.
function interest42(buyer,report,fee,need){
 const estimate=overall(report),place=1+buyer.roster.filter(q=>overall(q)>estimate).length;
 const interest=modWorldRecruitment.recruitScore(buyer,report,fee,need,true)-Math.max(0,place-5)*.4;
 return {place,interest}
}
// Return risk is in the same marginal rating points as recruitScore. A
// replacement is easier if the team has room for the market wage, or a
// realistic route to exercising an option. No repetitions are counted.
function tenant42(w,buyer,p,pact,terms,review){
 const {report,b,gap,chance}=review;
 const depth=review.depth??=modWorldRecruitment.view14(w,buyer);
 const need=review.need??=modWorldRecruitment.recruitmentNeed(buyer,depth);
 const {interest}=interest42(buyer,report,terms.fee,need);
 if(interest<=0||terms.option&&!terms.agreed17)return {score:-Infinity};
 const funds=buyer.cash-modWorldDeals.due20(w,buyer),plan=depth.plan;
 const annual=52*wage(p)*(1-modWorldDeals.portion11(w));
 const room=Math.max(0,depth.wageRoom);
 const burden=(terms.fee+terms.share*annual)/(1+Math.max(0,funds)+room*52);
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
  const exposure=terms.must28?uncertainty*(1-plan.risk)+terms.option/Math.max(1,funds)*plan.finance:0;
  upside=confidence*benefit*(conviction+plan.ambition)-exposure;
  if(!terms.must28)retention=confidence*Math.min(1,limit/(terms.option+terms.fee));
 }
 const pressure=report.week17/(report.week17+room);
 const loss=chance*gap*(1-retention)*b.patience*(1+b.finance*pressure)/(1+b.now);
 const score=interest+pact.priority-burden*(1+plan.finance)+upside-loss;
 return {score,loss,interest,burden}
}
// Compare a concrete loan with keeping this contract. The wage does not
// change when the clubs split its cost. A future option is not a cash receipt.
function preference42(w,parent,buyer,p,offer,answer){
 const {pact,fee,option,must28}=offer;
 const u=modWorldDeals.persona20(p),training=modWorldFacilities.effective(buyer,'training');
 const time=answer.share42,guaranteed=Math.min(time,pact.goal/100)*answer.credibility42;
 const stage=-Math.tanh(answer.diff/10);
 const player=u.minutes*(time+guaranteed)+u.ambition*stage+u.pro*training/10-
  u.security*(Math.max(0,pact.goal/100-time)+Number(!!(pact.rights&2))*(1-time));
 const salary=52*wage(p)*(1-modWorldDeals.portion11(w));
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
 if(l.must28)return 'Bindende koopverplichting. Het bedrag staat in depot.';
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
 const ticks=day=>Math.round((1-modWorldDeals.portion11(w,day))*scale);
 const left=ticks(l.start);
 if(!left)return 0;
 const remaining=Math.min(left,ticks(w.day)),euros=1000*l.fee;
 // Split before multiplying so large valid fees stay in the safe range.
 const rest=euros%left;
 return ((euros-rest)/left*remaining+Math.round(rest*remaining/left))/1000;
}
function end27(w,t,p,side=0,closing=false){
 const l=p.loan;
 if(!l||!t.roster.includes(p)||side&&eligible27(w,t,p,side))return false;
 const parent=w.teams[l.owner],early=!!side||closing;
 if(l.must28){
  if(!closing)return false;
  modWorldDeals.post20(t,'depot14',l.option);
 }
 const end=early?w.day:end16(w);
 const duration=Math.max(0,modWorldDeals.portion11(w,end)-modWorldDeals.portion11(w,l.start));
 const salary=wage(p)*52*duration*(l.share??1);
 const result=settle27(w,parent,t,p,closing?'closing':side===1?'recall':side===2?'return':'normal');
 if(side===1&&l.fee){
  const refund=refund27(w,l);
  parent.cash-=refund;t.cash+=refund;
  modWorldFinance.flow(parent,'sales',-refund);modWorldFinance.flow(t,'signings',-refund);
  result.push(refund);
 }
 t.payAdjustment=(t.payAdjustment||0)+salary;
 parent.payAdjustment=(parent.payAdjustment||0)-salary;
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
   (result[7]?' Terugbetaling aan '+t.name+' · '+modWorldMarket.cash(result[7])+'.':'');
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
 return id===w.club&&!w.unemployed20||id===w.owner21?.active;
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
   const recall=pressure+.35*outlook+.17*Math.max(0,chance-a.home)+.12*Math.max(0,6-need)-.14*l.share*owner.finance-.28*owner.finance*refund27(w,l)/Math.max(1,parent.cash,l.fee);
   const threshold=.27+.44*patience+.11*(1-owner.risk);
   const risk=tenant.finance*l.share*wage(p)/Math.max(.001,t.roster.reduce((s,x)=>s+wage(x),0)/t.roster.length);
   const surplus=t.roster.filter(x=>x!==p&&modWorldEmergency.playable(w,t,x)).length;
   const send=(1-playing)*(.33+risk*.52+tenant.now*.34)*exposure/(exposure+2.6)-chances27(w,t,p)*.33-(l.option?.13:0);
   let action=0;
   if(!userA&&(a.rights&1)&&!relief&&recall>threshold&&pressure>0)action=1;
   else if(!userB&&(a.rights&2)&&surplus>5&&send>.49+.36*tenant.patience+.14*tenant.relations)action=2;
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
function returnLoans(w,closing=null){
 const names=[];
 for(const club of Object.values(w.teams)){
  for(const p of club.roster.slice()){
   if(!p.loan||closing&&closing!==club.id&&closing!==p.loan.owner)continue;
   const owner=w.teams[p.loan.owner];
   if(end27(w,club,p,0,!!closing)&&(club.id===w.club||owner.id===w.club))names.push(p.name+' naar '+owner.name);
  }
 }
 return names;
}
function reviewLoanOptions(w){
 const messages=[];
 if(w.day<optionDay14(w)||!modWorldMarket.windowOpen(w))return messages;
 for(const t of Object.values(w.teams))for(const p of t.roster.slice()){
  const l=p.loan;
  if(!l?.must28)continue;
  if(exerciseOption(w,t,p)){
   if([w.club,w.owner21?.active].some(id=>id===l.owner||id===t.id))
    messages.push(t.name+' neemt '+p.name+' definitief over uit het gereserveerde depot.');
  }else if(modWorldDeals.linked21(w,t.id,l.owner)||t.insolvent22||w.teams[l.owner]?.insolvent22){
   end27(w,t,p,0,true);messages.push('Registratie van '+p.name+' vervalt. Het depot is terugbetaald.');
  }
 }
 for(const t of Object.values(w.teams)){
  if(t.id===w.club&&!w.unemployed20||!t.roster.some(p=>p.loan?.option!=null))continue;
  for(const p of t.roster){
   const l=p.loan;
   if(l?.option==null||l.must28||t.cash<l.option||!modWorldRecruitment.attention14(w,t,'optie/'+p.id))continue;
   const d=modWorldRecruitment.depth12(w,t),risk=modWorldRecruitment.exposure14(w,t,d);
   const next=modWorldRecruitment.minutes42(w,t,p,undefined,'next').share;
   const usage=p.mood17?.eligible?modWorldDeals.rate17(p):0;
   const role=modWorldRecruitment.reserve14(w,t,p,d);
   const cost=l.option/Math.max(1,t.cash);
   const interest=(value(p)-l.option)/Math.max(1,l.option)+usage+
    role.value*.14+(risk.gap+next)*d.plan.insight-.7*cost*(1+d.plan.finance);
   if(interest<=0||l.agreed17?.willing===false)continue;
   if(exerciseOption(w,t,p)&&[w.club,w.owner21?.active].some(id=>id===l.owner||id===t.id))
    messages.push(t.name+' licht de koopoptie op '+p.name+'.');
  }
 }
 return messages;
}

return {tenant42,matches42,preference42,interest42,review42,canLend29,priced28,deposit28,optionDeal14,refund27,sign27,offer27,labels27,progress27,eligible27,talk27,end27,controlled27,review27,memory27,optionDay14,optionPermit14,hasLoanFixtures14,handoff12,loanFee12,loanPermit11,loanChange22,onLoan22,availablePlaces,borrow,buyLoan,lend,loanDestinations,loanTerms,outgoingLoans,returnLoans,reviewLoanOptions};
})();
