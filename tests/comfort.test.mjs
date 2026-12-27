import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld('c0',23718);
// Keep the same funded stadium project independent of opening wage history.
sample.teams.c0.cash=sample.teams.c0.opening=10233.931;
function market(level,fans=75000){
 const w=structuredClone(sample),t=w.teams.c0;
 t.facilities.stand=level-1;t.fans9=fans;
 w.day=18;F.saleDay9(w);
 const games=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id);
 const play=f=>{
  F.gameSales9(w,f,t,w.teams[f.a]);
  f.sc=[1,1];
  D.match20(w,f,[t,w.teams[f.a]]);
 };
 return {w,t,games,play};
}
test('één uitschieter levert geen comfortklacht op, terugkerende drukte wel',()=>{
 const {w,t,games,play}=market(4);
 assert.equal(G.comfortReview(t).known,false);
 play(games[0]);
 assert.equal(G.comfortReview(t).known,false);
 const cash=t.cash;
 assert.equal(F.gameSales9(w,games[0],t,w.teams[games[0].a]),0);
 assert.equal(t.cash,cash);
 assert.equal(G.comfortReview(t).known,false);
 play(games[1]);play(games[2]);
 const voice=G.comfortReview(t);
 assert.ok(voice.known&&voice.pressure>0&&voice.mood<0);
 const old=structuredClone(t);
 t.commerce9.ticket=1;
 assert.deepEqual(G.comfortReview(t),voice);
 t.commerce9.ticket=old.commerce9.ticket;
 const support=t.support20;
 assert.ok(G.buildFacility(w,t,'stand','upgrade'));
 assert.equal(t.support20,support);
 assert.deepEqual(G.comfortReview(t),voice);
 assert.deepEqual(G.comfortReview(JSON.parse(JSON.stringify(t))),voice);
 F.endSales9(w,t);
 assert.deepEqual(G.comfortReview(t),voice);
});
test('dezelfde uitslagen en bezoekers geven bij beter comfort meer draagvlak bij de thuisclub',()=>{
 const a=market(4),b=market(9);
 for(let i=0;i<4;i++){
  a.play(a.games[i]);b.play(b.games[i]);
  assert.equal(a.games[i].attendance,b.games[i].attendance);
  assert.equal(a.w.teams[a.games[i].a].support20,b.w.teams[b.games[i].a].support20);
 }
 assert.ok(b.t.support20>a.t.support20&&b.t.support20-a.t.support20<1);
 assert.ok(G.comfortReview(b.t).mood>0);
});
test('een rustig stadion en betaalbare plaatsen kunnen ook op laag niveau voldoen',()=>{
 const {t}=market(3);
 const sales=t.commerce9;
 Object.assign(sales,{count:5,total:7500,money:0,deferred:0,loose:30});
 assert.equal(G.comfortReview(t).pressure,0);
 sales.loose=105;
 assert.ok(G.comfortReview(t).pressure>0);
 sales.total=0;assert.equal(G.comfortReview(t).mood,0);
});
test('bestuur weegt echte klachten en kan ook bij klachten afwijzen',()=>{
 const {w,t,play,games}=market(5);
 games.slice(0,4).forEach(play);
 const ask=world=>D.askChair21(world,'stand','',false,false,{type:'upgrade',argument:'fans'});
 const poor=structuredClone(w);poor.teams.c0.cash=0;
 assert.equal(ask(poor).answer,'Afgewezen');
 assert.equal(G.jobs(poor.teams.c0).length,0);
 const ok=ask(w);
 assert.match(ok.text,/Supporters vragen om meer comfort/);
 assert.equal(ok.answer,'Akkoord');
 assert.equal(t.construction.add,0);
});
test('prijs per stoel volgt het comfortniveau, uitbreiding blijft mogelijk bij maximaal comfort',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 const cap=G.seats(t);
 for(const seats of [3000,35000,81500]){
  t.site37.seats=seats;
  let previous=0;
  for(let n=1;n<10;n++){
   t.facilities.stand=n-1;
   const p=G.buildingProposal(w,t,'stand');
   assert.equal(p.add,0);
   assert.ok(p.cost>previous);
   assert.ok(Math.abs(p.cost-(G.capital('stand',n,seats)-G.capital('stand',n-1,seats)))<=1);
   previous=p.cost;
  }
 }
 t.site37.seats=cap;t.facilities.stand=9;
 assert.ok(G.buildingProposal(w,t,'stand','upgrade').reason);
 for(const [type,add] of [['section',3500],['tier',12000]]){
  const p=G.buildingProposal(w,t,'stand',type);
  assert.equal(p.add,add);assert.equal(p.target,10);assert.equal(p.reason,'');
 }
});
test('een bestuur kan voor de supporters investeren bij een kleine min, mits betaalbaar',()=>{
 // The first commercial space is still under construction. No letting
 // income or hospitality margin until that facility is actually open.
 const w=C.createWorld(null,23721);
 const t=Object.values(w.teams).find(x=>x.name==='Oliveirense');
 t.cash=400;t.absent9=['commerce'];t.facilities.commerce=0;
 Object.assign(t.site37.commerce,{book:0,base:0});
 t.facilities.maintenance=G.policyCost(t,t.site37.mode);
 F.groundYear42(w);
 assert.equal(t.site37.letting42.rate,0);
 w.day=18;F.saleDay9(w);
 w.day=90;
 for(const f of w.fixtures)if(['league','wait'].includes(f.type)&&f.day<=w.day)G.matchdayIncome(w,f);
 assert.ok(G.buildFacility(w,t,'commerce','upgrade'));
 w.day=91;
 assert.equal(G.level(t,'commerce'),0);
 assert.ok(G.comfortReview(t).pressure>0);
 const offer=G.buildingProposal(w,t,'stand','upgrade');
 const estimate=G.estimate(w,t,offer);
 assert.equal(estimate.venue42,0);
 assert.ok(estimate.income>0&&estimate.net<0&&estimate.net>-1);
 const poor=structuredClone(w);
 poor.teams[t.id].cash=0;
 G.considerBuilding(poor,poor.teams[t.id]);
 assert.deepEqual(G.jobs(poor.teams[t.id]).map(b=>b.kind),['commerce']);
 assert.equal(poor.teams[t.id].cash,0);
 const start=t.cash;
 G.considerBuilding(w,t);
 assert.deepEqual(G.jobs(t).map(b=>b.kind),['commerce','stand']);
 assert.equal(G.job(t,'stand').type,'upgrade');
 assert.equal(F.round9(start-t.cash),offer.cost);
});
