// The same private fund that underwrites a takeover can buy a passive
// holding from the other shareholders. It has no management mandate.
// The rest is local. Membership shares are never offered on the market.
const fundStake49=(w,id)=>w.owner21?.fund49?.[id]?.pct||0;
function fundOwnership49(w,t){
 const fund=fundStake49(w,t.id),a=w.owner21?.fund49?.[t.id];
 const held=pct21(w,t.id),local=100-held-fund;
 const locked=fund>0&&(a.since>=w.year||a.since===w.year-1&&w.day<a.day);
 return {fund,held,local,locked};
}
function validFund49(w,z){
 if(z.review49!=null&&(!Number.isSafeInteger(z.review49)||z.review49<1||z.review49>w.year))return false;
 if(z.fund49===undefined)return true;
 return !!z.fund49&&typeof z.fund49==='object'&&!Array.isArray(z.fund49)&&
  Object.entries(z.fund49).every(([id,a])=>Object.hasOwn(w.teams,id)&&w.teams[id].owner20!=='Ledenvereniging'&&a&&
   Number.isInteger(a.pct)&&a.pct>0&&a.pct<=50&&pct21(w,id)+a.pct<=100&&
   Number.isSafeInteger(a.since)&&a.since>0&&a.since<=w.year&&
   Number.isSafeInteger(a.day)&&a.day>=0&&a.day<=320&&
   modWorldCoachFinance.balance44(a.basis,0)!=null);
}
// Check every counter-entry on a draft before posting the personal entry.
// The fund uses the same pro-rata sourcing as other takeovers. Receipts
// have the country of the actual club, like the distributed dividends.
function settleFund49(w,t,local,fund,settle){
 const F=modWorldCoachFinance,z=w.owner21;
 const cash=z?.investors34?.[t.id]??0;
 if(!fund)return F.transfer(w,t,local,cash,settle);
 if(!z||!F.writable44(z,'market42')||(fund>0||z.origins44)&&!F.writable44(z,'origins44'))return false;
 const draft={...w,owner21:{...z}};
 const ok=fund<0?F.take44(draft,-fund):F.direct44(draft,t.country,fund);
 if(!ok||!F.transfer(w,t,local,cash,settle))return false;
 z.market42=draft.owner21.market42;
 if(draft.owner21.origins44)z.origins44=draft.owner21.origins44;
 return true;
}
function releaseFund49(w,t,n){
 if(!n)return;
 const a=w.owner21.fund49[t.id];
 if(n===a.pct){delete w.owner21.fund49[t.id];return}
 a.basis=modWorldFinance.round9(a.basis*(a.pct-n)/a.pct);
 a.pct-=n;
}
// A competitive quote fills the local block first. A purchase of the
// remaining interest also pays the released fund units at the same rate.
function sellers49(v,n,bid){
 const fund=Math.max(0,n-v.local),price=fund?modWorldFinance.round9(bid*fund/n):0;
 return {fund,local:n-fund,toFund:price,toLocal:modWorldFinance.round9(bid-price)};
}
function fundMarket49(w){
 const z=w.owner21;
 if(!z||w.custom||w.finished||w.day<2||z.review49===w.year||!validFund49(w,z))return;
 const writable=modWorldCoachFinance.writable44;
 if(!writable(z,'review49')||!z.fund49&&!writable(z,'fund49'))return;
 // Media offers are binding reservations. Wait until the last reply or
 // expiry. Otherwise an investor can both promise and spend the same euro.
 if(Object.values(w.teams).some(t=>t.media44?.year===w.year&&t.media44.status==='held'))return;
 z.review49=w.year;
 if(!z.market42&&!Object.keys(z.fund49||{}).length)return;
 const candidates=[];
 for(const t of Object.values(w.teams)){
  const a=z.fund49?.[t.id];
  if(z.fund49&&!writable(z.fund49,t.id)||a&&(!writable(a,'basis')||!writable(a,'pct')))continue;
  if(t.insolvent22||t.pending22||t.owner20==='Ledenvereniging'||t.licence?.action==='bankrupt')continue;
  if(!a&&t.dividend21!==w.year)continue;
  const v=ownerValue21(w,t),earnings=t.ledger?.year===w.year-1?t.ledger.balance9?.profit:undefined;
  if(v.locked||!Number.isFinite(earnings)||v.value<=0)continue;
  // A profitable closed year and a paid dividend are observable. The
  // shareholder premium is a cost. Reassess the risk of a forward loss.
  const margin=earnings-v.shortfall;
  if(a&&margin<0){
   const buyer=modWorldCoachFinance.investors(w,t,v);
   const qty=Math.min(a.pct,buyer.capacity),price=modWorldFinance.round9(qty*buyer.per);
   if(price>0&&settleFund49(w,t,-price,price)){
    releaseFund49(w,t,qty);
    news20(w,'Bestuur',t.name+' · de overige aandeelhouders kopen '+qty+'% van het fonds voor '+modWorldMarket.cash(price)+'.',t.id);
   }
   continue;
  }
  if(t.dividend21!==w.year||!(t.flows?.dividend21<0)||!v.local||v.fund>=50)continue;
  const gain=margin-v.value*(v.premium-1);
  if(gain>0)candidates.push({t,v,margin,ratio:gain/v.value});
 }
 candidates.sort((a,b)=>b.ratio-a.ratio||a.t.id.localeCompare(b.t.id));
 for(const {t,v,margin} of candidates){
  // Passive exposure is limited by the last available annual profit,
  // by sellers, by the uncommitted balance and by the voting threshold.
  // Do not create a conflict for a transfer already signed and held in
  // escrow. The earlier commitment takes priority over an optional order.
  if((w.forward14||[]).some(x=>x.from===t.id&&fundStake49(w,x.to)||x.to===t.id&&fundStake49(w,x.from)))continue;
  const budget=Math.min(z.market42||0,margin);
  const qty=Math.min(v.local,50-v.fund,Math.floor(100*budget/(v.value*v.premium)));
  if(qty<=0)continue;
  const ask=sharePrice49(v,t.board20,qty,v.fund);
  const basis=modWorldCoachFinance.balance44(z.fund49?.[t.id]?.basis||0,ask);
  if(!ask||ask>budget||basis==null||!settleFund49(w,t,ask,-ask))continue;
  (z.fund49??={})[t.id]={pct:v.fund+qty,basis,since:w.year,day:w.day};
  news20(w,'Bestuur',t.name+' · het fonds koopt '+qty+'% van de bestaande aandeelhouders voor '+modWorldMarket.cash(ask)+'. De clubkas verandert niet.',t.id);
 }
}
