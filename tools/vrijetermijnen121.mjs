// Meet de twee rekeningen bij de werkelijke indeling van seizoen acht.
// Verander geen wedstrijden, kalender of andere afspraken.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_deals:D}=await engine();
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
const raw=file(process.argv[2]+'/after-7.v8');
const ids=['c237','c232','c210','c177'];
const euro=x=>Math.round((x||0)*1000);
function run(remove){
 const {w,build:source}=deserialize(raw);
 assert.deepEqual([source,w.year,w.day,w.seed],[build,8,0,23901]);
 const names=new Set(['Dries Peeters','Malick Graf']);
 const bills=w.globe20.bills.filter(b=>names.has(b.name));
 assert.deepEqual(bills.map(b=>[b.name,b.from,b.to,b.year,b.day,b.amount,b.base,b.conditional]),[
  ['Dries Peeters','c237','c232',8,1,5,undefined,undefined],['Malick Graf','c210','c177',8,1,181,2,true]]);
 if(remove)w.globe20.bills=w.globe20.bills.filter(b=>!names.has(b.name));
 const snapshot=()=>ids.map(id=>{
  const t=w.teams[id];
  return {club:t.name,klasse:t.division+1,kas:euro(t.cash),termijn:euro(t.flows?.term20)};
 });
 D.day20(w);
 const day0=snapshot();
 assert.equal(w.globe20.bills.filter(b=>names.has(b.name)).length,remove?0:2);
 w.day=1;D.day20(w);
 const day1=snapshot();
 assert.equal(w.globe20.bills.filter(b=>names.has(b.name)).length,0);
 D.day20(w);
 assert.deepEqual(snapshot(),day1);
 return {day0,day1};
}
const control=run(true),real=run(false);
assert.deepEqual(real.day0,control.day0);
const changes=real.day1.map(({club,klasse,kas,termijn},i)=>({
 club,klasse,kas:kas-control.day1[i].kas,termijn:termijn-control.day1[i].termijn}));
assert.deepEqual(changes.map(r=>r.kas),[5000,-5000,0,0]);
assert.deepEqual(changes.map(r=>r.termijn),[5000,-5000,0,0]);
console.log(JSON.stringify({build,bron:hash(raw),verschil:changes},null,2));
