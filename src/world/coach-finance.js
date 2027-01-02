// world/coach-finance.js
// Contracts and shares settle through the existing private21 and owner21
// journals. All amounts here are k€, rounded to whole euros on payment.
const modWorldCoachFinance=(()=>{
const {round9:round}=modWorldFinance;
const q=modWorldDeals;
const fair=n=>Number.isFinite(n)&&n>=0&&Number.isSafeInteger(Math.round(n*1000))&&round(n)===n;
// A future personal agreement is in private21. A club's independent
// hire already has a future contract. Both mature on the opening day.
// Until then this is earmarked money, not an unpaid wage or a posting.
function forthcoming49(w,t){
 if(!t||t.insolvent22)return null;
 w=q.world42(w);
 const next=w.private21?.next;
 const c=next?.club===t.id?next:t.boss20?.deal21?.arrival49?t.boss20.deal21:null;
 return c&&c.club===t.id&&c.start===w.year+1&&!c.released&&!c.started34?c:null
}
// Only the hiring club can owe a buyout. At renewal no one moves.
// A full salary settlement is calculated on departure, so a change
// after this season cannot charge the current salary a second time.
function handover49(view,t,c){
 const w=q.world42(view),a=w.private21;
 if(!w.unemployed20&&t.id===w.club)return {buy:0,exit:0};
 const old=a?.contract,other=t.boss20?.deal21;
 const buy=!w.unemployed20&&old?.until>=c.start&&!old.released&&
  !modWorldJobs.dismissal(w)?old.buy||0:0;
 const at=c.start>w.year?{...w,finished:true}:w;
 const exit=other?.until>=c.start?severance(at,other):0;
 return {buy,exit}
}
function changeDue49(view,t){
 const w=q.world42(view),a=w.private21;
 if(!a?.next||a.next.club!==t.id||a.settled===w.year||!forthcoming49(w,t))return 0;
 const {buy,exit}=handover49(w,t,a.next);
 return round(buy+exit)
}
function start(w,t,c){
 if(!t||!c||c.club!==t.id||c.start!==w.year||c.started34||c.released)return false;
 c.started34=true;
 // The portion before appointment was never earned at this club.
 c.paidYear=w.year;
 c.paid=q.accrual10(c.pay,q.portion11(w));
 c.startDay34=w.day;
 if(c.sign)q.payCoach21(w,t,c,'Tekengeld',c.sign,t.boss20?.id==='me');
 return true;
}
// A savings comparison never reserves money. Assess only pay still to
// be booked this season. Unpaid bills already appear in the club ledger.
function savings49(view,target){
 const w=q.world42(view),a=w.private21,c=a?.contract;
 const gap=round(Math.max(0,target-(a?.cash||0)));
 const active=!!c&&c.club===w.club&&c.start<=w.year&&c.until>=w.year&&
  !c.released&&!w.unemployed20&&!w.finished&&a.settled!==w.year&&!w.teams[c.club]?.insolvent22;
 const pay=active?q.dueSalary10(w,c,1):0;
 let day=null;
 if(gap>0&&gap<=pay)for(let week=1;week<=52;week++){
  const due=q.payDay11(w,week);
  if(due>=w.day&&q.dueSalary10(w,c,week/52)>=gap){day=due;break}
 }
 return {gap,day,pay};
}
// Show real offers rather than claiming that a fraction of an appraisal
// buys control. Only called when the financial comparison is requested.
function opportunities49(view,country){
 const w=q.world42(view);
 let small=null,control=null;
 for(const t of Object.values(w.teams)){
  if(t.country!==country||t.insolvent22||t.pending22||t.owner20==='Ledenvereniging')continue;
  const v=q.ownerValue21(w,t);
  if(!v.max)continue;
  const quote=qty=>({id:t.id,pct:qty+v.held,qty,ask:q.shareQuote22(w,t,qty).ask});
  if(!v.held){
   const item=quote(1);
   if(!small||item.ask<small.ask)small=item;
  }
  if(v.held>=51||w.owner21?.active||v.held+v.max<51||t.licence?.action==='bankrupt'||
     w.jobOffer?.signed&&w.jobOffer.id===t.id||w.private21?.next?.club===t.id)continue;
  const item=quote(51-v.held);
  if(!control||item.ask<control.ask)control=item;
 }
 return {small,control};
}
// The current campaign and up to five complete future wage years
// fit on the club's planning calendar. A new deal can start next year.
function extraYears49(w,c){
 const held=Math.max(0,c.until-w.year);
 return held?[1,2].filter(n=>held+n<=5):[1,2,3,4]
}
// A club can re-employ someone before their previous term would have
// ended. It pays a fresh premium only for a later end date. Historic
// appointments without an observed end date cannot prove a duplicate.
function signing49(w,t,b,pay,until){
 if(b?.jobs?.includes(t.id)&&w.hall32?.spells.some(s=>
  s.id===b.id&&s.c===t.id&&!s.national&&s.contractUntil49>=until))return 0;
 return Math.round(pay*.04)
}
function remaining(w,c){
 if(!c||c.until<w.year)return 0;
 const years=c.until-Math.max(w.year,c.start)+1;
 const accrued=c.start>w.year?0:Math.max(c.paidYear===w.year?c.paid||0:0,q.accrual10(c.pay,w.finished?1:q.portion11(w)));
 const renewal=c.renew22,renewed=renewal?Math.max(0,c.until-Math.max(w.year,renewal.start)+1):0;
 return round(Math.max(0,c.pay*(years-renewed)+(renewal?.pay??0)*renewed-accrued));
}
function severance(w,c){
 if(!c||c.released||c.until<w.year||w.finished&&c.until===w.year)return 0;
 return c.fullExit?remaining(w,c):c.exit||0;
}
// Presentation and execution use the same outgoing person and wage cut-off.
// An owner stepping down voluntarily has no dismissal fee.
function hire49(w,t,o,pay,years){
 const self=t.boss20.id==='me',old=self?w.private21?.contract:t.boss20.deal21;
 const due=q.dueSalary10(w,old,q.portion11(w));
 const exit=self||t.boss20.caretaker21?0:severance(w,old);
 const until=w.year+years-1,sign=signing49(w,t,o.person,pay,until);
 const upfront=sign+exit+o.buyout;
 const room=round(t.cash-due-(t.salaryDue22||0)-(t.playerDue11||0)-modWorldFinance.dueNow42(w,t));
 const issue=room<upfront?'Te weinig kasgeld voor de afkoopsom, het tekengeld en de eindafrekening.':'';
 return {due,exit,sign,upfront,room,issue,cost:round(upfront+due),until,nextExit:Math.ceil(.25*pay),
  remaining:remaining(w,{start:w.year,until,pay})};
}
// A settlement is an offer *on the original payable*. The club never
// receives a discount by waiting, by paying late or by changing managers.
function exit(w,t,c,user=true){
 if(!c||c.club!==t.id||c.released)return 0;
 const amount=severance(w,c);
 c.released=true;
 if(!amount)return 0;
 const board=t.board20,pressure=Math.max(0,Math.min(1,1-(t.cash-(t.salaryDue22||0)-(t.playerDue11||0))/amount));
 const offer=round(amount*(.92-.13*board.negotiation-.20*pressure));
 const negotiate=offer>0&&offer<amount&&(pressure>0||board.finance+board.negotiation>=.85);
 if(negotiate&&user){
  const carry=w.finished||w.day+7>end16(w);
  const dueYear=w.year+Number(carry),dueDay=w.finished?7:carry?w.day+7-end16(w):w.day+7;
  const settlement34={offer,dueYear,dueDay};
  q.payCoach21(w,t,c,'Ontslagvergoeding',amount,true,t.boss20,settlement34);
  modWorldMarket.note(w,t.name+' vraagt om een lagere afkoopsom. Reageer bij je privévermogen. Zonder akkoord blijft de volledige vergoeding gelden.');
  w.alert16=true;
 }else{
  // An AI coach can also concede to a distressed former employer.
  const b=t.boss20;
  const traits=!user&&negotiate&&modCoreStrategy.traits22(b,t.style);
  const accept=traits&&pressure>0&&traits.loyalty-traits.security* .5+hall32.affinity(w,b.id,t.id)>100*(1-offer/amount)+33;
  if(accept)hall32.link(w,b.id,'c',t.id,2,'Schikking bij vertrek',false,4);
  q.payCoach21(w,t,c,accept?'Schikking':'Ontslagvergoeding',accept?offer:amount,user);
 }
 return amount;
}
const expired=(w,s)=>w.year>s.dueYear||w.year===s.dueYear&&w.day>s.dueDay;
// A severance negotiation remains a full liability, but it is not
// an unpaid wage before rejection or the end of the response period.
function held45(w,t,day=w.day){
 if(!t?.salaryDue22)return 0;
 return round((t.unpaid22||[]).reduce((sum,x)=>sum+(x.settlement34&&
  !expired({year:w.year,day},x.settlement34)?x.amount:0),0));
}
function arrears45(w,t){
 return round((t.salaryDue22||0)+(t.playerDue11||0)-held45(w,t));
}
function decide(w,t,bill,action,amount){
 const s=bill?.settlement34;
 if(!s||!bill.user||w.teams[t?.id]!==t||!t.unpaid22.includes(bill)||!['counter','accept','reject'].includes(action))return false;
 if(expired(w,s)){q.settleSalary22(w,t);return false}
 if(action==='counter'){
  if(!fair(amount)||amount<=s.offer||amount>=bill.amount)return false;
  const free=Math.max(0,t.cash-(t.salaryDue22||0)+bill.amount-(t.playerDue11||0));
  const room=Math.min(1,free/bill.amount);
  const board=t.board20;
  // The acceptable package is anchored to the original obligation.
  // Repeating a proposal cannot ratchet the ceiling upwards.
  const ceiling=round(bill.amount*(.87+.09*room-.06*board.finance));
  s.counter=amount;
  s.offer=Math.max(s.offer,Math.min(amount,ceiling));
  s.reply=s.offer===amount?'Het bestuur gaat mee. Je moet nog zelf akkoord geven.':
   room<.5?'De club heeft te weinig vrije kas voor je voorstel.':'Het bestuur wil meer besparen. Dit is zijn laatste voorstel.';
  return true;
 }
 if(action==='accept'){
  if(amount!==s.offer||amount>=bill.amount)return false;
  bill.amount=s.offer;bill.text='Schikking';
  hall32.link(w,'me','c',t.id,2,'Schikking bij vertrek',false,4);
 }
 delete bill.settlement34;
 q.settleSalary22(w,t);
 return true;
}
function tick(w){
 // Only teams with outstanding proposals need a date check. The same
 // check in settleSalary22 covers receipts earlier in a calendar step.
 if(!w.private21?.settlementDue34)return;
 let active=false;
 for(const t of Object.values(w.teams)){
  if(!t.unpaid22?.some(b=>b.settlement34))continue;
  if(t.unpaid22.some(b=>b.settlement34&&expired(w,b.settlement34)))q.settleSalary22(w,t);
  if(t.unpaid22.some(b=>b.settlement34))active=true;
 }
 if(!active)delete w.private21.settlementDue34;
}
// A mid-season successor can earn an award only through the relevant
// competition. The licensing decision itself is not a match. Keep the
// existing entitlement for continuing and undated legacy contracts.
function bonusEligibility(w,t,c,boss=t.boss20){
 const winner=w.winners?.[t.country]===t.id;
 if(c.start!==w.year||!c.startDay34)return {table:true,division:true,cup:winner,europe:true};
 let table=false,playoff=false,cup=false;
 for(const f of w.fixtures){
  if(!f.sc||f.withdrawn22||f.day<c.startDay34||f.h!==t.id&&f.a!==t.id)continue;
  const coach=f.summary23?.[0]?.[Number(f.a===t.id)]?.[0];
  if(f.day===c.startDay34&&coach&&coach!==boss?.id)continue;
  const type=f.type==='decider'?f.source21:f.type;
  if(type==='league'||type==='wait')table=true;
  if(type==='playoff')playoff=true;
  if(type==='cup'&&winner&&f.winner===t.id)cup=true;
 }
 return {table,division:table||playoff,cup,europe:table||cup};
}
// A transition is synchronous. This list travels as an argument only.
// It pins the manager at the final whistle even when replaced before the
// annual licensing decisions assign the actual divisions and tickets.
function finishSeason(w,positions,qualified,claims=[]){
 for(const {club,c,boss,user,target} of claims){
  const t=w.teams[club],pos=positions[club];
  if(!pos||!pos.place||!t||t.withdrawn22===w.year||t.licence?.action==='bankrupt'||t.insolvent22||t.pending22||c.awards34===w.year)continue;
  c.awards34=w.year;
  const up=t.division<pos.division,down=t.division>pos.division;
  const work=bonusEligibility(w,t,c,boss);
  const goals={up:up&&work.division,stay:!down&&pos.division<4&&work.division,europe:qualified.has(club)&&work.europe};
  const met=Object.hasOwn(goals,target.type)?goals[target.type]:work.table&&target.met;
  const bonuses=[
   [met,'Doelpremie',c.bonus],
   [work.table&&pos.place===1&&pos.division<4,'Titelpremie',c.title],
   [goals.up,'Promotiepremie',c.promote],
   [!up&&goals.stay,'Handhavingspremie',c.stay34],
   [work.cup,'Bekerpremie',c.cup34],
   [goals.europe,'Europapremie',c.europe]
  ];
  for(const [earned,text,amount] of bonuses)if(earned&&amount)q.payCoach21(w,t,c,text,amount,user,boss);
  const change=up?c.raise34:down?-c.cut34:0;
  if(!change||c.until<=w.year||c.released||boss.id!==t.boss20?.id||user&&(w.private21.next||w.unemployed20))continue;
  c.pay=Math.max(1,Math.round(c.pay*(1+change/100)));
  // Payroll for the season just closed has already been assessed in full.
  c.paid=c.pay;
  if(user){
   const reason=up?'Loon na promotie':'Loon na degradatie';
   w.private21.contracts.unshift({...c,reason,adjusted34:w.year+1});
   modWorldMarket.note(w,reason+' · '+modWorldMarket.cash(c.pay)+' per seizoen.');
  }
 }
 // Personal and club journals now include the same settled bonuses.
 const a=w.private21;
 if(a?.settled===w.year&&a.years.at(-1)?.[0]!==w.year){
  const holdings=q.netOwner21(w).value;
  a.years.push([w.year,a.cash,holdings,round(a.cash+holdings)]);
  for(const id of Object.keys(w.owner21?.portfolio||{}))q.stockMark22(w,id);
 }
}
// The local holders and the external fund use
// their own savings. No sale or purchase taps the club treasury.
function investors(w,t,v){
 const holder=w.owner21?.portfolio?.[t.id];
 const name=holder?.old||t.owner20||'Lokale aandeelhouders';
 // Actual proceeds of share sales and dividends. A quotation can never
 // create a fresh reserve. Existing careers keep already booked amounts.
 const cash=w.owner21?.investors34?.[t.id]??0;
 const appeal=((t.rep20.sport??t.prestige)+(t.rep20.world??t.prestige)+(t.support20??50))/300;
 // A minority stake is easier to resell if regular income supports the
 // price of a small block. Quote the same price per point for all fills.
 // Splitting the sale cannot improve the price or bypass buyer funding.
 const liquid=v.income/Math.max(1,v.income+.05*v.value);
 const demand=Math.max(0,.84+.085*appeal+.035*t.board20.business+.045*liquid-.22*v.pressure);
 const per=Math.floor(v.value*10*demand)/1000;
 const capacity=per?Math.min(100,Math.floor(cash/per+1e-8)):0;
 const unlocked=holder&&(holder.since<w.year-1||holder.since===w.year-1&&w.day>=(holder.day||0));
 return {name,cash,per,capacity,liquid,max:unlocked?Math.min(v.held,capacity):0,unlocked:!!unlocked};
}
// The historical total is still the takeover budget. Only traceable
// receipts are available to investors acting for a particular country.
// Check the round trip in both directions. Near the upper safe integer
// not every whole euro can be written back as a JS number in k€.
const euros44=n=>Math.round(n*1000);
const storable44=n=>Number.isSafeInteger(n)&&n>=0&&euros44(n/1000)===n;
const country44=(w,c)=>typeof c==='string'&&Object.hasOwn(modWorldCompetitions.initialCo,c)&&Object.hasOwn(w.strength||{},c);
const map44=x=>!!x&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
function writable44(obj,key){
 const d=Object.getOwnPropertyDescriptor(obj,key);
 return d?d.writable&&d.enumerable:Object.isExtensible(obj);
}
// null distinguishes an unbookable payment from a valid closing zero.
function balance44(cash,amount){
 if(!fair(cash)||!Number.isFinite(amount)||!fair(Math.abs(amount)))return null;
 const next=euros44(cash)+euros44(amount);
 return storable44(next)?next/1000:null;
}
// Where a share transaction includes a private journal entry, post it
// only after checking that the external counterpart can be settled too.
function transfer(w,t,amount,cash,settle){
 if(!t||w?.teams?.[t.id]!==t)return false;
 const z=w.owner21,r=z?.investors34;
 if(z!=null&&!map44(z)||r!=null&&!map44(r))return false;
 const prior=r&&Object.hasOwn(r,t.id)?r[t.id]:0;
 const next=balance44(prior,amount);
 if(cash!==prior||next==null)return false;
 if(amount&&!(r?writable44(r,t.id):z?writable44(z,'investors34'):writable44(w,'owner21')))return false;
 if(settle&&!settle())return false;
 if(amount)(q.owner21(w).investors34??={})[t.id]=next;
 return true;
}
function fund44(w){
 const z=w?.owner21;
 if(!w||z!=null&&!map44(z))return null;
 const total=z?.market42===undefined?0:z.market42;
 const origins=z?.origins44===undefined?{}:z.origins44;
 if(!fair(total)||!map44(origins))return null;
 const market=euros44(total),known={};
 let anonymous=market;
 for(const c of Reflect.ownKeys(origins)){
  if(!country44(w,c)||!Object.prototype.propertyIsEnumerable.call(origins,c)||!fair(origins[c]))return null;
  const n=euros44(origins[c]);
  if(n>anonymous)return null;
  anonymous-=n;
  if(n)known[c]=n;
 }
 return {market,known,anonymous};
}
function funds44(w){
 const a=fund44(w),out={};
 if(a)for(const [c,n] of Object.entries(a.known))out[c]=n/1000;
 return out;
}
// Positive = a receipt, negative = an investment. The caller settles the
// counter-entry. Complete all checks before creating or mutating a wallet.
function direct44(w,country,change){
 if(!w||!country44(w,country)||!Number.isFinite(change)||!change||!fair(Math.abs(change)))return false;
 const a=fund44(w);if(!a)return false;
 const delta=Math.sign(change)*euros44(Math.abs(change));
 const market=a.market+delta,local=(a.known[country]||0)+delta;
 if(!storable44(market)||!storable44(local))return false;
 if(w.owner21?!writable44(w.owner21,'market42')||!writable44(w.owner21,'origins44'):!writable44(w,'owner21'))return false;
 const origins={...w.owner21?.origins44};
 if(local)origins[country]=local/1000;
 else delete origins[country];
 const z=q.owner21(w);
 z.market42=market/1000;
 z.origins44=origins;
 return true;
}
function allot42(w,t,amount){
 const reserves=w?.owner21?.investors34;
 if(!amount||!fair(amount)||!map44(reserves)||!t||!Object.hasOwn(reserves,t.id))return false;
 return transfer(w,t,-amount,reserves[t.id],()=>direct44(w,t.country,amount));
}
// Takeovers draw pro rata on every source, including the anonymous
// remainder of a legacy save. Exact largest remainders apportion the last
// whole euros. A tied fraction uses a stable draw, never insertion order.
function take44(w,amount){
 const a=fund44(w);
 if(!a||!fair(amount))return false;
 const spend=euros44(amount),market=a.market-spend;
 if(!storable44(market))return false;
 if(!spend)return true;
 if(!writable44(w.owner21,'market42')||w.owner21.origins44&&!writable44(w.owner21,'origins44'))return false;
 const parts=Object.entries(a.known);
 if(a.anonymous)parts.push(['',a.anonymous]);
 let left=spend;
 const total=BigInt(a.market);
 const split=parts.map(([c,n])=>{
  const product=BigInt(n)*BigInt(spend),pay=Number(product/total);
  const draw=modCoreRandom.hash([w.seed,w.year,w.day,a.market,spend,c].join('/'));
  left-=pay;
  return {c,remain:n-pay,fraction:product%total,draw};
 });
 split.sort((x,y)=>x.fraction===y.fraction?x.draw-y.draw||(x.c<y.c?-1:x.c>y.c?1:0):x.fraction>y.fraction?-1:1);
 const origins={};
 for(const [i,p] of split.entries()){
  const next=p.remain-Number(i<left);
  if(!storable44(next))return false;
  if(p.c&&next)origins[p.c]=next/1000;
 }
 w.owner21.market42=market/1000;
 if(w.owner21.origins44)w.owner21.origins44=origins;
 return true;
}
function validate(w){
 const reserves=w.owner21?.investors34;
 if(!fund44(w))return false;
 if(reserves!=null&&(!reserves||typeof reserves!=='object'||Array.isArray(reserves)||!Object.entries(reserves).every(([id,n])=>Object.hasOwn(w.teams,id)&&fair(n))))return false;
 const pending=w.private21?.settlementDue34;
 if(pending!=null&&typeof pending!=='boolean')return false;
 for(const c of [w.private21?.contract,w.private21?.next]){
  if(!c)continue;
  if(c.started34!=null&&(c.started34!==true||!Number.isSafeInteger(c.startDay34)||c.startDay34<0||c.startDay34>320))return false;
  if(c.awards34!=null&&(!Number.isSafeInteger(c.awards34)||c.awards34<1||c.awards34>w.year))return false;
 }
 for(const t of Object.values(w.teams))for(const bill of t.unpaid22||[]){
  const s=bill.settlement34;if(!s)continue;
  if(!pending||!bill.user||bill.id!=='me'||bill.text!=='Ontslagvergoeding'||!fair(s.offer)||s.offer<=0||s.offer>=bill.amount||
    !Number.isSafeInteger(s.dueYear)||s.dueYear<bill.year||s.dueYear>bill.year+1||s.dueYear>w.year+1||
    !Number.isSafeInteger(s.dueDay)||s.dueDay<0||s.dueDay>320||
    s.counter!=null&&(!fair(s.counter)||s.counter<s.offer||s.counter>=bill.amount||typeof s.reply!=='string'))return false;
 }
 return true;
}
return {changeDue49,handover49,forthcoming49,extraYears49,signing49,savings49,opportunities49,hire49,bonusEligibility,start,remaining,severance,exit,expired,held45,arrears45,decide,tick,finishSeason,investors,transfer,writable44,balance44,allot42,funds44,direct44,take44,validate};
})();
