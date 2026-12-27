import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld(null,23901);
const money=F.round9;
function buy(w,t,pct,spare=0){
 const bid=D.shareQuote22(w,t,pct).ask;
 assert.ok(D.payPrivate21(w,bid+spare,'Eerder salaris','c1'));
 D.tradeOwner21(w,t,pct,bid);
 assert.equal(w.owner21.portfolio[t.id]?.pct,pct);
 return bid;
}
function overdraft(pct){
 const w=structuredClone(sample),t=w.teams.c4;
 if(pct)buy(w,t,pct,300);
 w.day=20;t.debt20=1720;F.accrue10(w,t);
 t.cash=-172;w.day=21;
 // One day at 4% on €172,000 and 21 days at 5.5% on €1,720,000.
 assert.equal(F.charges10(w,t).overdraftAccrued,.040);
 assert.equal(F.charges10(w,t).accrued,11.550);
 return {w,t};
}
function booked(w,t){
 assert.equal(F.charges10(w,t).overdraftAccrued,.040);
 assert.equal(F.charges10(w,t).accrued,11.550);
 assert.equal(t.bank10.negative,172000);
 assert.equal(t.bank10.day,21);
 const bank=structuredClone(t.bank10);
 F.accrue10(w,t);assert.deepEqual(t.bank10,bank);
}
const before=(w,t)=>structuredClone([t,w.private21,w.owner21,w.globe20.news]);
test('Kapitaal uit privévermogen bewaart de eerdere €40 roodstandrente. Weigering boekt niets',()=>{
 const {w,t}=overdraft(51),prior=before(w,t);
 assert.match(D.ownerFund21(w,t,'inject',301),/persoonlijke vermogen/);
 assert.deepEqual(before(w,t),prior);
 assert.match(D.ownerFund21(w,t,'inject',300),/eigen vermogen/);
 assert.equal(w.private21.cash,0);assert.equal(t.cash,128);
 assert.equal(t.flows.ownerCapital21,300);assert.equal(w.owner21.portfolio[t.id].pct,51);
 booked(w,t);
 w.day++;assert.equal(F.charges10(w,t).overdraftAccrued,.040);
});
test('Externe inleg na een aandelentransactie bewaart de rente en belast alleen het bestaande tegoed',()=>{
 const {w,t}=overdraft(10),wallet=w.owner21.investors34,amount=wallet[t.id];
 const prior=before(w,t);
 assert.equal(D.invest42(w,t,amount+1,true),false);
 assert.deepEqual(before(w,t),prior);
 assert.equal(D.invest42(w,t,72,true),true);
 assert.equal(wallet[t.id],amount-72);
 assert.equal(w.private21.cash,300);assert.equal(t.cash,-100);
 booked(w,t);
 w.day++;assert.equal(F.charges10(w,t).overdraftAccrued,.063);
});
test('Een emissie vergt een actuele handtekening en vereffent geen eerdere rentedag',()=>{
 const {w,t}=overdraft();t.watch11={level:3};
 assert.ok(D.payPrivate21(w,10000,'Eerder salaris','c1'));
 const prior=before(w,t),q=D.issue11(w,t);
 assert.ok(q?.affordable&&q.qty>0&&q.pct<=50);
 assert.equal(D.issue11(w,t,JSON.stringify([t.id,w.year,w.day-1,q])),null);
 assert.deepEqual(before(w,t),prior);
 const signature=JSON.stringify([t.id,w.year,w.day,q]);
 assert.deepEqual(D.issue11(w,t,signature),q);
 assert.equal(w.private21.cash,10000-q.cost);assert.equal(t.cash,q.cost-172);
 assert.equal(w.owner21.portfolio[t.id].pct,q.qty);
 assert.equal(t.flows.ownerCapital21,q.cost);
 const settled=before(w,t);
 assert.equal(D.issue11(w,t,signature),null);assert.deepEqual(before(w,t),settled);
 booked(w,t);
});
test('Eerst de roodstand vereffenen. Een extra aflossing wijzigt alleen de toekomstige rente',()=>{
 const {w,t}=overdraft(51),prior=before(w,t);
 assert.match(D.ownerFund21(w,t,'debt',100),/Betaal eerst/);
 assert.deepEqual(before(w,t),prior);
 // A separately dated receipt. This test remains independent of invest42.
 F.accrue10(w,t);D.post20(t,'sales',300);
 assert.match(D.ownerFund21(w,t,'debt',100),/aflossing/);
 assert.equal(t.cash,28);assert.equal(t.debt20,1620);
 assert.equal(t.flows.principal20,-100);assert.equal(w.private21.cash,300);
 booked(w,t);
 w.day++;assert.equal(F.charges10(w,t).accrued,12.068);
 // No earlier call to accrue10 today. The second repayment must date itself.
 assert.match(D.ownerFund21(w,t,'debt',28),/aflossing/);
 assert.equal(t.cash,0);assert.equal(t.debt20,1592);
 assert.equal(t.bank10.day,22);assert.equal(F.charges10(w,t).accrued,12.068);
 assert.equal(F.charges10(w,t).overdraftAccrued,.040);
});
for(const [day,id] of [[85,'c63'],[172,'c8']]){
 for(const covered of [true,false]){
  test('Dag '+day+' · '+(covered?'gedekte min en oude licentiehistorie houden het bestuur':'actuele ongedekte verplichting ondanks plussaldo geeft herstelbestuur'),()=>{
   const w=structuredClone(sample),t=w.teams[id],payer=w.teams.c1,mid=day===85;
   w.day=day;w.finished=!mid;w.registered42=w.year;payer.cash=10000;
   if(!mid)t.bank10={year:w.year,closed:true};
   w.globe20.bills=[{year:w.year+Number(!mid),day:mid?86:1,amount:5000,
    to:covered?payer.id:id,from:covered?id:payer.id}];
   if(covered)t.licence={years:1};
   t.cash=covered?-200:500;
   assert.equal(F.bridgeLine44(w,t).backed,covered);
   assert.ok(covered?F.strain44(w,t)===0:F.strain44(w,t)>.8);
   const old=t.board20,form=t.owner20;
   D.boardCheck20(w,t,mid);
   assert.equal(t.board20===old,covered);
   if(!covered)assert.equal(t.board20.reason,'Herstel na tekorten');
   assert.equal(t.owner20,form);assert.equal(t.cash,covered?-200:500);
  });
 }
}
for(const id of ['c31','c259'])test('Een bestuurswissel zonder koopsom houdt de rechtsvorm en eigendom intact bij '+id,()=>{
 const w=structuredClone(sample),t=w.teams[id],old=t.board20,form=t.owner20,bank=t.cash,prior=structuredClone(w.owner21);
 assert.equal(form,id==='c31'?'Ledenvereniging':'Lokale aandeelhouders');
 assert.ok(D.roll20(w,id+'renew')<.003);
 w.day=172;w.finished=true;t.bank10={year:w.year,closed:true};
 D.boardCheck20(w,t);
 assert.notEqual(t.board20,old);assert.equal(t.owner20,form);
 assert.equal(t.board20.reason,'Bestuurswissel');assert.equal(t.boards20[0][4],'Bestuurswissel');
 assert.equal(t.boards20[0][5],form);assert.equal(t.cash,bank);assert.deepEqual(w.owner21,prior);
 assert.match(w.globe20.news[0][3],/Bestuurswissel/);
 const links=w.hall32.links[t.boss20.id];
 assert.equal(links['b'+id+'|'+t.board20.name].public,'Bestuurswissel bij '+t.name);
 assert.ok(!links['o'+id]);
 assert.equal(D.ownerValue21(w,t).association,id==='c31');
});
test('Een werkelijk verworven meerderheid behoudt haar mandaat bij de jaarlijkse bestuurscontrole',()=>{
 const w=structuredClone(sample),t=w.teams.c259;
 buy(w,t,51);
 const prior=before(w,t);
 D.boardCheck20(w,t);
 assert.deepEqual(before(w,t),prior);
 assert.equal(w.owner21.active,t.id);
 assert.equal(money(w.private21.cash),0);
});
test('Een minderheidsaandeelhouder krijgt geen veto op bestuurswissels en houdt het betaalde belang',()=>{
 const w=structuredClone(sample),t=w.teams.c259;
 buy(w,t,10);
 const prior=structuredClone(w.owner21),cash=t.cash,old=t.board20;
 D.boardCheck20(w,t);
 assert.notEqual(t.board20,old);assert.equal(t.board20.reason,'Bestuurswissel');
 assert.equal(t.owner20,'Lokale aandeelhouders');assert.equal(t.cash,cash);
 assert.deepEqual(w.owner21,prior);
});
