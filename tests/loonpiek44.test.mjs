import {oudeBeginstand} from './beginstand.mjs';
// De toets op de euro gebruikt in ieder alternatief dezelfde oude loonsom en beginsaldi.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D}=await engine();
const sample=oudeBeginstand(23901,null);
const eur=x=>Math.round(x*1000);
const days=[3,7,10,13,17];

// No advance of the career. Reproduce the contractual rates at the first
// payday. Two signed extensions lowered the weekly wage at Mirandés.
// The full sealed day-3 snapshot is independently checked by tools/loonpiek44.
function fixture(id='c133',owner=false){
 const w=structuredClone(sample),t=w.teams[id];
 if(id==='c133'){
  for(const [key,pay] of [['p7jzkuo-0',2.678],['p9hwsph-7',.994]]){
   const p=t.roster.find(x=>x.id===key);
   Object.assign(p,{week17:pay,contract:2});
  }
 }
 w.day=3;
 t.licenceYear9=w.year;t.flows.licence9=-2;t.cash=F.round9(t.cash-2);
 if(owner){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
  D.tradeOwner21(w,t,51,price);
  assert.ok(F.human9(w,t));
 }
 return {w,t};
}
// Accounting only. Book the existing rates in five cumulative wage runs.
// There are no market decisions, new contracts or sport outcomes here.
function payroll(w,t){
 return days.map((d,i)=>{
  w.day=d;
  F.month11(w,(i+1)/52);
  D.payroll21(w,(i+1)/52,t);
  return eur(t.cash)-eur(t.playerDue11||0)-eur(t.salaryDue22||0);
 });
}
for(const [id,name,target,gaps] of [
 ['c133','Mirandés',13,[7436,8653,9870,11087,12304]],
 ['c196','Dijon',17,[15788,15999,16209,16419,16630]],
 ['c235','Deinze',9,[8243,7888,7533,7179,6824]]
])test('LP1. '+name+' kiest zelf het bedrag voor de bekende hoogste last, één opname',()=>{
 const {w,t}=fixture(id);
 const q=F.loanQuote44(w,t,target);
 assert.ok(q.serviceable);
 assert.ok(F.workingCapital44(w,t));
 assert.equal(t.debt20,target);
 assert.equal(t.flows.principal20,target);
 assert.equal(F.workingCapital44(w,t),false);
 assert.equal(F.takeLoan44(w,t,1,true),false);
 assert.deepEqual(payroll(w,t),gaps.map(n=>target*1000-n));
 assert.equal(t.flows.principal20,target);
 assert.equal(q.peak44,0);
 assert.equal(q.peakDay44,null);
});
test('LP2. Eigenaar kan bewust €9.000 kiezen met zicht op het resterende tekort van €3.304',()=>{
 const {w,t}=fixture('c133',true);
 const before=structuredClone([t,w.private21,w.owner21]);
 const q=F.loanQuote44(w,t,9),full=F.loanQuote44(w,t,13);
 assert.ok(q.serviceable&&full.serviceable);
 assert.ok(q.totalInterest<full.totalInterest);
 assert.equal(F.loanQuote44(w,t,8).serviceable,false);
 assert.equal(F.workingCapital44(w,t),false);
 assert.equal(F.takeLoan44(w,t,13,true),false);
 assert.deepEqual([t,w.private21,w.owner21],before);
 assert.match(F.borrow9(w,t,9),/Lening ontvangen/);
 assert.equal(F.takeLoan44(w,t,4),false);
 assert.deepEqual(payroll(w,t),[1564,347,-870,-2087,-3304]);
 assert.equal(eur(q.peak44),3304);
 assert.equal(q.peakDay44,17);
 assert.equal(full.peak44,0);
 assert.equal(full.peakDay44,null);
});
test('LP3. Eén euro extra last over de grens van een hele leeneenheid',()=>{
 for(const delta of [0,1]){
  const {w,t}=fixture();
  // € 6.085 per vijf loonronden bovenop de initiële roodstand.
  t.cash=-(5915+delta)/1000;
  const q=F.loanQuote44(w,t,12);
  assert.ok(q.serviceable);
  assert.equal(eur(q.peak44),delta);
  assert.equal(q.peakDay44,delta?17:null);
  assert.ok(F.workingCapital44(w,t));
  assert.equal(t.debt20,delta?13:12);
  assert.equal(payroll(w,t).at(-1),delta?999:0);
 }
});
test('LP4. Vast sponsorcontract en prognose verkoop zijn vóór hun betaaldag geen kasgeld',()=>{
 const {w,t}=fixture();
 F.sponsorAction42(w,t,'search',null,0,true);
 F.sponsorAction42(w,t,'sign',0,0,true);
 assert.ok(F.guaranteedSponsor11(w,t)>0);
 const q=F.loanQuote44(w,t,9);
 assert.ok(q.serviceable);
 assert.equal(eur(q.peak44),3304);
 const review=F.mediaJudgment44(w,t,{advance:9,base:10,higher:18,lower:6});
 assert.equal(eur(review.peak44),12304);
 assert.equal(review.peakDay44,17);
 assert.ok(F.workingCapital44(w,t));
 assert.equal(t.debt20,13);
 assert.equal(payroll(w,t).at(-1),696);
 assert.equal(t.flows.sponsor20||0,0);
});
test('LP5. Alleen opeisbare facturen binnen de loonhorizon verzwaren de piek',()=>{
 const {w,t}=fixture();
 w.globe20.bills.push({year:1,day:12,to:t.id,from:'c0',amount:3},
  {year:1,day:10,to:t.id,from:'c1',amount:5,conditional:true,base:t.division},
  {year:1,day:18,to:t.id,from:'c2',amount:7});
 const q=F.loanQuote44(w,t,13);
 assert.ok(q.ok);
 assert.equal(eur(q.peak44),2304);
 assert.equal(q.peakDay44,17);
 assert.equal(F.loanQuote44(w,t,16).peak44,0);
});
test('LP6. Reeds geboekte weken en trainer worden niet opnieuw opgeteld in de offerte',()=>{
 const {w,t}=fixture();
 // Pay the first two weeks from own cash, then quote on a later date.
 t.cash=10;
 for(const [i,d] of [3,7].entries()){
  w.day=d;
  F.month11(w,(i+1)/52);
  D.payroll21(w,(i+1)/52,t);
 }
 w.day=8;
 assert.equal(eur(t.cash),7566);
 t.cash=0;
 const q=F.loanQuote44(w,t,3);
 assert.ok(q.serviceable);
 assert.equal(eur(q.peak44),651);
 assert.equal(q.peakDay44,17);
});
test('LP7. Oude speler- en trainerachterstand worden uit de opname voldaan en tellen één keer',()=>{
 const {w,t}=fixture();
 t.cash=0;t.playerDue11=1.2;t.salaryDue22=1.7;
 t.unpaid22=[{user:false,text:'Salaris',amount:1.7,year:0,day:172,id:t.boss20.id}];
 const before=structuredClone(t);
 const q=F.loanQuote44(w,t,6);
 assert.ok(q.serviceable);
 assert.deepEqual(t,before);
 assert.ok(F.takeLoan44(w,t,6,true));
 assert.equal(eur(t.cash),3100);
 assert.equal(t.playerDue11||0,0);
 assert.equal(t.salaryDue22||0,0);
 assert.equal(payroll(w,t).at(-1),-2985);
 assert.equal(eur(q.peak44),2985);
});
test('LP8. Geen geforceerde opname bij ontoereikende dekking of een mandaat van de eigenaar',()=>{
 const {w,t}=fixture();
 t.policy21={cap:1200};
 assert.equal(F.workingCapital44(w,t),false);
 assert.equal(t.flows.principal20,undefined);
 delete t.policy21;
 t.cash=-120;
 const before=structuredClone(t);
 assert.ok(F.credit9(w,t)<120);
 assert.equal(F.workingCapital44(w,t),false);
 assert.deepEqual(t,before);
});
test('LP9. Een ontvangst op dag 17 vult het gat op dag 13 niet met terugwerkende kracht',()=>{
 const {w,t}=fixture();
 const payer=w.teams.c0;
 w.globe20.bills.push({year:1,day:17,to:payer.id,from:t.id,amount:6});
 const q=F.loanQuote44(w,t,9);
 assert.ok(q.serviceable);
 assert.equal(eur(q.peak44),2087);
 assert.equal(q.peakDay44,13);
 payer.insolvent22=true;
 const failed=F.loanQuote44(w,t,9);
 assert.ok(failed.serviceable);
 assert.equal(eur(failed.peak44),3304);
 assert.equal(failed.peakDay44,17);
});
test('LP10. Eigenaar leest hetzelfde advies, kan een ander bedrag nemen en krijgt geen automatische boeking',()=>{
 const {w,t}=fixture('c133',true);
 const {w:ai,t:club}=fixture('c133');
 const before=structuredClone([t,w.owner21]);
 const a=F.workingAdvice44(w,t);
 assert.equal(a.amount,13);
 assert.deepEqual(F.workingAdvice44(ai,club),a);
 assert.deepEqual(before,[t,w.owner21]);
 assert.ok(F.workingCapital44(ai,club));
 assert.equal(club.debt20,a.amount);
 assert.equal(F.workingCapital44(w,t),false);
 assert.ok(F.takeLoan44(w,t,9));
 assert.equal(t.debt20,9);
 assert.equal(F.workingAdvice44(w,t),false);
});
