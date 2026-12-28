import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_market:M,world_recruitment:R,world_prices:P,core_players:A}=await engine();
const sample=C.createWorld('c0',23901);
function fixture(day=19){
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c163;
 w.day=day;w.registered42=w.year;
 s.roster=s.roster.sort((a,b)=>A.overall(b)-A.overall(a)).slice(0,4);
 w.fixtures=w.fixtures.filter(f=>f.a!==s.id&&f.h!==s.id);
 Object.assign(s,{pending22:true,cash:-24.308,playerDue11:355.888});
 Object.assign(s.board20,{risk:.212,patience:.924,ambition:.65,finance:.682});
 for(const p of s.roster){
  p.contract=1;delete p.exit20;delete p.terms20;delete p.icon20;delete p.loan;delete p.available20;
 }
 const p=s.roster[0];
 const terms=()=>P.terms28(w,s,p,0,t);
 const acceptable=fee=>D.combinedSale42(w,s,p,new Map([[p.id,{buyer:t,best:{p,fee,deal:{}}}]]));
 return {w,s,t,p,terms,acceptable};
}
// Compare the same player and the same market information. Only the
// projected value of a replacement changes in this pair of quotations.
function coverage(w,s,p,t){
 const pos=P.position(w,s,p);
 const ask=value=>P.terms28(w,s,p,0,t,{...pos,cover:{...pos.cover,value}}).ask;
 return [ask(0),ask(pos.cover.value+1)];
}
function bid({w,s,p,t,terms}){
 const need=R.recruitmentNeed(t,R.view14(w,t)),report=R.report9(w,t,p);
 const limit=P.ceiling28(w,t,report,need.depth,need),ask=terms().ask;
 const first=P.openingFee42(w,t,p,s,report,need.depth,ask,limit).fee;
 const quote=P.acceptance28(w,s,p,t,{});
 const best=R.payment42(w,t,s,p,{first,ask,limit,split:false,alternate:false},({fee,now},review)=>{
  const deal=D.aiDeal(w,t,p,s,now,0,{},fee,report,review);
  return deal&&{seller:s,p,deal,fee,deferred:M.deferred14(w,s.id)};
 });
 return {ask,first,limit,quote,best};
}
test('V1 Zonder duel en zonder volgend recht telt de bezetting niet in de prijs. Reputatie en een afkoopprijs blijven afzonderlijk tellen',()=>{
 for(const day of [19,26,35]){
  const {w,s,t,p,terms}=fixture(day);
  assert.ok(D.noFieldRisk45(w,s,p));
  const [low,high]=coverage(w,s,p,t);
  assert.equal(low,high);
  const {floor,ask}=terms();
  assert.ok(floor>0&&floor<=ask);
  p.icon20=s.id;
  assert.ok(terms().floor>floor);
  p.exit20=floor-1;
  assert.equal(terms().ask,p.exit20);
  assert.equal(terms().floor,p.exit20);
 }
});
test('V2 Dezelfde werkgever behoudt de prijs van een echte volgende inschrijfplek, een verlengoptie en een resterend duel',()=>{
 for(const mode of ['recht','optie','duel','besluit']){
  const {w,s,t,p,terms}=fixture();
  const expired=terms().ask;
  if(mode==='recht')p.contract=2;
  if(mode==='optie')p.terms20={extend:true};
  if(mode==='duel')w.fixtures.push({day:20,type:'league',h:s.id,a:t.id});
  if(mode==='besluit'){w.day=16;delete w.registered42;}
  assert.ok(!D.noFieldRisk45(w,s,p));
  const [low,high]=coverage(w,s,p,t);
  assert.ok(high>low);
  assert.ok(terms().ask>expired);
  if(mode==='recht')assert.deepEqual(R.entryGroup43(w,s,1).map(q=>q.id),[p.id]);
 }
});
test('V3 De koper kan lager openen. Na het tegenbod beslissen werknemer en begroting, ook op de dag van een uitgestelde overdracht',()=>{
 for(const day of [19,26,35])for(const ai of [false,true]){
  const f=fixture(day),{w,s,t,p}=f;
  w.unemployed20=ai;
  const {ask,first,limit,quote,best}=bid(f);
  assert.ok(first>0&&first<quote.min&&quote.min<=ask&&ask<=limit);
  assert.ok(best?.deal.willing&&best.fee===ask);
  const old=t.cash,before=s.cash,overdue=s.playerDue11;
  let premium;
  if(ai){
   premium=best.deal.fee;
   R.resolveBids42(w,[{buyer:t,choices:[best]}]);
  }else{
   assert.ok(M.offer(w,s.id,p.id,ask,3,0,undefined,undefined,{today14:true}));
   premium=w.offers[0].signing;
   M.settleOffers(w);
  }
  assert.equal(Math.round((old-t.cash)*1000),1000*(ask+premium));
  assert.equal(t.roster.includes(p),day<=26);
  assert.equal(s.roster.includes(p),day>26);
  if(day<=26){
   assert.equal(s.playerDue11,0);
   assert.equal(Math.round((s.cash-before+overdue)*1000),1000*ask);
  }else{
   const x=M.agreement14(w,p);
   assert.equal(x.fee,ask);assert.equal(x.start,164);
   assert.equal(s.cash,before);assert.equal(s.playerDue11,overdue);
   assert.equal(D.canRelease11(w,s,p),false);
   assert.equal(M.offer(w,s.id,p.id,ask),false);
  }
 }
});
test('V4 Een bod op een aflopend contract is nog geen recht. Met een extra contractjaar vóór de beslissing wordt de eerdere verkoopruimte opnieuw beoordeeld',()=>{
 for(const day of [19,26,35]){
  const f=fixture(day),{w,s,t,p,terms,acceptable}=f;
  const {ask,first}=bid(f);
  const cash=t.cash,old=s.cash;
  assert.ok(acceptable(ask));
  assert.ok(M.offer(w,s.id,p.id,ask,3,0,undefined,undefined,{today14:true}));
  assert.ok(!M.agreement14(w,p));
  // Control the remaining term without changing the open offer.
  p.contract=2;
  assert.ok(terms().floor>ask);
  assert.ok(!acceptable(first)&&!acceptable(ask)&&!acceptable(terms().ask));
  assert.ok(P.closed17(w,s,p,t));
  M.settleOffers(w);
  assert.ok(!M.agreement14(w,p)&&s.roster.includes(p)&&!t.roster.includes(p));
  assert.equal(s.cash,old);assert.equal(t.cash,cash);
  p.exit20=ask;
  assert.ok(acceptable(ask)&&!P.closed17(w,s,p,t));
 }
});
test('V5 De prijs van een inactieve club is niet vrij. Een laag bod krijgt een tegenvraag, ontbrekende dekking houdt een eerder passende aankoop tegen',()=>{
 for(const day of [19,26,35])for(const mode of ['laag','kas']){
  const f=fixture(day),{w,s,t,p}=f;
  const {first,ask}=bid(f),before=s.cash;
  assert.ok(M.offer(w,s.id,p.id,mode==='laag'?first:ask,3,0,undefined,undefined,{today14:true}));
  const proposal=w.offers[0];
  if(mode==='kas')t.cash=0;
  const cash=t.cash;
  M.settleOffers(w);
  if(mode==='laag'){
   assert.equal(proposal.state,'counter');
   assert.equal(proposal.ask,ask);
  }else assert.equal(proposal.state,'done');
  assert.ok(!M.agreement14(w,p)&&s.roster.includes(p)&&!t.roster.includes(p));
  assert.equal(s.cash,before);assert.equal(t.cash,cash);
 }
});
test('V6 De werkgever buiten de acht landen kan dezelfde vraagprijs en het loon betalen. Een tekort of volgend sportief recht verandert de uitkomst',()=>{
 const {w,s,p,terms}=fixture(),buyer=B.employer42(w,'extMAR');
 const personal=B.contract42(w,buyer,s,p,3);
 assert.ok(personal.willing);
 const {ask,min}=P.acceptance28(w,s,p,buyer,{});
 const offer={fee:ask,weekly:personal.weekly,years:personal.years,role:personal.role,sign:personal.fee};
 const check=(fee=ask)=>B.check42(w,buyer,s,p,{...offer,fee});
 assert.ok(min>0&&min<=ask&&ask<buyer.cash);
 assert.equal(terms().ask,ask);
 assert.equal(check().deal?.weekly,personal.weekly);
 assert.ok(!check(min-1).deal);
 const old=buyer.cash;
 buyer.cash=ask+personal.fee-.001;
 assert.match(check().reason,/onvoldoende ruimte/);
 buyer.cash=old;p.contract=2;
 assert.match(check().reason,/houdt de speler/);
 assert.equal(s.roster.includes(p),true);
 assert.equal(buyer.roster.includes(p),false);
});

test('V7 Na de eerste afrekening blijft een tweede gesprek bereikbaar, ook voor een niet aangeboden aflopend contract',()=>{
 for(const day of [19,26]){
  const {w,s,t,p,terms}=fixture(day);
  const [,listed,other]=s.roster;
  listed.available20=w.year;listed.mood17.request='Transfer';
  assert.ok(D.recoverySale11(w,s)&&M.offer(w,s.id,p.id,terms().ask,3,0,undefined,undefined,{today14:true}));
  M.settleOffers(w);
  assert.ok(t.roster.includes(p)&&s.cash>0&&s.playerDue11===0);
  assert.equal(D.recoverySale11(w,s),false);
  assert.ok(P.position(w,s,listed).listed);
  assert.equal(P.position(w,s,other).listed,false);
  const before=s.cash;
  for(const candidate of s.roster){
   assert.equal(P.clause28(candidate),Infinity);
   assert.ok(D.noFieldRisk45(w,s,candidate));
   assert.ok(D.combinedSale42(w,s,candidate));
   assert.ok(D.sellerOpen11(w,s,candidate,t));
   assert.equal(P.closed17(w,s,candidate,t),false);
  }
  const price=P.askingPrice(w,s,other,0,t);
  assert.ok(price>0&&M.offer(w,s.id,other.id,price,3,0,undefined,undefined,{today14:true}));
  assert.equal(s.cash,before);
  assert.ok(s.roster.includes(other)&&!M.agreement14(w,other));
  assert.equal(w.offers[0].id,other.id);
  assert.equal(w.offers[0].bid,price);
 }
});
