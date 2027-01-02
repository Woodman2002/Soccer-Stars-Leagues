import {oudeBeginstand} from './beginstand.mjs';
// De zes grensgevallen vergen de partijen, contractduur en resterende leencapaciteit van toen.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_finance:F,world_deals:D,world_competitions:K,world_recruitment:R,world_market:M,world_prices:V,world_incoming:I,world_abroad:B,core_players:P}=await engine();
// Same registered account and collectible claim as in krediet-huur44.
// The manager has no mandate until explicitly attached to one party.
const sample=oudeBeginstand(23901,null);
function fixture(cash){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=1;F.saleDay9(w);
 for(const p of t.roster)p.week17=.1;
 w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;t.cash=cash;
 w.globe20.bills.push({year:w.year,day:w.day+1,to:'c1',from:t.id,amount:1000});
 w.teams.c1.cash=10000;
 return {w,t};
}

const loanId='p1psoe5z-6',saleId='pqyto1n-7';

// The fee follows projected service at both clubs. Retain the former
// larger amount below as an explicit manual offer against the same credit.
const loanFee=3,originalFee=442;
function application(cash){
 const {w,t}=fixture(cash),s=w.teams.c170,p=s.roster.find(a=>a.id===loanId);
 const Q=D.loanSearch42(w);
 const options={seen:new Set([p.id]),pledged:new Set(),heldPay:0,heldBids:0,held:0,weeks:0,choices:[]};
 // First assessment on exactly the quoted line used by desks14.research.
 const d=R.view14(w,t);
 const depth={...d,spendable44:F.bridgeRoom44(w,t,0,P.valueFrom(R.recruitmentNeed(t,d).q))};
 const a=Q.shortlist(t,depth,R.recruitmentNeed(t,depth),options);
 assert.equal(a.length,1);assert.equal(a[0].p,p);assert.ok(a[0].score>0);
 assert.equal(a[0].share,1);assert.equal(a[0].fee,loanFee);
 assert.ok(L.loanPermit11(w,t,p,a[0]).ok);
 const fund=F.bridgeRoom44(w,t,p.week17);
 assert.ok(fund>originalFee);
 options.discussed=new Set([p.id]);
 return {w,t,s,p,fund,settle:()=>Q.settle(new Map([[t,options]]))};
}
test('Krediet bij herbeoordeling 1. De besproken huur van Hugo Koné blijft uitvoerbaar aan beide kanten van nul',()=>{
 for(const cash of [-.001,0,.001,2.999,3,3.001,100]){
  const {w,t,s,p,fund,settle}=application(cash),balance=s.cash;
  assert.equal(t.cash,cash);
  settle();
  console.log('huur',p.name,cash,fund,t.cash);
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(p.loan.owner,s.id);assert.equal(p.loan.share,1);
  assert.equal(t.cash,cash-loanFee);assert.equal(s.cash,balance+loanFee);
  assert.equal(w.globe20.bills.at(-1).amount,1000);
 }
});
test('Krediet bij herbeoordeling 2. De bestemming is zowel via de huurder als via de verhuurder bereikbaar',()=>{
 for(const asLender of [false,true]){
  const {w,t}=fixture(.001),s=w.teams.c170;
  w.club=asLender?s.id:t.id;w.unemployed20=null;
  if(asLender){
   const dest=L.loanDestinations(w,loanId,1,false).find(a=>a.t===t);
   assert.equal(dest?.fee,loanFee);
  }
  assert.ok(asLender?L.lend(w,loanId,t.id,1,false):L.borrow(w,s.id,loanId,1,false));
  assert.equal(t.cash,.001-loanFee);
  assert.ok(t.roster.some(a=>a.id===loanId));
 }
});
test('Krediet bij herbeoordeling 3. De eerder besproken huur vervalt bij gewijzigde dekking, loonachterstand of verbod',()=>{
 for(const reason of ['gone','late','salary','ban']){
  const {w,t,s,p,settle}=application(.001),balance=s.cash;
  if(reason==='gone')w.teams.c1.cash=0;
  if(reason==='late')w.globe20.bills.at(-1).day=24;
  if(reason==='salary')t.playerDue11=.1;
  if(reason==='ban')t.watch11={level:6,ban:true};
  settle();
  assert.ok(!t.roster.includes(p)&&s.roster.includes(p),reason);
  assert.equal(t.cash,.001);assert.equal(s.cash,balance);
 }
});
test('De huurder kan het vroegere bedrag van € 442.000 onder dezelfde kredietregels blijven aanbieden',()=>{
 for(const cash of [-.001,0,.001,100]){
  const {w,t}=fixture(cash),s=w.teams.c170,p=s.roster.find(a=>a.id===loanId),before=s.cash;
  w.club=t.id;w.unemployed20=null;
  const pact=L.offer27(w,s,t,p,1,false,null,2);
  assert.ok(pact.ok);
  const terms={fee28:originalFee,goal:pact.goal,rights:pact.rights};
  assert.ok(L.borrow(w,s.id,loanId,1,false,terms));
  assert.equal(p.loan.fee,originalFee);
  assert.equal(t.cash,cash-originalFee);
  assert.equal(s.cash,before+originalFee);
  assert.equal(w.globe20.bills.at(-1).amount,1000);
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 }
});
function seller(cash){
 const {w,t}=fixture(cash),s=w.teams.c5,p=s.roster.find(a=>a.id===saleId);
 t.roster.splice(4);
 p.available20=w.year;
 return {w,t,s,p};
}
test('Krediet bij herbeoordeling 4. Een haalbare tegenvraag voor Rodrigo Nascimento kan tot koop leiden',()=>{
 // Keep the old star contract alongside the new starting role. The
 // lower promise changes the requested package, not the seller's price.
 for(const role of [undefined,7])for(const cash of [-.001,0,.001,100]){
  const {w,t,s,p}=seller(cash);
  const price=V.acceptance28(w,s,p,t,{});
  const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3,role),{});
  const x={buyer:t.id,id:p.id,owner:s.id,year:w.year,fee:price.ask,deal,due:w.day,until:w.day};
  assert.ok(M.tender28(w,x));
  assert.equal(D.potential12(w,s,p).estimate,58);
  assert.deepEqual([price.min,price.ask],[425,434]);
  assert.equal(deal.role,role??5);
  assert.equal(deal.weekly,role===7?1.175:1.225);
  assert.equal(deal.fee,role===7?2:3);
  x.fee=price.min-1;
  assert.equal(x.fee,424);
  const limit=V.buyerLimit28(w,t,p);
  w.tenders28=[x];
  M.resolve28(w,true);
  console.log('koop',p.name,cash,limit,x.fee,t.cash);
  assert.equal(x.fee,price.ask);
  assert.equal(t.cash,F.round9(cash-price.ask-deal.fee));
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 }
});
test('Krediet bij herbeoordeling 5. Ook een tegenvoorstel van de manager vergt actuele financiering',()=>{
 for(const approved of [true,false]){
  const {w,t,s,p}=seller(.001);
  w.club=s.id;w.unemployed20=null;
  const deal=D.aiDeal(w,t,p,s,421,0,{});
  assert.ok(deal);
  I.submit28(w,t,{seller:s,p,fee:421,deal});
  assert.equal(w.incoming?.price,421);
  if(!approved)w.teams.c1.cash=0;
  assert.ok(I.counterInterest(w,431));
  assert.equal(w.incoming?.price,approved?431:undefined);
  assert.ok(s.roster.includes(p));assert.equal(t.cash,.001);
 }
});
test('Krediet bij herbeoordeling 6. Een voorcontract met premie houdt zijn eigen voorwaarden voor betaling nu',()=>{
 for(const cash of [-.001,0,.001,4]){
  const {w,t,s,p}=seller(cash);
  w.day=86;w.globe20.bills.at(-1).day=87;p.contract=1;delete p.terms20?.extend;
  const q=B.contract42(w,t,null,p,3);
  assert.ok(q.willing&&F.bridgeRoom44(w,t,q.weekly)>q.fee);
  assert.equal(q.fee,4);
  const answer=M.preBid42(w,t,s,p,{years:3,weekly:q.weekly,sign:q.fee,role:q.role});
  assert.equal(!!answer.deal,cash>=q.fee);
  assert.equal(t.cash,cash);assert.equal(w.preBids42?.length||0,cash>=q.fee?1:0);
 }
});
