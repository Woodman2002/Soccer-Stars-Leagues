import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_prices:P,world_market:M,world_competitions:K}=await engine();
const sample=C.createWorld('c0',23901);

function idle(day=19){
 const w=structuredClone(sample),t=w.teams.c164;
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 w.registered42=w.year;w.day=day;
 t.pending22=true;t.division=4;t.cash=0;t.playerDue11=355.888;
 t.roster.splice(4);
 Object.assign(t.board20,{risk:.212,patience:.924,finance:.682,ambition:.65});
 for(const p of t.roster){
  p.contract=1;p.mood17.request='Transfer';p.terms20={};
  for(const field of ['exit20','available20','joined17','injuredUntil','suspended20'])delete p[field];
 }
 return {w,t,p:t.roster[0]};
}
test('Na definitieve uitsluiting kan een bestuur over de laatste aflopende rechten onderhandelen, zonder nieuwe kasboeking',()=>{
 for(const day of [19,26,35,164]){
  const {w,t,p}=idle(day),prior=JSON.stringify([w.moves,t.cash,t.playerDue11,w.day]);
  assert.equal(K.registrationOpen42(w,t),false);
  assert.equal(D.sellerOpen11(w,t,p),true);
  assert.ok(D.combinedSale42(w,t,p));
  assert.equal(P.closed17(w,t,p,w.teams.c0),false);
  const risk=D.releaseRisk42(w,t,p);
  assert.equal(risk.expires45,true);assert.equal(risk.available,0);
  assert.equal(risk.later,day===35);
  D.listForRecovery11(w,t);
  assert.ok(t.roster.some(x=>x.available20===w.year));
  assert.equal(t.roster.length,4);assert.equal(JSON.stringify([w.moves,t.cash,t.playerDue11,w.day]),prior);
  assert.equal(M.agreement14(w,p),null);
 }
});
test('Een nog open inschrijving, een echte speeldatum of een toekomstig contract houdt sportieve waarde',()=>{
 for(const kind of ['open','duel','contract','optie','nieuw','ander']){
  const {w,t,p}=idle();
  if(kind==='open'){w.day=16;delete w.registered42}
  if(kind==='duel')w.fixtures.push({day:41,h:t.id,a:'c2',type:'cup'});
  if(kind==='contract')p.contract=2;
  if(kind==='optie')p.terms20.extend=true;
  if(kind==='nieuw'){delete w.registered42;w.day=4;t.founded21={wait42:w.year}}
  if(kind==='ander')delete t.pending22;
  const released=kind==='nieuw';
  assert.equal(D.noFieldRisk45(w,t,p),released,kind);
  assert.equal(D.combinedSale42(w,t,p),released,kind);
  if(!released){
   assert.equal(D.sellerOpen11(w,t,p),false,kind);
   p.terms20.buyout=320;
   assert.equal(D.combinedSale42(w,t,p,new Map([[p.id,{best:{p,fee:320}}]])),true);
  }
 }
});
test('Getekende overstappen, huur, een wachtende inschrijving of een eigen keuze houden hun eigen voorwaarden',()=>{
 const {w,t,p}=idle();
 w.club=t.id;
 assert.equal(D.controls42(w,t),true);assert.ok(D.combinedSale42(w,t,p));
 p.loan={owner:'c1'};
 assert.ok(!D.canRelease11(w,t,p));assert.ok(!D.noFieldRisk45(w,t,p));
 assert.equal(D.combinedSale42(w,t,p),false);
 delete p.loan;
 w.forward14=[{from:t.id,to:'c7',start:164,id:p.id}];
 assert.ok(M.agreement14(w,p));assert.ok(!D.noFieldRisk45(w,t,p));
 assert.ok(!D.canRelease11(w,t,p));assert.ok(!D.sellerOpen11(w,t,p));
});
test('Zonder wedstijdrisico mag ook een schuldenvrij en voorzichtig bestuur een bod horen',()=>{
 const {w,t,p}=idle();
 t.cash=10000;t.playerDue11=0;t.board20.risk=0;
 delete p.mood17.request;
 assert.equal(D.recoverySale11(w,t),false);
 assert.ok(D.combinedSale42(w,t,p));
 assert.ok(D.sellerOpen11(w,t,p));
 p.terms20.extend=true;
 assert.equal(D.sellerOpen11(w,t,p),false);
});
