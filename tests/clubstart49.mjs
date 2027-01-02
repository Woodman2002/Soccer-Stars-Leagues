// Re-run historical market boundary cases using only the earlier starting
// list. The simulator, rules, contracts and decisions are always current.
import assert from 'node:assert/strict';
import {voorKasduur49} from './startkas49.mjs';
export function voorClubwissels49(C,K,club='c0',seed=23901){
 const substitute={c900066:'c66',c900067:'c67',c900133:'c133'};
 const tier={c55:2,c57:2,c64:3,c65:3,c125:2};
 const slots=K.clubs.slice();
 try{
  for(const [i,t] of slots.entries()){
   if(substitute[t.id])K.clubs[i]=K.former.find(x=>x.id===substitute[t.id]);
   if(Object.hasOwn(tier,t.id))K.clubs[i]={...t,division:tier[t.id]};
  }
  assert.equal(new Set(K.clubs.map(t=>t.id)).size,272);
  return C.createWorld(club,seed);
 }finally{K.clubs.splice(0,K.clubs.length,...slots)}
}

// The previous transfer market can change the starting reserve of a
// third club. Keep both the earlier list and the old term calculation.
export function voorDuurEnClubs49(C,F,K,club=null,seed=23901){
 return voorKasduur49({createWorld:(id,n)=>voorClubwissels49(C,K,id,n)},F,club,seed);
}
