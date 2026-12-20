// world/facilities.js
const modWorldFacilities=(()=>{
const {flow}=modWorldFinance;
const {quality,valueFrom}=modCorePlayers;
const {hash}=modCoreRandom;

// Saved units are upgrades above the basic level, including in older careers.
const buildings={stand:'Stadion',training:'Trainingsveld',medical:'Medisch centrum',academy:'Jeugdopleiding',scouting:'Scouting',commerce:'Commercie'};
const capacity=[3000,5000,7500,11000,15000,20000,27000,36000,48000,65000];
const recovery={stand:.30,commerce:.20,medical:.12,training:.15,academy:.15,scouting:.10};
const cost=(kind,i)=>kind==='stand'?Math.round((capacity[i+1]-capacity[i])*.27):Math.round(({medical:72,training:60,scouting:42,academy:74,commerce:85})[kind]*1.73**i);
const capital=(kind,n)=>Array.from({length:n},(_,i)=>cost(kind,i)).reduce((a,b)=>a+b,0);
const upkeep=(kind,n)=>Math.round(capital(kind,n)*.028);
const upgrades=(t,k)=>Math.max(0,Math.min(9,Math.floor((k==='academy'?t.academy:t.facilities?.[k])||0)));
function initialiseGround(t){
 // Starting estimates only. Never reapplied after a takeover or a promotion.
 const reference={c103:[10,10,10,10,10,10],c170:[10,10,9,9,10,10],c68:[10,10,10,9,10,10],c2:[8,8,7,8,8,7],c3:[6,7,6,7,7,6],c11:[4,4,3,3,3,4],c30:[2,2,1,2,1,1]};
 const base=Math.min(9,Math.max(0,Math.round((t.prestige-45)/5.2)));
 const f=t.facilities={maintenance:0};
 for(const k in buildings){
  const estimate=reference[t.id]?.[Object.keys(buildings).indexOf(k)];
  const n=estimate?estimate-1:Math.max(0,Math.min(9,base+(hash(t.id+k)%3)-1));
  if(k==='academy')t.academy=n;else f[k]=n;
  f.maintenance+=upkeep(k,n);
 }
}
function buildingProposal(w,t,k){
 if(!Object.hasOwn(buildings,k))return null;
 const missing=t.absent9?.includes(k),n=upgrades(t,k),level=missing?0:n+1,price=missing?Math.round(cost(k,0)/2):n===9?0:cost(k,n);
 const maintenance=missing?Math.round(price*.028):n===9?0:upkeep(k,n+1)-upkeep(k,n);
 const staff29=n===9?0:talent29.overhead(t,{kind:k,level:level+1}).total-talent29.overhead(t).total;
 const days=({stand:35,medical:24,training:18,academy:27,scouting:12,commerce:21})[k]+n*2;
 const reason=w.finished?'Seizoen afgesloten':n===9?'Volledig uitgebouwd':t.construction?'Er wordt al gebouwd':w.day+days>end16(w)?'Te laat in het seizoen':t.cash<price?'Onvoldoende kasgeld':modWorldLicence.permit11(w,t,'project',price,maintenance+staff29).reason||'';
 const sale=k==='stand'&&t.commerce9?.year===w.year&&t.commerce9.remaining&&t.commerce9.members>capacity[0]?0:Math.floor(capital(k,n)*recovery[k]);
 return {level,cost:price,maintenance,staff29,days,reason,sale,annual:Math.min(t.facilities?.maintenance||0,upkeep(k,n))};
}
function buildFacility(w,t,k){
 const p=buildingProposal(w,t,k);if(w.custom||!p||p.reason)return false;
 t.cash-=p.cost;flow(t,'projects',p.cost);t.buildYear=w.year;
 (t.projects9??=[]).push([w.year,w.day,k,p.level+1,p.cost,p.maintenance]);
 t.construction={kind:k,due:w.day+p.days,level:p.level+1,maintenance:p.maintenance};
 (w.buildQueue??=[]).push(t.id);return true;
}
function completeBuildings(w){
 if(!w.buildQueue?.length)return [];
 const news=[];
 w.buildQueue=w.buildQueue.filter(id=>{
  const t=w.teams[id],b=t?.construction;if(!b)return false;
  if(b.due>w.day)return true;
  const f=t.facilities??={};
  if(t.absent9)t.absent9=t.absent9.filter(k=>k!==b.kind);
  if(b.kind==='academy')t.academy=b.level-1;else f[b.kind]=b.level-1;
  f.maintenance=(f.maintenance||0)+b.maintenance;
  if(id===w.club)news.push(buildings[b.kind]+' klaar · niveau '+b.level);
  delete t.construction;return false;
 });
 return news;
}
const payables11=t=>modWorldFinance.round9((t.playerDue11||0)+(t.salaryDue22||0));
function saleTerms11(w,t,k,p=buildingProposal(w,t,k)){
 const unpaid=payables11(t);
 if(!p?.sale||w.custom||w.finished||t.insolvent22||t.construction?.kind===k||t.cash>=unpaid)return null;
 const balance=modWorldFinance.round9(t.cash+p.sale),paid=Math.min(Math.max(0,balance),unpaid);
 return {...p,paid,remaining:modWorldFinance.round9(unpaid-paid),closing:modWorldFinance.round9(balance-paid)};
}
function emergencySale(w,t,k){
 const p=saleTerms11(w,t,k);
 if(!p)return false;
 t.facilities??={};
 if(k==='academy')t.academy=0;else t.facilities[k]=0;
 t.facilities.maintenance=(t.facilities.maintenance||0)-p.annual;
 t.cash=modWorldFinance.round9(t.cash+p.sale);flow(t,'liquidation',p.sale);
 modWorldFinance.settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t);
 if(modWorldFinance.closed11(w,t)&&t.ledger)t.ledger.payroll=t.flows.playerPaid11||0;
 t.lastSale={year:w.year,kind:k,price:p.sale,paid:p.paid};
 return true;
}
function restructure(w,t){
 if(t.policy21||t.id===w.club||t.cash-payables11(t)>=-.45*t.ledger.income||!(t.licence?.years>=1))return;
 const [k]=Object.keys(buildings).sort((a,b)=>buildingProposal(w,t,b).sale-buildingProposal(w,t,a).sale);
 // Annual review runs while the calendar is closed. No manual sales between seasons.
 emergencySale({...w,finished:false},t,k);
}
function matchdayIncome(w,f){
 const host=w.teams[f.h],opponent=w.teams[f.a];
 if(w.custom||!host||!opponent||['intl','friendly'].includes(f.type))return 0;
 return modWorldFinance.gameSales9(w,f,host,opponent);
}
function considerBuilding(w,t){
 if(t.policy21||t.id===w.club&&!w.unemployed20||w.day!==20||t.licence?.years||t.pending22||t.insolvent22||t.construction||!(t.cash>0))return;
 const choice=hash([w.seed,w.year,t.id,'bouw'].join('/'));
 const board=t.board20;
 if(choice%100>10+board.investment*24+board.risk*8)return;
 // Protect contracted payroll, deferred receipts and upcoming instalments.
 // A cautious board also keeps more months of operating expenses on hand.
 const books=modWorldLicence.report11(w,t);
 const free=Math.min(books.forecast,books.available,t.cash-books.reserve)-books.expenses*(2-board.risk)/12;
 if(!(free>0))return;
 const targets=['stand','training','academy','medical','scouting','commerce'];
 const s=modWorldDeals.staff20(t),plan=modWorldRecruitment.plans14(w,t);
 const weight={academy:plan.youth+board.youth+s.youth/190,scouting:.25+s.market/103+plan.ambition*.6+plan.finance*.5,
  commerce:board.business*1.6+plan.finance,medical:plan.rotation+.65+plan.finance*.5,stand:(board.business+plan.ambition)*Math.min(1.3,modWorldFinance.fans9(t)/capacity[upgrades(t,"stand")]),training:plan.ambition+plan.youth+.5};
 const viable=targets.map(k=>{
  const p=buildingProposal(w,t,k);
  const annual=p.maintenance+p.staff29;
  if(p.reason||p.cost>free*(.2+.49*board.risk)||p.cost+annual>free)return null;
  const expense=(p.cost+annual*6)/free;
  const uncertainty=(hash([choice,k].join('/'))%1000)/1000;
  return {k,v:weight[k]-expense*(.8+plan.finance)+uncertainty*(1.4-board.skill*.5)-p.level*.05}
 }).filter(Boolean).sort((a,b)=>b.v-a.v);
 if(viable.length)buildFacility(w,t,viable[0].k)
}

return {saleTerms11,capital,buildFacility,buildingProposal,buildings,capacity,completeBuildings,considerBuilding,emergencySale,initialiseGround,matchdayIncome,restructure,upgrades};
})();
