// world/investment.js
const modWorldInvestment=(()=>{
const {capacity,matchdayIncome,upgrades}=modWorldFacilities;
const {budgetForecast}=modWorldFinance;

// Try a completed project in isolation. Keep roster and loan owners unchanged.
// Projected revenue excludes every unplayed match and future prize.
function projectBudget(w,t,k,p){
 const after={...t,cash:t.cash-p.cost,facilities:{...t.facilities,maintenance:(t.facilities?.maintenance||0)+p.maintenance}};
 if(after.absent9)after.absent9=after.absent9.filter(x=>x!==k);
 if(k==='academy')after.academy=p.level;else after.facilities[k]=p.level;
 const before=budgetForecast(w,t),forecast=budgetForecast(w,after);
 if(!before||!forecast)return null;
 return {before:before.closing,after:forecast.closing,more:forecast.income-before.income};
}
// Use only observed gates from the current season. Replay sold-out fixtures
// at today's prestige to estimate lost ticket sales, never expose future draws.
function standReview(w,t){
 const fixtures=w.fixtures.filter(f=>f.h===t.id&&f.sc&&f.capacity&&Number.isInteger(f.attendance));
 if(!fixtures.length)return null;
 const n=upgrades(t,'stand'),result={matches:fixtures.length,total:0,seats:0,soldOut:0,extra:0,sample:0};
 for(const f of fixtures){
  result.total+=f.attendance;result.seats+=f.capacity;
  const full=f.sales9?f.sales9.single+f.sales9.holders===f.capacity:f.attendance===f.capacity;
  if(full)result.soldOut++;
  if(n>=9||f.capacity!==capacity[n]||!w.teams[f.a])continue;
  result.sample++;
  if(!full)continue;
  const simulate=level=>{
   const host={...t,facilities:{...t.facilities,stand:level},flows:{},commerce9:t.commerce9?{...t.commerce9,played:{}}:null};
   if(f.sales9&&host.commerce9)host.commerce9.ticket=f.sales9.price;
   return matchdayIncome({...w,teams:{[t.id]:host,[f.a]:w.teams[f.a]}},{...f});
  };
  result.extra+=simulate(n+1)-simulate(n);
 }
 return result;
}

return {projectBudget,standReview};
})();
