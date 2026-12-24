// world/finance.js
const modWorldFinance=(()=>{
const {wage}=modCorePlayers;
// The existing club ledger is in thousands. Ticket and store prices, unit
// costs and orders are integers in euros; convert once on posting.
const round9=v=>Math.round(v*1000)/1000;
const closed11=(w,t)=>t.bank10?.year===w.year&&!!t.bank10.closed;
const paidIncome11=(w,t)=>t.flows?.fixed11||0;
const paidSponsor11=(w,t)=>t.flows?.sponsor20||0;
const unpaid11=t=>round9((t.salaryDue22||0)+(t.playerDue11||0));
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
function quote9(w,t,n,policy,capacity=cap9(t),commerce=modWorldFacilities.effective(t,'commerce'),demandScale=1,future=false){
 const p=policy??offer9(w,t,n),ref=ref9(t);
 const members=n?Math.min(capacity,Math.round(demandScale*.62*fans9(t)*(1+((t.support20??50)-50)*.004)*Math.exp(-.78*(p.pass/(n*.84*ref))**2))):0;
 const rep=t.rep20||{},market=marketIncome(w,t,t.division,future);
 const staff=t.board20||{},appeal=.09+.05*(staff.business??.5)+((rep.world??t.prestige)-t.prestige)*.002+((t.support20??50)-50)*.0011;
 const local=Math.min(1,fans9(t)/Math.max(1,1500*1.05**(t.prestige-42)));
 const offer=t.pending22?0:Math.round(market*Math.max(0,appeal)*local*sponsorFactor37(commerce));
 const ceiling=Math.floor(100*(.04+(staff.negotiation??.5)*.11+((t.support20??50)-50)*.002));
 const deal=p.ask<=ceiling?Math.round(offer*(1+p.ask/100)):0;
 return {...p,n,capacity,members,money:round9(members*p.pass/1000),offer,deal,ceiling};
}
function preview9(w,t){
 const s=t.commerce9;
 return s?.year===w.year?{...s,...(human9(w,t)&&t.pricing9?{shirt:t.pricing9.shirt,scarf:t.pricing9.scarf,ticket:t.pricing9.ticket}:{}),capacity:cap9(t)}:quote9(w,t,modWorldRecruitment.fixtures14(w,t).filter(f=>!f.sc&&f.h===t.id&&cover9(f)).length);
}
function prices9(w,t,p){
 if(!t||!human9(w,t))return 'Alleen de eigenaar kan de prijzen aanpassen.';
 const active=t.commerce9?.year===w.year;
 if(!p||![0,15,30].includes(p.premium??0)||!['vast','publiek','geen'].includes(p.partner)||!Number.isInteger(p.ask)||p.ask<0||p.ask>100||
   ['ticket','pass','shirt','scarf'].some(k=>!Number.isSafeInteger(p[k])||p[k]<(k==='shirt'?23:k==='scarf'?6:0)||p[k]>100000))
  return 'Vul hele euro’s in. Een shirt kost minimaal € 23 en een sjaal € 6. Het tegenbod ligt tussen 0 en 100%.';
 const {ticket,shirt,scarf,pass,ask,partner,premium=0}=p;
 if(active)Object.assign(t.commerce9,{ticket,shirt,scarf,premium});
 t.pricing9={ticket,shirt,scarf,premium,...(!active?{pass,ask,partner}:{})};
 return active?'De nieuwe prijzen gelden vanaf het volgende thuisduel.':'Prijzen en sponsorvoorkeur opgeslagen. Verkoop op dag 18.';
}
function openSales9(w,t,covered){
 if(t.pending22||w.custom||t.commerce9?.year===w.year)return;
 const q=quote9(w,t,covered.length);
 const s=t.commerce9={...q,year:w.year,openingFans:fans9(t),covered,remaining:covered.length,deferred:q.money,played:{},total:0,seats:0,count:0,loose:0,shop:0,cost:0,organisation:0,shirts:0,scarves:0};
 if(t.pricing9)for(const k of ['pass','partner','ask'])delete t.pricing9[k];
 t.cash=round9(t.cash+s.money);t.gateIncome=round9((t.gateIncome||0)+s.money);
 settlePlayers11(w,t);if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
}
function licence9(w,t){
 if(w.custom||t.licenceYear9===w.year)return;
 t.licenceYear9=w.year;
 t.cash=round9(t.cash-2);flow(t,'licence9',-2)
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
function coverage10(w,t){
 const base=marketIncome(w,t);
 const {income,operating,maintenance}=settlement(w,t,null,1,true);
 const payroll=Math.round(52*(t.roster.reduce((s,p)=>s+(p.loan?
  p.loan.must28?p.loan.agreed17.weekly:0:modWorldMarket.agreement14(w,p)?.from===t.id?0:wage(p)),0)+
  modWorldLoans.onLoan22(w,t).reduce((s,p)=>s+(p.loan.must28?0:wage(p)),0)+
  (t.deposits14?.reduce((s,x)=>s+x.weekly,0)||0)));
 const staff=Math.round(base*(.008+t.manager*.000067));
 const contract=contract11(w,t);
 const coach=contract?.renew22?.pay??contract?.pay??modWorldDeals.managerCost21(w,t);
 const bills=(w.globe20?.bills||[]).reduce((s,x)=>x.to===t.id&&billDue29(w,x)&&x.year<=w.year+1?s+x.amount:s,0);
 const gates=gatePlan41(w,t);
 const expenses=payroll+staff+coach+operating+maintenance+2+modWorldFacilities.committed(w,t,true);
 const reserve=(t.commerce9?.deferred||0)+unpaid11(t)+bills;
 const liquid=Math.max(0,t.cash-reserve);
 const surplus=income+gates+sponsor9(w,t)-expenses;
 const room=surplus+Math.max(0,t.cash)-reserve;
 return {base,expenses,liquid,room,surplus,reserve};
}
function offer10(w,t,annual=false){
 const refuse=reason=>({limit:0,reason});
 if(!t||w.custom||t.pending22||t.insolvent22)return refuse('Geen actieve inschrijving.');
 if(t.debt20)return refuse('Er loopt al een lening.');
 if(t.licence?.years||t.watch11?.level>=3)return refuse('De club staat onder financieel toezicht.');
 if(!annual&&(w.finished||t.bank10?.year===w.year&&t.bank10.closed))return refuse('De jaarafsluiting is begonnen.');
 const {base,room}=coverage10(w,t);
 if(t.cash<=-.45*base)return refuse('De roodstand is te hoog voor nieuw krediet.');
 // Debt service in the first full year is the largest instalment.
 let low=0,high=Math.floor(base*.2);
 while(low<high){
  const n=Math.ceil((low+high)/2);
  if(principal10(n)+round9(n*.055)<=room)low=n;else high=n-1;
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
function credit9(w,t,annual=false){return offer10(w,t,annual).limit}
function borrow9(w,t,n){
 if(!t||!human9(w,t)||!Number.isSafeInteger(n)||n<=0||n>credit9(w,t))return 'Krediet niet beschikbaar voor dit bedrag.';
 accrue10(w,t);
 t.debt20=n;t.cash=round9(t.cash+n);flow(t,'principal20',n);
 // The loan dialog runs this code on a shallow copy. An estimate must
 // neither consume actual wage claims nor credit anyone's personal account.
 if(w.teams[t.id]===t){
  settlePlayers11(w,t);
  if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
 }else t.cash=round9(t.cash-Math.min(Math.max(0,t.cash),unpaid11(t)));
 return 'Lening ontvangen. De eerste aflossing volgt aan het eind van dit seizoen.';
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
 const salary=unpaid11(t),overdraft=round9(Math.max(0,-t.cash));
 const amount=Math.ceil(round9(salary-t.cash));
 if(amount<=0)return reject('Er is geen ongedekte roodstand of loonachterstand.');
 if((t.salaryDue22||0)!==round9((t.unpaid22||[]).reduce((s,x)=>s+x.amount,0)))return reject('Controleer de openstaande loonposten.');
 const {base,reserve,surplus}=coverage10(w,t);
 if(!Number.isSafeInteger(amount)||amount>Math.floor(base*.2))return reject('Het tekort is groter dan de kredietruimte op basis van vaste inkomsten.');
 // A conditional sale or a future prize cannot guarantee the next payments.
 // The salary being discharged now must not also encumber the next season.
 const full=round9(principal10(amount)+amount*.055);
 if(full>round9(surplus-reserve+salary))return reject('Ook na omzetting blijft er te weinig ruimte voor een volledig jaar rente en aflossing.');
 const copy={...t,bank10:t.bank10&&{...t.bank10}};
 accrue10(w,copy);
 copy.debt20=amount;copy.cash=round9(t.cash+amount-salary);copy.salaryDue22=0;copy.playerDue11=0;
 const {interest,due,overdraftInterest,schedule}=debt10(w,copy);
 const forecast=budgetForecast(w,copy);
 const incoming=(w.globe20?.bills||[]).reduce((s,b)=>b.from===t.id&&b.year===w.year&&(!b.conditional||w.teams[b.to]?.division<b.base)?s+b.amount:s,0);
 if(!forecast||round9(forecast.prudent29-Math.max(0,forecast.merit)-incoming)<0)
  return reject('Zonder extra ontvangsten kan de club de eerste termijn bij de jaarafsluiting niet betalen.');
 const year=w.year,term=schedule.length,totalInterest=round9(schedule.reduce((s,x)=>s+x.interest,0));
 if(confirm===true){
  accrue10(w,t);
  t.debt20=amount;modWorldDeals.post20(t,'principal20',amount);t.cash=round9(t.cash);
  settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t,true);
  t.arrangement11={year,day:w.day,amount,salary,overdraft};
 }
 return {ok:true,reason:'',amount,salary,overdraft,year,interest,due,overdraftInterest,term,totalInterest};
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
 if(!principal&&t.cash<0&&board.debt>.5&&board.finance>.25){
  const shortfall=Math.ceil(round9(-t.cash+unpaid11(t)));
  const limit=credit9(w,t,true);
  if(shortfall<=limit){
   modWorldDeals.post20(t,'principal20',shortfall);t.debt20=shortfall;
  }
 }
}
function balance9(w,t){
 let due=0,claim=0,optional=0;
 for(const x of w.globe20?.bills||[]){
  if(!billDue29(w,x)){if(x.conditional&&x.year>w.year&&x.to===t.id)optional+=x.amount;continue}
  if(x.to===t.id)due+=x.amount;
  if(x.from===t.id&&!x.estate22)claim+=x.amount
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
 const assets=round9(Math.max(0,t.cash)+buildings+claim+depot14),owed=round9(due+deferred+debt+salaryDue+playerDue+Math.max(0,-t.cash));
 return {buildings,due,claim,depot14,optional,deferred,debt,salaryDue,playerDue,assets,owed,equity:round9(assets-owed)};
}

function snapshot9(w,t){
 const v=balance9(w,t),start=t.start9;
 const closing=v.equity,cash=t.cash;
 const flow=t.flows||{};
 const funding=(flow.ownerCapital21||0)+(flow.investor||0)+(flow.takeover20||0)+(flow.dividend21||0);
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
// Fixed revenue and wages both accrue by elapsed pay weeks. Cumulative
// amounts catch up pre-upgrade saves, and make repeat calls idempotent.
function month11(w,portion){
 if(w.custom||!Number.isFinite(portion)||portion<=0||portion>modWorldDeals.portion11(w))return;
 for(const t of Object.values(w.teams)){
  if(t.insolvent22||t.withdrawn22===w.year||closed11(w,t))continue;
  if(t.bank10?.year!==w.year||t.bank10.day!==w.day)accrue10(w,t);
  const earned=round9(fixedIncome11(w,t)*portion);
  const part=round9(earned-paidIncome11(w,t));
  if(part>0){
   t.cash=round9(t.cash+part);
   (t.flows??={}).fixed11=earned;
  }
  settleSponsor11(w,t,portion);
  accruePlayers11(w,t,portion);
  settlePlayers11(w,t);
  if(t.salaryDue22)modWorldDeals.settleSalary22(w,t);
 }
}
function saleDay9(w){
 if(!w.custom)for(const t of Object.values(w.teams))if(!t.insolvent22){
  accrue10(w,t);settlePlayers11(w,t);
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
 if(s.partner==='vast')return s.deal;
 const fill=s.seats?s.total/s.seats:estimate?Math.min(1,demand9(t)/s.capacity):0;
 return round9(s.deal*(.54+.62*fill));
}
// A quote is useful for planning but does not entitle the club to cash.
function sponsor9(w,t){
 if(t.pending22)return 0;
 const s=t.commerce9?.year===w.year?t.commerce9:preview9(w,t);
 return sponsorValue11(t,s,!s.closed);
}
function guaranteedSponsor11(w,t){
 const s=t.commerce9;
 if(w.custom||t.pending22||s?.year!==w.year||!(s.deal>0))return 0;
 return s.partner==='vast'?s.deal:s.partner==='publiek'?round9(.54*s.deal):0;
}
// Only the signed minimum is available on payday. At close we reconcile
// against actual attendance and, for withdrawals, the elapsed contract.
// The annual ledger accumulates one sponsor receipt across all instalments.
function settleSponsor11(w,t,portion,final=false){
 const base=guaranteedSponsor11(w,t);
 if(!base||closed11(w,t)||t.insolvent22||!Number.isFinite(portion)||portion<=0||portion>1)return;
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
 return turnout37(s,capacity,covered,appeal,derby,premium,demand9(host)*appeal,ref9(host));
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
 const reach=attendance*(sales>0?1:0)*(1+Math.max(0,sales-1)*.045)*(1+((host.support20??50)-50)*.005);
 const shirts=Math.round(.021*reach*Math.exp(-.5*(s.shirt/37)**2));
 const scarves=Math.round(.048*reach*Math.exp(-.5*(s.scarf/11)**2));
 const revenue=round9((shirts*s.shirt+scarves*s.scarf)/1000),cost=round9((shirts*23+scarves*6)/1000);
 // Additional stewards, access control and transport for large events.
 const stewarding=w.finance30From>w.year?0:2.4*attendance*Math.tanh(attendance/65000);
 // Modern entrances and lighting save energy and admission work. Crowd
 // security, transport and the fixed setup still cost exactly as before.
 const efficiency=(stand-5)*(.009*capacity+.055*attendance);
 const organisation=round9((180+Math.round(.15*capacity+1.24*attendance-efficiency+stewarding+Math.max(0,derby)*attendance*.045))/1000);
 // Catering and hospitality margin after variable costs. Existing members
 // pay for the match only once. The service margin depends on both
 // the catering operation and the quality of concourses and lounges.
 const hospitality=round9(attendance*sales*(.15+.018*Math.max(0,stand-1))*(.55+.45*Math.min(1.3,(host.rep20?.world??host.prestige)/74))*(.8+.2*appeal)/1000);
 return {net,shirts,scarves,revenue,cost,organisation,hospitality};
}
// Only home league demand can be repeated reliably. Keep at most two
// schedules, independent of temporary closures, seat counts and price changes.
function stadiumForecast(w,t,plan,demandScale=1){
 const G=modWorldFacilities,ref=ref9(t),current=G.seats(t),n=t.division===4?1:7;
 const quality=G.effective(t,'stand'),retail=G.effective(t,'commerce');
 const s=t.commerce9?.year===w.year?t.commerce9:quote9(w,t,n);
 const market=demand9(t,1),season=t.site37?.markets||[];
 const recent=season.filter(r=>r[0]>=w.year-2);
 const sample=recent.length;
 // No future fixtures, scores, opponent draws or guaranteed cup revenue.
 const observations=sample?recent:[[w.year,market,1000,0]];
 function simulate(count,stand,commerce,existing=false){
  const q=quote9(w,t,n,s,count,commerce,demandScale);
  // Respect existing passes during works. For a full new year use the
  // same price and member demand, capped by the new permanent capacity.
  if(existing)q.members=Math.min(count,s.members);
  // Project only the relative change at renewal. Do not invent a
  // new sponsor, cancel a signed deal or renegotiate the base price.
  q.deal=commerce===retail||existing?s.deal:Math.round(s.deal*sponsorFactor37(commerce)/sponsorFactor37(retail));
  let visitors=0,gate=0,marketDay=0,events=0,full=0;
  for(const [,demand,milli,derby] of observations){
   const appeal=milli/1000;
   const interest=(market+demand)*.5*comfort37(stand)*appeal*demandScale;
   const match=turnout37(q,count,true,appeal,derby,derby>0,interest,ref);
   const v=margin37(w,t,q,match,stand,commerce);
   visitors+=match.attendance;
   gate+=v.net;
   marketDay+=v.hospitality+v.revenue-v.cost;
   events+=v.organisation;
   if(match.missed)full++;
  }
  const scale=n/observations.length,mean=visitors/observations.length;
  const sponsor=sponsorValue11(t,{...q,total:mean,seats:count},false);
  const receipts=gate*scale+q.members*q.pass/1000;
  return {mean,full,sponsor,receipts,trade:marketDay*scale,events:events*scale,
   balance:receipts+sponsor+(marketDay-events)*scale};
 }
 const before=simulate(current,quality,retail),after=simulate(plan.seats,plan.stand,plan.commerce);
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
 return {sample,constrained:sample?before.full:0,extraFans:Math.round(after.mean-before.mean),
  lost:round9(lost),income:round9(after.balance-before.balance),tickets:round9(after.receipts-before.receipts),
  trade:round9(after.trade-before.trade),sponsor:round9(after.sponsor-before.sponsor),events:round9(after.events-before.events)};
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
 site.record=Math.max(site.record||0,attendance);
 if(cover9(f)){
  const observations=site.markets??=[];
  observations.push([w.year,Math.round(demand9(host,1)),Math.round(appeal*1000),derby]);
  if(observations.length>14)observations.shift();
 }
 const released=covered&&s.remaining?round9(s.deferred/s.remaining):0;
 if(covered&&s.remaining){s.remaining--;s.deferred=round9(s.deferred-released)}
 if(cover9(f)){
  s.leagueNet41=round9((s.leagueNet41||0)+net+released-organisation);
  s.leagueDates41=(s.leagueDates41||0)+1;
 }
 s.played[key]=true;
 Object.assign(f,{attendance,capacity,sales9:{single,holders,served,net,released,price,hospitality,shirts,scarves,revenue,cost,organisation}});
 s.total+=attendance;s.seats+=capacity;s.count++;s.loose=round9(s.loose+net);
 s.shirts+=shirts;s.scarves+=scarves;s.shop=round9(s.shop+revenue);s.cost=round9(s.cost+cost);s.organisation=round9(s.organisation+organisation);
 host.gateIncome=round9((host.gateIncome||0)+net);host.cash=round9(host.cash+net);
 for(const [k,n] of [['catering37',hospitality],['merch9',revenue],['goods9',-cost],['event9',-organisation]]){
  if(n){host.cash=round9(host.cash+n);flow(host,k,n)}
 }
 const loyal=modCoreRandom.clamp(.965+((host.support20??50)-50)*.0004,.92,.99);
 if(price>1.3*ref9(host)&&single<capacity-holders){
  const discontent=Math.min(1.2,(price/ref9(host)-1.3)*.65);
  host.support20=modCoreRandom.clamp((host.support20??50)-discontent,0,100);
  if(!s.protest&&discontent>.4&&(host.id===w.owner21?.active||host.id===w.club&&!w.unemployed20)){
   s.protest=true;modWorldMarket.note(w,host.name+' · supporters vinden € '+price+' te veel voor een los kaartje.');
  }
 }
 host.fans9=Math.round(fans9(host)*loyal+attendance*(.04+.012*(appeal-1)));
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
  s.leagueNet41=0;s.leagueDates41=0;
  for(const f of modWorldRecruitment.fixtures14(w,t)){
   const a=f.sales9;
   if(!a||f.h!==t.id||!cover9(f))continue;
   s.leagueNet41=round9(s.leagueNet41+a.net+(a.released||0)-a.organisation);
   s.leagueDates41++;
  }
 }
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
 return {base:(.41*bid+.59*reach)*scale,pool:d===4?0:.41*bid*scale};
}
const middlePrize41=(w,t,d=t.division,future=false)=>(rights41(w,t,d,future).pool||0)*.065*4.5;
// Commercial standing follows earned operating receipts. A transfer,
 // bridge loan or owner deposit is not recurring demand. Use the existing
 // rights scale only to express purchasing power in comparable units.
function standing42(w,t){
 const sales=t.commerce9?.year===w.year?t.commerce9:null;
 const revenue=paidIncome11(w,t)+(t.flows?.sponsor20||0)+(sales?.leagueNet41||0);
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
// Only regular home dates are repeatable. Keep known local demand, but
// project the new ticket price and calendar. Never spend the cup run twice.
function gatePlan41(w,t){
 const b=t.ledger;
 if(t.pending22)return 0;
 // With no box-office record, use only a conservative season-ticket
 // estimate at the normal price. A user-entered price is not a guarantee.
 if(b?.leagueDates41==null){
  const n=t.division===4?1:7,price=ref9(t),seats=cap9(t);
  const subscribers=Math.min(seats,fans9(t)*.24);
  return Math.max(0,subscribers*(.75*price-1.24)-180-.15*seats)*n/1000;
 }
 const old=b.division??t.division;
 const net=b.leagueNet41, games=b.leagueDates41;
 if(!games)return 0;
 const next=t.division===4?1:7;
 const price=ref9(t)/(b.leaguePrice41||ref9({prestige:t.prestige,division:old}));
 return net*next/games*price;
}
// The parent pays the full wage before a loan starts. The borrower only
// accumulates its contracted share from the actual transfer date.
function playerCost11(w,t,portion=1){
 let payroll=t.payAdjustment||0,weekly=0;
 const borrowed=l=>Math.max(0,portion-modWorldDeals.portion11(w,l.start))*(l.share??1);
 for(const p of t.roster){
  const pay=wage(p),l=p.loan;
  weekly+=pay*(l?(l.share??1):1);
  payroll+=pay*52*(l?borrowed(l):portion);
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  const pay=wage(p),l=p.loan;
  weekly+=pay*(1-(l.share??1));payroll+=pay*52*(portion-borrowed(l));
 }
 return {payroll:round9(payroll),weekly};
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
    !Number.isSafeInteger(x.fee)||x.fee<1||!Number.isSafeInteger(x.signing)||x.signing<0||
    prepaid!==x.fee+x.signing||!Number.isSafeInteger((prepaid-(buyer.flows?.depot14||0))*1000)||!(buyer.cash>=prepaid)||
    round9(x.weekly)!==x.weekly||x.weekly<=0||x.weekly>100000||
    !seller.roster.some(p=>p.id===x.id&&!p.loan&&p.contract>0)||
    buyer.deposits14?.some(d=>d.id===x.id)||w.forward14?.some(d=>d.id===x.id))return false;
 const {id,from,to,fee,signing,weekly,year,day,start}=x;
 accrue10(w,buyer);
 (buyer.deposits14??=[]).push({id,from,to,fee,signing,weekly,year,day,start});
 buyer.cash=round9(buyer.cash-prepaid);
 flow(buyer,'depot14',-prepaid);
 return true;
}
// Match a separately stored receipt, including after a save/load cycle.
// A second payment, altered terms or a refund after release cannot spend it.
function take14(w,buyer,x){
 if(!x||!buyer||buyer!==w.teams[x.to]||!buyer.deposits14)return false;
 const i=buyer.deposits14.findIndex(d=>d.id===x.id&&d.from===x.from&&d.to===x.to&&
  d.year===x.year&&d.day===x.day&&d.start===x.start&&d.fee===x.fee&&d.signing===x.signing&&d.weekly===x.weekly);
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
function budgetForecast(w,t){
 const level=w.strength[t.country]?.[t.division];
 if(level==null)return null;
 const {payroll:current,weekly}=playerCost11(w,t);
 // Separate the end-of-year estimate from what is safe to spend today.
 let after=t.deposits14?.reduce((s,x)=>s+52*x.weekly*(1-modWorldDeals.portion11(w,x.start)),0)||0;
 let released=0,proceeds=0;
 const remainingWeeks=52*(1-modWorldDeals.portion11(w,modWorldLoans.optionDay14(w)));
 for(const p of t.roster){
  const l=p.loan;
  if(!l?.must28)continue;
  const delta=remainingWeeks*(l.agreed17.weekly-wage(p)*l.share);
  if(delta>0)after+=delta;else released-=delta;
 }
 for(const p of modWorldLoans.onLoan22(w,t)){
  const l=p.loan;
  if(!l?.must28)continue;
  released+=remainingWeeks*wage(p)*(1-l.share);
  proceeds+=l.option-modWorldDeals.resaleShare(p,t.id,l.option);
 }
 for(const x of modWorldMarket.commitments14(w,t).outgoing){
  const p=t.roster.find(p=>p.id===x.id);
  if(!p||p.loan)continue;
  released+=52*wage(p)*(1-modWorldDeals.portion11(w,x.start));
  proceeds+=x.fee-modWorldDeals.resaleShare(p,t.id,x.fee);
 }
 const futureCost14=round9(after-released);
 const payroll=round9(current+futureCost14);
 const remaining11=round9(Math.max(0,payroll-(t.flows?.playerCost11||0))+(t.playerDue11||0));
 const protected29=round9(Math.max(0,current+after-(t.flows?.playerCost11||0))+(t.playerDue11||0));
 const rank=w.pyramid?.[t.country]?.[t.division]?.indexOf(t.id);
 const {income,operating,maintenance,interest,merit}=settlement(w,t,rank>=0?{place:rank+1}:null);
 const planned37=modWorldFacilities.committed(w,t);
 const operations=round9(operating+planned37);
 const b=t.board20,fixed=marketIncome(w,t);
 const licence=t.licenceYear9===w.year?0:2;
 const sponsorPaid11=paidSponsor11(w,t);
 const commercial=b?sponsor9(w,t)-sponsorPaid11-Math.round(fixed*(.008+t.manager*.000067))-modWorldDeals.managerCost21(w,t)-(t.salaryDue22||0):0;
 const financing=-charges10(w,t).service;
 const instalments=(w.globe20?.bills||[]).reduce((s,x)=>s+(x.year===w.year&&(!x.conditional||w.teams[x.to]?.division<x.base)?x.amount*((x.from===t.id)-(x.to===t.id)):0),0);
 const fixed11=paidIncome11(w,t);
 const closing=closed11(w,t)?t.cash:round9(t.cash-licence+commercial+financing+instalments+proceeds+income-fixed11+merit-remaining11-operations-maintenance-interest);
 const prudent29=closed11(w,t)?t.cash:round9(closing-proceeds-(protected29-remaining11));
 return {payroll,weekly,committed14:committed14(t),futureCost14,proceeds,prudent29,protected29,remaining11,commercial,sponsorPaid11,financing,instalments,licence,income,fixed11,operations,planned37,maintenance,interest,merit,closing};
}

// Amounts are in thousands of euros. Group & semi-final bonuses reward
// the result on the day, even when the aggregate winner lost the second leg.
const europeanRates=[1,.38,.19];
function prizeParts(f,side){
 const team=side?f.a:f.h;
 if(f.type==='cup'&&f.winner===team)return {cup:30*(1+f.stage)**2};
 if(f.type!=='euro')return {};
 const rate=europeanRates[+f.code];
 const round=x=>Math.round(x*rate);
 const amount=f.stage===0?4300:f.stage===3?5200:f.stage===5?6800:0;
 const diff=f.sc[side]-f.sc[1-side];
 return {entry:round(amount),result:round(f.stage===5||f.forfeit14?.double?0:diff>0?550:diff===0?180:0),title:round(f.stage===5&&f.winner===team?5000:0)};
}
function creditPrize(t,f,s){
 const parts=prizeParts(f,s),sum=Object.values(parts).reduce((a,b)=>a+b,0);
 if(!sum)return;
 f.prizes??=[0,0];f.prizes[s]=sum;
 t.cash+=sum;t.prize=(t.prize||0)+sum;
 for(const [key,n] of Object.entries(parts))flow(t,key,n);
}
function openBooks(t){
 t.opening=t.cash;t.flows={};
}
function flow(t,key,n){
 if(!n)return;
 t.flows??={};t.flows[key]=(t.flows[key]||0)+n;
}
function fixedIncome11(w,t,division=t.division,base=marketIncome(w,t,division),pool=rights41(w,t,division).pool){
 // Unbundle the legacy allowance for home league receipts at the
 // reference market size. A larger stand, better crowds or higher actual
 // prices must never reduce the broadcast rights already awarded.
 const games=division===4?1:7;
 const reference=3000*1.065**(t.prestige-42);
 const bundled=Math.min(base*.14,(w.finance30From>w.year?18000:reference*ref9({prestige:t.prestige,division}))*games/1000);
 return t.pending22?0:Math.round(base*(1+.012*(t.site37?.legacyYear===w.year?t.site37.fixed:0))-bundled-(pool||0)*.065*4.5);
}
// Loans and permanent wages need twelve months at today's rates. The
// season ledger alone retains time already spent under previous policies.
function settlement(w,t,position,portion=1,annual=false){
 const {division=t.division,place}=position||{};
 const {base,pool}=rights41(w,t,division,annual);
 // Allocate part of the shared rights to the finishing position, with
 // nine equal units per two participants. No club-specific prize premium.
 const merit=division>=4||!place?0:Math.round(pool==null?base*(4.5-place)*.035:pool*.065*(9-place));
 const delta=division===t.division?0:marketIncome(w,t,t.division,annual)-base;
 const transition=Math.round(Math.abs(delta)*(division>t.division?.15:.10));
 // Year-round administration, supporter services and media operations.
 // At a full-sized market these departments together cost two annual
 // local pro salaries. Their workload follows the market, never the cash
 // balance, price chosen by the owner or number of matches won.
 const reach=3000*1.065**(t.prestige-42);
 const services30=t.pending22||w.finance30From>w.year?0:Math.round(2*52*levelSalary(t.prestige)*Math.tanh(reach/65000));
 const costs=annual?talent29.overhead(t):talent29.overhead(t,null,w,portion);
 const [adjust=0,school=0,care=0,scouts=0,stadium=0]=!annual&&t.site37?.accrual?.year===w.year?t.site37.accrual.values:[];
 const maintenance=round9((t.facilities?.maintenance||0)*portion+adjust);
 costs.teaching=round9(costs.teaching+school);costs.medical=round9(costs.medical+care);
 costs.network=round9(costs.network*portion+scouts);
 // Carve standard care out of the existing general costs once.
 const general=Math.round((t.pending22?0:base*.019)+t.roster.length*.18)+Math.round(modWorldFacilities.seats(t)*.0007);
 return {income:fixedIncome11(w,t,division,base,pool),merit,transition,interest:charges10(w,t).overdraftInterest,
  // Costs follow occupied facilities and league obligations, never bank wealth.
  school29:costs.teaching,medical35:costs.medical,network29:costs.network,services30,
  operating:round9((services30+general-2)*portion+stadium+costs.network+costs.teaching+costs.medical),maintenance};
}
function closeBooks(t,year,w){
 const b=t.ledger;
 if(w){
  b.payroll=t.flows?.playerPaid11||0;
  b.balance9=snapshot9(w,t);
  t.start9=b.balance9.closing
 }
 Object.assign(b,t.flows||{},{year,closing:t.cash});
 b.europe=(b.entry||0)+(b.result||0)+(b.title||0);
 b.opening=t.opening??null;
 // A pre-upgrade save may lack its initial balance. Never infer missing receipts.
 if(b.opening!=null){
  b.net=round9(b.closing-b.opening);
  b.other=round9(b.net-(b.income+b.merit+b.transition+b.prizes+b.gate-b.payroll-b.operating-b.maintenance-b.interest-(b.fine||0)
   +(b.sales||0)+(b.liquidation||0)+(b.clubEvents||0)-(b.signings||0)-(b.fees||0)-(b.projects||0)-(b.coach||0)+(b.rescue||0)+(b.investor||0)+['catering37','repairs37','depot14','event9','licence9','merch9','goods9','registration9','stadium9','writeoff22','coach21','ownerCapital21','dividend21','sponsor20','staff20','finance20','bonus','term20','principal20','takeover20','loan20'].reduce((s,k)=>s+(b[k]||0),0)));
 }
 openBooks(t);
}

// Do not build recurring salaries around the assumption of another cup run.
// Cash may support an ambitious signing, provided at least a full year is covered.
// A contract lasts beyond this payday. Compare a full year of player
// wages with a full year of operating capacity, not just cash in the bank.
// The same check applies to AI, coaches and owners. For a side still
// recruiting, projected league revenue is conditional on future admission.
function wagePlan10(w,t){
 const base=marketIncome(w,t,t.division,true);
 const contract=contract11(w,t);
 const coach=contract?.renew22?.pay??contract?.pay??modWorldDeals.managerCost21(w,t);
 const staff=Math.round(base*(.008+t.manager*.000067));
 const cost=settlement(w,t,null,1,true);
 const loans=modWorldLoans.onLoan22(w,t).reduce((s,p)=>s+(p.loan.must28?0:wage(p)*(1-(p.loan.share??1))),0);
 const incoming=committed14(t);
 // The annual run rate prices a signed handover with the new wage.
 // The current-year forecast still charges the outgoing wage until then.
 const weekly=t.roster.reduce((s,p)=>{
  if(modWorldMarket.agreement14(w,p)?.from===t.id)return s;
  if(p.loan?.must28)return s+p.loan.agreed17.weekly;
  return s+wage(p)*(p.loan?.share??1);
 },loans)+(t.deposits14?.reduce((s,x)=>s+x.weekly,0)||0);
 const operations=coach+staff+cost.operating+cost.maintenance+2+modWorldFacilities.committed(w,t,true);
 const fixed=operations+unpaid11(t)+
  ((t.debt20||t.bank10?.borrowed)?charges10(w,t).service:0)+cost.interest;
 // A signed season ends with the old division. Quote a fresh season
 // instead of treating the last settlement as a continuing contract.
 const s=t.commerce9;
 const sponsor=t.pending22?0:s?.year===w.year&&s.closed?
  sponsorValue11(t,quote9(w,t,t.division===4?1:7,undefined,undefined,undefined,1,true),true):sponsor9(w,t);
 // The long-term wage envelope uses a middle finish. Only settlement
 // pays the actual position and the treasury cannot spend it in advance.
 const typical=middlePrize41(w,t,t.division,true);
 const estimated=(t.pending22?base:cost.income+typical)+sponsor+.75*gatePlan41(w,t);
 return {weekly,committed14:incoming,coach,staff,capacity:estimated-fixed,operations,baseIncome:cost.income,income:estimated};
}
// Cash to cover a NEW commitment before the season closes. The caller
// reserves unpaid transfer instalments once, alongside the fee. Neither
// expected sales nor the book value of the squad can fund today's deal.
// Test the current year independently of the recurring payroll ceiling.
function closingIncome42(w,t){
 const s=t.commerce9?.year===w.year?t.commerce9:null;
 const dates=s?.covered?.length||0;
 const share=s?(dates&&!s.closed?(s.remaining??0)/dates:0):1;
 const gates=Math.max(0,gatePlan41(w,t)*share-(s?.deferred||0));
 return gates*(t.board20?.risk??0);
}
function closingRoom41(w,t,annual=0,start=w.day,budget){
 const today=t.cash-unpaid11(t);
 if(w.custom||closed11(w,t)||t.pending22)return today;
 const b=budget??budgetForecast(w,t);
 if(!b)return today;
 // Only a signed sponsor minimum is certain. An enterprising board may
 // also count part of the uncollected domestic gate and sponsor upside.
 const sponsor=Math.max(0,sponsor9(w,t)-Math.max(guaranteedSponsor11(w,t),paidSponsor11(w,t)));
 const risk=t.board20?.risk??0;
 const expected=b.prudent29-b.instalments-Math.max(0,b.merit)-sponsor+closingIncome42(w,t)+risk*sponsor;
 const first=annual*(1-modWorldDeals.portion11(w,start));
 return round9(Math.min(today,expected-first));
}
// Plan in thousands of euros. Contract years include this season unless a
// transfer starts in the last window. Store no derived data in the save.
function horizon42(w,t,p,terms,summer){
 const commitments=modWorldMarket.commitments14(w,t),signed=new Map(),sales=new Set(commitments.outgoing.map(x=>x.id));
 const pending=terms.pending41,proposed=p?.id,loans=modWorldLoans.onLoan22(w,t);
 const own=q=>{
  if(q.id===proposed||sales.has(q.id)||q.coverSlot!=null)return;
  const years=q.contract-Number(!!pending?.has(q));
  signed.set(q.id,{years:years-Number(!summer),weekly:wage(q),clauses:q.terms20});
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
 for(const a of commitments.incoming)signed.set(a.id,{years:a.years,weekly:a.weekly,clauses:a.options20});
 const late=!terms.renew&&(terms.start??w.day)>=164;
 const years=terms.loan&&!terms.must28?0:Math.max(0,(terms.years??1)-Number(!summer&&!late&&!terms.must28));
 if(p)signed.set(proposed,{years,weekly:terms.weekly,clauses:terms.options20});
 return {signed,years};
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
 if(p?.id&&!present.has(p.id)){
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
// A single reserve supports the entire contract. Budgeting uses a domestic
// season with no cup, European, promotion, owner or sale windfall. The
// downside column also omits gate, merit and unsigned sponsor income.
function commitment42(w,t,p=null,terms={},budget){
 const summer=closed11(w,t)||w.finished&&terms.renew;
 const upfront=terms.fee||0,extra=terms.instalment||0;
 const today=t.cash-upfront,reserved=modWorldDeals.due20(w,t);
 const free=round9(today-reserved-unpaid11(t));
 const plan=wagePlan10(w,t),policy=modWorldDeals.careerSupport21(w,t);
 const {signed,years}=horizon42(w,t,p,terms,summer);
 const succession=succession42(w,t,p,terms);
 const lender=charges10(w,t),boards=t.board20||{};
 const finance=boards.finance??.5,risk=policy.risk,ambition=boards.ambition??.5;
 const authority=policy.room+(terms.priority?(1-policy.room)*risk*ambition:0);
 const rows=[];
 let principal=summer?lender.principal:lender.principal-lender.due;
 let limit=Math.max(1,years),cash=today,downside=today;
 // A binding invoice consumes its share of the reserve now. Its actual
 // date appears in the cash schedule. Never deduct it twice.
 let backing=free-extra;
 let reason=free<-.0001?'De vrije kas dekt de directe betaling en bestaande verplichtingen niet.':'';
 const options=t.roster.filter(q=>q.id!==p?.id&&q.loan?.option!=null&&!q.loan.must28).map(q=>q.loan);
 if(terms.loan&&terms.option!=null&&!terms.must28)options.push({option:terms.option,agreed17:terms});
 const addOns=c=>c?(c.title28||0)+(c.europe28||0)+(c.promotion||0):0;
 const invoices=new Map([[1,extra]]),conditional=new Map([[1,terms.options20?.extra||0]]);
 for(const bill of w.globe20?.bills||[])if(bill.to===t.id){
  const n=Math.max(summer?1:0,bill.year-w.year);
  const book=billDue29(w,bill)?invoices:conditional;
  if(book===conditional&&bill.year<=w.year)continue;
  book.set(n,(book.get(n)||0)+bill.amount);
  if(n<=5)limit=Math.max(limit,n);
 }
 // One player contract can span four full seasons and a unilateral
 // option. Outlying legacy dates still encumber the liquid reserve.
 for(const deal of signed.values())limit=Math.max(limit,Math.min(5,deal.years+Number(!!deal.clauses?.extend)));
 for(const l of options)limit=Math.max(limit,l.agreed17?.years||0);
 if(!summer){
  const b=budget??budgetForecast(w,t);
  const start=terms.start??w.day;
  const part=1-modWorldDeals.portion11(w,start);
  const full=terms.loan&&terms.must28?1-modWorldDeals.portion11(w,modWorldLoans.optionDay14(w)):0;
  const change=terms.loan?terms.share*wage(p)*(part-full)+(terms.weekly||0)*full:
    ((terms.weekly||0)-(terms.renew?wage(p):(terms.relief||0)/52))*part;
  const charge=round9(change*52);
  const payroll=round9(b.remaining11+charge),instalments=invoices.get(0)||0;
  const sponsor=Math.max(0,sponsor9(w,t)-Math.max(guaranteedSponsor11(w,t),paidSponsor11(w,t)));
  const base=round9(b.closing-b.instalments-b.proceeds-Math.max(0,b.merit)-sponsor-charge-upfront);
  const income=b.income-b.fixed11+Math.max(0,guaranteedSponsor11(w,t)-b.sponsorPaid11);
  const ordinary=round9(closingIncome42(w,t)+sponsor*risk);
  cash=round9(base+ordinary-instalments);
  downside=round9(base-instalments);
  const total=round9(today+income-base);
  rows.push({year:w.year,income:round9(income+ordinary),payroll,fixed:round9(total-payroll),instalments,
   conditional:(conditional.get(0)||0)+t.roster.concat(modWorldLoans.onLoan22(w,t)).reduce((v,q)=>
     v+(q.loan&&q.loan.owner!==t.id||q.id===p?.id?0:addOns(q.terms20)),0)+
     (terms.loan&&!terms.must28?0:addOns(terms.options20)),
   option:options.reduce((sum,l)=>sum+l.option,0),cash,downside,remaining:true});
  // When rebuilding a team ahead of admission, revenue is contingent on
  // registration. Do not book the projected league package as cash.
  if(!reason&&!t.pending22&&cash<-.0001)reason='Er dreigt een tekort bij de jaarafrekening.';
  backing+=round9(base+ordinary-today+unpaid11(t));
 }
 for(let i=1;i<=limit;i++){
  const due=principal10(principal),service=round9(due+charge10(1000*principal,.055,1));
  principal-=due;
  const fixed=round9(plan.operations+service);
  let payroll=0,option=0,bonuses=0;
  for(const x of signed.values()){
   const c=x.clauses;
   if(x.years>=i){
    payroll+=52*x.weekly;
    bonuses+=addOns(c);
   }else if(c?.extend&&x.years===i-1)option+=52*x.weekly;
  }
  for(const l of options)if(l.agreed17?.years>=i)option+=52*l.agreed17.weekly;
  const cover=succession(signed,i);
  const instalments=invoices.get(i)||0;
  const guaranteed=plan.income-fixed-payroll;
  const annual=cover.starters+cover.rotation+cover.upgrade;
  cash=round9(cash+guaranteed-instalments);
  downside=round9(downside+plan.baseIncome-fixed-payroll-instalments);
  rows.push({year:w.year+i,annual:round9(annual),payroll:round9(payroll),fixed,income:plan.income,
   instalments,option:round9(option),conditional:round9(bonuses+(conditional.get(i)||0)),cash,downside,cover});
  if(i<=years){
   // A board can leave places open. It prices the loss of depth and
   // weighs the cost of quality against its tolerance for risk.
   const provision=cover.starters+cover.rotation*finance+cover.upgrade*ambition;
   const net=guaranteed-provision*(1-risk);
   if(!reason&&net+authority*backing<-.0001)reason='De lonen en geraamde vervangingen in seizoen '+(w.year+i)+' vragen meer reserves dan het bestuur wil inzetten.';
   backing+=net;
  }
 }
 return {rows,free,reserved,upfront,today:round9(today),recurring:round9(plan.capacity),backing:round9(backing),ok:!reason,reason};
}
function sustainableSigning(w,t,p,fee,relief=0,start=w.day,budget,terms={}){
 if(t.cash<fee)return false;
 const level=w.strength[t.country]?.[t.division];
 if(level==null)return true;
 const annual=52*wage(p)-relief;
 if(fee>closingRoom41(w,t,annual,start,budget)+.0001)return false;
 const immediate=Math.max(0,fee-modWorldDeals.due20(w,t));
 return commitment42(w,t,p,{...terms,weekly:wage(p),fee:immediate,start,relief},budget).ok;
}

return {standing42,commitment42,closingRoom41,middlePrize41,marketIncome,gatePlan41,stadiumForecast,ref9,billDue29,reserve14,release14,refund14,paidSponsor11,guaranteedSponsor11,settleSponsor11,month11,settlePlayers11,accruePlayers11,playerCost11,agree11,closed11,paidIncome11,wagePlan10,debt10,charges10,accrue10,financeYear10,snapshot9,observe9,licence9,credit9,borrow9,balance9,saleDay9,round9,matchCrowd,gameSales9,preview9,sponsor9,prices9,human9,fans9,endSales9,budgetForecast,closeBooks,creditPrize,europeanRates,flow,openBooks,operatingIncome,prizeParts,settlement,splitPastWages,sustainableSigning};
})();
