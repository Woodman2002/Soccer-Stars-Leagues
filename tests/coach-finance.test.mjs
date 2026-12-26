import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_coach_finance:F,world_finance:B}=await engine();
const {round9:round}=B;
const world=(club='c0',seed=123)=>C.createWorld(club,seed);
const reload=w=>JSON.parse(JSON.stringify(w));
function balanced(w){
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
 assert.ok(F.validate(w));
 for(const t of Object.values(w.teams)){
  assert.equal(t.salaryDue22||0,round((t.unpaid22||[]).reduce((s,b)=>s+b.amount,0)));
 }
}

test('52 loonweken boeken het vaste loon één keer, inclusief een onderbroken betaling en herladen',()=>{
 let w=world(),t=w.teams.c0,c=w.private21.contract;
 const pay=c.pay,opening=t.cash;
 t.cash=.129;
 D.payroll21(w,1/52,t);
 assert.equal(w.private21.cash,.129);
 assert.equal(t.cash,0);
 assert.equal(t.salaryDue22,round(pay/52-.129));
 w=reload(w);t=w.teams.c0;
 t.cash=opening-.129;
 D.settleSalary22(w,t);
 for(let week=1;week<=52;week++){
  w.day=D.payDay11(w,week);
  for(let i=0;i<2;i++)D.payroll21(w,week/52,t);
  assert.equal(w.private21.cash,round(pay*week/52));
  assert.equal(t.flows.coach21,-w.private21.cash);
 }
 assert.equal(w.private21.earned,pay);
 assert.equal(w.private21.entries.length,53);
 assert.equal(t.cash,round(opening-pay));
 assert.equal(t.flows.coachPaid11,pay);
 assert.equal(D.nextSalary10(w,w.private21.contract),null);
 balanced(w);
});

test('Instap tussen betaaldagen, tekengeld, loon en restant sluiten op elkaar aan',()=>{
 const w=world(),t=w.teams.c0,c=w.private21.contract;
 w.day=5;
 c.sign=13;c.fullExit=true;c.years=3;c.until=3;
 assert.equal(F.start(w,t,c),true);
 assert.equal(F.start(w,t,c),false);
 assert.equal(w.private21.cash,c.sign);
 const elapsed=D.accrual10(c.pay,D.portion11(w));
 w.day=84;D.payroll21(w,D.portion11(w),t);
 assert.equal(round(w.private21.cash+F.severance(w,c)),round(c.pay*3+c.sign-elapsed));
 assert.equal(t.flows.coach21,-w.private21.cash);
 assert.equal(F.severance(w,{...c,fullExit:false,exit:11}),11);
 w.finished=true;
 assert.equal(F.severance(w,c),2*c.pay);
 assert.equal(F.severance(w,{...c,until:1}),0);
 assert.equal(F.severance(w,{...c,start:2,paid:0}),2*c.pay);
 balanced(w);
});

test('Schikking, tegenvoorstel, weigering en stilzwijgen houden de oorspronkelijke vordering intact tot akkoord',()=>{
 const initial=world(),employer=initial.teams.c0,terms=initial.private21.contract;
 Object.assign(terms,{pay:125,until:3,years:3,fullExit:true});
 initial.day=172;initial.finished=true;
 employer.cash=3;
 assert.equal(F.exit(initial,employer,terms),250);
 assert.equal(F.exit(initial,employer,terms),0);
 assert.equal(employer.salaryDue22,250);
 assert.equal(initial.private21.cash,0);
 for(const action of ['accept','reject','expired']){
  const w=reload(initial),t=w.teams.c0,bill=t.unpaid22[0],s=bill.settlement34;
  w.finished=false;w.year=2;w.day=7;
  assert.ok(F.decide(w,t,bill,'counter',230));
  const offer=s.offer;
  assert.ok(offer<250&&offer>0);
  assert.equal(F.decide(w,t,bill,'counter',.0001),false);
  assert.equal(t.salaryDue22,250);
  if(action==='expired'){
   w.day=8;F.tick(w);
  }else assert.ok(F.decide(w,t,bill,action,offer));
  const total=action==='accept'?offer:250;
  assert.equal(w.private21.cash,3);
  assert.equal(t.salaryDue22,round(total-3));
  assert.equal(F.decide(w,t,bill,'accept',offer),false);
  t.cash=300;
  D.settleSalary22(w,t);D.settleSalary22(w,t);
  assert.equal(w.private21.cash,total);
  assert.equal(t.flows.coach21,-total);
  assert.equal(t.salaryDue22,0);
  balanced(w);
 }
});

test('Titel, ticket, beker, promotie en doelpremie stapelen één keer bij de juiste trainer',()=>{
 const w=world('c12'),t=w.teams.c12,c=w.private21.contract;
 Object.assign(c,{bonus:1,promote:2,stay34:4,title:8,cup34:16,europe:32,raise34:10,cut34:20,pay:100,years:3,until:3});
 t.cash=500;t.division=0;
 w.winners[t.country]=t.id;
 const positions={[t.id]:{place:1,division:1}},qualified=new Set([t.id]);
 const claims=[{club:t.id,c,boss:t.boss20,user:true,target:{type:'up',met:false}}];
 for(let i=0;i<2;i++)F.finishSeason(w,positions,qualified,claims);
 assert.deepEqual(w.private21.balance,{Doelpremie:1,Promotiepremie:2,Titelpremie:8,Bekerpremie:16,Europapremie:32});
 assert.equal(w.private21.cash,59);
 assert.equal(c.pay,110);
 assert.equal(t.flows.coach21,-59);
 assert.equal(t.cash,441);
 const restored=reload(w),club=restored.teams.c12;
 F.finishSeason(restored,positions,qualified,[{...claims[0],c:restored.private21.contract}]);
 assert.equal(restored.private21.cash,59);
 w.year++;t.division=2;w.winners={};
 positions[t.id].place=8;
 F.finishSeason(w,positions,new Set(),claims);
 assert.equal(w.private21.cash,59);
 assert.equal(c.pay,88);
 w.year++;
 positions[t.id].division=2;
 F.finishSeason(w,positions,new Set(),claims);
 assert.equal(w.private21.balance.Handhavingspremie,4);
 assert.equal(w.private21.cash,63);
 balanced(w);
});

test('De trainer op de slotdag behoudt zijn premie na opvolging, een eerdere vertrekker ontvangt niets',()=>{
 const w=world(),t=w.teams.c0,c=w.private21.contract;
 Object.assign(c,{bonus:0,stay34:5,title:0,europe:0,promote:0});
 w.finished=true;w.day=172;
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[country,Array.from({length:5},(_,i)=>
  Object.values(w.teams).filter(x=>x.country===country&&x.division===i).map(x=>x.id))]));
 const positions={[t.id]:{place:2,division:t.division}},qualified=new Set();
 const claims=D.settlementCareer21(w,null,null);
 assert.equal(D.settlementCareer21(w,null,null),undefined);
 const salary=w.private21.cash;
 t.boss20={id:'opvolger',deal21:{...c,stay34:17}};
 w.unemployed20={year:2};w.private21.contract=null;
 F.finishSeason(w,positions,qualified,claims);
 assert.equal(w.private21.cash,salary+5);
 w.year=2;
 F.finishSeason(w,positions,qualified,[{club:t.id,c:t.boss20.deal21,boss:t.boss20,user:false,target:{met:false}}]);
 assert.equal(w.private21.cash,salary+5);
 assert.equal(t.boss20.earned21,17);
 balanced(w);
});

test('Een externe verkoper ontvangt de koopsom. Verkoop vereist bezit, een jaar en een gedekt bod',()=>{
 const initial=world(),club=initial.teams.c236,treasury=club.cash;
 const quote=D.shareQuote22(initial,club,5);
 assert.ok(quote.ask>0);
 D.tradeOwner21(initial,club,5,quote.ask);
 assert.equal(D.stake22(initial,club).pct,0);
 D.payroll21(initial,1,initial.teams.c0);
 const start=initial.private21.cash;
 D.tradeOwner21(initial,club,5,quote.ask);
 assert.equal(club.cash,treasury);
 assert.equal(initial.private21.cash,start-quote.ask);
 assert.equal(initial.owner21.investors34[club.id],round(quote.investor.cash+quote.ask));
 assert.equal(D.stake22(initial,club).pct,5);
 assert.equal(D.ownerValue21(initial,club).max,95);
 assert.equal(D.shareQuote22(initial,club,5).sale,0);
 D.tradeOwner21(initial,club,-5,0);
 const w=reload(initial),t=w.teams.c236;
 w.year++;w.unemployed20={year:w.year};w.private21.contract=null;
 const {sale,investor}=D.shareQuote22(w,t,2);
 assert.ok(sale>0&&sale<=investor.cash);
 D.tradeOwner21(w,t,-2,0);
 assert.equal(w.private21.cash,round(start-quote.ask+sale));
 assert.equal(w.owner21.investors34[t.id],round(investor.cash-sale));
 assert.equal(D.stake22(w,t).pct,3);
 assert.equal(round(D.stake22(w,t).basis),round(quote.ask*3/5));
 const rest=D.shareQuote22(w,t,3).sale;
 D.tradeOwner21(w,t,-3,0);
 D.tradeOwner21(w,t,-3,0);
 assert.equal(w.private21.cash,round(start-quote.ask+sale+rest));
 assert.equal(t.cash,treasury);
 assert.equal(D.stake22(w,t).pct,0);
 assert.equal(D.netOwner21(w).value,0);
 assert.equal(round(D.stake22(w,t).realised),round(sale+rest-quote.ask));
 assert.equal(w.owner21.active,null);
 assert.equal(w.owner21.book.length,3);
 balanced(w);
});

test('Waardeverandering is geen saldo, beperkt koopgeld en faillissement maken volledig verlies mogelijk',()=>{
 const w=world(),t=w.teams.c231;
 D.payroll21(w,1,w.teams.c0);
 const price=D.shareQuote22(w,t,2).ask;
 D.tradeOwner21(w,t,2,price);
 const bank=w.private21.cash,initial=D.stake22(w,t).value;
 assert.ok(initial>0);
 w.year++;
 t.cash+=1000;
 assert.ok(D.stake22(w,t).value>initial);
 assert.equal(w.private21.cash,bank);
 w.owner21.investors34[t.id]=0;
 assert.equal(D.shareQuote22(w,t,1).sale,0);
 D.tradeOwner21(w,t,-1,0);
 assert.equal(D.stake22(w,t).pct,2);
 t.cash=-1e7;
 assert.equal(D.stake22(w,t).value,0);
 assert.equal(w.private21.cash,bank);
 t.licence={action:'bankrupt'};
 D.ownerYear21(w,t,null);
 assert.equal(D.stake22(w,t).realised,-price);
 assert.equal(D.stake22(w,t).unrealised,0);
 assert.equal(w.private21.cash,bank);
 balanced(w);
});

test('Dividend volgt uitkeerbare winst en kost de club ook het aandeel van de overige eigenaars',()=>{
 const w=world(),t=w.teams.c231;
 D.payroll21(w,1,w.teams.c0);
 const price=D.shareQuote22(w,t,2).ask;
 D.tradeOwner21(w,t,2,price);
 t.ledger={year:1,balance9:{profit:200}};t.cash=10000;t.board20.growth=.1;
 assert.equal(D.ownerDividend21(w,t),0);
 w.year++;
 const treasury=t.cash,bank=w.private21.cash,external=w.owner21.investors34[t.id];
 const possible=D.ownerDividend21(w,t);
 assert.ok(possible>0);
 const stale=reload(t);
 D.ownerFund21(w,t,'dividend');
 D.ownerFund21(w,t,'dividend');
 assert.equal(t.cash,treasury-possible);
 assert.equal(w.private21.cash,round(bank+possible*.02));
 assert.equal(w.owner21.investors34[t.id],round(external+possible*.98));
 assert.equal(w.owner21.book.filter(b=>b.what==='Dividend').length,1);
 const resumed=reload(w),club=resumed.teams.c231;
 D.ownerFund21(resumed,stale,'dividend');
 D.ownerFund21(resumed,club,'dividend');
 assert.equal(resumed.private21.cash,w.private21.cash);
 const sale=D.shareQuote22(resumed,club,2).sale;
 D.tradeOwner21(resumed,club,-2,0);
 D.tradeOwner21(resumed,stale,-2,0);
 assert.equal(resumed.private21.cash,round(bank+possible*.02+sale));
 assert.equal(resumed.owner21.investors34[t.id],round(external+possible*.98-sale));
 assert.equal(resumed.owner21.book.filter(b=>b.what==='Dividend').length,1);
 assert.equal(club.cash,treasury-possible);
 balanced(resumed);
 balanced(w);
});

test('Bij lege kas verloopt ook het voorstel achter een onbetaalde salarispost',()=>{
 const w=world(),t=w.teams.c0,c=w.private21.contract;
 t.cash=0;
 Object.assign(c,{fullExit:true,pay:90,years:2,until:2});
 D.payroll21(w,.5,t);
 F.exit(w,t,c);
 const [pay,bill]=t.unpaid22;
 assert.equal(pay.amount,45);
 assert.equal(bill.amount,135);
 assert.ok(bill.settlement34);
 const wrong=reload(w);
 wrong.teams.c0.unpaid22[1].settlement34.offer=135;
 assert.equal(F.validate(wrong),false);
 w.day=8;
 F.tick(w);
 assert.equal(bill.settlement34,undefined);
 assert.equal(t.salaryDue22,180);
 assert.equal(w.private21.cash,0);
 t.cash=180;
 D.settleSalary22(w,t);
 assert.equal(w.private21.cash,180);
 assert.equal(w.private21.balance.Salaris,45);
 assert.equal(w.private21.balance.Ontslagvergoeding,135);
 balanced(w);
});

test('Een eigenaar kan kosteloos overdragen. Terugkeer begint op de tekeningsdag en eigendom geeft geen doorlopend contract',()=>{
 const w=world(),t=w.teams.c0,initial=w.private21.contract;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(w,t,51,price);
 assert.ok(initial.buy>0);
 const o=D.ownerCandidates21(w,t).find(x=>!x.reason);
 const cash=t.cash;
 D.offerOwner21(w,t,o.id,o.pay,o.freedom);
 assert.equal(t.cash,round(cash-o.sign));
 assert.ok(w.unemployed20);
 assert.equal(w.private21.cash,0);
 assert.equal(w.private21.contract,null);
 assert.equal(t.boss20.id,o.id);
 assert.equal(t.boss20.earned21,o.sign);
 w.day=8;
 w.private21.next=D.draftCoach21(w,w.teams.c1,2);
 D.ownerSelf21(w,t);
 assert.equal(t.boss20.id,o.id);
 assert.equal(w.private21.next.club,'c1');
 delete w.private21.next;
 const {proposal,due,exit}=D.ownerSelf21(w,t,true);
 assert.equal(t.boss20.id,o.id);
 assert.equal(w.private21.contract,null);
 D.ownerSelf21(w,t);
 const c=w.private21.contract;
 assert.equal(w.unemployed20,undefined);
 assert.equal(c.pay,proposal.pay);
 assert.deepEqual(c.signed34,[1,8]);
 assert.equal(c.startDay34,8);
 assert.equal(w.private21.cash,0);
 assert.equal(round(t.cash),round(cash-o.sign-exit-due));
 assert.equal(t.boss20.id,'me');
 assert.equal(w.jobHistory.length,2);
 assert.equal(w.owner21.portfolio.c0.pct,51);
 w.finished=true;w.day=172;
 Object.assign(c,{until:1,years:1,extend:false});
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[country,Array.from({length:5},(_,i)=>
  Object.values(w.teams).filter(x=>x.country===country&&x.division===i).map(x=>x.id))]));
 D.settlementCareer21(w,null,null);
 assert.equal(w.quit20,true);
 assert.equal(c.until,1);
 balanced(w);
});
