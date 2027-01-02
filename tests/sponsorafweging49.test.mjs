import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine,observeFinance} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D}=await engine(undefined,undefined,observeFinance('autoSponsor42'));
const source=C.createWorld('c0',23901);
function sample(basis={},board={}){
 const w=structuredClone(source),t=w.teams.c230;
 w.year=4;w.day=18;t.division=4;
 t.crowds9=[[2,0,23733,28000,7],[3,0,26211,30000,8]];
 t.cash=-26.137;t.playerDue11=47.026;t.salaryDue22=1.25;
 Object.assign(t.board20,{risk:.411,finance:.447,negotiation:.19,business:.302},board);
 t.sponsor42={year:4,asked:{},open:true,basis:{offer:4,ceiling:0,business:.302,skill:.19,fill:.861103448275862,games:0,...basis}};
 return {w,t};
}
function run(w,t){
 const [cash,player,coach]=[t.cash,t.playerDue11,t.salaryDue22];
 F.autoSponsor42(w,t);
 assert.deepEqual([t.cash,t.playerDue11,t.salaryDue22],[cash,player,coach]);
 assert.ok(!t.flows?.sponsor20);
 const end=structuredClone(t.sponsor42);
 F.autoSponsor42(w,t);assert.deepEqual(t.sponsor42,end);
 return end;
}
test('Virton · een afgeronde opslag die niets kan opleveren rechtvaardigt geen ingetrokken aanbod',()=>{
 const {w,t}=sample(),offers=F.sponsors42(w,t);
 assert.deepEqual(offers.map(x=>[x.name,x.guarantee,x.expected]),[
  ['Werf Krediet',4,4],['Plein Sport',2.16,4.296],['Aero Reizen',4,4]]);
 assert.ok(offers.every(x=>F.sponsorAmount42(x.price*1.01)===x.price));
 const a=run(w,t);
 assert.deepEqual(a.asked,{});
 assert.equal(a.signed.deal,4);assert.equal(a.signed.partner,'vast');
});
test('Na ingetrokken voorstellen weegt het bestuur de laatste garantie tegen een echte opslag',()=>{
 const basis={offer:150,ceiling:1,skill:.9,business:.85};
 const cautious=sample(basis,{risk:.4,finance:.9,negotiation:.9,business:.85});
 const bold=sample(basis,{risk:.99,finance:.01,negotiation:.9,business:.85});
 assert.deepEqual(F.sponsors42(cautious.w,cautious.t),F.sponsors42(bold.w,bold.t));
 const a=run(cautious.w,cautious.t),b=run(bold.w,bold.t);
 assert.equal(Object.keys(a.asked).length,2);
 assert.ok(a.signed&&a.asked[a.signed.id]==null);
 assert.equal(Object.keys(b.asked).length,3);assert.ok(!b.signed);
});
test('Een al ingetrokken voorstel krijgt geen tweede kans en een bestaande handtekening verandert niets',()=>{
 const {w,t}=sample({offer:150,ceiling:1});
 t.sponsor42.asked={0:100,1:100,2:100};
 assert.equal(F.sponsors42(w,t).filter(x=>x.reply!=null).length,0);
 assert.ok(!run(w,t).signed);
 const signed={id:1,day:17,deal:6,partner:'publiek',variable:0,name:'Plein Sport'};
 t.sponsor42={year:w.year,asked:{},signed};
 assert.deepEqual(run(w,t).signed,signed);
});
test('Famalicão · dezelfde offertes, andere openstaande lonen, op de betaaldag telt alleen het getekende minimum',()=>{
 function deal(pressure){
  const w=structuredClone(source),t=w.teams.c242;
  w.day=18;t.crowds9=[[0,0,35000,35000,1]];
  t.cash=pressure?-983.808:1000;t.playerDue11=pressure?192.765:0;t.salaryDue22=pressure?10.769:0;
  Object.assign(t.board20,{risk:.913,finance:.133,negotiation:.284,business:.798});
  t.sponsor42={year:1,open:true,asked:{},basis:{offer:402,ceiling:7,business:.798,skill:.284,fill:1,games:0}};
  const offers=F.sponsors42(w,t);
  const a=run(w,t),signed=a.signed;
  assert.ok(signed);
  const base=F.guaranteedSponsor11(w,t);
  const cash=t.cash;
  t.commerce9={...signed,year:1,total:35000,seats:35000};
  F.settleSponsor11(w,t,.5);
  assert.equal(t.flows.sponsor20,base/2);
  assert.equal(t.cash,F.round9(cash+base/2));
  F.settleSponsor11(w,t,.5);
  assert.equal(t.cash,F.round9(cash+base/2));
  F.settleSponsor11(w,t,1,true);
  const end=t.cash;
  F.settleSponsor11(w,t,1,true);
  assert.equal(t.cash,end);
  return {offers,name:signed.name,base,real:t.flows.sponsor20};
 }
 const spare=deal(false),late=deal(true);
 assert.deepEqual(spare.offers,late.offers);
 assert.deepEqual([spare.name,spare.base,spare.real],['Gras Sport',233.28,501.12]);
 assert.deepEqual([late.name,late.base,late.real],['Werf Krediet',398,398]);
});
test('Een verwachte publieksbonus blijft onzeker bij een vastgehouden of eerder uitonderhandeld tweede aanbod',()=>{
 for(const owner of [false,true]){
  const w=structuredClone(source),t=w.teams.c0;
  if(owner){
   D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
   D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
   assert.ok(F.human9(w,t));
  }
  t.crowds9=[[0,0,35000,35000,1]];
  t.cash=0;t.playerDue11=402;
  Object.assign(t.board20,{risk:.6,finance:.15,negotiation:.2,business:.95});
  t.sponsor42={year:1,open:true,asked:{2:100},basis:{offer:551,ceiling:8,business:.798,skill:.284,fill:1,games:0}};
  if(owner){
   F.sponsorAction42(w,t,'ask',1,1);
   F.sponsorAction42(w,t,'delegate',t.id);
   assert.equal(t.sponsor42.asked[1],1);
  }else{
   F.sponsorAdvice49(w,t,1);
   assert.equal(t.sponsor42.advice49,1);
  }
  const [fixed,crowd,last]=F.sponsors42(w,t);
  assert.equal(last.reply,null);
  assert.ok(crowd.guarantee<t.playerDue11&&fixed.guarantee>t.playerDue11&&crowd.expected>fixed.expected);
  w.day=18;
  const closed=run(w,t);
  assert.equal(closed.asked[0],undefined);
  assert.equal(closed.asked[1],owner?1:undefined);
  assert.equal(closed.asked[2],100);
 }
});
