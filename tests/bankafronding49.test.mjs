import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_loans:L,world_deals:D}=await engine();
const open=C.createWorld(null,23901);
function start(reverse=false){
 const t=structuredClone(open.teams.c55);
 const w={...open,teams:{...open.teams,[t.id]:t},globe20:{...open.globe20,bills:[]}};
 if(reverse)t.roster.reverse();
 return {w,t};
}
const euro=x=>Math.round(x*1000);
const first=n=>1000*Math.min(n,Math.round(n*.24)+1)+55*n;
// All the following thresholds use the opening book, before sales,
// registration, income advances or a signed sponsorship agreement.
function threshold(w,t,bill,n){
 const s=F.settlement(w,t,null,1,true),base=F.marketIncome(w,t);
 const other=1000*(Math.round(base*(.008+t.manager*.000067))+t.boss20.deal21.pay+2)+euro(s.operating)+euro(s.maintenance);
 const receipts=euro(s.income)+euro(F.gatePlan41(w,t));
 return (1000*Math.round(bill/1000)+other-receipts+first(n))/1000;
}

test('Bij precies € 500 boven een veelvoud van € 1.000 blijft de kredietgrens gelijk na herschikking',()=>{
 const {w,t}=start();
 const bill=t.roster.reduce((s,p)=>s+52*euro(p.week17),0);
 assert.equal(bill,1475500);
 assert.equal(euro(F.playerCost11(w,t).payroll),bill);
 const cash=threshold(w,t,bill,100);
 assert.equal(cash,248.026);
 for(let i=0;i<t.roster.length;i++){
  t.cash=cash;
  assert.equal(F.credit9(w,t),100);
  assert.equal(euro(F.playerCost11(w,t).payroll),bill);
  t.roster.push(t.roster.shift());
 }
});

test('Een euro en een cent aan weerszijden van de eerste rente en aflossing',()=>{
 const {w,t}=start(true);
 for(const n of [1,2,3,7,30,99,100,150,261,262]){
  const cash=threshold(w,t,1475500,n);
  for(const cents of [-100,-1,0,1,100]){
   t.cash=cash+cents/100000;
   assert.equal(F.credit9(w,t),cents<0?n-1:n,[n,cents].join('/'));
  }
 }
});

test('De krediettoets rondt het jaarloon eenmaal af en bewaart ondertekende bedragen',()=>{
 const {w,t}=start();
 const p=t.roster[0],weekly=p.week17;
 t.cash=threshold(w,t,1475500,100);
 for(const cents of [-100,-1,0,1,100]){
  p.week17=weekly+cents/100000;
  const before=JSON.stringify(t);
  // One cent per week changes the annual bill by 52 cents. For the
  // tighter double-rounding case an old fractional weekly rate is below.
  assert.equal(F.credit9(w,t),cents<0?102:100);
  assert.equal(JSON.stringify(t),before);
 }
 p.week17=weekly-.000005;
 assert.equal(euro(F.playerCost11(w,t).payroll),1475500);
 assert.equal(F.credit9(w,t),102);
});

test('De bank betaalt uitsluitend bij voldoende dekking op de grens en gedurende de looptijd',()=>{
 for(const owner of [false,true])for(const reverse of [false,true]){
  const w=structuredClone(open),t=w.teams.c55;
  if(reverse)t.roster.reverse();
  if(owner){
   // The original Burnley is member-owned. Use a separate company to
   // exercise the real 51% takeover with the same wages and facilities.
   t.owner20='Consortium';
   const price=D.shareQuote22(w,t,51).ask;
   assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
   D.tradeOwner21(w,t,51,price);
  }
  assert.equal(F.human9(w,t),owner);
  const target=threshold(w,t,1475500,100);
  t.cash=target;
  const rejected=F.loanQuote44(w,t,100);
  assert.ok(rejected.ok&&!rejected.serviceable&&rejected.refusal);
  assert.equal(F.takeLoan44(w,t,100,!owner),false);
  // A collectable instalment can cover the later deficit. It never
  // increases the separate ceiling on today's credit application.
  w.globe20.bills.push({year:1,day:1,from:t.id,to:'c0',amount:400});
  t.cash=target-.00001;
  assert.equal(F.takeLoan44(w,t,100,!owner),false);
  assert.equal(t.cash,target-.00001);
  assert.equal(t.debt20||0,0);
  t.cash=target;
  assert.equal(F.takeLoan44(w,t,101,!owner),false);
  assert.equal(F.takeLoan44(w,t,100,!owner),true);
  assert.equal(euro(t.cash),euro(target)+100000);
  assert.equal(euro(t.flows.principal20),100000);
  assert.equal(euro(F.debt10(w,t).service),first(100));
  assert.equal(F.takeLoan44(w,t,1,!owner),false);
 }
});

test('De bank rekent bij huur met terugkeer of het afgesproken loon bij verplichte koop',()=>{
 for(const reverse of [false,true]){
  const {w,t}=start(reverse);
  const lender=w.teams.c54={...open.teams.c54,roster:[...open.teams.c54.roster]};
  const loan=t.roster.find(p=>p.week17===2.325);
  const original=loan.week17;
  // A binding purchase takes effect next year at its agreed salary.
  // The actual wage and share still govern the ongoing season.
  const baseline=threshold(w,t,1475500,100);
  t.cash=baseline;
  loan.loan={owner:lender.id,share:.5,start:0,must28:true,option:100,agreed17:{weekly:original}};
  assert.equal(F.credit9(w,t),100);
  loan.loan.agreed17.weekly=original-.001;
  assert.equal(F.credit9(w,t),102);
  loan.loan.must28=false;
  t.cash=threshold(w,t,1475500-52*euro(original),100);
  assert.equal(F.credit9(w,t),100);
  // Reversing the direction leaves the original employer liable next year.
  loan.loan.owner=t.id;
  t.roster=t.roster.filter(p=>p!==loan);
  lender.roster.push(loan);L.loanChange22(w);
  t.cash=threshold(w,t,1475500,100);
  assert.equal(F.credit9(w,t),100);
  assert.equal(loan.week17,original);
 }
});

test('Een lange loonlijst met hoge weeklonen behoudt de laatste euro bij de grens',()=>{
 const {w,t}=start();
 const players=t.roster;
 const wages=Array.from({length:49},(_,i)=>50000+((i*83+4)*913%2000));
 const sum=wages.reduce((s,n)=>s+n,0)+50000;
 wages.push(50000+((125-sum)%250+250)%250);
 t.roster=wages.map((euros,i)=>({...players[i%players.length],id:'test'+i,week17:euros/1000}));
 const annual=52*wages.reduce((s,n)=>s+n,0);
 assert.equal(annual,132658500);
 t.cash=threshold(w,t,annual,100);
 for(let i=0;i<t.roster.length;i++){
  assert.equal(F.credit9(w,t),100);
  t.roster.push(t.roster.shift());
 }
});

test('Een voorcontract of gereserveerde komst telt één keer mee aan dezelfde grens',()=>{
 for(const route of ['summer','forward']){
  const {w,t}=start();
  const p=t.roster.pop(),before=F.playerCost11(w,t);
  const x={id:p.id,from:'c54',to:t.id,weekly:p.week17,years:2,fee:0,signing:0,year:1};
  if(route==='summer')w.summer42=[{...x,summer42:true}];
  else {
   w.forward14=[x];
   t.deposits14=[x];
  }
  t.cash=threshold(w,t,1475500,100);
  assert.equal(F.credit9(w,t),100);
  assert.deepEqual(F.playerCost11(w,t),before);
  // A pre-contract can briefly still be in the book on arrival.
  if(route==='forward'){w.forward14=[];t.deposits14=[]}
  t.roster.push(p);
  t.cash=threshold(w,t,1475500,100);
  assert.equal(F.credit9(w,t),100);
  assert.equal(euro(F.playerCost11(w,t).payroll),1475500);
 }
});

test('De grens blijft op de cent precies na aftrek van zeer grote contractbedragen',()=>{
 const {w,t}=start();
 const players=t.roster;
 const wages=Array(98).fill(501652);
 wages.push(500125+((250-98*501652%250)%250));
 t.roster=wages.map((euros,i)=>({...players[i%players.length],id:'test'+i,week17:euros/1000}));
 const annual=52*wages.reduce((s,n)=>s+n,0);
 assert.equal(annual%1000,500);
 for(const n of [1,2,100,262]){
  const cash=threshold(w,t,annual,n);
  t.cash=cash-.00001;
  assert.equal(F.credit9(w,t),n-1);
  t.cash=cash;
  assert.equal(F.credit9(w,t),n);
 }
});
