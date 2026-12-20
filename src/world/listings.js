// world/listings.js
const modWorldListings=(()=>{
const {value}=modCorePlayers;
const {random,hash}=modCoreRandom;

// Listing follows a seller and player together. A move, a loan or a new
// season automatically ends it, including in an imported career.
function putOnMarket(w,id,ask){
 const team=w.teams[w.club],p=team.roster.find(x=>x.id===id);
 if(w.custom||w.finished||!modWorldDeals.canRelease11(w,team,p)||!Number.isSafeInteger(ask)||ask<=0)return false;
 w.saleListings??={};
 w.saleListings[id]={owner:team.id,season:w.year,ask,day:w.day,next:w.day+1};modWorldDeals.relations21.check(w,team,p,'listing');
 return true;
}
function saleListings(w){
 const team=w.teams[w.club];
 return Object.entries(w.saleListings||{}).flatMap(([id,listing])=>{
  const player=team.roster.find(p=>p.id===id);
  return listing.season===w.year&&listing.owner===team.id&&player&&!player.loan?[{listing,player}]:[];
 });
}
return {putOnMarket,saleListings};
})();
