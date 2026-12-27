import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R}=await engine();
const sample=C.createWorld(null,23901);
function desk(from='c262',to='c226',id='p6hsh8b-8'){
 const w=structuredClone(sample),s=w.teams[from],t=w.teams[to],p=s.roster.find(a=>a.id===id);
 const report=R.report9(w,t,p),review=L.review42(w,s,t,p,report);
 const answer=D.proposal(w,t,p,s,2,undefined,'loan');
 assert.ok(answer.willing);
 const seen=new Set([id]),order={seen,choices:[],pledged:new Set(),held:0,heldPay:0,discussed:seen};
 return {w,s,t,p,review,answer,order};
}
test('Huurweging 1. De inschatting van Eupen kan het belang van Renato Pires niet vervangen',()=>{
 const {w,s,t,p,review,answer}=desk();
 assert.ok(review.chance>.72&&answer.share42<.43);
 for(const side of [0,1,2])for(const goal of [50,45]){
  const pact=L.offer27(w,s,t,p,1,false,{goal,rights:1},side,review);
  const x=L.preference42(w,s,t,p,{fee:13,pact},answer);
  const high=L.preference42(w,s,t,p,{fee:130,pact},answer);
  assert.equal(x.player,high.player);
  assert.ok(high.ownerScore>x.ownerScore);
  assert.ok(goal===50?x.player<0:x.player>0);
  // A second correction for the same shortfall would also reject 45%.
  assert.equal(pact.preference,x.player);
  assert.equal(pact.ok,goal===45);
 }
});
for(const tenant of [true,false])test('Huurweging 2. '+(tenant?'Huurder':'Verhuurder')+' ziet dezelfde weigering en kan een geloofwaardige afspraak maken',()=>{
 const {w,s,t,p}=desk();
 w.unemployed20=false;w.club=tenant?t.id:s.id;
 const act=goal=>tenant?L.borrow(w,s.id,p.id,1,false,{goal,rights:1}):L.lend(w,p.id,t.id,1,false,{goal,rights:1});
 const cash=t.cash,home=s.cash,count=t.roster.length;
 assert.equal(act(50),false);
 assert.equal(p.loan,undefined);assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,cash);assert.equal(s.cash,home);
 assert.ok(act(45));
 assert.equal(t.roster.length,count+1);assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(p.loan.pact27.goal,45);assert.equal(p.loan.fee,13);
 assert.equal(t.cash,cash-13);assert.equal(s.cash,home+13);
});
test('Huurweging 3. Een club kan zonder huurder achterblijven of een ander akkoord voor dezelfde speler vinden',()=>{
 for(const option of [false,true]){
  const {w,s,t,p,order}=option?desk('c14','c21','pd9t2b7-7'):desk();
  const search=D.loanSearch42(w),depth=R.view14(w,t);
  assert.ok(search.offers.some(x=>x.p===p));
  const bids=search.shortlist(t,depth,R.recruitmentNeed(t,depth),order);
  assert.ok(bids.every(x=>x.player>=0&&x.pact.ok));
  assert.equal(bids.length,Number(option));
  const cash=t.cash;
  search.settle(new Map([[t,order]]));
  if(!option){
   assert.equal(t.cash,cash);assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
  }else{
   assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
   assert.equal(p.loan.option,348);assert.equal(p.loan.share,.5);
   assert.equal(p.loan.fee,33);assert.equal(t.cash,cash-33);
  }
 }
});
test('Huurweging 4. Einddatum geldt bij de huurder ook voor de inschatting en het minutendoel',()=>{
 const {w,s,t,p}=desk('c120','c62','p18uaat8-8');
 assert.equal(p.contract,1);
 const until=L.halfLoanEnd42(w);
 const set=day=>{
  for(const x of t.roster.slice(0,3))x.suspended20=day;
  R.invalidate14(t);
  const r=L.review42(w,s,t,p),q=L.offer27(w,s,t,p,1,false,null,0,r);
  const window=R.minutes42(w,t,r.report,undefined,'now',undefined,until);
  const full=R.minutes42(w,t,r.report,undefined,'now');
  assert.equal(window.games,7);assert.equal(full.games,14);
  assert.equal(r.chance,window.share);
  assert.equal(r.pathway.away,D.proposal(w,t,p,s,2,undefined,'loan').share42);
  return {chance:q.chance,goal:q.goal,full:full.share};
 };
 const a=set(until),b=set(until+34);
 assert.notEqual(a.full,b.full);
 assert.equal(a.chance,b.chance);assert.equal(a.goal,b.goal);
 p.contract=2;
 assert.equal(L.review42(w,s,t,p).chance,b.full);
});
