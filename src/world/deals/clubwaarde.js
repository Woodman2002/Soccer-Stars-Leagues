// Cost basis is weighted by the holding before every partial sale. A loss
// on a dissolved stake cannot remain parked in the unrealised total.
function equityResult21(w,total){
 const lots=new Map();
 for(const x of (w.owner21?.book||[]).slice().reverse()){
  const lot=lots.get(x.id)||{pct:0,basis:0};
  const qty=Number(x.what.match(/(\d+)%/)?.[1]||0);
  if(x.what.startsWith('Aankoop')||x.what.startsWith('Emissie')){lot.pct+=qty;lot.basis-=x.amount}
  if(x.what==='Oprichting'){lot.pct=100;lot.basis-=x.amount}
  if(x.what==='Kapitaalstorting')lot.basis-=x.amount;
  if(x.what.startsWith('Verkoop')&&lot.pct){lot.basis*=Math.max(0,1-qty/lot.pct);lot.pct-=qty}
  if(x.what==='Aandelen vervallen'){lot.basis=0;lot.pct=0}
  lots.set(x.id,lot)
 }
 const basis=[...lots.values()].reduce((s,v)=>s+v.basis,0),unrealised=total.value-basis;
 return {unrealised,realised:total.result-total.dividends-unrealised,basis}
}

// A portfolio never receives operating cash. Prices and entries use k€.
function owner21(w){
 return w.owner21??={portfolio:{},active:null,book:[],talks:[],refused:{},offers:{},foundings:[]}
}
const pct21=(w,id)=>w.owner21?.portfolio?.[id]?.pct||0;
const ownerOnly21=w=>!!w.unemployed20&&!!w.owner21?.active;
function ownerMatch21(w,f){return !!f&&!!w.owner21?.active&&(w.unemployed20||w.club!==w.owner21.active)&&[f.h,f.a].includes(w.owner21.active)}
function linked21(w,a,b){return !!(w.owner21&&a&&b&&a!==b&&((pct21(w,a)&&pct21(w,b))||(fundStake49(w,a)&&fundStake49(w,b))||(!w.unemployed20&&[a,b].includes(w.owner21.active)&&[a,b].includes(w.employer22||w.club)&&w.owner21.active!==(w.employer22||w.club))))}
// Saves before personal finances have neither journal. Existing saves use k€.
// Check the recorded amounts in whole euros without repricing past dealings.
function reconciledOwner21(w){
 const a=w.private21,z=w.owner21,book=z?.book??[];
 if(!a)return !book.length&&!Object.keys(z?.portfolio||{}).length&&!z?.foundings?.length;
 if(!Array.isArray(a.entries)||!a.balance||typeof a.balance!=='object'||Array.isArray(a.balance)||!Array.isArray(book))return false;
 const euros=n=>{
  if(!Number.isFinite(n))return NaN;
  const v=Math.round(n*1000);
  return Number.isSafeInteger(v)&&Math.abs(v/1000-n)<1e-7?v:NaN;
 };
 let cash=0,earned=0;
 const categories=new Map(),settlements=[];
 for(let i=a.entries.length-1;i>=0;i--){
  const row=a.entries[i];if(!Array.isArray(row))return false;
  const [year,day,what,sum,balance,club]=row,amount=euros(sum);
  if(!Number.isSafeInteger(year)||year<1||!Number.isSafeInteger(day)||day<0||typeof what!=='string'||!what||!amount)return false;
  cash+=amount;
  if(!Number.isSafeInteger(cash)||cash<0||euros(balance)!==cash)return false;
  if(club){
   if(!Object.hasOwn(w.teams,club)&&!w.defunct22?.[club])return false;
   if(amount>0){earned+=amount;categories.set(what,(categories.get(what)||0)+amount)}
  }else if(/^(?:Aankoop \d+%|Emissie \d+%|Verkoop \d+%|Oprichting|Kapitaalstorting|Dividend) · /.test(what))settlements.push(row);
 }
 if(euros(a.cash)!==cash||euros(a.earned)!==earned||Object.keys(a.balance).length!==categories.size)return false;
 for(const [what,n] of categories)if(!Object.hasOwn(a.balance,what)||euros(a.balance[what])!==n)return false;
 const stakes=new Map(),dividends=new Map(),founded=new Set();
 let j=0;
 for(let i=book.length-1;i>=0;i--){
  const x=book[i];
  if(!x||typeof x.what!=='string'||typeof x.id!=='string'||!w.teams[x.id]&&!w.defunct22?.[x.id])return false;
  const {id,what,year,day}=x,amount=euros(x.amount),held=stakes.get(id)||0;
  if(!Number.isSafeInteger(year)||year<1||!Number.isSafeInteger(day)||day<0||!Number.isSafeInteger(amount))return false;
  if(what==='Aandelen vervallen'){
   if(amount!==0||!held)return false;
   stakes.delete(id);continue;
  }
  const row=settlements[j++];
  if(!row||row[0]!==year||row[1]!==day||row[2]!==what+' · '+(w.teams[id]||w.defunct22[id]).name||euros(row[3])!==amount)return false;
  const deal=/^(Aankoop|Emissie|Verkoop) ([1-9]\d?|100)%$/.exec(what);
  if(deal){
   const buy=deal[1]!=='Verkoop',after=held+(buy?1:-1)*Number(deal[2]);
   if(after<0||after>100||buy!==(amount<0))return false;
   if(after)stakes.set(id,after);else stakes.delete(id);
  }else if(what==='Oprichting'){
   if(held||amount>=0||founded.has(id)||!(w.teams[id]||w.defunct22[id]).founded21)return false;
   founded.add(id);stakes.set(id,100);
  }else if(what==='Kapitaalstorting'){
   if(held<=50||amount>=0)return false;
  }else if(what==='Dividend'){
   if(!held||amount<=0||dividends.get(id)===year)return false;
   dividends.set(id,year);
  }else return false;
 }
 if(j!==settlements.length||stakes.size!==Object.keys(z?.portfolio||{}).length||founded.size!==(z?.foundings?.length||0))return false;
 for(const [id,n] of stakes)if(pct21(w,id)!==n)return false;
 return true;
}
function validOwner21(w,teams){
 const z=w.owner21;
 if(!reconciledOwner21(w))return false;
 const applicants=w.applicants11??[];
 if(!Array.isArray(applicants)||new Set(applicants).size!==applicants.length||
    applicants.some(id=>!/^c[1-9]\d{6,}$/.test(id)||!w.teams[id]?.applicant11||w.teams[id].founded21)||
    teams.some(t=>t?.applicant11&&(!applicants.includes(t.id)||!Object.hasOwn(modWorldCompetitions.initialCo,t.country))))return false;
 const ordinary=272+applicants.length;
 if(!z)return teams.length===ordinary;
 if(!z.portfolio||!Array.isArray(z.foundings)||!Array.isArray(z.book)||!Array.isArray(z.talks)||!z.refused||!z.offers)return false;
 for(const t of teams){
  const n=t?.policy21?.loss31;
  if(n!=null&&(typeof n.boss!=='string'||typeof n.player!=='string'||!Number.isSafeInteger(n.year)||
    n.year<1||n.year>w.year||!Number.isSafeInteger(n.affected)||n.affected<0||
    !Number.isFinite(n.before)||!Number.isFinite(n.after)||n.before<n.after||n.after<0))return false;
 }
 const added=teams.filter(t=>t?.founded21);
 if(new Set(z.foundings).size!==z.foundings.length||added.length+Object.keys(w.defunct22||{}).length!==z.foundings.length||teams.length!==ordinary+added.length||z.foundings.some(id=>!w.teams[id]?.founded21&&!w.defunct22?.[id]?.founded21)||added.some(t=>!z.foundings.includes(t.id)||!Object.hasOwn(modWorldCompetitions.initialCo,t.country)||!/^c[0-9]+$/.test(t.id)))return false;
 for(const {founded21:k} of added)if((k.awayPattern42!=null||k.awayTrim42!=null)&&!validKit42(k)||
   k.wait42!=null&&k.wait42!==k.year)return false;
 for(const t of added)if(!/^#[a-f0-9]{6}$/i.test(t.founded21.colour)||!/^#[a-f0-9]{6}$/i.test(t.founded21.trim)||!['Streep','Ruit','Ster','Bal','Kroon'].includes(t.founded21.mark))return false;
 for(const c in modWorldCompetitions.initialCo)for(let d=0;d<5;d++)if(d<4&&modWorldCompetitions.division(w,c,d).length>8)return false;
 if(!validFund49(w,z)||z.active&&pct21(w,z.active)<=50)return false;
 return Object.entries(z.portfolio).every(([id,a])=>Object.hasOwn(w.teams,id)&&a&&Number.isInteger(a.pct)&&a.pct>0&&a.pct<=100&&(a.prices22==null||Array.isArray(a.prices22)&&a.prices22.length<=5*w.year&&a.prices22.every(x=>Array.isArray(x)&&x.length===3&&x.every(n=>Number.isSafeInteger(n)&&n>=0)))&&(a.pct<=50||z.active===id));
}
function ownerValue21(w,t){
 const b=t.board20,L=t.ledger||{},r=t.rep20,base=modWorldFinance.marketIncome(w,t);
 // The purchase of a player is evidence of a price. Signing a free agent
 // is not evidence that a different club will immediately pay his list value.
 // Blend the observed fee into the estimated resale value as competitive
 // minutes accumulate. Never mark above our resale estimate after overpaying.
 const out=modWorldLoans.onLoan22(w,t),owned=t.roster.filter(p=>!p.loan).concat(out);
 let players=0,unproven=0;
 for(const p of owned){
  if(!(p.contract>0))continue;
  // The published player estimate can exceed the rights this owner holds.
  const price=Math.min(modWorldPrices.clause28(p),modCorePlayers.value(p)*(.42+.106*p.contract));
  let mark=price;
  const events=p.life20?.events||[];
  for(let i=events.length-1;i>=0;i--){
   const [year,day,kind,to,fee]=events[i];
   if(to!==t.id||!acquisition45(kind))continue;
   const minutes=(p.life20.years||[]).reduce((n,r)=>n+(r[0]>=year&&r[1]===t.id?r[4]:0),0);
   // Three games is the characteristic observation period. An unplayed
   // contract never jumps to list value simply because the calendar flips.
   const market=1-Math.exp(-minutes/270);
   mark=Math.min(price,fee)+(price-Math.min(price,fee))*market;
   unproven+=price-mark;
   break;
  }
  players+=mark-(p.sellOn&&w.teams[p.sellOn.club]?resaleShare(p,t.id,mark):0);
 }
 const balance=modWorldFinance.balance9(w,t),ground=balance.buildings;
 const income=.55*base+.45*(L.income||base)+(L.gate||0)*.7+(L.prizes||0)*.12;
 const brand=income*(.08+t.support20*.002+r.history*.002+r.sport*.002+r.world*.001);
 // One year forward. Loans end at season close, when players revert to
 // their parent club. Unpaid bills, deferred receipts and loan principal
 // enter the NAV once. Do not deduct principal repayment as an expense.
 const elapsed=bound20(portion11(w)),remaining=1-elapsed;
 let payroll=0;
 for(const p of t.roster)if(p.contract>0){
  const term=p.loan?.end42?modWorldLoans.remaining42(w,p):remaining;
  payroll+=52*wage(p)*(term*(p.loan?.share??1)+(!p.loan&&p.contract>1?elapsed:0))
 }
 for(const p of out)if(p.contract>0)payroll+=52*wage(p)*(remaining-(p.loan.end42?modWorldLoans.remaining42(w,p):remaining)*(p.loan.share??1)+(p.contract>1?elapsed:0));
 const coach=coachContract11(w,t);
 const renewal=w.private21?.next?.club===t.id?w.private21.next:coach?.renew22;
 const pay=(coach?.pay||0)*remaining+elapsed*(renewal?.pay??(coach?.until>w.year?coach.pay:0));
 const st=modWorldFinance.settlement(w,t);
 const normal=st.income+(t.pending22?0:modWorldFinance.middlePrize41(w,t)+modWorldFinance.gatePlan41(w,t)+modWorldFinance.sponsor9(w,t));
 const costs=payroll+pay+st.operating+st.maintenance+2+Math.round(base*(.008+t.manager*.000067))+
  (t.debt20||0)*.055+Math.max(0,-t.cash)*.04;
 const shortfall=modWorldFinance.round9(Math.max(0,costs-normal));
 const due=modWorldFinance.round9(balance.due+balance.debt+balance.salaryDue+(balance.playerDue||0)+balance.deferred+(balance.mediaAdvance44||0));
 const goodwill=t.pending22?0:brand+income*.32;
 const assets=players+ground+balance.claim+(balance.depot14||0)+goodwill;
 // Preserve the valuation terms before rounding. The presentation may
 // explain the price without duplicating this financial model.
 const details49={players,ground,claims:balance.claim+(balance.depot14||0),goodwill,assets};
 // The income effect of a possible change in level is partly reflected
 // before season close. Use the actual domestic market, not a price jump.
 const levels=w.strength[t.country],results=w.globe20?.clubs?.[t.id]||{};
 const wins=results.w||0,losses=results.l||0,games=wins+losses+(results.d||0);
 const edge=(wins-losses+((r.sport??t.prestige)-levels[t.division])*.18)/(games+6);
 const next=levels[t.division-Math.sign(edge)];
 const outlook=t.pending22||next==null?0:Math.round(.32*Math.min(1,Math.abs(edge))*(modWorldFinance.marketIncome(w,t,t.division-Math.sign(edge),true)-base));
 const nav=Math.max(0,assets+t.cash-due-shortfall+outlook);
 const value=t.insolvent22?0:Math.round(nav);
 const pressure=bound20((due+shortfall-t.cash)/Math.max(income,1),0,1.5);
 const {held,local,fund,locked}=fundOwnership49(w,t),association=t.owner20==='Ledenvereniging';
 const max=association||t.insolvent22||!value?0:local+(locked?0:fund);
 // Control requires negotiating with the controlling shareholder. A club
 // in need of cash may accept a smaller premium. Never reprice past sales.
 // The larger premium for control is assessed once in shareQuote22.
 const premium=Math.max(1,1.008+.06*b.negotiation+.025*b.tradition-.13*pressure);
 const suspended=(w.owner21?.refused[t.id]||0)===w.year;
 return {value,details49,outlook,shortfall,unproven:Math.round(unproven),players:Math.round(players),ground:Math.round(ground),income:Math.round(income),due,pressure,held,local,fund,locked,association,premium,max:suspended?0:max,suspended}
}
