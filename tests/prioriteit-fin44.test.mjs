import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_birthdays:B,core_players:Q,world_finance:F,world_facilities:G,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld('c0',23901);
const money=F.round9;

function construction(cash,parallel=false){
 const w=structuredClone(sample),t=w.teams.c271;
 w.day=21;t.cash=10000;
 assert.ok(G.buildFacility(w,t,'stand'));
 if(parallel)assert.ok(G.buildFacility(w,t,'academy'));
 t.roster=[];t.pending22=true;t.policy21={};t.cash=cash;
 return {w,t};
}
test('P1. Het bonafide annuleringsrecht dekt de opeisbare schuld voordat een boedel ontstaat',()=>{
 const {w,t}=construction(-100);
 V.distress22(w);
 w.day=35;V.distress22(w);
 assert.ok(!t.insolvent22);
 assert.ok(!t.deadline22);
 assert.equal(t.cash,-100);
 assert.ok(t.construction);
 const before=JSON.stringify(t);
 const quote=V.report11(w,t).recovery43;
 assert.equal(JSON.stringify(t),before);
 assert.equal(quote.cancel44,G.progress(w,t.construction).refund);
 assert.equal(quote.property,23);
 assert.equal(quote.freed44,1289);
 assert.equal(quote.total,money(quote.cancel44+quote.freed44+quote.property));
 assert.ok(t.watch11.level>=2);
 assert.ok(G.cancel(w,t,'stand'));
 assert.equal(t.cash,money(quote.cancel44-100));
 assert.equal(G.cancel(w,t,'stand'),false);
 assert.equal(w.decisions11.filter(x=>x.action==='clear'&&x.id===t.id&&x.day===w.day).length,1);
 assert.equal(V.recheck44(w,t),false);
 assert.equal(V.banned(t,w.year),false);
 assert.equal(V.report11(w,t).recovery43.cancel44,0);
 assert.equal(V.report11(w,t).recovery43.property,1312);
 assert.ok(!w.estates22?.some(x=>x.id===t.id));
});
test('P2. Twee echte rechten exclusief annuleringskosten en alleen de vrijgekomen gebouwen',()=>{
 const {w,t}=construction(-1000,true);
 w.day=35;
 const a=V.report11(w,t).recovery43,old=t.cash;
 assert.equal(a.cancel44,money(G.jobs(t).reduce((s,b)=>s+G.progress(w,b).refund,0)));
 assert.equal(a.freed44,1298);
 assert.equal(a.property,14);
 assert.equal(a.total,money(a.cancel44+1312));
 assert.ok(G.cancel(w,t,'stand'));
 assert.ok(G.cancel(w,t,'academy'));
 assert.equal(t.cash,money(old+a.cancel44));
 assert.equal(a.freed44+a.property,V.report11(w,t).recovery43.property);
 const original=construction(-100);
 original.w.day=104;
 const b=V.report11(original.w,original.t).recovery43;
 assert.equal(G.progress(original.w,original.t.construction).refund,0);
 assert.equal(b.cancel44,0);assert.equal(b.freed44,0);
 assert.equal(G.cancel(original.w,original.t,'stand'),false);
});
test('P3. Een zelfstandig bestuur kan vóór een onomkeerbare uitspraak uit het depot betalen',()=>{
 const {w,t}=construction(-80);
 delete t.policy21;t.playerDue11=20;
 const before=G.progress(w,t.construction).refund;
 V.distress22(w);
 assert.equal(t.cash,money(before-100));
 assert.ok(!t.construction&&!t.deadline22&&!t.playerDue11);
 assert.equal(t.flows.playerPaid11,20);
 assert.ok(!t.flows.liquidation);
 const cash=t.cash;
 V.distress22(w);
 assert.equal(t.cash,cash);
});
test('P4. Hersteltermijn eindigt op een toegestane beoordelingsdag of bij de jaarafsluiting',()=>{
 for(const [start,expected] of [[21,35],[84,105],[91,105],[126,140],[133,172],[140,172]]){
  const w=structuredClone(sample),t=w.teams.c271;
  w.day=start;t.cash=-1e7;V.distress22(w);
  assert.equal(t.deadline22.day,expected);
  assert.equal(V.report11(w,t).deadline,expected);
  assert.ok(w.decisions11.some(q=>q.id===t.id&&q.action==='oversight'&&q.reason.includes((expected-start)+' dagen')));
  for(w.day+=7;w.day<expected;w.day+=7){V.distress22(w);assert.ok(!t.insolvent22)}
  w.day=expected;
  if(expected===172){w.finished=true;t.ledger={payroll:0};V.licenceReview(w,{},()=>{})}
  else V.distress22(w);
  assert.ok(t.insolvent22);
  assert.equal(w.estates22.filter(q=>q.id===t.id).length,1);
 }
});
test('P5. Een herstelde vorige wanbetaling wist de rechten bij een later nieuw tekort niet uit',()=>{
 // Spelersrechten verschillen per selectie. Eigendom, termijnen en sanctie moeten gelijk blijven.
 for(const [opening,rights,player,price] of [[oudeBeginstand(23901),63352,'p1ysi3v6-7',2488],
   [sample,101623,'plcuyz-8',5035]])for(const paid of [true,false]){
  const w=structuredClone(opening),t=w.teams.c48;
  w.year=3;w.day=0;
  t.licence={year:3,years:2,shortfall:5000,action:'drop'};
  t.watch11={ban:true,level:6,shortfall:5000,lateYear:2,lateDay:50,started:50,sinceYear:2};
  if(paid){t.cash=0;assert.ok(V.recheck44(w,t))}
  t.ledger={payroll:0};t.cash=-6000;
  for(const p of t.roster){p.week17=50;p.contract=2}
  w.day=172;
  assert.equal(Q.value(t.roster.find(p=>p.id===player)),price);
  assert.equal(t.roster.reduce((s,p)=>s+Q.value(p),0),rights);
  assert.equal(V.report11(w,t).recovery43.players,rights);
  // De licentiecommissie ziet geen verborgen aanleg. Ook een eerder
  // bewaarde interne prognose mag de dekking niet laten veranderen.
  const changed=structuredClone(w),other=changed.teams[t.id];
  for(const p of other.roster)p.potential=99;
  assert.equal(V.report11(changed,other).recovery43.players,rights);
  w.finished=true;
  const r=V.report11(w,t).recovery43;
  assert.equal(r.property,4721);
  const roster=t.roster.map(p=>({...p,contract:p.contract-1}));
  B.birthdays({...w,teams:{[t.id]:{...t,roster}},globe20:{},free:[],day:0,year:w.year+1},true);
  assert.equal(r.players,roster.reduce((s,p)=>s+Q.value(p),0));
  V.licenceReview(w,{},()=>{});
  assert.equal(t.licence.review43.failed,!paid);
  assert.equal(!!t.insolvent22,!paid);
  assert.equal(t.licence.review43.overdue,paid?0:294);
  assert.equal(t.licence.review43.finalShortfall,paid?6000:1279);
  if(paid){
   assert.equal(t.cash,-6000);
   assert.ok(V.banned(t,w.year+1));
   assert.ok(!t.flows.liquidation);
  }
 }
});
test('P6. Dezelfde wanbetaling mag ondanks twee lopende projecten wel tot faillissement leiden',()=>{
 const {w,t}=construction(-2500,true);
 V.distress22(w);
 assert.equal(t.deadline22.day,35);
 w.day=35;
 const before=V.report11(w,t).recovery43;
 V.distress22(w);
 assert.equal(t.licence.action,'bankrupt');
 const r=t.licence.review43;
 assert.equal(r.cancel44,before.cancel44);
 assert.equal(r.freed44,before.freed44);
 assert.equal(r.total,money(before.total+r.receipts));
 assert.ok(r.finalShortfall>0);
 assert.equal(r.failed,true);
 assert.equal(w.estates22.at(-1).unpaid,r.finalShortfall);
 assert.equal(w.estates22.at(-1).liquidation,1312);
});
test('P7. Een gedwongen bouwstop maakt een gebouw vrij, maar is geen tussentijds verkooprecht',()=>{
 for(const repurchase of [false,true]){
  const w=structuredClone(sample),t=w.teams.c271;
  w.day=21;
  if(repurchase){
   t.cash=-1;assert.ok(G.emergencySale(w,t,'stand'));
  }
  t.cash=10000;
  assert.ok(G.buildFacility(w,t,'stand'));
  t.roster=[];t.pending22=true;t.policy21={};t.cash=-100;
  w.day=105;
  assert.equal(G.cancel(w,t,'stand'),false);
  assert.equal(G.emergencySale(w,t,'stand'),false);
  V.distress22(w);w.day=119;V.distress22(w);
  assert.ok(!t.insolvent22);
  assert.ok(!t.deadline22);
  assert.equal(t.cash,-100);
  const a=V.report11(w,t);
  assert.equal(a.recovery43.cancel44,0);
  assert.equal(a.recovery43.freed44,0);
  assert.equal(a.current44.forced44,1289);
  assert.ok(a.current44.total>100);
  assert.ok(a.recovery43.total<100);
  if(!repurchase){
   w.day=172;w.finished=true;
   t.bank10={year:w.year,closed:true};
   t.ledger={payroll:0,income:4.022};
   V.licenceReview(w,{},()=>{});
   assert.ok(!t.insolvent22);
   assert.ok(!V.banned(t,w.year+1));
   assert.ok(t.cash>=0);
   assert.equal(t.licence.review43.finalShortfall,0);
  }
 }
});
test('P8. Een debiteur dekt met dezelfde euro geen verplichte koop én twee gelijktijdige vorderingen',()=>{
 const w=structuredClone(sample),payer=w.teams.c0,t=w.teams.c48;
 const p=payer.roster.at(-1),d=w.teams.c34;
 payer.cash=100;
 const l=p.loan={owner:'c1',share:1,year:1,start:1,option:80,must28:true,
  agreed17:{weekly:10,years:3},purchase42:{deposit:0,advance:0,later:20}};
 const bill={to:payer.id,from:t.id,year:w.year+1,day:1,amount:15};
 w.globe20.bills=[bill,{...bill,from:d.id}];
 const near=()=>[t,d].map(c=>V.report11(w,c).near);
 assert.deepEqual(near(),[0,0]);w.globe20.bills.reverse();assert.deepEqual(near(),[0,0]);
 l.purchase42.deposit=10;assert.deepEqual(near(),[15,15]);
 l.purchase42.deposit=0;l.purchase42.advance=10;assert.deepEqual(near(),[15,15]);
 l.purchase42.advance=0;w.globe20.bills.forEach(b=>b.year=w.year);
 assert.deepEqual(near(),[15,15]);
 assert.equal(payer.cash,100);
});
test('P9. D4 naar wachtkamer per land verlaagt rechten en alleen een overeengekomen loon',()=>{
 const w=structuredClone(sample);
 const teams=Object.keys(K.initialCo).map(c=>Object.values(w.teams).find(t=>t.country===c&&t.division===3));
 assert.equal(teams.length,8);
 for(const t of teams){
  const [yes,no,gone]=t.roster;
  for(const p of [yes,no,gone]){p.contract=2;p.week17=1;p.terms20={adjust:true,release:true,dropPrice42:17}}
  gone.contract=1;no.terms20={};
  const before=F.settlement(w,t),cash=t.cash,pos={division:3,place:8,next:4};
  t.division=4;
  D.movement11(w,t,pos);
  const after=F.settlement(w,t),transition=F.settlement(w,t,pos).transition;
  assert.ok(after.rights<before.rights);
  assert.equal(yes.week17,.88);
  assert.equal(yes.exit20,17);
  assert.equal(no.week17,1);assert.equal(gone.week17,1);
  assert.equal(no.exit20,undefined);assert.equal(gone.exit20,undefined);
  assert.equal(t.change20,-1);
  assert.ok(transition>0);
  assert.equal(t.cash,cash);
  assert.equal(after.transition,0);
  assert.equal(after.wageAid42,0);
 }
});
test('P10. De doorstart erft in geen van de acht landen het oude medische of opleidingsbudget',()=>{
 const w=structuredClone(sample);
 const teams=Object.keys(K.initialCo).map(c=>Object.values(w.teams).find(t=>t.country===c&&t.division===4));
 for(const [index,t] of teams.entries()){
  assert.ok(G.setSupport(w,t,'medical',index%2?1:-1));
  assert.ok(G.setSupport(w,t,'academy',index%2?-1:1));
  t.cash=-1e7;
 }
 w.day=21;V.distress22(w);w.day=35;V.distress22(w);w.day=172;w.finished=true;
 for(const t of teams){
  assert.ok(t.insolvent22);
  V.restart22(w,t);F.openBooks(t);
  assert.equal(t.cash,t.debt20);
 }
 w.year++;V.openRestarts43(w);K.setupSeason(w);D.init17(w);D.init20(w);
 for(const t of teams){
  assert.equal(t.roster.length,7);
  assert.equal(G.support(t,'medical'),0);
  assert.equal(G.support(t,'academy'),0);
  assert.equal(F.settlement(w,t).medical35,2);
  assert.equal(F.settlement(w,t).school29,0);
  assert.ok(G.setSupport(w,t,'medical',-1));
  assert.equal(F.settlement(w,t).medical35,1.2);
 }
});
