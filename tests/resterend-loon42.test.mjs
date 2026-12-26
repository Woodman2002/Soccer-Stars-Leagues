import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_deals:D,world_market:M}=await engine();
const sample=C.createWorld('c0',23901);

function lopendLoon42(day,finished=false){
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[0];
 w.day=day;w.finished=finished;t.cash=1000000;
 // Well above the player's current market. The value of keeping his
 // existing contract, rather than a competing bid, sets the floor.
 p.contract=2;p.week17=120;
 return {w,t,p};
}

test('Lopend loon · oude en nieuwe vaste loonwaarde vanaf dezelfde dag, ook op een deelweek',()=>{
 for(const [day,elapsed,finished] of [[0,0,false],[28,8.5,false],[86,26,false],
    [164,49+2/3,false],[172,52,false],[172,52,true]]){
  const {w,t,p}=lopendLoon42(day,finished);
  const q=D.proposal(w,t,p,t,3);
  const oldWeeks=104-elapsed,newWeeks=156-(finished?0:elapsed);
  const value=oldWeeks*p.week17*(.55+.45*D.persona20(p).security);
  assert.ok(q.renew&&q.willing);
  assert.equal(q.minimum,D.euros17(value/newWeeks),`dag ${day}, afgesloten ${finished}`);
  assert.ok(q.minimum<p.week17);
 }
});

test('Lopend loon · dezelfde afweging bij verlengen, lager loon kan bij langere zekerheid',()=>{
 const {w,t,p}=lopendLoon42(164);
 const q=D.proposal(w,t,p,t,3);
 const deal=D.negotiate20(w,t,p,q,{});
 for(const [offer,accepted] of [[45,false],[70,true]]){
  const manager=M.renewalTerms(w,p.id,3,q.role,offer,{});
  assert.ok(manager.affordable);
  assert.equal(manager.minimum,deal.minimum);
  assert.equal(manager.accept,accepted);
  assert.equal(!!D.response42(w,t,p,deal,offer).agreed,accepted);
 }
 assert.equal(p.week17,120);
 assert.equal(p.contract,2);
});
