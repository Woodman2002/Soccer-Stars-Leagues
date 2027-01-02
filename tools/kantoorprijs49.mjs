// Kleine H-A07-vergelijking. Laat twee kantoren exact dezelfde onderhandeling
// van een derde club volgen. Verzend steeds één afzonderlijk, te laag bod.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_prices:P}=await engine();
const seed=Number(process.argv[2]);
assert.ok(Number.isSafeInteger(seed));
const w=C.createWorld('c0',seed);
w.day=1;
const {c0:me,c1:buyer,c95:owner}=w.teams;
owner.owner20='Consortium';
const amount=D.shareQuote22(w,owner,51).ask;
D.payPrivate21(w,amount+100,'Loopbaan',me.id);
D.tradeOwner21(w,owner,51,amount);
const desk=D.office42(w,owner);
assert.ok(desk);
const result={seed,offers:0,office:0,sameOffice:0,listing:0};
for(let i=2;i<20;i++){
 const seller=w.teams['c'+i];
 for(const p of seller.roster){
  function quote(view){
   const {ask,listed,replace}=P.terms28(view,seller,p,0,buyer);
   return {ask,listed,replace};
  }
  const first=quote(w);
  if(!M.offer(w,seller.id,p.id,0,3,0,undefined,.001))continue;
  const a=quote(w),b=quote(desk);
  assert.equal(w.offers.length,1);
  assert.equal(desk.offers.length,0);
  assert.equal(D.agent28(w,buyer,p).offers,0);
  result.offers++;
  const changed=(a,b)=>a.ask!==b.ask||a.listed!==b.listed||a.replace!==b.replace;
  if(changed(a,b))result.office++;
  if(changed(a,first))result.sameOffice++;
  if(first.listed!==a.listed||a.listed!==b.listed)result.listing++;
  if(changed(a,b)||changed(a,first))console.log(seller.name,p.name,p.id,first,a,b);
  // Zelfde intrekking als op het scherm. Geen besluit, transfer of betaling.
  M.logBid(w,w.offers[0],'Ingetrokken');w.offers.splice(0,1);
 }
}
console.log(result);
assert.ok(result.offers>0);
assert.deepEqual([result.office,result.sameOffice,result.listing],[0,0,0]);
