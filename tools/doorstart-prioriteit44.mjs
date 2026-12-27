// Isolated financial books only. No career advancement, assigned outcomes
// or qualification prizes. The second branch deliberately lacks eligibility.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld(null,23901);
const ids=Object.values(sample.teams).filter(t=>t.division===4).map(t=>t.id);
assert.equal(ids.length,16);
const out=process.argv[2]||'../Onderzoek-2.44/data';
mkdirSync(out,{recursive:true});
const eur=n=>Math.round(n*1000);
for(const id of ids)sample.teams[id].cash=-1e7;
sample.day=21;V.distress22(sample);
sample.day=35;V.distress22(sample);
sample.day=172;sample.finished=true;
for(const id of ids){
 const t=sample.teams[id];
 assert.ok(t.insolvent22);
 V.restart22(sample,t);F.openBooks(t);
 assert.equal(t.cash,t.debt20);
 assert.equal(t.roster.length,7);
 assert.equal(G.support(t,'medical'),0);
}
sample.year++;V.openRestarts43(sample);K.setupSeason(sample);D.init17(sample);D.init20(sample);
const rows=[];
const offers=new Map(sample.estates22.map(e=>[e.id,e.selection44]));
for(const id of ids){
 const t=sample.teams[id],x=offers.get(id),q=K.registrationBudget43(sample,t);
 assert.equal(x.pay,F.playerCost11(sample,t).payroll);
 assert.equal(x.coach,D.managerCost21(sample,t));
 assert.equal(x.service,F.charges10(sample,t).service);
 assert.equal(x.missing,q.absent.closing);
 assert.equal(x.annual,F.round9(q.entered.closing+x.pay-(x.sponsor+Math.max(0,x.gate))*(1-t.board20.risk)));
 assert.equal(F.fieldUse44(sample,t).hours,0);
 for(const p of t.roster){
  assert.equal(p.mood17.role,D.fitRole(t,p));
  assert.equal(p.week17,D.initialWage12(t,p,p.mood17.role));
 }
}
for(const mode of ['ingeschreven','uitgesloten']){
 const w=structuredClone(sample),clubs=ids.map(id=>w.teams[id]);
 // Keep all seven wage obligations on both branches. An injury can
 // prevent registration even though no contract has expired.
 if(mode==='uitgesloten')for(const t of clubs)for(const p of t.roster.slice(0,3))p.injuredUntil=32;
 const state=new Map(clubs.map(t=>[t.id,{opening:t.cash,loan:t.debt20,low:t.cash,late:0,expected:F.playerCost11(w,t).payroll}]));
 let week=1;
 for(w.day=1;w.day<=172;w.day++){
  F.saleDay9(w);
  if(w.day===17){
   K.registration22(w);w.registered42=w.year;
   for(const t of clubs)assert.equal(!!t.pending22,mode==='uitgesloten');
  }
  if(w.day===D.payDay11(w,week)){
   F.month11(w,week/52);D.payroll21(w,week/52);
   for(const t of clubs){
    const s=state.get(t.id);
    s.low=Math.min(s.low,t.cash);
    if(t.playerDue11||t.salaryDue22)s.late++;
   }
   week++;
  }
  for(const f of w.fixtures)if(f.day===w.day&&state.has(f.h)&&!['intl','friendly'].includes(f.type)){
   F.gameSales9(w,f,w.teams[f.h],w.teams[f.a]);
  }
 }
 assert.equal(week,53);w.day=172;
 for(const t of clubs){
  const s=state.get(t.id),f=t.flows,estimate=F.budgetForecast(w,t).closing;
  F.endSales9(w,t);
  const a=F.settlement(w,t);
  t.ledger={...a,division:4,gate:t.gateIncome||0,payroll:f.playerPaid11||0,prizes:0};
  t.cash+=a.income-F.paidIncome11(w,t)+a.merit+a.transition-a.operating-a.maintenance-a.interest;
  D.financial20(w,t);F.settlePlayers11(w,t);D.settleSalary22(w,t);
  const balance=F.round9(t.cash-(t.playerDue11||0)-(t.salaryDue22||0));
  assert.equal(eur(f.playerCost11),eur(s.expected));
  assert.equal(eur((f.playerPaid11||0)+(t.playerDue11||0)),eur(s.expected));
  // This optional early principal repayment is decided after the quoted
  // operating settlement. The payment also extinguishes actual debt.
  const extra=t.ledger.extraRepayment10||0;
  assert.equal(eur(estimate-extra),eur(balance));
  assert.equal(eur(s.loan+(f.principal20||0)),eur(t.debt20));
  if(t.pending22)assert.equal(a.rights+a.wageAid42+a.relief42+(f.sponsor20||0)+(t.gateIncome||0),0);
  const offer=offers.get(t.id);
  rows.push({club:t.name,land:t.country,modus:mode,lening:eur(s.loan),opening:eur(s.opening),licentie:eur(-f.licence9),
   kandidaten:offer.candidates,loon_eerste:eur(offer.initial),loon_laagste:eur(offer.cheapest),
   ruimte_jaar:eur(offer.annual),ruimte_vroeg:eur(offer.early),raming_bij_gemiste_deelname:eur(offer.missing),
   rechten:eur(a.rights),huur:eur(a.venue42),dienstenbijdrage:eur(a.relief42),loonbijdrage:eur(a.wageAid42),
   thuis:t.commerce9?.count||0,netto_duels:eur(t.ledger.gate+(f.merch9||0)+(f.goods9||0)+(f.catering37||0)+(f.event9||0)),
   sponsor:eur(f.sponsor20||0),loon:eur(f.playerCost11),betaald:eur(f.playerPaid11||0),trainer:eur(f.coachPaid11||0),
   loon_open:eur((t.playerDue11||0)+(t.salaryDue22||0)),te_late_rondes:s.late,laagste_loondag:eur(s.low),
   exploitatie:eur(a.operating),onderhoud:eur(a.maintenance),staf:eur(-(f.staff20||0)),rente:eur(a.interest-(f.finance20||0)),
   afgelost:eur(-(f.principal20||0)),waarvan_extra:eur(extra),schuld:eur(t.debt20),slot:eur(t.cash),na_loon:eur(balance)});
 }
}
const format=row=>Object.values(row).join(';');
writeFileSync(out+'/doorstart-prioriteit44.csv',[Object.keys(rows[0]).join(';'),...rows.map(format)].join('\n')+'\n');
for(const mode of ['ingeschreven','uitgesloten']){
 const group=rows.filter(x=>x.modus===mode);
 console.log({mode,clubs:group.length,landen:new Set(group.map(x=>x.land)).size,positief:group.filter(x=>x.na_loon>=0).length,
  op_tijd:group.filter(x=>!x.te_late_rondes).length,min:Math.min(...group.map(x=>x.na_loon)),max:Math.max(...group.map(x=>x.na_loon)),
  eerste_tekorten:group.filter(x=>x.na_loon<0).map(x=>[x.club,x.na_loon])});
}
