// Isolate one hearing and its following payment dates. Programme dates
// are real pay days. No matches, sporting outcomes or career progression.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,
 world_licence:V,world_market:M,world_loans:L,world_coach_finance:CF}=await engine();

const sample=C.createWorld('c0',23901),round=F.round9;
// De bedragen op de euro volgen de toenmalige contracten van c8 en c5.
const fixed=oudeBeginstand(23901);
const pay=(w,week)=>{
 w.day=D.payDay11(w,week);
 F.month11(w,week/52);D.payroll21(w,week/52);
};
const net=t=>round(t.cash-(t.playerDue11||0)-(t.salaryDue22||0));
function late(w,t,debt){
 t.cash=0;t.playerDue11=debt;t.licenceYear9=w.year;
 t.watch11={lateYear:w.year,lateDay:w.day-7,level:5,shortfall:debt};
}
function day119(id,debt,opening=sample){
 const w=structuredClone(opening),t=w.teams[id];
 t.cash=1e5;pay(w,36);assert.equal(w.day,119);assert.ok(!t.salaryDue22&&!t.playerDue11);
 late(w,t,debt);
 return {w,t};
}
function afterPay(w,t,plan){
 const fixed=F.paidIncome11(w,t);
 pay(w,37);
 assert.equal(w.day,plan.day);
 assert.equal(round(F.paidIncome11(w,t)-fixed),round(plan.regular-plan.lost));
 assert.equal(net(t),plan.after||0);
 assert.equal(t.cash,plan.after||0);
 assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,0);
}

test('Weekherstel · verlies van zes betaalde velduren en één euro veranderen de haalbare verkoop',()=>{
 for(const debt of [43.892,43.893,44]){
  const {w,t}=day119('c8',debt,fixed);
  const old=F.fieldUse44(w,t,36/52),next=F.fieldUse44(w,t,37/52),rooms=t.site37.letting42.rate;
  const lost=(next.used-old.used)*(old.rate-old.cost)/1000;
  assert.equal(next.used-old.used,6);assert.equal(lost,.138);
  const before=JSON.stringify(t),plan=G.recoveryPlan44(w,t);
  assert.equal(JSON.stringify(t),before);
  // Compare an owner's actual training sale with the same opening.
  const owner=structuredClone(w),u=owner.teams[t.id];
  owner.owner21={active:u.id,portfolio:{[u.id]:{pct:51}}};
  assert.deepEqual(G.recoveryPlan44(owner,u),plan);
  assert.equal(G.weeklyReview44(owner,u),null);
  assert.ok(G.emergencySale(owner,u,'training'));
  assert.equal(u.site37.letting42.end,1);assert.equal(u.site37.letting42.rate,rooms);
  assert.equal(F.fieldUse44(owner,u).used,old.used);
  pay(owner,37);
  assert.equal(net(u),round(43.892-debt)||0);
  assert.equal(u.salaryDue22,round(debt-43.892));
  const result=G.weeklyReview44(w,t);
  assert.equal(result.sold,1);
  assert.deepEqual(result.choice,debt===43.892?['training']:['academy']);
  assert.equal(result.lost,debt===43.892?lost:0);
  assert.equal(result.proceeds,debt===43.892?48:58);
  assert.equal(G.weeklyReview44(w,t),null);
  afterPay(w,t,result);
 }
});

test('Weekherstel · verhuizing beëindigt zaal en veld, behoudt geleverde uren en opent geen geëindigde huur',()=>{
 for(const earlier of [false,true]){
  const w=structuredClone(sample),t=w.teams.c203;
  const rooms=t.site37.letting42;
  if(earlier)rooms.end=35/52;
  t.cash=1e5;pay(w,36);late(w,t,900);t.watch11.ban=true;
  const then=F.fieldUse44(w,t,36/52),next=F.fieldUse44(w,t,37/52);
  const paid=F.paidIncome11(w,t),before=JSON.stringify(t);
  const plan=G.recoveryPlan44(w,t);
  assert.equal(JSON.stringify(t),before);
  assert.deepEqual(plan.choice,['stand']);
  const field=(next.used-then.used)*(then.rate-then.cost)/1000;
  assert.equal(field,.12);
  assert.equal(plan.lost,earlier?field:.852);
  const act=G.weeklyReview44(w,t);
  assert.equal(act.sold,1);assert.equal(act.proceeds,1027);
  assert.equal(t.cash,127);assert.equal(F.paidIncome11(w,t),paid);
  assert.equal(F.fieldUse44(w,t).used,then.used);
  assert.equal(rooms.end,(earlier?35:36)/52);
  assert.equal(F.settlement(w,t).venue42,round(rooms.rate*rooms.end+then.net));
  afterPay(w,t,act);
 }
});

test('Weekherstel · bij verkoop van twee onderdelen vervalt hetzelfde veldinkomen maar één keer',()=>{
 const {w,t}=day119('c1',300);
 const q=G.weeklyReview44(w,t);
 assert.deepEqual(q.choice.slice().sort(),['academy','training']);
 assert.equal(q.sold,2);assert.equal(q.proceeds,392);
 assert.equal(q.lost,.058);assert.equal(t.cash,92);
 assert.equal(t.site37.letting42.end,1);
 afterPay(w,t,q);
});

test('Hersteladvies · koop op dag 164 telt alleen voor het nog te betalen deel tot de volgende loonronde',()=>{
 // Neither day 162 nor day 164 is a regular weekly hearing. Use the same
 // advice available to the owner between hearings, then execute real terms.
 const base=oudeBeginstand(123);
 // The earlier binding price stays valid. For a fresh offer the assessment
 // must not read the private growth forecast, even via the market value.
 for(const price28 of [2560,undefined])for(const security42 of ['half','part','paid']){
  const w=structuredClone(base),t=w.teams.c0,s=w.teams.c1,p=s.roster[7];
  t.cash=8766.396;t.roster.splice(4);p.contract=3;p.available20=w.year;
  const terms={must28:true,goal:0,rights:0,security42,split42:true,price28};
  const copy=structuredClone(w);
  copy.teams.c1.roster[7].potential=99;
  assert.ok(L.borrow(w,s.id,p.id,.75,true,terms));
  assert.ok(L.borrow(copy,s.id,p.id,.75,true,terms));
  const {option,purchase42:{deposit,advance,later}}=p.loan;
  const price=price28??2536,first=price/2;
  assert.equal(option,price);
  assert.equal(copy.teams.c0.roster.find(a=>a.id===p.id).loan.option,price);
  assert.equal(deposit,security42==='half'?first:0);
  assert.equal(advance,security42==='paid'?price:security42==='part'?first:0);
  assert.equal(later,security42==='paid'?0:price/4);
  const now=option-deposit-advance-later;
  pay(w,49);late(w,t,20);assert.equal(w.day,162);
  const advice=G.recoveryPlan44(w,t);
  assert.equal(advice.day,165);assert.equal(advice.purchase,now);assert.equal(advice.due,0);
  assert.equal(G.weeklyReview44(w,t),null);
  const opening=t.cash,prior=s.cash;
  w.day=L.optionDay14(w);assert.equal(w.day,164);
  L.reviewLoanOptions(w);L.reviewLoanOptions(w);
  assert.equal(p.loan,undefined);assert.equal(t.cash,opening-now);
  assert.equal(round(s.cash-prior),now+deposit);
  assert.equal(t.flows.depot14||0,0);
  assert.equal(D.due20(w,t),later);
  const after=G.recoveryPlan44(w,t);
  assert.equal(after.purchase,0);assert.equal(after.due,0);
  assert.equal(after.gap,advice.gap);
  pay(w,50);
  assert.equal(net(t),-advice.gap);
 }
});

test('Hersteladvies · later depot netto na doorverkoop, gedekte vordering en vrijgave elk één keer',()=>{
 const w=structuredClone(sample),t=w.teams.c25,b=w.teams.c0,p=t.roster.at(-1),other=w.teams.c3;
 p.contract=2;p.sellOn={holder:t.id,club:'c1',price:20,percent:20};b.cash=2e5;
 w.day=70;
 const x={from:t.id,to:b.id,id:p.id,name:p.name,year:w.year,day:w.day,start:164,
  years:2,weekly:2.71,role:2,signing:1,fee:100,options20:{}};
 assert.ok(F.reserve14(w,b,101,x));w.forward14=[x];
 assert.equal(b.cash,2e5-101);
 pay(w,48);w.day=161;late(w,t,20);
 const early=G.recoveryPlan44(w,t);
 assert.equal(early.day,162);assert.equal(early.pending,0);
 // A new isolated review after paying the next regular block.
 pay(w,49);late(w,t,100);other.cash=200000;
 const claim={from:t.id,to:other.id,year:w.year,day:165,amount:20};
 w.globe20.bills.push(claim);
 const before=JSON.stringify(t),plan=G.recoveryPlan44(w,t);
 assert.equal(JSON.stringify(t),before);assert.equal(plan.day,165);
 assert.equal(plan.pending,84);assert.equal(plan.claims,20);
 assert.equal(plan.gap,round(plan.total-plan.regular-20));
 assert.ok(plan.pending>=plan.gap&&plan.gap>0);assert.deepEqual(plan.choice,[]);
 const damaged=structuredClone(w);
 damaged.teams.c0.deposits14[0].fee--;
 assert.equal(G.recoveryPlan44(damaged,damaged.teams.c25).pending,0);
 w.day=163;M.processForward14(w);assert.equal(t.cash,0);
 const privateBefore=b.cash,benefit=w.teams.c1.cash;
 w.day=164;M.processForward14(w);M.processForward14(w);
 assert.equal(b.cash,privateBefore);assert.equal(b.flows.depot14,0);
 assert.equal(t.playerDue11,16);assert.equal(t.cash,0);
 assert.equal(round(w.teams.c1.cash-benefit),16);
 assert.equal(V.securedSales44(w,t).secured44,0);
 assert.equal(G.recoveryPlan44(w,t).gap,round(plan.gap-plan.pending));
 pay(w,50);assert.equal(net(t),round(plan.pending-plan.gap-20));
 D.day20(w);D.day20(w);
 assert.equal(t.flows.term20,20);assert.equal(other.flows.term20,-20);
 assert.equal(t.cash,round(plan.pending-plan.gap));
 assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,0);
 assert.equal(G.recoveryPlan44(w,t),null);
});

function exitOffer(w,t,amount=44){
 const contract={club:t.id,start:w.year,until:2,exit:amount};
 assert.equal(CF.exit(w,t,contract,true),amount);
 const bill=t.unpaid22.find(x=>x.settlement34);
 assert.ok(bill&&bill.user&&bill.amount===amount);
 return bill;
}
test('Weekherstel · afkoop in beraad blijft een schuld zonder loonachterstand, krediet of verkoop',()=>{
 const {w,t}=day119('c8',0);delete t.watch11;
 const bill=exitOffer(w,t),wallet=w.private21.cash;
 assert.equal(bill.settlement34.dueDay,126);
 assert.equal(CF.held45(w,t),44);
 const a=V.report11(w,t);
 assert.equal(a.arrears,0);assert.equal(a.coachDue,0);assert.equal(a.settlement45,44);
 assert.equal(F.balance9(w,t).salaryDue,44);
 assert.equal(G.saleTerms11(w,t,'training'),null);
 assert.equal(G.recoveryPlan44(w,t),null);
 assert.equal(F.agree11(w,t,true).ok,false);
 V.distress22(w);
 assert.ok((t.watch11?.level||0)<2&&!t.watch11?.ban&&!t.insolvent22);
 assert.equal(t.flows.liquidation||0,0);assert.equal(t.debt20||0,0);
 assert.equal(t.salaryDue22,44);assert.equal(t.cash,0);
 assert.equal(w.private21.cash,wallet);
 t.cash=10000;
 V.distress22(w);
 assert.equal(V.report11(w,t).level,0);
 assert.equal(V.report11(w,t).available,9956);
 assert.ok(V.permit11(w,t,'transfer',1,0).ok);
 assert.ok(V.permit11(w,t,'project',1,0).ok);
 assert.equal(D.recoverySale11(w,t),false);
 assert.equal(t.salaryDue22,44);assert.equal(t.cash,10000);
 t.cash=45;
 for(const kind of ['project','loan','transfer']){
  assert.ok(V.permit11(w,t,kind,1,0).ok);
  const over=V.permit11(w,t,kind,1.001,0);
  assert.ok(!over.ok);assert.match(over.reason,/ontslagvergoeding/);
 }
 assert.equal(M.permitBid11(w,t,1,0,0).ok,true);
 assert.equal(M.permitBid11(w,t,1,1,0).ok,false);
 assert.equal(t.cash,45);assert.equal(CF.held45(w,t),44);
});

test('Weekherstel · betaal alleen het werkelijk opeisbare loon tijdens een open schikking',()=>{
 const {w,t}=day119('c8',5,fixed);
 const bill=exitOffer(w,t),wallet=w.private21.cash;
 const a=V.report11(w,t),plan=G.recoveryPlan44(w,t);
 assert.equal(a.shortfall,5);assert.equal(a.settlement45,44);
 assert.equal(plan.gap,8.970);assert.equal(plan.shortfall,5);
 assert.deepEqual(plan.choice,['training']);
 V.distress22(w);
 assert.equal(t.flows.liquidation,48);assert.equal(t.cash,43);
 assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,44);
 assert.equal(w.private21.cash,wallet);
 assert.ok((t.watch11?.level||0)<2&&!t.watch11?.ban);
 pay(w,37);
 assert.equal(t.cash,plan.after);assert.equal(t.salaryDue22,44);
 const offer=bill.settlement34.offer,afterPayroll=w.private21.cash;
 assert.ok(CF.decide(w,t,bill,'accept',offer));
 assert.equal(t.salaryDue22,0);assert.equal(t.cash,round(plan.after-offer));
 assert.equal(round(w.private21.cash-afterPayroll),offer);
 assert.equal(CF.decide(w,t,bill,'accept',offer),false);
});

test('Weekherstel · weigeren of verstrijken maakt het hele bedrag opeisbaar, instemmen uitsluitend de schikking',()=>{
 for(const action of ['accept','reject','expired']){
  const {w,t}=day119('c8',0);delete t.watch11;
  const bill=exitOffer(w,t),wallet=w.private21.cash,offer=bill.settlement34.offer;
  if(action==='expired'){
   // No intervening world steps. Isolate the deadline and credit the
   // full settlement when the former club has money available again.
   w.day=126;CF.tick(w);assert.equal(CF.held45(w,t),44);
   w.day=127;CF.tick(w);
   assert.equal(CF.decide(w,t,bill,'accept',offer),false);
  }else assert.ok(CF.decide(w,t,bill,action,offer));
  const price=action==='accept'?offer:44;
  assert.equal(CF.held45(w,t),0);
  assert.equal(V.report11(w,t).arrears,price);
  assert.equal(t.salaryDue22,price);
  if(action==='expired'){
   assert.equal(V.permit11(w,t,'transfer',1,0).ok,false);
   assert.ok(D.recoverySale11(w,t));
   t.cash=44;D.settleSalary22(w,t);D.settleSalary22(w,t);
   assert.equal(t.cash,0);assert.equal(t.salaryDue22,0);
   assert.equal(round(w.private21.cash-wallet),44);
   continue;
  }
  const plan=G.recoveryPlan44(w,t);
  assert.ok(plan.proceeds>=price);
  V.distress22(w);V.distress22(w);
  assert.equal(t.flows.liquidation,plan.proceeds);assert.equal(t.salaryDue22,0);
  assert.equal(t.cash,round(plan.proceeds-price));
  assert.equal(round(w.private21.cash-wallet),price);
  assert.ok((t.watch11?.level||0)<2);
 }
});

test('Herfinanciering · een open afkoopsom wordt eenmaal gereserveerd, nooit vervroegd gefinancierd',()=>{
 for(const held of [20,700]){
  const w=structuredClone(fixed),t=w.teams.c5;
  w.day=3;
  F.sponsorAction42(w,t,'search',null,0,true);
  assert.match(F.sponsorAction42(w,t,'sign',0,0,true),/tekent/);
  t.cash=-12;t.playerDue11=5;
  const bill=exitOffer(w,t,held),before=structuredClone([t,w.private21]);
  const p=F.agree11(w,t);
  assert.deepEqual([t,w.private21],before);
  if(held===700){
   assert.equal(p.ok,false);
   assert.equal(F.agree11(w,t,true).ok,false);
   assert.deepEqual([t,w.private21],before);
  }else{
   assert.ok(p.ok);assert.equal(p.amount,17);assert.equal(p.salary,5);assert.equal(p.overdraft,12);
   assert.deepEqual(F.agree11(w,t,true),p);
   assert.equal(t.debt20,17);assert.equal(t.cash,0);assert.equal(t.playerDue11,0);
   assert.equal(t.salaryDue22,20);assert.equal(CF.held45(w,t),20);
   assert.ok(t.unpaid22.includes(bill));assert.deepEqual(w.private21,before[1]);
   assert.equal(F.agree11(w,t,true).ok,false);
   assert.equal(t.flows.principal20,17);
  }
 }
});


test('Weekherstel · bij dezelfde achterstand verschuift één dag bedenktijd de afkoopsom voorbij de volgende loonronde',()=>{
 for(const day of [114,115]){
  const w=structuredClone(fixed),t=w.teams.c8;
  t.cash=0;w.day=day;
  const bill=exitOffer(w,t);
  assert.equal(bill.settlement34.dueDay,day+7);
  t.cash=1e5;pay(w,36);late(w,t,5);
  const a=G.recoveryPlan44(w,t),expires=day===114;
  assert.equal(a.day,122);assert.equal(a.shortfall,5);
  assert.equal(CF.held45(w,t),44);
  assert.equal(CF.held45(w,t,a.day),expires?0:44);
  assert.equal(a.gap,expires?52.970:8.970);
  assert.deepEqual(a.choice,[expires?'academy':'training']);
  V.distress22(w);
  assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,44);
  assert.equal(t.cash,a.proceeds-5);
  pay(w,37);
  assert.equal(t.cash,a.after);
  assert.equal(t.cash,expires?5.030:38.892);
  assert.equal(t.salaryDue22,expires?0:44);
  w.day=123;CF.tick(w);CF.tick(w);
  assert.equal(t.cash,expires?5.030:0);
  assert.equal(t.salaryDue22,expires?0:5.108);
  assert.equal(V.report11(w,t).arrears,expires?0:5.108);
  assert.equal(V.report11(w,t).settlement45,0);
 }
});
