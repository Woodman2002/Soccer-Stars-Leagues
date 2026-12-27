import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D,world_competitions:K,world_licence:V}=await engine();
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
 const w=structuredClone(sample),t=w.teams.c32;
 t.cash=-3;t.roster.length=4;
 const original=JSON.stringify(t),html=L.clubReport11(w,t);
 assert.match(html,/Eerste geraamde tekort/);
 assert.match(html,/S1 · dag 0/);
 assert.match(html,/zonder deelname .*met deelname/);
 assert.match(html,/Herstelmogelijkheden/);
 assert.doesNotMatch(html,/undefined|NaN|Infinity/);
 assert.equal(JSON.stringify(t),original);
});
