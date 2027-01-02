import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_licence:V,world_competitions:K}=await engine();

const sample=C.createWorld('c4',23901);
const participates=(w,id)=>w.fixtures.filter(f=>f.h===id||f.a===id);
const rejectHigher=(w,t,years)=>{
 t.licence={year:w.year,action:'refuse',points:0,years,ban:true};
 t.watch11={level:6,ban:true,action:'ban',initial:1,sinceYear:1,started:0,deadline:28};
};
for(const [id,title,events] of [['c194','Bordeaux',2],['c165','Spezia',1]]){
 test('H-F03 · '+title+' na weigering van een hoger niveau, afzonderlijke toets van toelating en herstel',()=>{
  const base=structuredClone(sample),t=base.teams[id];
  assert.ok(t.name.includes(title));
  base.day=17;
  t.roster.length=5;
  for(const p of t.roster){p.contract=3;p.injuredUntil=0;p.suspended20=0}
  rejectHigher(base,t,events);
  assert.ok(V.disqualified(t));
  assert.equal(V.permit11(base,t,'loan',0,0).ok,false);
  assert.equal(V.permit11(base,t,'transfer',0,0).ok,false);
  const closed=K.registrationBudget43(base,t);
  const five=structuredClone(base);
  K.registration22(five);five.registered42=five.year;
  assert.ok(!five.teams[id].pending22);
  assert.ok(participates(five,id).length>0);
  assert.ok(V.banned(five.teams[id],five.year));
  // Identical financial history and five signed players. The fifth
  // is unavailable when the season's entry list closes.
  t.roster[4].injuredUntil=18;
  K.registration22(base);base.registered42=base.year;
  assert.ok(t.pending22);
  assert.equal(participates(base,id).length,0);
  base.day=18;t.roster[4].injuredUntil=0;
  assert.equal(K.enrol22(base,t),false);
  assert.ok(closed.absent.payroll>0);
  assert.equal(closed.absent.rights,0);
  assert.equal(closed.absent.sponsor,0);
  assert.equal(closed.absent.gate,0);
  assert.ok(closed.absent.payroll===closed.entered.payroll);
  assert.ok(F.settlement(base,t).rights===0);
  const saved=JSON.parse(JSON.stringify(base));
  const club=saved.teams[id];
  // Isolate next year's eligibility. No fictional earnings, prizes or
  // market deals are generated to fund this second entry attempt.
  saved.year++;saved.day=0;
  K.setupSeason(saved);
  rejectHigher(saved,club,events+1);
  saved.day=17;
  const opening=club.cash;
  const duplicate=structuredClone(saved),unable=duplicate.teams[id];
  unable.roster[4].injuredUntil=18;
  K.registration22(duplicate);duplicate.registered42=duplicate.year;
  assert.equal(participates(duplicate,id).length,0);
  assert.ok(unable.pending22);
  K.registration22(saved);saved.registered42=saved.year;
  assert.ok(!club.pending22);
  assert.ok(participates(saved,id).length>0);
  assert.equal(club.cash,opening);
  assert.equal(club.roster.length,5);
  assert.ok(V.banned(club,saved.year)&&V.disqualified(club));
  assert.equal(V.permit11(saved,club,'transfer',0,0).ok,false);
 });
}

test('27-14 en V-1.06 · zonder kalender blijven bestaande lonen opeisbaar. Dezelfde exploitatie met en zonder buffer',()=>{
 function season(reserve){
  const w=structuredClone(sample),t=w.teams.c234;
  t.roster=t.roster.slice(0,4);
  t.cash=reserve;
  t.policy21={};
  t.start9=F.balance9(w,t).equity;
  F.openBooks(t);
  w.day=1;F.groundYear42(w);F.licence9(w,t);
  let week=1;
  for(w.day=1;w.day<=D.payDay11(w,52);w.day++){
   if(w.day===17){
    K.registration22(w);w.registered42=w.year;
    assert.ok(t.pending22&&!participates(w,t.id).length);
   }
   if(w.day===18)F.saleDay9(w);
   if(w.day===D.payDay11(w,week)){
    F.month11(w,week/52);D.payroll21(w,week/52,t);
    week++;
   }
  }
  w.day=D.payDay11(w,52);assert.equal(week,53);
  const a=F.settlement(w,t);
  assert.equal(a.rights+a.wageAid42+a.relief42+F.gatePlan41(w,t)+F.sponsor9(w,t),0);
  assert.equal(a.income,a.venue42);
  assert.ok(t.flows.playerCost11>0&&a.maintenance>0);
  t.ledger={...a,division:4,gate:0,payroll:t.flows?.playerPaid11||0,prizes:0,leagueNet41:0};
  t.cash=F.round9(t.cash+a.income-F.paidIncome11(w,t)-a.operating-a.maintenance-a.interest);
  D.financial20(w,t);F.settlePlayers11(w,t);D.settleSalary22(w,t);
  const before=V.report11(w,t);
  console.log(t.name,{reserve,rights:a.rights,venue:a.venue42,wages:t.flows.playerCost11,
    paid:t.ledger.payroll,outstanding:before.arrears,maintenance:a.maintenance,cash:t.cash});
  return before;
 }
 const capital=season(100),empty=season(0);
 assert.ok(capital.cash<100&&capital.cash>0&&!capital.arrears);
 assert.ok(empty.cash<0&&empty.arrears>0&&empty.shortfall>0);
});

test('H-054 · onder verscherpt toezicht blijven kosteloze verlengingen en besparingen afzonderlijk toetsbaar',()=>{
 const w=structuredClone(sample),t=w.teams.c234;
 w.day=17;
 t.watch11={level:4,action:'oversight',ban:false,sinceYear:1,started:0,reserve:0,deadline:28};
 assert.equal(V.report11(w,t).restricted,true);
 assert.equal(F.credit9(w,t),0);
 assert.equal(D.renewPermit11(w,t,t.roster[0],0,t.roster[0].week17).ok,true);
 assert.equal(D.renewPermit11(w,t,t.roster[0],0,t.roster[0].week17+.001).ok,false);
 assert.equal(V.permit11(w,t,'loan',0,1).ok,false);
 assert.equal(V.permit11(w,t,'project',0,1).ok,false);
 assert.match(F.loanQuote44(w,t,1).reason,/toezicht/);
});
