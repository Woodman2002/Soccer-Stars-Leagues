import {oudeBeginstand} from './beginstand.mjs';
// Behoud voor de twee saneringsproeven de bestaande resterende looptijden en inkomsten van N.E.C.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld(null,23901);
const eur=x=>Math.round(x*1000);
function fixture(id='c4',human=false,w=structuredClone(sample)){
 const t=w.teams[id];
 if(human){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
  D.tradeOwner21(w,t,51,price);
  assert.ok(F.human9(w,t));
 }
 if(id==='c4')Object.assign(t.board20,{debt:.9,finance:.9});
 return {w,t};
}
function closing(human,earlier=false,late=false){
 const {w,t}=fixture('c4',human);
 // A bank-only copy. A previous draw outstanding for exactly one day
 // earns interest even when its principal is already entirely cleared.
 t.cash=0;
 w.day=170;F.accrue10(w,t);
 if(earlier){D.post20(t,'principal20',172);t.debt20=172}
 w.day=171;F.accrue10(w,t);
 if(earlier){D.post20(t,'principal20',-172);t.debt20=0}
 assert.equal(t.bank10.borrowed,earlier?172000:0);
 assert.ok(F.credit9(w,t)>=4);
 w.day=172;F.accrue10(w,t);w.finished=true;
 D.post20(t,'staff20',-3);
 if(late){
  t.playerDue11=2;t.salaryDue22=1;
  t.unpaid22=[{user:true,text:'Salaris',amount:1,year:w.year,day:w.day}];
  w.globe20.bills.push({year:2,day:1,to:t.id,from:'c0',amount:12});
 }
 assert.equal(F.credit9(w,t),0);
 assert.equal(F.agree11(w,t).ok,false);
 assert.equal(F.takeLoan44(w,t,4,!human),false);
 F.financeYear10(w,t);
 F.settlePlayers11(w,t);D.settleSalary22(w,t);
 const after=structuredClone([t,w.private21,w.globe20.bills]);
 F.financeYear10(w,t);
 assert.deepEqual([t,w.private21,w.globe20.bills],after);
 return {cash:eur(t.cash),debt:t.debt20||0,interest:eur(t.flows.finance20||0),
  principal:t.flows.principal20||0,players:t.playerDue11||0,coach:t.salaryDue22||0,
  wallet:w.private21.cash,bills:w.globe20.bills.map(x=>x.amount)};
}
for(const [title,earlier,late] of [
 ['zonder eerdere opname',false,false],
 ['na volledige aflossing op dag 171',true,false],
 ['met open loon en een factuur op dag 1',false,true]
])test('BS1. Vlak voor de licentiezitting geen automatische nieuwe lening '+title,()=>{
 const ai=closing(false,earlier,late),owner=closing(true,earlier,late);
 assert.deepEqual(owner,{cash:earlier?-3055:-3000,debt:0,interest:earlier?-55:0,principal:0,
  players:late?2:0,coach:late?1:0,wallet:0,bills:late?[12]:[]});
 assert.deepEqual(ai,owner);
});
test('BS2. Rente en verplichte aflossing blijven verschuldigd bij onvoldoende jaaropbrengst',()=>{
 for(const human of [false,true]){
  const {w,t}=fixture('c4',human);
  t.cash=0;t.debt20=100;w.day=0;F.accrue10(w,t);
  w.day=172;w.finished=true;
  F.financeYear10(w,t);
  assert.equal(t.flows.finance20,-5.5);
  assert.equal(t.flows.principal20,-25);
  assert.equal(t.cash,-30.5);
  assert.equal(t.debt20,75);
  assert.equal(t.ledger?.extraRepayment10,undefined);
 }
});
function nec(){
 const {w,t}=fixture('c5',false,oudeBeginstand(23901,null));w.day=3;t.cash=-12;
 F.sponsorAction42(w,t,'search',null,0,true);
 assert.match(F.sponsorAction42(w,t,'sign',0,0,true),/tekent/);
 assert.equal(F.guaranteedSponsor11(w,t),218);
 const ordinary=F.agree11(w,t);
 assert.ok(ordinary.ok);
 assert.equal(ordinary.amount,12);assert.equal(ordinary.term,5);
 const bill={year:3,day:1,to:t.id,from:'c0',amount:2475};
 w.globe20.bills.push(bill);
 return {w,t,bill};
}
test('BS3. N.E.C. kan de eerste saneringstermijn betalen, maar niet een geboekte termijn op dag 1 van S3',()=>{
 const {w,t,bill}=nec();
 const copy={...t};
 F.accrue10(w,copy);copy.debt20=12;copy.cash=0;
 const plan=F.commitment42(w,copy,null,{},undefined,4).rows;
 assert.equal(eur(plan[1].cash),2474764);
 assert.equal(eur(plan[2].dayOne44),-2236);
 assert.equal(eur(plan[2].cash),1748300);
 const old=structuredClone([t,w.globe20.bills,w.private21]);
 const q=F.agree11(w,t);
 assert.equal(q.ok,false);
 // The bank also reserves the cost of replacing departing starters.
 // The regular budget above and the cautious bank review are distinct.
 assert.match(q.reason,/6 jul 2028.*491\.850/);
 assert.equal(F.agree11(w,t,true).ok,false);
 assert.deepEqual([t,w.globe20.bills,w.private21],old);
 // A financially manageable instalment remains permissible.
 bill.amount=10;
 assert.ok(F.agree11(w,t,true).ok);
 assert.equal(t.debt20,12);assert.equal(t.cash,0);
 assert.equal(t.flows.principal20,12);
 assert.deepEqual(w.globe20.bills,[bill]);
});
test('BS4. Een voorwaardelijke termijn zonder vervulde voorwaarde blokkeert sanering niet',()=>{
 const {w,t,bill}=nec();
 bill.conditional=true;bill.base=0;
 assert.equal(F.billDue29(w,bill),false);
 assert.ok(F.agree11(w,t).ok);
 assert.equal(t.cash,-12);assert.equal(t.debt20||0,0);
});
