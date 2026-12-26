// world/abroad.js
const modWorldAbroad=(()=>{
const {random,hash,clamp}=modCoreRandom;
const {overall,quality,wage,value,player}=modCorePlayers;
const round=n=>Math.round(n*1000)/1000;
const scope=w=>Object.values(w.globe20?.nations||{});
function attach(n){
 const t=n?.employer42;
 if(!t)return null;
 // Only depth21 is serialized. Rebuild the views after structuredClone,
 // worker handoff or save import. Never keep a second copy of a player.
 if(t.roster!==n.depth21)Object.defineProperty(t,'roster',{configurable:true,value:n.depth21});
 if(!Object.hasOwn(t.intake14,'players'))Object.defineProperty(t.intake14,'players',{
  configurable:true,get:()=>n.depth21.filter(p=>p.young42)});
 return t;
}
function employer42(w,id){
 if(typeof id!=='string'||!id.startsWith('ext'))return null;
 const n=w.globe20?.nations?.['n'+id.slice(3)];
 return n?.employer42?.id===id?attach(n):null;
}
const schools42=w=>scope(w).filter(n=>n.employer42).map(attach);
function identify(w,t,p,initial){
 p.origin42??={code:t.code,employer:t.id,year:w.year,initial,rating:overall(p)};
 p.birth??=modWorldBirthdays.birthday(w,p);
}
// A starting estimate of the local network and schooling. It is not a
// player rating. Two equally strong national sides can have different
// resources. Subsequent generations follow the employer's actual means.
function foundation42(w,spec){
 const r=random(hash([w.seed,spec.nat,'lokale voetbalscholen'].join('/')));
 const tradition=1/(1+Math.exp((58-spec.rating)/18));
 const reach=Math.exp(.8*(tradition-.5)+.78*(r()+r()-1));
 const education=(tradition+r()+r())/3;
 return {reach,education};
}
function open42(w,n,spec,opening=false){
 if(n.employer42)return attach(n);
 const id='ext'+spec.nat,r=random(hash([w.seed,id,'werkgever'].join('/')));
 const team=modCorePlayers.teamFrom({...spec,id,empty22:true},hash(w.seed+id));
 const level=()=>Math.floor(10*r());
 const base=foundation42(w,spec);
 const facilities={training:level(),medical:level(),scouting:level(),maintenance:0,stand:0,commerce:0};
 const t=n.employer42={...team,code:spec.nat,outside42:true,name:'Club buiten de speelbare competities · '+spec.country,
  facilities,academy:1+level(),intake14:{year:w.year},education42:(base.education+facilities.training/10)/2,
  reach42:base.reach,style:r(),board20:{youth:r(),risk:r(),finance:r(),ambition:r(),debt:r(),patience:r(),negotiation:r(),growth:r()},cash:0};
 delete t.roster;delete t.empty22;
 attach(n);
 for(const p of t.roster){
  identify(w,t,p,true);
  if(p.contract==null){p.contract=1+Math.floor(r()*3);p.inferred42=true}
  if(!p.week17&&p.contract>0)p.week17=Math.max(.001,round(wage(p)*(.8+.4*r())));

  if(!p.mood17&&p.contract>0){
   const order=t.roster.filter(x=>overall(x)>overall(p)).length;
   modWorldDeals.reset17(p,clamp(7-order,0,7),id,w.year);
  }
  if(opening)modWorldCareer.startExperience42(p);
 }
 const cost=t.roster.reduce((s,p)=>s+(p.contract>0?52*wage(p):0),0);
 // An empty roster still has a local economy. Do not equate salary
 // expenditure with repeatable revenue or pay for a missing player.
 const audience=52*modCorePlayers.scale11(spec.rating)*base.reach;
 t.receipts42=round((cost+audience)*(.74+.43*r()));
 t.cash=round(cost*(.16+.69*r()));
 t.opening42=t.cash;
 t.market42=quality(t)??spec.rating;
 return t;
}
function migrate42(w){
 if(w.custom||!w.globe20||w.externalRegistry42)return;
 for(const n of modDataNations.nations){
  const s=w.globe20.nations['n'+n.c];
  if(s?.depth21)open42(w,s,modWorldInternational.nationalSpec(n));
 }
 w.externalRegistry42=true;
}
function class42(w,n,spec,register,opening){
 const t=open42(w,n,spec,opening);
 if(t.cohort42===w.year)return;
 t.cohort42=w.year;t.intake14={year:w.year};
 const r=random(hash([w.seed,t.id,w.year,'opleiding buitenland'].join('/')));
 // The number of applicants depends on local reach. Their instruction
 // is independent of head count, departures, international results and Elo.
 const opportunities=t.reach42*(.5+r());
 for(let time=-Math.log(1-r()),i=0;time<opportunities;time-=Math.log(1-r()),i++){
  const seed=hash([w.seed,w.year,t.id,i,'instroom'].join('/'));
  const base=talent29.entry42(w,t.id,w.year-1,t.education42,r);
  const p=player(modWorldInternational.originSpec42(w,spec,seed,true),seed,base,i,true,seed);
  register(p,null);identify(w,t,p,false);
  p.young42=true;p.contract=0;p.school29=[t.id,w.year,overall(p)];
  n.depth21.push(p);
 }
 attach(n);
}
function room42(w,t){
 const wages=t.roster.reduce((sum,p)=>sum+(p.contract>0?52*wage(p):0),0)+
  (t.outgoing42||[]).reduce((sum,l)=>sum+52*l.weekly*(1-l.share),0);
 return Math.max(0,Math.min(t.cash,t.cash+t.receipts42-wages-(t.payAdjustment||0)));
}
// Called only after settling the closing payroll and returning loans.
// One-year contracts expire together. Only the longer commitments have
// a claim on the next payroll before the first renewal is signed.
function nextRoom42(t){
 const committed=t.roster.reduce((s,p)=>s+(p.contract>1?52*wage(p):0),0);
 return round(t.cash+t.receipts42-committed);
}
function signYouth42(w,t,p,best,origin=t){
 const source=origin.outside42?origin.roster:origin.intake14?.players;
 if(!t.outside42||origin.outside42&&!p.young42||!source?.includes(p)||room42(w,t)<best.fee+best.weekly*52)return false;
 if(t!==origin){
  source.splice(source.indexOf(p),1);
  t.roster.push(p);
  modWorldRecruitment.invalidate14(origin);
 }
 modWorldDeals.life20(p,t,w);
 t.cash=round(t.cash-best.fee);t.fees42=round((t.fees42||0)+best.fee);
 modWorldFinance.splitPastWages(w,null,0,t,best.weekly);
 modWorldDeals.sign17(p,t,w,{...best,options20:{}});
 delete p.young42;
 p.school29[3]=w.year;p.school29[4]=t.id;p.school29[6]=overall(p);
 modWorldDeals.log20(w,p,'Jeugdcontract',t.id,p.week17);
 return true;
}
function return42(w,t,p){
 const l=p.loan,owner=employer42(w,l?.owner);
 if(!l?.outside42||!owner||owner.roster.some(x=>x.id===p.id))return false;
 const i=t.roster.indexOf(p);if(i>=0)t.roster.splice(i,1);
 const duration=Math.max(0,modWorldDeals.portion11(w)-modWorldDeals.portion11(w,l.start));
 owner.payAdjustment=(owner.payAdjustment||0)-52*wage(p)*l.share*duration;
 owner.outgoing42=owner.outgoing42?.filter(row=>row.id!==p.id);
 delete p.loan;owner.roster.push(p);
 modWorldDeals.reset17(p,l.homeRole42??3,owner.id,w.year);
 modWorldDeals.log20(w,p,'Einde huur',owner.id);
 return true;
}
function day42(w){
 if(w.custom||!w.globe20||w.day<=0)return;
 const camp=w.nationalCamp;
 for(const t of schools42(w)){
  if(t.day42===w.day&&t.season42===w.year)continue;
  t.season42=w.year;t.day42=w.day;
  const eligible=t.roster.filter(p=>!p.young42&&!(p.injuredUntil>w.day||p.suspended20>w.day||camp?.members[p.id]||
    camp?.released42?.day===w.day&&camp.released42.ids.includes(p.id)));
  // A local estimate on regular playing dates, never an official appearance.
  const playing=modWorldCompetitions.leagueDays.includes(w.day);
  const shares=playing?new Map(modWorldRecruitment.allocation42(t,eligible,0,t.board20.youth).map(x=>[x.p,x.share])):null;
  for(const p of t.roster)modWorldDeals.outsideDay42(w,p,t.education42,90*(shares?.get(p)||0),t.market42);
 }
}
function close42(w){
 if(w.abroadClosed42===w.year)return;
 w.abroadClosed42=w.year;
 const employers=schools42(w);
 for(const t of employers){
  const payroll=round(t.roster.reduce((s,p)=>s+(p.young42?0:52*wage(p)),0)+(t.payAdjustment||0));
  const result={year:w.year,opening:t.opening42,receipts:t.receipts42,fees:t.fees42||0,payroll,
   scouts:t.scoutCost42||0,proceeds:round(t.cash-t.opening42+(t.fees42||0)+(t.scoutCost42||0))};
  t.cash=round(t.cash+t.receipts42-payroll);
  result.closing=t.opening42=t.cash;
  (t.years42??=[]).push(result);
  t.payAdjustment=t.fees42=t.scoutCost42=0;
  const level=quality({roster:t.roster.filter(p=>!p.young42)});
  // Local audience can expand or contract with actual performances and
  // reputation. It cannot change the ability of a new intake.
  if(level!=null){
   const appeal=Math.tanh((level-t.market42)/12);
   t.market42=round(.75*t.market42+.25*level);
   t.prestige=round(.75*t.prestige+.25*t.market42);
   t.receipts42=round(t.receipts42*Math.exp(appeal*.1));
  }
  // Local schools can attract staff and contacts after good years or
  // lose them when operations consume the proceeds. No vacancy signal.
  const balance=(t.receipts42-payroll+Math.min(0,t.cash))/Math.max(1,payroll+t.receipts42);
  const confidence=Math.tanh(balance);
  const schooling=t.education42;
  t.education42=schooling+schooling*(1-schooling)*confidence*t.board20.youth;
  t.reach42*=Math.exp(confidence*t.board20.growth/5);
  for(const [id,seen] of Object.entries(t.eyes29||{}))if(seen[0]+3<=w.year)delete t.eyes29[id];
 }
 // A competing foreign employer may itself have several expiring
 // contracts. Settle all budgets, compare all offers against the same
 // season, then sign or release. No country gets a second deduction.
 const decisions=new Map();
 for(const t of employers){
  for(const p of t.roster){
   if(p.young42||p.contract!==1)continue;
   const R=modWorldRecruitment,D=modWorldDeals;
   const merit=R.impact42(w,t,p,'next');
   const risk=52*wage(p)/Math.max(1,t.receipts42);
   const priority=merit.gain+merit.bench+merit.share+t.board20.youth*Math.tanh((25-p.age)/4)-risk*t.board20.finance;
   const d=priority>0&&D.proposal(w,t,p,t,p.age>30?1:3);
   const deal=d&&D.bid42(w,t,p,D.negotiate20(w,t,p,d,{}),p,{renew:true});
   const elsewhere=(w.expiring42||[]).filter(o=>o.id===p.id&&o.from===t.id).map(o=>{
    const buyer=w.teams[o.to]||employer42(w,o.to);
    return buyer&&expiryCheck42(w,buyer,t,p,o);
   }).filter(x=>x?.deal);
   const rival=elsewhere.reduce((m,o)=>Math.max(m,o.score),-Infinity);
   decisions.set(p,{priority,deal:deal&&D.package42(t,p,deal).score>=rival?deal:null});
  }
 }
 for(const t of employers){
  // Keep the budget independent of birthdays, contract decrements and
  // the order in which the other expiring employees are removed.
  let room=nextRoom42(t);
  for(const p of t.roster.slice().sort((a,b)=>(decisions.get(b)?.priority??0)-(decisions.get(a)?.priority??0)||a.id.localeCompare(b.id))){
   if(p.young42)continue;
   // As in the eight pyramids, only a contract effective next
   // season (including a funded renewal) offers job security.
   const deal=decisions.get(p)?.deal;
   const cost=deal&&round(deal.fee+52*deal.weekly);
   const renew=!!deal&&deal.fee<=t.cash&&cost<=room;
   if(modWorldDeals.stop12(w,null,p,0,p.contract>1||renew)){
    if(p.contract>1)room=round(room+52*wage(p));
    modWorldDeals.retire20(w,p,null);t.roster.splice(t.roster.indexOf(p),1);continue;
   }
   modWorldTraining.health21.summer(w,p,null);
   if(p.contract>1){p.contract--;continue}
   if(renew){
    room=round(room-cost);
    t.cash=round(t.cash-deal.fee);t.fees42=round(t.fees42+deal.fee);
    modWorldDeals.sign17(p,t,w,{...deal,renew:true});continue;
   }
   // Never pass a newly released player through the just-completed
   // domestic development and retirement pass a second time.
   t.roster.splice(t.roster.indexOf(p),1);
   p.prior20=modWorldDeals.previous42(w,t,p);
   modWorldDeals.log20(w,p,'Einde contract',t.id);
   p.contract=0;p.free20=w.year;
   for(const k of ['terms20','week17','young42','mood17','race29','exit20','available20','sellOn'])delete p[k];
   w.free.push(p);
  }
  // Resolve the entire class against the same group of remaining pros.
  const pupils=t.intake14.players,staff=talent29.staff(t,w);
  for(const p of pupils){
   const progress=p.development.at(-1); // finishDepth12 already processed this pupil
   modWorldTraining.health21.summer(w,p,null);
   const route=talent29.route42(w,t,p,w.year+1,true,progress,staff);
   if(route!=='stay')t.roster.splice(t.roster.indexOf(p),1);
  }
 }
 w.crossBids42=[];
}
// Foreign employers quote a gross asking price. A concession depends
// on the buyer's actual offer, remaining term, current depth and wages.
function quote42(w,t,p,buyer,loan=false,share=1){
 const D=modWorldDeals;
 if(!t?.outside42||!t.roster.includes(p)||p.young42||p.loan||!p.contract)return {reason:'Geen lopend profcontract bij deze werkgever.'};
 const group=t.roster.filter(x=>!x.young42);
 const starter=group.filter(x=>overall(x)>overall(p)).length<5;
 const left=group.filter(x=>x!==p).sort((a,b)=>overall(b)-overall(a));
 const scarcity=left.length<5?1:Math.tanh(Math.max(0,overall(p)-overall(left[4]))/9);
 const pressure=room42(w,t)/(1+Math.max(0,t.receipts42));
 const youth=t.board20.youth*Math.tanh((25-p.age)/5);
 const released=modWorldPrices.clause28(p);
 const urgency=t.cash<0||p.available20===w.year||p.mood17?.request==='Transfer';
 const motive=scarcity*(.48+pressure/(1+pressure))+.13*youth+.1*(p.contract-2)+(starter?.15:-.14)-(urgency?.32:0);
 const ask=loan?modWorldLoans.loanFee12(w,p,share,false,t,buyer):Math.min(released,Math.max(1,Math.round(value(p)*Math.exp(motive))));
 const delay=modWorldPrices.recent28(w,t,p);
 const reason=loan&&(w.day>26||p.contract<=1||!modWorldLoans.hasLoanFixtures14(w,buyer))?'Geen resterende huurperiode of onvoldoende contractduur.':
  (loan&&starter&&scarcity>.25)||delay>.6&&!urgency?'De werkgever wil hem nu behouden.':'';
 return {ask,starter,reason,listed:urgency,release:released};
}
function contract42(w,buyer,seller,p,years=3,role,sign){
 const D=modWorldDeals;
 const expiry=!seller&&w.day>26&&p.contract===1&&!p.young42&&!p.loan&&employer42(w,p.mood17?.club)?.roster.includes(p);
 // By the foreign comparison at year end, playable clubs have already
 // deducted one contract year. Everyone left is available next season.
 const settled=expiry&&!buyer.outside42&&w.finished&&w.abroadClosed42===w.year;
 const q=D.proposal(w,buyer,p,seller,years,role,expiry?'expiry':undefined,settled?new Set():undefined);
 return !q?null:D.negotiate20(w,buyer,p,q,sign==null?{}:{sign28:sign});
}
// A proposal conditional on expiry is neither a registration nor a
// reservation. The player can renew, leave earlier, retire or decline.
function expiryCheck42(w,buyer,seller,p,bid){
 const D=modWorldDeals,M=modWorldMarket,F=modWorldFinance;
 const no=reason=>({reason});
 if(!buyer||!seller?.outside42||seller===buyer||!seller.roster.includes(p)||p.young42||p.contract!==1||
    p.loan||bid.loan||bid.fee!==0||w.custom||M.agreement14(w,p))return no('Geen aflopend contract bij deze werkgever.');
 if(!(bid.weekly>0&&bid.weekly<=100000)||!Number.isSafeInteger(bid.sign)||bid.sign<0)return no('Controleer je loon en tekengeld.');
 const q=contract42(w,buyer,null,p,bid.years,bid.role,bid.sign);
 if(!q?.willing)return no(q?.reason||'De speler gaat hier niet op in.');
 const reply=D.response42(w,buyer,p,q,bid.weekly);
 if(!reply.agreed)return {reason:'De speler wijst je contractvoorstel af.',salary:reply.counter};
 const deal={...q,weekly:bid.weekly};
 if(buyer.outside42){
  const room=w.finished&&w.abroadClosed42===w.year?nextRoom42(buyer):room42(w,buyer);
  if(q.fee>buyer.cash||room<round(q.fee+52*deal.weekly))return no('Onvoldoende ruimte voor dit contract.');
 }else{
  const permission=M.permitBid11(w,buyer,0,q.fee,deal.weekly);
  if(!permission.ok)return no(permission.reason);
  if(!D.withinOwner21(buyer,0,deal.weekly,w)||buyer.insolvent22)return no('Geen ruimte binnen het mandaat.');
  const review=F.commitment42(w,buyer,p,{fee:q.fee,weekly:deal.weekly,years:q.years,start:end16(w)});
  if(!review.ok)return no(review.reason);
 }
 return {deal,score:D.package42(buyer,p,deal).score,reason:''};
}
// Only proposals a club actually submits are known at this point.
// No private bids, rejected shortlists or guessed bids enter the clock.
function queue42(w,ready){
 const M=modWorldMarket,buyers=new Map();
 for(const {t,p,deal} of ready)if(deal){
  if(!buyers.has(p.id))buyers.set(p.id,[]);
  buyers.get(p.id).push(t.id);
 }
 for(const {t,p,x} of ready)if(x){
  const live=p&&M.offer(modWorldDeals.office42(w,t)||w,'free',p.id,0,x.years,0,x.role,x.weekly,{sign28:x.sign},buyers.get(p.id));
  M.note(w,t.name+' · '+x.name+(live?' is vrij. Je bod loopt nu op de vrije markt.':p?' is vrij. Controleer je voorwaarden en bied zo nodig opnieuw.':' is niet vrijgekomen. Je voorstel vervalt.'));
 }
 for(const {t,p,deal} of ready)if(deal)M.hold28(w,t,{seller:null,p,fee:0,deal},true,buyers.get(p.id));
}
function activate42(w){
 const items=w.expiring42||[];
 if(!items.length||w.finished||w.day!==0||!items.some(x=>x.year<w.year))return;
 const M=modWorldMarket,D=modWorldDeals,ready=[];
 w.expiring42=items.filter(x=>x.year===w.year);
 // No club may close a bid immediately just because its application
 // is visited first. The ordinary free-agent queue decides at day end.
 for(const x of items.filter(x=>x.year===w.year-1).sort((a,b)=>a.id.localeCompare(b.id)||a.to.localeCompare(b.to))){
  const t=w.teams[x.to]||employer42(w,x.to);
  if(!t)continue;
  const p=w.free.find(p=>p.id===x.id&&p.prior20?.club===x.from);
  if(D.controls42(w,t))ready.push({t,p,x});
  else if(p){
   const q=contract42(w,t,null,p,x.years,x.role,x.sign);
   const bid=q?.willing&&{year:w.year,owner:'free',id:p.id,buyer:t.id,fee:0,sellOn:0,deal:{...q,weekly:x.weekly},due:0,until:end16(w)};
   if(bid&&M.tender28(w,bid))ready.push({t,p,deal:bid.deal});
  }
 }
 queue42(w,ready);
}
function check42(w,buyer,seller,p,bid){
 const D=modWorldDeals,M=modWorldMarket,L=modWorldLoans,R=modWorldRecruitment;
 const {fee,loan=false,share=1}=bid;
 const no=reason=>({reason});
 if(!buyer||!seller||!p||!seller.roster.includes(p)||buyer===seller||!seller.outside42&&!buyer.outside42||
    p.young42||p.loan||M.agreement14(w,p)||!p.contract||w.custom||!M.windowOpen(w)||w.finished)return no('Overstap is nu niet mogelijk.');
 if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(fee*1000))return no('Controleer de vergoeding.');
 let q;
 if(seller.outside42){
  if(!buyer.outside42&&(L.availablePlaces(w,buyer)<=0||buyer.insolvent22))return no('Er is geen vrije plaats.');
  const ask=quote42(w,seller,p,buyer,loan,share);
  if(ask.reason&&(loan||fee<ask.release))return no(ask.reason);
  const relief=loan?share*wage(p)*52*(1-D.portion11(w)):0;
  const flexibility=(.05+seller.board20.risk*.17+(ask.listed?.14:0))/(1+Number(ask.starter));
  const floor=Math.round(ask.ask*(1-flexibility));
  if(fee<floor)return {reason:'De werkgever wijst de vergoeding af.',counter:fee+relief>=floor*.65?ask.ask:undefined};
  if(loan){
   if(buyer.outside42)return no('Geen speelbare huurkalender.');
   if(![0,.5,.75,1].includes(share))return no('Controleer het loonaandeel.');
   const intent=D.proposal(w,buyer,p,seller,2,undefined,'loan');
   if(!intent?.willing)return no(intent?.reason||'De speler kiest niet voor deze huur.');
   const route=L.pathway42(w,seller,buyer,p);
   const away=R.minutes42(w,buyer,p,undefined,'now');
   if(!away.games||!route.willing)return no(route.reason||'Geen verwachte wedstrijden in deze huurperiode.');
   // No minutes, development or salary relief for the employer? A loan
   // must at least compensate for the actual use surrendered.
   const salary=wage(p)*52*(1-D.portion11(w));
   const service=Math.max(0,-route.prospect)*seller.board20.youth+Math.max(0,-route.gain)*seller.board20.ambition;
   if(fee+relief<salary*service)return no('Het verlies aan inzet en begeleiding weegt voor de verhuurder zwaarder.');
   q={weekly:wage(p)*share,years:1,fee:0,role:away.role,share42:route.away,home:route.home,benefit42:route.player,options20:{}};
  }
 }else{
  if(loan||!buyer.outside42||!D.canRelease11(w,seller,p))return no('Geen toestemming voor vertrek.');
  if(!D.controls42(w,seller)){
   const current=modWorldPrices.acceptance28(w,seller,p,buyer,{});
   if((!D.sellerOpen11(w,seller,p)||current.replace||fee<current.min)&&fee<modWorldPrices.clause28(p))return no('De club houdt de speler.');
  }
 }
 if(!loan){
  q=contract42(w,buyer,seller,p,bid.years,bid.role,bid.sign);
  if(!q?.willing)return no(q?.reason||'Controleer de contractvoorwaarden.');
  const reply=D.response42(w,buyer,p,q,bid.weekly);
  if(!reply.agreed)return {reason:'De speler wijst de voorwaarden af.',salary:reply.counter};
  q.weekly=bid.weekly;
 }
 if(buyer.outside42){
  if(room42(w,buyer)<fee+q.fee+52*q.weekly)return no('De buitenlandse werkgever heeft onvoldoende ruimte.');
 }else{
  const permission=M.permitBid11(w,buyer,fee,q.fee,q.weekly);
  if(!permission.ok)return no(permission.reason);
  if(!D.withinOwner21(buyer,fee,q.weekly,w))return no('Het mandaat van de eigenaar is ontoereikend.');
  const review=modWorldFinance.commitment42(w,buyer,p,{fee:fee+q.fee,weekly:q.weekly,years:q.years,loan,share});
  if(!review.ok)return no(review.reason);
 }
 // The parent continues to pay the contracted salary in every scenario.
 // Its absolute size is not an incentive to prefer a temporary move.
 const score=loan?q.benefit42:D.package42(buyer,p,q).score;
 return {deal:q,score,reason:''};
}
function submit42(w,buyer,seller,p,bid){
 const D=modWorldDeals;
 w=D.world42(w);
 if(bid.expiry){
  if(w.finished||w.day<=26)return {reason:'Benader de speler na de eerste transferperiode.'};
  const check=expiryCheck42(w,buyer,seller,p,bid);
  if(check.reason)return check;
  const list=w.expiring42??=[];
  const item={id:p.id,name:p.name,from:seller.id,to:buyer.id,fee:0,weekly:bid.weekly,sign:bid.sign,role:bid.role,years:bid.years,
   year:w.year,day:w.day,expiry:true};
  const index=list.findIndex(x=>x.to===item.to&&x.id===item.id);
  if(index<0)list.push(item);else list[index]=item;
  return {expiry:true,reason:''};
 }
 const check=check42(w,buyer,seller,p,bid);
 if(check.reason)return check;
 const list=w.crossBids42??=[];
 const due=list.find(x=>x.id===p.id)?.due??Math.min(w.day+1+Math.round(D.persona20(p).patience*2),w.day<=26?26:end16(w));
 const item={id:p.id,from:seller.id,to:buyer.id,due,year:w.year,day:w.day,fee:bid.fee,weekly:check.deal.weekly,sign:check.deal.fee,
  years:check.deal.years,role:check.deal.role,loan:!!bid.loan,share:bid.share??1,
  authorized:!D.controls42(w,seller)||bid.fee>=modWorldPrices.clause28(p)};
 const old=list.findIndex(x=>x.id===p.id&&x.to===buyer.id);
 if(old<0)list.push(item);else list[old]=item;
 if(!item.authorized){
  modWorldMarket.note(w,seller.name+' · '+buyer.name+' biedt '+modWorldMarket.cash(item.fee)+' voor '+p.name+'. Beslis bij Transfers vóór het einde van dag '+due+'.');w.alert16=true;
 }
 return {due,reason:''};
}
function decide42(w,id,to,accept){
 const club=w.club;
 w=modWorldDeals.world42(w);
 if(accept==='expiry'){
  const pos=w.expiring42?.findIndex(x=>x.id===id&&x.to===to&&x.to===club&&x.year===w.year);
  if(!(pos>=0)||!modWorldDeals.controls42(w,club))return false;
  w.expiring42.splice(pos,1);return true;
 }
 const i=w.crossBids42?.findIndex(x=>x.id===id&&x.to===to&&[x.from,x.to].includes(club)&&x.due>=w.day);
 if(!(i>=0)||!modWorldDeals.controls42(w,club))return false;
 if(!accept)w.crossBids42.splice(i,1);
 else if(w.crossBids42[i].from===club)w.crossBids42[i].authorized=true;
 else return false;
 return true;
}
function settle42(w){
 const D=modWorldDeals,R=modWorldRecruitment,F=modWorldFinance;
 if(!w.crossBids42?.length)return;
 const eligible=w.crossBids42.filter(x=>x.due<=w.day&&x.year===w.year);
 w.crossBids42=w.crossBids42.filter(x=>x.due>w.day&&x.year===w.year);
 for(const id of [...new Set(eligible.map(x=>x.id))].sort()){
  const items=eligible.filter(o=>o.id===id),first=items[0];
  const seller=w.teams[first.from]||employer42(w,first.from);
  const p=seller?.roster.find(x=>x.id===id);
  const bids=items.flatMap(o=>{
   if(!o.authorized||!p||o.from!==seller.id)return [];
   const buyer=w.teams[o.to]||employer42(w,o.to);
   const q=check42(w,buyer,seller,p,o);
   return q.reason?[]:[{buyer,o,...q}];
  });
  const tie=x=>hash([w.seed,w.year,id,x.o.to,'keuze'].join('/'));
  bids.sort((a,b)=>b.score-a.score||b.o.fee-a.o.fee||tie(a)-tie(b));
  const winner=bids[0];
  for(const x of items)if(x!==winner?.o&&D.controls42(w,x.to))modWorldMarket.note(w,'Internationaal bod vervallen · '+(p?.name||id)+' · gewijzigde dekking, voorwaarden of een ander aanbod.');
  if(!winner)continue;
  const {buyer,o,deal}=winner,t=buyer.outside42?seller:buyer,ext=seller.outside42?seller:buyer;
  modWorldInternational.return21(w);
  if(!t.outside42)modWorldCareer.recover(w,t);
  const old=wage(p),fee=o.fee;
  seller.roster.splice(seller.roster.indexOf(p),1);
  seller.cash=round(seller.cash+fee);buyer.cash=round(buyer.cash-fee-deal.fee);
  if(buyer.outside42)buyer.fees42=round((buyer.fees42||0)+deal.fee);
  else if(deal.fee)F.flow(buyer,'fees',deal.fee);
  if(o.loan){
   (seller.outgoing42??=[]).push({id:p.id,weekly:old,share:o.share});
   p.loan={owner:seller.id,year:w.year,start:w.day,share:o.share,fee,option:null,outside42:true,homeRole42:p.mood17?.role};
   D.reset17(p,deal.role,buyer.id,w.year);
   D.cycle12(w,p).loan=buyer.id;
  }else{
   F.splitPastWages(w,seller,old,buyer,deal.weekly);
   D.sign17(p,buyer,w,deal);
  }
  buyer.roster.push(p);
  modWorldMarket.lost14(w,p,buyer);
  D.recordDeal(w,p,seller.id,buyer.id,fee,o.loan?'Huur':'Transfer');
  delete w.saleListings?.[p.id];
  if(o.loan)modWorldLoans.loanChange22(w);else w.moves++;
  R.invalidate14(seller);R.invalidate14(buyer);
  if(t.pending22)modWorldCompetitions.enrol22(w,t);
  (w.foreignFlows42??=[]).push({year:w.year,day:w.day,id:p.id,club:t.outside42?null:t.id,external:ext.id,
   from:seller.id,to:buyer.id,age:p.age,weekly:deal.weekly,years:deal.years,role:deal.role,price:fee,
   fee:t.outside42?0:seller===ext?-fee:fee,signing:deal.fee,loan:o.loan,share:o.loan?o.share:0});
  if(D.controls42(w,t))modWorldMarket.note(w,p.name+' · '+seller.name+' → '+buyer.name+' · '+modWorldMarket.cash(fee));
 }
}
// External employers contact a rotating set of players. Search uses the
// same reports as a playable desk. They have no guaranteed takers.
function buyers42(w){
 if(w.custom||w.finished)return;
 const R=modWorldRecruitment,D=modWorldDeals,open=modWorldMarket.windowOpen(w);
 const schools=schools42(w).sort((a,b)=>a.id.localeCompare(b.id)),desks=[];
 // Outside the windows these employers can only contact unattached
 // players and enquire about an external contract due to expire. Use
 // registration data, never private ability, to build the contact pool.
 const clubs=open?[...Object.values(w.teams),...schools]:schools;
 const pool=w.free.map(p=>({seller:null,p}));
 for(const seller of clubs)if(!seller.insolvent22)for(const p of seller.roster){
  if(p.young42||p.loan||!(p.contract>0)||!open&&p.contract!==1||modWorldMarket.agreement14(w,p))continue;
  pool.push({seller,p});
 }
 pool.sort((a,b)=>a.p.id.localeCompare(b.p.id));
 const available=new Map(pool.map(row=>[row.p.id,row]));
 for(const t of schools){
  if(t.mission29||t.scouts42?.length)talent29.reviewAI(w,t);
  const r=random(hash([w.seed,w.year,w.day,t.id,'scout'].join('/')));
  const roster=t.roster.filter(p=>!p.young42);
  if(r()>1/(1+Math.max(0,roster.length-4))||w.crossBids42?.some(x=>x.to===t.id)||w.tenders28?.some(x=>x.buyer===t.id))continue;
  const budget=room42(w,t);
  if(!budget)continue;
  const need=R.recruitmentNeed({...t,roster}),options=[],plan=R.plans14(w,t);
  const contacts=2+t.facilities.scouting;
  const reports=Object.entries(t.eyes29||{}).filter(([id,x])=>x[0]===w.year&&available.has(id));
  const seen=new Set();
  let target;
  for(let i=0;i<contacts&&pool.length;i++){
   const {seller,p}=i===0&&reports.length?available.get(reports[Math.floor(r()*reports.length)][0]):pool[Math.floor(r()*pool.length)];
   if(seller===t||seen.has(p.id))continue;
   seen.add(p.id);
   if(!seller){
    const report=R.report9(w,t,p),fit=R.recruitScore(t,report,0,need);
    if(!(fit>0))continue;
    const q=contract42(w,t,null,p),deal=D.bid42(w,t,p,q,report);
    if(deal&&deal.fee+52*deal.weekly<=budget)
     options.push({seller:null,p,deal,fee:0,score:fit-(deal.fee+52*deal.weekly)/budget});
    continue;
   }
   const report=R.report9(w,t,p);
   const fit=R.recruitScore(t,report,0,need);
   if(!(fit>0))continue;
   if(!talent29.prior(w,t,p)&&(!target||fit>target.fit))target={seller,p,reserve:0,fee:0,fit};
   if(seller.outside42&&p.contract===1&&w.day>26){
    const future=modWorldAbroad.expiryCandidate42(w,t,seller,p,report,fit,plan,0);
    if(future)options.push({...future,score:future.fit});
   }
   if(!open)continue;
   const ask=seller.outside42?quote42(w,seller,p,t):modWorldPrices.terms28(w,seller,p,0,t);
   const ceiling=Math.min(budget-52*report.week17,value(report)*(1+Math.tanh(fit/6)*t.board20.ambition));
   const fee=Math.min(Math.floor(ceiling),Math.round(ask.ask*(.78+.22*r())));
   if(fee<=0)continue;
   const q=contract42(w,t,seller,p);
   const deal=D.bid42(w,t,p,q,report);
   if(deal&&fee+deal.fee+52*deal.weekly<=budget)options.push({seller,p,deal,fee,ceiling,score:fit-(fee+deal.fee+52*deal.weekly)/budget});
  }
  desks.push({t,options,target,plan});
 }
 // Everyone evaluates the same market before a rival can submit. An
 // immediate decision still compares all offers made on that day.
 const ready=[];
 for(const {t,options,target,plan} of desks){
  for(const x of options.sort((a,b)=>b.score-a.score)){
   if(x.score<=0)break;
   if(!x.seller){
    ready.push({t,p:x.p,deal:x.deal});
    break;
   }
   const bid=x.bid||{...x.deal,fee:x.fee,sign:x.deal.fee};
   const result=modWorldAbroad.submit42(w,t,x.seller,x.p,bid);
   if(!result.reason)break;
   if(result.counter>bid.fee&&result.counter<=x.ceiling&&
      !modWorldAbroad.submit42(w,t,x.seller,x.p,{...bid,fee:result.counter}).reason)break;
  }
  if(target&&!options.some(x=>x.p===target.p))talent29.aiObserve(w,t,target,plan);
 }
 queue42(w,ready.filter(({t,deal})=>deal.fee+52*deal.weekly<=room42(w,t)));
}
function expiryCandidate42(w,t,seller,p,report,fit,policy,reserve){
 if(w.day<=26||p.contract!==1||p.loan||p.young42||w.expiring42?.some(o=>o.to===t.id&&o.id===p.id))return;
 const D=modWorldDeals,years=report.age>30?1:report.age<24?4:3;
 const q=contract42(w,t,null,p,years);
 const deal=q?.willing&&D.bid42(w,t,p,q,report);
 if(!deal||deal.fee+reserve>t.cash)return;
 const bid={expiry:true,fee:0,years:deal.years,role:deal.role,weekly:deal.weekly,sign:deal.fee};
 if(expiryCheck42(w,t,seller,p,bid).reason)return;
 const wait=(end16(w)-w.day)/end16(w);
 const cost=(deal.fee+52*deal.weekly)/Math.max(1,t.cash-reserve);
 return {seller,p,fee:0,deal,reserve,bid,fit:fit-(1+policy.finance)*cost-wait*(1+policy.ambition)};
}
function candidate42(w,t,seller,p,report,need,fit,policy,reserve){
 const D=modWorldDeals,R=modWorldRecruitment;
 const d=need.depth;
 const limit=modWorldPrices.ceiling28(w,t,report,d,need);
 const quote=quote42(w,seller,p,t);
 const urgency=modWorldPrices.urgency28(w,d);
 const motive=(1-policy.risk)*policy.finance/(1+Math.max(0,fit));
 const price=Math.min(limit,Math.round(quote.ask*(1-motive*.2)));
 const cash=t.cash-reserve-modWorldFinance.dueNow42(w,t);
 const weeks=need.build?.weeks??0;
 let best;
 if(!quote.reason&&price>0&&price<=cash){
  const years=report.age>30?1:report.age<24?4:3;
  const q=contract42(w,t,seller,p,years);
  const deal=D.bid42(w,t,p,q,report,{urgency});
  if(deal&&deal.fee+price+weeks*deal.weekly<=cash){
   const bid={fee:price,years,role:deal.role,weekly:deal.weekly,sign:deal.fee};
   let result=check42(w,t,seller,p,bid);
   if(result.counter>price&&result.counter<=limit&&result.counter+deal.fee+weeks*deal.weekly<=cash){
    bid.fee=result.counter;
    result=check42(w,t,seller,p,bid);
   }
   if(!result.reason){
    const costs=bid.fee+deal.fee+52*deal.weekly;
    best={seller,p,fee:bid.fee,deal,reserve,bid,fit:fit-(1+policy.finance)*costs/Math.max(1,cash)};
   }
  }
 }
 if(w.day<=26&&p.contract>1&&R.minutes42(w,t,report,null,'now').games){
  for(const share of [0,.5,.75,1]){
   const loan=quote42(w,seller,p,t,true,share);
   if(loan.reason||loan.ask>cash)continue;
   const bid={fee:loan.ask,loan:true,share};
   const q=check42(w,t,seller,p,bid);
   if(q.reason||loan.ask+weeks*q.deal.weekly>cash)continue;
   const cost=loan.ask+52*q.deal.weekly*(1-D.portion11(w));
   const fit=R.recruitScore(t,report,0,need,true)-(1+policy.finance)*cost/Math.max(1,cash);
   if(fit>(best?.fit??0))best={seller,p,fee:loan.ask,deal:q.deal,reserve,bid,fit};
  }
 }
 return best;
}
// Free agents can compete on the same tender as a local buyer without
// a transfer fee. Only the employer pays the signing fee and wages.
function freeOffer42(w,t,p,x){
 if(!t?.outside42||x.owner!=='free'||x.fee!==0||!p||p.loan||w.finished||!x.deal||w.year!==x.year||w.day>x.until)return;
 const D=modWorldDeals,d=x.deal;
 if(!(d.weekly>0&&d.weekly<=100000)||!Number.isSafeInteger(d.fee)||d.fee<0||52*d.weekly+d.fee>room42(w,t))return;
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,d.years,d.role,'standalone'),{sign28:d.fee});
 // This is a valuation of an existing bid, not a new conversation.
 // A stale offer below the floor is ineligible. Asking the agent for a
 // counter here would cause two such bids to re-evaluate one another.
 if(!q?.willing||!(d.weekly>=q.minimum))return;
 const best={seller:null,p,fee:0,deal:{...q,weekly:d.weekly}};
 return {buyer:t,best,score:modWorldRecruitment.preference9(t,best),row:x};
}
function signFree42(w,t,p,deal){
 if(!w.free.includes(p)||!t.outside42||room42(w,t)<deal.fee+52*deal.weekly)return false;
 w.free.splice(w.free.indexOf(p),1);
 t.cash=round(t.cash-deal.fee);t.fees42=round((t.fees42||0)+deal.fee);
 modWorldFinance.splitPastWages(w,null,0,t,deal.weekly);
 modWorldDeals.sign17(p,t,w,deal);t.roster.push(p);
 modWorldDeals.recordDeal(w,p,'free',t.id,0,'Transfervrij');
 w.moves++;modWorldMarket.lost14(w,p,t);return true;
}
return {check42,expiryCandidate42,activate42,foundation42,signFree42,freeOffer42,candidate42,buyers42,contract42,close42,quote42,submit42,settle42,decide42,schools42,employer42,open42,migrate42,class42,room42,signYouth42,return42,day42};
})();
