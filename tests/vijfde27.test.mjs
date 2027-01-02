import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_market:M,world_licence:V,world_competitions:K,world_recruitment:R}=await engine();

for(const id of ['c194','c165']){
 test('27-13 · '+id+' met vier spelers. Dezelfde echte ontvangst valt voor of na de inschrijving',()=>{
  const base=C.createWorld(id,23901),t=base.teams[id];
  base.day=16;t.roster.length=4;
  t.licence={year:1,action:'refuse',points:0,years:1,ban:true};
  t.watch11={level:6,ban:true,action:'ban',initial:1,sinceYear:1,started:0,deadline:28};
  t.cash=-1;t.playerDue11=1;
  assert.equal(R.registration43(base,t).missing,1);
  assert.equal(V.recheck44(base,t),false);
  function trial(due){
   const w=structuredClone(base),club=w.teams[id];
   w.globe20.bills=[{year:1,day:due,from:id,to:'c0',amount:10}];
   w.day=17;
   D.day20(w);
   const plans=w.free.map(p=>({p,q:D.proposal(w,club,p,null,3)}))
     .filter(({q,p})=>q?.willing&&!(p.injuredUntil>w.day||p.suspended20>w.day))
     .sort((a,b)=>(a.q.weekly*52+a.q.fee)-(b.q.weekly*52+b.q.fee));
   console.log(club.name,'dag',due,club.cash,club.playerDue11,V.banned(club,1),plans.length);
   if(due===17){
    assert.equal(club.cash,8);
    assert.equal(V.banned(club,1),false);
    assert.equal(V.disqualified(club),true);
   }else{
    assert.ok(V.banned(club,1));
    assert.equal(M.permitBid11(w,club,0,0,.001).ok,false);
   }
   return {w,club,plans};
  }
  const timely=trial(17),late=trial(18);
  const {w,club}=timely;
  const {p,q}=timely.plans[0];
  assert.ok(p&&q);
  assert.equal(M.offer(late.w,'free',p.id,0,3,0,q.role,q.weekly,{today14:true}),false);
  assert.ok(M.offer(w,'free',p.id,0,3,0,q.role,q.weekly,{today14:true}));
  const fee=w.offers[0].signing;
  assert.equal(w.offers[0].due,17);
  M.settleOffers(w);
  assert.ok(club.roster.includes(p));
  assert.equal(R.registration43(w,club).missing,0);
  assert.equal(club.cash,8-fee);
  for(const item of [timely,late]){
   K.registration22(item.w);item.w.registered42=1;
   assert.equal(item.w.fixtures.some(f=>f.h===id||f.a===id),item===timely);
  }
  late.w.day=18;D.day20(late.w);
  assert.equal(late.club.cash,8);
  assert.equal(V.banned(late.club,1),false);
  assert.equal(K.enrol22(late.w,late.club),false);
  assert.equal(R.registration43(late.w,late.club).year,2);
  console.log('dag 17',club.name,p.name,q.weekly,fee,club.cash);
 });
}
