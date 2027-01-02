// world/recruitment.js
const modWorldRecruitment=(()=>{
const {banned}=modWorldLicence;
const {overall,quality,wage,value}=modCorePlayers;
const {askingPrice}=modWorldPrices;
const {recordDeal}=modWorldDeals;
const {LEAGUE}=modDataNations;
const traits=['power','aim','mass','stamina'];
// A lead can be ranked using public match history, employer, contract and
// opportunity only. This stage never reads skills, potential or asking pay.
function signal42(w,p,seller){
 const source=id=>w.teams[id]||modWorldAbroad.employer42(w,id);
 const origin=seller||source(p.prior20?.club)||source(p.school29?.[0]);
 const stage=origin?w.strength[origin.country]?.[origin.division]:null;
 const level=origin?.market42??origin?.rep20?.sport??stage;
 const games=(p.life20?.min||0)/90,goals=p.life20?.goals||0;
 const use=p.mood17?.recent||[],proof=p.market28;
 // The last public season survives the end of a contract, including
 // appearances in non-playable leagues. The former salary stays private.
 const season=!seller&&p.prior20&&p.development?.findLast(z=>z.year===p.prior20.year);
 const standing=season?Math.min(1,((season.minutes||0)+(season.outside42||0))/(90*modWorldCompetitions.leagueDays.length)):
  // Without appearances, the contract role promised by another club
  // is private. Use the same weak prior as for an unknown role.
  use.length?use.reduce((s,n)=>s+n,0)/use.length:.4;
 const form=proof?proof[0]/(2+proof[1]):0;
 // An unemployed player with no recorded club can still be introduced
 // by an agent. The short public biography gives a weak signal only.
 return Math.max(1,Math.min(99,(level??stage??50)+
  (standing-.5)*11+Math.min(3,goals/(5+games)*4)+form*18));
}
// Recognition of our own former employees and loan players is separate
// from knowing their present ability, availability or demands. Only
// completed moves use both club fields. With an ordinary contract the
// last field may be the role, a reason or another piece of private text.
const moveClubs49=new Set(['Transfer','Verkoop','Aankoop','Concurrerend bod','Koopoptie',
 'Huur','Verhuur','Terug na huur','Einde huur']);
const contractClub49=new Set(['Doorstart','Contract','Jeugdcontract','Verlenging','Transfervrij',
 'Voorcontract uitgevoerd','Einde contract','Contract afgelopen','Contract ontbonden']);
function formerClub49(w,t,p){
 const years=p.life20?.years,events=p.life20?.events,usage=p.usage14?.rows;
 if(!t?.id||!years?.length&&!events?.length&&!usage?.length)return false;
 // Look up only the candidate we were already considering. A search
 // can compare him at several clubs. Discard its index with that search
 // and refresh after a new line in any of the three player records.
 const index=scan14?.w===w?(scan14.former49??=new WeakMap()):null;
 const old=index?.get(p);
 if(old&&old.year===w.year&&old.day===w.day&&old.years===years&&old.events===events&&old.usage===usage&&
    old.sessions===years?.length&&old.entries===events?.length&&old.lines===usage?.length)return old.ids.has(t.id);
 const ids=new Set();
 const past=r=>Array.isArray(r)&&Number.isSafeInteger(r[0])&&r[0]>0&&r[0]<=w.year;
 if(Array.isArray(years))for(const r of years)if(past(r))ids.add(r[1]);
 if(Array.isArray(usage))for(const r of usage)if(past(r)&&r[2]==='*')ids.add(r[1]);
 if(Array.isArray(events))for(const r of events){
  if(!past(r)||!Number.isSafeInteger(r[1])||r[1]<0||r[0]===w.year&&r[1]>w.day)continue;
  if(moveClubs49.has(r[2])){ids.add(r[3]);ids.add(r[5])}
  else if(contractClub49.has(r[2]))ids.add(r[3]);
 }
 index?.set(p,{year:w.year,day:w.day,years,events,usage,sessions:years?.length,entries:events?.length,lines:usage?.length,ids});
 return ids.has(t.id)
}
function known42(w,t,p,seller,includeWatchlist=true){
 if(!modWorldDeals.validOffice49(w))return false;
 if(t===seller||!seller||talent29.prior(w,t,p)>0||t.search28?.[p.id]||p.available20===w.year||
    modWorldPrices.publicAsk42(w,seller,p,t)!=null||(p.mood17?.state===3||p.mood17?.request==='Transfer')||w.follow28?.[p.id]?.[t.id]>=w.day)return true;
 if(modWorldDeals.controls42(w,t)){
  const desk=modWorldDeals.office42(w,t)||modWorldDeals.world42(w);
  if((includeWatchlist&&desk.watchlist?.some(x=>x.id===p.id))||modWorldMarket.survey21(desk,p).latest)return true;
 }
 const access=modWorldFacilities.edge(t,'scouting')||0;
 const local=t.country===seller.country;
 const media=(p.market28?.[1]||0)+Math.min(10,(p.life20?.min||0)/450)+(p.caps15||0);
 const contacts=(local?.42:.04)+Math.min(.17,Math.max(0,modWorldPrices.tradeHistory49(w,t,seller)))+access*.043;
 const visibility=media/(media+8)*(.44+Math.max(0,p.market28?.[0]||0)*.15);
 const link=(modCoreRandom.hash([w.seed,t.id,p.id,w.year,Math.floor(w.day/28),'bereik'].join('/'))>>>0)/4294967296;
 return link<contacts+visibility||formerClub49(w,t,p)
}
function observation42(w,buyer,p,staff=modWorldDeals.staff20(buyer)){
 const human=modWorldDeals.controls42(w,buyer);
 const confidence=human?modWorldMarket.scouting20(modWorldDeals.office42(w,buyer)||modWorldDeals.world42(w),p):Math.min(97,modWorldMarket.scoutingBase49(buyer,staff.market).total+talent29.prior(w,buyer,p));
 const scope={seed:w.seed,club:buyer.id,observer14:buyer.boss20?.id};
 const {power,aim,mass,stamina}=modWorldMarket.estimates38(scope,p,confidence);
 const measured={id:p.id,name:p.name,age:p.age,nat:p.nat,contract:p.contract,confidence,power,aim,mass,stamina};
 measured.profile=modCorePlayers.shape24(measured);
 return measured
}
function report9(w,buyer,p,staff=modWorldDeals.staff20(buyer),loan=false){
 const measured=observation42(w,buyer,p,staff),r=overall(measured);
 measured.fit=Math.min(100,Math.round((p.fit??100)/5)*5);
 if(p.suspended20>w.day)measured.suspended20=p.suspended20;
 if(p.injuredUntil>w.day)measured.injuredUntil=w.day+modWorldTraining.health21.interval14(buyer,p,w.day).estimate;
 measured.potential=loan?r:modWorldDeals.potential12(w,buyer,p,staff,measured).estimate;
 // Indicative market wage. A personal demand becomes known on contact.
 measured.week17=modCorePlayers.scale11(r);
 measured.margin49=modWorldMarket.margin49(p,measured.confidence);
 return measured
}
function extras29(t,p,d){return modWorldDeals.package42(t,p,d).extras}
function preference9(buyer,best){return modWorldDeals.package42(buyer,best.p,best.deal).score}
function preferSale9(w,offer){
 const {seller,p,fee,deal}=offer.best;
 const pos=modWorldPrices.position(w,seller,p),lack=seller.cash<0&&!pos.depth.backed44;
 return (pos.listed?3:0)+(pos.surplus?1:0)+(p.contract<=1?1:0)+((p.mood17?.state===3||p.mood17?.request==='Transfer')?1:0)-
  (pos.starter?2:0)-(pos.talent?seller.board20.youth:0)+
  Math.log1p(fee*(deal.options20.split?.5:1)/Math.max(1,value(p)))*(lack?2:1);
}
// Match offers before booking anything. A seller can authorise only as many
// departures as its current depth permits. If a sale or a player becomes
// unavailable the rejected club can continue down its actual shortlist.
function matchOffers9(w,desks,refused){
 const a=w.globe20.activity,proposals=new Map(),sales=new Map();
 // Simultaneous offers use a stable, seeded draw independent of object
 // enumeration. A second round uses actual financial changes only.
 const tie=t=>modCoreRandom.hash([w.seed,w.year,w.day,t.id,'biedronde'].join('/'));
 desks=desks.slice().sort((a,b)=>tie(a.buyer)-tie(b.buyer));
 for(let i=0;i<desks.length;i++){
  const desk=desks[i],{buyer,choices}=desk,best=choices.shift();
  if(!best)continue;
  const backup=!!desk.lost;desk.lost=true;
  if(best.pre42||best.seller?.outside42){
   const answer=best.pre42?modWorldMarket.preBid42(w,buyer,best.seller,best.p,best.bid):
    modWorldAbroad.submit42(w,buyer,best.seller,best.p,best.bid);
   if(answer.reason)desks.push(desk);
   continue;
  }
  const old=proposals.get(best.p.id);
  // Keep the actual alternatives. A club cannot read the terms of
  // a competitor or rebid against its exact wage on the same pass.
  const score=preference9(buyer,best);
  const offer={best,buyer,score,desk,backup,others:[]};
  if(old){
   a.competition=(a.competition||0)+1;
   if(old.score>score||old.score===score&&modWorldMarket.tie42(w,best.p,old.buyer,buyer)){
    old.others.push(offer);continue
   }
   offer.others=[old,...old.others];old.others=[];
  }
  proposals.set(best.p.id,offer);
  const seller=best.seller;
  if(!seller)continue;
  if(!sales.has(seller))sales.set(seller,new Map());
  const slots=sales.get(seller);slots.set(best.p.id,offer);
  if(modWorldDeals.combinedSale42(w,seller,best.p,slots))continue;
  const rejected=[...slots.values()].filter(o=>o.best.fee<modWorldPrices.clause28(o.best.p)).sort((u,v)=>preferSale9(w,u)-preferSale9(w,v))[0];
  if(rejected.best.p.terms20?.step42===true)refused?.push(rejected);
  slots.delete(rejected.best.p.id);proposals.delete(rejected.best.p.id);desks.push(rejected.desk,...rejected.others.map(x=>x.desk));
  a.depthRefusal=(a.depthRefusal||0)+1;
 }
 return proposals;
}
// The manager has preferences and an imperfect reading of risk. Nothing here
// rolls a mistake, changes a fixture, signs a player or edits their attributes.
const unit14=x=>Math.max(0,Math.min(1,x));
function plans14(w,t){
 const b=t.board20||{},culture=t.culture20||{},s=modWorldDeals.staff20(t);
 const c=modCoreStrategy.traits22(t.boss20||{id:t.formSeed??t.id},t.style);
 const insight=(s.management*.29+s.market*.28+s.finance*.27+s.adapt*.16)/100;
 const pressure=unit14((50-(t.support20??50))/50+Math.max(0,t.change20||0)*.35);
 const record=t.boss20?.record22?.slice(-3)||[];
 // Credible recent performances, including at a former club, affect
 // a manager's confidence. A caretaker does not inherit these results.
 const results=record.reduce((a,x)=>a+(x.w||0)-(x.l||0),0);
 const games=record.reduce((a,x)=>a+(x.w||0)+(x.l||0)+(x.d||0),0);
 const confidence=unit14((c.stubborn+c.ambition-c.security+100)/300+results/(games+6)*.25);
 const risk=unit14(.54*c.risk/100+.23*(b.risk??.5)+.1*(culture.risk??.5)+.13*confidence+
   (c.pressure/100-.5)*pressure*(1-insight));
 const rotation=unit14(.53*(1-c.stubborn/100)+.19*c.discipline/100+.16*(1-risk)+.12*s.management/100+(t.policy21?.rest||0));
 const youth=unit14(.37*(culture.youth??.5)+.30*(b.youth??.5)+.10*s.youth/100+.16*c.academy/100+.07*(1-c.experienced/100));
 const ambition=unit14(.4*(b.ambition??.5)+.4*c.ambition/100+.2*(b.immediate??.5)+.25*pressure);
 const finance=unit14(.53*(b.finance??.5)+.14*c.security/100+.15*c.thrift/100+.18*(1-risk));
 return {risk,rotation,insight,youth,ambition,finance,confidence,pressure};
}
// Forecast only the registered field as it stands. A new admission or
// relegation changes the next assessment, never the existing fixtures.
function waitDates42(w,t){
 if(w.custom||!w.teams||t.pending22||t.insolvent22||t.withdrawn22===w.year)return [];
 const cache=scan14?.w.teams===w.teams?(scan14.wait42??=new Map()):null;
 let byClub=cache?.get(t.country);
 if(!byClub){
  const field=Object.values(w.teams).filter(x=>x.country===t.country&&!x.pending22&&!x.insolvent22&&x.withdrawn22!==w.year);
  const ids=field.filter(x=>x.division===4).map(x=>x.id);
  const {days,lists}=modWorldCompetitions.waitRounds42(ids,field.length,w.year+1);
  byClub=new Map(ids.map(id=>[id,ids.length===2?days:[]]));
  lists.forEach((list,k)=>{
   for(const [h,a] of list){byClub.get(h).push(days[k]);byClub.get(a).push(days[k])}
  });
  cache?.set(t.country,byClub);
 }
 return byClub.get(t.id)||[];
}
function calendar14(w,t,next=w.finished||!w.custom&&w.day>=164,entry=[]){
 const dates=entry.slice();
 let practice49;
 let europe=!!w.entries?.some(g=>g.includes(t.id)),cup=false,playoff=false;
 if(next){
  // Annual contracting precedes the new draw. Use earned tickets and the
  // published competition dates, never unseen opponents or their results.
  const tiers=w.pyramid?.[t.country];
  // The actual post-licence field can include a place released by
  // another country. Use the local preview only before that ruling.
  if(w.nextEntries41)europe=w.nextEntries41.some(g=>g.includes(t.id));
  else if(tiers&&w.co&&w.winners){
   const K=modWorldCompetitions,rank=K.ranking(w).findIndex(x=>x.country===t.country);
   const {order,cup:winner}=K.europeanCandidates44(w,t.country,K.europeanOrder44(tiers),w.winners[t.country]);
   if(rank>=0)europe=K.tickets(order,rank,winner).some(g=>g.includes(t.id));
  }
  if(t.division<4)dates.push(...modWorldCompetitions.leagueDays.map((d,i)=>t.division?({2:41,5:70,8:96}[i]??d):d));
  else dates.push(...waitDates42(w,t));
  if(europe)dates.push(...modWorldCompetitions.euDays.slice(0,3));
  cup=true;
 }else{
  let entered=false;
  for(const f of fixtures14(w,t)){
   if(f.h!==t.id&&f.a!==t.id)continue;
   if(f.type==='cup'){entered=true;cup=!f.sc||f.winner===t.id&&f.stage<5}
   if(f.sc||f.day<w.day||f.withdrawn22)continue;
   if(f.type==='friendly'&&entry.some(d=>modWorldCompetitions.friendlyClash(d,f.day)))continue;
   if(f.type==='friendly')(practice49??=new Set()).add(f.day);
   dates.push(f.day);
   if(f.type==='playoff'||f.type==='decider')playoff=true;
  }
  if(!entered&&!w.custom&&w.day<=modWorldCompetitions.cupDays[0])cup=true;
 }
 dates.sort((a,b)=>a-b);
 // A normal recovery week is seven calendar days, not season length / 52.
 let workload=0,peak=0,close=0;
 for(let i=1;i<dates.length;i++){
  const gap=dates[i]-dates[i-1],squeeze=Math.max(0,1-gap/7);
  close=close*Math.exp(-gap/7)+squeeze;
  peak=Math.max(peak,close);workload+=squeeze;
 }
 return {dates,workload,peak,europe,cup,playoff,next,practice49};
}
// A coach can trust the midpoint, hedge against a slower return or count
// on an early recovery. The injury record never changes because of this view.
function medical14(t,p,today,plan){
 if(!(p.injuredUntil>today))return 0;
 const {low,estimate,high}=modWorldTraining.health21.interval14(t,p,today);
 const bias=(1-plan.risk-plan.confidence)*(1-plan.insight);
 return estimate+bias*(bias>0?high-estimate:estimate-low);
}
// Projection for the next registration or opening of the new season.
// No contract offer is counted as a recruit. The likelihood of keeping
// an expiring player depends on the known role, plans and financial room.
// A manager can act on any day. The time spent searching depends on
// scouting capacity, pressure, viable depth and the nearest deadline.
// Independent streams avoid moving every club on one calendar tick.
// A search always has to pass valuation, player and finance checks.
// Authority to set tactics never grants permission to sign players.
function mandate14(w,t){
 return !modWorldDeals.controls42(w,t);
}
// The owner view exposes its own list as w.offers, while otherBids14
// refers back to the employer. Evaluate each desk once in either view.
function deskOffers42(w){
 const current=w.offers||[],other=w.otherBids14?.offers,owner=w.teams?.[w.owner21?.active]?.offers22;
 let all=current;
 if(other?.length&&other!==current)all=all.concat(other);
 if(owner?.length&&owner!==current&&owner!==other)all=all.concat(owner);
 return all;
}
function pendingLoss28(w,t){
 return deskOffers42(w).some(o=>o.owner===t.id&&o.state!=='done'&&o.wait20==='Wacht op vervanger'&&o.expires>=w.day)||
  (w.tenders28||[]).some(o=>o.owner===t.id&&o.until>=w.day);
}
// A coach can see an expiring contract, a transfer request and a
// veteran's workload. He cannot know the retirement decision.
function continuityRisk42(p,today){
 if(p.loan?.must28)return 0;
 if(p.loan)return 1;
 const intent=p.exit20||p.mood17?.state===3||p.mood17?.request==='Transfer';
 const strain=Math.max(0,100-(p.fit??100))/100+Math.log1p(modWorldTraining.health21.longHistory49(p,today))*.15;
 const ageing=1/(1+Math.exp((35-p.age)/2.15-strain));
 return 1-(1-ageing)*(p.contract===1?.60:1)*(intent?.35:1);
}
// Five starters and two available substitutes are a staffing objective.
// The registration rule is still five. This check can call a meeting,
// never open a transfer window or commit a single euro.
const matchGroup42=5+2;
// Look at the first fixture after a handover. If the draw is still
// pending, use the next registration. A player already missing from the
// side can leave only once. An injured recruit cannot cover every date.
function likelyFit46(w,t,p,day){
 if(p.suspended20>day||w.nationalCamp?.end>=day&&modWorldInternationalDuty.awayOnDuty(w,p))return false;
 // Incoming reports already carry a medical estimate. Owned players
 // have a chart. Never use a hidden recovery date as a scouting report.
 return expectedReturn49(w,t,p)<=day;
}
function expectedReturn49(w,t,p){
 if(!(p.injuredUntil>w.day))return 0;
 return p.confidence!=null?p.injuredUntil:w.day+modWorldTraining.health21.interval14(t,p,w.day).estimate;
}
function nextFixtureDay(w,t,start,entry=[],player){
 let day=entry.find(d=>d>=start)??Infinity;
 for(const f of fixtures14(w,t)){
  if(f.sc||f.withdrawn22||f.type==='intl'||!Number.isFinite(f.day)||f.day<start||f.h!==t.id&&f.a!==t.id)continue;
  if(f.type==='friendly'&&entry.some(d=>modWorldCompetitions.friendlyClash(d,f.day)))continue;
  if(player&&!likelyFit46(w,t,player,f.day))continue;
  day=Math.min(day,f.day);
 }
 return day;
}
function handover42(w,t,start,omit,departures){
 return coverAt(w,t,nextFixtureDay(w,t,start),omit,departures);
}
function coverAt(w,t,day,omit,departures){
 const summer=!Number.isFinite(day);
 if(summer)day=(epoch16({year:w.year+1})-epoch16(w))/86400000+17;
 const group=roster42(w,t,summer?1:'window',undefined,false,day).players;
 let available=0;
 for(const p of group){
  if(p.id===omit?.id||departures?.has(p.id)||!likelyFit46(w,t,p,day))continue;
  available++;
 }
 return available;
}
// Compare both choices on each announced matchday. Only committed moves,
// medical estimates and known absences count. No assumed new signing.
function fixtureRisk46(w,t,p,departures,from){
 const risk={games:0,first:null};
 if(w.custom||w.finished||t.outside42||!w.fixtures?.length)return risk;
 const start=from??(modWorldMarket.deferred14(w,t.id)?164:w.day);
 for(const f of fixtures14(w,t)){
  const day=f.day;
  if(f.sc||f.withdrawn22||f.type==='intl'||day<start||f.h!==t.id&&f.a!==t.id)continue;
  const group=roster42(w,t,'window',undefined,false,day).players;
  let fit=0,needed=false;
  for(const x of group){
   if(x.id!==p.id&&departures?.has(x.id))continue;
   if(!likelyFit46(w,t,x,day))continue;
   if(x.id===p.id)needed=true;
   else if(++fit>=5)break;
  }
  if(needed&&fit===4){
   risk.games++;risk.first=Math.min(risk.first??day,day);
  }
 }
 return risk;
}
function watchCover42(w,t,currentOnly=false){
 if(w.custom||w.finished||t.outside42)return false;
 let fit=0,likely=0,firm=0;
 for(const p of t.roster){
  if(p.coverSlot!=null||!(p.contract>0)||p.loan?.owner===t.id)continue;
  if(modWorldEmergency.playable(w,t,p))fit++;
  if(p.loan?.must28){likely++;continue}
  if(p.loan||modWorldMarket.agreement14(w,p))continue;
  if(p.contract>1&&!(p.injuredUntil>w.day||p.suspended20>w.day))firm++;
  likely+=1-continuityRisk42(p,w.day);
 }
 if(fit<matchGroup42)return true;
 const book=modWorldMarket.commitments14(w,t);
 if(book.outgoing.length||book.incoming.length){
  const day=nextFixtureDay(w,t,164);
  if((!currentOnly||Number.isFinite(day))&&coverAt(w,t,day)<matchGroup42)return true;
 }
 if(t.roster.some(p=>p.loan?.end42>w.day)){
  const leaving=t.roster.filter(p=>p.loan?.end42>w.day&&modWorldEmergency.playable(w,t,p)).length;
  const back=modWorldLoans.onLoan22(w,t).filter(p=>p.loan.end42>w.day&&!(p.suspended20>p.loan.end42||
    p.injuredUntil>w.day&&w.day+modWorldTraining.health21.interval14(t,p,w.day).estimate>p.loan.end42)).length;
  if(fit-leaving+back<matchGroup42)return true;
 }
 // A loan that ends before the new registration cannot solve a
 // missing place there. Mid-season loans returning earlier do matter.
 if(currentOnly)return false;
 // A likely renewal can support a staffing estimate but cannot be
 // registered. Only open a review; this never orders a transaction.
 if(firm<5&&entryGroup43(w,t,1).length<5)return true;
 if(likely>=matchGroup42)return false;
 const back=modWorldLoans.onLoan22(w,t).filter(p=>p.contract>1&&!p.loan.must28).length;
 return likely+back+book.incoming.length+modWorldMarket.summers42(w,t).incoming.length<matchGroup42;
}
function attention14(w,t,channel,watch=channel==='markt'&&watchCover42(w,t)){
 if(watch)return true;
 const team=t.roster;
 let available=0,departures=Number(pendingLoss28(w,t)),tired=0,planning=0;
 for(const p of team){
  if(modWorldEmergency.playable(w,t,p)){available++;tired+=1-modCorePlayers.capacity12(p.fit)}
  if(!p.loan?.must28&&(p.loan||p.contract===1||p.exit20||(p.mood17?.state===3||p.mood17?.request==='Transfer')))departures++;
  if(channel==='markt'&&p.coverSlot==null)planning+=continuityRisk42(p,w.day)*(modWorldDeals.target17[p.mood17?.role]??.5);
 }
 const plan=plans14(w,t);
 const open=modWorldMarket.windowOpen(w);
 const remaining=w.day<=26?26-w.day:end16(w)-w.day;
 const deadline=open?1/(1+Math.max(0,remaining)):0;
 const entry=w.day<=17?1/(1+17-w.day):0;
 const short=Math.max(0,5-available);
 const depth=5+2*plan.rotation-available+.6*tired+
  departures*plan.insight*(w.day>=164?.62:.12);
 const risk=Math.log1p(Math.exp(Math.min(12,depth)));
 const scan=.012+.056*plan.insight+.027*plan.ambition+.02*(1-plan.confidence);
 const urgency=risk*(.11+.28*plan.insight+deadline*.18+entry*.3)+short*(.45+entry);
 const need=channel==='contract'?departures*(.025+plan.insight*.04)*(1+deadline):
  channel==='jeugd'?plan.youth*.065:0;
 const option=open||channel!=='markt'?1:.45;
 // Head count alone can hide a thin starting five. Assess the cost of
 // replacing lost quality with the next available substitute, and the
 // value of comparing alternatives for the least well covered places.
 // This only affects when the staff look, never whom they can sign.
 let comparison=0;
 if(channel==='markt'&&open&&available>=5){
  const ranked=rank42(t,team.filter(p=>p.coverSlot==null&&modWorldEmergency.playable(w,t,p)));
  if(ranked.length>=5){
   const five=ranked.slice(0,5),edge=five[4].value;
   const liquid=Math.max(0,t.cash-modWorldDeals.due20(w,t)-(t.playerDue11||0)-(t.salaryDue22||0));
   const room=liquid/(liquid+modCorePlayers.valueFrom(edge));
   const exposure=five.reduce((sum,x)=>sum+continuityRisk42(x.p,w.day)*
    Math.log1p(Math.max(0,x.value-(ranked[5]?.value??edge))),0);
   const contrast=five.slice(3).reduce((sum,x)=>sum+Math.log1p(Math.max(0,five[2].value-x.value)),0);
   comparison=plan.insight*(plan.ambition*room*contrast+plan.rotation*Math.log1p(exposure));
  }
 }
 const rate=scan*option*(1+Math.log1p(planning)*plan.insight+comparison)+urgency+need;
 const sample=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,w.day,t.id,t.boss20?.id,channel].join('/')))();
 return sample< -Math.expm1(-rate);
}
// A short loan switches sides on the return date. The player's
// suspension, international duty and medical forecast still apply.
function shortReturn49(w,t,p,day,plan){
 return p.loan.end42<=day&&!(p.suspended20>day||w.nationalCamp?.end>=day&&modWorldInternationalDuty.awayOnDuty(w,p))&&
  w.day+medical14(t,p,w.day,plan)<=day;
}
function exposure14(w,t,d=depth12(w,t)){
 const summer=w.day>=164&&!w.finished;
 const toEntry=summer?(epoch16({year:w.year+1})-epoch16(w))/86400000+17:d.coverDay42??Math.max(w.day,17);
 const pending=knownOffers49(w,t);
 const plan=d.plan;
 let expected=0,departures=0;
 for(const p of t.roster){
  if(!(p.contract>0)||p.loan?.owner===t.id||Number.isInteger(p.coverSlot))continue;
  if(!summer&&p.loan?.end42<=toEntry)continue;
  const absent=Math.max(w.day+medical14(t,p,w.day,plan),p.suspended20||0,
    modWorldInternationalDuty.awayOnDuty(w,p)?w.nationalCamp.end+1:0)>toEntry;
  if(absent)continue;
  const asking=(p.mood17?.state===3||p.mood17?.request==='Transfer')||!!p.exit20;
  const offered=pending.has(p.id);
  const leaving=p.loan?.must28?0:summer&&(p.loan||modWorldMarket.agreement14(w,p)?.summer42)?1:Math.max(asking?.48:0,offered?.45:0,
    summer&&p.contract===1?unit14(.2+Number(asking)*.38+Math.max(0,p.age-30)*.04+
     (d.wageRoom<0?.25:0)+(p.mood17?.state||0)*.05):0);
  departures+=leaving;expected+=1-leaving;
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  if(!summer){
   if(shortReturn49(w,t,p,toEntry,plan))expected++;
  }else if(!p.loan.must28&&p.contract>1&&w.day+medical14(t,p,w.day,plan)<=toEntry&&!(p.suspended20>toEntry))
   expected+=p.loan.option?.5:1;
 }
 if(summer)expected+=summerRoster42(w,t).filter(p=>!(p.injuredUntil>toEntry)).length;
 const gap=Math.max(0,matchGroup42-expected);
 const margin=Math.max(d.pressure+departures*plan.insight*(1-plan.confidence)*.35,gap*plan.insight);
 return {expected,departures,gap,margin};
}
// A signed transfer changes the plans for the next window, never the side
// that can play today. Forecast both the handover and the following entry.
// Current loans end between those dates and the old employer keeps paying
// the contracted wages until the handover actually happens.
function ageAtEntry14(p,entry){
 if(!p.birth)return p.age;
 const key=(entry.getUTCMonth()+1)*100+entry.getUTCDate();
 return entry.getUTCFullYear()-p.birth.year-Number(key<p.birth.key)
}
function projectedPlayer14(w,t,p,plan,entry,until){
 const age=ageAtEntry14(p,entry),absence=Math.max(medical14(t,p,w.day,plan),(p.suspended20||0)-w.day,
   modWorldInternationalDuty.awayOnDuty(w,p)?w.nationalCamp.end+1-w.day:0);
 const pace=(2.12+.043*p.stamina+.055*modWorldFacilities.effective(t,'training'))/(1+.015*Math.max(0,age-27));
 const fit=Math.min(100,p.fit+pace*Math.max(0,until-absence));
 return {player:{...p,age,fit},absence}
}
// These are projections only. The employer knows the signed role, years
// and wage even if its assessment of the player's ability is uncertain.
// Keep the original player's mood and registration untouched until the move.
function signedRole42(profile,deal){
 return {...profile,loan:undefined,week17:deal.weekly,contract:deal.years+1,mood17:{role:deal.role}};
}
function homeRole42(p){
 const l=p.loan;
 const mood17=l.outside42?{role:l.homeRole42??3}:l.paused17;
 return {...p,loan:undefined,mood17};
}
function opening14(w,t,d=view14(w,t)){
 const cache=scan14?.w===w?scan14.opening:null;
 if(cache?.has(t))return cache.get(t);
 const {plan}=d,pledges=modWorldMarket.commitments14(w,t);
 const sold=new Set(pledges.outgoing.map(o=>o.id));
 const entry=new Date(epoch16({year:w.year+1})+17*86400000);
 const until=(entry.getTime()-epoch16(w))/86400000-w.day,wait=Math.max(0,164-w.day);
 const roster=[],incoming=[];
 let expected=0,departures=0,available=0,returning=0,competition=0,late=0,futureRisk=0;
 const care=modWorldTraining.health21.careOf(t);
 // A possible departure is a loss of confidence in the plan. Nobody is
 // actually released for being old, unhappy or in his last contract year.
 function count(p,source,option){
  const {player,absence}=projectedPlayer14(w,t,p,plan,entry,until);
  const arrived=source==='in'||source==='summer',back=source==='back';
  if(!back&&source!=='summer'&&absence<=wait)available++;
  if(!arrived&&modWorldMarket.agreement14(w,p)?.summer42){departures++;return}
  if(!back&&p.loan){departures++;return}
  const age=Math.max(0,player.age-30),asking=(p.mood17?.state===3||p.mood17?.request==='Transfer')||!!p.exit20;
  const expiry=p.contract===1?unit14(.2+Number(asking)*.38+age*.04+
    (d.wageRoom<0?.25:0)+(p.mood17?.state||0)*.05):0;
  const turnover=arrived?0:Math.max(expiry,asking?.48:0,back&&option ? .5 : 0,
    unit14((age/11)**2*(1-plan.confidence*.5)));
  if(!back)departures+=turnover;
  if(absence>until){late+=1-turnover;return}
  if(back)returning+=1-turnover;
  if(arrived)incoming.push(player);
  expected+=1-turnover;
  competition+=Number(player.caps15>0)*(1-turnover);
  const history=(p.med12?.injuries||[]).slice(0,5).reduce((sum,x)=>sum+
   (x.recurrence?1.5:1)/(1+Math.max(0,w.year-(x.year||w.year))),0);
  futureRisk+=(1-turnover)*(1+plan.insight*(.19*history+.34*age/12))/(1+.38*care);
  roster.push(player)
 }
 for(const p of t.roster){
  if(!p.contract||Number.isInteger(p.coverSlot)||p.loan?.owner===t.id)continue;
  if(sold.has(p.id)){departures++;continue}
  if(p.loan?.must28)count(signedRole42(p,p.loan.agreed17),'in');
  else count(p,'here')
 }
 for(const p of modWorldLoans.onLoan22(w,t))if(p.contract>1&&!p.loan.must28)count(homeRole42(p),'back',p.loan.option);
 for(const p of summerRoster42(w,t))count(p,'summer');
 for(const o of pledges.incoming){
  const p=w.teams[o.from]?.roster.find(x=>x.id===o.id);
  if(p)count(signedRole42(report9(w,t,p),o),'in')
 }
 // Use this year's known qualification status or earned tickets if the
 // table is final. No simulated future draws, results or injuries.
 const future=calendar14({...w,day:164},t);
 const {workload,peak,europe,dates}=future;
 const congestion=peak+Math.log1p(workload)*.45+.36+(europe?.25:0)+competition/Math.max(1,expected);
 const rest=(.20+plan.rotation)*(.35+d.fatigue)*congestion;
 const exposure=1-Math.exp(-(dates.length+1+plan.ambition)/10);
 const risk=futureRisk/Math.max(1,expected);
 const contingency=Math.sqrt(risk*exposure)*(.65*(1-plan.risk)+.35*plan.insight+
  (1-plan.insight)*(1.25-plan.confidence))*(.65+.35*plan.ambition);
 const target=Math.max(matchGroup42,5+d.needSubs+rest+contingency),pressure=target-expected;
 const budget=modWorldFinance.budgetForecast(w,t);
 // Deposits have already left cash. Do not spend sales receipts before
 // delivery. Keep a buffer against the remaining payroll, debt service
 // and other bills, without treating uncertain prize money as income.
 const erosion=budget?Math.max(0,t.cash-budget.prudent29):0;
 const reserve=erosion*plan.finance*(1-plan.risk*.5);
 const shortfall=Math.max(0,5-expected,5-(d.entryReady44??Infinity));
 const gap=Math.max(shortfall,matchGroup42-expected);
 const result={...d,near42:[],absences42:null,entry,until,wait,roster,incoming,expected,departures,returning,risk,
  arrivals:pledges.incoming.length+modWorldMarket.summers42(w,t).incoming.length,available,late,exposure,gap,shortfall,target,pressure,thin:pressure>0,
  quality:quality({...t,roster}),reserve,workload,rest,contingencies:contingency,europe,meetings:dates.length,
  wageRoom:d.wageRoom-reserve*modWorldDeals.careerSupport21(w,t).room/52};
 cache?.set(t,result);
 return result
}
// Players already processed during settlement have had one season
// deducted. Apply the same calendar to vacancy risk and signed rights.
function counted42(w,p,pending41){
 return w.finished&&pending41&&!pending41.has(p)&&!p.loan;
}
function knownOffers49(w,t){
 const ids=new Set();
 for(const group of [deskOffers42(w),w.tenders28||[],modWorldIncoming.both42(w)])for(const o of group)
  if(o.owner===t.id&&o.state!=='done'&&(o.year==null||o.year===w.year)&&(o.until??o.expires)>=w.day&&
     !o.dependent49&&(!o.flags?.dependent||o.transferUntil42!=null))ids.add(o.id);
 return ids;
}
// The player being priced cannot also be a second potential vacancy.
// Remove his own file before the staffing calculation (including its
// zero floor). Keep other announced departures and bids on teammates.
function saleView49(w,t,p){
 const other=knownOffers49(w,t);
 return other.delete(p.id)?depth12(w,t,null,undefined,other):view14(w,t);
}
function depth12(w,t,omit=null,pending41,knownOffers=knownOffers49(w,t)){
 const players=t.roster.filter(p=>p!==omit&&p.contract>0&&!Number.isInteger(p.coverSlot));
 const plan=plans14(w,t),{rotation,insight,risk:appetite,confidence,ambition}=plan;
 const schedule=calendar14(w,t),{dates,workload,peak,europe,cup,playoff,next}=schedule;
 const day=next?0:w.day,window=28;
 const near=next?[]:dates.filter(date=>date>=day&&date-day<window);
 // A missing player today warrants attention. He leaves a slot to fill
 // only if still absent at registration or the first published fixture.
 // With no further fixture, use the next registration as the deadline.
 const coverDay42=day<=17?Math.min(17,dates[0]??17):
  dates[0]??(epoch16({year:w.year+1})-epoch16(w))/86400000+17;
 let ready42=0;
 const returnDays=new Map();
 const marketChance=next||day<=26?unit14((26-day)/26):0;
 const visits=dates.filter(d=>d-day<window);
 const ratings=players.map(overall).sort((a,b)=>b-a),five=ratings.slice(0,5);
 const quality=five.length?five.reduce((s,n)=>s+n,0)/five.length:null;
 const n=players.length,normal=Math.max(1,n);
 let available=0,rehab=0,loss=0,risk=0,fitness=0,fatigue=0,outages=0,duty=0;
 const health=modWorldTraining.health21;
 const care=modWorldTraining.health21.careOf(t);
 const training=modWorldFacilities.effective(t,'training'),centre=modWorldFacilities.effective(t,'medical')/10;
 for(const p of players){
  // During the summer pass some players have already recovered and some
  // still use the closing season's date axis. Never compare the two.
  const today=next&&p.health21?.[0]!==w.year+1?(epoch16({year:w.year+1})-epoch16(w))/86400000:day;
  const h=health.read(next?{year:w.year+1,day:0}:w,p);
  const observedOn=next&&today>0?w.day:day;
  const recoveryDate=observedOn+medical14(t,p,observedOn,plan);
  const absence=Math.max(0,recoveryDate-today,(p.suspended20||0)-today,
   !next&&modWorldInternationalDuty.awayOnDuty(w,p)?w.nationalCamp.end-day+1:0);
  const back=h.rehab&&!absence&&(today===day);
  if(back)rehab++;
  if(next?!absence:modWorldEmergency.playable(w,t,p))available++;
  if(day+absence<=coverDay42&&!(p.loan?.end42<=coverDay42))ready42++;
  // Estimate the medical shortfall over a month. Known call-ups and
  // suspensions need no guessing. A current knock can clear before kickoff.
  if(near.length&&absence>0)returnDays.set(p.id,day+absence);
  let missing=0;
  for(const d of visits)if(d-day<absence)missing++;
  outages+=.55*unit14(absence/window)+.45*(visits.length?missing/visits.length:unit14(absence/window));
  const history=p.med12?.injuries||[];
  const previous=history.slice(0,5).reduce((s,a)=>s+(a.recurrence?1.5:1)/(1+Math.max(0,w.year-(a.year||w.year))),0);
  // Estimate ordinary recovery from facilities, recorded injuries and
  // condition. The hidden recovery and vulnerability traits stay in physics.
  const pace=(2.12+.043*p.stamina+.055*training+.76*centre)/(1+.016*Math.sqrt(previous)+.015*Math.max(0,p.age-27));
  const fit=next&&today>0?Math.min(100,p.fit+pace*Math.max(0,today-recoveryDate)):p.fit;
  const spent=1-modCorePlayers.capacity12(fit);
  const strain=next?0:h.acute/(h.acute+36);
  const age=Math.max(0,p.age-29)/12;
  const recovery=pace*7/(1+.38*strain+(back?.28*h.rebound:0));
  fatigue+=unit14((1-p.stamina/100)*.62+Math.max(0,1-recovery/42)*.38);
  if(!absence)fitness+=spent+strain*.32+(back?.5*h.rebound:0);
  risk+=(1+insight*(previous*.19+.34*age+strain*.35)+spent+(back?.7*h.rebound:0))/(1+.38*care);
  if(p.caps15)duty+=1;
  const exit=(p.mood17?.state===3||p.mood17?.request==='Transfer')?.65:p.mood17?.state===2?.22:0;
  const ending=p.loan?.must28?0:p.loan?.owner?.84:p.contract===1&&!counted42(w,p,pending41)?.18+.4*age:.10*age;
  loss+=unit14(Math.max(exit,ending,age*age*.45));
 }
 risk/=normal;fatigue/=normal;
 const away=next?[]:modWorldLoans.onLoan22(w,t);
 const returning=away.filter(p=>p.contract>1&&!p.loan.must28).length;
 for(const p of away)if(shortReturn49(w,t,p,coverDay42,plan))ready42++;
 const threat=quality==null?0:unit14(((w.strength?.[t.country]?.[t.division]??quality)-quality+12)/24);
 const exposure=1-Math.exp(-(dates.length+(cup?1+ambition:0)+(playoff?1:0))/10);
 const uncertainty=(1-insight)*(1.25-confidence); // confidence affects the estimate, not the physical risk
 const caution=(1-appetite)*.65+insight*.35;
 const needSubs=2*unit14(.30+rotation*.45+fatigue*.45+ambition*.2+threat*.12);
 const congestion=peak+Math.log1p(workload)*.45+(cup?.36:0)+(europe?.25:0)+(playoff?.2:0)+duty/normal;
 const rest=(.20+rotation)*(.35+fatigue)*congestion;
 const contingencies=Math.sqrt(risk*exposure)*(caution+uncertainty)*(.65+.55*(1-marketChance)+ambition*.35);
 const future=Math.max(0,loss+knownOffers.size*.35-returning*.68)*insight*(next?.25:.45);
 const cover=outages+fitness*(.4+caution*.6);
 // A quiet calendar can reduce the need for extra cover, but even a
 // low-rotation coach wants two options. The cover plan already includes
 // these jobs. Do not add two more wages or invent vacancies at registration.
 const target=Math.max(matchGroup42,5+needSubs+cover+contingencies+rest+future);
 const pressure=target-n;
 const actual=omit?{...t,roster:players}:t;
 const budget=w.strength?.[t.country]?modWorldFinance.wagePlan10(w,actual,pending41):{weekly:players.reduce((s,p)=>s+wage(p),0),capacity:0};
 const funds=Math.max(0,(t.cash||0)-modWorldDeals.due20(w,t)-(t.playerDue11||0)-(t.salaryDue22||0));
 const capacity=budget.capacity+funds*modWorldDeals.careerSupport21(w,t).room;
 const payroll=budget.weekly;
 const wageRoom=Math.min(capacity,t.policy21?.cap??Infinity)/52-payroll;
 const departures=[...modWorldMarket.summers42(w,t).outgoing,...modWorldMarket.commitments14(w,t).outgoing];
 // The line may finance an immediate outlay. It never increases the
 // recurring wage budget, the closing cash balance or actual receipts.
 const line=t.cash<=0&&!t.outside42&&w.strength?.[t.country]?modWorldFinance.bridgeLine44(w,t):null;
 const secured=roster42(w,t,1,pending41,true);
 const entryReady44=entryGroup43(w,t,1,secured).filter(p=>p!==omit).length;
 return {quoteCash44:t.cash,quoteYear44:w.year,quoteDay44:w.day,spendable44:line?.room??t.cash,backed44:!!line?.backed,entryReady44,entryDate44:secured.day,coverDay42,ready42,near42:near,absences42:returnDays.size?{near,returnDays}:null,departing42:departures.length?new Set(departures.map(x=>x.id)):null,
  secured42:secured.players.filter(x=>x!==omit),available,pressure,target,workload,rehab,thin:pressure>0,quality,loss,fatigue,usable:n-cover,
  risk,fitness,europe,payroll,wageRoom,returning,needSubs,cover,rest,contingencies,future,plan,meetings:dates.length};
}
// During a single market scan the rosters and calendar are immutable.
// Do not use this transient snapshot to validate actual transactions.
let scan14,schedule;
// A renewal changes pay and depth. Only index today's fixture references
// around that loop, never cache a squad, a bid or a cash balance here.
function withFixtureIndex(w,fn){
 const previous=schedule;
 schedule={w};
 try{return fn()}finally{schedule=previous}
}
// The event list cannot change inside a single market scan. Drop this
// index with the scan so a reschedule, advance or reload always sees the
// current matches. Preserve calendar order even for two-leg ties.
function fixtures14(w,t){
 const index=scan14||schedule;
 if(!index||index.w.fixtures!==w.fixtures)return w.fixtures||[];
 if(!index.fixtures){
  const byId=new Map();
  for(const f of w.fixtures||[]){
   let home=byId.get(f.h);if(!home)byId.set(f.h,home=[]);home.push(f);
   if(f.a!==f.h){let away=byId.get(f.a);if(!away)byId.set(f.a,away=[]);away.push(f)}
  }
  index.fixtures=byId;
 }
 return index.fixtures.get(t.id)||[];
}
function withViews14(w,fn){
 const previous=scan14;
 scan14={w,data:new Map(),opening:new Map(),calendars:new Map()};
 try{return fn()}finally{scan14=previous}
}
function invalidate14(t){scan14?.data.delete(t);scan14?.opening.delete(t)}
// A quote is specific to one balance and decision date. A stale
// scouting opinion must not preserve money spent since the scan.
// Actual bids always require a separate, current affordability test.
function currentQuote44(t,d,w){
 return !!d&&d.quoteCash44===t.cash&&(!w||d.quoteDay44===w.day&&d.quoteYear44===w.year);
}
function spending44(t,d,w){
 return currentQuote44(t,d,w)?d.spendable44??t.cash:t.cash;
}
// An ordinary depth report may not have required a credit quote. A
// concrete rental or counteroffer can exceed even a positive balance.
// Ask the bank again, never mutate the squad view or the payroll budget.
// This is an upper bound. The actual wage, deposit, mandate and terms
// still have to pass the final transfer or loan checks.
function bidDepth44(w,t,d,required=Infinity){
 if(t.outside42||t.cash>=required||!currentQuote44(t,d,w))return d;
 const room=modWorldFinance.bridgeRoom44(w,t,0,required);
 return room===d.spendable44?d:{...d,spendable44:room};
}
function view14(w,t,pending41){
 if(pending41)return depth12(w,t,null,pending41);
 // The borrowing club may be looking at the same roster from a separate desk.
 // Outstanding personal bids affect depth, so never reuse those projections.
 if(scan14?.w!==w&&(!scan14||w.quoteScan29!==scan14.w||w.offers?.length||scan14.w.offers?.length||w.owner21?.active))return depth12(w,t);
 const prior=scan14.data.get(t);
 if(prior&&!currentQuote44(t,prior,w))invalidate14(t);
 if(!scan14.data.has(t))scan14.data.set(t,depth12(w,t));
 return scan14.data.get(t);
}
function reserveFit49(edge,r){return 1/(1+Math.exp((edge-r-9)/7))}
function reserve14(w,t,p,d=view14(w,t)){
 const {plan,quality:q,pressure}=d,r=overall(p);
 const group=d.roster||t.roster;
 const fit=modCorePlayers.capacity12(d.roster?.find(x=>x.id===p.id)?.fit??p.fit);
 const replacement=modCorePlayers.scale11(q??r);
 const saving=1-wage(p)/Math.max(.001,replacement);
 const edge=group.map(overall).sort((a,b)=>b-a)[4]??r;
 const fitForRole=reserveFit49(edge,r);
 const variety=Number(!group.some(x=>x.id!==p.id&&x.profile===p.profile&&overall(x)>=r-4));
 const reliable=(fit+p.stamina/100)/(2+Math.log1p(p.med12?.injuries?.length||0)*.24);
 const accepts=(p.mood17?.state===3||p.mood17?.request==='Transfer')?0:p.mood17?.role<=2?1:.5;
 // Compare the remaining bench with and without this player. The value
 // of insurance tails off as the club has more viable alternatives.
 const scarcity=1/(1+Math.exp(-(pressure+.5)*1.6));
 const utility=fitForRole*2+reliable*2+variety*.75+accepts*.65;
 // Even with a broad roster an actual first substitute contributes
 // more than a fringe player. Estimate access without imposing rank slots.
 const rivals=group.reduce((s,x)=>s+(x.id===p.id?0:unit14(.5+(overall(x)-r)/5)),0);
 const chances=1/(1+Math.exp((rivals-5-d.needSubs*.5)*1.3));
 const direct=chances*fitForRole*(1+plan.rotation);
 const value=direct+utility*scarcity+Math.max(-2,saving)*(plan.finance+.3)-
    (1-scarcity)*(1+Math.max(0,-pressure)*.65)-(1-accepts)*plan.insight;
 return {value,scarcity,saving,utility};
}
// A pre-contract secures a future place without changing the present
// registration. Keep the buyer's estimate separate from the real player.
// During the annual handover the released player may briefly be free.
function summerRoster42(w,t){
 if(!w.summer42?.length)return [];
 const incoming=[];
 for(const x of modWorldMarket.summers42(w,t).incoming){
  if(t.roster.some(p=>p.id===x.id))continue;
  const from=w.teams[x.from]||modWorldAbroad.employer42(w,x.from);
  const p=from?.roster.find(a=>a.id===x.id)||w.free.find(a=>a.id===x.id);
  if(p)incoming.push(signedRole42(report9(w,t,p),x));
 }
 return incoming;
}
function externalFuture42(w,t){
 const players=t.roster.filter(x=>!x.young42&&!x.loan&&x.contract>1);
 if(t.outgoing42?.length)for(const p of modWorldLoans.onLoan22(w,t))if(p.contract>1&&!p.loan.must28)players.push(homeRole42(p));
 return players.concat(summerRoster42(w,t));
}
// A registration projection contains signed rights only. The optional
// offset is the next transfer date or the number of season settlements.
// No new money, training gains or prospective signatures enter the ledger.
function roster42(w,t,offset=0,pending41,entry=false,atDay){
 const window=offset==='window',years=window?0:offset;
 const book=modWorldMarket.commitments14(w,t);
 const first=years?(epoch16({year:w.year+years})-epoch16(w))/86400000:0;
 const day=atDay??(entry?first+17:years?first:window?(w.day<=26?26:Math.max(w.day,164)):w.day);
 const players=[],arrivals=[],departures=[],unavailable=[];
 function add(p,start=0,arrival=p){
  if(p.coverSlot!=null||!(p.contract>0))return;
  // During summer settlement, each already processed player has had
  // one year deducted. The pending set contains only contracts still
  // expressed in the ending season's calendar.
  const counted=years>0&&!start&&counted42(w,p,pending41);
  if(p.contract<=years-Number(!!counted)||years&&!start&&modWorldMarket.agreement14(w,p)?.summer42||book.outgoing.some(x=>x.id===p.id&&x.start<=day)){
   departures.push(p);return
  }
  players.push(p);
  // Keep the transfer list tied to the real registration. The lineup
  // forecast instead uses the projected contract at this employer.
  if(start&&arrival)arrivals.push(arrival);
  if(expectedReturn49(w,t,p)>day||(p.suspended20||0)>day||
    w.nationalCamp?.end>=day&&modWorldInternationalDuty.awayOnDuty(w,p))unavailable.push(p);
 }
 for(const p of t.roster){
  if(p.loan?.owner===t.id)continue;
  if((window||entry&&!years)&&p.loan?.end42<=day){departures.push(p);continue}
  if(years&&p.loan){
   if(!p.loan.must28){departures.push(p);continue}
   const d=p.loan.agreed17;
   add(signedRole42(p,d),1,null);
  }else add(p)
 }
 if(window||entry&&!years)for(const p of modWorldLoans.onLoan22(w,t)){
  if(p.loan.end42<=day)add(homeRole42(p),1,p)
 }
 if(years)for(const p of modWorldLoans.onLoan22(w,t)){
  if(p.contract>years&&!p.loan.must28)add(homeRole42(p),1,p)
 }
 if(years)for(const p of summerRoster42(w,t))add(p,1);
 for(const x of book.incoming){
  if(x.start>day)continue;
  const p=w.teams[x.from]?.roster.find(a=>a.id===x.id);
  if(p)add(signedRole42(report9(w,t,p),x),1)
 }
 return {players,unavailable,arrivals,departures,day};
}
// The manager values complementary skills. A style preference is a choice
// between real qualities, never an adjustment to the player's rating.
function score42(t,p,style,load,fit=p.fit){
 const mean=(p.power+p.aim+p.mass+p.stamina)/4;
 const shape=.10*(p[style]-mean)+.06*(p.aim-mean)+Math.min(.1,load*.025)*(p.stamina-mean);
 const fitness=modCorePlayers.capacity12(fit??100);
 return mean+shape-(1-fitness)*(mean*.28+load);
}
function rank42(t,players,load=0,forecast){
 const preference=t.policy21?.wanted||(t.style<.33?'mass':t.style>.66?'power':'aim');
 const style=traits.includes(preference)?preference:'aim';
 // Calculate each specialist's contribution once. After a profile wins
 // its first place, its other candidates revert to their base scores.
 // Keep the strict comparison and original swaps, including tied scores.
 const rows=players.map(p=>{
  const score=score42(t,p,style,load,forecast?.get(p));
  const bonus=p.profile?Math.min(1.25,(Math.max(p.power,p.aim,p.mass,p.stamina)-overall(p))*.11):0;
  return {p,score,value:score+bonus};
 });
 for(let i=0;i<rows.length;i++){
  let best=i,high=-Infinity;
  for(let j=i;j<rows.length;j++){
   const value=rows[j].value;
   if(value>high){best=j;high=value}
  }
  const picked=rows[best];rows[best]=rows[i];rows[i]=picked;
  picked.value=high;
  const profile=picked.p.profile;
  if(profile)for(let j=i+1;j<rows.length;j++){
   const other=rows[j];
   if(other.p.profile===profile)other.value=other.score;
  }
 }
 return rows
}
// The season boundary and the registration check are different dates.
// Only contracts and completed transfers count. Staff see their own
// medical forecast and the reports on signed arrivals, never a future
// retirement draw or another employer's private negotiation.
function entryDay43(w,t){
 return w.finished||w.day>17||w.registered42===w.year||t.founded21?.wait42===w.year?1:0;
}
function entryGroup43(w,t,offset=entryDay43(w,t),result=roster42(w,t,offset,null,true)){
 return result.players.filter(p=>{
  return !(expectedReturn49(w,t,p)>result.day||p.suspended20>result.day);
 });
}
function entryGap44(w,t){
 if(!Number.isFinite(modWorldCompetitions.registrationGap42(w,t)))return Infinity;
 return Math.max(0,5-entryGroup43(w,t,0).length);
}
function registration43(w,t,offset=entryDay43(w,t)){
 const result=roster42(w,t,offset,null,true);
 const away=modWorldLoans.onLoan22(w,t);
 const owned=t.roster.filter(p=>!p.loan&&p.contract>0&&p.coverSlot==null).concat(away);
 const youth=talent29.list(w,t).slice(),options=[],rows=[],arrivals=[],departures=[],unavailable=[];
 const current=new Map(t.roster.concat(away).map(p=>[p.id,p]));
 const isAway=new Set(away.map(p=>p.id)),seen=new Set();
 const ready=entryGroup43(w,t,offset,result);
 for(const p of result.players){
  const before=current.get(p.id),loan=before?.loan,back=isAway.has(p.id);
  const move=modWorldMarket.agreement14(w,p);
  if(!before||back||offset&&loan?.must28)arrivals.push(p);
  seen.add(p.id);
  let reason=back?'Terug van huur':loan?.must28&&offset?'Verplichte koop':loan?'Gehuurd':
   !before?move?.summer42?'Voorcontract getekend':'Aankoop getekend':'Onder contract';
  if(back&&loan?.option!=null){
   options.push(p);
   reason+=loan.purchase42?' tenzij de koopvoorwaarde intreedt':' tenzij de huurder koopt';
  }
  const eligible=ready.includes(p);
  if(p.suspended20>result.day)reason+=' · geschorst';
  else if(!eligible)reason+=' · herstel verwacht na inschrijving';
  else if(p.injuredUntil>w.day)reason+=' · herstel verwacht voor inschrijving';
  if(!eligible)unavailable.push(p);
  rows.push({p,eligible,reason});
 }
 for(const p of current.values()){
  if(seen.has(p.id)||p.coverSlot!=null||!(p.contract>0))continue;
  const loan=p.loan,move=modWorldMarket.agreement14(w,p),back=isAway.has(p.id);
  let reason;
  if(move)reason=move.summer42?'Voorcontract elders':'Verkocht';
  else if(loan&&!back)reason=loan.purchase42?'Koopvoorwaarde nog open':loan.option!=null?'Koopoptie nog open':'Huur loopt af';
  else if(loan?.must28)reason='Verplichte verkoop';
  else if(back&&!offset)reason='Verhuurd';
  else if(p.terms20?.extend)reason='Verlengoptie nog open';
  else reason='Contract loopt af';
  if(!move&&(loan?loan.option!=null&&!loan.must28:p.terms20?.extend))options.push(p);
  if(!move&&!loan&&p.mood17?.departure42?.status==='open')reason+=' · vertrekwens';
  if(!move&&!loan&&w.preBids42?.some(o=>o.id===p.id&&o.from===t.id))reason+=' · bod in behandeling';
  departures.push(p);
  rows.push({p,eligible:false,reason});
 }
 for(const p of youth)rows.push({p,eligible:false,reason:p.race29?'Jeugd · gesprek loopt':'Jeugd · zonder profcontract'});
 const ranked=rank42(t,ready).map(x=>x.p),five=ranked.slice(0,5),bench=ranked.slice(5);
 const venue=!['stand','medical','training'].some(k=>t.absent9?.includes(k));
 return {year:w.year+offset,day:17,players:result.players,owned,venue,rows,options,youth,arrivals,departures,unavailable,
  five,bench,available:ranked.length,missing:5-five.length,quality:five.length===5?quality({roster:five}):null};
}
function squad42(w,t,offset=0,pending41){
 // During one read-only round the signed rosters cannot change. Keep a
 // player's private evaluation out of that cache. An incoming transfer
 // may need an updated scout report, even in the middle of today's round.
 const lists=scan14?.w===w&&!pending41&&scan14.squads?.get(offset);
 if(!lists||modWorldMarket.commitments14(w,t).incoming.length)return rankSquad(w,t,offset,pending41);
 if(!lists.has(t))lists.set(t,rankSquad(w,t,offset));
 return lists.get(t);
}
function rankSquad(w,t,offset,pending41){
 return rankAvailable49(t,roster42(w,t,offset,pending41));
}
function rankAvailable49(t,result){
 const usable=result.players.filter(p=>!result.unavailable.includes(p));
 const ranked=rank42(t,usable).map(x=>x.p);
 const five=ranked.slice(0,5),bench=ranked.slice(5);
 return {...result,available:ranked.length,five,bench,missing:5-five.length,
  presentQuality:quality({roster:result.players}),quality:five.length===5?quality({roster:five}):null}
}
// A temporary stand-in is not necessarily the long-term starter. Keep
// today's match squad and the real list of absentees unchanged. Price a
// sale against the first known club fixture after the handover, using
// the same medical estimate as the board's coverage calculation.
function saleGroup49(w,t){
 if(w.finished||w.custom||t.outside42)return squad42(w,t);
 // Only a read-only recruitment round can share a projection. Never
 // retain a report across signatures, or a club's own incoming bid.
 const cache=scan14?.w===w&&scan14.squads?.has(1)&&!modWorldMarket.commitments14(w,t).incoming.length?
  (scan14.sale49??=new Map()):null;
 if(cache?.has(t))return cache.get(t);
 const start=modWorldMarket.deferred14(w,t.id)?164:w.day;
 const next=nextFixtureDay(w,t,start);
 // Without a published date, distinguish a draw still to come from a
 // closed campaign. A deferred transfer can only start in the last window.
 const summer=!Number.isFinite(next)&&(start>=164||t.pending22&&
  (w.registered42===w.year||t.founded21?.wait42===w.year));
 const day=summer?(epoch16({year:w.year+1})-epoch16(w))/86400000+17:
  Number.isFinite(next)?next:start;
 const result=roster42(w,t,summer?1:'window',undefined,false,day);
 result.unavailable=result.players.filter(p=>!likelyFit46(w,t,p,day));
 const group=rankAvailable49(t,result);
 group.nextEntry49=summer;
 cache?.set(t,group);
 return group;
}
// A live club option can be valuable to a seller, but is no guarantee
// of a starter for registration or cover for a different proposed sale.
function optionStarter49(w,t,p,group){
 if(!group.nextEntry49||p.contract!==1||!p.terms20?.extend||
    !modWorldDeals.canRelease11(w,t,p)||!likelyFit46(w,t,p,group.day))return false;
 const ready=group.players.filter(x=>!group.unavailable.includes(x));
 return rank42(t,[...ready,p]).slice(0,5).some(x=>x.p===p);
}
// Find the common selection threshold at which the sum of individual
// probabilities equals five. This is equivalent to distributing the shared
// match time, including substitutes. Tied players have identical claims.
function allocation42(t,players,load,rotation,forecast){
 const rows=rank42(t,players,load,forecast);
 if(rows.length<=5){for(const x of rows)x.share=Number(rows.length===5);return rows}
 // A regular start is chosen on five actual assignments. The match
 // coach also values continuity before replacing a fit starter. One
 // point near the fifth player matters, even with extensive rotation.
 // Outside employers distribute estimated activity directly instead.
 const spread=t.outside42||t.historical44?1.5+rotation*2:(1+rotation)*.5;
 const width=spread+Math.min(1,load*.24);
 for(const x of rows)x.odds=Math.exp((x.score-rows[4].score)/width);
 let lo=0,hi=rows.length;
 // Share = odds/(odds + price). Increase price for large squads.
 const sum=price=>{let total=0;for(const x of rows)total+=x.odds/(x.odds+price);return total};
 while(sum(hi)>5)hi*=2;
 for(let i=0;i<32;i++){
  const mid=(lo+hi)/2;
  if(sum(mid)>5)lo=mid;else hi=mid
 }
 let rest=5;
 for(const x of rows){x.share=x.odds/(x.odds+hi);rest-=x.share}
 // Distribute numerical residue over remaining room, never beyond 90'.
 for(const x of rows)x.share+=(1-x.share)*rest/(rows.length-5+rest);
 return rows
}
// One minute can honour a role, a personal promise and a loan agreement
// simultaneously. Keep the actual deficit even when it exceeds 90 minutes.
function claim49(w,t,p,games){
 const role=90*(modWorldDeals.target17[p.mood17?.role]||0);
 const x=p.mood17?.promise20;
 const personal=x?.kind==='minutes'&&x.left>0?Math.max(0,x.goal-(x.total||0))/x.left:0;
 const a=p.loan?.year===w.year&&p.loan.pact27;
 let loan=0;
 if(games>0&&(a?.goal||a?.pledge)){
  const q=modWorldLoans.progress27(w,t,p);
  const required=(goal,available,played)=>(goal*(available+90*games)-played)/games;
  const original=required(q.target,q.available,q.minutes);
  const follow=a.pledge?required(a.pledge[2]/100,q.since,q.minutes-a.pledge[0]):0;
  loan=Math.max(0,original,follow);
 }
 return {role,personal,loan,demand:Math.max(role,personal,loan)};
}
function minutes42(w,t,p,role,scenario,pending41,until,goal,view49){
 if(t.outside42){
  const next=scenario==='next'||scenario!=='now'&&(w.day>=164||w.finished);
  const group=(next?externalFuture42(w,t):t.roster).filter(x=>!x.young42&&x.id!==p.id);
  const signed=next&&modWorldMarket.agreement14(w,p);
  const days=modWorldCompetitions.leagueDays;
  const dates=next?days:days.filter(d=>d>=w.day);
  const offset=next?(epoch16({year:w.year+1})-epoch16(w))/86400000:0;
  return playingTime42(w,t,p,role,group,signed,next,dates,offset,0,t.board20.youth);
 }
 const plan=plans14(w,t);
 const late=w.finished||!w.custom&&w.day>=164;
 const signed=modWorldMarket.agreement14(w,p);
 const future=scenario==='next'||(scenario!=='now'&&(late||signed?.to===t.id||
  w.day>26&&p.contract>0&&!t.roster.some(x=>x.id===p.id)&&(!p.school29||p.school29[4])&&!p.loan&&
  !w.free?.some(x=>x.id===p.id)));
 const cache=scan14?.w===w?scan14.calendars:null;
 const stamp=t.id+'/'+Number(future);
 let calendar=cache?.get(stamp);
 if(!calendar){
  calendar=calendar14(w,t,future);
  cache?.set(stamp,calendar);
 }
 const base=roster42(w,t,future?1:0,pending41);
 // A fifth arrival is assessed against the dates his signature would
 // unlock. Keep this candidate's forecast out of the team-wide cache.
 if(!future&&t.pending22){
  const entry=modWorldCompetitions.entryDates(w,t,p);
  if(entry.length)calendar=calendar14(w,t,false,entry);
 }
 let dates=future&&(t.pending22||t.insolvent22||t.withdrawn22===w.year)?[]:calendar.dates;
 if(!future&&(until??p.loan?.end42)!=null)dates=dates.filter(d=>d<(until??p.loan.end42));
 const group=base.players.filter(a=>a.id!==p.id);
 // Include both sides of a dated loan exactly once, in different
 // intervals. Recompute the distribution only when the group changes.
 if(!future&&dates.length&&dates.at(-1)>=modWorldLoans.halfLoanEnd42(w)){
  for(const a of modWorldLoans.onLoan22(w,t))if(a.id!==p.id&&a.loan.end42){
   group.push({...homeRole42(a),fromDay42:a.loan.end42});
  }
 }
 const load=calendar.peak+.35*calendar.workload;
 const route=playingTime42(w,t,p,role,group,signed,future,dates,future?base.day:0,load,plan.rotation,calendar.practice49,calendar.dates,goal,view49?.spells);
 // Extra comparisons only on the responsible club's open offer sheet.
 // Keep searches, other offices, renewals and the AI's grade unchanged.
 if(view49?.warnings49&&!future&&!w.custom&&w.club===t.id&&modWorldDeals.controls42(w,t)&&
    !base.players.some(x=>x.id===p.id)){
  route.warnings49=priorMinutes49(w,t,p,calendar,view49.from??w.day,until);
 }
 return route;
}
// Compare the previous player's entire agreement, including minutes
// already earned and dates after a short-term reinforcement has left.
// Only known commitments count. A role alone is not a specific promise.
function priorMinutes49(w,t,report,calendar,from,until){
 const warnings=[];
 const dates=calendar.dates.filter(d=>!calendar.practice49?.has(d));
 if(!dates.some(d=>d>=from&&(until==null||d<until)))return warnings;
 let proposed;
 const forecast=(team,x,end)=>{
  const path=minutes42(w,team,x,undefined,'now',undefined,end);
  return path.official49??path;
 };
 for(const x of t.roster){
  const a=x.loan?.year===w.year&&x.loan.pact27;
  const z=x.mood17?.promise20;
  const personal=z?.kind==='minutes'&&z.left>0&&z.goal>z.total;
  if(!(personal||a?.goal||a?.pledge)||x.loan?.end42<=from)continue;
  // Use only the candidate as seen by this desk. A free agent or
  // academy pupil would be under contract in the proposed roster.
  if(!proposed){
   const incoming={...report,contract:1,fromDay42:from,loan:until==null?undefined:{end42:until}};
   proposed={...t,roster:[...t.roster,incoming]};
  }
  let worst;
  function compare(kind,goal,played,available,old,next){
   if(!old.available||old.available!==next.available)return;
   const total=available+90*old.available,prior=played+old.minutes,after=played+next.minutes;
   const required=kind==='minutes'?goal:total*goal/100;
   // Charge no existing shortfall to the new arrival. An already
   // difficult promise can still get harder. Show one row per person.
   const loss=Math.min(prior,required)-after;
   if(loss>1e-7&&loss>(worst?.loss??0))worst={name:x.name,id:x.id,kind,goal,prior,after,total,loss};
  }
  if(a?.goal||a?.pledge){
   const q=modWorldLoans.progress27(w,t,x);
   const old=forecast(t,x),next=forecast(proposed,x);
   if(a.goal)compare('loan',a.goal,q.minutes,q.available,old,next);
   if(a.pledge)compare('follow',a.pledge[2],q.minutes-a.pledge[0],q.since,old,next);
  }
  if(personal){
   const first=Math.max(expectedReturn49(w,t,x),x.suspended20||0,
    w.nationalCamp&&modWorldInternationalDuty.awayOnDuty(w,x)?w.nationalCamp.end+1:0);
   const last=dates.filter(d=>d>=first&&!(x.loan?.end42<=d))[z.left-1];
   if(last!=null&&last>=from)compare('minutes',z.goal-z.total,0,0,
    forecast(t,x,last+1),forecast(proposed,x,last+1));
  }
  if(worst)warnings.push(worst);
 }
 return warnings.sort((a,b)=>b.loss-a.loss);
}
// Identical checks for employers with fixtures and employers estimating
// minutes on local playing dates. A pledge affects credibility, never the
// number of places, ranking of a player, or actual lineup.
function playingTime42(w,t,p,role,group,signed,future,dates,offset,load,rotation,practice49,calendar=dates,goal=0,spells){
 const {target17,fitRole}=modWorldDeals;
 if(!signed||signed.to===t.id||!future)group.push(p);
 const released=t.outside42&&w.nationalCamp?.released42;
 const unavailable=x=>Math.max(expectedReturn49(w,t,x),x.suspended20||0,
   released?.day===w.day&&released.ids.includes(x.id)?w.day+1:0,
   w.nationalCamp&&modWorldInternationalDuty.awayOnDuty(w,x)?w.nationalCamp.end+1:0);
 const parts=[0];
 // Only the fatigue already observed can be carried into this forecast.
 // Split the calendar while that fatigue is still changing. The normal
 // rotation and workload calculation covers future games not yet played.
 let recovery,fitness;
 const health=modWorldTraining.health21;
 for(const x of group){
  if(x.loan?.end42){
   const i=dates.findIndex(d=>d>=x.loan.end42);
   if(i>0&&!parts.includes(i))parts.push(i);
  }
  const first=Math.max(unavailable(x),x.fromDay42||0)-offset;
  if(x.fit<100&&dates.length&&first<=dates.at(-1)){
   const current=offset&&x.health21?.[0]===w.year+1?offset:w.day;
   const start=Math.max(current,expectedReturn49(w,t,x));
   // Unfamiliar candidates have only their visible report, without
   // workload, medical history or hidden personal attributes.
   const own=x.confidence==null&&(t.roster.includes(x)||x.loan?.owner===t.id);
   const report=own?x:{age:x.age,stamina:x.stamina};
   const restBy=health.recoveryView49(t,report,own?health.read(w,x):{acute:0,rebound:0});
   const value=day=>Math.min(100,x.fit+restBy(Math.max(0,day-start)));
   (recovery??=new Map()).set(x,value);
   for(let j=0;j<dates.length-1;j++){
    if(value(dates[j]+offset)>=100)break;
    if(dates[j]>=first&&!parts.includes(j+1))parts.push(j+1);
   }
  }
  if(first>dates[0]){
   const i=dates.findIndex(d=>d>=first);
   if(i>0&&!parts.includes(i))parts.push(i)
  }
 }
 parts.sort((a,b)=>a-b);parts.push(dates.length);
 let minutes=0,standing=0,available=0,otherClaims=0,firstFive=0;
 let friendlies=0,practiceMinutes=0;
 const periods=[];
 // The other player's own end date and matches are decisive, even if
 // the proposed newcomer would be here for only half a season.
 let conflict49=0;
 const claims=new Map();
 if(!future)for(const x of group){
  if(x===p||!(x.loan||x.mood17?.promise20?.kind==='minutes'))continue;
  const first=Math.max(unavailable(x),x.fromDay42||0);
  const games=calendar.filter(d=>d>=first&&!(x.loan?.end42<=d)&&!practice49?.has(d));
  if(!games.length)continue;
  const claim=claim49(w,t,x,games.length);
  const personal=x.mood17?.promise20;
  const until=claim.personal?games[personal.left-1]??Infinity:-Infinity;
  claims.set(x,{...claim,until});
  // A personal promise can finish earlier than a loan.
  if(until<dates.at(-1)&&until>=dates[0]){
   const i=dates.findIndex(d=>d>until);
   if(i>0&&!parts.includes(i))parts.push(i);
  }
 }
 if(claims.size)parts.sort((a,b)=>a-b);
 for(let i=0;i<parts.length-1;i++){
  const day=dates[parts[i]]+offset;
  const present=group.filter(x=>unavailable(x)<=day&&!(x.fromDay42>day)&&!(x.loan?.end42<=day));
  if(!present.includes(p)||present.length<5)continue;
  const count=parts[i+1]-parts[i];
  if(recovery){
   fitness??=new Map();
   for(const [x,value] of recovery)fitness.set(x,value(day));
  }
  const rows=allocation42(t,present,load,rotation,fitness);
  // Compare the same dates with a fixed starting five. The diagnostic
  // never alters selection, substitution, willingness or a signed goal.
  const rank=rows.findIndex(x=>x.p===p);
  if(rank<5)firstFive+=count;
  minutes+=90*count*rows[rank].share;
  // Practice still affects rotation and fitness, but earns no match
  // bonus. Count only those friendlies in which this player could play.
  let official=count;
  if(practice49)for(let j=parts[i];j<parts[i+1];j++)if(practice49.has(dates[j])){
   official--;
   friendlies++;practiceMinutes+=90*rows[rank].share;
  }
  // A loan ending mid-season, a return and a recovery create different
  // groups. Only claims on the same fixtures compete with this player.
  let other=0,practice=0,before;
  for(const row of rows)if(row.p!==p){
   const x=row.p,base=target17[x.mood17?.role]||0,c=claims.get(x);
   const target=c&&official?Math.max(base,c.loan/90,day<=c.until?c.personal/90:0):base;
   other+=target;
   if(count>official)practice+=base;
   if(c&&official&&target>row.share&&present.length>5){
    // Charge only the part that was still achievable without the
    // arrival. Never bill a pre-existing shortage to this candidate.
    before??=allocation42(t,present.filter(y=>y!==p),load,rotation,fitness);
    const prior=before.find(y=>y.p===x).share;
    conflict49+=official*Math.max(0,Math.min(prior,target)-row.share);
   }
  }
  if(official&&spells)spells.push({count:official,share:rows[rank].share});
  periods.push({count,official,other,practice});
  otherClaims+=official*other;
  available+=count;
  standing+=count*target17[fitRole(t,p,present)];
 }
 const games=dates.length,share=games?minutes/(games*90):0;
 let expected=share>.88?7:share>.72?6:share>.56?5:share>.43?4:share>.3?3:p.age>21?2:share>.12?1:0;
 // Ninety minutes in a thin squad do not make every starter its star.
 // Balance the job suggested by minutes with the player's standing
 // among competing teammates, as for the original contracts. When
 // combined expectations exceed five full matches, use each player's
 // proportional share for the advice. Never rewrite a signed claim.
 if(available&&expected>2){
  const job=target17[expected];
  let room=0;
  // A friendly competes for places, but cannot cover a promise made
  // for official fixtures. The advice must not depend on whether a
  // teammate's recovery splits a run of dates into two periods.
  for(const {count,official,other,practice} of periods){
   room+=official*job*Math.min(1,5/(other+job));
   if(count>official)room+=(count-official)*job*Math.min(1,5/(practice+job));
  }
  const advice=(Math.min(standing,available*job)+room)/(2*available);
  while(expected>2&&advice<(target17[expected]+target17[expected-1])/2)expected--;
 }
 const competitive=available-friendlies;
 const target=Math.max(target17[role??expected]??0,competitive?goal/100:0);
 let excess=0,overbooked=0;
 for(const period of periods){
  const count=competitive?period.official:period.count;
  const gap=period.other+target-5;
  if(gap>1e-10){excess+=count*gap;overbooked+=count}
 }
 const assessed=competitive||available;
 const overload=assessed?excess/assessed:0;
 if(!competitive)for(const {count,other} of periods)otherClaims+=count*other;
 const trust=unit14(.5+(t.boss20?.words14||0)*.05+(modWorldDeals.relations21.bond(t,p)-50)*.006);
 const credibility=unit14(1-Math.max(0,target-share)*(1.55-trust*.65)-overload*(1-trust)*.16);
 const official49=friendlies?{available:available-friendlies,minutes:available===friendlies?0:Math.max(0,minutes-practiceMinutes)}:null;
 return {games,next:!!future,minutes,share,firstFive,credibility,role:expected,official49,
  available,otherClaims:assessed?otherClaims/assessed:0,overload,overbooked,
  claim49:90*target,conflict49:competitive?conflict49/competitive:0}
}
function lostPlace(before,after){
 const limit=Math.min(5,after.length);
 for(let i=0;i<Math.min(5,before.length);i++){
  const p=before[i].p;
  let j=0;
  while(j<limit&&p.id!==after[j].p.id)j++;
  if(j===limit)return p;
 }
 return null
}
function change42(t,group,p,load=0,rotation=.5,ordered=null){
 const owned=group.some(x=>x.id===p.id);
 const without=owned?group.filter(x=>x.id!==p.id):group;
 const a=(!owned&&ordered)||rank42(t,without,load),b=rank42(t,[...without,p],load);
 const rank=b.findIndex(x=>x.p.id===p.id);
 // A shortage is a count, never an imaginary rating for an empty shirt.
 const vacancy=a.length<5;
 // Keep the original addition then subtraction, even for near ties.
 let gain=0;
 if(!vacancy)for(let i=0;i<5;i++)gain=gain+b[i].value-a[i].value;
 const displaced=rank<5?lostPlace(a,b):null;
 let bench=0;
 for(let i=5;i<b.length;i++){
  const weight=Math.exp(-(i-5)/(1+rotation));
  if(a[i])bench+=(b[i].value-a[i].value)*weight;
  else bench+=weight*(1+rotation)/(1+Math.exp((b[4].value-b[i].value)/5))
 }
 return {gain,bench,rank,vacancy,displaced:displaced||null}
}
function impact42(w,t,p,scenario,pending41,until){
 if(t.outside42){
  const now=change42(t,t.roster.filter(x=>!x.young42),p),next=change42(t,externalFuture42(w,t),p);
  return {...now,successor:next.gain,nextVacancy:next.vacancy,share:minutes42(w,t,p,undefined,scenario).share}
 }
 const current=squad42(w,t),future=squad42(w,t,1,pending41);
 const now=change42(t,[...current.five,...current.bench],p);
 const next=change42(t,[...future.five,...future.bench],p);
 const path=minutes42(w,t,p,undefined,scenario,pending41,until);
 return {...now,successor:next.gain,nextVacancy:next.vacancy,share:path.share,conflict49:path.conflict49}
}
const levelFromWage42=weekly=>Math.max(1,Math.min(99,50+10*Math.log(Math.max(.01,weekly)/.62)/Math.log(2.95)));
// Forecast the uncovered work, not the number of transfers to force.
// Forecast risk only once per person. A signed return can cover a summer
// vacancy, a pending offer cannot, and neither plays in today's fixture.
function coverPlan42(t,d,players,next,q){
 if(!d?.plan||t.outside42||!d.secured42)return null;
 const plan=d.plan,secured=new Set(next.map(x=>x.id));
 const later=d.expected!=null;
 // Five starters and the two substitute jobs describe a matchday. The
 // same substitutes can absorb rotation and ordinary absences. Only
 // uncovered workload creates additional demand. The next summer has
 // its own turnover calculation, not today's fatigue or today's exits.
 const normal=5+(d.needSubs??matchGroup42-5)+(d.contingencies||0);
 const nextGroup=Math.max(matchGroup42,normal+(later?d.rest||0:0));
 const required=Math.max(matchGroup42,normal+(d.rest||0)+(later?0:(d.fitness||0)*plan.rotation));
 // A signed return can make the matchday squad larger than today's roster.
 const available=later?d.expected:d.ready42??Math.min(d.available??players.length,players.length);
 const immediate=Math.max(0,required-available);
 let expected=next.length,released=0;
 for(const p of players){
  if(d.departing42?.has(p.id)||p.coverSlot!=null||!p.contract)continue;
  const loss=continuityRisk42(p,d.quoteDay44);
  // Retirement or a request can also affect a longer agreement.
  // Do not free its salary or second-guess a signed new arrival.
  if(secured.has(p.id)){
   if(t.roster.includes(p)&&!p.loan?.must28)expected-=loss;
   continue;
  }
  expected+=1-loss;
  released+=loss*wage(p)*(p.loan?.share??1);
 }
 // The risk estimate and the legal minimum describe the same jobs.
 // Do not add them. A signed but suspended player keeps his pay.
 const future=Math.max(0,nextGroup-expected);
 const registration=Math.max(0,5-(d.entryReady44??Infinity));
 const gap=Math.max(immediate,future,registration);
 if(!gap)return null;
 // Use the ordinary weekly means per vacancy as a second search direction.
 // The incoming wage is already on the payroll forecast. An expected saving
 // shapes inquiries only. Financial approval still requires actual cover.
 const now=Math.max(0,d.wageRoom||0)/Math.max(1,immediate);
 const summer=Math.max(0,(d.wageRoom||0)+released)/Math.max(1,future,registration);
 const weekly=later||!immediate?summer:now;
 const reference=Math.min(q,levelFromWage42(weekly));
 return {gap,immediate,future,registration,reference,weekly,expected,required,available};
}
function recruitmentNeed(t,forecast=null){
 // In depth21 pupils share storage with the professionals. An academy
 // prospect cannot already occupy the job he is applying for.
 const roster=forecast?.roster||t.roster,load=forecast?.workload||0;
 const players=t.outside42?roster.filter(x=>!x.young42):roster;
 const ranked=rank42(t,players,load),five=ranked.slice(0,5).map(x=>x.p);
 // q is the observed level at the edge of the lineup, never a gate.
 // Empty clubs start their search from the weekly money they can spend.
 const q=five.length?overall(five.at(-1)):levelFromWage42((forecast?.wageRoom||0)/5);
 const preferred=t.policy21?.wanted||(t.style<.33?'mass':t.style>.66?'power':'aim');
 const gap=k=>q-five.reduce((s,p)=>s+p[k],0)/Math.max(1,five.length)+(k===preferred?5:0)+(k==='stamina'&&forecast?load*forecast.fatigue*4:0);
 const attr=traits.slice().sort((a,b)=>gap(b)-gap(a))[0];
 const next=forecast?.secured42??players.filter(p=>p.contract>1&&!p.loan||p.loan?.must28);
 const nextRank=rank42(t,next),incumbents=new Set(five.map(p=>p.id));
 const bench=nextRank.filter(x=>!incumbents.has(x.p.id));
 // Each place gets its own comparison. A substitute can move up only
 // once. Signed returns and arrivals can already cover a future opening.
 const places=ranked.slice(0,5).map(x=>{
  const signed=next.some(a=>a.id===x.p.id);
  const risk=forecast?.departing42?.has(x.p.id)?1:signed||x.p.contract===1||x.p.loan?continuityRisk42(x.p,forecast?.quoteDay44):1;
  return {...x,risk};
 }).sort((a,b)=>b.risk-a.risk);
 let exposure=0,used=0;
 for(const x of places){
  // Use likely departures to assess how deep into the bench the club
  // might have to reach. A small risk is not a certain vacancy.
  const cover=bench[Math.floor(used)];
  x.cover=cover?.value;
  const gap=cover?Math.max(0,x.value-cover.value):Math.max(0,x.value-(ranked.at(-1)?.value??0));
  x.priority=x.risk*(1+Math.log1p(gap));
  exposure+=x.priority;used+=x.risk;
 }
 // Compare the understudies actually available together on each
 // published match date. No advance knowledge of future injuries.
 const absences=forecast?.absences42;
 const coverDates=absences?.near.map(date=>{
  const fit=players.filter(x=>!(absences.returnDays.get(x.id)>date));
  return {date,fit,ranked:fit.length<players.length?rank42(t,fit,load):null};
 });
 const coverPlan=coverPlan42(t,forecast,players,next,q);
 return {q,attr,depth:forecast,coverPlan,coverDates,best:five.length?Math.max(...five.map(p=>p[attr])):q,youth:players.filter(p=>p.age<=22).length,
  ranked,players,next,nextRank,places,exposure,changes:new WeakMap()};
}
function marginal42(t,p,need){
 if(need.changes?.has(p))return need.changes.get(p);
 const d=need.depth,rotation=d?.plan.rotation??.5;
 const current=change42(t,need.players||t.roster,p,d?.workload||0,rotation,need.ranked);
 const next=need.next?change42(t,need.next,p,0,rotation,need.nextRank):current;
 // One recruit can cover one opening. Do not count the same immediate
 // improvement twice or give an ageing prospect a full career horizon.
 let cover=0;
 if(need.places?.length){
  const style=t.policy21?.wanted||(t.style<.33?'mass':t.style>.66?'power':'aim');
  const value=score42(t,p,traits.includes(style)?style:'aim',0);
  for(const x of need.places){
   if(x.cover==null)continue;
   const step=Math.min(value,x.value)-x.cover-Math.max(0,current.gain);
   cover=Math.max(cover,x.risk*step);
  }
  cover/=1+Math.exp((p.age-33)/2.15);
 }
 const result={...current,successor:next.gain,nextVacancy:next.vacancy,nextRank:next.rank,cover};
 if(need.coverPlan){
  // An empty bench cannot be compared with the skill of an incumbent.
  // Value an option to play, without assigning a start or promising minutes.
  const {immediate,reference}=need.coverPlan;
  const future=Math.max(need.coverPlan.future,need.coverPlan.registration||0);
  const dates=d.near42,back=Math.max(p.injuredUntil||0,p.suspended20||0);
  // The registration date is kept on the same calendar as the report,
  // even when the vacancy is in the next season. An unavailable player
  // can still strengthen the group afterwards, not fill this opening.
  const entry=Number(!(back>d.entryDate44));
  const ready=d.expected!=null?entry:back&&dates?.length?dates.filter(day=>day>=back).length/dates.length:
   Number(!(back>d.coverDay42));
  const usable=unit14(overall(p)/Math.max(1,reference));
  const lasting=1/(1+Math.exp((p.age-33)/2.15));
  // Two missing colleagues do not let an injured candidate cover
  // twice as many dates. First limit the assignment to one person.
  result.shifts={now:unit14(immediate)*ready*modCorePlayers.capacity12(p.fit),
   later:entry*unit14(future)*d.plan.insight*lasting,usable};
 }
 need.changes?.set(p,result);
 return result;
}
function relief42(t,p,need,current){
 const dates=need.coverDates;
 if(!dates?.length)return 0;
 const {plan,workload}=need.depth;
 let value=0;
 for(const {date,fit,ranked} of dates){
  if(!ranked||p.injuredUntil>date||p.suspended20>date)continue;
  const impact=change42(t,fit,p,workload||0,plan.rotation,ranked);
  // Uncovered starts and the loss of the next reserve matter separately.
  // Subtract the gain already credited for an ordinary week.
  const gap=impact.vacancy?Math.max(0,5-impact.rank):impact.gain;
  value+=Math.max(0,gap-Math.max(0,current.gain))+
    Math.max(0,impact.bench-current.bench)*plan.rotation;
 }
 return value*plan.insight/dates.length;
}
// One consistent downside scenario for the sporting decision and for
// the minutes a manager is prepared to promise. No private ability.
function lowerReport49(p){
 if(!(p?.margin49>0&&p.confidence<100))return p;
 const low={...p,confidence:100,margin49:0};
 for(const key of traits)low[key]=Math.max(1,p[key]-p.margin49);
 return low;
}
function recruitScore(buyer,p,fee,need,loan=false,summer=false,ends=false){
 const spendable=spending44(buyer,need.depth);
 // A loan search first compares sporting fit without a quote. A
 // negative opening balance cannot rule out a fully sponsored player.
 if(p.loan||spendable<fee&&(!loan||fee!==0))return -Infinity;
 const rating=overall(p),d=need.depth,policy=d?.plan||plans14(null,buyer);
 const x=marginal42(buyer,p,need),load=d?.workload||0;
 const pressure=d?.pressure||0;
 // When the job is vacant the last remaining player may be completely
 // outside today's means. Compare against feasible recruitment instead.
 const qualityGap=rating-(x.vacancy?need.build?.reference??need.q:need.q);
 const improvement=x.vacancy?Math.max(0,5-x.rank)+qualityGap*.48:x.gain;
 // Separate the contribution of the displaced starter on the bench.
 const depth=x.bench*(.16+.30*policy.rotation+.08*Math.min(2,load));
 const access=1/(1+Math.exp((x.rank-5-policy.rotation)*1.2));
 const future=x.nextVacancy?Math.max(0,5-x.nextRank)+qualityGap*.48:x.successor;
 const succession=loan||ends?0:Math.max(x.cover,future-Math.max(0,improvement))*
  policy.insight*(.26+.5*policy.youth);
 const training=loan?0:Math.max(0,(p.potential??rating)-rating)*policy.youth*
  (.06+.22*access)/(1+Math.exp((p.age-24)/2));
 const uncertainty=(100-(p.confidence??100))*.025*(1-policy.risk)*policy.insight;
 const style=Math.max(0,p[need.attr]-need.best)*.16;
 const age=Math.max(0,p.age-29)*(.13+.47*policy.youth);
 const cover=d?coverScore14(buyer,p,need,d,x.shifts,loan||ends,summer):-Infinity;
 const cost=fee/Math.max(1,spendable)*(2+policy.finance);
 const contribution=improvement+depth+succession+style+training-age-uncertainty-
  (1-access)*(policy.finance+policy.insight)*3-(1+policy.finance)*Math.max(0,-pressure)*.55;
 const relief=summer?0:relief42(buyer,p,need,x);
 const value=Math.max(contribution,cover)+relief-cost;
 // With the match group covered, a short loan depends on its value
 // over today's alternatives. Re-rank near the low end of the report.
 // Compare this downside with the generic uncertainty allowance, never
 // charge both. No private ability, new observation or synthetic error.
 if(loan&&value>0&&p.margin49>0&&p.confidence<100&&
    d?.ready42>=matchGroup42&&!(need.coverPlan?.immediate>0)){
  const low=lowerReport49(p);
  const downside=recruitScore(buyer,low,fee,need,loan,summer,ends);
  const central=Math.max(contribution+uncertainty,cover)+relief-cost;
  return Math.min(value,central-(central-downside)*(1-policy.risk)*policy.insight);
 }
 return value;
}
function coverScore14(t,p,need,d,shifts,ends,summer){
 const {plan,pressure,workload}=d,q=need.q,r=overall(p);
 const fit=modCorePlayers.capacity12(p.fit);
 const flexible=!t.roster.some(x=>x.profile===p.profile&&x.fit>=p.fit);
 const health=(p.med12?.injuries?.length||0);
 const readiness=fit*p.stamina/100-(1-fit)-Math.log1p(health)*.18;
 const affordable=1-wage(p)/Math.max(.001,modCorePlayers.scale11(q));
 const style=(p[need.attr]-r)*.19+Number(flexible)*.85+(modCorePlayers.timeContribution(p)-modCorePlayers.timeContribution({...p,aim:q}))*.8;
 const experience=Number(p.age>=27)*(1-plan.youth);
 // No ranking cutoff: a cheap specialist can fill an uncovered role.
 const urgency=pressure*(1+plan.insight)+Math.max(0,5-(d.expected??d.ready42??d.available));
 let role=(r-q)*.27+urgency;
 if(shifts){
  // A substitute can cover part of the match even if he cannot
  // displace the fifth starter. Use the share of the missing shift
  // he can cover, comparing his relative level with the first team.
  // Today's and next season's use are alternatives, not two rewards.
  const {immediate}=need.coverPlan;
  const future=Math.max(need.coverPlan.future,need.coverPlan.registration||0);
  const level=(1+plan.ambition)*Math.log(Math.max(1,r)/Math.max(1,q));
  const now=summer?0:shifts.now*(immediate*(1+plan.insight)+level-role);
  const later=ends?0:shifts.later*(future*(1+plan.insight)+level-role);
  role+=shifts.usable*Math.max(0,now,later);
 }
 return role+style+readiness*(1+Math.min(1,workload))+
  experience+affordable*(1+plan.finance)-1.6;
}
function flowFee16(buyer,n){modWorldFinance.flow(buyer,'fees',n)}
function initiative42(w,t,need,mid=true){
 const current=need.depth,policy=current.plan;
 const urgency=current.pressure+.5*policy.ambition+.4*policy.risk+(5-Math.min(5,current.ready42??current.available));
 const immediate=(mid?.27:.58)+.31*policy.insight+.12*policy.ambition+
  .45*Math.tanh(urgency)+modWorldPrices.urgency28(w,current);
 // Keeping a full squad is not the same decision as being satisfied
 // with every place in it. A search still need not end in a purchase.
 const liquid=Math.max(0,t.cash-modWorldDeals.due20(w,t)-(t.playerDue11||0)-(t.salaryDue22||0));
 const room=Math.max(0,current.wageRoom);
 const means=(liquid/(liquid+modCorePlayers.valueFrom(need.q))+room/(room+modCorePlayers.scale11(need.q)))/2;
 const purpose=means*(policy.ambition*(1-policy.finance*.5)+Math.log1p(need.exposure)*policy.insight);
 return 1-(1-unit14(immediate))*Math.exp(-purpose);
}
// Compare the lowest projected balance with the cash still free after
// signing. Existing pay runs out on the actual contract dates. Projecting
// today's whole payroll gap for every future year would count it twice.
function pledgedPay44(w,weeks,heldPay,delayedPay,school){
 let offset=0;
 if(school)for(const x of school){
  const wait=52*Math.max(0,modWorldDeals.portion11(w,x.day)-modWorldDeals.portion11(w));
  offset+=Math.min(weeks,wait)*x.weekly;
 }
 if(!delayedPay)return weeks*heldPay-offset;
 const wait=52*Math.max(0,modWorldDeals.portion11(w,164)-modWorldDeals.portion11(w));
 return weeks*(heldPay-delayedPay)+Math.max(0,weeks-wait)*delayedPay-offset;
}
// Match the cumulative balance to the cost through this date. A short
// contract stops costing wages but the amount paid remains spent. A
// pre-contract and an immediate offer for one player are alternatives.
function pendingCost49(t,plan,schedule,year,opening=false){
 const through=opening?year-1:year;
 let cost=0;
 for(const x of schedule){
  const weekly=x.adjust?modWorldFinance.levelPay49(x.weekly,t.division,plan.outlook?.field49?.division):x.weekly;
  const direct=x.fee+x.initial+(year?x.later:0)+52*weekly*Math.min(through,x.span);
  const summer=x.summer;
  cost+=summer?Math.max(direct,summer.fee+52*summer.weekly*Math.min(through,summer.span)):direct;
 }
 return cost;
}
function funding42(w,t,p,terms,held=0,heldPay=0,plan=modWorldFinance.commitment42(w,t,p,terms),futurePay=0,heldLater=0,delayedPay=0,school,schedule49){
 if(!plan.ok)return Infinity;
 // In all offers accepted together, the earlier wages, advances and
 // first instalment must leave room for the second instalment on day 1.
 if(heldLater){
  const next=plan.rows.find(row=>row.year===w.year+1);
  const payroll=plan.rows[0].remaining?pledgedPay44(w,52*(1-modWorldDeals.portion11(w)),heldPay,delayedPay,school):0;
  const due=schedule49?pendingCost49(t,plan,schedule49,1,true):heldLater+held+payroll;
  if(!next||next.dayOne44<due-.0001)return Infinity;
 }
 let lowest=plan.today-held;
 for(const row of plan.rows){
  if(row.year>w.year+plan.years)continue;
  const weeks=52*(row.remaining?1-modWorldDeals.portion11(w):1);
  // Signed terms are already part of the actual payroll forecast.
  const pay=heldPay+(row.year===w.year+1?futurePay:0);
  const later=row.year>w.year?heldLater:0;
  const cost=schedule49?pendingCost49(t,plan,schedule49,row.year-w.year):
   held+later+pledgedPay44(w,weeks,pay,row.remaining?delayedPay:0,row.remaining?school:null);
  const room=row.cash-cost;
  if(cost>0&&room<-.0001)return Infinity;
  lowest=Math.min(lowest,room);
 }
 return unit14((plan.today-lowest)/Math.max(1,plan.today));
}
// Rank an agreed package against retaining the current group (score zero).
// A scout supplies the football estimate. Only the employer's actual
// counter and the negotiated salary are used for the financial exposure.
// Neither a future sale nor a hoped-for renewal is spendable money.
// A credible development loan can improve the prospect of a later
// sale. Only use previous borrowers' delivery, an observable opening in
// their team and the buyer's own scout report. No imagined bid or cash.
function placement42(w,t,p,share,years){
 if(!(years>1&&t.loanLinks27&&p.potential>overall(p))||t.outside42)return 0;
 let chance=0;
 for(const id of Object.keys(t.loanLinks27)){
  const other=w.teams[id];
  if(!other||other===t||other.insolvent22||banned(other,w.year)||other.withdrawn22===w.year||
    modWorldDeals.linked21(w,t.id,id)||!modWorldLoans.hasLoanFixtures14(w,other))continue;
  const trust=modWorldLoans.memory27(w,t,other).trust;
  if(trust<=0)continue;
  const group=other.roster.filter(x=>x.id!==p.id&&x.contract>0&&x.coverSlot==null);
  const ahead=group.reduce((n,x)=>n+unit14(.5+(signal42(w,x,other)-overall(p))/5),0);
  const access=1/(1+Math.exp(ahead-5));
  chance=Math.max(chance,Math.max(0,access-share)*unit14(trust));
 }
 return chance*unit14((p.confidence??0)/100)*unit14((years-1)/years);
}
// Estimate from the buyer's report. Only a general exit right limits
// the current sale. A relegation option becomes payable only if activated.
function resale45(report,plan,options){
 const rating=overall(report);
 const runway=Math.max(0,(report.potential??rating)-rating)*plan.youth/(1+Math.exp((report.age-26)/3));
 const reference=modCorePlayers.valueFrom(rating+runway);
 return {reference,available:Math.min(reference,options?.buyout||Infinity)};
}
// Only the coverage already sought in an actual, timely offer can
// disappear. A loan with the parent paying all wages can still fill
// that job. Price estimates and unrelated shortlists do not qualify.
function overlap49(w,t,p,need,school,loan,ends){
 const d=need.depth;
 if(!(need.coverPlan?.immediate>0))return 0;
 const pending=new Set(),date=d.coverDay42;
 function include(o,due){
  if(o.id===p.id||o.year!=null&&o.year!==w.year||o.until<w.day||!(due>=w.day&&due<=date))return;
  const earlier=o.from?modWorldAbroad.employer42(w,o.from)?.roster.find(a=>a.id===o.id):
   modWorldMarket.registeredPlayer(w,o.owner,o.id);
  if(!earlier||earlier.loan||w.nationalCamp?.end>=date&&modWorldInternationalDuty.awayOnDuty(w,earlier))return;
  // Use the buyer's current estimate, including publicly known bans.
  const seen=report9(w,t,earlier);
  if(!(seen.injuredUntil>date||seen.suspended20>date))pending.add(o.id);
 }
 for(const o of w.tenders28||[])if(o.buyer===t.id&&!modWorldMarket.deferred14(w,o.owner))include(o,o.due);
 for(const o of w.crossBids42||[])if(o.to===t.id)include(o,o.due);
 for(const o of modWorldIncoming.both42(w))if(o.buyer===t.id&&!modWorldMarket.deferred14(w,o.owner))include(o,o.until);
 const count=pending.size+(school?.filter(o=>o.day>=w.day&&o.day<=date).length||0);
 if(!count)return 0;
 // No penalty for an imagined surplus. At most the current gap
 // and the urgency it generated can be lost to concurrent bids.
 const plan=need.coverPlan,covered=Math.min(count,plan.immediate);
 const together={...need,depth:{...d,pressure:d.pressure-Math.min(covered,Math.max(0,d.pressure))},
  coverPlan:{...plan,immediate:plan.immediate-covered},changes:new WeakMap()};
 const loss=recruitScore(t,p,0,need,loan,false,ends)-recruitScore(t,p,0,together,loan,false,ends);
 return Math.max(0,loss);
}
// This is an opportunity cost when choosing between two accepted
// packages. It never enters commitment42, a salary limit or a ledger.
// Use the same public history and appearance convention as package42.
function exposure49(terms,history,current,next,years){
 const x=terms.options20;
 const goals=(history?.goals||0)/((history?.minutes||0)/90+5);
 const season=forecast=>{
  if(!forecast)return 0;
  const {available,minutes}=forecast.official49||forecast;
  const games=minutes/90;
  return Math.min(available,games*1.25)*(x.appearance||0)+games*goals*(x.goal28||0);
 };
 // Count the remaining official dates once. The outlook for the next
 // roster is a reference for full years, never an extra contract year.
 return season(current)+years*season(next);
}
function samePackage49(previous,fixed){
 if(!fixed||previous.role!==fixed.role||previous.years!==fixed.years||previous.fee!==fixed.fee)return false;
 const a=previous.options20,b=fixed.options20;
 if(!a||!b||b.appearance||b.goal28)return false;
 for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
  if(key!=='appearance'&&key!=='goal28'&&key!=='sign28'&&a[key]!==b[key])return false;
 }
 return true;
}
function strategy42(w,t,p,need,sport,offer){
 const {deal,fee,now=fee,start=w.day,held=0,heldPay=0,heldLater=0,delayedPay=0,school,futurePay=0,schedule49,sellOn=0,absence=0}=offer;
 const F=modWorldFinance,D=modWorldDeals;
 const reject={score:-Infinity};
 if(!deal?.willing||!(deal.weekly>0&&deal.years>0&&fee>=now&&now>=0&&deal.fee>=0))return reject;
 const terms={...deal,fee:now+deal.fee,instalment:fee-now,start,summer42:offer.summer42};
 const horizon=schedule49?.reduce((last,x)=>Math.max(last,x.span,x.summer?.span||0),1)??1;
 const plan=F.commitment42(w,t,p,terms,undefined,horizon);
 const strain=funding42(w,t,p,terms,held,heldPay,plan,futurePay,heldLater,delayedPay,school,schedule49);
 if(!Number.isFinite(strain))return reject;
 // A first report may justify a long-term approach. If the agreed
 // job actually stops this summer it cannot solve next year's gap.
 if((need.coverPlan?.future||need.coverPlan?.registration)&&deal.years===1&&!w.finished&&start<164&&!offer.summer42){
  sport-=recruitScore(t,p,0,need)-recruitScore(t,p,0,need,false,false,true);
 }
 const d=need.depth,policy=d.plan;
 const initial=!terms.summer42&&plan.rows[0].remaining?52*(1-D.portion11(w,start)):0;
 const weeks=initial+plan.years*52;
 const nextPay=plan.nextWeekly49??deal.weekly;
 const cost=fee+deal.fee+weeks*deal.weekly+plan.years*52*(nextPay-deal.weekly);
 const pay=F.shortTerm42(w,t);
 const coverage=need.players.length<matchGroup42?F.payCoverage42(w,t,pay):0;
 const free=Math.max(0,t.cash-plan.due-(pay.total-coverage)-held-pledgedPay44(w,pay.weeks,heldPay,delayedPay,school));
 const upfront=terms.fee+(start===w.day?pay.weeks*deal.weekly:0);
 // Compare the room lost for other vacancies in the *same* year,
 // after the signed returns and this candidate have been considered.
 // A pre-existing deficit isn't attributed to the newcomer. Neither
 // the stressed scenario nor replacement estimates become extra bills.
 let exposed=0,other=0,uncovered=0,paid=terms.fee,coverUsed=0;
 const caution=policy.finance*(1-policy.risk);
 for(const row of plan.rows){
  const n=row.year-w.year;
  if(n>Math.max(horizon,plan.years))break;
  const salary=row.remaining?initial*deal.weekly:n<=plan.years?52*nextPay:0;
  // A bill on the first day precedes this year's wages. Only the
  // amounts already committed by then can contribute to the deficit.
  const instalment=n===1?terms.instalment:0;
  if(row.priorDue49)exposed=Math.max(exposed,Math.min(paid+instalment,row.priorDue49));
  const pending=schedule49?pendingCost49(t,plan,schedule49,n):0;
  if(schedule49&&n&&row.dayOne44!=null){
   // A previous invoice falls before the next season's receipts. A
   // competing offer with no instalment can still consume its funding.
   const byThen=pendingCost49(t,plan,schedule49,n,true);
   exposed=Math.max(exposed,Math.min(paid+instalment,byThen,byThen-row.dayOne44));
  }
  paid+=salary+instalment;
  if(n>Math.max(1,plan.years)){
   // Beyond our own term, weigh only the identified cost at risk.
   // Additional offers can fall through. Never require a signature.
   exposed=Math.max(exposed,Math.min(paid,pending,pending-row.cash));
   continue;
  }
  const c=row.cover;
  const succession=c?c.starters+c.rotation*policy.rotation+c.upgrade*policy.ambition:0;
  // The replacement ledger prices departures. If a team started the
  // year short, there is no previous wage for the missing substitute.
  // Compare both estimates for the same jobs, never sum them or invent
  // an expense. Even one expensive starter can eat the whole allowance.
  const staffing=need.coverPlan;
  const remainingSlots=staffing?(n?Math.max(staffing.future,staffing.registration||0):staffing.immediate)-Number(salary>0):0;
  const reservePay=n<=1&&remainingSlots>0?Math.max(0,remainingSlots)*
   Math.min(staffing.weekly,modCorePlayers.scale11(staffing.reference))*(n?52:initial):0;
  const cover=Math.max(succession,reservePay);
  other=Math.max(other,cover);
  // How much of this wage would have to be met from reserves instead
  // of this year's business? Include the other posts the desk expects
  // to cover. Count at most the new wage, never the existing shortfall.
  const gap=row.payroll+row.fixed+row.instalments+policy.insight*cover-row.income;
  uncovered+=Math.min(salary,Math.max(0,gap));
  const stress=caution*(Math.max(0,row.cash-row.downside)+row.conditional);
  const prior=schedule49?pending:
   held+(n?heldLater:0)+pledgedPay44(w,52*(row.remaining?1-D.portion11(w):1),heldPay,row.remaining?delayedPay:0,row.remaining?school:null)+(n===1?52*futurePay:0);
  const room=row.cash-prior-stress;
  // Cash includes earlier seasons, but not unsigned replacements.
  // Reserve only this year's estimate once in each annual pay gap.
  // Compare cumulative cash with the matching cumulative estimate.
  coverUsed+=policy.insight*cover;
  exposed=Math.max(exposed,Math.min(paid,coverUsed-room));
 }
 // Beyond this contract only an actual shortfall against already
 // signed obligations counts. The same reserve may be at risk on
 // several dates. Take the peak once and no more than our own outlay.
 exposed=Math.max(exposed,Math.min(paid,plan.late49||0));
 // Compare with one place on this club's own budget. A cash reserve
 // is available once, recurring capacity each season. Later seasons
 // carry less certainty, including how long the player remains useful.
 const places=Math.max(matchGroup42,d.target),annual=Math.max(0,plan.recurring);
 const years=weeks/52;
 const resource=Math.max(1,free+annual*Math.sqrt(years));
 const squeeze=Math.log1p(places*exposed/resource)+Math.log1p(upfront/Math.max(1,free));
 const future=start>w.day||w.finished||w.day>=164;
 const expected=minutes42(w,t,p,deal.role,future?'next':undefined);
 const conflict=expected.conflict49+Math.max(0,(D.target17[deal.role]??0)-expected.share)+Math.max(0,absence-.4)*(D.target17[deal.role]??0);
 const x=marginal42(t,p,need);
 const youth=x.displaced;
 const blocked=youth&&youth.contract>1&&!youth.loan?expected.share/(1+Math.exp((youth.age-23)/2)):0;
 // An unexpired contract can preserve resale flexibility. Its value
 // depends on the report, likely exposure, age and any sell-on share.
 // This can soften only the cost of tying up resources, never the bill.
 const placement=placement42(w,t,p,expected.share,years);
 // The price of transfer rights depends on playing time. A vacant
 // reserve place helps the sporting grade. Only a shortfall in the
 // starting five can by itself justify a full match's use of the rights.
 const investment=fee+deal.fee;
 const relief=future?0:Math.min(x.shifts?.now||0,Math.max(0,5-(d.ready42??need.players.length)));
 // placement42 estimates the extra minutes beyond the home share.
 // Count only that increment, just as in the resale estimate below.
 let route=unit14(expected.share+placement),next;
 let use=unit14(Math.max(route*places/5,relief));
 if(use<1&&investment>0&&(deal.years>1||future)){
  next=future?expected:minutes42(w,t,p,deal.role,'next');
  route=Math.max(route,next.share);
  const back=Math.max(p.injuredUntil||0,p.suspended20||0);
  const staffing=d.expected??need.coverPlan?.expected??matchGroup42;
  const absent=back>d.entryDate44?0:Math.max(need.coverPlan?.registration||0,5-staffing);
  const opening=unit14(Math.max(next.share*places/5,absent));
  const growth=Math.max(0,(p.potential??0)-overall(p));
  const potential=growth/(1+growth+Math.max(0,need.q-overall(p)));
  const prospect=potential*policy.youth*(p.confidence??0)/100;
  use=Math.max(use,opening+(1-opening)*prospect);
 }
 // Only the economic appraisal changes. Count the payment exactly once,
 // including a deferred part. Neither a scout nor a forecast grants cash.
 const backing=Math.max(.001,resource*(1-policy.insight*(1-use)));
 const tied=Math.log1p(places*((cost-investment)/resource+investment/backing));
 // A release can limit both estimated upside and recovery of the actual
 // outlay. A sell-on share applies only to profit over the fixed price.
 // Neither estimate is income or a floor under what a rival might bid.
 let recoverable=1;
 if(investment>0||sellOn||deal.options20?.buyout){
  const {reference,available}=resale45(p,policy,deal.options20);
  const share=D.resaleProfit45(fee,sellOn,available);
  recoverable=(available-share)/Math.max(reference,investment);
 }
 const marketable=(expected.share+placement)*(p.confidence??0)/100*recoverable*
  Math.max(0,years-1)/Math.max(1,years)/(1+Math.exp((p.age+years-29)/2));
 const risk=(1+policy.finance)*(1-policy.risk);
 const retention=1-marketable*(t.board20?.growth??0);
 // A sporting forecast, never a rise in attributes or a promise of use.
 const development=placement*policy.youth*Math.max(0,(p.potential??0)-overall(p))/(1+Math.exp((p.age-24)/2));
 sport+=development;
 // A euro spent on wages above ordinary means also buys less
 // flexibility for the next vacancy or investment. Compare that draw
 // with authorised reserves plus the annual budget of a single place.
 const flexibility=Math.max(1,free*D.careerSupport21(w,t).room+annual/places);
 // A reserve who can realistically cover normal reserve minutes has
 // no extra idle cost. Otherwise compare the unproductive rights with
 // a normal salary over this contract. The benchmark is independent
 // of the negotiated wage. A more expensive wage cannot buy approval.
 const service=weeks*modCorePlayers.scale11(overall(p));
 const reserve=unit14(route/D.target17[2]);
 const idle=fee*(1-use)*(1-reserve)*retention;
 const pressure=uncovered*caution/flexibility+idle/Math.max(.001,service);
 // The other bid can fall through. Never book it as an arrival.
 let overlap=0;
 if(idle>0&&!future){
  const loss=overlap49(w,t,p,need,school,false,deal.years===1);
  if(loss>0)overlap=Math.max(0,Math.min(sport,loss))*policy.insight*(1-use)*(1-reserve);
 }
 // The annual headroom and the dated shortfall are separate risks.
 // Reserve the immediate part of a split price and personal offers once.
 const timing=F.payPressure44(w,t,p,terms,{held,heldPay,delayedPay,school});
 const penalty=(timing?.penalty??0)+(Math.max(0,sport)*pressure+overlap)/(1+pressure)+
  tied*retention*(policy.finance+risk)+squeeze*(policy.insight+caution)+
  strain*risk+policy.insight*(conflict*(3+policy.ambition)+blocked*policy.youth);
 let comparison49=0;
 if(offer.history49&&sport>penalty&&(deal.options20?.appearance||deal.options20?.goal28)){
  if(plan.years&&!next)next=expected.next?expected:minutes42(w,t,p,deal.role,'next');
  const current=initial&&!expected.next?expected:null;
  const exposure=exposure49(deal,offer.history49,current,next,plan.years);
  // Marginal cost in the same units as tied, without changing this
  // bid's admissibility or its grade against another player.
  comparison49=Math.log1p(places*exposure/resource*Math.exp(-tied))*retention*(policy.finance+risk);
 }
 return {score:sport-penalty,sport,penalty,comparison49,upfront,instalment:terms.instalment,weeks,cost,other,exposed,annual,free,marketable,placement,development,blocked,uncovered,flexibility,timing};
}
// A place in the five and both substitute jobs compete for the same
// means. Count employment here. Short-term unavailability is assessed
// separately on match dates. An offer consumes room, not a vacant job.
function building42(w,t,need,held=0,heldPay=0,delayedPay=0,school){
 const count=need.players.filter(p=>p.contract>0&&p.coverSlot==null).length;
 const places=matchGroup42-count;
 if(places<=0||w.custom||w.finished||t.outside42)return null;
 const {plan,wageRoom}=need.depth;
 const pay=modWorldFinance.shortTerm42(w,t);
 const due=modWorldFinance.dueNow42(w,t);
 // The bank has reserved the existing payroll before quoting its line.
 const funds=spending44(t,need.depth,w),drawn=funds>t.cash;
 const committed=held+(drawn?0:pay.total-modWorldFinance.payCoverage42(w,t,pay))+pledgedPay44(w,pay.weeks,heldPay,delayedPay,school);
 const liquid=Math.max(0,funds-committed-due);
 // Estimate a share for the scout. Only current commitments are set
 // aside when bidding. A particular player can justify a larger share.
 const stake=plan.risk*(1-plan.finance);
 const fraction=1/places+(1-1/places)*stake;
 const reserve=committed+(1-fraction)*liquid;
 const weekly=Math.max(0,wageRoom);
 const affordable=levelFromWage42(weekly*fraction);
 const reference=need.q-Math.max(0,need.q-affordable)*plan.insight;
 const priority=(1-stake)*(plan.insight+plan.finance*(1-plan.risk));
 return {places,starters:Math.max(0,5-count),reserve,committed,liquid,weekly,priority,weeks:pay.weeks,reference};
}
// How many other shares does this choice put at risk? Cash today and
// recurring pay can bind on the same job. Count the tighter constraint
// once. A positive bid stays possible even if it is the only one.
function spread42(build,fit,now,weekly){
 if(!build||build.places<=1||!(fit>0))return fit;
 const portion=(cost,room)=>cost<=0?0:room>0?Math.min(1,cost/room):1;
 const cash=portion(now+weekly*build.weeks,build.liquid);
 const pay=portion(weekly,build.weekly);
 const atRisk=Math.max(0,build.places*Math.max(cash,pay)-1);
 return fit/(1+atRisk*build.priority);
}
// Compare real quotes, not cloned prices. Each offer has already gone
// through the player's desk. This comparison cannot bind either party.
// It gives the same answer when opened from the owner's list of bids.
function package44(w,t,offers,held=0,heldPay=0,heldLater=0,school,schedule49){
 const F=modWorldFinance,M=modWorldMarket,C=modWorldCompetitions,D=modWorldDeals;
 const reject=reason=>({ok:false,reason});
 if(w.custom||w.finished||w.day>=C.cupDays[0]||w.registered42===w.year||t.insolvent22||w.teams[t.id]!==t||t.withdrawn22===w.year||
    t.founded21?.wait42===w.year||t.pending22&&!C.registrationOpen42(w,t))return reject('Inschrijving is gesloten.');
 const gap=entryGap44(w,t),seen=new Set();
 if(!Number.isFinite(gap))return reject('De basisvoorzieningen ontbreken.');
 if(!offers.length||offers.length>modWorldLoans.availablePlaces(w,t))return reject('Geen vrije registratie.');
 let weekly=0,fee=0,instalment=0,years=0,price=0,promotion=0;
 const group44=[],byDay=new Map();
 for(const x of offers){
  const {p,deal:d,seller:s}=x;
  if(!p||seen.has(p.id)||(s?w.teams[s.id]!==s||!D.canRelease11(w,s,p):!w.free.includes(p))||t.roster.some(a=>a.id===p.id)||s===t||
     D.linked21(w,t.id,s?.id)||p.loan||p.coverSlot!=null||M.agreement14(w,p)||x.deferred||x.pre42||x.bid?.loan||
     x.bid?.expiry||!d?.willing||!(d.weekly>0)||![1,2,3,4].includes(d.years))return reject('Geen afzonderlijk beschikbaar voorstel.');
  const report=report9(w,t,p);
  const due=x.due??M.decision42(w,s?.id||'free',p.id)??w.day;
  if(!Number.isInteger(due)||due<w.day||due>=C.cupDays[0]||report.injuredUntil>=C.cupDays[0]||
     report.suspended20>=C.cupDays[0])return reject('Niet tijdig beschikbaar.');
  if(d.options20?.split&&(!s||x.fee>=modWorldPrices.clause28(p)))return reject('Geen termijn bij deze overdracht.');
  const later=d.options20?.split?Math.floor(x.fee/2):0;
  const permission=M.permitBid11(w,t,x.fee,d.fee,d.weekly,false,false,later);
  if(!permission.ok)return reject(permission.reason);
  if(!D.withinOwner21(t,x.fee,d.weekly,w))return reject('Het bod valt buiten het mandaat.');
  seen.add(p.id);
  const upfront=x.fee-later+(d.fee||0);
  weekly+=d.weekly;fee+=upfront;instalment+=later;years=Math.max(years,d.years);
  price+=x.fee;promotion+=d.options20?.extra||0;
  byDay.set(due,(byDay.get(due)||0)+upfront);
  group44.push({report,weekly:d.weekly,years:d.years,options20:d.options20,due,fee:upfront});
 }
 weekly=F.round9(weekly);
 // One mandate and recovery budget apply to the entire group. A split
 // defers payment, never the agreed acquisition price on the mandate.
 const permission=modWorldLicence.permit11(w,t,'transfer',fee+instalment,52*weekly);
 const mandate=D.withinOwner21(t,price,weekly,w);
 const payments=Array.from(byDay,([day,fee])=>({day,fee})).sort((a,b)=>a.day-b.day);
 const terms={group44,fee,weekly,years,instalment};
 const p=group44[0].report,plan=F.commitment42(w,t,p,terms);
 const dates=F.paymentCalendar43(w,t,p,terms,plan);
 const weeks=school?F.shortTerm42(w,t).weeks:0;
 const payroll=weeks?pledgedPay44(w,weeks,heldPay,0,school)/weeks:heldPay;
 const {firstPay,room,day}=F.groupRoom44(w,t,p,terms,held,payroll);
 const row=plan.rows[0],entry=row.registration42;
 const missing=entry?.missing??gap;
 // The other offer may last longer than this entire group. Its second
 // instalment still falls due even when all three deals end this year.
 const overlap=(held||heldPay||heldLater)&&!Number.isFinite(
  funding42(w,t,p,terms,held,heldPay,plan,0,heldLater,0,school,schedule49));
 const reason=permission.reason||(!mandate?'De gezamenlijke verplichtingen vallen buiten het mandaat.':'')||
  plan.reason||(room<0?'De eerstvolgende betaling is niet gedekt.':
  overlap?'Bij gelijktijdige aanvaarding ontbreekt dekking.':missing?'Er ontbreken nog spelers.':'');
 return {ok:!reason,reason,missing,ids:[...seen],weekly,fee,instalment,promotion,payments,firstPay,room,day,warning:plan.warning,
  years:plan.rows.map(r=>[r.year,r.payroll,r.instalments,r.cash]),first:dates.find(x=>x.first)?.first,
  withoutEntry:F.round9(row.downside-(!t.pending22&&entry?entry.loss:0)),cash:row.cash};
}
// A real desk has a finite list. Compare its sporting order with a cheap
// package around each candidate. Outstanding offers still claim funding,
// never shirts. Re-evaluate the selected bids at every actual transaction.
function combinations44(w,t,options,held=0,heldPay=0,heldLater=0,school,schedule49){
 const count=entryGap44(w,t);
 const alternatives=[];
 if(!(count>1&&count<=5))return {alternatives};
 const policy=plans14(w,t);
 const cost=x=>x.fee+x.deal.fee+52*x.deal.weekly*(x.deal.years-modWorldDeals.portion11(w));
 const candidates=options.filter(x=>x.fit>0&&!x.pre42&&!x.deferred&&!x.seller?.outside42&&
  !(x.seller&&modWorldDeals.controls42(w,x.seller)&&x.fee<modWorldPrices.clause28(x.p)));
 const cheapest=candidates.slice().sort((a,b)=>cost(a)-cost(b)||b.fit-a.fit);
 const seen=new Set();
 let selected,score=0;
 function compare(group){
  const key=group.map(x=>x.p.id).sort().join('/');
  if(seen.has(key)||group.length<count)return;
  seen.add(key);
  const test=package44(w,t,group,held,heldPay,heldLater,school,schedule49);
  alternatives.push({players:group.map(x=>x.p.id),...test});
  if(!test.ok)return;
  const benefit=group.reduce((n,x)=>n+x.fit,0);
  // A missed signature can leave the other wages payable without
  // participation. Risk appetite affects ranking, never booked income.
  const exposure=(Math.max(0,-test.withoutEntry,-(test.first?.cash||0)))/Math.max(1,t.cash-held);
  const value=benefit/(1+Math.max(0,exposure)*(1-policy.risk)*policy.finance);
  if(value>score){selected=group;score=value}
 }
 compare(candidates.slice(0,count));
 for(const x of candidates)compare([x,...cheapest.filter(y=>x!==y).slice(0,count-1)]);
 if(score<=(options[0]?.fit??0))selected=undefined;
 return {alternatives,selected};
}
// A promotion clause exchanges a lower guaranteed payment for a share of
// the upside. Size it from the actual negotiation and the buyer's own
// appraisal of this job, not an identical payroll-sized bid for every reserve.
function sharedUpside42(buyer,p,first,ask,limit){
 const capacity=modWorldDeals.promotionOffer42(buyer,p);
 const b=buyer.board20;
 const stake=Math.min(limit,ask)*(b.ambition+b.risk)/(1+b.finance);
 if(!(capacity>0&&stake>0&&ask>first))return 0;
 // A large gap is harder to bridge, even for an ambitious buyer.
 const gap=ask-first;
 return Math.round(capacity*stake/(capacity+stake)*gap/(gap+first*b.finance));
}
// A seller can quote a different price for delayed payment. Reopen
// only the funding question, never a personal refusal. The shortlist
// sees one viable offer and uses the full price to value the investment.
function payment42(w,buyer,seller,p,terms,assess,promotion=()=>modWorldPrices.promotionView42(w,buyer),initial){
 const {first,limit,split,alternate,requested,sellOn,conditional}=terms;
 const release=seller?modWorldPrices.clause28(p):Infinity;
 for(const plan of alternate?[split,!split]:[split]){
  if(plan&&(!seller||first>=release))continue;
  let fee=first,extra=0;
  if(seller&&!requested){
   // An instalment or a conditional bonus adjusts acceptance, not the
   // underlying asking price. Never retain a price past this negotiation.
   const basis=initial??modWorldPrices.terms28(w,seller,p,sellOn||0,buyer);
   const quote=bonus=>{
    const price=modWorldPrices.acceptance28(w,seller,p,buyer,{sellOn,flags:{split:plan,extra:bonus}},basis,promotion);
    return modWorldMarket.feeRace42(w,seller,p,buyer,price,first,plan);
   };
   const answer=quote(0);
   // A refusal ends this approach, including a change of payment plan.
   if(modWorldPrices.rejectOpening49(seller,first,answer))return null;
   // An agent reports acceptance or a counter. The confidential minimum
   // is never the amount of the club's revised bid.
   if(answer.min>first){
    fee=Math.min(limit,answer.ask);
    const plain=answer.min<=fee&&(!plan||fee<release);
    const bonus=conditional&&sharedUpside42(buyer,p,first,answer.ask,limit);
    if(bonus){
     const revised=quote(bonus);
     const bid=revised.min<=first?first:Math.min(limit,revised.ask);
     const share=promotion();
     const risk=buyer.board20.risk,finance=buyer.board20.finance;
     const exposure=share===1?bonus:bonus*(share+(1-share)*finance)*(1-risk);
     // Keep the all-cash counter if the saving is not worth the risk.
     // The ordinary financial review still sees the entire conditional sum.
     if(revised.min<=bid&&bid<release&&(!plain||fee-bid>exposure)){
      fee=bid;extra=bonus;
     }
    }
    if(!plain&&!extra)continue;
   }
  }else if(seller&&requested&&conditional&&terms.ask>first&&promotion()>0){
   // A listed price is public. Only the owner can judge this package.
   extra=sharedUpside42(buyer,p,first,terms.ask,limit);
  }
  if(plan&&fee>=release)continue;
  const now=plan?Math.ceil(fee/2):fee;
  const review={};
  const choice=assess({fee,now,plan,...(extra?{extra}:{})},review);
  if(choice)return choice;
  if(!['cash','permit','budget','strategy'].includes(review.rejection))break;
 }
 return null;
}
// Judge a job that starts next season. Signed arrivals and loan returns
// are secure. An expiring colleague may still renew. A pre-contract can
// address one opening, never every loss at once or today's missing man.
// Two routes to the same next job must start from the same estimate
// of sporting value. Compare from the first possible handover, not the
// morning when talks start. A club match before that date cannot be a
// benefit of buying him. A real match on the date itself can be.
function sameOpening49(w,t,report){
 if(w.finished||w.custom||t.outside42)return false;
 const start=modWorldMarket.deferred14(w,t.id)?164:w.day;
 return start>=164&&!Number.isFinite(nextFixtureDay(w,t,start,[],report));
}
function nextJob49(w,t,report,need,same){
 const M=modWorldMarket;
 const policy=need.depth.plan,secured=need.next;
 if(!need.summerNeed){
  const keep=need.players.reduce((n,x)=>n+(x.contract===1&&!x.loan&&!M.agreement14(w,x)?1-continuityRisk42(x,w.day):0),0);
  const target=need.depth.target??matchGroup42;
  const expected=secured.length+keep;
  const next=recruitmentNeed(t,{...need.depth,roster:secured,secured42:secured,absences42:null,available:secured.length,
   expected,pressure:target-expected,target});
  // A forecast based solely on signed rights would treat every unresolved
  // contract as a definite departure. Compare it with the current group.
  const risk=need.exposure+Math.max(0,5-secured.length);
  need.summerNeed={next,weight:risk/(1+risk+keep)};
 }
 const {next,weight}=need.summerNeed;
 const today=recruitScore(t.outside42?{...t,roster:need.players}:t,report,0,need,false,true);
 const later=recruitScore({...t,roster:secured},report,0,next);
 const delay=same?0:(end16(w)-w.day)/end16(w);
 const wait=delay*(1+policy.ambition+Math.max(0,need.depth.pressure)*policy.insight);
 const sport=today+(later-today)*weight-wait;
 return {next,weight,sport};
}
function preCandidate42(w,t,seller,p,report,need,pledges={},job){
 const M=modWorldMarket,D=modWorldDeals,B=modWorldAbroad;
 if(!seller||seller===t||!M.preOpen42(w,p)||M.agreement14(w,p)||p.terms20?.extend||
    w.preBids42?.some(x=>x.to===t.id&&x.id===p.id))return;
 const policy=need.depth.plan;
 const {next,weight,sport}=job||nextJob49(w,t,report,need,!seller.outside42&&sameOpening49(w,t,report));
 if(!(sport>0))return;
 const years=D.horizons42(w,t,report,true)[0];
 const q=B.contract42(w,t,null,p,years);
 if(!q?.willing)return;
 const urgency=weight*policy.insight*sport/(1+sport);
 const offered=D.bid42(w,t,p,q,report,{urgency});
 if(!offered)return;
 const bid={years:offered.years,role:offered.role,weekly:offered.weekly,sign:offered.fee};
 const plan=modWorldPlayerDialogue.aiPact49(w,t,p,offered,report,true);
 if(plan)bid.pact49=plan;
 const {deal,indication44}=M.preCheck42(w,t,seller,p,bid);
 if(!deal||M.preReply44(w,t,seller,p,bid,indication44)?.improved===false)return;
 const {held=0,futurePay=0}=pledges;
 let fit;
 if(t.outside42){
  const room=B.preRoom42(w,t);
  const budget=room.annual-held-52*futurePay;
  if(deal.fee+held>room.cash||deal.fee+52*deal.weekly>budget)return;
  fit=sport-B.hireCost42(t,{need,plan:policy,budget},deal,0,1);
 }else{
  fit=modWorldRecruitment.strategy42(w,t,report,next,sport,{...pledges,fee:0,deal,start:end16(w)+1,summer42:true}).score;
 }
 if(fit>0)return {seller,p,fee:0,deal,reserve:held,bid,pre42:true,fit};
}
function recruitBetweenSeasons(w,r,mid=false,humanId=w.unemployed20?null:w.club){
 return withViews14(w,()=>desks14(w,r,mid,humanId));
}
// Scouting for the reopening follows the manager's own timetable. It can
// happen alongside a search for a free agent. An acute injury does not
// create an instruction to buy somebody who cannot play this season.
function advanceSearch14(w,t,r){
 const plan=plans14(w,t),signed=modWorldMarket.commitments14(w,t);
 const expiring=t.roster.filter(p=>!p.loan?.must28&&(p.loan||p.contract===1||(p.mood17?.state===3||p.mood17?.request==='Transfer')||p.exit20)&&!modWorldMarket.agreement14(w,p)).length;
 const balance=t.roster.length+signed.incoming.length-signed.outgoing.length-Number(pendingLoss28(w,t))*plan.insight;
 const need=Math.max(0,5+2*plan.rotation-balance+expiring*.35);
 const lead=(w.day-26)/(164-26);
 const preparation=(.25+lead)*(.4+plan.insight+.3*plan.ambition);
 const rate=(.016+.015*plan.youth+.017*plan.finance+(expiring*.013+need*.08)*plan.insight)*preparation;
 return r()< -Math.expm1(-rate)
}
// A player considering a real offer can call back the clubs which
// expressed interest. Take one snapshot before the desks open so that
// today's search order never determines who hears about the decision.
function responses42(w,outside=false,otherOffers=null){
 const invitations=new Map();
 if(w.finished)return invitations;
 function call(id,p,competing=true){
  // A direct approach shares a price, not evidence of another bid.
  // An actual callback for the same player may arrive in the same round.
  if(competing&&otherOffers){
   if(!otherOffers.has(id))otherOffers.set(id,new Set());
   otherOffers.get(id).add(p);
  }
  if(!invitations.has(id))invitations.set(id,[]);
  const list=invitations.get(id);
  if(!list.includes(p))list.push(p);
 }
 modWorldListings.contacts49(w,outside,(id,p)=>call(id,p,false));
 // A promised callback is a direct contact. It is not evidence that
 // another club still has a live or acceptable deal.
 if(!outside)for(const t of Object.values(w.teams))if(t.agentReply49)
  modWorldPlayerDialogue.calls49(w,t,call);
 // Only a proposal still alive after the previous day can prompt a
 // callback. Today's order of human, foreign and domestic desks must
 // not give anyone an extra chance at a same-day decision.
 if(w.preBids42?.length){
  const M=modWorldMarket,B=modWorldAbroad;
  const candidates=outside?B.schools42(w):Object.values(w.teams);
  const seen=new Set();
  for(const o of w.preBids42){
   if(o.year!==w.year||o.day>=w.day||o.due<w.day||seen.has(o.id))continue;
   const seller=w.teams[o.from]||B.employer42(w,o.from);
   const p=seller?.roster.find(a=>a.id===o.id);
   if(!M.preOpen42(w,p)||M.agreement14(w,p))continue;
   seen.add(o.id);
   const contacts=M.expiryLeads42(w,seller,p,w.day);
   let live;
   for(const t of candidates){
    if(t===seller||t.insolvent22)continue;
    const report=t.eyes29?.[o.id];
    const studied=report&&report[0]===w.year&&report[1]<w.day&&report[2]===o.from;
    if(!studied&&!contacts.has(t.id)&&!(w.follow28?.[o.id]?.[t.id]>=w.day))continue;
    if(w.preBids42.some(x=>x.id===o.id&&x.to===t.id)||modWorldDeals.linked21(w,t.id,o.from))continue;
    // Validate the player's actual alternatives, including funding.
    // The inviting agent passes only the player's identity to the desk.
    live??=M.preAlternatives42(w,p).some(x=>x.row.day<w.day);
    if(!live)break;
    call(t.id,p);
   }
  }
 }
 // A cross-border purchase uses its own approval and finance checks.
 // The player can contact an earlier observer, never disclose the bid
 // or turn a loan, today's search or a conditional enquiry into a job.
 if(w.crossBids42?.length&&modWorldMarket.windowOpen(w)){
  const B=modWorldAbroad,D=modWorldDeals;
  const candidates=outside?B.schools42(w):Object.values(w.teams);
  const seen=new Set();
  for(const o of w.crossBids42){
   if(o.year!==w.year||o.day>=w.day||o.due<w.day||!o.authorized||o.loan||seen.has(o.id))continue;
   const seller=w.teams[o.from]||B.employer42(w,o.from),buyer=B.employer42(w,o.to)||w.teams[o.to];
   const p=seller?.roster.find(a=>a.id===o.id);
   if(!p||!buyer||buyer.insolvent22||seller.insolvent22||B.check42(w,buyer,seller,p,o,false).reason)continue;
   seen.add(o.id);
   for(const t of candidates){
    if(t===seller||t===buyer||t.insolvent22||banned(t,w.year)||D.linked21(w,t.id,o.from))continue;
    const report=t.eyes29?.[o.id];
    const studied=report&&report[0]===w.year&&report[1]<w.day&&report[2]===o.from;
    if(!studied&&!(w.follow28?.[o.id]?.[t.id]>=w.day))continue;
    if(w.crossBids42.some(x=>x.id===o.id&&x.to===t.id)||w.tenders28?.some(x=>x.id===o.id&&x.buyer===t.id))continue;
    call(t.id,p);
   }
  }
 }
 if(!w.follow28)return invitations;
 const current=new Set(),free=new Map();
 const pending=[...(w.tenders28||[]),...deskOffers42(w)];
 for(const o of pending){
  if(!w.follow28[o.id])continue;
  if(o.owner==='free'){
   // Both searches may hear about an existing offer, including an
   // activated proposal. Neither gets a callback on a fresh search.
   const open=o.deal?o.year===w.year&&o.due>=w.day:o.state==='open'&&(o.freeUntil42??o.expires)>=w.day;
   if(!open||o.searchDay42===w.day)continue;
   if(!free.has(o.id))free.set(o.id,[]);
   if(o.deal)free.get(o.id).push(o);
   continue;
  }
  const p=w.teams[o.owner]?.roster.find(x=>x.id===o.id);
  if(p&&!p.loan&&!modWorldMarket.agreement14(w,p))current.add(p);
 }
 if(free.size)for(const p of w.free)if(free.has(p.id)&&!modWorldMarket.agreement14(w,p))current.add(p);
 for(const p of current){
  const tracking=w.follow28[p.id];if(!tracking)continue;
  const clubs=Object.keys(tracking).filter(id=>tracking[id]>=w.day&&(outside?modWorldAbroad.employer42(w,id):w.teams[id]));
  if(!clubs.length)continue;
  // Recheck each qualifying offer itself. A stale proposal cannot
  // turn a fresh bid from this morning into an extra invitation.
  const M=modWorldMarket;
  let signed;
  if(free.has(p.id)){
   for(const o of free.get(p.id))if((signed=M.tender28(w,o)))break;
  }else signed=M.live28(w,p);
  signed??=M.strongest14(w,p);
  if(!signed)continue;
  for(const id of clubs){
   if(id===signed.buyer.id||id===signed.best.seller?.id||w.tenders28?.some(x=>x.buyer===id&&x.id===p.id)||
      w.crossBids42?.some(x=>x.to===id&&x.id===p.id))continue;
   call(id,p);
  }
 }
 return invitations;
}
function desks14(w,r,mid,humanId){
 const controlled=t=>!!t&&(t.id===humanId||modWorldDeals.controls42(w,t));
 const teams=Object.values(w.teams).map(t=>[r(),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 // During this read-only phase every desk sees the same selling terms.
 // Never reuse them in the settlement phase after the first move.
 const selling=new Map();
 function quote(seller,p){
  let out=selling.get(p);
  if(!out){out={};selling.set(p,out)}
  return out;
 }
 const desks20=[],open=modWorldMarket.windowOpen(w),otherOffers=new Map(),messages=responses42(w,false,otherOffers);
 const ahead=mid&&!open&&w.day>26&&w.day<164&&!w.finished&&!w.custom;
 const remaining=w.day<=26?26-w.day:end16(w)-w.day;
 const deadline=open?1/(1+Math.max(0,remaining)):0;
 const pool=teams.filter(t=>!t.insolvent22&&t.licence?.action!=='bankrupt'&&t.roster.length);
 const loans=open?modWorldDeals.loanSearch42(w):null,orders=new Map();
 if(mid&&loans)loans.propose49(controlled);
 const specialist29={power:'Afmaker',aim:'Regisseur',mass:'Anker',stamina:'Loper'};
 let catalogue,contractList;
 const preSeason=[...pool,...modWorldAbroad.schools42(w)].some(t=>t.roster.some(p=>modWorldMarket.preOpen42(w,p)));
 function reports29(){
  if(catalogue)return catalogue;
  const all=[];
  for(const t of [...pool,...modWorldAbroad.schools42(w)])for(const p of t.roster){
   if(t.outside42&&!open&&p.contract!==1)continue;
   if(p.loan||p.young42||p.coverSlot!=null||!(p.contract>0)||modWorldMarket.agreement14(w,p))continue;
   all.push({t,p,estimate:modCorePlayers.valueFrom(signal42(w,p,t))});
  }
  all.sort((a,b)=>a.estimate-b.estimate);
  return catalogue=all;
 }
 // An estimate directs the search but never blocks an approach. A scout
 // with spare time can also follow players at clubs outside the local tier.
 function inspect29(group,aim,n,consider,buyer,seen,focus,profile,staff,network){
  if(!group?.length||!(n>0))return;
  let left=0,right=group.length;
  while(left<right){
   const mid=(left+right)>>>1;
   if(group[mid].estimate<aim)left=mid+1;else right=mid;
  }
  let i=left-1,j=left;
  // A contact can supply a first impression before the club commits to
  // a negotiation. Stop looking for a specialist once the scout's time
  // for this search has run out. Keep the other leads as alternatives.
  const alternatives=[];
  let specialistTime=Math.round(n*focus),available=n+specialistTime;
  while(n>0&&available>0&&(i>=0||j<group.length)){
   const row=j===group.length||i>=0&&aim-group[i].estimate<group[j].estimate-aim?group[i--]:group[j++];
   if(row.t===buyer||seen.has(row.p.id))continue;
   // The public professional register can reveal an unfamiliar name.
   // This takes one of the same contacts and gives only a first estimate.
   if(!known42(w,buyer,row.p,row.t)&&network()>staff.market/100)continue;
   available--;
   if(specialistTime>0&&observation42(w,buyer,row.p,staff).profile!==profile){
    alternatives.push(row);
    continue
   }
   specialistTime--;consider(row.t,row.p);n--;
  }
  for(const row of alternatives){
   if(n<=0)break;
   consider(row.t,row.p);n--;
  }
 }
 // Cache only current and signed future line-ups, until awards begin.
 scan14.squads=new Map([[0,new Map()]]);
 if(!w.summer42?.length)scan14.squads.set(1,new Map());
 w.globe20.active=!open?[]:teams.flatMap(t=>modWorldPrices.leads42(w,t));
 // Credit terms depend only on this club's current financial commitments.
 // Scouting and submitting offers do not post anything. Discard the
 // snapshot before awards, which reassess each actual payment.
 for(const buyer of teams)modWorldFinance.withBridge44(w,buyer,()=>research(buyer));
 function research(buyer){
  if(!mandate14(w,buyer))return;
  if(banned(buyer,w.year+(mid?0:1))||buyer.licence?.action==='bankrupt'&&buyer.insolvent22||controlled(buyer)||modWorldLoans.availablePlaces(w,buyer)<=0)return;
  const watch=mid&&watchCover42(w,buyer);
  const searchNow=!mid||attention14(w,buyer,'markt',watch);
  const scout=ahead&&modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,w.day,buyer.id,buyer.boss20?.id,'vooruit'].join('/')));
  const prepare=ahead&&(watch||advanceSearch14(w,buyer,scout));
  const calls=messages.get(buyer.id);
  if(!searchNow&&!prepare&&!calls)return;
  const original=view14(w,buyer),policy=original.plan;
  const review=mid;
  const risk=review?exposure14(w,buyer,original):null;
  const {pledges,preBids,...outstanding}=modWorldFinance.liveOffers44(w,buyer,null,true);
  const {held,heldPay,heldLater,delayedPay,school,schedule49}=outstanding;
  const pledge=pledges.length>0;
  if(pledge&&(!review||modWorldLoans.availablePlaces(w,buyer)<=pledges.length))return;
  const extra=review?(Math.max(0,risk.margin-original.pressure)+Number(pendingLoss28(w,buyer)))*policy.insight:0;
  const current={...original,pressure:original.pressure+extra,thin:original.pressure+extra>0,
   wageRoom:original.wageRoom-heldPay};
  // Search now or keep watching. Missed windows, low liquidity and manager
  // confidence affect patience. No obligation follows from a shortfall.
  const nowNeed=recruitmentNeed(buyer,current);
  // Keep the search live when cover is in doubt. A deal is still
  // optional, including when all the remaining candidates are too dear.
  const active=searchNow&&(watch||r()<=initiative42(w,buyer,nowNeed,mid));
  // Succession can start a permanent search. Only today's ordinary
  // scouting round, a current need or an uncovered mid-season return
  // also spends contacts on loans. Both desks use the same sample.
  const rent=active&&loans&&(!watch||nowNeed.coverPlan?.immediate>0||
   watchCover42(w,buyer,true)||attention14(w,buyer,'markt',false));
  const forwardCall=ahead&&calls?.some(p=>p.mood17?.club&&w.teams[p.mood17.club]?.roster.includes(p));
  const projected=prepare||forwardCall?opening14(w,buyer,original):null;
  const later=prepare&&(watch||scout()<=.23+.46*policy.insight+.19*policy.ambition+
    .42*Math.tanh(projected.pressure+projected.shortfall)-.12*policy.finance*projected.wait/138);
  if(!active&&!later&&!calls)return;
  const pending=modWorldFinance.dueNow42(w,buyer);
  // A small positive balance can also require finance. Obtain the
  // quote only if the club's own comparison player exceeds the cash.
  if(buyer.cash>0&&w.registered42===w.year)
   current.spendable44=modWorldFinance.bridgeRoom44(w,buyer,0,held+pending+modCorePlayers.valueFrom(nowNeed.q));
  const nextNeed=later||forwardCall?recruitmentNeed(buyer,projected):null;
  const a=w.globe20.activity,b=buyer.board20;
  // A full bench competes with a newcomer for both cash and minutes.
  // Expiring contracts still carry guaranteed wages until an actual exit.
  const relief=0;
  const staff=modWorldDeals.staff20(buyer),choices=[],seen=new Set([...pledges,...preBids]),reach20=2+Math.floor(staff.market/34);
  const fixed=modWorldFinance.marketIncome(w,buyer);
  const build=nowNeed.build=building42(w,buyer,nowNeed,held,heldPay,delayedPay,school);
  const retention=build?.committed??held;
  let missedHome;
  // Recent refusals inform only the allocation of fresh calls. They
  // cannot block a known contact, watchlist, counter or fresh deadline.
  const prior=buyer.quoted43;
  const spendable=spending44(buyer,current,w);
  const room=spendable-pending-held;
  const roles=build&&buyer.roster.map(x=>[x.id,x.contract,x.mood17?.role,x.suspended20,
    x.injuredUntil>w.day?1:0].join('/')).join(',');
  // Other publicly reported contacts can change both a decision date
  // and a player's willingness to wait. Never store rival wages here.
  const contacts44=id=>modWorldDeals.liveInterest42(w,buyer,{id}).sort().join('/');
  const repeat=new Set(),reasons44=new Map();
  if(build&&prior?.year===w.year&&prior.cash>=room&&prior.room>=current.wageRoom&&
     prior.roles===roles&&w.day<prior.until&&Array.isArray(prior.ids))
   for(const [i,id] of prior.ids.entries()){
    if((prior.contacts44?.[i]??'')!==contacts44(id))continue;
    repeat.add(id);reasons44.set(id,prior.reasons44?.[i]);
   }
  const expensive=new Set(repeat);
  // Retain distinct negotiated options until the registration comparison.
  const combine=active&&open&&w.day<modWorldCompetitions.cupDays[0]&&
   w.registered42!==w.year&&entryGap44(w,buyer)>1;
  const proposals=combine?new Map():null;
  const today=w.finished?0:w.day;
  let study,conditionalChoice,tip49,direct49;
  // Check only a purchase already in this search. Neither this possible
  // income nor the seller's possible wage saving increases today's budget.
  const receipts=new Map();
  function afterSale(seller,p){
   if(!mid||!open)return 0;
   const last=Math.min(end16(w),w.day+7);
   if(!receipts.has(last))receipts.set(last,modWorldMarket.saleRoom49(w,buyer,last));
   if(!receipts.get(last))return 0;
   const until=modWorldMarket.bidDates14(w,seller?.id||'free',false,p.id).expires;
   if(!receipts.has(until))receipts.set(until,modWorldMarket.saleRoom49(w,buyer,until));
   return receipts.get(until);
  }
  function investigate(seller,p,report,fit,reserve){
   // A negative estimate near the edge of a useful role can warrant a
   // paid second look even before an agent accepts a wage proposal.
   if(!seller||report.confidence>=97||talent29.prior(w,buyer,p)>=52)return;
   const uncertainty=(100-report.confidence)/100;
   const value=uncertainty*(1+Math.tanh(fit/4)+policy.youth*Math.max(0,report.potential-overall(report))/10);
   if(fit+uncertainty*policy.insight*5>0&&value>(study?.value??0))study={value,p,seller,reserve,fee:0};
  }
  function shortlist(x){
   if(!(x?.fit>0))return;
   // Future jobs only compete for what must actually be paid today.
   // Their wages are already evaluated with next year's obligations.
   if(build){
    const future=x.pre42||x.deferred||x.bid?.expiry;
    const now=x.deal.options20?.split?Math.ceil(x.fee/2):x.fee;
    x.fit=spread42(build,x.fit,now+x.deal.fee,future?0:x.deal.weekly);
   }
   if(proposals&&(!proposals.has(x.p.id)||proposals.get(x.p.id).fit<x.fit))proposals.set(x.p.id,x);
   const i=choices.findIndex(o=>o.p.id===x.p.id);
   if(i>=0&&choices[i].fit>=x.fit)return;
   if(i>=0)choices.splice(i,1);
   choices.push(x);choices.sort((a,b)=>b.fit-a.fit);
   if(choices.length>reach20)choices.pop();
  }
  // League results do not change between two leads of this buyer.
  // Discard before settlement, any reply and the next search.
  let chance;
  const promotion=()=>chance??=modWorldPrices.promotionView42(w,buyer);
  function consider(seller,p){
   if(seen.has(p.id)||modWorldDeals.linked21(w,buyer.id,seller?.id)||modWorldMarket.agreement14(w,p))return;
   seen.add(p.id);a.looked++;
   // The current employer can veto a sale, but not a contract beginning
   // after expiry. Use the same observation to compare both routes.
   let observed42,job;
   if(seller&&modWorldMarket.preOpen42(w,p)){
    observed42=report9(w,buyer,p,staff);
    if(!seller.outside42&&sameOpening49(w,buyer,observed42))
     job=nextJob49(w,buyer,observed42,nowNeed,true);
    shortlist(modWorldRecruitment.preCandidate42(w,buyer,seller,p,observed42,nowNeed,outstanding,job));
   }
   if(seller?.outside42){
    const contact=open&&(active||calls?.includes(p));
    if(!(contact||later&&p.contract===1)||p.young42)return;
    const report=observed42||report9(w,buyer,p,staff);
    const fit=recruitScore(buyer,report,0,nowNeed);
    const futureFit=p.contract===1&&nextNeed?recruitScore(buyer,report,0,nextNeed):fit;
    const priority=Math.max(fit,futureFit);
    investigate(seller,p,report,priority,retention);
    if(!(priority>0)||choices.length>=reach20&&choices.at(-1).fit>priority)return;
    const transfer=contact&&modWorldAbroad.candidate42(w,buyer,seller,p,report,nowNeed,fit,policy,retention,outstanding);
    const expiry=p.contract===1&&w.day>26&&modWorldAbroad.expiryCandidate42(w,buyer,seller,p,report,futureFit,policy,retention,nextNeed||nowNeed,outstanding);
    const bid=expiry&&(!transfer||expiry.fit>transfer.fit)?expiry:transfer;
    // The first observation cannot already count as a prior contact.
    if(active&&open)modWorldPrices.follow28(w,buyer,p,policy,priority,nowNeed.attr);
    shortlist(bid);
    return;
   }
   if(seller&&ahead&&!nextNeed)return;
   // Whether the seller will hear a bid can depend on the buyer.
   // Never cache one club’s sporting step as a decision for everyone.
   if(p.loan||mid&&buyer.offers22?.some(o=>o.id===p.id&&o.state!=='done')||seller&&
      (p.terms20?.step42===true&&!controlled(seller)?modWorldPrices.closed17(w,seller,p,buyer):
       (quote(seller,p).closed??=(controlled(seller)?!modWorldDeals.canRelease11(w,seller,p):modWorldPrices.closed17(w,seller,p))))){
    if(seller&&!p.loan)a.closed++;
    return
   }
   const deferred=!!seller&&ahead;
   if(deferred&&!modWorldMarket.deferred14(w,seller.id))return;
   const need=deferred?nextNeed:nowNeed,forecast=need.depth;
   const priority=forecast.pressure+(buyer.change20>0?.6:0);
   const reserve=retention+(deferred?forecast.reserve:0);
   const report=observed42||report9(w,buyer,p,staff);
   const fit0=recruitScore(buyer,report,0,need);
   investigate(seller,p,report,fit0,reserve);
   modWorldPrices.follow28(w,buyer,p,policy,fit0,need.attr);
   const human=controlled(seller);
   if(human&&modWorldIncoming.both42(w).some(o=>o.id===p.id&&o.buyer===buyer.id))return;
   let limit=seller?modWorldPrices.ceiling28(w,buyer,report,forecast,need):0;
   // A human seller has not delegated a counteroffer or a minimum.
   // Use the amount shown to this buyer or his own scout's valuation.
   const desk=seller&&!human&&quote(seller,p),fresh=desk&&!desk.pos;
   const price=desk?modWorldPrices.terms28(w,seller,p,0,buyer,desk.pos??=modWorldPrices.position(w,seller,p)):null;
   const demand=human?modWorldPrices.humanDemand49(w,buyer,seller,p,report):price;
   const ask=price?modWorldPrices.openingAsk49(w,buyer,seller,p,price):demand?.ask??0;
   // If the quote is out of reach, value the same player once more
   // against a real sale. This ceiling sets an opening, never a loan.
   if(seller&&ask>Math.max(spendable,limit)&&fit0>0){
    const net=afterSale(seller,p);
    if(net)limit=Math.max(limit,modWorldPrices.ceiling28(w,{...buyer,cash:buyer.cash+net},report,forecast,need));
   }
   const urgency=modWorldPrices.urgency28(w,forecast);
   const relationship=hall32.value(w,buyer.boss20?.id,'p',p.id);
   const mistake=(modCoreRandom.hash([w.seed,buyer.boss20?.id,w.year,p.id,'aankoop'].join('/'))/4294967296-.5)*(1-staff.market/100);
   const release=seller?modWorldPrices.clause28(p):Infinity;
   const fee=seller?modWorldPrices.openingFee42(w,buyer,p,seller,report,forecast,ask,limit,!!otherOffers.get(buyer.id)?.has(p)).fee:0;
   if(human&&!fee&&ask>0)return;
   // The buyer can ask. A seller needing cash can price the delay
   // in acceptance28 or decline the actual offer on its own desk.
   const alternate=!!seller&&!deferred&&b.debt>.4&&fee>0&&fee<release;
   const split=alternate&&fee>buyer.cash*.33;
   const sellOn=seller&&fee>0&&report.age<25&&b.growth<policy.finance&&fee<release?(policy.finance>.7?20:10):0;
   const conditional=seller&&fee>0&&buyer.division>0&&fee<release;
   const next=deferred?projectedPlayer14(w,buyer,report,policy,forecast.entry,forecast.until):null;
   const observed=next?.player||report;
   const group=forecast.roster||buyer.roster;
   // Judge a reserve's stamina for the work required. Avoid charging
   // the whole gap to a starter's level twice on a congested calendar.
   const slot=need.coverPlan&&marginal42(buyer,observed,need);
   const share=slot?.shifts&&slot.rank>=5?slot.shifts.now*slot.shifts.usable:0;
   const standard=slot?.vacancy&&slot.shifts?Math.min(need.q,Math.max(overall(observed),need.coverPlan.reference)):
    need.q-share*Math.max(0,need.q-overall(observed));
   const conditioning=Math.min(2,forecast.workload)*(observed.stamina-standard)*.12;
   const unfit=!deferred&&!w.finished&&report.injuredUntil==null?1-report.fit/100:0;
   const absence=deferred?unit14(Math.max(0,next.absence-forecast.wait)/28)*.25+
    unit14(Math.max(0,next.absence-forecast.until)/28)*.75:unit14(((report.injuredUntil??today)-today)/28);
   const reconsider=p.prior20?.club===buyer.id&&p.prior20.year===w.year?Math.max(0,3-forecast.pressure):0;
   const availability=conditioning-reconsider-absence*(2+Math.max(0,priority)*policy.insight)-unfit*Math.max(0,priority)*staff.market/100;
   // A deposit ties up cash until the opening. Another signed recruit
   // already competing for the role lowers the attraction of doubling up.
   const costOfWait=deferred?forecast.wait/138*policy.finance:0;
   const crowd=deferred?forecast.incoming.filter(x=>x.profile===observed.profile).length*(1+policy.insight):0;
   // The opening quote may refer to a position from an earlier inquiry.
   // Review it again before acceptance. Share a price only within this
   // call when every position field used in terms28 is still identical.
   // Sell-on clauses always need their own calculation before rounding.
   let initial;
   if(desk&&!sellOn){
    const old=desk.pos,now=fresh?old:modWorldPrices.position(w,seller,p);
    const same=old===now||old.depth===now.depth&&old.group===now.group&&
     old.starter===now.starter&&old.optionStarter===now.optionStarter&&old.surplus===now.surplus&&old.talent===now.talent&&
     old.listed===now.listed&&old.growth===now.growth&&old.cover.value===now.cover.value;
    initial=same?price:modWorldPrices.terms28(w,seller,p,0,buyer,now);
   }
   const choice=payment42(w,buyer,seller,p,{first:fee,ask,limit,split,alternate,requested:human,sellOn,conditional:conditional&&(!human||demand.published!=null)},({fee,now,plan,extra},review)=>{
    if(modWorldFinance.bridgeRoom44(w,buyer,0,pending+reserve+now)-pending-reserve<now&&
       !(buyer.cash+afterSale(seller,p)>=pending+reserve+now)){review.rejection='cash';a.priced++;return}
    const contribution=observed===report?fit0:recruitScore(buyer,observed,0,need);
    // The seller can lower its demand and the player can favour a move.
    // Neither willingness improves his contribution to the buyer's team.
    const fit=job?job.sport:mistake*6+relationship*.047+availability+contribution+Math.min(3,priority)*.85+(observed.age<23?(b.youth-.4)*2+(staff.youth-buyer.manager)/25:0)+(observed.profile&&!group.some(x=>x.profile===observed.profile)?1.2:0)+(mid&&forecast.thin?urgency*(1-policy.insight)*policy.ambition:0)-costOfWait-crowd;
    if(fit>=0&&(choices.length<reach20||fit>choices.at(-1).fit)){
     const flags={split:plan,extra:extra||0,release:buyer.change20>0,adjust:b.finance>.6,extend:p.age<23&&b.youth>.6,appearance:p.age>30&&buyer.cash>fixed,
       promotion:buyer.division>0&&b.ambition>.6,title28:b.ambition>.65,europe28:b.europe>.5&&buyer.division===0,
       goal28:report.power>need.q&&b.immediate>.5,buyout:p.age<24&&b.risk>policy.finance};
     if(b.finance>b.risk&&p.age<25)flags.sign28=Math.round(wage(observed)*(1+policy.ambition));
     if(mid&&open)review.checkSale49=true;
     let deal=modWorldDeals.aiDeal(w,buyer,p,seller,now,relief,flags,fee,report,review);
     const weeks=deferred?0:build?.weeks??0;
     const budget=modWorldFinance.bridgeRoom44(w,buyer,0,pending+reserve+now+(review.proposedSigning||0)+weeks*(review.proposedWeekly||0))-pending-reserve-now;
     // Ask about another term only after a funding refusal. The
     // player can still reject the revised job. A one-season deal
     // does not fill next season's vacancy before the late window.
     const shorter=build&&!seller&&review.rejection==='budget'&&review.duration>1;
     const noAdvance=build&&!deferred&&review.proposedSigning>0&&
        review.proposedSigning+weeks*review.proposedWeekly>budget&&weeks*review.proposedWeekly<=budget;
     if(shorter||noAdvance){
      const years=shorter?1:review.duration;
      for(const key of Object.keys(review))delete review[key];
      deal=modWorldDeals.aiDeal(w,buyer,p,seller,now,relief,{...flags,sign28:0},fee,report,review,years);
     }
     // A short contract can still carry the usual promotion or appearance
     // bonus. If playable home dates are at risk, price a distinct, plain
     // offer once. No personal refusal is reopened and the usual payment,
     // sporting and final signature checks still apply.
     if(!seller&&!deal&&review.rejection==='budget'&&w.day<164&&
        (review.duration>1||review.proposedSigning>0||Object.keys(flags).some(key=>key!=='sign28'&&flags[key]))&&
        (missedHome??=!!modWorldFinance.passes45(w,buyer).risk45)){
      for(const key of Object.keys(review))delete review[key];
      deal=modWorldDeals.aiDeal(w,buyer,p,null,0,0,{sign28:0},0,report,review,1);
     }
     if(review.contact49)modWorldPlayerDialogue.remember49(buyer,review.contact49);
     if(!deal&&review.draft49&&!choices.length){
      const draft=review.draft49,receipt=afterSale(seller,p);
      if(receipt&&buyer.cash+receipt>=pending+reserve+now+draft.fee+weeks*draft.weekly){
       // A comparison with the possible net proceeds, no new credit line.
       // The clock, employment and money remain unchanged until financed.
       const scenario={...buyer,cash:buyer.cash+receipt};
       const terms={...draft,instalment:fee-now};
       if(modWorldFinance.sustainableSigning(w,scenario,{...p,week17:draft.weekly},
          now+draft.fee+modWorldDeals.due20(w,buyer),0,w.day,null,terms)){
        const grade=strategy42(w,scenario,report,need,fit,
         {fee,now,deal:draft,...outstanding,sellOn,absence});
        if(grade.score>(conditionalChoice?.fit??0))conditionalChoice={seller,p,fee,deal:draft,sellOn,fit:grade.score};
       }
      }
     }
     if(!seller&&build){
      if(['permit','budget','player','wage','owner'].includes(review.rejection)){
       expensive.add(p.id);reasons44.set(p.id,review.rejection);
      }
      else expensive.delete(p.id);
     }
     if(!deal||!modWorldDeals.withinOwner21(buyer,fee,deal.weekly,w)){a.unwilling++;return}
     if(budget<deal.fee+weeks*deal.weekly){review.rejection='cash';a.priced++;return}
     const observedPlayer=job?report:observed,position=job?.next||need;
     const history49={goals:p.life20?.goals,minutes:p.life20?.min};
     const offer={fee,now,deal,...outstanding,start:deferred?164:w.day,sellOn,absence:job?0:absence,history49};
     const grade=modWorldRecruitment.strategy42(w,buyer,observedPlayer,position,fit,offer);
     let proposalFit=grade.score,premium49;
     if(!(proposalFit>0)){
      review.rejection=Number.isFinite(proposalFit)?'strategy':'budget';
      if(review.rejection==='budget')a.wages++;
      return;
     }
     // Request one genuinely comparable salary instead. Keep every
     // other amount and clause. An agent's different counterproposal
     // cannot be treated as the price of removing these two bonuses.
     if(grade.comparison49>0){
      const simple={...deal.options20,appearance:false,goal28:false,sign28:deal.fee};
      const fixed=modWorldDeals.aiDeal(w,buyer,p,seller,now,relief,simple,fee,report,null,deal.years);
      if(samePackage49(deal,fixed)&&budget>=fixed.fee+weeks*fixed.weekly){
       const gradeFixed=strategy42(w,buyer,observedPlayer,position,fit,{...offer,deal:fixed});
       if(gradeFixed.score>Math.max(0,grade.score-grade.comparison49)){
        premium49=deal;deal=fixed;proposalFit=gradeFixed.score;
       }
      }
     }
     const planned=forecast.wageRoom-(deferred?heldPay:0);
     const wageRoom=Math.max(planned,deal.weekly,premium49?.weekly||0);
     const payroll49=weeks?{other:reserve,weeks}:null;
     a.bids++;
     return {seller,p,fee,fit:proposalFit,deal,premium49,relief,payroll49,reserve:reserve+weeks*deal.weekly,wageRoom,deferred,limit,sellOn};
    }
   },promotion,initial);
   shortlist(choice);
  }
  // Keep only the public signal and valuation on this morning's listing.
  // Do the individual observation, affordability and seller checks afresh.
  function publicLeads(focus,profile,reference,funds,contacts,pressure){
   const leads=[];
   for(const x of w.globe20.active){
    if(x.t===buyer||seen.has(x.p.id)||x.p.loan)continue;
    const q=quote(x.t,x.p);
    if(!q.publicLead){
     const signal=q.signal??=signal42(w,x.p,x.t);
     const estimate=q.estimate??=modCorePlayers.valueFrom(signal);
     const price=Math.min(modWorldPrices.clause28(x.p),modWorldPrices.publicAsk42(w,x.t,x.p)??estimate);
     // A nominal transfer fee still leaves the season's estimated wages.
     const payroll=52*modCorePlayers.scale11(signal);
     q.publicLead={estimate,price,youth:Math.tanh((25-x.p.age)/5),
      valueDeal:Math.log((estimate+payroll)/(price+payroll))};
    }
    const {estimate,price,youth,valueDeal}=q.publicLead;
    if(!x.listed&&!known42(w,buyer,x.p,x.t))continue;
    const fit=focus&&observation42(w,buyer,x.p,staff).profile===profile?focus:0;
    const talent=policy.youth*youth;
    const local=Number(x.t.country===buyer.country)*(1-policy.insight);
    const level=Math.abs(Math.log(estimate/reference));
    const expensive=Math.log1p(price/Math.max(1,funds));
    leads.push({x,rank:fit+talent+local-level+policy.finance*(valueDeal-expensive)});
   }
   const time=contacts*(1+policy.insight+Math.max(0,pressure));
   leads.sort((a,b)=>b.rank-a.rank);
   let used=0;
   for(const {x} of leads){
    if(used>=time)break;
    if(!modWorldMarket.preOpen42(w,x.p)&&!(quote(x.t,x.p).open??=modWorldDeals.sellerOpen11(w,x.t,x.p,null,true))&&
       !modWorldPrices.promised42(w,x.t,x.p,buyer))continue;
    consider(x.t,x.p);used++;
   }
  }
  if(calls)for(const p of calls){
   const owner=w.teams[p.mood17?.club]||modWorldAbroad.employer42(w,p.mood17?.club);
   if(owner?.roster.includes(p))consider(owner,p);
   else if(w.free.includes(p))consider(null,p);
  }
  const preOnly=active&&preSeason&&!open&&!later;
  const search=(active&&open)||later||preOnly;
  for(const [id,[year,day,from]] of Object.entries(buyer.eyes29||{})){
   if(year!==w.year||day>w.day||!from)continue;
   const source=w.teams[from]||modWorldAbroad.employer42(w,from),p=(from==='free'?w.free:source?.roster)?.find(p=>p.id===id);
   if(p&&source!==buyer&&(source?search:active))consider(source||null,p);
  }
  for(const id of Object.keys(buyer.search28||{})){
   const [source,until]=buyer.search28[id],seller=w.teams[source]||modWorldAbroad.employer42(w,source),p=(source==='free'?w.free:seller?.roster)?.find(p=>p.id===id);
   if(!p||until<w.day||seller===buyer||p.loan){delete buyer.search28[id];continue}
   if(seller?search:active)consider(seller,p);
  }
  const target=later?nextNeed:nowNeed;
  const reach=5+Math.floor(staff.market/13)+Math.floor(modWorldFacilities.edge(buyer,'scouting')/2)+
   (review?Math.ceil(risk.gap*policy.insight*2):0);
  const contacts=later||preOnly?Math.ceil(Math.sqrt(reach)*(policy.insight+policy.ambition)):reach;
  if(search&&contacts>0){
   const contacts42=preOnly?(contractList??=reports29().filter(x=>modWorldMarket.preOpen42(w,x.p))):reports29();
   const d=target.depth,group=d.roster||buyer.roster,profile=specialist29[target.attr];
   const available=group.filter(p=>!p.injuredUntil||p.injuredUntil<=today);
   const options=available.filter(p=>p.profile===profile).length;
   const shortage=(1+Math.max(0,d.pressure))/(1+options+Math.max(0,d.pressure));
   const funds=Math.max(0,spendable-pending-(build?.reserve??held)-(later?d.reserve:0));
   const reference=modCorePlayers.valueFrom(target.build?.reference??target.q);
   // Continuity favours a specialist where options are scarce, while
   // generalists are useful when several places could be lost together.
   const resources=contacts*Math.sqrt(1+group.length)*(1+policy.insight);
   const focus=shortage*policy.insight;
   const band=reference*(1+policy.ambition*policy.risk)/(1+policy.finance*reference/Math.max(1,funds));
   const network=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,w.day,buyer.id,buyer.boss20?.id,'netwerk'].join('/')));
   // Share the same finite outreach across actual places, the edge of
   // the lineup and the opportunity to invest in a stronger player.
   const ambition=funds*policy.ambition*policy.insight/(1+Math.max(0,d.pressure));
   const extra=Math.round(resources*policy.insight/(1+policy.insight));
   // The loan desk no longer gets a second, independent search of
   // every known employer. Share this scout's outreach across routes.
   if(rent&&!loans.offers.length)tip49=loans.recommend49(buyer,seen);
   if(rent)direct49=loans.direct49(buyer,target.q);
   const temporary=rent&&(loans.offers.length||tip49||direct49)&&modWorldLoans.hasLoanFixtures14(w,buyer)?
    (policy.finance+Math.max(0,d.pressure)+Math.max(0,d.cover||0)):0;
   const borrowing=Math.round(extra*temporary/(1+temporary+policy.youth));
   if(borrowing){
    // For a fully funded placement the lender needs time to benefit
    // after the return. Keep the same contact budget and public signals.
    const options=modWorldLoans.supportedOnly49(w,buyer)?loans.offers.filter(x=>x.p.contract>1):loans.offers;
    // A recommendation spends an existing contact. It is not a bid
    // and still goes through the normal scouting and loan review.
    if(loans.offers.length)tip49=loans.recommend49(buyer,seen);
    // A named placement spends one ordinary loan contact. With just
    // one slot, compare the two names on public playing level alone.
    const extraCall=direct49&&!seen.has(direct49.id);
    if(extraCall&&tip49&&(borrowing===1||direct49.id===tip49.p.id)){
     const t=w.teams[direct49.owner],p=t.roster.find(q=>q.id===direct49.id);
     if(Math.abs(signal42(w,p,t)-target.q)<=Math.abs(signal42(w,tip49.p,tip49.t)-target.q))tip49=undefined;
     else direct49=undefined;
    }
    if(extraCall&&direct49){seen.add(direct49.id);a.looked++}
    if(tip49)consider(tip49.t,tip49.p);
    inspect29(options,Math.max(reference,ambition),borrowing-Number(!!tip49)-Number(!!(extraCall&&direct49)),consider,buyer,seen,focus,profile,staff,network);
   }else tip49=direct49=undefined;
   const plans=target.places.map(x=>({
    weight:policy.ambition+x.priority,profile:x.p.profile||profile,
    aim:Math.min(funds,modCorePlayers.valueFrom(overall(x.p))),count:0
   }));
   const provision=target.coverPlan;
   if(provision){
    const allowance=build?funds:funds/Math.max(1,provision.gap);
    plans.push({weight:provision.gap*(1+policy.finance),profile,
     aim:Math.min(allowance,modCorePlayers.valueFrom(provision.reference)),count:0});
   }
   plans.push({weight:1+policy.ambition,profile,aim:ambition,count:0});
   const total=plans.reduce((s,x)=>s+x.weight,0);
   for(let i=borrowing;i<extra;i++){
    let draw=network()*total;
    const plan=plans.find(x=>(draw-=x.weight)<=0)??plans.at(-1);
    plan.count++;
   }
   for(const plan of plans)if(plan.count)
    inspect29(contacts42,plan.aim,plan.count,consider,buyer,seen,focus,plan.profile,staff,network);
   inspect29(contacts42,band,Math.round(resources)-extra,consider,buyer,seen,focus,profile,staff,network);
   // Separate contacts cover cheaper reserves, higher levels, and players
   // whose public valuation misses a tactical fit. No club prestige cutoff.
   const near=pool.filter(t=>t!==buyer);
   for(let i=0;i<contacts&&near.length;i++){
    let j=Math.floor(network()*near.length);
    const relevance=t=>Math.abs(t.prestige-target.q)/(1+Number(t.country===buyer.country)+Math.max(0,modWorldPrices.bond28(w,t,buyer)));
    for(let k=0;k<staff.market/25;k++){
     const next=Math.floor(network()*near.length);
     if(relevance(near[next])<relevance(near[j]))j=next;
    }
    const seller=near.splice(j,1)[0];
    for(const p of seller.roster)if((!preOnly||modWorldMarket.preOpen42(w,p))&&known42(w,buyer,p,seller))consider(seller,p);
   }
   if(w.globe20.active.length)publicLeads(focus,profile,reference,funds,contacts,d.pressure);
  }
  if(active&&w.free.length){
   const origin=LEAGUE[buyer.country],profile=specialist29[nowNeed.attr];
   const market=w.free.filter(p=>!seen.has(p.id)&&!modWorldMarket.agreement14(w,p)),reference=modCorePlayers.valueFrom(build?.reference??nowNeed.q);
   const contacts=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,w.day,buyer.id,buyer.boss20?.id,'vrij'].join('/')));
   const plan=nowNeed.coverPlan;
   // Re-use part of today's finite list for affordable cover. A shortlist
   // of famous starters must not use every call when the bench is empty.
   // The register gives clues to level, never the player's private wage.
   let left=Math.max(0,reach-(calls?.length||0));
   if(plan&&market.length&&left){
    const weight=plan.gap*(policy.finance+policy.insight);
    const count=Math.ceil(left*weight/(1+weight+policy.ambition));
    const cheap=market.map(p=>({p,t:null,estimate:quote(null,p).estimate??=modCorePlayers.valueFrom(signal42(w,p,null))}));
    cheap.sort((a,b)=>a.estimate-b.estimate);
    const before=seen.size;
    const scout=(rows,slots)=>inspect29(rows,modCorePlayers.valueFrom(plan.reference),slots,consider,buyer,seen,
     policy.insight/(1+plan.gap),profile,staff,contacts);
    // Revisit old quotes if the budget improved, alternatives ran out
    // or a normal search or callback put the same name on the desk.
    if(repeat?.size){
     scout(cheap.filter(x=>!repeat.has(x.p.id)),count);
     scout(cheap.filter(x=>repeat.has(x.p.id)),count-(seen.size-before));
    }else scout(cheap,count);
    left-=seen.size-before;
   }
   // Give a fresh name the next call. Use previously unsuccessful leads
   // too if the remaining list cannot fill the scout's appointment book.
   if(repeat.size&&left){
    const fresh=market.filter(p=>!seen.has(p.id)&&!repeat.has(p.id));
    if(fresh.length>=left)market.splice(0,market.length,...fresh);
   }
   // Compare public leads before spending time on a full report. Leave
   // room for unfamiliar profiles, distant players and inaccurate values.
   const relevance=p=>{
    const estimate=quote(null,p).estimate??=modCorePlayers.valueFrom(signal42(w,p,null));
    return Number(observation42(w,buyer,p,staff).profile===profile)*policy.insight+Number(p.nat===origin)*(1-policy.insight)+
     (policy.youth-.5)*Math.tanh((25-p.age)/5)-Math.abs(Math.log(estimate/reference));
   };
   while(left>0&&market.length){
    let j=Math.floor(contacts()*market.length);
    if(contacts()<policy.insight){
     for(let k=0;k<staff.market/25;k++){
      const n=Math.floor(contacts()*market.length);
      if(relevance(market[n])>relevance(market[j]))j=n;
     }
    }
    const p=market[j];market[j]=market.at(-1);market.pop();
    if(seen.has(p.id))continue;
    left--;
    consider(null,p);
   }
  }
  if(active){
   if(expensive.size){
    const next=modWorldFinance.shortTerm42(w,buyer).day??end16(w);
    const deadline=w.day<=17?17:w.day<=26?26:w.day<164?164:end16(w);
    const ids=[...expensive];
    buyer.quoted43={year:w.year,cash:room,room:current.wageRoom,roles,ids,
     contacts44:ids.map(contacts44),reasons44:ids.map(id=>reasons44.get(id)),
     until:Math.min(deadline,next,repeat.size?prior.until:Infinity)};
   }
   else delete buyer.quoted43;
  }
  if(proposals?.size){
   const ranked=[...proposals.values()].sort((a,b)=>b.fit-a.fit);
   const packagePlan=modWorldRecruitment.combinations44(w,buyer,ranked,held,heldPay,heldLater,school,schedule49);
   if(packagePlan.selected){
    // No instruction to sign the whole group. Individual offers still
    // compete with loans, rival bids, and the player's decision to wait.
    choices.splice(0,choices.length,...packagePlan.selected);
    choices.group44=true;
   }
  }
  if(rent){
   const day={seen,tip49,direct49,held:retention,heldBids:held,delayedPay,school,weeks:build?.weeks??0,heldPay,pledged:new Set(pledges),choices};
   // The club can revisit every player. Give fresh leads
   // priority over repeated calls after a failed discussion.
   day.recall49=supported=>{
    const old=buyer.loanCalls49;
    const window=w.day<=17?17:w.day<=26?26:end16(w);
    const same=old?.year===w.year&&(old.supported??true)===supported&&old.window===window&&old.roles===roles&&old.manager===buyer.boss20?.id;
    return day.calls49={year:w.year,window,roles,supported,manager:buyer.boss20?.id,entries:same&&Array.isArray(old.entries)?old.entries:[]};
   };
   const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);
   if(day.calls49?.entries.length)buyer.loanCalls49=day.calls49;
   else delete buyer.loanCalls49;
   delete day.calls49;delete day.recall49;
   if(bids.length&&bids[0].score>(choices[0]?.fit??0)){
    // Choosing to rent can mean losing a permanent alternative, and vice versa.
    orders.set(buyer,{...day,discussed:new Set(bids.map(x=>x.p.id))});
    return;
   }
   if(direct49)modWorldLoans.passOffer49(w,direct49);
  }
  // Payable choices, including the ordinary instalment variant or a
  // loan, take precedence. At most one proposal can await this receipt.
  if(!choices.length&&conditionalChoice){
   modWorldMarket.awaitSale49(w,buyer,conditionalChoice);return
  }
  if(!choices.length&&study)talent29.aiObserve(w,buyer,study,policy);
  if(choices.length){
   if(active||later)buyer.search28=Object.fromEntries(choices.map(x=>[x.p.id,[x.seller?.id||'free',w.follow28?.[x.p.id]?.[buyer.id]??w.day]]));
   const first=choices[0];
   if(choices[1])talent29.aiObserve(w,buyer,choices[1],policy);
   if(!first.pre42&&controlled(first.seller)&&first.fee<modWorldPrices.clause28(first.p)){
    modWorldIncoming.submit28(w,buyer,first);return
   }
   if(first.seller&&first.limit){
    const premium=first.fit-(choices[1]?.fit||0);
    first.limit=Math.max(first.fee,Math.round(first.limit/(1+Math.max(0,choices[1]?.fit||0)*policy.finance/(1+Math.max(0,premium))*0.07)));
   }
   if(choices.group44){
    for(const choice of choices)desks20.push({buyer,choices:[choice]});
   }else desks20.push({buyer,choices});
  }
 }
 modWorldListings.delivered49(w,false);
 selling.clear();
 scan14.squads=null;
 resolveBids42(w,desks20,mid,controlled);
 w.globe20.active=[];
 return orders;
}

// A rejected loan need not discard another desk's live proposal. Use
// exactly the same negotiation, payroll and simultaneous award path.
function resolveBids42(w,desks20,mid=true,controlled=t=>!!t&&modWorldDeals.controls42(w,t)){
 const refused=[],proposals20=matchOffers9(w,desks20,refused);
 scan14?.data.clear();scan14?.opening.clear();
 const confirm=(offer,joint=false)=>{
  const {buyer,best:{seller,p,fee,deal,sellOn}}=offer;
  if(p.terms20?.step42===true)modWorldMarket.declinedBid42(w,{year:w.year,owner:seller?.id,buyer:buyer.id,id:p.id,fee,deal,sellOn,until:w.day},joint);
 };
 // If the player chose a different eligible offer, the club did not
 // prevent the move. Never treat lost bids or backup options as refusals.
 for(const x of refused)if(!proposals20.has(x.best.p.id))confirm(x,true);
 for(const batch of proposals20.values()){
  const {best,buyer,backup}=batch;
  if(batch.others.length){
   // A winning bid may lose funding or be withdrawn while the
   // player deliberates. Check each option before registering any.
   const valid=[batch,...batch.others].filter(({best:bid,buyer:team})=>{
    const {p,seller,fee,deal,sellOn}=bid;
    return modWorldMarket.tender28(w,{year:w.year,owner:seller?.id||'free',buyer:team.id,id:p.id,fee,deal,sellOn,until:w.day});
   });
   const contacts=valid.map(x=>x.buyer.id);
   if(!valid.length)confirm(batch);
   for(const x of valid)modWorldMarket.hold28(w,x.buyer,x.best,true,contacts);
   continue;
  }
  const a=w.globe20.activity;
  const payment=(best.deal.options20.split?Math.ceil(best.fee/2):best.fee)+best.deal.fee;
  if(best.seller&&(!modWorldDeals.sellerOpen11(w,best.seller,best.p,buyer)||best.deal.options20.split&&best.fee>=modWorldPrices.clause28(best.p))||modWorldLoans.availablePlaces(w,buyer)<=0||modWorldFinance.bridgeRoom44(w,buyer,best.deal.weekly,payment)<payment)continue;
  const {seller,p,fee}=best,from=seller?seller.roster:w.free;
  if(controlled(seller)&&fee<modWorldPrices.clause28(p)){modWorldIncoming.submit28(w,buyer,best);continue}
  if(seller&&!controlled(seller)){
   const current=modWorldPrices.acceptance28(w,seller,p,buyer,{sellOn:best.sellOn,flags:best.deal.options20});
   if(current.replace||fee<current.min||modWorldDeals.deliveryRisk46(w,seller,p,buyer,fee,best.deal.options20)||modWorldPrices.refusesStep42(w,seller,p,buyer,fee,current)){
    if(fee>=current.min)confirm(batch);
    a.withdrawn=(a.withdrawn||0)+1;continue
   }
  }
  if(!from.includes(p))continue;
  // A transfer elsewhere in this window may have changed the promised role
  // or the player's reason for leaving. A stale mandate cannot bind him.
  const offer=best.deal,upfront=offer.options20.split?Math.ceil(fee/2):fee;
  const D=modWorldDeals;
  const accepts=bid=>{
   const proposal=D.proposal(w,buyer,p,seller,bid.years,bid.role);
   const answer=D.negotiate20(w,buyer,p,proposal,{...bid.options20,sign28:bid.fee});
   return D.response42(w,buyer,p,answer,bid.weekly).agreed;
  };
  if(!accepts(offer)){
   // Another transfer may have moved the asking wage since this
   // morning. Try the original terms again before raising fixed pay.
   // Nothing unaccepted is sent to the calendar of pending offers.
   const old=best.premium49;
   const revised=old&&accepts(old)?old:D.aiDeal(w,buyer,p,seller,upfront,best.relief,(old||offer).options20,fee,report9(w,buyer,p));
   if(!revised||revised.weekly>best.wageRoom||!D.withinOwner21(buyer,fee,revised.weekly,w)){
    a.withdrawn=(a.withdrawn||0)+1;continue
   }
   // The reserve for an incomplete squad contains several weeks of
   // the candidate's own wages. Replace that component only once.
   const basis=best.payroll49;
   const reserve=basis?basis.other+basis.weeks*revised.weekly:best.reserve||0;
   const needed=upfront+revised.fee+reserve;
   if(D.netRoom44(w,buyer,revised.weekly,needed)<needed){
    a.withdrawn=(a.withdrawn||0)+1;continue
   }
   best.deal=revised;best.reserve=reserve;a.renegotiated=(a.renegotiated||0)+1
  }
  // Earlier transactions and a renegotiated salary may have changed
  // the available room since the shortlist was assembled.
  if(!modWorldMarket.permitBid11(w,buyer,fee,best.deal.fee,best.deal.weekly,false,false,fee-upfront).ok||
     !modWorldDeals.withinOwner21(buyer,fee,best.deal.weekly,w)||
     !modWorldFinance.sustainableSigning(w,buyer,{...p,week17:best.deal.weekly},upfront+best.deal.fee+modWorldDeals.due20(w,buyer),0,best.seller&&modWorldMarket.deferred14(w,best.seller.id)?164:w.day,undefined,{...best.deal,instalment:fee-upfront})){
   a.withdrawn=(a.withdrawn||0)+1;continue
  }
  if(modWorldMarket.hold28(w,buyer,best))continue;
  if(controlled(seller))modWorldMarket.note(w,buyer.name+' activeert de vertrekclausule van '+p.name+'.',seller.id);
  if(best.deferred){
   if(!modWorldMarket.schedule14(w,buyer,seller,p,fee,best.deal,best.sellOn||0)){
    a.withdrawn=(a.withdrawn||0)+1;continue
   }
   invalidate14(buyer);invalidate14(seller);
   if(backup)a.alternative=(a.alternative||0)+1;
   continue
  }
  if(backup)a.alternative=(a.alternative||0)+1;
  if(mid){
   modWorldLoans.handoff12(w,seller,buyer,p);
   modWorldFinance.splitPastWages(w,seller,wage(p),buyer,best.deal.weekly)
  }
  
  modWorldMarket.cashDay44(w,buyer,upfront+best.deal.fee,seller);
  from.splice(from.indexOf(p),1);if(seller)seller.cash+=fee;
  if(best.deal.options20?.split||best.deal.options20?.extra){modWorldDeals.spread20(w,buyer,seller,p,fee,best.deal.options20);a.terms++}buyer.cash-=fee+best.deal.fee;flowFee16(buyer,best.deal.fee);modWorldDeals.sign17(p,buyer,w,best.deal);p.joined17=mid?w.year:w.year+1;buyer.roster.push(p);
  invalidate14(buyer);if(seller)invalidate14(seller);
  recordDeal(w,p,seller?.id||'free',buyer.id,seller?fee:0,seller?'Transfer':'Transfervrij');w.moves++;
  if(best.sellOn)p.sellOn={club:seller.id,holder:buyer.id,price:fee,percent:best.sellOn};
  modWorldMarket.lost14(w,p,buyer);
 }
}

// Only alternatives actually discussed that day can be substituted.
// Re-test employment, funding and the player's current minimum before
// comparing a replacement loan with a longer commitment.
function stillPossible42(w,t,x){
 const {seller,p,fee,deal}=x;
 if(!p||!deal||!(seller?.roster||w.free).includes(p)||p.loan||
    modWorldMarket.agreement14(w,p)||modWorldLoans.availablePlaces(w,t)<=0)return false;
 const due=deal.options20?.split?Math.ceil(fee/2):fee;
 const outlay=due+deal.fee+(x.reserve||0)+modWorldFinance.dueNow42(w,t);
 if(modWorldFinance.bridgeRoom44(w,t,deal.weekly,outlay)<outlay)return false;
 if(x.pre42)return !modWorldMarket.preCheck42(w,t,seller,p,x.bid).reason;
 if(seller?.outside42)return !modWorldAbroad.check42(w,t,seller,p,x.bid).reason;
 if(seller&&modWorldDeals.controls42(w,seller)&&fee<modWorldPrices.clause28(p))
  return modWorldDeals.canRelease11(w,seller,p)&&modWorldMarket.permitBid11(w,t,fee,deal.fee,deal.weekly,false,false,fee-due).ok;
 return !!modWorldMarket.tender28(w,{buyer:t.id,id:p.id,owner:seller?.id??'free',year:w.year,until:w.day,fee,deal,sellOn:x.sellOn});
}

return {reserveFit49,expectedReturn49,claim49,matchGroup42,saleView49,exposure49,samePackage49,saleGroup49,optionStarter49,roster42,nextFixtureDay,coverAt,fixtureRisk46,spending44,bidDepth44,entryGap44,combinations44,package44,entryDay43,entryGroup43,registration43,placement42,handover42,spread42,watchCover42,coverPlan42,relief42,preCandidate42,summerRoster42,externalFuture42,resale45,overlap49,strategy42,building42,payment42,stillPossible42,resolveBids42,funding42,initiative42,allocation42,responses42,signal42,known42,observation42,squad42,impact42,minutes42,marginal42,extras29,depth12,opening14,preference9,mandate14,fixtures14,attention14,exposure14,plans14,withFixtureIndex,withViews14,invalidate14,view14,reserve14,report9,matchOffers9,recruitBetweenSeasons,recruitScore,lowerReport49,recruitmentNeed};
})();
