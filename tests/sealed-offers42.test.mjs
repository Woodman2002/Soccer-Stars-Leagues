import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {freeWorld} from './free-fixture42.mjs';
const {world_career:C,world_deals:D,world_market:M,world_recruitment:R,world_abroad:B}=await engine();

function simultaneous(){
 const w=freeWorld(C,123);
 w.day=25;w.unemployed20={year:w.year};
 w.teams.c0.cash=w.teams.c1.cash=25000; // Geen kasverschil tot na inschrijving.
 const p=w.free.find(x=>x.id==='p1dyb8f2-1');
 const bids=['c0','c1'].map((id,i)=>{
  const t=w.teams[id],q=B.contract42(w,t,null,p);
  const x={seller:null,p,fee:0,reserve:0,wageRoom:1000,limit:0,deal:{...q,weekly:3+i}};
  return {buyer:t,choices:[x]};
 });
 return {w,p,bids};
}
test('Twee clubs dienen hun eigen voorstel in zonder het loon van de ander te kopiëren',()=>{
 const {w,p,bids}=simultaneous();
 const submitted=bids.map(x=>x.choices[0].deal);
 R.resolveBids42(w,bids);
 assert.deepEqual(submitted.map(x=>x.weekly),[3,4]);
 assert.equal(w.tenders28.filter(x=>x.id===p.id).length,2);
 assert.ok(w.tenders28.every(x=>x.due===27));
 assert.ok(w.free.includes(p));
});
test('Een geldig tweede bod blijft bestaan bij latere uitval van de eerste keuze, ongeacht volgorde en tussentijds bewaren',()=>{
 for(const reverse of [false,true]){
  const {w,p,bids}=simultaneous();
  R.resolveBids42(w,reverse?bids.reverse():bids);
  const saved=JSON.parse(JSON.stringify(w));
  saved.teams.c1.cash=-1;saved.day=27;
  M.resolve28(saved,true);M.resolve28(saved,true);
  assert.equal(saved.moves,1);
  assert.equal(saved.teams.c0.roster.find(x=>x.id===p.id)?.week17,3);
  assert.equal(saved.tenders28.length,0);
 }
});
test('Een speler die vandaag beslist kan dezelfde dag alle voorstellen ontvangen',()=>{
 const {w,p,bids}=simultaneous();
 w.day=172;
 for(const x of bids)assert.equal(M.hold28(w,x.buyer,x.choices[0],true),true);
 assert.equal(w.tenders28.length,2);
 assert.equal(w.moves,0);
 M.resolve28(w,true);
 assert.equal(w.moves,1);
 assert.ok(!w.free.includes(p));
});
