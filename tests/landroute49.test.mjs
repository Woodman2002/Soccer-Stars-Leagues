import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {
 world_career:C,world_abroad:B,world_market:M,world_competitions:K,
 world_international:I,world_finance:F
}=await engine();

function employer(w,id){
 return w.teams[id]||B.employer42(w,id);
}
function advance(w){
 // Controlled season standings without playing the league. Contract expiries,
 // registrations, next budgets and the new calendar all use the real engine.
 w.day=172;w.finished=true;w.fixtures=[];
 for(const c of Object.keys(K.initialCo)){
  w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
  w.winners[c]=w.pyramid[c][0][0];
 }
 const year=w.year;
 assert.ok(C.newSeason(w));
 assert.deepEqual([w.year,w.day],[year+1,0]);
}
test('24-17 · dezelfde Canadees tekent van Mexico via Brazilië in Engeland, twee zomers en twee verschillende betalers',()=>{
 const w=C.createWorld('c35',23908);
 const uid='pc8tr-30',initial=I.registered42(w).get(uid);
 assert.equal(initial.name,'Richie Gagnon');
 assert.equal(initial.nat,'CAN');
 const origin=structuredClone(initial.birth);
 function checkOwner(id){
  const all=[...Object.values(w.teams),...B.schools42(w)];
  assert.deepEqual(all.filter(t=>t.roster.some(p=>p.id===uid)).map(t=>t.id),[id]);
  const p=I.registered42(w).get(uid);
  assert.equal(p.nat,'CAN');
  assert.deepEqual(p.birth,origin);
  return p;
 }
 for(const [from,to,years] of [['extMEX','extBRA',1],['extBRA','c44',3]]){
  w.day=86;
  const s=employer(w,from),t=employer(w,to),p=checkOwner(from);
  assert.equal(p.contract,1);
  const oldSalary=p.week17;
  const q=B.contract42(w,t,null,p,years);
  assert.ok(q.willing&&q.fee>0);
  const bid={role:q.role,years,weekly:q.weekly,sign:q.fee};
  const fee=()=>t.outside42?t.fees42||0:t.flows?.fees||0;
  const sold=s.cash,cash=t.cash,fees=fee();
  const offer=M.preBid42(w,t,s,p,bid);
  assert.equal(offer.reason,'');
  assert.ok(offer.due>w.day);
  M.resolvePre42(w);
  assert.deepEqual([s.cash,t.cash,fee()],[sold,cash,fees]);
  assert.ok(!M.agreement14(w,p));
  assert.equal(checkOwner(from),p);
  w.day=offer.due;
  M.resolvePre42(w);M.resolvePre42(w);
  const x=M.agreement14(w,p);
  assert.deepEqual([x?.from,x?.to,x?.fee,x?.signing,x?.start],[from,to,0,q.fee,173]);
  assert.deepEqual([s.cash,t.cash,F.round9(fee()-fees)],[sold,F.round9(cash-q.fee),q.fee]);
  assert.equal(p.week17,oldSalary);
  assert.equal(checkOwner(from),p);
  console.log(w.year,w.day,p.name,from,to,'tekengeld',x.signing,'loon',x.weekly);
  w.day=172;
  assert.equal(checkOwner(from),p);
  advance(w);
  const next=checkOwner(to);
  assert.equal(next.contract,years);
  assert.equal(next.week17,bid.weekly);
  assert.ok(!M.agreement14(w,next));
 }
 assert.equal(w.teams.c44.country,'Engeland');
});
