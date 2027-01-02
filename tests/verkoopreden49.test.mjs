import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G}=await engine();

const sample=C.createWorld('c0',23901);
sample.day=119;
F.month11(sample,36/52);
D.payroll21(sample,36/52);

// Use actual quotes and real transactions to leave just the selected assets.
// These are controlled cases, not a reconstruction of Pau in season eight.
function scenario(id,keep){
 const w=structuredClone(sample),t=w.teams[id];
 t.cash=0;t.playerDue11=6.22;t.licenceYear9=w.year;
 t.watch11={lateYear:w.year,lateDay:112,level:5,shortfall:t.playerDue11};
 const sale=k=>G.saleTerms11(w,t,k)?.sale||0;
 const remove=Object.keys(G.buildings).filter(k=>!keep.includes(k)&&sale(k));
 t.playerDue11=F.round9(t.playerDue11+remove.reduce((n,k)=>n+sale(k),0));
 for(const k of remove)assert.ok(G.emergencySale(w,t,k));
 t.site37.mode=-1;
 assert.equal(t.playerDue11,6.22);
 assert.equal(t.cash,0);
 assert.deepEqual(Object.keys(G.buildings).filter(k=>sale(k)).sort(),keep.slice().sort());
 function plan(debt){
  if(debt!=null)t.watch11.shortfall=t.playerDue11=debt;
  return G.recoveryPlan44(w,t);
 }
 return {w,t,sale,plan};
}

test('Verkoopadvies · commercie dekt de loonronde maar de staf raadt verkoop af',()=>{
 const {w,t,sale,plan}=scenario('c17',['commerce']);
 const before=JSON.stringify(t),advice=plan();
 assert.ok(sale('commerce')>=advice.shortfall&&sale('commerce')>=advice.gap);
 assert.match(advice.reason,/kan het tekort nu dekken.*kosten of gemiste inkomsten/);
 assert.deepEqual(advice.choice,[]);
 assert.deepEqual(G.weeklyReview44(w,t),{...advice,sold:0});
 assert.equal(JSON.stringify(t),before);
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
 assert.deepEqual(plan(),advice);
 assert.equal(G.weeklyReview44(w,t),null);
 const balance=F.round9(sale('commerce')-advice.shortfall);
 assert.equal(G.emergencySale(w,t,'commerce'),true);
 assert.equal(t.cash,balance);
 assert.equal(t.playerDue11,0);
});

test('Verkoopadvies · twee afdelingen dekken samen de achterstand tot op de euro',()=>{
 const {plan,sale}=scenario('c17',['medical','commerce']);
 const both=sale('medical')+sale('commerce');
 assert.match(plan(both).reason,/kosten of gemiste inkomsten/);
 assert.match(plan(F.round9(both+.001)).reason,/dekken het tekort niet volledig/);
 assert.match(plan(sale('medical')).reason,/volgende loonbetaling/);
 assert.deepEqual(plan(6.22).choice,['medical']);
});

test('Verkoopadvies · tel stadion en training nooit bij elkaar op',()=>{
 const {plan,sale}=scenario('c197',['stand','training']);
 const price=sale('stand');
 assert.ok(price>sale('training'));
 assert.match(plan(price).reason,/kosten of gemiste inkomsten/);
 assert.match(plan(F.round9(price+.001)).reason,/dekken het tekort niet volledig/);
 assert.deepEqual(plan(6.22).choice,['training']);
});

test('Verkoopadvies · maak ook duidelijk wanneer geen voorziening te koop is',()=>{
 const {plan}=scenario('c197',[]);
 assert.match(plan().reason,/geen voorziening/);
});
