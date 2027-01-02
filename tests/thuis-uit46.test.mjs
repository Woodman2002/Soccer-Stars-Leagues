import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T}=await engine();

test('Iedere groepsdeelnemer speelt maximaal één thuisduel meer of minder, ook met vrije ronden',()=>{
 for(let n=2;n<=128;n++){
  const ids=Array.from({length:n},(_,i)=>'t'+i);
  const once=T.rounds(ids,false),twice=T.rounds(ids);
  assert.equal(once.length,n-1+n%2);
  assert.equal(twice.length,once.length*2);
  assert.deepEqual(twice.slice(0,once.length),once);
  const opponents=new Set(),routes=Object.fromEntries(ids.map(id=>[id,'']));
  for(const [index,list] of twice.entries()){
   assert.equal(new Set(list.flat()).size,2*Math.floor(n/2));
   for(const [h,a] of list){
    assert.notEqual(h,a);
    assert.ok(!opponents.has(h+'/'+a));
    opponents.add(h+'/'+a);routes[h]+='T';routes[a]+='U';
   }
   if(index+1===once.length)for(const route of Object.values(routes)){
    assert.equal(route.length,n-1);
    assert.ok(Math.abs(route.split('T').length-route.split('U').length)<=1,n+' '+route);
   }
  }
  assert.equal(opponents.size,n*(n-1));
  if(n%2===0)for(const route of Object.values(routes))assert.doesNotMatch(route,/TTT|UUU/,n+' '+route);
 }
});

test('De openingskalender bevat 32 volledige divisies met 56 unieke duels en alle heen- en terugwedstrijden',()=>{
 for(const seed of [23901,4711,90210]){
  const w=C.createWorld(null,seed),games=w.fixtures.filter(f=>f.type==='league');
  const divisions=Object.groupBy(games,f=>f.code);
  assert.equal(games.length,1792);
  assert.equal(Object.keys(divisions).length,32);
  for(const matches of Object.values(divisions)){
   assert.equal(new Set(matches.map(f=>f.day)).size,14);
   assert.equal(new Set(matches.map(f=>f.h+'/'+f.a)).size,56);
   const field=new Set(matches.flatMap(f=>[f.h,f.a]));
   assert.equal(field.size,8);
   for(const team of field){
    const schedule=matches.filter(f=>[f.h,f.a].includes(team)).sort((a,b)=>a.day-b.day);
    assert.equal(new Set(schedule.map(f=>f.day)).size,14);
    assert.equal(schedule.filter(f=>f.h===team).length,7);
    assert.doesNotMatch(schedule.map(f=>f.h===team?'T':'U').join(''),/TTT|UUU/);
   }
  }
 }
});
