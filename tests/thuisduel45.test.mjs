import {calendar48} from './kalender48.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_training:T,world_market:M}=await engine();
const sample=C.createWorld('c0',23901),round=F.round9;
// The original medical sample needs all seven home dates before
// normal recovery, one after early recovery. Exercise both calendars.
const distributed=structuredClone(sample);
calendar48(sample,'c246');
for(const w of [sample,distributed]){w.day=18;F.saleDay9(w);w.day=35}
const terms={years:1,weekly:.068,fee:0};
function fixture(source=sample){
 const w=structuredClone(source),t=w.teams.c246,p=w.free[0];
 // Real tariffs, issued passes, pay dates and construction records.
 // A small injured squad with binding wages and no current arrears.
 t.roster.splice(5);t.roster[0].injuredUntil=148;
 t.roster[2].week17+=6;t.cash=202;
 const home=w.fixtures.filter(f=>f.h===t.id&&t.commerce9.covered.includes(f.id));
 return {w,t,p,home,s:t.commerce9};
}
const preview=(w,t,p,options={})=>F.commitment42(w,t,p,{...terms,...options});

test('Vroege en verwachte medische terugkeer geven verschillende restituties, twee gelijke openbare ramingen zijn uitwisselbaar',()=>{
 const {w,t,p,home,s}=fixture(),injured=t.roster[0];
 const time=T.health21.interval14(t,injured,w.day);
 const remaining=home.filter(f=>f.day>=w.day+time.low).length;
 assert.equal(remaining,1);
 let refund=s.deferred;
 for(let i=0;i<remaining;i++)refund=round(refund-round(refund/(7-i)));
 const result={dates:0,refund:s.deferred,risk45:7,atRisk45:s.deferred,early45:refund};
 assert.deepEqual(F.passes45(w,t),result);
 assert.equal(F.gatePlan41(w,t,true),0);assert.equal(F.gatePlan41(w,t),0);
 assert.equal(F.budgetForecast(w,t).refund45,s.deferred);
 injured.injuredUntil--;
 assert.deepEqual(T.health21.interval14(t,injured,w.day),time);
 assert.deepEqual(F.passes45(w,t),result);
 // No use of an unavailable or unsigned extra body in the baseline.
 assert.equal(F.passes45(w,t,p,terms).refund,0);
 assert.deepEqual(F.passes45(w,t),result);
});
test('Een kort contract kan een verlies beperken bij dezelfde betaalbare lasten voor AI en speler',()=>{
 const {w,t,p,s}=fixture();
 const money=t.cash,flows={...t.flows},gate=t.gateIncome;
 const base=F.commitment42(w,t).rows[0];
 const approval=preview(w,t,p),a=approval.rows[0],h=a.home45;
 assert.ok(approval.ok&&h.relief&&a.cash<0&&a.cash>base.cash&&h.security>=h.gap);
 assert.equal(h.cost,2.811);assert.equal(h.refund,s.deferred);
 assert.equal(round(t.cash+a.income-a.fixed-a.payroll-a.instalments),a.cash);
 assert.equal(round(base.downside-a.downside),h.cost);
 assert.ok(approval.warning&&h.cost<h.protected&&h.protected<h.refund);
 const plan=F.paymentCalendar43(w,t,p,terms,approval)[0];
 assert.ok(plan.events.filter(e=>e.kind!=='close').every(e=>e.cash>=0&&e.cash<=e.without));
 assert.equal(plan.events.at(-1).without,base.cash);
 const human={...w,club:t.id,employer22:t.id,unemployed20:false};
 const owner={...w,owner21:{...w.owner21,active:t.id}};
 for(const v of [human,owner]){
  const own=preview(v,t,p);assert.ok(own.ok&&own.warning);assert.deepEqual(own.rows[0],a);
 }
 assert.equal(t.cash,money);assert.deepEqual(t.flows,flows);assert.equal(t.gateIncome,gate);
 assert.equal(t.commerce9.deferred,h.refund);
});
test('Een euro tekort op een nieuwe betaaldag blokkeert de extra toestemming. Toekomstig publiek is geen krediet',()=>{
 const {w,t,p}=fixture();
 const last=()=>F.paymentCalendar43(w,t,p,terms)[0].events.at(-2);
 t.cash=round(t.cash-last().cash);
 assert.ok(last().cash===0&&preview(w,t,p).ok);
 t.cash=round(t.cash-.001);
 assert.ok(last().without>0);assert.equal(last().cash,-.001);
 assert.equal(preview(w,t,p).ok,false);
 w.globe20.bills=[{to:t.id,from:'c0',amount:150,year:w.year,day:w.day+1}];
 assert.equal(preview(w,t,p).ok,false);
});
test('Alleen een aanwijsbare inzetbare vijfde speler kan het geraamde verlies beperken',()=>{
 const {w,t,p,home}=fixture();
 const denied=()=>assert.ok(!preview(w,t,p).rows[0].home45);
 assert.equal(preview(w,t,{...p,id:'verzonnen'}).rows[0].home45,undefined);
 assert.equal(preview(w,t,t.roster[1]).rows[0].home45,undefined);
 p.suspended20=w.day+1;denied();delete p.suspended20;
 p.injuredUntil=w.day+1;denied();delete p.injuredUntil;
 assert.equal(preview(w,t,p,{start:164}).rows[0].home45,undefined);
 assert.equal(preview(w,t,p,{summer42:true}).rows[0].home45,undefined);
 const removed=t.roster.pop();denied();t.roster.push(removed);
 for(const f of home)w.teams[f.a].roster.splice(4);
 denied();
});
test('Een gesloten overeenkomst, terugkeer of einde huur verandert alleen de werkelijk bereikbare speeldagen',()=>{
 const {w,t,p,home}=fixture();
 const seller=w.teams.c1,arrival=seller.roster[0],at=home[3].day;
 w.forward14=[{id:arrival.id,from:seller.id,to:t.id,start:at,weekly:1,fee:0,signing:0}];
 assert.equal(F.passes45(w,t).dates,4);assert.equal(F.passes45(w,t,p,terms).dates,7);
 w.forward14=[];
 t.roster[1].loan={owner:'c0',end42:at};
 assert.equal(F.passes45(w,t,p,terms).dates,3);
 delete t.roster[1].loan;
 home[0].withdrawn22=true;home[1].sc=[3,0];home[1].forfeit14={};
 const x=F.passes45(w,t),z=F.passes45(w,t,p,terms);
 assert.equal(z.dates,5);assert.equal(x.risk45,5);
 assert.equal(round(x.refund-z.refund),x.atRisk45);
 assert.ok(z.refund>0);assert.equal(preview(w,t,p).rows[0].home45.refund,x.atRisk45);
});
test('Geen onbeperkte uitwijkroute via clausules, duur, toezicht, bestaande schuld of schijnbaar bezit',()=>{
 const {w,t,p}=fixture();
 for(const x of [{years:2},{fee:180},{instalment:1},{options20:{extend:true}},{options20:{promotion:5}},{options20:{appearance:1}}])
  assert.equal(preview(w,t,p,x).ok,false,JSON.stringify(x));
 t.watch11={level:6,ban:true};assert.equal(preview(w,t,p).ok,false);
 assert.equal(M.permitBid11(w,t,0,terms.fee,terms.weekly).ok,false);delete t.watch11;
 t.playerDue11=.001;assert.equal(preview(w,t,p).ok,false);delete t.playerDue11;
 t.debt20=500;assert.equal(preview(w,t,p).ok,false);delete t.debt20;
 const before=preview(w,t,p).rows[0].home45;
 assert.equal(before.security,Object.keys(G.buildings).reduce((n,k)=>n+(k==='stand'?0:G.saleValue(w,t,k)),0));
 for(const k of Object.keys(G.buildings))if(k!=='stand')t.site37[k].book=0;
 const refused=preview(w,t,p);
 assert.equal(refused.rows[0].home45.security,0);assert.equal(refused.ok,false);
 const owner={...w,owner21:{...w.owner21,active:t.id}};
 assert.equal(preview(owner,t,p,{delegated:true}).ok,false);
 assert.ok(preview(owner,t,p).ok&&preview(owner,t,p).warning);
});
test('Variabele sponsoring, abonnementen en losse verkoop blijven verschillende inkomsten',()=>{
 const {w,t,s,home}=fixture();
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id||home.includes(f));
 s.partner='vast';s.deal=100;assert.equal(F.sponsor9(w,t),100);
 s.partner='publiek';assert.equal(F.sponsor9(w,t),54);assert.equal(F.guaranteedSponsor11(w,t),54);
 s.seats=100;s.total=50;assert.equal(F.sponsor9(w,t),85);
 delete t.roster[0].injuredUntil;
 const expected=F.gatePlan41(w,t,true);
 assert.equal(F.passes45(w,t).refund,0);
 assert.equal(F.gatePlan41(w,t),round(s.money+expected));
 t.roster[0].injuredUntil=148;
 F.licence9(w,t);const cash=t.cash,prior=t.gateIncome||0;
 F.endSales9(w,t);assert.equal(t.cash,round(cash-s.money));assert.equal(t.gateIncome,round(prior-s.money));
 F.endSales9(w,t);assert.equal(t.cash,round(cash-s.money));
 assert.equal(F.passes45(w,t).refund,0);assert.equal(F.gatePlan41(w,t,true),0);
});

test('Een gespreid programma dekt ook de late thuisbeurten zodra het herstel dat toelaat',()=>{
 const {w,t,p,home,s}=fixture(distributed);
 const interval=T.health21.interval14(t,t.roster[0],w.day);
 const remaining=key=>home.filter(f=>f.day>=w.day+interval[key]).length;
 const normal=remaining('estimate'),early=remaining('low');
 assert.equal(home.length,7);
 assert.ok(normal>0&&early>normal&&early<home.length);
 const refund=count=>{
  let amount=s.deferred;
  for(let i=0;i<count;i++)amount=round(amount-round(amount/(7-i)));
  return amount;
 };
 const expected=refund(normal);
 assert.deepEqual(F.passes45(w,t),{dates:normal,refund:expected,risk45:7-normal,atRisk45:expected,early45:refund(early)});
 assert.equal(F.passes45(w,t,p,terms).refund,0);
 assert.equal(F.budgetForecast(w,t).refund45,expected);
 assert.ok(F.gatePlan41(w,t,true)>0);
 const last=home.at(-1),arrival=w.teams.c1.roster[0];
 w.forward14=[{id:arrival.id,from:'c1',to:t.id,start:last.day,weekly:1,fee:0,signing:0}];
 assert.equal(F.passes45(w,t).dates,normal);
});
