import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_coach_talk:T,world_market:M,world_deals:D}=await engine();
function price(w,t){
 for(const p of w.free){
  if(w.offers.some(o=>o.id===p.id))continue;
  const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
  if(q?.willing&&M.permitBid11(w,t,0,q.fee,q.weekly).ok){
   return office=>M.offer(office,'free',p.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee});
  }
 }
 throw Error('Geen uitvoerbaar bod');
}
function snapshot(w,t){return JSON.stringify([t.cash,t.roster,w.offers,t.offers22,w.scout,t.flows]);}
test('Ontslag stopt het oude transferbureau en de oude club mag zelf de cluboptie gebruiken',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,p=t.roster[0];w.day=1;
 p.contract=1;p.terms20=D.options20(w,t,p,{extend:true});
 const action=price(w,t),active=structuredClone(w);
 assert.ok(action(active));
 const foreign=active.teams.c1,other=foreign.roster[0];
 other.contract=1;other.terms20=D.options20(active,foreign,other,{extend:true});
 assert.equal(M.extendOption(active,foreign,other),false);assert.equal(other.contract,1);
 assert.ok(T.dismissNow(w,'Ontslag na tegenvallende resultaten.'));
 assert.equal(D.controls42(w,t),false);
 const original=snapshot(w,t);
 assert.equal(action(w),false);
 assert.equal(M.renewalTerms(w,p.id,3),null);
 assert.equal(M.renew(w,p.id,3),false);
 assert.equal(M.extendOption(w,t,p),false);
 assert.equal(M.scout(w,'free','speed'),false);
 assert.equal(snapshot(w,t),original);
 w.day=172;M.finalReview42(w,t);
 assert.equal(p.contract,2);assert.equal(p.terms20.extend,false);
});
test('Overdracht sluit het trainersbureau, het eigenaarsbureau en heraanstelling houden elk de juiste volmacht',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0;
 t.owner20='Consortium';
 const amount=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,amount,'Eerder dienstverband','c1');D.tradeOwner21(w,t,51,amount);
 const choice=D.ownerCandidates21(w,t).find(c=>!c.reason);
 D.offerOwner21(w,t,choice.id,choice.pay,choice.freedom);
 assert.ok(w.unemployed20);w.day=1;
 const desk=D.office42(w,t),action=price(desk,t);
 assert.ok(desk&&desk!==w);
 assert.equal(action(w),false);
 assert.ok(action(desk));assert.equal(w.offers.length,0);assert.equal(t.offers22.length,1);
 w.day=8;D.ownerSelf21(w,t);
 assert.ok(!w.unemployed20);assert.equal(D.office42(w,t),w);
 assert.equal(w.offers.length,1);assert.equal(t.offers22.length,0);
 const next=price(w,t),original=snapshot(w,t);
 assert.equal(next(desk),false);assert.equal(snapshot(w,t),original);
 assert.ok(next(w));
});
