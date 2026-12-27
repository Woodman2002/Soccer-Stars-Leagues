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
test('Een verliesprognose en een tekort bij inschrijving geven geen recht op verkoop',()=>{
 const {w,t}=situation(),before=structuredClone(t);
 assert.ok(F.wagePlan10(w,t).capacity<0);
 assert.equal(K.registrationGap42(w,t),1);
 assert.ok(G.saleValue(w,t,'stand')>0);
 assert.equal(G.saleTerms11(w,t,'stand'),null);
 V.distress22(w);
 assert.equal(t.flows.liquidation,undefined);
 assert.equal(t.cash,before.cash);
 assert.equal(t.site37.stand.book,before.site37.stand.book);
 assert.equal(G.seats(t),G.seats(before));
 assert.equal(K.registrationGap42(w,t),1);
});
test('Een dunne selectie geeft geen verkoopopdracht en een oude noodvolmacht vervalt',()=>{
 for(const id of ['c0','c265','c237','c224']){
  const {w,t}=situation(id),n=G.seats(t);
  V.distress22(w);
  assert.equal(G.seats(t),n);
 }
 const {w,t}=situation();
 t.cash=-1;
 assert.ok(G.saleTerms11(w,t,'stand'));
 t.cash=5000;
 const before=structuredClone(t);
 assert.equal(G.emergencySale(w,t,'stand'),false);
 assert.equal(G.emergencySale(w,t,'stand',500),false);
 assert.equal(G.saleTerms11(w,t,'stand'),null);
 assert.deepEqual(t,before);
});
test('Een eigenaar en een bestuur krijgen dezelfde noodprijs bij opeisbaar loon, nooit bij voldoende kas',()=>{
 const {w,t}=situation();
 const before=structuredClone(t);
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
 assert.ok(F.human9(w,t));
 assert.equal(G.saleTerms11(w,t,'stand'),null);
 assert.equal(G.emergencySale(w,t,'stand',500,true),false);
 assert.equal(G.emergencySale(w,t,'stand',0,true),false);
 assert.deepEqual(t,before);
 t.playerDue11=t.cash;
 assert.equal(G.saleTerms11(w,t,'stand'),null);
 assert.equal(G.emergencySale(w,t,'stand'),false);
 t.playerDue11=F.round9(t.cash+.001);
 const owner=G.saleTerms11(w,t,'stand');
 assert.ok(owner.sale>0);
 const ownerState=structuredClone(w.owner21);
 delete w.owner21;
 const board=G.saleTerms11(w,t,'stand');
 assert.deepEqual(board,owner);
 w.owner21=ownerState;
 assert.ok(G.emergencySale(w,t,'stand'));
 assert.equal(t.cash,board.closing);assert.equal(t.playerDue11,0);
 assert.equal(G.seats(t),3000);assert.equal(G.level(t,'stand'),1);
});
test('Geen vrijwillige krimp bij afsluiting, gemiste inschrijving, insolventie of een ontbrekend stadion',()=>{
 for(const change of [
  w=>w.custom=true,w=>w.finished=true,w=>w.registered42=w.year,(_,t)=>t.absent9=['stand'],
  (_,t)=>t.insolvent22=true,(_,t)=>t.policy21={},(w,t)=>t.withdrawn22=w.year
 ]){
  const {w,t}=situation(),n=G.seats(t);
  change(w,t);
  assert.equal(G.emergencySale(w,t,'stand',500,true),false);
  V.distress22(w);
  assert.equal(t.flows.liquidation,undefined);
  assert.equal(G.seats(t),n);
 }
});
