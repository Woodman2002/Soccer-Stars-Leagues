import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_recruitment:R}=await engine();

test('Verkoper zoekt op precies dezelfde dagen naar vervanging voor een trainer, tweede eigenaarsbureau en AI',()=>{
 const w=C.createWorld('c0',23901),u=w.teams.c1;
 w.owner21={active:u.id,portfolio:{}};u.offers22=[];
 const desk=D.office42(w,u);
 let observed=0;
 for(const t of Object.values(w.teams).slice(2,34)){
  for(const day of [0,1,7,14,16,17,18,21,24,25,26]){
   w.day=day;
   const o={owner:t.id,id:t.roster[0].id,state:'open',wait20:'Wacht op vervanger',expires:day};
   const read=x=>['markt','contract'].map(k=>R.attention14(x,t,k));
   const none=read(w);
   w.offers.push(o);
   const full=read(w);
   if(full.some((z,i)=>z!==none[i]))observed++;
   assert.deepEqual(read(desk),full,'bestaand trainersbod via eigenaarsbureau');
   w.offers.length=0;
   u.offers22.push(o);
   assert.deepEqual(read(w),full,'eigenaarsbod via gewone kalender');
   assert.deepEqual(read(desk),full);
   o.expires--;
   assert.deepEqual(read(w),none);
   u.offers22.length=0;
   w.tenders28=[{owner:t.id,id:o.id,until:day}];
   assert.deepEqual(read(w),full);
   w.tenders28.length=0;
  }
 }
 assert.ok(observed>0);
});
test('Een bod blijft eenmalig zichtbaar bij een kantoorwissel, ook voor de verwachte bezetting',()=>{
 const w=C.createWorld('c0',23901),u=w.teams.c1,t=w.teams.c2;
 w.owner21={active:u.id,portfolio:{}};u.offers22=[];
 const desk=D.office42(w,u);
 const read=x=>[R.depth12(x,t).pressure,R.exposure14(x,t).expected];
 const prior=read(w);
 const o={owner:t.id,id:t.roster[0].id,state:'open',wait20:'Wacht op vervanger',expires:3};
 w.offers.push(o);
 const planned=read(w);
 assert.notDeepEqual(prior,planned);
 assert.deepEqual(read(desk),planned);
 u.offers22.push(w.offers.pop());
 assert.deepEqual(read(w),planned);assert.deepEqual(read(desk),planned);
});
