import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_finance:F,core_players:Q}=await engine();

function option(){
 const w=C.createWorld('c0',123),t=w.teams.c1,p=t.roster[0];
 p.contract=1;
 p.terms20=D.options20(w,t,p,{extend:true});
 return {w,t,p};
}

test('Een bestaande cluboptie vereist dezelfde toestemming voor een trainer en voor de AI',()=>{
 const {w,t,p}=option();
 // An already agreed large salary and an empty bank make another year
 // unaffordable. The contractual right itself remains intact.
 t.cash=0;p.week17=500;p.contract=2;
 const terms=M.optionTerms42(p),plan=D.renewPermit11(w,t,p,0,Q.wage(p),terms);
 assert.equal(plan.ok,false);
 assert.ok(plan.reason);
 for(const team of ['c0',t.id]){
  w.club=team;
  const before=JSON.stringify([p,t.cash,t.flows]),reply={};
  assert.equal(M.extendOption(w,t,p,reply),false);
  assert.equal(reply.reason,plan.reason);
  assert.equal(JSON.stringify([p,t.cash,t.flows]),before);
  assert.equal(p.contract,2);
  assert.equal(p.terms20.extend,true);
 }
});

test('De eigenaar mag risico accepteren maar kan geen optie bij een failliete club lichten',()=>{
 const {w,t,p}=option();
 t.cash=0;p.week17=500;
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
 const desk=D.office42(w,t);
 const plan=F.commitment42(desk,t,p,M.optionTerms42(p));
 assert.equal(plan.ok,true);
 assert.ok(plan.warning);
 t.insolvent22=true;
 const reply={};
 assert.equal(M.extendOption(desk,t,p,reply),false);
 assert.match(reply.reason,/failliet/);
 assert.equal(p.terms20.extend,true);
 delete t.insolvent22;
 assert.equal(M.extendOption(desk,t,p),true);
 assert.equal(p.contract,2);
 assert.equal(Q.wage(p),500);
 assert.equal(t.cash,0);
});

test('De laatste AI-beoordeling controleert de optie één keer en boekt geen tweede transferpremie',()=>{
 const {w,t,p}=option();
 w.day=172;
 p.terms20.extra=24;
 let checks=0;
 const permit=D.renewPermit11;
 D.renewPermit11=(world,team,player,fee,weekly,terms)=>{
  if(player===p){
   checks++;
   assert.equal(terms.options20.extend,false);
   assert.equal(terms.options20.extra,0);
   assert.equal(terms.years,2);
   assert.equal(weekly,Q.wage(p));
   assert.equal(fee,0);
  }
  return permit(world,team,player,fee,weekly,terms);
 };
 try {M.finalReview42(w,t)}finally{D.renewPermit11=permit}
 assert.equal(checks,1);
 assert.equal(p.contract,2);
 assert.equal(p.terms20.extend,false);
 assert.equal(p.terms20.extra,24);
 assert.equal(p.life20.events.at(-1)[2],'Optie gelicht');
});
