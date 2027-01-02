import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_market:M,world_licence:V}=await engine();

test('Geen tekengeld of transfersom bij Excelsior. De bank wacht op inschrijving',()=>{
 const w=C.createWorld(null,23901);
 const t=Object.values(w.teams).find(t=>t.name==='Excelsior'),p=w.free.find(x=>x.id==='p7avj8d-0');
 w.club=t.id;w.unemployed20=null;
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
 assert.equal(t.cash,-236.666);assert.equal(q.fee,0);assert.ok(q.willing);
 const check=sign=>M.permitBid11(w,t,0,sign,q.weekly);
 assert.ok(V.permit11(w,t,'transfer',0,52*q.weekly).ok);
 assert.ok(F.bridgeLine44(w,t).awaitingEntry44);
 const response=check(0);
 assert.ok(!response.ok);
 assert.match(response.reason,/rood.*inschrijving/);
 assert.doesNotMatch(response.reason,/directe betaling/);
 assert.match(check(1).reason,/directe betaling/);
 assert.ok(!M.offer(w,'free',p.id,0,3,0,q.role,q.weekly,{sign28:0}));
 assert.equal(w.offers.length,0);
 assert.equal(t.cash,-236.666);
 t.cash=0;
 assert.ok(check(0).ok);
 assert.ok(!check(1).ok);
 assert.ok(M.offer(w,'free',p.id,0,3,0,q.role,q.weekly,{sign28:0}));
 assert.equal(w.offers.length,1);
 assert.equal(t.cash,0);
});
