// Bied binnen de acht landen in het laatste contractjaar, ook bij een langere startverbintenis.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_random:X,world_career:C,world_market:M,world_prices:P,world_recruitment:R,world_abroad:B}=await engine();
const sample=C.createWorld('c0',23901);
function setup(external=false,mode='ai'){
 const w=structuredClone(sample);w.day=86;
 const s=external?B.employer42(w,'extPOR'):w.teams.c0;
 const t=external?B.employer42(w,'extPOL'):w.teams.c35;
 const p=s.roster.find(a=>a.id===(external?'p420rcr-1':'p11iec7e-1'));if(!external)p.contract=1;
 if(mode==='trainer')w.club=t.id;
 if(mode==='eigenaar'){
  w.club='c95';w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
 }
 const a=w.teams.c1,b=B.employer42(w,external?'extMEX':'extGER');
 for(const club of [a,w.teams.c68,w.teams.c69])P.follow28(w,club,p,R.plans14(w,club),5);
 b.eyes29={[p.id]:[w.year,w.day-1,s.id]};
 const q=B.contract42(w,t,null,p,external?1:3);
 const offer=M.preBid42(w,t,s,p,{role:q.role,years:q.years,weekly:q.weekly,sign:q.fee});
 assert.ok(offer.deal,offer.reason);assert.ok(offer.due>w.day);
 return {w,s,t,p,a,b,due:offer.due};
}
test('Dezelfde terugbelkans voor trainer, eigenaar en AI, uitsluitend tijdens de echte bedenktijd',()=>{
 const results=[];
 for(const mode of ['trainer','eigenaar','ai']){
  const {w,s,t,p,a,b,due}=setup(false,mode);
  // No second search on the day the desks submit their offers.
  assert.equal(R.responses42(w).size,0);assert.equal(R.responses42(w,true).size,0);
  w.day=due;
  const calls=R.responses42(w);
  assert.deepEqual(calls.get(a.id),[p]);
  assert.deepEqual(R.responses42(w,true).get(b.id),[p]);
  assert.ok(!calls.has(t.id)&&!calls.has(s.id));
  const copy=structuredClone(w);
  assert.deepEqual(R.responses42(copy).get(a.id).map(x=>x.id),[p.id]);
  results.push([due,[...calls.keys()]]);
  w.day++;
  assert.equal(R.responses42(w).size,0);assert.equal(R.responses42(w,true).size,0);
 }
 assert.deepEqual(results[0],results[1]);assert.deepEqual(results[0],results[2]);
});
test('Een ingetrokken, onbetaalbaar of afgewezen aanbod roept geen andere clubs op',()=>{
 for(const why of ['ingetrokken','kas','loon','optie','andere club']){
  const {w,t,p,due}=setup();
  w.day=due;
  if(why==='ingetrokken')assert.ok(M.preDrop42(w,t,p.id));
  if(why==='kas')t.cash=-1;
  if(why==='loon')w.preBids42[0].weekly=.001;
  if(why==='optie')p.terms20={extend:true};
  if(why==='andere club')w.preBids42[0].from='c91';
  assert.equal(R.responses42(w).size,0,why);
  assert.equal(R.responses42(w,true).size,0,why);
 }
});
test('De interesse moet nog lopen of er is een actueel scoutverslag van de juiste werkgever',()=>{
 const {w,s,p,a,b,due}=setup();w.day=due;
 w.follow28[p.id][a.id]=w.day-1;
 assert.ok(!R.responses42(w).has(a.id));
 for(const eye of [[w.year-1,15,s.id],[w.year,w.day,s.id],[w.year,14,'c55']]){
  b.eyes29[p.id]=eye;
  assert.ok(!R.responses42(w,true).has(b.id));
 }
 delete w.follow28;
 assert.equal(R.responses42(w).size,0);
 b.eyes29[p.id]=[w.year,w.day-1,s.id];
 assert.deepEqual(R.responses42(w,true).get(b.id),[p]);
});
for(const outside of [false,true])test('Echte afweging bij beide soorten werkgevers voor een '+(outside?'buitenlandse':'binnenlandse')+' registratie',()=>{
 const {w,p,t,a,b,due}=setup(outside);w.day=due;
 a.cash=50000; // Deze volger kan ook daadwerkelijk betalen.
 // Keep the scouting desk idle so this is strictly the agent's callback.
 for(const x of a.roster)x.contract=3;
 assert.equal(R.watchCover42(w,a),false);
 assert.equal(R.attention14(w,a,'markt'),false);
 const rng=X.random(X.hash([w.seed,w.year,w.day,b.id,'scout'].join('/')));
 assert.ok(rng()>B.marketPlan42(w,b).search);
 const original=R.preCandidate42,seen=[];
 try{
  R.preCandidate42=(world,buyer,seller,player,...args)=>{
   if(p===player)seen.push(buyer.id);
   return original(world,buyer,seller,player,...args);
  };
  B.buyers42(w);
  R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 }finally{R.preCandidate42=original}
 const offers=w.preBids42.filter(x=>x.id===p.id);
 for(const id of [a.id,b.id]){
  assert.equal(seen.filter(x=>x===id).length,1,id);
  assert.equal(offers.filter(x=>x.to===id).length,1,id);
 }
 assert.ok(offers.some(x=>x.to===t.id));
 assert.ok(offers.every(x=>x.due===due));
 assert.equal(offers.length,new Set(offers.map(x=>x.to)).size);
 assert.ok(seen.includes('c68')&&!offers.some(x=>x.to==='c68'));
 assert.equal(R.responses42(w,true).has(b.id),false);
 assert.equal(R.responses42(w).has(a.id),false);
});
