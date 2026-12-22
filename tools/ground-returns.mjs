// Paired home fixtures use identical attendance determinants except infrastructure.
// No construction period. Same prices, season passes and existing sponsorship contract.
// The club's realised fan trend follows the control run. Only existing league fixtures.
// Money in kEUR. Neither stress test predicts full career outcomes.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_facilities:G}=await engine();
const detail=process.argv.includes('--clubs');
const round=x=>Math.round(x*1000)/1000;
const fixtureMargin=f=>{
 const s=f.sales9;
 return s.net+s.revenue-s.cost+s.hospitality-s.organisation;
};
function distress(seed){
 const w=C.createWorld(null,seed),sales={};
 let otherCovers=0,psv;
 for(const t of Object.values(w.teams)){
  t.cash=-1;t.ledger={income:1000};t.playerDue11=10;
  const options=Object.entries(G.buildings).map(([k])=>[k,G.saleValue(w,t,k)]).filter(([,fee])=>fee>=11);
  G.restructure(w,t);
  const sale=t.lastSale?.kind||'none';
  sales[sale]=(sales[sale]||0)+1;
  if(sale==='stand'&&options.some(x=>x[0]!=='stand'))otherCovers++;
  if(t.id==='c0')psv={options,sale:t.lastSale};
 }
 console.log(JSON.stringify({test:'distress',seed,sales,standWithAlternative:otherCovers,psv}));
}
function gate(seed){
 const w=C.createWorld(null,seed);w.day=18;F.saleDay9(w);
 const result=[];
 for(const t of Object.values(w.teams)){
  const k='stand',n=G.level(t,k);
  const alternatives=['section','tier',...(n<10?['upgrade']:[])].map(type=>({
   type,p:G.buildingProposal(w,t,k,type),extra:0,change:0,seats:0,total:0
  }));
  if(G.level(t,'commerce')<10)alternatives.push({type:'commerce',p:G.buildingProposal(w,t,'commerce'),extra:0,change:0,seats:0,total:0});
  // Forecast once before the season. Replay the quote later with access
  // to the observed demand. The second error is not predictive accuracy.
  for(const a of alternatives)a.before=G.estimate(w,t,a.p);
  const fixtures=w.fixtures.filter(f=>f.h===t.id&&['league','wait'].includes(f.type));
  for(const f of fixtures){
   const host={...t,commerce9:structuredClone(t.commerce9),site37:structuredClone(t.site37)};
   const fixture={...f};
   F.gameSales9(w,f,t,w.teams[f.a]);
   for(const a of alternatives) {
    const kind=a.p.kind;
    const alt={...host,facilities:{...host.facilities,[kind]:a.p.target-1},site37:structuredClone(host.site37),
     commerce9:structuredClone(host.commerce9),flows:{}};
    alt.site37.seats+=a.p.add;
    alt.site37[kind].state=a.p.goal;
    const g={...fixture};
    F.gameSales9(w,g,alt,w.teams[f.a]);
    a.extra+=g.sales9.single-f.sales9.single;
    a.change+=fixtureMargin(g)-fixtureMargin(f);
    a.seats+=g.capacity;a.total+=g.attendance;
   }
  }
  for(const a of alternatives){
   const q=G.estimate(w,t,a.p);
   const sponsor=F.sponsor9(w,{...t,commerce9:{...t.commerce9,total:a.total,seats:a.seats}})-F.sponsor9(w,t);
   a.change+=sponsor;
   assert.ok(Number.isFinite(a.change)&&Number.isFinite(q.annual));
   // Keep existing sponsorship fixed for retail. Extension is a separate estimate.
   const estimate=z=>Number.isFinite(z.income)?round(z.income-(a.type==='commerce'?z.sponsor||0:0)):null;
   const club=detail?{seed,id:t.id,ground:G.seats(t),division:t.division+1,fill:round(t.commerce9.total/t.commerce9.seats)}:{};
   result.push({...club,name:t.name,type:a.type,level:a.p.level,before:estimate(a.before),expected:estimate(q),actual:round(a.change),sponsor:round(sponsor),annual:q.annual,cost:a.p.cost,seats:a.p.add,extra:a.extra});
  }
 }
 if(detail){console.log(JSON.stringify(result));return}
 for(const type of ['upgrade','section','tier','commerce']){
  const rows=result.filter(x=>x.type===type);
  const sum=k=>round(rows.reduce((s,t)=>s+(t[k]||0),0));
  const n=rows.length;
  const measured=rows.filter(t=>Number.isFinite(t.expected));
  const examples=rows.filter(t=>['PSV','Bayern München','Real Madrid','Lazio'].includes(t.name));
  const error=k=>{
   const selected=rows.filter(t=>Number.isFinite(t[k]));
   return selected.length?round(selected.reduce((s,x)=>s+Math.abs(x[k]-x.actual),0)/selected.length):null;
  };
  const top=rows.filter(t=>t.level===9);
  console.log(JSON.stringify({test:'gate',seed,type,n,estimated:measured.length,expected:sum('expected'),actual:sum('actual'),annual:sum('annual'),
   positiveEstimated:measured.filter(t=>t.expected>t.annual).length,positiveActual:rows.filter(t=>t.actual>t.annual).length,
   within30:rows.filter(t=>(t.actual-t.annual)*30>=t.cost).length,
   level9:top.length,positive9:top.filter(t=>t.actual>t.annual).length,
   MAEbefore:error('before'),MAE:error('expected'),...(seed===23721?{examples}:{})}));
 }
}
for(const seed of [23721,23722,23723]){if(!detail)distress(seed);gate(seed)}
