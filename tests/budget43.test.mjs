import {oudeBeginstand} from './beginstand.mjs';
// De oude lonen en kasraming bepalen de tekorten in België en de twee vaste premies op dag 111.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A,world_finance:U}=await engine('ui/game.js','ui/month.js');
const {world_abroad:B,world_market:M,world_career:C,world_finance:F,world_deals:D,world_licence:V,world_competitions:K}=await engine();
const sample=C.createWorld('c0',23901);
const money=F.round9;

// Recreate the quoted deficits at opening, not the missing S11 saves.
// Hold forecasts constant and isolate an existing, uncompensated deficit.
function fixture(deinze=false){
 const w=oudeBeginstand(23901),t=w.teams[deinze?'c235':'c233'],p=t.roster[0];
 t.board20.risk=0;
 for(const q of t.roster.slice(0,7))q.contract=1;
 p.week17=deinze?.183:.078;t.cash=deinze?9.05:34.07;
 const terms={renew:true,weekly:deinze?.183:.055,years:deinze?3:4,fee:0};
 return {w,t,p,terms,quote:(edit={})=>F.commitment42(w,t,p,{...terms,...edit})};
}

for(const deinze of [false,true])test((deinze?'Deinze':'Tubize')+' · tekort behouden of verkleinen, nieuwe jaren apart beoordelen',()=>{
 const {w,t,p,terms,quote}=fixture(deinze);
 const snapshot=structuredClone(t),before=F.commitment42(w,t),plan=quote();
 assert.equal(before.rows[0].cash,deinze?-11.938:-5.573);
 assert.equal(plan.rows[0].cash,deinze?-11.938:-4.377);
 assert.equal(plan.rows[0].without,before.rows[0].cash);
 assert.match(plan.warning,/jaarafrekening/);
 assert.equal(plan.hard,'');
 assert.ok(plan.ok&&D.renewPermit11(w,t,p,0,terms.weekly,terms).ok);
 assert.ok(plan.rows.slice(1).every(row=>row.cash>0));
 const years=F.paymentCalendar43(w,t,p,terms);
 assert.deepEqual(years,U.paymentCalendar43(w,t,p,terms));
 assert.equal(years.length,terms.years);
 let expected=0;
 for(const [index,year] of years.entries()){
  const days=year.events.filter(e=>e.kind==='pay');
  assert.equal(days.length,52);
  for(const [i,event] of days.entries()){
   assert.equal(event.day,D.payDay11(w,i+1));
   expected=money(expected+(index===0?p.week17:0)-terms.weekly);
   assert.equal(event.delta,expected);
  }
  assert.equal(year.events.at(-1).delta,expected);
  assert.equal(year.events.at(-1).cash,plan.rows[index].cash);
  assert.equal(plan.rows[index].delta,expected);
  if(before.rows[index])assert.equal(plan.rows[index].without,before.rows[index].cash);
 }
 assert.equal(years[0].first.kind,'close');
 assert.equal(years[0].deepest.day,172);
 assert.equal(years[1].recovery.day,deinze?36:13);
 const html=A.commitment42(w,t,p,terms);
 assert.match(html,/Eerste minstand · afrekening · 24 dec 2026/);
 assert.match(html,/Eindsaldo zonder voorstel/);
 assert.doesNotMatch(html,/undefined|NaN|Infinity|geen toestemming/);
 assert.deepEqual(t,snapshot);
 assert.deepEqual(F.paymentCalendar43(JSON.parse(JSON.stringify(w)),t,p,terms),years);
});

test('Goedkoper per week · tekengeld, een tekort vóór de eerste betaaldag en een latere termijn apart',()=>{
 const {w,t,p,terms,quote}=fixture();
 assert.ok(quote({fee:1}).ok);
 assert.ok(quote({fee:35}).hard);
 assert.match(A.commitment42(w,t,p,{...terms,fee:35}),/Directe betaling onmogelijk/);
 const deferred=quote({instalment:75});
 assert.ok(!deferred.ok&&!deferred.hard&&deferred.rows[1].cash<0);
 assert.match(deferred.reason,/seizoen 2/);
 const schedule=F.paymentCalendar43(w,t,p,{...terms,instalment:75});
 assert.equal(schedule[1].events.find(e=>e.day===1).delta,-73.804);
 t.cash=2.5;
 const risk=quote({fee:1});
 assert.ok(risk.rows[0].delta>0&&!risk.hard&&!risk.ok);
 const [first]=F.paymentCalendar43(w,t,p,{...terms,fee:1});
 assert.deepEqual([first.first.day,first.first.cash,first.first.without],[1,-.5,.5]);
 assert.equal(first.recovery.kind,'pay');
 assert.ok(quote().ok);
 w.owner21={active:t.id};
 assert.ok(quote({fee:1}).ok&&quote({fee:1}).warning);
 assert.ok(!quote({fee:1,delegated:true}).ok);
 t.watch11={level:5};
 assert.ok(!D.renewPermit11(w,t,p,1,terms.weekly,terms).ok);
 assert.match(A.commitment42(w,t,p,{...terms,fee:1}),/Licentievoorwaarden/);
});

test('Oud loon tot de handtekening, nieuw loon erna. Betaaldagen sluiten aan bij de echte boeken',()=>{
 const {w,t,p,terms}=fixture();
 // Isolate recurring flows. No market, fixture, scouting or project.
 w.teams={[t.id]:t};
 w.day=1;F.licence9(w,t);
 for(let i=1;i<=2;i++){
  w.day=D.payDay11(w,i);F.month11(w,i/52);D.payroll21(w,i/52,t);
 }
 w.day=8;
 const [schedule]=F.paymentCalendar43(w,t,p,terms);
 const later=schedule.events.filter(e=>e.kind==='pay');
 assert.equal(later.length,50);
 assert.equal(later[0].delta,money((p.week17-terms.weekly)*52*(3/52-D.portion11(w))));
 F.splitPastWages(w,t,p.week17,t,terms.weekly);
 p.week17=terms.weekly;p.contract=terms.years;
 for(const [i,e] of later.entries()){
  w.day=e.day;F.month11(w,(i+3)/52);D.payroll21(w,(i+3)/52,t);
  assert.ok(Math.abs(money(t.cash-(t.playerDue11||0)-(t.salaryDue22||0)-e.cash))<=.001);
 }
 assert.equal(F.paymentCalendar43(w,t,p,terms)[0].events.at(-1).delta,0);
});

test('Loonachterstand blijft na boeksluiting eenmaal verschuldigd, ook bij een volgend voorstel',()=>{
 const {w,t}=fixture();
 w.day=172;w.finished=true;t.bank10={year:w.year,closed:true};
 const base=F.commitment42(w,t);
 t.playerDue11=4.5;t.salaryDue22=1.5;
 const next=F.commitment42(w,t);
 assert.equal(money(base.rows[0].cash-next.rows[0].cash),6);
 assert.equal(F.paymentCalendar43(w,t)[0].events[0].cash,money(t.cash-6));
});

test('Doorstart bij twee Belgische clubs · veertien losse voorstellen en beide volgordes van een pakket',()=>{
 const w=structuredClone(sample),clubs=[w.teams.c233,w.teams.c235];
 for(const t of clubs)t.cash=-1e7;
 w.day=21;V.distress22(w);w.day=35;V.distress22(w);
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 for(const team of clubs){
  const t=w.teams[team.id];
  assert.equal(t.roster.length,7);
  const review=p=>F.commitment42(w,t,p,{renew:true,weekly:p.week17,years:2});
  const snapshot=structuredClone(t);
  for(const p of t.roster){
   const solo=review(p);
   assert.ok(solo.ok&&!solo.hard);
   assert.equal(solo.rows[0].delta,0);
   assert.equal(solo.rows[1].delta,money(-52*p.week17));
  }
  assert.deepEqual(t,snapshot);
  const refused=[];
  for(const order of [t.roster,t.roster.toReversed()]){
   for(const p of t.roster)p.contract=1;
   let committed=0;
   for(const p of order){
    const proposal=review(p);
    assert.equal(proposal.rows[1].payroll,money(committed+52*p.week17));
    // Hypothetical signatures on a test copy only. A financial check
    // says nothing about willingness to sign on these terms.
    if(proposal.ok){p.contract=2;committed=money(committed+52*p.week17)}
    else {assert.ok(!proposal.hard&&proposal.reason);refused.push(p.id)}
   }
   assert.equal(t.cash,snapshot.cash);
   assert.equal(F.commitment42(w,t).rows[1].payroll,committed);
  }
  assert.equal(new Set(refused).size,t.id==='c233'?0:2);
 }
});

test('Dezelfde grens voor de zichtbare begroting en toestemming, ook bij delegatie en een vrijwillige weigering',()=>{
 const {w,t,p,terms}=fixture();
 const rise={...terms,weekly:p.week17+.001};
 const assess=()=>D.renewPermit11(w,t,p,rise.fee,rise.weekly,rise);
 const display=()=>A.commitment42(w,t,p,rise);
 assert.ok(!assess().ok);
 assert.match(display(),/Het bestuur geeft geen toestemming/);
 t.policy21={cap:52*F.wagePlan10(w,t).weekly};
 assert.match(assess().reason,/salarisbudget/);
 const warning=display();
 assert.match(warning,/De eigenaar bepaalt de loongrens\./);
 assert.ok(warning.includes(assess().reason));
 assert.doesNotMatch(warning,/Jij beslist als eigenaar|Licentievoorwaarden/);
 assert.ok(D.renewPermit11(w,t,p,0,terms.weekly,terms).ok);
 w.owner21={active:t.id};
 assert.ok(assess().ok);
 assert.match(display(),/Jij beslist als eigenaar/);
 assert.match(A.commitment42(w,t,p,{...rise,delegated:true}),/Het bestuur geeft geen toestemming/);
 assert.ok(!D.response42(w,t,p,{willing:false,minimum:.001},rise.weekly).agreed);
});

test('Loonbijdrage daalt mee bij lager loon en blijft buiten de latere contractjaren',()=>{
 const {w,t,p,terms,quote}=fixture();
 t.division=4;
 t.site37.desk42={year:w.year,eligible:true,confirmed:true,dates:0,payLimit:1000,limit:10};
 const plan=quote(),before=F.commitment42(w,t);
 assert.equal(plan.rows[0].delta,.598);
 assert.equal(money(plan.rows[0].cash-before.rows[0].cash),.598);
 assert.equal(plan.rows[1].delta,money(.598-52*terms.weekly));
 for(const [i,e] of F.paymentCalendar43(w,t,p,terms)[0].events.filter(e=>e.kind==='pay').entries()){
  assert.ok(Math.abs(money(e.delta-(i+1)*.023/2))<=.001);
 }
});

test('Vaste lonen blijven gescheiden van promotie, degradatie, opties en vrijgaveprijzen',()=>{
 for(const movement of [-1,0,1]){
  const {w,t,p,terms,quote}=fixture();
  const options20={promotion:3,adjust:true,release:true,dropPrice42:17,extend:true};
  const proposed=quote({options20}),plain=quote();
  assert.equal(proposed.rows[0].cash,plain.rows[0].cash);
  assert.equal(proposed.rows[0].conditional-plain.rows[0].conditional,3);
  assert.equal(proposed.rows.at(-1).option,money(52*terms.weekly));
  for(const a of t.roster)a.terms20={};
  p.contract=terms.years;p.week17=terms.weekly;p.terms20=options20;
  const previous=t.division,cash=t.cash;
  t.division+=movement;
  D.movement11(w,t,{division:previous});
  assert.equal(t.cash,movement<0?cash-3:cash);
  assert.equal(p.week17,D.euros17(terms.weekly*(1-.12*movement)));
  assert.equal(p.exit20,movement>0?17:undefined);
 }
});

test('Twee open voorcontracten van € 17.000 · één euro verschil bij de gelijktijdige afhandeling',()=>{
 for(const amount of [33.999,34])for(const reverse of [false,true]){
  const w=oudeBeginstand(23901),buyer=w.teams.c1,seller=w.teams.c0;
  w.day=110;buyer.cash=amount;
  const targets=seller.roster.filter(x=>x.age<30&&!x.terms20?.extend).slice(0,2);
  if(reverse)targets.reverse();
  const book=F.commitment42(w,buyer);
  for(const p of targets){
   p.contract=1;
   const years=3,role=6,sign=17;
   const q=B.contract42(w,buyer,null,p,years,role,sign);
   const request=M.preBid42(w,buyer,seller,p,{years,role,sign,weekly:q.weekly});
   assert.equal(request.due,111);
  }
  assert.equal(w.preBids42.length,2);
  assert.deepEqual(F.commitment42(w,buyer),book);
  w.day=111;M.resolvePre42(w);M.resolvePre42(w);
  assert.equal(w.preBids42.length,0);
  assert.deepEqual(w.summer42.map(x=>x.name),amount===34?['Boaz Kuipers','Bradley Dupont']:['Boaz Kuipers']);
  assert.equal(buyer.flows.fees,w.summer42.length*17);
  assert.equal(buyer.cash,money(amount-buyer.flows.fees));
  assert.ok(targets.every(p=>seller.roster.includes(p)));
  const plan=F.commitment42(w,buyer);
  assert.equal(plan.rows[0].payroll,book.rows[0].payroll);
  assert.equal(plan.rows[1].payroll,money(book.rows[1].payroll+52*M.summers42(w,buyer).weekly));
 }
});

test('Oud seizoen van 320 dagen gevolgd door twee gewone jaren met eigen betaaldatums',()=>{
 const {w,t}=fixture();
 w.long16=true;w.aug16=true;
 const plan=F.commitment42(w,t,null,{},undefined,2);
 const calendar=F.paymentCalendar43(w,t,null,{},plan);
 assert.equal(calendar.length,3);
 for(const [i,season] of calendar.entries()){
  const days=season.events.filter(e=>e.kind==='pay').map(e=>e.day);
  const number=i?172:320;
  assert.deepEqual(days,Array.from({length:52},(_,n)=>Math.round(number*(n+1)/52)));
  assert.equal(season.events.at(-1).day,number);
  assert.equal(season.events.at(-1).cash,plan.rows[i].cash);
 }
 assert.deepEqual(U.paymentCalendar43(w,t,null,{},plan),calendar);
 const html=A.paymentCalendar43(w,t,null,{},plan);
 for(const stamp of ['11 aug 2026','8 jul 2027','8 jul 2028'])assert.ok(html.includes(stamp),stamp);
});
