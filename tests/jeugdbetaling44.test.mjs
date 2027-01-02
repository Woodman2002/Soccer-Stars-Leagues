import {oudeBeginstand} from './beginstand.mjs';
// De kasgrenzen voor p1gdhs1u-0 veronderstellen de loonlijst uit de eerdere start.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_recruitment:R,world_market:M,talent29:T}=await engine();
const sample=C.createWorld(null,23901);
sample.day=1;
C.academy14.open(sample);
const opening=oudeBeginstand(23901,null);
opening.day=1;C.academy14.open(opening);
function school(cash=17){
 const w=structuredClone(opening),t=w.teams.c93,p=T.list(w,t).find(p=>p.id==='p1gdhs1u-0');
 w.day=2;t.cash=cash;t.licenceYear9=w.year;
 const d=R.view14(w,t);
 return {w,t,p,d};
}
test('De eerste profaanbieding weegt de betaaldata, ook als het jaarbudget volstaat',()=>{
 const {w,t,p,d}=school();
 const q=T.ask(w,t,t,p,1.383,3);
 assert.equal(q.weekly,1.383);
 // The earlier wage remains available to a human. Different projected
 // minutes change the current proposal, never a submitted amount.
 const earlier=T.ask(w,t,t,p,1.424,3);
 assert.equal(earlier.weekly,1.424);
 assert.equal(earlier.fee,3);
 assert.equal(T.blocked(w,t,t,p,earlier),'');
 const timing=F.payPressure44(w,t,p,q),sport=T.wanted(w,t,t,p,d,R.recruitmentNeed(t,d));
 assert.equal(T.blocked(w,t,t,p,q),'');assert.ok(sport>0&&timing.penalty>sport);
 assert.equal(timing.without,0);assert.equal(timing.day,17);
 assert.equal(T.approach42(w,t,t,p,d),undefined);
 assert.ok(!p.race29&&t.cash===17);
 t.cash=100;
 const offer=T.approach42(w,t,t,p,R.view14(w,t));
 assert.equal(offer.q.years,3);assert.equal(offer.q.weekly,1.375);assert.equal(offer.q.fee,3);
 assert.equal(offer.q.role,q.role);assert.equal(q.role,1);
});
for(const exact of [null,1.383]){
 const label=exact?'eerder loon':'nieuw voorstel';
 test('Een open jeugdvoorstel reserveert alleen eigen middelen en bij vervangen nooit dubbel · '+label,()=>{
  const {w,t,p,d}=school(100);
  const bid=T.approach42(w,t,t,p,d).q;
  const offered=exact??bid.weekly;
  assert.equal(F.liveOffers44(w,t).held,0);
  assert.equal(T.offer(w,t,t,p,offered,bid.years,true),'');
  assert.equal(p.race29.due,6);
  const check=(v,fee,pay)=>{
   const t=v.teams.c93,a=F.liveOffers44(v,t),b=F.liveOffers44(v,t,p.id);
   assert.deepEqual([a.held,a.heldPay,b.held,b.heldPay],[fee,pay,0,0]);
   assert.equal(F.liveOffers44(v,v.teams.c95).held,0);
  };
  check(w,3,exact??1.375);
  check(JSON.parse(JSON.stringify(w)),3,exact??1.375);
  assert.equal(T.offer(w,t,t,p,1.424,3,true),'');
  check(w,3,1.424);
  check(JSON.parse(JSON.stringify(w)),3,1.424);
  assert.equal(T.offer(w,t,t,p,1.5,3,true),'');
  check(w,3,1.5);
  const date=p.race29.due;
  w.day=date+1;check(w,0,0);
  w.day=date;
  assert.equal(T.conclude(w,t,p),true);
  assert.equal(t.cash,97);assert.equal(p.week17,1.5);
  check(w,0,0);
 });
 test('Bij een tweede keuze tellen het tekengeld en de lonen pas vanaf de afgesproken beslisdag · '+label,()=>{
  const {w,t,p,d}=school(100);
  const q=T.approach42(w,t,t,p,d).q;
  const offered=exact??q.weekly;
  assert.equal(T.offer(w,t,t,p,offered,q.years,true),'');
  t.cash=20;
  const before=F.payPressure44(w,t,null,{fee:1});
  assert.ok(before);
  const mean=F.paymentCalendar43(w,t,p,{...q,weekly:offered,start:p.race29.due})[0].events.find(x=>x.day===17&&x.kind==='pay');
  assert.ok(mean.cash<0);
  assert.equal(before.without,-mean.cash);assert.equal(before.extra,1);
  assert.equal(before.reserved,3);assert.equal(before.reservedPay,exact??1.375);
  const other=t.roster[0],renew={weekly:other.week17,fee:1,renew:true};
  assert.equal(D.continuity42(w,t,other,D.retention20(w,t,other),renew).timing.without,before.without);
  assert.deepEqual(F.payPressure44(w,t,null,{fee:1},F.liveOffers44(w,t)),before);
  assert.equal(F.payPressure44(w,t,null,{fee:1},{held:0,heldPay:0}),null);
  t.cash=6;
  const low=F.payPressure44(w,t,null,{fee:1});
  assert.ok(low.first>=p.race29.due);
 });
}
function red(user){
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c1,p=T.list(w,t)[0];
 w.day=17; K.registration22(w);w.registered42=w.year;
 for(const a of t.roster){a.week17=.1;a.contract=2}
 w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;t.cash=-200;w.globe20.bills.push({year:w.year,day:22,to:s.id,from:t.id,amount:400});s.cash=10000;
 if(user){w.club=t.id;w.unemployed20=null}
 const q=T.ask(w,t,t,p);
 return {w,t,p,q,s};
}
test('Gedekt rood laat een eerste profcontract toe voor trainer en club. De rente start op de werkelijke betaaldag',()=>{
 for(const user of [true,false]){
  const {w,t,p,q}=red(user);
  assert.ok(q.accept&&q.fee>0);
  assert.ok(M.permitBid11(w,t,0,q.fee,q.weekly).ok&&F.commitment42(w,t,p,q).ok);
  assert.equal(T.blocked(w,t,t,p,q),'');
  const accrued=F.charges10(w,t).overdraftAccrued;
  assert.equal(T.offer(w,t,t,p,q.weekly,q.years,!user),'');
  if(p.race29){
   assert.equal(t.cash,-200);
   w.day=p.race29.due;
   const interest=F.charges10(w,t).overdraftAccrued;
   assert.ok(T.conclude(w,t,p));
   assert.equal(F.charges10(w,t).overdraftAccrued,interest);
  }else assert.equal(F.charges10(w,t).overdraftAccrued,accrued);
  assert.ok(t.roster.includes(p));
  assert.equal(t.cash,-200-q.fee);
 }
});
test('Een concrete betalingsachterstand, ban of verdwenen dekking houdt de overeenkomst tegen',()=>{
 for(const issue of ['achterstand','ban','ontvangst']){
  const {w,t,p,q}=red(false);
  if(issue==='achterstand')t.playerDue11=.1;
  if(issue==='ban')t.watch11={level:6,ban:true};
  if(issue==='ontvangst')w.globe20.bills.pop();
  assert.ok(T.blocked(w,t,t,p,q));
  assert.ok(T.offer(w,t,t,p,q.weekly,q.years,true));
  assert.equal(t.cash,-200);assert.ok(!t.roster.includes(p));
 }
});
test('Een kortere looptijd kan met beperkt risico nog aantrekkelijk zijn, zonder gedwongen akkoord',()=>{
 const {w,t,p,d}=school(22);
 const fit=T.wanted(w,t,t,p,d,R.recruitmentNeed(t,d));
 const a=T.approach42(w,t,t,p,d);
 assert.ok(a?.timing&&a.timing.extra>0&&a.score>0&&a.score<fit);
 assert.equal(a.q.years,1);assert.equal(a.q.fee,1);
 const q=T.ask(w,t,t,p,a.q.weekly,a.q.years);
 assert.equal(q.role,a.q.role);
 assert.deepEqual(F.payPressure44(w,t,p,q),a.timing);
 assert.ok(!p.race29);
});
test('Een andere bieder deelt alleen de beslisdatum. De eigen club ziet geen naam of bedragen in haar reservering',()=>{
 const w=structuredClone(sample),t=w.teams.c95,s=w.teams.c98;
 t.cash=2479;s.cash=1720;w.day=20;
 const p=T.list(w,t).find(a=>a.id==='p1gmrbub-1');
 assert.ok(T.seen(w,s,t,p));
 assert.equal(T.offer(w,s,t,p,5.986,2,true),'');
 assert.equal(p.race29.due,22);
 assert.equal(F.liveOffers44(w,t).held,0);
 assert.equal(F.liveOffers44(w,s).heldPay,5.986);
 assert.equal(T.offer(w,t,t,p,5.75,2,true),'');
 const a=F.liveOffers44(w,t);
 assert.equal(a.heldPay,5.75);
 const other=p.race29.offers.find(x=>x.club===s.id);
 other.weekly=9;other.fee=99;
 assert.deepEqual(F.liveOffers44(w,t),a);
 assert.equal(F.liveOffers44(w,s).held,99);
 assert.deepEqual(Object.keys(a.school[0]).sort(),['day','fee','weekly']);
 assert.equal(a.school[0].day,p.race29.due);
});
test('Een ingetrokken mandaat bevriest geen budget. Alleen de eigenaar kan het concept weer indienen',()=>{
 const w=structuredClone(sample),t=w.teams.c95;
 w.day=2;t.cash=2479;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 const p=T.list(w,t).find(a=>a.id==='p1gmrbub-1'),desk=D.office42(w,t);
 assert.ok(T.delegate42(w,t,true));
 assert.equal(T.offer(w,t,t,p,5.75,2,true),'');
 assert.equal(F.liveOffers44(desk,t).heldPay,5.75);
 assert.ok(T.delegate42(w,t,false));
 assert.equal(F.liveOffers44(w,t).held,0);
 assert.ok(T.delegate42(w,t,true));
 assert.equal(F.liveOffers44(desk,t).heldPay,0);
 assert.equal(T.offer(desk,t,t,p,5.75,2,false),'');
 assert.equal(F.liveOffers44(w,t).heldPay,5.75);
});
test('Aanvaarding blijft afhankelijk van de actuele dekking op de beslisdag',()=>{
 const {w,t,p,d}=school(100);
 const bid=T.approach42(w,t,t,p,d).q;
 assert.equal(T.offer(w,t,t,p,bid.weekly,bid.years,true),'');
 w.day=p.race29.due;t.cash=-10;
 assert.equal(T.conclude(w,t,p),false);
 assert.equal(F.liveOffers44(w,t).held,0);
 assert.equal(t.cash,-10);assert.ok(T.list(w,t).includes(p)&&!t.roster.includes(p));
});
test('Zonder historische tekenpremie volgt de reservering de huidige schoolofferte, ook na opnieuw laden',()=>{
 const {w,t,p,d}=school(100);
 const bid=T.approach42(w,t,t,p,d).q;
 assert.equal(T.offer(w,t,t,p,bid.weekly,bid.years,true),'');
 delete p.race29.offers[0].fee;
 const v=JSON.parse(JSON.stringify(w)),u=v.teams[t.id],a=T.list(v,u).find(x=>x.id===p.id);
 const q=T.ask(v,u,u,a,bid.weekly,bid.years);
 assert.ok(q.fee>0);
 assert.equal(F.liveOffers44(v,u).held,q.fee);
 assert.ok(!('fee' in a.race29.offers[0]));
});
