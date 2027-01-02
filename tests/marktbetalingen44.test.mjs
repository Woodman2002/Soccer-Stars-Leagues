import {oudeBeginstand} from './beginstand.mjs';
// Dijon en Mirandés worden getoetst op de historische grensbedragen voor loon en huur.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_market:M,world_finance:F}=await engine();
const sample=C.createWorld(null,23901);
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' / '+expected);
function paid(w,t,n){
 for(let week=1;week<=n;week++){
  w.day=D.payDay11(w,week);t.cash=100;
  F.month11(w,week/52);D.payroll21(w,week/52);
 }
}
test('Dijon vergelijkt twee haalbare verlengingen met dezelfde rol op de echte betaaldagen',()=>{
 const w=oudeBeginstand(23901,null),t=w.teams.c196;
 // With the opening squad the first term is four seasons. Give that
 // signing fee (€2k) the same €212 margin as the historical two-year job.
 paid(w,t,1);w.day=5;t.cash=2.212;t.debt20=17;
 const first=t.roster.find(a=>a.id==='pqv0co6-1'),p=t.roster.find(a=>a.id==='prezk24-7');
 F.splitPastWages(w,t,first.week17,t,1.848);
 first.week17=1.848;first.contract=3;
 const d=D.retention20(w,t,p),review={variants44:[]};
 const q=D.renewPlan20(w,t,p,d,undefined,review);
 const original=review.variants44.find(x=>x.decision==='possible'&&x.fee===2);
 const other=review.variants44.find(x=>x.decision==='possible'&&x.noAdvance);
 assert.ok(original&&other);
 assert.equal(q.fee,0);
 assert.equal(q.weekly,other.weekly);
 assert.equal(q.role,original.role);assert.equal(q.years,original.years);
 assert.ok(q.weekly>original.weekly);
 const signing={...q,weekly:original.weekly,fee:original.fee};
 const a=D.continuity42(w,t,p,d,signing),b=D.continuity42(w,t,p,d,q);
 assert.equal(a.timing.first,10);assert.equal(a.timing.day,17);
 assert.equal(b.timing,null);assert.ok(b.margin>a.margin);
 // The historical cash boundary uses an unemployed observer. Keeping a
 // club id alone cannot grant access to negotiations. Compare the same
 // terms from the club's authorised desk, preserving the AI's roster.
 const termsFor=desk=>M.renewalTerms(desk,p.id,q.years,q.role,q.weekly,q.options20);
 assert.ok(w.unemployed20);
 assert.equal(termsFor({...w,club:t.id}),null);
 const normal=termsFor({...w,club:t.id,unemployed20:null});
 assert.ok(normal);
 assert.ok(normal.accept&&normal.affordable);
 assert.equal(p.contract,1);assert.equal(t.cash,2.212);
 // With only the actual opening balance after the first renewal, the
 // original advance cannot be paid. The player can still be approached.
 t.cash=1.212;
 const next=D.renewPlan20(w,t,p,D.retention20(w,t,p));
 assert.equal(next.fee,0);assert.equal(next.years,q.years);
 // With funds the advance can survive. No automatic shift to wages.
 t.cash=100;
 assert.equal(D.renewPlan20(w,t,p,D.retention20(w,t,p)).fee,2);
});
function mirandes(){
 const w=oudeBeginstand(23901,null),t=w.teams.c133,s=w.teams.c121;
 // A complete bench. Reproduce the payroll and a quoted wage split,
 // without importing a replay or running the game clock.
 t.roster[0].week17=2.678;t.roster[6].week17=.994;
 paid(w,t,3);w.day=13;t.cash=2.34;t.debt20=13;
 const p=s.roster.find(a=>a.id==='p117cyjp-6');
 p.contract=3;p.week17=2.233;p.mood17.role=1;
 const r=R.report9(w,t,p),depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 assert.equal(R.building42(w,t,need),null);
 return {w,t,s,p,r,need};
}
function mirandesReports(published){
 const {w,t,s,p,r}=mirandes();
 const terms={share:.75,fee:0};
 // The first observation was measured with worker 7f445440cb9b. The
 // historical comparison (dc394cfc) had confidence, but no margin49.
 const latest={...r};
 if(published){
  assert.equal(latest.margin49,2.75);
  assert.equal(latest.margin49,M.margin49(p,latest.confidence));
 }else delete latest.margin49;
 const earlier={...latest,power:67,mass:56,stamina:57,week17:3.141410662425402};
 assert.equal(p.name,'Darwin Yotún');
 assert.equal(p.week17,2.233);
 assert.deepEqual([r.power,r.aim,r.mass,r.stamina,r.confidence],[68,81,57,58,55]);
 function assess(risk,report){
  t.board20.risk=risk;
  const review=L.review42(w,s,t,p,report),pact=L.offer27(w,s,t,p,terms.share,false,{goal:83,rights:1,refund42:'none',cause42:'any'},0,review);
  assert.ok(pact.ok&&L.loanPermit11(w,t,p,terms).ok);
  const q=L.tenant42(w,t,p,pact,terms,review);
  if(published){
   // Keep the offer, wage, confidence and financial checks fixed. In this
   // covered squad the lower estimate replaces the smaller generic discount.
   const prior={...report};
   delete prior.margin49;
   const old=L.tenant42(w,t,p,pact,terms,{...review,report:prior});
   assert.deepEqual(q.timing,old.timing);
   assert.equal(q.burden,old.burden);
   const exact={...prior,confidence:100},low={...exact},plan=review.depth.plan;
   for(const key of ['power','aim','mass','stamina'])low[key]-=report.margin49;
   const [central,downside]=[exact,low].map(x=>R.recruitScore(t,x,0,review.need,true));
   const adjusted=central-(central-downside)*(1-plan.risk)*plan.insight;
   assert.ok(adjusted<old.interest&&old.interest<central);
   close(q.interest,adjusted);
   close(old.score-q.score,old.interest-q.interest);
  }
  return q;
 }
 t.board20.risk=.1;
 assert.equal(L.loanPermit11(w,t,p,terms).ok,false);
 const [past,now]=[earlier,latest].map(report=>{
  const daring=assess(.983,report),caution=assess(.35,report);
  for(const q of [daring,caution]){
   assert.equal(q.timing.day,17);
   assert.equal(q.timing.without,.094);
   assert.equal(q.timing.extra,1.675);
   assert.equal(q.timing.peak,1.769);
   assert.equal(q.unfunded,false);
  }
  assert.ok(daring.timing.penalty<caution.timing.penalty);
  assert.ok(daring.score>0&&daring.score>caution.score);
  return {daring,caution};
 });
 assert.ok(past.caution.score<0&&past.caution.score+past.caution.timing.penalty>0);
 assert.ok(now.caution.interest>past.caution.interest);
 assert.ok(now.caution.score>past.caution.score);
 for(const key of ['daring','caution']){
  assert.equal(now[key].timing.penalty,past[key].timing.penalty);
  assert.equal(now[key].burden,past[key].burden);
 }
 t.cash=5;
 for(const report of [earlier,latest]){
  const safe=assess(.35,report);
  assert.equal(safe.timing,null);
  assert.ok(safe.score>0);
 }
 return {past,now};
}
test('Mirandés zonder gepubliceerde scoutmarge. Het tweede rapport maakt nulhuur bij hetzelfde loon aantrekkelijk',()=>{
 const {now}=mirandesReports(false);
 assert.ok(now.caution.score>0);
});
test('Mirandés met scoutmarge. Bij nulhuur weegt het loonrisico voor het behoedzame bestuur ook na het tweede rapport zwaarder',()=>{
 const {now}=mirandesReports(true);
 assert.ok(now.caution.score<0&&now.caution.score+now.caution.timing.penalty>0);
});
test('Een gedeeltelijke betaling en een tweede bod tellen alleen voor de relevante loonronde',()=>{
 const {w,t,r,need}=mirandes();
 const deal={willing:true,years:1,weekly:1,fee:0,role:3};
 const evaluate=other=>R.strategy42(w,t,r,need,12,{deal,fee:2,now:1,...other});
 t.cash=4.5;
 const a=evaluate(),b=evaluate({held:.2,heldPay:.1});
 assert.equal(a.instalment,1);
 assert.equal(a.timing,null);
 assert.equal(b.timing.extra,.234);
 assert.equal(b.timing.without,0);
 close(b.timing.penalty,F.payPressure44(w,t,r,{...deal,fee:1},{held:.2,heldPay:.1}).penalty);
 t.cash=2.34;
 const all=evaluate(),free=evaluate({fee:0,now:0});
 assert.equal(all.timing.extra,2);assert.equal(free.timing.extra,1);
 assert.equal(all.timing.without,.094);
 assert.ok(Number.isFinite(all.score));assert.ok(all.penalty>=all.timing.penalty);
 assert.equal(t.cash,2.34);
});
test('Dijon houdt rekening met een eigen lopend bod, ook na herladen',()=>{
 const w=oudeBeginstand(23901,null),t=w.teams.c196;
 paid(w,t,1);w.day=5;t.cash=2.212;t.debt20=17;
 const first=t.roster.find(a=>a.id==='pqv0co6-1'),p=t.roster.find(a=>a.id==='prezk24-7');
 F.splitPastWages(w,t,first.week17,t,1.848);
 first.week17=1.848;first.contract=3;
 const terms={role:2,years:2,fee:1,weekly:.599,renew:true};
 assert.equal(F.payPressure44(w,t,p,terms),null);
 w.tenders28=[{buyer:t.id,id:'andere',owner:'free',year:1,due:7,until:7,fee:0,deal:{weekly:.1,fee:1}}];
 const pressure=F.payPressure44(w,t,p,terms);
 // The first player saves €16/week, the second €15, both from
 // halfway through week 2. Cumulative wages in week 5 are €60,111.50.
 // The pending signing holds a further 3.5 weeks of €100 and €1,000.
 const day17=F.paymentCalendar43(w,t,p,terms)[0].events.find(x=>x.day===17&&x.kind==='pay');
 const payroll=Math.round(12013*5+1.5*(16+15));
 assert.equal(payroll,60112);
 const available=2212-1000+(62821-12564)-(payroll-12044)-(3654-731);
 assert.equal(available,478);
 assert.equal(day17.cash,available/1000);
 assert.deepEqual([pressure.first,pressure.day,pressure.peak],[7,17,(1000+350-available)/1000]);
 assert.equal(pressure.extra,.872);
 assert.equal(pressure.without,0);
 const copy=JSON.parse(JSON.stringify(w));
 assert.deepEqual(F.payPressure44(copy,copy.teams.c196,p,terms),pressure);
 assert.equal(F.payPressure44(w,t,p,{...terms,weekly:.608,fee:0}),null);
 assert.equal(F.payPressure44(w,t,p,terms,{held:0,heldPay:0}),null);
 const d=D.retention20(w,t,p);
 close(D.continuity42(w,t,p,d,terms).timing.penalty,pressure.penalty);
 assert.equal(t.cash,2.212);
});
test('Gelijktijdige voorstellen horen op de juiste rekening en betaaldag, zonder gedeelde kas tussen de twee functies',()=>{
 const {w,t,s,p}=mirandes();
 w.unemployed20=null;w.club=t.id;w.owner21={active:s.id};
 const offer=(id,bid,week17,signing=0)=>({id,bid,week17,signing,owner:'c8',expires:w.day,flags:{split:true},state:'open'});
 const owner=D.office42(w,s);
 w.offers=[offer('a',55,.4,1),{...offer('b',900,12),state:'counter'},{...offer('expired',800,19),expires:w.day-1}];
 owner.offers=[offer('c',30,2)];
 w.tenders28=[{id:p.id,buyer:t.id,owner:s.id,year:w.year,due:15,until:17,fee:7,deal:{weekly:1,fee:2,options20:{split:true}}},
  {id:'old',buyer:t.id,year:w.year-1,fee:300}];
 w.crossBids42=[{id:'d',from:'extABC',to:t.id,year:w.year,due:15,fee:6,weekly:.25,sign:0,loan:true}];
 w.preBids42=[{id:'e',to:t.id,due:15,year:w.year,weekly:3,sign:4}];
 const calc=(world,team,except)=>{const a=F.liveOffers44(world,team,except);return [a.held,a.heldLater,a.heldPay,a.futurePay]};
 for(const view of [w,owner]){
  assert.deepEqual(calc(view,t),[45,30,1.65,3]);
  assert.deepEqual(calc(view,s),[15,15,2,0]);
  assert.deepEqual(calc(view,t,p.id),[39,27,.65,3]);
 }
 assert.equal(t.cash,2.34);assert.equal(w.globe20.bills.length,0);
});
test('Uitgestelde koopsom blijft een last voor de volgende opening, ook bij ruime jaaromzet',()=>{
 const {w,t,r}=mirandes();
 const terms={fee:1,weekly:1,years:2},projected=F.commitment42(w,t,r,terms);
 const later=projected.rows[1].dayOne44;
 assert.ok(projected.ok&&later>1);
 assert.ok(Number.isFinite(R.funding42(w,t,r,terms,0,0,projected,0,1)));
 assert.equal(R.funding42(w,t,r,terms,0,0,projected,0,later+1),Infinity);
});
test('Loon na een gesloten venster en een bod voor dezelfde speler worden niet tweemaal gereserveerd',()=>{
 const {w,t,s,p}=mirandes();
 w.day=100;
 w.tenders28=[{id:p.id,buyer:t.id,owner:s.id,year:w.year,due:103,until:103,fee:2,deal:{weekly:.7,fee:1}}];
 assert.ok(M.deferred14(w,s.id));
 w.preBids42=[{id:p.id,to:t.id,year:w.year,due:103,sign:4,weekly:1.2}];
 const a=F.liveOffers44(w,t);
 assert.deepEqual([a.held,a.heldPay,a.delayedPay,a.futurePay],[4,.7,.7,.5]);
 const terms={fee:1,weekly:1,years:1};
 const row={year:w.year,remaining:true,cash:4+52*.7*(1-D.portion11(w,164))};
 const projected={ok:true,years:0,today:50,rows:[row]};
 const exposure=delayed=>R.funding42(w,t,p,terms,a.held,a.heldPay,projected,a.futurePay,a.heldLater,delayed);
 assert.equal(exposure(0),Infinity);
 assert.ok(Number.isFinite(exposure(a.delayedPay)));
 row.cash-=.001;
 assert.equal(exposure(a.delayedPay),Infinity);
 w.day=104;
 assert.equal(F.liveOffers44(w,t).held,0);
});
test('Ook drie eenjarige contracten laten de lopende tweede termijn op de eerste dag van het nieuwe seizoen vrij',()=>{
 const w=structuredClone(sample),t=w.teams.c237;
 w.day=17;t.pending22=true;t.cash=500;
 t.roster.splice(2);
 for(const p of t.roster){p.week17=.1;p.contract=2}
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 const offers=w.free.slice(0,3).map(p=>({p,seller:null,fee:0,deal:{weekly:.2,years:1,fee:1,willing:true},fit:4}));
 const group=later=>R.package44(w,t,offers,0,0,later);
 const affordable=group(1);
 assert.ok(affordable.ok,affordable.reason);
 const impossible=group(affordable.cash+1);
 assert.equal(impossible.ok,false);
 assert.match(impossible.reason,/gelijktijdige aanvaarding/);
});
