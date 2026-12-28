import {oudeBeginstand} from './beginstand.mjs';
// De doorbraakproef begint bij een clubkwaliteit van 54,4.
import {openingO42} from './openingO42.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_market:M,core_players:Q}=await engine();
const sample=C.createWorld('c23',23901);
function review(mode,{weekly=.96,sign=10,later=false,former={}}={}){
 const w=structuredClone(sample),t=w.teams.c23,[p]=openingO42(w,'p2hqvqz-0');
 assert.equal(p.prior20.wage,1.084);
 Object.assign(p.prior20,former);
 if(later)w.year++;
 // Funding is held constant. No matches or calendar decisions are run.
 t.cash=10000;
 const args={sign28:sign,today14:true};
 if(mode==='AI'){
  w.unemployed20={year:w.year};
  const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3,6),args);
  assert.ok(q.willing&&weekly>=q.minimum);
  assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal:{...q,weekly}},true));
 }else{
  if(mode==='eigenaar'){
   w.club='c1';w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
  }
  const desk=mode==='eigenaar'?D.office42(w,t):w;
  assert.ok(M.offer(desk,'free',p.id,0,3,0,6,weekly,args));
 }
 const due=M.decision42(w,'free',p.id);
 assert.ok(Number.isInteger(due));
 const saved=JSON.parse(JSON.stringify(w));
 assert.equal(M.decision42(saved,'free',p.id),due);
 assert.ok(w.free.includes(p));
 return {w,t,p,due};
}
test('Dezelfde speler weegt loon, tekengeld, stap omlaag, bankrol en zoektijd bij ieder bod',()=>{
 for(const mode of ['trainer','eigenaar','AI']){
  assert.equal(review(mode).due,2,mode);
  assert.equal(review(mode,{weekly:1.084}).due,0,mode);
  assert.equal(review(mode,{sign:19}).due,0,mode);
  assert.equal(review(mode,{former:{played42:sample.strength.Nederland[2]}}).due,0,mode);
  assert.equal(review(mode,{former:{share42:0}}).due,0,mode);
  assert.equal(review(mode,{later:true}).due,0,mode);
 }
});
test('Na een geldig bod blijft de beslisdatum staan en er wordt maar één keer betaald',()=>{
 for(const mode of ['trainer','eigenaar','AI']){
  const {w,t,p,due}=review(mode);
  for(;w.day<=due;w.day++){
   M.settleOffers(w);D.ownerDay22(w);M.resolve28(w,true);
   if(w.day<due){
    assert.ok(w.free.includes(p));assert.equal(t.cash,10000);
    assert.equal(M.decision42(w,'free',p.id),due);
   }
  }
  assert.ok(t.roster.includes(p));
  assert.equal(p.week17,.96);assert.equal(p.contract,3);
  assert.equal(t.cash,9990);assert.equal(w.moves,1);
 }
});
test('Een nieuw voorstel gebruikt gespeelde minuten en het toenmalige niveau van de laatste werkgever',()=>{
 const w=structuredClone(sample),t=w.teams.c23,[p]=openingO42(w,'pumjo0n-0');
 const old=w.teams[p.prior20.club],division=old.division;
 p.week17=p.prior20.wage;
 D.reset17(p,6,old.id,w.year);
 function released(share){
  p.mood17.recent=Array(8).fill(share);
  return D.previous42(w,old,p,division);
 }
 const regular=released(.875),reserve=released(.04);
 delete p.mood17;delete p.week17;
 w.year++;p.free20=1;
 const ask=data=>{p.prior20=data;return D.proposal(w,t,p,null,3,7)};
 assert.equal(regular.played42,w.strength[old.country][division]);
 assert.equal(regular.share42,.875);
 const high=ask(regular),low=ask(reserve);
 assert.ok(high.willing&&low.willing);
 assert.ok(high.weekly>low.weekly);
 old.division=0;
 assert.equal(ask(regular).weekly,high.weekly);
});
function rise(id,division){
 const w=oudeBeginstand(23901,'c23'),t=w.teams.c23,p=t.roster.find(x=>x.id===id);
 // Isolate player preferences. The club, payroll and other players are
 // identical whether the side is in tier one or three.
 t.division=division;
 p.age=24;p.power=p.aim=p.mass=p.stamina=64;
 D.sign17(p,t,w,{years:2,weekly:3,fee:0,role:7,renew:true});
 p.life20.form=1.5;p.mood17.eligible=12;p.mood17.recent=Array(10).fill(.92);
 p.contract=1;
 const base=D.proposal(w,t,p,t,3,7);
 p.power=p.aim=p.mass=p.stamina=69;
 const ask=()=>D.proposal(w,t,p,t,3,7);
 return {w,t,p,base,ask};
}
test('Een doorbraak bij een achterblijvende ploeg kan ook in een sterke competitie tot vertrek leiden',()=>{
 const {w,t,p,base,ask}=rise('p126e0uz-1',0);
 assert.equal(Q.quality(t),54.4);
 assert.ok(base.willing);
 assert.equal(ask().willing,false);
 assert.equal(D.retention20(w,t,p).exit,true);
 // The same level without development after agreeing to this project.
 const rating=p.role42.rating42;
 assert.equal(rating,64);
 p.role42.rating42=69;assert.ok(ask().willing);
 p.role42.rating42=rating;
 D.planWindow20(w);
 assert.equal(p.mood17.departure42.cause,'Doorbraak');
 assert.equal(p.mood17.request,'Transfer');
 assert.ok(!M.renew(w,p.id,3,7,5000));
 assert.ok(t.roster.includes(p));assert.equal(p.contract,1);assert.equal(p.week17,3);
});
test('Loyaliteit en eigen vooruitzichten kunnen na dezelfde groei opwegen tegen een hoger niveau',()=>{
 for(const division of [0,2]){
  const {w,t,p,base,ask}=rise('p11wef60-0',division);
  assert.ok(base.willing&&ask().willing&&ask().weekly>base.weekly);
  D.planWindow20(w);
  assert.ok(!p.mood17.request);
  assert.ok(!D.retention20(w,t,p).exit);
 }
});
