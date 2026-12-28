import {oudeBeginstand} from './beginstand.mjs';
// Herhaal de afgesproken huursom, resterende looptijd en kredietgrens.
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_loans:L,world_finance:F,world_deals:D,world_competitions:K,world_recruitment:R,core_players:P}=await engine();
const sample=oudeBeginstand(23901);
function fixture(cash=-200){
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
const id='pew88kg-8',parent='c34';
for(const side of ['huurder','verhuurder'])test('7.06 · huur bij gedekte roodstand, initiatief '+side,()=>{
 for(const route of ['achterstand','te laat','gelijktijdig','gedekt']){
  const {w,t}=fixture(),s=w.teams[parent],before=s.cash;
  if(route==='te laat')w.globe20.bills[0].day=24;
  if(route==='gelijktijdig')w.globe20.bills.push({year:1,day:22,amount:9960,to:'c1',from:'c2'});
  if(route==='achterstand')t.playerDue11=.001;
  const p=s.roster.find(x=>x.id===id);
  const a=L.loanTerms(w,s.id,id,1,false);
  assert.ok(a&&a.fee>0);
  if(side==='verhuurder'){
   w.club=s.id;
   const dest=L.loanDestinations(w,id,1,false).find(x=>x.t.id===t.id);
   assert.equal(!!dest,route==='gedekt',route);
   if(dest)assert.equal(dest.fee,a.fee);
  }
  const accrued=F.charges10(w,t).overdraftAccrued;
  const done=side==='huurder'?L.borrow(w,parent,id,1,false):L.lend(w,id,t.id,1,false);
  console.log(side,p.name,route,done,a.fee,t.cash,s.cash-before);
  assert.equal(!!done,route==='gedekt',route);
  assert.equal(s.roster.includes(p),!done);
  assert.equal(t.roster.includes(p),!!done);
  assert.equal(t.cash,-200-(done?a.fee:0));
  assert.equal(s.cash,before+(done?a.fee:0));
  assert.equal(w.globe20.bills[0].amount,1000);
  if(done){
   assert.equal(F.charges10(w,t).overdraftAccrued,accrued);
   assert.equal(p.loan.owner,parent);
   assert.equal(p.loan.share,1);
   assert.equal(p.loan.option,null);
  }
 }
});
