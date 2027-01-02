// The first pay period can be a fraction of a week. A new signing from
// the second window also gets the complete seasons after this one, while
// a renewal replaces the incumbent's wage immediately. Keep the calendar
// adjustment separate so a counteroffer can change the number of years.
function payOffset49(w,renew,start=w.day){
 return w.finished?0:Number(!renew&&start>=164)-portion11(w,start);
}
function payWeeks49(q){
 return 52*Math.max(0,Math.max(1,q.years||1)+(q.payOffset49||0));
}
// No weekly equivalent for an already expired, provisional term.
function weeklySigning49(amount,weeks){
 return weeks>0?(amount||0)/weeks:0;
}
// Value all routes in weekly thousands. A guaranteed signing payment,
// optional year and conditional premia have different risk and timing.
function package42(t,p,d){
 const u=persona20(p),x=d.options20||{};
 const share=d.share42??target17[d.role]??0;
 const exposure=d.games42??14;
 const games=exposure*bound20(share*1.25);
 const finishRate=(p.life20?.goals||0)/((p.life20?.min||0)/90+5);
 const rank=t.ledger?.merit||0,prospect=(1+Math.tanh((d.stage42??0)/10))*.5;
 const chance=prospect*(rank>0?.5:.25);
 const uncertain=games*(x.appearance||0)+exposure*share*finishRate*(x.goal28||0)+
  chance*((x.title28||0)+(t.division===0?x.europe28||0:x.promotion||0));
 const discount=(.5+.5*u.risk)/(1+u.security);
 const bonus=uncertain*discount/52;
 const guarantee=weeklySigning49(d.fee,payWeeks49(d));
 const extras=guarantee+bonus;
 // A salary concession for opportunities is already in the quote. Compare
 // offers by their surplus over the player's valuation, never add minutes again.
 // A pre-contract can raise the asking price for an extension. Once
 // both packages qualify, don't charge that premium to the incumbent
 // a second time when the player chooses between those same offers.
 const value=(d.weekly+extras)/Math.max(.001,d.comparisonReference42??d.reference42??base17(p));
 // Personal plans may distinguish already acceptable jobs. They cannot
 // replace money, alter the wage floor or waive any sporting condition.
 const plan=x.pact49?modWorldPlayerDialogue.judge49(t,p,d,x.pact49).value:0;
 return {bonus,guarantee,extras,score:Math.log(Math.max(.0001,value))*(4+4*u.money)+plan};
}
function liveInterest42(w,t,p){
 const visits=w.follow28?.[p.id]||{};
 return Object.keys(visits).filter(k=>{
  if(k===t.id||!(visits[k]>=w.day))return false;
  const club=employer42(w,k);
  return !!club&&!modWorldLicence.banned(club,w.year)&&club.licence?.action!=='bankrupt';
 });
}
// Even a player content with his sporting level can be willing to
// wait for a better contract. A lead carries no guaranteed extra pay.
function comparison42(u){
 return u.ambition+(1-u.ambition)*u.money*u.risk;
}
// The agent can advise comparing terms before there is a second bid.
// For a simultaneous batch there is no privileged first proposal. Its
// shared clock uses the set of contacts; rank individual packages later.
function freeReview42(w,t,p,deal,contacts,together,u=persona20(p)){
 const base=u.ambition+comparison42(u)*contacts;
 const old=p.prior20;
 if(!old)return base;
 const search=Math.log1p(searchYears41(w,p));
 const urgency=search*(u.security+u.money)*(1-u.patience);
 if(together||!(deal?.weekly>0))return base/(1+urgency);
 const pay=deal.weekly+package42(t,p,deal).extras;
 const loss=old.wage>0?Math.max(0,Math.log(old.wage/pay)):0;
 const stage=marketLevel42(w,t);
 // Opening free agents have a named last club but no invented minutes.
 // Never infer its historical level after a promotion or relegation.
 const first=old.year===0&&w.year===1&&w.teams[old.club];
 const target=old.level42??old.played42??(first?marketLevel42(w,first):undefined);
 const drop=Number.isFinite(target)&&Number.isFinite(stage)?Math.max(0,target-stage):0;
 const credibility=deal.credibility42??1;
 const role=target17[deal.role]??0;
 const access=Math.min(role,deal.access42??deal.share42??role)*credibility;
 const minutes=Number.isFinite(old.share42)?old.share42-access:role-access;
 const cost=u.money*loss+u.ambition*Math.tanh(drop/10)+u.minutes*minutes;
 // A long spell without income can erode readiness to wait. A higher
 // wage alone cannot turn a failed sporting test into a viable offer.
 return (base+Math.max(0,cost)*(1+u.pro))/(1+urgency);
}
function agent28(w,t,p,league,europe,u=persona20(p),alone=false){
 const source=employer42(w,p.mood17?.club);
 league??=league41(w,t,p,source,u);
 europe??=europe41(w,t,p,source,nextSeason41(w,t,source),false,u);
 const interest=liveInterest42(w,t,p);
 const other=modWorldIncoming.both42(w).filter(o=>{
  if(o.id!==p.id||o.buyer===t.id||!o.deal17)return false;
  const club=w.teams[o.buyer],x=o.deal17,owner=w.teams[o.owner];
  return !!club&&!club.insolvent22&&canRelease11(w,owner,p)&&!linked21(w,club.id,o.owner)&&
    modWorldLoans.availablePlaces(w,club)>0&&withinOwner21(club,o.price,x.weekly,w)&&
    modWorldMarket.permitBid11(w,club,o.price,x.fee,x.weekly,false,false,x.options20?.split?Math.floor(o.price/2):0).ok;
 });
 const peers=alone?[]:other.map(o=>o.deal17.weekly);
 // A conditional enquiry about an expiring player is not a job offer.
 // Count live international contracts on the same footing as domestic
 // alternatives. Ignore loans, withdrawn authorizations and lost funds.
 if(!alone&&source)for(const o of w.crossBids42||[]){
  if(o.id!==p.id||o.to===t.id||o.from!==source.id||o.loan||!o.authorized||o.year!==w.year||o.due<w.day)continue;
  const buyer=employer42(w,o.to);
  if(!buyer||buyer.insolvent22||!canRelease11(w,source,p)||!modWorldMarket.windowOpen(w)||w.finished||
     !buyer.outside42&&modWorldLoans.availablePlaces(w,buyer)<=0)continue;
  const fee=o.fee+o.sign;
  if(buyer.outside42?!modWorldAbroad.canHire42(w,buyer,{fee:o.sign,weekly:o.weekly,years:o.years},o.fee):
   !modWorldMarket.permitBid11(w,buyer,o.fee,o.sign,o.weekly).ok||!withinOwner21(buyer,o.fee,o.weekly,w)||
   !modWorldFinance.commitment42(w,buyer,p,{fee,weekly:o.weekly,years:o.years}).ok)continue;
  peers.push(o.weekly);
 }
 if(!alone&&(w.tenders28?.length||w.offers?.length||w.otherBids14?.offers?.length||w.teams[w.owner21?.active]?.offers22?.length))
  peers.push(...modWorldMarket.alternatives42(w,p,t));
 // Keep other live offers in both valuations. The current pre-contract
 // round only changes the agent's demands in a renewal negotiation.
 let outsideRound;
 if(!alone&&source===t&&p.contract===1)for(const o of w.preBids42||[]){
  if(o.id!==p.id||o.from!==source.id||o.year!==w.year||o.due<w.day||linked21(w,o.from,o.to))continue;
  const buyer=employer42(w,o.to);
  if(!buyer||buyer.insolvent22||modWorldMarket.preFunds42(w,buyer,p,{weekly:o.weekly,fee:o.sign,years:o.years}).reason)continue;
  outsideRound??={offers:peers.length,alternative:Math.max(0,...peers)};
  peers.push(o.weekly);
 }
 const priority=europe.reason?'deelname aan de Champions League':league.hard?'een hoger competitieniveau':
  [[europe.preference,'deelname aan de Champions League'],[league.preference,'een hoger competitieniveau'],
   [u.money,'loon en tekengeld'],[u.minutes,'een geloofwaardige rol'],[u.ambition,'sportieve groei'],[u.security,'contractzekerheid'],[u.home,'een vertrouwde omgeving']].sort((a,b)=>b[0]-a[0])[0][1];
 return {interest,offers:peers.length,alternative:Math.max(0,...peers),priority,outsideRound,
  patience:u.patience*.64+u.security*.2+u.pro*.16,firm:u.money*.42+u.ambition*.32+u.security*.26};
}
function proposal(w,t,p,source,years=3,role,purpose,pending41){
 const expiry=purpose==='expiry';
 const path=modWorldRecruitment.minutes42(w,t,p,role,purpose==='loan'?'now':purpose==='option'||expiry?'next':purpose==='academy'&&!w.finished&&w.day<164?'now':undefined,pending41,
  purpose==='loan'&&p.contract===1?modWorldLoans.halfLoanEnd42(w):undefined);
 role??=path.role;
 if(!(source===t&&!w.finished&&!purpose?renewalYears49(p):[1,2,3,4]).includes(years)||!Number.isInteger(role)||!roles17[role])return null;
 const u=persona20(p),wait=source?0:searchYears41(w,p);
 const europe=europe41(w,t,p,source,offerSeason49(w,t,source,purpose)>w.year,purpose==='loan',u),league=league41(w,t,p,source,u,wait);
 const access=prospect42(w,t,p,path,u,pending41);
 const a=outlook(w,t,p,source,wait,league,europe,purpose,u,access),m=p.mood17,up=role-path.role;
 const academy=purpose==='academy';
 let reason=a.reason;
 if(role<=1&&p.age>22)reason='Een jeugdrol past niet meer bij zijn leeftijd.';
 const others=t.roster.filter(x=>x.id!==p.id&&!x.young42);
 if(role>=4&&up>0&&path.credibility<.26+.26*u.minutes-.15*u.risk)reason='Hij ziet te veel concurrentie voor de beloofde rol.';
 if(path.role-role>=3&&p.age<32&&!(role===0&&p.age<=20&&path.role===3)&&a.diff>-7)reason='Hij verwacht een grotere rol in de selectie.';
 if(a.renew&&m?.state>=2&&role<m.role&&a.loyal<.68)reason='Hij accepteert geen kleinere rol na de gemiste speeltijd.';
 if(a.renew&&m?.raise&&role<=m.role&&u.ambition>.55)reason='Hij verwacht na zijn prestaties een grotere rol.';
 const base=wageAsk11(w,p),drive=u.money,current=wage(p);
 const initial=!academy&&source&&source!==t&&!a.need?modWorldPrices.recent28(w,source,p):0;
 if(initial&&role<=m?.role&&initial*(u.loyal+u.security)>u.ambition+u.risk&&t.prestige<=source.prestige)reason='Hij wil eerst zijn kans bij zijn nieuwe club afwachten.';
 const agent=agent28(w,t,p,league,europe,u,purpose==='standalone');
 const proof=p.market28?p.market28[0]/(10+p.market28[1]):0;
 const band=Math.round(overall(p)/5);
 const [supply,available]=w.labour42?.pool?.[band]||[0,0];
 const scarcity=supply?.075*Math.log((supply+4)/(available+4)):0;
 const similar=w.labour42?.jobs?.[band+'/'+Math.floor(role/2)]||0;
 const nearby=others.filter(x=>x.week17>0&&Math.abs(overall(x)-overall(p))<=4&&!x.loan&&Math.abs((x.mood17?.role??3)-role)<=1);
 const local=nearby.length?mean17(nearby.map(x=>Math.log(wage(x)/base17(x)))):0;
 const peers=.29*Math.tanh(similar)+.16*Math.tanh(local);
 const interest=Math.log1p(agent.interest.length),interestWeight=comparison42(u);
 // The value of waiting falls while a search is fruitless. A long
 // spell out of work stops being an unqualified discount as soon as
 // there is a concrete alternative. Leads alone give less bargaining power.
 const search=Math.log1p(wait)*(.16+.27*(1-agent.patience)+.09*u.minutes);
 const physical=.11*Math.tanh(Math.max(0,(p.injuredUntil||0)-w.day)/35);
 const late=Math.max(0,p.age-29);
 // A future employer negotiates against the actual wage. No part of
 // the old contract is guaranteed past its expiry (source is null).
 const last=academy?0:source||expiry?current:p.prior20?.wage||0;
 // An old wage informs the conversation, but a former reserve negotiating
 // for a leading role is valued on present ability and evidence.
 const history=last?.08*Math.tanh(Math.log(last/base))/(1+Math.abs(role-(m?.role??role))):0;
 // An incumbent can keep the guaranteed wage for the remaining term.
 // Compare packages over that same period. Near expiry the fallback is
 // weaker. The existing contract is untouched until a signature.
 // A live extension replaces the old wage today. Both terms include
 // the current season, even on a partial pay week. Once books close
 // a new deal starts next season with its full term still to run.
 const elapsed=a.renew?(w.finished?1:portion11(w)):0;
 const oldRemaining=a.renew?Math.max(0,p.contract-elapsed):0;
 // A pre-contract starts after the books close. An ordinary deferred
 // purchase already starts on day 164. A loan has no new employment
 // contract and its separate purchase option includes the signing fee.
 const future=expiry||purpose==='option'||purpose==='loan';
 const start=!future&&nextSeason41(w,t,source,purpose)?164:w.day;
 const offset=future?0:payOffset49(w,a.renew,start);
 const newRemaining=years+offset;
 const weeks=52*newRemaining;
 const certainty=oldRemaining*(.35+.65*u.security);
 const experience=Math.log1p((p.life20?.min||0)/900);
 const achievement=.045*Math.tanh(experience/2)*u.ambition+.08*Math.tanh((p.caps15||0)/15)*u.money;
 const trust=a.renew&&m?Math.tanh((50-relations21.bond(t,p))/24)*u.security*.065:0;
 const status=role>=6?.045*u.fight*(role-5)*path.credibility:0;
 const responsibility=.024*(role-4);
 // A starting role in one remaining game does not offer a whole
 // season of work. Compare to the league dates still on the market.
 // Never infer extra fixtures from a future admission or a cup run.
 const opportunity=(.5-access)*.22*u.minutes;
 const attachment=academy&&t===source?-.095*u.loyal:a.renew?-.05*u.loyal:
  (a.settled?.10+a.loyal*.21:0)+initial*(u.loyal+1-u.adapt)*.19;
 const term=(years-2)*(.034*u.ambition*Math.tanh((26-p.age)/5)-.044*u.security);
 const health=physical+late*(.008+.01*u.security);
 const support=academy?talent29.staff(t).education*u.pro*.13:0;
 const locked=source&&!a.renew&&!academy?bound20((p.contract-portion11(w))/years):0;
 const guarantee=Math.max(locked*current*(.45*u.security+.55*drive),
  a.renew&&newRemaining>0?last*oldRemaining/newRemaining*(.55+.45*u.security):0);
 const months=academy?.5+drive*2+u.ambition:source?(a.renew?1.7:.6):Math.max(0,drive*12+u.risk*3+Math.max(0,a.diff)*.45-Math.max(0,p.age-28)*.55);
 function price({offers,alternative},diff){
  const pressure=limit17(diff*.012,-.11,.26);
  const demand=.026*interestWeight*interest+.095*Math.log1p(offers);
  const unemployment=Math.tanh(search)/(1+offers+interest*interestWeight);
  const market=base*Math.exp(scarcity+peers+proof*.86+(p.life20?.form||0)*.021+demand+
     responsibility+history+.17*(drive-.45)-health-unemployment);
  const target=market*Math.exp(opportunity+term+attachment+pressure-status-support+achievement+trust);
  let quote=target+(certainty>0?Math.max(0,last-target)*certainty/(certainty+newRemaining):0);
  // Compare with the last actual salary in a comparable role. A path
  // from the bench to the side can offset a cut in fixed pay.
  if(!source&&!academy&&last>target&&p.prior20?.share42>0){
   const share=p.prior20.share42;
   const gain=u.minutes*Math.max(0,access-share);
   const weight=u.money*u.patience*share/(1+gain+wait+years*u.security);
   quote*=Math.exp(weight*Math.tanh(Math.log(last/target)));
  }
  const rival=alternative*(.52+.44*drive);
  const minimum=euros17(Math.max(quote*(.83+.14*agent.firm),guarantee,rival));
  // The reservation price remains private and precise. Only the
  // amount communicated to the club follows the usual wage steps.
  const weekly=modCorePlayers.weeklyOffer49(quote,minimum);
  const fee=Math.round(weekly*(months+(years-1)*.7+drive*.6));
  return {minimum,weekly,fee,reference42:weekly+weeklySigning49(fee,weeks)};
 }
 const terms=price(agent,a.diff);
 if(a.renew&&agent.outsideRound){
  // An approach can also increase career pressure. Keep its effects on
  // willingness and wages above. The comparison alone uses the same
  // circumstances without the competing bids currently being ranked.
  const context={...w,preBids42:w.preBids42.filter(o=>o.id!==p.id)};
  const baseline=outlook(context,t,p,source,wait,league,europe,purpose,u,access);
  const own=price(agent.outsideRound,baseline.diff);
  terms.comparisonReference42=own.reference42;
  terms.comparisonWeekly42=own.weekly;
  terms.comparisonFee42=own.fee;
 }
 const {weekly}=terms;
 const sporting=europe.reason||league.reason;
 const weighing49=!sporting&&a.renew&&agent.offers&&agent.alternative>weekly&&agent.patience*u.ambition>u.loyal&&role<=m?.role&&w.day<end16(w);
 if(weighing49)reason='Zijn zaakwaarnemer wil eerst het andere aanbod bespreken.';
 if(sporting)reason=a.reason;
 // The player can still accept work which ends this season. A binding
 // transfer for next year and a renewal require an intention to continue.
 // The clubs hear the answer, never the underlying private assessment.
 const continues=years>1||purpose==='option'||w.finished||w.day>=164||nextSeason41(w,t,source,purpose);
 if((!reason||a.stepReview42)&&!academy&&purpose!=='loan'&&continues&&retirement42(w,p,true,u).stop)
  reason='Hij overweegt na dit seizoen te stoppen en wil nu niet voor volgend seizoen tekenen.';
 else if(weighing49)a.weighing49=true;
 if(a.stepReview42&&(reason!==a.reason||years<=p.contract))delete a.stepReview42;
 return {...a,role,years,...terms,reason,willing:!reason,
  ...(offset?{payOffset49:offset}:{}),
  share42:path.share,games42:path.games,credibility42:path.credibility,access42:access,
  stage42:(modCorePlayers.quality(t)??overall(p))-(marketLevel42(w,t)??overall(p)),
  ...(sporting?{sporting41:europe.hard||league.hard?'refused':'pending'}:{})};
}
