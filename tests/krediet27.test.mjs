import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,world_licence:V,world_competitions:K}=await engine();

// Same contracts and lender in every branch. Only the due date varies.
// No matches. This isolates payroll, invoice collection and financing.
const sample=C.createWorld('c4',23901);
sample.day=1;F.saleDay9(sample);
sample.day=17;K.registration22(sample);sample.registered42=sample.year;
sample.day=18;F.saleDay9(sample);
sample.day=20;F.month11(sample,6/52);D.payroll21(sample,6/52);
sample.day=21;for(const t of Object.values(sample.teams))F.accrue10(sample,t);
sample.teams.c4.cash=-200;
sample.globe20.bills=[{year:sample.year,day:22,to:'c35',from:'c4',amount:1000}];
const euros=n=>Math.round(n*1000);
function run(day,human=false){
 const w=structuredClone(sample),t=w.teams.c4,b=w.teams.c35;
 if(human){
  t.owner20='Lokale aandeelhouders';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask,'Loopbaan',t.id);
  assert.match(D.tradeOwner21(w,t,51,ask),/Je bezit/);
  assert.ok(F.human9(w,t));
 }
 const salary=w.private21.cash;
 w.globe20.bills[0].day=day;
 const before=V.report11(w,t),steps={};
 assert.equal(before.liquidity44.day,23);
 assert.equal(before.liquidity44.claims,day<=23?1000:0);
 let debt=0,negative=0;
 for(;w.day<=Math.max(28,day);w.day++){
  if(w.day>21){debt+=euros(t.debt20||0);negative+=euros(Math.max(0,-t.cash))}
  const payer=b.cash;
  D.day20(w);
  if(w.day===day)assert.equal(euros(payer-b.cash),1_000_000);
  D.careerDay21(w);V.distress22(w);
  const a=V.report11(w,t),q=F.charges10(w,t);
  assert.equal(euros(q.overdraftAccrued),Math.round(negative*.04/(w.long16?320:172)));
  assert.equal(euros(q.accrued),Math.round(debt*.055/(w.long16?320:172)));
  assert.equal(q.due,Math.min(q.principal,Math.round(q.principal*.24)+1));
  assert.equal(q.service,F.round9(q.due+q.interest));
  assert.equal(w.globe20.bills.length,Number(w.day<day));
  assert.ok(!t.insolvent22);
  steps[w.day]={cash:euros(t.cash),paid:euros(w.private21.cash-salary),due:euros(a.arrears),
    overdraftInterest:euros(q.overdraftAccrued),debt:euros(q.principal),level:t.watch11?.level||0};
 }
 const oversight=(w.decisions11||[]).filter(x=>x.id===t.id).map(x=>[x.day,x.action]);
 console.log(t.name,day,human?'met zeggenschap':'bestuur',steps[23],steps[day],oversight);
 return steps;
}
test('X-18 · dezelfde schuld vóór en na de loonronde, bankkosten, salaris en werkelijk herstel',()=>{
 const timely=run(22),late=run(24),later=run(31);
 assert.equal(timely[21].cash,-200_000);
 assert.ok(timely[21].level>=2);
 assert.equal(timely[22].level,0);
 assert.equal(timely[22].cash,800_000);
 assert.equal(timely[23].debt,0);
 assert.ok(timely[23].paid>0&&timely[23].overdraftInterest>0);
 assert.ok(late[21].debt>0);
 assert.equal(late[23].paid,timely[23].paid);
 assert.equal(late[23].overdraftInterest,0);
 assert.equal(late[24].cash-late[24].debt,timely[24].cash);
 assert.ok(later[30].due>0);
 assert.equal(later[31].paid-later[30].paid,later[30].due);
 assert.equal(later[31].due,0);
 assert.equal(later[31].debt,later[21].debt);
});
test('27-05 · de bank keert de eigenaar geen ongevraagde lening uit',()=>{
 const user=run(24,true);
 assert.equal(user[21].debt,0);
 assert.equal(user[23].debt,0);
 assert.ok(user[23].due>0);
 assert.equal(user[24].due,0);
 assert.ok(user[24].paid>user[23].paid);
});
