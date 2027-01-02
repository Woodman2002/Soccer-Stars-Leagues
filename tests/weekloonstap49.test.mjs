import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_players:{weeklyStep49:step,weeklyOffer49:offer}}=await engine();

test('Weekloon bij een nieuw aanbod houdt kleine contracten bereikbaar',()=>{
 for(const [amount,expected]of [[0,0],[1,1],[9,9],[15,15],[61,61],[99,99],[102,100],
  [117,115],[248,250],[266,270],[793,790],[1199,1200],[1326,1325],[3881,3900],
  [6691,6700],[24371,24500],[147279,147000]]){
  assert.equal(offer(amount/1000),expected/1000);
  assert.equal(offer(expected/1000),expected/1000);
 }
 for(const [limit,old,next]of [[100,1,5],[250,5,10],[1000,10,25],[2500,25,50],
  [5000,50,100],[20000,100,500],[100000,500,1000]]){
  assert.equal(step((limit-1)/1000),old/1000);
  assert.equal(step(limit/1000),next/1000);
  for(let euro=limit-2;euro<=limit+2;euro++)assert.equal(offer(euro/1000,euro/1000,euro/1000),euro/1000);
 }
});

test('Weekloon valt tussen de echte grenzen, ook bij minder dan één stap speelruimte',()=>{
 assert.equal(offer(1.326,1.326),1.35);
 assert.equal(offer(1.326,0,1.3249),1.3);
 assert.equal(offer(1.326,1.3251,1.3427),1.326);
 assert.equal(offer(1.326,1.3271,1.3427),1.328);
 assert.equal(offer(1.326,1.3011,1.3219),1.321);
 assert.equal(offer(.0043),.004);
 assert.equal(offer(.0003),.001);
 for(const args of [[1,2,1],[1,1.0001,1.0002],[.005,0,.0001],[NaN],[Infinity],[1,0,NaN]])assert.ok(Number.isNaN(offer(...args)));
});

test('Alle weeklonen tot twee ton blijven hele euro’s binnen de overeengekomen ruimte',()=>{
 let vorige=0;
 for(let euro=1;euro<=200000;euro++){
  const n=euro/1000,rounded=offer(n),low=(euro-euro%71)/1000,high=(euro+euro%37)/1000;
  const limited=offer(n,low,high);
  assert.ok(rounded>=vorige&&rounded>0);
  assert.equal(offer(rounded),rounded);
  assert.ok(limited>=low&&limited<=high);
  assert.equal(limited,Math.round(limited*1000)/1000);
  assert.equal(offer(n,n,n),n);
  vorige=rounded;
 }
});
