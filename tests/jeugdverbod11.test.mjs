import {test} from 'node:test';
import assert from 'node:assert/strict';
import {office,Y,M} from './balie31.mjs';
import {engine} from './bundle.mjs';
const {world_licence:V}=await engine();

test('Een eerste profcontract voor de eigen jeugd omzeilt toezicht en transferverbod niet',()=>{
 for(const basis of ['jaarbesluit','transferverbod','herstelplan']){
  const {w,t,desk}=office(),p=Y.list(w,t).find(x=>x.id==='p1gmrbub-1');
  t.cash=2479;
  const price=5.75,years=2,ask=()=>Y.ask(w,t,t,p,price,years);
  assert.equal(Y.blocked(w,t,t,p,ask()),'');
  assert.equal(ask().accept,true);
  if(basis==='jaarbesluit'){
   delete t.watch11;
   t.licence={year:w.year,action:'ban',ban:true};
  }else t.watch11=basis==='transferverbod'?{level:6,ban:true,action:'ban'}:{level:3,action:'plan'};
  const ban=basis!=='herstelplan';
  assert.equal(V.banned(t,w.year),ban);
  if(ban){
   assert.equal(M.permitBid11(w,t,0,0,.001).ok,false);
   assert.equal(V.permit11(w,t,'loan',0,0).ok,false);
  }
  const reason=Y.blocked(w,t,t,p,ask());
  assert.match(reason,/Transferverbod|financiële problemen/);
  const old=structuredClone(p);
  assert.equal(Y.offer(desk,t,t,p,price,years),reason);
  assert.deepEqual(p,old);
  assert.equal(t.cash,2479);
  assert.ok(!t.roster.includes(p)&&Y.list(w,t).includes(p));
  // Een nieuwe beoordeling vervangt ook de beperking van een oud jaarbesluit.
  t.watch11=null;
  assert.equal(V.banned(t,w.year),false);
  assert.equal(Y.offer(desk,t,t,p,price,years),'');
  if(p.race29){
   w.day=p.race29.due;
   Y.conclude(w,t,p);
  }
  assert.ok(t.roster.includes(p)&&!Y.list(w,t).includes(p));
 }
});
