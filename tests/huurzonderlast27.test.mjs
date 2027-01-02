import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_recruitment:R,world_licence:V,
 world_finance:F,world_deals:D,world_loans:L}=await engine();

const start=C.createWorld('c26',23901);
const euro=x=>Math.round(x*1000);
const costs=(w,t)=>[0,.25,.5,.75,1].map(at=>{
 const {weekly,payroll}=F.playerCost11(w,t,at);
 return [euro(weekly),euro(payroll)];
});
function club(){
 const w=structuredClone(start),t=w.teams.c26,o=w.teams.c29;
 // A test of the contract gates. No other clubs are advanced from this
 // reduced squad. Only the four returning players can be registered.
 t.roster.splice(4);t.cash=-3500;t.watch11={level:4};
 const p=o.roster.find(q=>q.name==='Ferdinand Ramdin');
 assert.ok(p&&p.contract>1);
 assert.ok(L.canLend29(w,o,p));
 // De eigenaar rekent met zijn eigen opleidingsverwachting. Zonder
 // trainingsvoorziening is een gratis plaatsing hier net niet haalbaar.
 assert.equal(t.facilities.training,0);
 assert.equal(D.potential12(w,o,p).estimate,38);
 assert.equal(L.loanFee12(w,p,0,false,o,t),1);
 assert.equal(K.registrationGap42(w,t),1);
 t.facilities.training=1;
 assert.equal(L.loanFee12(w,p,0,false,o,t),0);
 assert.equal(K.registrationGap42(w,t),1);
 assert.ok(F.budgetForecast(w,t).closing<0);
 const terms=L.loanTerms(w,o.id,p.id,0,false);
 assert.equal(terms.fee,0);
 assert.ok(L.offer27(w,o,t,p,0,false,null,2).ok);
 return {w,t,o,p,terms};
}
test('Dezelfde vijfde speler met één huursom van € 1.000 of volledige dekking door de verhuurder',()=>{
 const {w,t,o,p}=club();
 t.facilities.training=0;
 const quote=L.loanTerms(w,o.id,p.id,0,false);
 assert.equal(quote.fee,1);
 assert.ok(!L.loanPermit11(w,t,p,quote).ok);
 assert.ok(!L.borrow(w,o.id,p.id,0,false));
 assert.ok(o.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(K.registrationGap42(w,t),1);
 assert.equal(t.cash,-3500);
 t.facilities.training=1;
 assert.equal(L.loanTerms(w,o.id,p.id,0,false).fee,0);
 assert.ok(L.borrow(w,o.id,p.id,0,false));
 assert.equal(t.cash,-3500);
 assert.equal(K.registrationGap42(w,t),0);
});
test('Volledig betaald door de verhuurder. De vijfde speler telt één keer, geen extra factuur',()=>{
 const {w,t,o,p,terms}=club();
 p.terms20={...p.terms20,appearance:2,goal28:3,title28:5,europe28:7,promotion:11};
 const check=L.loanPermit11(w,t,p,terms);
 assert.ok(check.ok,check.reason);
 assert.match(check.warning,/tekort/);
 const [home,away,initial,employer]=[costs(w,o),costs(w,t),F.budgetForecast(w,t),F.budgetForecast(w,o)];
 const cash=[t.cash,o.cash],seats=[L.availablePlaces(w,t),L.availablePlaces(w,o)];
 assert.ok(L.borrow(w,o.id,p.id,0,false));
 assert.ok(!o.roster.includes(p)&&t.roster.includes(p));
 assert.equal(t.roster.filter(x=>x.id===p.id).length,1);
 assert.deepEqual([L.availablePlaces(w,t),L.availablePlaces(w,o)],[seats[0]-1,seats[1]]);
 assert.ok(K.eligible22(w,t));
 assert.deepEqual(costs(w,o),home);assert.deepEqual(costs(w,t),away);
 for(const [club,before] of [[t,initial],[o,employer]]){
  const after=F.budgetForecast(w,club);
  for(const key of ['payroll','remaining11','closingSize45','operations','maintenance','bonuses45','closing'])
   assert.equal(euro(after[key]),euro(before[key]),key);
 }
 D.record20(w,t,p,{type:'league',sc:[2,0]},{playerEvents:[[{goals:2}],[]]},0,0,20);
 assert.equal(o.flows.bonus,-8);assert.ok(!t.flows.bonus);
 assert.equal(euro(o.cash),euro(cash[1])-8000);assert.equal(t.cash,cash[0]);
 assert.equal(L.settlement42(w,p.loan,1).net,0);
 assert.equal(L.settlement42(w,p.loan,2).net,0);
 w.day=172;L.returnLoans(w);
 assert.ok(o.roster.includes(p)&&!t.roster.includes(p)&&!p.loan);
 assert.deepEqual(costs(w,o),home);assert.deepEqual(costs(w,t),away);
 assert.equal(t.cash,cash[0]);assert.equal(K.registrationGap42(w,t),1);
 assert.deepEqual([L.availablePlaces(w,t),L.availablePlaces(w,o)],seats);
});
test('Wettelijke uitsluiting, ontbrekende wedstrijden en een volle lijst blijven beslissend',()=>{
 const {w,t,p,o,terms}=club();
 for(const [mode,configure] of [
  ['verbod',()=>t.watch11={level:6,ban:true}],
  ['failliet',()=>t.insolvent22=true],
  ['geen wedstrijden',()=>t.withdrawn22=w.year]
 ]){
  configure();
  assert.ok(!L.loanPermit11(w,t,p,terms).ok,mode);
  assert.ok(!L.borrow(w,o.id,p.id,0,false),mode);
  assert.ok(o.roster.includes(p));
  t.watch11={level:4};delete t.insolvent22;delete t.withdrawn22;
 }
 const available=L.availablePlaces(w,t);
 for(let i=0;i<available;i++)t.roster.push({...t.roster[0],id:'test'+i});
 assert.equal(L.availablePlaces(w,t),0);
 assert.equal(L.loanTerms(w,o.id,p.id,0,false),null);
 assert.ok(!L.borrow(w,o.id,p.id,0,false));
});
test('Een positieve betaling, loonaandeel, afkoop of kooprecht krijgt geen uitzondering',()=>{
 const {w,t,p,o,terms}=club();
 const agreed17={years:1,weekly:.1,willing:true};
 for(const x of [{fee:.001},{share:.5},{option:1,agreed17},{option:1,agreed17,must28:true},
   ...Object.keys(L.triggers42).map(trigger=>({option:1,agreed17,purchase42:{trigger,games:1,deposit:0,advance:0,later:0}}))]){
   const v={...terms,...x};
   assert.equal(L.loanPermit11(w,t,p,v).ok,false,JSON.stringify(x));
   assert.equal(F.commitment42(w,t,p,L.budget42(v)).ok,false,JSON.stringify(x));
 }
 const custom={...L.offer27(w,o,t,p,0,false,null,2).proposed,rights:2,penalty42:1};
 const priced=L.priced28(w,t,p,terms,custom,2);
 assert.equal(L.budget42(priced).penalty42,1);
 assert.equal(L.loanPermit11(w,t,p,priced).ok,false);
 assert.equal(L.borrow(w,o.id,p.id,0,false,custom),false);
 assert.ok(o.roster.includes(p));
 for(const extra of [{instalment:.001},{options20:{goal28:1}},{penalty42:1},{weekly:.001}]){
  assert.ok(!F.commitment42(w,t,p,{...L.budget42(terms),...extra}).ok,JSON.stringify(extra));
 }
});
test('Een kortere looptijd bewaart de huursom in het laatste contractjaar',()=>{
 const {w,t,p,o,terms}=club();
 p.contract=1;
 assert.ok(!L.loanPermit11(w,t,p,terms).ok);
 const short=L.loanTerms(w,o.id,p.id,0,false);
 assert.equal(short.end42,L.halfLoanEnd42(w));
 assert.equal(short.fee,3);
 assert.ok(!L.loanPermit11(w,t,p,short).ok);
 assert.ok(!L.borrow(w,o.id,p.id,0,false));
 assert.ok(o.roster.includes(p)&&!t.roster.includes(p));
});
test('Een ontbrekende kasdekking op een eerdere factuur blijft zichtbaar',()=>{
 const {w,t,p,o,terms}=club();
 w.globe20.bills.push({year:w.year+1,to:t.id,from:o.id,amount:101});
 const plan=F.commitment42(w,t,p,L.budget42(terms));
 assert.ok(plan.ok&&plan.warning);
 assert.equal(plan.rows[1].instalments,101);
 assert.ok(plan.rows[1].dayOne44<0);
 assert.equal(F.commitment42(w,t,p,{...L.budget42(terms),instalment:.001}).ok,false);
 assert.ok(L.borrow(w,o.id,p.id,0,false));
 assert.equal(F.commitment42(w,t).rows[1].instalments,101);
 assert.equal(t.cash,-3500);
});
test('Na een zoekcontact krijgt een andere club dezelfde kans zonder vrij budget',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c26,o=w.teams.c229;
 t.roster.splice(4);t.cash=-3500;t.watch11={level:4};
 const p=o.roster.find(q=>q.name==='Youssouf Legrand');
 assert.ok(R.mandate14(w,t)&&L.canLend29(w,o,p));
 assert.equal(L.loanFee12(w,p,0,false,o,t),0);
 const d=R.view14(w,t),need=R.recruitmentNeed(t,d),build=R.building42(w,t,need);
 assert.ok(R.spending44(t,d,w)<0);
 const report=R.report9(w,t,p);
 assert.ok(L.interest42(t,report,0,need).interest>0);
 assert.equal(L.interest42(t,report,.001,need).interest,-Infinity);
 assert.equal(R.recruitScore(t,report,0,need),-Infinity);
 const options={seen:new Set([p.id]),pledged:new Set(),heldBids:0,heldPay:0,held:build.committed,
  weeks:build.weeks,choices:[]};
 const desk=D.loanSearch42(w);
 assert.ok(desk.offers.some(x=>x.p===p));
 const bids=desk.shortlist(t,d,need,options);
 assert.equal(bids.length,1);
 assert.equal(bids[0].p,p);assert.equal(bids[0].fee,0);assert.equal(bids[0].share,0);assert.ok(!bids[0].option);
 options.discussed=new Set([p.id]);
 // The settlement repeats attestation. A newly issued prohibition is
 // definitive, even after the player was already shortlisted.
 t.watch11={level:6,ban:true};
 desk.settle(new Map([[t,options]]));
 assert.ok(!t.roster.includes(p)&&o.roster.includes(p));
 t.watch11={level:4};
 D.loanSearch42(w).settle(new Map([[t,options]]));
 assert.ok(t.roster.includes(p)&&!o.roster.includes(p));
 assert.equal(p.loan.fee,0);assert.equal(p.loan.share,0);assert.equal(p.loan.option,null);
 assert.equal(t.cash,-3500);assert.equal(K.registrationGap42(w,t),0);
});
test('Een boedel wikkelt een huur zonder kosten af buiten de eigen spelersrechten en de loonclaim',()=>{
 const {w,t,p,o}=club();
 F.accrue10(w,t);
 const before=structuredClone(w);
 assert.ok(L.borrow(w,o.id,p.id,0,false));
 const audit=x=>{
  x.teams[t.id].cash=-1e7;
  x.day=21;V.distress22(x);
  x.day=35;V.distress22(x);
  assert.ok(x.teams[t.id].insolvent22);
  return x.estates22.find(e=>e.id===t.id);
 };
 const a=audit(w),b=audit(before);
 assert.ok(o.roster.includes(p)&&!p.loan);
 assert.ok(!a.released11.includes(p.id));
 assert.deepEqual(a.released11,b.released11);
 for(const key of ['wages','players','unpaidPlayers11','unpaid','debt','paid11','unpaidCoach'])
  assert.equal(a[key],b[key],key);
});

test('Volledige financiering volgt uit de licentie. Een lening, maandlast en koopoptie blijven afzonderlijke beslissingen',()=>{
 const {w,t,p,o,terms}=club();
 assert.equal(L.supportedOnly49(w,t),true);
 assert.ok(L.loanPermit11(w,t,p,terms).ok);
 assert.ok(!L.loanPermit11(w,t,p,{...terms,fee:1}).ok);
 assert.ok(!L.loanPermit11(w,t,p,{...terms,share:.5}).ok);
 t.cash=100;t.watch11={level:4};
 assert.equal(L.supportedOnly49(w,t),false);
 t.watch11={level:5};
 assert.equal(L.supportedOnly49(w,t),true);
 t.watch11={level:6,ban:true};
 assert.equal(L.supportedOnly49(w,t),false);
 assert.ok(!L.loanPermit11(w,t,p,terms).ok);
 t.watch11=null;
 assert.equal(L.supportedOnly49(w,t),false);
 assert.equal(p.loan,undefined);
 assert.ok(o.roster.includes(p));
});

test('Speelkansen onderzoeken met de eerste indruk zonder kennis van het loon, de aanleg of de toekomstige keuze',()=>{
 const {w,t,p}=club();
 const report=R.report9(w,t,p);
 const view={...report,potential:85,contract:3};
 const ask=(record,scout,at)=>L.developmentLead49(w,t,record,scout,at);
 const row=new Proxy({mood17:{recent:[.2,.1]}},{get(o,key){
  assert.equal(key,'mood17','verborgen veld '+String(key));return o[key];
 }});
 const estimate=ask(row,view,3);
 assert.ok(estimate>0&&estimate<1);
 assert.ok(ask(row,view,10)<estimate);
 assert.ok(ask(row,{...view,contract:2},3)<estimate);
 assert.equal(ask(row,{...view,contract:1},3),0);
 assert.equal(ask({mood17:{recent:[1,1]}},view,4),0);
 assert.equal(ask(row,{...view,potential:1},3),0);
});

test('Een mislukt huurgesprek verandert de volgorde, nooit de mogelijkheid om later alsnog te tekenen',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c26,o=w.teams.c229;
 t.roster.splice(4);t.cash=-3500;t.watch11={level:4};
 const p=o.roster.find(q=>q.name==='Youssouf Legrand');
 const d=R.view14(w,t),need=R.recruitmentNeed(t,d),build=R.building42(w,t,need);
 const options={seen:new Set([p.id]),pledged:new Set(),heldBids:0,heldPay:0,held:build.committed,
  weeks:build.weeks,choices:[],calls49:{entries:[[p.id,o.id,w.day]]}};
 const desk=D.loanSearch42(w);
 options.calls49.entries.push(null,{},[p.id,o.id,w.day+1],[p.id,o.id,-1],[p.id,1,0]);
 const today=desk.shortlist(t,d,need,options);
 assert.deepEqual(options.calls49.entries,[[p.id,o.id,w.day]]);
 assert.equal(today[0]?.p,p);
 assert.equal(today[0].fee,0);
 assert.equal(today[0].share,0);
 assert.equal(t.loanCalls49,undefined);
 assert.equal(t.cash,-3500);
 assert.ok(o.roster.includes(p));
});
