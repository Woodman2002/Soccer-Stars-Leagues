import {oudeBeginstand} from './beginstand.mjs';
// Het onderzoek van p1ad8vj-7 gebruikt zijn oorspronkelijke rang en vijf aflopende contracten.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_market:M,world_deals:D,world_recruitment:R}=await engine();
const sample=oudeBeginstand(23901);

// Keep current quality and playing time fixed. The club has enough
// players today but another five contracts run out this summer.
function fixture(day=0,ban=false){
 const w=structuredClone(sample),t=w.teams.c1,p=t.roster.find(a=>a.id==='p1ad8vj-7');
 t.cash=100000;
 t.roster.forEach((x,i)=>{
  Object.assign(x,{contract:i<5?1:3,age:26,fit:100,potential:Math.max(x.potential,60)});
  if(i<5)x.mood17.promise20={kind:'sale'};
 });
 w.day=day;p.contract=1;p.week17=6.8;p.mood17.state=2;
 if(ban)t.watch11={ban:true,level:6};
 return {w,t,p};
}

test('Behoud · druk op de toekomstige bank kan het gesprek met een ontevreden reserve vervroegen',()=>{
 const {w,t,p}=fixture(),d=D.retention20(w,t,p);
 assert.ok(d.rank>5&&d.depth<0&&D.persona20(p).minutes>.72);
 assert.ok(d.shortage>0&&d.retain&&!d.exit);
 const q=D.renewPlan20(w,t,p,d);
 assert.ok(q?.willing&&D.continuity42(w,t,p,d,q).margin>0);
 const secure=fixture();
 for(const x of secure.t.roster)if(x!==secure.p)x.contract=3;
 const covered=D.retention20(secure.w,secure.t,secure.p);
 assert.equal(covered.shortage,0);assert.ok(covered.cover<d.cover);
 assert.ok(!R.attention14(w,t,'contract')&&R.watchCover42(w,t));
 const cash=t.cash;
 D.planWindow20(w);
 assert.equal(p.contract,q.years);assert.equal(p.week17,q.weekly);
 assert.equal(t.cash,cash-q.fee);
 assert.equal(p.mood17.state,2); // A signature does not fix a playing-time dispute.
 for(const x of t.roster.slice(0,5))assert.equal(x.contract,1);
});

test('Behoud · ook zonder basisplaats vóór het voorcontractvenster, nooit direct bij binnenkomst',()=>{
 for(const sameDay of [true,false]){
  const {w,t,p}=fixture(85);
  p.joined17=w.year;p.starts=0;
  p.role42={club:t.id,year:w.year,day:sameDay?w.day:1};
  assert.ok(!R.attention14(w,t,'contract')&&R.watchCover42(w,t));
  D.planWindow20(w);
  assert.equal(p.contract>1,!sameDay);
  if(!sameDay)assert.equal(p.role42.day,85);
 }
});

test('Behoud · bij toezicht mag een passende verlenging zonder premie of opslag ook op de slotdag',()=>{
 const {w,t,p}=fixture(172,true),d=D.retention20(w,t,p);
 assert.ok(d.shortage>0);
 const deal=D.renewPlan20(w,t,p,d);
 assert.ok(deal?.weekly>0&&deal.weekly<=p.week17&&deal.years>1);
 assert.equal(deal.fee,0);assert.equal(deal.options20.sign28,0);
 assert.equal(D.renewPermit11(w,t,p,1,deal.weekly,deal).ok,false);
 const cash=t.cash;
 M.finalReview42(w,t);
 assert.equal(p.contract,deal.years);assert.equal(t.cash,cash);
 assert.equal(p.week17,deal.weekly);assert.equal(p.role42.day,172);
 const user=fixture(172,true);
 user.w.club=user.t.id;
 M.finalReview42(user.w,user.t);
 assert.equal(user.p.contract,1);
 assert.ok(M.renew(user.w,user.p.id,deal.years,deal.role,deal.weekly,deal.options20));
 assert.equal(user.t.cash,t.cash);assert.equal(user.p.week17,p.week17);
 assert.deepEqual(user.p.terms20,p.terms20);
});

test('Behoud · dreigend verlies van invallers overstemt geen loonwens, vertrek of belofte',()=>{
 for(const refusal of ['loon','vertrek','verkoop']){
  const {w,t,p}=fixture(172,true);
  if(refusal==='loon')p.week17=.02;
  if(refusal==='vertrek')p.mood17.departure42={status:'open',noRenew:true};
  if(refusal==='verkoop')p.mood17.promise20={kind:'sale'};
  const d=D.retention20(w,t,p),cash=t.cash;
  assert.ok(d.shortage>0);
  if(refusal==='loon')assert.ok(d.retain&&!D.renewPlan20(w,t,p,d));
  if(refusal==='vertrek')assert.ok(d.exit&&!d.retain&&!d.bridge);
  M.finalReview42(w,t);
  assert.equal(p.contract,1);assert.equal(t.cash,cash);
 }
});
