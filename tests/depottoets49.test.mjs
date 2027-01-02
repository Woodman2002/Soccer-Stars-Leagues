import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_finance:F,world_licence:V}=await engine();
const sample=C.createWorld('c0',123);
function pending(){
 const w=structuredClone(sample),{c0:b,c26:s,c271:old}=w.teams;
 w.day=35;
 const p=s.roster.find(a=>a.id==='p1uheia2-0');
 const price=P.askingPrice(w,s,p,0,b),deal=D.aiDeal(w,b,p,s,price);
 p.sellOn={holder:s.id,club:old.id,price:price-5,percent:10};
 const paid=b.cash;
 assert.ok(M.schedule14(w,b,s,p,price,deal));
 return {w,b,s,p,old,price,deal,paid};
}
test('De verkoper en de vorige club tellen dezelfde uitvoerbare levering mee. Een gewijzigd depot of een dubbel belang sluit beide ontvangsten uit',()=>{
 const {w,b,s,old,price,paid,deal,p}=pending();
 const balance=[s.cash,old.cash];
 function review(valid){
  const net=valid?price-.5:0;
  assert.equal(F.budgetForecast(w,s).proceeds,net);
  assert.equal(F.budgetForecast(w,old).proceeds,valid?.5:0);
  assert.equal(V.securedSales44(w,s,163).secured44,0);
  assert.equal(V.securedSales44(w,s,164).secured44,net);
  assert.equal(V.report11(w,s).recovery43.secured44,net);
  // A share in a later sale is not an escrow deposit securing an earlier club's debt.
  assert.equal(V.securedSales44(w,old).secured44,0);
  assert.equal(b.cash,F.round9(paid-price-deal.fee));
  assert.deepEqual([s.cash,old.cash],balance);
  assert.equal(w.forward14.length,1);
 }
 review(true);
 b.deposits14[0].fee--;
 review(false);
 b.deposits14[0].fee++;
 review(true);
 const owner=w.owner21;
 w.owner21={portfolio:{[b.id]:{pct:1},[s.id]:{pct:1}}};
 review(false);
 w.owner21=owner;
 review(true);
 w.owner21={portfolio:{[b.id]:{pct:1},[s.id]:{pct:1}}};
 w.day=164;
 review(false);
 M.processForward14(w);M.processForward14(w);
 assert.equal(b.cash,paid);
 assert.equal(w.forward14.length,0);
 assert.ok(s.roster.includes(p)&&p.sellOn);
 assert.equal(b.deposits14,undefined);
 assert.deepEqual([s.cash,old.cash],balance);
});
test('Een verwachte winstdeling verruimt geen betaalvenster van de rechthebbende',()=>{
 const {w,old,p}=pending();
 function snapshot(){
  const b=F.budgetForecast(w,old);
  const plan=F.commitment42(w,old);
  return {balance:old.cash,prudent:b.prudent29,rows:plan.rows,pay:F.shortTerm42(w,old),
   agenda:F.paymentCalendar43(w,old,null,{},plan,164),secured:V.securedSales44(w,old)};
 }
 const before=snapshot();
 assert.equal(F.budgetForecast(w,old).proceeds,.5);
 delete p.sellOn;
 assert.equal(F.budgetForecast(w,old).proceeds,0);
 assert.deepEqual(snapshot(),before);
});
