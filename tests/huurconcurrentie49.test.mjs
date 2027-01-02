import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_deals:D}=await engine();
const owner='c239',first='p1hc5jsr-8',other='plfhgyl-8',a='c49',b='c78';
const start=C.createWorld(owner,23901);
function round({human=true,alternative=true,reverse=false}={}){
 const w=structuredClone(start);
 if(!human)w.unemployed20=true;
 function desk(id,ids){
  return [w.teams[id],{seen:new Set(ids),discussed:new Set(ids),choices:[],pledged:new Set(),held:0,heldPay:0}];
 }
 const second=alternative?[first,other]:[first];
 const desks=[desk(a,[first]),desk(b,reverse?second.reverse():second)];
 D.rent20(w,new Map(reverse?desks.reverse():desks));
 return w;
}
const player=(w,t,id)=>w.teams[t].roster.find(p=>p.id===id);
const terms=(w,t,id)=>{
 const l=player(w,t,id)?.loan;
 return l&&[l.owner,l.fee,l.share,l.pact27.goal,l.pact27.rights];
};
test('Wie zijn eerste keuze misloopt kan een besproken alternatief huren, ook als de verhuurder nog moet antwoorden',()=>{
 const auto=round({human:false});
 assert.ok(terms(auto,a,first));assert.ok(terms(auto,b,other));
 for(const reverse of [false,true]){
  const w=round({reverse});
  const requests=L.requests49(w);
  assert.deepEqual(requests.map(r=>r.buyer),[a]);
  assert.deepEqual(terms(w,b,other),terms(auto,b,other));
  assert.ok(player(w,owner,first));
  const declined=structuredClone(w);
  assert.ok(L.replyRequest49(declined,requests[0],false).ok);
  assert.ok(player(declined,owner,first));
  assert.deepEqual(terms(declined,b,other),terms(auto,b,other));
  assert.ok(L.replyRequest49(w,requests[0],true).ok);
  assert.deepEqual(terms(w,a,first),terms(auto,a,first));
  assert.deepEqual(terms(w,b,other),terms(auto,b,other));
 }
});
test('Zonder alternatief mag een tweede gegadigde meedingen. De verhuurder kiest vrij en kan maar één keer tekenen',()=>{
 const w=round({alternative:false});
 const requests=L.requests49(w);
 assert.deepEqual(requests.map(r=>r.buyer),[a,b]);
 for(const r of requests){
  const copy=structuredClone(w);
  assert.ok(L.replyRequest49(copy,r,true).ok);
  assert.equal(terms(copy,r.buyer,first)?.[1],r.fee);
  assert.deepEqual(L.requests49(copy),[]);
  assert.equal(L.replyRequest49(copy,requests.find(x=>x!==r),true).ok,false);
 }
});
test('Als de aanvraag zelf strandt blijft het andere besproken voorstel beschikbaar',()=>{
 const invite=L.inviteRequest49;
 try{
  L.inviteRequest49=()=>false;
  const w=round();
  assert.deepEqual(L.requests49(w),[]);
  assert.ok(terms(w,b,other));
  assert.ok(player(w,owner,first));
 }finally{L.inviteRequest49=invite}
});
test('Bij drie gegadigden blijft het besproken eerste voorstel mogelijk na verlies van de tweede keus',()=>{
 for(const reverse of [false,true]){
  const w=structuredClone(start);
  const desks=[a,'c6',b].map(id=>{
   const seen=new Set(id===a?[first]:[first,other]);
   return [w.teams[id],{seen,discussed:seen,choices:[],pledged:new Set(),held:0,heldPay:0}];
  });
  D.rent20(w,new Map(reverse?desks.reverse():desks));
  assert.ok(terms(w,'c6',other));
  const requests=L.requests49(w);
  assert.deepEqual(requests.map(r=>r.buyer),[a,b]);
  assert.ok(L.replyRequest49(w,requests[1],true).ok);
  assert.ok(terms(w,b,first));
  assert.equal(L.replyRequest49(w,requests[0],true).ok,false);
 }
});
