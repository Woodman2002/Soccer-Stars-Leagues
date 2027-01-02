import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_finance:F,world_storage:S}=await engine('ui/game.js','ui/career.js');
const sample=C.createWorld('c0',23901);
function sign(w){
 w.day=18;F.saleDay9(w);
 const t=w.teams.c0;
 assert.ok(t.sponsor42.signed);
 assert.equal(t.sponsor42.signed.day,18);
 assert.ok(!t.flows?.sponsor20);
 const copy=structuredClone(t.sponsor42);
 F.saleDay9(w);
 assert.deepEqual(t.sponsor42,copy);
 return copy;
}
test('26-12/13 · advies over een bod, geen bevoegdheid om te onderhandelen of verplicht te tekenen',()=>{
 const w=structuredClone(sample),t=w.teams.c0,cash=t.cash;
 const proposals=F.sponsors42(w,t);
 assert.equal(proposals.length,3);
 assert.deepEqual(proposals.map(x=>[x.name,x.guarantee,x.expected]),[
  ['Haven Krediet',530,530],['Gras Sport',315.9,616.742],['Aero Reizen',517,517]]);
 assert.ok(!t.sponsor42);
 for(const id of [3,-1,false,'1'])F.sponsorAdvice49(w,t,id);
 F.sponsorAdvice49(w,w.teams.c1,1);
 assert.ok(!t.sponsor42&&!w.teams.c1.sponsor42);
 const forecast=F.sponsor9(w,t);
 F.sponsorAdvice49(w,t,2);
 assert.equal(t.sponsor42.advice49,2);
 F.sponsorAdvice49(w,t,null);assert.equal(t.sponsor42.advice49,undefined);
 F.sponsorAdvice49(w,t,1);F.sponsorAdvice49(w,t,0);
 assert.equal(t.sponsor42.advice49,0);
 for(const mode of ['search','ask','sign','delegate'])F.sponsorAction42(w,t,mode,0,9);
 assert.equal(F.sponsor9(w,t),forecast);
 assert.equal(F.guaranteedSponsor11(w,t),0);
 assert.ok(!t.sponsor42.signed&&!t.sponsor42.open&&!t.policy21?.sponsorMandate);
 assert.equal(t.cash,cash);
 const resumed=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(resumed));
 const wrong=structuredClone(resumed);
 wrong.teams.c0.sponsor42.advice49=9;
 assert.ok(!S.validWorld(wrong));
 const ordinary=sign(structuredClone(sample)),advised=sign(resumed);
 assert.ok(ordinary.asked[0]>0);assert.equal(advised.asked[0],undefined);
 assert.ok(advised.asked[1]>0&&advised.asked[2]>0);
 assert.equal(advised.signed.id,2);
 assert.equal(ordinary.signed.id,0);
 assert.ok(resumed.news.some(x=>x.msg.includes('Op jouw advies')));
 assert.ok(!F.sponsorTrainer49(resumed,resumed.teams.c0));
 console.log('Zonder advies',ordinary.signed.name,ordinary.signed.deal,'met advies',advised.signed.name,advised.signed.deal);
});
test('26-13 · het bestuur kan afwijken. Na vertrek, uitsluiting en delegatie krijgt het advies geen voorrang',()=>{
 const expected=sign(structuredClone(sample));
 for(const state of ['minder','ontslag','afgelopen','verbod','overdracht','herroepen']){
  const w=structuredClone(sample),t=w.teams.c0;
  F.sponsorAdvice49(w,t,state==='minder'?2:0);
  if(state==='ontslag')w.unemployed20=true;
  if(state==='afgelopen')w.day=18;
  if(state==='verbod')t.pending22=true;
  if(state==='herroepen')F.sponsorAdvice49(w,t,null);
  if(state==='overdracht'){
   D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
   D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
   assert.ok(F.human9(w,t));F.sponsorAction42(w,t,'delegate',t.id);
  }
  if(!['minder','herroepen'].includes(state)){
   const old=structuredClone(t.sponsor42);
   F.sponsorAdvice49(w,t,1);assert.deepEqual(old,t.sponsor42);
  }
  if(state==='verbod'){
   w.day=18;F.saleDay9(w);assert.ok(!t.sponsor42.signed);
   assert.equal(F.guaranteedSponsor11(w,t),0);
  }else if(state!=='afgelopen'){
   const now=sign(w);
   assert.deepEqual(now.signed,expected.signed);
   assert.deepEqual(now.asked,expected.asked);
  }
 }
});
test('26-13 · een eigenaar heronderhandelt. Betere verkoopfaciliteiten veranderen het getekende sponsorbedrag niet',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
 D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
 t.facilities.commerce=0;
 const cash=t.cash;
 F.sponsorAction42(w,t,'search');
 F.sponsorAction42(w,t,'ask',0,1);
 F.sponsorAction42(w,t,'sign',0);
 const deal=structuredClone(t.sponsor42.signed);
 assert.ok(deal);
 assert.equal(t.cash,cash);
 assert.equal(F.guaranteedSponsor11(w,t),deal.deal);
 t.facilities.commerce=6;
 F.sponsorAction42(w,t,'ask',0,10);
 F.sponsorAction42(w,t,'sign',1);
 assert.deepEqual(deal,t.sponsor42.signed);
 w.day=18;F.saleDay9(w);
 assert.equal(t.commerce9.deal,deal.deal);
 assert.equal(t.flows.sponsor20||0,0);
 F.settleSponsor11(w,t,1,true);F.settleSponsor11(w,t,1,true);
 assert.equal(t.flows.sponsor20,deal.deal);
});
