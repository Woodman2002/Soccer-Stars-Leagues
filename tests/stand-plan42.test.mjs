import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F,world_licence:V,world_competitions:K}=await engine();
const sample=C.createWorld(null,23901);
function situation(id='c271'){
 const w=structuredClone(sample),t=w.teams[id];
 t.cash=16.739;w.day=7;
 t.roster.splice(4);
 return {w,t};
}
test('Vóór de inschrijving kan een verlieslatende club met positieve kas zelf ruimte maken',()=>{
 const {w,t}=situation(),before=structuredClone(t);
 assert.ok(F.wagePlan10(w,t).capacity<0);
 V.distress22(w);
 assert.ok(t.flows.liquidation>0);
 const seats=G.seats(before)-G.seats(t);
 const q=G.standSale42(w,before,seats);
 assert.ok(seats>0&&q.book>q.sale&&q.saving>0);
 assert.equal(t.cash,F.round9(before.cash+q.sale));
 assert.equal(t.site37.stand.book,F.round9(before.site37.stand.book-q.book));
 assert.ok(F.wagePlan10(w,t).capacity>F.wagePlan10(w,before).capacity);
 assert.equal(K.registrationGap42(w,t),1);
 assert.equal(G.capacityReview42(w,t),false);
 assert.equal(t.flows.liquidation,q.sale);
});
test('Een dunne selectie geeft geen verkoopopdracht en een oude noodvolmacht vervalt',()=>{
 for(const id of ['c0','c265','c237','c224']){
  const {w,t}=situation(id),n=G.seats(t);
  V.distress22(w);
  assert.equal(G.seats(t),n);
 }
 const {w,t}=situation();
 t.cash=5000;
 assert.equal(G.capacityReview42(w,t),false);
 assert.equal(G.emergencySale(w,t,'stand',500),false);
 assert.equal(G.saleTerms11(w,t,'stand'),null);
});
test('De eigenaar kiest zelf over een leeg vak tegen dezelfde prijs en kan een volle tribune niet verkopen',()=>{
 const {w,t}=situation(),before=structuredClone(t);
 assert.ok(G.capacityReview42(w,t));
 const n=G.seats(before)-G.seats(t),price=t.lastSale.price;
 w.teams[t.id]=before;
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
 assert.ok(F.human9(w,before));
 assert.equal(G.capacityReview42(w,before),false);
 const q=G.standSale42(w,before,n);
 assert.equal(q.sale,price);assert.equal(q.immediate,0);
 assert.ok(G.emergencySale(w,before,'stand',n,true));
 assert.equal(before.cash,t.cash);
 assert.equal(before.site37.stand.book,t.site37.stand.book);
 assert.equal(G.seats(t),G.seats(before));
 before.fans9=150000;
 before.commerce9={...before.commerce9,year:w.year,remaining:2,closed:false,members:G.seats(t)};
 assert.equal(G.emergencySale(w,before,'stand',500,true),false);
 assert.equal(before.cash,t.cash);
});
test('Geen ingreep in gesloten werelden, bij een reeds gemiste inschrijving of zonder stadion',()=>{
 for(const change of [
  w=>w.custom=true,w=>w.finished=true,w=>w.registered42=w.year,(_,t)=>t.absent9=['stand'],
  (_,t)=>t.insolvent22=true,(_,t)=>t.policy21={},(w,t)=>t.withdrawn22=w.year
 ]){
  const {w,t}=situation();
  change(w,t);assert.equal(G.capacityReview42(w,t),false);
  assert.equal(t.flows.liquidation,undefined);
 }
});
