// world/facilities.js
const modWorldFacilities=(()=>{
const {flow}=modWorldFinance;

const {hash}=modCoreRandom;

// Saved units are upgrades above the basic level, including in older careers.
const buildings={stand:'Stadion',training:'Trainingsveld',medical:'Medisch centrum',academy:'Jeugdopleiding',scouting:'Scouting',commerce:'Commercie'};
const capacity=[3000,5000,7500,11000,15000,20000,27000,36000,48000,65000];
const recovery={stand:.30,commerce:.20,medical:.12,training:.15,academy:.15,scouting:.10};
const oldCost=(kind,i)=>kind==='stand'?Math.round((capacity[i+1]-capacity[i])*.27):Math.round(({medical:72,training:60,scouting:42,academy:74,commerce:85})[kind]*1.73**i);
const legacy=(kind,n)=>Array.from({length:n},(_,i)=>oldCost(kind,i)).reduce((a,b)=>a+b,0);
const upkeep=(kind,n)=>Math.round(legacy(kind,n)*.028);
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
// The annual tariff at the current building, this year's projected invoice
// and the next accounting year's charge differ when work spans the summer.
// Site accrual already contains past changes of level or ownership.
function supportInvoice49(w,t,k){
 const n=level(t,k),annual=departmentCost(t,k,n);
 const b=job(t,k),rate49=b?.type==='upgrade'?departmentCost(t,k,b.level):annual;
 const prior=t.site37?.accrual;
 const elapsed=prior?.year===w.year?prior.values[k==='academy'?1:2]||0:0;
 // Match the actual delivery journal. A single rounded fraction of the
 // tariff difference can be one euro off when the staff also changed.
 const invoice=(season,past)=>{
  const base=departmentCost(t,k,n,season);
  if(!b||b.type!=='upgrade')return round(base+past);
  const served=modWorldDeals.portion11(season,b.finish-epoch16(season)/86400000);
  if(served===1)return round(base+past);
  const old=departmentCost(t,k,n,season,served);
  const booked=departmentCost(t,k,b.level,season,served);
  return round(departmentCost(t,k,b.level,season)+round(old-booked+past));
 };
 const before49=round(departmentCost(t,k,n,w)+elapsed);
 const season49=invoice(w,elapsed),next49=invoice({year:w.year+1},0);
 return {annual,season49,next49,rate49,committed49:round(season49-before49)}
}
function supportOffer(w,t,k,mode){
 if(!departments.includes(k)||![-1,0,1].includes(mode)||!t||w.custom||t.absent9?.includes(k))return null;
 const n=upgrades(t,k)+1;
 const previous=support(t,k),state={mode,previous,year:w.year,day:w.day};
 const next=previous===mode?t:{...t,support35:{...t.support35,[k]:state}};
 const bill=supportInvoice49(w,next,k),extra=round(bill.annual-departmentCost(t,k,n));
 const prior=previous===mode?bill:supportInvoice49(w,t,k);
 const future=round(bill.rate49-prior.rate49),change=round(bill.season49-prior.season49);
 const reason=w.finished||w.day>=end16(w)||modWorldFinance.closed11(w,t)?'Seizoen afgesloten':
  t.insolvent22||t.pending22&&extra>=0&&!modWorldTraining.preparing42(w,t)||t.withdrawn22===w.year?'Club niet actief':
  previous===mode?'Huidige keuze':t.support35?.[k]?.year===w.year?'Volgend seizoen weer aanpasbaar':
  extra>0?modWorldLicence.permit11(w,t,'project',0,Math.max(extra,future)).reason:'';
 return {state,...bill,extra,change,reason};
}
function setSupport(w,t,k,mode){
 const offer=supportOffer(w,t,k,mode);
 if(!offer||offer.reason)return false;
 (t.support35??={})[k]=offer.state;
 return true;
}
function reviewSupport(w,t){
 if(w.custom||t.policy21||t.id===w.club&&!w.unemployed20||!t.board20||t.insolvent22||w.day!==20)return;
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
   priority>.84&&high.rate49<free*(.025+.055*b.risk)&&high.rate49<books.income*.035?1:0;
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
  // Narrow variation around the club's own rating. Selected academy profiles
  // reflect established development pathways, never a guaranteed intake.
  const schools={c0:8,c2:9,c3:8,c40:8,c54:7,c73:7,c107:9,c143:8,c176:8,c206:8,c207:8,c238:9,c239:9};
  const n=k==='academy'&&schools[t.id]?schools[t.id]-1:estimate?estimate-1:Math.max(0,Math.min(9,base+(hash(t.id+k)%3)-1));
  if(k==='academy')t.academy=n;else f[k]=n;
  f.maintenance+=upkeep(k,n);
 }
 openSite(t,true);
}
// Club IDs in data/clubs order. Sources and estimates: docs/stadions-2.37.md
// New club IDs are independent of founding counters and of their
// predecessors' positions in the original stadium table.
const additionalSeats={c900066:30311,c900067:25586,c900133:32490};
const initialSeats=[
 35119,51117,55865,19478,30205,12650,23750,26400,10400,11026,22550,12000,13250,12080,4400,15000,15000,19000,3625,6984,4501,7500,14637,19200,12600,8301,21248,8500,8000,4100,4560,4200,10000,3600,
 60704,61000,61276,40022,37000,74244,62850,52264,31876,11307,17250,52769,25194,30445,37645,27782,62500,31750,48095,32609,32384,21944,34742,26804,32050,27359,30089,20867,32261,27000,33597,22200,12500,17000,
 75024,81365,30210,47800,60058,34700,60100,30150,42100,33305,54042,30660,30000,22012,50000,57000,74245,15000,10000,62278,49780,29546,49951,48553,26000,17810,11700,25910,34302,27332,32066,54600,16626,15050,
 62652,78297,70813,70000,21332,53000,40000,49419,23534,14708,43751,19840,23516,37776,25736,14624,26354,31388,10500,18331,22514,32400,8050,30361,19189,30778,14422,29371,27618,21061,22824,5759,9100,20071,
 75817,70634,75817,41507,54726,12370,70634,23439,36532,22000,28177,33205,25132,16412,16227,23324,21525,31445,12048,17102,36215,15191,39211,9942,21151,14650,16167,20194,7500,11676,33205,58270,4200,16600,
 47929,67000,17715,59186,50000,38223,29778,32000,15220,36178,33150,20000,16787,18541,20519,42000,21877,35322,25181,22000,28786,15714,6000,5000,42115,18197,16288,4000,12678,20068,18607,12097,16200,20300,
 9400,29042,28063,23718,19999,14000,12125,21000,27670,16672,8035,29042,12414,10020,13290,12771,8050,9399,8231,6429,15266,8143,8400,15500,6000,12000,4000,7412,8000,8000,3000,7500,8000,9036,
 68100,50095,50033,30154,5186,30452,12504,12500,6200,5000,12820,8000,6500,5132,4500,6912,10932,23850,2431,7000,6565,6500,8400,9730,7540,30210,6204,9076,5401,19980,1200,1750,5000,28263
];
const estimated=new Set([164, 168, 169, 192, 197, 230, 232, 233, 234, 235, 246, 250, 268, 270]);
const {round9:round}=modWorldFinance;
const {clamp}=modCoreRandom;
const kinds=Object.keys(buildings);
const works={upgrade:'Verbeteren',repair:'Klein herstel',part:'Deelrenovatie',renew:'Volledig renoveren',section:'Extra vak',tier:'Tribune uitbreiden'};
const policies=['Zuinig','Regulier','Preventief'];
// k€ at a small club, complexity multiplier per step, annual service rate,
// overhaul share, wear per season, minimum build days, days per step.
const spec={
 stand:[40,1.35,.018,.16,1.05,124,28],
 training:[60,1.78,.025,.26,2.1,68,31],
 academy:[74,1.74,.024,.23,1.75,85,32],
 medical:[72,1.67,.032,.34,3.15,42,16],
 scouting:[42,1.62,.029,.28,2.65,26,10],
 commerce:[85,1.56,.031,.29,2.45,51,19]
};
// Modernisation reuses the load-bearing stand. Common installations
// scale separately from furnishings per seat. Concrete and new terraces
// are charged only for an extension. Both work orders pay the same fit-out.
const seatRate=.0045,seatGrowth=1.24;
const fitOut=(steps,count)=>count*seatRate*(seatGrowth**steps-1)/(seatGrowth-1);
const price=(k,i,count)=>Math.round(spec[k][0]*spec[k][1]**i+(k==='stand'?count*seatRate*seatGrowth**i:0));
const capital=(k,n,count=0)=>Math.round(spec[k][0]*(spec[k][1]**n-1)/(spec[k][1]-1)+(k==='stand'?fitOut(n,count):0));
const baseValue=k=>k==='stand'?138:Math.round(spec[k][0]/2);
const level=(t,k)=>t?.absent9?.includes(k)?0:upgrades(t,k)+1;
const state=(t,k)=>t?.site37?.[k]?.state??94;
const penalty=n=>Math.min(1,Math.max(0,(82-n)/75)**1.55);
const effective=(t,k)=>!t?0:Math.max(0,level(t,k)-Math.min(2.4,level(t,k)*.45)*penalty(state(t,k)));
const edge=(t,k)=>Math.max(0,effective(t,k)-1);
const maxSeats=150000;
const seats=t=>t.site37?.seats??capacity[upgrades(t,'stand')];
const jobs=t=>t.construction?(t.parallel37?[t.construction,t.parallel37]:[t.construction]):[];
const job=(t,k)=>t.construction?.kind===k?t.construction:t.parallel37?.kind===k?t.parallel37:null;
const available=(t,blocked=job(t,'stand')?.blocked||0)=>Math.max(t.commerce9?.remaining&&!t.commerce9.closed?t.commerce9.members:0,seats(t)-blocked);
const stamp=w=>epoch16(w)/86400000+w.day;
const seen=(w,t)=>t.id===w.owner21?.active||t.id===w.club&&!w.unemployed20;
function log(w,t,k,type,amount=0,previous=0,day=stamp(w)){
 const g=t.site37;
 (g.history??=[]).push([day,k,type,level(t,k),amount,k==='stand'?seats(t):0,previous]);
}
function upkeep42(mode,base,condition){
 return round(base*([.74,1,1.35][mode+1]+.55*penalty(condition)));
}
function expense(t,k,mode=t.site37?.mode||0,base=t.site37?.[k]?.base||0,condition=state(t,k),project=null){
 const ordinary=upkeep42(mode,base,condition),g=t.site37;
 if(k!=='stand'||!g)return ordinary;
 if(g.rent42&&!project?.right42)return round(ordinary+g.rent42);
 // The site service agreement transfers to the rebuilt ground. Work
 // performed there counts towards it, including security already in
 // operations. Even a very small first stand cannot cancel the contract.
 const service=project?.right42&&g.rent42?round(g.rent42-.055*project.right42):g.service42;
 return service?Math.max(ordinary,round(service-Math.round(.0007*(seats(t)+(project?.add||0))))):ordinary;
}
function recalc(t){
 t.facilities.maintenance=round(kinds.reduce((s,k)=>s+expense(t,k),0));
}
// A compressed week has either n or n+1 days. Each working date is
// therefore an integer number of these parts, also on the older calendar.
// Accumulate euro × time before rounding the one annual invoice.
function serviceYear49(w){
 const days=Math.floor(end16(w)/52);
 return 52*days*(days+1);
}
function serviceParts49(w,annual,portion){
 const ticks=serviceYear49(w)*portion;
 // A caller can also supply a scenario fraction unrelated to a date.
 const n=Math.round(ticks);
 return Math.round(1000*annual)*(Math.abs(n-ticks)<=2*Number.EPSILON*serviceYear49(w)?n:ticks);
}
function maintenance49(w,t,portion=1,extra=0){
 const a=t.site37?.accrual;
 const prior=a?.year===w.year?a.values[0]:0;
 const invoice=serviceParts49(w,t.facilities?.maintenance||0,portion);
 return Math.round((invoice+Math.round(prior*1000*serviceYear49(w))+extra)/serviceYear49(w))/1000;
}
// Snapshot only the elapsed difference when a contract, level or policy
// changes. Yesterday's charge survives a sale, with no daily billing loop.
function elapsed(w,t){
 const portion=modWorldDeals.portion11(w),o=talent29.overhead(t,null,w,portion);
 return [t.facilities.maintenance*portion,o.teaching,o.medical,o.network*portion,Math.round(seats(t)*.0007)*portion];
}
function change(w,t,apply){
 const g=t.site37,old=elapsed(w,t);
 apply();recalc(t);
 const now=elapsed(w,t),prior=g.accrual?.year===w.year?g.accrual.values:[];
 const values=old.map((x,i)=>round(x-now[i]+(prior[i]||0)));
 // The carry is an elapsed adjustment. It is not a payment or a
 // rounded tariff. Earlier whole-euro carries remain exactly representable.
 const ticks=1000*serviceYear49(w);
 values[0]=(Math.round(old[0]*ticks)-Math.round(now[0]*ticks)+Math.round((prior[0]||0)*ticks))/ticks;
 g.accrual={year:w.year,values};
}
function openSite(t,fresh=false){
 if(t.site37)return t.site37;
 const id=Number(t.id?.slice(1)),real=fresh&&(additionalSeats[t.id]??initialSeats[id]);
 const g=t.site37={seats:real?Math.round(real/500)*500:capacity[upgrades(t,'stand')],mode:0,source:real?(estimated.has(id)?'raming':'lijst'):'spel'};
 // Existing saves keep their exact annual bill and replacement value.
 const total=kinds.reduce((s,k)=>s+upkeep(k,upgrades(t,k)),0);
 for(const k of kinds){
  const n=upgrades(t,k),size=k==='stand'?Math.max(0,g.seats-3000):0;
  const book=real?capital(k,n,g.seats)+Math.round(size*.18):legacy(k,n);
  const base=real?round(book*spec[k][2]+(k==='stand'?4:0)):
   total?round((t.facilities.maintenance||0)*upkeep(k,n)/total):k==='stand'?t.facilities.maintenance||0:0;
  const age=real?Math.max(1,Math.round((12-level(t,k))*.56)):0;
  g[k]={book,base,age,state:real?Math.max(84,Math.round(100-age*spec[k][4])):t.founded21||t.applicant11?100:94};
 }
 if(real)recalc(t);
 else{
  const largest=kinds.reduce((a,b)=>g[a].base>g[b].base?a:b);
  g[largest].base=round(g[largest].base+(t.facilities.maintenance||0)-kinds.reduce((s,k)=>s+g[k].base,0));
 }
 return g;
}
// Retain the match capacity, even if a sale or renovation later changes it.
// Older competitions may supply an attendance figure without a capacity.
function updateRecord(site,w,day,attendance,capacity){
 if(!(attendance>(site.record||0)))return;
 site.record=attendance;
 if(Number.isInteger(day)&&day>=0&&day<320&&Number.isInteger(capacity)&&capacity>=attendance&&capacity<=maxSeats)site.record49=[w.year,day,capacity,w.aug16?1:0];
 else delete site.record49;
}
function migrate(w){
 if(w.custom)return;
 const records=new Map();
 for(const f of w.fixtures||[])if(f.attendance>(records.get(f.h)?.attendance||0))records.set(f.h,f);
 for(const t of Object.values(w.teams)){
  if(!t.facilities)continue;
  const existing=t.site37,g=openSite(t),f=records.get(t.id);
  if(!g.record49&&f&&f.attendance>=(g.record||0)){
   // Backfill only with a real matching home attendance, never using
   // today's seat count as a proxy for an older stadium.
   const observation={};
   updateRecord(observation,w,f.day,f.attendance,f.capacity);
   Object.assign(g,observation);
  }
  if(existing)continue;
  g.record??=0;
  g.fixed=upgrades(t,'commerce');g.legacyYear=w.year;
  const b=t.construction;
  if(b){
   const entry=t.projects9?.findLast(x=>x[0]===w.year&&x[2]===b.kind);
   b.legacy=true;b.cost=entry?.[4]??(b.level===1?baseValue(b.kind):oldCost(b.kind,b.level-2));
   b.type='upgrade';b.start=epoch16(w)/86400000+(entry?.[1]??w.day);
   b.finish=epoch16(w)/86400000+b.due;b.add=b.kind==='stand'?capacity[b.level-1]-g.seats:0;
   b.service=b.maintenance;b.blocked=0;
  }
 }
}
function policyCost(t,mode){
 return round(kinds.reduce((s,k)=>s+expense(t,k,mode),0));
}
function setPolicy(w,t,mode){
 if(![-1,0,1].includes(mode)||!t||t.insolvent22||w.finished||w.custom)return false;
 const g=openSite(t);
 if(mode===g.mode||g.policyYear===w.year)return false;
 const extra=policyCost(t,mode)-t.facilities.maintenance;
 if(extra>0&&!modWorldLicence.permit11(w,t,'project',0,extra).ok)return false;
 change(w,t,()=>{g.before=g.mode;g.mode=mode;g.policyYear=w.year;g.since=modWorldDeals.portion11(w)});
 return true;
}
function ageSites(w,t){
 if(t.insolvent22||t.withdrawn22===w.year)return;
 const g=openSite(t);
 if(g.review===w.year)return;
 g.review=w.year;
 const s=t.commerce9,fill=s?.seats?s.total/s.seats:.5;
 const upkeepFactor=m=>[1.82,1,.54][m+1];
 const wear=g.policyYear===w.year?g.since*upkeepFactor(g.before)+(1-g.since)*upkeepFactor(g.mode):upkeepFactor(g.mode);
 for(const k of kinds){
  if(!level(t,k))continue;
  // Extra use relative to 40 school weeks of five eight-hour days.
  // A new pitch cannot inherit wear from a sold or replaced surface.
  const school=k==='training'&&g.training.book>0&&g.training.replaced!==w.year?
   (modWorldFinance.fieldUse44(w,t)?.used||0)/(40*5*8):0;
  const a=g[k],use=k==='stand'||k==='commerce'?.62+.5*fill+Math.min(.3,(s?.count||0)*.012):
   k==='academy'?.84+Math.min(.4,(t.intake14?.players?.length||0)*.05):.78+Math.min(.52,t.roster.length/50)+school;
  const time=a.replaced===w.year?1-a.at:1;
  const loss=spec[k][4]*wear*use*(1+Math.min(.55,a.age*spec[k][4]/125))*time;
  a.age=round(a.age+time);a.state=round(Math.max(0,a.state-loss));
  // A local part can fail even in a healthy complex. No event quota.
  const hazard=.0021*wear*use*(1+8*penalty(a.state))*(1+Math.min(1,a.age/35))*time;
  if(hash([w.seed,w.year,t.id,k,'defect'].join('/'))/4294967296<hazard){
   const cost=Math.min(48,round((baseValue(k)+physicalBook42(a))*.004*(1+penalty(a.state))));
   t.cash=round(t.cash-cost);flow(t,'repairs37',-cost);
   g.faults=(g.faults||0)+1;
   if(cost>=6&&seen(w,t))modWorldMarket.note(w,t.name+' · '+buildings[k]+' · defecte installatie hersteld voor '+modWorldMarket.cash(cost));
  }
 }
 recalc(t);
}
// A purchased right is part of the asset but cannot wear out or break.
const physicalBook42=a=>a.book-(a.purchased42||0);
function resale42(t,k,book,recoverable){
 return Math.floor(Math.min(book,recoverable)*recovery[k]*(.48+.0052*state(t,k))/(1+(t.site37?.[k]?.age||0)*.012));
}
const standCapital42=(t,count)=>capital('stand',upgrades(t,'stand'),count)+Math.max(0,count-3000)*.18;
function saleValue(w,t,k){
 if(!level(t,k)||job(t,k)||(!upgrades(t,k)&&!(k==='stand'&&seats(t)>3000)))return 0;
 const a=t.site37?.[k],v=a?.book??legacy(k,upgrades(t,k));
 if(k==='stand'&&t.commerce9?.year===w.year&&t.commerce9.remaining&&!t.commerce9.closed&&t.commerce9.members>Math.min(3000,seats(t)))return 0;
 const recoverable=k==='stand'?standCapital42(t,seats(t)):capital(k,upgrades(t,k));
 return resale42(t,k,v,recoverable);
}
// A patch replaces one component. As the rest ages, its contribution to
// overall condition shrinks. It cannot reset the age of the entire site.
const patch=(a,damage)=>Math.min(damage*.33,7/(1+a.age/28));
function deliveryState(t,k,type,add){
 const health=state(t,k),damage=100-health;
 if(add)return round((health*seats(t)+100*add)/(seats(t)+add));
 if(type==='upgrade')return level(t,k)?round(health+damage*(k==='stand'?.22:.42)):100;
 if(type==='repair')return round(health+patch(t.site37?.[k]||{age:0},damage));
 return type==='part'?round(health+damage*.56):100;
}
// The last section can be smaller than usual. Between a normal section and
// a full tier, only the part above section size needs the heavier works.
function expansions(t){
 const count=seats(t),room=maxSeats-count;
 if(room<=0)return {};
 const size=rate=>Math.max(500,Math.round(count*rate/500)*500);
 const small=size(.105),large=size(.34);
 const add=Math.min(room,small);
 const section={add,scale:0,closure:.05*(add/small)};
 if(room<=small||large===small)return {section};
 const scale=(Math.min(room,large)-small)/(large-small);
 return {section,tier:{add:Math.min(room,large),scale,closure:.05+.09*scale}};
}
function buildingWork42(t,k,type='upgrade'){
 if(!Object.hasOwn(buildings,k)||!Object.hasOwn(works,type)||!t)return null;
 const n=level(t,k),a=t.site37?.[k],health=state(t,k),damage=100-health;
 const upgrade=type==='upgrade',expand=type==='tier'||type==='section';
 if((expand&&k!=='stand')||(!n&&!upgrade))return null;
 const count=seats(t),specs=spec[k],book=a?.book!=null?physicalBook42(a):legacy(k,Math.max(0,n-1));
 const options=expand?expansions(t):null;
 if(expand&&!options.section)return null;
 if(expand&&!options.tier)type='section';
 const extension=options?.[type],add=extension?.add||0;
 const target=upgrade?n+1:n;
 const scale=k==='stand'?(.84+count/100000):1;
 const fraction=type==='repair'?.17:type==='part'?.49:1;
 const cost=expand?Math.round(add*(.235+count/700000+.047*extension.scale)*(1+penalty(health)*.38)+65+fitOut(n-1,add)):
  upgrade?n===10?0:n===0?baseValue(k):price(k,n-1,count):
  Math.max(1,Math.round((book+baseValue(k))*specs[3]*fraction*(.23+damage*.013)));
 const days=expand?Math.round(90+218*extension.scale+add*.021+damage*.7):
  upgrade?Math.round((specs[5]+Math.max(0,n-1)*specs[6])*Math.sqrt(scale)*(n?1:1.55)):
  Math.max(6,Math.round((specs[5]+n*specs[6])*(.28+damage*.006)*fraction*Math.sqrt(scale)));
 const goal=deliveryState(t,k,type,add);
 return {n,a,damage,upgrade,expand,type,extension,add,target,cost,days,goal,specs,count};
}
function fieldLoss44(w,t){
 const f=t.site37?.field44;
 if(!f?.hours||f.year!==w.year||f.end<=modWorldDeals.portion11(w))return 0;
 const use=modWorldFinance.fieldUse44;
 return round(use(w,t).net-use(w,t,modWorldDeals.portion11(w)).net);
}
function releaseField44(w,t){
 const f=t.site37?.field44;
 // The municipality must find another venue. Stopping a project later
 // cannot restore its order or alter already delivered hours.
 if(f?.year===w.year)f.end=Math.min(f.end,Math.max(f.start,modWorldDeals.portion11(w)));
}
function buildingProposal(w,t,k,type='upgrade'){
 const project=buildingWork42(t,k,type);
 if(!project)return null;
 const {n,a,damage,upgrade,expand,extension,add,target,days,goal,specs,count}=project;
 type=project.type;
 // Under a relocation agreement the basic park remains usable without
 // buying development rights. Only the first new build acquires them.
 const right42=k==='stand'&&(expand||upgrade)&&project.cost?t.site37?.right42||0:0;
 const cost=project.cost+right42;
 const service=upgrade||expand?round(project.cost*specs[2]):0;
 const annual=expense(t,k),maintenance=round(expense(t,k,t.site37?.mode||0,(a?.base||0)+service,goal,{right42,add})-annual);
 const staff29=upgrade&&n<10?round(talent29.overhead(t,{kind:k,level:target}).total-talent29.overhead(t).total):0;
 const annualChange=round(maintenance+staff29+Math.round(.0007*(count+add))-Math.round(.0007*count));
 const reason=w.custom||w.finished||w.day>=end16(w)?'Seizoen afgesloten':t.insolvent22?'Club niet actief':
  job(t,k)?'Hier wordt al gewerkt':t.parallel37?'Beide bouwploegen zijn bezet':
  upgrade&&n>=10?'Volledig uitgebouwd':
  !expand&&!upgrade&&damage<1?'Geen herstel nodig':t.cash<cost?'Onvoldoende kasgeld':
  t.cash-cost<(t.playerDue11||0)+(t.salaryDue22||0)+modWorldFinance.dueNow42(w,t)?'Kas nodig voor achterstallig loon en opeisbare termijnen':
  modWorldLicence.permit11(w,t,'project',cost,annualChange).reason||'';
 const closure=expand?extension.closure:type==='renew'?.1:type==='repair'?0:.04;
 const blocked=k==='stand'?Math.round(count*closure/100)*100:0;
 const lost=k==='training'?fieldLoss44(w,t):0;
 return {kind:k,type,level:n,target,cost,right42,days,add,service,blocked,goal,maintenance,staff29,annual,annualChange,reason,sale:saleValue(w,t,k),fieldLoss44:lost};
}
const payables11=(w,t)=>modWorldCoachFinance.arrears45(w,t);
function buildFacility(w,t,k,type='upgrade'){
 const p=buildingProposal(w,t,k,type);
 if(!p||p.reason)return false;
 type=p.type;
 openSite(t);
 if(k==='training')releaseField44(w,t);
 // The entire contract is ring-fenced in a construction deposit. Neither
 // transfers nor salary negotiations may spend this cash a second time.
 t.cash=round(t.cash-p.cost);flow(t,'projects',p.cost);
 (t.projects9??=[]).push([w.year,w.day,k,p.target,p.cost,p.maintenance,type]);
 const {cost,days,service,add,blocked,maintenance}=p;
 const b={kind:k,type,cost,service,maintenance,blocked,add,start:stamp(w),finish:stamp(w)+days,due:w.day+days,level:p.target};
 if(p.right42)b.right42=p.right42;
 if(t.construction)t.parallel37=b;
 else{t.construction=b;(w.buildQueue??=[]).push(t.id)}
 return true;
}
// The deposit already left cash. Only the extra running cost belongs
// in forecasts. Re-evaluate staffing and policy at today's rates.
function committed(w,t,wholeYear=false){
 if(!t.construction)return 0;
 let total=0,adjusted=0;
 for(const b of jobs(t)){
  const portion=wholeYear?1:1-modWorldDeals.portion11(w,b.finish-epoch16(w)/86400000);
  if(!portion)continue;
  const staff=b.type!=='upgrade'?0:!wholeYear&&departments.includes(b.kind)?
   supportInvoice49(w,t,b.kind).committed49:portion*(talent29.overhead(t,b).total-talent29.overhead(t).total);
  const goal=deliveryState(t,b.kind,b.type,b.add);
  const upkeep=expense(t,b.kind,t.site37.mode,t.site37[b.kind].base+b.service,goal,b)-expense(t,b.kind);
  const larger=Math.round((seats(t)+b.add)*.0007)-Math.round(seats(t)*.0007);
  adjusted+=serviceParts49(w,upkeep,portion);
  total+=portion*larger+staff;
 }
 const care=wholeYear?adjusted/serviceYear49(w)/1000:maintenance49(w,t,1,adjusted)-maintenance49(w,t);
 return round(total+care);
}
function progress(w,b){
 const pct=clamp((stamp(w)-b.start)/Math.max(1,b.finish-b.start),0,1);
 const right=b.right42||0,works=b.cost-right;
 const paid=b.legacy?b.cost:round(works*(.25+.75*pct));
 // The full rights deposit is released if delivery falls through. It
 // does not extend the usual cancellation window for the construction.
 const cancellable=pct<.5&&!b.legacy;
 return {pct,paid,left:round(b.cost-paid),refund:cancellable?round(b.cost-paid-.075*works):0};
}
// A deposit already left cash. Only the contractual refund (after
// costs), plus a sale actually unlocked by cancellation, can buy time.
// A forced return on liquidation alone is not an ordinary exit right.
function projectSecurity44(w,t){
 if(!t.construction)return {cancel44:0,freed44:0,forced44:0};
 let cancel44=0,freed44=0,forced44=0;
 const released={...t,construction:null,parallel37:null};
 for(const b of jobs(t)){
  const {refund}=progress(w,b);
  if(!refund){
   // Do not wind up the club mid-season to unlock more than it owes.
   // Only the pre-existing asset and the refundable rights deposit,
   // never a forecast of the new building, are at stake.
   forced44+=saleValue(w,released,b.kind)+(b.right42||0);
   continue;
  }
  cancel44+=refund;
  freed44+=saleValue(w,released,b.kind);
 }
 return {cancel44:round(cancel44),freed44:round(freed44),forced44:round(forced44)};
}
// Settlement can temporarily reopen actions with {...w,finished:false}.
// All views still share the club and its queue. Keep those in sync.
function dequeue45(w,t){
 const index=w.buildQueue?.indexOf(t.id)??-1;
 if(index>=0)w.buildQueue.splice(index,1);
}
function removeJob(w,t,b){
 if(b===t.construction)t.construction=t.parallel37;
 delete t.parallel37;
 if(!t.construction){delete t.construction;dequeue45(w,t)}
}
// Only an actual receipt can settle arrears. Keep the elapsed days in
// overdraft, and let the annual hearing decide after the books close.
function settleRecovery44(w,t,liquidating=false){
 const F=modWorldFinance;
 F.settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t);
 if(!liquidating&&!F.closed11(w,t))modWorldLicence.recheck44(w,t);
}
function cancel(w,t,k,forced=false){
 const b=job(t,k);
 if(!b||!forced&&(w.finished||!progress(w,b).refund))return false;
 const refund=progress(w,b).refund||(forced&&b.right42)||0;
 if(refund&&!forced)modWorldFinance.accrue10(w,t);
 if(refund){t.cash=round(t.cash+refund);flow(t,'projects',-refund)}
 log(w,t,k,'cancel',round(b.cost-refund));
 removeJob(w,t,b);
 if(refund&&!forced)settleRecovery44(w,t);
 return true;
}
function closeProjects(w,t){
 for(const b of jobs(t))cancel(w,t,b.kind,true);
}
function finish(w,t,b){
 const k=b.kind,g=openSite(t),a=g[k],previous=seats(t);
 change(w,t,()=>{
  a.state=deliveryState(t,k,b.type,b.add);
  if(b.type==='upgrade'){
   if(t.absent9)t.absent9=t.absent9.filter(x=>x!==k);
   if(k==='academy')t.academy=b.level-1;else t.facilities[k]=b.level-1;
   a.age=round(a.age*(k==='stand'?.78:.58));
  }else if(b.add){
   a.age=round(a.age*g.seats/(g.seats+b.add));
  }else if(b.type==='renew'){
   a.age=0;a.last=b.finish;
  }else if(b.type==='part'){
   a.age=round(a.age*.55);
  }
  if(b.type==='renew'||b.level===1&&b.type==='upgrade'){
   a.replaced=w.year;a.at=modWorldDeals.portion11(w);
  }
  g.seats+=b.add;
  if(b.add)g.source='spel';
  if((b.type==='upgrade'&&b.level>1)||b.add)a.book+=b.cost;
  if(k==='stand'&&b.right42){
   a.purchased42=b.right42;
   if(g.rent42)g.service42=round(g.rent42-.055*b.right42);
   delete g.right42;delete g.rent42;
  }
  a.base=round(a.base+b.service);
 });
 t.buildYear=w.year;
 if(b.type!=='repair')log(w,t,k,b.type,b.cost,b.add?previous:0,b.finish);
 g.spent=round((g.spent||0)+b.cost);
 removeJob(w,t,b);
}
function completeBuildings(w){
 if(!w.buildQueue?.length)return [];
 const news=[];
 for(const id of [...w.buildQueue]){
  const t=w.teams[id];
  if(!t)continue;
  for(const b of jobs(t)){
   b.due=b.finish-epoch16(w)/86400000;
   if(b.due>w.day)continue;
   finish(w,t,b);
   if(seen(w,t))news.push(t.name+' · '+buildings[b.kind]+' klaar · niveau '+b.level+(b.add?' · '+seats(t)+' plaatsen':''));
  }
 }
 return news;
}
// A reproducible route from the replacement ground. The same quotes and
// delivery states apply in a real project. No cash, permit or build queue
// is touched. Further wear and idle days between projects remain unknown.
function rebuild42(t,right){
 const target=seats(t),n=level(t,'stand'),stand={state:88,age:4,book:0,base:4};
 const v={facilities:{stand:0},site37:{seats:Math.min(target,3000),stand}};
 let cost=0,days=0,projects=0;
 const order=type=>{
  const q=buildingWork42(v,'stand',type);
  cost+=q.cost;days+=q.days;projects++;
  v.site37.seats+=q.add;
  if(q.upgrade)v.facilities.stand++;
  stand.state=q.goal;
 };
 while(seats(v)<target){
  const next=expansions(v).tier;
  order(next&&next.add<=target-seats(v)?'tier':'section');
 }
 while(level(v,'stand')<n)order('upgrade');
 return {cost:cost+right,right,days,projects,level:n,seats:target,capacity:seats(v)};
}
// A supporter can understand a rescue while still losing a place on
// the terraces. Only trust changes here. Fan numbers, shopping and ticket
// income then respond through the ordinary demand and attendance model.
function reaction42(t,shortage,amount){
 const s=attendance(t),old=seats(t),next=Math.min(old,3000);
 const following=modWorldFinance.fans9(t),trust=t.support20??50;
 const members=t.commerce9?.members||0;
 const usual=Math.min(old,Math.max(members,s.matches?s.mean:following));
 const missed=Math.max(0,Math.round(usual-next));
 const displaced=missed/Math.max(1,usual);
 const attachment=usual/old;
 const lossOfHome=Math.max(0,1-next/old);
 const amenities=Math.max(0,1-1/Math.max(1,effective(t,'stand')));
 const need=Math.min(1,shortage/amount);
 const protest=attachment*(4+6*lossOfHome+5*amenities)*(1-need)+15*displaced;
 const loss=Math.min(trust,Math.round(protest*Math.min(1,(following+usual)/Math.max(old,1))));
 return {loss,missed};
}
function saleTerms11(w,t,k,p=buildingProposal(w,t,k)){
 const unpaid=payables11(w,t);
 if(!p?.sale||w.custom||w.finished||t.insolvent22||job(t,k)||t.cash>=unpaid)return null;
 const balance=round(t.cash+p.sale),paid=Math.min(Math.max(0,balance),unpaid);
 const base=k==='stand'?4:0;
 // The emergency price buys liquidity, not a way out of the service
 // obligations on the original site. The operator carries those fixed
 // contracts and charges the club for them plus use of the replacement
 // park at the ordinary financing rate. Buyback ends the rent.
 const rent42=k==='stand'?round(p.annual+Math.round(.0007*seats(t))+.055*p.sale):0;
 const saving=round(p.annual-upkeep42(t.site37?.mode||0,base,88)-rent42);
 const terms={...p,paid,saving,base,remaining:round(unpaid-paid),closing:round(balance-paid)};
 if(k==='stand'){
  terms.fieldLoss44=fieldLoss44(w,t);
  const care=modWorldFinance.groundCare46;
  terms.careLoss46=round(care(w,t)-care(w,t,modWorldDeals.portion11(w)));
  terms.rebuild42=rebuild42(t,p.sale);
  terms.rent42=rent42;
  // Only new contracts include the operator's agreed early termination
  // option. Charge a full annual service fee, separate from ground rent.
  // A later sale cannot extinguish a non-cancellable service
  // obligation from a contract signed before the option existed.
  if(!t.site37?.service42||t.site37.exit44)terms.exit44=round(rent42-.055*p.sale);
  terms.support42=reaction42(t,unpaid-t.cash,p.sale);
  // The shared desk may already pay part of the capacity charge. Compare
  // the two full-year bills, keeping past accruals and annual rent separate.
  const operating=club=>modWorldFinance.settlement(w,club,undefined,1,true).operating;
  const count=Math.min(3000,seats(t));
  terms.operations42=count===seats(t)?0:round(operating(t)-operating({...t,site37:{...t.site37,seats:count}}));
 }
 return terms;
}
function serviceTerms44(w,t){
 const g=t?.site37,F=modWorldFinance;
 if(!g?.exit44||w.custom||t.insolvent22||t.withdrawn22===w.year)return null;
 const fee=g.exit44,rent=round(.055*(g.right42||0));
 if(fee!==round(g.rent42?g.rent42-rent:g.service42||0))return null;
 const next={...t,site37:{...g,rent42:rent,service42:0}};
 const saving=round(expense(t,'stand')-expense(next,'stand'));
 const relief=serviceParts49(w,saving,1-modWorldDeals.portion11(w));
 const discount=F.groundCare46(w,t);
 const remaining=round(Math.max(0,maintenance49(w,t)-discount)-Math.max(0,maintenance49(w,t,1,-relief)-discount));
 const pay=F.shortTerm42(w,t);
 const free=round(t.cash-F.reserved44(w,t)-(t.commerce9?.deferred||0)-pay.total);
 const reason=w.finished||w.day>=end16(w)||F.closed11(w,t)?'Seizoen afgesloten':
  job(t,'stand')?'Wacht op de oplevering van het stadion':
  !(saving>0)?'Het onderhoud dekt de service al':
  free<fee?'Onvoldoende kas na reservering voor vaste termijnen, seizoenkaarten en de eerstvolgende loonbetaling':
  modWorldLicence.permit11(w,t,'project',fee,-saving).reason;
 return {fee,rent,saving,remaining,free,reason};
}
function endService44(w,t){
 const p=serviceTerms44(w,t);
 if(!p||p.reason)return false;
 const g=t.site37;
 change(w,t,()=>{
  if(g.rent42)g.rent42=p.rent;
  delete g.exit44;delete g.service42;
 });
 t.cash=round(t.cash-p.fee);
 flow(t,'clubEvents',-p.fee);
 flow(t,'serviceExit44',p.fee); // memo only, included above
 log(w,t,'stand','service',p.fee);
 return true;
}
function saleNeed42(w,t){
 const F=modWorldFinance,pay=F.shortTerm42(w,t);
 const immediate=Math.max(0,round(pay.total-F.payCoverage42(w,t,pay)+F.dueNow42(w,t)-t.cash));
 // Both horizons already include overdue wages, so only consider the
 // additional seasonal shortfall. No proceeds enter the forecast.
 const shortage=Math.max(0,-F.closingRoom41(w,t)-immediate);
 return {immediate,goal:immediate+shortage*(1-(t.board20?.risk??.5))};
}
// Never turn a withdrawn section order into the sale of a whole stadium.
// Re-check immediate debt and the move on the day of acceptance.
function emergencySale(w,t,k,remove=0,voluntary=false,options){
 if(remove!==0||voluntary||t.cash>=payables11(w,t))return false;
 const p=saleTerms11(w,t,k);
 if(!p)return false;
 const g=openSite(t),old=seats(t);
 if(k==='training'||k==='stand')releaseField44(w,t);
 change(w,t,()=>{
  if(k==='academy')t.academy=0;else t.facilities[k]=0;
  g[k]={state:88,age:4,book:0,base:p.base};
  if(k==='stand'){
   g.seats=Math.min(old,3000);g.source='spel';g.moved=true;g.right42=p.sale;g.rent42=p.rent42;
   if(p.exit44)g.exit44=p.exit44;else delete g.exit44;
   delete g.service42;
   const care=g.desk42?.care46;
   if(care&&g.desk42.year===w.year)care.end=Math.min(care.end,Math.max(care.start,modWorldDeals.portion11(w)));
   if(g.letting42?.year===w.year)g.letting42.end=Math.min(g.letting42.end,Math.max(g.letting42.start,modWorldDeals.portion11(w)));
   modWorldDeals.support49(w,t,(t.support20??50)-p.support42.loss,'ground');
  }
 });
 modWorldFinance.accrue10(w,t);
 t.cash=round(t.cash+p.sale);flow(t,'liquidation',p.sale);
 settleRecovery44(w,t,options?.liquidating);
 if(modWorldFinance.closed11(w,t)&&t.ledger)t.ledger.payroll=t.flows.playerPaid11||0;
 t.lastSale={year:w.year,kind:k,price:p.sale,paid:p.paid};
 if(k==='stand')t.lastSale.support42=p.support42;
 log(w,t,k,'sale',p.sale,k==='stand'?old:0);
 if(seen(w,t))modWorldMarket.note(w,t.name+' · noodverkoop '+buildings[k]+' voor '+modWorldMarket.cash(p.sale)+
  (p.support42?.loss?' · supporters protesteren tegen de verhuizing. Steun −'+p.support42.loss+'.':''));
 return true;
}
function cancelForRecovery44(w,t){
 const local=w.finished?{...w,finished:false}:w;
 const need=()=>round(payables11(w,t)-t.cash);
 let changed=false;
 const cancellation=b=>Math.min(need(),progress(w,b).refund)/(1+b.cost-progress(w,b).refund);
 for(const b of jobs(t).sort((a,b)=>cancellation(b)-cancellation(a))){
  if(need()<=0)break;
  if(cancel(local,t,b.kind)){
   changed=true;
   if(seen(w,t))modWorldMarket.note(w,t.name+' staakt de bouw bij '+buildings[b.kind]+' om de achterstand te betalen.',t.id);
  }
 }
 return changed;
}
function rescueOptions44(w,t,early,shortage,coversNext){
 const b=t.board20;

 // Selling a profitable ground can worsen the next shortfall. Account
 // for its new running costs once and its lost receipts separately.
 const plan=saleNeed42(w,t);
 // Quote the two mutually exclusive routes before the board weighs future
 // costs. The figures explain a refusal and never enter the ranking.
 let ground=0,departments=0;
 const candidates=kinds.map(k=>{
  const quote=modWorldFacilities.saleTerms11(w,t,k);
  if(!quote)return null;
  const amount=quote.sale;
  if(k==='stand')ground=amount;
  else departments+=amount;
  const saving=quote.saving+(quote.operations42||0);
  const preference=k==='academy'?b.youth:k==='stand'||k==='commerce'?b.business:b.investment;
  const income=k==='stand'||k==='commerce'?modWorldFinance.stadiumForecast(w,t,{
   seats:k==='stand'?Math.min(3000,seats(t)):seats(t),blocked:0,days:0,
   moved:k==='stand'||!!t.site37?.right42,
   support42:quote.support42,
   stand:k==='stand'?1:effective(t,'stand'),commerce:k==='commerce'?1:effective(t,'commerce')
  }).income:0;
  const loss=Math.max(0,t.site37[k].book-amount);
  const lostServices=quote.fieldLoss44+(quote.careLoss46||0);
  if(early&&(-income-saving)*outlookYears(b)+lostServices>Math.min(amount,plan.goal))return null;
  // Tradition affects the board's willingness to give up the home ground.
  // The financial forecast already accounts for the displaced supporters.
  const community=(b.tradition??0)*(quote.support42?.loss||0)/100;
  const damage=loss*(1+preference+community)+Math.max(-loss*.5,(-income-saving)*outlookYears(b))+lostServices;
  const help=Math.min(amount,shortage)+Math.max(0,Math.min(amount,plan.goal)-shortage)*(1-b.risk);
  return {k,amount,damage,score:help/(1+damage)};
 }).filter(Boolean).sort((a,b)=>b.score-a.score);
 // Five other departments give at most 31 combinations. Prefer the
 // lowest total damage that can actually resolve today's arrears.
 // Never add a stadium sale to an affordable combination, or sell
 // another building just to accumulate a speculative surplus.
 const other=candidates.filter(x=>x.k!=='stand');
 let best,backed;
 for(let mask=1;mask<(1<<other.length);mask++){
  const choice=other.filter((x,i)=>mask&(1<<i));
  const amount=choice.reduce((s,x)=>s+x.amount,0);
  if(amount<shortage||choice.some(x=>amount-x.amount>=shortage))continue;
  const damage=choice.reduce((s,x)=>s+x.damage,0);
  if(!best||damage<best.damage)best={choice,damage};
  if(coversNext&&(!backed||damage<backed.damage)&&coversNext(choice,amount))backed={choice,damage};
 }
 return {best:backed||best,other,candidates,gross:Math.max(ground,departments)};
}
function recover(w,t,early=false,pending=0){
 const need=()=>round(payables11(w,t)-t.cash);
 if(need()<=0)return;
 // A collection of closing sales uses the normal sale rules. Keep the
 // news feed shared even when note() replaces it after its first item.
 const local=w.finished?{...w,finished:false,get news(){return w.news},set news(items){w.news=items}}:w;
 cancelForRecovery44(w,t);
 if(need()<=0)return;
 const shortage=need();
 const {best,other,candidates}=rescueOptions44(local,t,early,shortage);
 if(best){
  for(const x of best.choice)if(need()>0)modWorldFacilities.emergencySale(local,t,x.k);
  return;
 }
 // Give a pending decision time if it could preserve the ground. It
 // never funds an actual payment. Otherwise take only one relief step
 // if even moving cannot clear the entire debt.
 const possible=round(pending+other.reduce((s,x)=>s+x.amount,0));
 if(early&&pending>0&&possible>=shortage)return;
 const move=candidates.find(x=>x.k==='stand'&&x.amount>=shortage);
 const action=move||candidates[0];
 if(action)modWorldFacilities.emergencySale(local,t,action.k);
}
// A conditional sale can justify waiting, never paying. A domestic
// transfer outside a window releases the deposit only at registration.
function pendingSale44(w,t,deadline){
 const M=modWorldMarket,D=modWorldDeals;
 let bid=0;
 for(const p of t.roster){
  if(M.agreement14(w,p))continue;
  const consider=(fee,split=false)=>{
   const share=w.teams[p.sellOn?.club]?D.resaleShare(p,t.id,fee):0;
   bid=Math.max(bid,(split?Math.ceil(fee/2):fee)-share);
  };
  const due=M.decision42(w,t.id,p.id);
  if(due>=w.day&&due<=deadline&&(!M.deferred14(w,t.id)||deadline>=164)){
   for(const offer of [M.strongest14(w,p),M.live28(w,p)]){
    if(offer?.best.seller===t)consider(offer.best.fee,offer.best.deal.options20?.split);
   }
  }
  for(const o of w.crossBids42||[]){
   if(o.year!==w.year||o.id!==p.id||o.from!==t.id||o.due<w.day||o.due>deadline||o.loan||!o.authorized)continue;
   const buyer=modWorldAbroad.employer42(w,o.to);
   if(buyer&&modWorldAbroad.check42(w,buyer,t,p,o).deal)consider(o.fee);
  }
 }
 return bid;
}
// Use the same sale quotes at a weekly hearing and on the owner's screen.
// Wages, instalments and fixed receipts keep separate dates. The estimated
// gate can inform a decision to wait but never reduces an overdue payment.
function recoveryPlan44(w,t,a){
 const b=t.board20,F=modWorldFinance,D=modWorldDeals;
 if(w.custom||w.finished||!b||t.insolvent22||t.withdrawn22===w.year||w.day<=20||
    w.day>=end16(w)||!payables11(w,t)||t.cash>=payables11(w,t))return null;
 a??=modWorldLicence.report11(w,t);
 const pay=F.shortTerm42(w,t);
 if(!pay.day)return null;
 const until=D.portion11(w,pay.day);
 const rights=Math.max(0,F.accruedIncome42(w,t,until)-F.paidIncome11(w,t));
 const sponsor=t.commerce9?.year===w.year?Math.max(0,round(F.guaranteedSponsor11(w,t)*until)-F.paidSponsor11(w,t)):0;
 const claims=modWorldLicence.liquidClaims43(w,w.year,pay.day,true).get(t.id)||0;
 const due=(w.globe20?.bills||[]).reduce((sum,x)=>sum+(x.to===t.id&&F.billDue29(w,x)&&
  (x.year<w.year||x.year===w.year&&(x.day??1)<=pay.day)?x.amount:0),0);
 const option=modWorldLoans.optionDay14(w);
 const purchase=option>=w.day&&option<=pay.day?t.roster.reduce((sum,p)=>sum+(p.loan?.must28?
  modWorldLoans.due42(p.loan)-(p.loan.purchase42?.later||0):0),0):0;
 const total=round(pay.total-modWorldCoachFinance.held45(w,t,pay.day));
 const gap=round(total+due+purchase-t.cash-rights-sponsor-claims);
 const result={choice:[],proceeds:0,arrears:a.arrears,shortfall:a.shortfall,day:pay.day,gap,claims,due,purchase,
  regular:round(rights+sponsor),total};
 const wait=reason=>({...result,reason});
 if(gap<=0)return wait('De volgende vaste ontvangsten kunnen het tekort dekken.');
 const biddable=pendingSale44(w,t,pay.day);
 // The player is already committed. Count only his net deposited fee on
 // delivery, and never an unsigned bid for that same player as well.
 const deposit=modWorldLicence.securedSales44(w,t,pay.day).secured44;
 result.pending=round(deposit+biddable);
 if(result.pending>=gap)return wait('Een lopende transfer kan op tijd geld opleveren.');
 const urgent=t.deadline22||t.watch11?.ban||t.licence?.years;
 const persistent=t.watch11?.lateYear&&(t.watch11.lateYear<w.year||t.watch11.lateDay<w.day);
 const worsening=gap>a.shortfall&&a.recurring<0;
 if(!persistent&&!urgent&&(!worsening||b.patience*b.risk>b.finance))
  return wait('Eerst de volgende loonbetaling afwachten.');
 const s=t.commerce9;
 if(!urgent&&s?.year===w.year&&s.remaining&&w.fixtures.some(f=>f.h===t.id&&f.day>=w.day&&f.day<=pay.day&&
   !f.sc&&!f.withdrawn22&&s.covered?.includes(f.id))){
  result.gate=round(Math.max(0,F.gatePlan41(w,t,true))/Math.max(1,F.passes45(w,t).dates));
  if(result.gate*(b.risk+b.patience)/2>=gap-result.pending)
   return wait('De eerstvolgende thuiswedstrijd kan geld opleveren.');
 }
 // Compare the next payroll for every feasible sale before preferring
 // the cheapest one. Never sell a second property after the arrears
 // are paid. Only a relocation can also end room rental.
 const losses=new Map();
 function lostIncome(choice){
  const key=choice.some(x=>x.k==='stand')?'stand':choice.some(x=>x.k==='training')?'training':null;
  if(!key)return 0;
  if(!losses.has(key)){
   const g=t.site37,site37={...g,field44:g.field44&&{...g.field44}};
   const after={...t,site37};
   releaseField44(w,after);
   if(key==='stand'&&g.letting42?.year===w.year)
    site37.letting42={...g.letting42,end:Math.min(g.letting42.end,Math.max(g.letting42.start,D.portion11(w)))};
   const keep=Math.max(0,F.accruedIncome42(w,after,until)-F.paidIncome11(w,t));
   losses.set(key,round(rights-keep));
  }
  return losses.get(key);
 }
 const coversNext=(choice,amount)=>round(amount-gap-lostIncome(choice))>=0;
 const {best,candidates,gross}=rescueOptions44(w,t,true,a.shortfall,coversNext);
 const move=candidates.find(x=>x.k==='stand'&&x.amount>=a.shortfall);
 const proposal=best?.choice||(move?[move]:[]);
 if(!proposal.length){
  if(!gross)return wait('Er is nu geen voorziening die de club kan verkopen.');
  if(gross<a.shortfall)return wait('De beschikbare verkoopopties dekken het tekort niet volledig.');
  return wait('Verkoop kan het tekort nu dekken. De staf raadt dit af vanwege de verwachte extra kosten of gemiste inkomsten.');
 }
 const proceeds=proposal.reduce((n,x)=>n+x.amount,0);
 if(!best&&!urgent)return wait('Verhuizing zou de club te veel kosten.');
 result.lost=lostIncome(proposal);
 result.after=round(proceeds-gap-result.lost);
 if(result.after<0&&!urgent)return wait('Na verkoop dreigt bij de volgende loonbetaling alweer een tekort.');
 return {...result,choice:proposal.map(x=>x.k),proceeds,reason:'De verkoop kan de achterstallige lonen dekken.'};
}
function weeklyReview44(w,t,a){
 // The day 91 investment meeting already makes this decision.
 if(w.day%7||w.day===91||t.policy21||modWorldFinance.human9(w,t))return null;
 const plan=recoveryPlan44(w,t,a);
 if(!plan)return null;
 let sold=0;
 for(const kind of plan.choice)if(modWorldFacilities.emergencySale(w,t,kind))sold++;
 return {...plan,sold};
}
function payBalance49(w,t,next){
 const F=modWorldFinance;
 const due=modWorldDeals.portion11(w,next.day);
 const regular=Math.max(0,F.accruedIncome42(w,t,due)-F.paidIncome11(w,t))+
  (t.commerce9?.year===w.year?Math.max(0,F.round9(F.guaranteedSponsor11(w,t)*due)-F.paidSponsor11(w,t)):0);
 return F.round9(t.cash-next.total-F.dueNow42({...w,day:next.day},t)+regular);
}
// First credit review, before registration. A board may give genuine
// negotiations or expected ticket receipts time, but neither counts as
// cash. A short roster has less time to find someone after a refinancing.
function earlyReview42(w,t,a){
 const b=t.board20,F=modWorldFinance;
 if(!b||w.custom||w.finished||t.policy21||F.human9(w,t)||t.insolvent22||
    t.withdrawn22===w.year||!a.shortfall||!(w.day===7||w.day===14))return false;
 // Project known returns on the registration date. The bank decision
 // has already been made. An unused offer or a receivable counted for
 // supervision cannot settle wages before the next bill run on day 84.
 // Before registration use the same reported recovery estimate and
 // signed changes of employer as the club's recruitment desk.
 const gap=modWorldRecruitment.entryGap44(w,t);
 const urgent=gap>0&&Number.isFinite(gap);
 if(!urgent&&(!a.uncovered||!a.arrears||!a.deficit||w.day===14))return false;
 const stamp=1000*w.year+w.day;
 if(t.site37?.review42===stamp)return false;
 const next=F.shortTerm42(w,t);
 if(payBalance49(w,t,next)>=0)return false;
 // Only an executable bid can justify waiting. No projected wage
 // savings, resale shares, future instalments or other bids for the
 // same player are available to settle the immediate debt.
 let pending=pendingSale44(w,t,urgent?16:18);
 if(!urgent){
  const passes=t.pending22||t.commerce9?.year===w.year?0:F.preview9(w,t).money;
  const wait=b.patience+b.risk;
  // A board willing to carry the risk can wait until the usual review
  // after ticket sales. A mere listing is not a bid.
  const gates=t.pending22?0:F.gatePlan41(w,t,true);
  // Passes are already in the projected gate. Only count the remaining
  // gate once, discounted for timing and uncertainty. This can justify
  // waiting through the ticket sale, never spending projected cash.
  pending+=passes+Math.max(0,gates-passes)*wait/2;
 }
 if(pending>=a.shortfall)return false;
 openSite(t).review42=stamp;
 recover(w,t,true,pending);
 return true;
}
// The owner can authorise the same review after the final charges.
// It is voluntary, limited to a single closing and grants no access to
// private funds. The later statutory liquidation remains independent.
function closingOwner44(w,t){
 return !!t?.policy21&&!w.custom&&w.teams[t.id]===t&&w.owner21?.active===t.id&&
  w.owner21.portfolio?.[t.id]?.pct>50&&!t.insolvent22&&t.withdrawn22!==w.year;
}
function closingMandate44(w,t,allow){
 if(!closingOwner44(w,t)||typeof allow!=='boolean'||modWorldFinance.closed11(w,t))return false;
 if(allow)t.policy21.recovery44=w.year;
 else delete t.policy21.recovery44;
 return true;
}
function restructure(w,t){
 if(!t.board20||t.insolvent22)return;
 const owned=t.policy21||t.id===w.owner21?.active;
 if(owned){
  if(!w.finished||!modWorldFinance.closed11(w,t)||!closingOwner44(w,t)||t.policy21.recovery44!==w.year)return;
  delete t.policy21.recovery44;
 }
 const gap=payables11(w,t)-t.cash;
 if(gap>0&&(t.licence?.years||payables11(w,t)||gap>t.ledger.income*(.08+.25*t.board20.risk)))recover(w,t);
 if(owned){
  const remaining=Math.max(0,round(payables11(w,t)-t.cash));
  const result=remaining?'Voor het licentiebesluit ontbreekt nog '+modWorldMarket.cash(remaining)+'.':
   gap>0?'Het tekort is gedekt.':'Geen tekort. Er is niets verkocht.';
  modWorldMarket.note(w,t.name+' · Jaarafrekening na jouw toestemming. '+result);
 }
}
function matchdayIncome(w,f){
 const host=w.teams[f.h],opponent=w.teams[f.a];
 if(w.custom||!host||!opponent||['intl','friendly'].includes(f.type))return 0;
 return modWorldFinance.gameSales9(w,f,host,opponent);
}
// All projections use realised gates or the known local market. They are
// advisory only and never pay money into the club's account.
function attendance(t){
 const recent=(t.crowds9||[]).slice(-2),s=t.commerce9;
 let visitors=0,places=0,matches=0,lost=0;
 for(const row of recent){visitors+=row[2];places+=row[3];matches+=row[4];lost+=row[11]||0}
 if(s&&!s.closed){visitors+=s.total;places+=s.seats;matches+=s.count;lost+=s.missed||0}
 return {fill:places?visitors/places:0,mean:matches?visitors/matches:0,missed:matches?lost/matches:0,matches};
}
// Use realised gate receipts, never tomorrow's asking price or unearned
// passes. A short run of crowds is needed before inferring fan expectations.
// Compare with permanent capacity so a closed section cannot fake pressure.
function comfortReview(t){
 const s=t.commerce9;
 let visitors=0,games=0,gate=0;
 if(s&&!s.closed&&s.count){
  visitors=s.total;games=s.count;
  gate=s.loose+Math.max(0,s.money-s.deferred);
 }
 for(let i=1;i<=2&&games<3;i++){
  const row=t.crowds9?.at(-i);
  if(!row)break;
  visitors+=row[2];games+=row[4];gate+=row[5]+row[6];
 }
 if(!(games>=3&&visitors>0&&Number.isFinite(gate)))return {known:false,pressure:0,mood:0};
 const mean=visitors/games,fill=Math.min(1,mean/seats(t)),fare=gate*1000/visitors;
 // Paid prices and heavy traffic raise expectations. A modest, quiet
 // ground can serve its supporters well without luxury amenities.
 const expected=clamp(1+.26*Math.max(0,fare-3)+1.55*Math.log10(1+mean/1800)+2.4*fill**3,1,9);
 const gap=expected-effective(t,'stand');
 const pressure=clamp(gap-.5,0,3);
 const mood=pressure>0?-.12*pressure:.06*clamp(-gap-.5,0,2);
 return {known:true,pressure,mood};
}
function estimate(w,t,p,demandScale=1,breakdown=false){
 const annual=p.annualChange;
 const next=p.target-Math.min(2.4,p.target*.45)*penalty(p.goal);
 const result={annual,next,income:null,net:null,years:null,lost:p.fieldLoss44||0,extraFans:0,sample:0};
 if(p.kind!=='commerce'&&p.kind!=='stand')return result;
 const delta=modWorldFinance.stadiumForecast(w,t,{
  seats:seats(t)+p.add,blocked:p.blocked,days:p.days,breakdown,
  moved:!!t.site37?.right42&&!p.right42,
  stand:p.kind==='stand'?next:effective(t,'stand'),
  commerce:p.kind==='commerce'?next:effective(t,'commerce')
 },demandScale);
 const net=round(delta.income-annual);
 return {...result,...delta,net,years:net>0?Math.ceil((p.cost+delta.lost)/net):null};
}
const outlookYears=b=>5+9*b.patience+4*b.investment;
const horizon37=(t,p)=>Math.max(1,outlookYears(t.board20)*(p.kind==='stand'?1.75:1)-p.days/365);
// Opening service decisions share the ordinary investment policy. A
// forecast can justify retaining cash but cannot itself pay the fee.
function projectRoom49(t,report,down,atRisk=false){
 const b=t.board20;
 return Math.min(report.forecast,report.available,t.cash-report.reserve)-
  report.expenses*(.28+.3*b.finance-.18*b.risk+(down?.15:atRisk?.1:0))-report.debt*.18;
}
function serviceDecision49(w,t,exit,free){
 const b=t.board20;
 return !!exit&&!exit.reason&&exit.fee<free*(.3+.6*b.risk)&&
  exit.fee<exit.saving*(outlookYears(b)-1)+exit.remaining&&modWorldFacilities.endService44(w,t);
}
function openingService49(w,t){
 if(w.day!==0||!t.site37?.exit44||w.custom||t.insolvent22||!t.board20||t.policy21||modWorldFinance.human9(w,t))return false;
 const exit=modWorldFacilities.serviceTerms44(w,t);
 if(!exit||exit.reason)return false;
 const report=modWorldLicence.report11(w,t);
 const free=projectRoom49(t,report,t.ledger?.division<t.division);
 if(free<=exit.fee)return false;
 // If the registration is incomplete, protect the same wage estimate
 // the recruitment desk uses for the remaining places. No claim is booked.
 const R=modWorldRecruitment,depth=R.view14(w,t);
 if(depth.entryReady44<5){
  const plan=R.recruitmentNeed(t,depth).coverPlan;
  const provision=plan&&plan.registration*52*Math.min(plan.weekly,modCorePlayers.scale11(plan.reference));
  if(!Number.isFinite(provision)||exit.fee+provision>exit.free)return false;
 }
 return serviceDecision49(w,t,exit,free);
}
// Optional audit of the actual alternatives on a review day. Never store
// this scratch table in a save or read it back into the decision.
function considerBuilding(w,t,tables=new Map(),audit){
 if(w.custom||t.insolvent22||!t.board20||t.policy21||modWorldFinance.human9(w,t))return;
 if(w.day===20)reviewSupport(w,t);
 const g=openSite(t),b=t.board20;
 if(g.decision===w.year*1000+w.day)return;
 g.decision=w.year*1000+w.day;
 let report=modWorldLicence.report11(w,t);
 if(!t.pending22&&report.shortfall&&(report.arrears||report.uncovered||t.licence?.years)){
  recover(w,t);report=modWorldLicence.report11(w,t);
 }
 const past=t.ledger,last=t.crowds9?.at(-1);
 const gate=(past?.gate||0)+(last?.[8]||0)-(last?.[9]||0)-(last?.[10]||0)+(last?.[12]||0);
 const trend=(t.support20??50)/100,down=past?.division<t.division;
 // The final pyramid only exists after the last league round. Read the
 // provisional table once per division on the day of the investment review.
 let atRisk=false;
 if(w.day>70&&t.division<4){
  const key=t.country+'/'+t.division;
  if(!tables.has(key))tables.set(key,modWorldCompetitions.standings(w,t.country,t.division));
  const rows=tables.get(key),i=rows.findIndex(x=>x.id===t.id);
  atRisk=i>=6&&rows[i].gp>0&&rows[i].pts<rows[5].pts;
 }
 const ordinary=report.income+gate*(gate<0?1:down?.45:atRisk?.6:.76);
 const surplus=ordinary-report.expenses-report.service;
 let free=projectRoom49(t,report,down,atRisk);
 if(w.day===20){
  const protect=g.medical.state<72||g.training.state<75||g.stand.age>25;
  const previous=t.facilities.maintenance;
  setPolicy(w,t,free<0||report.arrears?-1:t.pending22?g.mode:protect&&surplus>previous*.45&&b.investment+b.patience>1?1:0);
  if(t.facilities.maintenance>previous)free-=t.facilities.maintenance-previous;
 }
 // Compare the signed option with keeping cash in reserve. The board may
 // prefer retaining the contract, especially once upkeep counts towards it.
 const exit=modWorldFacilities.serviceTerms44(w,t);
 if(serviceDecision49(w,t,exit,free))return;
 if(t.pending22)return;
 // An owner can cover an up-front gap from private savings. The club
 // must still support the running costs and retain its operating buffer.
 const backing=modWorldFinance.privateRoom42(w,t);
 if(!(free>0)||report.arrears||t.parallel37||t.watch11?.level>=4)return;
 const plan=modWorldRecruitment.plans14(w,t),staff=modWorldDeals.staff20(t),a=attendance(t);
 const demand={academy:.25+.45*plan.youth+.55*b.youth+staff.youth/320,medical:.5+.5*plan.rotation+.4*b.skill+.08*t.roster.filter(p=>p.injuredUntil>w.day).length,
  training:.47+.43*plan.ambition+.4*b.investment+.22*trend,scouting:.32+.42*b.growth+.35*plan.finance+staff.market/250,
  commerce:.15+b.business*.64+a.fill*.43,stand:.1+b.business*.5+a.fill*.55};
 const voice=comfortReview(t);
 const reserve=committed(w,t,true)-committed(w,t);
 const horizon=outlookYears(b);
 const fans=modWorldFinance.fans9(t),prior=last?.[7]||t.commerce9?.openingFans||fans;
 const growth=clamp((fans-prior)/Math.max(1,prior),-.25,.25);
 const outlook=growth*(.4+b.ambition)+(.5-b.finance)*.05-(down?.2:atRisk?.12:0);
 const scenario=clamp(1+outlook-.15*(1-b.risk),.6,1.3);
 const capitalRoom=Math.min(free*(.18+.41*b.risk),Math.max(0,(surplus-reserve)*horizon)+ordinary*(.27+.58*b.investment)+free*.08);
 let best=null,score=0;
 for(const k of kinds){
  if(job(t,k))continue;
  const health=state(t,k),quality=level(t,k);
  const options=[];
  if(quality<10)options.push('upgrade');
  if(quality&&health<68+10*b.patience+4*b.investment)options.push('repair','part','renew');
  if(k==='stand'&&(g.markets?.length||t.commerce9?.members>=seats(t)))options.push(...Object.keys(expansions(t)));
  for(const type of options){
   const p=buildingProposal(w,t,k,type);
   const contribution=Math.max(0,Math.ceil(p.cost-capitalRoom));
   if(contribution>backing)continue;
   if(p.reason&&(!contribution||buildingProposal(w,{...t,cash:t.cash+contribution},k,type).reason))continue;
   const {income,annual,lost,sample,constrained}=estimate(w,t,p);
   // Stress the crowd, not the euro return. Empty seats after relegation
   // hurt a capacity project much more than an efficient entrance.
   const risk=income==null?null:estimate(w,t,p,scenario);
   const confidence=sample/(sample+2);
   const likely=risk?(income+risk.income)/2:0;
   const proceeds=likely>0?likely*confidence:likely;
   // A sporting project competes with the transfer budget. Boards can use a
   // fraction of recurring room, not the entire accumulated cash balance.
   const sporting=['training','medical','academy'].includes(k);
   const capacity=ordinary*(.007+.017*b.investment+.009*b.risk)+Math.max(0,surplus)*.062;
   const durable=capacity*demand[k]*(sporting?1+.55*(k==='academy'?b.youth:plan.ambition):1);
   // The stand serves several generations of players. Deduct the time
   // before it opens, and compare takings with costs and disruption.
   const years=horizon37(t,p);
   const longCost=annual+(p.cost+lost)/years;
   const gap=(100-health)/100;
   // The projected receipts already include better hospitality. Additional
   // value to the board comes from addressing real supporter concerns.
   const comfort=k==='stand'&&type==='upgrade';
   const priority=comfort?durable*Math.min(1,voice.pressure)*(.55+.55*b.tradition):
    type==='upgrade'?durable*(1.17-quality*.068):
    p.add?Math.max(0,risk.extraFans)*.0018*b.ambition*(constrained||0)/Math.max(1,sample):
    (durable+expense(t,k)*.55)*gap*(p.goal-health)/18;
   const value=priority+proceeds-longCost*(1+.4*plan.finance+.3*(1-trend));
   // The full project price still enters longCost. A shareholder
   // contribution does not create an annual maintenance budget.
   const unaffordable=contribution&&annual>surplus-reserve+proceeds;
   if(audit)audit.push({kind:k,type,cost:p.cost,contribution,free,capitalRoom,annual,lost,proceeds,
    priority,longCost,value,unaffordable:!!unaffordable});
   if(unaffordable)continue;
   if(value>score){best={...p,contribution};score=value}
  }
 }
 if(best?.contribution){
  if(!modWorldDeals.invest42(w,t,best.contribution,true))return;
  modWorldDeals.news20(w,'Bestuur',t.name+' · aandeelhouders investeren '+modWorldMarket.cash(best.contribution)+' uit eigen middelen in '+buildings[best.kind]+'.',t.id);
 }
 if(best&&buildFacility(w,t,best.kind,best.type)&&seen(w,t))
  modWorldMarket.note(w,t.name+' · bestuur kiest voor '+works[best.type].toLowerCase()+' bij '+buildings[best.kind]+' · '+modWorldMarket.cash(best.cost));
}
return {payBalance49,pendingSale44,buildingWork42,maintenance49,openingService49,supportInvoice49,updateRecord,dequeue45,recoveryPlan44,weeklyReview44,closingOwner44,closingMandate44,projectSecurity44,cancelForRecovery44,serviceTerms44,endService44,earlyReview42,weighted,support,departmentCost,supportOffer,setSupport,reviewSupport,saleTerms11,capital,buildFacility,buildingProposal,buildings,capacity,completeBuildings,considerBuilding,emergencySale,initialiseGround,matchdayIncome,restructure,upgrades,
 works,policies,upkeep42,openSite,migrate,stamp,seats,maxSeats,expansions,available,level,state,effective,edge,jobs,job,committed,progress,cancel,closeProjects,ageSites,expense,policyCost,setPolicy,estimate,horizon37,attendance,comfortReview,saleValue,baseValue};
})();
