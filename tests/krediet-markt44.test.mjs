import {oudeBeginstand} from './beginstand.mjs';
// De oorspronkelijke vrije spelers, tekengelden en de koopsom van €58.000 horen bij elkaar.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_finance:F}=await engine();
const sample=oudeBeginstand(23901);

function shortfall(ai=false,weekly=.1){
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c1;
 w.day=17; K.registration22(w);w.registered42=w.year;
 for(const p of t.roster){p.week17=weekly;p.contract=2}
 const own=t.roster[0];own.contract=1;
 w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;t.cash=-200;w.globe20.bills.push({year:w.year,day:22,to:s.id,from:t.id,amount:400});s.cash=10000;
 const free=w.free.find(x=>x.id==='pvjfsde-0'),compare=w.free.find(x=>x.id==='p9mhvyv-0');
 const seller=w.teams.c23,target=seller.roster.find(x=>x.id==='p13acfmv-5');
 if(ai)w.unemployed20={year:w.year};
 assert.equal(F.shortTerm42(w,t).day,23);assert.ok(F.budgetForecast(w,t).closing>0);
 return {w,t,s,own,free,compare,seller,target};
}
test('Ondanks een negatieve clubkas kan de manager een gedekt vrij of betaald contract sluiten',()=>{
 for(const paid of [false,true]){
  const {w,t,free,seller,target}=shortfall();
  const p=paid?target:free,owner=paid?seller:null;
  const price=paid?P.askingPrice(w,seller,p,0,t):0;
  const q=D.proposal(w,t,p,owner,3);
  assert.ok(q.willing);assert.equal(q.fee,paid?1:6);
  assert.equal(price,paid?58:0);
  assert.ok(M.permitBid11(w,t,price,q.fee,q.weekly).ok);
  assert.ok(M.offer(w,owner?.id||'free',p.id,price,3,0,q.role,q.weekly,{today14:true}));
  const offered=w.offers[0].signing;
  assert.equal(t.cash,-200);
  const interest=F.charges10(w,t).overdraftAccrued;
  M.settleOffers(w);M.settleOffers(w);
  assert.equal(F.charges10(w,t).overdraftAccrued,interest);
  assert.equal(w.moves,1);assert.ok(t.roster.includes(p));
  assert.equal(t.cash,-200-price-offered);
  assert.equal(w.globe20.bills.at(-1).amount,400);
  assert.equal(w.globe20.bills.at(-1).day,22);
 }
});
test('Een aantoonbaar betaalbare verlenging is mogelijk als manager en als AI. Geen verkoop voor de enkele bankstand',()=>{
 for(const ai of [false,true]){
  const {w,t,own}=shortfall(ai,ai?2:.1);
  if(ai){
   const keep=D.retention20(w,t,own);
   assert.ok(keep.retain);
   const offer=D.renewPlan20(w,t,own,keep);
   assert.ok(offer&&offer.fee>0);
   assert.ok(D.renewPermit11(w,t,own,offer.fee,offer.weekly,offer).ok);
   assert.equal(D.recoverySale11(w,t),false);
   assert.equal(P.position(w,t,own).listed,false);
   D.listForRecovery11(w,t);
   assert.ok(t.roster.every(p=>!p.recovery43));
  }else{
   const q=M.renewalTerms(w,own.id,3);
   assert.ok(q.accept&&q.affordable,q.reason);
   const interest=F.charges10(w,t).overdraftAccrued;
   assert.ok(M.renew(w,own.id,3));
   assert.equal(F.charges10(w,t).overdraftAccrued,interest);
   assert.equal(t.cash,-200-q.fee);
   assert.equal(own.contract,3);assert.equal(own.week17,q.offer);
  }
 }
});
test('Een AI-vrij bod doorloopt de sportieve, financiële en definitieve toets met dezelfde kredietruimte',()=>{
 const {w,t,free:p}=shortfall(true);
 const report=R.report9(w,t,p),need=R.recruitmentNeed(t,R.depth12(w,t));
 assert.ok(Number.isFinite(R.recruitScore(t,report,0,need)));
 const deal=D.aiDeal(w,t,p,null,0,0,{},0,report);
 assert.ok(deal);
 const best={seller:null,p,fee:0,deal};
 R.resolveBids42(w,[{buyer:t,choices:[best]}]);
 if(w.tenders28?.length){w.day=w.tenders28[0].due;M.resolve28(w,true)}
 assert.ok(t.roster.includes(p));assert.equal(w.moves,1);
 assert.equal(t.cash,-200-deal.fee);
});
test('Te late of oninbare dekking, achterstallig loon en te hoge bedragen blijven afzonderlijke beletselen',()=>{
 for(const cause of ['late','uncollectible','arrears','ban','excess']){
  const {w,t,s,compare:p}=shortfall();
  const q=D.proposal(w,t,p,null,3);
  if(cause==='late')w.globe20.bills.at(-1).day=24;
  if(cause==='uncollectible')s.cash=0;
  if(cause==='arrears')t.playerDue11=.1;
  if(cause==='ban')t.watch11={ban:true,level:6};
  const fee=cause==='excess'?401:q.fee;
  assert.equal(M.permitBid11(w,t,0,fee,q.weekly).ok,false,cause);
  if(cause!=='excess')assert.equal(M.offer(w,'free',p.id,0,3,0,q.role,q.weekly),false,cause);
  assert.equal(t.cash,-200);assert.ok(w.free.includes(p));
 }
});
test('Na een ondertekend voorstel met bedenktijd kan weggevallen financiering nog ingrijpen zonder afboeking',()=>{
 const {w,t,s,compare:p}=shortfall();
 const q=D.proposal(w,t,p,null,3);
 w.follow28={[p.id]:{c2:26,c3:26,c4:26,c5:26}};
 assert.ok(M.offer(w,'free',p.id,0,3,0,q.role,q.weekly*1.25));
 const due=w.offers[0].due;
 assert.ok(due>w.day);
 s.cash=0;w.day=due;
 M.settleOffers(w);M.resolve28(w,true);
 assert.equal(t.cash,-200);assert.equal(w.moves,0);assert.ok(w.free.includes(p));
});

test('Een bestaande termijn vermindert de kredietruimte één keer, bij min, nul en kleine plus',()=>{
 for(const cash of [-200,0,3]){
  const {w,t,free:p}=shortfall(true);
  t.cash=cash;
  const before=F.bridgeRoom44(w,t,1);
  w.globe20.bills.push({year:w.year+1,day:1,to:t.id,from:'c1',amount:100});
  const after=F.bridgeRoom44(w,t,1);
  assert.ok(after>cash+50&&after<before);
  assert.ok(Math.abs((before-after)-100)<.1);
  assert.equal(D.netRoom44(w,t,1,50),after);
  assert.ok(M.permitBid11(w,t,50,1,1).ok);
  assert.ok(F.commitment42(w,t,p,{fee:51,years:2,weekly:1}).ok);
  assert.equal(t.cash,cash);
 }
});
