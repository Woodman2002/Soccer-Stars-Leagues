import {oudeBeginstand} from './beginstand.mjs';
// Alle vier betaalroutes gebruiken de vaste koopsom van dezelfde prof.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_competitions:K,world_market:M,world_deals:D,world_incoming:I,
 world_recruitment:R,world_finance:F}=await engine();
const sample=oudeBeginstand(23901);

for(const route of ['inbox verkoper','bod manager','besluitdag AI','directe aankoop AI']){
 test('Termijnbetaling telt pas na de bankdag mee op beide rekeningen · '+route,()=>{
  const w=structuredClone(sample),buyer=w.teams.c0,seller=w.teams.c23;
  w.day=17;K.registration22(w);w.registered42=w.year;
  for(const p of buyer.roster){p.week17=.1;p.contract=2}
  buyer.roster[0].contract=1;
  w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
  w.day=21;buyer.cash=-200;seller.cash=-100;
  w.globe20.bills.push({year:w.year,day:22,to:'c1',from:buyer.id,amount:400});
  w.teams.c1.cash=10000;
  if(route==='inbox verkoper')w.club=seller.id;
  if(route.endsWith('AI'))w.unemployed20={year:w.year};
  const p=seller.roster.find(x=>x.id==='p13acfmv-5'),fee=46;
  const clubs=[buyer,seller],interest=()=>clubs.map(c=>F.charges10(w,c).overdraftAccrued);
  assert.deepEqual(interest(),[.047,.023]);
  let signing;
  if(route==='bod manager'){
   assert.ok(M.offer(w,seller.id,p.id,fee,3,0,undefined,undefined,{split:true,today14:true}));
   signing=w.offers[0].signing;
   M.settleOffers(w);
  }else{
   const deal=D.aiDeal(w,buyer,p,seller,fee/2,0,{split:true},fee,R.report9(w,buyer,p));
   assert.ok(deal?.options20?.split);
   signing=deal.fee;
   const best={seller,p,fee,deal};
   if(route==='inbox verkoper'){
    I.submit28(w,buyer,best);
    assert.equal(M.saleQuote(w,p.id)?.price,fee);
    assert.ok(M.sell(w,p.id));
   }else if(route==='besluitdag AI'){
    assert.ok(M.hold28(w,buyer,best,true));
    assert.equal(w.tenders28[0].due,w.day);
    M.resolve28(w,true);
   }else R.resolveBids42(w,[{buyer,choices:[best]}]);
  }
  assert.equal(w.moves,1);assert.ok(buyer.roster.includes(p)&&!seller.roster.includes(p));
  assert.deepEqual(clubs.map(c=>c.cash),[-223-signing,-77]);
  assert.deepEqual(w.globe20.bills.at(-1),{year:w.year+1,day:1,to:buyer.id,from:seller.id,amount:23,name:p.name});
  assert.deepEqual(interest(),[.047,.023]);
  assert.deepEqual(clubs.map(c=>c.bank10.negative),[200000,100000]);
  w.day++;
  for(const club of clubs){F.accrue10(w,club);F.accrue10(w,club)}
  assert.deepEqual(clubs.map(c=>c.bank10.negative),[423000+1000*signing,177000]);
 });
}
