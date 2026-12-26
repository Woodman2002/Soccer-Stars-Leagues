import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_random:X,world_career:C,world_market:M,world_recruitment:R,world_abroad:B}=await engine();
const sample=C.createWorld('c0',23901);
function enquiry(mode='ai'){
 const w=structuredClone(sample),s=B.employer42(w,'extPOR'),t=B.employer42(w,'extPOL');
 const a=w.teams.c1,b=B.employer42(w,'extMEX');
 const p=s.roster.find(a=>a.id==='p420rcr-1');
 a.cash=50000;
 for(const x of a.roster)x.contract=3;
 if(mode==='trainer')w.club=a.id;
 if(mode==='eigenaar')w.owner21={active:a.id,portfolio:{[a.id]:{pct:60}}};
 function terms(x){
  const q=B.contract42(w,x,null,p,1);
  assert.ok(q.willing,q.reason);
  return {weekly:q.weekly,sign:q.fee,years:q.years,role:q.role};
 }
 w.day=80;
 for(const buyer of [a,b]){
  const off=B.submit42(w,buyer,s,p,{...terms(buyer),expiry:true,fee:0});
  assert.ok(off.expiry,off.reason);
  assert.equal(w.follow28?.[p.id]?.[buyer.id],undefined);
  assert.equal(buyer.eyes29?.[p.id],undefined);
 }
 w.day=86;
 function first(){
  const initial=M.preBid42(w,t,s,p,terms(t));
  assert.ok(initial.deal,initial.reason);
  assert.equal(initial.due,87);
  return initial.due;
 }
 return {w,s,t,p,a,b,first,terms};
}
test('Een voorwaardelijk contact kan bij een concreet voorcontract alsnog op dezelfde deadline meebieden',()=>{
 const {w,s,t,p,a,b,first,terms}=enquiry(),due=first();
 assert.equal(R.responses42(w).size,0);
 assert.equal(R.responses42(w,true).size,0);
 assert.equal(M.preAlternatives42(w,p).length,1);
 w.day=due;
 for(const buyer of [a,b])assert.ok(M.preCheck42(w,buyer,s,p,terms(buyer)).deal);
 assert.deepEqual(R.responses42(w).get(a.id),[p]);
 assert.deepEqual(R.responses42(w,true).get(b.id),[p]);
 // Bij de gewone zoekbeurt zijn beide clubs vandaag inactief.
 assert.equal(R.watchCover42(w,a),false);
 assert.equal(R.attention14(w,a,'markt'),false);
 const rng=X.random(X.hash([w.seed,w.year,w.day,b.id,'scout'].join('/')));
 assert.ok(rng()>B.marketPlan42(w,b).search);
 B.buyers42(w);
 R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 const bids=w.preBids42.filter(o=>o.id===p.id);
 assert.deepEqual(bids.map(x=>x.to).sort(),[t.id,a.id,b.id].sort());
 assert.ok(bids.every(o=>o.due===due));
 assert.equal(M.preAlternatives42(w,p).length,3);
 assert.equal(w.expiring42.some(x=>x.id===p.id),false);
 assert.ok(s.roster.includes(p)&&!M.agreement14(w,p));
});
test('Geen terugbelkans voor een oud contact, bij een andere registratie of zonder live bod',()=>{
 const {w,t,p,a,b,first}=enquiry();
 const due=first();
 w.day=due;
 for(const delta of [{year:w.year-1},{from:'extGER'},{day:w.day}]){
  const copy=structuredClone(w);
  for(const x of copy.expiring42)Object.assign(x,delta);
  assert.equal(R.responses42(copy).has(a.id),false);
  assert.equal(R.responses42(copy,true).has(b.id),false);
 }
 assert.ok(M.preDrop42(w,t,p.id));
 assert.equal(R.responses42(w).size+R.responses42(w,true).size,0);
});
for(const role of ['trainer','eigenaar'])test('Zelf beslissen na een eerder voorbehoud als '+role,()=>{
 const {w,t,p,s,a,first,terms}=enquiry(role);
 const due=first();
 const news=w.news.filter(x=>x.msg.includes(p.name)&&x.msg.includes(a.name));
 assert.equal(news.length,1);
 assert.ok(news[0].msg.includes('voorcontract'));
 assert.ok(!news[0].msg.includes('€')&&!news[0].msg.includes(t.name));
 assert.equal(w.preBids42.length,1);
 w.day=due;
 const own=M.preBid42(w,a,s,p,terms(a));
 assert.ok(own.deal,own.reason);
 assert.equal(own.due,due);
 assert.equal(w.expiring42.some(x=>x.id===p.id&&x.to===a.id),false);
});
