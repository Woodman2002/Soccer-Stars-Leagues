import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_market:M,talent29:T}=await engine();
const sample=C.createWorld('c0',23901),ext=w=>B.employer42(w,'extBRA');
const id=ext(sample).roster[0].id;
const player=w=>ext(w).roster.find(x=>x.id===id);
const bid=(w,b,s,p)=>{
 const q=B.contract42(w,b,s,p);
 return {fee:B.quote42(w,s,p,b).ask,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years};
};
function setup(division,control){
 const w=structuredClone(sample),t=Object.values(w.teams).find(t=>t.division===division);
 w.club=control?t.id:'c1';
 assert.equal(D.controls42(w,t),control);
 return {w,t,s:ext(w),p:player(w)};
}
for(const division of [0,3,4]){
 test('12-33 · één Braziliaanse international bij niveau '+(division+1)+' · contract, vrij en onbekend',()=>{
  const answers=[];
  for(const control of [true,false]){
   const {w,t,s,p}=setup(division,control);
   const find=()=>T.filter(w,t,{nat:'BRA'}).filter(x=>x.p.id===id);
   assert.deepEqual(find().map(x=>x.club?.id),[s.id]);
   assert.equal(T.sourceOf(w,id).p,p);
   assert.equal(T.longWatch(w,t,p,s).owner,s.id);
   const offered=bid(w,t,s,p),contract=B.submit42(w,t,s,p,offered);
   assert.ok(contract.reason||contract.due>=w.day);
   const {w:v,t:a,s:b,p:f}=setup(division,control);
   f.prior20=D.previous42(v,b,f);
   b.roster.splice(b.roster.indexOf(f),1);
   f.free20=0;f.contract=0;
   for(const k of ['sellOn','loan','terms20','available20','week17','mood17','exit20'])delete f[k];
   v.free.push(f);
   const available=T.filter(v,a,{nat:'BRA'}).filter(x=>x.p.id===id);
   assert.equal(available.length,1);assert.equal(available[0].club,null);
   assert.equal(T.longWatch(v,a,f,null).owner,'free');
   const q=D.proposal(v,a,f,null,3);
   const contact=D.negotiate20(v,a,f,q,{});
   assert.ok(contact);
   assert.ok(B.submit42(v,a,b,f,offered).reason);
   // A previous note is not proof of the current employer.
   const {w:z,t:buyer,s:old,p:missing}=setup(division,control);
   delete z.globe20.nations.nBRA.employer42;
   assert.equal(T.sourceOf(z,id).p,undefined);
   assert.ok(!T.filter(z,buyer,{nat:'BRA'}).some(x=>x.p.id===id));
   assert.ok(!M.offer(z,'free',id,0));
   assert.ok(B.submit42(z,buyer,old,missing,offered).reason,'Een niet meer bestaande verkoper kan niet onderhandelen');
   assert.equal(z.crossBids42?.length||0,0);
   assert.equal(T.longWatch(z,buyer,missing,null).owner,null);
   answers.push({club:t.name,contract,free:[contact.willing,contact.weekly,contact.fee],unknown:'geen bod'});
  }
  assert.deepEqual(answers[0],answers[1]);
  console.log(answers[0]);
 });
}
test('12-33 · een niet-ingeschreven werkgever kan ook geen aflopend contract toezeggen',()=>{
 const {w,t,s,p}=setup(0,true);
 const q=B.contract42(w,t,null,p);
 const terms={expiry:true,fee:0,years:q.years,role:q.role,weekly:q.weekly,sign:q.fee};
 w.day=40;delete w.globe20.nations.nBRA.employer42;
 assert.ok(B.submit42(w,t,s,p,terms).reason);
 assert.equal(w.expiring42?.length||0,0);
});
test('Een kaart met een onbekende verkoper kan geen vrij bod namens die club worden',()=>{
 const w=structuredClone(sample),p=w.free[0];
 assert.equal(M.registeredPlayer(w,'free',p.id),p);
 for(const owner of [undefined,'extBRA','onbekend','c1'])assert.equal(M.registeredPlayer(w,owner,p.id),undefined);
});
