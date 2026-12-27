import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_loans:L}=await engine();
const sample=C.createWorld('c0',23901);

// Read the contract, not the forecast or the accrual calculator. Barcelona
// supplies 80 whole hours, one by week 1 and three by week 2. A share of
// the annual hire would be €60 per week, not the earned €39 and €78.
function delivered(t,weeks=1){
 const f=t.site37.field44,l=t.site37.letting42;
 assert.deepEqual([f.hours,f.rate,f.cost,l.rate],[80,55,16,1501.26]);
 const rent=t.pending22&&!l.independent44?0:1501.26*weeks/52;
 const rights=t.pending22?0:18714*weeks/52;
 return F.round9(rights+rent+Math.floor(80*weeks/52)*.039);
}

test('De eerste loonreserve gebruikt uitsluitend de vaste betaling die vóór de lonen binnenkomt',()=>{
 const w=structuredClone(sample),clubs=Object.values(w.teams);
 const plans=clubs.map(t=>{
  const before=structuredClone(t),pay=F.shortTerm42(w,t);
  const cover=F.payCoverage42(w,t,pay);
  assert.equal(cover,F.payCoverage42(w,t));
  assert.deepEqual(t,before);
  assert.ok(F.round9(pay.total-cover)>=pay.licence);
  return {pay,cover};
 });
 w.day=3;
 F.month11(w,1/52);
 D.payroll21(w,1/52);
 for(const [i,t] of clubs.entries()){
  const {pay,cover}=plans[i];
  assert.equal(cover,F.round9(Math.min(pay.players+pay.coach,F.paidIncome11(w,t))),t.name);
 }
});

test('Alleen het actieve sponsorminimum telt mee, zonder latere bonussen of dubbele termijn',()=>{
 const w=structuredClone(sample),t=w.teams.c102;
 t.roster[0].week17=5000;
 t.sponsor42={year:w.year,signed:{partner:'vast',deal:520}};
 const first=delivered(t);
 assert.ok(first>0);
 assert.equal(F.payCoverage42(w,t),first);
 t.commerce9={year:w.year,partner:'publiek',deal:520,earned42:5000};
 const sponsor=F.round9(520*.54/52);
 assert.equal(F.payCoverage42(w,t),F.round9(first+sponsor));
 w.day=3;
 const total=F.round9(delivered(t,2)+2*sponsor);
 assert.equal(F.payCoverage42(w,t),total);
 F.month11(w,1/52);
 assert.equal(F.paidSponsor11(w,t),sponsor);
 assert.equal(F.payCoverage42(w,t),F.round9(total-first-sponsor));
 w.day=7;
 F.month11(w,2/52);
 assert.equal(F.round9(F.paidIncome11(w,t)+F.paidSponsor11(w,t)),total);
});

test('Geen verrekening met een achterstand, licentie, termijn of nog te verdienen inschrijving',()=>{
 const w=structuredClone(sample),t=w.teams.c102;
 t.playerDue11=10;t.salaryDue22=5;t.cash=17;
 w.globe20.bills.push({year:w.year,day:0,to:t.id,from:'c0',amount:2});
 const pay=F.shortTerm42(w,t);
 assert.ok(F.payCoverage42(w,t,pay)>0);
 assert.ok(F.round9(pay.total-F.payCoverage42(w,t,pay))>=17);
 assert.equal(F.dueNow42(w,t),2);
 assert.ok(F.commitment42(w,t,w.free[0],{weekly:1,years:1,fee:1}).hard);
 assert.equal(t.cash,17);
 const pending=structuredClone(t);pending.pending22=true;
 const lease=pending.site37.letting42;
 assert.ok(lease.independent44&&lease.rate>0);
 assert.equal(F.settlement(w,pending).rights,0);
 const rental=delivered(pending);
 assert.equal(rental,28.909);
 assert.equal(F.payCoverage42(w,pending,pay),rental);
 const clone=structuredClone(w);clone.day=3;clone.teams.c102=structuredClone(pending);
 F.month11(clone,1/52);
 assert.equal(F.paidIncome11(clone,clone.teams.c102),rental);
 delete lease.independent44;
 // A legacy room lease depends on registration. An independent field
 // contract, if present, still accrues. A real old save has neither.
 assert.equal(F.payCoverage42(w,pending,pay),.039);
 delete pending.site37.field44;
 assert.equal(F.payCoverage42(w,pending,pay),0);
 for(const fields of [{insolvent22:true},{withdrawn22:w.year},
  {bank10:{year:w.year,closed:true}}]){
  assert.equal(F.payCoverage42(w,{...t,...fields},pay),0);
 }
 assert.equal(F.payCoverage42({...w,finished:true},t,pay),0);
});

test('Bij twee open loondagen betaalt een later sponsorbedrag geen al verschuldigd loon',()=>{
 const w=structuredClone(sample),t=w.teams.c102;
 w.day=3;
 const first=delivered(t);
 t.commerce9={year:w.year,partner:'vast',deal:52000};
 t.flows={sponsor20:1000};
 const today=F.round9(F.playerCost11(w,t,1/52).payroll+D.dueSalary10(w,t.boss20.deal21,1/52));
 const pay=F.shortTerm42(w,t);
 assert.ok(today>first&&pay.day===7);
 assert.equal(F.payCoverage42(w,t,pay),F.round9(pay.players+pay.coach-today+first));
});

test('Korte huur volgt betaalweken, met hetzelfde eindbedrag voor en na terugkeer',()=>{
 for(const long16 of [false,true]){
  const w=structuredClone(sample),{c0:b,c1:s}=w.teams,p=s.roster.at(-1);
  w.long16=long16;w.day=5;
  s.roster=[p];b.roster=[];
  p.contract=1;p.week17=2;
  const end42=long16?160:86,start=w.day;
  const terms={loan:true,share:.5,fee:0,start,end42};
  const part=D.portion11(w,start);
  const away=F.round9(52*(.5-part));
  const check=F.commitment42(w,b,p,terms);
  assert.equal(check.rows[0].payroll,away);
  assert.equal(check.rows[1].payroll,0);
  assert.equal(F.commitment42(w,b,p,{...terms,end42:undefined}).rows[0].payroll,F.round9(52*(1-part)));
  p.loan={owner:s.id,year:w.year,...terms,paused17:p.mood17};
  b.roster.push(s.roster.pop());L.loanChange22(w);
  const verify=()=>{
   assert.equal(F.playerCost11(w,b).payroll,away);
   assert.equal(F.playerCost11(w,s).payroll,F.round9(104-away));
   assert.equal(F.budgetForecast(w,b).payroll,away);
   assert.equal(F.budgetForecast(w,s).payroll,F.round9(104-away));
  };
  verify();
  assert.equal(F.playerCost11(w,b).weekly,1);
  assert.equal(F.playerCost11(w,s).weekly,1);
  const avg=(.5-part)/(1-part);
  assert.equal(F.wagePlan10(w,b).weekly,avg);
  assert.equal(F.wagePlan10(w,s).weekly,2-avg);
  w.day=end42-1;
  assert.equal(F.shortTerm42(w,b).players,away);
  w.day=end42;
  const next=F.shortTerm42(w,b);
  assert.equal(next.players,away);
  assert.equal(F.shortTerm42(w,s).players,F.round9(54-away));
  assert.equal(F.playerCost11(w,b).weekly,0);
  assert.equal(F.playerCost11(w,s).weekly,2);
  assert.ok(L.finishShort42(w).length);
  assert.ok(s.roster.includes(p)&&!p.loan);
  verify();
  for(const t of [s,b])F.accruePlayers11(w,t,.5);
  assert.equal(F.shortTerm42(w,b).players,0);
  assert.equal(F.shortTerm42(w,s).players,2);
  for(const t of [s,b])F.accruePlayers11(w,t,1);
  assert.equal(b.flows.playerCost11,away);
  assert.equal(s.flows.playerCost11,F.round9(104-away));
 }
});
