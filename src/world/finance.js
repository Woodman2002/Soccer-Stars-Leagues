// world/finance.js
const modWorldFinance=(()=>{
const {wage}=modCorePlayers;
// The ledger stores thousands of euros. Only the view formats them.
const euros=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
// Do not display a negative zero after cancelling fractions of a cent.
// Keep genuine cents for wage shares and exact transfer confirmations.
const euroValue=n=>Math.abs(n)<.000005?0:n*1000;
function cash(n){
 if(!Number.isFinite(n))return '–';
 const value=euroValue(n);
 return (value<0?'−':'')+euros.format(Math.abs(value)).replace(/,00$/,'');
}
// The existing club ledger is in thousands. Ticket and store prices, unit
// costs and orders are integers in euros; convert once on posting.
const round9=v=>Math.round(v*1000)/1000;
const closed11=(w,t)=>t.bank10?.year===w.year&&!!t.bank10.closed;
const paidIncome11=(w,t)=>t.flows?.fixed11||0;
const paidSponsor11=(w,t)=>t.flows?.sponsor20||0;
const unpaid11=t=>round9((t.salaryDue22||0)+(t.playerDue11||0));
// The old employer owes this year's salary. Next year's payroll uses
// the signed continuation or successor. Signing is a one-off expense.
const changeDue49=(w,t)=>modWorldCoachFinance.changeDue49(w,t);
const signingDue49=(w,t)=>modWorldCoachFinance.forthcoming49(w,t)?.sign||0;
const contract11=(w,t)=>t.id===w.club&&!w.unemployed20&&w.private21?.contract?.club===t.id?w.private21.contract:t.boss20?.deal21;
const cap9=t=>modWorldFacilities.available(t);
const human9=(w,t)=>!w.finished&&w.owner21?.active===t.id&&w.owner21.portfolio?.[t.id]?.pct>50;
const cover9=f=>f.type==='league'||f.type==='wait';
const ref9=(t)=>Math.max(3,Math.round((4+Math.max(0,t.prestige-40)*.145)*(1.12-.065*t.division)));
function fans9(t){
 if(t.fans9!=null)return t.fans9;
 if(t.founded21)return 0;
 return Math.round(3000*1.065**(((t.rep20?.history??t.prestige)+t.prestige)/2-42));
}
const comfort37=level=>1+.018*Math.max(0,level-1);
function demand9(t,stand=modWorldFacilities.effective(t,'stand')){
 const seed=modCoreRandom.hash(t.country+'/'+(t.founded21?.place||t.id)),local=.85+(seed%301)/1000;
 const form=1+((t.support20??50)-50)*.005;
 const reach=2200*1.063**(t.prestige-42);
 return local*form*(.69*fans9(t)+.31*reach)*(1.10-.055*t.division)*comfort37(stand);
}
function offer9(w,t,n){
 const ref=ref9(t),seats=cap9(t),likely=demand9(t),b=t.board20||{};
 const recent=modWorldFacilities.attendance(t);
 const demand=likely/seats*(recent.matches?.78+.31*recent.fill:1),skill=b.business??.5;
 const ticket=Math.max(1,Math.round(ref*(.92+Math.min(.6,demand*.19)*skill)));
 const shirt=Math.round(38+skill*9+t.prestige*.08),scarf=Math.round(11+skill*5);
 const pass=Math.max(1,Math.round(ticket*n*(.75+.12*skill)));
 const defaults={ticket,pass,shirt,scarf,premium:demand>1&&skill>.52?15:0,partner:demand<.8?'vast':'publiek',ask:0};
 return human9(w,t)?{...defaults,...t.pricing9}:defaults;
}
const sponsorFactor37=l=>1+.021*Math.max(0,l-1);
// Quote sub-thousand sponsorships in whole euros throughout the negotiation.
// The same unit applies to every club. Zero reach still produces no offer.
const sponsorAmount42=n=>n<1?round9(n):Math.round(n);
function quote9(w,t,n,policy,capacity=cap9(t),commerce=modWorldFacilities.effective(t,'commerce'),demandScale=1,future=false){
 const p=policy??offer9(w,t,n),ref=ref9(t);
 const members=n?Math.min(capacity,Math.round(demandScale*.62*fans9(t)*(1+((t.support20??50)-50)*.004)*Math.exp(-.78*(p.pass/(n*.84*ref))**2))):0;
 const rep=t.rep20||{},market=marketIncome(w,t,t.division,future);
 const staff=t.board20||{},appeal=.09+.05*(staff.business??.5)+((rep.world??t.prestige)-t.prestige)*.002+((t.support20??50)-50)*.0011;
 const local=Math.min(1,fans9(t)/Math.max(1,1500*1.05**(t.prestige-42)));
 const offer=t.pending22?0:sponsorAmount42(market*Math.max(0,appeal)*local*sponsorFactor37(commerce));
 const ceiling=Math.floor(100*(.04+(staff.negotiation??.5)*.11+((t.support20??50)-50)*.002));
 const deal=p.ask<=ceiling?sponsorAmount42(offer*(1+p.ask/100)):0;
 return {...p,n,capacity,members,money:round9(members*p.pass/1000),offer,deal,ceiling};
}
// Offers for actual exposure. No names refer to real companies. The
// underlying season, reach and counterparty stay fixed across reloads.
const channels42=['Vast bedrag','Stadionbezetting','Europese thuisduels'];
const sales42={normal:'Reguliere verkoop',shop:'Extra verkooppunt',service:'Extra horeca'};
function sponsors42(w,t){
 const series=t.sponsor42?.year===w.year?t.sponsor42:null;
 const prior=series?.basis,live=quote9(w,t,t.division===4?1:7);
 const q=prior||live;
 if(!q.offer||t.pending22||t.insolvent22)return [];
 const b=t.board20,seen=modWorldFacilities.attendance(t);
 const fill=seen.matches?seen.fill:Math.min(1,demand9(t)/Math.max(1,live.capacity));
 const footprint=calendar42(w,t).filter(f=>f.type==='euro'&&f.h===t.id&&!f.withdrawn22).length;
 const quotedFill=prior?.fill??fill;
 return channels42.map((channel,id)=>{
  const random=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,t.id,id,'sponsor'].join('/')));
  const brand=[['Kaai','Werf','Haven'],['Gras','Tribune','Plein'],['Continental','Aero','Atlas']][id][Math.floor(3*random())];
  const name=brand+' '+['Krediet','Sport','Reizen'][id];
  const incentive=id===0?.85+.15*quotedFill:id===1?.83+.24*quotedFill:.72+.18*quotedFill;
  const price=sponsorAmount42(q.offer*incentive*(.88+.24*random()));
  const variable=id===2?round9(q.offer/(1+Math.max(1,prior?.games??footprint))*random()):0;
  const room=Math.max(0,Math.floor(q.ceiling*(.4+random()+(prior?.business??b.business)*.25)));
  const asked=series?.asked?.[id];
  const reply=asked==null?0:asked<=room?asked:asked<=room*(1+(prior?.skill??b.negotiation))?room:null;
  const deal=sponsorAmount42(price*(1+(reply||0)/100));
  const guarantee=id===1?round9(.54*deal):deal;
  const expected=round9(id===1?deal*(.54+.62*fill):deal+variable*fill*footprint);
  return {id,name,channel,partner:id===1?'publiek':'vast',deal,guarantee,expected,variable,price,asked,reply};
 }).filter(x=>x.price>0);
}
// The mandate belongs to this controlling owner's policy, never to the
// sponsor desk. Changing it cannot reset a bid or unwind a signed deal.
function sponsorAction42(w,t,mode,id,amount=0,automatic=false){
 if(!t||w.teams[t.id]!==t||w.finished||w.custom||t.insolvent22)return 'De sponsorperiode is gesloten.';
 const owner=human9(w,t);
 if(mode==='delegate'||mode==='revoke'){
  if(automatic||!owner||!t.policy21||id!==t.id)return 'Alleen de eigenaar kan deze taak overdragen.';
  if(mode==='delegate')t.policy21.sponsorMandate=true;
  else delete t.policy21.sponsorMandate;
  return (mode==='delegate'?'Het bestuur beslist over de volgende hoofdsponsor.':'Je kiest de volgende hoofdsponsor zelf.')+
   ' Bestaande afspraken blijven gelden.';
 }
 const delegated=owner&&t.policy21?.sponsorMandate===true;
 if(t.commerce9?.year===w.year||(automatic?owner&&(!delegated||w.day!==18):!owner||delegated))
  return 'De sponsorperiode is gesloten.';
 if(t.sponsor42?.year!==w.year)t.sponsor42={year:w.year,asked:{}};
 const desk=t.sponsor42;
 if(desk.signed)return 'Het sponsorcontract ligt al vast.';
 if(mode==='search'){
  const q=quote9(w,t,t.division===4?1:7),seen=modWorldFacilities.attendance(t);
  if(q.offer&&!desk.basis)desk.basis={offer:q.offer,ceiling:q.ceiling,business:t.board20.business,skill:t.board20.negotiation,
   fill:seen.matches?seen.fill:Math.min(1,demand9(t)/Math.max(1,q.capacity)),
   games:calendar42(w,t).filter(f=>f.type==='euro'&&f.h===t.id&&!f.withdrawn22).length};
  desk.open=true;
  return 'De commerciële afdeling heeft de beschikbare voorstellen opgehaald.';
 }
 const item=sponsors42(w,t).find(x=>x.id===id);
 if(!desk.open||!item||item.reply===null)return 'Geen geldig voorstel.';
 if(mode==='ask'){
  if(item.asked!=null||!Number.isSafeInteger(amount)||amount<1||amount>100)return 'Kies voor een nieuw tegenbod 1 tot 100 procent.';
  desk.asked[id]=amount;
  const answer=sponsors42(w,t).find(x=>x.id===id);
  return answer.reply===null?item.name+' trekt zich terug.':answer.reply===amount?item.name+' gaat akkoord. Je kunt tekenen.':
   item.name+' biedt maximaal '+answer.reply+'% extra.';
 }
 if(mode!=='sign')return 'Kies eerst een sponsor.';
 desk.signed={id,day:w.day,name:item.name,deal:item.deal,partner:item.partner,variable:item.variable};
 return item.name+' tekent voor seizoen '+w.year+'. Uitbetaling via de loonweken bij inschrijving.';
}
// The trainer can ask the board to preserve one proposal during talks.
// This is neither authority to sign nor a guarantee that the board agrees.
// Recheck the live manager and quotes at the negotiation, including after a
// transfer of powers. Advice without any guarantee of payment has no value.
function sponsorTrainer49(w,t){
 return !!t&&w.teams[t.id]===t&&w.club===t.id&&!w.unemployed20&&!w.custom&&!w.finished&&
  !t.insolvent22&&!t.pending22&&t.commerce9?.year!==w.year&&
  w.private21?.contract?.club===t.id&&!human9(w,t)&&modWorldDeals.controls42(w,t)&&
  !(t.sponsor42?.year===w.year&&t.sponsor42.signed);
}
function sponsorAdvice49(w,t,id){
 if(w.day>=18||!sponsorTrainer49(w,t))return 'Je kunt nu geen sponsoradvies geven.';
 const desk=t.sponsor42?.year===w.year?t.sponsor42:null;
 if(desk?.advice49!=null&&id===null){
  delete desk.advice49;
  return 'Je hebt je sponsoradvies ingetrokken.';
 }
 const offer=sponsors42(w,t).find(x=>x.id===id&&x.reply!=null&&x.asked==null);
 if(!offer)return 'Dit voorstel is niet beschikbaar.';
 if(!desk)t.sponsor42={year:w.year,asked:{}};
 t.sponsor42.advice49=id;
 return 'Je adviseert om het aanbod van '+offer.name+' aan te houden. Het bestuur beslist.';
}
function autoSponsor42(w,t){
 const owner=human9(w,t);
 if(owner&&t.policy21?.sponsorMandate!==true||t.sponsor42?.year===w.year&&t.sponsor42.signed||t.pending22)return;
 // Preserve a previous choice made with the old combined pricing form.
 if(owner&&t.pricing9?.partner&&t.pricing9.activity==null&&!(t.sponsor42?.year===w.year&&t.sponsor42.open))return;
 const b=t.board20;
 const offers=sponsors42(w,t);
 const id=t.sponsor42?.year===w.year?t.sponsor42.advice49:null;
 const choice=id!=null&&sponsorTrainer49(w,t)?offers.find(x=>x.id===id&&x.reply!=null&&x.asked==null):null;
 // Keeping a firm fallback is useful unless another proposal already
 // dominates it on both guaranteed and estimated annual revenue.
 const keep=choice&&!offers.some(x=>x.reply!=null&&x.guarantee>=choice.guarantee&&x.expected>=choice.expected&&
  (x.guarantee>choice.guarantee||x.expected>choice.expected));
 const failed=()=>{if(owner||choice)modWorldMarket.note(w,t.name+' · Het bestuur kon geen hoofdsponsor vastleggen. Er is geen geldig aanbod meer.')};
 if(!offers.length){failed();return}
 sponsorAction42(w,t,'search',null,0,true);
 // The same negotiator can value reach differently when even the
 // guaranteed instalments cannot cover today's overdue payroll.
 const need=Math.max(0,unpaid11(t)-t.cash);
 const score=x=>x.guarantee+(x.expected-x.guarantee)*(b.risk+b.business)/(1+b.finance)*
  (need?x.guarantee/(x.guarantee+need):1);
 const ask=Math.round(100*b.negotiation*b.risk*(.04+.1*b.business));
 let live=offers;
 // Test weaker offers first. Only the terms on the table and answers
 // already received count. Never inspect a sponsor's private limit.
 if(ask>0)for(const x of offers.slice().sort((a,b)=>score(a)-score(b))){
  if(keep&&x===choice||x.asked!=null)continue;
  const gain=round9(sponsorAmount42(x.price*(1+ask/100))-x.price);
  if(gain<=0)continue;
  let backup=0,floor=0,agreed=0,declined=0;
  for(const other of live){
   if(other.id===x.id)continue;
   if(other.reply!=null){
    backup=Math.max(backup,score(other));
    floor=Math.max(floor,other.guarantee);
   }
   if(other.asked>0){
    const part=(other.reply||0)/other.asked;
    agreed+=part;declined+=1-part;
   }
  }
  // With a firm alternative only the difference can be lost. A crowd
  // premium scales with the deal. A European bonus has its own price.
  const upside=x.partner==='publiek'?gain*score(x)/x.price:gain;
  // A preferred offer and a reliable minimum need not come from
  // the same sponsor. Count the greater loss once. A forecast is
  // never available to settle salary arrears.
  const guarantee=Math.min(need,x.guarantee)-floor;
  const downside=Math.max(0,score(x)-backup,guarantee);
  const ambition=upside*b.risk*(b.negotiation+b.business+agreed);
  // A full answer on earlier offers is a reason to continue. An
  // actual refusal or unpaid payroll gives the fallback extra value.
  const shortfall=Math.max(0,need-floor);
  const uncovered=shortfall?shortfall/(shortfall+x.guarantee):0;
  const caution=downside*(1-b.risk)*(1+b.finance)*(declined+uncovered);
  if(ambition<=caution)continue;
  sponsorAction42(w,t,'ask',x.id,ask,true);
  live=sponsors42(w,t);
 }
 const best=live.filter(x=>x.reply!=null).sort((a,b)=>score(b)-score(a))[0];
 if(!best){failed();return}
 sponsorAction42(w,t,'sign',best.id,0,true);
 if(choice&&t.sponsor42?.signed){
  const explanation=keep?'Op jouw advies bleven de voorwaarden van '+choice.name+' staan.':
   'Een ander voorstel bood meer voor de club. Het bestuur hield '+choice.name+' daarom niet apart.';
  modWorldMarket.note(w,t.name+' · '+explanation+' Hoofdsponsor wordt '+best.name+' met '+cash(best.guarantee)+' vast bij inschrijving.');
 }
 if(owner&&t.sponsor42?.signed)modWorldMarket.note(w,t.name+' · Het bestuur koos '+best.name+' als hoofdsponsor. Bij inschrijving ontvangt de club minstens '+modWorldMarket.cash(best.guarantee)+'.');
}
// Same response in a quote and at the turnstile. A sell-out is not evidence
// that the price stopped supporters from coming.
function priceResistance(t,{price,single,capacity,holders}){
 const ref=ref9(t);
 return price>1.3*ref&&single<capacity-holders?Math.min(1.2,(price/ref-1.3)*.65):0;
}
const unsoldDates=(w,t)=>calendar42(w,t).filter(f=>!f.sc&&f.h===t.id&&cover9(f)).length;
function commercial42(w,t,policy){
 const capacity=cap9(t),stand=modWorldFacilities.effective(t,'stand'),retail=modWorldFacilities.effective(t,'commerce');
 const booked=t.commerce9?.year===w.year?t.commerce9:null;
 const q=booked?{...booked,...policy,pass:booked.pass,members:booked.members,money:booked.money,n:booked.n}:
   quote9(w,t,policy?.n??unsoldDates(w,t),policy);
 const match=turnout37(q,capacity,true,1,0,false,demand9(t),ref9(t));
 return Object.keys(sales42).map(activity=>{
  const x=margin37(w,t,{...q,activity},match,stand,retail);
  return {activity,attendance:match.attendance,members:q.members,turnover:q.money,gate:x.net,
   discontent:priceResistance(t,match),premiumPrice:Math.round(q.ticket*(1+(q.premium||0)/100)),dates:q.n,
   net:round9(x.net+x.hospitality+x.revenue-x.cost-x.organisation),expense:x.organisation,
   retail:round9(x.revenue-x.cost),hospitality:x.hospitality};
 });
}
function commercialPolicy42(w,t,q){
 const contract=t.sponsor42?.year===w.year?t.sponsor42.signed:null;
 if(contract){
  q.partner=contract.partner;q.deal=contract.deal;
  q.brand42=contract.name;q.perMatch42=contract.variable;
 }else if(!(human9(w,t)&&t.pricing9?.partner&&t.pricing9.activity==null&&!(t.sponsor42?.year===w.year&&t.sponsor42.open))){
  q.deal=0;q.partner='geen';
 }
 return q;
}
function preview9(w,t){
 const s=t.commerce9;
 return s?.year===w.year?{...s,...(human9(w,t)&&t.pricing9?{shirt:t.pricing9.shirt,scarf:t.pricing9.scarf,ticket:t.pricing9.ticket}:{}),capacity:cap9(t)}:commercialPolicy42(w,t,quote9(w,t,unsoldDates(w,t)));
}
function prices9(w,t,p){
 if(!t||!human9(w,t))return 'Alleen de eigenaar kan de prijzen aanpassen.';
 const active=t.commerce9?.year===w.year;
 if(!p||![0,15,30].includes(p.premium??0)||!['vast','publiek','geen'].includes(p.partner)||!Number.isInteger(p.ask)||p.ask<0||p.ask>100||
   ['ticket','pass','shirt','scarf'].some(k=>!Number.isSafeInteger(p[k])||p[k]<(k==='shirt'?23:k==='scarf'?6:0)||p[k]>100000))
  return 'Vul hele euro’s in. Een shirt kost minimaal € 23 en een sjaal € 6. Het tegenbod ligt tussen 0 en 100%.';
 const {ticket,shirt,scarf,pass,ask,partner,premium=0,activity='normal',risk42}=p;
 if(!Object.hasOwn(sales42,activity)||risk42!=null&&(!Number.isInteger(risk42)||risk42<0||risk42>100))return 'Kies een geldige activiteit en risicoruimte.';
 if(risk42!=null)t.fiscal42={year:w.year,risk:risk42/100};
 if(active)Object.assign(t.commerce9,{ticket,shirt,scarf,premium,activity});
 t.pricing9={ticket,shirt,scarf,premium,activity,...(!active?{pass,ask,partner}:{})};
 return active?'De nieuwe prijzen gelden vanaf het volgende thuisduel.':'Prijzen en beleid opgeslagen. Abonnementen gaan op dag 18 in.';
}
function openSales9(w,t,covered){
 if(t.pending22||w.custom||t.commerce9?.year===w.year)return;
 autoSponsor42(w,t);
 const q=commercialPolicy42(w,t,quote9(w,t,covered.length));
 if(!human9(w,t)){
  const review=commercial42(w,t,q);
  const score=x=>x.net-(x.expense-review[0].expense)*(1-t.board20.risk);
  q.activity=[...review].sort((a,b)=>score(b)-score(a))[0].activity;
 }
 const s=t.commerce9={...q,year:w.year,leaguePrice41:ref9(t),leagueTrade42:0,openingFans:fans9(t),covered,remaining:covered.length,deferred:q.money,played:{},total:0,seats:0,count:0,loose:0,shop:0,cost:0,organisation:0,shirts:0,scarves:0};
 if(t.pricing9)for(const k of ['pass','partner','ask'])delete t.pricing9[k];
 t.cash=round9(t.cash+s.money);t.gateIncome=round9((t.gateIncome||0)+s.money);
 settlePlayers11(w,t);if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
}
const licenceCost42=2;
const licenceDue42=(w,t)=>w.custom||t.licenceYear9===w.year?0:licenceCost42;
function licence9(w,t){
 const fee=licenceDue42(w,t);
 if(!fee)return;
 t.licenceYear9=w.year;
 t.cash=round9(t.cash-fee);flow(t,'licence9',-fee)
}
// The cash ledger is in k€. Accumulate exposure in euro-days and round interest
// just once, at settlement. A preview must not modify a contract or a balance.
const principal10=n=>Math.min(n,Math.round(n*.24)+1);
const charge10=(euroDays,rate,period)=>Math.round(euroDays*rate/period)/1000;
function exposure10(w,t){
 const length=end16(w),day=Math.min(length,Math.max(0,w.day||0));
 const last=t.bank10?.year===w.year?t.bank10:null;
 const principal=t.debt20||0,overdraft=round9(Math.max(0,-t.cash));
 if(!Number.isSafeInteger(principal)||principal<0)throw Error('Ongeldige hoofdsom.');
 if(last?.closed)return {length,year:w.year+1,day:0,borrowed:0,negative:0,principal,overdraft};
 // Old saves had no daily balance history. Honour the existing loan from
 // opening day, but never invent past days in overdraft.
 const days=Math.max(0,day-(last?.day??0));
 const borrowed=(last?.borrowed||0)+Math.round(principal*1000)*days;
 const negative=(last?.negative||0)+(last?Math.round(overdraft*1000)*days:0);
 return {length,year:w.year,day,borrowed,negative,principal,overdraft};
}
function accrue10(w,t){
 if(t.bank10?.year===w.year&&t.bank10.closed)return;
 const {year,day,borrowed,negative}=exposure10(w,t);
 t.bank10={year,day,borrowed,negative};
}
function charges10(w,t){
 const {length,day,borrowed,negative,principal,overdraft}=exposure10(w,t);
 const toGo=length-day;
 const accrued=charge10(borrowed,.055,length);
 const overdraftAccrued=charge10(negative,.04,length);
 const interest=charge10(borrowed+Math.round(principal*1000)*toGo,.055,length);
 const overdraftInterest=charge10(negative+Math.round(overdraft*1000)*toGo,.04,length);
 const due=principal10(principal);
 return {principal,overdraft,due,interest,overdraftInterest,accrued,overdraftAccrued,service:round9(due+interest)};
}
// Assess another year at the existing squad and ground. No assumed player
// sales, cup prizes, promotions or capital calls. Gate receipts are a proxy,
// not an entry. Current-year cash settlements remain in the cash ledger.
function billDue29(w,x){
 return !x.conditional||x.year<=w.year&&w.teams[x.to]?.division<x.base;
}
// The binding date, not the mere existence of a contract, makes a
// transfer invoice immediately payable. Arrears in wages are separate.
function dueNow42(w,t){
 return (w.globe20?.bills||[]).reduce((n,x)=>n+(x.to===t.id&&billDue29(w,x)&&
  (x.year<w.year||x.year===w.year&&(x.day??1)<=w.day)?x.amount:0),0);
}
// An accepted pre-contract changes the next payroll only. The bonus
// has already been paid. There is no transfer balance or signed deposit.
// During registration the player can briefly be in both lists.
function summerWeekly42(w,t,amount=n=>n){
 if(!w.summer42?.length)return 0;
 return modWorldMarket.summers42(w,t).incoming.reduce((sum,x)=>
  t.roster.some(p=>p.id===x.id)?sum:sum+amount(x.weekly),0);
}
function clubAtLevel49(t,d){
 return d==null||d===t.division?t:{...t,division:d};
}
// Underwrite the lost rights after a relegation. A possible promotion
// cannot serve as collateral while the licence hearing is still pending.
function lenderLevel49(w,t){
 const d=sportingLevel49(w,t);
 return d>t.division?clubAtLevel49(t,d):t;
}
// Convert exact contracts to integer cents before adding them. Retain
// genuine sub-cent amounts in old saves. Only the annual bank estimate
// is rounded to thousands, never an employee's wage or a pay invoice.
function bankCents49(n){
 const cents=n*100000,whole=Math.round(cents);
 return whole/100000===n?whole:cents;
}
function coverage10(w,t){
 const future=lenderLevel49(w,t);
 const base=marketIncome(w,future);
 const {income,operating,maintenance}=settlement(w,future,null,1,true);
 const weekly=t.roster.reduce((s,p)=>s+bankCents49(p.loan?
  p.loan.must28?p.loan.agreed17.weekly:0:modWorldMarket.agreement14(w,p)?.from===t.id?0:wage(p)),0)+
  modWorldLoans.onLoan22(w,t).reduce((s,p)=>s+(p.loan.must28?0:bankCents49(wage(p))),0)+
  (t.deposits14?.reduce((s,x)=>s+bankCents49(x.weekly),0)||0)+summerWeekly42(w,t,bankCents49);
 const payroll=Math.round(52*weekly/100000);
 const staff=Math.round(base*(.008+t.manager*.000067));
 const contract=contract11(w,t);
 const coach=modWorldCoachFinance.forthcoming49(w,t)?.pay??contract?.renew22?.pay??contract?.pay??modWorldDeals.managerCost21(w,t);
 const bills=(w.globe20?.bills||[]).reduce((s,x)=>x.to===t.id&&billDue29(w,x)&&x.year<=w.year+1?s+x.amount:s,0);
 const gates=gatePlan41(w,future,false,null,future!==t);
 const expenses=payroll+staff+coach+operating+maintenance+licenceCost42+modWorldFacilities.committed(w,t,true);
 const reserve=(t.commerce9?.deferred||0)+unpaid11(t)+bills+changeDue49(w,t)+signingDue49(w,t);
 const liquid=Math.max(0,t.cash-reserve);
 // A lender recognises the contractual minimum only. Neither an unaccepted
 // sponsor proposal nor attendance bonuses qualify as debt service cover.
 const surplus=income+gates+guaranteedSponsor11(w,t)-expenses;
 const room=surplus+Math.max(0,t.cash)-reserve;
 return {base,expenses,liquid,room,surplus,reserve};
}
function offer10(w,t){
 const refuse=reason=>({limit:0,reason});
 if(!t||w.custom||t.pending22||t.insolvent22||t.withdrawn22===w.year)return refuse('Geen actieve inschrijving.');
 if(t.debt20)return refuse('Er loopt al een lening.');
 if(modWorldLicence.restricted49(t,w.year))return refuse('De club staat onder financieel toezicht.');
 if(w.finished||t.bank10?.year===w.year&&t.bank10.closed)return refuse('De jaarafsluiting is begonnen.');
 const {base,room,expenses,reserve}=coverage10(w,t);
 // Debt service in the first full year is the largest instalment.
 // A narrow surplus can be the difference of two very large sums.
 // Allow only their floating-point drift at an exact euro boundary.
 const drift=Number.EPSILON*(expenses+reserve+Math.max(0,t.cash)+Math.abs(room));
 const available=Math.floor((room+drift)*1000)/1000;
 let low=0,high=Math.floor(base*.2);
 while(low<high){
  const n=Math.ceil((low+high)/2);
  if(round9(principal10(n)+n*.055)<=available)low=n;else high=n-1;
 }
 return low?{limit:low,reason:''}:refuse('Onvoldoende ruimte voor rente en aflossing na lonen en vaste lasten.');
}
function debt10(w,t){
 const data=charges10(w,t),schedule=[];
 const first=t.bank10?.year===w.year&&t.bank10.closed?w.year+1:w.year;
 let opening=data.principal;
 for(let year=first;opening>0||year===first&&data.interest>0;year++){
  const due=principal10(opening),closing=opening-due;
  schedule.push({year,opening,interest:year===first?data.interest:charge10(opening*1000,.055,1),due,closing});
  opening=closing;
 }
 return {...data,...offer10(w,t),schedule};
}
function credit9(w,t){return offer10(w,t).limit}
// Take the old balance up to the draw date before changing either debt
// or cash. A non-binding estimate mirrors the order of the two payrolls,
// but may never pay a coach or amend a shared settlement offer.
function drawLoan44(w,t,n,preview){
 if(preview)t.flows={...t.flows};
 accrue10(w,t);
 t.debt20=n;
 if(preview)t.cash+=n;
 else modWorldDeals.post20(t,'principal20',n);
 t.cash=round9(t.cash);
 settlePlayers11(w,t);
 if(!preview){
  if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
  modWorldLicence.recheck44(w,t);
 }else if(t.salaryDue22){
  t.unpaid22=t.unpaid22.map(x=>{
   const bill={...x};
   if(bill.settlement34&&!modWorldCoachFinance.expired(w,bill.settlement34))return bill;
   delete bill.settlement34;
   const paid=Math.min(bill.amount,Math.max(0,Math.floor(t.cash*1000+1e-7)/1000));
   t.cash=round9(t.cash-paid);
   bill.amount=round9(bill.amount-paid);
   return bill;
  }).filter(x=>x.amount>0);
  t.salaryDue22=round9(t.unpaid22.reduce((s,x)=>s+x.amount,0));
 }
}
// Compare both registration outcomes with the loan already drawn and
// arrears paid. A thin squad can still recruit, borrow or recover in time.
// Only an essential facility which cannot be delivered by the cut-off
// makes the no-entry budget binding. No private health or bid data here.
function loanEntry49(w,t){
 const K=modWorldCompetitions,G=modWorldFacilities,R=modWorldRecruitment;
 if(t.pending22||t.insolvent22||t.outside42||!K.registrationPeriod30(w,t.country))return;
 const day=K.cupDays[0]-1;
 const missing=['stand','training','medical'].filter(k=>{
  if(!t.absent9?.includes(k))return false;
  const job=G.job(t,k);
  const due=job?.finish==null?job?.due:job.finish-epoch16(w)/86400000;
  return !(due<=day);
 });
 // Use the signed squad at the deadline, including agreed departures,
 // returns from loan and incoming rights. A bid is not a signature.
 const gap=Math.max(0,5-R.entryGroup43(w,t,0).length);
 if(!gap&&!missing.length)return;
 const blocked=missing.some(k=>w.day+G.buildingWork42(t,k).days>day);
 // The registration calculation replaces the applicant by identity.
 // Keep the offer copy throughout, including the first debt payment.
 const local={...w,teams:{...w.teams,[t.id]:t}},q=K.registrationBudget43(local,t);
 if(!q||q.later)return;
 return {prudent:q.absent.prudent29,entry49:{year:w.year,aug16:!!w.aug16,day,remaining:day-w.day,gap,missing,blocked,
  liquid:t.cash,entered:q.entered.closing,absent:q.absent.closing}};
}
// A credit line is only an indication. The actual amount must clear
// matured invoices and finance the whole term, even when applied for
// by an owner or as part of a restructuring under supervision.
function bankReview44(w,t,term,forecast=budgetForecast(w,t)){
 const plan=commitment42(w,t,null,{},forecast,term-1),{rows}=plan;
 const low=Math.min(...rows.map(x=>x.cash));
 const bills=w.globe20?.bills||[],incoming=bills.some(x=>x.from===t.id&&!x.estate22);
 // A receivable is counted once up to each date. It never becomes a
 // repeated annual inflow. No reuse after the application has returned.
 const last=incoming?Math.max(...bills.filter(x=>x.from===t.id).map(x=>x.year)):0;
 let finalClaims;
 function claims(year,day){
  if(!incoming)return 0;
  if(year>last)return finalClaims??=modWorldLicence.liquidClaims43(w,last,end16(seasonAt49(w,last)),true).get(t.id)||0;
  return modWorldLicence.liquidClaims43(w,year,day,true).get(t.id)||0;
 }
 const invoice=bills.some(x=>x.to===t.id&&billDue29(w,x)&&((x.day??1)>1||x.year===w.year&&w.day<1))||
  t.roster.some(p=>p.loan?.must28);
 const future=lenderLevel49(w,t);
 const calendar=invoice?paymentCalendar43(w,t,null,{},plan,null,future):null;
 const due=dueNow42(w,t);
 // An unexpired settlement proposal is not an immediate debit.
 const wages=(t.playerDue11||0)+(t.unpaid22||[]).reduce((n,x)=>n+
   (x.settlement34&&!modWorldCoachFinance.expired(w,x.settlement34)?0:x.amount),0);
 let refusal=null;
 const check=(year,day,balance)=>{
  const cash=round9(balance+claims(year,day));
  if(!refusal&&cash<0)refusal={year,day,cash};
 };
 if(due||wages)check(w.year,w.day,t.cash-wages-due);
 // A small loan may leave a red balance. It must still be possible
 // to meet the next payroll, including earlier settlement offers
 // that lapse before that payment. Receipts already reduce next.
 const early=earlyNeed44(w,t,forecast);
 if(early.first>0)check(w.year,w.day,-early.first);
 const shortage=early.next>0&&early.pay.day!=null?{year:w.year,day:early.pay.day,cash:-early.next}:null;
 // Ordinary league sales are a projection. Eliminate hypothetical
 // transfers, bonuses, promotion, new equity and unsigned sponsorship.
 const variable=variableSponsor45(w,t);
 const unsettled=bills.reduce((n,x)=>n+(x.from===t.id&&x.year===w.year&&billDue29(w,x)?x.amount:0),0);
 let cash=round9(forecast.prudent29-unsettled-variable+
  gatePlan41(w,t,true)+plan.outlook.entry);
 const trial=loanEntry49(w,t),entry49=trial?.entry49;
 // Apply the same claim test to the lower budget. Never add incoming
 // instalments already present in the scenario to its own closing cash.
 if(entry49?.blocked)cash=Math.min(cash,round9(trial.prudent-unsettled));
 const cost=settlement(w,future,null,1,true),annual=cost.income+gatePlan41(w,future,false,null,future!==t);
 let bankLow=Infinity;
 for(const [i,row] of rows.entries()){
  const opening=i?cash-rows[i-1].cash:0;
  if(i===1&&signingDue49(w,t))check(row.year,0,cash-signingDue49(w,t));
  if(i)check(row.year,1,row.dayOne44+opening);
  // A bill on day 25 may fall before the season's receipts. Only test
  // transfer dates here. The calendar also contains licence settlement
  // and pending proposals. Their dates cannot become new credit gates
  // just because another year contains a transfer invoice.
  if(calendar)for(const e of calendar[i].events)
   if(e.transfer44&&e.kind==='invoice'&&(!i||e.day>1))check(row.year,e.day,e.cash+opening);
  if(i){
   // A starter who leaves may be replaced by a reserve. Price only
   // uncovered positions at the prevailing wage for the outgoing role.
   const income=annual+(i>1?cost.ceded44+tvRoll44(w,future,i):0);
   cash=round9(cash+income-row.payroll-row.fixed-row.instalments-row.cover.starters);
  }
  cash=Math.min(cash,row.cash);
  const end=end16(seasonAt49(w,row.year));
  bankLow=Math.min(bankLow,round9(cash+claims(row.year,end)));
  check(row.year,end,cash);
 }
 if(shortage&&(!refusal||refusal.year>w.year||refusal.day>shortage.day))refusal=shortage;
 const reason=refusal?(entry49?.blocked?'De basisvoorzieningen zijn niet tijdig klaar. ':'')+'Geen dekking op '+fullDay49(w,refusal.year,refusal.day)+
  '. Geraamd tekort '+modWorldMarket.cash(-refusal.cash)+'.':'';
 return {...(entry49?{entry49}:{}),closing:rows[0].cash,dayOne:rows[1].dayOne44,next:rows[1].cash,low,bankLow,peak44:early.peak44,peakDay44:early.peakDay44,refusal,reason,serviceable:!refusal};
}
function loanQuote44(w,t,n){
 const {limit,reason}=offer10(w,t);
 if(!Number.isSafeInteger(n)||n<=0||n>limit)
  return {ok:false,limit,reason:reason||'Krediet niet beschikbaar voor dit bedrag.'};
 if((t.salaryDue22||0)!==round9((t.unpaid22||[]).reduce((s,x)=>s+x.amount,0)))
  return {ok:false,limit,reason:'Controleer de openstaande loonposten.'};
 const copy={...t};
 drawLoan44(w,copy,n,true);
 const {interest,due,schedule,accrued}=debt10(w,copy),term=schedule.length;
 const totalInterest=round9(schedule.reduce((s,x)=>s+x.interest,0));
 // commitment42 already pays this year's service in the closing forecast
 // and takes each later instalment from the declining balance just once.
 // The applicant must see the actual cash left after the immediate
 // payroll, and the interest already owed before requesting this loan.
 return {ok:true,amount:n,limit,interest,due,term,totalInterest,schedule,afterDraw49:copy.cash,accrued49:accrued,
  ...bankReview44(w,copy,term)};
}
function takeLoan44(w,t,n,ai=false){
 if(!t||w.teams[t.id]!==t||!!ai===human9(w,t)||ai&&t.policy21)return false;
 const quote=loanQuote44(w,t,n);
 if(!quote.ok||!quote.serviceable)return false;
 drawLoan44(w,t,n,false);
 return true;
}
function borrow9(w,t,n){
 let ok=false;
 if(t&&w.teams[t.id]===t)ok=takeLoan44(w,t,n);
 else if(t&&human9(w,t)&&loanQuote44(w,t,n).serviceable){
  drawLoan44(w,t,n,true);
  ok=true;
 }
 return ok?'Lening ontvangen. De eerste aflossing volgt aan het eind van dit seizoen.':'Krediet niet beschikbaar voor dit bedrag.';
}
// A quote and a provisional staffing plan must start with the same cash
// after arrears. No creditor is actually paid until the board agrees.
function agreementTrial49(w,t,amount,salary,held){
 const copy={...t,bank10:t.bank10&&{...t.bank10}};
 accrue10(w,copy);
 copy.debt20=amount;copy.cash=round9(t.cash+amount-salary);copy.salaryDue22=held;copy.playerDue11=0;
 copy.unpaid22=held?t.unpaid22.filter(x=>x.settlement34&&!modWorldCoachFinance.expired(w,x.settlement34)):[];
 return copy;
}
// Convert a matured shortfall into one amortising bank loan. Restricted to
// the uncovered amount in whole bank units. No new principal can be drawn
// against an outstanding loan, or to service a loan paid off this season.
// The supervision module handles board authority and records the decision.
function agree11(w,t,confirm=false){
 const reject=reason=>({ok:false,reason});
 if(!t||w.custom||t.insolvent22||t.pending22||t.withdrawn22===w.year)return reject('Alleen voor actieve clubs met een inschrijving.');
 if(w.finished||closed11(w,t)||w.day>=end16(w))return reject('De jaarafsluiting is begonnen.');
 if(t.debt20)return reject('Eerst de lopende lening aflossen. Samenvoegen is niet toegestaan.');
 if(t.arrangement11?.year===w.year||t.bank10?.year===w.year&&t.bank10.borrowed||t.flows?.principal20<0)
  return reject('Dit seizoen is al krediet gebruikt. De bank financiert geen aflossingen.');
 const held=modWorldCoachFinance.held45(w,t);
 const salary=round9(unpaid11(t)-held),overdraft=round9(Math.max(0,-t.cash));
 const amount=Math.ceil(round9(salary-t.cash));
 if(amount<=0)return reject('Er is geen ongedekte roodstand of loonachterstand.');
 if((t.salaryDue22||0)!==round9((t.unpaid22||[]).reduce((s,x)=>s+x.amount,0)))return reject('Controleer de openstaande loonposten.');
 const {base,reserve,surplus}=coverage10(w,t);
 if(!Number.isSafeInteger(amount)||amount>Math.floor(base*.2))return reject('Het tekort is groter dan de kredietruimte op basis van vaste inkomsten.');
 // A conditional sale or a future prize cannot guarantee the next payments.
 // The salary being discharged now must not also encumber the next season.
 const full=round9(principal10(amount)+amount*.055);
 if(full>round9(surplus-reserve+salary))return reject('Ook na omzetting blijft er te weinig ruimte voor een volledig jaar rente en aflossing.');
 const copy=agreementTrial49(w,t,amount,salary,held);
 const {interest,due,overdraftInterest,schedule}=debt10(w,copy);
 const forecast=budgetForecast(w,copy);
 const incoming=(w.globe20?.bills||[]).reduce((s,b)=>b.from===t.id&&b.year===w.year&&(!b.conditional||w.teams[b.to]?.division<b.base)?s+b.amount:s,0);
 const variable=variableSponsor45(w,t);
 if(!forecast||round9(forecast.prudent29-incoming-variable)<0)
  return reject('Zonder extra ontvangsten kan de club de eerste termijn bij de jaarafsluiting niet betalen.');
 const year=w.year,term=schedule.length,totalInterest=round9(schedule.reduce((s,x)=>s+x.interest,0));
 const review=bankReview44(w,copy,term,forecast);
 if(!review.serviceable)return reject(review.reason);
 if(confirm===true){
  accrue10(w,t);
  t.debt20=amount;modWorldDeals.post20(t,'principal20',amount);t.cash=round9(t.cash);
  settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t);
  t.arrangement11={year,day:w.day,amount,salary,overdraft};
 }
 return {ok:true,reason:'',amount,salary,overdraft,year,interest,due,overdraftInterest,term,totalInterest,
  ...(review.entry49?{entry49:review.entry49}:{})};
}
// This is the club's conditional scenario, never collateral for the bank.
// Simulate at most the next published pay date, after existing wages.
// A sponsor not yet signed, a hoped-for sale and future attendance pay
// nothing here. Keep the original coach, ledger and payment record intact.
function registrationView49(w,t,quote,afterPay){
 const d=modWorldDeals,held=modWorldCoachFinance.held45(w,t);
 if(!quote.ok||!quote.entry49||held)return;
 const club=agreementTrial49(w,t,quote.amount,quote.salary,held);
 if(club.cash<dueNow42(w,t)||club.cash<0)return;
 const view={...w,teams:{...w.teams,[t.id]:club}};
 // At this hearing a fully funded balance releases a temporary ban.
 // The applied decision still passes through supervise11 on the real day.
 club.watch11=null;
 club.flows={...t.flows};
 if(!afterPay)return view;
 const pay=shortTerm42(view,club);
 if(!pay.day||pay.day<=w.day||pay.day+1>=quote.entry49.day||pay.licence)return;
 const portion=d.portion11(view,pay.day);
 const fixed=accruedIncome42(view,club,portion);
 const extra=Math.max(0,round9(fixed-paidIncome11(view,club)));
 view.day=pay.day;
 club.cash=round9(club.cash+extra-pay.total);
 if(extra)club.flows.fixed11=fixed;
 settleSponsor11(view,club,portion);
 if(club.cash<dueNow42(view,club))return;
 club.flows.playerCost11=round9((club.flows.playerCost11||0)+pay.players);
 if(pay.coach){
  const c=contract11(w,t);
  const paid=round9((c.paidYear===w.year?c.paid||0:0)+pay.coach);
  const contract={...c,paid,paidYear:w.year};
  if(c===w.private21?.contract)view.private21={...w.private21,contract};
  else club.boss20={...t.boss20,deal21:contract};
  club.flows.coachPaid11=round9((club.flows.coachPaid11||0)+pay.coach);
 }
 return view;
}
function financeYear10(w,t){
 if(t.bank10?.year===w.year&&t.bank10.closed)return;
 const {service,interest,due,principal}=charges10(w,t);
 t.bank10={year:w.year,closed:true};
 const board=t.board20,autonomous=!t.policy21&&!human9(w,t);
 // A repayment is no new expense. Interest is due even when the owner
 // cleared the principal in full before the closing date.
 if(service){
  modWorldDeals.post20(t,'finance20',-interest);
  modWorldDeals.post20(t,'principal20',-due);
  t.debt20=principal-due;
 }
 if(!autonomous)return;
 if(t.debt20&&t.cash>0&&!unpaid11(t)){
  const {expenses,liquid}=coverage10(w,t);
  // A more cautious treasury keeps a larger working-capital reserve.
  const available=Math.floor(liquid-expenses*(1-.5*board.debt));
  if(available>0){
   const extra=Math.min(available,t.debt20);
   modWorldDeals.post20(t,'principal20',-extra);t.debt20-=extra;
   if(t.ledger)t.ledger.extraRepayment10=extra;
  }
 }
 // No new credit after books close. Both roles can apply during
 // the open calendar, with the same due dates and underwriting.
}
// Delayed purchases stay in the transfer book until registration.
// processForward14 removes the agreement before issuing its one invoice.
// No income for the seller or deduction from the buyer's escrow is due yet.
function promisedPromotion42(w,t){
 if(!w.forward14?.length)return 0;
 return modWorldMarket.commitments14(w,t).incoming.reduce((sum,x)=>sum+(x.options20?.extra||0),0);
}
function balance9(w,t){
 let due=0,claim=0,optional=promisedPromotion42(w,t);
 for(const x of w.globe20?.bills||[]){
  if(!billDue29(w,x)){if(x.conditional&&x.year>w.year&&x.to===t.id)optional+=x.amount;continue}
  if(x.to===t.id)due+=x.amount;
  if(x.from===t.id&&!x.estate22)claim+=x.amount
 }
 for(const p of t.roster){
  const l=p.loan;
  if(l?.must28)due+=modWorldLoans.due42(l);
  else if(l?.purchase42){
   if(missedPurchase45(w,p,t))claim+=l.purchase42.advance||0;
   else optional+=modWorldLoans.due42(l);
  }
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  const l=p.loan;
  if(l.must28)claim+=l.option-(l.purchase42?.advance||0);
  else if(l.purchase42?.advance){
   if(missedPurchase45(w,p))due+=l.purchase42.advance;
   else optional+=l.purchase42.advance;
  }
 }
 const ground=modWorldFacilities;
 let buildings=0;
 for(const k of Object.keys(ground.buildings)){
  if(t.absent9?.includes(k))continue;
  const n=ground.upgrades(t,k);
  buildings+=(t.site37?.[k]?.book??ground.capital(k,n))+ground.baseValue(k);
 }
 for(const b of ground.jobs(t))buildings+=b.cost??ground.baseValue(b.kind);
 const deferred=t.commerce9?.deferred||0,debt=t.debt20||0,salaryDue=t.salaryDue22||0,playerDue=t.playerDue11||0;
 // Restricted deposits are still the buyer's asset until the move is completed.
 const depot14=Math.max(0,-(t.flows?.depot14||0));
 const mediaAdvance44=unearned44(w,t);
 const assets=round9(Math.max(0,t.cash)+buildings+claim+depot14),owed=round9(due+mediaAdvance44+deferred+debt+salaryDue+playerDue+Math.max(0,-t.cash));
 return {buildings,due,claim,depot14,optional,deferred,mediaAdvance44,debt,salaryDue,playerDue,assets,owed,equity:round9(assets-owed)};
}

function snapshot9(w,t){
 const v=balance9(w,t),start=t.start9;
 const closing=v.equity,cash=t.cash;
 const flow=t.flows||{};
 const funding=(flow.ownerCapital21||0)+(t.media44?.year===w.year?0:flow.investor||0)+(flow.takeover20||0)+(flow.dividend21||0);
 const profit=start==null?null:round9(closing-start-funding);
 return {cash,closing,opening:start,funding,profit,...v};
}
function observe9(w){
 if(w.custom||w.day%28)return;
 for(const t of Object.values(w.teams)){
  if(w.day===0||!t.period9||t.period9.year!==w.year)t.period9={year:w.year,balances:[]};
  const v=snapshot9(w,t);
  t.period9.balances[Math.floor(w.day/28)]=[w.day,v.cash,v.closing,v.profit]
 }
}
// Accrue the actual contract cost from the start of this season to the
// accounting date. An amount already booked remains payable even when a
// player moves or the next season starts. Only cash payments clear it.
function accruePlayers11(w,t,portion){
 const next=playerCost11(w,t,portion).payroll,prior=t.flows?.playerCost11||0;
 if(next>prior){
  (t.flows??={}).playerCost11=next;
  t.playerDue11=round9((t.playerDue11||0)+next-prior);
 }
}
function settlePlayers11(w,t){
 if(t.insolvent22||!t.playerDue11||t.cash<=0)return;
 const payment=Math.min(t.playerDue11,Math.floor(t.cash*1000+1e-7)/1000);
 if(!payment)return;
 t.cash=round9(t.cash-payment);
 t.playerDue11=round9(t.playerDue11-payment);
 const flows=t.flows??={};
 flows.playerPaid11=round9((flows.playerPaid11||0)+payment);
}
// Rentable rooms in the stadium. Annual let, net of services paid by
// the operator. Capacity is floor area, not demand. A club with no
// tenants or without commercial rights earns nothing. Never a gate.
function roomRate44(w,t,plan={}){
 const G=modWorldFacilities,g=t.site37;
 if(!g||w.custom||t.insolvent22||t.outside42||
    (plan.moved??!!g.right42)||t.absent9?.includes('stand'))return 0;
 const stand=plan.stand??G.effective(t,'stand'),commerce=plan.commerce??G.effective(t,'commerce');
 const seats=plan.seats??G.seats(t);
 if(!commerce||!stand)return 0;
 const fans=fans9(t),reach=plan.support??t.support20??50;
 const market=modCoreRandom.hash([w.seed,w.year,t.id,'zaalhuur'].join('/'))/4294967296;
 // Local organisations rent rooms and hospitality space during the week.
 // Annual tenant demand varies independently of results on the pitch.
 const offered=seats*(.065+.012*stand);
 const sought=fans*(.09+.012*commerce)*(.5+reach/100)*(.35+market);
 const area=Math.floor(Math.min(offered,sought));
 const rent=60+4*stand+3*commerce;
 return round9(Math.max(0,area*rent-1800)/1000);
}
// One outdoor training pitch, never the stands or the hospitality rooms.
// The basic replacement pitch is for the club's own use only. Work on
// the surface, a move or a sale ends the assignment for that school year.
function schoolYear44(w,t){
 const G=modWorldFacilities,g=t.site37;
 const sound=Math.max(0,Math.min(1,G.state(t,'training')/100));
 const available=!t.insolvent22&&!t.outside42&&!g.right42&&G.level(t,'training')>1&&
  g.training.book>0&&!G.job(t,'training');
 // Five four-hour daytime windows, less senior practice (90 minutes
 // each weekday) and two 90-minute academy sessions. Poor turf needs
 // resting time. School holidays leave forty teaching weeks.
 const free=5*(4-1.5)-(G.level(t,'academy')?3:0);
 const capacity=available?Math.floor(40*free*sound):0;
 // Annual municipal tender. Local groups request one lesson per week
 // and have a maximum hourly budget. The club prices its own surface.
 // Half an hour of supervision at €24/h plus cleaning and utilities.
 const local=key=>modCoreRandom.hash([w.seed,w.year,t.id,key].join('/'))/4294967296;
 const demand=40*Math.floor(13*local('schoolsport'));
 const ceiling=25+Math.floor(40*local('veldbudget'));
 const rate=28+Math.round(3*G.effective(t,'training')),cost=16+Math.round(10*(1-sound));
 const hours=rate<=ceiling&&rate>cost?40*Math.floor(Math.min(demand,capacity)/40):0;
 return {year:w.year,start:0,end:1,capacity,demand,hours,rate,cost};
}
// Whole hours supplied to date, spread over the game's compressed year.
// No advance or cancellation indemnity. The city pays the agreed rate
// per delivered hour and the operator retains its costs at source.
function fieldHours44(f,portion){
 return Math.floor(f.hours*Math.max(0,Math.min(portion,f.end)-f.start)+1e-8);
}
function fieldUse44(w,t,portion=1){
 const f=t.site37?.field44;
 if(f?.year!==w.year)return null;
 const used=fieldHours44(f,portion);
 return {...f,used,gross:used*f.rate/1000,outlay:used*f.cost/1000,net:used*(f.rate-f.cost)/1000};
}
function venueRate42(w,t,plan={}){
 const rooms=roomRate44(w,t,plan),f=t.site37?.field44;
 // A tender for the current school year confers no future right. Keep
 // it out of reconstructed opening accounts, credit limits and budgets
 // for later seasons. A new owner cannot sell the old year's hours.
 if(plan.annual||plan.moved||t.site37?.right42||f?.year!==w.year||f.end<1||
    w.custom||t.insolvent22||t.outside42)return rooms;
 return round9(rooms+fieldHours44(f,1)*(f.rate-f.cost)/1000);
}
// An annual lease survives changes of coach and prices. On relocation
// only the already earned share stays with the selling club.
function roomIncome44(w,t,portion){
 const lease=t.site37?.letting42;
 // Earlier leases were contingent on registration. Honour their
 // original terms through closing, also when a pending club returns.
 if(lease?.year!==w.year||t.pending22&&!lease.independent44)return 0;
 return lease.rate*Math.max(0,Math.min(portion,lease.end)-lease.start);
}
function venueIncome42(w,t,portion=1){
 const f=t.site37?.field44;
 return roomIncome44(w,t,portion)+(f?.year===w.year?fieldHours44(f,portion)*(f.rate-f.cost)/1000:0);
}
// Legacy awards only. Honour the already signed ceiling through closing,
// on the actual wage earned before and after a transfer or a loan.
function payrollShare42(w,t,portion=1,payroll){
 const s=t.site37?.desk42;
 if(!s?.payLimit||s.year!==w.year||!s.eligible||!s.confirmed||t.pending22||t.division!==4||
    t.insolvent22||portion<=0)return 0;
 const wages=payroll??playerCost11(w,t,portion).payroll;
 const share=Math.max(0,1-s.dates/7)*.5;
 return Math.floor(Math.max(0,Math.min(s.payLimit*portion,wages*share))*1000+1e-7)/1000;
}
function accruedIncome42(w,t,portion,fixed=fixedIncome11(w,t)){
 return round9(fixed*portion+venueIncome42(w,t,portion)+payrollShare42(w,t,portion));
}
// The association hires one shared supporter desk out of licence dues.
// The final allocation uses only collected fees and registered entrants.
// Closing a club or declining an allocation never increases another
// club's allowance during the season.
function groundYear42(w,confirmed=false){
 if(w.custom)return;
 const countries=new Map(),clubs=Object.values(w.teams);
 for(const t of clubs){
  if(!countries.has(t.country))countries.set(t.country,{fees:0,count:0});
  const c=countries.get(t.country);
  c.fees+=confirmed?Math.min(licenceCost42,Math.max(0,-(t.flows?.licence9||0))):licenceCost42;
  if(!t.pending22&&!t.insolvent22&&t.division===4)c.count++;
 }
 for(const t of clubs){
  const g=t.site37;
  if(!g)continue;
  const c=countries.get(t.country);
  if(!confirmed&&w.day===0&&g.field44?.year!==w.year)g.field44=schoolYear44(w,t);
  if(!confirmed||g.letting42?.year!==w.year||g.letting42.pending&&!g.letting42.independent44&&!t.pending22){
   const start=confirmed?modWorldDeals.portion11(w):0;
   g.letting42={year:w.year,rate:roomRate44(w,t),start,end:1,pending:!!t.pending22,independent44:true};
  }
  if(g.desk42?.year===w.year&&g.desk42.confirmed&&(confirmed||g.desk42.payLimit))continue;
  const desk=g.desk42={year:w.year,limit:Math.floor(c.fees*1000/Math.max(1,c.count))/1000,
   dates:Math.max(0,c.count-1),eligible:!t.pending22&&!t.insolvent22&&t.division===4,confirmed};
  if(!confirmed||!desk.eligible)continue;
  // The federation contracts for actual shared services only. Unused
  // dues and retained rights never pay a club's wages or become cash.
  const quote=settlement(w,t);
  desk.invoices=quote.relief42;
  // Only rights left after buying the current operating services can
  // be spent on a ground contract. The original ground must be owned.
  // Limit it to standard conservation at economy rates for occupied
  // capacity. Extra works, rent and neglect are the club's own bill.
  if(!g.right42&&g.stand?.base>0&&desk.dates<7){
   const retained=rights41(w,t).retained||0;
   const admin=Math.min(desk.limit,quote.services30,Math.max(0,quote.operating+quote.relief42));
   const unused=Math.max(0,retained-Math.max(0,quote.operating+quote.relief42-admin));
   const demand=Math.min(1,fans9(t)/modWorldFacilities.seats(t));
   // The old operator's minimum service contract can outlive a
   // buyback and be cancelled later. It is not ground conservation.
   const basic=modWorldFacilities.upkeep42(-1,g.stand.base,100);
   const rate=Math.floor(1000*Math.min(basic*demand,unused*(1-desk.dates/7)))/1000;
   if(rate>0)desk.care46={rate,start:modWorldDeals.portion11(w),end:1};
  }
  desk.payLimit=0;
 }
}
function groundCare46(w,t,portion=1){
 const d=t.site37?.desk42,c=d?.care46;
 if(!c||!d.eligible||!d.confirmed||d.payLimit!==0||d.year!==w.year||t.pending22||w.custom)return 0;
 return round9(c.rate*Math.max(0,Math.min(c.end,portion)-c.start));
}
function sharedDesk42(w,t,division,services,cost,annual,retained,portion){
 if(division!==4||t.pending22||t.insolvent22||w.custom||!portion||!(cost>0))return 0;
 const desk=t.site37?.desk42;
 const known=desk?.year===w.year;
 if(!annual&&(!known||!desk.eligible||!desk.confirmed&&w.day>=18))return 0;
 const dates=known?desk.dates:1;
 // Before the first calendar a complete country has 34 licence holders
 // and two waiting places. Forecast only, never a cash payment.
 const limit=known?desk.limit:licenceCost42*34/2;
 const share=Math.max(0,1-dates/7);
 // The service portion of the national rights cannot be sold a second
 // time as TV income. It can only be used against actual operating
 // invoices, after the shared desk. There is no cheque for unused cover.
 const admin=Math.min(limit,services,Math.max(0,cost/portion));
 const operations=Math.min(retained,Math.max(0,cost/portion-admin));
 const allowed=Math.floor((admin+operations)*share*portion*1000)/1000;
 return known&&!annual&&desk.invoices!=null?Math.min(allowed,round9(desk.invoices*portion)):allowed;
}
// Fixed revenue and wages both accrue by elapsed pay weeks. Cumulative
// amounts catch up pre-upgrade saves, and make repeat calls idempotent.
function month11(w,portion){
 if(w.custom||!Number.isFinite(portion)||portion<=0||portion>modWorldDeals.portion11(w))return;
 for(const t of Object.values(w.teams)){
  if(t.insolvent22||t.withdrawn22===w.year||closed11(w,t))continue;
  if(t.bank10?.year!==w.year||t.bank10.day!==w.day)accrue10(w,t);
  const earned=accruedIncome42(w,t,portion);
  const part=round9(earned-paidIncome11(w,t));
  if(part>0){
   t.cash=round9(t.cash+part);
   (t.flows??={}).fixed11=earned;
   const aid=payrollShare42(w,t,portion);
   if(aid)t.flows.wageCovered42=aid;
  }
  settleSponsor11(w,t,portion);
  accruePlayers11(w,t,portion);
  settlePlayers11(w,t);
  if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
 }
}
// A private call on capital can bridge a real temporary shortfall or
// co-finance an approved project. A member association has no such owner.
// Only money already in the local shareholders' account is available.
function privateRoom42(w,t){
 const cash=w.owner21?.investors34?.[t.id]||0;
 if(cash<1||w.teams[t.id]!==t||t.insolvent22||t.policy21||t.owner20==='Ledenvereniging'||
    (w.owner21?.portfolio?.[t.id]?.pct||0)>=50||!t.board20||w.finished||w.custom)return 0;
 const share=1-((w.owner21?.portfolio?.[t.id]?.pct||0)+(w.owner21?.fund49?.[t.id]?.pct||0))/100;
 if(share<=.5)return 0;
 const b=t.board20;
 // Minority shareholders share in the upside without contributing.
 return Math.floor(cash*share*(b.investment+b.risk+b.patience)/3);
}
function bridge42(w,t){
 const gap=Math.ceil(round9(modWorldCoachFinance.arrears45(w,t)+dueNow42(w,t)-t.cash));
 if(gap<=0||t.bridge42?.year===w.year&&t.bridge42.day===w.day)return false;
 if(!modWorldCoachFinance.arrears45(w,t)&&!dueNow42(w,t)&&bridgeLine44(w,t).backed)return false;
 const limit=privateRoom42(w,t);
 if(!limit)return false;
 const v=modWorldDeals.ownerValue21(w,t),b=t.board20;
 // Putting more at stake is credible if the equity at risk justifies
 // the cost of restoring solvency. Repeat annual losses reduce the case.
 const risk=gap+v.shortfall*(1+(t.licence?.years||0));
 const stake=v.value*(b.risk+b.tradition+b.investment)/3;
 if(risk>stake||gap>limit||!modWorldDeals.invest42(w,t,gap,true))return false;
 t.bridge42={year:w.year,day:w.day,amount:gap};
 modWorldDeals.news20(w,'Bestuur',t.name+' · aandeelhouders storten '+modWorldMarket.cash(gap)+' uit eigen middelen voor opeisbare verplichtingen.',t.id);
 return true;
}
// An investment purchases a share of one future season's fixed domestic
// media receipts. No recourse to the club, wages, stadium or new entity.
// A fund is domiciled where its shareholders actually put money aside.
// All parties see the same terms, including the cost if the club rises.
function mediaCut44(w,t,amount,year=w.year){
 const a=t.media44;
 return a?.status==='signed'&&a.year+1===year?tvShare44(amount,a.pct):0;
}
function unearned44(w,t){
 const a=t.media44;
 if(a?.status!=='signed')return 0;
 return a.year===w.year?a.advance:a.year+1===w.year?round9(a.advance*(1-modWorldDeals.portion11(w))):0;
}
function mediaRates44(w,t){
 const rate=d=>{const x=rights41(w,t,d,true);return Math.max(0,grossFixed44(w,{...t,pending22:false},d,x,true))};
 const base=rate(t.division);
 return {base,lower:t.division===4?base:rate(t.division+1),higher:!t.division?base:rate(t.division-1)};
}
function earlyNeed44(w,t,budget){
 const heldAt=day=>modWorldCoachFinance.held45(w,t,day);
 const held=heldAt(w.day);
 const due=round9(unpaid11(t)-held+dueNow42(w,t));
 const q=bridgeLine44(w,t,budget);
 const pay=shortTerm42(w,t);
 // A delayed receipt cannot discharge an overdue invoice. Conversely a
 // covered overdraft does not itself justify selling next year's rights.
 // The bank will not lend against provisional registration rights, but
 // month11 actually pays the elapsed fraction just before payroll. The
 // board may count it for wages once. It is not credit for a transfer.
 const portionNow=modWorldDeals.portion11(w);
 const today=q.today44==null?0:Math.max(0,round9(signedPayroll43(w,t,w.day,portionNow)-(t.flows?.playerCost11||0)))+
  (contract11(w,t)?.club===t.id?modWorldDeals.dueSalary10(w,contract11(w,t),portionNow):0);
 const receipts=part=>Math.max(0,accruedIncome42(w,t,part)-paidIncome11(w,t))+
  (t.commerce9?.year===w.year?Math.max(0,round9(guaranteedSponsor11(w,t)*part)-paidSponsor11(w,t)):0);
 const nextPay=pay.day==null?0:receipts(modWorldDeals.portion11(w,pay.day));
 const first=round9(Math.max(0,due>0?due-t.cash:0,today>0?today+due-t.cash-receipts(portionNow):0));
 const next=round9(q.obligations-q.claims-nextPay-t.cash);
 const imminent=q.backed?0:Math.max(first,next);
 // Before the ticket and sponsorship window, the intervening payrolls
 // are known. A second draw will not be available. Compare cumulative
 // amounts at each date, never sum the same shortfall over five weeks.
 let peak44=imminent,peakDay44=imminent?(first>=next?w.day:pay.day):null;
 if(pay.day!=null&&w.day<17){
  const D=modWorldDeals,c=contract11(w,t),bills=w.globe20?.bills||[];
  const outgoing=bills.filter(b=>b.to===t.id&&billDue29(w,b)&&b.year<=w.year);
  const claims=bills.some(b=>b.from===t.id&&!b.estate22&&b.year<=w.year);
  const dates=new Set(outgoing.filter(b=>b.year===w.year).map(b=>b.day??1));
  for(const a of t.unpaid22||[])if(a.settlement34?.dueYear===w.year)dates.add(a.settlement34.dueDay+1);
  let week=Math.floor(52*portionNow+1e-8);
  for(let day=w.day+1;day<=17;day++){
   if(D.payDay11(w,week+1)===day)week++;
   else if(!dates.has(day))continue;
   const part=week/52;
   const coach=c?.club===t.id?D.dueSalary10(w,c,part):0;
   const wages=Math.max(0,round9(signedPayroll43(w,t,day,part)-(t.flows?.playerCost11||0)));
   const invoices=outgoing.reduce((sum,b)=>sum+(b.year<w.year||(b.day??1)<=day?b.amount:0),0);
   const covered=claims?modWorldLicence.liquidClaims43(w,w.year,day,true).get(t.id)||0:0;
   const gap=round9(pay.licence+pay.arrears-heldAt(day)+coach+wages+invoices-covered-receipts(part)-t.cash);
   if(gap>peak44){peak44=gap;peakDay44=day}
  }
 }
 return {due,pay,first,next,imminent,peak44,peakDay44};
}
function needMedia44(w,t){
 const budget=budgetForecast(w,t);
 const {due,pay,imminent,peak44,peakDay44}=earlyNeed44(w,t,budget);
 const plan=commitment42(w,t,null,{},budget),b=t.board20;
 const [current,next]=plan.rows;
 // The club already has an assessment of gates, uncertain prizes, entry,
 // costs and transfer terms. Do not treat all missing gate money as a loss.
 const projected=current.cash;
 const setback=Math.max(0,projected-current.downside)*(1-b.risk)*b.finance;
 const buffer=round9(projected-setback);
 const opening=next.dayOne44;
 const gap=round9(Math.max(imminent,-buffer,-opening,0));
 // Price only unfilled roles after signed incoming players, returning loans
 // and the promotion of reserves. A future wage estimate is not today's bill.
 const cover=next.cover,annual=next.annual;
 const starters=round9(cover.starters+cover.upgrade*b.ambition);
 const rotation=round9(cover.rotation*(1-b.immediate+b.immediate*b.ambition));
 const replacement=round9(starters+rotation);
 const succession=round9(Math.max(0,replacement-Math.max(0,next.cash)));
 // Bringing the money forward only helps to bridge a dated expense.
 // A shortage at the END of the next year alone cannot justify doing so.
 const portion=modWorldDeals.portion11(w,17),coach=contract11(w,t);
 const salary=modWorldCoachFinance.forthcoming49(w,t)?.pay??coach?.renew22?.pay??coach?.pay??modWorldDeals.managerCost21(w,t);
 const income=plan.outlook.field49?.income??settlement(w,t,null,1,true).income;
 const early=opening+portion*(income-next.payroll-salary);
 const renewals=round9(Math.max(0,portion*replacement-Math.max(0,early)));
 return {due,imminent,peak44,peakDay44,gap,closing:budget.closing,projected,buffer,annual,opening,
  replacement,succession,renewals,missing:cover.missing,form:plan.outlook.form,
  cashNext:next.cash,lowNext:next.downside,pay:budget.payroll};
}
// Compare the cost of a new loan with leaving the same commitments in place.
// An existing deficit is not itself a cost of either alternative.
function fundingLoan44(w,t,n,amount){
 const offer=loanQuote44(w,t,amount);
 if(!offer.ok)return {ok:false,limit:offer.limit,amount};
 const b=t.board20,interest=round9(offer.totalInterest-charges10(w,t).accrued);
 const strain=Math.max(0,n.replacement-offer.next)-Math.max(0,n.replacement-n.cashNext);
 const service=offer.due+offer.interest;
 const rigid=service*(1-b.debt)*service/Math.max(.001,service+Math.max(0,offer.low));
 const price=round9(interest*(1+b.finance)+Math.max(0,strain)*b.finance+rigid);
 return {ok:true,amount,limit:offer.limit,term:offer.term,interest:offer.interest,due:offer.due,price,
  totalInterest:interest,closing:offer.closing,dayOne:offer.dayOne,next:offer.next,low:offer.low,bankLow:offer.bankLow,reason:offer.reason,serviceable:offer.serviceable};
}
// Do not take out a loan solely because a later payroll may be tight.
// Where one is already needed, price both amounts on the same ledger.
function workingQuote44(w,t,n,initial){
 const small=initial??fundingLoan44(w,t,n,Math.ceil(n.imminent));
 const size=Math.ceil(n.peak44);
 if(!n.imminent||size<=small.amount||size>small.limit)return small;
 const full=fundingLoan44(w,t,n,size);
 if(!full.serviceable)return small;
 const benefit=(n.peak44-small.amount)*(t.board20.debt+t.board20.immediate);
 return !small.serviceable||full.price-small.price<benefit?full:small;
}
function preferLoan44(w,t,n,q){
 if(!q.serviceable||t.bank10?.year===w.year&&t.bank10.borrowed||t.flows?.principal20<0)return false;
 const b=t.board20;
 const value=Math.min(q.amount,n.peak44)*(b.debt+b.immediate+Number(n.due>t.cash&&n.due>0));
 return q.price<value;
}
function mediaJudgment44(w,t,a=t.media44){
 if(!a)return null;
 const n=needMedia44(w,t),b=t.board20;
 const chargeUp=(a.higher-a.base)*n.form**3;
 const relief=(a.base-a.lower)*(1-n.form)**3;
 const burden=round9(a.base+chargeUp-relief);
 const cost=round9(burden-a.advance),future=round9(n.cashNext+a.advance-burden);
 const useful=Math.min(a.advance,Math.max(n.gap,n.renewals,n.imminent?n.peak44:0));
 const urgency=n.imminent?Math.min(useful,n.peak44):0;
 const gain=round9((urgency+(useful-urgency)*(1-b.patience))*(1+b.immediate));
 const bank=fundingLoan44(w,t,n,Math.ceil(a.advance));
 const credit=bank.limit;
 // The comparison in the UI covers the whole offer. A smaller immediate
 // shortfall may qualify for a different loan. A larger one might not.
 const amount=Math.ceil(n.imminent||useful);
 const funding=workingQuote44(w,t,n,amount===bank.amount?bank:fundingLoan44(w,t,n,amount));
 const strain=Math.max(0,n.replacement-future);
 const extra=Math.max(0,strain-Math.max(0,n.replacement-n.cashNext));
 const low=n.lowNext+a.advance-a.lower;
 const exposure=Math.max(0,Math.max(0,-low)-Math.max(0,-n.lowNext));
 const uncertainty=(chargeUp+exposure*b.finance)*(1-b.risk);
 const price=round9(Math.max(0,cost)*(1+b.finance)+extra*b.finance+uncertainty);
 const bankPrice=funding.serviceable?funding.price:null;
 const alternative=n.imminent?preferLoan44(w,t,n,funding):funding.serviceable&&gain>bankPrice;
 // Compare net benefits. A small advance cannot cover a larger deficit.
 const gainBank=n.imminent?Math.min(funding.amount,n.peak44)*(1+b.immediate):gain;
 const preferBank=alternative&&gainBank-bankPrice>Math.max(0,gain-price);
 const sign=!preferBank&&gain>price;
 return {...n,bank,funding,bankPrice,credit,burden,cost,future,price,gain,sign,
  riskChoice:sign?'rechten':preferBank&&n.imminent>0?'lenen':'wachten',
  why:sign?(n.imminent?'Eerstvolgende betalingen':n.gap?'Verwacht kastekort':'Ruimte voor opvolging'):
   !gain?'Geen ongedekte behoefte':preferBank?n.imminent?'Lening met betaalbare termijnen':'Afwachten met kredietruimte':
   strain>gain?'Te weinig ruimte volgend jaar':'De toekomstige rechten wegen zwaarder'};
}
function mediaWindow44(w){
 if(w.custom||w.finished||w.day!==2||w.mediaWindow44===w.year)return;
 const I=modWorldCoachFinance,available=I.funds44(w);
 const countries=Object.keys(available).filter(c=>available[c]>0).sort();
 if(!countries.length)return;
 w.mediaWindow44=w.year;
 const bids=[];
 for(const t of Object.values(w.teams)){
  if(t.insolvent22||t.withdrawn22===w.year||!t.board20||['signed','held'].includes(t.media44?.status))continue;
  const {base,lower,higher}=mediaRates44(w,t);
  if(!base)continue;
  const n=needMedia44(w,t);
  if(!n.gap&&!n.renewals)continue;
  // Registration and upkeep risk follow this employer's actual recent
  // accounts and contractual coverage. Never infer risk from its name.
  const expiring=n.missing/5;
  const pressure=n.gap/Math.max(1,base);
  const stress=pressure/(1+pressure);
  const volatility=Math.max(0,(base-lower)/base)*(1-n.form)**3;
  const exposure=(expiring+stress+volatility+Number(!!t.pending22))/4;
  for(const country of countries){
   // Distinct funds have different capacity, diversification and risk
   // appetite. Seeded mandates do not use the match or market RNG.
   const fraction=key=>modCoreRandom.hash([w.seed,w.year,country,key].join('/'))/4294967296;
   const risk=fraction('media-risk'),cost=.055+.04*fraction('media-finance');
   const tie=fraction(t.id+'-media');
   const uncertainty=exposure*(1-risk/2);
   const fair=(1-uncertainty)/(1+cost);
   const room=base/(base+Math.max(1,n.pay))*risk*(1-stress);
   const need=Math.max(n.gap,n.renewals);
   const pct=Math.min(Math.floor(100*room),Math.ceil(100*need/Math.max(1,base*fair)));
   if(pct<1||pct>=100)continue;
   // A negative expected return after the country fund's own diligence
   // cost leaves it free to decline the investment.
   const projected=base*pct/100;
   const expected=projected*(1-exposure*(1-risk/2));
   // Twenty staff hours at the existing €24 rate for assessment
   // and monitoring. This is a minimum return, not a club charge.
   const margin=expected-projected*fair-20*.024;
   if(expected<=0||margin<=0)continue;
   bids.push({id:t.id,country,pct,base,higher,lower,cost,fair,tie,rank:fair});
  }
 }
 // Highest advance per euro of rights first. A given club reserves at most
 // one offer. Equal terms do not depend on the order of the team map.
 bids.sort((x,y)=>y.rank-x.rank||y.tie-x.tie||x.id.localeCompare(y.id)||x.country.localeCompare(y.country));
 for(const b of bids){
  const t=w.teams[b.id];
  if(t.media44?.status==='held')continue;
  const pct=Math.min(b.pct,Math.floor(100*available[b.country]/(b.base*b.fair)));
  const part=value=>tvShare44(value,pct);
  const advance=Math.floor(b.base*b.fair*pct*10)/1000;
  if(!pct||!advance||part(b.base)*b.fair*b.cost<=20*.024||!I.direct44(w,b.country,-advance))continue;
  available[b.country]=round9(available[b.country]-advance);
  t.media44={year:w.year,club:t.id,country:b.country,status:'held',pct,advance,
   base:part(b.base),higher:part(b.higher),lower:part(b.lower),until:10};
  if(human9(w,t))modWorldMarket.note(w,t.name+' · Bod op mediarechten uit '+b.country+'. Je kunt nu al tekenen vóór de eerste loonbetaling. Beslis bij Geld uiterlijk op dag 10.');
 }
}
function mediaKey44(a){
 return a&&modCoreRandom.hash([a.club,a.country,a.year,a.pct,a.advance,a.until].join('/')).toString(36);
}
function decideMedia44(w,t,yes,key,ai=false){
 const a=t?.media44;
 if(!a||a.status!=='held'||w.teams[t.id]!==t||w.custom||w.finished||t.insolvent22||
    a.year!==w.year||w.day<2||w.day>a.until||key!==mediaKey44(a)||ai===human9(w,t))return false;
 const judge=mediaJudgment44(w,t,a);
 if(ai&&yes!==judge.sign)return false;
 if(!yes&&!modWorldCoachFinance.direct44(w,a.country,a.advance))return false;
 a.status=yes?'signed':'refused';a.day=w.day;a.judge=judge;a.owner=!ai;
 if(yes){
  accrue10(w,t);
  modWorldDeals.post20(t,'investor',a.advance);
  t.cash=round9(t.cash);
  settlePlayers11(w,t);
  if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
  modWorldLicence.recheck44(w,t);
  modWorldDeals.news20(w,'Bestuur',t.name+' ontvangt '+modWorldMarket.cash(a.advance)+' uit '+a.country+' voor '+a.pct+'% van de vaste mediarechten in S'+(w.year+1)+'.',t.id);
 }
 return true;
}
// A voluntary bank alternative exists even when no fund made an offer.
// Commit only to the actual cash shortage, not to the full quoted ceiling.
// The existing supervised restructuring for arrears remains separate.
function workingAdvice44(w,t,choice=null){
 if(!t.board20||t.insolvent22||t.debt20||w.finished||w.custom||
    t.pending22||t.withdrawn22===w.year||t.bank10?.year===w.year&&t.bank10.borrowed||t.flows?.principal20<0)return false;
 if(!choice){
  if(!unpaid11(t)&&t.cash>=0&&!dueNow42(w,t)){
   // The payroll is booked just after this meeting. A positive opening
   // balance need not be enough, even with no investor approaching.
   const D=modWorldDeals,week=Math.round(52*D.portion11(w));
   if(!week||D.payDay11(w,week)!==w.day)return false;
   const pay=shortTerm42(w,t);
   if(t.cash>=pay.total||(t.cash>=round9(pay.total-payCoverage42(w,t,pay))))return false;
  }
  if(!credit9(w,t))return false;
  const line=bridgeLine44(w,t);
  if(line.backed||!line.shortage&&!(line.today44<0)&&!unpaid11(t)&&!dueNow42(w,t))return false;
 }else if(choice.riskChoice!=='lenen')return false;
 const need=choice??needMedia44(w,t);
 if(need.imminent<=0)return false;
 const quote=choice?.funding??workingQuote44(w,t,need),amount=quote.amount;
 if(!preferLoan44(w,t,need,quote))return false;
 return {amount,imminent:need.imminent,peak44:need.peak44,peakDay44:need.peakDay44,quote};
}
function workingCapital44(w,t,choice=null){
 if(human9(w,t)||t.policy21)return false;
 const advice=workingAdvice44(w,t,choice);
 if(!advice||!takeLoan44(w,t,advice.amount,true))return false;
 const {amount}=advice;
 modWorldDeals.news20(w,'Bestuur',t.name+' leent '+modWorldMarket.cash(amount)+' voor de eerstvolgende betalingen.',t.id);
 return true;
}
// Both owners get the interval between a day-two reservation and the
// next market. Bring an agreement forward only if waiting costs cash
// or leaves a bill unpaid. The offer itself stays unchanged otherwise.
function earlyMedia44(w){
 if(w.day!==2||w.mediaWindow44!==w.year||w.custom||w.finished)return;
 for(const t of Object.values(w.teams)){
  const a=t.media44;
  if(a?.status!=='held'||human9(w,t)||t.insolvent22)continue;
  if(t.cash<unpaid11(t)+dueNow42(w,t))decideMedia44(w,t,true,mediaKey44(a),true);
 }
}
function mediaDay44(w){
 if(w.custom||w.finished)return;
 mediaWindow44(w);
 for(const t of Object.values(w.teams)){
  const a=t.media44;
  if(a?.status==='held'&&w.day>=3){
   if(w.day>a.until||t.insolvent22||a.year!==w.year){
    if(modWorldCoachFinance.direct44(w,a.country,a.advance))a.status='expired';
   }else if(!human9(w,t)){
    const choice=mediaJudgment44(w,t,a);
    if(choice.sign||w.day===a.until||choice.riskChoice==='lenen')
     decideMedia44(w,t,choice.sign,mediaKey44(a),true);
    if(!choice.sign)workingCapital44(w,t,choice);
    continue;
   }
  }
  if(w.day>=3&&(!a||a.status!=='held'))workingCapital44(w,t);
 }
}
function closeMedia44(w,t,b){
 const a=t.media44;
 if(!a||!['signed','held'].includes(a.status))return;
 const failed=t.insolvent22||t.withdrawn22===w.year||t.licence?.action==='bankrupt'&&t.licence.year===w.year+1;
 if(a.status==='held'||failed||a.year+1===w.year){
  const proceeds=a.status==='held'?a.advance:b.ceded44||0;
  if(proceeds&&!modWorldCoachFinance.direct44(w,a.country,proceeds))throw Error('Onsluitbare afrekening mediarechten');
  a.status=a.status==='held'?'expired':failed?'lost':'settled';
  a.closed=w.year;a.proceeds=proceeds;
 }
 b.media44={...a};
}
function saleDay9(w){
 mediaDay44(w);
 if(w.day>=2)modWorldDeals.fundMarket49(w);
 if(!w.custom)for(const t of Object.values(w.teams))if(!t.insolvent22){
  accrue10(w,t);settlePlayers11(w,t);
  if(w.day===1&&t.board20)modWorldDeals.shareholderDay42(w,t);
  if(w.day>0&&w.day%7===0&&w.owner21?.investors34?.[t.id])bridge42(w,t);
  if(w.day===14&&human9(w,t)&&t.policy21?.sponsorMandate!==true&&!t.pending22&&t.commerce9?.year!==w.year&&
    !(t.sponsor42?.year===w.year&&t.sponsor42.signed)&&t.reminder42!==w.year&&sponsors42(w,t).length){
   t.reminder42=w.year;
   modWorldMarket.note(w,t.name+' · nog geen hoofdsponsor. Kies vóór dag 18 bij Geld een voorstel om dit seizoen sponsoring te ontvangen.');
  }
  if(w.day<=1&&t.outlook42?.year!==w.year&&w.strength?.[t.country]){
   const o=wagePlan10(w,t);
   t.outlook42={year:w.year,income:o.outlook.current,place:o.outlook.place,division:t.division,
    wages:round9(52*o.weekly),fixed:o.operations,euro:o.outlook.entry,bills:modWorldDeals.due20(w,t)};
  }
 }
 observe9(w);
 if(w.day===1)for(const t of Object.values(w.teams))licence9(w,t);
 if(w.day!==18||w.custom)return;
 const games=new Map();
 for(const f of w.fixtures)if(cover9(f)&&!f.sc){
  if(!games.has(f.h))games.set(f.h,[]);
  games.get(f.h).push(f.id)
 }
 for(const t of Object.values(w.teams))openSales9(w,t,games.get(t.id)||[]);
}
function sponsorValue11(t,s,estimate){
 if(!s?.deal||s.deal<=0||!['vast','publiek'].includes(s.partner))return 0;
 if(s.partner==='vast')return round9(s.deal+(s.earned42||0));
 const fill=s.seats?s.total/s.seats:estimate?Math.min(1,demand9(t)/s.capacity):0;
 return round9(s.deal*(.54+.62*fill));
}
// A quote is useful for planning but does not entitle the club to cash.
function sponsor9(w,t){
 if(t.pending22)return 0;
 const desk=t.sponsor42?.year===w.year?t.sponsor42:null;
 if(t.commerce9?.year!==w.year&&!desk?.signed){
  // Forecast the value of an unsigned opportunity for both roles. Merely
  // viewing the available offers cannot erase (or create) projected income.
  // A withdrawal can change the set of available proposals.
  const q=quote9(w,t,t.division===4?1:7);
  if(desk?.open&&Object.keys(desk.asked||{}).length){
   const offers=sponsors42(w,t).filter(x=>x.reply!=null);
   return offers.length?round9(offers.reduce((n,x)=>n+x.expected,0)/offers.length):0;
  }
  return sponsorValue11(t,q,true);
 }
 const s=t.commerce9?.year===w.year?t.commerce9:preview9(w,t);
 // A crowd premium needs a credible home fixture. Preserve attendance
 // already observed, signed minimums and any other known home game.
 if(s===t.commerce9&&!s.closed&&s.partner==='publiek'&&!s.seats&&s.remaining){
  const passes=passes45(w,t);
  if(passes.risk45&&!passes.dates&&!calendar42(w,t).some(f=>f.h===t.id&&!f.sc&&!f.withdrawn22&&
     f.type!=='intl'&&f.type!=='friendly'&&!s.covered.includes(f.id)))return sponsorValue11(t,s,false);
 }
 return sponsorValue11(t,s,!s.closed&&(s.partner!=='publiek'||!finalCrowd45(w,t)));
}
// Do not distribute a year-end bonus through the normal wage instalments.
// Once the play-offs have been drawn there can be no unknown competitive
// home date. Turnout can still change if a home game remains to be played.
function finalCrowd45(w,t){
 if(!w.pyramid?.[t.country]){
  // Both finals are drawn before the last possible withdrawal hearing.
  // An unresolved tie or a possible home play-off keeps turnout open.
  if(w.day<=modWorldLicence.lastHearing45)return false;
  const place=finalPlace45(w,t);
  if(!place||place===7)return false;
 }
 return !calendar42(w,t).some(f=>f.h===t.id&&!f.sc&&!f.withdrawn22&&f.type!=='intl'&&f.type!=='friendly');
}
function variableSponsor45(w,t){
 const sales=t.commerce9;
 if(sales?.year===w.year&&(sales.partner==='vast'||sales.closed||finalCrowd45(w,t)))return 0;
 return Math.max(0,sponsor9(w,t)-Math.max(guaranteedSponsor11(w,t),paidSponsor11(w,t)));
}
function guaranteedSponsor11(w,t){
 const s=t.commerce9;
 if(w.custom||t.pending22)return 0;
 if(s?.year!==w.year){
  const deal=t.sponsor42?.year===w.year?t.sponsor42.signed:null;
  return deal?round9(deal.deal*(deal.partner==='publiek'?.54:1)):0;
 }
 if(!(s.deal>0))return 0;
 return s.partner==='vast'?s.deal:s.partner==='publiek'?round9(.54*s.deal):0;
}
// Only the signed minimum is available on payday. At close we reconcile
// against actual attendance and, for withdrawals, the elapsed contract.
// The annual ledger accumulates one sponsor receipt across all instalments.
function settleSponsor11(w,t,portion,final=false){
 const base=guaranteedSponsor11(w,t);
 if(t.commerce9?.year!==w.year||!base||closed11(w,t)||t.insolvent22||!Number.isFinite(portion)||portion<=0||portion>1)return;
 const total=final?sponsorValue11(t,t.commerce9,false):base;
 const earned=round9(total*portion),payment=round9(earned-paidSponsor11(w,t));
 if(payment<=0)return;
 t.cash=round9(t.cash+payment);
 (t.flows??={}).sponsor20=earned;
}
// De livewedstrijd kan de opkomst bepalen zonder verkopen te boeken.
function matchCrowd(w,f,host,opponent){
 const s=host.commerce9;
 const capacity=cap9(host),covered=s.covered.includes(f.id);
 const importance=f.type==='euro'?1.32:f.ko?1.26:1;
 const derby=modWorldDeals.rivalry20(w,f.h,f.a);
 const appeal=(.87+modCoreRandom.hash(f.id+'/'+w.seed+'/'+w.year)%27/100)*importance*(1+Math.min(.26,.035*derby))*
   Math.max(.68,1+(opponent.prestige-host.prestige)*.009);
 const premium=derby>0||f.type==='euro'||f.ko;
 const market=demand9(host)*appeal;
 const q=turnout37(s,capacity,covered,appeal,derby,premium,market,ref9(host));
 // The original market includes visitors attracted by the opponent.
 // Allocate its single tickets once. Members never enter the visitor pool.
 // Travel is estimated in local ticket equivalents, not fictitious kilometres.
 const following=fans9(opponent)*(1+((opponent.support20??50)-50)*.005);
 const travel=(host.country===opponent.country?2:3)/Math.sqrt(1+Math.max(0,derby));
 const visitors=following*importance*Math.exp(-.5*(travel+q.price/ref9(opponent))**2);
 const locals=Math.max(0,1.52*market-q.holders)*Math.exp(-.5*(q.price/ref9(host))**2);
 const share=visitors>0?visitors/(visitors+locals):0;
 q.away=Math.round(Math.min(q.single*share,visitors));
 q.closed=Math.max(0,modWorldFacilities.seats(host)-capacity);
 return q;
}
// Quotes share these two pure calculations with sales. Only gameSales9 posts
// cash, reserves seats, records history or changes the relationship with fans.
function turnout37(s,capacity,covered,appeal,derby,premium,crowd,ref){
 const holders=covered?Math.min(capacity,s.members):0;
 const served=Math.round(holders*modCoreRandom.clamp(.89+(appeal-1)*.12,.62,1));
 const price=Math.round(s.ticket*(1+(premium?s.premium||0:0)/100));
 const requested=Math.round(Math.max(0,1.52*crowd-holders)*Math.exp(-.5*(price/ref)**2));
 const single=Math.min(capacity-holders,requested),missed=requested-single;
 const attendance=served+single;
 return {attendance,capacity,covered,holders,served,single,derby,appeal,price,missed};
}
function margin37(w,host,s,{attendance,capacity,single,price,appeal,derby},stand,sales){
 const net=round9(single*price/1000);
 // Stock is produced against actual orders. Only match attendees can buy here.
 const reach=attendance*(s.activity==='shop'?1.35:1)*(sales>0?1:0)*(1+Math.max(0,sales-1)*.045)*(1+((host.support20??50)-50)*.005);
 const shirts=Math.round(.021*reach*Math.exp(-.5*(s.shirt/37)**2));
 const scarves=Math.round(.048*reach*Math.exp(-.5*(s.scarf/11)**2));
 const revenue=round9((shirts*s.shirt+scarves*s.scarf)/1000),cost=round9((shirts*23+scarves*6)/1000);
 // Additional stewards, access control and transport for large events.
 const stewarding=w.finance30From>w.year?0:2.4*attendance*Math.tanh(attendance/65000);
 // Modern entrances and lighting save energy and admission work. Crowd
 // security, transport and the fixed setup still cost exactly as before.
 // Open and staff sections as they are needed. Keeping an unused
 // terrace shut does not require selling it to save on match stewards.
 const opened=Math.min(capacity,Math.max(500,Math.ceil(attendance/500)*500));
 const efficiency=(stand-5)*(.009*opened+.055*attendance);
 const eventCost=s.activity==='shop'?140+.052*opened:s.activity==='service'?300+.18*opened:0;
 const organisation=round9((180+Math.round(eventCost+.15*opened+1.24*attendance-efficiency+stewarding+Math.max(0,derby)*attendance*.045))/1000);
 // Catering and hospitality margin after variable costs. Existing members
 // pay for the match only once. The service margin depends on both
 // the catering operation and the quality of concourses and lounges.
 const hospitality=round9(attendance*(s.activity==='service'?1.32:1)*sales*(.15+.018*Math.max(0,stand-1))*(.55+.45*Math.min(1.3,(host.rep20?.world??host.prestige)/74))*(.8+.2*appeal)/1000);
 return {net,shirts,scarves,revenue,cost,organisation,hospitality};
}
// Only home league demand can be repeated reliably. Keep at most two
// schedules, independent of temporary closures, seat counts and price changes.
function stadiumForecast(w,t,plan,demandScale=1){
 const G=modWorldFacilities,ref=ref9(t),current=G.seats(t),n=t.division===4?1:7;
 const quality=G.effective(t,'stand'),retail=G.effective(t,'commerce');
 const s=t.commerce9?.year===w.year?t.commerce9:commercialPolicy42(w,t,quote9(w,t,n));
 const market=demand9(t,1),season=t.site37?.markets||[];
 const recent=season.filter(r=>r[0]>=w.year-2&&r[0]<=w.year).slice(-14);
 const sample=recent.length;
 // No future fixtures, scores, opponent draws or guaranteed cup revenue.
 const observations=sample?recent:[[w.year,market,1000,0]];
 function simulate(count,stand,commerce,existing=false,host=t){
  const q=quote9(w,host,n,s,count,commerce,demandScale);
  // Respect existing passes during works. For a full new year use the
  // same price and member demand, capped by the new permanent capacity.
  if(existing)q.members=Math.min(count,s.members);
  // Project only the relative change at renewal. Do not invent a
  // new sponsor, cancel a signed deal or renegotiate the base price.
  q.deal=commerce===retail||existing?s.deal:sponsorAmount42(s.deal*sponsorFactor37(commerce)/sponsorFactor37(retail));
  let visitors=0,gate=0,marketDay=0,hospitality=0,events=0,full=0;
  for(const [,demand,milli,derby] of observations){
   const appeal=milli/1000;
   const interest=(market+demand)*.5*comfort37(stand)*appeal*demandScale*(host===t?1:demand9(host,1)/market);
   const match=turnout37(q,count,true,appeal,derby,derby>0,interest,ref);
   const v=margin37(w,host,q,match,stand,commerce);
   visitors+=match.attendance;
   gate+=v.net;
   marketDay+=v.hospitality+v.revenue-v.cost;
   hospitality+=v.hospitality;
   events+=v.organisation;
   if(match.missed)full++;
  }
  const scale=n/observations.length,mean=visitors/observations.length;
  const sponsor=sponsorValue11(t,{...q,total:mean,seats:count},false);
  const receipts=gate*scale+q.members*q.pass/1000;
  return {mean,full,sponsor,receipts,trade:marketDay*scale,events:events*scale,
   capacity:count,ticket:q.ticket,pass:q.pass,members:q.members,hospitality:hospitality*scale,store:(marketDay-hospitality)*scale,
   balance:receipts+sponsor+(marketDay-events)*scale};
 }
 const before=simulate(current,quality,retail);
 const support=Math.max(0,(t.support20??50)-(plan.support42?.loss||0));
 const next=plan.support42?{...t,support20:support}:t;
 const after=simulate(plan.seats,plan.stand,plan.commerce,false,next);
 const venue42=round9(venueRate42(w,next,{...plan,annual:true})-venueRate42(w,t,{annual:true}));
 let lost=0;
 if(plan.blocked>0){
  // Known home dates only. Future seasons use the normal distribution
  // of home rounds, excluding the gap between the two playing calendars.
  const day=G.stamp(w),finish=day+plan.days,limited=current-plan.blocked;
  const matches=modWorldRecruitment.fixtures14(w,t).filter(f=>
   f.h===t.id&&cover9(f)&&!f.sc&&f.day>=w.day&&f.day<w.day+plan.days).length;
  const reserved=t.commerce9?.year===w.year&&s.remaining&&!s.closed;
  if(matches){
   const normal=reserved?simulate(current,quality,retail,true):before;
   const reduced=simulate(reserved?Math.max(limited,s.members):limited,quality,retail,!!reserved);
   lost+=Math.max(0,normal.balance-reduced.balance)*matches/n;
  }
  const dates=t.division===4?[153,157]:modWorldCompetitions.leagueDays;
  let rounds=0;
  for(let y=w.year+1;epoch16({year:y})/86400000<finish;y++){
   const start=epoch16({year:y})/86400000;
   for(const d of dates)if(start+d<finish)rounds++;
  }
  if(rounds)lost+=Math.max(0,before.balance-simulate(limited,quality,retail).balance)*rounds/dates.length;
 }
 const breakdown=plan.breakdown?{before,afterSeats:after,store:round9(after.store-before.store),hospitality:round9(after.hospitality-before.hospitality)}:null;
 return {...breakdown,sample,constrained:sample?before.full:0,extraFans:Math.round(after.mean-before.mean),
  lost:round9(lost),venue42,income:round9(after.balance-before.balance+venue42),tickets:round9(after.receipts-before.receipts),
  trade:round9(after.trade-before.trade),sponsor:round9(after.sponsor-before.sponsor),events:round9(after.events-before.events)};
}
const sideMargin42=a=>(a.hospitality||0)+(a.revenue||0)-(a.cost||0);
// Old seasons tracked admissions net of the entire event cost. Recover
// only identifiable margins from those same home dates, never post cash.
function completeTrade42(w,t,s){
 if(s.leagueTrade42!=null)return;
 let prior=0;
 if(s.leagueDates41)for(const f of calendar42(w,t)){
  if(f.h===t.id&&cover9(f)&&f.sales9)prior+=sideMargin42(f.sales9);
 }
 s.leagueTrade42=round9(prior);
 s.leagueNet41=round9((s.leagueNet41||0)+prior);
}
function gameSales9(w,f,host,opponent){
 if(host.pending22||w.custom)return 0;
 const key='duel:'+f.id;
 if(host.commerce9?.year!==w.year){
  // A migrated save may already have settled matches. Never sell access to them.
  const due=(w.fixtures||[]).filter(x=>x.h===host.id&&cover9(x)&&(!x.sc||x.id===f.id)).map(x=>x.id);
  openSales9(w,host,due);
 }
 const s=host.commerce9;
 if(s.played[key])return 0;
 const match=matchCrowd(w,f,host,opponent);
 const {attendance,capacity,covered,holders,served,single,derby,appeal,price,missed}=match;
 const G=modWorldFacilities,legacy=host.site37?.legacyYear===w.year;
 const {net,shirts,scarves,revenue,cost,organisation,hospitality:margin}=margin37(w,host,s,match,legacy?5:G.effective(host,'stand'),G.effective(host,'commerce'));
 const hospitality=legacy?0:margin;
 s.hospitality=round9((s.hospitality||0)+hospitality);
 s.missed=(s.missed||0)+missed;
 const site=modWorldFacilities.openSite(host);
 G.updateRecord(site,w,f.day,attendance,capacity);
 if(cover9(f)){
  const observations=site.markets??=[];
  observations.push([w.year,Math.round(demand9(host,1)),Math.round(appeal*1000),derby]);
  if(observations.length>14)observations.shift();
 }
 const released=covered&&s.remaining?round9(s.deferred/s.remaining):0;
 if(covered&&s.remaining){s.remaining--;s.deferred=round9(s.deferred-released)}
 if(cover9(f)){
  completeTrade42(w,host,s);
  const trade=round9(hospitality+revenue-cost);
  s.leagueTrade42=round9(s.leagueTrade42+trade);
  s.leagueNet41=round9((s.leagueNet41||0)+net+released+trade-organisation);
  s.leagueDates41=(s.leagueDates41||0)+1;
 }
 s.played[key]=true;
 Object.assign(f,{attendance,capacity,sales9:{single,holders,served,away:match.away,closed:match.closed,net,released,price,hospitality,shirts,scarves,revenue,cost,organisation}});
 if(f.type==='euro'&&s.perMatch42>0&&capacity){
  const bonus=round9(s.perMatch42*attendance/capacity);
  s.earned42=round9((s.earned42||0)+bonus);
  f.sales9.sponsor42=bonus;
 }
 s.total+=attendance;s.seats+=capacity;s.count++;s.loose=round9(s.loose+net);
 s.shirts+=shirts;s.scarves+=scarves;s.shop=round9(s.shop+revenue);s.cost=round9(s.cost+cost);s.organisation=round9(s.organisation+organisation);
 host.gateIncome=round9((host.gateIncome||0)+net);host.cash=round9(host.cash+net);
 for(const [k,n] of [['catering37',hospitality],['merch9',revenue],['goods9',-cost],['event9',-organisation]]){
  if(n){host.cash=round9(host.cash+n);flow(host,k,n)}
 }
 const loyal=modCoreRandom.clamp(.965+((host.support20??50)-50)*.0004,.92,.99);
 const discontent=priceResistance(host,match);
 if(discontent){
  modWorldDeals.support49(w,host,modCoreRandom.clamp((host.support20??50)-discontent,0,100),'price',price,f.a);
  if(!s.protest&&discontent>.4&&(host.id===w.owner21?.active||host.id===w.club&&!w.unemployed20)){
   s.protest=true;modWorldMarket.note(w,host.name+' · supporters vinden € '+price+' te veel voor een los kaartje.');
  }
 }
 // Season ticket holders are already followers. Keep returning members,
 // apply the usual retention rate to the rest and recruit only among
 // local single-ticket visitors. The away end paid admission as usual.
 const base=fans9(host),returning=Math.min(base,served),local=single-match.away;
 host.fans9=Math.round(returning+(base-returning)*loyal+local*(.04+.012*(appeal-1)));
 settlePlayers11(w,host);if(host.salaryDue22)modWorldDeals.settleSalary22(w,host);
 return net;
}
function endSales9(w,t){
 licence9(w,t);
 const s=t.commerce9;
 if(!s||s.year!==w.year||s.closed)return;
 if(s.deferred>0){
  t.cash=round9(t.cash-s.deferred);t.gateIncome=round9((t.gateIncome||0)-s.deferred);
  s.refund=s.deferred;s.deferred=0
 }
 // Reconstruct domestic receipts for the elapsed part of an upgraded
 // season as well. The next licence and renewals already use these data.
 if(w.year<w.rights41From){
  s.leagueNet41=0;s.leagueDates41=0;s.leagueTrade42=0;
  for(const f of modWorldRecruitment.fixtures14(w,t)){
   const a=f.sales9;
   if(!a||f.h!==t.id||!cover9(f))continue;
   const trade=sideMargin42(a);
   s.leagueTrade42=round9(s.leagueTrade42+trade);
   s.leagueNet41=round9(s.leagueNet41+a.net+(a.released||0)+trade-a.organisation);
   s.leagueDates41++;
  }
 }else completeTrade42(w,t,s);
 s.closed=true;
 (t.crowds9??=[]).push([s.year,s.members,s.total,s.seats,s.count,s.money-(s.refund||0),s.loose,fans9(t),s.shop,s.cost,s.organisation,s.missed||0,s.hospitality||0]);
}

const levelSalary=level=>wage({power:level,aim:level,mass:level,stamina:level});
// Reassign the elapsed share whenever employer or wage changes. Payroll
// is booked after each pay week and reconciled with the final roster.
function splitPastWages(w,seller,previousWeekly,buyer,newWeekly){
 const elapsed=52*modWorldDeals.portion11(w);
 if(seller)seller.payAdjustment=(seller.payAdjustment||0)+previousWeekly*elapsed;
 buyer.payAdjustment=(buyer.payAdjustment||0)-newWeekly*elapsed;
}
function operatingIncome(league,prestige){
 return (levelSalary(league)*.41+levelSalary(prestige)*.59)*52*8.6;
}
// Each domestic package sells the most valuable slot to its top flight.
// The bids follow the changing local markets. The club share follows its
// own audience, with less national exposure in lower broadcast slots.
function rights41(w,t,d=t.division,future=false){
 const levels=w.strength[t.country];
 if(!future&&!(w.rights41From<=w.year))return {base:operatingIncome(levels[d],t.prestige),pool:null};
 const audience=levelSalary(t.prestige);
 const bid=levelSalary(levels.slice().sort((a,b)=>b-a)[d]);
 const coverage=d===4?.72:.985**d;
 const reach=audience*Math.min(1,bid/audience)**(.75*d/(1+d));
 const scale=52*8.6*coverage;
 const base=(.41*bid+.59*reach)*scale;
 // Split the last domestic package between cash rights and services
 // purchased by the federation. Its gross rate uses the same marginal
 // change in national exposure as each preceding slot.
 const retained=d===4?Math.max(0,base*(.985**d/coverage-1)):0;
 const national=.41*bid*scale;
 return {base,pool:d===4?0:national,retained,national};
}
const middlePrize41=(w,t,d=t.division,future=false)=>(rights41(w,t,d,future).pool||0)*.065*4.5;
// Commercial standing follows earned operating receipts. A transfer,
 // bridge loan or owner deposit is not recurring demand. Use the existing
 // rights scale only to express purchasing power in comparable units.
function standing42(w,t){
 const sales=t.commerce9?.year===w.year?t.commerce9:null;
 const revenue=paidIncome11(w,t)-(t.flows?.wageCovered42||0)+(t.flows?.sponsor20||0)+(sales?.leagueNet41||0);
 const b=balance9(w,t);
 const unpaid=b.playerDue+b.salaryDue;
 const uncovered=Math.max(0,b.due+b.deferred+b.debt-t.cash-b.claim);
 if(!(revenue>0)&&!unpaid&&!uncovered)return null;
 const receipts=revenue>0?revenue:operatingIncome(t.rep20.finance,t.rep20.finance);
 const credit=receipts/(1+(unpaid+uncovered)/receipts);
 return 50+10*Math.log(credit/operatingIncome(50,50))/Math.log(2.95);
}
function marketIncome(w,t,d=t.division,future=false){
 return rights41(w,t,d,future).base;
}
// Keep the full-year estimate separate from the cash still to arrive.
// Once the passes are sold all of their proceeds are already in the bank.
// Season passes stay on the ledger until a real game is played or
// the unused balance is returned. Replicate the release rounding.
// Project the registered squad only.
// Earlier and central returns both come from the public medical interval.
// A scheduled recall or signed transfer counts only from its effective day.
function coverageDates45(w,t){
 const M=modWorldMarket,{incoming,outgoing}=M.commitments14(w,t);
 const squad=(t.roster||[]).filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==t.id);
 if(!outgoing.length&&squad.filter(p=>p.loan?.end42==null&&
   !(p.injuredUntil>w.day||p.suspended20>w.day)).length>=5)return null;
 const players=[];
 function add(p,start,end){
  const range=p.injuredUntil>w.day?modWorldTraining.health21.interval14(t,p,w.day):null;
  const from=Math.max(start,p.suspended20||0);
  players.push({early:Math.max(from,w.day+(range?.low||0)),usual:Math.max(from,w.day+(range?.estimate||0)),
   end,appearance:p.terms20?.appearance||0});
 }
 for(const p of squad)add(p,w.day,Math.min(p.loan?.end42??Infinity,outgoing.find(x=>x.id===p.id)?.start??Infinity));
 for(const p of modWorldLoans.onLoan22(w,t))if(p.loan.end42!=null&&!p.loan.must28)add(p,p.loan.end42,Infinity);
 for(const x of incoming){
  const p=w.teams[x.from]?.roster.find(a=>a.id===x.id);
  if(p)add(p,x.start,Infinity);
 }
 // An international absence can postpone the fixture, it does not
 // by itself entitle subscribers to a refund.
 return (day,key,premiums=false)=>players.reduce((n,x)=>n+(day>=x[key]&&day<x.end?(premiums?x.appearance:1):0),0);
}
function leftover45(s,dates){
 if(dates>=s.remaining)return 0;
 let refund=s.deferred||0;
 for(let i=0;i<dates;i++)refund=round9(refund-round9(refund/(s.remaining-i)));
 return refund;
}
function candidate45(w,t,p,terms){
 if(!p?.id||p.coverSlot!=null||terms.renew||terms.summer42||terms.group44||
    t.roster.some(x=>x.id===p.id)||p.injuredUntil>w.day||p.suspended20>w.day||
    modWorldMarket.agreement14(w,p))return false;
 // A planning placeholder, expired intake or unregistered vacancy is
 // never evidence of a viable signing. Use the real origin even when a
 // scout supplies a separate report for an identifiable player.
 const exists=a=>a.id===p.id&&a.coverSlot==null&&!(a.injuredUntil>w.day||a.suspended20>w.day);
 const local=u=>u.intake14?.year===w.year&&modWorldFacilities.level(u,'academy')&&u.intake14.players?.some(exists);
 if(!terms.loan&&(local(t)||w.free?.some(exists)))return true;
 if(!modWorldMarket.windowOpen(w)&&(terms.start??w.day)<164)return false;
 return Object.values(w.teams).some(u=>u!==t&&!u.insolvent22&&(u.roster.some(exists)||!terms.loan&&local(u)))||
  Object.values(w.globe20?.nations||{}).some(n=>n.depth21?.some(exists));
}
function passes45(w,t,p=null,terms={}){
 const s=t.commerce9;
 if(s?.year!==w.year||s.closed||!s.remaining)return {dates:0,refund:0};
 if(!s.covered||!w.fixtures)return {dates:s.remaining,refund:0};
 const available=t.roster&&w.teams?coverageDates45(w,t):null;
 let dates=0,early=0,total=0;
 const arrival=available&&candidate45(w,t,p,terms);
 for(const f of calendar42(w,t)){
  if(f.h!==t.id||f.sc||f.withdrawn22||s.played?.['duel:'+f.id]||!s.covered.includes(f.id))continue;
  total++;
  if(!available||!(f.day>=w.day)){dates++;early++;continue}
  const usual=available(f.day,'usual');
  if(usual>=5){dates++;early++;continue}
  const best=available(f.day,'early');
  // Do not pledge a date a new hire cannot save. The other club may
  // also be short, and borrowed help may have gone home by kickoff.
  if(arrival&&f.day>=(terms.start??w.day)&&(!terms.loan||f.day<(terms.end42??Infinity))){
   const other=w.teams[f.a];
   const rival=other?.roster&&coverageDates45(w,other);
   if(other&&!other.insolvent22&&other.withdrawn22!==w.year&&(!rival||rival(f.day,'usual')>=5)){
    if(usual===4)dates++;
    if(best>=5||best===4&&usual===4)early++;
    continue;
   }
  }
  if(best>=5)early++;
 }
 dates=Math.min(dates,s.remaining);
 const refund=leftover45(s,dates),possible=Math.min(s.remaining,total);
 if(dates===possible)return {dates,refund};
 return {dates,refund,risk45:possible-dates,atRisk45:round9(refund-leftover45(s,possible)),early45:leftover45(s,early)};
}
function gatePlan41(w,t,remaining=false,passes=null,annual=false){
 if(w.custom||t.pending22||t.insolvent22||t.withdrawn22===w.year)return 0;
 const b=t.ledger,s=t.commerce9?.year===w.year?t.commerce9:null;
 if(remaining&&s&&(s.closed||!s.remaining))return 0;
 const active=!annual&&s&&!s.closed?s:null;
 const last=b?.year??(s?.closed?w.year:w.year-1);
 const games=b?.leagueDates41;
 // A legacy balance may have only a net amount. Preserve that estimate
 // until the next price list opens. Never infer trade from a cup crowd.
 const closing=s?.closed&&s.leaguePrice41&&s.leagueTrade42!=null&&b?.year==null;
 if(games!=null&&b.leagueTrade42==null&&!active&&!closing){
  if(!games)return 0;
  const old=b.division??t.division;
  const price=ref9(t)/(b.leaguePrice41||ref9({prestige:t.prestige,division:old}));
  return b.leagueNet41*(t.division===4?1:7)/games*price;
 }
 const next=annual||s?.closed||w.finished;
 const outstanding=active?passes??passes45(w,t):null;
 if(remaining&&outstanding&&!outstanding.dates)return 0;
 const completed=active?.covered?active.covered.length-active.remaining:0;
 const n=active?.covered?completed+outstanding.dates:(next?(t.division===4?1:7):
  calendar42(w,t).filter(f=>f.h===t.id&&cover9(f)&&!f.withdrawn22&&!f.sc).length);
 if(!n)return 0;
 const q=active&&Number.isFinite(active.money)?active:quote9(w,t,n);
 // The ground records only regular home observations. Price an ordinary
 // date at today's tariffs and facilities, with the same local demand
 // model as stadiumForecast. No premium or advance knowledge of a draw.
 const G=modWorldFacilities,legacy=t.site37?.legacyYear===w.year;
 const stand=legacy?5:G.effective(t,'stand'),capacity=cap9(t);
 let count=0,local=0,appeal=0;
 for(const [year,market,milli] of t.site37?.markets||[]){
  if(year===last){count++;local+=market;appeal+=milli}
 }
 const pull=count?appeal/(1000*count):1;
 const crowd=count?(demand9(t,1)+local/count)*.5*comfort37(stand)*pull:demand9(t,stand);
 const match=turnout37(q,capacity,true,pull,0,false,crowd,ref9(t));
 const day=margin37(w,t,q,match,stand,G.effective(t,'commerce'));
 const net=day.net+day.revenue-day.cost+(legacy?0:day.hospitality)-day.organisation;
 return round9(remaining&&active?outstanding.dates*net:q.money-(outstanding?.refund||0)+n*net);
}
// The parent pays in full outside the agreed loan dates. On the return
// date end27 transfers the already earned share to both pay adjustments.
const loanUntil42=(w,l)=>l.end42==null?1:modWorldDeals.portion11(w,l.end42);
const loanShare42=(w,l)=>l?.end42!=null&&w.day>=l.end42?0:l?.share??1;
function playerCost11(w,t,portion=1,exact=false){
 let payroll=t.payAdjustment||0,weekly=0;
 const borrowed=l=>Math.max(0,Math.min(portion,loanUntil42(w,l))-modWorldDeals.portion11(w,l.start))*(l.share??1);
 for(const p of t.roster){
  const pay=wage(p),l=p.loan;
  weekly+=pay*loanShare42(w,l);
  payroll+=pay*52*(l?borrowed(l):portion);
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  const pay=wage(p),l=p.loan;
  weekly+=pay*(1-loanShare42(w,l));payroll+=pay*52*(portion-borrowed(l));
 }
 return {payroll:exact?payroll:payEuro45(payroll),weekly};
}
function payEuro45(payroll){
 // At a half euro, summation order (notably a loan returning after
 // week 52) must not change the invoice. Preserve legacy fractional pay
 // outside a tolerance of one ten-millionth of one euro.
 const euros=payroll*1000,half=Math.floor(euros)+.5;
 return Math.round(Math.abs(euros-half)<1e-7?half:euros)/1000;
}
function signedPayroll43(w,t,day,portion,exact=false){
 const D=modWorldDeals;
 // Only binding changes before the pay date alter the current payroll.
 // Fees, deposits and a possible purchase option are not wages.
 let change=0;
 if(w.forward14?.length){
  const {incoming,outgoing}=modWorldMarket.commitments14(w,t);
  for(const x of incoming)if(day>x.start)change+=x.weekly*52*(portion-D.portion11(w,x.start));
  for(const x of outgoing)if(day>x.start){
   const p=t.roster.find(p=>p.id===x.id);
   if(p&&!p.loan)change-=wage(p)*52*(portion-D.portion11(w,x.start));
  }
 }
 const start=modWorldLoans.optionDay14(w);
 if(day>start){
  const after=52*(portion-D.portion11(w,Math.max(start,w.day)));
  for(const p of t.roster)if(p.loan?.must28)
   change+=after*(p.loan.agreed17.weekly-wage(p)*p.loan.share);
  for(const p of modWorldLoans.onLoan22(w,t))if(p.loan.must28)
   change-=after*wage(p)*(1-p.loan.share);
 }
 const team=change?{...t,payAdjustment:(t.payAdjustment||0)+change}:t;
 return playerCost11(w,team,portion,exact).payroll;
}
// Gross cash to cover the first pay date after today. On a pay date,
// the cumulative amount also covers today's charge if it has not been
// booked yet. Never add wage arrears to the unbooked portion twice.
// Transfer invoices (dueNow42) and possible receipts are separate.
function shortTerm42(w,t){
 const licence=licenceDue42(w,t),arrears=w.custom?0:unpaid11(t);
 if(w.custom||w.finished||closed11(w,t)||t.insolvent22||t.withdrawn22===w.year)
  return {licence,arrears,day:null,weeks:0,players:0,coach:0,total:round9(licence+arrears)};
 const D=modWorldDeals,n=Math.round(52*D.portion11(w));
 const week=Math.min(52,n+Number(D.payDay11(w,n)<=w.day)),portion=week/52;
 const day=D.payDay11(w,week),weeks=Math.max(0,day-w.day)/(day-D.payDay11(w,week-1));
 const players=Math.max(0,round9(signedPayroll43(w,t,day,portion)-(t.flows?.playerCost11||0)));
 const c=contract11(w,t),coach=c?.club===t.id?D.dueSalary10(w,c,portion):0;
 return {licence,arrears,day,weeks,players,coach,total:round9(licence+arrears+players+coach)};
}
// month11 posts fixed rights and an active sponsor's minimum before pay.
// Offset only unbooked wages. No income here is cash for a fee, an old
// invoice or arrears. An unplayed fixture is never a guaranteed receipt.
function payCoverage42(w,t,pay=shortTerm42(w,t)){
 const gross=round9(pay.players+pay.coach);
 if(!gross||pay.day==null||w.custom||w.finished||t.outside42||t.insolvent22||
    t.withdrawn22===w.year||closed11(w,t))return 0;
 const fixed=fixedIncome11(w,t),D=modWorldDeals;
 const sponsor=t.commerce9?.year===w.year?guaranteedSponsor11(w,t):0;
 const receipts=portion=>Math.max(0,accruedIncome42(w,t,portion,fixed)-paidIncome11(w,t))+
  Math.max(0,round9(sponsor*portion)-paidSponsor11(w,t));
 const due=D.portion11(w,pay.day);
 let covered=Math.min(gross,receipts(due));
 // On payday shortTerm42 can include two weeks. Tomorrow's income
 // cannot cover a shortfall on the earlier pay run.
 const now=D.portion11(w);
 if(now>0&&now<due&&D.payDay11(w,Math.round(now*52))===w.day){
  const c=contract11(w,t),coach=c?.club===t.id?D.dueSalary10(w,c,now):0;
  const players=Math.max(0,playerCost11(w,t,now).payroll-(t.flows?.playerCost11||0));
  covered=Math.min(covered,gross-players-coach+receipts(now));
 }
 return round9(Math.max(0,covered));
}
// The deposit includes all guaranteed cash. Only the current employer
// accrues wages. Do not book a sale, wages or fees at the agreement date.
const committed14=t=>(t.deposits14?.reduce((s,x)=>s+x.weekly,0)||0)+
 t.roster.reduce((s,p)=>s+(p.loan?.must28?Math.max(0,p.loan.agreed17.weekly-modCorePlayers.wage(p)*p.loan.share):0),0);
function reserve14(w,buyer,prepaid,x){
 const seller=w.teams[x?.from];
 if(!x||!buyer||buyer!==w.teams[x.to]||!seller||seller===buyer||w.finished||w.custom||
    buyer.insolvent22||seller.insolvent22||closed11(w,buyer)||closed11(w,seller)||
    x.year!==w.year||x.day!==w.day||!Number.isInteger(x.day)||x.day<=26||x.day>=x.start||x.start!==164||
    !Number.isSafeInteger(x.fee)||x.fee<0||!Number.isSafeInteger(x.signing)||x.signing<0||
    prepaid!==x.fee+x.signing||!Number.isSafeInteger((prepaid-(buyer.flows?.depot14||0))*1000)||
    round9(x.weekly)!==x.weekly||x.weekly<=0||x.weekly>100000||
    !seller.roster.some(p=>p.id===x.id&&!p.loan&&p.contract>0)||
    buyer.deposits14?.some(d=>d.id===x.id)||w.forward14?.some(d=>d.id===x.id))return false;
 const {id,from,to,fee,signing,weekly,year,day,start}=x;
 const need=prepaid+dueNow42(w,buyer)+unpaid11(buyer);
 if(bridgeRoom44(w,buyer,x.weekly,need)<need)return false;
 accrue10(w,buyer);
 (buyer.deposits14??=[]).push({id,from,to,fee,signing,weekly,year,day,start});
 buyer.cash=round9(buyer.cash-prepaid);
 flow(buyer,'depot14',-prepaid);
 return true;
}
// Match a separately stored receipt, including after a save/load cycle.
// A second payment, altered terms or a refund after release cannot spend it.
function depositIndex44(w,buyer,x){
 if(!x||!buyer||buyer!==w.teams[x.to]||!buyer.deposits14)return -1;
 return buyer.deposits14.findIndex(d=>d.id===x.id&&d.from===x.from&&d.to===x.to&&
  d.year===x.year&&d.day===x.day&&d.start===x.start&&d.fee===x.fee&&d.signing===x.signing&&d.weekly===x.weekly);
}
function take14(w,buyer,x){
 const i=depositIndex44(w,buyer,x);
 if(i<0)return false;
 buyer.deposits14.splice(i,1);
 if(!buyer.deposits14.length)delete buyer.deposits14;
 flow(buyer,'depot14',x.fee+x.signing);
 return true;
}
function release14(w,buyer,seller,x){
 if(!x||!buyer||!seller||seller!==w.teams[x.from]||x.year!==w.year||w.day<x.start||
    buyer.insolvent22||seller.insolvent22||closed11(w,buyer)||closed11(w,seller)||!take14(w,buyer,x))return false;
 accrue10(w,seller);
 seller.cash=round9(seller.cash+x.fee);
 flow(buyer,'fees',x.signing);
 // recordDeal posts both transfer entries and settles any old sell-on clause.
 return true;
}
function refund14(w,buyer,x){
 if(!take14(w,buyer,x))return false;
 accrue10(w,buyer);
 buyer.cash=round9(buyer.cash+x.fee+x.signing);
 return true;
}
// The staff charge covers the expiring season. Quote it before the
// club changes coach, reputation or division during the transition.
function staffCost45(w,t){
 return Math.round(marketIncome(w,t)*(.008+t.manager*.000067));
}
const heldLoan45=l=>!!(l&&!l.outside42&&(l.must28||l.purchase42));
// A published finish is retained in clubSeasonRecords, even when the
// licence hearing later changes the division. A promotion or European
// berth, unlike a missed title, is not decided by this table alone.
function missedPurchase45(w,p,tenant){
 if(p.loan?.must28||p.loan?.purchase42?.trigger!=='title')return false;
 const hint=w.teams[p.mood17?.club];
 const t=tenant||(hint?.roster.includes(p)?hint:Object.values(w.teams).find(c=>c.roster.includes(p)));
 const tiers=t&&w.pyramid?.[t.country];
 return !!tiers&&[0,1,2,3].some(i=>tiers[i]?.indexOf(t.id)>0);
}
// Ordinary loans return before overhead is charged. Conditional purchases
// are resolved after licensing, so the borrower still has the player.
function closingSquad45(w,t,title){
 const book=modWorldMarket.commitments14(w,t);
 let size=book.incoming.length-book.outgoing.length,bonuses=0,loanRisk45=0,repay45=0;
 const departing=title&&book.outgoing.length?new Set(book.outgoing.map(x=>x.id)):null;
 for(const p of t.roster){
  if(p.coverSlot!=null)continue;
  if(!p.loan||heldLoan45(p.loan))size++;
  if(title&&!p.loan&&!departing?.has(p.id))bonuses+=p.terms20?.title28||0;
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  const l=p.loan;
  if(l.must28){
   if(modWorldLoans.blockedPurchase49(w,p))repay45+=l.purchase42?.advance||0;
   continue;
  }
  const bonus=title?p.terms20?.title28||0:0,advance=l.purchase42?.advance||0;
  if(!heldLoan45(l))size++;
  else if(!missedPurchase45(w,p)){
   // The old deal can still apply after resolve42. A failed purchase
   // also returns the advance, but the escrow never reached the seller.
   loanRisk45+=bonus+advance;
   continue;
  }
  bonuses+=bonus;repay45+=advance;
 }
 if(title)for(const x of book.incoming)bonuses+=x.options20?.title28||0;
 return {size,bonuses,loanRisk45,repay45};
}
function coachAwards45(w,t,place){
 const c=contract11(w,t);
 if(!c||c.club!==t.id||c.start>w.year||c.until<w.year||c.released||c.awards34===w.year||
    t.pending22||t.withdrawn22===w.year||t.insolvent22)return 0;
 const goal=place&&c.bonus&&modWorldBoard.earnedGoal45(w,t,place);
 if(!goal?.met&&!(place===1&&c.title)&&!(c.cup34&&w.winners?.[t.country]===t.id))return 0;
 const work=modWorldCoachFinance.bonusEligibility(w,t,c);
 return (work.table&&goal?.met?c.bonus:0)+(work.table&&place===1?c.title||0:0)+(work.cup?c.cup34||0:0);
}
// The former club receives its contractual share only on delivery.
// It owns neither the deposit nor the player. A buy-back still costs the
// buyer the full fee. Its separate receipt is not a second discount.
function resaleForecast49(w,t){
 if(t.insolvent22||closed11(w,t))return 0;
 const D=modWorldDeals;
 let claim=0;
 const orders=modWorldMarket.resaleOrders49(w,t);
 if(orders)for(const x of orders){
  const p=modWorldLicence.securedPlayer49(w,w.teams[x.from],x);
  if(p?.sellOn?.club!==t.id)continue;
  claim+=D.resaleShare(p,x.from,x.fee);
 }
 const loans=modWorldLoans.resaleLoans49(w,t);
 if(loans)for(const p of loans){
  const l=p.loan,parent=w.teams[l?.owner];
  if(!l?.must28||p.sellOn?.club!==t.id||!parent||modWorldLoans.blockedPurchase49(w,p))continue;
  claim+=D.resaleShare(p,l.owner,l.option);
 }
 return round9(claim);
}
function budgetForecast(w,t){
 const level=w.strength[t.country]?.[t.division];
 if(level==null)return null;
 const {payroll:current,weekly}=playerCost11(w,t,1,true);
 // Separate the end-of-year estimate from what is safe to spend today.
 let after=t.deposits14?.reduce((s,x)=>s+52*x.weekly*(1-modWorldDeals.portion11(w,x.start)),0)||0;
 let released=0,proceeds=0,purchases=0,returned45=0,held49=0,refund49=0;
 const remainingWeeks=52*(1-modWorldDeals.portion11(w,modWorldLoans.optionDay14(w)));
 for(const p of t.roster){
  const l=p.loan;
  if(!l?.must28){
   if(l?.purchase42&&missedPurchase45(w,p,t)){
    proceeds+=modWorldLoans.deposit42(l);
    returned45+=l.purchase42.advance||0;
   }
   continue;
  }
  const due=modWorldLoans.due42(l)-(l.purchase42?.later||0);
  // A conflict may still be resolved before delivery. Forecast the current
  // refund, but leave every signed invoice and wage in the spending test.
  if(modWorldLoans.blockedPurchase49(w,p)){
   held49+=due;
   refund49+=modWorldLoans.deposit42(l)+(l.purchase42?.advance||0);
  }else purchases+=due;
  const delta=remainingWeeks*(l.agreed17.weekly-wage(p)*l.share);
  if(delta>0)after+=delta;else released-=delta;
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  const l=p.loan;
  if(!l?.must28)continue;
  released+=remainingWeeks*wage(p)*(1-l.share);
  if(modWorldLoans.blockedPurchase49(w,p))continue;
  const net=l.option-(l.purchase42?.later||0)-(l.purchase42?.advance||0)-modWorldDeals.resaleShare(p,t.id,l.option);
  // If the lender already has the full advance, its profit share is a
  // remaining payment. Excluding expected receipts cannot free that cash.
  if(net<0)held49-=net;
  proceeds+=net;
 }
 for(const x of modWorldMarket.commitments14(w,t).outgoing){
  const p=modWorldLicence.securedPlayer49(w,t,x);
  if(!p)continue;
  released+=52*wage(p)*(1-modWorldDeals.portion11(w,x.start));
  proceeds+=x.fee-(w.teams[p.sellOn?.club]?modWorldDeals.resaleShare(p,t.id,x.fee):0);
 }
 // The prudent forecast subtracts all uncollected proceeds, including
 // this amount. Nothing here changes cash, payroll or spending authority.
 const resale49=resaleForecast49(w,t);
 if(w.owner21)for(const x of modWorldMarket.commitments14(w,t).incoming){
  if(modWorldDeals.linked21(w,x.to,x.from)&&depositIndex44(w,t,x)>=0)refund49+=x.fee+x.signing;
 }
 if(resale49||refund49)proceeds=round9(proceeds+resale49+refund49);
 const rawPay45=current+after-released;
 const payroll=payEuro45(rawPay45),futureCost14=round9(payroll-payEuro45(current));
 const remaining11=round9(Math.max(0,payroll-(t.flows?.playerCost11||0))+(t.playerDue11||0));
 const protected29=round9(Math.max(0,payEuro45(current+after)-(t.flows?.playerCost11||0))+(t.playerDue11||0));
 // The base budget includes only a settled place. Partial standings
 // inform the scenarios, never the budget or an earlier salary run.
 const place=finalPlace45(w,t);
 const title45=place===1;
 const {size,bonuses,loanRisk45,repay45}=closingSquad45(w,t,title45);
 const bonuses45=closed11(w,t)?0:bonuses+coachAwards45(w,t,place);
 const passes=passes45(w,t),refund45=passes.refund;
 const estimate=settlement(w,t,place?{place}:null,1,false,size);
 const {operating,maintenance,interest,merit}=estimate;
 const wageAid42=payrollShare42(w,t,1,payroll);
 const income=round9(estimate.income-estimate.wageAid42+wageAid42);
 const planned37=modWorldFacilities.committed(w,t);
 const operations=round9(operating+planned37);
 const b=t.board20;
 const licence=licenceDue42(w,t);
 const sponsorPaid11=paidSponsor11(w,t);
 const commercial=b?sponsor9(w,t)-sponsorPaid11-staffCost45(w,t)-modWorldDeals.managerCost21(w,t)-(t.salaryDue22||0)-changeDue49(w,t):0;
 const financing=-charges10(w,t).service;
 // Contractual refunds settle with the transfer, never as early wage
 // cover. A deposit returns from escrow, an advance from the other club.
 const instalments=returned45-repay45+(w.globe20?.bills||[]).reduce((s,x)=>s+(x.year===w.year&&(!x.conditional||w.teams[x.to]?.division<x.base)?x.amount*((x.from===t.id)-(x.to===t.id)):0),0);
 const fixed11=paidIncome11(w,t);
 const closing=closed11(w,t)?t.cash:round9(t.cash-licence-bonuses45-refund45+commercial+financing+instalments+proceeds-purchases+income-fixed11+merit-remaining11-operations-maintenance-interest);
 const prudent29=closed11(w,t)?t.cash:round9(closing-proceeds-returned45-held49-(protected29-remaining11));
 // Quote the future weekly commitment separately. Nothing from a
 // summer arrival is owed out of this year's remaining wages.
 const summer42=summerWeekly42(w,t);
 return {passes45:passes,payroll,rawPay45,weekly,wageAid42,summer42,bonuses45,title45,refund45,loanRisk45,repay45,closingSize45:size,committed14:committed14(t)+summer42,futureCost14,proceeds,resale49,refund49,held49,purchases,prudent29,protected29,remaining11,commercial,sponsorPaid11,financing,instalments,licence,income,fixed11,operations,planned37,maintenance,interest,merit,closing};
}

// Amounts are in thousands of euros. Group & semi-final bonuses reward
// the result on the day, even when the aggregate winner lost the second leg.
const europeanRates=[1,.38,.19];
function prizeParts(f,side,calendar=null){
 const team=side?f.a:f.h;
 if(f.type==='cup'&&f.winner===team)return {cup:30*(1+f.stage)**2};
 if(f.type!=='euro')return {};
 const rate=europeanRates[+f.code];
 const round=x=>Math.round(x*rate);
 // A three-club group or the withdrawal of an opponent can leave
 // somebody without a match on the opening date. Pay at that club's
 // first real group result, never for a bye or a cancelled fixture.
 const delayed=f.group!=null&&f.stage>0&&f.stage<3&&calendar&&
  !calendar.some(g=>g.type==='euro'&&g.code===f.code&&g.stage<f.stage&&(g.h===team||g.a===team));
 const amount=f.stage===0||delayed?4300:f.stage===3?5200:f.stage===5?6800:0;
 const diff=f.sc[side]-f.sc[1-side];
 return {entry:round(amount),result:round(f.stage===5||f.forfeit14?.double?0:diff>0?550:diff===0?180:0),title:round(f.stage===5&&f.winner===team?5000:0)};
}
function creditPrize(t,f,s,calendar=null){
 if(f.prizes?.[s]>0)return;
 const parts=prizeParts(f,s,calendar),sum=Object.values(parts).reduce((a,b)=>a+b,0);
 if(!sum)return;
 f.prizes??=[0,0];f.prizes[s]=sum;
 t.cash+=sum;t.prize=(t.prize||0)+sum;
 for(const [key,n] of Object.entries(parts))flow(t,key,n);
}
// A new career opens before a manager is appointed. Reconstruct the
// preceding operation at the club's own ground and market rates. The
// previous coach's normal pay is independent of who is about to take over.
// These are estimates for the opening balance, never receipts in year one.
function openingBasis42(w,t,manager){
 const games=t.division===4?1:7;
 const rights=marketIncome(w,t,t.division,true);
 const normal=quote9(w,t,games,undefined,cap9(t),modWorldFacilities.effective(t,'commerce'),1,true);
 const day=commercial42(w,t,normal)[0];
 const gates=round9(day.turnover+games*day.net);
 const sponsor=sponsorValue11(t,normal,true);
 const s=settlement(w,t,null,1,true);
 const income=round9(s.income+middlePrize41(w,t,t.division,true)+gates+sponsor);
 const coach=Math.round(modWorldDeals.salaryGuide10(w,t,{rating:manager},true).request);
 const staff=Math.round(rights*(.008+manager*.000067));
 const overhead=round9(coach+staff+s.operating+s.maintenance+licenceCost42);
 const room=Math.max(0,income-overhead);
 const starters=52*t.roster.slice(0,5).reduce((sum,p)=>sum+wage(p),0);
 return {income,overhead,maintenance:s.maintenance,cover:room/(room+starters||1),manager};
}
// Estimate the earlier markets jointly. Work backwards from today's field,
// exchanging clubs across adjacent divisions at most once in a year.
// No match, result, licence, title or movement is recorded in the career.
function earlierMarkets42(w,budgets){
 const paths=new Map(),countries=new Map();
 const teams=[...budgets.keys()].sort((a,b)=>a.id.localeCompare(b.id));
 for(const t of teams){
  if(!countries.has(t.country))countries.set(t.country,[]);
  countries.get(t.country).push(t);
 }
 for(const [country,local] of countries){
  const field=Array.from({length:5},(_,i)=>local.filter(t=>t.division===i));
  // An isolated balance or an incomplete country is not a league.
  if(!w.strength?.[country]||field.some((g,i)=>g.length!==(i===4?2:8)))continue;
  const random=modCoreRandom.random(modCoreRandom.hash([w.seed,country,'eerdere velden'].join('/')));
  const mean=g=>g.reduce((n,t)=>n+t.rating,0)/g.length;
  const rates=local.map(t=>t.roster).sort((a,b)=>priorBill42(a)-priorBill42(b));
  const current=new Map();
  for(const t of local){
   paths.set(t,[]);
   current.set(t,openingBasis42(w,t,budgets.get(t).manager));
  }
  // The longest estimate has eight older trading periods and the last
  // operating year. Even the shortest account occupies its place throughout.
  for(let ago=0;ago<=8;ago++){
   const levels=field.map(mean),moved=new Set();
   const draw=(g,other)=>{
    const available=g.filter(t=>!moved.has(t));
    const fit=t=>Math.exp(-Math.abs(t.rating-other)/6);
    let lead=random()*available.reduce((s,t)=>s+fit(t),0);
    return available.find(t=>(lead-=fit(t))<0)||available.at(-1);
   };
   for(let d=0;d<4;d++){
    const high=field[d],low=field[d+1];
    // One direct exchange and a possible additional play-off place.
    // Use the ordinary domestic strength comparison from outlook42.
    const extra=random()<1/(1+Math.exp((levels[d]-levels[d+1])/6));
    for(let i=0;i<1+Number(extra);i++){
     const a=draw(high,levels[d+1]),b=draw(low,levels[d]);
     high[high.indexOf(a)]=b;low[low.indexOf(b)]=a;
     moved.add(a);moved.add(b);
    }
   }
   // The market for rooms changes each year. Use the same accounting
   // rules in the earlier years, not the pre-upgrade save exemptions.
   const year=w.year-ago-1;
   const previous={...w,year,finance30From:year,rights41From:year,strength:{...w.strength,[country]:field.map(mean)}};
   for(const [division,group] of field.entries())for(const t of group){
    const basis=budgets.get(t),now=current.get(t);
    const last=openingBasis42(previous,{...t,division},basis.manager);
    // Preserve changes in the supplied operating assumptions, including
    // tests of a market with no revenue. Never copy a receipt into year 1.
    const income=round9(now.income?last.income*basis.income/now.income:basis.income);
    const overhead=round9(last.overhead+basis.overhead-now.overhead);
    paths.get(t).push({division,income,overhead,group:group.slice(),rates});
   }
  }
 }
 return paths;
}
const priorBill42=roster=>round9(52*roster.reduce((s,p)=>s+wage(p),0));
function priorYears42(t,p,r){
 // One draw per job keeps the later peer comparisons reproducible.
 // The rounded salary alone cannot distinguish every signing year.
 const draw=r(),limit=Math.min(p.age-17,4-p.contract),known=p.openingElapsed49;
 const matches=years=>modWorldDeals.initialWage12(t,p,p.mood17?.role,years)===p.week17;
 if(Number.isSafeInteger(known)&&known>=0&&known<=limit&&matches(known))return known;
 // Old snapshots have no recorded duration. This reconstruction never
 // changes their balance, contract or history.
 const dates=[];
 for(let years=0;years<=limit;years++)if(matches(years))dates.push(years);
 return dates[Math.floor(draw*dates.length)]??0;
}
function priorPayroll42(t,period,ages,ago,r){
 // Estimate occupied jobs, not identities. Some current terms can already
 // have been in force. A newly filled job uses a contemporary peer rate.
 const {group,rates}=period;
 const room=period.income-period.overhead,b=t.board20;
 // A payroll close to the employer's means is more representative
 // than that of the richest or poorest member of the same division.
 const weights=group.map(x=>{
  const bill=priorBill42(x.roster);
  return room>0?Math.min(room,bill)/Math.max(room,bill):1/bill;
 });
 const sum=weights.reduce((s,n)=>s+n,0);
 // Later positions on a deeper bench can use the last occupied
 // reserve job at a smaller employer as their wage reference.
 const rateAt=(list,i)=>list[Math.min(i,list.length-1)];
 const jobs=t.roster.map((p,i)=>{
  if(ages[i]>ago)return p;
  let draw=r()*sum;
  const peer=group.find((x,k)=>(draw-=weights[k])<0)||group.at(-1);
  return rateAt(peer.roster,i);
 });
 if(priorBill42(jobs)>room){
  // A cautious board can consider less expensive appointments. There is
  // no wage cut for an incumbent or guarantee that the books will balance.
  const cheaper=rates.findLast(a=>priorBill42(a)<=room)||rates[0];
  for(let i=0;i<jobs.length;i++){
   if(ages[i]>ago||wage(jobs[i])<=wage(rateAt(cheaper,i)))continue;
   if(r()*(b.finance+b.risk)<b.finance)jobs[i]=rateAt(cheaper,i);
  }
 }
 return jobs;
}
function openingCash42(w,t,basis,path){
 const r=modCoreRandom.random(modCoreRandom.hash([w.seed,t.id,'kasverleden'].join('/')));
 const years=3+Math.floor(6*r());
 const history=modCoreRandom.random(modCoreRandom.hash([w.seed,t.id,'eerdere loonlijsten'].join('/')));
 const ages=path&&t.roster.map(p=>priorYears42(t,p,history));
 const annual=path?p=>52*wage(p):p=>52*modCorePlayers.scale11(modCorePlayers.overall(p));
 const periods=[];
 let reserve=0;
 for(let i=0;i<years;i++){
  const retained=(r()+t.board20.finance+1-t.board20.risk)/3;
  const saving=r();
  const ago=years-i,market=path?.[ago]||basis;
  const {income,overhead,division=t.division}=market;
  const jobs=path?priorPayroll42(t,market,ages,ago,history):t.roster.map(()=>t.roster[Math.floor(history()*t.roster.length)]);
  const payroll=round9(jobs.reduce((s,p)=>s+annual(p),0)),result=round9(income-overhead-payroll);
  const comparable=jobs[Math.floor(r()*jobs.length)];
  // This is a lead, not money. A similar employer must actually have
  // room to pay the price and the wage of a job at this level.
  const price=round9((comparable?.contract>1?modCorePlayers.value(comparable,'current'):0)*r());
  const keep=retained*saving;
  periods.push({ago,division,income,overhead,payroll,result,keep,price,wage:comparable?round9(annual(comparable)):0});
  reserve=round9(Math.max(0,reserve+(result>0?result*keep:result)));
 }
 const payroll=priorBill42(t.roster);
 const {income,overhead,division=t.division}=path?.[0]||basis;
 const last={division,income,overhead,payroll:path?priorBill42(priorPayroll42(t,path[0],ages,0,history)):payroll};
 const recent=round9(income-overhead-last.payroll);
 return {cash:round9(reserve+recent),reserve,years,payroll,operations:reserve,sales:0,purchases:0,last,recent,periods};
}
// Joint reconstruction before day zero. No transfer or title is written
// to a player's history. Each cash receipt has exactly one paying club.
// Only the part of a year's operating surplus left after recruitment,
// distributions and investment can still finance a later signing.
function openingAccounts42(w,budgets){
 const accounts=new Map(),desks=[],paths=earlierMarkets42(w,budgets);
 for(const [t,basis] of budgets){
  const a=openingCash42(w,t,basis,paths.get(t));
  a.reserve=0;a.entries=[];
  accounts.set(t,a);
  const random=modCoreRandom.random(modCoreRandom.hash([w.seed,t.id,'eerdere aankopen'].join('/')));
  desks.push({t,a,random});
 }
 desks.sort((x,y)=>x.t.id.localeCompare(y.t.id));
 for(let ago=Math.max(0,...desks.map(x=>x.a.years));ago>0;ago--){
  const active=desks.filter(x=>x.a.years>=ago),market=[],buyers=[];
  for(const x of active){
   const {t,a,random:r}=x,b=t.board20;
   const period=x.period=a.periods[a.years-ago];
   x.net=0;
   if(period.price>0)market.push(x);
   // A good trading year can fund an acquisition. Existing savings
   // may also be exposed. A possible sale cannot fund the same round.
   const surplus=Math.max(0,period.result);
   const savings=Math.max(0,a.reserve+Math.min(0,period.result));
   x.funds=round9((surplus*b.investment+savings*b.risk*(1-b.finance))*r());
   const salary=period.payroll/Math.max(1,t.roster.length);
   x.room=salary+surplus/Math.max(1,t.roster.length);
   x.order=r();
   if(x.funds>0&&x.room>0&&r()<(b.investment+b.immediate+1-b.youth)/3)buyers.push(x);
  }
  buyers.sort((x,y)=>x.order-y.order);
  for(const x of buyers){
   let best,utility=0;
   const b=x.t.board20;
   for(const y of market){
    const p=y.period;
    if(x===y||p.buyer||p.price>x.funds||p.wage>x.room)continue;
    const value=p.wage/x.room*(1+b.ambition)-b.finance*p.price/x.funds;
    if(value>utility){best=y;utility=value}
   }
   if(!best)continue;
   const fee=best.period.price;
   best.period.buyer=x.t.id;
   best.net+=fee;x.net-=fee;
   best.a.sales=round9(best.a.sales+fee);
   x.a.purchases=round9(x.a.purchases+fee);
   best.a.entries.push({ago,club:x.t.id,amount:fee});
   x.a.entries.push({ago,club:best.t.id,amount:-fee});
  }
  for(const x of active){
   const {a,period}=x;
   const result=round9(period.result+x.net);
   a.reserve=round9(Math.max(0,a.reserve+(result>0?result*period.keep:result)));
  }
 }
 for(const a of accounts.values()){
  a.operations=round9(a.reserve-a.sales+a.purchases);
  a.cash=round9(a.reserve+a.recent);
 }
 return accounts;
}
function openBooks(t){
 t.opening=t.cash;t.flows={};
}
function flow(t,key,n){
 if(!n)return;
 t.flows??={};t.flows[key]=(t.flows[key]||0)+n;
}
function fixedIncome11(w,t,division=t.division){
 const gross=grossFixed44(w,t,division,rights41(w,t,division));
 return round9(gross-mediaCut44(w,t,gross));
}
// The domestic operating scale and position pool do not change. Only
// the collective FIXED part of the TV bid is exposed to European demand.
// At its theoretical extreme a full five-year record carries the rate
// of one domestic merit unit, without awarding any extra prize money.
function tvFactor44(w,country,future=false){
 const m=w.tv44?.markets?.[country];
 if(!m)return 0;
 // A result earned in year y can affect y+1 through y+5 only.
 // Unknown future matches contribute neither wins nor losses.
 const year=w.year+Number(future);
 if(year<w.tv44.year)return .065*m.before;
 if(year===w.tv44.year)return .065*m.position;
 const score=m.recent.reduce((n,r)=>r.year<year-5?n:n+r.units/(20*Math.max(9,r.games)),0);
 return .065*(score/5);
}
function tvShare44(gross,pct){
 // The media contract specifies a whole percentage. Round gross to
 // euros before applying that percentage and round a half euro up.
 return Math.round(Math.round(gross*1000)*pct/100)/1000;
}
function tvValue44(w,t,rate=rights41(w,t),future=false){
 if(!w.tv44||!rate.national||t.pending22)return 0;
 const collective=rate.national-rate.pool*.065*4.5;
 return round9(collective*tvFactor44(w,t.country,future))||0;
}
// Difference from the first projected season. A forecast may rely
// on a future re-entry, while a payment date cannot pay unearned rights.
function tvRoll44(w,t,years,registered=!t.pending22){
 const recent=w.tv44?.markets?.[t.country]?.recent;
 if(!registered||years<2||!recent||recent[0].year>=w.year+years-5)return 0;
 const club=t.pending22?{...t,pending22:false}:t;
 const rate=rights41(w,club,club.division,true);
 return round9(tvValue44(w,club,rate,years)-tvValue44(w,club,rate,1));
}
// Average each country's active top division before comparing markets.
// An old save has no measured opening table. Never reconstruct it using
// today's clubs or their current strength.
function tvTable44(w){
 if(w.custom||!w.strength)return [];
 const clubs=Object.values(w.teams);
 const table=Object.keys(w.strength).map(country=>{
  const active=clubs.filter(t=>t.country===country&&t.division===0&&!t.pending22&&!t.insolvent22&&t.withdrawn22!==w.year);
  const gross=active.reduce((sum,t)=>sum+Math.round(1000*grossFixed44(w,t,0,rights41(w,t))),0);
  const amount=active.length?gross/1000/active.length:0;
  const recent=w.tv44?.markets?.[country]?.recent||[];
  const result={games:0,wins:0,losses:0};
  for(const r of recent)if(r.year<w.year)for(const k of Object.keys(result))result[k]+=r[k];
  return {country,amount,clubs:active.length,...result,adjustment:tvFactor44(w,country)};
 });
 const mean=table.reduce((n,r)=>n+r.amount,0)/table.length;
 return table.map(row=>({...row,index:mean?row.amount/mean:0,start:w.tvStart44?.[row.country]??null}));
}
function grossFixed44(w,t,division,rate,future=false){
 const {base,pool}=rate;
 // Unbundle the legacy allowance for home league receipts at the
 // reference market size. A larger stand, better crowds or higher actual
 // prices must never reduce the broadcast rights already awarded.
 const games=division===4?1:7;
 const reference=3000*1.065**(t.prestige-42);
 const bundled=Math.min(base*.14,(w.finance30From>w.year?18000:reference*ref9({prestige:t.prestige,division}))*games/1000);
 return t.pending22?0:round9(Math.round(base*(1+.012*(t.site37?.legacyYear===w.year?t.site37.fixed:0))-bundled-(pool||0)*.065*4.5)+tvValue44(w,t,rate,future));
}
// Loans and permanent wages need twelve months at today's rates. The
// season ledger alone retains time already spent under previous policies.
const rosterCost45=(t,base,size)=>Math.round((t.pending22?0:base*.019)+size*.18);
function settlement(w,t,position,portion=1,annual=false,size=t.roster.length){
 const {division=t.division,place}=position||{};
 const rate=rights41(w,t,division,annual),{base,pool,retained=0}=rate;
 // Allocate part of the shared rights to the finishing position, with
 // nine equal units per two participants. No club-specific prize premium.
 const merit=prize45(rate,division,place);
 const delta=division===t.division?0:marketIncome(w,t,t.division,annual)-base;
 const transition=Math.round(Math.abs(delta)*(division>t.division?.15:.10));
 // The service desk handles the fan base, not the players' pay scales.
 // Budget a quarter of a staff hour per supporter per year at a loaded
 // cost of EUR 24 per hour. Use the same opening count throughout the
 // season. Today's ticket policy can change next year's workload.
 const fans=!annual&&t.commerce9?.year===w.year?t.commerce9.openingFans:null;
 const services30=t.pending22||w.finance30From>w.year?0:round9((fans??fans9(t))*.25*24/1000);
 const costs=annual?talent29.overhead(t):talent29.overhead(t,null,w,portion);
 const [,school=0,care=0,scouts=0,stadium=0]=!annual&&t.site37?.accrual?.year===w.year?t.site37.accrual.values:[];
 const grossCare=annual?round9((t.facilities?.maintenance||0)*portion):modWorldFacilities.maintenance49(w,t,portion);
 const discount46=annual||division!==4?0:Math.min(Math.max(0,grossCare),groundCare46(w,t,portion));
 const maintenance=round9(grossCare-discount46);
 costs.teaching=round9(costs.teaching+school);costs.medical=round9(costs.medical+care);
 costs.network=round9(costs.network*portion+scouts);
 // Carve standard care out of the existing general costs once.
 const general=rosterCost45(t,base,size)+Math.round(modWorldFacilities.seats(t)*.0007);
 const grossRights44=grossFixed44(w,t,division,rate,annual);
 const ceded44=mediaCut44(w,t,grossRights44,w.year+Number(annual));
 const rights=round9(grossRights44-ceded44);
 const field=annual?null:t.site37?.field44;
 const fieldHours44Total=field?.year===w.year?fieldHours44(field,portion):0;
 const fieldGross44=fieldHours44Total?fieldHours44Total*field.rate/1000:0;
 const fieldCost44=fieldHours44Total?fieldHours44Total*field.cost/1000:0;
 const fieldNet44=fieldHours44Total?fieldHours44Total*(field.rate-field.cost)/1000:0;
 const venue42=annual?venueRate42(w,t,{annual:true}):round9(roomIncome44(w,t,portion)+fieldNet44);
 const gross=round9((services30+general-licenceCost42)*portion+stadium+costs.network+costs.teaching+costs.medical);
 const relief42=sharedDesk42(w,t,division,services30,gross,annual,retained,portion);
 // This season's award is not a permanent source of wages. Keep it
 // out of forward plans, credit limits and the next division's payroll.
 const wageAid42=annual||division!==4?0:payrollShare42(w,t);
 return {income:round9(rights+venue42+wageAid42),rights,grossRights44,ceded44,venue42,relief42,wageAid42,merit,transition,interest:charges10(w,t).overdraftInterest,
  fieldNet44,fieldGross44,fieldCost44,fieldHours44:fieldHours44Total,
  // Costs follow occupied facilities and league obligations, never bank wealth.
  school29:costs.teaching,medical35:costs.medical,network29:costs.network,services30,
  operating:round9(gross-relief42),maintenance,groundCare46:discount46};
}
function closeBooks(t,year,w){
 const b=t.ledger;
 if(w){
  b.payroll=t.flows?.playerPaid11||0;
  closeMedia44(w,t,b);
  b.balance9=snapshot9(w,t);
  t.start9=b.balance9.closing
 }
 Object.assign(b,t.flows||{},{year,closing:t.cash});
 b.europe=(b.entry||0)+(b.result||0)+(b.title||0);
 // Save a breakdown of regular home profit. The cash book below keeps
 // the actual sales and costs of all fixtures on their original lines.
 const s=t.commerce9;
 if(s?.year===year&&s.leagueTrade42!=null)b.leagueTrade42=s.leagueTrade42;
 if(t.outlook42?.year===year&&Number.isFinite(b.leagueNet41)){
  const actual=round9(b.income-(b.wageAid42||0)+b.merit+b.prizes+b.leagueNet41+(b.sponsor20||0));
  b.outlook42={...t.outlook42,actual,error:round9(actual-t.outlook42.income)};
 }
 b.opening=t.opening??null;
 // A pre-upgrade save may lack its initial balance. Never infer missing receipts.
 if(b.opening!=null){
  b.net=round9(b.closing-b.opening);
  b.other=round9(b.net-(b.income+b.merit+b.transition+b.prizes+b.gate-b.payroll-b.operating-b.maintenance-b.interest-(b.fine||0)
   +(b.sales||0)+(b.liquidation||0)+(b.clubEvents||0)-(b.signings||0)-(b.fees||0)-(b.projects||0)-(b.coach||0)+(b.rescue||0)+(b.investor||0)+['catering37','repairs37','depot14','event9','licence9','merch9','goods9','registration9','stadium9','writeoff22','coach21','ownerCapital21','dividend21','sponsor20','staff20','finance20','bonus','term20','principal20','takeover20','loan20'].reduce((s,k)=>s+(b[k]||0),0)));
 }
 openBooks(t);
}

// The same fixtures feed the calendar, prize payment and budget. Cache only
// the index. Scores, payment flags and withdrawals stay live.
const calendars42=new WeakMap();
function calendar42(w,t){
 if(!w.fixtures)return [];
 let c=calendars42.get(w.fixtures);
 if(!c||c.n!==w.fixtures.length){
  c={n:w.fixtures.length,byTeam:new Map(),leagues:new Map()};
  for(const f of w.fixtures){
   if(f.type==='league'||f.type==='wait'){
    const key=f.type==='league'?f.code:f.code+'/4';
    if(!c.leagues.has(key))c.leagues.set(key,[]);
    c.leagues.get(key).push(f);
   }
   for(const id of [f.h,f.a]){
    if(!c.byTeam.has(id))c.byTeam.set(id,[]);
    c.byTeam.get(id).push(f);
   }
  }
  calendars42.set(w.fixtures,c);
 }
 return c.byTeam.get(t.id)||[];
}
const prize45=({base,pool},division,place)=>division>=4||!place?0:
 Math.round(pool==null?base*(4.5-place)*.035:pool*.065*(9-place));
// Public results only. Keep the fixtures in the index, never a table,
// a ruling or a score. A result can change within the current date.
function rankRange45(w,t,finalOnly=false){
 if(w.custom||t.division>=4||t.pending22||t.withdrawn22===w.year||t.insolvent22)return null;
 const published=w.pyramid?.[t.country]?.[t.division];
 if(published){
  const n=published.indexOf(t.id)+1;
  return n?{best:n,worst:n,settled:true}:null;
 }
 if(!w.fixtures||w.day<modWorldCompetitions.leagueDays[0])return null;
 calendar42(w,t);
 const K=modWorldCompetitions,code=t.country+'/'+t.division;
 const games=calendars42.get(w.fixtures).leagues.get(code);
 if(!games?.length)return null;
 const open=games.some(f=>!f.sc&&!f.withdrawn22);
 // Another club may still withdraw, voiding its completed fixtures.
 const irrevocable=w.day>modWorldLicence.lastHearing45;
 if(finalOnly&&!irrevocable)return null;
 const ids=new Set();
 for(const f of games)if(!f.withdrawn22){ids.add(f.h);ids.add(f.a)}
 if(!ids.has(t.id))return null;
 if(!open)return decidedPlace49(w,t,'league:'+code,ids,games,irrevocable);
 // In an unfinished competition, points already out of reach constrain
 // both ends. Never use a temporary tiebreaker to decide a future tie.
 const scores=new Map();
 for(const id of ids){
  const l=w.teams[id]?.licence;
  const pts=-(l?.year==null||l.year===w.year?l?.points||0:0);
  scores.set(id,{pts,max:pts});
 }
 for(const f of games)if(!f.withdrawn22)for(let i=0;i<2;i++){
  const row=scores.get(i?f.a:f.h);
  if(f.sc){const pts=K.points44(f,i);row.pts+=pts;row.max+=pts}
  else row.max+=3;
 }
 const own=scores.get(t.id);
 let best=1,worst=1;
 for(const other of scores.values())if(other!==own){
  if(other.pts>own.max)best++;
  if(other.max>=own.pts)worst++;
 }
 return {best,worst,settled:irrevocable&&best===worst};
}
function decidedPlace49(w,t,key,ids,games,irrevocable){
 const K=modWorldCompetitions;
 const rows=K.decided21(w,key,K.table([...ids],games,w.teams,t.division<4,w.year));
 const index=rows.findIndex(x=>x.id===t.id),shared=rows[index].shared21;
 if(!shared)return {best:index+1,worst:index+1,settled:irrevocable};
 const job=w.tie21?.[key],band=job?.frontier?.find(a=>a.ids.includes(t.id));
 if(band)return {best:band.at+1,worst:band.at+band.ids.length,settled:false};
 const n=(job?.ids?.indexOf(t.id)??-1)+1;
 if(n)return {best:n,worst:n,settled:irrevocable};
 return {best:shared,worst:shared+rows.filter(x=>x.shared21===shared).length-1,settled:false};
}
function finalPlace45(w,t){
 const range=rankRange45(w,t,true);
 return range?.settled?range.best:0;
}
function currentAward45(w,t,estimate,range){
 const missing=t.division>=4||t.withdrawn22===w.year||t.insolvent22||
  t.pending22&&!modWorldCompetitions.registrationOpen42(w,t);
 if(missing)return {place:0,merit:0,low:0,high:0};
 const {best=1,worst=8,settled=false}=range||{};
 const rate=rights41(w,t),prize=n=>prize45(rate,t.division,n);
 const place=Math.max(best,Math.min(worst,estimate));
 const high=prize(best),low=settled?high:Math.min(0,prize(worst));
 const merit=best===worst?high:round9(rate.pool==null?rate.base*(4.5-place)*.035:rate.pool*.065*(9-place));
 return {place,merit:Math.min(high,Math.max(merit,prize(worst))),low,high,best,worst,settled};
}
// Only group club ids. Read actual divisions and registration every time.
// A country can have fewer than eight entrants, or just one waiting club.
function fieldIds49(w,t,division){
 calendar42(w,t);
 const c=calendars42.get(w.fixtures);
 if(!c.countries){
  c.countries=new Map();
  for(const x of Object.values(w.teams)){
   if(!c.countries.has(x.country))c.countries.set(x.country,[]);
   c.countries.get(x.country).push(x.id);
  }
 }
 return (c.countries.get(t.country)||[]).filter(id=>{
  const x=w.teams[id];
  return x?.division===division&&!x.pending22;
 });
}
function sportingRange49(w,t,range){
 // Prior to the last hearing even a completed result could be voided.
 if(!w.fixtures||!(w.day>modWorldLicence.lastHearing45)||w.custom||t.outside42)return null;
 if(t.division!==4)return range===undefined?rankRange45(w,t,true):range;
 const ids=fieldIds49(w,t,4);
 if(!ids.includes(t.id))return null;
 if(ids.length<2)return {best:1,worst:1,settled:true,alone:true};
 const games=calendars42.get(w.fixtures).leagues.get(t.country+'/4');
 if(!games?.length||games.some(f=>!f.sc&&!f.withdrawn22))return null;
 if(ids.length===2){
  const final=games.find(f=>!f.pool21&&!f.withdrawn22&&f.stage===1);
  if(final?.winner){
   const rank=final.winner===t.id?1:2;
   return {best:rank,worst:rank,settled:true};
  }
  if(!games.some(f=>f.pool21))return null;
 }
 return decidedPlace49(w,t,'wait:'+t.country,ids,games,true);
}
// Public results can establish a finishing place before the play-off draw.
// Licensing can still change next year's field. Keep the current division,
// signed payments and actual schedule intact until their respective dates.
function sportingLevel49(w,t,range){
 const tabs=w.pyramid?.[t.country],d=t.division;
 if(w.custom||t.pending22||t.insolvent22||t.withdrawn22===w.year||t.outside42)return null;
 if(w.reseated42===w.year)return d;
 let place;
 if(tabs)place=tabs[d]?.indexOf(t.id);
 else{
  const r=sportingRange49(w,t,range);
  if(!r?.settled)return null;
  if(r.alone)return d;
  place=r.best-1;
 }
 if(!(place>=0))return null;
 if(!place&&d>0&&(d<4||!tabs||tabs[d].length>=2))return d-1;
 if(place===7&&d<4){
  const lower=tabs?tabs[d+1]:fieldIds49(w,t,d+1);
  if(lower?.length>=(d===3?2:1))return d+1;
 }
 if(place===1&&d>0||place===6&&d<4){
  if(!tabs)return null;
  const playoff=calendar42(w,t).find(f=>f.type==='playoff'&&f.code===t.country&&
   f.stage===(place===6?d:d-1)&&!f.withdrawn22);
  if(playoff){
   if(!playoff.winner)return null;
   if(playoff.winner===playoff.a)return place===6?d+1:d-1;
  }
 }
 return d;
}
// A projection has no route into the fixture generator, team rating or
// result. The opening estimate is evaluated against like-for-like revenue.
function outlook42(w,t,base,sponsor,pending41,field49,range){
 const f=t.flows||{},board=t.board20||{},ledger=t.ledger;
 const risk=t.fiscal42?.year===w.year?t.fiscal42.risk:board.risk??.5,finance=board.finance??.5;
 let gates=gatePlan41(w,t);
 let games=0,points=0,entry=0,cup=0,prize=0,expected=0;
 const calendar=calendar42(w,t);
 for(const match of calendar){
  if(match.withdrawn22)continue;
  const side=Number(match.a===t.id);
  if(match.type==='league'&&match.sc){
   games++;points+=modWorldCompetitions.points44(match,side);
  }
 }
 const prior=(w.history||[]).slice(0,4).map(h=>h.clubs?.[t.id]).filter(Boolean);
 const quality=modCorePlayers.quality(t),level=w.strength[t.country][t.division];
 function projectedForm(d){
  const peers=prior.filter(h=>h.division===d&&h.place>0);
  const strength=.5+.5*Math.tanh((quality-w.strength[t.country][d])/12);
  const played=games&&d===t.division?games:0;
  const record=played?points/(games*3):0;
  const priorForm=peers.reduce((sum,h)=>sum+1-(h.place-1)/7,0);
  return Math.min(1,Math.max(0,(strength*4+priorForm+record*played)/(4+peers.length+played)));
 }
 const form=projectedForm(t.division);
 // Translate domestic form into odds against the actual draw. The same
 // tanh(d/12) scale above gives odds exp(d/6). Only the opponent's public
 // reputation replaces the domestic reference, never its hidden squad.
 for(const match of calendar){
  if(match.type!=='cup'&&match.type!=='euro'||match.withdrawn22||match.sc)continue;
  const side=Number(match.a===t.id);
  if(match.prizes?.[side])continue;
  const rival=w.teams[side?match.h:match.a]?.prestige??level;
  const chance=form/(form+(1-form)*Math.exp((rival-level)/6));
  const parts=prizeParts({...match,sc:[1-side,side],winner:t.id},side,calendar);
  const win=(parts.result||0)+(parts.title||0);
  entry+=parts.entry||0;
  cup+=parts.cup||0;prize+=win;
  expected+=((parts.cup||0)+win)*chance;
 }
 const currentCode=w.entries?.findIndex(ids=>ids.includes(t.id))??-1;
 if(!entry&&currentCode>=0&&!(f.entry>0)&&w.day<modWorldCompetitions.euDays[0]&&!t.pending22)
  entry=Math.round(4300*europeanRates[currentCode]);
 const predicted=+(8-7*form).toFixed(2);
 const award45=currentAward45(w,t,predicted,range);
 const previous=ledger?.outlook42;
 const error=previous?Math.abs(previous.error)/Math.max(1,previous.income):0;
 const reliability=1/(1+finance*error);
 const own=t.roster.filter(p=>!p.loan||p.loan.must28);
 // After summer settlement has started, a one-year balance may already
 // refer to the coming season. Only pending players are still expiring.
 const expiry=p=>p.contract<=1&&(!w.finished||!pending41||pending41.has(p));
 const exposed=own.reduce((n,p)=>n+Number(expiry(p)||p.age>32),0)/Math.max(1,own.length);
 const conviction=reliability*(1-exposed*(1-risk));
 const received=(f.entry||0)+(f.result||0)+(f.title||0);
 const receipt=base+sponsor+gates+award45.merit+received+entry+(f.cup||0)+expected;
 const nextLevel=field49?.division??t.division;
 if(field49){
  base=field49.income;
  sponsor=field49.sponsor;
  gates=field49.gates;
 }
 const middle=middlePrize41(w,t,nextLevel,true);
 // A champion from the lower division did not win the higher one.
 const nextForm=nextLevel===t.division?form:projectedForm(nextLevel);
 const merit=middle*(9-Number((8-7*nextForm).toFixed(2)))/4.5;
 const runs=prior.filter(h=>h.money?.[2]>0);
 const seasons=prior.length+1;
 const history=runs.reduce((n,h)=>n+h.money[2],0);
 const future=w.nextEntries41?.findIndex(ids=>ids.includes(t.id));
 const known=future>=0?Math.round(4300*europeanRates[future]):0;
 // An announced field supersedes the estimate for one season only.
 const repeat=(history+received+entry)/seasons*conviction*form;
 // On promotion the shared services end. Deduct them from the
 // possible uplift once. The wage award is already absent from base.
 const relief=nextLevel===4?field49?.relief??settlement(w,t,null,1,true).relief42:0;
 const receiptsAt=d=>marketIncome(w,t,d,true);
 const advance=nextLevel>0?Math.max(0,receiptsAt(nextLevel-1)-receiptsAt(nextLevel)-relief):0;
 const setback=nextLevel<4?Math.max(0,receiptsAt(nextLevel)-receiptsAt(nextLevel+1)):0;
 // No second hypothetical move on top of the published result.
 // For subsequent seasons retain the usual uncertainty at the new level.
 const laterUp=advance*nextForm**3,laterDown=setback*(1-nextForm)**3;
 const upside=field49?0:laterUp,downside=field49?0:laterDown;
 if(field49)field49.merit=round9(merit);
 const cupEstimate=((ledger?.cup||0)+(f.cup||0))/(ledger?2:1)*conviction;
 // Once the field is announced, a missed ticket is also information.
 // None of the next-year scenarios may still sell last year's run.
 // More distant seasons have no confirmed field yet.
 const nextEurope=future==null?repeat:known;
 const high=(amount,up)=>base+sponsor+gates+middle*8/4.5+amount+cupEstimate+up;
 const ambitious=high(nextEurope,upside),laterHigh=high(repeat,laterUp);
 const ordinary=(up,down)=>base+sponsor+Math.min(gates,gates*reliability)+merit+cupEstimate+up*risk-down*(1-risk);
 const forecast=ordinary(upside,downside)+nextEurope;
 const cautious=base+known-downside+Math.min(0,gates);
 const laterLow=base-laterDown+Math.min(0,gates);
 const appetite=risk*(board.immediate??.5);
 const budget=(n,low=cautious,high=ambitious)=>round9(n+(high-n)*appetite-(n-low)*(1-risk)*finance*(1-conviction));
 return {place:award45.place,merit:award45.merit,award45,entry,known,received,prize,cup,expected,form,current:round9(receipt),repeat:round9(repeat),
  confidence:conviction,advance:field49?.advance??round9(advance),setback:field49?.setback??round9(setback),cautious:round9(cautious),
  normal:round9(forecast),ambitious:round9(ambitious),estimated:budget(forecast),
  field49,movement:field49?Array(3).fill(field49.change):[-downside,upside*risk-downside*(1-risk),upside],
  laterLow:round9(laterLow),laterHigh:round9(laterHigh),later:budget(ordinary(laterUp,laterDown)+repeat,laterLow,laterHigh)};
}
// Estimate the difference registration could make. The unregistered
// club still pays its own overhead. Only the extra costs are deducted
// from the published rights. No sponsor, ticket or cup prize is assumed.
function admission42(w,t,annual=false){
 const current=settlement(w,t,null,1,annual);
 const entered=settlement(w,{...t,pending22:false},null,1,annual);
 // A weekday lease is independent of admission. Only the difference
 // in receipts and invoice costs can be at stake.
 return round9(entered.income-current.income-(entered.operating-current.operating));
}
function wagePlan10(w,t,pending41){
 const range=rankRange45(w,t),level=sportingLevel49(w,t,range);
 const future=clubAtLevel49(t,level);
 const base=marketIncome(w,future,future.division,true);
 const contract=contract11(w,t);
 const coach=modWorldCoachFinance.forthcoming49(w,t)?.pay??contract?.renew22?.pay??contract?.pay??modWorldDeals.managerCost21(w,t);
 const staff=Math.round(base*(.008+t.manager*.000067));
 const cost=settlement(w,t,null,1,true);
 // A short loan only relieves its parent until the agreed return. Use
 // the weighted weekly rate over the remaining year for staffing plans.
 const share=l=>{
  if(l?.end42==null)return l?.share??1;
  const now=modWorldDeals.portion11(w);
  return now>=1?0:(l.share??1)*Math.max(0,loanUntil42(w,l)-now)/(1-now);
 };
 const loans=modWorldLoans.onLoan22(w,t).reduce((s,p)=>s+(p.loan.must28?0:wage(p)*(1-share(p.loan))),0);
 const summer42=summerWeekly42(w,t),incoming=committed14(t)+summer42;
 // The annual run rate prices a signed handover with the new wage.
 // The current-year forecast still charges the outgoing wage until then.
 const weekly=t.roster.reduce((s,p)=>{
  if(modWorldMarket.agreement14(w,p)?.from===t.id)return s;
  if(p.loan?.must28)return s+p.loan.agreed17.weekly;
  return s+wage(p)*share(p.loan);
 },loans)+(t.deposits14?.reduce((s,x)=>s+x.weekly,0)||0)+summer42;
 const annual=t===future?cost:settlement(w,future,null,1,true);
 const operations=coach+staff+annual.operating+annual.maintenance+licenceCost42+modWorldFacilities.committed(w,t,true);
 const fixed=operations+unpaid11(t)+
  ((t.debt20||t.bank10?.borrowed)?charges10(w,t).service:0)+cost.interest;
 // A signed season ends with the old division. Quote a fresh season
 // instead of treating the last settlement as a continuing contract.
 const s=t.commerce9;
 const sponsor=t.pending22?0:s?.year===w.year&&s.closed?
  sponsorValue11(t,quote9(w,t,t.division===4?1:7,undefined,undefined,undefined,1,true),true):sponsor9(w,t);
 let field49;
 if(level!=null){
  // Price the next schedule and the next sponsorship separately.
  // Only rights are replaced by the manual rights selector in the UI.
  const home=level===4?1:7;
  const quote=quote9(w,future,home,undefined,undefined,undefined,1,true);
  const rights=d=>{
   if(d===level)return annual.rights;
   const gross=grossFixed44(w,t,d,rights41(w,t,d,true),true);
   return round9(gross-mediaCut44(w,t,gross,w.year+1));
  };
  field49={division:level,home,rights:annual.rights,income:annual.income,relief:annual.relief42,
   gates:gatePlan41(w,future,false,null,true),sponsor:sponsorValue11(future,quote,true),
   change:round9(annual.rights-cost.rights),
   advance:t.division>0?round9(rights(t.division-1)-cost.rights):0,
   setback:t.division<4?round9(cost.rights-rights(t.division+1)):0};
 }
 const outlook=outlook42(w,t,cost.income,sponsor,pending41,field49,range);
 // Distinguish the receipts this year from the wage budget one year
 // forward. Neither a field booking nor a sale rolls over on its own.
 if(t.site37?.field44?.hours||t.media44?.status==='signed'||w.tv44){
  const field=fieldUse44(w,t);
  outlook.current=round9(outlook.current+(field?.net||0)+fixedIncome11(w,t)-cost.rights);
 }
 const next=t.pending22?round9(cost.income+admission42(w,t,true)):outlook.estimated;
 const open=t.pending22&&modWorldCompetitions.registrationOpen42(w,t);
 const admission=open?admission42(w,t):0;
 const estimated=t.pending22&&!closed11(w,t)?round9(settlement(w,t).income+admission):next;
 return {weekly,committed14:incoming,summer42,coach,staff,capacity:estimated-fixed,operations,baseIncome:cost.income,income:estimated,next,admission,outlook};
}
// Cash to cover a NEW commitment before the season closes. The caller
// reserves unpaid transfer instalments once, alongside the fee. Neither
// expected sales nor the book value of the squad can fund today's deal.
// Test the current year independently of the recurring payroll ceiling.
function closingIncome42(w,t,risk=t.fiscal42?.year===w.year?t.fiscal42.risk:t.board20?.risk??0,gates=gatePlan41(w,t,true)){
 return Math.min(gates,gates*risk);
}
function closingRoom41(w,t,annual=0,start=w.day,budget){
 const today=t.cash-unpaid11(t);
 if(w.custom||closed11(w,t)||t.pending22)return today;
 const b=budget??budgetForecast(w,t);
 if(!b)return today;
 // Earned closing premiums are included only in the closing total. A board may
 // also count part of the uncollected domestic gate and sponsor upside.
 const sponsor=variableSponsor45(w,t);
 const risk=t.board20?.risk??0;
 const expected=b.prudent29-b.instalments-sponsor+closingIncome42(w,t)+risk*sponsor;
 const first=annual*(1-modWorldDeals.portion11(w,start));
 return round9(Math.min(today,expected-first));
}
// Plan in thousands of euros. Contract years include this season unless a
// transfer starts in the last window. Store no derived data in the save.
// Shared by the forecast and the actual movement of a signed player.
// The original contract changes only after the licensing decision.
function levelPay49(weekly,from,to){
 return to==null||from===to?weekly:modWorldDeals.euros17(weekly*(to<from?1.12:.88));
}
function horizon42(w,t,p,terms,summer,project49){
 const commitments=modWorldMarket.commitments14(w,t),signed=new Map(),sales=new Set(commitments.outgoing.map(x=>x.id));
 const future=w.summer42?.length?modWorldMarket.summers42(w,t):null;
 if(future)for(const x of future.outgoing)sales.add(x.id);
 const pending=terms.pending41,proposed=p?.id,loans=modWorldLoans.onLoan22(w,t);
 // A summer arrival and a compulsory purchase are signed after
 // licensing. They miss this movement, even with an indexed salary.
 const keep=(id,years,weekly,clauses)=>{
  const quoted=years>0&&clauses?.adjust?levelPay49(weekly,t.division,project49):weekly;
  signed.set(id,{years,weekly:quoted,clauses,prior49:weekly});
 };
 const own=q=>{
  if(q.id===proposed||sales.has(q.id)||q.coverSlot!=null)return;
  const years=q.contract-Number(!!pending?.has(q));
  keep(q.id,years-Number(!summer),wage(q),q.terms20);
 };
 for(const q of t.roster){
  if(q.id===proposed)continue;
  if(!q.loan)own(q);
  else if(q.loan.must28){
   const a=q.loan.agreed17;
   signed.set(q.id,{years:a.years,weekly:a.weekly,clauses:a.options20});
  }
 }
 for(const q of loans)if(!q.loan.must28)own(q);
 for(const a of commitments.incoming)keep(a.id,a.years,a.weekly,a.options20);
 // No current-season deduction on a contract starting next summer.
 // Keep covering those years even when the next proposal is shorter.
 let protectedYears=0;
 if(future)for(const a of future.incoming){
  protectedYears=Math.max(protectedYears,a.years);
  signed.set(a.id,{years:a.years,weekly:a.weekly});
 }
 const late=terms.summer42||!terms.renew&&(terms.start??w.day)>=164;
 const years=terms.loan&&!terms.must28?0:Math.max(0,(terms.years??1)-Number(!summer&&!late&&!terms.must28));
 if(terms.group44){
  // Wage durations remain individual even in a joint registration plan.
  for(const x of terms.group44)keep(x.report.id,x.years-1,x.weekly,x.options20);
 }else if(p){
  if(terms.loan||terms.summer42)signed.set(proposed,{years,weekly:terms.weekly,clauses:terms.options20});
  else keep(proposed,years,terms.weekly,terms.options20);
 }
 return {signed,years,protectedYears};
}
// Each returning player can take one place only. Vacant places retain their
// own wage reference. If a reserve steps up, budget the resulting gap on the
// bench separately. Neither estimate creates a player or a payment.
function succession42(w,t,p,terms){
 const current=modWorldRecruitment.squad42(w,t);
 const own=t.roster.filter(q=>q.contract>0&&q.coverSlot==null);
 const present=new Set(own.map(q=>q.id));
 const slots=current.five.concat(current.bench);
 for(const q of own)if(!slots.some(x=>x.id===q.id))slots.push(q);
 const depth=modWorldRecruitment.squad42(w,t,1);
 const incoming=new Map(depth.five.concat(depth.bench).filter(q=>!present.has(q.id)).map(q=>[q.id,q]));
 if(terms.group44)for(const x of terms.group44)incoming.set(x.report.id,x.report);
 else if(p?.id&&!present.has(p.id)){
  const here=t.intake14?.players?.includes(p);
  const known=here||p.confidence!=null?p:modWorldRecruitment.report9(w,t,p);
  if(terms.loan&&!terms.must28){
   // A rented starter can leave a sporting gap even in a full squad.
   const i=slots.findIndex(q=>modCorePlayers.overall(q)<modCorePlayers.overall(known));
   slots.splice(i<0?slots.length:i,0,known);
  }else incoming.set(p.id,known);
 }
 const pay=q=>{
  const rating=modCorePlayers.overall(q);
  return w.labour11?.[rating]||modCorePlayers.scale11(rating);
 };
 const starters=slots.slice(0,5),bench=slots.slice(5);
 return (signed,year)=>{
  const present=q=>signed.get(q.id)?.years>=year;
  const cover=[...incoming.values()].filter(present).concat(bench.filter(present));
  cover.sort((a,b)=>modCorePlayers.overall(a)-modCorePlayers.overall(b));
  const vacancies=starters.filter(q=>!present(q));
  let replacement=0,rotation=0,step=0;
  const missing=Math.max(0,5-starters.length+vacancies.length-cover.length);
  const openings=[];
  for(const q of vacancies){
   const substitute=cover.pop(),reference=pay(q);
   if(substitute)step+=Math.max(0,reference-pay(substitute));
   else replacement+=reference;
   openings.push({id:q.id,successor:substitute?.id??null,annual:round9(52*reference)});
  }
  // An incoming player can equally fill an existing hole or back up a
  // promoted reserve. No price is invented for an unknown empty shirt.
  for(let n=starters.length;n<5&&cover.length;n++)cover.pop();
  const free=new Set(cover.map(q=>q.id));
  const extras=cover.filter(q=>incoming.has(q.id));
  for(const q of bench)if(!free.has(q.id)&&!extras.pop())rotation+=pay(q);
  return {openings,missing,starters:round9(52*replacement),rotation:round9(52*rotation),upgrade:round9(52*step)};
 };
}
function entryCase42(w,t,p,terms){
 // A single signature tests immediate eligibility. A complete package
 // can also compare the registered group expected by the deadline.
 if(!p?.id||w.registered42===w.year||w.custom||w.finished||w.day>=modWorldCompetitions.cupDays[0]||
    t.insolvent22||t.withdrawn22===w.year||terms.renew||terms.summer42||(terms.start??w.day)>w.day||
    t.roster.some(x=>x.id===p.id)||t.founded21?.wait42===w.year)return null;
 const C=modWorldCompetitions;
 if(t.pending22&&!C.registrationOpen42(w,t))return null;
 // Individual bids only count immediate registrations. A joint forecast
 // uses the same medical estimates and known return dates as Planning.
 const board={...t,roster:t.roster.filter(a=>a.coverSlot==null)};
 const vacancies=terms.group44?modWorldRecruitment.entryGap44(w,t):C.registrationGap42(w,board);
 if(!Number.isFinite(vacancies)||vacancies<1)return null;
 const prospects=terms.group44?.map(x=>x.report)??[p];
 const seen=new Set(board.roster.map(x=>x.id));
 for(const candidate of prospects){
  if(!candidate.id||seen.has(candidate.id)||candidate.coverSlot!=null)return null;
  seen.add(candidate.id);
 }
 const trial={...board,roster:board.roster.concat(prospects.map(q=>({...q,contract:1})))};
 const theirDay=C.cupDays[0]-1;
 const timely=q=>!(q.injuredUntil>theirDay||q.suspended20>theirDay);
 const missing=terms.group44?Math.max(0,vacancies-prospects.filter(timely).length):C.registrationGap42(w,trial);
 if(missing>=vacancies)return null;
 const unregistered=settlement(w,{...t,pending22:true});
 const active=settlement(w,{...t,pending22:false});
 const loss=round9(active.income-unregistered.income-active.operating+unregistered.operating);
 return {vacancies,loss,missing,completes:missing===0};
}
// Only the portion after the handover changes employer or wage. The
// final pay run and a mid-week comparison use the same boundaries.
function proposalPay43(w,p,terms,portion=1,base=0){
 if(!p||terms.summer42)return 0;
 // An open offer only starts earning on the proposed registration date.
 // Use the ordinary fractional pay weeks and round after adding the group.
 const cost=delta=>round9(payEuro45(base+delta)-payEuro45(base));
 if(terms.group44)return cost(52*terms.group44.reduce((sum,x)=>
  sum+x.weekly*Math.max(0,portion-modWorldDeals.portion11(w,x.due??w.day)),0));
 const start=modWorldDeals.portion11(w,terms.start??w.day);
 const until=terms.loan?Math.min(portion,loanUntil42(w,terms)):portion;
 const part=Math.max(0,until-start);
 const full=terms.loan&&terms.must28?Math.max(0,until-Math.max(start,modWorldDeals.portion11(w,modWorldLoans.optionDay14(w)))):0;
 const change=terms.loan?(terms.share??1)*wage(p)*(part-full)+(terms.weekly||0)*full:
   ((terms.weekly||0)-(terms.renew?wage(p):(terms.relief||0)/52))*part;
 return cost(change*52);
}
// One calculation for the board and its visible scenario. Later advances
// remain in the full commitment but fall outside this first payday.
function groupRoom44(w,t,p,terms,held=0,heldPay=0){
 const pay=shortTerm42(w,t);
 const at=modWorldDeals.portion11(w,pay.day);
 const firstPay=proposalPay43(w,p,terms,at,signedPayroll43(w,t,pay.day,at,true));
 const dueFees=terms.group44.reduce((n,x)=>n+(x.due<=pay.day?x.fee:0),0);
 const room=round9(t.cash-dueNow42(w,t)-dueFees-held-pay.total+payCoverage42(w,t,pay)-firstPay-pay.weeks*heldPay);
 return {firstPay,room:room===0?0:room,day:pay.day};
}
// A single reserve supports the entire contract. Spend invoices on their
// actual date. Estimates of replacement and conditional items are notes,
// never additional invoices or vetoes on a contract.
// Only the unpaid part of a compulsory purchase is a commitment.
function loanBills44(t){
 return t.roster.reduce((n,x)=>n+(x.loan?.must28?modWorldLoans.due42(x.loan):0),0);
}
function reserved44(w,t,loans=loanBills44(t)){
 return round9(modWorldDeals.due20(w,t)+loans+changeDue49(w,t)+signingDue49(w,t));
}
// The current account already carries daily debit interest. A bank may
// cover a player transaction until the next payroll from demonstrable,
// uncollected proceeds. This is a spending limit, never a cash posting.
// Price it again on acceptance: the previous purchase has already
// reduced cash and its wages are now part of the payroll.
// Only a synchronous read-only market list may share its quote.
// Applications, acceptances, postings and later screens reprice it.
let scan44=null;
function withBridge44(w,t,read){
 const previous=scan44;
 try{
  scan44={w,t,quote:null};
  return read();
 }finally{scan44=previous}
}
function bridgeLine44(w,t,budget){
 if(!budget&&scan44?.w===w&&scan44.t===t)return scan44.quote??=lineTerms44(w,t);
 return lineTerms44(w,t,budget);
}
function lineTerms44(w,t,budget){
 const F=modWorldLicence,D=modWorldDeals;
 const cash=round9(t?.cash||0),arrears=t?modWorldCoachFinance.arrears45(w,t):0;
 const off={day:null,room:cash,line:0,backed:false,arrears,receipts:0,claims:0,obligations:0,
  net:0,secured:cash,shortage:Math.max(0,-cash),structural:0,yearEnd44:cash,loan:0};
 if(!t||w.custom||t.insolvent22||t.withdrawn22===w.year||!w.strength?.[t.country]||t.outside42)
  return {...off,reason:'Geen actieve clubrekening.'};
 const b=budget??budgetForecast(w,t),loan=charges10(w,t);
 const pay=shortTerm42(w,t),day=pay.day,closed=day==null||w.day>=end16(w);
 const enrolled=!t.pending22&&(w.registered42===w.year||
    t.site37?.desk42?.year===w.year&&t.site37.desk42.confirmed);
 const sponsor=enrolled&&t.commerce9?.year===w.year?guaranteedSponsor11(w,t):0;
 const independent=!!t.site37?.letting42?.independent44;
 const fixed=fraction=>enrolled?accruedIncome42(w,t,fraction):independent?venueIncome42(w,t,fraction):0;
 const receiptsAt=fraction=>round9(Math.max(0,round9(fixed(fraction))-paidIncome11(w,t))+
    Math.max(0,round9(sponsor*fraction)-paidSponsor11(w,t)));
 const receipts=closed?0:receiptsAt(D.portion11(w,day));
 // A forecast or a future conditional promotion cannot secure a draw.
 // A transfer debtor must actually have the money beyond its own
 // competing invoices, deferred tickets and immediately due payroll.
 const transfer=(w.globe20?.bills||[]).some(x=>x.from===t.id&&!x.estate22);
 const claims=transfer?F.liquidClaims43(w,w.year+Number(closed),closed?1:day,true).get(t.id)||0:0;
 const deferred=t.commerce9?.year===w.year?t.commerce9.deferred||0:0;
 const purchases=loanBills44(t);
 let now=0,later=0,incoming=0;
 for(const x of w.globe20?.bills||[]){
  if(!billDue29(w,x))continue;
  if(x.to===t.id){
   if(x.year<w.year+Number(closed)||x.year===w.year+Number(closed)&&(x.day??1)<=(closed?1:day))now+=x.amount;
   if(x.year!==w.year)later+=x.amount;
  }
  if(x.from===t.id&&x.year===w.year)incoming+=x.amount;
 }
 const purchaseNow=closed||day>=modWorldLoans.optionDay14(w)?purchases-t.roster.reduce((s,p)=>
  s+(p.loan?.must28&&!closed?p.loan.purchase42?.later||0:0),0):0;
 const held=closed?0:modWorldCoachFinance.held45(w,t,day);
 const signing=signingDue49(w,t);
 const obligations=round9(pay.total-held+now+purchaseNow+(closed?licenceCost42+signing:0));
 const net=round9(receipts+claims-obligations),secured=round9(cash+net),shortage=Math.max(0,-secured);
 const reserved=round9(deferred+reserved44(w,t));
 const outstanding=round9(Math.max(0,reserved-now-purchaseNow-(closed?signing:0)));
 // Compare the remaining year with the bills that survive it.
 // prudent29 already includes every current-season outgoing invoice,
 // accrued wages and the current bank instalment. Do not charge twice.
 const postponed=t.roster.reduce((s,p)=>s+(p.loan?.must28?p.loan.purchase42?.later||0:0),0);
 const unsupported=enrolled?0:Math.max(0,b.income-(independent?venueIncome42(w,t):0));
 const bonus=enrolled?variableSponsor45(w,t):Math.max(0,sponsor9(w,t)-b.sponsorPaid11);
 const yearEnd44=closed?round9(secured-outstanding):
  round9(b.prudent29-incoming+claims-bonus-deferred+(b.refund45||0)-later-postponed-signing);
 // Before registration an operating plan may include conditional
 // rights. A bank may not advance against an unconfirmed entry.
 const bankEnd44=round9(yearEnd44-unsupported);
 const lending=lenderLevel49(w,t);
 const annual=settlement(w,lending,null,1,true),contract=contract11(w,t);
 const coach=modWorldCoachFinance.forthcoming49(w,t)?.pay??contract?.renew22?.pay??contract?.pay??D.managerCost21(w,t);
 const staff=Math.round(marketIncome(w,lending)*(.008+t.manager*.000067));
 const signed=horizon42(w,t,null,{},true).signed;
 const wages=[...signed.values()].reduce((s,x)=>s+x.weekly,0);
 // A regular home gate belongs in the annual operating outlook, never
 // in the short-term collateral or cash available for a player.
 const structural=round9(annual.income+sponsor+gatePlan41(w,lending,false,null,lending!==t)-annual.operating-annual.maintenance-licenceCost42-staff-coach
  -52*wages-loan.service-loan.overdraftInterest-modWorldFacilities.committed(w,t,true));
 const due=dueNow42(w,t);
 // A payroll already due today must clear today, even when the next
 // cumulative pay calculation also includes the following wage week.
 const fraction=D.portion11(w),week=Math.round(52*fraction);
 const same=!closed&&week>0&&D.payDay11(w,week)===w.day;
 const current=same?Math.max(0,round9(signedPayroll43(w,t,w.day,fraction)-(t.flows?.playerCost11||0)))+
  (contract?.club===t.id?D.dueSalary10(w,contract,fraction):0):0;
 const today=same&&current>0?round9(cash+receiptsAt(fraction)-current-due-arrears):Infinity;
 const backed=!arrears&&!due&&today>=0&&secured>=0&&bankEnd44>=0;
 const reason=closed?'Bij de jaarafrekening stopt de mogelijkheid om via de bank rood te staan.':
  arrears||due?'Betaal eerst vervallen lonen en termijnen.':
  F.banned(t,w.year)||t.watch11?.level>=3?'De bestaande beperking staat geen nieuwe roodstand toe.':
  !enrolled?'De bank telt de competitie-inkomsten pas mee na de inschrijving.':
  today<0||secured<0?'De vaste inkomsten dekken de eerstvolgende betalingen niet.':
  bankEnd44<0?'Na de vaste lasten en termijnen is de jaarafrekening niet gedekt.':'';
 const days=closed?0:Math.max(0,day-w.day);
 const view={day,days,weeks:pay.weeks,receipts,claims,obligations,net,secured,shortage,structural,awaitingEntry44:!closed&&!enrolled,today44:Number.isFinite(today)?today:null,
  yearEnd44,bankEnd44,loan:loan.service,arrears,backed,outstanding,reason,room:cash,line:0};
 if(!reason){
  view.room=drawRoom44(w,t,view,0);
  view.line=round9(view.room-cash);
  if(!view.line)view.reason='Na reservering voor bestaande afspraken is geen extra krediet beschikbaar.';
 }
 return view;
}
function drawRoom44(w,t,q,weekly){
 if(q.reason||!Number.isFinite(weekly))return t.cash;
 const extra=Math.max(0,weekly),cash=round9(t.cash);
 const salary=round9(52*extra*(1-modWorldDeals.portion11(w)));
 const free=Math.min(q.today44??Infinity,q.secured-q.outstanding-q.weeks*extra,q.bankEnd44-salary);
 const rate=.04*q.days/end16(w);
 // Interest is charged only on the part below zero and rounded down
 // here to whole available euros. Actual charges use actual euro-days.
 const amount=Math.floor(1000*(free+cash*rate)/(1+rate)+1e-7)/1000;
 return amount>=0?Math.max(cash,amount):cash;
}
function bridgeRoom44(w,t,weekly=0,needed=Infinity){
 if(t.cash>=needed)return t.cash;
 return drawRoom44(w,t,bridgeLine44(w,t),weekly);
}
function strain44(w,t){
 const b=budgetForecast(w,t),q=bridgeLine44(w,t,b);
 const before=w.day<=17&&w.registered42!==w.year&&!t.pending22;
 const pay=before?shortTerm42(w,t):null;
 const urgent=before?Math.max(0,q.shortage-Math.max(0,payCoverage42(w,t,pay)-q.receipts)):q.shortage;
 const risk=Math.max(urgent,q.arrears,-q.yearEnd44,0);
 return risk/(risk+Math.max(1,b?.income||0));
}
// A single, short offer can contain a loss on passes ALREADY paid for.
// The avoided refund only affects the year-end comparison. No gate,
// transfer, or sale of property is a receipt in the payroll calendar.
function rescueHome45(w,t,p,terms,row,today,earmarked,lender){
 const h=row.home45,G=modWorldFacilities,V=modWorldLicence,x=terms.options20;
 const gross=Object.keys(G.buildings).reduce((n,k)=>n+(
  k==='stand'||k==='training'&&fieldUse44(w,t)?.net>0?0:G.saleValue(w,t,k)),0);
 // Do not pledge a ground or a school lease, a site under construction,
 // or the equity already needed by the bank or other known creditors.
 h.security=round9(Math.max(0,gross-earmarked-(lender.principal-lender.due)));
 // Stress-test appearance premiums on the published schedule, including
 // away matches. No minutes, goals or results are booked in advance.
 const available=coverageDates45(w,t);
 let first=Infinity;
 h.appearances=0;
 for(const f of calendar42(w,t)){
  if(f.sc||f.withdrawn22||f.day<w.day||f.type==='intl'||f.type==='friendly'||
    terms.loan&&f.day>=(terms.end42??Infinity)||available(f.day,'usual')!==4)continue;
  h.appearances+=available(f.day,'usual',true);
  if(f.h===t.id&&t.commerce9.covered.includes(f.id)&&available(f.day,'early')===4)first=Math.min(first,f.day);
 }
 h.gap=round9(Math.max(0,-row.downside+row.conditional+h.appearances));
 if(!(h.protected>h.cost+h.loss+h.appearances)||!(terms.weekly>0)||terms.years!==1||terms.renew||terms.summer42||
    terms.group44||terms.loan&&(terms.must28||terms.option!=null)||terms.instalment||terms.relief||
    x&&(x.extra||x.extend||x.split||x.appearance||x.goal28||x.europe28||x.title28||x.promotion)||
    (terms.start??w.day)!==w.day||w.day>=164||w.finished||w.custom||t.pending22||t.insolvent22||
    t.withdrawn22===w.year||unpaid11(t)||t.watch11?.level>=3||h.security<h.gap||
    t.cash<dueNow42(w,t)+h.cost||!V.permit11(w,t,terms.loan?'loan':'transfer',terms.fee||0,52*terms.weekly).ok)return false;
 // Measure every invoice and pay run without a single future spectator.
 // Never cause a fresh negative pay date. Existing gaps must be smaller
 // than accessible recovery measures, including the no-return downside.
 const preview={today,rows:[{...row,without:row.cash}]};
 const {events}=paymentCalendar43(w,t,p,terms,preview,end16(w))[0];
 for(const e of events)if(e.cash<0){
  h.gap=Math.max(h.gap,-e.cash);
  if(e.without>=0||e.kind!=='pay'||e.day<=first||h.gap>h.security)return false;
 }
 return true;
}
function riskMessage49(rows){
 const risk=rows.find(r=>r.downside-r.conditional<-.0001);
 if(!risk)return '';
 const gap=round9(risk.conditional-risk.downside);
 const terms=risk.conditional>0?' en betaling van alle voorwaardelijke clausules':'';
 return 'Bij tegenvallers'+terms+' kan in seizoen '+risk.year+' een tekort van '+cash(gap)+' ontstaan.';
}
function commitment42(w,t,p=null,terms={},budget,through43=1){
 const summer=closed11(w,t)||w.finished&&terms.renew;
 const upfront=terms.fee??0,extra=terms.instalment??0;
 const owner=w.owner21?.active===t.id&&!terms.delegated;
 const due=dueNow42(w,t);
 const loanBills=loanBills44(t);
 const today=t.cash-upfront,reserved=reserved44(w,t,loanBills);
 const need=upfront>0&&today<due+unpaid11(t)-.0001;
 const eligible=!terms.loan||!terms.must28&&!terms.purchase42;
 const bridge=need&&eligible&&!terms.summer42&&!summer&&p?bridgeLine44(w,t,budget):null;
 const extraWage=terms.group44?terms.group44.reduce((s,x)=>s+x.weekly,0):
  terms.loan&&p?wage(p)*(terms.share??1):(terms.weekly||0)-(terms.renew&&p?wage(p):0);
 const covered=bridge?.line>0&&drawRoom44(w,t,bridge,extraWage)>=upfront+extra;
 const bridge44=covered?round9(Math.min(upfront,Math.max(0,-today))):0;
 const interest44=covered?round9(bridge44*.04*bridge.days/end16(w)):0;
 const hard=!Number.isFinite(upfront)||upfront<0||!Number.isFinite(extra)||extra<0?'Ongeldige betaling.':
  need&&!covered?'Na opeisbare termijnen en achterstallige lonen is de directe betaling niet mogelijk.':'';
 const free=round9(today-reserved-unpaid11(t));
 const review=terms.pending41&&new Set(terms.pending41).add(p);
 const plan=wagePlan10(w,t,review),policy=modWorldDeals.careerSupport21(w,t);
 const level49=plan.outlook.field49?.division;
 const {signed,years,protectedYears}=horizon42(w,t,p,terms,summer,level49);
 const nextWeekly49=p&&!terms.group44?signed.get(p.id)?.weekly:undefined;
 const succession=succession42(w,t,p,terms);
 const lender=charges10(w,t),boards=t.board20||{};
 const finance=boards.finance??.5,risk=policy.risk,ambition=boards.ambition??.5;
 const authority=policy.room+(terms.priority?(1-policy.room)*risk*ambition:0);
 const rows=[];
 // Compare with the actual expiring contract, not an imaginary saving
 // on an unsigned replacement. The old wage stops at its original end.
 const existing=terms.renew&&p&&!terms.loan&&!terms.summer42&&
  t.roster.find(q=>q.id===p.id&&!q.loan&&q.contract>0&&q.coverSlot==null);
 const renewal=existing&&!modWorldMarket.agreement14(w,existing);
 const oldYears=renewal?existing.contract-Number(!summer)-Number(!!terms.pending41?.has(existing)):0;
 const priorWeekly49=renewal&&existing.terms20?.adjust?levelPay49(wage(existing),t.division,level49):renewal?wage(existing):0;
 let delta=-upfront;
 let principal=summer?lender.principal:lender.principal-lender.due;
 // Arrears carried across the closing date are still outstanding.
 const change=changeDue49(w,t);
 const opening=summer?round9(today-unpaid11(t)-change):today;
 let limit=Math.max(1,years,through43),cash=opening,downside=opening,upside=opening;
 const outlook=plan.outlook;
 const projected49=clubAtLevel49(t,outlook.field49?.division);
 // Display the full upside if every tie is won. Even an ambitious board
 // can rely only on the assessed value of an unsettled sporting prize.
 const windfall=summer?0:outlook.cup+outlook.prize-outlook.expected;
 const purchase=terms.loan&&terms.must28?modWorldLoans.due42(terms):0;
 const later=terms.loan&&terms.must28?terms.purchase42?.later||0:0;
 const loanDue=purchase-later;
 const conditionalCost=l=>l.option-(l.purchase42?.advance||0)-(l.purchase42?.deposit||0);
 // This year's forecast already pays the first part of a compulsory
 // purchase. If the books have closed, any unsettled part still falls
 // to the next period. Deposits and advances have already left the bank.
 const postponed=t.roster.filter(q=>q.loan?.must28).reduce((n,q)=>n+(q.loan.purchase42?.later||0),0);
 const nextBills=extra+(summer?loanBills+purchase:postponed+later);
 const signing=signingDue49(w,t);
 let backing=free+loanBills-nextBills,earmarked=nextBills+signing;
 let warning='',reason='',late49=0;
 // The parent bears all wages and match bonuses on a plain zero-share
 // loan. The player returns before the operating charge. Distinguish an
 // existing cash gap from a new bill, also when prior invoices run on.
 // A recall penalty, even a contingent purchase or an agreed signature
 // still needs the ordinary review. The licence gate is separate.
 let noCostLoan=false;
 const loans=options=>options.filter(l=>l.purchase42).reduce((n,l)=>n+conditionalCost(l),0);
 const options=t.roster.filter(q=>q.id!==p?.id&&q.loan?.option!=null&&!q.loan.must28&&!missedPurchase45(w,q,t)).map(q=>q.loan);
 if(terms.loan&&terms.option!=null&&!terms.must28)options.push({...terms,agreed17:terms});
 const addOns=c=>c?(c.title28||0)+(c.europe28||0)+(c.promotion||0):0;
 const currentAddOns=c=>addOns(c)-(outlook.award45.settled?c?.title28||0:0);
 const openingBills44=new Map([[1,nextBills+signing]]);
 const contingent=terms.group44?terms.group44.reduce((n,x)=>n+(x.options20?.extra||0),0):terms.options20?.extra||0;
 const invoices=new Map([[1,nextBills]]),conditional=new Map([[1,promisedPromotion42(w,t)+contingent]]);
 for(const bill of w.globe20?.bills||[])if(bill.to===t.id){
  const n=Math.max(summer?1:0,bill.year-w.year);
  const book=billDue29(w,bill)?invoices:conditional;
  if(book===conditional&&bill.year<=w.year)continue;
  if(book===invoices&&n>0){
   earmarked+=bill.amount;
   if((bill.day??1)<=1||bill.year<w.year+n)openingBills44.set(n,(openingBills44.get(n)||0)+bill.amount);
  }
  book.set(n,(book.get(n)||0)+bill.amount);
  if(n<=5)limit=Math.max(limit,n);
 }
 // One player contract can span four full seasons and a unilateral
 // option. Outlying legacy dates still encumber the liquid reserve.
 for(const deal of signed.values())limit=Math.max(limit,Math.min(5,deal.years+Number(!!deal.clauses?.extend)));
 for(const l of options)limit=Math.max(limit,l.agreed17?.years||0);
 // Keep servicing the outstanding principal in the same forecast that
 // covers a four-season contract and its option. A short new offer must
 // not erase debt service just because the own squad expires earlier.
 for(let debt=principal,i=1;debt>0&&i<=5;i++){
  limit=Math.max(limit,i);
  debt-=principal10(debt);
 }
 if(!summer){
  const b=budget??budgetForecast(w,t);
  const charge=proposalPay43(w,p,terms,1,b.rawPay45);
  const added=p&&!terms.renew&&!terms.summer42&&(!terms.loan||heldLoan45(terms))?
   terms.group44?.length??Number(!t.roster.some(x=>x.id===p.id&&!x.loan)):0;
  let overhead=0;
  if(added&&b.closingSize45!=null){
   const fixed=marketIncome(w,t),n=b.closingSize45;
   const increase=rosterCost45(t,fixed,n+added)-rosterCost45(t,fixed,n);
   if(increase)overhead=t.division===4?
    round9(settlement(w,t,null,1,false,n+added).operating-b.operations+(b.planned37||0)):increase;
  }
  // An immediate signature can replace an existing title clause. A
  // summer agreement and a loan option settled after licensing cannot.
  const titleCost=b.title45&&p&&!terms.summer42&&!terms.loan?
   (terms.group44?terms.group44.reduce((n,x)=>n+(x.options20?.title28||0),0):
    (terms.options20?.title28||0)-(existing?.terms20?.title28||0)):0;
  const payroll=round9(b.remaining11+charge),instalments=invoices.get(0)||0;
  const sponsor=variableSponsor45(w,t);
  const aid=payrollShare42(w,t,1,b.payroll+charge)-(b.wageAid42||0);
  // Remove incoming terms without cancelling an advance we must repay.
  const base=round9(b.closing-b.instalments-(b.repay45||0)-(b.held49||0)-b.proceeds-b.merit-sponsor-charge-titleCost-overhead-upfront-loanDue+aid-interest44);
  const income=b.income+aid-b.fixed11+Math.max(0,sponsor9(w,t)-sponsor-b.sponsorPaid11);
  const booked=outlook.entry,passes=b.passes45??passes45(w,t);
  const addedDates=p&&passes.risk45?passes45(w,t,p,terms):passes;
  const gates=gatePlan41(w,t,true,addedDates);
  const saved=round9(passes.refund-addedDates.refund);
  // If signing this particular player makes an open, pending entry
  // immediately registrable, apply the known net rights once, only in
  // the projected season. Never credit today's balance or the downside.
  const entry=plan.admission||terms.group44?entryCase42(w,t,p,terms):null;
  const admission=entry?.completes?plan.admission:0;
  const ordinary=round9(booked+closingIncome42(w,t,undefined,gates)+sponsor*risk+outlook.merit+outlook.expected*risk+admission);
  upside=round9(base+saved+booked+outlook.cup+outlook.prize+closingIncome42(w,t,1,gates)+sponsor+outlook.award45.high+admission-instalments);
  cash=round9(base+saved+ordinary-instalments);
  downside=round9(base+booked+closingIncome42(w,t,0,gates)+outlook.award45.low-instalments);
  const total=round9(today+income-base-saved);
  rows.push({year:w.year,income:round9(income+ordinary),payroll,fixed:round9(total-payroll),instalments,
   conditional:loans(options)+(b.loanRisk45||0)+(conditional.get(0)||0)+t.roster.concat(modWorldLoans.onLoan22(w,t)).reduce((v,q)=>
     v+(q.loan&&(q.loan.owner!==t.id||q.loan.must28)||q.id===p?.id?0:currentAddOns(q.terms20)),0)+
     (terms.group44?terms.group44.reduce((n,x)=>n+currentAddOns(x.options20),0):terms.loan||terms.summer42?0:currentAddOns(terms.options20)),
   option:options.reduce((sum,l)=>sum+(l.purchase42?0:l.option),0),cash,downside,upside,remaining:true});
  if(entry)rows[0].registration42=entry;
  if(saved>0){
   const safe=round9((passes.early45??passes.refund)-(addedDates.early45??addedDates.refund));
   const loss=round9(Math.max(0,gatePlan41(w,t,true,passes)-gates));
   rows[0].home45={dates:addedDates.dates-passes.dates,refund:saved,protected:Math.min(saved,safe),loss,
    cost:round9(upfront+extra+purchase+charge+overhead+titleCost+interest44),security:0,gap:0,relief:false};
  }
  if(renewal){
   delta=round9(delta-charge-titleCost+aid);
   rows[0].without=round9(cash-delta);
   rows[0].delta=delta;
  }
  // When rebuilding a team ahead of admission, revenue is contingent on
  // registration. Do not book the projected league package as cash.
  noCostLoan=!!(p&&terms.loan&&terms.share===0&&terms.option==null&&!terms.must28&&!terms.purchase42&&
   !terms.penalty42&&!terms.renew&&!terms.summer42&&!terms.group44&&!terms.weekly&&!terms.options20&&
   !years&&!upfront&&!extra&&!charge&&!overhead&&!titleCost&&!hard&&!t.insolvent22&&!w.custom);
  if(cash<-.0001)warning='Er dreigt een tekort bij de jaarafrekening.';
  if(warning&&cash+Math.max(0,upside-windfall-cash)*risk*ambition<-.0001){
   // A zero-fee wage cut or continuation cannot deepen a shortfall at
   // any existing pay date. Wage matching only reimburses a share of
   // each euro. A fee must also clear each intervening pay date. New
   // contract years still face their own funding decision below.
   const saving=renewal&&delta>=0&&!hard&&!t.insolvent22&&!w.custom&&(!upfront||
    paymentCalendar43(w,t,p,terms,{rows,today})[0].events.every(e=>e.cash>=Math.min(0,e.without)));
   if(!saving&&!noCostLoan)reason=warning;
   // Only the actual proposed group can be compared with losing entry.
   // An unsigned vacancy has no known price, salary or payment date.
   const route=!t.pending22&&!hard&&upside-windfall>=0&&(entry||entryCase42(w,t,p,terms));
   if(route?.completes&&route.loss>0&&charge>=0){
    const cost=upfront+charge+extra+purchase;
    const pay=terms.group44?null:shortTerm42(w,t);
    const enough=pay?t.cash-due-pay.total>=upfront+pay.weeks*(terms.weekly||0):groupRoom44(w,t,p,terms).room>=0;
    const exposure=Math.max(0,route.loss-cost)*risk*ambition;
    if(enough&&cash+exposure>=0){
     reason='';
     warning='Risico op een tekort. Zonder tijdige inschrijving vervallen ook de competitierechten.';
     rows[0].registration42={...route,cost:round9(cost),residual:cash};
    }
   }
  }
  const home=rows[0].home45;
  if(home&&reason&&!hard&&rescueHome45(w,t,p,terms,rows[0],today,earmarked,lender)){
   home.relief=true;reason='';
   warning='Ook met dit contract kan de club geld tekortkomen.';
  }
  // Both free cash and the projected closing cash already allow
  // for the approved move. Release its reserve when it falls due.
  backing+=round9(base+saved+ordinary-today+unpaid11(t)+change);
 }
 // Retain a share of free cash only. Money set aside for a firm bill
 // is unavailable to other plans but can pay that very bill. Release it
 // as the matching invoice is charged. Never reserve a conditional bonus.
 const liquid=Math.max(0,cash);
 earmarked=Math.min(liquid,earmarked);
 const buffer=(1-authority)*(liquid-earmarked);
 for(let i=1;i<=limit;i++){
  const due=principal10(principal),service=round9(due+charge10(1000*principal,.055,1));
  principal-=due;
  const arrival=i===1?signing:0;
  const fixed=round9(plan.operations+service+arrival);
  let payroll=0,option=0,bonuses=0,indexed49=0,levelCost49=0;
  for(const x of signed.values()){
   const c=x.clauses;
   if(x.years>=i){
    payroll+=52*x.weekly;
    if(c?.adjust&&x.prior49!=null){
     indexed49++;levelCost49+=52*(x.weekly-x.prior49);
    }
    bonuses+=addOns(c);
   }else if(c?.extend&&x.years===i-1)option+=52*x.weekly;
  }
  for(const l of options)if(l.agreed17?.years>=i)option+=52*l.agreed17.weekly;
  const cover=succession(signed,i);
  const instalments=invoices.get(i)||0;
  earmarked=Math.max(0,earmarked-instalments-arrival);
  // The investor buys a single year. Add the rights back after it expires.
  const restored=i>1&&t.media44?.status==='signed'&&t.media44.year===w.year?
   settlement(w,{...projected49,pending22:false},null,1,true).ceded44:0;
  const renewal44=restored+tvRoll44(w,projected49,i,true);
  const planned=round9((i===1||t.pending22?plan.next:outlook.later)+renewal44);
  const margin=planned-fixed-payroll;
  const annual=cover.starters+cover.rotation+cover.upgrade;
  // Opening invoices and the licence fall due before any new wage-week
  // receipts. A positive year end may still conceal a cash gap on day 1.
  const dayOne44=round9(cash-(openingBills44.get(i)||0)-licenceCost42);
  // Only prior seasons can provide upside before an opening debit.
  const openingVenture=Math.max(0,upside-windfall-cash)*risk*ambition;
  cash=round9(cash+margin-instalments);
  downside=round9(downside+(t.pending22?0:renewal44)+(i>1?outlook.laterLow:outlook.cautious)-fixed-payroll-instalments);
  upside=round9(upside+(t.pending22?0:renewal44)+(i>1?outlook.laterHigh:outlook.ambitious)-fixed-payroll-instalments);
  rows.push({year:w.year+i,dayOne44,annual:round9(annual),payroll:round9(payroll),fixed,income:planned,
   instalments,option:round9(option),conditional:round9(bonuses+(conditional.get(i)||0)),cash,downside,upside,cover});
  if(indexed49)rows.at(-1).level49={count:indexed49,change:round9(levelCost49)};
  const previous=delta;
  if(renewal){
   delta=round9(delta+52*((i<=oldYears?priorWeekly49:0)-(i<=years?nextWeekly49:0))-(i===1?extra:0));
   rows.at(-1).without=round9(cash-delta);
   rows.at(-1).delta=delta;
  }
  const extraDue=i===1?extra+(summer?purchase:later):0;
  if(i<=years||i<=protectedYears||instalments){
   if(!warning&&cash<-.0001)warning='Voor seizoen '+(w.year+i)+' zijn extra inkomsten of besparingen nodig.';
   // Only the authorised slice of current reserves, plus an uncertain
   // upside an ambitious board is prepared to rely on. No vacant-shirt bill.
   const venture=Math.max(0,upside-windfall-cash)*risk*ambition;
   const cheaper=renewal&&i<=oldYears&&previous>=(i===1?extra:0)&&delta>=0;
   if(!reason&&!cheaper&&!noCostLoan&&cash+venture<buffer+earmarked-.0001)reason='Het bestuur wil meer reserve houden voor seizoen '+(w.year+i)+'.';
   if(dayOne44<0){
    const gap='De club heeft op '+fullDay49(w,w.year+i,1)+' onvoldoende geld voor de betaling.';
    warning||=gap;
    // Do not block a saving or an unrelated renewal because of prior
    // bills. A NEW deferred payment needs a credible cash path at opening.
    if(extraDue&&(!renewal||previous<extraDue)&&dayOne44+openingVenture<-.0001)reason||=gap;
   }
   // The liquid backing already excluded the earmarked fee in free.
   backing+=margin+arrival;
  }
  // The proposal has its own test above. Its payment consumes cash
  // but isn't itself an earlier obligation. Day-one invoices arrive
  // before the new wage year, even when the annual balance is positive.
  const priorDue=Math.max(0,Math.min((openingBills44.get(i)||0)-extraDue,-dayOne44));
  if(i<=years){
   if(priorDue>0)rows.at(-1).priorDue49=round9(priorDue);
  }else{
   // A short new offer can still consume an earlier signature's
   // funding. Count only contracted pay, debt service and invoices.
   const uncovered=Math.max(priorDue,Math.min(payroll+service+instalments+arrival-extraDue,-cash));
   if(uncovered>0){
    late49=Math.max(late49,round9(uncovered));
    if(!warning)warning='In seizoen '+(w.year+i)+' dreigt een tekort bij het betalen van bestaande verplichtingen.';
   }
  }
 }
 if(!warning)warning=riskMessage49(rows);
 if(!warning&&free-extra-purchase<-.0001)warning='De kas dekt nog niet alle latere termijnen.';
 if(!warning&&reason)warning=reason;
 if(!warning&&owner&&!modWorldDeals.withinOwner21(t,upfront+extra,(terms.weekly||0)-(terms.renew?wage(p):0),w,true))
  warning='Deze afspraak wijkt af van je eigen budget.';
 const blocked=hard||(!owner&&reason)||'';
 return {rows,free,reserved,due,years,nextWeekly49,owner,warning,hard,late49,bridge44,interest44,outlook,upfront,today:round9(today),recurring:round9(plan.capacity),backing:round9(backing),ok:!blocked,reason:blocked};
}
// Cash left after the obligations due at each date, in k€. This is a
// forecast, never a posting. A negative amount can represent unpaid
// wages as well as an overdraft. Defer receipts without a known date
// (including a possible new registration) to the season estimate.
// Compare offers only on actual due dates. The board may still accept
// the exposure. Covering a negative balance before an obligation falls
// due has no cost here. The bank prices any real overdraft separately.
// Existing bids are an exposure for choices, never a cash posting.
// An explicit snapshot from the same market search takes precedence.
function liveOffers44(w,buyer,except=null,details49=false){
 const pledges=[],preBids=[],base=modWorldDeals.world42(w);
 let held=0,heldPay=0,heldLater=0,futurePay=0,delayedPay=0;
 const current=o=>(o.year==null||o.year===w.year)&&!(o.until<w.day)&&o.id!==except;
 const overlap=w.preBids42?.length?new Map():null;
 // Compare the cost of all outstanding offers only in a desk planning
 // its next bid. This schedule creates no payable, contract or cash.
 let schedule49;
 function record(day,fee,weekly,years,later=0,adjust=false){
  const start=Math.max(w.day,day??w.day);
  const initial=weekly*52*(1-modWorldDeals.portion11(w,start));
  const span=Math.max(0,(years??1)-Number(start<164));
  const row={fee,later,initial,weekly,span,adjust};
  (schedule49??=[]).push(row);
  return row;
 }
 function reserve(id,owner,price=0,sign=0,weekly=0,split=false,years,due,adjust){
  const later=split?Math.floor(price/2):0;
  pledges.push(id);
  held+=price-later+sign;
  heldPay+=weekly;
  heldLater+=later;
  const deferred=owner&&modWorldMarket.deferred14(w,owner);
  if(deferred)delayedPay+=weekly;
  const fee=price-later+sign;
  const row=details49&&record(deferred?164:due,fee,weekly,years,later,adjust);
  overlap?.set(id,{fee,weekly,row});
 }
 function domestic(o,price,d){
  reserve(o.id,o.owner,price,d?.fee,d?.weekly,d?.options20?.split,d?.years,o.due,d?.options20?.adjust);
 }
 for(const o of modWorldIncoming.both42(w))if(o.buyer===buyer.id&&current(o))domestic(o,o.price,o.deal17);
 for(const o of w.tenders28||[])if(o.buyer===buyer.id&&current(o))domestic(o,o.fee,o.deal||o.deal17);
 for(const o of base.awaitSale49||[])if(o.buyer===buyer.id&&current(o))domestic(o,o.fee,o.deal);
 for(const o of w.crossBids42||[])if(o.to===buyer.id&&current(o)&&!(o.due<w.day))reserve(o.id,null,o.fee,o.sign,o.weekly,false,o.loan?1:o.years,o.due);
 // A manager and a controlling owner may have different active desks.
 // A counter awaiting the buyer's answer cannot be accepted by the seller.
 if(base.offers?.length||base.owner21?.active||base.otherBids14?.offers?.length)
  for(const [club,list] of modWorldMarket.entries14(base))if(club?.id===buyer.id)
   for(const o of list)if(o.state==='open'&&!(o.expires<w.day)&&current(o))
    // A legacy bid without a term is reviewed as a three-year offer.
    reserve(o.id,o.owner,o.bid,o.signing,o.week17,o.flags?.split,o.years||3,modWorldMarket.offerDate49(o),o.flags?.adjust);
 for(const o of w.preBids42||[])if(o.to===buyer.id&&current(o)&&!(o.due<w.day)){
  // Buying this same player terminates his pre-contract negotiation.
  const other=overlap.get(o.id);
  preBids.push(o.id);
  held+=Math.max(0,(o.sign||0)-(other?.fee||0));
  futurePay+=Math.max(0,(o.weekly||0)-(other?.weekly||0));
  if(details49){
   const summer={fee:o.sign||0,weekly:o.weekly||0,span:o.years??1};
   if(other?.row)other.row.summer=summer;
   else (schedule49??=[]).push({...summer,initial:0,later:0});
  }
 }
 const school=talent29.schoolBids44(w,buyer,except,details49?record:undefined);
 if(school)for(const bid of school){
  held+=bid.fee;
  heldPay+=bid.weekly;
 }
 return {pledges,preBids,school,...(schedule49?{schedule49}:{}),held:round9(held),heldPay:round9(heldPay),heldLater,
  delayedPay:round9(delayedPay),futurePay:round9(futurePay)};
}
function payPressure44(w,t,p=null,terms={},offers=null){
 if(!t||w.custom||t.insolvent22||t.withdrawn22===w.year||t.outside42||!w.strength?.[t.country]||
    w.finished||closed11(w,t)||w.day>=end16(w))return null;
 const D=modWorldDeals,now=D.portion11(w),fee=terms.fee||0;
 if(!fee&&(!p||terms.summer42||terms.renew&&terms.weekly<=wage(p)))return null;
 const {held=0,heldPay=0,delayedPay=0,school}=offers??liveOffers44(w,t,p?.id);
 // At opening, the sale of season tickets starts a new commercial
 // period. After that, assess a month of pay dates, including all
 // remaining weeks of the season when the final window is shorter.
 const week=Math.floor(now*52+1e-8);
 const through=w.day<17?17:D.payDay11(w,Math.min(52,week+Math.ceil(52/12)));
 const bills=w.globe20?.bills||[];
 let instalments=0,claims=false;
 for(const x of bills)if(x.year<=w.year&&billDue29(w,x)){
  if(x.to===t.id)instalments+=x.amount;
  if(x.from===t.id&&!x.estate22&&(x.year<w.year||(x.day??1)<=through))claims=true;
 }
 const rows=[{year:w.year,remaining:true,instalments,without:0,cash:0}];
 const calendar=paymentCalendar43(w,t,p,terms,{rows,today:t.cash-fee,school},through)[0];
 let first=null,worst=null;
 for(const e of calendar.events){
  if(e.kind==='opening'&&!e.due44)continue;
  const income=claims?modWorldLicence.liquidClaims43(w,w.year,e.day,true).get(t.id)||0:0;
  const until=D.portion11(w,e.day);
  let buffer=income-held-52*heldPay*Math.max(0,until-now);
  // A school pays only at acceptance. The pupil's existing response
  // date can change on a new approach. Re-read it at the next decision.
  if(school)for(const bid of school){
   if(e.day<bid.day)buffer+=bid.fee;
   buffer+=52*bid.weekly*Math.max(0,Math.min(until,D.portion11(w,bid.day))-now);
  }
  // A deferred transfer pays its deposit now, wages only from day 164.
  if(delayedPay)buffer+=52*delayedPay*Math.max(0,Math.min(until,D.portion11(w,164))-now);
  for(const a of t.unpaid22||[])if(a.settlement34&&
    !modWorldCoachFinance.expired({year:w.year,day:e.day},a.settlement34))buffer+=a.amount;
  const peak=Math.max(0,-round9(e.cash+buffer)),without=Math.max(0,-round9(e.without+buffer));
  const extra=round9(peak-without);
  if(extra<=0)continue;
  first??=e.day;
  if(!worst||extra>worst.extra||extra===worst.extra&&peak>worst.peak)
   worst={first,day:e.day,peak,without,extra};
 }
 if(!worst)return null;
 const at=D.portion11(w,worst.day);
 const active=t.roster||[];
 const weekly=active.reduce((a,x)=>a+wage(x)*(x.loan?.share??1),0)/Math.max(1,active.length);
 const cost=Math.max(weekly,worst.extra,fee+proposalPay43(w,p,terms,at,signedPayroll43(w,t,worst.day,at,true)));
 const risk=t.board20?.risk??.5,finance=t.board20?.finance??.5;
 const penalty=(5+5*finance+6*(1-risk))*worst.extra/cost;
 return {...worst,penalty,reserved:held,reservedPay:heldPay};
}
function paymentCalendar43(w,t,p=null,terms={},preview=null,through=null,underwriting=null){
 if(w.custom||!t||t.insolvent22)return [];
 const D=modWorldDeals,plan=preview??commitment42(w,t,p,terms);
 const last=plan.rows.at(-1).year-w.year;
 const reference=p&&plan.rows[0].without==null?
  commitment42(w,t,null,{pending41:terms.pending41},undefined,last):null;
 const coach=contract11(w,t),salary=modWorldCoachFinance.forthcoming49(w,t)?.pay??coach?.renew22?.pay??coach?.pay??D.managerCost21(w,t);
 const rights=fixedIncome11(w,t);
 const future=underwriting??clubAtLevel49(t,plan.outlook?.field49?.division);
 const annual=last?settlement(w,future,null,1,true):null;

 const sponsor=guaranteedSponsor11(w,t);
 const purchase=terms.loan&&terms.must28?modWorldLoans.due42(terms)-(terms.purchase42?.later||0):0;
 const current=t.roster.reduce((n,q)=>n+(q.loan?.must28?
   modWorldLoans.due42(q.loan)-(q.loan.purchase42?.later||0):0),0);
 const option=modWorldLoans.optionDay14(w);
 // When reviewing a summer renewal the calendar starts after
 // this season’s closing payments, even before the accounts are sealed.
 const settled=plan.rows[0].remaining?0:changeDue49(w,t);
 let opening=plan.today-unpaid11(t)-settled,base=t.cash-unpaid11(t)-settled;
 return plan.rows.map(row=>{
  const now=!!row.remaining,start=now?w.day:0,year=row.year;
  const season=seasonAt49(w,year),end=end16(season);
  const fixed=now?0:annual.income+(year>w.year+1?annual.ceded44+tvRoll44(w,future,year-w.year):0);
  const before=reference?.rows.find(r=>r.year===year);
  const close=row.without??before?.cash??row.cash;
  const dates=new Map([[start,{amount:0,extra:0}]]);
  function debit(day,amount,extra=0,transfer=false){
   if(!amount&&!extra)return;
   day=Math.max(start,day);
   const item=dates.get(day)||{amount:0,extra:0};
   if(underwriting&&transfer&&amount>0)item.transfer44=true;
   item.amount+=amount;item.extra+=extra;dates.set(day,item);
  }
  // The financial commitment holds the whole package. The calendar
  // separately posts each advance when the proposed contract can start.
  if(now&&terms.group44)for(const x of terms.group44)if(x.due>start&&x.fee){
   opening+=x.fee;
   debit(x.due,0,x.fee);
  }
  if(now&&plan.school)for(const bid of plan.school)if(bid.fee){
   const item=dates.get(bid.day)||{amount:0,extra:0};
   item.pending44=true;dates.set(bid.day,item);
  }
  if(year===w.year+1)debit(0,signingDue49(w,t));
  const licence=now?licenceDue42(w,t):licenceCost42;
  debit(now&&w.day>1?end:1,licence);
  let balance=row.instalments;
  for(const x of w.globe20?.bills||[])if(x.to===t.id&&billDue29(w,x)&&
    Math.max(plan.rows[0].year,x.year)===year){
   debit(x.year<year?0:x.day??1,x.amount,0,true);balance-=x.amount;
  }
  // Existing and proposed deferred transfer fees fall on opening day.
  const extra=year===w.year+1?(terms.instalment||0)+(terms.loan&&terms.must28?
   (plan.rows[0].remaining?terms.purchase42?.later||0:modWorldLoans.due42(terms)):0):0;
  debit(1,round9(balance-extra),extra);
  if(now)debit(option,current,purchase,true);
  if(through!=null)for(const a of t.unpaid22||[]){
   const q=a.settlement34;
   if(q?.dueYear===year&&q.dueDay>=start){
    const d=q.dueDay+1,item=dates.get(d)||{amount:0,extra:0};
    item.expired44=true;dates.set(d,item);
   }
  }
  for(let week=1;week<=52;week++){
   const day=D.payDay11(season,week);
   if(through!=null&&day>through)break;
   if(day<start)continue;
   const item=dates.get(day)||{amount:0,extra:0};
   item.week=week;dates.set(day,item);
  }
  const events=[];
  let first=null,deepest=null,recovery=null;
  function record(day,kind,cash,without){
   const event={day,kind,cash:round9(cash),without:round9(without),delta:round9(cash-without)};
   events.push(event);
   if(!deepest||event.cash<deepest.cash)deepest=event;
   if(event.cash<0)first??=event;
   else if(first&&!recovery)recovery=event;
  }
  // Cumulative flows avoid adding arrears, salary or a sponsor twice.
  let running=0,unchanged=0;
  for(const [day,x] of [...dates].sort(([a],[b])=>a-b)){
   if(through!=null&&day>through)break;
   opening-=x.amount+x.extra;base-=x.amount;
   if(day===start||x.amount||x.extra||x.expired44||x.pending44){
    record(day,day===start?'opening':'invoice',opening+running,base+unchanged);
    if(x.transfer44)events.at(-1).transfer44=true;
    if(through!=null)events.at(-1).due44=!!(x.amount||x.extra||x.expired44||x.pending44||unpaid11(t));
   }
   if(!x.week)continue;
   const fraction=x.week/52;
   if(now){
    const raw=signedPayroll43(w,t,day,fraction,true),payroll=payEuro45(raw);
    const trainer=coach?.club===t.id?D.dueSalary10(w,coach,fraction):0;
    const commercial=day>=18||t.commerce9?.year===year?
     Math.max(0,round9(sponsor*fraction)-paidSponsor11(w,t)):0;
    const gross=rights*fraction+venueIncome42(w,t,fraction);
    const net=wages=>Math.max(0,round9(gross+payrollShare42(w,t,fraction,wages))-paidIncome11(w,t))+
     commercial-trainer-Math.max(0,wages-(t.flows?.playerCost11||0));
    unchanged=net(payroll);
    running=p?net(round9(payroll+proposalPay43(w,p,terms,fraction,raw))):unchanged;
   }else{
    // At unchanged terms, only the rights and rent can be prorated.
    // Unknown sponsor, gates, prize and operating settlement stay at close.
    const shared=round9(fixed*fraction)-D.accrual10(salary,fraction);
    const old=row.delta==null?(before?.payroll??row.payroll):row.payroll+row.delta-round9(opening-base);
    running=shared-round9(row.payroll*fraction);
    unchanged=shared-round9(old*fraction);
   }
   record(day,'pay',opening+running,base+unchanged);
  }
  if(through==null)record(end,'close',row.cash,close);
  opening=row.cash;base=close;
  return {year,first,deepest,recovery,events};
 });
}
function signingAssessment49(w,t,p,fee,relief=0,start=w.day,budget,terms={}){
 const level=w.strength[t.country]?.[t.division];
 if(level==null)return {ok:true};
 const immediate=Math.max(0,fee-modWorldDeals.due20(w,t));
 return commitment42(w,t,p,{...terms,weekly:wage(p),fee:immediate,start,relief},budget);
}
function sustainableSigning(...args){
 return signingAssessment49(...args).ok;
}

return {sportingRange49,sportingLevel49,registrationView49,levelPay49,cash,euroValue,sponsorAdvice49,sponsorTrainer49,groundCare46,passes45,staffCost45,tvTable44,tvValue44,tvShare44,liveOffers44,payPressure44,earlyMedia44,workingAdvice44,workingCapital44,loanQuote44,takeLoan44,mediaCut44,mediaWindow44,decideMedia44,mediaKey44,mediaJudgment44,mediaDay44,fieldUse44,withBridge44,strain44,bridgeLine44,bridgeRoom44,groupRoom44,proposalPay43,signedPayroll43,reserved44,depositIndex44,paymentCalendar43,groundYear42,payrollShare42,accruedIncome42,venueRate42,shortTerm42,payCoverage42,licenceCost42,privateRoom42,bridge42,openingAccounts42,openingBasis42,openingCash42,sponsors42,sponsorAmount42,sponsorAction42,commercial42,sales42,dueNow42,standing42,commitment42,closingRoom41,middlePrize41,marketIncome,gatePlan41,stadiumForecast,ref9,billDue29,reserve14,release14,refund14,paidSponsor11,guaranteedSponsor11,settleSponsor11,month11,settlePlayers11,accruePlayers11,playerCost11,agree11,closed11,paidIncome11,wagePlan10,debt10,charges10,accrue10,financeYear10,snapshot9,observe9,licence9,credit9,borrow9,balance9,saleDay9,round9,matchCrowd,gameSales9,preview9,sponsor9,prices9,human9,fans9,endSales9,budgetForecast,closeBooks,creditPrize,europeanRates,flow,openBooks,operatingIncome,prizeParts,settlement,splitPastWages,sustainableSigning,signingAssessment49};
})();
