import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_abroad:B,world_deals:D,world_loans:L,world_finance:F}=await engine();
const sample=C.createWorld('c0',23901);

// The same registered professional and offer, with no change to his contract,
// coach, wages or expected game dates. Change who answers for PSV only.
function case341(controller){
 const w=structuredClone(sample);
 if(controller==='AI')w.club='c1';
 const buyer=controller==='extern'?B.employer42(w,'extENG'):w.teams.c0;
 const seller=B.employer42(w,'extESP'),p=seller.roster.find(x=>x.id==='p1s636f3-0');
 assert.equal(p?.name,'Carlos Gil');
 assert.equal(D.controls42(w,buyer),controller==='mens');
 assert.ok(L.canLend29(w,seller,p));
 const quote=B.quote42(w,seller,p,buyer,true,1);
 assert.equal(quote.reason,'');
 if(controller!=='extern')assert.ok(quote.ask>0);
 const bid={loan:true,share:1,fee:quote.ask};
 const balances=()=>[seller.cash,buyer.cash];
 const payroll=()=>[B.payroll42(w,seller),buyer.outside42?B.payroll42(w,buyer):F.playerCost11(w,buyer).payroll];
 const before=balances(),salary=payroll();
 function settle(due,expected){
  w.day=due;
  B.settle42(w);B.settle42(w);
  assert.equal(w.crossBids42?.some(o=>o.id===p.id)??false,false);
  assert.equal(seller.roster.includes(p),!expected);
  assert.equal(buyer.roster.includes(p),expected);
  assert.equal(!!p.loan,expected);
  const fees=expected?bid.fee:0;
  assert.deepEqual(balances(),[F.round9(before[0]+fees),F.round9(before[1]-fees)]);
  assert.equal((w.foreignFlows42||[]).filter(o=>o.id===p.id).length,Number(expected));
  assert.equal((seller.outgoing42||[]).filter(o=>o.id===p.id).length,Number(expected));
  if(!expected)assert.deepEqual(payroll(),salary);
 }
 return {w,seller,buyer,p,bid,settle};
}

for(const controller of ['mens','AI','extern']){
 test('Buitenlandse verhuurder · '+controller+' · geen huurvoorstel tijdens een korte blessure',()=>{
  const {w,seller,buyer,p,bid,settle}=case341(controller);
  p.injuredUntil=10;
  // Recovery precedes the first match. A promising forecast cannot replace
  // the eligibility check today, even at the previously quoted fee.
  assert.ok(L.pathway42(w,seller,buyer,p).minutesAway>0);
  assert.equal(L.canLend29(w,seller,p),false);
  assert.ok(B.check42(w,buyer,seller,p,bid).reason);
  assert.ok(B.submit42(w,buyer,seller,p,bid).reason);
  assert.equal(w.crossBids42?.length??0,0);
  settle(3,false);
 });
 test('Buitenlandse verhuurder · '+controller+' · blessure tussen aanvraag en besluit verhindert de huur',()=>{
  const {w,seller,buyer,p,bid,settle}=case341(controller);
  const {due,reason}=B.submit42(w,buyer,seller,p,bid);
  assert.equal(reason,'');
  assert.ok(due>w.day);
  w.day=due;
  p.injuredUntil=due+8;
  assert.ok(L.pathway42(w,seller,buyer,p).minutesAway>0);
  assert.equal(L.canLend29(w,seller,p),false);
  settle(due,false);
 });
 test('Buitenlandse verhuurder · '+controller+' · fit en hersteld op de beslisdag blijft mogelijk',()=>{
  for(const recovered of [false,true]){
   const {w,seller,buyer,p,bid,settle}=case341(controller);
   const {due,reason}=B.submit42(w,buyer,seller,p,bid);
   assert.equal(reason,'');
   assert.ok(due>w.day);
   if(recovered)p.injuredUntil=due;
   w.day=due;
   assert.ok(L.canLend29(w,seller,p));
   settle(due,true);
  }
 });
}
