import {voorKasduur49} from './startkas49.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_licence:V}=await engine();
const sample=C.createWorld(null,23901);
// De exacte loonweken, schikkingsruimte en bankmarges zijn die van de oude Twente- en N.E.C.-contracten.
const fixed=oudeBeginstand(23901,null),prior=voorLoonstap49(),estimated=voorKasduur49(C,F);
const eur=x=>Math.round(x*1000);
const audit=(w,t)=>structuredClone([t,w.private21,w.owner21,w.decisions11,w.globe20.news]);
function fixture(id='c4',human=false,opening=sample){
 const w=structuredClone(opening),t=w.teams[id];
 if(human){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
  D.tradeOwner21(w,t,51,price);
  assert.ok(F.human9(w,t));
 }
 w.day=3;
 return {w,t};
}
// Use integers for days, euro and the percentage in basis points.
// The first interest date includes any preceding exposure in this year.
function series(amount,day,oldEuroDays=0,end=172){
 const result=[];
 for(let n=amount;n>0;){
  const due=Math.min(n,Math.floor((24*n+50)/100)+1);
  const charge=Math.floor(((n*1000*(end-day)+oldEuroDays)*550+5000*end)/(10000*end));
  result.push({year:result.length+1,opening:n,interest:charge/1000,due,closing:n-due});
  day=0;oldEuroDays=0;n-=due;
 }
 return result;
}
function compare(q,expected){
 assert.ok(q.ok);
 assert.deepEqual(q.schedule,expected);
 assert.equal(q.due,expected[0].due);
 assert.equal(q.interest,expected[0].interest);
 assert.equal(q.term,expected.length);
 assert.equal(eur(q.totalInterest),expected.reduce((s,x)=>s+eur(x.interest),0));
 assert.equal(q.amount,expected.reduce((s,x)=>s+x.due,0));
}
test('LK1. Sparta, € 29.000 op dag 3. Vervalkalender, rente en saldi tot de laatste aflossing',()=>{
 const {w,t}=fixture('c9',false,prior),before=audit(w,t);
 const q=F.loanQuote44(w,t,29),expected=series(29,3);
 compare(q,expected);
 assert.equal(q.term,8);assert.equal(q.totalInterest,4.867);
 assert.equal(q.due,8);assert.equal(q.interest,1.567);
 assert.ok(q.serviceable);assert.equal(q.limit,F.credit9(w,t));
 assert.deepEqual(audit(w,t),before);
 const base=F.commitment42(w,t,null,{},undefined,7).rows;
 let benefit=29000;
 const balances=expected.map(({due,interest},i)=>{
  benefit-=due*1000+eur(interest);
  return eur(base[i].cash)+benefit;
 });
 assert.equal(benefit,-4867);
 assert.equal(eur(q.closing),balances[0]);assert.equal(eur(q.next),balances[1]);
 assert.equal(eur(q.low),Math.min(...balances));
 assert.equal(eur(q.dayOne),balances[0]-2000);
 assert.ok(F.takeLoan44(w,t,29,true));
 const signed=F.commitment42(w,t,null,{},undefined,7).rows;
 assert.deepEqual(signed.map(x=>eur(x.cash)),balances);
 assert.equal(F.loanQuote44(w,t,1).ok,false);
 assert.equal(F.takeLoan44(w,t,29,true),false);
 assert.equal(t.flows.principal20,29);
});
test('LK1. Sparta met negatief beginsaldo bespaart debetrente, maar € 29.000 komt te vroeg op en € 50.000 past wel',()=>{
 const {w,t}=fixture('c9',false,estimated),before=audit(w,t);
 assert.equal(eur(t.cash),-34283);
 const short=F.loanQuote44(w,t,29);compare(short,series(29,3));
 assert.deepEqual(short.refusal,{year:1,day:3,cash:-11.209});
 assert.equal(F.takeLoan44(w,t,29,true),false);
 assert.deepEqual(audit(w,t),before);
 const later=F.loanQuote44(w,t,41);
 assert.deepEqual(later.refusal,{year:1,day:7,cash:-7.114});
 assert.equal(F.takeLoan44(w,t,41,true),false);
 assert.deepEqual(audit(w,t),before);
 const q=F.loanQuote44(w,t,50),terms=series(50,3);
 compare(q,terms);assert.ok(q.serviceable);
 const base=F.commitment42(w,t,null,{},undefined,terms.length-1).rows;
 let benefit=50000+Math.round(34283*4*169/17200);
 const balances=terms.map(({due,interest},i)=>{
  benefit-=due*1000+eur(interest);
  return eur(base[i].cash)+benefit;
 });
 assert.equal(eur(q.closing),balances[0]);assert.equal(eur(q.next),balances[1]);
 assert.equal(eur(q.low),Math.min(...balances));
 assert.ok(F.takeLoan44(w,t,50,true));
 assert.equal(eur(t.cash),15717);
 assert.equal(t.flows.principal20,50);
 assert.deepEqual(F.commitment42(w,t,null,{},undefined,terms.length-1).rows.map(r=>eur(r.cash)),balances);
 assert.equal(F.takeLoan44(w,t,50,true),false);
});
test('LK1. Sparta kan vanuit de nieuwe opening alle drie de leningen zonder besparing op roodstand dragen',()=>{
 for(const amount of [29,41,50]){
  const {w,t}=fixture('c9'),before=audit(w,t);
  assert.equal(eur(t.cash),653782);
  const q=F.loanQuote44(w,t,amount),terms=series(amount,3);
  assert.ok(q.serviceable);compare(q,terms);
  assert.equal(eur(q.afterDraw49),653782+amount*1000);
  assert.equal(q.accrued49,0);
  assert.deepEqual(audit(w,t),before);
  let balance=amount*1000;
  const base=F.commitment42(w,t,null,{},undefined,terms.length-1).rows;
  const closing=terms.map(({due,interest},i)=>{
   balance-=due*1000+eur(interest);
   return eur(base[i].cash)+balance;
  });
  assert.equal(eur(q.closing),closing[0]);assert.equal(eur(q.next),closing[1]);
  assert.equal(eur(q.low),Math.min(...closing));
  assert.ok(F.takeLoan44(w,t,amount,true));
  assert.equal(eur(t.cash),653782+amount*1000);
  assert.deepEqual(F.commitment42(w,t,null,{},undefined,terms.length-1).rows.map(r=>eur(r.cash)),closing);
 }
});
test('LK2. Acht losse bankafrekeningen sluiten op de eerdere offerte en boeken elke post eenmaal',()=>{
 const {w,t}=fixture('c4',true),cash=eur(t.cash),expected=series(29,3);
 compare(F.loanQuote44(w,t,29),expected);
 assert.ok(F.takeLoan44(w,t,29));
 assert.equal(t.debt20,29);assert.equal(eur(t.cash),cash+29000);
 let net=0,int=0;
 for(const x of expected){
  if(x.year>1){
   w.year++;w.day=0;
   F.openBooks(t);F.accrue10(w,t);
  }
  w.day=172;F.accrue10(w,t);
  F.financeYear10(w,t);
  const snapshot=audit(w,t);F.financeYear10(w,t);
  assert.deepEqual(audit(w,t),snapshot);
  assert.equal(t.debt20,x.closing);
  assert.equal(eur(t.flows.finance20),-eur(x.interest));
  assert.equal(t.flows.principal20,(x.year===1?29:0)-x.due);
  net+=t.flows.principal20;int+=eur(t.flows.finance20);
 }
 assert.equal(net,0);assert.equal(int,-4867);
 assert.equal(eur(t.cash),cash-4867);
});
test('LK3. De eerste nieuwe termijn bevat eerder opgebouwde rente, zonder een tweede heffing of aflossing',()=>{
 const {w,t}=fixture('c4',true);
 w.day=0;const start=t.cash;
 assert.ok(F.takeLoan44(w,t,172));
 w.day=20;
 assert.match(D.ownerFund21(w,t,'debt',172),/Lening afgelost/);
 assert.equal(t.debt20,0);assert.equal(t.cash,start);
 assert.equal(t.bank10.borrowed,172000*20);
 assert.equal(F.charges10(w,t).accrued,1.1);
 w.day=86;
 const base=F.commitment42(w,t).rows[0].cash;
 const q=F.loanQuote44(w,t,172);
 compare(q,series(172,86,172000*20));
 assert.equal(q.interest,5.83);
 assert.equal(q.accrued49,1.1);
 assert.equal(eur(q.interest-q.accrued49),4730);
 assert.equal(eur(q.closing)-eur(base),172000-42000-4730);
 assert.ok(F.takeLoan44(w,t,172));
 w.day=172;F.financeYear10(w,t);
 assert.equal(t.flows.finance20,-5.83);
 assert.equal(t.flows.principal20,130);
 assert.equal(t.debt20,130);
});
function arrears(human,expired=false,opening=fixed){
 const {w,t}=fixture('c4',human,opening);
 w.day=20;F.accrue10(w,t);t.cash=-172;
 w.day=21;t.playerDue11=5;
 t.salaryDue22=4;
 t.unpaid22=[
  {year:1,day:19,user:true,text:'Salaris',amount:3},
  {year:1,day:19,user:true,text:'Ontslagvergoeding',amount:1,
   settlement34:{offer:.75,dueYear:1,dueDay:expired?20:22}}
 ];
 return {w,t};
}
for(const expired of [false,true])test('LK4. Ondiepe offerte en echte betaling met '+(expired?'verlopen':'nog open')+' afkoopvoorstel',()=>{
 const {w,t}=arrears(true,expired),before=audit(w,t),preview={...t};
 const ordinary=F.commitment42(w,t).rows[0].cash,old=F.charges10(w,t);
 const q=F.loanQuote44(w,t,200);
 compare(q,series(200,21));
 assert.equal(old.overdraftAccrued,.04);
 assert.equal(eur(q.closing)-eur(ordinary),200000-q.due*1000-eur(q.interest)+eur(old.overdraftInterest)-40);
 assert.match(F.borrow9(w,preview,200),/ontvangen/);
 assert.deepEqual(audit(w,t),before);
 assert.equal(preview.cash,expired?19:20);
 assert.equal(q.afterDraw49,preview.cash);
 assert.equal(preview.salaryDue22,expired?0:1);assert.equal(preview.playerDue11,0);
 assert.equal(preview.unpaid22.length,expired?0:1);
 assert.equal(F.commitment42(w,preview).rows[0].cash,q.closing);
 assert.equal(F.charges10(w,preview).overdraftInterest,.04);
 assert.match(F.borrow9(w,t,200),/ontvangen/);
 assert.equal(t.cash,preview.cash);assert.equal(t.bank10.negative,172000);
 assert.equal(t.bank10.borrowed,0);assert.equal(t.bank10.day,21);
 assert.equal(t.salaryDue22,preview.salaryDue22);
 assert.deepEqual(t.unpaid22,preview.unpaid22);
 assert.equal(t.playerDue11,0);assert.equal(t.flows.playerPaid11,5);
 assert.equal(t.flows.coach21,expired?-4:-3);
 assert.equal(w.private21.cash,expired?4:3);
 assert.equal(F.commitment42(w,t).rows[0].cash,q.closing);
});
test('LK5. Eerst spelers, daarna het betaalbare salaris. Open posten blijven precies eenmaal verschuldigd',()=>{
 const {w,t}=arrears(true),copy={...t};
 const before=audit(w,t),short=F.loanQuote44(w,t,178);
 assert.deepEqual(short.refusal,{year:1,day:21,cash:-2});
 assert.equal(F.takeLoan44(w,t,178),false);
 assert.equal(F.borrow9(w,copy,178).includes('ontvangen'),false);
 assert.deepEqual(audit(w,t),before);
 // The other club has enough firm cash to cover today's remaining €2,000,
 // net of its own payroll. Tomorrow's receipt would be too late.
 const claim={year:1,day:22,from:t.id,to:'c0',amount:2};
 w.globe20.bills.push(claim);
 assert.equal(F.loanQuote44(w,t,178).serviceable,false);
 claim.day=21;
 // The matured wage is covered. The upcoming wage run still lacks €3,593.
 assert.deepEqual(F.loanQuote44(w,t,178).refusal,{year:1,day:23,cash:-3.593});
 claim.amount=5.592;
 assert.equal(F.loanQuote44(w,t,178).serviceable,false);
 claim.amount=5.593;
 const q=F.loanQuote44(w,t,178);
 assert.ok(q.serviceable);
 assert.match(F.borrow9(w,copy,178),/ontvangen/);
 assert.deepEqual(audit(w,t),before);
 assert.equal(copy.cash,0);assert.equal(copy.salaryDue22,3);
 assert.equal(copy.playerDue11,0);
 assert.ok(F.takeLoan44(w,t,178));
 assert.equal(t.cash,0);assert.equal(t.flows.playerPaid11,5);
 assert.equal(w.private21.cash,1);
 assert.deepEqual(t.unpaid22,copy.unpaid22);
 assert.equal(F.commitment42(w,t).rows[0].cash,q.closing);
 assert.equal(F.budgetForecast(w,t).closing,F.budgetForecast(w,copy).closing);
});
test('LK6. Voldoende jaaropbrengst helpt niet bij de betaaltermijn op de openingsdag',()=>{
 const {w,t}=fixture();
 const ordinary=F.loanQuote44(w,t,1);
 assert.ok(ordinary.serviceable);
 const amount=Math.floor(ordinary.closing);
 const bill={to:t.id,from:'c0',amount,day:1,year:w.year+1};
 w.globe20.bills.push(bill);
 const q=F.loanQuote44(w,t,1);
 assert.ok(q.ok&&q.low>0&&q.dayOne<0&&!q.serviceable);
 assert.equal(eur(q.dayOne),eur(q.closing)-2000-1000*amount);
 assert.equal(eur(q.next),eur(ordinary.next)-1000*amount);
 const before=audit(w,t);
 assert.equal(F.takeLoan44(w,t,1,true),false);
 assert.deepEqual(audit(w,t),before);
 bill.day=25;
 const shifted=F.loanQuote44(w,t,1);
 assert.equal(shifted.dayOne,ordinary.dayOne);assert.equal(shifted.next,q.next);
 assert.equal(shifted.low,q.low);
});
for(const [version,opening] of [['vroeger loon',prior],['geschatte aanvangsduur',estimated],['nu',sample]])test('LK7. Een vastgelegde betaling in het voorlaatste aflossingsjaar overleeft het eerste begrotingsvenster · '+version,()=>{
 const {w,t}=fixture('c9',false,opening);
 const expected=series(29,3);
 const rows=F.commitment42(w,t,null,{},undefined,7).rows;
 const amount=Math.ceil(rows[6].cash+100);
 const bill={to:t.id,from:'c0',amount,day:65,year:7};
 w.globe20.bills.push(bill);
 const q=F.loanQuote44(w,t,29);
 assert.ok(q.ok&&q.closing>0&&q.next>0&&q.low<0&&!q.serviceable);
 // Interest on a negative balance is calculated separately from loan interest.
 const overdraft=extra=>Math.round(Math.max(0,-eur(t.cash)-extra)*4*169/17200);
 const saved=overdraft(0)-overdraft(29000);
 assert.equal(saved,opening===estimated?1139:0);
 const closing=rows.map((r,i)=>{
  const paid=expected.slice(0,i+1).reduce((n,x)=>n+x.due*1000+eur(x.interest),0);
  return eur(r.cash)+29000+saved-paid-(i>=6?amount*1000:0);
 });
 assert.equal(eur(q.low),Math.min(...closing));
 assert.equal(F.takeLoan44(w,t,29,true),false);
 const loan=opening===estimated?50:29;
 const q2=F.loanQuote44(w,t,loan);
 assert.equal(q2.refusal.year,7);assert.equal(q2.refusal.day,65);
 assert.equal(F.takeLoan44(w,t,loan,true),false);
 bill.conditional=true;bill.base=0;
 assert.ok(F.loanQuote44(w,t,loan).serviceable);
});
test('LK7. Een verre factuur activeert geen extra licentietoets in het lopende jaar',()=>{
 for(const invoiced of [false,true]){
  const {w,t}=fixture('c9');
  if(invoiced){w.day=1;F.licence9(w,t);w.day=3}
  const before=F.loanQuote44(w,t,50);
  assert.ok(before.serviceable);
  const bill={to:t.id,from:'c0',amount:1,day:65,year:7};
  w.globe20.bills.push(bill);
  const after=F.loanQuote44(w,t,50);
  assert.equal(after.closing,before.closing);assert.equal(after.next,before.next);
  assert.equal(after.refusal,null);
  assert.ok(after.serviceable);
  bill.amount=8342;
  const late=F.loanQuote44(w,t,50);
  assert.equal(late.refusal.year,7);assert.equal(late.refusal.day,65);
  assert.equal(late.serviceable,false);
  assert.equal(F.takeLoan44(w,t,50,true),false);
 }
});
test('LK8. Opname vergt dezelfde kredietruimte en actuele bevoegdheid. Toezicht en de eigen begroting blijven geldig',()=>{
 const {w,t}=fixture(),before=audit(w,t);
 for(const n of [null,NaN,Infinity,-5,0,.001,1.5,'1',Number.MAX_SAFE_INTEGER+1,F.credit9(w,t)+1]){
  const q=F.loanQuote44(w,t,n);
  assert.ok(!q.ok&&q.reason&&q.limit===F.credit9(w,t));
  assert.equal(F.takeLoan44(w,t,n,true),false);
 }
 assert.equal(F.takeLoan44(w,t,1),false);
 assert.equal(F.takeLoan44(w,{...t},1,true),false);
 assert.equal(F.takeLoan44(w,null,1,true),false);
 assert.deepEqual(audit(w,t),before);
 for(const fields of [{watch11:{level:3}},{licence:{years:1}},{pending22:true},{insolvent22:true},
   {bank10:{year:w.year,closed:true}},{debt20:1},{salaryDue22:1}]){
  const snapshot={...t};Object.assign(t,fields);
  const freeze=audit(w,t);
  assert.equal(F.loanQuote44(w,t,1).ok,false);
  assert.equal(F.takeLoan44(w,t,1,true),false);
  assert.deepEqual(audit(w,t),freeze);
  for(const key of Object.keys(fields))delete t[key];
  Object.assign(t,snapshot);
 }
 t.policy21={};
 assert.ok(F.loanQuote44(w,t,1).serviceable);
 assert.equal(F.takeLoan44(w,t,1,true),false);
 const owner=fixture('c4',true);
 assert.equal(F.takeLoan44(owner.w,owner.t,1,true),false);
 assert.ok(F.takeLoan44(owner.w,owner.t,1));
});
test('LK9. Eén werkelijke bankboeking. Een offerte en een afgewezen herhaling wissen geen toezicht',()=>{
 const {w,t}=arrears(false,true);
 t.watch11={level:2,shortfall:181,initial:181,started:19,sinceYear:1,action:'warning'};
 const before=audit(w,t),posts=[];
 const original=F.flow;
 F.flow=function(club,k,n){
  if(club===t&&k==='principal20')posts.push([club.id,k,n,club.bank10.day,club.debt20]);
  return original(...arguments);
 };
 try{
  assert.ok(F.loanQuote44(w,t,200).serviceable);
  assert.deepEqual(audit(w,t),before);
  assert.deepEqual(posts,[]);
  assert.ok(F.takeLoan44(w,t,200,true));
  assert.equal(t.cash,19);assert.equal(w.private21.cash,4);
  assert.ok(V.report11(w,t).level<2);
  assert.ok(w.decisions11.some(x=>x.id===t.id&&x.action==='clear'));
  const paid=audit(w,t);
  assert.equal(F.takeLoan44(w,t,200,true),false);
  assert.deepEqual(audit(w,t),paid);
  assert.deepEqual(posts,[[t.id,'principal20',200,21,200]]);
 }finally{F.flow=original}
});
for(const until of [9,4,2])test('LK10. Twente dag 3 vóór loting. Vijf loonrondes met afkoopaanbod t/m dag '+until,()=>{
 const expired=until<3,expires=until<7;
 const {w,t}=fixture('c4',false,fixed);
 w.day=1;F.licence9(w,t);
 w.day=3;t.cash=0;
 t.salaryDue22=4;
 t.unpaid22=[{year:1,day:2,user:true,text:'Ontslagvergoeding',amount:4,
  settlement34:{offer:3,dueYear:1,dueDay:until}}];
 const pay=F.shortTerm42(w,t);
 assert.equal(pay.day,7);assert.equal(pay.licence,0);
 assert.equal(F.payCoverage42(w,t,pay),87.641);
 assert.equal(eur(pay.players+pay.coach),87811);
 // The actual payroll on a separate copy verifies the projected deficit,
 // including the larger second payment before any admission decision.
 const control=structuredClone(w),club=control.teams[t.id];
 for(const [day,week,received,shortage] of [[3,1,43821,84],[7,2,87641,170]]){
  control.day=day;
  F.month11(control,week/52);D.payroll21(control,week/52,club);
  assert.equal(eur(F.paidIncome11(control,club)),received);
  assert.equal(eur(club.salaryDue22+club.playerDue11),shortage+4000);
 }
 const before=audit(w,t);
 const need=F.mediaJudgment44(w,t,{advance:100,base:120,lower:90,higher:140});
 assert.deepEqual(audit(w,t),before);
 assert.equal(eur(need.due),expired?4000:0);
 assert.equal(eur(need.imminent),expires?4170:170);
 assert.equal(eur(need.peak44),4424);
 assert.equal(need.peakDay44,17);
 assert.equal(need.funding.amount,5);
 if(!expires){
  assert.ok(F.loanQuote44(w,t,1).serviceable);
  assert.equal(eur(F.loanQuote44(w,t,1).peak44),3424);
 }
 assert.ok(F.workingCapital44(w,t));
 assert.equal(t.debt20,5);
 assert.equal(t.salaryDue22,expired?0:4);
 assert.equal(w.private21.cash,expired?4:0);
 assert.equal(t.cash,expired?1:5);
 for(const [day,week,cash] of [[3,1,expired?916:4916],[7,2,expires?830:4830],[17,5,576]]){
  w.day=day;F.month11(w,week/52);D.payroll21(w,week/52,t);
  assert.equal(eur(t.cash),cash);
  assert.equal(t.playerDue11,0);
  assert.equal(t.salaryDue22,until<day?0:4);
 }
});
for(const [version,opening,limit] of [['vroeger loon',prior,68],['geschatte aanvangsduur',estimated,0],['nu',sample,6]])test('LK11. Het krediet bij Almere City berust op dezelfde getekende sponsorinkomsten voor beide rollen · '+version,()=>{
 const {w,t}=fixture('c20',false,opening);
 const owner={...w,owner21:{...w.owner21,active:t.id,portfolio:{[t.id]:{pct:51}}}};
 const assess=view=>{
  const q=F.loanQuote44(view,t,1);
  return [F.credit9(view,t),F.sponsor9(view,t),F.guaranteedSponsor11(view,t),q.serviceable,
   F.budgetForecast(view,t).closing,...F.commitment42(view,t).rows.map(x=>x.cash)];
 };
 const base=assess(w);
 assert.equal(base[0],0);assert.ok(base[1]>0);assert.equal(base[2],0);
 assert.deepEqual(assess(owner),base);
 F.sponsorAction42(w,t,'search',null,0,true);
 assert.deepEqual(assess(w),base);assert.deepEqual(assess(owner),base);
 const offer=F.sponsors42(w,t).find(x=>x.id===1);
 assert.match(F.sponsorAction42(w,t,'sign',1,0,true),/tekent/);
 assert.equal(F.guaranteedSponsor11(w,t),offer.guarantee);
 const withContract=assess(w);
 assert.ok(withContract[1]>withContract[2]);
 assert.deepEqual(assess(owner),withContract);
 assert.equal(offer.guarantee,28.08);assert.equal(withContract[0],limit);
 // The same minimum, now fixed in full, has the same bank value.
 const guaranteed={...t,sponsor42:{year:w.year,signed:{partner:'vast',deal:offer.guarantee}}};
 assert.equal(F.credit9(w,guaranteed),withContract[0]);
 if(limit)assert.ok(F.loanQuote44(w,t,limit).ok);
 else assert.match(F.loanQuote44(w,t,1).reason,/rente en aflossing/);
 assert.equal(F.loanQuote44(w,t,limit+1).ok,false);
 if(opening===sample){
  assert.equal(eur(t.cash),40994);
  // A larger opening balance buys a credit indication. It cannot
  // guarantee coverage when the guarantee expires after this season.
  const q=F.loanQuote44(w,t,limit);
  assert.deepEqual(q,F.loanQuote44(owner,t,limit));
  assert.deepEqual(q.refusal,{year:2,day:172,cash:-12.476});
  assert.match(q.reason,/24 dec 2027.*12\.476/);
  const older={...w,aug16:true,long16:true};
  const next=F.loanQuote44(older,t,limit);
  assert.deepEqual(next.refusal,{year:2,day:172,cash:-12.479});
  assert.match(next.reason,/24 dec 2027.*12\.479/);
  assert.deepEqual(next,F.loanQuote44({...owner,aug16:true,long16:true},t,limit));
  assert.equal(q.serviceable,false);
  assert.equal(F.takeLoan44(w,t,limit,true),false);
  assert.equal(F.takeLoan44(owner,t,limit),false);
  assert.ok(!t.debt20);
 }
});
test('LK12. N.E.C. kan alleen met voldoende vaste dekking de eerste saneringstermijn betalen',()=>{
 for(const [id,guaranteed,margin] of [[null,0,-156474],[1,135540,-20934],[0,218000,61526]]){
  const {w,t}=fixture('c5',false,fixed);t.cash=-3;
  if(id!==null){
   F.sponsorAction42(w,t,'search',null,0,true);
   assert.match(F.sponsorAction42(w,t,'sign',id,0,true),/tekent/);
  }
  assert.equal(eur(F.guaranteedSponsor11(w,t)),guaranteed);
  const copy={...t};F.accrue10(w,copy);copy.cash=0;copy.debt20=3;
  const budget=F.budgetForecast(w,copy);
  const balance=eur(budget.prudent29)-eur(budget.merit)-eur(F.sponsor9(w,t))+guaranteed;
  assert.equal(balance,margin);
  const before=audit(w,t),q=F.agree11(w,t);
  assert.deepEqual(audit(w,t),before);
  assert.equal(q.ok,margin>0);
  assert.equal(F.agree11(w,t,true).ok,margin>0);
  if(margin>0){
   assert.equal(t.cash,0);assert.equal(t.debt20,3);
   assert.equal(t.flows.principal20,3);
  }else assert.deepEqual(audit(w,t),before);
 }
});

test('LK12. Een positief saldo op de betaaldag sluit een voorzienbaar tekort niet uit, ook zonder bod',()=>{
 const {w,t}=fixture('c4',false,fixed);
 w.day=1;F.licence9(w,t);
 w.day=3;t.cash=.05;
 const quiet=structuredClone(w),other=quiet.teams[t.id];
 other.cash=.5;
 const q=F.mediaJudgment44(w,t,{advance:100,base:120,lower:90,higher:140});
 assert.equal(eur(q.imminent),120);
 assert.equal(eur(q.peak44),374);
 assert.equal(q.riskChoice,'lenen');
 assert.equal(q.funding.amount,1);
 assert.ok(!t.media44);
 assert.equal(F.workingCapital44(w,t),true);
 assert.equal(t.debt20,1);
 assert.equal(F.workingCapital44(quiet,other),false);
 for(const [world,team,expected] of [[w,t,626],[quiet,other,76]]){
  for(const [i,d] of [3,7,10,13,17].entries()){
   world.day=d;
   F.month11(world,(i+1)/52);D.payroll21(world,(i+1)/52,team);
   assert.equal((team.salaryDue22||0)+(team.playerDue11||0),0);
  }
  assert.equal(eur(team.cash),expected);
 }
});

test('LK13. Bij de actuele loonlast dekt € 200.000 de oudste posten maar niet de volgende betaaldag',()=>{
 for(const owner of [false,true]){
  const {w,t}=arrears(owner,true,sample);
  const before=audit(w,t),q=F.loanQuote44(w,t,200);
  assert.ok(q.ok&&!q.serviceable);
  assert.equal(q.refusal.day,23);
  assert.ok(q.refusal.cash<0);
  assert.equal(F.takeLoan44(w,t,200,!owner),false);
  assert.deepEqual(audit(w,t),before);
  // Toets de geraamde tekorten tegen de verschuldigde posten van de zevende loonweek.
  const team=structuredClone(t),copy=structuredClone(w);
  copy.teams={[t.id]:team};
  team.cash=F.round9(team.cash+200);
  F.settlePlayers11(copy,team);D.settleSalary22(copy,team);
  assert.equal(team.cash,19);
  F.licence9(copy,team);
  copy.day=23;
  F.month11(copy,7/52);D.payroll21(copy,7/52,team);
  assert.equal(q.refusal.cash,F.round9(team.cash-team.playerDue11-team.salaryDue22));
 }
});
