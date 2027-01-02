import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_international_duty:D,world_international:I}=await engine();

function camp(){
 const free=Array.from({length:11},(_,k)=>({
  id:'p'+k,name:'Speler '+k,nat:'NED',age:23,aim:75,power:74,stamina:82,mass:70,fit:100,profile:'Balans'
 }));
 const ids=free.slice(0,9).map(p=>p.id);
 const fixtures=[{type:'intl',day:40,h:'nNED',a:'nBEL',sc:[1,0]},
  {type:'intl',day:43,h:'nBEL',a:'nFRA'},
  {type:'intl',day:69,h:'nNED',a:'nBEL'}];
 return {seed:23901,year:1,day:41,teams:{},free,fixtures,globe20:{nations:{}},unemployed20:{},
  nationalCamp:{year:1,start:39,end:44,members:Object.fromEntries(ids.map(id=>[id,true])),squads:{nNED:ids}}};
}
test('Na de laatste interland van het land wordt niemand meer voor de terugreis opgeroepen',()=>{
 for(const day of [41,44]){
  const w=camp();
  w.day=day;
  w.free[0].injuredUntil=50;
  w.free[1].suspended20=45;
  D.prepareDuty(w);
  const loaded=JSON.parse(JSON.stringify(w));
  D.prepareDuty(loaded);
  assert.deepEqual(loaded.nationalCamp.squads.nNED,w.free.slice(2,9).map(p=>p.id));
  assert.deepEqual(Object.keys(loaded.nationalCamp.members),loaded.nationalCamp.squads.nNED);
  assert.ok(!D.awayOnDuty(loaded,loaded.free[9]));
  assert.equal(I.registered42(loaded).size,11);
  loaded.day=45;D.prepareDuty(loaded);
  assert.ok(!loaded.nationalCamp);
 }
});
test('Een resterend uitduel krijgt wel vervangers, ook op de speeldag zelf',()=>{
 const w=camp();
 w.fixtures[1].a='nNED';
 w.free[0].injuredUntil=50;D.prepareDuty(w);
 assert.equal(w.nationalCamp.squads.nNED.length,9);
 assert.ok(D.awayOnDuty(w,w.free[9]));
 w.day=43;w.free[1].suspended20=45;D.prepareDuty(w);
 assert.equal(w.nationalCamp.squads.nNED.length,9);
 assert.ok(D.awayOnDuty(w,w.free[10]));
 w.fixtures[1].sc=[2,2];
 w.free[2].injuredUntil=50;
 w.day=44;D.prepareDuty(w);
 assert.equal(w.nationalCamp.squads.nNED.length,8);
});
test('Bij herstart zonder reisgegevens wordt een al gespeelde interland geen nieuwe oproep',()=>{
 const w=camp();
 delete w.nationalCamp;
 w.fixtures[1].sc=[2,2];
 w.day=44;
 D.prepareDuty(w);
 assert.ok(!w.nationalCamp);
});
