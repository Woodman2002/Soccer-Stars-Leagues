import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_deals:D,world_coach_finance:F,world_finance:M,world_coach_talk:T,world_jobs:J,hall32:H}=await engine();
const sample=C.createWorld('c0',23901);
const money=n=>Math.round(n*1000);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function buy(w,t,pct){
 t.owner20='Lokale aandeelhouders';
 const cost=D.shareQuote22(w,t,pct).ask;
 D.payPrivate21(w,cost,'Eerder salaris',w.club);
 assert.match(D.tradeOwner21(w,t,pct,cost),/Je bezit/);
}
function balance(w){
 let current=0;
 for(const [, ,what,amount,saldo] of w.private21.entries.slice().reverse()){
  current+=money(amount);assert.equal(current,money(saldo),what);
 }
 assert.equal(current,money(w.private21.cash));
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
 assert.ok(F.validate(w));
}
test('28-03/06 · tweede kantoor behoudt het echte dienstverband en kan geen tweede salaris creëren',()=>{
 const w=structuredClone(sample),t=w.teams.c1,employer=w.teams[w.club];
 buy(w,t,51);
 const desk=D.office42(w,t),contract=structuredClone(w.private21.contract);
 const first=D.nextSalary10(w,contract);
 w.day=first.day;
 D.syncCareer21(desk);
 assert.deepEqual(w.private21.contract,contract);
 D.payroll21(desk,first.week/52,employer);
 D.payroll21(w,first.week/52,employer);
 assert.equal(w.private21.cash,first.amount);
 assert.equal(w.private21.entries.filter(e=>e[2]==='Salaris').length,1);
 balance(w);
});
test('28-06 · inleg per hele euro, nooit een automatische storting bij tekort',()=>{
 const w=structuredClone(sample),t=w.teams.c1,other=w.teams.c2;
 buy(w,t,51);buy(w,other,1);
 D.payPrivate21(w,2.351,'Salaris',w.club);
 const capital=w.private21.cash,stake=D.ownerValue21(w,t).held;
 const before=t.cash;
 for(const amount of [0,.0001,.0011,NaN,Infinity,-1,2.352,1e18])D.ownerFund21(w,t,'inject',amount);
 D.ownerFund21(w,other,'inject',1);
 assert.equal(w.private21.cash,capital);assert.equal(t.cash,before);
 D.ownerFund21(w,t,'inject',capital);
 assert.equal(w.private21.cash,0);
 assert.equal(money(t.cash-before),2351);
 assert.equal(money(t.flows.ownerCapital21),2351);
 assert.equal(D.ownerValue21(w,t).held,stake);
 t.cash=-3;D.payPrivate21(w,8,'Salaris',w.club);
 w.day+=10;D.ownerDay22(w);D.settleSalary22(w,t);
 assert.equal(w.private21.cash,8);assert.equal(t.cash,-3);
 balance(w);
});
test('28-05/09 · de planning gebruikt alleen beschikbaar geld en toekomstige vaste loontermijnen',()=>{
 const w=structuredClone(sample),a=w.private21,c=a.contract,t=w.teams[w.club];
 const first=D.nextSalary10(w,c),second=D.payDay11(w,2);
 const plan=target=>F.savings49(w,target);
 const body=structuredClone(a);
 assert.equal(plan(0).gap,0);
 assert.equal(plan(first.amount).day,first.day);
 assert.equal(plan(M.round9(first.amount+.001)).day,second);
 assert.equal(plan(c.pay).day,D.payDay11(w,52));
 assert.equal(plan(c.pay+1).day,null);
 assert.deepEqual(a,body);
 w.day=first.day;t.cash=.129;
 D.payroll21(w,1/52,t);
 assert.equal(a.cash,.129);
 const expected=money(c.pay-first.amount);
 assert.equal(money(plan(c.pay).pay),expected);
 assert.equal(plan(c.pay).day,null);
 assert.equal(money(plan(c.pay).gap),money(c.pay)-129);
 assert.equal(money(t.salaryDue22),money(first.amount)-129);
 assert.ok(T.dismissNow(w,'Andere koers'));
 assert.equal(plan(c.pay).pay,0);
 assert.equal(plan(c.pay).day,null);
 balance(w);
});

test('28-02/04/08/09/10 · werkelijk geboekte loontermijnen tot een eerste investering',()=>{
 for(const id of ['c0','c16','c31',null]){
  const w=id==='c0'?structuredClone(sample):C.createWorld(id,23901);
  const c=w.private21.contract,t=w.teams[id];
  const initial=F.opportunities49(w,'Nederland');
  const opening=D.openingOwner21(w,'Nederland');
  const signed=initial.small,company=w.teams[signed.id];
  assert.ok(signed&&initial.control);
  assert.equal(signed.ask,D.shareQuote22(w,company,1).ask);
  assert.equal(initial.control.ask,D.shareQuote22(w,w.teams[initial.control.id],initial.control.qty).ask);
  const goal=F.savings49(w,signed.ask),foundation=F.savings49(w,opening.cost);
  if(!id){assert.equal(goal.day,null);assert.equal(w.private21.cash,0);continue}
  const before=t.cash;
  let day=null,first=null;
  for(let week=1;week<=52;week++){
   w.day=D.payDay11(w,week);D.payroll21(w,week/52,t);
   assert.equal(money(before-t.cash),money(w.private21.cash));
   if(!first)first=w.private21.cash;
   if(w.private21.cash>=signed.ask){day=w.day;break}
  }
  assert.equal(goal.day,day);
  const bank=w.private21.cash,club=company.cash,offer=D.shareQuote22(w,company,1);
  if(day!=null){
   assert.equal(offer.ask,signed.ask);
   assert.match(D.tradeOwner21(w,company,1,offer.ask),/Je bezit/);
   assert.equal(company.cash,club);assert.equal(w.owner21.investors34[company.id],offer.ask);
   assert.equal(money(bank-w.private21.cash),money(offer.ask));
   const control=F.opportunities49(w,'Nederland').control;
   if(control.id===company.id)assert.equal(control.qty,50);
  }
  assert.equal(D.ownerValue21(w,company).held,day==null?0:1);
  balance(w);
  console.log('Sparen',t.name,c.pay,first,company.name,offer.ask,day,bank,w.private21.cash,company.cash,foundation.day,F.savings49(w,opening.cost).day);
 }
});

test('28-06/12 · loon, uitkering, bijstorting en twee belangen op één datum, inclusief export',async()=>{
 const w=structuredClone(sample),t=w.teams.c1,other=w.teams.c2,me=w.teams[w.club];
 buy(w,t,51);buy(w,other,1);
 w.day=3;w.year++;
 t.ledger={year:1,balance9:{profit:200}};t.cash+=5000;
 const share=D.ownerValue21(w,t).held,first=me.cash,second=t.cash,third=other.cash;
 D.payroll21(w,1/52,me);
 const salary=w.private21.cash;
 assert.equal(money(first-me.cash),money(salary));
 assert.equal(t.cash,second);
 D.ownerFund21(w,t,'dividend',100);D.ownerFund21(w,t,'dividend',100);
 assert.equal(t.cash,second-100);
 assert.equal(money(w.private21.cash),money(salary)+51000);
 D.ownerFund21(w,t,'inject',21.057);
 assert.equal(money(w.private21.cash),money(salary)+51000-21057);
 assert.equal(money(t.cash),money(second)-100000+21057);
 assert.equal(other.cash,third);assert.equal(D.ownerValue21(w,t).held,share);
 assert.deepEqual(w.private21.entries.slice(0,3).map(e=>[e[0],e[1],money(e[3])]),[[2,3,-21057],[2,3,51000],[2,3,money(salary)]]);
 const copy=await restore(w);
 assert.deepEqual(copy.private21.entries,w.private21.entries);
 assert.deepEqual(copy.owner21.book,w.owner21.book);
 assert.equal(copy.teams[t.id].cash,t.cash);
 balance(copy);
 console.log('Drie mutaties',first,me.cash,second,t.cash,w.private21.entries.slice(0,3));
});

test('28-03/07/08 · na een vrije start twee werkgevers, ontslag en lopende rechten in één seizoen',async()=>{
 let w=C.createWorld(null,13);w.day=40;w.coach='nNED';
 const opening=id=>{
  const t=w.teams[id];
  J.cover(w,t);Object.assign(t.board20,{youth:.85,finance:.2,immediate:.7,risk:.2});
  t.clubStyle=.8;H.sync(w);return t;
 };
 const a=opening('c3'),vision={freedom:2,plan:'jeugd',policy:'kas bewaken',style:'aanvallen',target:'volgens plan',horizon:'direct resultaat'};
 assert.ok(T.apply(w,a.id,vision));w.day=44;
 J.coachInterest(w);
 const talk=T.current(w,a.id);
 assert.ok(T.bargain(w,talk));
 assert.equal(T.propose(w,talk,{...talk.terms,start:1,pay:Math.ceil(.78*talk.terms.pay),buy:0,sign:0}),'');
 assert.equal(T.sign(w,talk),'');
 const employer=a.cash;
 // The interim coach is settled during the handover. Keep that debit in
 // the club's books and compare only the payments for the incoming coach.
 const interim=new Map([[a.id,money(-a.flows.coach21)]]);
 w.day=63;D.payroll21(w,D.portion11(w),a);
 assert.equal(money(employer-a.cash),money(w.private21.cash));
 const b=opening('c4'),contact={id:'me',c:b.id,score:12,pay:14,stage:2,day:56};
 w.hall32.watch=[{...contact,stage:3,day:63,why:'Interim'}];
 T.contacts(w,w.hall32.watch,[contact]);
 w.day=65;assert.ok(T.dismissNow(w,'Andere koers'));
 assert.ok(w.unemployed20);
 const former=structuredClone(w.private21.entries);
 const outstanding=structuredClone(a.unpaid22);
 assert.equal(F.savings49(w,200).pay,0);
 w=await restore(w);
 assert.deepEqual(w.private21.entries,former);
 assert.deepEqual(w.teams[a.id].unpaid22,outstanding);
 const other=T.current(w,b.id);
 assert.ok(T.respond(w,other,'accept'));
 assert.equal(T.sign(w,other),'');
 const newJob=w.teams[b.id];
 const signed=w.private21.entries.filter(e=>e[5]===b.id).reduce((n,e)=>n+money(e[3]),0);
 interim.set(b.id,money(-newJob.flows.coach21)-signed);
 w.day=78;F.tick(w);D.payroll21(w,D.portion11(w),newJob);
 const receipts=w.private21.entries.filter(e=>e[2]==='Salaris');
 assert.ok(receipts.some(e=>e[5]===a.id)&&receipts.some(e=>e[5]===b.id));
 for(const id of [a.id,b.id]){
  const settled=w.private21.entries.filter(e=>e[5]===id).reduce((n,e)=>n+money(e[3]),0);
  assert.equal(money(-w.teams[id].flows.coach21)-interim.get(id),settled);
 }
 assert.equal(w.teams[a.id].salaryDue22||0,0);
 balance(w);
 console.log('Twee werkgevers',w.private21.entries,[...interim]);
});

test('28-02/07 · loonachterstand bij ontbinding van een zelf opgerichte club',async()=>{
 const {world_licence:V,world_competitions:K}=await engine();
 const w=C.createWorld(null,24211);
 D.payPrivate21(w,4000,'Eerder salaris','c0');
 const club={name:'Olympia uit Leiden',place:'Leiden',short:'OLY',country:'Nederland',stadium:'Polderpark',capital:2700,
  colour:'#325695',trim:'#ffefac',away:'#efefdf',mark:'Kroon',vision:'Jeugd',shape:'Ruit',pattern:'Helften'};
 assert.match(D.foundOwner21(w,club),/opgericht/);
 const t=w.teams[w.owner21.active],id=t.id;
 assert.match(D.ownerSelf21(w,t),/traint nu/);
 const saved=w.private21.cash,c=w.private21.contract;
 t.cash=-1e7;
 w.day=D.payDay11(w,1);D.payroll21(w,1/52,t);
 const arrears=t.salaryDue22;
 assert.ok(arrears>0);assert.equal(w.private21.cash,saved);
 w.day=21;V.distress22(w);
 w.day=35;V.distress22(w);
 assert.ok(t.insolvent22);
 w.finished=true;w.day=D.payDay11(w,52);
 w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 assert.ok(!w.teams[id]&&w.defunct22[id]);
 const i=w.estates22.findIndex(x=>x.id===id);
 const bills=w.estates22[i].creditors11.filter(x=>x.user&&x.text==='Salaris');
 assert.ok(bills.some(x=>x.amount===arrears));
 const paid=bills.reduce((total,x)=>total+money(x.paid),0);
 const receipts=w.private21.entries.filter(e=>e[5]===id&&e[2]==='Salaris').reduce((n,e)=>n+money(e[3]),0);
 assert.equal(paid,receipts);
 const copy=await restore(w);
 assert.deepEqual(copy.estates22[i].creditors11,w.estates22[i].creditors11);
 assert.deepEqual(copy.private21.entries,w.private21.entries);
 balance(copy);
 const intact=copy.private21.cash;
 V.collectEstate11(copy,i+1,.05);
 assert.equal(money(copy.private21.cash-intact),50);
 assert.equal(money(copy.estates22[i].creditors11.find(x=>x.user).paid),50);
 assert.equal(copy.private21.entries[0][5],id);
 balance(copy);
 const returned=await restore(copy);
 assert.equal(returned.private21.cash,copy.private21.cash);
 console.log('Ontbinding',id,c.pay,arrears,bills.map(x=>[x.amount,x.paid]),saved,copy.private21.cash);
});

test('28-04/10 · uitbetaald rendement en verlies veranderen het spaardoel verschillend',()=>{
 const w=structuredClone(sample),me=w.teams[w.club],cost=D.openingOwner21(w,me.country).cost;
 // Pay for the employed part of the season and compare the same savings
 // with and without a stake, then branch two possible investment outcomes.
 w.day=D.payDay11(w,43);D.payroll21(w,43/52,me);
 const bank=w.private21.cash,t=w.teams.c33;
 const quote=D.shareQuote22(w,t,1);
 assert.match(D.tradeOwner21(w,t,1,quote.ask),/Je bezit/);
 const waiting=w.private21.cash;
 assert.equal(money(waiting),money(bank-quote.ask));
 const less=structuredClone(w),loss=less.teams[t.id];
 loss.licence={action:'bankrupt'};
 D.ownerYear21(less,loss,null);
 assert.equal(less.private21.cash,waiting);
 assert.equal(D.ownerValue21(less,loss).held,0);
 assert.equal(F.savings49(less,cost).gap,M.round9(cost-waiting));
 // Deliberately profitable branch. The improved valuation cannot fund
 // the goal until the board actually distributes and debits the surplus.
 w.year++;w.day=1;
 Object.assign(t.board20,{business:.95,finance:.8,investment:.2,growth:.1});
 t.cash+=3000;t.ledger={year:w.year-1,balance9:{profit:2800}};
 const before=t.cash,price=D.stake22(w,t).value;
 assert.ok(price>quote.ask);
 assert.ok(bank<cost&&w.private21.cash<cost);
 D.shareholderDay42(w,t);
 assert.ok(w.private21.cash>bank);
 assert.equal(money(w.private21.cash-waiting),money((before-t.cash)/100));
 assert.equal(F.savings49(w,cost).gap,0);
 assert.equal(less.private21.cash,waiting);
 balance(w);balance(less);
 console.log('Uitkomst',quote.ask,bank,waiting,price,before-t.cash,w.private21.cash);
});
