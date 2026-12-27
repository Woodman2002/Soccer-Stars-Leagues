import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_licence:L,world_competitions:T,world_facilities:G}=await engine();
const sample=C.createWorld('c0',23901);

// Four contracts, real fixed income already paid and outstanding wages.
// A bank offer covers the shortfall, but this board declines to draw it.
function fixture(day,count=4){
 const w=structuredClone(sample),t=w.teams.c25,b=t.board20;
 w.day=day;
 t.roster=t.roster.slice(-count);
 for(const p of t.roster)p.week17=.3;
 Object.assign(b,{debt:.124,finance:.065,risk:.651});
 const through=(day===7?2:4)/52,playerCost11=F.playerCost11(w,t,through).payroll;
 const fixed11=F.round9(F.settlement(w,t).income*through);
 t.cash=F.round9(-30.754-2+fixed11);
 t.licenceYear9=w.year;t.playerDue11=playerCost11;
 t.flows={playerCost11,fixed11,licence9:-2};
 return {t,w,b};
}

test('Bij een inschrijvingsgat kan een club na het afwijzen van krediet bezittingen verkopen',()=>{
 for(const day of [7,14]){
  const {w,t}=fixture(day);
  const old=G.seats(t),cash=t.cash,due=t.playerDue11;
  const before=L.report11(w,t);
  assert.equal(T.registrationGap42(w,t),1);
  assert.ok(before.shortfall>0&&before.credit>=before.shortfall);
  assert.equal(before.uncovered,0);
  assert.equal(before.near,0);
  assert.equal(L.permit11(w,t,'transfer',0,1.56).ok,false);
  L.distress22(w);
  assert.ok(!t.debt20&&!t.arrangement11);
  // The day-seven arrears exceed any single department's sale value.
  // Together training and medical cover the debt without a relocation.
  const sales=t.site37.history.filter(r=>r[2]==='sale');
  assert.deepEqual(sales.map(r=>r[1]).sort(),day===7?['medical','training']:['academy']);
  assert.equal(t.lastSale.kind,sales.at(-1)[1]);
  assert.equal(t.flows.liquidation,sales.reduce((sum,r)=>sum+r[4],0));
  assert.equal(G.seats(t),old);
  assert.ok(!t.site37.moved&&!t.site37.right42);
  assert.equal(t.site37.history.at(-1)[2],'sale');
  assert.ok(t.flows.liquidation>0);
  assert.equal(t.cash,F.round9(cash+t.flows.liquidation-due));
  assert.equal(t.playerDue11,0);
  assert.equal(T.registrationGap42(w,t),1);
  assert.equal(L.permit11(w,t,'transfer',0,1.56).ok,true);
  const sold=G.seats(t);
  L.distress22(w);
  assert.equal(G.seats(t),sold);
 }
});

test('Als het bestuur het krediet opneemt, dekt dezelfde lening de achterstand maar één keer',()=>{
 const {w,t,b}=fixture(7),old=G.seats(t),cash=t.cash,due=t.playerDue11;
 b.debt=1;
 const offer=F.agree11(w,t);
 assert.ok(offer.ok);
 L.distress22(w);
 assert.equal(t.debt20,offer.amount);
 assert.equal(t.cash,F.round9(cash+offer.amount-due));
 assert.equal(t.playerDue11,0);
 assert.equal(G.seats(t),old);
 assert.ok(!t.flows.liquidation);
});

test('De tweede kredietcontrole laat een club met vijf inzetbare spelers zelf wachten',()=>{
 const {w,t}=fixture(14,5),old=G.seats(t),cash=t.cash,due=t.playerDue11;
 const before=L.report11(w,t);
 assert.equal(T.registrationGap42(w,t),0);
 assert.ok(before.credit>=before.shortfall&&before.uncovered===0);
 L.distress22(w);
 assert.equal(t.cash,cash);
 assert.equal(t.playerDue11,due);
 assert.equal(G.seats(t),old);
 assert.ok(!t.debt20&&!t.flows.liquidation);
 assert.equal(L.permit11(w,t,'transfer',0,1.56).ok,false);
});

test('Een termijn van volgend jaar betaalt de lonen voor de inschrijving nog niet',()=>{
 const {w,t}=fixture(14),old=G.seats(t),cash=t.cash,due=t.playerDue11;
 const payer=w.teams.c0;
 payer.cash=100;
 const claim={year:w.year+1,day:1,from:t.id,to:payer.id,amount:35};
 w.globe20.bills.push({...claim});
 const before=L.report11(w,t);
 assert.equal(T.registrationGap42(w,t),1);
 assert.ok(before.near>=before.shortfall&&before.uncovered===0);
 L.distress22(w);
 assert.equal(G.seats(t),old);
 assert.equal(t.lastSale.kind,'academy');
 assert.ok(t.flows.liquidation>0);
 assert.equal(t.cash,F.round9(cash+t.flows.liquidation-due));
 assert.equal(t.playerDue11,0);
 assert.equal(payer.cash,100);
 assert.deepEqual(w.globe20.bills,[claim]);
});


test('Een verwachte terugkeer op de inschrijfdag voorkomt onnodige noodverkoop',()=>{
 for(const key of ['injuredUntil','suspended20']){
  const {w,t}=fixture(14,5),old=G.seats(t);
  t.roster[0][key]=17;
  assert.equal(T.registrationGap42(w,t),1);
  assert.equal(T.registrationGap42({...w,day:17},t),0);
  L.distress22(w);
  assert.equal(G.seats(t),old);
  assert.ok(!t.debt20&&!t.flows.liquidation);
 }
});
