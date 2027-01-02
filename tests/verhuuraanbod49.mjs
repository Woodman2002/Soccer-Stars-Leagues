// Short stand-alone replay. No manufactured contact list, financial
// changes, staffing instructions or replacement for a market decision.
// Run with node tests/verhuuraanbod49.mjs (SSL_SITE optional).
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R}=await engine();
const offers=[],wins=[],signed=[],seen=new Set();
const invite=L.inviteRequest49,matches=L.matches42;
L.inviteRequest49=function(w,bid,review,named){
 const ok=invite.apply(this,arguments);
 if(ok&&named){
  const {p,t,buyer,fee,share}=bid;
  assert(buyer.roster.some(q=>w.follow28[q.id]?.[t.id]>=w.day));
  assert.equal(w.rentRequests49.filter(r=>r.named49&&r.owner===t.id&&!r.closed).length,1);
  assert(!seen.has(t.id+'/'+buyer.id+'/'+p.id));
  seen.add(t.id+'/'+buyer.id+'/'+p.id);
  offers.push({day:w.day,p,t,buyer,fee,share,listed:D.listedLoan49(w,t,p),known:R.known42(w,buyer,p,t)});
 }
 return ok;
};
L.matches42=function(w,desks){
 const chosen=matches.apply(this,arguments);
 for(const x of chosen)if(x.held49?.named49){
  assert(desks.some(rows=>rows.includes(x)));
  assert.equal(x.share,x.held49.share);
  assert.equal(x.fee,x.held49.fee);
  wins.push([w.day,x]);
 }
 return chosen;
};
const w=C.createWorld(null,23901);
for(let day=0;day<4;day++){
 C.advance(w,{until:day,stop:false});
 assert(L.validRequests49(w));
 for(const [d,bid] of wins)if(d===day){
  const {buyer,t,p,fee,share}=bid;
  assert(buyer.roster.includes(p)&&!t.roster.includes(p));
  assert.equal(p.loan.owner,t.id);
  assert.equal(p.loan.fee,fee);
  assert.equal(p.loan.share,share);
  signed.push({day,buyer,t,p});
 }
}
console.table(offers.map(({day,p,t,buyer,fee,share,listed,known})=>({
 dag:day,van:t.name,aan:buyer.name,speler:p.name,huursom:fee*1000,loon:share,publiek:listed,bekend:known,
 getekend:signed.find(x=>x.p===p&&x.buyer===buyer)?.day??'—',
 club:Object.values(w.teams).find(x=>x.roster.includes(p))?.name
})));
assert(offers.length>0&&signed.length>0);
assert(offers.length>signed.length);
assert.deepEqual(L.requests49(w,true),[]);
console.log(offers.length+' gerichte aanbiedingen, '+signed.length+' via die route getekend in de eerste vier dagen.');
