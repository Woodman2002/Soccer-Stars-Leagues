import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {world_career:C,world_finance:F,world_licence:V,ui_shared:UI,ui_club_start:I,ui_accounts:A}=await engine('ui/game.js','ui/career.js');
const w=C.createWorld('c16',23901);
test('De korte geldkaart sluit aan op alle kasregels, reserveringen en de getekende lonen van volgend seizoen',()=>{
 for(const t of Object.values(w.teams)){
  const b=F.budgetForecast(w,t),q=V.report11(w,t),plan=F.commitment42(w,t);
  assert.equal(F.round9(I.balanceRows(t,b).reduce((sum,[,n])=>sum+n,0)),b.closing);
  const html=I.money(w,t,b,q,plan);
  const next=plan.rows.find(r=>r.year===w.year+1);
  assert.ok(html.includes('Al toegezegd voor seizoen 2'),t.name);
  assert.ok(html.includes(UI.cash(next.payroll)),t.name);
  assert.ok(html.includes(UI.cash(Math.abs(plan.free))),t.name);
  assert.ok(!/NaN|undefined|Infinity/.test(html));
 }
});
test('Een fractie kleiner dan een halve cent verschijnt nooit als negatief nulbedrag',()=>{
 for(const n of [-0,-1e-12,0]){
  assert.equal(UI.cash(n),UI.cash(0));
 }
 assert.notEqual(UI.cash(-.001),UI.cash(0));
});
test('Een toezegging van honderden euro’s verdwijnt niet door afronden op duizendtallen',()=>{
 const t=w.teams.c16,plan=F.commitment42(w,t);
 const amount=F.round9(plan.rows.reduce((s,r)=>s+(r.remaining?0:r.payroll),0));
 assert.notEqual(amount,Math.round(amount));
 assert.ok(A.business9(w,t).includes(UI.cash(-amount)));
});
test('Klein of groot, een tekort begint met hetzelfde minteken en ontbrekende bedragen blijven onbekend',()=>{
 for(const n of [-.001,-970,-1000,-100000]) {
  for(const display of [UI.cash,UI.shortCash,UI.estimateCash,UI.shortEstimate]){
   assert.match(display(n),/^(?:≈ )?−€\u00a0\d/);
   assert.equal(display(undefined),'–');
   assert.equal(display(NaN),'–');
  }
 }
 assert.equal(UI.shortEstimate(0),'€\u00a00');
 for(const [amount,exact] of [[6965.714,'6.965.714'],[7054.787,'7.054.787'],[3900.22,'3.900.220'],[8350,'8,35 mln'],[76.53245,'76.532,45']]){
  assert.equal(UI.shortCash(amount),'€ '+exact);
  assert.equal(UI.shortEstimate(amount),UI.shortCash(amount));
  assert.equal(UI.estimateCash(amount),UI.cash(amount));
 }
 assert.equal(UI.shortEstimate(-.00000001),UI.shortEstimate(0));
});
test('Een thuisraming toont de andere eindkas en geeft geen vrij geld of extra inkomsten na de laatste verkoop',()=>{
 const copy=structuredClone(w),t=copy.teams.c16;
 const q=V.report11(copy,t),b=F.budgetForecast(copy,t),p=F.commitment42(copy,t);
 const cash=t.cash,home=F.gatePlan41(copy,t,true),end=b.closing;
 const html=I.money(copy,t,b,q,p);
 assert.ok(home>0);
 assert.ok(html.includes(UI.cash(F.round9(end+home))));
 assert.ok(html.includes('Zonder toekomstige kaartverkoop'));
 assert.ok(html.includes(UI.cash(end)));
 assert.ok(html.includes(UI.cash(cash)));
 assert.ok(html.includes('Met de verwachte opbrengst'));
 assert.equal(t.cash,cash);
 assert.equal(b.closing,end);
 assert.equal(F.commitment42(copy,t).free,p.free);
 copy.day=18;F.saleDay9(copy);
 const games=copy.fixtures.filter(f=>f.type==='league'&&f.h===t.id);
 assert.equal(games.length,7);
 for(const f of games){copy.day=f.day;F.gameSales9(copy,f,t,copy.teams[f.a])}
 assert.equal(F.gatePlan41(copy,t,true),0);
 assert.ok(!I.money(copy,t,F.budgetForecast(copy,t),V.report11(copy,t),F.commitment42(copy,t)).includes('Met de verwachte opbrengst'));
});
test('Bericht, clubhistorie en transferbedrag gebruiken dezelfde euro, ook bij schuld en naheffing',async()=>{
 const {world_market:market}=await engine();
 for(const [input,text] of [[-8000,'−€\u00a08.000.000'],[8100,'€\u00a08.100.000'],[undefined,'–'],[NaN,'–'],[0,'€\u00a00'],[-1e-10,'€\u00a00'],[-.000005,'−€\u00a00,01'],[.00007,'€\u00a00,07']]){
  assert.equal(UI.cash(input),text);
  assert.equal(market.cash(input),text);
 }
});
