import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F,world_licence:L,world_deals:D,world_competitions:K}=await engine();
const sample=C.createWorld(null,23901);
function case42(id='c271',amount=120){
 const w=structuredClone(sample),t=w.teams[id];
 t.cash=-amount;w.day=7;
 t.playerDue11=5;
 return {w,t};
}
test('Nog vóór de inschrijving mag het bestuur een tekort opvangen en lonen betalen. De spelers komen niet vanzelf',()=>{
 const {w,t}=case42('c16');
 t.roster.splice(4);
 assert.equal(K.registrationGap42(w,t),1);
 const before=t.cash,old=L.report11(w,t);
 assert.ok(old.deficit>0&&old.uncovered>0);
 L.distress22(w);
 assert.ok(t.flows.liquidation>0);
 assert.ok(!t.site37.moved);
 assert.equal(t.cash,F.round9(before+t.flows.liquidation-5));
 assert.equal(t.playerDue11,0);
 assert.equal(K.registrationGap42(w,t),1);
 assert.equal(t.roster.length,4);
 assert.equal(t.watch11?.shortfall||0,L.report11(w,t).shortfall);
});
test('Een tijdelijk tekort, een eigenaar of een tweede beoordeling op dezelfde dag geeft geen automatische verkoop',()=>{
 const {w,t}=case42('c271',3000);
 const a=L.report11(w,t);
 t.policy21={};
 assert.equal(G.earlyReview42(w,t,a),false);
 delete t.policy21;
 assert.equal(G.earlyReview42(w,t,{...a,uncovered:0}),false);
 assert.equal(G.earlyReview42(w,t,{...a,deficit:0}),false);
 w.day=14;
 assert.equal(G.earlyReview42(w,t,a),false);
 w.day=7;
 assert.equal(t.flows.liquidation,undefined);
 assert.ok(G.earlyReview42(w,t,a));
 const cash=t.cash;
 assert.ok(cash<0);
 assert.equal(G.earlyReview42(w,t,L.report11(w,t)),false);
 assert.equal(t.cash,cash);
});
test('Een dreigend licentieprobleem kan de afweging veranderen en een aankondiging levert geen geld op',()=>{
 const {w,t}=case42();
 w.day=14;
 const cash=t.cash;
 assert.equal(G.earlyReview42(w,t,L.report11(w,t)),false);
 t.roster.splice(4);
 assert.equal(t.cash,cash);
 assert.ok(G.earlyReview42(w,t,L.report11(w,t)));
 assert.ok(t.flows.liquidation>0);
});
test('Vanaf dag nul kijkt een bestuur met tekort al naar verkoop, ook met een volledige selectie',()=>{
 const {w,t}=case42('c170',400);
 w.day=0;t.playerDue11=0;
 const cash=t.cash;
 D.planWindow20(w);
 assert.ok(t.roster.some(p=>p.available20===w.year));
 assert.equal(t.cash,cash);
 assert.equal(t.roster.length,9);
 assert.equal(t.flows.sales,undefined);
});
test('De aanstaande kaartverkoop kan een bestuur tijd geven, er wordt geen toekomstige euro geboekt',()=>{
 const {w,t}=case42('c0',380);
 const cash=t.cash,assets=G.seats(t);
 const a={...L.report11(w,t),deficit:410,uncovered:385};
 assert.ok(F.preview9(w,t).money>a.uncovered);
 assert.equal(G.earlyReview42(w,t,a),false);
 assert.equal(t.cash,cash);
 assert.equal(G.seats(t),assets);
 assert.equal(t.flows.liquidation,undefined);
});
