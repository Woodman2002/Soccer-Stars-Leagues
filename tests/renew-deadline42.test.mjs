import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {world_career:C,world_deals:D,world_finance:F,world_market:M}=await engine();
const sample=C.createWorld('c0',23901);

// Isolate the final review. The previous week's wages are settled, no
// further game can be won. This is a controlled comparison, not a replay
// of the full season. Only the other player's remaining term differs.
function deadline(otherYears){
 const w=structuredClone(sample),t=w.teams.c235;
 const p=t.roster.find(q=>q.id==='p7r16hw-1'),other=t.roster.at(-1);
 assert.equal(p.name,'Elias Renard');assert.notEqual(p,other);
 w.day=D.payDay11(w,52);w.fixtures=[];
 for(const a of t.roster)a.contract=2;
 p.contract=1;p.week17=.198;
 other.contract=otherYears;other.week17=1.312;
 other.mood17.promise20={kind:'sale'};
 t.cash=300;F.licence9(w,t);F.month11(w,1);D.payroll21(w,1,t);
 t.cash=100; // Tussen de kasbehoeften van de twee loonplannen.
 assert.ok(F.closingRoom41(w,t)>0);
 const d=D.retention20(w,t,p);
 assert.ok(d.starter&&d.retain&&d.pressure>0);
 return {w,t,p,other,d};
}

test('Bij gelijktijdig aflopende contracten kan de club de gedekte verlenging echt tekenen',()=>{
 const {w,t,p,other,d}=deadline(1);
 const deal=D.renewPlan20(w,t,p,d);
 assert.ok(deal&&deal.weekly>p.week17&&deal.years>1);
 assert.equal(D.renewPermit11(w,t,p,deal.fee,deal.weekly,deal).ok,true);
 const previous=p.week17,annual=F.wagePlan10(w,t).weekly*52;
 // The old whole-squad check would veto this very agreement.
 assert.equal(M.wageCover11(w,t,deal.weekly-previous,deal.fee),false);
 const plan=F.commitment42(w,t,p,{...deal,renew:true,priority:true});
 assert.ok(plan.ok&&plan.rows[1].cash>0);
 assert.equal(plan.rows[1].payroll,F.round9(annual+52*(deal.weekly-previous-other.week17)));
 const cash=t.cash,booked=F.playerCost11(w,t).payroll;
 M.finalReview42(w,t);
 assert.equal(p.contract,deal.years);assert.equal(p.week17,deal.weekly);
 assert.equal(other.contract,1);assert.equal(t.cash,cash-deal.fee);
 assert.equal(F.playerCost11(w,t).payroll,booked);
});

test('Als het andere loon doorloopt weigert de meerjarentoets dezelfde verlenging',()=>{
 const open=deadline(1),{w,t,p,d}=deadline(2);
 const deal=D.renewPlan20(open.w,open.t,open.p,open.d);
 assert.ok(deal);assert.equal(t.cash,open.t.cash);
 assert.equal(F.wagePlan10(w,t).weekly,F.wagePlan10(open.w,open.t).weekly);
 const plan=F.commitment42(w,t,p,{...deal,renew:true,priority:true});
 assert.ok(plan.rows[0].cash>0&&plan.rows[1].cash<0);
 const consent=D.renewPermit11(w,t,p,deal.fee,deal.weekly,deal);
 assert.ok(!consent.ok&&consent.reason);
 assert.equal(D.renewPlan20(w,t,p,d),undefined);
 const cash=t.cash,old=p.week17;
 M.finalReview42(w,t);
 assert.equal(p.contract,1);assert.equal(p.week17,old);assert.equal(t.cash,cash);
});

test('Een eenzijdige optie gebruikt het bestaande loon en dezelfde contractduur bij de betaaltoets',()=>{
 for(const years of [1,2]){
  const {w,t,p}=deadline(years);
  p.terms20={...p.terms20,extend:true};
  const old=p.week17,cash=t.cash;
  const consent=D.renewPermit11(w,t,p,0,old,{years:2,options20:{...p.terms20,extend:false}});
  assert.equal(consent.ok,years===1);
  M.finalReview42(w,t);
  assert.equal(p.contract,years===1?2:1);assert.equal(p.terms20.extend,years!==1);
  assert.equal(p.week17,old);assert.equal(t.cash,cash);
 }
});
