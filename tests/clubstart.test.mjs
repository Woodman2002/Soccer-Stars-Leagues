import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_coach_talk:T}=await engine();

for(const [id,kind] of [['c0','topclub'],['c4','middenmoter'],['c7','degradatiekandidaat'],['c32','wachtclub']]){
 test('Eerste aanstelling bij een '+kind+' is een vrije keuze na herladen',()=>{
  const w=C.createWorld(id,249037);
  assert.equal(w.teams[id].division,id==='c32'?4:0);
  assert.ok(T.first(w));
  const offer=T.current(w,id);
  assert.equal(offer.id,id);
  assert.equal(offer.state,'Aanbod');
  assert.equal(w.private21.contract,null);
  C.advance(w,{until:1,stop:false});
  assert.equal(w.day,0);
  const accepted=structuredClone(w),declined=structuredClone(w);
  const resumed=T.current(accepted,id);
  assert.equal(T.sign(accepted,resumed),'');
  assert.equal(accepted.private21.contract.club,id);
  assert.equal(accepted.private21.contract.pay,offer.terms.pay);
  assert.equal(accepted.private21.contracts.length,1);
  assert.ok(T.validate(accepted));
  assert.ok(T.respond(declined,T.current(declined,id),'decline'));
  assert.ok(declined.unemployed20);
  assert.equal(declined.private21.contract,null);
  assert.equal(declined.private21.contracts.length,0);
  assert.ok(T.validate(declined));
  assert.equal(w.private21.contract,null);
 });
}

test('Vrije start kan zonder arbeidsovereenkomst verder naar de eerste speeldag',()=>{
 const w=C.createWorld(null,249037);
 assert.ok(w.unemployed20);
 assert.equal(w.private21.contract,null);
 assert.equal(T.first(w),false);
 C.advance(w,{until:1,stop:false});
 assert.ok(w.day>0);
 assert.equal(w.private21.contracts.length,0);
 assert.equal(w.private21.cash,0);
});
