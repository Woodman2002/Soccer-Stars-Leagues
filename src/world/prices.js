// world/prices.js
const modWorldPrices=(()=>{
const {overall,value,quality}=modCorePlayers;
const {hash,random}=modCoreRandom;

// Zero is a published asking price. A listing cannot follow its player
// to another employer or survive the end of the season.
function publicAsk42(w,club,p){
 const row=w.saleListings?.[p.id];
 if(row&&row.owner===club.id&&row.season===w.year&&Number.isSafeInteger(row.ask)&&row.ask>=0)return row.ask;
}
// Reassess unbound proposals against the current roster.
function position(w,club,p,group){
 group??=modWorldRecruitment.squad42(w,club,modWorldMarket.deferred14(w,club.id)?'window':0);
 const starter=group.five.some(x=>x.id===p.id);
 const depth=modWorldMarket.deferred14(w,club.id)?modWorldRecruitment.opening14(w,club):modWorldRecruitment.view14(w,club);
 const active=(w.offers||[]).some(o=>o.id===p.id&&o.state!=='done'&&o.expires>=w.day)||
  w.tenders28?.some(o=>o.id===p.id&&o.until>=w.day)||modWorldIncoming.both42(w).some(o=>o.id===p.id);
 const cover=modWorldRecruitment.reserve14(w,club,p,active&&!depth.roster?
  {...depth,pressure:depth.pressure-.35*depth.plan.insight*.45}:depth);
 const surplus=!starter&&cover.value<0&&depth.pressure<0;
 const growth=Math.max(0,modWorldDeals.potential12(w,club,p).estimate-overall(p));
 const talent=p.age<=22&&growth>=9;
 const listed=modWorldDeals.canRelease11(w,club,p)&&(p.available20===w.year||
  (modWorldDeals.controls42(w,club)?publicAsk42(w,club,p)!=null:
   p.mood17?.state===3||p.mood17?.request==='Transfer'||club.cash<0&&!depth.backed44&&p.contract<=2&&!talent||
   surplus&&!talent&&p.joined17!==w.year&&cover.value<-(1-depth.plan.finance)));
 return {starter,surplus,talent,listed,growth,cover,depth,group};
}
// Share only the same listing decision as the transfer screen. A player
// sounding out other clubs need not have permission to leave. Rumours
// still require the buyer to know the player and to approach his club.
function leads42(w,t){
 const rows=[];
 if(!t.roster.length||t.insolvent22)return rows;
 const group=modWorldRecruitment.squad42(w,t,modWorldMarket.deferred14(w,t.id)?'window':0);
 for(const p of t.roster){
  if(!modWorldDeals.canRelease11(w,t,p))continue;
  const {listed,depth}=position(w,t,p,group);
  if(listed||p.mood17?.state===3||p.mood17?.request==='Transfer'||p.contract===1&&(t.cash<0&&!depth.backed44||p.mood17?.state>=2))
   rows.push({p,t,listed});
 }
 return rows;
}
const unit28=x=>Math.min(1,Math.max(0,x));
// A sporting promise concerns a destination. It never sets a price
// or changes an existing release or relegation clause.
function stepUp42(w,seller,buyer){
 if(!w||!seller||!buyer||buyer===seller||buyer.id===seller.id)return false;
 if(!buyer.outside42&&!seller.outside42&&buyer.country===seller.country&&buyer.division<seller.division)return true;
 const champions=w.entries?.[0];
 if(champions?.includes(buyer.id)&&!champions.includes(seller.id))return true;
 if(!(buyer.prestige>seller.prestige))return false;
 const level=t=>t.outside42?t.market42:w.strength?.[t.country]?.[t.division];
 const from=level(seller),to=level(buyer);
 if(Number.isFinite(from)&&Number.isFinite(to)&&to>from)return true;
 const strength=t=>{
  const roster=t.roster.filter(x=>!x.young42&&x.coverSlot==null);
  return roster.length>=5?quality({roster}):null;
 };
 const home=strength(seller),away=strength(buyer);
 return home!=null&&away!=null&&away>home;
}
const clause28=p=>Math.min(p.exit20||Infinity,p.terms20?.buyout||Infinity);
const promised42=(w,s,p,buyer)=>p?.terms20?.step42===true&&stepUp42(w,s,buyer);
// Listening, agreeing on a price and actually releasing a player are
// separate. Only a genuine buyout overrides the final sporting decision.
function refusesStep42(w,s,p,buyer,fee,terms){
 if(!promised42(w,s,p,buyer)||fee>=clause28(p)||modWorldDeals.controls42(w,s))return false;
 return terms.replace||!modWorldDeals.combinedSale42(w,s,p,new Map([[p.id,{buyer,best:{p,fee}}]]));
}
function measure28(w,t,p,f,x,weight){
 if(x.grade==null||!(x.minutes>0))return;
 // A disc can spend a full match waiting for its first move. Allow
 // off-ball contributions, but do not dilute earlier evidence for waiting.
 if(x.grade===60&&!x.v?.turns)return;
 const a=p.market28??=[0,0,0];
 const evidence=Math.min(1,x.minutes/90)*weight;
 // Opponent strength affects confidence, never the sign. Only an observed
 // risky backpass can turn a below-neutral mark into a small discount.
 const impact=Math.tanh((x.grade-60)/14.5);
 const points=(impact>0 ? .16 : x.v?.exposed21 ? .05 : 0)*impact+.025*(x.motm?1:0);
 a[0]=a[0]*.963+points*evidence;
 a[1]=a[1]*.963+evidence;
}
function refresh28(w){
 const live=w.follow28??={};
 for(const [id,m] of Object.entries(live)){
  for(const [club,until] of Object.entries(m)){
   const desk=w.teams[club]||modWorldAbroad.employer42(w,club);
   if(until<w.day||!desk||desk.insolvent22)delete m[club];
  }
  if(!Object.keys(m).length)delete live[id];
 }
 if(w.day%7&&w.day!==26&&w.day!==164)return;
 // Peer prices are expressed against intrinsic ability, never yesterday's
 // valuation. Use medians, omit loans and keep each player's own sale out.
 const sales=new Map(),supply=new Map(),all=[];
 for(const a of w.globe20.transfers||[]){
  if(a[0]<w.year-1)break;
  if(!a[6]||!a[8]||a[7]==='Huur'||a[7]==='Verhuur')continue;
  const k=Math.round(a[8]/5);
  if(!sales.has(k))sales.set(k,[]);
  sales.get(k).push([a[2],Math.log(a[6]/modCorePlayers.valueFrom(a[8]))]);
 }
 for(const v of sales.values())v.sort((a,b)=>a[1]-b[1]);
 for(const t of [...Object.values(w.teams),{roster:w.free}])for(const p of t.roster){
  const r=overall(p),k=Math.round(r/5),s=k+'/'+p.profile;
  const count=supply.get(s)||[0,0];count[0]++;count[1]+=Number(!t.id||p.contract===1||p.available20===w.year||(p.mood17?.state===3||p.mood17?.request==='Transfer'));
  supply.set(s,count);all.push([p,t,k,s,r])
 }
 for(const [p,t,k,s,r] of all){
  const peers=sales.get(k),[total,listed]=supply.get(s);
  let comp=0;
  if(peers?.length>5){
   const mid=peers[peers.length>>1];
   if(mid[0]!==p.id)comp=Math.tanh(mid[1])*peers.length/(peers.length+25)*.065;
  }
  const followers=Object.keys(live[p.id]||{}).length;
  const absence=Math.max(0,(p.injuredUntil||0)-w.day);
  const visibility=t.id?Math.tanh(((t.rep20?.sport??r)+(w.strength[t.country]?.[t.division]??r)-2*r)/26)*.075:0;
  const next=comp+visibility+.042*Math.log1p(followers)-.09*listed/(total+6)-.22*absence/(absence+35);
  const a=p.market28??=[0,0,0];a[2]=+(a[2]*.7+next*.3).toFixed(5);
 }
}
function follow28(w,t,p,plan,fit,attr){
 if(!Number.isFinite(fit))return;
 // Public club goals may earn another look. Combine spells across transfers,
 // fade last season and soften tiny samples as with goal bonuses in extras29.
 // This affects the watch list only, never the scouting estimate or offer.
 const years=p.life20?.years;
 let goals=0,games=0;
 for(let i=(years?.length||0)-1;i>=0;i--){
  const [year,,,,minutes,scored]=years[i];
  if(year<w.year-1)break;
  if(!(minutes>0)||year>w.year)continue;
  const weight=year===w.year?1:Math.max(0,1-w.day/end16(w));
  goals+=weight*(scored||0);games+=weight*minutes/90;
 }
 const attacking=attr==='power'||attr==='aim';
 fit+=(attacking?3:1.5)*goals/(5+games+goals);
 if(fit<0)return;
 const m=((w.follow28??={})[p.id]??={});
 m[t.id]=w.day+Math.ceil((1+plan.insight*5)*Math.log1p(1+fit)/(1+plan.pressure));
}
function bond28(w,a,b){
 if(!a||!b)return 0;
 const x=a.trades28?.[b.id];
 const history=x?Math.tanh(x[1]/(1+w.year-x[0])):0;
 const derby=modWorldDeals.rivalry20(w,a.id,b.id);
 const loan=modWorldLoans.memory27(w,a,b).trust+modWorldLoans.memory27(w,b,a).trust;
 return Math.tanh(history+loan*.6-derby/(derby+6)*(a.board20?.tradition??.5));
}
function remember28(w,a,b,delta){
 if(!a||!b||a===b)return;
 for(const [t,u] of [[a,b],[b,a]]){
  const x=t.trades28?.[u.id];
  (t.trades28??={})[u.id]=[w.year,+((x?x[1]/(1+w.year-x[0]):0)+delta).toFixed(3)];
 }
}
function moved28(w,p,a,b,fee,loan){
 if(!loan&&a)remember28(w,a,b,.22);
 if(w.follow28)delete w.follow28[p.id];
 if(w.tenders28?.length)w.tenders28=w.tenders28.filter(o=>o.id!==p.id);
 if(w.inbox28)w.inbox28=w.inbox28.filter(o=>o.id!==p.id);
 if(w.incoming?.id===p.id)w.incoming=null;
 if(w.pitches28)w.pitches28=w.pitches28.filter(o=>o.id!==p.id);
}
function urgency28(w,d){
 if(!modWorldMarket.windowOpen(w)||w.finished)return 0;
 const left=Math.max(0,(w.day<=26?26:end16(w))-w.day);
 const need=Math.max(0,(d.pressure||0)+Math.max(0,5-(d.expected??d.ready42??d.available??9)));
 return need/(1+need)*((1-d.plan.insight)+d.plan.risk)*(1-d.plan.finance)/(1+left*.45);
}
function recent28(w,t,p){
 if(!t||!p.life20?.events?.length)return 0;
 const event=p.life20.events.findLast(e=>e[3]===t.id&&['Transfer','Aankoop','Verkoop','Koopoptie','Transfervrij'].includes(e[2]));
 if(!event)return 0;
 const age=(w.year-event[0])*end16(w)+w.day-event[1];
 if(age<0)return 0;
 const plan=modWorldDeals.persona20(p),time=1+(t.board20.patience+plan.patience+plan.loyal)*8;
 return Math.exp(-age/time);
}
// Compare players this club has actually investigated. A public release
// price may shorten a search. A private rating, career ceiling or another
// buyer's budget cannot. No call back into price negotiation.
function alternatives42(w,t,p,plan){
 const candidates=new Map();
 // Supply belongs to the buying club. A private proposal on another
 // desk is neither a contact of this club nor evidence of competition.
 const base=modWorldDeals.world42(w),human=modWorldDeals.controls42(base,t);
 const separate=human&&(base.unemployed20||base.club!==t.id);
 const desk=human&&(separate?t.desk42:base);
 const offer=o=>{
  if(o.id!==p.id&&o.state!=='done'&&(o.until??o.expires)>=w.day)
   candidates.set(o.id,[o.owner,o.price??o.bid??o.fee]);
 };
 if(human)for(const o of (separate?t.offers22:base.offers)||[])offer(o);
 for(const o of w.tenders28||[])if(o.buyer===t.id&&o.year===w.year)offer(o);
 for(const o of modWorldIncoming.both42(w))if(o.buyer===t.id)offer(o);
 for(const [id,[owner,until]] of Object.entries(t.search28||{})){
  if(p.id!==id&&until>=w.day&&!candidates.has(id))candidates.set(id,[owner]);
 }
 for(const x of desk?.watchlist||[]){
  if(x.id!==p.id&&x.owner&&!candidates.has(x.id))candidates.set(x.id,[x.owner]);
 }
 let supply=0,best=Infinity,count=0;
 const r=overall(p),pay=modCorePlayers.scale11(r);
 for(const [id,[owner,offer]] of candidates){
  const seller=w.teams[owner]||modWorldAbroad.employer42(w,owner);
  const x=(owner==='free'?w.free:seller?.roster)?.find(q=>q.id===id);
  if(!x||seller===t||x.loan||x.young42||modWorldMarket.agreement14(w,x)||
   !modWorldRecruitment.known42(w,t,x,seller))continue;
  const report=modWorldRecruitment.observation42(w,t,x),rating=overall(report);
  const published=seller&&publicAsk42(w,seller,x);
  const quote=owner==='free'?0:Math.min(clause28(x),published??offer??modCorePlayers.valueFrom(rating));
  const downgrade=Math.max(0,r-rating);
  const fit=1/(1+downgrade+Number(p.profile!==report.profile)*plan.rotation);
  const access=owner==='free'||offer!=null||x.available20===w.year||published!=null?1:1/Math.max(1,x.contract);
  // A lead beyond the current means still counts as a costly replacement
  // for a seller. Its availability to this bidder is correspondingly lower.
  const wages=52*modCorePlayers.scale11(rating);
  const cost=quote+wages;
  const resources=Math.max(0,t.cash)+52*pay;
  const confidence=report.confidence/100;
  supply+=fit*access*confidence*Math.min(1,resources/Math.max(1,cost));
  best=Math.min(best,cost/Math.max(.001,fit*access));
  count++;
 }
 return {count,supply,best};
}
function terms28(w,club,p,resale=0,buyer=null,pos=position(w,club,p),onlyVeto=false){
 const {starter,surplus,talent,listed,growth,cover,depth:d}=pos,b=club.board20,plan=d.plan;
 const r=overall(p),role=p.mood17?.role??3,term=Math.max(0,p.contract-1);
 const group=pos.group?pos.group.five.concat(pos.group.bench):d.roster||club.roster;
 const coverList=[];
 for(const x of group){
  if(x.id===p.id||x.injuredUntil>w.day||modWorldMarket.agreement14(w,x)?.from===club.id)continue;
  const level=overall(x)+(x.profile===p.profile?1:-1);
  coverList.push(level);
 }
 coverList.sort((a,b)=>b-a);
 const best=starter?(coverList[4]??coverList.at(-1)??r):(coverList[0]??r);
 // Do not charge a replacement or treat the deadline as a sporting
 // emergency when the right ends before the club can field him again.
 // His reputation, market value, pay, and personal terms still matter.
 const idle=modWorldDeals.noFieldRisk45(w,club,p);
 const coverValue=idle?0:cover.value;
 const gap=idle?0:Math.max(0,r-best),need=Math.max(0,coverValue);
 const roleWeight=unit28((role+Number(starter)*3)/10);
 const affinity=bond28(w,club,buyer);
 const time=modWorldMarket.windowOpen(w)?1/(1+Math.max(0,(w.day<=26?26:end16(w))-w.day)):0;
 const pressure=Math.max(0,club.watch11?.shortfall||0,d.backed44?0:modWorldDeals.due20(w,club)-club.cash,-52*(d.wageRoom||0));
 const distress=pressure/(pressure+Math.max(1,modCorePlayers.valueFrom(quality(club))));
 const want=Number((p.mood17?.state===3||p.mood17?.request==='Transfer')||listed||surplus);
 const retention=(gap+need+Number(p.icon20===club.id)*4)*roleWeight*(.45+plan.ambition);
 const alternatives=coverList.filter(level=>level>=r-plan.rotation*5).length;
 const shortage=idle?0:unit28((gap+need)/(1+alternatives)+Math.max(0,d.pressure));
 const risk=retention*(1+time*shortage*(1+plan.insight))*(1-distress*plan.finance);
 // The reputational cost of breaking the promise can change a veto,
 // without discounting the replacement cost used in the market price.
 const consideration=promised42(w,club,p,buyer)?1+plan.insight*b.patience:1;
 const loss=starter&&term>0&&!want&&risk/consideration>5+plan.risk*8+(1-plan.insight)*3;
 const replace=loss&&clause28(p)===Infinity&&!modWorldDeals.recoverySale11(w,club);
 // The opening question asks only for the veto. No seller has been
 // asked to set a price yet. Compute that later with the actual buyer.
 if(onlyVeto)return {replace};
 const outlook=talent?Math.log1p(growth*.08*term*plan.youth):0;
 const saving=modCorePlayers.wage(p)*52/Math.max(1,modCorePlayers.valueFrom(r));
 const spare=idle?0:unit28(coverList.length-4-(d.needSubs||0)-(d.rest||0)-(d.future||0));
 const displaced=starter?0:spare*unit28(alternatives-4)*(1-roleWeight);
 const expiry=1/(1+term+Math.max(0,growth)*plan.youth);
 const exposure=time*displaced*(plan.finance+distress)*(1-b.patience+plan.insight);
 const payrollRisk=Math.log1p(saving)*(1+Math.max(0,-d.wageRoom||0)/(1+modCorePlayers.wage(p)));
 const missedSale=exposure*(payrollRisk+expiry*(1+Number(p.mood17?.state>=2)));
 const urgency=want*(plan.finance*Math.log1p(Math.max(0,-coverValue))+.55*Number((p.mood17?.state===3||p.mood17?.request==='Transfer')));
 const relief=listed&&pressure>0?Math.log1p(52*modCorePlayers.wage(p)/Math.max(1,modCorePlayers.valueFrom(r)))*distress*plan.finance:0;
 // Time on the market without a buyer can move a distressed board's
 // valuation. Recompute from the current quote, never compound discounts.
 const age=listed&&distress&&!modWorldDeals.controls42(w,club)?modWorldDeals.listingAge43(w,club,p):0;
 const silence=age?age/(1+modWorldDeals.liveInterest42(w,club,p).length):0;
 const markdown=distress*plan.finance*silence/(1+26*b.patience+silence);
 const discount=markdown+relief+Math.log1p(missedSale)+Math.log1p(urgency)*(.20+.12*plan.finance)+distress*plan.finance*(1+time)*.66+
   (surplus||listed?Math.log1p(saving)*plan.finance:0);
 const market=alternatives42(w,club,p,plan);
 const shortageCost=modCorePlayers.valueFrom(r)*Math.expm1(Math.log(4)*gap/12);
 const replacement=market.count?Math.min(shortageCost,market.best):shortageCost;
 const opportunity=replacement*roleWeight*(.22+plan.ambition*.55)/(1+market.supply*plan.insight);
 const trust=recent28(w,club,p)*(1-distress)*(1+plan.insight)*(.24+.54*roleWeight)/(1+want);
 const horizon=(term-plan.finance)*(.08+.06*plan.insight);
 const keep=trust+Math.log1p(risk*(.18+.12*term))+outlook+horizon-.17*affinity;
 const preferred=club.policy21?.wanted||(club.style<.33?'mass':club.style>.66?'power':'aim');
 const fit=(p[preferred]-r)*(.14+.1*plan.insight)+(.5+plan.rotation)*(p.stamina-r)*.08;
 const ownCost=modCorePlayers.valueFrom(r+fit)*Math.exp(-Math.max(0,p.age-29)*plan.youth*.13);
 const relevance=unit28(roleWeight*plan.insight+.12*plan.confidence);
 const baseline=Math.exp(Math.log(value(p))*(1-relevance)+Math.log(ownCost)*relevance);
 // A missed season of service can be costly even before the next
 // published valuation. No blanket discount for being on the injury list.
 const lost=Math.min(Math.max(0,(p.injuredUntil||0)-w.day),Math.max(0,end16(w)-w.day));
 const absence=lost/(end16(w)*term+Math.max(1,end16(w)-w.day));
 const burden=52*modCorePlayers.wage(p)*lost/end16(w);
 const net=(baseline*Math.exp(keep)+opportunity)*Math.exp(-discount-absence*plan.finance)-
  burden*(distress+Number(surplus||listed))*plan.finance;
 const release=(listed||surplus)&&!starter?modCorePlayers.wage(p)*52*
   (p.contract-modWorldDeals.portion11(w))*(distress+plan.finance*spare)*expiry:0;
 const share=1+resale/100*unit28((30-p.age)/10)*(.2+b.growth);
 const floor=Math.min(clause28(p),Math.max(release>=net?0:1,Math.round((net-release)/share)));
 const margin=(b.negotiation*.14+.08*(1-plan.finance)+Math.max(0,-affinity)*.16)/(1+want+distress);
 const ask=Math.min(clause28(p),Math.max(floor,Math.round(floor*(1+margin))));
 return {floor,ask,replace,listed,margin,affinity,market};
}
function askingPrice(w,club,p,resale=0,buyer=null){return terms28(w,club,p,resale,buyer).ask}
function closed17(w,club,p,buyer){
 return !!club&&(!modWorldDeals.sellerOpen11(w,club,p,buyer)||!promised42(w,club,p,buyer)&&terms28(w,club,p,0,null,undefined,true).replace);
}
// Estimate the sporting condition from information available to both
// parties. The licence decision and the invoice still happen separately.
function promotionView42(w,t){
 const {country,division}=t;
 if(!division||t.pending22||t.withdrawn22===w.year||t.insolvent22)return 0;
 const final=w.pyramid?.[country]?.[division];
 if(final){
  if(final[0]===t.id)return division<4||final.length>=2?1:0;
  if(final[1]!==t.id)return 0;
  const game=w.fixtures.find(f=>f.type==='playoff'&&f.code===country&&f.stage===division-1&&f.a===t.id);
  if(!game)return 0;
  if(game.winner)return Number(game.winner===t.id);
 }
 const level=w.strength[country]?.[division];
 if(!Number.isFinite(level))return 0;
 const prior=unit28(((t.rep20?.sport??level)-level+8)/24);
 const row=modWorldCompetitions.standings(w,country,division).find(r=>r.id===t.id);
 if(!row?.gp)return prior;
 const form=unit28(row.pts/(3*row.gp));
 return (4*prior+row.gp*form*form)/(4+row.gp);
}
function acceptance28(w,t,p,buyer,o,x=terms28(w,t,p,o.sellOn||0,buyer),promotion){
 // The invoice is the actual amount agreed. A seller can only credit
 // the part it expects to collect, discounted for the chance of promotion.
 // An enormous speculative promise never buys the player on its own.
 const bonus=o.flags?.extra===true?modWorldDeals.promotionOffer42(buyer,p):o.flags?.extra;
 let xtra=0;
 if(buyer.division>0&&Number.isSafeInteger(bonus)&&bonus>0){
  const chance=promotion?promotion():promotionView42(w,buyer);
  const receipts=modWorldFinance.middlePrize41(w,buyer,buyer.division-1);
  const cover=Math.max(0,Math.min(x.floor,receipts||0));
  if(cover&&chance)xtra=chance*cover*(bonus/(bonus+cover));
 }
 const wait=o.flags?.split?(t.cash<=0&&modWorldDeals.recoverySale11(w,t)?.17:.04)*(t.board20.finance+.4):0;
 const limit=clause28(p);
 const min=Math.min(limit,Math.max(x.floor?1:0,Math.round((x.floor-xtra)*(1+wait))));
 const ask=Math.min(limit,Math.max(min,Math.round((x.ask-xtra)*(1+wait))));
 return {...x,min,ask};
}
// A club's opportunity cost comes from the fit of its own scout's report,
// competition for minutes, tactical gaps, future resale and real cash.
function ceiling28(w,t,report,d,need,other=0){
 const plan=d.plan,r=overall(report),special=report[need.attr]-need.q;
 const change=modWorldRecruitment.marginal42(t,report,need);
 const improvement=change.gain+change.bench*plan.rotation+Math.max(0,change.successor-change.gain)*plan.insight*.5,fit=modWorldRecruitment.recruitScore(t,report,0,need);
 const youth=Math.max(0,report.potential-r)*plan.youth*unit28((29-report.age)/10);
 const pressure=urgency28(w,d);
 const motive=(fit-other)*(.029+.036*plan.ambition)+.018*special+.026*improvement+.046*youth+
  .26*plan.confidence-.37*plan.finance+pressure*(.6+plan.ambition);
 const funds44=modWorldRecruitment.spending44(t,d,w);
 const cash=Math.max(0,funds44>t.cash?funds44:t.cash-modWorldDeals.due20(w,t)-(t.salaryDue22||0)-(t.playerDue11||0));
 const room=d.wageRoom??0;
 const needCash=52*Math.max(0,modCorePlayers.wage(report)-room);
 const exposure=needCash*(plan.finance+plan.insight)*(1-plan.risk);
 // Use the scout's expected absence, never the medical end date.
 const recovery=Math.max(0,(report.injuredUntil||0)-w.day);
 const missed=recovery/(Math.max(1,end16(w)-w.day)+recovery);
 const idle=missed*52*modCorePlayers.wage(report)*plan.finance;
 const affordable=Math.max(0,cash-exposure-idle);
 // Only a buyer considering instalments can include future positive
 // operating cash flow. The common coverage test validates the entire sum.
 const surplus=!t.outside42&&t.board20?.debt>.4&&modWorldMarket.windowOpen(w)?Math.max(0,room-modCorePlayers.wage(report))*52*(1-modWorldDeals.portion11(w)):0;
 const budget=affordable+Math.min(affordable,surplus*plan.risk);
 const sporting=modCorePlayers.valueFrom(r)*Math.exp(motive-missed*(plan.finance+pressure))*Math.exp(-Math.max(0,report.age-29)*.058);
 // The value guide used to act as an asymptote, even if a club had
 // years of available payroll and could not find a comparable successor.
 // A board can also invest a share of its own available headroom in a
 // scarce, immediately useful player. Real alternatives compete for it.
 const market=alternatives42(w,t,report,plan);
 const roomAfter=Math.max(0,room-modCorePlayers.wage(report))*52;
 const headroom=Math.min(budget,roomAfter);
 const edge=Math.max(0,change.gain,change.successor*plan.insight,
  change.vacancy?Math.max(0,5-change.rank):0,change.bench*plan.rotation);
 const credibility=(report.confidence??100)/100;
 const scarcity=1/(1+market.supply*(1+plan.insight));
 const expected=edge*credibility*(1-missed)*(plan.ambition+plan.risk+pressure)*scarcity;
 const stake=headroom*expected/(1+expected+plan.finance);
 const optionCost=market.count?Math.min(sporting,market.best):sporting;
 const alternative=(sporting-optionCost)*plan.insight*market.supply/(1+market.supply);
 const invest=budget*(1-Math.exp(-((sporting-alternative)*(.86+plan.risk*.74)+stake)/Math.max(1,budget)));
 return Math.max(0,Math.round(invest));
}
// A bidder knows its own appraisal, the public demand and clubs
// following the player. A visit is not a competing offer. Never inspect a
// seller's minimum, another side's mandate or the player's hidden ceiling.
function openingFee42(w,t,p,seller,report,d,ask,limit,invited=false){
 const b=t.board20,plan=d.plan;
 const release=clause28(p);
 // The player's agent can report an executable alternative. It may
 // be the same club as a public lead, so never add it a second time.
 const competition=Math.max(Number(invited),modWorldDeals.liveInterest42(w,t,p).filter(id=>id!==seller.id).length);
 const respond=fee=>({fee:Math.max(0,Math.min(limit,release,Math.round(fee))),competition});
 if(release<=limit&&release<=ask)return respond(release);
 if(!(ask>0&&limit>0))return respond(0);
 // How much could the buyer save by waiting? An advertised player or
 // the end of a contract gives the negotiator leverage. The outlay
 // includes the cost of the new job, even for a cheap transfer.
 const patience=b.patience??.5;
 const skill=(b.negotiation+modWorldDeals.staff20(t).market/100)/2;
 const listed=p.available20===w.year||publicAsk42(w,seller,p)!=null||p.mood17?.request==='Transfer';
 const expiry=1/Math.max(1,report.contract-modWorldDeals.portion11(w));
 const base=Math.min(limit,ask);
 const pay=52*modCorePlayers.wage(report);
 const exposure=(pay+base)/(pay+limit);
 const hold=(skill+patience*plan.finance)*(Number(listed)+expiry+exposure)*plan.finance;
 const rush=urgency28(w,d)+Math.max(0,d.pressure||0)*plan.ambition;
 const attention=Math.log1p(competition)*plan.risk*(1-patience);
 const discount=hold/(1+hold+rush+attention);
 // Compete for an early decision only with a real, visible alternative
 // suitor. Spend at most part of the room above the quote. Public release
 // prices remain sufficient and an explicit zero price stays zero.
 const lead=attention*(rush+plan.ambition)*(1-plan.finance);
 const early=Math.max(0,limit-ask)*lead/(1+lead+hold);
 return respond(Math.max(1,base*(1-discount)+early));
}
function buyerLimit28(w,t,p){
 const R=modWorldRecruitment;
 const d=R.bidDepth44(w,t,modWorldMarket.deferred14(w,'club')?R.opening14(w,t):R.view14(w,t));
 return ceiling28(w,t,R.report9(w,t,p),d,R.recruitmentNeed(t,d));
}
return {promotionView42,openingFee42,stepUp42,promised42,refusesStep42,publicAsk42,leads42,alternatives42,recent28,askingPrice,position,closed17,terms28,acceptance28,ceiling28,buyerLimit28,urgency28,measure28,refresh28,follow28,bond28,remember28,moved28,clause28};
})();
