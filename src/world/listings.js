// world/listings.js
const modWorldListings=(()=>{
// Listing follows a seller and player together. A move, a loan or a new
// season automatically ends it, including in an imported career.
function canAct(w,t){
 return !!t&&!w.custom&&!w.finished&&!w.unemployed20&&w.club===t.id&&modWorldDeals.controls42(w,t);
}
function recipient49(w,seller,id){
 if(!seller||typeof id!=='string'||!id||id===seller.id)return;
 const t=Object.hasOwn(w.teams,id)?w.teams[id]:modWorldAbroad.employer42(w,id);
 if(!t||t.insolvent22||modWorldDeals.linked21(w,seller.id,id)||modWorldDeals.controls42(w,t))return;
 return t;
}
// A club can invite offers without naming a price. Keep that state
// distinct from offering a player for free, including after a takeover.
function listing49(w,t,p){
 if(!p||p.loan||!t)return;
 const item=w.saleListings?.[p.id];
 if((item||p.available20===w.year)&&modWorldMarket.agreement14(w,p))return;
 if(item?.owner===t.id&&item.season===w.year)return item;
 if(p.available20!==w.year)return;
 const ad=p.recovery43;
 return {owner:t.id,season:w.year,ask:null,
  day:ad?.year===w.year&&ad.club===t.id?ad.day:undefined};
}
function clearAvailability49(p){
 delete p.available20;delete p.review29;delete p.recovery43;
}
// Binding agreements close both types of invitation, even if the
// player remains on the original payroll until a later transfer date.
function close49(w,p){
 if(w.saleListings)delete w.saleListings[p.id];
 clearAvailability49(p);
}
function invite49(w,id){
 const t=w.teams[w.club],p=t?.roster.find(x=>x.id===id);
 if(!canAct(w,t)||!modWorldDeals.canRelease11(w,t,p))return false;
 if(w.saleListings?.[id]?.owner===t.id)delete w.saleListings[id];
 if(p.available20===w.year)return true;
 clearAvailability49(p);
 p.available20=w.year;
 p.recovery43={year:w.year,day:w.day,club:t.id};
 modWorldDeals.relations21.check(w,t,p,'listing');
 return true;
}
function putOnMarket(w,id,ask,target=''){
 const team=w.teams[w.club],p=team?.roster.find(x=>x.id===id);
 if(!canAct(w,team)||!modWorldDeals.canRelease11(w,team,p)||!Number.isSafeInteger(ask)||ask<0||
    !Number.isSafeInteger(ask*1000)||target!==''&&!recipient49(w,team,target))return false;
 w.saleListings??={};
 const current=w.saleListings[id];
 clearAvailability49(p);
 if(current?.owner===team.id&&current.season===w.year&&current.ask===ask&&(current.target49||'')===target)return true;
 const row={owner:team.id,season:w.year,ask,day:w.day,next:w.day+1};
 if(target)row.target49=target;
 w.saleListings[id]=row;
 modWorldDeals.relations21.check(w,team,p,'listing');
 return true;
}
function withdraw49(w,id){
 const team=w.teams[w.club],p=team?.roster.find(x=>x.id===id);
 if(!canAct(w,team)||!listing49(w,team,p))return false;
 close49(w,p);
 return true;
}
function saleListings(w){
 const team=w.teams[w.club];
 if(!canAct(w,team))return [];
 return team.roster.flatMap(player=>{
  const listing=listing49(w,team,player);
  return listing?[{listing,player}]:[];
 });
}
// Send one invitation to the normal buying desk. Reading the inbox must
// have no side effects. Saving a listing never signs a player or reserves cash.
function contacts49(w,foreign,send){
 if(!w.saleListings||!modWorldMarket.windowOpen(w)||w.custom||w.finished)return;
 for(const [id,row] of Object.entries(w.saleListings)){
  if(!row?.target49||row.answered49!=null||row.season!==w.year||row.day>w.day)continue;
  const seller=w.teams[row.owner];
  if(!seller||!modWorldDeals.controls42(w,seller))continue;
  const target=recipient49(w,seller,row.target49);
  if(!target||!!target.outside42!==foreign)continue;
  const player=seller.roster.find(p=>p.id===id);
  if(modWorldDeals.canRelease11(w,seller,player))send(target.id,player,row);
 }
}
function delivered49(w,foreign){
 contacts49(w,foreign,(_id,_p,row)=>{row.answered49=w.day});
}
return {putOnMarket,saleListings,listing49,invite49,withdraw49,close49,recipient49,contacts49,delivered49};
})();
