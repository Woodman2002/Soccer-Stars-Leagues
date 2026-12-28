import {oudeBeginstand} from './beginstand.mjs';
// De kredietgrens en bedragen op de factuurdagen horen bij de openingskas en contracten van 2.46.1.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D}=await engine();
const sample=oudeBeginstand(23901,null);
function start(id,day=3,owner=false,opening=sample){
 const w=structuredClone(opening),t=w.teams[id];
 if(owner){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
  D.tradeOwner21(w,t,51,price);
  assert.ok(F.human9(w,t));
 }
 if(day){w.day=1;F.saleDay9(w);w.day=day}
 return {w,t};
}
for(const [now,due,amount,missing] of [[0,1,2064,2.632],[3,3,2062,.632],[3,25,2062,1.225]]){
 test('BD1. FC Twente vraagt op dag '+now+' krediet met een ongedekte factuur op dag '+due,()=>{
  for(const owner of [true,false]){
   const {w,t}=start('c4',now,owner);
   const max=F.credit9(w,t);
   assert.equal(max,537);
   const ask=F.loanQuote44(w,t,max);
   assert.ok(ask.serviceable);
   const bill={year:1,day:due,from:'c0',to:t.id,amount};
   w.globe20.bills.push(bill);
   const q=F.loanQuote44(w,t,max);
   assert.equal(q.limit,max);
   assert.ok(q.low>0&&q.bankLow>0);
   assert.equal(q.serviceable,false);
   assert.deepEqual(q.refusal,{year:1,day:due,cash:-missing});
   const before=JSON.stringify(w);
   assert.equal(F.takeLoan44(w,t,max,!owner),false);
   assert.equal(JSON.stringify(w),before);
   bill.amount-=Math.ceil(missing);
   assert.ok(F.takeLoan44(w,t,max,!owner));
   assert.equal(t.debt20,max);
   assert.equal(F.credit9(w,t),0);
   assert.deepEqual(w.globe20.bills,[bill]);
  }
 });
}
test('BD2. Bij Derby volstaat zelfs een getekende garantie voor de aflossing niet bij een eerdere loonachterstand',()=>{
 const {w,t}=start('c64');
 const limit=F.credit9(w,t),q=F.loanQuote44(w,t,limit);
 assert.equal(limit,147);
 assert.equal(q.closing,17.459);
 assert.equal(q.bankLow,-5.425);
 assert.ok(!q.serviceable);
 F.sponsorAction42(w,t,'search',null,0,true);
 assert.deepEqual(F.loanQuote44(w,t,limit),q);
 assert.match(F.sponsorAction42(w,t,'sign',0,0,true),/tekent/);
 assert.ok(F.guaranteedSponsor11(w,t)>5.425);
 assert.equal(F.takeLoan44(w,t,limit,true),false);
 assert.deepEqual(q.refusal,{year:1,day:3,cash:-15.943});
 const after=F.loanQuote44(w,t,limit);
 assert.ok(after.bankLow>0);
 assert.deepEqual(after.refusal,q.refusal);
 t.cash=F.round9(t.cash+20);
 assert.ok(F.takeLoan44(w,t,limit,true));
});
test('BD3. Bastia kan aan het begin betalen, maar de bank rekent ook na afloop van de huidige contracten',()=>{
 const {w,t}=start('c202');
 const limit=F.credit9(w,t),q=F.loanQuote44(w,t,limit);
 assert.equal(limit,70);
 assert.ok(q.low>0&&q.dayOne>0);
 assert.deepEqual(q.refusal,{year:8,day:172,cash:-16.281});
 assert.equal(F.takeLoan44(w,t,limit,true),false);
 const cash=t.cash;
 t.cash+=100;
 assert.ok(F.takeLoan44(w,t,limit,true));
 assert.equal(t.cash,F.round9(cash+170));
});

test('BD4. Actuele selectie · één euro rond licentie, factuur en eerste loon, met dezelfde grens voor eigenaar en bestuur',()=>{
 const opening=C.createWorld(null,23901);
 for(const owner of [true,false]){
  const {w,t}=start('c4',0,owner,opening);
  // Factuur en hoofdsom luiden in hele duizenden. Varieer uitsluitend de kas.
  const copy=structuredClone(w),team=copy.teams[t.id];
  copy.teams={[t.id]:team};
  copy.day=1;F.licence9(copy,team);
  copy.day=3;F.month11(copy,1/52);D.payroll21(copy,1/52,team);
  const buffer=F.round9(t.cash-2-team.cash);
  assert.ok(buffer>0);
  const cash=Math.floor(t.cash),loan=100,amount=cash+loan-2;
  t.cash=cash-.001;
  w.globe20.bills.push({year:w.year,day:1,from:'c0',to:t.id,amount});
  const q=F.loanQuote44(w,t,loan);
  assert.ok(q.ok&&q.low>0&&q.bankLow>0);
  assert.deepEqual(q.refusal,{year:1,day:1,cash:-.001});
  assert.equal(F.takeLoan44(w,t,loan,!owner),false);
  assert.equal(t.cash,cash-.001);
  assert.equal(t.debt20||0,0);
  // De factuur past nu, maar op de eerste loondag ontbreekt die euro nog.
  t.cash=F.round9(cash+buffer-.001);
  assert.deepEqual(F.loanQuote44(w,t,loan).refusal,{year:1,day:3,cash:-.001});
  assert.equal(F.takeLoan44(w,t,loan,!owner),false);
  t.cash=F.round9(cash+buffer);
  assert.ok(F.takeLoan44(w,t,loan,!owner));
  assert.equal(t.cash,F.round9(cash+buffer+loan));
  w.day=1;
  D.day20(w);
  assert.equal(t.flows.licence9,-2);
  assert.equal(t.flows.term20,-amount);
  assert.equal(w.teams.c0.flows.term20,amount);
  assert.equal(F.round9(t.cash),buffer);
  w.day=3;F.month11(w,1/52);D.payroll21(w,1/52,t);
  assert.equal(t.cash,0);
  assert.equal(t.salaryDue22||0,0);
  assert.equal(t.playerDue11||0,0);
  assert.equal(t.debt20,loan);
  assert.equal(w.globe20.bills.length,0);
 }
});
