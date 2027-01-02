import {engine} from './bundle.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_loans:L,world_finance:F}=await engine();
const {ui_accounts:A,world_finance:View}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',123);
const conflict=(a,b)=>({portfolio:{[a.id]:{pct:1},[b.id]:{pct:1}}});
function spend(w,t){
 const plan=F.commitment42(w,t);
 return {prudent:F.budgetForecast(w,t).prudent29,reserved:plan.reserved,short:F.shortTerm42(w,t),rows:plan.rows,
  schedule:F.paymentCalendar43(w,t,null,{},plan,165)};
}
for(const [security42,split42,mode] of [['full',false,'een volledig depot'],['paid',false,'een volledig voorschot'],
 ['part',true,'een half voorschot en een termijn'],['half',true,'een half depot en een termijn']]){
 test('Koop na huur met '+mode+' bij levering, eigendomsconflict en opheffen van het conflict',()=>{
  const w=structuredClone(sample),{c0:b,c1:s,c271:old}=w.teams,p=s.roster[7];
  b.cash=8766.396;
  p.contract=3;p.available20=w.year;b.roster.splice(4);
  p.sellOn={holder:s.id,club:old.id,price:0,percent:10};
  assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42,split42}));
  w.day=163;
  const {option,purchase42:{advance,deposit,later}}=p.loan;
  const claim=D.resaleShare(p,s.id,option),now=option-deposit-advance-later,net=F.round9(option-later-advance-claim);
  const parties=[b,s,old],balances=parties.map(t=>t.cash);
  const movement=u=>parties.map((t,i)=>F.round9(u.teams[t.id].cash-balances[i]));
  const view=t=>F.budgetForecast(w,t);
  assert.equal(view(old).proceeds,claim);
  assert.equal(view(s).proceeds,net);
  assert.equal(view(b).purchases,now);
  assert.equal(view(b).refund49,0);
  assert.equal(view(s).held49,Math.max(0,-net));
  if(net<0){
   const withPayment=spend(w,s),right=p.sellOn;
   assert.deepEqual(A.transferReceipts49(view(s)),[['Nog te betalen bij een overstap',net]]);
   delete p.sellOn;
   const withoutPayment=spend(w,s);
   assert.equal(F.round9(withPayment.prudent-withoutPayment.prudent),net);
   assert.equal(F.round9(withPayment.rows[0].cash-withoutPayment.rows[0].cash),net);
   p.sellOn=right;
  }
  const control=structuredClone(w);control.day=164;
  L.reviewLoanOptions(control);L.reviewLoanOptions(control);
  assert.deepEqual(movement(control),[now?-now:0,net,claim]);
  assert.equal(control.globe20.bills.filter(q=>q.name===p.name).length,Number(later>0));
  const buyer=spend(w,b),z=w.owner21;
  w.owner21=conflict(b,s);
  assert.equal(view(b).refund49,deposit+advance);
  assert.equal(view(b).purchases,0);
  assert.equal(view(s).proceeds,0);
  assert.equal(view(s).repay45,advance);
  assert.equal(view(old).proceeds,0);
  assert.equal(View.budgetForecast(w,b).refund49,deposit+advance);
  assert.deepEqual(A.transferReceipts49(view(b)),[['Terugbetaling als de overdracht vervalt',deposit+advance]]);
  assert.deepEqual(spend(w,b),buyer);
  assert.deepEqual(movement(w),[0,0,0]);
  w.owner21=z;
  assert.equal(view(old).proceeds,claim);
  assert.equal(view(s).proceeds,net);
  assert.equal(view(b).purchases,now);
  assert.equal(view(b).refund49,0);
  w.owner21=conflict(b,s);
  w.day=164;
  L.reviewLoanOptions(w);L.reviewLoanOptions(w);
  assert.deepEqual(movement(w),[deposit+advance,advance?-advance:0,0]);
  assert.equal(view(b).refund49,0);
  assert.equal(view(s).repay45,0);
  assert.equal(view(old).proceeds,0);
  assert.ok(s.roster.includes(p)&&!p.loan&&p.sellOn);
  assert.ok(!w.globe20.bills.some(q=>q.name===p.name));
 });
}
test('Het depot van een geblokkeerde terugkoop wordt hoogstens eenmaal terugbetaald. Het is geen doorverkoopwinst of vrije kas',()=>{
 const w=structuredClone(sample),{c0:b,c26:s}=w.teams;
 w.day=35;
 const p=s.roster.find(a=>a.id==='p1uheia2-0');
 const price=P.askingPrice(w,s,p,0,b),deal=D.aiDeal(w,b,p,s,price);
 p.sellOn={holder:s.id,club:b.id,price:price-5,percent:10};
 const paid=b.cash;
 assert.ok(M.schedule14(w,b,s,p,price,deal));
 const buyer=spend(w,b);
 w.owner21=conflict(b,s);
 const f=F.budgetForecast(w,b);
 assert.equal(f.refund49,price+deal.fee);
 assert.equal(f.resale49,0);
 assert.equal(f.proceeds,f.refund49);
 assert.equal(F.budgetForecast(w,s).proceeds,0);
 assert.deepEqual(spend(w,b),buyer);
 w.day=164;
 M.processForward14(w);M.processForward14(w);
 assert.equal(b.cash,paid);
 assert.equal(F.budgetForecast(w,b).refund49,0);
 assert.ok(s.roster.includes(p)&&p.sellOn);
});
