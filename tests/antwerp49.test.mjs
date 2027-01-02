import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_licence:V}=await engine();

test('H-M02 · extra loon en een volledig door de verhuurder gedragen huur bij verschillende toezichtsniveaus',()=>{
 // Isoleer het licentieoordeel. Een positieve kas en géén achterstallig
 // loon sluiten een afwijzing uit een andere betalingsregel hier uit.
 const w={year:8,day:0};
 for(const level of [3,4,5,6]){
  const t={cash:1000,watch11:{level,ban:level>=6,reserve:0}};
  const before=JSON.stringify(t);
  const contract=V.permit11(w,t,'transfer',0,.052);
  const covered=V.permit11(w,t,'loan',0,0);
  const part=V.permit11(w,t,'loan',0,.052);
  assert.equal(contract.ok,level===3);
  assert.equal(covered.ok,level<6);
  assert.equal(part.ok,level===3);
  if(level>3)assert.match(contract.reason,level===6?/Transferverbod/:/herstelbudget/);
  assert.equal(JSON.stringify(t),before);
 }
});
