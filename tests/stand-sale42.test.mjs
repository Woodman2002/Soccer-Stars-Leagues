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
test('Noodverkoop rekent alleen de werkelijke daling van exploitatiekosten na bondsdiensten mee',()=>{
 for(const id of ['c0','c32']){
  const {w,t}=deficit(id,-1);
  const before=F.settlement(w,t,undefined,1,true);
  const gross=Math.round(G.seats(t)*.0007)-Math.round(3000*.0007);
  const original=structuredClone(t),quote=G.saleTerms11(w,t,'stand');
  assert.deepEqual(t,original);
  assert.ok(G.emergencySale(w,t,'stand'));
  const after=F.settlement(w,t,undefined,1,true);
  assert.equal(quote.operations42,F.round9(before.operating-after.operating));
  assert.equal(quote.operations42,F.round9(gross-before.relief42+after.relief42));
  if(id==='c32')assert.ok(quote.operations42>0&&quote.operations42<gross);
  else assert.equal(quote.operations42,gross);
 }
});
test('Volledige noodverkoop betaalt loon, boekt het verlies en rekent vanaf de verhuisdag het gebruik van het sportpark',()=>{
 const {w,t}=deficit('c237',-1);
 w.day=20;t.playerDue11=10;
 const old=structuredClone(t),equity=F.balance9(w,t).equity,base=F.settlement(w,t);
 const p=G.saleTerms11(w,t,'stand');
 assert.ok(p.sale>11&&p.sale<old.site37.stand.book&&p.saving<0&&p.rent42>p.annual);
 assert.equal(p.paid,10);assert.equal(p.remaining,0);
 assert.deepEqual(t,old);
 assert.ok(G.emergencySale(w,t,'stand'));
 assert.equal(t.cash,p.closing);assert.equal(t.playerDue11,0);assert.equal(t.flows.playerPaid11,10);
 assert.equal(t.flows.liquidation,p.sale);
 assert.equal(G.seats(t),3000);assert.equal(G.level(t,'stand'),1);assert.equal(t.site37.moved,true);
 assert.equal(G.state(t,'stand'),88);assert.equal(t.site37.stand.book,0);assert.equal(t.site37.stand.base,4);
 assert.equal(F.round9(equity-F.balance9(w,t).equity),F.round9(old.site37.stand.book-p.sale));
 assert.equal(F.round9(base.maintenance-F.settlement(w,t).maintenance),F.round9((1-D.portion11(w))*p.saving));
 assert.deepEqual(t.site37.history.at(-1).slice(1),['stand','sale',1,p.sale,3000,G.seats(old)]);
});
test('Een oude deelverkoop of vrijwillige opdracht mag ook in nood nooit het stadion verkopen',()=>{
 const {w,t}=deficit();
 assert.ok(G.saleTerms11(w,t,'stand'));
 const old=structuredClone(t);
 for(const n of [42,-500,499,500,1000,Infinity,NaN,G.seats(t)-3000,G.seats(t)]){
  assert.equal(G.emergencySale(w,t,'stand',n),false);
  assert.equal(G.emergencySale(w,t,'stand',n,true),false);
 }
 assert.equal(G.emergencySale(w,t,'stand',0,true),false);
 assert.equal(G.emergencySale(w,t,'medical',500),false);
 assert.deepEqual(t,old);
 assert.ok(G.emergencySale(w,t,'stand',0,false));
});
test('Een offerte vervalt bij nieuwbouw of te veel verkochte seizoenkaarten',()=>{
 const {w,t}=deficit();
 assert.ok(G.saleTerms11(w,t,'stand'));
 t.cash=10000;
 assert.ok(G.buildFacility(w,t,'stand','section'));
 t.cash=-1;
 assert.equal(G.saleTerms11(w,t,'stand'),null);
 assert.equal(G.emergencySale(w,t,'stand'),false);
 assert.equal(t.construction.kind,'stand');
 const ctx=deficit('c0',-1000),u=ctx.t;
 ctx.w.day=18;F.saleDay9(ctx.w);
 assert.ok(u.commerce9.remaining>0&&!u.commerce9.closed);
 u.cash=-1000;u.commerce9.members=3000;
 assert.ok(G.saleTerms11(ctx.w,u,'stand'));
 for(const members of [3001,G.seats(u)-750,G.seats(u)]){
  u.commerce9.members=members;
  const before=structuredClone(u);
  assert.equal(G.saleValue(ctx.w,u,'stand'),0);
  assert.equal(G.saleTerms11(ctx.w,u,'stand'),null);
  assert.equal(G.emergencySale(ctx.w,u,'stand'),false);
  assert.equal(G.emergencySale(ctx.w,u,'stand',500),false);
  assert.deepEqual(u,before);
 }
 u.commerce9.members=3000;
 assert.ok(G.emergencySale(ctx.w,u,'stand'));
 assert.equal(G.seats(u),u.commerce9.members);
});
test('Een verhuizing maakt geen nieuwe plaatsen of tweede opbrengst, ook na opnieuw laden bij blijvend tekort',()=>{
 for(const id of ['c24','c237','c268','c271']){
  const {w,t}=deficit(id,-100000);
  const old=G.seats(t),level=G.level(t,'stand'),p=G.saleTerms11(w,t,'stand');
  assert.ok(old>3000||level>1);assert.ok(p.sale>0);
  assert.ok(G.emergencySale(w,t,'stand'));
  const saved=JSON.parse(JSON.stringify(t));w.teams[id]=saved;
  assert.ok(saved.cash<0);
  assert.equal(G.seats(saved),Math.min(3000,old));assert.equal(G.level(saved,'stand'),1);
  assert.equal(G.saleValue(w,saved,'stand'),0);
  assert.equal(G.saleTerms11(w,saved,'stand'),null);
  const before=structuredClone(saved);
  assert.equal(G.emergencySale(w,saved,'stand'),false);
  assert.equal(saved.flows.liquidation,p.sale);
  assert.deepEqual(saved,before);
 }
});
test('De herbouwraming komt overeen met echt betaalde en opgeleverde bouwstappen',()=>{
 // Exercise a small upgraded stand, capacity only, both, and maximum comfort.
 for(const id of ['c268','c24','c271','c103']){
  const {w,t}=deficit(id,-1);
  const cap=G.seats(t),level=G.level(t,'stand'),p=G.saleTerms11(w,t,'stand');
  const r=p.rebuild42;
  assert.equal(r.seats,cap);assert.equal(r.level,level);
  assert.ok(r.days>0&&r.cost>p.sale);
  assert.ok(G.emergencySale(w,t,'stand'));
  // An unrelated source funds the work. The deposit and actual delivery
  // dates in the live building queue are independent of the sale estimate.
  const cash=t.cash=1000000;
  let days=0,steps=0;
  while(G.seats(t)<cap||G.level(t,'stand')<level){
   assert.ok(++steps<=50);
   if(w.day>=172){w.year++;w.day=0}
   const tier=G.expansions(t).tier;
   const kind=G.seats(t)>=cap?'upgrade':tier&&G.seats(t)+tier.add<=cap?'tier':'section';
   const before=[G.level(t,'stand'),G.seats(t)];
   assert.ok(G.buildFacility(w,t,'stand',kind),id+' '+kind);
   const b=t.construction;
   assert.ok(b.cost>0&&b.finish>b.start);
   assert.deepEqual([G.level(t,'stand'),G.seats(t)],before);
   days+=b.finish-b.start;
   while(b.due>172&&t.construction){
    const due=b.due;
    w.year++;w.day=0;G.completeBuildings(w);
    assert.ok(b.due<due);
   }
   if(t.construction){w.day=b.due;G.completeBuildings(w)}
   assert.ok(!t.construction);
   assert.deepEqual([G.level(t,'stand'),G.seats(t)],[b.level,before[1]+b.add]);
  }
  assert.equal(G.level(t,'stand'),level);assert.ok(G.seats(t)>=cap);
  assert.equal(G.seats(t),r.capacity);
  assert.equal(cash-t.cash,r.cost);
  assert.equal(t.flows.projects,r.cost);assert.equal(days,r.days);
  assert.ok(t.flows.projects>t.flows.liquidation);
 }
});
test('Bij alle verkoopbare startstadions ligt de raming boven de opbrengst en kost herstel tijd',()=>{
 const {w}=deficit();let checked=0;
 for(const t of Object.values(w.teams)){
  t.cash=-1;
  const p=G.saleTerms11(w,t,'stand');
  if(G.level(t,'stand')===1&&G.seats(t)<=3000){
   assert.equal(G.saleValue(w,t,'stand'),0);assert.equal(p,null);continue;
  }
  assert.ok(p.sale>0&&p.sale<t.site37.stand.book,t.id);
  const r=p.rebuild42;
  assert.ok(r.cost>p.sale&&r.days>0,t.id);
  assert.equal(r.level,G.level(t,'stand'));assert.equal(r.seats,G.seats(t));
  checked++;
 }
 assert.equal(checked,Object.keys(w.teams).length-1);
});
test('Een bestuur dat alleen met het stadion de achterstand kan dekken verhuist in één keer',()=>{
 const {w,t}=deficit();
 w.day=20;t.playerDue11=4.951;t.ledger={income:56};
 const q=G.saleTerms11(w,t,'stand');
 assert.ok(q.sale>=F.shortTerm42(w,t).total-t.cash);
 for(const k of Object.keys(G.buildings))if(k!=='stand')assert.ok(G.saleValue(w,t,k)<t.playerDue11-t.cash);
 G.restructure(w,t);
 assert.equal(t.lastSale.kind,'stand');assert.equal(t.lastSale.price,q.sale);
 assert.equal(t.playerDue11,0);assert.equal(t.cash,q.closing);
 assert.equal(G.seats(t),3000);assert.equal(G.level(t,'stand'),1);assert.ok(t.site37.moved);
});
