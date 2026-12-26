import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
function deficit(id='c271',cash=-109.594){
 const w=structuredClone(sample),t=w.teams[id];
 t.cash=cash;
 return {w,t};
}
test('Eén tribunevak behoudt comfort, verlaagt boekwaarde en lasten en betaalt de echte loonachterstand',()=>{
 const {w,t}=deficit('c237',-1);
 w.day=20;t.playerDue11=10;
 const old=structuredClone(t),equity=F.balance9(w,t).equity,base=F.settlement(w,t);
 const p=G.standSale42(w,t,500);
 assert.ok(p.sale>11&&p.sale<p.book&&p.saving>0);
 assert.deepEqual(t,old);
 assert.ok(G.emergencySale(w,t,'stand',p.remove));
 assert.equal(t.cash,p.closing);assert.equal(t.playerDue11,0);assert.equal(t.flows.playerPaid11,10);
 assert.equal(t.flows.liquidation,p.sale);
 assert.equal(G.seats(t),G.seats(old)-500);
 assert.equal(G.level(t,'stand'),G.level(old,'stand'));assert.equal(t.site37.moved,undefined);
 assert.equal(G.state(t,'stand'),G.state(old,'stand'));
 assert.equal(t.site37.stand.age,old.site37.stand.age);
 assert.equal(F.round9(equity-F.balance9(w,t).equity),F.round9(p.book-p.sale));
 assert.equal(F.round9(base.maintenance-F.settlement(w,t).maintenance),F.round9((1-D.portion11(w))*p.saving));
 assert.deepEqual(t.site37.history.at(-1).slice(1),['stand','sale',G.level(t,'stand'),p.sale,G.seats(t),G.seats(old)]);
 assert.equal(G.emergencySale(w,t,'stand',500),false);
});
test('Een volle tribune, seizoenkaarten en lopende bouw beschermen de plaatsen ook bij een oud bod',()=>{
 const {w,t}=deficit();
 const q=G.standSale42(w,t);
 assert.ok(q&&q.remove<q.max);
 for(const n of [42,-500,499,Infinity,NaN,q.max+500])assert.equal(G.emergencySale(w,t,'stand',n),false);
 assert.equal(G.emergencySale(w,t,'medical',500),false);
 t.cash=10000;
 assert.ok(G.buildFacility(w,t,'stand','section'));
 t.cash=-1;assert.equal(G.emergencySale(w,t,'stand',500),false);
 const ctx=deficit('c0',-1000),u=ctx.t;
 u.fans9=150000;assert.equal(G.standSale42(ctx.w,u),null);
 u.fans9=5000;ctx.w.day=18;F.saleDay9(ctx.w);
 assert.ok(G.standSale42(ctx.w,u));
 u.commerce9.members=G.seats(u)-750;
 assert.equal(G.saleValue(ctx.w,u,'stand'),0);
 assert.equal(G.emergencySale(ctx.w,u,'stand'),false);
 assert.equal(G.standSale42(ctx.w,u).max,500);
 assert.equal(G.emergencySale(ctx.w,u,'stand',1000),false);
 assert.equal(G.emergencySale(ctx.w,u,'stand',500),true);
 assert.equal(G.seats(u)-u.commerce9.members,250);
 assert.equal(G.standSale42(ctx.w,u),null);
});
test('Herhaald opdelen levert samen hoogstens de volledige verkoopwaarde op en geen gratis herbouw',()=>{
 const {w,t}=deficit('c271',-100000);
 const prior=G.saleValue(w,t,'stand');
 let receipts=0;
 for(let i=0;i<8;i++){
  const q=G.standSale42(w,t,500);
  assert.ok(G.emergencySale(w,t,'stand',q.remove));
  receipts+=q.sale;
  assert.ok(receipts+G.saleValue(w,t,'stand')<=prior);
  assert.ok(G.buildingProposal(w,t,'stand','section').cost>q.sale);
  assert.ok(t.site37.stand.base>=4);
 }
 assert.equal(t.flows.liquidation,receipts);
 assert.ok(G.emergencySale(w,t,'stand'));
 assert.ok(t.flows.liquidation<=prior);assert.equal(G.seats(t),3000);
 assert.equal(G.standSale42(w,t),null);
});
test('Bij een klein tekort overweegt de club komende betalingen en kiest ze zelf een kleinere verkoop',()=>{
 const {w,t}=deficit();
 w.day=20;t.playerDue11=4.951;t.ledger={income:56};
 const q=G.standSale42(w,t),whole=G.saleTerms11(w,t,'stand');
 assert.ok(q.sale>=F.shortTerm42(w,t).total-t.cash&&q.sale<whole.sale);
 G.restructure(w,t);
 assert.equal(t.lastSale.price,q.sale);
 assert.equal(t.playerDue11,0);
 assert.equal(G.seats(t),28500-q.remove);
 assert.ok(!t.site37.moved);
 const {w:local,t:less}=deficit('c271',-101);
 local.day=20;less.playerDue11=4.951;
 const earlier=G.standSale42(local,less);
 less.playerDue11+=300;
 assert.ok(G.standSale42(local,less).remove>earlier.remove);
});
