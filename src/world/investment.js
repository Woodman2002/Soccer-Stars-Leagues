// world/investment.js · Presentation-only projections. Never replay a sale.
const modWorldInvestment=(()=>{
 const F=modWorldFacilities;
 const yearsAfter=(cost,lost,net)=>net>0?(cost+lost)/net:null;
 function projectBudget(w,t,p){
  const q=F.estimate(w,t,p,1,true);
  const lower=q.income==null?null:F.estimate(w,t,p,.85,true);
  const remaining=1-modWorldDeals.portion11(w,w.day+p.days);
  // Only withdrawn field hire was in the base budget. Future ticket sales
  // are excluded from that budget, so a lower turnout is not a second bill.
  const baseline=modWorldFinance.budgetForecast(w,t).closing;
  const after=modWorldFinance.round9(baseline-p.cost-remaining*q.annual-(p.fieldLoss44||0));
  const repayment=Math.min(Math.floor(p.cost),modWorldDeals.repaymentRoom49(w,t));
  let savedInterest=0;
  if(repayment){
   // Preserve interest already owed on the original principal. Only use
   // a private copy to quote what the owner's debt action would save.
   const copy={...t};
   modWorldFinance.accrue10(w,copy);
   copy.debt20-=repayment;
   savedInterest=modWorldFinance.round9(modWorldFinance.charges10(w,t).interest-modWorldFinance.charges10(w,copy).interest);
  }
  return {...q,baseline,after,lower,repayment,savedInterest,downside:lower?.net??null,afterOpen:yearsAfter(p.cost,q.lost,q.net)};
 }
 function standReview(w,t){
  const games=w.fixtures.filter(f=>f.h===t.id&&f.sales9);
  const s=modWorldFinance.preview9(w,t);
  const full=games.filter(f=>f.sales9.single+f.sales9.holders===f.capacity).length;
  return {s,full,mean:s.count?Math.round(s.total/s.count):0,fill:s.seats?Math.round(s.total/s.seats*100):null};
 }
 const originalName=t=>t.founded21?.stadium||(modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id])?.[3]||t.name+' Park';
 const name=t=>t.site37?.moved?'Sportpark '+(t.founded21?.place||(modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id])?.[0]||t.name):originalName(t);
 return {yearsAfter,projectBudget,standReview,originalName,name};
})();
