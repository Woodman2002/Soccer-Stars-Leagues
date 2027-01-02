import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D,world_competitions:K,world_licence:V,world_market:M,world_prices:P,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
const money=F.round9;

test('MVV verliest bij uitsluiting rechten, kaartverkoop en bondssteun, geen gehuurde ruimtes',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 const annual=F.settlement(w,t).venue42;
 assert.equal(annual,22.34);
 t.roster.length=4;
 const preview=K.registrationBudget43(w,t);
 assert.equal(preview.absent.income,annual);
 assert.equal(preview.absent.sponsor,0);
 w.day=1;F.saleDay9(w);
 w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);
 const absent=F.settlement(w,t);
 assert.equal(t.pending22,true);
 assert.equal(absent.rights+absent.relief42+absent.wageAid42+F.gatePlan41(w,t)+F.sponsor9(w,t),0);
 assert.equal(absent.income,annual);
 assert.equal(F.wagePlan10(w,t).next,F.settlement(w,{...t,pending22:false},null,1,true).income-
   F.settlement(w,{...t,pending22:false},null,1,true).operating+F.settlement(w,t,null,1,true).operating);
 w.day=D.payDay11(w,26);F.month11(w,.5);
 assert.equal(F.paidIncome11(w,t),money(annual/2));
 const cash=t.cash;F.month11(w,.5);assert.equal(t.cash,cash);
 const copy=JSON.parse(JSON.stringify(w));
 assert.equal(F.settlement(copy,copy.teams[t.id]).venue42,annual);
 t.cash=-1;assert.ok(G.emergencySale(w,t,'stand'));
 w.day=D.payDay11(w,52);F.month11(w,1);
 assert.equal(F.settlement(w,t).venue42,money(annual/2));
 assert.equal(F.paidIncome11(w,t),money(annual/2));
 w.day=0;w.year++;F.groundYear42(w);
 assert.equal(F.settlement(w,t).venue42,0);
});

test('Geen gratis huur bij lege vraag, geen nieuwe opbrengst uit een oude uitgesloten overeenkomst',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.pending22=true;
 const old=t.site37.letting42;
 delete old.independent44;
 assert.equal(F.settlement(w,t).venue42,0);
 w.year++;F.groundYear42(w);
 assert.ok(F.settlement(w,t).venue42>0);
 t.fans9=0;
 w.year++;F.groundYear42(w);
 assert.equal(F.settlement(w,t).venue42,0);
});

function restricted(w,t){
 t.cash=-1;t.watch11={level:6,ban:true,action:'ban',deficit:0,shortfall:1,reserve:0,
  initial:1,started:0,sinceYear:1,lateDay:0,lateYear:1,deadline:28};
 t.licence={year:w.year,action:'points',points:2,ban:true,years:1};
}
test('Na betaling op dag 16 krijgt een club tijdig een financiële herbeoordeling, de sportieve straf blijft staan',()=>{
 for(const id of ['c0','c10']){
  const w=structuredClone(sample),t=w.teams[id];
  restricted(w,t);w.day=16;
  const allowed=()=>V.permit11(w,t,'transfer',0,1).ok;
  assert.ok(!allowed());
  t.cash=10000;t.playerDue11=.001;
  assert.equal(V.recheck44(w,t),false);
  t.playerDue11=0;
  w.globe20.bills=[{to:t.id,from:'c1',year:1,day:16,amount:10001}];
  assert.equal(V.recheck44(w,t),false);assert.ok(!allowed());
  w.globe20.bills=[];
  V.distress22(w);
  assert.ok(allowed());assert.equal(V.report11(w,t).points,2);
  assert.equal(w.decisions11.at(-1).action,'clear');
  const log=w.decisions11.length;
  V.distress22(w);assert.equal(w.decisions11.length,log);
  const loaded=JSON.parse(JSON.stringify(w));
  assert.equal(V.banned(loaded.teams[id],w.year),false);
 }
});
test('Een tussentijdse afrekening bewaart de werkelijk gerealiseerde omzet en de oorspronkelijke prognose',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 w.day=1;F.saleDay9(w);
 w.day=17;K.registration22(w);w.registered42=1;
 w.day=18;F.saleDay9(w);
 const home=w.fixtures.find(f=>f.type==='league'&&f.h===t.id);
 F.gameSales9(w,home,t,w.teams[home.a]);
 const net=t.commerce9.leagueNet41;
 assert.ok(net&&t.outlook42);
 w.day=21;t.cash=-1e8;V.distress22(w);w.day=35;V.distress22(w);
 assert.equal(t.withdrawn22,w.year);
 assert.equal(t.ledger.leagueNet41,net);
 F.closeBooks(t,1,w);
 const b=t.ledger;
 assert.equal(b.outlook42.actual,money(b.income-(b.wageAid42||0)+b.merit+b.prizes+net+(b.sponsor20||0)));
 assert.equal(b.outlook42.error,money(b.outlook42.actual-b.outlook42.income));
});

function sale(){
 const w=structuredClone(sample),t=w.teams.c271;
 t.cash=-1;
 const quote=G.saleTerms11(w,t,'stand');
 assert.ok(G.emergencySale(w,t,'stand'));
 t.cash=10000;
 return {w,t,quote};
}
test('Exploitant krijgt één volledig servicejaar. Oude voorwaarden, bouwrechten, huur en eerdere kosten blijven gelden',()=>{
 const {w,t,quote}=sale(),g=t.site37;
 assert.equal(quote.exit44,money(quote.rent42-.055*quote.sale));
 w.day=D.payDay11(w,26);
 const p=G.serviceTerms44(w,t),cash=t.cash,before=F.settlement(w,t);
 assert.equal(p.fee,109.644);assert.equal(p.rent,70.895);assert.equal(p.remaining,54.822);
 delete g.exit44;
 assert.equal(G.serviceTerms44(w,t),null);
 assert.ok(!G.endService44(w,t));
 g.exit44=p.fee;
 t.cash=p.fee;
 assert.match(G.serviceTerms44(w,t).reason,/reservering/);
 assert.ok(!G.endService44(w,t));
 t.cash=cash;t.watch11={level:5};
 assert.ok(!G.endService44(w,t));delete t.watch11;
 assert.ok(G.endService44(w,t));
 assert.equal(t.cash,money(cash-p.fee));assert.equal(t.flows.serviceExit44,p.fee);
 assert.equal(t.flows.clubEvents,-p.fee);
 assert.equal(g.rent42,p.rent);assert.equal(g.right42,quote.sale);
 assert.equal(F.settlement(w,t).maintenance,money(before.maintenance-p.remaining));
 assert.equal(G.seats(t),3000);assert.equal(G.buildingProposal(w,t,'stand','section').right42,quote.sale);
 assert.ok(!G.endService44(w,t));
 assert.equal(g.history.at(-1)[2],'service');
});
test('Na terugkoop telt uitgevoerd werk mee bij de afkoopkeuze',()=>{
 const {w,t}=sale(),g=t.site37;
 assert.ok(G.buildFacility(w,t,'stand','upgrade'));
 assert.ok(!G.endService44(w,t));
 w.day=t.construction.due;
 G.completeBuildings(w);
 const p=G.serviceTerms44(w,t);
 assert.equal(p.rent,0);assert.equal(g.service42,p.fee);
 assert.ok(p.saving<p.fee&&p.saving>0&&G.endService44(w,t));
 assert.ok(!g.service42&&!g.exit44);
});
test('Zelfde overeenkomst, andere keuze bij beleid van eigenaar, tekort of voldoende vrije kas',()=>{
 for(const mode of ['owner','deficit','free']){
  const {w,t}=sale();w.day=20;
  if(mode==='owner')w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
  if(mode==='deficit')t.cash=0;
  G.considerBuilding(w,t);
  assert.equal(!!t.flows.serviceExit44,mode==='free');
  if(mode==='owner')assert.ok(G.endService44(w,t));
 }
});
test('Ook zonder deelname kan het bestuur afschalen, met lagere kosten en meer slijtage',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=20;t.pending22=true;t.cash=0;
 const ref=structuredClone(t),before=F.settlement(w,t);
 G.considerBuilding(w,t);
 assert.equal(t.site37.mode,-1);
 assert.equal(G.support(t,'medical'),-1);
 const after=F.settlement(w,t);
 assert.ok(after.maintenance<before.maintenance&&after.operating<before.operating);
 G.ageSites(w,t);G.ageSites(w,ref);
 assert.ok(t.site37.stand.state<ref.site37.stand.state);
});
test('Dag 1 van een later seizoen telt een termijn en de licentie vóór de eerste loonweek',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 const term=200;
 w.globe20.bills.push({year:2,day:1,to:t.id,from:'c0',amount:term},{year:2,day:85,to:t.id,from:'c0',amount:25});
 const plan=F.commitment42(w,t),calendar=F.paymentCalendar43(w,t);
 const later=plan.rows[1];
 assert.equal(later.dayOne44,money(plan.rows[0].cash-term-F.licenceCost42));
 assert.equal(later.dayOne44,calendar[1].events.find(x=>x.day===1).cash);
 assert.equal(later.instalments,term+25);
});
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_licensing:L}=await engine('ui/game.js','ui/month.js');
test('Nieuwe en oude exploitatiecontracten overleven een geldige opslag, een tegenstrijdig bedrag niet',()=>{
 const {w,t,quote}=sale(),g=t.site37;
 const valid=()=>S.validWorld(JSON.parse(JSON.stringify(w)));
 assert.ok(valid());g.exit44+=.001;
 assert.equal(valid(),false);
 delete g.exit44;assert.ok(valid());
 g.exit44=quote.exit44;
 assert.ok(G.endService44(w,t));assert.ok(valid());
});
test('Het toezichtscherm geeft de eerste kritieke dag en beide kasramingen, ook bij minder dan vijf spelers',()=>{
 const w=C.createWorld('c32',23901),t=w.teams.c32;
 t.cash=-3;t.roster.length=4;
 const original=JSON.stringify(t),html=L.clubReport11(w,t);
 assert.match(html,/Eerste minstand in de raming/);
 assert.match(html,/5 jul 2026/);
 assert.match(html,/zonder deelname .*met deelname/);
 assert.match(html,/Herstelmogelijkheden/);
 assert.doesNotMatch(html,/undefined|NaN|Infinity/);
 assert.equal(JSON.stringify(t),original);
});

test('Een afkoop besteedt geen bindende termijn, koopverplichting of vooruitbetaalde seizoenkaart',()=>{
 const {w,t}=sale(),fee=G.serviceTerms44(w,t).fee;
 const available=money(fee+F.shortTerm42(w,t).total);
 t.cash=money(available+99.999);
 const bill={to:t.id,from:'c0',year:w.year,day:1,amount:100,name:'Termijn'};
 w.globe20.bills=[bill];
 assert.equal(F.dueNow42(w,t),0);
 assert.equal(G.serviceTerms44(w,t).free,fee-.001);
 assert.equal(G.endService44(w,t),false);
 bill.conditional=true;bill.base=0;
 assert.ok(!G.serviceTerms44(w,t).reason);
 w.globe20.bills=[];
 t.commerce9={year:w.year,deferred:100};
 assert.equal(G.endService44(w,t),false);delete t.commerce9;
 const p=t.roster[0];
 p.loan={owner:'c0',must28:true,share:1,option:100,agreed17:{weekly:1},purchase42:{later:100,deposit:0}};
 t.cash=money(fee+F.shortTerm42(w,t).total+99.999);
 assert.equal(G.endService44(w,t),false);
 t.cash=money(t.cash+.001);
 assert.ok(G.endService44(w,t));
 assert.equal(t.cash,money(100+F.shortTerm42(w,t).total));
});

test('Terugkoop en herverkoop schrijven geen afkooprecht in een oud servicecontract',()=>{
 const {w,t}=sale(),g=t.site37;
 delete g.exit44;
 assert.ok(G.buildFacility(w,t,'stand','upgrade'));
 w.day=t.construction.due;G.completeBuildings(w);
 const old=g.service42;
 assert.ok(old>0&&!G.serviceTerms44(w,t));
 t.cash=-1;
 const offer=G.saleTerms11(w,t,'stand');
 assert.equal(offer.exit44,undefined);
 assert.ok(G.emergencySale(w,t,'stand'));
 t.cash=10000;
 assert.equal(money(g.rent42-.055*g.right42),old);
 assert.equal(G.serviceTerms44(w,t),null);
 assert.ok(!G.endService44(w,t));
 assert.equal(S.validWorld(JSON.parse(JSON.stringify(w))),true);
});

test('Later verdiende inkomsten kunnen een nieuwe termijn op dag één niet vooraf betalen',()=>{
 const w=structuredClone(sample),t=w.teams.c48,p=w.teams.c1.roster[0];
 const terms={years:1,weekly:5};
 const base=F.commitment42(w,t,p,terms);
 const instalment=Math.ceil(base.rows[0].upside)+1;
 const plan=F.commitment42(w,t,p,{...terms,instalment});
 assert.ok(plan.rows[1].dayOne44<0&&plan.rows[1].cash>0);
 assert.equal(plan.ok,false);
 assert.match(plan.reason,/op 6 jul 2027 onvoldoende geld voor de betaling/);
 const covered=F.commitment42(w,t,p,{...terms,instalment:Math.floor(base.rows[1].dayOne44)});
 assert.ok(covered.ok&&covered.rows[1].dayOne44>=0);
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
 const owner=F.commitment42(w,t,p,{...terms,instalment});
 assert.ok(owner.ok&&owner.warning);
});

test('Een geldige latere vervaldag gaat één keer op de juiste datum langs beide banken',()=>{
 const w=structuredClone(sample),t=w.teams.c1,s=w.teams.c2;
 const cash=t.cash,receivable=s.cash;
 w.day=13;
 w.globe20.bills=[{to:t.id,from:s.id,year:w.year,day:14,amount:100,name:'Overgang'}];
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 D.day20(w);assert.equal(t.cash,cash);
 w.day=14;
 D.day20(w);D.day20(w);
 assert.equal(t.cash,money(cash-100));
 assert.equal(s.cash,money(receivable+100));
 assert.deepEqual(w.globe20.bills,[]);
});

test('Wekelijks toezicht heft een verbod niet op vóór een ongedekte, al opeisbare rekening',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 restricted(w,t);w.day=14;t.cash=10000;
 w.globe20.bills=[{to:t.id,from:'c1',year:w.year,day:14,amount:10001}];
 assert.equal(V.recheck44(w,t),false);
 V.distress22(w);
 assert.ok(V.banned(t,w.year));
 D.day20(w);
 assert.equal(t.cash,-1);
 assert.ok(!V.recheck44(w,t));
 t.cash=0;
 assert.ok(V.recheck44(w,t));
 assert.equal(V.report11(w,t).points,2);
});

test('Gelijktijdige transfertermijnen beoordelen herstel na alle boekingen, in beide volgordes',()=>{
 for(const reverse of [false,true]){
  const w=structuredClone(sample),t=w.teams.c0;
  restricted(w,t);w.day=84;t.cash=-1;t.playerDue11=10;
  const bills=[{year:w.year,day:84,to:t.id,from:'c1',amount:100},
   {year:w.year,day:84,to:'c2',from:t.id,amount:115}];
  w.globe20.bills=reverse?bills.reverse():bills;
  D.day20(w);
  assert.equal(t.cash,4);assert.equal(t.playerDue11,0);
  assert.ok(!V.banned(t,w.year));
  assert.equal(w.decisions11.filter(x=>x.id===t.id&&x.action==='clear').length,1);
 }
});

test('Een jaaruitspraak bewaart dag nul als begin van de achterstand',()=>{
 const w=structuredClone(sample),t=w.teams.c48;
 restricted(w,t);t.cash=-1000;
 for(const p of t.roster){p.contract=2;p.week17=50}
 w.day=172;w.finished=true;
 V.licenceReview(w,{},()=>{});
 assert.equal(t.licence.action,'refuse');
 assert.equal(t.licence.review43.overdue,172);
 assert.equal(t.watch11.started,0);
 assert.equal(t.watch11.lateDay,0);
});

test('Een aantoonbaar lagere vraagprijs na vruchteloos adverteren tempert dekking, nooit een kaspost',()=>{
 const w=structuredClone(sample),t=w.teams.c271,p=t.roster.at(-1);
 w.day=140;t.cash=-250;
 for(const x of t.roster)x.contract=1;
 p.contract=2;p.available20=w.year;p.recovery43={year:w.year,day:0,club:t.id};
 const ask=P.askingPrice(w,t,p);
 assert.ok(ask<Q.value(p));
 const prior=JSON.stringify(t),r=V.report11(w,t).recovery43;
 assert.equal(r.players,ask);
 assert.equal(r.discount44,Q.value(p)-ask);
 assert.equal(r.listed44,1);assert.equal(r.interest44,0);
 assert.equal(JSON.stringify(t),prior);
 w.follow28={[p.id]:{c0:w.day+1}};
 const fresh=V.report11(w,t).recovery43;
 assert.equal(fresh.interest44,1);
 assert.ok(fresh.players<=Q.value(p));
 w.saleListings={[p.id]:{season:w.year,owner:t.id,ask:0}};
 assert.equal(V.report11(w,t).recovery43.players,0);
 assert.equal(t.cash,-250);
});

test('Vastgelegde overdracht telt netto als mogelijke dekking, pas als geld op dag 164',()=>{
 const w=structuredClone(sample),t=w.teams.c271,b=w.teams.c0,p=t.roster.at(-1);
 w.day=70;t.cash=-50;
 for(const x of t.roster)x.contract=1;
 p.contract=2;p.sellOn={holder:t.id,club:'c1',price:20,percent:20};
 const x={from:t.id,to:b.id,id:p.id,name:p.name,year:w.year,day:w.day,start:164,
   years:2,weekly:2.71,role:2,signing:1,fee:100,options20:{}};
 const old=b.cash;
 assert.ok(F.reserve14(w,b,x.fee+x.signing,x));w.forward14=[x];
 assert.equal(b.cash,money(old-101));
 w.day=140;
 const r=V.report11(w,t),q=r.recovery43;
 assert.equal(q.contracts,0);assert.equal(q.players,0);
 assert.equal(q.secured44,84);assert.equal(q.delivery44,164);
 assert.equal(q.total,money(q.property+q.receipts+r.near+r.credit+84));
 const d=b.deposits14[0];d.fee=99;
 assert.equal(V.report11(w,t).recovery43.secured44,0);
 d.fee=100;
 w.day=163;M.processForward14(w);assert.equal(t.cash,-50);
 w.day=164;M.processForward14(w);assert.equal(t.cash,34);
 assert.equal(V.report11(w,t).recovery43.secured44,0);
 assert.ok(!t.roster.includes(p)&&b.roster.includes(p));
});

// Hetzelfde ongegarandeerde tekort weegt anders bij de gestegen loonsom van Leeds.
for(const [version,opening,uncovered] of [
 ['2.46.1',oudeBeginstand(23901),'plan'],['actueel',sample,'oversight']
])test(version+' · Dezelfde club krijgt een passende maatregel zonder voorgeschreven volgorde of extra geldstraf',()=>{
 for(const [cash,near,salary,day,late,expected] of [
  [-1,10,0,7,false,'warning'],[-1,0,0,7,false,uncovered],[-2500,0,0,14,false,'oversight'],
  [-1000,0,5,14,false,'limit'],[-2500,0,0,28,true,'ban']]){
  const w=structuredClone(opening),t=w.teams.c48;
  w.day=day;t.cash=cash;t.policy21={};t.playerDue11=salary;t.debt20=1;
  if(near)w.globe20.bills=[{to:'c0',from:t.id,year:w.year,day:84,amount:near}];
  if(late)t.watch11={level:4,lateDay:0,lateYear:1,started:0,sinceYear:1,initial:100};
  V.distress22(w);
  const a=V.report11(w,t);
  assert.equal(a.action,expected);
  assert.equal(a.shortfall,salary-cash);
  assert.equal(t.cash,cash);
  assert.equal(V.permit11(w,t,'transfer',0,1).ok,expected==='warning');
  assert.equal(V.banned(t,w.year),expected==='ban');
  assert.ok(!t.flows.fine);
 }
});

test('Een verslechterde jaarzaak kan punten, licentieweigering of verplichte degradatie opleveren',()=>{
 for(const [years,prior,expected,points] of [[0,'ok','points',3],[1,'points','refuse',0],[2,'refuse','drop',0]]){
  const w=structuredClone(sample),t=w.teams.c48;
  restricted(w,t);Object.assign(t.licence,{years,action:prior,shortfall:900});t.cash=-1000;
  for(const p of t.roster){p.contract=2;p.week17=50}
  w.day=172;w.finished=true;
  V.licenceReview(w,{},()=>{});
  const decision=structuredClone(t.licence);
  assert.equal(decision.action,expected);
  assert.equal(decision.points,points);
  assert.equal(decision.year,2);
  assert.equal(decision.review43.failed,false);
  assert.equal(t.cash,-1000);
  V.licenceReview(w,{},()=>{});assert.deepEqual(decision,t.licence);
  w.finished=false;w.year=2;w.day=0;
  const u=JSON.parse(JSON.stringify(w)),a=u.teams[t.id];
  assert.ok(V.banned(a,2));assert.equal(V.recheck44(u,a),false);
  a.cash=0;assert.ok(V.recheck44(u,a));
  assert.equal(V.banned(a,2),false);assert.equal(a.licence.action,expected);
  assert.equal(V.report11(u,a).points,points);
 }
});

test('Voorlopig ontvangen rechten worden bij gemiste inschrijving volledig teruggenomen naast verdiende huur',()=>{
 const w=structuredClone(sample),t=w.teams.c1;t.roster.length=4;
 w.day=1;F.saleDay9(w);w.day=14;
 F.month11(w,D.portion11(w));
 const paid=F.paidIncome11(w,t);
 w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);
 const projected=F.budgetForecast(w,t);
 assert.ok(t.pending22&&paid>projected.income);
 assert.equal(t.site37.letting42.rate,154.464);
 assert.equal(F.fieldUse44(w,t).net,3.48);
 assert.equal(projected.income,157.944);
 assert.equal(projected.fixed11,paid);
 const baseline=structuredClone(t);
 baseline.cash=money(baseline.cash-paid);
 baseline.flows.fixed11=0;
 assert.equal(F.budgetForecast(w,baseline).closing,projected.closing);
 const before=t.cash;
 F.month11(w,5/52);
 assert.equal(F.paidIncome11(w,t),paid);
 assert.equal(t.cash,money(before-(t.flows.playerCost11-baseline.flows.playerCost11)));
 assert.equal(F.budgetForecast(w,t).closing,projected.closing);
});

// Het aanbod van € 33.000 per week past nu wél. Toets beide kanten van de reservegrens.
for(const [version,opening,weekly] of [
 ['2.46.1',oudeBeginstand(23901),33],['actueel',sample,45]
])test(version+' · PSV weigert om de reserve van jaar vier. De eigenaar kan het risico nemen zolang hij kan betalen',()=>{
 const w=structuredClone(opening),t=w.teams.c0,p=w.free[0];
 for(const x of t.roster)x.contract=4;
 const offer={years:4,weekly,fee:10};
 if(version==='actueel')assert.ok(F.commitment42(w,t,p,{...offer,weekly:33}).ok);
 const a=F.commitment42(w,t,p,offer);
 assert.match(a.reason,/reserve.*seizoen 4/);
 assert.equal(a.hard,'');assert.ok(a.rows.every(y=>y.cash>0));
 assert.ok(F.commitment42(w,t,p,{...offer,years:3}).ok);
 w.owner21={active:t.id};
 const b=F.commitment42(w,t,p,offer);
 assert.ok(b.ok&&b.warning&&b.rows[3].cash===a.rows[3].cash);
 assert.ok(!F.commitment42(w,t,p,{...offer,delegated:true}).ok);
 assert.ok(F.commitment42(w,t,p,{...offer,fee:Math.ceil(t.cash)+1}).hard);
});

test('Vaste deelnemer en debutant begroten ander vervolg bij hetzelfde zekere Europese startgeld',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 const initial=t.cash;
 const match={type:'euro',code:'0',stage:0,day:37,h:t.id,a:'c1'};
 w.fixtures=[match];w.entries=[[t.id],[],[]];
 const view=()=>F.wagePlan10(w,t).outlook;
 const years=amount=>[1,2,3,4].map(y=>({year:y,clubs:{[t.id]:{division:0,place:2,money:[0,0,amount]}}}));
 w.history=years(0);const first=view();
 w.history=years(4850);const steady=view();
 assert.ok(steady.repeat>first.repeat);
 assert.equal(first.entry,4300);assert.equal(steady.entry,first.entry);
 assert.equal(t.cash,initial);
 w.nextEntries41=[[],[],[]];assert.equal(view().known,0);
 w.nextEntries41=[[t.id],[],[]];assert.equal(view().known,4300);
 match.sc=[1,0];F.creditPrize(t,match,0);F.creditPrize(t,match,0);
 assert.equal(t.cash,initial+4850);
 assert.equal(view().received,4850);assert.equal(view().entry,0);
});
