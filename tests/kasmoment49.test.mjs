import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G}=await engine();
const sample=C.createWorld('c0',23901);
test('25-16 en H-F15 · gelijke contracten, loondagen en bevoegdheid voor beide besturen. Eén eigenaar accepteert risico',()=>{
 const w=structuredClone(sample),t=w.teams.c0,p=w.free[0];
 for(const x of t.roster)x.contract=4;
 const terms={years:4,weekly:45,fee:10};
 function judge(view,offer){
  const before=JSON.stringify(view);
  const a=F.commitment42(view,view.teams.c0,p,offer);
  assert.equal(JSON.stringify(view),before);
  return a;
 }
 const ai=structuredClone(w),other=ai.teams.c0;
 ai.unemployed20=true;
 other.boss20={...other.boss20,id:'vergelijking',deal21:structuredClone(w.private21?.contract)};
 other.council24={...other.council24,manager:other.boss20.id,extra:structuredClone(w.private21?.extra)};
 assert.ok(!D.controls42(ai,other));
 assert.deepEqual(D.careerSupport21(ai,other),D.careerSupport21(w,t));
 const owner=structuredClone(w);
 owner.owner21={active:t.id};
 for(const [offer,outcome]of [[terms,'risico'],[{...terms,weekly:33},'haalbaar'],[{...terms,fee:Math.ceil(t.cash)+1},'onmogelijk']]){
  const a=judge(w,offer),b=judge(ai,offer),c=judge(owner,offer),d=judge(owner,{...offer,delegated:true});
  assert.equal(a.ok,b.ok);assert.equal(a.ok,d.ok);
  assert.deepEqual([a.reason,a.hard],[b.reason,b.hard]);
  assert.deepEqual(a.rows.map(x=>x.cash),b.rows.map(x=>x.cash));
  assert.deepEqual(a.rows.map(x=>x.cash),c.rows.map(x=>x.cash));
  if(outcome==='risico'){
   assert.match(a.reason,/reserve.*seizoen 4/);
   assert.ok(!a.ok&&!a.hard&&a.rows.every(x=>x.cash>0));
   assert.ok(c.ok&&c.warning&&!d.ok);
  }else if(outcome==='haalbaar')assert.ok(a.ok&&b.ok&&c.ok);
  else assert.ok(!a.ok&&!b.ok&&!c.ok&&a.hard&&b.hard&&c.hard);
  console.log(outcome,offer.weekly,'toestemming werknemer, AI, eigenaar, delegatie',a.ok,b.ok,c.ok,d.ok,'kas eind S4',a.rows[3].cash);
 }
});
test('S-085 en H-E04 · positieve eindraming en tekort op dag één. De betaling verschuift niet naar de eerste loonronde',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.cash=.5;
 for(const p of t.roster)p.week17=.1;
 const start=F.budgetForecast(w,t).closing;
 const [planned]=F.paymentCalendar43(w,t);
 assert.ok(start>0);
 assert.equal(planned.first.day,1);assert.equal(planned.first.cash,-1.5);
 assert.equal(planned.recovery.day,3);
 w.day=1;F.saleDay9(w);
 assert.equal(t.cash,planned.first.cash);
 w.day=3;F.saleDay9(w);D.careerDay21(w);
 assert.equal(t.cash,planned.recovery.cash);
 console.log('Eindraming',start,'saldo dag 1',planned.first.cash,'saldo dag 3',t.cash);
});
test('25-03/17 · 52 loonweken met € 1 per speler en cumulatieve afronding van een oud halve-eurocontract',()=>{
 for(const pay of [1,.5]){
  const w=structuredClone(sample),t=w.teams.c0,cash=t.cash;
  for(const p of t.roster)p.week17=pay/1000;
  let previous=0;
  for(let week=1;week<=52;week++){
   w.day=D.payDay11(w,week);
   F.accruePlayers11(w,t,week/52);
   const invoiced=Math.round(week*t.roster.length*pay);
   assert.equal(Math.round((t.playerDue11||0)*1000),invoiced-previous);
   F.settlePlayers11(w,t);
   F.accruePlayers11(w,t,week/52);F.settlePlayers11(w,t);
   assert.equal(Math.round((cash-t.cash)*1000),invoiced);
   assert.equal(Math.round(t.flows.playerPaid11*1000),invoiced);
   previous=invoiced;
  }
  assert.equal(previous,52*t.roster.length*pay);
  console.log('Jaarbedrag',pay,t.roster.length,previous);
 }
});
test('25-17 · afboeken van de oude boekwaarde en opbrengst na een verkoop raken vermogen en kas verschillend',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.cash=-1;
 const quote=G.saleTerms11(w,t,'academy'),before=F.snapshot9(w,t);
 assert.ok(G.emergencySale(w,t,'academy'));
 const after=F.snapshot9(w,t);
 const loss=before.buildings-after.buildings;
 assert.ok(loss>0);
 assert.equal(F.round9(after.cash-before.cash),quote.sale);
 assert.equal(F.round9(after.profit-before.profit),F.round9(quote.sale-loss));
 assert.equal(F.round9(after.equity-before.equity),F.round9(quote.sale-loss));
 assert.ok(!G.emergencySale(w,t,'academy'));
 console.log('Verkoop en verlies in gebouwen',quote.sale,loss);
});
