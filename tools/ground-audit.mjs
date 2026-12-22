// Controlled long exposure at the same squad, prices decided afresh, actual
// club fixtures repeated. Full worker seasons are a separate integration test.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D}=await engine();
const seed=Number(process.argv[2]||23701),w=C.createWorld(null,seed);
const clubs=Object.values(w.teams),keys=Object.keys(G.buildings);
const stress=process.argv.includes('--stress');
if(stress)for(const t of clubs)t.cash=t.opening=F.round9(t.cash*.45);
const mean=(rows,f)=>+(rows.reduce((s,t)=>s+f(t),0)/Math.max(1,rows.length)).toFixed(2);
const starting=performance.now(),games=w.fixtures.filter(f=>['league','wait'].includes(f.type));
const buildDays=[],modes={},decisions={},byType={},budgets={};
const totals={invest:0,maintenance:0,catering:0,shop:0,faults:0,repair:0,renew:0,sale:0,expansion:0};
function stats(year){
 const levels=c=>mean(c,t=>mean(keys,k=>G.level(t,k)));
 const history=clubs.flatMap(t=>t.site37.history||[]);
 const types={...decisions,cancel:history.filter(h=>h[2]==='cancel').length,sale:history.filter(h=>h[2]==='sale').length};
 const faults=clubs.reduce((s,t)=>s+(t.site37.faults||0),0);
 const unique=clubs.filter(t=>t.projects9?.length).length;
 const full=clubs.filter(t=>keys.every(k=>G.level(t,k)===10)).length;
 const commerce=clubs.filter(t=>t.commerce9?.count);
 const annual=c=>mean(commerce,t=>c(t.commerce9));
 const sites=clubs.flatMap(t=>keys.map(k=>t.site37[k]));
 const out={year,seed,stress,levels:levels(clubs),full,max:clubs.reduce((s,t)=>s+keys.filter(k=>G.level(t,k)===10).length,0),
  divisions:[0,1,2,3,4].map(d=>levels(clubs.filter(t=>t.division===d))),
  condition:keys.map(k=>mean(clubs,t=>G.state(t,k))),age:mean(sites,x=>x.age),
  seats:mean(clubs,G.seats),atLimit:clubs.filter(t=>G.seats(t)===150000).length,
  cash:mean(clubs,t=>t.cash),negative:clubs.filter(t=>t.cash<0).length,
  fill:annual(s=>s.total/s.seats*100),price:annual(s=>s.ticket),members:annual(s=>s.members),
  types,byType,budgets,modes,faults,unique,days:mean(buildDays,x=>x),longest:Math.max(...buildDays,0),
  totals:Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,F.round9(v)])),
  typesMean:keys.map(k=>mean(clubs,t=>G.level(t,k))),
  ages:keys.map(k=>mean(clubs,t=>t.site37[k].age)),
  distribution:[0,1,2,3,4].map(d=>{
   const counts=Array(10).fill(0);
   for(const t of clubs)if(t.division===d)for(const k of keys)counts[G.level(t,k)-1]++;
   return counts;
  }),
  deficits:clubs.filter(t=>t.cash<0).map(t=>[t.name,Math.round(t.cash),Math.round(t.ledger?.income||0),Math.round(t.ledger?.playerCost11||0),Math.round(t.ledger?.maintenance||0),Math.round(t.ledger?.gate||0)]),
  siteBytes:Buffer.byteLength(JSON.stringify(clubs.map(t=>t.site37))),
  seconds:Math.round((performance.now()-starting)/100)/10};
 console.log(JSON.stringify(out));
}
stats(0);
for(let year=1;year<=50;year++){
 w.year=year;w.day=0;
 w.fixtures=games.map(f=>({...f}));
 G.completeBuildings(w);
 const schedule=new Map(),tables=new Map();
 for(const f of w.fixtures){
  if(!schedule.has(f.day))schedule.set(f.day,[]);
  schedule.get(f.day).push(f);
 }
 for(let day=1;day<=172;day++){
  w.day=day;
  G.completeBuildings(w);
  if(day===1||day===18)F.saleDay9(w);
  if(day===20||day===91)for(const t of clubs){
   G.considerBuilding(w,t,tables);
   for(const b of G.jobs(t))if(b.start===G.stamp(w)){
    buildDays.push(b.finish-b.start);
    decisions[b.type]=(decisions[b.type]||0)+1;
    const key=b.kind+'/'+b.type;
    byType[key]=(byType[key]||0)+1;
    budgets[b.kind]=(budgets[b.kind]||0)+b.cost;
   }
   if(day===20)modes[t.site37.mode]=(modes[t.site37.mode]||0)+1;
  }
  for(const f of schedule.get(day)||[])G.matchdayIncome(w,f);
 }
 w.finished=true;
 for(const t of clubs){
  F.endSales9(w,t);
  const a=F.settlement(w,t);
  F.accruePlayers11(w,t,1);
  t.ledger={...a,gate:t.gateIncome||0,payroll:0,prizes:0,division:t.division};
  t.cash=F.round9(t.cash+a.income-a.operating-a.maintenance-a.interest);
  t.gateIncome=0;
  D.financial20(w,t,{division:t.division});F.settlePlayers11(w,t);
  const pay=D.managerCost21(w,t);t.cash=F.round9(t.cash-pay);F.flow(t,'coach21',-pay);
  G.restructure(w,t);
  D.boardCheck20(w,t);
  G.ageSites(w,t);
  totals.invest+=t.flows.projects||0;totals.maintenance+=a.maintenance;
  totals.catering+=t.flows.catering37||0;totals.shop+=(t.flows.merch9||0)+(t.flows.goods9||0);
  totals.faults-=t.flows.repairs37||0;totals.sale+=t.flows.liquidation||0;
  for(const [y,,k,,cost,,type] of t.projects9||[])if(y===year){
   if(['part','renew'].includes(type))totals.renew+=cost;
   if(type==='repair')totals.repair+=cost;
   if(type==='tier'||type==='section')totals.expansion+=cost;
  }
  F.closeBooks(t,year,w);
  assert.equal(Math.abs(t.ledger.other),0,'Kasverschil '+t.id+' S'+year);
  assert.ok(Number.isFinite(t.cash)&&t.facilities.maintenance>=0);
  assert.ok(G.seats(t)>0&&G.seats(t)<=150000);
  for(const k of keys)assert.ok(G.level(t,k)<=10&&G.state(t,k)>=0&&G.state(t,k)<=100);
 }
 w.finished=false;
 if([1,5,10,25,50].includes(year))stats(year);
}
