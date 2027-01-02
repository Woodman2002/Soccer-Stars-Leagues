import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_market:M,world_deals:D,world_incoming:I,world_licence:V,
 world_recruitment:R,core_players:Q}=await engine();

// Repeat the two-year shortfall from B1–B8, combining a deferred
// instalment with a previously earned percentage and an exact euro edge.
const original=oudeBeginstand(23901,'c23');
function offer(){
 const w=structuredClone(original),t=w.teams.c23,b=w.teams.c0,earlier=w.teams.c1;
 w.year=3;w.day=172;w.prepared=172;w.fixtures=[];
 t.licence={year:3,years:2,shortfall:500,action:'drop'};
 t.watch11={ban:true,level:6,shortfall:500,lateYear:2,lateDay:50,started:50,sinceYear:2};
 t.ledger={payroll:0};t.cash=-989.5;b.cash=500000;
 for(const p of t.roster)p.contract=2;
 const p=t.roster.find(x=>x.id==='p13kc1bu-6');
 p.sellOn={holder:t.id,price:95,percent:10,club:earlier.id};
 assert.equal(Q.value(p),193);
 const report=R.report9(w,b,p);
 assert.equal(Q.value(report),161);
 const deal=D.aiDeal(w,b,p,t,50,0,{split:true},100,report);
 assert.ok(deal?.options20?.split);
 I.submit28(w,b,{seller:t,p,fee:100,deal});
 assert.equal(M.saleQuote(w,p.id)?.price,100);
 return {w,t,b,p,earlier,deal,report};
}
function verdict(w,t){
 C.advance(w,{stop:false});
 assert.ok(w.finished);
 V.licenceReview(w,{},()=>{});
 return t.licence.review43;
}
test('H-M11 · vóór levering tellen alleen het uitvoerbare bod en het directe nettodeel mee voor de gestagneerde verkoop',()=>{
 for(const delta of [0,.001]){
  const {w,t,b,earlier}=offer();
  t.cash-=delta;
  const before=[b.cash,earlier.cash,t.cash];
  const r=V.report11(w,t).recovery43;
  assert.equal(r.property,940);
  assert.equal(r.players,1566.2);
  assert.deepEqual([b.cash,earlier.cash,t.cash],before);
  const review=verdict(w,t);
  assert.equal(review.stalled44,true);
  assert.equal(review.supported44,49.5);
  assert.equal(review.eligible44,989.5);
  assert.equal(review.failed,delta>0);
  assert.equal(!!t.insolvent22,delta>0);
  assert.equal(w.moves,0);
  assert.equal(b.cash,before[0]);
  assert.equal(earlier.cash,before[1]);
  if(!delta)assert.equal(t.cash,before[2]);
  assert.equal(t.licence.action,delta?'bankrupt':'drop');
 }
});
test('H-M11 · na ondertekening sluit dezelfde ontvangst met de eerdere club en de resterende vordering',()=>{
 const {w,t,b,p,earlier,deal}=offer();
 const before=[b.cash,earlier.cash,t.cash];
 assert.ok(M.sell(w,p.id));
 assert.ok(b.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,-940);
 assert.equal(earlier.cash,before[1]+.5);
 assert.equal(b.cash,before[0]-50-deal.fee);
 assert.deepEqual(w.globe20.bills.filter(x=>x.name===p.name),
  [{year:4,day:1,to:b.id,from:t.id,amount:50,name:p.name}]);
 const review=verdict(w,t);
 assert.equal(review.supported44,0);
 assert.equal(review.shortfall,940);
 assert.ok(!review.failed);
 assert.equal(w.moves,1);
});

test('H-M11 · dezelfde speler vlak vóór de jaarovergang, met en zonder overdraagbaar recht',()=>{
 const {w,t,b,p}=offer();
 for(const x of t.roster)if(x!==p)x.contract=1;
 const check=(contracts,amount)=>{
  const before=[b.cash,t.cash];
  const r=V.report11(w,t).recovery43;
  assert.deepEqual([r.contracts,r.players],[contracts,amount]);
  assert.deepEqual([b.cash,t.cash],before);
 };
 check(1,183.2);
 // A real zero price is not the absence of an advertisement.
 w.saleListings={[p.id]:{season:w.year,owner:t.id,ask:0}};
 check(1,0);
 delete w.saleListings;
 p.loan={owner:'c1',share:1};
 assert.equal(D.canRelease11(w,t,p),false);
 assert.ok(Q.value(p)>0);
 check(0,0);
 delete p.loan;
 check(1,183.2);
 p.contract=1;
 assert.ok(Q.value(p)>0);
 check(0,0);
});
