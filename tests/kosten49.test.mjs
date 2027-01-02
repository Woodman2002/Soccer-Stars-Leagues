import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G}=await engine();
const sample=C.createWorld('c236',23901);
const money=n=>Math.round((n||0)*1000);
function season(kind){
 const w=structuredClone(sample),t=w.teams.c236,away=w.teams.c237;
 D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
 D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
 assert.ok(F.human9(w,t));
 const noEntry=kind==='uitgesloten',scheduled=kind==='beker'||kind==='uitgesteld',delayed=kind==='uitgesteld';
 const cup={id:'thuis',h:t.id,a:away.id,day:24,code:t.country,ko:true,type:'cup',stage:0};
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 if(scheduled)w.fixtures.push(cup);
 else if(kind==='uit')w.fixtures.push({...cup,h:away.id,a:t.id});
 const cash=money(t.cash);
 F.sponsorAction42(w,t,'search');
 const offer=F.sponsors42(w,t).find(o=>o.partner==='publiek');
 assert.ok(offer);
 F.sponsorAction42(w,t,'sign',offer.id);
 assert.equal(money(t.cash),cash);
 assert.equal(F.gatePlan41(w,t),0);
 if(noEntry)t.pending22=true;
 const fixed=noEntry?0:money(offer.guarantee);
 assert.equal(money(F.guaranteedSponsor11(w,t)),fixed);
 const weeks=new Map(Array.from({length:52},(_,i)=>[D.payDay11(w,i+1),i+1]));
 const start=F.paymentCalendar43(w,t)[0],timeline=[];
 let receipts=0,net=0,sponsor=0;
 for(let day=1;day<=172;day++){
  w.day=day;
  if(day===17)F.groundYear42(w,true);
  F.saleDay9(w);D.careerDay21(w);
  if(day===1)assert.equal(money(t.flows.licence9),-2000);
  if(day===18){
   assert.equal(!!t.commerce9,!noEntry);
   assert.equal(t.commerce9?.money||0,0);
   assert.equal(t.flows.sponsor20||0,0);
  }
  if(day===23&&delayed)cup.day=42;
  if(scheduled&&day===cup.day){
   const before=money(t.cash);
   const loose=F.gameSales9(w,cup,t,away),s=cup.sales9;
   receipts=s.single*s.price;
   assert.equal(s.holders,0);
   assert.equal(s.single,cup.attendance);
   assert.equal(money(loose),receipts);
   net=receipts+money(s.hospitality)+money(s.revenue)-money(s.cost)-money(s.organisation);
   assert.equal(money(t.cash)-before,net);
   assert.equal(F.gameSales9(w,cup,t,away),0);
   assert.equal(money(t.cash)-before,net);
   cup.sc=[0,1];cup.winner=away.id;
  }
  assert.equal(money(t.gateIncome),receipts);
  if(!receipts)assert.ok(!t.flows.event9&&!t.flows.merch9&&!t.flows.catering37);
  const week=weeks.get(day);
  if(week){
   sponsor=day>=18?Math.round(fixed*week/52):0;
   assert.equal(money(t.flows.fixed11),money(F.accruedIncome42(w,t,week/52)));
   assert.equal(money(t.flows.playerCost11),money(F.playerCost11(w,t,week/52).payroll));
   timeline.push([day,sponsor,money(t.flows.fixed11),money(t.cash)]);
  }
  assert.equal(money(t.flows.sponsor20),sponsor);
  const recorded=cash-2000+money(t.flows.fixed11)+sponsor-money(t.flows.playerPaid11)+money(t.flows.coach21)+net;
  assert.equal(money(t.cash),recorded,'Kas op dag '+day+' · '+kind);
 }
 assert.equal(timeline.length,52);
 assert.equal(money(t.flows.sponsor20),fixed);
 const b=F.settlement(w,t);
 assert.equal(b.wageAid42,0);
 if(noEntry)assert.ok(!b.rights&&!b.relief42&&!b.groundCare46);
 const before=money(t.cash);
 F.endSales9(w,t);
 F.settleSponsor11(w,t,1,true);
 const premium=scheduled?Math.round(money(offer.deal)*(.54+.62*cup.attendance/cup.capacity))-fixed:0;
 assert.equal(money(t.cash)-before,premium);
 assert.equal(money(t.flows.sponsor20),fixed+premium);
 F.settleSponsor11(w,t,1,true);F.endSales9(w,t);assert.equal(money(t.cash)-before,premium);
 console.log(t.name,kind,JSON.stringify({cash,fixed,premium,receipts,net,attendance:cup.attendance,cost:cup.sales9?.organisation,rights:b.rights,venue:b.venue42,
  service:b.relief42,operating:b.operating,maintenance:b.maintenance,care:b.groundCare46,staff:F.staffCost45(w,t),samples:timeline.filter((x,i)=>[0,6,7,12,51].includes(i))}));
 return {start,timeline,cup,b,net,fixed,premium,balance:money(t.cash),opening:cash};
}
test('26-20, H-042 en H-050 · geen thuisduel, één thuisloting, uitstel en uitsluiting van dezelfde wachtclub',()=>{
 const empty=season('zonder duel'),cup=season('beker'),later=season('uitgesteld'),none=season('uitgesloten'),away=season('uit');
 assert.equal(empty.opening,cup.opening);
 assert.equal(empty.fixed,cup.fixed);
 assert.equal(empty.net,0);assert.ok(cup.net>0);
 assert.equal(cup.balance-empty.balance,cup.net+cup.premium);
 assert.equal(cup.balance,later.balance);
 // A known tie adds the probability of earning a cup prize only to
 // the end-of-year estimate. Home and away are identical beforehand.
 assert.deepEqual(empty.start.events.slice(0,-1),cup.start.events.slice(0,-1));
 assert.equal(cup.start.events.at(-1).kind,'close');
 assert.ok(cup.start.events.at(-1).cash>empty.start.events.at(-1).cash);
 assert.deepEqual(away.start.events,cup.start.events);
 assert.deepEqual(cup.start.events,later.start.events);
 assert.equal(cup.b.operating,empty.b.operating);assert.equal(cup.b.maintenance,empty.b.maintenance);
 assert.ok(none.b.maintenance>0&&none.b.operating>0);
});
test('X-19 · bij dezelfde uitsluiting besparen bestuur en eigenaar. Lagere jaarlijkse kosten en snellere slijtage zijn apart zichtbaar',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=20;t.pending22=true;t.cash=0;
 const ref=structuredClone(t),before=F.settlement(w,t);
 const own=structuredClone(w),q=own.teams.c32;
 own.owner21={active:q.id,portfolio:{[q.id]:{pct:100}}};
 G.considerBuilding(w,t);G.considerBuilding(own,q);
 assert.equal(t.site37.mode,-1);assert.equal(q.site37.mode,ref.site37.mode);
 assert.equal(G.support(t,'medical'),-1);
 assert.ok(G.setPolicy(own,q,-1));assert.ok(G.setSupport(own,q,'medical',-1));
 const ai=F.settlement(w,t),active=F.settlement(own,q);
 for(const current of [ai,active]){
  assert.ok(current.maintenance<before.maintenance&&current.operating<before.operating);
  assert.equal(current.rights,0);assert.equal(current.wageAid42,0);
 }
 assert.equal(t.cash,0);assert.equal(q.cash,0);
 G.ageSites(w,t);G.ageSites(w,ref);G.ageSites(own,q);
 assert.ok(t.site37.stand.state<ref.site37.stand.state);
 assert.ok(q.site37.stand.state<ref.site37.stand.state);
 const amount=(x,club)=>[money(x.operating),money(x.maintenance),money(x.venue42),club.site37.stand.state];
 console.log('MVV exploitatie, onderhoud, zaal- en veldcontract, staat tribune',amount(before,ref),amount(ai,t),amount(active,q));
});
