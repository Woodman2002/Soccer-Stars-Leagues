import {calendar48} from './kalender48.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld('c0',23718);
// Keep the construction budget used by the original stadium experiment.
sample.teams.c0.cash=sample.teams.c0.opening=10233.931;
const ask=(w,key,type,argument)=>D.askChair21(w,key,'',false,false,{type,argument});
function playHomeGames(fans,blocked=false,previous=false){
 const w=structuredClone(sample),t=w.teams.c0;
 // In 2.48 PSV opened with seven consecutive home games. Hold the
 // original sample fixed for the historical counter-offer experiment.
 // Ticket demand depends on fixture id, year, opponent and seed.
 if(previous)calendar48(w,'c0');
 t.fans9=fans;
 if(blocked)assert.ok(G.buildFacility(w,t,'stand','tier'));
 w.day=18;F.saleDay9(w);
 for(const f of w.fixtures.filter(f=>f.type==='league'&&f.h===t.id)){
  w.day=f.day;
  F.gameSales9(w,f,t,w.teams[f.a]);
 }
 if(blocked)assert.ok(G.cancel(w,t,'stand'));
 return w;
}

test('een financieel of sportief argument verandert lege stoelen niet in extra vraag',()=>{
 const w=playHomeGames(12000),t=w.teams.c0;
 const plan=G.buildingProposal(w,t,'stand','tier');
 assert.ok(t.cash>plan.cost&&G.estimate(w,t,plan).net<0);
 const start=t.cash;
 for(const argument of ['return','squad']){
  const copy=structuredClone(w),response=ask(copy,'stand','tier',argument);
  assert.match(response.text,/bezet/);
  assert.notEqual(response.answer,'Akkoord');
  assert.equal(copy.teams.c0.cash,start);
  assert.equal(G.jobs(copy.teams.c0).length,0);
 }
 const busy=playHomeGames(80000);
 const yes=ask(busy,'stand','tier','return');
 assert.equal(yes.answer,'Akkoord');
 assert.match(yes.text,/extra bezoekers/);
 assert.equal(busy.teams.c0.construction.type,'tier');
});

test('tijdelijk gesloten plaatsen leveren geen blijvend tekort op in de beoordeling',()=>{
 const w=playHomeGames(33000,true),t=w.teams.c0;
 const plan=G.buildingProposal(w,t,'stand','tier'),projection=G.estimate(w,t,plan);
 assert.ok(G.attendance(t).missed>0);
 assert.equal(projection.constrained,0);
 assert.equal(projection.extraFans,0);
 const response=ask(w,'stand','tier','return');
 assert.match(response.text,/geen tekort/);
 assert.equal(response.answer,'Afgewezen');
 assert.equal(G.jobs(t).length,0);
});

for(const [fans,previous] of [[42500,true],[40000,false]])test('bestuur kan voor een bescheidener vak kiezen en controleert het opnieuw bij akkoord · '+(previous?'2.48':'gespreid'),()=>{
 const w=playHomeGames(fans,false,previous),t=w.teams.c0;
 const small=G.buildingProposal(w,t,'stand','section'),large=G.buildingProposal(w,t,'stand','tier');
 const cash=t.cash;
 assert.ok(cash>large.cost);
 assert.ok(G.estimate(w,t,small).net>0);
 assert.ok(G.estimate(w,t,large).net<G.estimate(w,t,small).net);
 const offer=ask(w,'stand','tier','return');
 assert.equal(offer.answer,'Tegenvoorstel');
 assert.equal(offer.alternative37.type,'section');
 assert.equal(offer.alternative37.add,small.add);
 assert.match(offer.text,/na de jaarafrekening minstens € 0 overblijven/);
 assert.match(offer.text,/loon af dat de club al had moeten betalen aan spelers en trainers/);
 assert.equal(t.cash,cash);
 assert.equal(G.jobs(t).length,0);
 const broke=structuredClone(w);
 broke.teams.c0.cash=1;
 assert.equal(D.askChair21(broke,'stand','',true).answer,'Afgewezen');
 assert.equal(G.jobs(broke.teams.c0).length,0);
 const resumed=structuredClone(w),team=resumed.teams.c0;
 assert.equal(D.askChair21(resumed,'stand','',true).answer,'Akkoord');
 assert.equal(team.construction.type,'section');
 assert.equal(team.cash,F.round9(cash-small.cost));
 assert.equal(resumed.private21.promises.filter(p=>p.key==='solvency').length,1);
 assert.ok(D.askChair21(resumed,'stand','',true).error);
 assert.equal(team.cash,F.round9(cash-small.cost));
});

test('uitstel is geen automatische goedkeuring en de voorzitter gebruikt clubgegevens',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.board20.investment=.1;
 t.site37.training.state=48;
 const decision=ask(w,'training','part','squad');
 assert.equal(decision.answer,'Uitgesteld');
 assert.match(decision.text,/48%/);
 assert.ok(ask(w,'training','part','squad').error);
 w.day=decision.due;
 D.careerDay21(w);
 assert.equal(w.private21.talks.find(x=>x.key==='training').answer,'Afgewezen');
 assert.equal(G.jobs(t).length,0);
 const medical=structuredClone(sample);
 for(const p of medical.teams.c0.roster.slice(0,2))p.injuredUntil=12;
 assert.match(ask(medical,'medical','upgrade','squad').text,/2 geblesseerden/);
 const youth=structuredClone(sample);
 for(const p of youth.teams.c0.roster)p.age=25;
 assert.match(ask(youth,'academy','upgrade','youth').text,/ouder dan 22/);
});

test('besturen kunnen de laatste plaatsen bouwen en mogen bij weinig vraag wachten',()=>{
 for(const busy of [true,false]){
  const w=structuredClone(sample),t=w.teams.c0;
  t.fans9=busy?330000:12000;t.cash=120000;t.site37.seats=136000;
  w.day=18;F.saleDay9(w);
  for(const f of w.fixtures.filter(f=>f.type==='league'&&f.h===t.id).slice(0,5))F.gameSales9(w,f,t,w.teams[f.a]);
  w.day=91;
  const p=G.buildingProposal(w,t,'stand','section'),cash=t.cash;
  assert.equal(p.add,14000);
  const ai=structuredClone(w),club=ai.teams.c0;
  G.considerBuilding(ai,club);
  const result=ask(w,'stand','section','return');
  if(busy){
   assert.equal(result.answer,'Akkoord');
   assert.match(result.text,/14\.000 extra plaatsen/);
   for(const c of [t,club]){
    assert.equal(c.construction.kind,'stand');
    assert.equal(c.construction.add,p.add);
    assert.equal(c.construction.cost,p.cost);
    assert.equal(c.cash,F.round9(cash-p.cost));
   }
  }else{
   assert.equal(result.answer,'Afgewezen');
   assert.equal(t.cash,cash);
   assert.ok(!G.jobs(club).some(j=>j.add));
  }
 }
});

test('dezelfde aanhang kan bij grotere gemeten vraag een hele tribune verantwoorden',()=>{
 const w=playHomeGames(42500),t=w.teams.c0;
 const small=G.buildingProposal(w,t,'stand','section'),large=G.buildingProposal(w,t,'stand','tier');
 assert.ok(G.estimate(w,t,large).net>G.estimate(w,t,small).net);
 assert.equal(ask(w,'stand','tier','return').answer,'Akkoord');
 assert.equal(t.construction.type,'tier');
});
