import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_loans:L,world_market:M,world_prices:P}=await engine();

test('Openingskas van iedere club sluit aan bij de eerste licentie- en loonboekingen',()=>{
 const w=C.createWorld('c0',23901),clubs=Object.values(w.teams);
 const plans=clubs.map(t=>F.shortTerm42(w,t));
 w.day=1;
 for(const [i,t] of clubs.entries()){
  const cash=t.cash,plan=plans[i];
  assert.equal(plan.licence,2);assert.equal(plan.licence,F.budgetForecast(w,t).licence);
  assert.equal(plan.day,3);assert.equal(plan.weeks,1);assert.equal(plan.arrears,0);
  F.licence9(w,t);F.licence9(w,t);
  assert.equal(t.cash,F.round9(cash-plan.licence));
  assert.equal(F.shortTerm42(w,t).licence,0);
 }
 w.day=3;
 F.month11(w,1/52);D.payroll21(w,1/52);
 for(const [i,t] of clubs.entries()){
  const plan=plans[i],c=t.id===w.club?w.private21.contract:t.boss20.deal21;
  assert.equal(plan.coach,c.paid,t.name);
  assert.equal(plan.players,t.flows.playerCost11,t.name);
  assert.equal(plan.total,F.round9(c.paid+t.flows.playerCost11-t.flows.licence9));
 }
});

test('Vóór en na de loonboeking op dezelfde dag. Openstaand loon één keer, transferfactuur apart',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c232;
 t.roster=t.roster.slice(0,1);t.roster[0].week17=2;t.boss20.deal21.pay=52;
 t.pending22=true;t.cash=2;
 w.day=1;F.licence9(w,t);w.day=3;
 w.globe20.bills.push({year:w.year,day:3,amount:17,from:'c0',to:t.id});
 assert.equal(F.dueNow42(w,t),17);
 const state=structuredClone(t),review=()=>F.shortTerm42(w,t);
 assert.deepEqual(review(),{licence:0,arrears:0,day:7,weeks:1,players:4,coach:2,total:6});
 assert.deepEqual(t,state);
 F.accruePlayers11(w,t,1/52);D.payroll21(w,1/52,t);
 assert.deepEqual(review(),{licence:0,arrears:3,day:7,weeks:1,players:2,coach:1,total:6});
 t.cash=2.5;F.settlePlayers11(w,t);D.settleSalary22(w,t);
 assert.equal(review().total,3.5);assert.equal(review().arrears,.5);
 w.day=7;
 F.accruePlayers11(w,t,2/52);D.payroll21(w,2/52,t);
 assert.equal(review().arrears,3.5);
});

test('Nieuw loon alleen vanaf vandaag, ook in een korte week en een oudere kalender',()=>{
 for(const long16 of [false,true]){
  const w=C.createWorld('c0',123),t=w.teams.c232;
  w.long16=long16;
  const dates=Array.from({length:53},(_,i)=>D.payDay11(w,i));
  for(let d=0;d<dates.at(-1);d++){
   w.day=d;
   const s=F.shortTerm42(w,t),n=dates.findIndex(day=>day>d);
   assert.equal(s.day,dates[n]);
   assert.equal(s.weeks,(dates[n]-d)/(dates[n]-dates[n-1]));
  }
  w.day=dates[1]-1;
  const old=F.shortTerm42(w,t),p=w.free[0];
  p.week17=3;F.splitPastWages(w,null,0,t,p.week17);t.roster.push(p);
  assert.equal(F.shortTerm42(w,t).players,F.round9(old.players+p.week17*old.weeks));
  w.day=dates.at(-1);
  assert.equal(F.shortTerm42(w,t).weeks,0);
  F.accruePlayers11(w,t,1);D.payroll21(w,1,t);
  const end=F.shortTerm42(w,t);
  assert.equal(end.players,0);assert.equal(end.coach,0);
  t.bank10={year:w.year,closed:true};
  assert.equal(F.shortTerm42(w,t).day,null);
 }
});

test('Loonwissel door vastgelegde transfer of verplichte koop. Geen tweede depot of huuraandeel',()=>{
 for(const mandatory of [true,false]){
  const w=C.createWorld('c0',123),{c0:b,c1:s}=w.teams;
  b.cash=8766.396; // Same funded buyer in both payroll scenarios.
  const p=mandatory?s.roster[7]:s.roster.at(-1);
  if(mandatory){
   p.contract=3;p.available20=w.year;b.roster.splice(4);
   assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true}));
  }else{
   w.day=51;
   const price=P.askingPrice(w,s,p,0,b);
   assert.ok(M.offer(w,s.id,p.id,price,3,10,undefined,undefined,{today14:true,sign28:5}));
   M.settleOffers(w);assert.equal(M.agreement14(w,p).start,164);
  }
  w.day=162;
  for(const t of [b,s])F.accruePlayers11(w,t,49/52);
  w.day=163;
  const plans=[b,s].map(t=>F.shortTerm42(w,t));
  w.day=164;M.processForward14(w);L.reviewLoanOptions(w);
  assert.ok(b.roster.includes(p)&&!p.loan);
  w.day=165;
  for(const [i,t] of [b,s].entries()){
   const prior=t.flows.playerCost11;
   F.accruePlayers11(w,t,50/52);
   assert.equal(plans[i].day,w.day);
   assert.equal(plans[i].players,F.round9(t.flows.playerCost11-prior),t.name);
  }
 }
});

test('Niet verschuldigde licentie, beëindigd trainerscontract en wedstrijden zonder carrière',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c232;
 t.licenceYear9=w.year;t.boss20.deal21.until=w.year-1;
 const plan=F.shortTerm42(w,t);
 assert.equal(plan.coach,0);assert.equal(plan.total,plan.players);
 t.licenceYear9=w.year-1;w.custom=true;
 assert.equal(F.shortTerm42(w,t).total,0);
});
