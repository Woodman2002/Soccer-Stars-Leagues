import {oudeBeginstand} from './beginstand.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_abroad:B,world_deals:D,world_market:M,world_listings:A}=await engine();
// Isolate the human response and the real closing review. A local rental
// accepted immediately has no pending decision. A foreign office can wait.
test('Vrije speler · loonvraag beantwoorden op de laatste dag of laten verlopen',()=>{
 const w=oudeBeginstand(23901);
 w.day=51;
 const t=w.teams.c0,p=w.free.find(x=>x.id==='p9mhvyv-0'),cash=t.cash;
 const terms=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
 assert.ok(terms.willing);
 const weekly=D.euros17(terms.minimum-.001);
 assert.ok(M.offer(w,'free',p.id,0,3,0,terms.role,weekly,{sign28:terms.fee}));
 const [o]=w.offers;
 assert.ok(o.due>w.day);
 w.day=o.due-1;
 M.settleOffers(w);
 assert.equal(o.state,'open');
 w.day=o.due;
 M.settleOffers(w);
 assert.equal(o.state,'counter');
 assert.ok(o.personal17>weekly&&o.expires>w.day);
 w.day=o.expires;
 M.settleOffers(w);
 assert.equal(o.state,'counter');
 assert.ok(w.free.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,cash);
 const wait=JSON.parse(JSON.stringify(w));
 assert.ok(M.acceptCounter(w,p.id));
 assert.equal(M.acceptCounter(w,p.id),false);
 assert.ok(t.roster.includes(p)&&!w.free.includes(p));
 assert.equal(p.week17,o.personal17);
 assert.equal(t.cash,cash-terms.fee);
 wait.day++;
 assert.equal(M.acceptCounter(wait,p.id),false);
 M.settleOffers(wait);M.settleOffers(wait);
 assert.equal(wait.offers.length,0);
 assert.equal(wait.bidLog.length,1);
 assert.equal(wait.bidLog[0].state,'Verlopen');
 assert.ok(wait.free.some(x=>x.id===p.id));
 assert.ok(!wait.teams[t.id].roster.some(x=>x.id===p.id));
 assert.equal(wait.teams[t.id].cash,cash);
 assert.equal(wait.moves,0);
});

for(const loan of [false,true])test('Buitenlandse '+(loan?'huur':'koop')+' · wachten, antwoorden en te laat reageren als verkoper',()=>{
 const w=C.createWorld(loan?'c0':'c32',23901),t=w.teams[w.club],p=t.roster[loan?5:0];
 const id=loan?'extBEL':'extESP',buyer=B.employer42(w,id);
 let bid;
 if(loan){
  bid=B.contacts44(w,t,p,.75).find(x=>x.t.id===id).bid;
 }else{
  assert.ok(A.putOnMarket(w,p.id,500));
  const terms=B.contract42(w,buyer,t,p);
  assert.ok(terms.willing);
  bid={years:terms.years,role:terms.role,weekly:terms.weekly,sign:terms.fee,fee:500};
 }
 const before=[t.cash,buyer.cash],offer=B.submit42(w,buyer,t,p,bid);
 assert.equal(offer.reason,'');
 assert.ok(offer.due>w.day&&bid.fee>0);
 w.day=offer.due-1;
 B.settle42(w);
 assert.equal(w.crossBids42.length,1);
 assert.equal(w.crossBids42[0].authorized,false);
 assert.equal(w.crossBids42[0].loan,loan);
 assert.deepEqual([t.cash,buyer.cash],before);
 for(const answer of ['ja','nee','geen antwoord']){
  const x=JSON.parse(JSON.stringify(w)),seller=x.teams[t.id],other=B.employer42(x,id);
  x.day=offer.due;
  if(answer!=='geen antwoord')assert.ok(B.decide42(x,p.id,id,answer==='ja'));
  else{
   const late=structuredClone(x);
   late.day++;
   assert.equal(B.decide42(late,p.id,id,true),false);
  }
  B.settle42(x);B.settle42(x);
  assert.equal(x.crossBids42.length,0);
  assert.equal(B.decide42(x,p.id,id,true),false);
  const moved=answer==='ja';
  assert.equal(seller.roster.some(a=>a.id===p.id),!moved);
  const signed=other.roster.find(a=>a.id===p.id);
  assert.equal(!!signed,moved);
  assert.equal((x.foreignFlows42||[]).filter(a=>a.id===p.id).length,Number(moved));
  if(!moved)assert.deepEqual([seller.cash,other.cash],before);
  else{
   assert.equal(seller.cash,D.euros17(before[0]+bid.fee));
   assert.equal(!!signed.loan,loan);
  }
 }
});
