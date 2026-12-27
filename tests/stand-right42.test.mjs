import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',23901);
function move(){
 const w=structuredClone(sample),t=w.teams.c271;
 t.cash=-1;
 const price=G.saleTerms11(w,t,'stand').sale;
 assert.ok(G.emergencySale(w,t,'stand'));
 assert.equal(t.site37.right42,price);
 t.cash=100000;
 return {w,t,price};
}
test('Na de verkoop moet ook alleen het comfort op de kleine locatie opnieuw worden opgebouwd',()=>{
 const w=structuredClone(sample);
 let n=0;
 for(const t of Object.values(w.teams)){
  t.cash=-1;
  const old=G.level(t,'stand'),q=G.saleTerms11(w,t,'stand');
  if(!q)continue;
  assert.ok(G.emergencySale(w,t,'stand'));
  const r=G.buildingProposal(w,t,'stand',old>1?'upgrade':'section');
  assert.ok(r.days>0&&r.cost>q.sale);
  assert.equal(q.rebuild42.right,q.sale);
  assert.equal(t.site37.right42,q.sale);
  assert.equal(r.right42,q.sale);
  assert.equal(G.saleValue(w,t,'stand'),0);
  n++;
 }
 assert.equal(n,271);
});
test('Voor het bouwrecht geldt één depot. Bij annuleren gaat dit volledig terug en bij oplevering wordt het bezit',()=>{
 for(const type of ['upgrade','section','tier']){
  const {w,t,price}=move(),cash=t.cash;
  const clone=structuredClone(t);delete clone.site37.right42;
  const plain=G.buildingProposal(w,clone,'stand',type);
  const equity=F.balance9(w,t).equity;
  assert.ok(G.buildFacility(w,t,'stand',type));
  const b=t.construction;
  assert.equal(b.right42,price);
  assert.equal(b.cost,plain.cost+price);
  assert.equal(b.service,plain.service);
  assert.equal(t.cash,cash-b.cost);
  assert.equal(F.balance9(w,t).equity,equity);
  assert.equal(G.progress(w,b).refund,F.round9(price+plain.cost*.675));
  assert.ok(G.cancel(w,t,'stand'));
  assert.equal(t.cash,F.round9(cash-plain.cost*.325));
  assert.equal(t.site37.right42,price);
  assert.ok(G.buildFacility(w,t,'stand',type));
  w.day=Math.ceil(t.construction.due*.7);
  assert.equal(G.cancel(w,t,'stand'),false);
  if(t.construction.due>172){w.year++;w.day=0}
  else w.day=t.construction.due;
  G.completeBuildings(w);
  assert.ok(!t.construction);
  assert.equal(t.site37.right42,undefined);
  assert.equal(t.site37.stand.purchased42,price);
  assert.equal(t.site37.stand.book,b.cost);
  assert.equal(G.buildingProposal(w,t,'stand','upgrade').right42,0);
  const v=structuredClone(t);
  v.site37.stand.book-=price;delete v.site37.stand.purchased42;
  for(const kind of ['repair','renew','part','section','upgrade'])
   assert.equal(G.buildingProposal(w,t,'stand',kind).cost,G.buildingProposal(w,v,'stand',kind).cost);
 }
});
test('Spelen, onderhoud en renovatie kunnen zonder terugkoop. Een gedwongen stop laat het recht open',()=>{
 const {w,t,price}=move();
 for(const kind of ['repair','part','renew'])assert.equal(G.buildingProposal(w,t,'stand',kind).right42,0);
 assert.ok(G.buildFacility(w,t,'stand','renew'));
 w.day=t.construction.due;
 G.completeBuildings(w);
 assert.equal(t.site37.right42,price);
 assert.ok(G.buildFacility(w,t,'stand','section'));
 w.day+=70;
 const cash=t.cash;
 G.closeProjects(w,t);
 assert.equal(t.site37.right42,price);
 assert.equal(t.cash,F.round9(cash+price));
 assert.equal(G.level(t,'stand'),1);
});
test('Bouwrecht en projectovereenkomst overleven opslaan. Een strijdige inleg wordt geweigerd',()=>{
 const {w,t,price}=move();
 assert.ok(S.validWorld(w));
 assert.ok(G.buildFacility(w,t,'stand'));
 const save=()=>JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(save()));
 t.construction.right42=price-1;
 assert.ok(!S.validWorld(save()));
 t.construction.right42=price;
 t.site37.right42=-1;
 assert.ok(!S.validWorld(save()));
});
