import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_finance:F}=await engine();
const country='Nederland';
function field(n){
 const teams=Object.fromEntries(Array.from({length:n},(_,i)=>['club'+i,{id:'club'+i,country,division:Math.min(4,Math.floor(i/8))}]));
 const w={year:1,seed:23903,day:0,seq:0,history:[],fixtures:[],winners:{},teams,euroGroups:[],withdrawals22:[]};
 K.waitSetup21(w,country);
 return w;
}
// The bracket conserves every eligible club. Audit each round separately
// so a duplicate in the same round cannot hide a missing entrant.
function replay(n,exits={}){
 const w=field(n),alive=new Set(Object.keys(w.teams));
 let count=0;
 for(const day of [18,20,51,79,107,135,150]){
  w.day=day;
  const games=w.fixtures.filter(f=>f.type==='cup'&&f.day===day);
  const participants=games.flatMap(f=>[f.h,f.a]);
  assert.equal(new Set(participants).size,participants.length,'dubbel op '+day+' bij '+n);
  for(const id of participants)assert.ok(alive.has(id),'reeds uitgeschakeld '+id+' op '+day);
  for(const f of games){
   if(exits[day]>0){
    exits[day]--;
    w.teams[f.a].pending22=true;
    w.fixtures.splice(w.fixtures.indexOf(f),1);
    w.withdrawals22.push({year:w.year,voided:[{type:f.type,code:f.code,day,stage:f.stage,h:f.h,a:f.a,winner:f.h}]});
   }else{f.sc=[2,0];f.winner=f.h}
   alive.delete(f.a);count++;
  }
  K.afterDomestic(w,day===20?37:day);
  if(day!==150){
   const next=w.fixtures.filter(f=>f.type==='cup'&&f.day>day).flatMap(f=>[f.h,f.a]);
   const pool=next.concat(w.cupByes22?.[country]||[]);
   assert.deepEqual(new Set(pool),alive,'verlies deelnemer na dag '+day+' bij '+n);
   assert.equal(pool.length,alive.size,'dubbele plaats na dag '+day+' bij '+n);
  }
 }
 assert.equal(count,Math.max(0,n-1));
 assert.equal(w.winners[country],n<2?undefined:[...alive][0]);
 return w;
}
test('22-08/10 · kleine en volledige beker met enkelvoudige of dubbele voorronde',()=>{
 for(const n of [0,1,2,3,7,16,19,30,31,32,33,34,35,63,64,65,66,79,95,96,127,128])replay(n);
});
test('22-10/11 · een vrijgekomen plek gaat exact één keer door, ook bij twee voorronden',()=>{
 for(const n of [34,64,65,66,96,128])replay(n,{18:1,20:1,51:1,135:1,150:1});
});
test('22-10 · uitval ná eerste voorronde laat in de tweede voorronde één vrije plaats',()=>{
 const w=field(65);
 const f=w.fixtures.find(f=>f.type==='cup'&&f.day===18);
 f.sc=[1,0];f.winner=f.h;w.teams[f.h].pending22=true;
 w.day=18;K.afterDomestic(w,18);
 const games=w.fixtures.filter(f=>f.type==='cup'&&f.day===20);
 assert.equal(games.length,31);
 assert.equal(w.cupByes22[country].length,1);
 for(const game of games){game.sc=[0,1];game.winner=game.a}
 w.day=37;K.afterDomestic(w,37);
 const next=w.fixtures.filter(f=>f.type==='cup'&&f.day===51).flatMap(f=>[f.h,f.a]);
 assert.equal(next.length,32);assert.equal(new Set(next).size,32);
 assert.ok(!next.includes(f.h)&&!next.includes(f.a));
});
