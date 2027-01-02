import {voorClubwissels49} from './clubstart49.mjs';
import {openingO42} from './openingO42.mjs';
import {originalApplicants} from './original-applicants.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {data_clubs:K,world_career:C,world_international:I,world_abroad:B,world_deals:D,world_market:M,world_recruitment:R,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
const money=x=>Math.round(x*1000)/1000;

function market(day,reverse=false,report=true,source=sample){
 const w=structuredClone(source);w.day=day;
 const ids=['nBEL','nSEN'];
 w.globe20.nations=Object.fromEntries((reverse?ids.reverse():ids).map(id=>[id,w.globe20.nations[id]]));
 const [p]=openingO42(w,'p1dve6s6-0');
 assert.equal(p.name,'Maxime Gauthier');w.free=[p];
 for(const t of B.schools42(w)){
  // One open position, one genuine report, no knowledge of the other bid.
  const players=t.roster.filter(x=>!x.young42).slice(0,4);
  t.roster.splice(0,t.roster.length,...players);
  for(const x of players)Object.assign(x,{power:45,aim:45,mass:45,stamina:45,contract:3});
  t.cash=10000;
  if(report){t.facilities.scouting=0;t.eyes29={[p.id]:[w.year,day,'free']}}
 }
 return {w,p};
}
const offers=w=>w.tenders28.map(x=>[x.buyer,x.id,x.due,x.deal.weekly,x.deal.fee,x.deal.role]);

for(const current of [false,true])test('Bij een directe keuze blijven beide externe bieders op dag nul bereikbaar voor een derde club · '+(current?'met scoutreis':'zonder scoutreis'),()=>{
 const source=current?sample:voorClubwissels49(C,K);
 // The Belgian desk can independently commission a scout on another
 // player. No transfer or signing fee is due until the player accepts.
 function expenses(w,p){
  for(const t of B.schools42(w)){
   const paid=current&&t.id==='extBEL'?.305:0;
   assert.equal(t.scoutCost42||0,paid);
   assert.equal(t.mission29?.[4]||0,paid);
   if(paid)assert.notEqual(t.mission29[0],p.id);
   assert.equal(t.cash,10000-paid);
   assert.equal(t.fees42||0,0);
  }
 }
 let reference;
 for(const reverse of [false,true]){
  const {w,p}=market(0,reverse,true,source);
  B.buyers42(w);
  assert.deepEqual(w.tenders28.map(x=>[x.buyer,x.due]),[['extBEL',0],['extSEN',0]]);
  reference??=offers(w);assert.deepEqual(offers(w),reference);
  assert.equal(w.moves,0);assert.ok(w.free.includes(p));
  expenses(w,p);
  const me=w.teams.c0;me.cash=100000;
  const q=B.contract42(w,me,null,p);
  assert.ok(q.willing);
  assert.ok(M.offer(w,'free',p.id,0,q.years,0,q.role,q.weekly*2,{sign28:q.fee}));
  assert.equal(M.decision42(w,'free',p.id),0);
  const loaded=JSON.parse(JSON.stringify(w));
  M.settleOffers(loaded);M.resolve28(loaded,true);M.resolve28(loaded,true);
  assert.equal(loaded.moves,1);assert.equal(loaded.tenders28.length,0);
  assert.equal(loaded.teams.c0.roster.find(x=>x.id===p.id)?.week17,money(q.weekly*2));
  assert.ok(!loaded.free.some(x=>x.id===p.id));
  expenses(loaded,p);
 }
});

test('Na afloop komen biedingen tegelijk terug. Weggevallen financiering treft alleen die bieder',()=>{
 let previous;
 for(const reverse of [false,true]){
  const {w,p}=market(0,reverse);w.year=2;
  p.prior20={club:'extBRA',wage:5,year:1};p.free20=1;
  w.expiring42=B.schools42(w).map(t=>{
   const q=B.contract42(w,t,null,p);assert.ok(q.willing);
   return {id:p.id,name:p.name,from:'extBRA',to:t.id,year:1,day:88,fee:0,sign:q.fee,role:q.role,years:q.years,weekly:q.weekly,expiry:true};
  });
  B.activate42(w);B.activate42(w);
  assert.equal(w.expiring42.length,0);assert.equal(w.tenders28.length,2);
  previous??=offers(w);assert.deepEqual(offers(w),previous);
  assert.equal(M.decision42(w,'free',p.id),0);
  const loser=B.employer42(w,'extBEL'),winner=B.employer42(w,'extSEN');
  loser.cash=-1;const fee=w.tenders28.find(x=>x.buyer===winner.id).deal.fee;
  M.resolve28(w,true);M.resolve28(w,true);
  assert.equal(w.moves,1);assert.equal(winner.cash,money(10000-fee));
  assert.ok(winner.roster.includes(p));assert.ok(!w.free.includes(p));assert.ok(!loser.roster.includes(p));
 }
});

test('Dezelfde twee geldige bieders geven dezelfde bedenktijd bij activering van een eigen of automatische club',()=>{
 const decisions=[];
 for(const human of [true,false]){
  const {w}=market(0);w.year=2;
  const [p]=openingO42(w,'p12pll9j-0');w.free=[p];
  p.prior20={club:'extBRA',wage:2,year:1};p.free20=1;
  const home=w.teams.c0;home.cash=100000;
  if(!human)w.unemployed20={year:w.year};
  w.expiring42=[home,B.employer42(w,'extBEL')].map(t=>{
   const q=B.contract42(w,t,null,p);assert.ok(q.willing);
   return {id:p.id,name:p.name,from:'extBRA',to:t.id,year:1,day:88,fee:0,sign:q.fee,role:q.role,years:q.years,weekly:q.weekly,expiry:true};
  });
  B.activate42(w);
  assert.equal(w.tenders28.length+w.offers.length,2);
  const due=M.decision42(w,'free',p.id);assert.ok(due>0);
  assert.ok(w.tenders28.every(x=>x.due===due));
  decisions.push(due);
 }
 assert.equal(decisions[0],decisions[1]);
});

test('Tussen de vensters blijft een externe speler met aflopend contract bereikbaar voor een voorwaardelijk bod',()=>{
 const {w}=market(30,false,false);w.free=[];
 const seller=B.employer42(w,'extSEN'),p=seller.roster[0];
 Object.assign(p,{power:68,aim:68,mass:68,stamina:68,contract:1});
 const calls=[],report=R.report9;
 R.report9=(...args)=>{calls.push(args[2].id);return report(...args)};
 try{B.buyers42(w)}finally{R.report9=report}
 assert.deepEqual(calls,[p.id]);
 assert.deepEqual(w.expiring42.map(x=>[x.id,x.to,x.from]),[[p.id,'extBEL',seller.id]]);
 assert.ok(seller.roster.includes(p));assert.equal(w.moves,0);
});

// A controlled reconstruction of Wooh's accepted terms and the other
// annual commitments at the end of I S2. Only the budget is under test.
function annual(cash,revenue=1952.428,other=false){
 const w=originalApplicants(C,I);w.day=172;w.finished=true;
 w.globe20.nations={nBFA:w.globe20.nations.nBFA};
 const t=B.employer42(w,'extBFA');
 const pending=t.roster.filter(x=>['pn2jxfh-6','plemb9n-0','plylinl-2'].includes(x.id));
 const rest=t.roster.filter(x=>!x.young42&&!pending.includes(x));
 t.roster.splice(0,t.roster.length,...pending,...rest);
 const wooh=pending.find(p=>p.name==='André Wooh');
 for(const p of rest)p.contract=2;
 for(const p of pending)p.contract=1;
 const due=players=>money(players.reduce((n,x)=>n+52*x.week17,0));
 rest[0].week17=money(rest[0].week17+(2023.528-due(rest))/52);
 assert.equal(due(rest),2023.528);// The two expiring offers now pay in negotiated steps. Their exact
 // current total still must not consume any of next year's room.
 assert.equal(due(pending.filter(x=>x!==wooh)),211.900);
 // Reconstruct the same usable proceeds after tuition as in the old case.
 t.receipts42=revenue+B.tuition(t);t.market42=Q.quality(t);
 t.cash=t.opening42=money(due(t.roster)+cash-revenue);
 const original=D.bid42;
 D.bid42=(_w,_t,p,q)=>{
  if(p===wooh){
   assert.ok(q.willing&&q.minimum<=3.28);
   return {...q,weekly:3.28,fee:7};
  }
  if(other&&p.id==='plemb9n-0')return {...q,weekly:2.5,fee:7};
  return null;
 };
 try{B.close42(w);B.close42(w)}finally{D.bid42=original}
 assert.equal(t.years42.length,1);assert.equal(t.years42[0].closing,cash);
 assert.ok(rest.every(x=>x.contract===1));
 assert.equal(Number(w.free.includes(wooh))+Number(t.roster.includes(wooh)),1);
 return {t,wooh,renewed:pending.filter(x=>t.roster.includes(x))};
}
test('Aflopende contracten reserveren geen volgend jaar. Een getekende verlenging telt één keer',()=>{
 const {t,wooh,renewed}=annual(285.988);
 assert.deepEqual(renewed,[wooh]);assert.equal(wooh.week17,3.28);
 assert.equal(t.cash,278.988);assert.equal(t.fees42,7);
 assert.equal(annual(285.988,1952.428,true).renewed.length,1);
});
test('Een euro tekort op de jaarverplichting of het directe tekengeld verhindert verlenging',()=>{
 assert.equal(annual(248.660).renewed.length,1);
 assert.equal(annual(248.659).renewed.length,0);
 assert.equal(annual(7,2200).renewed.length,1);
 assert.equal(annual(6.999,2200).renewed.length,0);
});

test('Twee verlopen loonvoorstellen verwijzen niet naar elkaar bij de laatste vergelijking',()=>{
 for(const valid of [false,true]){
  const {w,p}=market(0);
  B.buyers42(w);
  assert.equal(w.tenders28.length,2);
  // A rival package can decay before the player makes his decision.
  // Both standing offers must be appraised independently, even on reload.
  for(const x of w.tenders28)if(!valid||x.buyer!=='extSEN')x.deal.weekly=.001;
  const copy=JSON.parse(JSON.stringify(w));
  const person=copy.free[0];
  const competing=M.alternatives42(copy,person,copy.teams.c0);
  assert.equal(competing.length,Number(valid));
  M.resolve28(copy,true);M.resolve28(copy,true);
  assert.equal(copy.moves,Number(valid));
  assert.equal(copy.tenders28.length,0);
  assert.equal(copy.free.includes(person),!valid);
  for(const t of B.schools42(copy))assert.equal(t.roster.includes(person),valid&&t.id==='extSEN');
 }
});
