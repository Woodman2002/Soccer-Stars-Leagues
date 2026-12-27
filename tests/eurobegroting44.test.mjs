import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_finance:F}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A}=await engine('ui/game.js','ui/month.js');
const base=C.createWorld(null,23901);
const differences=(a,b)=>F.round9(a-b);
function campaign(win=true){
 const w=structuredClone(base),t=w.teams.c238;
 w.year=4;w.day=17;w.fixtures=[];w.entries=[[t.id],[],[]];
 w.euroGroups=[[[t.id,'c0','c34','c68'],['c102','c136','c170','c204']],[],[]];
 const opening=t.cash;
 const outlook=()=>F.wagePlan10(w,t).outlook;
 const initial=outlook();
 assert.equal(initial.entry,4300);assert.equal(initial.received,0);
 assert.equal(t.cash,opening);
 // One arithmetically possible source of the historical total.
 // Inputs to the accounting routine only, never a simulated career.
 if(win)for(const [i,id] of ['c0','c34','c68','c102','c102','c136'].entries()){
  w.day=K.euDays[i];const side=Number(i===3);
  const f=K.fixture(w,w.day,side?id:t.id,side?t.id:id,'euro','0',i);
  const homeWin=side?i===5:i!==5;
  f.sc=homeWin?[1,0]:[0,1];f.winner=homeWin?f.h:f.a;
  F.creditPrize(t,f,side);F.creditPrize(t,f,side);
 }
 if(win){
  assert.equal(differences(t.cash,opening),19050);
  assert.equal(outlook().received,19050);assert.equal(outlook().entry,0);
  assert.equal(K.europeContribution(w).Portugal,16);
 }
 w.day=172;w.finished=true;
 if(!win){w.entries=[[],[],[]];w.euroGroups=[]}
 const tickets=k=>{
  w.nextEntries41=[[],[],[]];
  if(k>=0)w.nextEntries41[k].push(t.id);
  const plan=F.wagePlan10(w,t);
  const rows=F.commitment42(w,t,null,{},undefined,3).rows;
  return {k,plan:plan.outlook,capacity:plan.capacity,rows:rows.filter(r=>r.year>w.year)};
 };
 return {w,t,opening,initial,outlook,tickets};
}
test('Benfica · na een gemist ticket telt de Europese herhaling in geen van de drie ramingen van het eerstvolgende seizoen',()=>{
 const {w,t,opening,initial,outlook,tickets}=campaign();
 const finished=JSON.stringify(w.fixtures);
 const unknown=outlook(),missed=tickets(-1);
 assert.ok(unknown.repeat>4300);
 console.log('Benfica S4 · geïsoleerde bedragen in duizenden euro’s',JSON.stringify({name:t.name,start:initial.entry,
  money:t.cash-opening,repeat:unknown.repeat,before:unknown.ambitious,after:missed.plan.ambitious,missed:missed.capacity}));
 assert.equal(differences(unknown.ambitious,missed.plan.ambitious),unknown.repeat);
 assert.equal(missed.plan.known,0);
 assert.equal(missed.plan.later,unknown.later);
 assert.equal(JSON.stringify(w.fixtures),finished);
 assert.equal(differences(t.cash,opening),19050);
});
for(const win of [true,false])test('Eén ticket verandert het loonbudget precies één keer, met en zonder eerdere premies · '+win,()=>{
 const {w,t,tickets}=campaign(win);
 for(const risk of [0,.5,1]){
  t.fiscal42={year:w.year,risk};t.board20.immediate=1;
  const missed=tickets(-1);
  assert.equal(missed.rows.length,3);
  for(const [k,amount] of [4300,1634,817].entries()){
   const seen=tickets(k);
   assert.equal(seen.plan.known,amount);
   for(const prop of ['normal','ambitious','cautious','estimated']){
    assert.equal(differences(seen.plan[prop],missed.plan[prop]),amount,prop);
   }
   assert.equal(differences(seen.capacity,missed.capacity),amount);
   assert.equal(seen.plan.later,missed.plan.later);
   for(const [i,row] of seen.rows.entries()){
    const absent=missed.rows[i];
    assert.equal(differences(row.income,absent.income),i?0:amount);
    for(const prop of ['cash','downside','upside'])assert.equal(differences(row[prop],absent[prop]),amount,prop);
   }
  }
 }
});
test('Begroting maakt onderscheid tussen een open verdeling en een gemist ticket, ook na opnieuw laden',()=>{
 const {w,t,tickets}=campaign();
 const report=(world=w)=>A.commitment42(world,world.teams[t.id]);
 assert.match(report(),/De plaatsen zijn nog niet verdeeld/);
 tickets(-1);
 assert.match(report(),/Geen Europees ticket/);
 assert.match(report(JSON.parse(JSON.stringify(w))),/Geen Europees ticket/);
 tickets(2);
 assert.match(report(),/817[.\s]000/);
 assert.doesNotMatch(report(),/Geen Europees ticket|NaN|undefined|Infinity/);
});
