import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_career:C,world_finance:F,world_facilities:G,world_loans:L,world_licence:V,
 ui_accounts:A,ui_licensing:U,ui_desk:B}=await engine('ui/game.js','ui/career.js');
const original=C.createWorld('c0',23901);
const copy=()=>{
 const w=structuredClone(original);
 return {w,t:w.teams.c0};
};

test('UI-15-01 · op dag nul is het werkelijke resultaat nul, de raming volgt per club de eigen openingsbalans',()=>{
 for(const seed of [23901,23903]){
  const w=seed===23901?original:C.createWorld('c0',seed);
  const signs=new Set();
  for(const t of Object.values(w.teams)){
   const before=JSON.stringify(t),b=F.budgetForecast(w,t),q=A.resultForecast347(w,t,b);
   assert.equal(F.snapshot9(w,t).profit,0);
   assert.equal(q.profit,F.round9(b.closing-t.opening),t.name);
   assert.equal(JSON.stringify(t),before);
   signs.add(Math.sign(q.profit));
  }
  assert(signs.has(-1)&&signs.has(1));
 }
});

test('UI-15-01 · dezelfde vermogensvergelijking bij geld lenen, betalen, media, kaarten, kapitaal en termijnen',()=>{
 const {w,t}=copy();
 t.debt20=1000;t.cash+=1000;
 t.flows.ownerCapital21=22;t.cash+=22;
 t.flows.dividend21=-7;t.cash-=7;
 t.salaryDue22=4;t.playerDue11=3;t.flows.playerCost11=3;
 t.commerce9={year:w.year,deferred:12,remaining:2,members:60,pass:200,money:12};t.cash+=12;
 t.media44={year:w.year,status:'signed',advance:100};t.flows.investor=100;t.cash+=100;
 w.globe20.bills=[{to:'c0',from:'c1',year:1,amount:200},{to:'c2',from:'c0',year:1,amount:105},
  {to:'c0',from:'c2',year:2,amount:80},{to:'c3',from:'c0',year:2,amount:30}];
 const before=JSON.stringify(t),b=F.budgetForecast(w,t),q=A.resultForecast347(w,t,b),lines=Object.fromEntries(q.rows);
 assert.equal(JSON.stringify(t),before);
 assert.equal(lines['Aflossing van de lening'],241);
 assert.equal(lines['Wijziging transfertermijnen'],95);
 assert.equal(lines['Eerder geboekte lonen en vergoedingen'],7);
 assert.equal(lines['Vooruitontvangen seizoenkaarten'],12);
 assert.equal(lines['Eerder ontvangen mediageld'],undefined);
 // Independent closing balance under the budget's own assumptions. The
 // second-year instalments, outstanding loan and media liability survive.
 t.cash=b.closing;t.debt20=759;t.playerDue11=t.salaryDue22=t.commerce9.deferred=0;
 w.globe20.bills=w.globe20.bills.filter(x=>x.year===2);
 assert.equal(q.profit,F.snapshot9(w,t).profit);
});

test('UI-15-01 · afronding herstel is een last, de uitbreiding blijft een bezit',()=>{
 for(const type of ['repair','upgrade']){
  const {w,t}=copy();
  assert(G.buildFacility(w,t,'commerce',type));
  const {cost,due}=t.construction;
  const b=F.budgetForecast(w,t),q=A.resultForecast347(w,t,b);
  assert.equal(q.profit,F.round9(b.closing-t.cash-(type==='repair'?cost:0)));
  w.day=due;G.completeBuildings(w);
  assert(!t.construction);
  t.cash=b.closing;
  assert.equal(q.profit,F.snapshot9(w,t).profit);
 }
});

test('UI-15-01 · aflossing van een verplichte overname met depot en latere termijn telt niet dubbel',()=>{
 const {w,t}=copy(),p=t.roster[0];
 p.loan={owner:'c1',year:1,start:1,share:1,option:90,must28:true,agreed17:{weekly:1,years:2,willing:true},
  purchase42:{trigger:'date',advance:0,deposit:20,later:30}};
 L.loanChange22(w);
 t.flows.depot14=-20;t.cash-=20;
 for(const club of [t,w.teams.c1]){
  const q=A.resultForecast347(w,club),s=F.snapshot9(w,club),b=F.budgetForecast(w,club);
  const lines=Object.fromEntries(q.rows);
  assert.equal(lines['Wijziging transfertermijnen'],club===t?40:-60);
  assert.equal(q.profit,F.round9(s.profit+b.closing-s.cash+(club===t?20:-60)));
 }
 p.loan.must28=false;p.loan.purchase42.trigger='promotion';L.loanChange22(w);
 assert.equal(A.resultForecast347(w,t).profit,null);
 assert.match(A.resultDetails347(A.resultForecast347(w,t)),/voorwaardelijke overname/);
});

test('UI-15-01 · geen raming met ontbrekende openingsbalans of afgesloten boeken',()=>{
 const {w,t}=copy();
 const q=A.resultForecast347(w,t);
 assert.ok(B.reportHTML(w,t).includes('Verwacht resultaat · S1'));
 assert.ok(B.reportHTML(w,t).includes(F.cash(q.profit)));
 assert.ok(A.resultDetails347(q).includes(F.cash(q.profit)));
 delete t.start9;
 assert.equal(A.resultForecast347(w,t).profit,null);
 assert.match(A.resultDetails347(A.resultForecast347(w,t)),/openingsbalans ontbreekt/);
 t.start9=original.teams.c0.start9;
 t.bank10={year:w.year,closed:true};
 assert.equal(A.resultForecast347(w,t).profit,null);
});

test('UI-15-05 / UI-18-01 · jaarbesluit, inschrijving en actuele maatregel zijn afzonderlijke feiten',()=>{
 const {w,t}=copy();
 assert.equal(U.licence346(w,t).title,'Geen besluit');
 w.registered42=w.year;t.licence={year:1,action:'ok'};
 t.pending22=true;
 t.watch11={level:6,ban:true,action:'ban',started:7,sinceYear:1};
 assert.equal(U.licence346(w,t).title,'In orde');
 assert.equal(V.report11(w,t).ban,true);
 assert.match(U.licenceLine347(w,t),/Niet ingeschreven/);
 t.pending22=false;t.watch11=null;t.licence={year:1,action:'points',points:2,ban:true};
 assert.equal(V.report11(w,t).ban,false);
 assert.equal(U.licence346(w,t).title,'−2 punten');
 assert.match(U.clubReport11(w,t),/Licentie · S1 · −2 punten/);
 assert.match(B.reportHTML(w,t),/Licentie · S1 · −2 punten/);
 t.licence={year:2,action:'refuse'};
 assert.equal(U.licence346(w,t).year,2);
 assert.match(U.licenceLine347(w,t),/S2 · Hoger niveau geweigerd.*Inschrijving · S1 · Ingeschreven/);
 const other=w.teams.c1;
 other.licence={year:1,action:'drop'};
 const html=U.clubReport11(w,other);
 assert.match(html,/Licentie · S1 · Degradatie/);
 assert.doesNotMatch(html,/Verwacht resultaat|Eindkas volgens|Dekking van betalingen/);
});

test('UI-15-05 · de export en de kaart tonen de geldende beperking naast het jaarbesluit',()=>{
 const {w,t}=copy();
 t.licence={year:1,action:'points',points:2,ban:true};
 for(const [level,action,status] of [[6,'ban','Transferverbod'],[4,'oversight','Verscherpt toezicht'],[0,null,'Puntenaftrek']]){
  t.watch11=level?{level,action,ban:level===6}:null;
  const q=V.report11(w,t),html=B.reportHTML(w,t),detail=U.clubReport11(w,t);
  assert.equal(U.status46(t,q),status);
  assert.ok(html.includes('Financieel toezicht · '+status+'</h2>'));
  for(const text of [html,detail]){
   assert.ok(text.includes(status));
   assert.ok(text.includes('Licentie · S1 · −2 punten'));
   if(level!==6)assert.doesNotMatch(text,/Transferverbod/);
  }
 }
 t.watch11={level:6,action:'ban',ban:true};t.licence={year:1,action:'ok'};
 const html=B.reportHTML(w,t);
 assert.match(html,/Financieel toezicht · Transferverbod/);
 assert.match(html,/Licentie · S1 · In orde/);
 assert.doesNotMatch(html,/Puntenaftrek|−2 punten/);
});
