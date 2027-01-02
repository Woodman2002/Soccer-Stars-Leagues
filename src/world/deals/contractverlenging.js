// Make a retention decision while there is still a transfer window.
// A move is only completed if a real buyer can satisfy both sides.
function retention20(w,t,p,pending41){
 const r=overall(p),m=p.mood17,u=persona20(p),b=t.board20;
 const youth=p.age<=23,rank=rank17(t,p);
 const specialist=!t.roster.some(x=>x!==p&&x.profile===p.profile&&overall(x)>=r-3);
 const starter=rank<=5,form=p.life20?.form||0;
 // The player under review is still uncommitted even if the settlement
 // loop has already removed him from the list of outstanding team-mates.
 const review=pending41&&new Set(pending41).add(p);
 const d=modWorldRecruitment.view14(w,t,review),profile=d.plan;
 const option=modWorldRecruitment.reserve14(w,t,p,d);
 const impact=modWorldRecruitment.impact42(w,t,p,undefined,pending41);
 const access=impact.share;
 // A full bench today can hide several vacancies next summer. Let the
 // manager weigh that forecast against the present job. Never count the
 // actual outcome of a pending negotiation as known.
 const future=p.contract===1&&!review&&!w.finished&&!w.custom?modWorldRecruitment.opening14(w,t,d):null;
 const back=future?modWorldRecruitment.reserve14(w,t,p,future):option;
 const foresight=profile.insight*(1+b.patience)/2;
 let cover=option.value+foresight*(back.value-option.value);
 // Would the bench still be covered without this renewal? Count the
 // same signed arrivals, loan returns and likely exits as recruitment.
 // A present-day absence need not be a vacancy next season. Use only
 // the forward estimate here, never the projected wage saving as cash.
 const plan=future&&modWorldRecruitment.coverPlan42(t,d,t.roster.filter(x=>x!==p),d.secured42,d.quality??r);
 const shortage=Math.max(plan?.future||0,plan?.registration||0);
 if(shortage&&!starter){
  // Compare to the alternatives already under contract. Do not promise
  // the player this scenario: his agent still judges the actual minutes.
  const fallback=modWorldRecruitment.reserve14(w,t,p,{...future,roster:[...d.secured42,p],pressure:shortage-1});
  const reliance=bound20(shortage)*(foresight+(1-foresight)*w.day/end16(w));
  cover+=reliance*Math.max(0,fallback.value-cover);
 }
 const need=starter?3+Math.max(0,d.pressure):cover;
 const growth=youth?Math.min(11,potential12(w,t,p).estimate-r)*(.18+profile.youth*.37)*access:0;
 const market=modWorldFinance.marketIncome(w,t);
 const forecast=modWorldFinance.wagePlan10(w,t,review);
 const policy=careerSupport21(w,t);
 const fixed=forecast.capacity+Math.max(0,t.cash-due20(w,t))*policy.room;
 const total=52*forecast.weekly;
 const pressure=bound20(total/Math.max(1,fixed)-1,-.2,1.3);
 const cost=(pressure*(1+b.finance*(1-b.risk))+(t.cash<0&&!d.backed44?.42:0))*Math.min(4,52*wage(p)/Math.max(1,market)*12);
 const ageCost=Math.max(0,p.age-31)*(.43+profile.youth*.4);
 const duels24=experience24(p),experience=duels24/(duels24+40)*(1-profile.youth)*profile.confidence;
 const roleGap=impact.gain*.48+impact.bench*.16+impact.successor*profile.insight*.26;
 const contribution=need+roleGap+growth+form*.52+Number(specialist)*1.1+
  (p.icon20===t.id?b.tradition*2:0)+u.pro*.6+experience-cost-ageCost;
 // Discontent over minutes is not in itself a refusal. A player can
 // still say no to the proposed role, especially after broken promises.
 const exit=m?.departure42?.status==='open'&&!!m.departure42.noRenew||m?.state===3&&u.loyal<.55||
  levelChoice41(w,t,p,u).leave;
 const retain=contribution>=-1.6&&!exit;
 // A refusal of a normal renewal does not mean the club cannot ask
 // about a conditional exit. Never convert a refusal into consent here.
 const bridge=exit&&contribution>0&&m?.departure42?.sporting&&m.departure42.status==='open'&&
  !t.outside42&&canRelease11(w,t,p)&&!t.playerDue11;
 return {retain,bridge:!!bridge,contribution,exit,starter,pressure,rank,cover,shortage,depth:d.pressure,
  access,successor:impact.successor,anticipated:future?.pressure??d.pressure,insight:profile.insight}
}
function renewPermit11(w,t,p,fee,weekly,deal={},review){
 const delta=weekly-wage(p);
 // A board cap must not bar a saving on an expensive existing contract.
 if(delta>0&&w.owner21?.active!==t.id&&t.policy21?.cap!=null&&52*(modWorldFinance.wagePlan10(w,t).weekly+delta)>t.policy21.cap+1e-7){
  if(review)review.cap=true;
  return {ok:false,reason:'Dit weekloon overschrijdt het salarisbudget van de eigenaar.'};
 }
 const permit=modWorldLicence.permit11(w,t,'renew',fee,52*delta);
 if(!permit.ok)return permit;
 const check=modWorldFinance.commitment42(w,t,p,{...deal,years:deal.years??p.contract,fee,weekly,renew:true,priority:rank17(t,p)<=5});
 if(review)review.plan=check;
 if(!check.ok)return {ok:false,reason:check.reason||'Deze verlenging is niet gedekt door de meerjarenbegroting.'};
 return permit
}
// A board sees the quote, the agent's reaction and any communicated
// counter. Only the player uses his private reservation price.
function response42(w,t,p,q,offer,agent){
 if(!q?.willing||!Number.isFinite(offer)||offer<=0||offer>100000)return {};
 if(offer>=q.minimum)return {agreed:true};
 agent??=agent28(w,t,p);
 if(q.minimum-offer>q.minimum*(.18+.34*agent.patience-.12*agent.firm))return {};
 return {counter:q.weekly};
}
// The club knows its own wage structure, scout report, budget and what
// the agent communicated. Never pass private reservation wages to this step.
function opening42(w,t,report,quote,{urgency=0,premium=0,renew=false,pending41}={}){
 const b=t.board20,skill=.65*b.negotiation+.35*staff20(t).market/100;
 const rating=overall(report),base=w.labour11?.[rating]||modCorePlayers.scale11(rating);
 const peers=t.roster.filter(x=>x.id!==report.id&&!x.loan&&Math.abs(overall(x)-rating)<=4&&x.week17>0);
 const anchor=base*Math.exp(peers.reduce((sum,x)=>sum+Math.log(wage(x)/base17(x)),0)/(peers.length+3));
 const pressure=urgency*(b.ambition+b.risk)*(1.2-.5*skill);
 const gap=Math.tanh(Math.log(anchor/quote));
 const patience=b.patience??.5;
 const caution=b.finance*(.4+skill)*(.5+patience);
 const edge=.32*gap+.17*pressure+.09*b.risk+.06*b.ambition-.18*caution-.085*skill+premium;
 // Matching the quote is an option when the negotiator sees no useful
 // price difference. The board may also overpay to move quickly.
 const wageOffer=Math.abs(edge)<.04*(1-skill+patience)?quote:quote*Math.exp(edge);
 const argument=caution>1&&pressure<.3?'final':gap<-.5&&skill>.6?'alternative':
   rating>t.prestige&&b.ambition>b.finance?'ambition':
   report.age<23&&b.youth>.55?'develop':renew&&b.patience>.55?'security':b.immediate>.55?'role':'package';
 // A low opening is a tactic. Reconsider a counter against the value
 // of this particular job, independently of the size of that first step.
 const impact=modWorldRecruitment.impact42(w,t,report,undefined,pending41);
 const cover=Math.tanh((impact.gain+impact.bench*.28+impact.successor*b.growth)/6);
 const projection=renew?potential12(w,t,report).estimate:report.potential;
 const outlook=Number.isFinite(projection)?Math.tanh((projection-rating)/8)*b.youth:0;
 const judgement=.21*cover+.11*outlook+.08*b.ambition+.06*b.risk-.09*b.finance+
  .13*pressure+premium;
 const localWeight=.25+.42*(1-skill);
 const worth=Math.exp(localWeight*Math.log(anchor/quote)+judgement)*quote;
 // The valuation predates the offer. A normal step must never
 // increase that ceiling or change a decision to match exact terms.
 const ceiling=euros17(Math.max(wageOffer,worth));
 const opening=wageOffer===quote?quote:modCorePlayers.weeklyOffer49(wageOffer,0,ceiling);
 return {opening,argument,ceiling,anchor};
}
// A club can point to the earning opportunities in its *existing* offer
// if they could bridge the difference with the communicated counter.
// Use public scoring history and the club's forecast of official minutes.
// Neither the wage budget nor the player's own valuation changes here.
function discussBonus49(w,t,p,report,q,shortfall,pending41){
 const x=q.options20;
 const history={goals:p.life20?.goals,minutes:p.life20?.min};
 if(!x?.appearance&&!(x?.goal28&&history.goals))return false;
 const R=modWorldRecruitment;
 const path=R.minutes42(w,t,report,q.role,undefined,pending41);
 const years=q.years-Number(q.renew||!path.next);
 const next=path.next?path:years?R.minutes42(w,t,report,q.role,'next',pending41):null;
 const pay=R.exposure49(q,history,path.next?null:path,next,years);
 return pay>0&&pay>=shortfall*payWeeks49(q);
}
function bid42(w,t,p,q,report,options={}){
 if(!q?.willing||!report)return null;
 const contact=options.owner&&modWorldPlayerDialogue.contact49(w,t,p,options.owner);
 if(contact?.next>w.day)return null;
 const plan=opening42(w,t,report,q.weekly,options);
 const opening=plan.opening;
 const reply=response42(w,t,p,q,opening);
 // Straight offers and conversations are available to both negotiators.
 // A club can walk away from a counter instead of automatically meeting it.
 if(reply.agreed)return {...q,weekly:opening,opening42:opening};
 if(!reply.counter)return null;
 if(reply.counter<=plan.ceiling)return {...q,weekly:reply.counter,opening42:opening};
 if(w.finished||t.outside42||!options.owner)return null;
 let argument=plan.argument;
 if(argument==='package'){
  if(!discussBonus49(w,t,p,report,q,reply.counter-plan.ceiling,options.pending41))return null;
  argument='bonus';
 }
 const answer=modWorldPlayerDialogue.consult42(w,t,p,options.owner,q,opening,argument,contact?.phase==='wait');
 if(options.review&&(answer?.phase==='closed'||answer?.phase==='wait')){
  const {id,boss,year,owner,phase}=answer;
  options.review.contact49={id,boss,year,owner,phase,next:phase==='closed'?answer.retry:answer.next};
 }
 if(answer?.phase==='agreed')return {...q,weekly:opening,opening42:opening};
 if(answer?.phase!=='counter'||!answer.counter||argument==='final')return null;
 const x=answer.counter;
 const revised=negotiate20(w,t,p,proposal(w,t,p,employer42(w,options.owner),x.years,x.role),{...q.options20,...x.flags,
  extend:!!x.flags.extend,adjust:!!x.flags.adjust,release:!!x.flags.release});
 if(!revised?.willing||!response42(w,t,p,revised,x.weekly).agreed)return null;
 const guaranteed=x.weekly+weeklySigning49(revised.fee-q.fee,payWeeks49(revised));
 if(guaranteed>plan.ceiling)return null;
 return {...revised,weekly:x.weekly,opening42:opening};
}
// Compare expiry dates on the same calendar. A summer arrival starts
// a season later than an immediate renewal. A borrowed player who goes
// home is not an expiring employment contract of the borrowing club.
// New players negotiate one to four seasons. An incumbent may add one
// or two years to an existing agreement. The financial plan covers the
// current campaign plus five complete future seasons, including options.
const renewalLimit49=6;
function signedToday49(w,t,p){
 const signed=p?.role42;
 return !!signed&&signed.club===t?.id&&signed.year===w.year&&signed.day===w.day;
}
function renewalYears49(p){
 const periods=[1,2,3,4];
 for(const years of [p.contract+1,p.contract+2])if(years>4&&years<=renewalLimit49)periods.push(years);
 return periods;
}
function horizons42(w,t,p,summer=false,decision=null,pending41){
 const b=t.board20,r=overall(p),estimate=decision?potential12(w,t,p).estimate:p.potential;
 const growth=Number.isFinite(estimate)?estimate-r:0;
 const age=p.age+Number(summer);
 const pull=decision?Math.tanh(decision.contribution/6)*b.ambition-decision.pressure*b.finance:0;
 const duration=2+b.patience+b.youth*Math.tanh((25-age)/5)+b.growth*growth/12+
   (b.risk-b.finance)*.72-Math.max(0,age-29)*(.1+.22*b.finance)+pull;
 const ending=new Map();
 function add(years,role){
  const job=target17[role]??.5;
  ending.set(years,(ending.get(years)||0)+job);
 }
 for(const x of t.roster){
  if(x.id===p.id||x.young42||x.coverSlot!=null||modWorldMarket.agreement14(w,x))continue;
  if(x.loan){
   if(x.loan.must28)add(x.loan.agreed17.years+1,x.loan.agreed17.role);
   continue;
  }
  add(x.contract-Number(!!pending41?.has(x)),x.mood17?.role)
 }
 for(const x of modWorldLoans.onLoan22(w,t))if(!x.loan.must28&&x.id!==p.id)add(x.contract,x.loan.homeRole42);
 for(const x of modWorldMarket.summers42(w,t).incoming)add(x.years+1,x.role);
 for(const x of modWorldMarket.commitments14(w,t).incoming)add(x.years+1,x.role);
 const attention=((b.skill??b.negotiation)+b.patience+b.finance)/3;
 const cost=y=>(y-duration)**2+attention*Math.log1p(ending.get(y+Number(summer))||0);
 return (decision&&!summer&&!w.finished?renewalYears49(p):[1,2,3,4]).filter(y=>!decision||summer||w.finished||y>p.contract).sort((a,b)=>cost(a)-cost(b));
}
// Record a sporting promise separately from a release clause. Only a
// real, feasible bid refused by the employer can break that promise.
function declinedStep42(w,seller,p,buyer,fee){
 if(p?.terms20?.step42!==true||p.terms20.stepBroken42||!canRelease11(w,seller,p)||
    !Number.isSafeInteger(fee)||fee<0||!modWorldPrices.stepUp42(w,seller,buyer)||
    fee<modWorldPrices.terms28(w,seller,p,0,buyer).floor)return false;
 const r=relations21.ensure(w,seller,p),u=persona20(p);
 p.terms20.stepBroken42=true;
 log20(w,p,'Afspraak geschonden',seller.id,0,buyer.id);
 // A separately promised acceptance of this very bid has its own
 // verdict. Never count that breach twice.
 const pact=p.mood17?.promise20;
 if(!(pact?.kind==='bid'&&pact.buyer14===buyer.id&&pact.coach===seller.boss20?.id)){
  const loss=8+12*(1-u.patience);
  p.life20.trust=Math.round(bound20(p.life20.trust-loss,0,100));
  r.feel=Math.round(bound20(r.feel-11,0,100));
  r.link=bound20(r.link-5,-18,18);
 }
 relations21.request(w,seller,p,'trust');
 if(controls42(w,seller))modWorldMarket.note(w,p.name+' verliest vertrouwen na het afwijzen van '+buyer.name+'. Je had medewerking aan een stap hoger beloofd.',seller.id);
 return true;
}
function keptStep42(w,seller,buyer,p){
 if(p?.terms20?.step42!==true||p.loan||seller?.outside42||!modWorldPrices.stepUp42(w,seller,buyer))return;
 const event=p.life20?.events?.findLast(e=>e[3]===seller.id&&['Stap hoger afgesproken','Stap hoger gezet'].includes(e[2]));
 if(event?.[2]==='Stap hoger gezet'&&event[5]===buyer.id)return;
 log20(w,p,'Stap hoger gezet',seller.id,0,buyer.id);
}
// The credit quote has already deducted every guaranteed instalment.
// For a decision from cash only, the board still sets these sums aside.
function netRoom44(w,t,weekly,needed){
 const reserved=due20(w,t);
 const room=modWorldFinance.bridgeRoom44(w,t,weekly,needed+reserved);
 return room>t.cash?room:room-reserved;
}
function renewPlan20(w,t,p,decision,pending41,review){
 // Optional test observer. No proposal is repeated for reporting.
 let variant;
 function obstacle(key,reason){
  if(variant){variant.decision=key;if(reason)variant.reason=reason}
  if(review){
   review[key]=(review[key]||0)+1;
   if(reason)review[key+'Reason']=reason;
  }
  return false;
 }
 if(decision.exit&&!decision.bridge||!w.finished&&signedToday49(w,t,p))return;
 if(w.finished)pending41??=new Set();
 const board=t.board20;
 const reserves=Math.max(0,t.cash-due20(w,t));
 const durations=horizons42(w,t,p,false,decision,pending41);
 const role=modWorldRecruitment.minutes42(w,t,p,undefined,undefined,pending41).role,old=p.mood17?.role??role;
 const roles=[role,...(old!==role?[old]:[]),role+1,role-1];
 const alternatives=[];
 function affordable(deal){
  const weekly=deal?.weekly;
  if(!weekly)return obstacle('negotiation');
  if(review){
   const cost=deal.fee+weekly*payWeeks49(deal);
   if(!review.cheapest||cost<review.cheapest.cost)review.cheapest={years:deal.years,role:deal.role,weekly,fee:deal.fee,cost};
  }
  if(variant)Object.assign(variant,{weekly,fee:deal.fee});
  if(deal.fee>reserves){
   if(deal.fee>netRoom44(w,t,weekly-wage(p),deal.fee))return obstacle('signing');
  }
  const extra=Math.max(0,weekly-wage(p))*52;
  if(!decision.starter&&(decision.pressure>.12&&extra>reserves*(.1+.17*board.risk)||
     decision.pressure>.32&&weekly>wageAsk11(w,p)*1.12))return obstacle('policy');
  const audit=variant&&{};
  const permit=renewPermit11(w,t,p,deal.fee,weekly,{...deal,pending41},audit);
  if(variant){
   if(permit.ok)variant.decision='possible';
   if(audit.plan)variant.balances=audit.plan.rows.map(row=>[row.year,row.cash,row.delta]);
  }
  return permit.ok||obstacle('funding',permit.reason);
 }
 for(const years of durations)for(const next of new Set(roles)){
  if(next<0||next>7||Math.abs(role-next)>1&&next!==old)continue;
  if(review?.variants44)review.variants44.push(variant={years,role:next});
  const quote=proposal(w,t,p,t,years,next,undefined,pending41);
  const conditional=decision.bridge&&quote?.stepReview42;
  if(decision.exit&&!conditional){obstacle('exit',quote?.reason);continue}
  const promise=quote?.willing&&modWorldPlayerDialogue.aiPact49(w,t,p,quote);
  const flags={
   ...(promise?{pact49:promise}:{}),
   extend:p.age<23&&t.board20.youth>.6,adjust:t.board20.finance>.5,goal28:p.power>p.aim&&t.board20.immediate>.61,
   title28:t.board20.ambition>.7,promotion:t.division>0&&t.board20.ambition>.58,europe28:t.division===0&&t.board20.europe>.5,
   ...(conditional||p.terms20?.step42?{step42:true}:{}),
   buyout:board.ambition>board.negotiation&&p.age<25,release:board.risk>.55,appearance:board.finance>board.risk&&p.age>=27
  };
  let deal=negotiate20(w,t,p,quote,flags);
  // A step-up clause can reopen a previously refused extension. The
  // buyer considers a personal plan once, only after that obstacle is gone.
  if(deal?.willing&&!quote.willing&&deal.options20?.step42){
   const plan=modWorldPlayerDialogue.aiPact49(w,t,p,deal);
   if(plan)deal=negotiate20(w,t,p,quote,{...flags,pact49:plan});
  }
  if(!deal?.willing){obstacle('refused',deal?.reason);continue}
  if(review)review.offers=(review.offers||0)+1;
  const bid={urgency:Number(p.contract===1&&decision.starter),renew:true,owner:t.id,pending41};
  deal=bid42(w,t,p,deal,p,bid);
  const ok=affordable(deal);
  // An affordable advance can still displace a pay run. Ask the same
  // agent to reprice the same job and clauses without it. A counter can
  // change terms, so check the new agreement and its full cost again.
  if(deal?.fee>0&&(!ok||modWorldFinance.payPressure44(w,t,p,{...deal,renew:true}))){
   const base=deal.years===years&&deal.role===next?quote:proposal(w,t,p,t,deal.years,deal.role,undefined,pending41);
   const revised=negotiate20(w,t,p,base,{...deal.options20,sign28:0});
   if(review?.variants44)review.variants44.push(variant={years:deal.years,role:deal.role,noAdvance:true});
   if(revised?.willing){
    if(review)review.offers=(review.offers||0)+1;
    const other=bid42(w,t,p,revised,p,bid);
    if(affordable(other)&&(!ok||continuity42(w,t,p,decision,other).margin>
                            continuity42(w,t,p,decision,deal).margin))return other;
   }else obstacle('refused',revised?.reason);
  }
  if(ok)return deal;
  if(decision.shortage>0)alternatives.push({quote,conditional});
 }
 // When the usual packages fail and the club needs cover, try a plain
 // contract without an advance or wage rise. The same negotiation
 // reprices the lost bonuses. No access to private wage demands here.
 for(const {quote,conditional} of alternatives){
  if(review?.variants44)review.variants44.push(variant={years:quote.years,role:quote.role,plain:true});
  const flags=conditional||p.terms20?.step42?{step42:true,sign28:0}:{sign28:0};
  const q=negotiate20(w,t,p,quote,flags);
  if(!q?.willing){obstacle('refused',q?.reason);continue}
  const weekly=Math.min(q.weekly,wage(p));
  if(review)review.offers=(review.offers||0)+1;
  if(!response42(w,t,p,q,weekly).agreed){obstacle('negotiation');continue}
  const deal={...q,weekly,opening42:weekly};
  if(affordable(deal))return deal;
 }
}
