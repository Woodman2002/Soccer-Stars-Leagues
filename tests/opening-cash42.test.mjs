import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {data_clubs:{clubs},core_players:Q,world_career:C,world_deals:D,world_finance:F,
 world_market:M,world_competitions:K,world_facilities:G}=await engine();
const seed=23901,w=C.createWorld(null,seed);

test('Nieuwe loopbaan rekent openingssaldo één keer uit met dezelfde basis voor een trainer en een werkloze',()=>{
 const user=C.createWorld('c0',seed);
 const first=t=>t.roster.slice(0,5).map(p=>[p.id,p.name,p.nat,p.power,p.aim,p.mass,p.stamina]);
 for(const spec of clubs){
  const t=w.teams[spec.id],human=user.teams[spec.id],original=Q.teamFrom(spec,seed);
  assert.deepEqual(first(t),first(original));
  assert.deepEqual(first(human),first(original));
  const basis=F.openingBasis42(w,t,original.manager),cash=F.openingCash42(w,t,basis);
  assert.equal(t.cash,F.round9(cash.reserve+basis.income-basis.overhead-cash.payroll));
  assert.equal(human.cash,t.cash);
  assert.equal(t.opening,t.cash);
  assert.equal(t.start9,F.balance9(w,t).equity);
  assert.deepEqual(t.flows,{});
 }
 assert.equal(Q.quality(w.teams.c6),Q.quality(w.teams.c7));
 assert.notEqual(w.teams.c6.cash,w.teams.c7.cash);
 const custom=C.createWorld('c0',seed,['c0','c1']);
 assert.equal(custom.teams.c0.cash,Q.teamFrom(clubs.find(c=>c.id==='c0'),seed).cash);
 const saved=JSON.parse(JSON.stringify(w));
 Object.assign(saved.teams.c0,{cash:17.682,opening:7,start9:324});
 D.init17(saved);D.init20(saved);
 const {cash,opening,start9}=saved.teams.c0;
 assert.deepEqual([cash,opening,start9],[17.682,7,324]);
});

test('Hogere loonkosten en onderhoud gebruiken echte ruimte. Eerdere liquide middelen en transfers zijn onzeker',()=>{
 const t=structuredClone(w.teams.c0),basis=F.openingBasis42(w,t,t.manager);
 const start=F.openingCash42(w,t,basis);
 t.roster[8].week17=Q.wage(t.roster[8])+1;
 const higher=F.openingCash42(w,t,basis);
 assert.equal(higher.reserve,start.reserve);
 assert.equal(higher.cash,F.round9(start.cash-52));
 t.facilities.maintenance+=100;
 const dearer=F.openingBasis42(w,t,t.manager);
 assert.ok(dearer.cover<basis.cover);
 assert.ok(F.openingCash42(w,t,dearer).cash<higher.cash);
 const alternative=F.openingCash42({seed:seed+1},t,basis);
 assert.equal(alternative.payroll,higher.payroll);
 assert.notEqual(alternative.reserve,higher.reserve);
 t.roster.forEach(p=>p.contract=1);
 assert.equal(F.openingCash42(w,t,basis).sales,0);
 assert.ok(higher.sales>0);
});

test('Een openingsverlies kan met een werkelijke noodverkoop worden opgevangen, aan de prijs van capaciteit en vermogen',()=>{
 const local=structuredClone(w),t=local.teams.c271;
 const prior=t.cash,equity=F.balance9(local,t).equity,seats=G.seats(t);
 const quote=G.saleTerms11(local,t,'stand');
 assert.ok(prior<0&&quote.sale>-prior);
 assert.ok(G.emergencySale(local,t,'stand'));
 assert.equal(t.cash,F.round9(prior+quote.sale));
 assert.equal(t.flows.liquidation,quote.sale);
 assert.ok(G.seats(t)<seats&&F.balance9(local,t).equity<equity);
 assert.ok(!G.emergencySale(local,t,'stand'));
});

// Keep the club's liquid reserve equal in both income scenarios. With the
// full opening reserve it could afford the player even after a weak season.
const trialCash=5500;
test('Een aangeboden termijncontract op de deadline geeft bij te groot risico geen vordering of betaling',()=>{
 const local=C.createWorld('c0',123),{c0:b,c1:s}=local.teams,p=s.roster.at(-1);
 local.day=26;b.cash=trialCash;
 // A weak season of actual gate receipts limits the player's confidence
 // in future pay even when the first instalment can be made in cash.
 b.ledger={leagueDates41:7,leagueNet41:600};
 const before=[b.cash,s.cash];
 assert.ok(M.offer(local,s.id,p.id,3245,3,0,undefined,undefined,{split:true}));
 M.settleOffers(local);
 assert.deepEqual([b.cash,s.cash],before);
 assert.match(local.news[0].msg,/zekerheid over de loonbetaling/);
 assert.equal(D.due20(local,b),0);
 assert.equal(local.globe20.bills.length,0);
});

test('Dezelfde termijntransfer kan wel met voldoende verwachte reguliere kaartverkoop',()=>{
 const local=C.createWorld('c0',123),{c0:b,c1:s}=local.teams,p=s.roster.at(-1);
 local.day=26;b.cash=trialCash;
 const before=[b.cash,s.cash],fee=3245,first=Math.ceil(fee/2);
 assert.ok(F.gatePlan41(local,b)>600);
 assert.ok(M.offer(local,s.id,p.id,fee,3,0,undefined,undefined,{split:true}));
 M.settleOffers(local);
 assert.ok(b.roster.includes(p)&&!s.roster.includes(p));
 assert.deepEqual([b.cash,s.cash],[before[0]-first-b.flows.fees,before[1]+first]);
 assert.equal(D.due20(local,b),fee-first);
 assert.equal(local.globe20.bills.length,1);
 assert.equal(local.globe20.bills[0].year,local.year+1);
});

test('De uitspraak verwijst naar de daadwerkelijk vrijgevallen plaats, ook twee competities verder',()=>{
 for(const reverse of [false,true]){
  const local=structuredClone(w),positions={},country='Nederland';
  if(reverse)local.teams=Object.fromEntries(Object.entries(local.teams).reverse());
  for(const name in K.initialCo){
   const tiers=local.pyramid[name]=Array.from({length:5},(_,i)=>K.division(local,name,i).sort());
   tiers.forEach((g,d)=>g.forEach((id,i)=>positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
  }
  const [a,b,c,d]=local.pyramid[country];
  local.teams[a[2]].licence={action:'drop'};
  local.teams[b[0]].licence={action:'refuse'};
  Object.assign(local.teams[c[6]],{licence:{action:'bankrupt'},pending22:true});
  const po=K.fixture(local,161,a[6],b[1],'playoff',country,0,true);po.sc=[0,1];po.winner=b[1];
  positions[b[1]].next=0;positions[a[6]].next=1;
  K.reseat11(local,positions);
  for(const [id,source] of [[a[6],b[0]],[a[7],a[2]],[c[7],c[6]],[d[7],c[7]]]){
   assert.equal(positions[id].vacancy,source);
   assert.equal(local.placements11.find(x=>x.id===id).source,source);
   assert.equal(positions[id].next,positions[source].sport42);
   assert.notEqual(positions[id].next,positions[source].next);
  }
 }
});

test('Een gelijk bedrijf kan met duurdere vroegere arbeid minder sparen en zijn verkoopopbrengst aanspreken',()=>{
 const t=structuredClone(w.teams.c0),basis={income:1000,overhead:200,maintenance:0};
 for(const p of t.roster)Object.assign(p,{contract:1,week17:1,aim:45,power:45,mass:45,stamina:45});
 const cheap=F.openingCash42(w,t,basis);
 assert.ok(cheap.operations>0&&cheap.sales===0);
 for(const p of t.roster)Object.assign(p,{aim:84,power:84,mass:84,stamina:84});
 const expensive=F.openingCash42(w,t,basis);
 assert.equal(cheap.payroll,expensive.payroll);
 assert.equal(expensive.reserve,0);
 for(const p of t.roster)p.contract=2;
 const sold=F.openingCash42(w,t,basis);
 assert.ok(sold.sales>0&&sold.operations<0);
 assert.ok(sold.reserve>=0&&sold.reserve<sold.sales);
});
