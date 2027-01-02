import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A,ui_licensing:L,world_career:C,world_finance:F,world_deals:D,world_licence:Q}=await engine('ui/game.js','ui/heritage42.js');
const sample=C.createWorld('c0',23901);
function inspect(w,t){
 const q=Q.report11(w,t),plan=F.commitment42(w,t);
 const shown=A.available49(w,t,q,plan);
 assert.equal(F.round9(shown.free),plan.free);
 const flow=L.paymentEvents49(w,t,q.liquidity44);
 assert.equal(F.round9(flow.events.reduce((s,e)=>s+e.n,0)),q.liquidity44.obligations);
 assert.equal(F.round9(shown.sum-shown.pending),F.round9(flow.first.reduce((s,e)=>s+(e.reserved?e.n:0),0)));
 return shown;
}
test('De eerste betalingsdatum bevat precies de licentie, vervallen achterstand en termijnen op die dag',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.globe20.bills.push({year:w.year,day:1,to:t.id,from:'c1',amount:3},{year:w.year+1,day:1,to:t.id,from:'c1',amount:5});
 t.cash=8+F.licenceCost42;
 const shown=inspect(w,t);
 assert.deepEqual(shown.first.map(e=>e.name),['Licentiekosten','Transfertermijn']);
 assert.equal(shown.reserved,8);
 assert.equal(shown.sum,3+F.licenceCost42);
 assert.equal(shown.pending,F.licenceCost42);
 assert.ok(shown.enough,'De eerste termijn is al gereserveerd.');
 assert.equal(shown.covered,3);
 assert.equal(shown.after,0);
 t.cash-=.001;
 assert.equal(inspect(w,t).enough,false,'Een latere termijn moet ook nog worden betaald.');
 t.playerDue11=.133;
 const late=inspect(w,t);
 assert.equal(late.first[0].name,'Loonachterstand');
 assert.equal(late.sum,.133);
 assert.equal(late.reserved,8.133);
 assert.equal(late.pending,0);
 assert.equal(late.covered,.133);
 assert.equal(F.round9(late.after),F.round9(t.cash-8.133));
});
test('Een loonronde op de huidige ochtend en de volgende loonronde blijven afzonderlijk vóór en na betaling',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 const today=D.payDay11(w,1),later=D.payDay11(w,2);
 w.day=today-1;
 for(const x of Object.values(w.teams))x.licenceYear9=w.year;
 const plans=new Map();
 for(const x of Object.values(w.teams)){
  const pay=F.shortTerm42(w,x);
  assert.equal(pay.day,today);
  plans.set(x,F.round9(pay.coach+pay.players));
 }
 w.day=today;
 for(const [x,expected] of plans){
  const events=L.paymentEvents49(w,x,F.bridgeLine44(w,x));
  assert.equal(events.first[0].day,today);
  assert.equal(events.first[0].name,'Loonronde');
  assert.equal(events.summary,expected,x.name);
  assert.equal(events.events.at(-1).day,later);
 }
 const first=inspect(w,t);
 assert.equal(first.sum,plans.get(t));
 assert.ok(L.clubReport11(w,t).includes('Loonronde · nu te betalen</span><b>'+F.cash(first.sum)));
 const portion=D.portion11(w);
 F.month11(w,portion);
 D.payroll21(w,portion);
 assert.equal(F.round9(t.flows.playerCost11+w.private21.contract.paid),first.sum);
 const second=inspect(w,t);
 assert.equal(second.first[0].day,later);
 assert.equal(second.sum,F.shortTerm42(w,t).total);
 assert.ok(!L.clubReport11(w,t).includes('Loonronde · nu te betalen'));
 const before=JSON.stringify(w);
 const loaded=JSON.parse(before);
 assert.deepEqual(inspect(loaded,loaded.teams.c0),second);
 assert.equal(JSON.stringify(w),before);
});
test('Ook een eerder geboekte cent blijft zichtbaar in de vrije kas. Een jaar zonder betalingsdatum verzint geen rekening',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.cash=10.12345;
 assert.equal(inspect(w,t).free,t.cash);
 assert.equal(inspect(w,t).after,t.cash-F.licenceCost42);
 assert.equal(A.available49(w,t,{},null).first.length,0);
});
test('De prognose begint bij de geboekte kas en verwerkt een betaalde loonronde, openstaand loon en facturen elk eenmaal',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=D.payDay11(w,1);
 t.licenceYear9=w.year;
 F.month11(w,1/52);
 D.payroll21(w,1/52);
 t.playerDue11=.125;
 w.globe20.bills.push({year:w.year,day:7,to:t.id,from:'c1',amount:3},
  {year:w.year,day:18,to:'c7',from:t.id,amount:7},
  {year:w.year+1,day:1,to:t.id,from:'c9',amount:16});
 const budget=F.budgetForecast(w,t),html=A.payrollForecast49(w,t,budget);
 assert.equal(budget.remaining11,F.round9(budget.payroll-t.flows.playerCost11+t.playerDue11));
 assert.equal(budget.instalments,4);
 assert.equal(inspect(w,t).reserved,19.125);
 for(const value of [budget.payroll,-t.flows.playerCost11,t.playerDue11,-3,7,4])
  assert.ok(html.includes(F.cash(value)),F.cash(value));
 assert.ok(html.includes('Nog te betalen</span><b class="plus">'+F.cash(budget.remaining11)),html);
 assert.ok(!html.includes(F.cash(-16)));
 const b=budget;
 assert.equal(b.closing,F.round9(t.cash+b.income-b.fixed11+b.merit-b.remaining11+b.commercial-b.operations-b.maintenance-b.licence+
  b.instalments+b.proceeds-b.purchases-b.bonuses45-b.refund45+b.financing-b.interest));
});
