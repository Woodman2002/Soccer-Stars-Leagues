import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld('c0',23901);
const money=F.round9;

function covered(){
 const w=structuredClone(sample),t=w.teams.c0;
 for(const p of t.roster){p.week17=.1;p.contract=2}
 t.roster[0].contract=1;t.debt20=0;
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;w.day=18;F.saleDay9(w);
 w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);w.day=21;t.cash=-200;
 const payer=w.teams.c1;payer.cash=10000;
 const bill={year:w.year,day:22,to:payer.id,from:t.id,amount:1000};
 w.globe20.bills=[bill];
 return {w,t,payer,bill,p:t.roster[0]};
}
test('K1. Gedekte tijdelijke min 200.000 blijft zonder sanctie, plus 500.000 kan zwaarder wegen',()=>{
 const {w,t,bill,payer}=covered();
 const before=structuredClone(t),green=V.report11(w,t);
 assert.ok(green.liquidity44?.backed);
 assert.ok(green.liquidity44.net>200);
 assert.equal(green.liquidity44.day,23);
 assert.equal(green.arrears,0);
 assert.equal(green.liquidity44.claims,1000);
 assert.equal(green.uncovered,0);
 assert.equal(F.strain44(w,t),0);
 assert.deepEqual(t,before);
 V.distress22(w);
 assert.equal(t.cash,-200);
 assert.ok(!t.debt20&&!t.arrangement11&&!t.flows.liquidation);
 assert.ok(!(t.watch11?.level>=2));
 assert.ok(!w.decisions11?.some(x=>x.id===t.id));
 t.cash=500;Object.assign(bill,{to:t.id,from:payer.id,amount:1e4});
 const red=V.report11(w,t);
 assert.ok(!red.liquidity44.backed);
 assert.ok(red.liquidity44.shortage>9000);
 assert.ok(F.strain44(w,t)>.5);
 V.distress22(w);
 assert.equal(t.cash,500);
 assert.ok(!V.banned(t,w.year));
 assert.equal(t.watch11.level,1);
});
test('K2. Eenmalige, rentedragende rekening-courant vervangt geen kas. Harde termijnen en lonen gaan voor',()=>{
 const {w,t,bill}=covered();
 const cash=t.cash,view=F.bridgeLine44(w,t),a=F.bridgeRoom44(w,t,1);
 assert.ok(view.line>0&&a>0&&a<view.room);
 assert.equal(t.cash,cash);
 assert.ok(a<1000-200-t.commerce9.deferred+view.receipts);
 const earlier=F.charges10(w,t).overdraftAccrued;
 F.accrue10(w,t);t.cash=money(t.cash-100);
 const b=F.bridgeRoom44(w,t,1);
 assert.ok(b<=a-99.999);
 assert.ok(F.bridgeRoom44(w,t,5000)<0);
 w.day=22;
 const cashBefore=t.cash;
 D.day20(w);
 assert.ok(t.cash>=cashBefore+bill.amount);
 assert.ok(Math.abs(F.charges10(w,t).overdraftAccrued-earlier-300*.04/172)<.001);
 assert.equal(w.globe20.bills.length,0);
 assert.equal(F.bridgeLine44(w,t).claims,0);
});
test('K3. Een onbetaalbare, onzekere of te late vordering is geen rekening-courant',()=>{
 for(const mode of ['unpaid','conditional','arrears','date','debt','ban','reused']){
  const {w,t,payer,bill}=covered();
  if(mode==='unpaid')payer.cash=999;
  if(mode==='conditional'){bill.conditional=true;bill.base=0}
  if(mode==='arrears')t.playerDue11=.001;
  if(mode==='date')bill.day=24;
  if(mode==='debt')w.globe20.bills.push({...bill,to:t.id,from:'c2',amount:950});
  if(mode==='ban')t.watch11={ban:true,level:6,action:'ban'};
  if(mode==='reused')w.globe20.bills.push({...bill,from:'c2',amount:9001});
  assert.equal(F.bridgeRoom44(w,t,.1),t.cash,mode);
  const a=F.bridgeLine44(w,t);
  assert.ok(a.reason,mode);
  assert.equal(a.line,0,mode);
  assert.equal(t.cash,-200);
 }
});
test('K4. Eigenaar en autonoom bestuur krijgen dezelfde harde kredietgrens, ook rond nul',()=>{
 const {w,t,p}=covered();
 const byCash=[-.001,0,.001].map(cash=>{
  t.cash=cash;
  const room=F.bridgeRoom44(w,t,1);
  assert.ok(room>=100);
  return room;
 });
 assert.ok(byCash[0]<=byCash[1]&&byCash[1]<=byCash[2]);
 assert.ok(byCash[2]-byCash[0]<=.003);
 t.cash=-200;
 const before=F.bridgeRoom44(w,t,1);
 for(const owner of [false,true]){
  if(owner)w.owner21={active:t.id,portfolio:{[t.id]:{pct:100}}};
  assert.equal(F.bridgeRoom44(w,t,1),before);
  const quote=fee=>F.commitment42(w,t,p,{years:2,weekly:1,fee});
  const small=quote(10),large=quote(1000);
  assert.equal(small.hard,'');
  assert.ok(small.bridge44>0);
  assert.ok(small.interest44>0);
  assert.ok(large.hard);
  assert.equal(t.cash,-200);
 }
});
test('K5. Drie feitelijke verliesjaren met reserves zonder automatische boete, lening of faillissement',()=>{
 const w=structuredClone(sample),t=w.teams.c271;
 delete t.site37.field44; // Same pre-tender opening as the original credit case.
 t.roster=[];t.pending22=true;t.policy21={};t.cash=1000;
 t.start9=F.balance9(w,t).equity;
 for(let year=1;year<=3;year++){
  w.year=year;w.day=1;w.finished=false;
  F.openBooks(t);F.groundYear42(w);F.licence9(w,t);
  w.day=172;w.finished=true;
  const b=F.settlement(w,t);
  assert.equal(b.rights+b.wageAid42+b.relief42,0);
  assert.ok(b.venue42>0&&b.maintenance>0);
  t.ledger={...b,division:4,gate:0,payroll:0,prizes:0,leagueNet41:0};
  D.payroll21(w,1,t);
  t.cash=money(t.cash+b.income-b.operating-b.maintenance-b.interest);
  D.financial20(w,t);V.licenceReview(w,{},()=>{});F.closeBooks(t,year,w);
  assert.ok(t.ledger.net<0&&t.cash>0);
  assert.ok(t.ledger.balance9.profit<0);
  assert.ok(V.report11(w,t).liquidity44.structural<0);
  assert.ok(!t.insolvent22&&!V.banned(t,year+1));
  assert.equal(t.licence.years,0);
  assert.ok(!t.debt20&&!t.flows.fine);
 }
 assert.ok(t.cash<750&&t.cash>0);
});
test('K6. Gedekte negatieve jaarstand creëert geen recidive. Openingsfactuur pas na betaling in de kas',()=>{
 const {w,t,bill}=covered();
 Object.assign(bill,{year:w.year+1,day:1});
 w.day=172;w.finished=true;
 t.ledger={payroll:46.8,income:F.settlement(w,t).income};
 t.bank10={year:w.year,closed:true};
 V.licenceReview(w,{},()=>{});
 assert.equal(t.cash,-200);
 assert.equal(t.licence.years,0);
 assert.ok(!V.banned(t,w.year+1));
 assert.equal(t.watch11?.lateYear??0,0);
 assert.ok(!t.flows.liquidation);
 w.year++;w.day=1;w.finished=false;
 F.openBooks(t);D.day20(w);
 assert.equal(t.flows.term20,1000);
 assert.equal(t.cash,798);
 D.day20(w);assert.equal(t.cash,798);
});
test('K7. Een gedekt transferdepot wordt echt gestort en kan pas na ontbinding opnieuw worden gebruikt',()=>{
 const {w,t,bill}=covered(),seller=w.teams.c2,p=seller.roster.at(-1);
 w.day=30;F.month11(w,9/52);D.payroll21(w,9/52);t.cash=-200;bill.day=31;
 const x={from:seller.id,to:t.id,id:p.id,year:w.year,day:w.day,start:164,weekly:.5,fee:100,signing:1};
 const room=F.bridgeRoom44(w,t,x.weekly);
 assert.ok(room>=101);
 assert.equal(F.reserve14(w,t,101,x),true);
 assert.equal(t.cash,-301);
 assert.equal(t.flows.depot14,-101);
 assert.equal(F.reserve14(w,t,101,x),false);
 assert.ok(F.bridgeRoom44(w,t,x.weekly)<=room-100.999);
 assert.ok(F.refund14(w,t,x));
 assert.equal(t.cash,-200);
 assert.equal(t.flows.depot14,0);
 assert.equal(F.refund14(w,t,x),false);
 assert.equal(F.bridgeRoom44(w,t,x.weekly),room);
});
test('K8. De kaslijn laat een volgende loonronde niet bij voorbaat het loon van vandaag dekken',()=>{
 const {w,t,bill}=covered();
 w.day=23;bill.day=24;
 const a=F.bridgeLine44(w,t);
 assert.ok(a.secured>0&&a.today44<0);
 assert.equal(a.backed,false);
 assert.equal(F.bridgeRoom44(w,t),t.cash);
 F.month11(w,7/52);D.payroll21(w,7/52);
 assert.ok((t.playerDue11||0)+(t.salaryDue22||0)>0);
 assert.equal(F.bridgeRoom44(w,t),t.cash);
 w.day=24;D.day20(w);
 assert.ok(!t.salaryDue22&&!t.playerDue11);
 assert.ok(t.cash>0);
});
test('K9. Alleen een geldige inschrijving telt voor een voorschot. Een bod of naam schept geen krediet',()=>{
 const {w,t}=covered();
 const amount=F.bridgeRoom44(w,t);
 assert.ok(amount>0);
 delete w.registered42;t.site37.desk42.confirmed=false;
 assert.equal(F.bridgeRoom44(w,t),t.cash);
 w.registered42=w.year;t.pending22=true;
 assert.equal(F.bridgeRoom44(w,t),t.cash);
 t.pending22=false;
 const before=F.bridgeRoom44(w,t);
 assert.ok(before>0);
 const old=t.name;t.name='Andere naam';
 assert.equal(F.bridgeRoom44(w,t),before);t.name=old;
});
test('K10. Leesscan eindigt ook bij afbreken. Latere betaling en intrekking worden direct herprijsd',()=>{
 const {w,t,bill}=covered();
 const a=F.bridgeRoom44(w,t);
 assert.throws(()=>F.withBridge44(w,t,()=>{
  assert.equal(F.bridgeRoom44(w,t),a);
  assert.equal(F.withBridge44(w,t,()=>F.bridgeRoom44(w,t)),a);
  throw Error('sluit scherm');
 }),/sluit scherm/);
 bill.amount=1;
 assert.equal(F.bridgeRoom44(w,t),t.cash);
});
test('K11. Een open verbod blijft bij gedekte roodstand van kracht tot er werkelijk is betaald',()=>{
 const {w,t}=covered();
 t.watch11={level:6,ban:true,action:'ban',lateYear:w.year,lateDay:7,started:7,sinceYear:w.year,initial:300};
 assert.equal(F.bridgeRoom44(w,t),t.cash);
 assert.equal(V.recheck44(w,t),false);
 V.distress22(w);
 assert.ok(V.banned(t,w.year));
 w.day=22;D.day20(w);
 assert.ok(t.cash>0&&!V.banned(t,w.year));
});
test('K12. Drie opeenvolgende negatieve afsluitingen, elke keer betaling door de debiteur na de jaarwisseling',()=>{
 const w=structuredClone(sample),t=w.teams.c271,s=w.teams.c1;
 delete t.site37.field44; // Same pre-tender opening as K5. No school agreement.
 t.pending22=true;t.policy21={};t.roster=[];t.cash=50;
 // One old transfer agreement. Three instalments fixed before the
 // first observation. Never replenish the debtor or the beneficiary.
 w.globe20.bills=[2,3,4].map(year=>({to:s.id,from:t.id,amount:110,year,day:1}));
 const closed=[],open=[];
 for(let year=1;year<=4;year++){
  w.year=year;w.day=1;w.finished=false;
  F.openBooks(t);F.groundYear42(w);
  const old=t.cash;
  D.day20(w);
  assert.equal(t.cash,money(old-2+(year===1?0:110)));
  assert.equal(t.flows.term20||0,year===1?0:110);
  assert.equal(w.globe20.bills.length,4-year);
  assert.ok(t.cash>0);
  open.push(t.cash);
  if(year===4)break;
  w.day=172;w.finished=true;
  F.accrue10(w,t);
  const b=F.settlement(w,t);
  t.ledger={...b,division:4,gate:0,payroll:0,prizes:0,leagueNet41:0};
  D.payroll21(w,1,t);
  t.cash=money(t.cash+b.income-b.operating-b.maintenance-b.interest);
  D.financial20(w,t);V.licenceReview(w,{},()=>{});F.closeBooks(t,year,w);
  assert.equal(t.licence.review43.near,110);
  assert.equal(t.licence.years,0);
  assert.equal(t.licence.action,'watch');
  assert.ok(!t.insolvent22&&!V.banned(t,year+1));
  assert.ok(t.cash<0&&!t.salaryDue22&&!t.playerDue11);
  assert.ok(!t.ledger.liquidation&&!t.debt20&&!t.ledger.rescue);
  closed.push(t.cash);
 }
 assert.equal(s.flows.term20,-330);
 assert.deepEqual(closed,[-69.202,-67.47,-73.045]);
 assert.deepEqual(open,[48,38.798,40.53,34.955]);
});
test('K13. Bij een betaalbare kredietroute blijven al vervallen uitgaven en eerder loon voorrang houden',()=>{
 for(const debt of ['invoice','wages']){
  const {w,t,p}=covered();
  t.cash=25;
  const terms={fee:10,weekly:.2,years:2};
  assert.ok(!F.commitment42(w,t,p,terms).hard);
  if(debt==='invoice')w.globe20.bills.push({year:w.year,day:w.day,to:t.id,from:'c2',amount:20});
  else t.playerDue11=20;
  const q=F.commitment42(w,t,p,terms);
  assert.ok(q.hard);
  assert.equal(q.bridge44,0);
  assert.equal(t.cash,25);
 }
});
