import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,world_licence:V,world_market:M,world_prices:P}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld(null,23901);
const money=F.round9;

function fixture(id,owner){
 const w=structuredClone(sample),t=w.teams[id];
 if(owner){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price+60,'Eerdere arbeid','c1'));
  assert.match(D.tradeOwner21(w,t,51,price),/Je bezit nu/);
 }
 assert.equal(!!F.human9(w,t),owner);
 return {w,t};
}
function restrict(w,t,balance=-1,players=1,coach=.001){
 t.cash=balance;t.playerDue11=players;
 if(coach)D.payCoach21(w,t,t.boss20.deal21,'Salaris',coach,false);
 const shortfall=money(players+coach-balance);
 t.watch11={level:6,ban:true,action:'ban',deficit:0,shortfall,reserve:0,
  initial:shortfall,started:7,sinceYear:1,lateDay:7,lateYear:1,deadline:35};
 t.licence={year:w.year,action:'points',points:2,ban:true,years:1};
 assert.ok(V.banned(t,w.year));
}
function load(w,t){
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy),'opslag geldig');
 return {w:copy,t:copy.teams[t.id]};
}
function result(w,t,paid){
 assert.equal(V.banned(t,w.year),!paid);
 assert.equal(V.report11(w,t).points,2);
 assert.equal(V.report11(w,t).action,'points');
 assert.equal(w.decisions11?.filter(x=>x.action==='clear'&&x.id===t.id).length||0,Number(paid));
}

for(const owner of [false,true]){
 const role=owner?'Eigenaar':'Bestuur';
 test(role+' kan na volledige betaling de vrijwillige serviceafkoop dezelfde dag beoordelen',()=>{
  let {w,t}=fixture('c232',owner);
  w.day=19;restrict(w,t,-13, .766);F.accrue10(w,t);
  w.day=20;
  const quote=G.saleTerms11(w,t,'stand');
  assert.equal(quote.sale,244);assert.equal(quote.exit44,26.2);
  result(w,t,false);
  ({w,t}=load(w,t));
  G.considerBuilding(w,t);
  if(owner){
   assert.equal(t.lastSale,undefined);
   assert.ok(G.emergencySale(w,t,'stand'));
   assert.equal(t.cash,230.233);
   assert.equal(t.flows.serviceExit44,undefined);
   ({w,t}=load(w,t));
   assert.equal(G.serviceTerms44(w,t).reason,'');
   assert.ok(G.endService44(w,t));
  }
  assert.equal(t.lastSale.kind,'stand');
  assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,0);
  assert.equal(t.flows.coachPaid11,.001);
  assert.equal(t.flows.serviceExit44,26.2);
  assert.equal(t.bank10.negative,13000);
  assert.equal(t.cash,204.033);
  assert.equal(t.site37.rent42,13.42);
  assert.ok(!G.endService44(w,t));
  ({w,t}=load(w,t));
  result(w,t,true);
  V.distress22(w);result(w,t,true);
 });
 test(role+' behoudt de beperking voor één euro loon of een ongedekte vervallen termijn',()=>{
  for(const term of [false,true]){
   let {w,t}=fixture('c232',owner);
   w.day=20;restrict(w,t,term?-242:-243,1,term?0:.001);
   if(term)w.globe20.bills=[{year:1,day:20,to:t.id,from:'c0',name:'Termijn',amount:2}];
   assert.ok(G.emergencySale(w,t,'stand'));
   assert.equal(t.cash,term?1:0);
   if(!term)assert.equal(t.salaryDue22,.001);
   assert.ok(!G.endService44(w,t));
   ({w,t}=load(w,t));V.distress22(w);result(w,t,false);
  }
 });
 test(role+' krijgt na dag 17 een herbeoordeling na echte abonnementsgelden',()=>{
  let {w,t}=fixture('c246',owner);
  w.day=18;restrict(w,t);
  V.distress22(w);result(w,t,false);
  F.saleDay9(w);
  assert.ok(t.commerce9.money>2.001);
  assert.equal(t.cash,money(t.commerce9.money-2.001));
  assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,0);
  V.distress22(w);result(w,t,true);
  ({w,t}=load(w,t));V.distress22(w);result(w,t,true);
 });
 test(role+' betaalt uit een ontvangen bouwrestitutie, de offerte alleen volstaat niet',()=>{
  let {w,t}=fixture('c232',owner);
  w.day=19;t.cash=10000;
  assert.ok(G.buildFacility(w,t,'training'));
  restrict(w,t);F.accrue10(w,t);w.day=20;
  const refund=G.progress(w,t.construction).refund;
  assert.ok(refund>2.001);
  result(w,t,false);
  if(owner)assert.ok(G.cancel(w,t,'training'));
  else assert.ok(G.cancelForRecovery44(w,t));
  assert.equal(t.cash,money(refund-2.001));
  assert.equal(t.bank10.negative,1000);
  assert.equal(t.playerDue11,0);assert.equal(t.salaryDue22,0);
  assert.ok(!G.cancel(w,t,'training'));
  ({w,t}=load(w,t));result(w,t,true);
 });
}
test('Na het sluiten van de boeken blijft een noodverkoop bij de jaarzitting',()=>{
 const {w,t}=fixture('c232',false);
 w.day=172;restrict(w,t);F.accrue10(w,t);t.bank10.closed=true;
 w.finished=true;t.ledger={income:100};
 G.restructure(w,t);
 assert.ok(t.cash>0&&t.playerDue11===0&&t.salaryDue22===0);
 assert.equal(t.ledger.payroll,1);
 result(w,t,false);
});
test('Na een opheffing is het teruggestorte transferdepot met de gedwongen verkoop voor de boedel',()=>{
 // Real forward agreement. The stress balance is applied separately,
 // after the full fee has been placed in a non-cancellable deposit.
 const w=C.createWorld('c0',123),t=w.teams.c8,s=w.teams.c0,p=s.roster[0];
 w.day=51;t.cash=500000;
 const fee=P.askingPrice(w,s,p,0,t);
 const deal=D.aiDeal(w,t,p,s,fee,0,{extra:256},fee,p,{});
 assert.ok(deal&&M.schedule14(w,t,s,p,fee,deal));
 const deposit=fee+deal.fee;
 assert.equal(t.flows.depot14,-deposit);
 w.day=56;t.cash=-deposit-423;
 const coverage=V.report11(w,t).current44;
 assert.ok(coverage.total<-t.cash&&coverage.property>423);
 V.distress22(w);
 assert.equal(t.deadline22.day,70);
 const saved=load(w,t),u=saved.w,club=saved.t;
 u.day=70;V.distress22(u);
 assert.ok(club.insolvent22);
 assert.equal(club.flows.depot14,0);
 assert.ok(club.flows.liquidation>423);
 assert.ok(club.licence.review43.finalShortfall>0);
 assert.deepEqual(u.decisions11.filter(x=>x.id===t.id&&x.day===70).map(x=>x.action),['bankrupt']);
 const final=load(u,club);
 assert.ok(final.t.insolvent22);
 assert.equal(final.w.estates22.filter(x=>x.id===t.id).length,1);
 console.log(t.name,deposit,club.flows.liquidation,club.licence.review43.finalShortfall);
});
