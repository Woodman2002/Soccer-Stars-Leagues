import {test} from 'node:test';
import assert from 'node:assert/strict';
import {voorKasduur49} from './startkas49.mjs';
import {engine} from './bundle.mjs';
import {fondsenBeginstand} from './beginstand.mjs';
const {core_players:Q,world_career:C,world_deals:D,world_market:M,world_prices:P,world_recruitment:R,world_finance:F,world_jobs:J,world_emergency:E,world_incoming:I}=await engine();
const present=C.createWorld('c0',123);
const previous=fondsenBeginstand();
J.changeEmployer(previous,'c0',false,true);
function cutoff(sample=present){
 const w=structuredClone(sample),s=Object.values(w.teams).find(t=>t.name==='Vitesse');
 const p=s.roster.find(x=>x.id==='p1uheia2-0');
 assert.equal(p.name,'Koen Visser');
 w.day=26;
 // The same deadline, seller and player. Preserve the historical Ajax
 // quotation. Price and cash have changed at today's opening.
 const b=w.teams.c0,r=sample===previous?w.teams.c2:w.teams.c4;
 const price=P.askingPrice(w,s,p,0,b);
 return {w,s,p,b,r,price};
}
function rivalTerms(w,s,p,r,price){
 const deal=D.aiDeal(w,r,p,s,price);
 assert.ok(deal);
 deal.weekly=Q.weeklyOffer49(deal.weekly*1.4);
 return deal;
}
function bidder(w,s,p,r,price,deal){
 assert.ok(M.hold28(w,r,{p,seller:s,fee:price,deal},true));
 assert.equal(w.tenders28[0].due,26);
 assert.equal(w.tenders28[0].until,26);
}
function register(w,id){
 const clubs=Object.values(w.teams).filter(t=>t.roster.some(x=>x.id===id));
 assert.equal(clubs.length,1);
 return clubs[0].id;
}
test('De eerdere openingskas van Ajax dekt de directe betaling op de laatste dag niet',()=>{
 const {w,s,p,price}=cutoff(voorKasduur49(C,F,'c0',123)),r=w.teams.c2,log={};
 const before=JSON.stringify([r.cash,s.cash,r.roster,s.roster,w.offers,w.tenders28]);
 assert.equal(r.name,'Ajax');
 assert.equal(D.aiDeal(w,r,p,s,price,0,null,price,null,log),null);
 assert.equal(log.rejection,'permit');
 const needed=price+log.proposedSigning+log.cashDue;
 assert.ok(F.bridgeRoom44(w,r,log.proposedWeekly,needed)<needed);
 assert.deepEqual(JSON.stringify([r.cash,s.cash,r.roster,s.roster,w.offers,w.tenders28]),before);
 console.log('Ajax',r.cash,price,log.proposedSigning,log.reason);
});

test('De vastgelegde aanvangsduur laat Ajax ruimte voor een bod zonder vooraf af te schrijven',()=>{
 const {w,s,p,price}=cutoff(),r=w.teams.c2,log={};
 const before=JSON.stringify([r.cash,s.cash,r.roster,s.roster,w.offers,w.tenders28]);
 assert.equal(r.name,'Ajax');
 const deal=D.aiDeal(w,r,p,s,price,0,null,price,null,log);
 assert.ok(deal);
 assert.ok(M.permitBid11(w,r,price,deal.fee,deal.weekly).ok);
 assert.ok(F.bridgeRoom44(w,r,deal.weekly,price+deal.fee)>=price+deal.fee);
 assert.equal(JSON.stringify([r.cash,s.cash,r.roster,s.roster,w.offers,w.tenders28]),before);
 console.log('Ajax na herberekening',r.cash,price,deal.fee,deal.weekly);
});

for(const [sample,label] of [[previous,'2.48 · Ajax'],[present,'actueel · FC Twente']])
test('12-11 en V-5.08/09 · sleutelspeler Vitesse, hogere eis op de laatste dag, verval en mislukte vervanging · '+label,()=>{
 const controls=[];
 for(const rivalFirst of [true,false]){
  const {w,s,p,b,r,price}=cutoff(sample);
  const ids=s.roster.map(x=>x.id),first=ids.length;
  assert.ok(P.position(w,s,p).starter);
  const original=[s,b,r].map(t=>t.cash);
  // Quote both contracts before submission. A new enquiry after the
  // competitor becomes known can legitimately change the proposed terms.
  const deal=rivalTerms(w,s,p,r,price);
  const own=D.negotiate20(w,b,p,D.proposal(w,b,p,s,3),{},price);
  if(rivalFirst)bidder(w,s,p,r,price,deal);
  assert.ok(M.offer(w,s.id,p.id,price,3,0,own.role,own.weekly,{sign28:own.fee}));
  if(!rivalFirst)bidder(w,s,p,r,price,deal);
  M.settleOffers(w);M.resolve28(w);
  const o=w.offers[0];
  assert.equal(o.expires,26);
  assert.equal(o.state,'counter');
  assert.ok(o.personal17>o.week17);
  controls.push([o.week17,o.personal17,o.signing,o.role17,o.ask,o.expires]);
  assert.equal(register(w,p.id),s.id);
  assert.deepEqual([s,b,r].map(t=>t.cash),original);
  for(const choice of ['match','decline','lost','late']){
   const copy=JSON.parse(JSON.stringify(w));
   const [seller,buyer,rival]=[s,b,r].map(t=>copy.teams[t.id]);
   if(choice==='match')assert.ok(M.acceptCounter(copy,p.id));
   if(choice==='lost'){rival.cash=0;buyer.cash=0;assert.ok(!M.acceptCounter(copy,p.id))}
   if(choice==='late'){copy.day=27;assert.ok(!M.acceptCounter(copy,p.id))}
   M.resolve28(copy,true);M.settleOffers(copy);
   const target=choice==='match'?buyer:choice==='decline'?rival:seller;
   const sold=target!==seller;
   assert.equal(register(copy,p.id),target.id,choice);
   assert.ok(E.playable(copy,target,target.roster.find(x=>x.id===p.id)));
   assert.equal(copy.moves,Number(sold));
   assert.equal(F.round9(seller.cash-original[0]),sold?price:0);
   assert.equal(seller.roster.length,first-Number(sold));
   assert.deepEqual(seller.roster.map(x=>x.id),ids.filter(k=>!sold||k!==p.id));
   assert.equal(M.agreement14(copy,p),null);
   const snapshot=JSON.stringify([seller.cash,buyer.cash,rival.cash]);
   M.resolve28(copy,true);M.settleOffers(copy);
   assert.equal(JSON.stringify([seller.cash,buyer.cash,rival.cash]),snapshot);
   console.log(s.name,p.name,price,o.week17,o.personal17,rivalFirst,choice,target.name,seller.roster.length);
  }
 }
 assert.deepEqual(controls[0],controls[1]);
});
test('Een extra bod op de slotdag volgt uit druk en de aanwezige concurrentie en blijft begrensd door betaalruimte',()=>{
 const {w,s,p,b,price}=cutoff(),report=R.report9(w,b,p);
 const view=R.view14(w,b),limit=price*2;
 function value(day,available,competing){
  const copy={...w,day},d={...view,pressure:0,expected:available};
  return P.openingFee42(copy,b,p,s,report,d,price,limit,competing).fee;
 }
 const early=value(10,4,true),rush=value(26,4,true),covered=value(26,7,true),alone=value(26,4,false);
 console.log('eerdere opening, slotdag, voldoende dekking, geen ander bod',early,rush,covered,alone);
 assert.ok(rush>early&&rush>covered&&rush>alone&&rush<=limit);
 assert.equal(value(10,7,true),covered);
});
for(const [sample,label] of [[previous,'2.48 · Ajax'],[present,'actueel · FC Twente']])
test('Vitesse verkoopt en ziet een reëel bod op de vervanger op de laatste dag mislukken · '+label,()=>{
 const {w,s,p,r:b,price}=cutoff(sample);
 J.changeEmployer(w,s.id,'Vitesse',true);
 assert.equal(w.club,s.id);
 const deal=D.aiDeal(w,b,p,s,price);
 assert.ok(deal);
 I.submit28(w,b,{seller:s,p,fee:price,deal});
 assert.equal(w.incoming?.until,26);
 assert.ok(I.acceptInterest(w));
 assert.ok(E.playable(w,b,p));
 const after=s.roster.map(x=>x.id),cash=s.cash;
 const target=Object.values(w.teams).find(t=>t.name==='Go Ahead Eagles'),q=target.roster.at(-1);
 const ask=P.askingPrice(w,target,q,0,s);
 assert.ok(ask>0);
 const bid=Math.floor(ask*.9);
 assert.ok(M.offer(w,target.id,q.id,bid));
 M.settleOffers(w);M.resolve28(w);
 console.log('Vervanger na verkoop',q.name,ask,bid,w.offers[0]?.state,w.offers[0]?.ask);
 assert.equal(register(w,q.id),target.id);
 if(w.offers.length)assert.equal(w.offers[0].expires,26);
 w.day++;
 assert.ok(!M.acceptCounter(w,q.id));
 M.settleOffers(w);M.resolve28(w,true);
 assert.equal(register(w,q.id),target.id);
 assert.deepEqual(s.roster.map(x=>x.id),after);
 assert.equal(s.cash,cash);
 assert.equal(w.moves,1);
});
