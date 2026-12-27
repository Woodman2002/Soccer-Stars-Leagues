// world/incoming.js
const modWorldIncoming=(()=>{
const {banned}=modWorldLicence;
const {sustainableSigning}=modWorldFinance;
const {cash,note,canBuy14,sell}=modWorldMarket;
function all28(w){return [w.incoming,...w.inbox28||[]].filter(o=>o&&o.owner===w.club&&o.until>=w.day)}
function both42(w){
 const base=modWorldDeals.world42(w),owner=base.teams[base.owner21?.active];
 const local=!base.unemployed20?all28(base):[];
 if(!owner?.desk42||!base.unemployed20&&owner.id===base.club)return local;
 const d=owner.desk42;
 return local.concat([d.incoming,...d.inbox28||[]].filter(o=>o&&o.owner===owner.id&&o.until>=base.day));
}
function focus28(w,id,buyer){
 const list=all28(w),pos=list.findIndex(o=>o.id===id&&o.buyer===buyer);
 if(pos<0)return false;
 w.incoming=list.splice(pos,1)[0];w.inbox28=list;return true;
}
function submit28(w,buyer,best){
 const {seller,p,fee,deal}=best;
 if(!modWorldDeals.controls42(w,seller))return;
 if(seller.id!==w.club||w.unemployed20){
  const office=modWorldDeals.office42(w,seller);
  if(!office)return;
  w=office;
 }
 if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(fee*1000)||
   !seller.roster.includes(p)||!modWorldDeals.canRelease11(w,seller,p)||buyer===seller||
   all28(w).some(o=>o.buyer===buyer.id&&o.id===p.id)||w.unemployed20)return;
 const until=Math.min(w.day+Math.ceil(2+modWorldDeals.persona20(p).patience*5),w.day<=26?26:end16(w));
 const item={owner:seller.id,deal17:deal,buyer:buyer.id,id:p.id,name:p.name,price:fee,until};
 if(w.incoming)(w.inbox28??=[]).push(item);else w.incoming=item;
 if(p.rel21&&!p.rel21.ask&&modWorldDeals.persona20(p).ambition>.52)p.rel21.ask='bid';
 if(w.news28!==w.day){note(w,buyer.name+' biedt '+cash(fee)+' voor '+p.name+'. Bekijk alle biedingen bij Transfers.');w.news28=w.day;w.alert16=true}
}
function reviewInterest(w){
 const seller=w.teams[w.club],list=[];
 for(const o of [w.incoming,...w.inbox28||[]]){
  if(!o||w.unemployed20||o.owner!==seller.id)continue;
  const p=seller.roster.find(p=>p.id===o.id);
  if(o.until<w.day||!p||p.loan||modWorldMarket.agreement14(w,p)||!w.teams[o.buyer]||banned(w.teams[o.buyer],w.year)){
   modWorldMarket.logBid(w,o,o.until<w.day?'Verlopen':'Ingetrokken');continue
  }
  list.push(o);
 }
 w.incoming=list.shift()||null;w.inbox28=list;
 if(!w.unemployed20&&w.prepared!==w.day){
  const need=modWorldRecruitment.recruitmentNeed(seller,modWorldRecruitment.view14(w,seller)),rated=[];
  for(const p of w.free){
   if(w.offers.some(o=>o.id===p.id))continue;
   const proposal=modWorldDeals.proposal(w,seller,p,null,3);
   if(!proposal?.willing||proposal.role<2||proposal.fee>modWorldFinance.bridgeRoom44(w,seller,proposal.weekly,proposal.fee))continue;
   const report=modWorldRecruitment.report9(w,seller,p);
   report.week17=proposal.weekly;
   const fit=modWorldRecruitment.recruitScore(seller,report,0,need);
   if(fit>0&&modWorldMarket.permitBid11(w,seller,0,proposal.fee,proposal.weekly).ok)
    rated.push({id:p.id,fit,role:proposal.role,weekly:proposal.weekly,fee:proposal.fee,day:w.day});
  }
  w.pitches28=rated.sort((a,b)=>b.fit-a.fit).slice(0,3);
 }
}
function acceptInterest(w,percentage=0){
 const o=w.incoming;
 if(!o)return false;
 const ok=sell(w,o.id,null,percentage);
 reviewInterest(w);return ok;
}
// An explicit refusal from the manager or owner. Test the original
// offer again on the same desk before logging it or clearing the inbox.
// Expiry, withdrawal or failure to agree on a counter is not a refusal.
function decline42(w){
 const o=w.incoming;
 if(!o)return false;
 const seller=w.teams[w.club],buyer=w.teams[o.buyer],p=seller?.roster.find(x=>x.id===o.id);
 if(o.deal17&&modWorldPrices.promised42(w,seller,p,buyer)&&o.price<modWorldPrices.clause28(p)&&
    modWorldDeals.controls42(w,seller)&&modWorldMarket.saleQuote(w,p.id)?.price===o.price)
  modWorldDeals.declinedStep42(w,seller,p,buyer,o.price);
 modWorldMarket.logBid(w,o,'Afgewezen');
 return true;
}
function counterInterest(w,price){
 const o=w.incoming;
 if(!o||o.countered||w.day>o.until||!canBuy14(w,w.club)||!Number.isSafeInteger(price)||price<=o.price)return false;
 const buyer=w.teams[o.buyer],p=w.teams[w.club].roster.find(x=>x.id===o.id);
 if(!buyer||!modWorldDeals.canRelease11(w,w.teams[w.club],p)||price>modWorldPrices.clause28(p)||price===modWorldPrices.clause28(p)&&o.deal17?.options20?.split)return false;
 const cap=modWorldPrices.buyerLimit28(w,buyer,p);
 o.countered=true;
 const flags=o.deal17?.options20||{};
 const deal=price<=cap&&modWorldDeals.aiDeal(w,buyer,p,w.teams[w.club],flags.split?Math.ceil(price/2):price,0,flags,price);
 if(deal){o.deal17=deal;o.price=price;note(w,buyer.name+' accepteert je tegenvoorstel · '+cash(price))}
 else{modWorldMarket.logBid(w,o,'Afgewezen');note(w,buyer.name+' trekt het bod op '+p.name+' in. Je tegenprijs past niet binnen het aankoopplan.');w.incoming=null;reviewInterest(w)}
 return true;
}
return {both42,all28,focus28,submit28,acceptInterest,decline42,counterInterest,reviewInterest};
})();
