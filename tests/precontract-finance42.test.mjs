import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_finance:F,world_deals:D,world_market:M,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
const same=(x,y)=>assert.equal(F.round9(x),F.round9(y));
function fixture(){
 const w=structuredClone(sample),buyer=w.teams.c1,seller=w.teams.c2,p=seller.roster[0];
 w.day=110;buyer.cash=50000;
 p.contract=1;
 const signed={year:w.year,day:w.day,id:p.id,name:p.name,from:seller.id,to:buyer.id,
  weekly:3.125,role:5,years:3,signing:17,fee:0,start:173,summer42:true};
 const terms={fee:signed.signing,weekly:signed.weekly,years:signed.years,start:172,summer42:true};
 // Isolate the signed register from the negotiation and from day 0.
 // The market books the signing fee immediately, no deposit is created.
 function enter(){
  w.summer42=[signed];
  buyer.cash=F.round9(buyer.cash-signed.signing);
  F.flow(buyer,'fees',signed.signing);
 }
 return {w,buyer,seller,p,signed,terms,enter};
}

test('Voorcontract – geen loon of depot bij een bod, alleen tekengeld nu, gegarandeerde weken pas na de zomer',()=>{
 const {w,buyer:b,seller:s,p,signed:x,terms,enter}=fixture();
 const quote=()=>F.commitment42(w,b,p,terms);
 const budget=F.budgetForecast(w,b),annual=F.wagePlan10(w,b);
 const seller=F.budgetForecast(w,s),sellerPlan=F.wagePlan10(w,s);
 const payments=()=>[F.shortTerm42(w,b),F.shortTerm42(w,s),F.playerCost11(w,b),F.playerCost11(w,s)];
 const before=payments(),without=F.commitment42(w,b);
 w.preBids42=[{...x,sign:x.signing}];
 assert.deepEqual(F.commitment42(w,b),without);
 assert.deepEqual(F.budgetForecast(w,b),budget);
 assert.deepEqual(F.wagePlan10(w,b),annual);
 assert.deepEqual(payments(),before);
 const reviewed=quote();
 assert.ok(reviewed.ok);
 assert.equal(reviewed.years,x.years);
 assert.equal(reviewed.rows[0].payroll,without.rows[0].payroll);
 same(without.rows[0].cash-reviewed.rows[0].cash,x.signing);
 delete w.preBids42;
 enter();
 const plan=F.commitment42(w,b),current=F.budgetForecast(w,b);
 assert.deepEqual(payments(),before);
 assert.deepEqual(F.budgetForecast(w,s),seller);
 same(sellerPlan.weekly-F.wagePlan10(w,s).weekly,Q.wage(p));
 same(F.wagePlan10(w,b).weekly-annual.weekly,x.weekly);
 same(current.committed14-budget.committed14,x.weekly);
 same(current.summer42,x.weekly);
 same(budget.closing-current.closing,x.signing);
 assert.equal(current.futureCost14,budget.futureCost14);
 assert.equal(current.remaining11,budget.remaining11);
 assert.equal(current.weekly,budget.weekly);
 assert.equal(F.balance9(w,b).depot14,0);
 assert.equal(M.commitments14(w,b).incoming.length,0);
 assert.equal(b.flows.fees,x.signing);
 for(let i=0;i<=x.years;i++){
  const year=plan.rows[i];
  assert.equal(year.payroll,reviewed.rows[i].payroll);
  assert.equal(year.cash,reviewed.rows[i].cash);
  if(i)assert.equal(year.instalments,0);
 }
 const restored=structuredClone(w);
 assert.deepEqual(F.commitment42(restored,restored.teams[b.id]),plan);
});

test('Voorcontract – andere lopende salarissen, termijnen en latere aanstellingen blijven samen zichtbaar',()=>{
 const {w,buyer:b,seller:s,signed:x,enter}=fixture();
 for(const p of b.roster)p.contract=1;
 w.globe20.bills.push({year:w.year+1,day:1,to:b.id,from:s.id,amount:31});
 const now=F.budgetForecast(w,b),base=F.wagePlan10(w,b);
 enter();
 const extra={...x,id:s.roster[1].id,name:s.roster[1].name,weekly:4,years:1,signing:0};
 s.roster[1].contract=1;
 w.summer42.push(extra);
 const a=F.commitment42(w,b);
 assert.equal(a.rows[0].payroll,now.remaining11);
 assert.equal(a.rows[1].instalments,31);
 same(a.rows[1].payroll,52*(x.weekly+extra.weekly));
 for(let i=2;i<=x.years;i++)same(a.rows[i].payroll,52*x.weekly);
 const cap=52*(base.weekly+x.weekly+extra.weekly);
 b.policy21={cap};
 assert.equal(D.withinOwner21(b,0,0,w),true);
 assert.equal(D.withinOwner21(b,0,.001,w),false);
 // The seller's expiring wage is due in full even on the last pay day.
 w.day=172;
 const paid=F.playerCost11(w,s).payroll;
 F.month11(w,1);
 same(s.flows.playerCost11,paid);
 same(b.flows.playerCost11,now.payroll);
});

test('Voorcontract – dekking blijft vereist als een volgende aankoop vóór het eerste nieuwe loon afloopt',()=>{
 const {w,buyer:b,signed:x,enter,p,terms}=fixture();
 for(const a of b.roster)a.contract=1;
 const other=w.free[0];
 const short=()=>F.commitment42(w,b,other,{weekly:.3,years:1,fee:42000});
 x.weekly=220;x.years=4;
 // Either deal is affordable in isolation. Together they would use
 // part of the same reserves, despite starting in different seasons.
 assert.ok(F.commitment42(w,b,p,{...terms,weekly:x.weekly,years:x.years}).ok);
 assert.ok(short().ok);
 enter();
 const review=short();
 assert.equal(review.years,0);
 assert.ok(review.rows[0].cash>0&&review.rows[1].cash>0&&review.rows[4].cash<0);
 assert.equal(review.ok,false);
 assert.match(review.reason,/reserve/);
 b.cash=100000;
 assert.ok(short().ok);
});

test('Voorcontract – het tekenbedrag mag een opeisbare rekening niet verdringen',()=>{
 const {w,buyer:b,seller:s,p,terms}=fixture();
 w.globe20.bills.push({year:w.year,day:w.day,to:b.id,from:s.id,amount:12});
 b.cash=terms.fee+12-.001;
 assert.equal(M.permitBid11(w,b,0,terms.fee,terms.weekly).ok,false);
 assert.ok(F.commitment42(w,b,p,terms).hard);
 b.cash+=.001;
 assert.equal(M.permitBid11(w,b,0,terms.fee,terms.weekly).ok,true);
 assert.equal(F.commitment42(w,b,p,terms).hard,'');
});

test('Werkelijke overeenkomst en nieuwe registratie. Het tekenbedrag wordt één keer betaald en de weeklast verschuift één keer',()=>{
 const w=structuredClone(sample),s=w.teams.c0,b=w.teams.c1;
 const p=s.roster.find(x=>x.age<30&&!x.terms20?.extend);
 w.day=110;b.cash=50000;p.contract=1;
 const years=3,role=6,sign=17;
 const q=B.contract42(w,b,null,p,years,role,sign);
 assert.ok(q.willing);
 const bid={role,years,weekly:q.weekly,sign};
 const annual=F.wagePlan10(w,b).weekly;
 const pending=M.preBid42(w,b,s,p,bid);
 assert.ok(pending.deal,pending.reason);
 same(b.cash,50000);
 same(F.wagePlan10(w,b).weekly,annual);
 w.day=pending.due;
 const past=F.playerCost11(w,s);
 M.resolvePre42(w);
 const signed=M.agreement14(w,p);
 assert.ok(signed?.summer42);
 same(b.cash,50000-sign);
 same(b.flows.fees,sign);
 assert.deepEqual(F.playerCost11(w,s),past);
 same(F.wagePlan10(w,b).weekly,annual+bid.weekly);
 same(F.budgetForecast(w,b).weekly,annual);
 const fail=structuredClone(w),other=fail.teams[b.id];
 M.endPre42(fail,fail.teams[s.id]);
 same(F.wagePlan10(fail,other).weekly,annual+bid.weekly);
 same(other.cash,50000-sign);
 M.endPre42(fail,other);
 same(F.wagePlan10(fail,other).weekly,annual);
 same(other.cash,50000-sign);
 same(other.flows.fees,sign);
 // Isolate the actual handover from unrelated summer development.
 s.roster.splice(s.roster.indexOf(p),1);
 p.prior20={club:s.id};w.free.push(p);w.year++;w.day=0;
 M.arrivePre42(w);M.arrivePre42(w);
 assert.equal(b.roster.filter(x=>x.id===p.id).length,1);
 same(F.wagePlan10(w,b).weekly,annual+bid.weekly);
 same(F.playerCost11(w,b).weekly,annual+bid.weekly);
 same(F.budgetForecast(w,b).summer42,0);
 same(b.cash,50000-sign);
 same(b.flows.fees,sign);
});
