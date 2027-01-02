import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import {voorLoonstap49} from './startloon49.mjs';

const {world_career:C,world_deals:D,world_market:M,world_finance:F,world_abroad:B,world_loans:L}=await engine();
const sample=C.createWorld('c0',23901);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
const person=(w,id)=>w.teams.c0.roster.find(p=>p.id===id);

// Compare the same job. Change only the split between wages and an
// immediate payment. The player's minimum and the club's ability to fund
// an advance are separate checks, both passed before comparing scores.
function compare(t,p,a,b,weeks){
 assert.equal(a.role,b.role);
 assert.equal(a.years,b.years);
 assert.ok(a.willing&&b.willing,a.reason||b.reason);
 const first=D.package42(t,p,a),second=D.package42(t,p,b);
 assert.equal(first.bonus,0);assert.equal(second.bonus,0);
 close(weeks*a.weekly+a.fee,weeks*b.weekly+b.fee);
 close(first.guarantee,a.fee/weeks);
 close(second.guarantee,b.fee/weeks);
 close(first.score,second.score);
}

test('Bij een lopende verlenging tellen de resterende betaalweken, ook een gedeelte van een week',()=>{
 const w=structuredClone(sample),t=w.teams.c0,p=person(w,'p10ofj4h-4');
 assert.equal(p.contract,1);
 for(const [day,weeks,long=false] of [[0,156],[86,130],[90,128.75],[172,104],[160,130,true],[320,104,true]]){
  w.day=day;w.long16=long;
  // Only the payment calendar is under test here. Take the club's
  // actual role for this date and keep it fixed within each pair.
  const quote=D.proposal(w,t,p,t,3);
  const a=D.negotiate20(w,t,p,quote,{sign28:0}),b=D.negotiate20(w,t,p,quote,{sign28:4*weeks});
  close(quote.reference42,quote.weekly+quote.fee/weeks);
  compare(t,p,{...a,weekly:23},{...b,weekly:19},weeks);
  // The player's reservation wage can still discount upfront money.
  // Nominally equal cash does not force both proposals to qualify.
  assert.ok(a.minimum>b.minimum&&a.minimum-b.minimum<4);
  assert.ok(D.response42(w,t,p,a,23).agreed&&D.response42(w,t,p,b,19).agreed);
 }
 w.long16=false;w.day=172;
 const expired=D.proposal(w,t,p,t,1,7);
 if(expired)assert.ok(Number.isFinite(expired.reference42)&&Number.isFinite(D.package42(t,p,expired).score));
 assert.equal(M.renewalTerms(w,p.id,1,7),null);
 w.finished=true;
 const q=D.proposal(w,t,p,t,3,7);
 close(q.reference42,q.weekly+q.fee/156);
 compare(t,p,{...q,weekly:23,fee:0},{...q,weekly:19,fee:624},156);
});

for(const [id,day,weeks,good,poor] of [
 ['p10ofj4h-4',172,104,19,18.5],
 ['p11iec7e-1',86,130,22.7,22.3],
 ['p11iec7e-1',172,104,22.9,22.3]
])test('De verdeling van dezelfde vaste beloning verandert de keuze tegen een geldig voorcontract niet · '+id+' dag '+day,()=>{
 const w=id==='p10ofj4h-4'?structuredClone(sample):oudeBeginstand(23901);
 w.day=day;
 const s=w.teams.c0,t=w.teams.c35,p=person(w,id);
 assert.equal(p.contract,1);
 const q=B.contract42(w,t,null,p,3);
 const bid={role:q.role,years:q.years,weekly:F.round9(q.weekly+5),sign:q.fee};
 const result=M.preBid42(w,t,s,p,bid);
 assert.ok(result.deal,result.reason);
 const [other]=M.preAlternatives42(w,p);
 assert.equal(other.buyer,t);
 close(D.package42(t,p,other.deal).guarantee,bid.sign/156);
 const pay=(weekly,fee)=>{
  const reply=M.renewalTerms(w,id,3,7,weekly,{sign28:fee});
  assert.ok(reply.affordable&&D.response42(w,s,p,reply,weekly).agreed,reply.reason);
  return {...reply,weekly:reply.offer};
 };
 for(const [weekly,accept] of [[poor,false],[good,true]]){
  const a=pay(weekly,0),b=pay(F.round9(weekly-2),2*weeks);
  compare(s,p,a,b,weeks);
  assert.equal(a.accept,accept,a.reason);assert.equal(b.accept,accept,b.reason);
 }
 const cash=s.cash,prior=p.week17,adjustment=s.payAdjustment||0;
 const sign=()=>M.renew(w,id,3,7,F.round9(good-2),{sign28:2*weeks});
 assert.ok(sign());assert.ok(!sign());
 assert.equal(w.preBids42.length,0);assert.equal(p.contract,3);
 close(cash-s.cash,2*weeks);
 close(s.payAdjustment-adjustment,(prior-p.week17)*(156-weeks));
 assert.equal(p.life20.events.filter(e=>e[0]===w.year&&e[1]===day&&e[2]==='Verlenging').length,1);
});

for(const [day,start,weeks] of [[0,0,156],[14,14,151.75],[26,26,148],[86,164,475/3],[164,164,475/3],[172,172,156]])
 test('Een aankoop op dag '+day+' telt loon vanaf aansluiting op dag '+start,()=>{
  const w=oudeBeginstand(23901),t=w.teams.c35,s=w.teams.c0,p=person(w,'p11iec7e-1');
  w.day=day;
  const q=D.proposal(w,t,p,s,3);
  const split=[1,3,4].find(n=>Number.isInteger(weeks*n)),fee=split*weeks;
  close(q.reference42,q.weekly+q.fee/weeks);
  const a=D.negotiate20(w,t,p,q,{sign28:0}),b=D.negotiate20(w,t,p,q,{sign28:fee});
  compare(t,p,{...a,weekly:17+split},{...b,weekly:17},weeks);
  assert.ok(D.response42(w,t,p,a,17+split).agreed&&D.response42(w,t,p,b,17).agreed);
  const old=p.week17,playerCost=()=>F.playerCost11(w,t,1,true).payroll;
  const before=playerCost(),cash=t.cash;
  const deal=D.negotiate20(w,t,p,q,{sign28:52});
  w.incoming={owner:s.id,buyer:t.id,id:p.id,price:1500,until:day,deal17:deal};
  const offer=M.saleQuote(w,p.id);
  assert.ok(offer&&M.sell(w,p.id,offer),'Verkoop op dag '+day);
  if(start!==day){
   assert.equal(M.agreement14(w,p).start,start);
   w.day=start-1;M.processForward14(w);
   assert.ok(s.roster.includes(p));assert.equal(p.week17,old);
   close(playerCost(),before);
   w.day=start;M.processForward14(w);M.processForward14(w);
  }
  assert.ok(t.roster.includes(p));assert.ok(!s.roster.includes(p));
  assert.equal(p.week17,deal.weekly);
  close(cash-t.cash,offer.price+deal.fee);
  close((playerCost()-before)/p.week17+52*(p.contract-1),weeks);
 });

test('De afgesproken koopoptie omvat het tekengeld en het nieuwe loon gaat in bij overname',()=>{
 const w=voorLoonstap49('c16'),t=w.teams.c16,s=w.teams.c11,p=s.roster.find(a=>a.id==='p1maef6r-6');
 assert.ok(L.borrow(w,s.id,p.id,.75,true));
 const l=p.loan,offer=l.agreed17;
 assert.equal(offer.fee,0);
 assert.equal(D.package42(t,p,offer).guarantee,0);
 const start=L.optionDay14(w);
 w.day=start;
 // Isolate the option price and wage calendar from ticket sales.
 assert.equal(L.optionPermit14(w,t,p).ok,false);
 t.cash=F.round9(t.cash+600);
 const before=t.cash,prior=p.week17,adjustment=t.payAdjustment||0;
 assert.ok(L.buyLoan(w,p.id));
 assert.ok(!L.buyLoan(w,p.id));
 close(before-t.cash,l.option);
 assert.equal(p.week17,offer.weekly);
 assert.equal(p.contract,offer.years+1);
 const asLoan=prior*l.share*52*(D.portion11(w,start)-D.portion11(w,l.start));
 close(52*p.contract*p.week17+t.payAdjustment-adjustment-asLoan,(475/3)*p.week17);
});
