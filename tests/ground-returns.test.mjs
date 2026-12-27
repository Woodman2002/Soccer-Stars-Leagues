import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld(null,23718);
// Keep the construction budget used by the original stadium experiment.
sample.teams.c0.cash=sample.teams.c0.opening=10233.931;
function market(fans=46000){
 const w=structuredClone(sample),t=w.teams.c0;
 t.fans9=fans;
 w.day=18;F.saleDay9(w);
 const games=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id);
 return {w,t,games};
}
const offer=(w,t,type,k='stand')=>G.estimate(w,t,G.buildingProposal(w,t,k,type));

test('een offerte telt gemiste verkoop, organisatie, zaalverhuur en vaste lasten elk eenmaal, zonder te boeken',()=>{
 const {w,t,games}=market(60000);
 const f=games[0];
 F.gameSales9(w,f,t,w.teams[f.a]);
 F.gameSales9(w,f,t,w.teams[f.a]);
 assert.equal(t.site37.markets.length,1);
 const old=structuredClone(t),p=G.buildingProposal(w,t,'stand','tier');
 const q=G.estimate(w,t,p);
 assert.ok(q.lost>0&&q.net>0);
 const venue=F.venueRate42(w,t,{seats:G.seats(t)+p.add,stand:q.next});
 assert.equal(q.venue42,F.round9(venue-F.venueRate42(w,t)));
 assert.ok(q.venue42>0);
 assert.ok(Math.abs(q.net-q.tickets-q.trade-q.sponsor-q.venue42+q.events+q.annual)<.003);
 assert.equal(q.years,Math.ceil((p.cost+q.lost)/q.net));
 assert.deepEqual(t,old);
 assert.ok(G.estimate(w,t,p,.65).net<q.net);
 assert.deepEqual(G.estimate(w,t,p),q);
 assert.deepEqual(t,old);
});
test('een extra vak verdient bij overcapaciteit geen geld, ook niet via de sponsor',()=>{
 const {w,t,games}=market(6000);
 for(const f of games)F.gameSales9(w,f,t,w.teams[f.a]);
 const q=offer(w,t,'section');
 assert.equal(q.extraFans,0);
 assert.equal(q.tickets,0);
 assert.equal(q.events,0);
 assert.ok(q.sponsor<=0&&q.net<0);
 assert.equal(q.years,null);
 t.commerce9.deal=0;
 assert.equal(offer(w,t,'upgrade','commerce').sponsor,0);
 t.commerce9.deal=680;t.commerce9.partner='geen';
 assert.equal(offer(w,t,'upgrade','commerce').sponsor,0);
});
test('horeca en comfort werken samen bij echte bezoekers en leveren geen dubbele kaarten op',()=>{
 const {w,t,games}=market(90000);
 const [f]=games;
 function receipts(stand,commerce){
  const copy=structuredClone(t),game={...f};
  Object.assign(copy.facilities,{stand:stand-1,commerce:commerce-1});
  F.gameSales9(w,game,copy,w.teams[f.a]);
  return game.sales9;
 }
 const aa=receipts(5,5),ab=receipts(5,9),ba=receipts(9,5),bb=receipts(9,9);
 assert.equal(aa.net,bb.net);
 assert.equal(aa.released,bb.released);
 assert.equal(ab.organisation,aa.organisation);
 assert.ok(bb.organisation<aa.organisation);
 assert.ok(bb.hospitality-ab.hospitality>ba.hospitality-aa.hospitality);
});
test('eerst verbeteren of eerst uitbreiden rekent dezelfde inrichting per zitplaats',()=>{
 const {w,t}=market();
 const p=G.buildingProposal(w,t,'stand','upgrade'),s=G.buildingProposal(w,t,'stand','section');
 const big=structuredClone(t),modern=structuredClone(t);
 big.site37.seats+=s.add;modern.facilities.stand++;
 const a=p.cost+G.buildingProposal(w,modern,'stand','section').cost;
 const b=s.cost+G.buildingProposal(w,big,'stand','upgrade').cost;
 assert.ok(Math.abs(a-b)<=1);
});
test('een klein loontekort vraagt geen verhuisoperatie als er een goedkoper alternatief is',()=>{
 const {w,t}=market();
 t.commerce9.remaining=0;
 t.cash=-1;t.ledger={income:1000};t.playerDue11=10;
 assert.ok(G.saleValue(w,t,'stand')>1000);
 G.restructure(w,t);
 assert.notEqual(t.lastSale?.kind,'stand');
 assert.equal(t.playerDue11,0);
 assert.ok(t.cash>=0);
});
test('exploitatie na een renovatie en stafwijziging telt pas mee vanaf oplevering',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=10;
 t.site37.medical.state=51;
 const p=G.buildingProposal(w,t,'medical','part');
 assert.ok(p.annualChange<0&&G.buildFacility(w,t,'medical','part'));
 const portion=1-D.portion11(w,t.construction.due);
 assert.equal(G.committed(w,t),F.round9(portion*p.annualChange));
 assert.equal(G.committed(w,t,true),p.annualChange);
 assert.ok(G.buildFacility(w,t,'academy','upgrade'));
 const before=F.budgetForecast(w,t).closing;
 const q=G.supportOffer(w,t,'academy',1);
 assert.ok(G.setSupport(w,t,'academy',1));
 assert.equal(F.round9(before-F.budgetForecast(w,t).closing),q.change);
});
test('publieksproef gebruikt maximaal veertien competitieduels en geen Europees succes',()=>{
 const {w,t,games}=market();
 const play=(f)=>F.gameSales9(w,f,t,w.teams[f.a]);
 play({...games[0],id:'e',type:'euro'});
 assert.equal(offer(w,t,'section').sample,0);
 for(let i=0;i<17;i++)play({...games[0],id:'l'+i});
 assert.equal(t.site37.markets.length,14);
 assert.equal(offer(w,t,'section').sample,14);
 w.year+=3;
 assert.equal(offer(w,t,'section').sample,0);
});
test('oplevering verhoogt de loonruimte niet door reeds verstreken maanden',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=18;
 assert.ok(G.buildFacility(w,t,'scouting','upgrade'));
 w.day=t.construction.due;
 const capacity=F.wagePlan10(w,t).capacity;
 const budget=F.budgetForecast(w,t).closing;
 G.completeBuildings(w);
 assert.equal(G.jobs(t).length,0);
 assert.equal(F.round9(F.wagePlan10(w,t).capacity-capacity),0);
 assert.equal(F.budgetForecast(w,t).closing,budget);
});
