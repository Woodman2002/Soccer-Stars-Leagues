import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {ui_accounts:A,ui_desk:B,world_finance:View}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_loans:L,world_finance:F}=await engine();
const sample=C.createWorld('c0',123);
const euro=n=>Math.round((n||0)*1000);
const forecast=(w,t)=>F.budgetForecast(w,t);
function pending(buyback=false){
 const w=structuredClone(sample),{c0:b,c26:s,c271:old}=w.teams,prior=buyback?b:old;
 w.day=35;
 const p=s.roster.find(a=>a.id==='p1uheia2-0');
 const price=P.askingPrice(w,s,p,0,b),deal=D.aiDeal(w,b,p,s,price);
 assert.ok(price>=5&&deal);
 p.sellOn={holder:s.id,club:prior.id,percent:10,price:price-5};
 const base=forecast(w,prior);
 assert.equal(base.resale49,0);
 assert.ok(M.schedule14(w,b,s,p,price,deal));
 return {w,b,s,p,prior,base,price,deal};
}
test('Na ondertekening verwacht de rechthebbende het aandeel. Een annulering haalt de ontvangst weg en laat het recht bestaan',()=>{
 const {w,b,s,p,prior,base,price}=pending();
 const before=JSON.stringify([prior,s,b,w.forward14,w.deals]);
 const reading=forecast(w,prior);
 assert.equal(reading.resale49,.5);
 assert.equal(reading.proceeds,.5);
 assert.equal(forecast(w,s).proceeds,price-.5);
 assert.equal(reading.prudent29,base.prudent29);
 assert.equal(euro(reading.closing-base.closing),500);
 assert.equal(View.budgetForecast(w,prior).resale49,.5);
 assert.deepEqual(A.transferReceipts49(reading),[['Aandeel in de doorverkoopwinst',.5]]);
 assert.match(A.transferRows49(reading),/€\s*500/);
 assert.equal(B.forecastRows(w,prior).filter(([label])=>/doorverkoop/.test(label)).length,1);
 assert.equal(JSON.stringify([prior,s,b,w.forward14,w.deals]),before);
 const copy=structuredClone(w);
 assert.equal(forecast(copy,copy.teams[prior.id]).proceeds,.5);
 delete copy.teams[s.id].roster.find(a=>a.id===p.id).sellOn;
 assert.equal(forecast(copy,copy.teams[prior.id]).proceeds,0);
 assert.equal(forecast(copy,copy.teams[s.id]).proceeds,price);
 M.cancelClub14(w,s);
 assert.equal(forecast(w,prior).proceeds,0);
 assert.equal(forecast(w,s).proceeds,0);
 assert.ok(p.sellOn);
});
test('Terugkoop met eigen winstrecht. Het volledige bedrag blijft in depot, de verwachte teruggave komt één keer bij de koper',()=>{
 const {w,b,s,price}=pending(true);
 const paid=b.cash;
 assert.equal(b.deposits14[0].fee,price);
 assert.equal(forecast(w,b).proceeds,.5);
 assert.equal(forecast(w,s).proceeds,price-.5);
 w.day=164;
 M.processForward14(w);M.processForward14(w);
 assert.equal(forecast(w,b).proceeds,0);
 assert.equal(forecast(w,s).proceeds,0);
 assert.equal(euro(b.cash-paid),500);
 assert.equal(b.flows.signings,price);
 assert.equal(b.flows.sales,.5);
 assert.equal(s.flows.sales,price-.5);
});
test('Twee getekende transfers in tegengestelde richting behouden elk hun eigen netto en de rechten van de eerdere clubs',()=>{
 const {w,b,s,price,prior}=pending();
 const p=b.roster.at(-1),q=w.teams.c19;
 const fee=14;
 s.cash=100; // Dit depot moet al zonder de verwachte verkoop gedekt zijn.
 p.sellOn={club:q.id,holder:b.id,price:12,percent:20};
 // The second signed order is already in escrow on this saved morning.
 const x={year:w.year,day:w.day,start:164,id:p.id,name:p.name,from:b.id,to:s.id,fee,signing:0,years:2,role:3,
  weekly:1,options20:{},sellOn:0};
 assert.ok(F.reserve14(w,s,fee,x));
 w.forward14.push(x);
 for(const [team,n] of [[prior,.5],[q,.4],[b,fee-.4],[s,price-.5]])assert.equal(forecast(w,team).proceeds,n);
 w.day=164;
 M.processForward14(w);
 assert.equal(w.deals.length,2);
 for(const [team,n] of [[prior,.5],[q,.4],[b,fee-.4],[s,price-.5]]){
  assert.equal(forecast(w,team).proceeds,0);
  assert.equal(team.flows.sales,n);
 }
 assert.equal(euro(b.flows.sales+s.flows.sales+q.flows.sales+prior.flows.sales),euro(price+fee));
});
test('Bij huur telt een kooprecht pas wanneer het bindend wordt. Voorschot, latere betaling en deposito veranderen het winstaandeel niet',()=>{
 const w=structuredClone(sample),{c0:b,c26:s,c271:old}=w.teams,p=b.roster.at(-1);
 w.day=140;
 p.sellOn={club:old.id,holder:s.id,price:4,percent:10};
 p.loan={owner:s.id,year:w.year,start:1,share:1,option:9,agreed17:{weekly:1,years:2,role:4,willing:true,options20:{}},
  purchase42:{trigger:'goals',deposit:2,advance:2,later:3}};
 L.loanChange22(w);
 assert.equal(forecast(w,old).proceeds,0);
 p.loan.purchase42.met=p.loan.must28=true;
 assert.equal(forecast(w,old).proceeds,.5);
 assert.equal(forecast(w,s).proceeds,3.5);
 const before=old.cash;
 assert.ok(L.resolve42(w,{}).has(p.id));
 assert.equal(euro(old.cash-before),500);
 assert.equal(old.flows.sales,.5);
 assert.equal(s.flows.sales,8.5);
 assert.equal(forecast(w,old).proceeds,0);
 assert.equal(forecast(w,s).proceeds,0);
});
