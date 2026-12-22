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
// One standing choice per department. A single dated change suffices for
// both the season invoice and exposure of the next youth cohort.
const departments=['medical','academy'];
const support=(t,k)=>t?.support35?.[k]?.mode??0;
function weighted(w,t,k,value,portion=1){
 const s=t.support35?.[k];
 if(!w||!s||s.year!==w.year)return value(support(t,k))*portion;
 const before=Math.min(portion,modWorldDeals.portion11(w,s.day));
 return before*value(s.previous)+(portion-before)*value(s.mode);
}
function departmentCost(t,k,n,w=null,portion=1){
 if(!n)return 0;
 // The basic medical allocation comes from existing club operations.
 const base=k==='medical'?2:Math.round(n*(.9+.38*n));
 return modWorldFinance.round9(weighted(w,t,k,m=>m<0?base*.6:m>0?base+2+n*n:base,portion));
}
function supportOffer(w,t,k,mode){
 if(!departments.includes(k)||![-1,0,1].includes(mode)||!t||w.custom||t.absent9?.includes(k))return null;
 const n=t.construction?.kind===k?t.construction.level:upgrades(t,k)+1;
 const previous=support(t,k),state={mode,previous,year:w.year,day:w.day};
 const next={...t,support35:{...t.support35,[k]:state}};
 const annual=departmentCost(next,k,n),extra=modWorldFinance.round9(annual-departmentCost(t,k,n));
 const change=modWorldFinance.round9(departmentCost(next,k,n,w)-departmentCost(t,k,n,w));
 const reason=w.finished||w.day>=end16(w)||modWorldFinance.closed11(w,t)?'Seizoen afgesloten':
  t.insolvent22||t.pending22||t.withdrawn22===w.year?'Club niet actief':
  previous===mode?'Huidige keuze':t.support35?.[k]?.year===w.year?'Volgend seizoen weer aanpasbaar':
  extra>0?modWorldLicence.permit11(w,t,'project',0,extra).reason:'';
 return {state,annual,extra,change,reason};
}
function setSupport(w,t,k,mode){
 const offer=supportOffer(w,t,k,mode);
 if(!offer||offer.reason)return false;
 (t.support35??={})[k]=offer.state;
 return true;
}
function reviewSupport(w,t){
 if(w.custom||t.policy21||t.id===w.club&&!w.unemployed20||!t.board20||t.insolvent22||t.pending22||w.day!==20)return;
 const b=t.board20,group=talent29.list(w,t);
 const hurt=t.roster.filter(p=>p.injuredUntil>w.day||modWorldTraining.health21.read(w,p).rehab).length;
 const needs={academy:b.youth*.65+modWorldDeals.staff20(t).youth/400+Math.min(.2,group.length*.03),
  medical:Math.min(.5,hurt*.19)+Math.min(.35,t.roster.length*.024)+.4*b.investment};
 for(const k of departments.slice().sort((a,c)=>needs[c]-needs[a])){
  const books=modWorldLicence.report11(w,t);
  const free=Math.min(books.forecast,books.available,t.cash-books.reserve)-books.expenses*(2-b.risk)/12;
  const high=supportOffer(w,t,k,1);
  if(!high)continue;
  const priority=needs[k]+(hash([w.seed,w.year,t.id,k,'staf'].join('/'))%1000)/4000;
  const mode=free<=0||books.arrears||priority<.36?-1:
   priority>.84&&high.annual<free*(.025+.055*b.risk)&&high.annual<books.income*.035?1:0;
  setSupport(w,t,k,mode);
 }
}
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
 reviewSupport(w,t);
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

return {weighted,support,departmentCost,supportOffer,setSupport,reviewSupport,saleTerms11,capital,buildFacility,buildingProposal,buildings,capacity,completeBuildings,considerBuilding,emergencySale,initialiseGround,matchdayIncome,restructure,upgrades};
})();
