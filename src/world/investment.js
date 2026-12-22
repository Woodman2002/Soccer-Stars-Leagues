// world/investment.js · Presentation-only projections. Never replay a sale.
const modWorldInvestment=(()=>{
 const F=modWorldFacilities;
 function projectBudget(w,t,p){
  const {income,annual}=F.estimate(w,t,p);
  const net=income==null?null:income-annual;
  const after=modWorldFinance.round9(modWorldFinance.budgetForecast(w,t).closing-p.cost);
  return {income,annual,after,years:net>0?Math.ceil(p.cost/net):null};
 }
 function standReview(w,t){
  const games=w.fixtures.filter(f=>f.h===t.id&&f.sales9);
  const s=modWorldFinance.preview9(w,t);
  const full=games.filter(f=>f.sales9.single+f.sales9.holders===f.capacity).length;
  return {s,full,mean:s.count?Math.round(s.total/s.count):0,fill:s.seats?Math.round(s.total/s.seats*100):null};
 }
 const originalName=t=>t.founded21?.stadium||modDataIdentity.clubs[t.id]?.[3]||t.name+' Park';
 const name=t=>t.site37?.moved?'Sportpark '+(t.founded21?.place||modDataIdentity.clubs[t.id]?.[0]||t.name):originalName(t);
 return {projectBudget,standReview,originalName,name};
})();
