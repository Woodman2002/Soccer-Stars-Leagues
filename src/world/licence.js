// world/licence.js
const modWorldLicence=(()=>{
const {hash}=modCoreRandom;
const {overall,wage}=modCorePlayers;
const {flow}=modWorldFinance;

// Sporting sanctions are assessed at the close. A cash restriction can
// be released earlier at the next hearing when actual payment is proved.
const actions11=['ok','watch','warning','plan','oversight','limit','ban','points','refuse','drop','bankrupt'];
const names11=['Gezond','Volgen','Officiële waarschuwing','Verplicht herstelplan','Verscherpt toezicht','Uitgavenbeperking','Transferverbod','Puntenaftrek','Hogere licentie geweigerd','Verplichte degradatie','Faillissement'];
// A hearing writes null on full recovery. Only an older save without
// that field needs the annual decision as its current restriction.
const legacyBan42=(t,year)=>t?.watch11===undefined&&!!t?.licence?.ban&&t.licence.year===year;
const banned=(t,year)=>!!t?.insolvent22||!!t?.watch11?.ban||legacyBan42(t,year);
// Only a ruling still in force limits an offer, a dividend or a
// player's assessment. The annual record remains useful for sporting
// sanctions and for evaluating recurring financial problems.
// Earlier files may have only the counter of consecutive deficit
// years. Preserve the existing credit check until a current assessment
// is on file. The counter alone never creates a transfer ban.
function pendingReview49(t,year){
 const old=t?.licence;
 if(t?.watch11!==undefined||!old||old.year!=null&&old.year!==year)return false;
 return old.action==null?old.years>0:['plan','oversight','limit'].includes(old.action);
}
const restricted49=(t,year)=>t?.watch11?.level>=3||banned(t,year)||pendingReview49(t,year);
const disqualified=t=>['bankrupt','drop','refuse'].includes(t.licence?.action);
function permit11(w,t,kind,fee,annual,relief=0){
 const no=reason=>({ok:false,reason}),yes={ok:true,reason:''};
 if(!t||t.insolvent22)return no('De club is failliet.');
 if(![fee,annual,relief].every(Number.isFinite)||fee<0||relief<0)return no('Controleer de financiële voorwaarden.');
 const q=t.watch11,ban=banned(t,w.year);
 const signing=kind==='transfer'||kind==='loan';
 if(ban&&signing)return no('Transferverbod. Ook nieuwe huur- en vrije contracten zijn uitgesloten.');
 const due=modWorldCoachFinance.arrears45(w,t),reserved=wageDue11(t);
 if(reserved>due&&fee>0&&fee>t.cash-reserved+.0001)
  return no('Houd genoeg geld vrij voor de ontslagvergoeding zolang het overleg loopt.');
 if(kind!=='transfer'&&fee>0&&modWorldFinance.dueNow42(w,t)>0&&fee>t.cash-reserved-modWorldFinance.dueNow42(w,t)+.0001)
  return no('De clubkas is gereserveerd voor lonen en bindende transfertermijnen.');
 if(!ban&&!(q?.level>=3)&&!due)return yes;
 if(kind==='project'&&(ban||due||q?.level>=4))return no('Eerst de betalingsachterstand en het herstelplan afwikkelen.');
 const cap=limits11(t,ban?6:q?.level||0);
 if(fee>Math.max(0,t.cash-reserved)+.0001||cap.maxFee!=null&&fee>cap.maxFee+.0001)return no('Deze betaling overschrijdt de vrije kas onder toezicht.');
 if(cap.maxWage!=null&&(cap.maxWage>0?fee:0)+Math.max(0,annual-relief)>cap.maxWage+.0001)return no('De extra loonsom of onderhoudslast valt buiten het herstelbudget.');
 if(due&&(annual>relief||fee>0))return no('Los eerst de openstaande lonen af.');
 return yes;
}
function limits11(t,level){
 const restricted=level>=3,ban=level>=6;
 if(!restricted)return {restricted,ban,maxFee:null,maxWage:null};
 const cash=Math.max(0,t.cash-(t.salaryDue22||0)-(t.playerDue11||0));
 const q=t.watch11,room=Math.min(cash,Math.max(0,cash-(q?.reserve||0)));
 return {restricted,ban,maxFee:level>=5?0:room,maxWage:level>=4?0:room};
}
const r11=n=>modWorldFinance.round9(n);
const wageDue11=t=>r11((t.salaryDue22||0)+(t.playerDue11||0));
function licenceText(q){
 if(!q||q.action==='ok')return '';
 if(q.action==='bankrupt')return q.closed22?'Failliet. De club is opgeheven.':'Failliet. De eigen spelers komen vrij. Herstart vanuit de wachtkamer.'+(q.loan22?' Krediet '+modWorldMarket.cash(q.loan22)+' tegen 5,5% rente.':'');
 if(q.action==='points')return q.points?'Aftrek van '+q.points+' competitiepunt'+(q.points===1?'':'en')+' in het nieuwe seizoen.':'Verhoogd toezicht in de wachtkamer.';
 return ({clear:'Financieel herstel. Het toezicht is opgeheven.',fine:'Financiële boete.',refuse:'Geen toelating tot een hogere divisie of Europees voetbal.',drop:'Eén niveau terug wegens aanhoudende wanbetaling.',deferred:'Nieuwe beoordeling volgend seizoen.'})[q.action]||names11[actions11.indexOf(q.action)]||'';
}
// Separate the immediately callable amounts, full-year operating margin
// and *remaining* payments. Book assets are not spendable. Potential
// sale proceeds can buy time but they do not count as a payment.
// A solvent counterparty can back several instalments only once.
// Include earlier and simultaneous obligations, even to another estate.
// Nobody receives priority from the order of the clubs or of the bills.
function liquidClaims43(w,year=w.year+1,day=Infinity,bank=false){
 const bills=(w.globe20?.bills||[]).filter(x=>(x.year<year||x.year===year&&(x.day??1)<=day)&&modWorldFinance.billDue29(w,x));
 const claims=new Map(),paid=new Map();
 bills.sort((a,b)=>a.year-b.year||(a.day??1)-(b.day??1));
 for(let i=0;i<bills.length;){
  const first=bills[i];let end=i;
  while(end<bills.length&&bills[end].year===first.year&&(bills[end].day??1)===(first.day??1)){
   const x=bills[end++];paid.set(x.to,(paid.get(x.to)||0)+x.amount);
  }
  while(i<end){
   const x=bills[i++],payer=w.teams[x.to];
   if(x.estate22||!payer||payer.insolvent22||payer.watch11?.level>=6)continue;
   // Only the part of a compulsory purchase still unpaid on this
   // invoice date competes for the same cash. The later instalment
   // joins the other day-one claims on the following opening.
   let committed=0;
   if(x.year>w.year||x.year===w.year&&(x.day??1)>=modWorldLoans.optionDay14(w))
    for(const p of payer.roster)if(p.loan?.must28)
     committed+=modWorldLoans.due42(p.loan)-(x.year>w.year?0:p.loan.purchase42?.later||0);
   const reserved=bank?modWorldFinance.shortTerm42(w,payer).total+(payer.commerce9?.deferred||0):wageDue11(payer);
   if(r11(payer.cash-reserved-committed)<paid.get(x.to))continue;
   claims.set(x.from,(claims.get(x.from)||0)+x.amount);
  }
 }
 return claims;
}
function facts11(w,t,publicView=false,claims){
 const f=modWorldFinance,b=f.balance9(w,t),loan=f.charges10(w,t);
 const done=f.closed11(w,t),budget=f.budgetForecast(w,t);
 const settlement45=modWorldCoachFinance.held45(w,t);
 const cash=r11(t.cash),overdraft=Math.max(0,-cash),coachDue=r11((t.salaryDue22||0)-settlement45),playerDue=t.playerDue11||0,arrears=r11(wageDue11(t)-settlement45);
 const available=Math.max(0,r11(cash-arrears-settlement45)),shortfall=Math.max(0,r11(arrears-cash));
 const near=(claims??liquidClaims43(w)).get(t.id)||0;
 let due=0;
 for(const x of w.globe20?.bills||[])if(x.to===t.id&&x.year<=w.year+1&&f.billDue29(w,x))due+=x.amount;
 const forecast=r11(done?cash-arrears-settlement45:budget.prudent29);
 const deficit=Math.max(0,-forecast);
 const contract=t.id===w.club&&!w.unemployed20&&w.private21?.contract?.club===t.id?w.private21.contract:t.boss20?.deal21;
 const base=f.marketIncome(w,t);
 const income=r11((done?t.ledger?.income??budget.income:budget.income)+f.sponsor9(w,t));
 const payroll=done?t.flows?.playerCost11??t.ledger?.payroll??budget.payroll:budget.payroll;
 const expenses=r11(payroll+(contract?.pay??modWorldDeals.managerCost21(w,t))+Math.round(base*(.008+t.manager*.000067))+budget.operations+budget.maintenance+loan.interest+loan.overdraftInterest+2);
 const gate=done?t.ledger?.leagueNet41??f.gatePlan41(w,t):t.commerce9?.year===w.year?t.commerce9.leagueNet41||0:0;
 const recurring=r11(income+gate+(t.pending22?0:f.middlePrize41(w,t))-expenses-loan.due-due);
 const quote=shortfall?f.agree11(w,t):null;
 const credit=shortfall?(quote?.amount||0):publicView?f.credit9(w,t):0;
 const liquidity44=f.bridgeLine44(w,t,budget);
 const uncovered=liquidity44.backed?0:Math.max(0,r11(shortfall-near-credit));
 // Arrears are already deducted by limits11. Reserve only the new
 // operating deficit in addition to those wages and the unpaid bills.
 const reserve=r11(Math.max(0,cash-arrears-forecast+(done?0:budget.instalments-budget.refund45))+due+b.deferred);
 return {...(!publicView&&quote?.entry49?{quote}:{}),liquidity44,cash,overdraft,coachDue,settlement45,playerDue,arrears,available,shortfall,claims:b.claim,near,due,forecast,deficit,income,expenses,credit,
  uncovered,assets:b.assets,equity:b.equity,debt:b.debt,interest:r11(loan.interest+loan.overdraftInterest),service:loan.due,recurring,reserve};
}
function severity11(w,t,a){
 const old=t.watch11,prior=t.licence?.years||0;

 const late=old?.lateYear?Math.max(0,(w.year-old.lateYear)*end16(w)+w.day-old.lateDay):0;
 const load=a.uncovered/Math.max(1,a.income,a.expenses);
 const strain=a.recurring<0&&a.available+a.recurring<0;
 if(a.shortfall>0){
  if(a.liquidity44.backed){
   // A new draw without arrears need not create a disciplinary case.
   // An existing sanction still requires actual performance.
   if(old?.level>=2||legacyBan42(t,w.year))return old?.level??6;
   return a.deficit||strain?1:0;
  }
  if(!a.uncovered&&!a.arrears)return prior?3:2;
  if((late>=28||prior)&&a.uncovered&&(load>=.1||a.arrears||late>=56))return 6;
  if(a.arrears||late>=14&&a.uncovered)return 5;
  return strain||load>.1?4:3;
 }
 // A forecast can prompt monitoring, never a fine or a ban.
 if(a.deficit>0||a.liquidity44.shortage>0)return 1;
 return strain||a.equity<0&&a.recurring<0?1:0;
}
function reason11(a,level){
 const money=modWorldMarket.cash;
 if(level===10)return 'Opeisbare schulden blijven onbetaalbaar na beoordeling van krediet, vorderingen en verkoopbare bezittingen.';
 if(a.overdraft&&a.liquidity44.backed&&level<2)
  return 'Tijdelijke roodstand '+money(a.overdraft)+'. De vaste ontvangsten dekken de komende verplichtingen.';
 const cause=[];
 if(a.arrears)cause.push('Openstaand loon '+money(a.arrears));
 if(a.overdraft)cause.push('Roodstand '+money(a.overdraft));
 if(a.deficit)cause.push('Verwacht kastekort '+money(a.deficit));
 if(a.uncovered)cause.push('Onvoldoende dekking voor '+money(a.uncovered));
 if(level>=7)cause.push('Hersteltermijn verstreken met herhaalde of langdurige wanbetaling');
 if(!cause.length&&level)cause.push(a.recurring<0?'De vaste lasten drukken op de reserves':'De afwikkeling wordt nog gevolgd');
 return cause.length?cause.join(' · '):'De opeisbare verplichtingen en de resterende begroting zijn gedekt.';
}
function report11(w,t){
 const a=facts11(w,t,true),q=t.watch11,l=t.licence;
 const sport=l?.year===w.year&&['points','drop','refuse'].includes(l.action);
 const level=t.insolvent22?10:sport?actions11.indexOf(l.action):banned(t,w.year)?6:q?.level??Math.min(1,severity11(w,t,a));
 const initial=q?.initial||0,left=Math.max(a.shortfall,a.deficit);
 const current44=a.shortfall&&!w.finished&&!t.insolvent22?capacity11(w,t,a,false):undefined;
 return {...a,recovery43:capacity11(w,t,a,true),current44,level,action:actions11[level],title:names11[level],reason:sport&&l.reason?l.reason:reason11(a,level),
  repeat:l?.years||0,deadline:q?.deadline||0,started:q?.started||0,initial,progress:initial?Math.max(0,Math.round(100*(1-left/initial))):0,
  points:l?.year===w.year?l.points||0:0,...limits11(t,t.insolvent22?10:q?.level??(banned(t,w.year)?6:0))};
}
function notice11(w,t,action,reason,points=0,extra={}){
 const level=Math.max(0,actions11.indexOf(action));
 const title=action==='clear'?'Toezicht beëindigd':action==='agreement'?'Betalingsregeling':names11[level];
 const event={id:t.id,name:t.name,country:t.country,year:w.year,day:w.day,action,title,reason,points,level,...extra};
 (w.decisions11??=[]).push(event);
 const msg=t.name+' · '+title+(points?' (−'+points+' pt)':'')+' · '+reason;
 modWorldDeals.news20(w,'Toezicht',msg,t.id);
 return msg;
}
function supervise11(w,t,a,level){
 const old=t.watch11,previous=old?.level??(legacyBan42(t,w.year)?6:0);
 // A weekly review cannot release a restriction on money that is
 // already due to another club, even before today's batch is posted.
 if(level<2&&previous>=2&&t.cash<modWorldFinance.dueNow42(w,t))return '';
 const ongoing=old?.level>=2,late=a.shortfall>0&&(!a.liquidity44.backed||ongoing);
 const initial=ongoing&&old.initial?old.initial:Math.max(a.deficit,a.shortfall);
 const started=ongoing?old.started:w.day,sinceYear=ongoing?old.sinceYear:w.year;
 const lateDay=late?(old?.lateYear?old.lateDay:w.day):0,lateYear=late?(old?.lateYear||w.year):0;
 const base=(late?lateYear:sinceYear)<w.year?0:(late?lateDay:started);
 const deadline=level>=3?(t.deadline22?.day??Math.min(end16(w),base+28)):0;
 t.watch11=level?{level,action:actions11[level],ban:level>=6,deficit:a.deficit,shortfall:a.shortfall,reserve:a.reserve,
  started,sinceYear,initial,deadline,lateDay,lateYear}:null;
 if(level===previous||level<2&&previous<2)return '';
 return notice11(w,t,level<2?'clear':actions11[level],reason11(a,level));
}
function agree11(w,t,confirm=false){
 if(!t||!modWorldFinance.human9(w,t))return {ok:false,reason:'Alleen de eigenaar met zeggenschap kan de club binden.'};
 const offer=modWorldFinance.agree11(w,t,confirm===true);
 if(confirm===true&&offer.ok){
  notice11(w,t,'agreement','Krediet van '+modWorldMarket.cash(offer.amount)+' voor achterstanden. De eerste aflossing volgt dit seizoen.');
  const a=facts11(w,t);supervise11(w,t,a,severity11(w,t,a));
 }
 return offer;
}
// Take only the offers that remain actionable when the playable day
// closes. Completed and deliberately rejected bids have left the desks.
// No name matching against the log, no assumed sale or binding claim.
function closingBids44(w){
 if(w.finished||w.custom||w.day!==end16(w))return;
 delete w.closingBids44;
 const D=modWorldDeals,M=modWorldMarket,A=modWorldAbroad;
 const offers=modWorldIncoming.both42(w);
 const bids=[];
 for(const t of Object.values(w.teams)){
  if(t.licence?.action!=='drop'||!(t.licence.years>=2)||!(t.watch11?.lateYear>0&&t.watch11.lateYear<w.year))continue;
  for(const p of t.roster){
   if(p.contract<=1||!D.canRelease11(w,t,p))continue;
   let best;
   const consider=(buyer,fee,deal)=>{
    if(!buyer||!deal||!Number.isSafeInteger(fee)||fee<=0||!Number.isSafeInteger(deal.fee)||deal.fee<0)return;
    const score=D.package42(buyer,p,deal).score;
    if(!Number.isFinite(score)||best&&(score<best.score||score===best.score&&!M.tie42(w,p,buyer,best.buyer)))return;
    best={buyer,score,fee,deal};
   };
   for(const o of offers){
    if(o.owner!==t.id||o.id!==p.id||!o.deal17)continue;
    const desk=D.office42(w,t)||w;
    const q=M.saleQuote({...desk,incoming:o},p.id);
    if(q)consider(w.teams[q.buyer],q.price,q.deal);
   }
   for(const q of [M.strongest14(w,p),M.live28(w,p)])
    if(q?.best.seller===t)consider(q.buyer,q.best.fee,q.best.deal);
   for(const x of w.crossBids42||[]){
    if(x.from!==t.id||x.id!==p.id||x.loan||!x.authorized||x.year!==w.year||x.due!==w.day)continue;
    const buyer=A.employer42(w,x.to);
    if(buyer)consider(buyer,x.fee,A.check42(w,buyer,t,p,x).deal);
   }
   if(!best)continue;
   const {buyer,fee,deal}=best;
   bids.push({club:t.id,id:p.id,buyer:buyer.id,fee,now:deal.options20?.split?Math.ceil(fee/2):fee,sign:deal.fee,weekly:deal.weekly});
  }
 }
 if(bids.length)w.closingBids44={year:w.year,day:w.day,bids};
}
// Recheck the bidder after year-end settlement, before deciding any
// licence. The same cash cannot support several proposals. When a buyer
// could no longer fund all of them, test the largest firm fee first.
function supportedBids44(w){
 const record=w.closingBids44;
 delete w.closingBids44;
 if(!record||record.year!==w.year||record.day!==end16(w)||record.day!==w.day||!Array.isArray(record.bids))return;
 const F=modWorldFinance,A=modWorldAbroad,D=modWorldDeals;
 const available=new Map(),places=new Map(),sales=new Map();
 if(record.bids.some(x=>typeof x?.id!=='string'))return;
 for(const x of record.bids.sort((a,b)=>b.now-a.now||a.id.localeCompare(b.id))){
  const t=w.teams[x.club],b=w.teams[x.buyer]||A.employer42(w,x.buyer),p=t?.roster.find(a=>a.id===x.id);
  if(!b||b===t||banned(b,w.year)||!p||p.contract<=1||!D.canRelease11(w,t,p)||D.linked21(w,t.id,b.id)||
     ![x.fee,x.now,x.sign].every(n=>Number.isSafeInteger(n)&&n>=0)||x.now>x.fee||!(x.weekly>0&&Number.isFinite(x.weekly)))continue;
  const slots=places.get(b)??(b.outside42?Infinity:modWorldLoans.availablePlaces(w,b));
  if(slots<=0)continue;
  const cost=r11(x.fee+x.sign+x.weekly);
  const room=available.get(b)??(b.outside42?Math.min(b.cash,A.room42(w,b)):
   r11(b.cash-wageDue11(b)-F.reserved44(w,b)-(b.commerce9?.deferred||0)));
  if(!(room>=cost))continue;
  available.set(b,r11(room-cost));places.set(b,slots-1);
  if(!sales.has(t))sales.set(t,new Map());
  sales.get(t).set(p.id,x);
 }
 return sales;
}
// A signed order and an intact deposit describe one transfer. A later
// change of ownership may still prevent it. Recheck the current terms
// for every forecast, including the seller and an earlier club.
function securedPlayer49(w,t,x){
 const F=modWorldFinance,buyer=w.teams[x.to],p=t?.roster.find(a=>a.id===x.id);
 if(!p?.contract||p.loan||x.year!==w.year||w.day>x.start||t.insolvent22||!buyer||buyer.insolvent22||
    F.depositIndex44(w,buyer,x)<0||F.closed11(w,buyer)||F.closed11(w,t)||
    modWorldDeals.linked21(w,x.to,x.from)||buyer.roster.some(a=>a.id===x.id))return null;
 return p;
}
function securedSales44(w,t,by=Infinity){
 const D=modWorldDeals;
 let secured44=0,delivery44=0;
 // Only the seller's own net fee is secured. A previous club has no
 // claim on the buyer's deposit before the player's registration.
 for(const x of modWorldMarket.commitments14(w,t).outgoing){
  if(x.start>by)continue;
  const p=securedPlayer49(w,t,x);
  if(!p)continue;
  const amount=Math.max(0,x.fee-(w.teams[p.sellOn?.club]?D.resaleShare(p,t.id,x.fee):0));
  if(amount){secured44+=amount;delivery44=x.start}
 }
 return {secured44,delivery44};
}
// Season development and the last match are settled at the annual hearing.
// Use the player's own end-of-season decision, with the same continuing
// contract test as the summer. Reading a forecast must never reveal it.
function stopping49(w,t,p){
 return modWorldDeals.stop12(w,t,p,0,p.contract>1||!!modWorldMarket.agreement14(w,p)?.summer42);
}
function capacity11(w,t,a,annual,sales,closing=false){
 const G=modWorldFacilities;
 const projects=G.projectSecurity44(w,t),{cancel44,freed44}=projects;
 // In the annual hearing forced liquidation and revaluation take
 // place before ruling. A mid-season withdrawal has no second step.
 const forced44=annual?0:projects.forced44;
 const property=Object.keys(G.buildings).reduce((s,k)=>s+G.saleValue(w,t,k),0);
 // Potential security, never cash. Only the employer who can actually
 // agree a sale may pledge the registration. A buyout can limit the
 // seller's proceeds, and a previous employer may be owed a share.
 const D=modWorldDeals,P=modWorldPrices,F=modWorldFinance;
 // A sale can still close on the last playable day. Once that market
 // has closed, only the remaining term and calendar age at the next
 // opening are certain. Do not anticipate development, options or bids.
 const rollover=annual&&w.finished&&w.day===end16(w)&&w.reviewed42!==w.year;
 let contracts=0,players=0,discount44=0,listed44=0,interest44=0;
 let supported44=0;const market44=[];
 const net=(p,v)=>Math.max(0,v-(w.teams[p.sellOn?.club]?D.resaleShare(p,t.id,v):0));
 for(const p of t.roster){
  if(p.contract<=(annual?1:0)||!D.canRelease11(w,t,p))continue;
  if(closing&&stopping49(w,t,p))continue;
  const right=rollover?{...p,contract:p.contract-1,age:modWorldBirthdays.openingAge49(w,p)}:p;
  const ceiling=P.clause28(p),value=Math.min(modCorePlayers.value(right),ceiling);
  // An advertised price can be lower than the estimated asset value.
  // Ask the same desk that accounts for time listed, interest and wages.
  // No blanket discount for a player who has never been offered for sale.
  const quoted=P.publicAsk42(w,t,p),listed=quoted!=null||p.available20===w.year;
  const ask=listed?(quoted??P.askingPrice(w,t,p)):Infinity;
  if(listed){
   listed44++;
   if(D.liveInterest42(w,t,p).length)interest44++;
  }
  let estimate=net(p,Math.min(value,ask));
  const bid=sales?.get(p.id);
  if(bid){
   // Pay the prior employer its share of the entire fee immediately.
   // An identical, unrealised valuation cannot buy another year.
   // The verified bid was actionable under the expiring year's terms.
   // Preserve that evidence once, even if the remaining right is worth less.
   const limit=rollover?net(p,Math.min(modCorePlayers.value(p),ceiling,ask)):estimate;
   const amount=Math.max(0,Math.min(limit,net(p,bid.fee)-(bid.fee-bid.now)));
   estimate=Math.max(estimate,amount);
   const previous=t.licence.review43?.market44?.find(x=>x.id===p.id)?.net||0;
   const extra=Math.max(0,amount-previous);
   supported44+=extra;
   market44.push({id:p.id,buyer:bid.buyer,fee:bid.fee,net:amount,previous,extra});
  }
  contracts++;players+=estimate;discount44+=Math.max(0,net(p,value)-estimate);
 }
 const {secured44,delivery44}=securedSales44(w,t);
 // A full house is no security for wages. Before closing, only the
 // outstanding signed minimum counts alongside uncollected fixed income.
 const receipts=annual?Math.max(0,a.recurring):r11(Math.max(0,a.income-F.sponsor9(w,t)-F.paidIncome11(w,t))+
  Math.max(0,F.guaranteedSponsor11(w,t)-F.paidSponsor11(w,t)));
 return {property,cancel44,freed44,forced44,players,contracts,supported44,...(market44.length?{market44}:{}),discount44,listed44,interest44,secured44,delivery44,receipts,
  total:r11(property+cancel44+freed44+forced44+players+secured44+receipts+a.near+a.credit)};
}
// Preserve what the hearing actually knew before liquidation, promotion
// or a new bridge loan changes the club's balance.
function evidence43(w,t,a,recovery,annual,failed){
 const q=t.watch11;
 const overdue=q?.lateYear?Math.max(0,(w.year-q.lateYear)*end16(w)+w.day-q.lateDay):0;
 const {cash,playerDue,coachDue,shortfall,credit,near,recurring}=a;
 return {cash,playerDue,coachDue,shortfall,credit,near,recurring,...recovery,previous:t.licence?.years||0,
  overdue,annual,failed,finalCash:cash,finalShortfall:shortfall};
}
// A deposit returned to the estate and a forced sale can temporarily
// cover yesterday's arrears. Only the hearing can decide that case.
function liquidate44(w,t){
 const G=modWorldFacilities;
 G.closeProjects(w,t);
 for(const k of Object.keys(G.buildings))G.emergencySale(w,t,k,0,false,{liquidating:true});
}
// Only an annual hearing may impose a sporting sanction. It replaces
// (never adds to) the previous year's sanction. The number of points is
// the number of unserved weeks of expenses, capped at two wins.
function review22(w,t,claims,sales){
 let a=facts11(w,t,false,claims),previous=t.licence?.years||0;
 const prior=t.watch11,old=t.licence;
 const overdue=prior?.lateYear?Math.max(0,(w.year-prior.lateYear)*end16(w)+w.day-prior.lateDay):0;
 let level=severity11(w,t,a),points=0,review43;
 if(a.shortfall){
  const recovery=capacity11(w,t,a,true,sales,true);
  // An old sporting penalty survives repayment. It is not proof that
  // today's separate shortfall has resisted a whole season of sales.
  const stalled44=previous>=2&&prior?.lateYear>0&&prior.lateYear<w.year&&old?.action==='drop'&&
   a.recurring<=0&&a.shortfall>=(old?.shortfall??Infinity);
  const coverage=q=>r11(q.total-(stalled44?q.players-q.supported44:0));
  const failed=a.shortfall>coverage(recovery);
  review43=evidence43(w,t,a,recovery,true,failed);
  review43.stalled44=stalled44;review43.eligible44=coverage(recovery);
  if(failed){
   liquidate44({...w,finished:false},t);
   modWorldFinance.settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t);
   t.ledger.payroll=t.flows?.playerPaid11||0;
   a=facts11(w,t,false,claims);
   review43.finalCash=a.cash;review43.finalShortfall=a.shortfall;
   // Reassess the actual remaining debt and security. A payment can
   // remove the cause of the restriction during this same hearing.
   const after=capacity11(w,t,a,true,sales,true);
   const covered=coverage(after);
   level=a.uncovered&&a.shortfall>covered?10:severity11(w,t,a);
   review43.finalCoverage44=covered;
  }
  if(level!==10&&a.uncovered&&(previous||overdue>=28)&&a.recurring<0){
   const behind=52*a.uncovered/Math.max(1,a.expenses);
   const stalled=a.shortfall>=(old?.shortfall||prior?.initial||Infinity);
   if(stalled&&previous>=2&&['refuse','drop'].includes(old?.action))level=t.division===4?8:9;
   else if(stalled&&previous&&['points','refuse','drop'].includes(old?.action))level=8;
   else if((behind>=1||a.arrears>0)&&stalled){
    level=t.division===4?8:7;
    if(level===7)points=Math.min(6,Math.max(1,Math.ceil(behind)));
   }
  }
 }
 const years=a.shortfall>0&&(!a.liquidity44.backed||level>=2)?previous+1:0;
 const restriction=level>=7&&level<10?6:level;
 if(level<7)supervise11(w,t,a,restriction);
 else if(level!==10)t.watch11={...prior,level:6,action:'ban',ban:true,shortfall:a.shortfall,deficit:a.deficit,reserve:a.reserve,
  initial:prior?.initial||a.shortfall,started:prior?.started??w.day,sinceYear:prior?.sinceYear||w.year,lateYear:prior?.lateYear||w.year,lateDay:prior?.lateYear?prior.lateDay:w.day,deadline:28};
 const reason=reason11(a,level);
 if(level===10)notice11(w,t,actions11[level],reason,points,{effective:w.year+1});
 return {...(review43?{review43}:{}),action:!level&&previous?'clear':actions11[level],years,points,shortfall:a.shortfall,ratio:a.shortfall/Math.max(1,a.income),ban:restriction>=6,reason};
}
// A debt owed to the old legal entity must not enrich a restarted team.
// Use euro precision at every allocation. Creditors are paid out of the
// estate only, first earned wages, then bank credit, then transfer claims.
// An inter-estate payment may travel through several debtors. Every payment
// extinguishes a real claim before it can enter the queue again.
function collectEstate11(w,index,amount,recipients){
 const round=modWorldFinance.round9,queue=[[index,amount]];
 for(let i=0;i<queue.length;i++){
  const [number,sum]=queue[i],e=w.estates22[number-1];
  e.received=round((e.received||0)+sum);
  if(!e.creditors11)continue; // Earlier saves kept aggregate collections only.
  let cash=round(e.received-e.paid11);
  for(const x of e.creditors11){
   if(!cash)break;
   const payment=Math.min(cash,round(x.amount-x.paid));
   if(payment<=0)continue;
   if(x.kind==='salary'){
    if(x.user){
     if(!modWorldDeals.payPrivate21(w,payment,x.text,e.id))throw Error('Uitkering uit de boedel mislukt.');
    }else modWorldDeals.creditCoach40(w,w.teams[e.id],x.id,payment);
   }else if(x.kind==='transfer'){
    if(x.estate22)queue.push([x.estate22,payment]);
    else{
     modWorldDeals.post20(w.teams[x.from],'term20',payment);
     recipients?.add(x.from);
    }
   }
   x.paid=round(x.paid+payment);cash=round(cash-payment);
   e.paid11=round(e.paid11+payment);
   e.unpaid11=round(e.claims11-e.paid11);
   e.payments11.push({year:w.year,day:w.day,kind:x.kind,amount:payment,to:x.from||x.id});
  }
 }
}
// Unwind confirmed future moves before computing the estate. A failed
// seller receives nothing. A failed buyer gets its deposit back for creditors.
function cancelFuture14(w,t){
 modWorldMarket.endPre42(w,t);
 if(w.forward14?.some(x=>x.from===t.id||x.to===t.id))modWorldMarket.cancelClub14(w,t);
}
function resetClub(w,t,closing=false){
 if(t.insolvent22)return;
 // Conditional loans may still await the licensed promotion field.
 // Unwind only those involving this estate, after the final payroll.
 if(t.roster.some(p=>p.loan)||modWorldLoans.onLoan22(w,t).length)modWorldLoans.returnLoans(w,t.id,true);
 cancelFuture14(w,t);
 const q=t.licence,g=w.globe20,closed=!!t.founded21,round=modWorldFinance.round9;
 const stake=w.owner21?.portfolio?.[t.id],bank=Math.max(0,-t.cash);
 // The league still records each terminated registration and all
 // outstanding wages. A retirement creates no future payroll liability.
 const retired=closing?new Set(t.roster.filter(p=>stopping49(w,t,p))):null;
 const audit={id:t.id,name:t.name,year:w.year,day:w.day,closed,unpaid:round(bank+(t.salaryDue22||0)+(t.playerDue11||0)),unpaidCoach:t.salaryDue22||0,unpaidPlayers11:t.playerDue11||0,debt:t.debt20||0,
  wages:round(t.roster.reduce((s,p)=>retired?.has(p)?s:s+Math.max(0,p.contract-modWorldDeals.portion11(w))*52*wage(p),0)),players:t.roster.length,
  manager:t.boss20?.name,liquidation:t.flows?.liquidation||0,claims:[],loan:0,
  stake11:stake?.pct||0,basis11:stake?round(modWorldDeals.stake22(w,t).basis):0,
  released11:t.roster.map(p=>p.id),received:0,paid11:0,payments11:[],
  creditors11:(t.unpaid22||[]).map(b=>({...b,kind:'salary',paid:0})),
  buildings11:modWorldFinance.balance9(w,t).buildings,refund11:t.commerce9?.refund||0};
 if(audit.unpaidPlayers11)audit.creditors11.push({kind:'players',amount:audit.unpaidPlayers11,paid:0});
 if(bank) audit.creditors11.push({kind:'overdraft',amount:round(bank),paid:0});
 if(audit.debt) audit.creditors11.push({kind:'principal',amount:audit.debt,paid:0});
 if(q.review43)audit.review43=q.review43;
 const index=(w.estates22??=[]).push(audit);
 // Reassign outstanding rights even if another debtor failed years ago.
 for(const e of w.estates22)for(const x of e.creditors11||[]){
  if(x.kind==='transfer'&&x.from===t.id&&!x.estate22)x.estate22=index;
 }
 // Loan players are already at their parent clubs after returnLoans().
 for(const p of t.roster){
  p.prior20=modWorldDeals.previous42(w,t,p);p.prior20.exit42='insolvent';p.free20=w.year;
  modWorldDeals.relations21.exit(w,t,p,false,'Faillissement');
  modWorldDeals.log20(w,p,'Faillissement',t.id);
  if(retired?.has(p)){
   modWorldDeals.retire20(w,p,t);w.retired++;
   continue;
  }
  p.contract=0;for(const k of ['sellOn','loan','terms20','available20','week17','mood17','exit20'])delete p[k];
  w.free.push(p);
 }
 t.roster=[];
 for(const a of Object.values(w.teams))if(a.offers22)a.offers22=a.offers22.filter(o=>a.id!==t.id&&o.owner!==t.id);
 for(const a of Object.values(w.teams))for(const p of a.roster)if(p.sellOn?.club===t.id)delete p.sellOn;
 // The buyer owes the original instalments on their normal dates. A
 // contingent promotion bonus is not an earned claim against a failed buyer.
 g.bills=g.bills.filter(b=>{
  if(b.to!==t.id&&b.from!==t.id)return true;
  audit.claims.push({...b});
  if(b.from===t.id){
   b.estate22=index;b.from='estate22';return true;
  }
  if(modWorldFinance.billDue29(w,b))audit.creditors11.push({...b,kind:'transfer',paid:0});
  return false;
 });
 audit.claims11=audit.unpaid11=round(audit.creditors11.reduce((s,x)=>s+x.amount,0));
 if(t.cash>0)collectEstate11(w,index,round(t.cash));
 if(w.owner21)for(const k of ['offers','refused'])delete w.owner21[k][t.id];
 if(w.jobOffer?.id===t.id)delete w.jobOffer;
 for(const a of w.applications||[])if(a.id===t.id&&a.year===w.year&&a.state==='In behandeling')a.state='Ingetrokken';
 if(w.private21)for(const a of w.private21.talks)if(a.club===t.id&&!a.closed)a.closed=true;
 modWorldFacilities.dequeue45(w,t);
 if(t.boss20?.id!=='me'&&t.boss20&&!t.boss20.caretaker21&&!g.coaches.some(x=>x.id===t.boss20.id)){
  g.coaches.push({...t.boss20,rating:t.manager,style:t.style,jobs:[...(t.boss20.jobs||[]),t.id],deal21:null});
 }
 delete t.course12;
 if(t.id===w.club){
  w.training=null;
  if(!w.unemployed20){
   w.unemployed20={year:w.year+1,rating:t.manager,boss:t.boss20,rep:t.boss20?.reputation||t.manager};
   (w.jobHistory??=[]).push({year:w.year,day:w.day,from:t.id,to:null,rating:t.manager,reason:'Faillissement'});
   delete w.quit20;
  }
 }
 if(w.private21){
  const a=w.private21;
  for(const k of ['contract','next'])if(a[k]?.club===t.id){
   a.contracts.unshift({...a[k],ended:w.year,day:w.day,reason:k==='contract'?'Faillissement':'Ingetrokken bij faillissement'});
   a[k]=null;
  }
  for(const p of a.promises)if(p.club===t.id&&!p.result)p.result='Vervallen bij faillissement';
 }
 for(const key of ['lineups','formation','custom','buildYear','boardInvestment','parallel37','construction','lastSale','assignment','review','lastFormationReview','coachAppointment','hire21','commerce9','academyCover','arrangement11','deadline22','pricing9','absent9','staff9','support35','sponsor9','sponsor42','fiscal42','reminder42'])delete t[key];
 t.boss20={id:'R'+w.year+t.id,...modWorldCoachRecord.person(w,t,'R'+w.year+t.id),caretaker21:true,age:45,year:w.year+1,jobs:[]};
 t.formSeed=hash(w.seed+'/'+t.id+'/basis/'+w.year);
 t.debt20=0;t.bank10={year:w.year,closed:true};delete t.unpaid22;delete t.salaryDue22;delete t.playerDue11;
 modWorldDeals.post20(t,'writeoff22',-t.cash);
 q.previousYears=q.years;q.years=0;q.bankruptcies=(q.bankruptcies||0)+1;q.points=0;q.closed22=closed;
 modWorldDeals.ownerYear21(w,t,null);
 delete t.policy21;
 t.watch11=null;
 t.change20=0;
 modWorldMarket.partners49.remove(w,t.id);
 t.pending22=t.insolvent22=true;
 if(!closed){
  t.prestige=Math.min(t.prestige,w.strength[t.country][4]);t.manager=modWorldCoachMarket.entrant25(w,t.boss20.id);
  t.facilities={maintenance:0,stand:0,training:0,medical:0,scouting:0,commerce:0};t.academy=0;
  t.absent9=['academy','scouting','commerce'];
  const past=t.site37;delete t.site37;modWorldFacilities.openSite(t);
  Object.assign(t.site37,{moved:true,history:past?.history,record:past?.record,record49:past?.record49});
  // Secured on part of the future waiting-division distributions, subject
  // to actual re-registration. This is principal, not income.
  const loan=Math.floor(modWorldFinance.marketIncome(w,t,4)*.15);
  if(loan>0){
   t.bridge22={amount:loan,index:index-1};
  }
 }
 modWorldDeals.news20(w,'Bestuur',t.name+' · '+licenceText(q)+' Vorderingen bij de curator '+modWorldMarket.cash(audit.unpaid11)+'.',t.id);
 w.bankruptcies=(w.bankruptcies||0)+1;w.restructures=(w.restructures||0)+1;
}
// A season in progress is closed only for this club. All other clubs
// continue. Liability is limited to the period for which work was done.
function withdraw22(w,t,review43){
 if(t.insolvent22)return;
 cancelFuture14(w,t);
 const id=t.id,part=modWorldDeals.portion11(w);
 modWorldFinance.accrue10(w,t);
 // Warn borrowers when returning loans will leave them short of players.
 for(const a of Object.values(w.teams)){
  if(a.pending22||a.roster.length<5||a.roster.filter(p=>p.loan?.owner!==id).length>=5)continue;
  a.loanLoss11={year:w.year,lender:id};
  modWorldDeals.news20(w,'Bestuur',a.name+' verliest huurlingen van '+t.name+'. Bij minder dan vijf inzetbare spelers dreigt reglementair verlies.',a.id);
 }
 modWorldLoans.returnLoans(w,id);
 // Accrued obligations survive an emergency sale or cancelled construction.
 const budget=modWorldFinance.settlement(w,t,null,part);
 // Prorate the same annual staff bill that is quoted and charged at year-end.
 const staff=modWorldFinance.staffCost45(w,t);
 modWorldFinance.endSales9(w,t);
 liquidate44(w,t);
 // The final player payment and the federation's contribution use the
 // same employment period, including work before a transfer.
 modWorldFinance.accruePlayers11(w,t,part);
 const proRate=v=>modWorldFinance.round9(v*part);
 const income=modWorldFinance.accruedIncome42(w,t,part,budget.rights),operating=budget.operating,maintenance=budget.maintenance,interest=modWorldFinance.charges10(w,t).overdraftAccrued;
 // The club receives one cumulative rounded payment for rent and
 // rights. Reconcile on that total, never round the two parts twice.
 const wageAid42=modWorldFinance.payrollShare42(w,t,part);
 // Price the fund's share in whole euros through today's fraction of a
 // pay week. Avoid a floating-point loss on half euros at midweek.
 const weeks=Math.min(51,Math.floor(part*52+1e-8));
 const start=modWorldDeals.payDay11(w,weeks),days=modWorldDeals.payDay11(w,weeks+1)-start;
 const ceded44=Math.round(Math.round(budget.ceded44*1000)*(weeks*days+w.day-start)/(52*days))/1000;
 const rights=r11(income-budget.venue42-wageAid42);
 const sales=t.commerce9?.year===w.year?t.commerce9:null;
 t.ledger={income,operating,maintenance,interest,merit:0,transition:0,gate:t.gateIncome||0,payroll:0,prizes:Math.round(t.prize||0),
  division:t.division,leagueNet41:sales?.leagueNet41||0,leagueDates41:sales?.leagueDates41||0,leagueTrade42:sales?.leagueTrade42||0,
  leaguePrice41:sales?.leaguePrice41??modWorldFinance.ref9(t),
  rights,grossRights44:r11(rights+ceded44),ceded44,
  venue42:budget.venue42,fieldNet44:budget.fieldNet44,fieldGross44:budget.fieldGross44,
  fieldCost44:budget.fieldCost44,fieldHours44:budget.fieldHours44,
  relief42:budget.relief42,groundCare46:budget.groundCare46,wageAid42};
 delete t.payAdjustment;
 t.cash+=income-modWorldFinance.paidIncome11(w,t)-operating-maintenance-interest;t.gateIncome=0;t.prize=0;
 modWorldDeals.post20(t,'finance20',-modWorldFinance.charges10(w,t).accrued);
 modWorldFinance.settleSponsor11(w,t,part,true);
 modWorldDeals.post20(t,'staff20',-proRate(staff));
 modWorldFinance.settlePlayers11(w,t);
 t.ledger.payroll=t.flows.playerPaid11||0;
 // The unpaid fraction since the last payday is a creditor's claim as
 // well. Settle this contract only, without advancing another club's pay.
 modWorldDeals.payroll21(w,part,t);
 const affected=f=>f.h===id||f.a===id;
 const exit={year:w.year,day:w.day,club:id,division:t.division,voided:[],cancelled11:[],played11:[]};
 // resetClub also sets pending22 for admitted clubs. Preserve the
 // registration decision before the insolvency changes that flag.
 if(t.pending22&&w.registered42===w.year)exit.unregistered49=true;
 (w.withdrawals22??=[]).push(exit);
 for(const f of w.fixtures)if(affected(f)){
  if(f.sc){f.withdrawn22=true;exit.played11.push(f.id);continue}
  if(f.type==='friendly')w.friendlyCount=Math.max(0,(w.friendlyCount||0)-1);
  exit.cancelled11.push(f.id);
  if(f.type==='cup'||f.type==='euro'&&f.stage>=3)exit.voided.push({code:f.code,stage:f.stage,type:f.type,day:f.day,h:f.h,a:f.a,winner:f.h===id?f.a:f.h});
 }
 w.fixtures=w.fixtures.filter(f=>f.sc||!affected(f));
 for(const [k,groups] of w.euroGroups.entries()){
  const group=groups.find(g=>g.includes(id));
  if(!group)continue;
  // Preserve the actual number of entrants used for the coefficient.
  exit.cup=k;group.splice(group.indexOf(id),1);
  w.entries[k]=w.entries[k].filter(x=>x!==id);
 }
 for(const k of Object.keys(w.cupByes22||{}))w.cupByes22[k]=w.cupByes22[k].filter(x=>x!==id);
 if(w.invitation?.club===id||w.club===id)delete w.invitation;
 if(w.friendlyRequests?.length)w.friendlyRequests=w.friendlyRequests.filter(x=>w.club!==id&&x.club!==id);
 for(const group of Object.values(w.euroByes22||{}))if(group.includes(id))group.splice(group.indexOf(id),1);
 if(w.incoming?.buyer===id||w.club===id)w.incoming=null;
 w.offers=w.offers.filter(o=>o.owner!==id&&w.club!==id);
 if(w.club===id){w.saleListings={};w.scout=null}
 review43.finalCash=r11(t.cash);review43.finalShortfall=Math.max(0,r11(wageDue11(t)-t.cash));
 t.withdrawn22=w.year;t.division=4;
 t.licence={review43,year:w.year+1,action:'bankrupt',points:0,years:1,bankruptcies:t.licence?.bankruptcies||0,ratio:-t.cash/Math.max(1,income)};
 resetClub(w,t);
}
// Triage weekly and before every closing. A solvent club with credit in
// good standing does not commit an offence by carrying debt.
// A completed payment can reopen a file before the next weekly
// hearing. A quote, a possible sale and a forecast cannot. Never
// change sporting sanctions or discharge even one unpaid euro.
function recheck44(w,t){
 if(w.finished||w.custom||!t||w.teams[t.id]!==t||t.insolvent22||t.withdrawn22===w.year||
    !(t.watch11?.level>=2||legacyBan42(t,w.year)||pendingReview49(t,w.year))||t.cash<0||modWorldCoachFinance.arrears45(w,t)||
    t.cash<modWorldFinance.dueNow42(w,t))return false;
 const a=facts11(w,t);
 if(a.shortfall)return false;
 delete t.deadline22;
 return supervise11(w,t,a,severity11(w,t,a))||false;
}
// The international break and the closing phase cannot host a
// mid-season withdrawal. Give the first real hearing after 14 days.
const lastHearing45=Math.floor(144/7)*7;
function hearing44(day){
 return day>=21&&day<=lastHearing45&&day%7===0&&(day<93||day>102);
}
function deadline44(w){
 for(let day=w.day+14;day<=lastHearing45;day+=7)if(hearing44(day))return day;
 return end16(w);
}
// A hesitant board can reconsider when it still has a credible way of
// entering the competition. Test the club's own pupils at their requested
// terms. Neither hidden willingness nor a future acceptance is available.
function schoolPlan49(view,t,gap){
 const F=modWorldFinance,D=modWorldDeals;
 const day=view.day+1,rows=[],liquid=r11(t.cash-F.dueNow42(view,t));
 for(const p of talent29.list(view,t)){
  const {due}=talent29.disclosed49(p.race29,t.id,true);
  if(due!=null&&due<=view.day||p.injuredUntil>=modWorldCompetitions.cupDays[0]||
     p.suspended20>=modWorldCompetitions.cupDays[0])continue;
  const offer=talent29.ask(view,t,t,p,undefined,1);
  if(talent29.blocked(view,t,t,p,offer))continue;
  rows.push({report:p,weekly:offer.weekly,fee:offer.fee,years:1,due:day});
 }
 if(rows.length<gap)return;
 // A low wage can come with a high fee. Keep the affordable alternatives
 // at each squad size instead of assuming the cheapest annual sum fits.
 const lists=Array.from({length:gap+1},()=>[]);
 lists[0].push({group44:[],fee:0,weekly:0,years:1});
 for(const row of rows)for(let i=gap;i>0;i--){
  for(const other of lists[i-1]){
   const fee=other.fee+row.fee,weekly=r11(other.weekly+row.weekly);
   if(fee>liquid||lists[i].some(x=>x.fee<=fee&&x.weekly<=weekly))continue;
   lists[i]=lists[i].filter(x=>x.fee<fee||x.weekly<weekly);
   lists[i].push({group44:[...other.group44,row],fee,weekly,years:1});
  }
 }
 const cost=x=>x.fee+x.weekly*52*(1-D.portion11(view,day));
 for(const terms of lists[gap].sort((a,b)=>cost(a)-cost(b))){
  if(!permit11(view,t,'transfer',terms.fee,52*terms.weekly).ok)continue;
  const p=terms.group44[0].report,plan=F.commitment42(view,t,p,terms);
  if(!plan.ok||!plan.rows[0].registration42?.completes||F.groupRoom44(view,t,p,terms).room<0)continue;
  const wages=F.proposalPay43(view,p,terms,1,F.signedPayroll43(view,t,end16(view),1,true));
  return {day,fee:terms.fee,wages,players:terms.group44.map(x=>x.report.id)};
 }
}
function registrationLoan49(w,t,quote){
 const b=t.board20,F=modWorldFinance,e=quote?.entry49;
 if(!b||t.policy21||F.human9(w,t)||!quote?.ok||!e?.gap||e.remaining<2||e.missing.length||
    e.absent>=0||e.entered<=0||modWorldRecruitment.entryGap44(w,t)!==e.gap||
    e.gap>modWorldLoans.availablePlaces(w,t)||talent29.list(w,t).length<e.gap)return;
 // If the next pay date or a real bid clears the arrears in time, a
 // provisional roster alone is no reason to carry years of bank debt.
 const next=F.shortTerm42(w,t);
 if(next.day+1<e.day&&modWorldFacilities.payBalance49(w,t,next)>=0)return;
 if(modWorldFacilities.pendingSale44(w,t,e.day-1)>=r11(quote.salary-t.cash))return;
 for(const afterPay of [false,true]){
  const view=F.registrationView49(w,t,quote,afterPay);
  if(!view)continue;
  const group=schoolPlan49(view,view.teams[t.id],e.gap);
  if(!group)continue;
  const expense=r11(group.fee+group.wages),difference=r11(e.entered-e.absent);
  // Both balances already include the first bank instalment. Count the
  // financing cost only once in the comparison with waiting. Principal
  // replaces an outstanding payable and is not an additional expense.
  const margin=r11(difference-expense-quote.totalInterest);
  if(margin<=0||e.entered<expense)continue;
  const urgency=b.immediate*margin/difference;
  return {...group,margin,liquid:view.teams[t.id].cash,accept:b.debt+b.finance+urgency>b.risk};
 }
}
function distress22(w){
 if(w.finished||w.custom)return [];
 if(w.day<7||w.day%7){
  const messages=[];
  // Subscriptions on day 18 and later payrolls can settle a case
  // after the morning market check, before today's other decisions.
  for(const t of Object.values(w.teams)){
   const message=recheck44(w,t);
   if(message&&(modWorldDeals.controls42(w,t)||w.owner21?.portfolio?.[t.id]))messages.push(message);
  }
  return messages;
 }
 const news=[],checkAll=w.day%28===0||w.day===7,claims=liquidClaims43(w);
 const debtors=new Set((w.globe20?.bills||[]).filter(x=>modWorldFinance.billDue29(w,x)).map(x=>x.to));
 for(const t of Object.values(w.teams)){
  if(t.insolvent22)continue;
  const interested=modWorldDeals.controls42(w,t)||!!w.owner21?.portfolio?.[t.id];
  if(!checkAll&&!debtors.has(t.id)&&!t.watch11&&!legacyBan42(t,w.year)&&!pendingReview49(t,w.year)&&!t.deadline22&&t.cash>=0&&!wageDue11(t))continue;
  modWorldFinance.settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t);
  let a=facts11(w,t,false,claims);
  const board=t.board20;
  const autonomous=!t.policy21&&!modWorldFinance.human9(w,t)&&board;
  const willing=autonomous&&board.debt+board.finance>board.risk;
  if(a.shortfall&&!a.liquidity44.backed&&willing&&(a.arrears||t.watch11?.shortfall||a.deficit)){
   const offer=modWorldFinance.agree11(w,t,true);
   if(offer.ok){
    notice11(w,t,'agreement','De bank herfinanciert '+modWorldMarket.cash(offer.amount)+' aan opeisbare lasten.');a=facts11(w,t,false,claims);
   }
  }
  if(!a.liquidity44.backed&&modWorldFacilities.earlyReview42(w,t,a))a=facts11(w,t,false,claims);
  if(autonomous&&!willing&&a.quote&&a.shortfall&&a.credit&&
     !a.liquidity44.backed&&(a.arrears||t.watch11?.shortfall||a.deficit)){
   const plan=registrationLoan49(w,t,a.quote);
   if(plan?.accept){
    const offer=modWorldFinance.agree11(w,t,true);
    if(offer.ok){
     notice11(w,t,'agreement','De bank herfinanciert '+modWorldMarket.cash(offer.amount)+
      ' aan opeisbare lasten. Het bestuur ziet nog kans om met eigen jeugd op tijd vijf spelers in te schrijven.');
     a=facts11(w,t,false,claims);
    }
   }
  }
  let recovery=a.uncovered>0&&capacity11(w,t,a,false);
  // A threatened board need not wait for a year-end review past
  // the cancellation deadline. Never spend the mere quoted refund.
  if(recovery?.cancel44&&a.shortfall>r11(recovery.total-recovery.cancel44-recovery.freed44)&&
     !t.policy21&&!modWorldFinance.human9(w,t)&&board&&
     (a.arrears||t.watch11?.shortfall||board.debt+board.finance>board.risk)&&
     modWorldFacilities.cancelForRecovery44(w,t)){
   a=facts11(w,t,false,claims);
   recovery=a.uncovered>0&&capacity11(w,t,a,false);
  }
  if(a.arrears&&a.shortfall&&modWorldFacilities.weeklyReview44(w,t,a)?.sold){
   a=facts11(w,t,false,claims);
   recovery=a.uncovered>0&&capacity11(w,t,a,false);
  }
  const extreme=recovery&&a.shortfall>recovery.total;
  if(!extreme)delete t.deadline22;
  const hearing=hearing44(w.day)&&!w.nationalCamp;
  if(extreme&&hearing&&!t.deadline22){
   t.deadline22={year:w.year,day:deadline44(w)};
   const msg=notice11(w,t,'oversight','Hersteltermijn van '+(t.deadline22.day-w.day)+' dagen. Zelfs de verkoopbare bezittingen dekken de opeisbare lasten niet.');
   if(interested)news.push(msg);
  }else if(extreme&&hearing&&t.deadline22?.year===w.year&&t.deadline22.day<=w.day){
   const msg=notice11(w,t,'bankrupt',reason11(a,10));
   withdraw22(w,t,evidence43(w,t,a,recovery,false,true));if(interested)news.push(msg);continue;
  }
  const msg=supervise11(w,t,a,extreme?6:severity11(w,t,a));
  if(interested&&msg)news.push(msg);
 }
 return news;
}
// A detached opening estimate, not a draw or an entry. Each other
// prospective participant accounts for one ordinary home date. Include
// other first restarts regardless of the order in which clubs are read.
function restartPlan44(w,t,year){
 const teams={},fixtures=[];
 const trial={...t,division:4,pending22:false,site37:{...t.site37},media44:null,
  ledger:null,flows:{},roster:[],bank10:null};
 for(const a of Object.values(w.teams)){
  if(a.country!==t.country)continue;
  const restart=a.licence?.action==='bankrupt'&&a.licence.year===year&&!a.founded21;
  const current=restart?{...a,pending22:false,insolvent22:false,division:4}:a;
  teams[a.id]=a===t?trial:{...current,site37:null};
  if(a!==t&&current.division===4&&!current.pending22&&!current.insolvent22)
   fixtures.push({type:'wait',h:t.id,a:a.id});
 }
 const view={...w,teams,year,day:0,calendar16:true,aug16:false,long16:false,
  finished:false,fixtures,pyramid:{},club:null,owner21:null};
 // No previous entity's transfers, coach claims, deposits, sale of
 // future rights or earnings are a resource of the new company.
 view.globe20={...w.globe20,bills:[]};
 const F=modWorldFinance,D=modWorldDeals;
 F.groundYear42(view);
 trial.boss20={...t.boss20,deal21:D.interimContract22(view,trial)};
 const b=t.board20,part=D.portion11(view,17);
 const gate=F.gatePlan41(view,trial),sponsor=F.sponsor9(view,trial);
 const uncertain=(Math.max(0,gate)+sponsor)*(1-b.risk);
 return players=>{
  trial.roster=players.map(p=>({...p}));
  for(const p of trial.roster)p.week17=D.initialWage12(trial,p,D.fitRole(trial,p));
  // Reserve the actual caretaker salary, licence, debt service and
  // the weeks before sponsorship starts.
  const q=F.budgetForecast(view,trial),coach=D.managerCost21(view,trial);
  const annual=r11(q.closing+q.payroll+gate-uncertain);
  const early=r11((trial.cash-q.licence)/(trial.cash>=q.licence?part:1/52)+q.income-coach);
  const room=Math.min(annual,early);
  const basis=modCorePlayers.quality(trial);
  const total=players.reduce((sum,p)=>sum+overall(p),0);
  const quality=(basis*5*b.risk+total*(1-b.risk))/(7-2*b.risk);
  return {pay:q.payroll,room,basis,quality,coach,annual,early,service:-q.financing,
   missing:r11(F.budgetForecast(view,{...trial,pending22:true}).closing),
   sponsor,gate,dates:fixtures.length};
 };
}
// One local tryout when a new legal entity takes over. The original
// seven sign if affordable. Otherwise consider two reserves from the
// same recruitment class (a normal opening roster has nine applicants).
function restartSquad42(w,t,estate){
 const {player,estimate12}=modCorePlayers,D=modWorldDeals;
 const register=modWorldBirthdays.playerRegistry(w),year=w.year+1;
 const origin={nat:modDataNations.LEAGUE[t.country],country:t.country,division:4};
 const applicant=i=>{
  const seed=hash([w.seed,t.id,year,'herstart',i].join('/'));
  const r=modCoreRandom.random(hash(seed+'/niveau'));
  const p=player(origin,seed,32+Math.round(7*(r()+r()-1)),i,false,seed);
  p.id='herstart-'+p.id;
  register(p,t);
  p.potential=estimate12(p,t);
  p.contract=1;p.joined17=year;
  return p;
 };
 const quote=restartPlan44(w,t,year);
 const pool=Array.from({length:7},(_,i)=>applicant(i));
 let group=pool.slice(),first=quote(group),chosen=first,cheapest=first.pay;
 if(first.pay>first.room){
  pool.push(applicant(7),applicant(8));
  // Compare uncovered wages in the same units as player ability, using
  // the ordinary wage scale. A risk-taker can retain a stronger five.
  // The trial ends after these nine, even if no group is self-financing.
  const b=t.board20;
  const score=x=>x.quality-(1+b.finance)/(1+b.risk)*
   Math.log1p(Math.max(0,x.pay-x.room)/first.pay)*10/Math.log(2.95);
  for(let a=0;a<7;a++)for(let n=a+1;n<9;n++){
   const team=pool.filter((_,i)=>i!==a&&i!==n),q=quote(team);
   cheapest=Math.min(cheapest,q.pay);
   if(q.pay<first.pay&&score(q)>score(chosen)){chosen=q;group=team}
  }
 }
 estate.selection44={initial:first.pay,initialRoom:first.room,initialFive:first.basis,
  candidates:pool.length,cheapest,...chosen};
 t.roster.push(...group);
 for(const p of t.roster){
  const role=D.fitRole(t,p);
  D.reset17(p,role,t.id,year);
  p.week17=D.initialWage12(t,p,role);
  D.life20(p,t,w).events.push([year,0,'Doorstart',t.id,0,'']);
 }
}
function restart22(w,t){
 // A historical count, an empty roster or a pending registration
 // cannot start a second company. Match the live ruling to its estate.
 if(!w.finished||!t.insolvent22||t.founded21||t.licence?.action!=='bankrupt'||t.licence.year!==w.year+1)return;
 const e=w.estates22?.findLast(x=>x.id===t.id&&x.year===w.year&&!x.closed);
 if(!e||e.restarted43||t.bridge22&&(w.estates22[t.bridge22.index]!==e||e.loan))return;
 const fresh=t.roster.length===0;
 e.restarted43=w.year+1;
 delete t.insolvent22;t.watch11=null;t.licence.ban=false;
 if(t.bridge22){
  const b=t.bridge22;
  modWorldDeals.post20(t,'principal20',b.amount);t.debt20=t.licence.loan22=w.estates22[b.index].loan=b.amount;
  delete t.bridge22;
  const record=w.history[0]?.clubs?.[t.id]?.licence;
  if(record?.action==='bankrupt'&&record.year===w.year+1)record.loan22=b.amount;
  modWorldDeals.news20(w,'Bestuur',t.name+' · herstartkrediet '+modWorldMarket.cash(b.amount)+' tegen 5,5% rente.',t.id);
 }
 if(fresh){
  restartSquad42(w,t,e);
  const weekly=t.roster.reduce((s,p)=>s+wage(p),0);
  delete t.pending22;
  modWorldDeals.news20(w,'Bestuur',t.name+' begint opnieuw in de wachtkamer. Zeven lokale semiprofs tekenen voor één seizoen. Samen verdienen ze '+modWorldMarket.cash(weekly)+' per week.',t.id);
 }
}
// Closing-day readers (including the coach and shareholder settlement)
// still need the old ruling. Retire it only when the new year opens.
// Also upgrade AE careers on read. No payment, roster or watch is edited.
function openRestarts43(w){
 for(const e of w.estates22||[]){
  if(!e||e.closed||e.year!==w.year-1||!Object.hasOwn(w.teams,e.id))continue;
  const t=w.teams[e.id],q=t?.licence;
  if(q?.action!=='bankrupt'||q.year!==w.year||q.closed22||!q.bankruptcies||t.founded21||
     t.insolvent22||t.bridge22||t.withdrawn22===w.year)continue;
  t.licence={year:w.year,action:'ok',points:0,years:0,bankruptcies:q.bankruptcies,ban:!!q.ban,restarted43:w.year};
 }
}
function finishClosures22(w){
 // A withdrawn club has no sporting finish. Keep its actual league and
 // European campaign in the archive only once qualification is settled.
 const h=w.history[0];
 if(h?.year===w.year)for(const x of w.withdrawals22||[]){
  if(x.year!==w.year)continue;
  const t=w.teams[x.club],b=t?.ledger;
  if(!b)continue;
  const record={division:x.division,place:null,next:4,withdrawn11:x.day,licence:{...t.licence},
   money:[b.closing,b.payroll,b.europe,b.sales||0,b.signings||0,b.rescue||0,b.investor||0]};
  if(x.unregistered49)record.unregistered49=true;
  if(x.cup!=null)record.europe=x.cup;
  h.clubs[x.club]=record;
  if(h.club===x.club){h.division=x.division;h.rank=null;h.withdrawn11=x.day}
 }
 for(const t of Object.values(w.teams)){
  if(!t.founded21||t.licence?.action!=='bankrupt')continue;
  const id=t.id;
  const archive={id,name:t.name,country:t.country,founded21:t.founded21,year:w.year,ledger:t.ledger};
  for(const k of ['logo','abbr','short','colour','trim','crowds9','coachingHistory','site37','projects9','rep20','fans9','licence','division','support20','pulse49','culture20','prestige'])if(t[k]!=null)archive[k]=t[k];
  (w.defunct22??={})[id]=archive;
  if(id===w.club){
   const fallback=Object.values(w.teams).find(x=>x!==t&&!x.founded21&&!x.pending22&&x.country===t.country&&x.division===4)
    ||Object.values(w.teams).find(x=>x!==t&&!x.founded21&&!x.pending22);
   w.club=fallback.id;
  }
  for(const k in w.globe20.rivals)if(k.split('/').includes(id))delete w.globe20.rivals[k];
  for(const k of ['offers','refused'])if(w.owner21?.[k])delete w.owner21[k][id];
  delete w.teams[id];
 }
}
function licenceReview(w,positions,notify){
 if(w.reviewed42===w.year)return;
 for(const p of Object.values(positions))p.sport42??=p.next;
 const teams=Object.values(w.teams).sort((a,b)=>a.id.localeCompare(b.id)),year=w.year+1;
 // Judge the division in which the offence occurred, not a provisional promotion.
 for(const t of teams)if(positions[t.id]&&!t.pending22)t.division=positions[t.id].division;
 const claims=liquidClaims43(w),sales=supportedBids44(w);
 for(const t of teams){
  delete t.deadline22;
  if(t.withdrawn22===w.year)continue;
  const old=t.licence;
  const decision=review22(w,t,claims,sales?.get(t));
  t.licence={...decision,year,bankruptcies:old?.bankruptcies||0};
  if(t.watch11?.deadline)t.watch11.deadline=28;
 }
 // Close every failed estate before allocating any open place.
 for(const t of teams)if(t.licence.action==='bankrupt'&&t.withdrawn22!==w.year)resetClub(w,t,true);
 modWorldCompetitions.reseat11(w,positions);
 for(const t of teams){
  const pos=positions[t.id],q=t.licence;
  if(t.division===4&&q.points){q.converted42=q.points;q.points=0;q.action='refuse';q.reason+=' Geen puntencompetitie gegarandeerd in de wachtkamer. Hogere licentie geweigerd.'}
  if(['points','refuse','drop'].includes(q.action))notice11(w,t,q.action,q.reason,q.points,{effective:year});
  if(pos){
   pos.next=t.division;pos.admitted42=!t.pending22;
   if(q.action!=='ok')pos.licence={...q};
   if(pos.vacancy&&modWorldDeals.controls42(w,t)&&w.teams[pos.vacancy])notify('Door de licentiebeslissing over '+w.teams[pos.vacancy].name+' komt er een plek vrij voor jouw club.');
  }
  if(q.action!=='ok'&&(modWorldDeals.controls42(w,t)||disqualified(t)))notify(t.name+' · S'+year+' · '+licenceText(q));
 }
 w.reviewed42=w.year;
}

return {registrationLoan49,lastHearing45,securedPlayer49,securedSales44,closingBids44,liquidClaims43,recheck44,openRestarts43,permit11,collectEstate11,distress22,finishClosures22,restart22,banned,restricted49,disqualified,licenceReview,licenceText,report11,agree11};
})();
