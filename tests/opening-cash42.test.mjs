import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {data_clubs:{clubs},core_players:Q,world_career:C,world_deals:D,world_finance:F,
 world_market:M,world_competitions:K,world_facilities:G}=await engine();
const seed=23901,w=C.createWorld(null,seed);
const budgets=new Map(clubs.map(spec=>{
 const t=w.teams[spec.id];
 return [t,F.openingBasis42(w,t,Q.teamFrom(spec,seed).manager)];
}));
const accounts=F.openingAccounts42(w,budgets);

test('Nieuwe loopbaan rekent openingssaldo één keer uit met dezelfde basis voor een trainer en een werkloze',()=>{
 const user=C.createWorld('c0',seed);
 const first=t=>t.roster.map(p=>[p.id,p.name,p.nat,p.power,p.aim,p.mass,p.stamina]);
 for(const spec of clubs){
  const t=w.teams[spec.id],human=user.teams[spec.id];
  assert.deepEqual(first(human),first(t));
  const cash=accounts.get(t),last=cash.last;
  assert.equal(cash.payroll,F.round9(t.roster.reduce((s,p)=>s+52*Q.wage(p),0)));
  assert.equal(cash.recent,F.round9(last.income-last.overhead-last.payroll));
  assert.equal(t.cash,F.round9(cash.reserve+cash.recent));
  assert.equal(human.cash,t.cash);
  assert.equal(t.opening,t.cash);
  assert.equal(t.start9,F.balance9(w,t).equity);
  assert.deepEqual(t.flows,{});
 }
 assert.equal(Q.quality(w.teams.c44),Q.quality(w.teams.c45));
 assert.notEqual(w.teams.c44.cash,w.teams.c45.cash);
 const custom=C.createWorld('c0',seed,['c0','c1']);
 assert.equal(custom.teams.c0.cash,Q.teamFrom(clubs.find(c=>c.id==='c0'),seed).cash);
 const saved=JSON.parse(JSON.stringify(w));
 Object.assign(saved.teams.c0,{cash:17.682,opening:7,start9:324});
 D.init17(saved);D.init20(saved);
 const {cash,opening,start9}=saved.teams.c0;
 assert.deepEqual([cash,opening,start9],[17.682,7,324]);
});

test('De voorgaande landelijke velden sluiten per grens en per jaar zonder een club dubbel te verplaatsen',()=>{
 for(const country in w.strength){
  const local=[...accounts.keys()].filter(t=>t.country===country);
  let next=local.map(t=>t.division);
  for(let ago=0;ago<=3;ago++){
   const rows=local.map(t=>{
    const a=accounts.get(t);
    return ago?a.periods.find(x=>x.ago===ago):a.last;
   });
   const divisions=rows.map(row=>row.division);
   const groups=[0,1,2,3,4].map(d=>local.filter((t,i)=>divisions[i]===d));
   assert.deepEqual(groups.map(g=>g.length),[8,8,8,8,2]);
   assert.ok(divisions.every((d,i)=>Math.abs(d-next[i])<=1));
   for(let d=0;d<4;d++){
    const up=divisions.filter((level,i)=>level===d+1&&next[i]===d).length;
    const down=divisions.filter((level,i)=>level===d&&next[i]===d+1).length;
    assert.ok(up===1||up===2);
    assert.equal(down,up);
   }
   const year=w.year-ago-1,levels=groups.map(g=>g.reduce((n,t)=>n+t.rating,0)/g.length);
   const previous={...w,year,finance30From:year,rights41From:year,strength:{...w.strength,[country]:levels}};
   for(const [i,t] of local.entries()){
    const {division,income,overhead,payroll}=rows[i];
    const x=F.openingBasis42(previous,{...t,division},budgets.get(t).manager);
    assert.equal(income,x.income);
    assert.equal(overhead,x.overhead);
    assert.ok(payroll>0);
    if(ago)assert.equal(rows[i].result,F.round9(income-overhead-payroll));
   }
   next=divisions;
  }
 }
});

test('De raming is herleidbaar met de opgeslagen contracten, zonder oude geschiedenis aan de carrière toe te voegen',()=>{
 const snapshot=JSON.stringify(w),saved=JSON.parse(snapshot);
 const inputs=new Map(clubs.map(spec=>{
  const t=saved.teams[spec.id];
  assert.equal(t.site37.desk42.year,saved.year);
  return [t,F.openingBasis42(saved,t,Q.teamFrom(spec,seed).manager)];
 }));
 const recalculated=F.openingAccounts42(saved,inputs);
 let different=false;
 for(const [t,a] of recalculated){
  assert.deepEqual(a,accounts.get(w.teams[t.id]));
  if(a.last.payroll!==a.payroll)different=true;
 }
 assert.ok(different);
 assert.equal(JSON.stringify(saved),snapshot);
});

test('Een bestaande loonlijst blijft volledig verschuldigd bij een tegenvallende vroegere exploitatie',()=>{
 const local=structuredClone(w),t=local.teams.c0;
 // A four-year contract signed at seventeen has three years left.
 // All jobs were already occupied. The board cannot reprice them.
 for(const p of t.roster){
  Object.assign(p,{age:18,contract:3});
  p.week17=D.initialWage12(t,p,p.mood17.role,1);
  assert.notEqual(p.week17,D.initialWage12(t,p,p.mood17.role,0));
 }
 const inputs=new Map([...budgets].filter(([x])=>x.country===t.country).map(([x,b])=>[local.teams[x.id],{...b}]));
 const base=F.openingAccounts42(local,inputs).get(t);
 assert.equal(base.last.payroll,base.payroll);
 inputs.get(t).income=0;
 inputs.get(t).overhead+=100;
 const loss=F.openingAccounts42(local,inputs).get(t);
 assert.equal(loss.last.payroll,base.payroll);
 assert.equal(loss.last.overhead,F.round9(base.last.overhead+100));
 assert.equal(loss.cash,F.round9(-loss.last.overhead-base.payroll));
});

test('Hogere loonkosten en onderhoud gebruiken echte ruimte. Eerdere liquide middelen en transfers zijn onzeker',()=>{
 const t=structuredClone(w.teams.c0),basis=F.openingBasis42(w,t,t.manager);
 const start=F.openingCash42(w,t,basis);
 t.roster.at(-1).week17=Q.wage(t.roster.at(-1))+1;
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
 assert.ok(higher.periods.some(x=>x.price>0));
 assert.equal(higher.sales,0); // No funded counterparty in an isolated estimate.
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

// The former €3.5m case closes both seasons above zero at ordinary
// gate income, but the second instalment is payable before that income.
// A separate pair holds the club's cash at €4.7m in both gate scenarios.
// Preserve all four old boundaries. Lower actual wages in the new
// opening can cover the weak gate too at 4700, but not at 4300.
for(const old of [true,false])for(const trialCash of old?[3500,4700]:[3500,4300,4700])for(const weakGate of [false,true]){
 const accepted=old?trialCash===4700&&!weakGate:trialCash===4700||trialCash===4300&&!weakGate;
 test((old?'Oude start · ':'Nieuwe start · ')+'Termijncontract op de deadline bij €'+trialCash+'k en '+(weakGate?'zwakke':'reguliere')+
  ' recette · '+(accepted?'één betaling en vordering':'geen betaling of vordering'),()=>{
  const local=old?oudeBeginstand(123):C.createWorld('c0',123),{c0:b,c1:s}=local.teams,p=s.roster.at(-1);
  local.day=26;b.cash=trialCash;
  if(weakGate)b.ledger={leagueDates41:7,leagueNet41:600};
  const before=[b.cash,s.cash],fee=3245,first=Math.ceil(fee/2),later=fee-first;
  assert.equal(F.gatePlan41(local,b)>600,!weakGate);
  assert.ok(M.offer(local,s.id,p.id,fee,3,0,undefined,undefined,{split:true}));
  const bid=local.offers[0];
  const plan=F.commitment42(local,b,p,{years:bid.years,weekly:bid.week17,fee:first+bid.signing,instalment:later});
  assert.equal(plan.rows[1].dayOne44,F.round9(plan.rows[0].cash-later-F.licenceCost42));
  assert.equal(plan.ok,accepted);
  assert.equal(plan.rows[1].dayOne44>=0,accepted);
  if(!weakGate||trialCash>3500)assert.ok(plan.rows[1].cash>0);
  else assert.ok(plan.rows[1].cash<0);
  if(!accepted&&plan.rows[1].cash>0)assert.match(plan.reason,/op 6 jul 2027 onvoldoende geld voor de betaling/);
  M.settleOffers(local);
  if(!accepted){
   assert.ok(!b.roster.includes(p)&&s.roster.includes(p));
   assert.deepEqual([b.cash,s.cash],before);
   // The board describes the failed payment date, even if the
   // player's full annual salary would be affordable by year end.
   assert.ok(plan.reason);
   assert.equal(local.bidLog[0].reason17,plan.reason);
   assert.ok(local.news[0].msg.includes(plan.reason),local.news[0].msg);
   assert.doesNotMatch(local.news[0].msg,/wil meer zekerheid over de loonbetaling/);
   assert.equal(D.due20(local,b),0);
   assert.equal(local.globe20.bills.length,0);
   return;
  }
  assert.ok(b.roster.includes(p)&&!s.roster.includes(p));
  assert.deepEqual([b.cash,s.cash],[before[0]-first-b.flows.fees,before[1]+first]);
  assert.equal(D.due20(local,b),later);
  assert.equal(local.globe20.bills.length,1);
  assert.equal(local.globe20.bills[0].year,local.year+1);
 });
}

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

test('Een gelijk bedrijf kan met duurdere vroegere arbeid minder sparen. Een mogelijke verkoop is nog geen geld',()=>{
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
 assert.ok(sold.periods.some(x=>x.price>0));
 assert.equal(sold.reserve,0);assert.equal(sold.sales,0);
});

test('Elke historische verkoop krijgt een andere betalende club en wordt één keer bij beide partijen verwerkt',()=>{
 const backwards=F.openingAccounts42(w,new Map([...budgets].reverse()));
 let total=0,sales=0;
 for(const [t,a] of accounts){
  assert.deepEqual(backwards.get(t),a);
  const euros=x=>Math.round(x*1000);
  assert.equal(euros(a.operations)+euros(a.sales)-euros(a.purchases),euros(a.reserve));
  const transfers=a.entries.reduce((n,x)=>n+Math.round(x.amount*1000),0);
  assert.equal(transfers,Math.round((a.sales-a.purchases)*1000));
  total+=transfers;
  for(const x of a.entries){
   const other=w.teams[x.club];
   assert.ok(other&&other!==t);
   assert.equal(accounts.get(other).entries.filter(y=>y.club===t.id&&y.ago===x.ago&&y.amount===-x.amount).length,1);
   if(x.amount>0)sales++;
  }
  let reserve=0;
  for(const row of a.periods){
   const trades=a.entries.filter(x=>x.ago===row.ago);
   const debit=-trades.filter(x=>x.amount<0).reduce((n,x)=>n+x.amount,0);
   assert.ok(debit<=Math.max(0,reserve+row.result)+1e-6);
   const result=F.round9(row.result+trades.reduce((n,x)=>n+x.amount,0));
   reserve=F.round9(Math.max(0,reserve+(result>0?result*row.keep:result)));
  }
  assert.equal(reserve,a.reserve);
 }
 assert.equal(total,0);
 assert.ok(sales>0);
 const alone=F.openingAccounts42(w,new Map([[w.teams.c0,budgets.get(w.teams.c0)]]));
 assert.equal(alone.get(w.teams.c0).sales,0);
});

test('Geen koopkracht bij andere werkgevers betekent geen vroegere transferopbrengst',()=>{
 const poor=new Map([...budgets].map(([t,b])=>[t,{...b,income:0,maintenance:0}]));
 for(const a of F.openingAccounts42(w,poor).values()){
  assert.equal(a.sales,0);assert.equal(a.purchases,0);assert.equal(a.reserve,0);
  assert.equal(a.last.income,0);
  assert.ok(a.periods.every(x=>x.income===0&&x.result<0));
  assert.equal(a.cash,F.round9(-a.last.overhead-a.last.payroll));
 }
});

test('Supporterbeheer volgt de werkelijke achterban per seizoen, ook als het spelersloon of prestige verandert',()=>{
 const t=structuredClone(w.teams.c1);
 t.fans9=15000;
 const charge=(annual=true)=>F.settlement(w,t,null,1,annual).services30;
 assert.equal(charge(),90);
 t.prestige+=10;t.roster[0].week17*=2;
 assert.equal(charge(),90);
 t.commerce9={year:w.year,openingFans:12000};
 assert.equal(charge(false),72);
 t.fans9=5000;
 assert.equal(charge(false),72);assert.equal(charge(),30);
 t.fans9=0;
 assert.equal(charge(),0);
});
