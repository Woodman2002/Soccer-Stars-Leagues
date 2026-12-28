import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_licence:V}=await engine();
// Only the registration and payroll entries used by this comparison.
// No fixtures, decisions by a human manager or season advancement.
function prepare(w){
 w.day=1;F.saleDay9(w);
 w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);
 w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;
 for(const t of Object.values(w.teams))F.accrue10(w,t);
 return w;
}
const sample=prepare(C.createWorld(null,23901));
// De vroegere loonlast bepaalt de grenzen voor Roda en de exacte loonronde bij Twente.
const fixed=prepare(oudeBeginstand(23901,null));
function fixture(id,owner=false,opening=sample){
 const w=structuredClone(opening),t=w.teams[id];
 if(owner){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
  D.tradeOwner21(w,t,51,price);
 }
 assert.equal(!!F.human9(w,t),owner);
 return {w,t};
}
function claim(w,t,amount=1000,day=22,year=1){
 w.globe20.bills=[{year,day,to:'c35',from:t.id,amount}];
}
const audit=(w,t)=>structuredClone([t,w.private21,w.owner21,w.decisions11,w.globe20.news]);

test('RL1. Twente gebruikt gedekte roodstand één keer en betaalt alleen de werkelijke debetdagen',()=>{
 const lines=[];
 for(const owner of [false,true]){
  const {w,t}=fixture('c4',owner);t.cash=0;
  claim(w,t);
  const a=F.bridgeLine44(w,t),q=F.loanQuote44(w,t,100);
  assert.ok(a.backed&&a.room>100&&a.day===23);
  assert.equal(a.claims,1000);assert.ok(q.ok&&q.serviceable);
  const transfer=F.commitment42(w,t,t.roster[0],{years:1,weekly:.1,fee:100});
  assert.equal(transfer.bridge44,100);assert.equal(transfer.hard,'');
  assert.equal(transfer.interest44,.047);
  lines.push(a.room);
  D.post20(t,'signings',-100);
  const b=F.bridgeLine44(w,t);
  assert.ok(b.backed&&b.room<=a.room-99.999);
  assert.ok(!F.workingCapital44(w,t));
  assert.equal(t.cash,-100);
  w.day=22;D.day20(w);
  assert.equal(t.cash,900);assert.equal(F.charges10(w,t).overdraftAccrued,.023);
  assert.equal(F.bridgeLine44(w,t).claims,0);assert.equal(w.globe20.bills.length,0);
  assert.ok(!t.debt20&&!t.arrangement11);
  console.log(t.name,owner?'eigenaar':'bestuur','ruimte voor / na',a.room,b.room,'kas',t.cash,'rente €',23);
 }
 assert.equal(lines[0],lines[1]);
});

test('RL2. Twente krijgt geen extra kasruimte met te late of ongedekte vorderingen, achterstanden of een verbod',()=>{
 for(const mode of ['te laat','onbetaalbaar','niet ingeschreven','loon','verbod']){
  const {w,t}=fixture('c4');t.cash=-50;
  claim(w,t,1000,mode==='te laat'?24:22);
  if(mode==='onbetaalbaar')w.teams.c35.cash=999;
  if(mode==='niet ingeschreven')t.pending22=true;
  if(mode==='loon')t.playerDue11=.001;
  if(mode==='verbod')t.watch11={ban:true,level:6,action:'ban'};
  const before=audit(w,t),q=F.bridgeLine44(w,t);
  assert.equal(q.line,0,mode);assert.ok(q.reason);
  assert.equal(F.bridgeRoom44(w,t),t.cash);
  assert.deepEqual(audit(w,t),before);
 }
});

test('RL3. Een eendaagse lening van €100.000 kost €32, aflossing wist de rentelast niet',()=>{
 const {w,t}=fixture('c4',true);t.cash=0;
 const quote=F.loanQuote44(w,t,100);
 assert.ok(quote.ok&&quote.serviceable);
 assert.equal(quote.due,25);assert.equal(quote.interest,4.828);
 assert.equal(quote.term,12);assert.equal(quote.totalInterest,19.568);
 assert.ok(F.takeLoan44(w,t,100));
 assert.equal(t.cash,100);assert.equal(t.debt20,100);
 assert.equal(F.credit9(w,t),0);
 w.day=22;D.ownerFund21(w,t,'debt',100);
 assert.equal(t.cash,0);assert.equal(t.debt20,0);
 assert.equal(F.charges10(w,t).accrued,.032);
 w.day=172;F.financeYear10(w,t);
 assert.equal(t.cash,-.032);assert.equal(t.flows.finance20,-.032);
 F.financeYear10(w,t);assert.equal(t.cash,-.032);
});

for(const mode of ['roodstand','achterstallig loon'])test('RL4. Roda JC kan geweigerde regeling bij '+mode+' niet via een ongedekte gewone lening omzeilen',()=>{
 for(const owner of [true,false]){
  const {w,t}=fixture('c23',owner,fixed);
  t.cash=mode==='roodstand'?-10:0;
  if(mode!=='roodstand')t.playerDue11=10;
  const before=audit(w,t);
  const q=F.loanQuote44(w,t,10);
  assert.ok(q.limit>=10);assert.equal(q.serviceable,false);
  const offer=owner?V.agree11(w,t,false):F.agree11(w,t,false);
  assert.ok(!offer.ok);
  console.log(t.name,mode,owner?'eigenaar':'bestuur','limiet',q.limit,'slot',q.closing,'volgende dag 1',q.dayOne,'bank',q.reason||'geen reden opgeslagen');
  if(owner){
   const msg=F.borrow9(w,t,10);
   assert.doesNotMatch(msg,/Lening ontvangen/);
  }else assert.equal(F.takeLoan44(w,t,10,true),false);
  assert.deepEqual(audit(w,t),before);
  assert.equal(q.refusal?.day,172);assert.equal(q.refusal?.year,1);
 }
});

test('RL5. Roda JC heeft de betaling op de eerste dag van het volgende seizoen nodig, ook na een gedekte afsluiting',()=>{
 for(const owner of [false,true]){
  const {w,t}=fixture('c23',owner,fixed);t.cash=-10;
  claim(w,t,2.72);
  const q=F.loanQuote44(w,t,10);
  assert.equal(q.low,-2.72);assert.equal(q.dayOne,-4.72);
  assert.equal(q.serviceable,false);
  claim(w,t,4.719);
  assert.equal(F.loanQuote44(w,t,10).serviceable,false);
  claim(w,t,4.72);
  const exact=F.loanQuote44(w,t,10);
  assert.equal(exact.serviceable,true);
  assert.equal(q.bankLow,0);
  assert.deepEqual(q.refusal,{year:2,day:1,cash:-2});
  assert.equal(exact.bankLow,2);
  claim(w,t,4.72,22,2);
  assert.ok(!F.loanQuote44(w,t,10).serviceable);
  claim(w,t,4.72);
  const payer=w.teams.c35,cash=payer.cash;
  payer.cash=0;
  const before=audit(w,t);
  assert.equal(F.takeLoan44(w,t,10,!owner),false);
  assert.deepEqual(audit(w,t),before);
  payer.cash=cash;
  assert.ok(F.takeLoan44(w,t,10,!owner));
  assert.equal(t.debt20,10);assert.equal(t.cash,0);
  assert.equal(w.globe20.bills.length,1);
  console.log(t.name,'kasraming',exact.low,'laagste bankslot na echte vordering',exact.bankLow,'volgende dag 1 na dekking',exact.dayOne+4.72);
 }
});

test('RL6. Een negatieve clubkas wordt bij de jaarafsluiting niet buiten de krediettoets om geherfinancierd',()=>{
 for(const owner of [false,true]){
  const {w,t}=fixture('c4',owner);t.cash=-50;t.board20.debt=.9;t.board20.finance=.9;
  w.day=172;w.finished=true;
  F.financeYear10(w,t);
  assert.equal(t.cash,-50);assert.equal(t.debt20||0,0);
  assert.equal(t.flows.principal20||0,0);
  assert.equal(F.credit9(w,t),0);
 }
});

for(const [version,opening,first] of [['2.46.1',fixed,3],['actueel',sample,4]])
test('RL7. '+version+' · Aanhoudend ongedekte roodstand leidt tot toezicht zonder nieuw trekkingsrecht',()=>{
 const {w,t}=fixture('c4',true,opening);t.cash=-50;
 // Isolate successive hearings with the same unpaid balance. No match
 // or payroll is simulated and no verdict is imposed on the club.
 const levels=[];
 for(const day of [21,35,77]){
  w.day=day;F.accrue10(w,t);V.distress22(w);
  assert.equal(t.cash,-50);assert.equal(F.bridgeLine44(w,t).line,0);
  levels.push(t.watch11.level);
 }
 assert.deepEqual(levels,[first,5,6]);
 assert.equal(F.charges10(w,t).overdraftAccrued,.651);
 assert.ok(V.banned(t,w.year));
});

test('RL8. Een trainer kan geen bankopname tekenen voor het bestuur',()=>{
 const w=prepare(C.createWorld('c4',23901)),t=w.teams.c4;t.cash=-50;
 const before=audit(w,t);
 assert.equal(!!F.human9(w,t),false);
 assert.doesNotMatch(F.borrow9(w,t,50),/Lening ontvangen/);
 assert.equal(V.agree11(w,t).ok,false);
 assert.deepEqual(audit(w,t),before);
});

test('RL9. Twente moet met de lening de volgende loonronde halen, ook als het jaarslot ruim positief is',()=>{
 // After the ordinary receipts and wages on day 23, a €50,000
 // overdraft leaves €44,681 uncovered before any loan or claim.
 for(const owner of [true,false]){
  for(const [loan,amount,day,shortage] of [
   [1,0,0,43.681],[44,0,0,.681],[45,0,0,0],
   [1,1000,24,43.681],[1,43.680,22,.001],[1,43.681,22,0]
  ]){
   const {w,t}=fixture('c4',owner,fixed);t.cash=-50;
   if(amount)claim(w,t,amount,day);
   const before=audit(w,t),line=F.bridgeLine44(w,t);
   assert.equal(line.day,23);
   assert.equal(line.claims,day<=23?amount:0);
   const q=F.loanQuote44(w,t,loan);
   assert.ok(q.ok&&q.closing>0);
   const accepted=owner?/Lening ontvangen/.test(F.borrow9(w,t,loan)):F.takeLoan44(w,t,loan,true);
   console.log(t.name,owner?'eigenaar':'bestuur','lening',loan,'vordering',amount,'dag',day||'—','loonronde',line.day,'bank',q.reason||'akkoord','opgenomen',accepted);
   assert.equal(accepted,!shortage);
   assert.equal(q.serviceable,!shortage);
   if(shortage){
    assert.deepEqual(q.refusal,{year:1,day:23,cash:-shortage});
    assert.deepEqual(audit(w,t),before);
   }else{
    assert.equal(t.debt20,loan);assert.equal(t.cash,-50+loan);
    assert.equal(F.bridgeLine44(w,t).shortage,0);
   }
   assert.equal(w.globe20.bills.length,amount?1:0);
  }
 }
});
