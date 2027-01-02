/*
 * Isolated opening and payroll replay, without discretionary purchases,
 * scouting, results or coaching changes. Use with the normal built site.
 * node tools/restart-probe.mjs > docs/archief/doorstart-betaaldagen-2.43.csv
 */
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const {world_career:C,world_deals:D,world_licence:V,world_market:M,world_finance:F,world_competitions:K,world_recruitment:R,talent29:T}=await engine();
const euro=x=>Math.round(x*1000);
const w=C.createWorld('c0',23901),clubs=['c233','c235','c234'].map(id=>w.teams[id]);
w.year=9;D.init20(w);
for(const t of clubs)t.cash=-1e7;
w.day=21;V.distress22(w);w.day=35;V.distress22(w);
w.finished=true;w.day=172;
for(const t of clubs){
 assert.ok(t.insolvent22);
 V.restart22(w,t);F.openBooks(t);
 assert.equal(t.roster.length,7);
 assert.equal(t.cash,t.debt20);
}
w.year++;V.openRestarts43(w);K.setupSeason(w);D.init17(w);D.init20(w);
assert.equal(w.day,0);
assert.equal(K.division(w,'België',4).length,5);
const fees=Object.values(w.teams).filter(t=>t.country==='België').length*F.licenceCost42;
const opening=new Map();
for(const t of clubs){
 const plan=F.wagePlan10(w,t),quote=K.registrationBudget43(w,t);
 const calendar=F.paymentCalendar43(w,t)[0],pay=calendar.events.filter(x=>x.kind==='pay');
 assert.equal(pay.length,52);
 opening.set(t,{plan,quote,pay,closing:calendar.events.at(-1)});
 assert.equal(euro(plan.weekly*52),euro(F.playerCost11(w,t).payroll));
 assert.ok(plan.capacity<plan.weekly*52);
}
console.log('club,week,dag,kas_openingsraming_eur,kas_werkelijk_eur,verschil_eur,loon_spelers_cumulatief_eur,loon_trainer_cumulatief_eur,bijdrage_loon_cumulatief_eur');
const end=D.payDay11(w,52);
const scout=process.argv.includes('--scouting44');
const journeys=new Map(),target=w.free[0];
function visit(t){
 if(!scout)return;
 let trip=journeys.get(t.id);
 if(!trip){
  const before=t.cash;
  T.aiObserve(w,t,{p:target,fee:0,reserve:0},R.plans14(w,t));
  if(!t.mission29)return;
  const [id,due,,day,price]=t.mission29;
  assert.equal(id,target.id);assert.equal(day,w.day);
  assert.equal(euro(before-t.cash),euro(price));
  trip={id,day,due,price:euro(price)};
  journeys.set(t.id,trip);
 }
 const before=t.cash;
 T.reviewAI(w,t);T.reviewAI(w,t);
 assert.equal(t.cash,before);
 const score=T.prior(w,t,target);
 if(w.day<trip.due)assert.equal(score,0);
 if(w.day===trip.due){trip.score=score;assert.ok(score>0)}
}
let week=1;
for(w.day=1;w.day<=end;w.day++){
 F.saleDay9(w);
 for(const t of clubs)visit(t);
 if(D.payDay11(w,week)===w.day){
  F.month11(w,week/52);D.payroll21(w,week/52);
  for(const t of clubs){
   const f=t.flows,{day,cash}=opening.get(t).pay[week-1];
   assert.equal(day,w.day);
   console.log([t.name,week,w.day,euro(cash),euro(t.cash),euro(t.cash-cash),
    euro(f.playerPaid11),euro(-f.coach21),euro(f.wageCovered42||0)].join(','));
  }
  week++;
 }
 if(w.day===17){
  K.registration22(w);w.registered42=w.year;
  for(const t of clubs){
   const g=w.fixtures.filter(f=>f.h===t.id||f.a===t.id),s=t.site37.desk42;
   assert.equal(g.filter(f=>f.type==='wait').length,8);
   assert.equal(g.filter(f=>f.type==='cup').length,1);
   assert.equal(s.dates,g.filter(f=>f.type==='wait'&&f.h===t.id).length);
   assert.equal(s.limit,fees/5);
   const frozen=structuredClone(s),cash=t.cash;
   F.groundYear42(w,true);
   assert.deepEqual(t.site37.desk42,frozen);assert.equal(t.cash,cash);
   assert.equal(s.payLimit,0);
   assert.equal(s.invoices,F.settlement(w,t).relief42);
   assert.ok(s.invoices>0&&euro(s.invoices)<=11019);
  }
 }
 for(const f of w.fixtures)if(f.day===w.day&&clubs.includes(w.teams[f.h])){
  F.gameSales9(w,f,w.teams[f.h],w.teams[f.a]);
 }
}
w.day=end;
assert.equal(week,53);
// Take one independent copy after the last payday. The regular probe
// must retain its original contracts and the old hearing comparisons.
if(process.argv.includes('--slotronde27')){
 const copy=structuredClone(w),direct=structuredClone(w),result=[];
 const {retention20,renewPlan20}=D;
 for(const original of clubs){
  const t=copy.teams[original.id],q=journeys.get(t.id),before=t.cash;
  const old=copy.estates22.find(x=>x.id===t.id);
  assert.ok(old.restarted43===copy.year&&old.unpaid11>0&&!V.banned(t,copy.year));
  const rows=t.roster.map(p=>({id:p.id,naam:p.name,weekloon:euro(p.week17),besproken:0}));
  D.retention20=(a,b,p,...args)=>{
   if(b===t)rows.find(x=>x.id===p.id).besproken++;
   return retention20(a,b,p,...args);
  };
  D.renewPlan20=(a,b,p,decision,pending)=>{
   const review={variants44:[]};
   const deal=renewPlan20(a,b,p,decision,pending,review);
   const item=rows.find(x=>x.id===p.id);
   if(deal){
    const plan=F.commitment42(a,b,p,{...deal,renew:true});
    item.jaarbegroting=plan.rows.map(r=>euro(r.cash));
    item.tekengeld=euro(deal.fee);
   }else{
    item.redenen=[...new Set(review.variants44.map(v=>v.reason||v.decision).filter(Boolean))];
   }
   return deal;
  };
  try{M.finalReview42(copy,t)}finally{Object.assign(D,{retention20,renewPlan20})}
  M.finalReview42(direct,direct.teams[t.id]);
  assert.deepEqual(t.roster,direct.teams[t.id].roster);
  assert.equal(t.cash,direct.teams[t.id].cash);
  assert.equal(rows.length,7);
  for(const [i,p] of t.roster.entries()){
   const row=rows[i];
   assert.ok(row.besproken>=1);
   row.jaren=p.contract;row.nieuw_weekloon=euro(p.week17);
   if(row.jaarbegroting)assert.ok(p.contract>1);
   if(p.contract===1)assert.equal(row.weekloon,row.nieuw_weekloon);
  }
  assert.equal(euro(before-t.cash),rows.reduce((n,r)=>n+(r.tekengeld||0),0));
  const signed=rows.filter(x=>x.jaren>1).length;
  assert.ok(signed>0);
  result.push({club:t.name,jaar:copy.year,dag:copy.day,oude_boedel_open:old.unpaid11>0,
   nieuwe_lening:euro(old.loan),jaarloon:euro(opening.get(original).plan.weekly*52),
   scouting:q&&{dag:q.day,terug:q.due,kosten:q.price,kennis:q.score},
   kas_na_week_52:euro(before),kas_na_besluiten:euro(t.cash),doorlopend:signed,spelers:rows});
 }
 const file=process.argv[process.argv.indexOf('--slotronde27')+1];
 assert.ok(file&&!file.startsWith('--'),'Geef na --slotronde27 een JSON-bestandsnaam.');
 (await import('node:fs')).writeFileSync(file,JSON.stringify(result,null,2)+'\n');
}

for(const t of clubs){
 const before=t.cash,sponsor=F.paidSponsor11(w,t),forecast=F.budgetForecast(w,t).closing;
 F.endSales9(w,t);
 const b=F.settlement(w,t);
 t.ledger={...b,division:4,gate:t.gateIncome||0,payroll:t.flows?.playerPaid11||0,prizes:0};
 t.cash+=b.income-F.paidIncome11(w,t)+b.merit+b.transition-b.operating-b.maintenance-b.interest;
 D.financial20(w,t);F.settlePlayers11(w,t);D.settleSalary22(w,t);
 const {pay,plan,quote,closing}=opening.get(t),f=t.flows;
 assert.equal(euro(f.playerPaid11),euro(52*plan.weekly));
 assert.equal(euro(f.coachPaid11),euro(plan.coach));
 assert.equal(f.wageCovered42||0,0);
 assert.equal(b.wageAid42,0);
 assert.equal(b.relief42,t.site37.desk42.invoices);
 assert.equal(euro(b.income),euro(f.fixed11));
 assert.equal(euro(t.debt20),3000);
 assert.equal(euro(f.finance20),-275);
 assert.equal(euro(forecast),euro(t.cash));
 const gates=t.ledger.gate+(f.merch9||0)+(f.goods9||0)+(f.catering37||0)+f.event9;
 if(scout){
  const trip=journeys.get(t.id);assert.ok(trip?.score>0);
  assert.equal(euro(f.missions29),trip.price);
 }
 assert.equal(euro(before),euro(5-(f.missions29||0)+f.licence9+f.fixed11+sponsor+gates-f.playerPaid11-f.coachPaid11));
 console.error(JSON.stringify({club:t.name,scouting:journeys.get(t.id),capacity:euro(plan.capacity),earnings:euro(plan.income),
  operations:euro(plan.operations),wages:euro(f.playerPaid11),coach:euro(f.coachPaid11),
  week52:euro(pay.at(-1).cash),openingForecast:euro(closing.cash),registration:euro(quote.entered.closing),
  relief:euro(b.relief42),wageAid:euro(b.wageAid42),rights:euro(b.rights),sponsor:euro(sponsor),extra:euro(f.sponsor20-sponsor),
  gates:euro(gates),before:euro(before),operating:euro(b.operating),staff:euro(-(f.staff20||0)),
  finance:euro(-f.finance20),principal:euro(-f.principal20),after:euro(t.cash),debt:euro(t.debt20)}));
}

// Hold the old hearing balances fixed, independent of the cash replay.
// One variable in the twin is the number of unexpired registrations.
w.finished=true;
const positions={};
for(const c in K.initialCo){
 const tiers=w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
 if(c==='België')tiers[4]=['c233','c235','c236','c237','c234'];
 tiers.forEach((g,d)=>g.forEach((id,i)=>positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
}
for(const t of clubs){
 t.cash={c233:-11.569,c235:-9.720,c234:-12.370}[t.id];
 t.ledger.leagueNet41=t.commerce9.leagueNet41;
}
for(const [contracts,other] of [[5,false],[0,false],[5,true]]){
 const z=structuredClone(w),p=structuredClone(positions);
 for(const q of z.teams.c234.roster.slice(0,contracts))q.contract=2;
 if(other)z.teams.c233.cash=1;
 V.licenceReview(z,p,()=>{});
 const decision=JSON.stringify([p,z.estates22]);
 V.licenceReview(z,p,()=>{});
 assert.equal(JSON.stringify([p,z.estates22]),decision);
 const k=z.teams.c234,r=k.licence.review43,field=K.division(z,'België',3);
 const transition=F.settlement(z,k,p[k.id]).transition;
 assert.equal(r.cash,-12.37);assert.equal(r.near,0);assert.equal(r.contracts,contracts);
 assert.equal(r.total,r.players);assert.equal(z.teams.c235.licence.action,'bankrupt');
 assert.equal(z.teams.c233.licence.action==='bankrupt',!other);
 assert.equal(k.licence.action,contracts?'oversight':'bankrupt');
 assert.equal(field.length,contracts?8:7);
 assert.equal(k.division,contracts&&!other?3:4);
 assert.equal(transition>0,k.division===3);
 if(contracts){
  assert.equal(k.cash,r.cash);assert.equal(k.debt20,3);
  assert.ok(r.players>r.shortfall);
 }
 console.error(JSON.stringify({contracts,otherChampionAdmitted:other,field,treatment:k.licence.action,
  security:euro(r.total),expectedTransition:euro(transition),cashAtReview:euro(r.cash)}));
}
