// C05. Independent opening copies. All 272 domestic clubs and all external
// employers keep their initial means, personnel, contacts and attributes.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_recruitment:R,world_incoming:I,
 world_listings:L,world_finance:F,core_players:P,core_random:r}=await engine();
const id='p1bhz6h8-0',seed=23901,club='c225';
const w=C.createWorld(club,seed),t=w.teams[club],p=w.free.find(x=>x.id===id);
assert.equal(Object.keys(w.teams).length,272);
const euros=n=>Math.round(1000*n);
const person=x=>[x.id,x.name,P.overall(x),x.age];
function side(v,s){
 const roster=s.roster.filter(a=>!a.loan&&a.contract>0).sort((a,b)=>P.overall(b)-P.overall(a));
 const plan=R.squad42(v,s);
 return {club:s.name,id:s.id,cash:euros(s.cash),players:roster.length,
  ownFive:P.quality({roster}),firstSeven:roster.slice(0,7).map(person),field:plan.five.map(person),six:plan.bench[0]&&person(plan.bench[0])};
}
const initial=side(w,t);
assert.ok(initial.ownFive<55&&p.age<=21);
const q=D.proposal(w,t,p,null,3);
assert.ok(q.willing&&M.offer(w,'free',id,0,3,0,q.role,q.weekly,{today14:true}));
M.settleOffers(w);M.settleOffers(w);
assert.equal(w.moves,1);assert.ok(t.roster.includes(p)&&!w.free.includes(p));
const improved=side(w,t);
assert.ok(improved.ownFive>55&&improved.ownFive>initial.ownFive);
assert.equal(improved.cash,initial.cash-euros(q.fee));
const save=JSON.stringify(w);
const result={seed,units:'EUR',initial,signed:{player:person(p),sign:euros(q.fee),weekly:euros(p.week17),years:p.contract},improved,cases:[]};
for(const route of ['kalender','losse zoekronde','zonder advertentie']){
 const v=JSON.parse(save),s=v.teams[club];
 const ask=route==='zonder advertentie'?null:250;
 if(ask!=null)assert.ok(L.putOnMarket(v,id,ask));
 if(route==='kalender')C.advance(v,{until:1,stop:false});
 else{
  // Exactly one isolated desk, ordinary day-1 market stream. No control
  // over which buyers take the initiative or what they are prepared to pay.
  v.day=1;
  R.recruitBetweenSeasons(v,r.random(r.hash([seed,v.year,v.day,'transfers'].join('/'))),true);
 }
 const offers=[];
 for(const o of I.all28(v).filter(x=>x.id===id)){
  assert.ok(I.focus28(v,id,o.buyer));
  const buyer=v.teams[o.buyer],player=s.roster.find(a=>a.id===id),d=o.deal17;
  const latest=D.negotiate20(v,buyer,player,D.proposal(v,buyer,player,s,d.years,d.role),{...d.options20,sign28:d.fee});
  const quote=M.saleQuote(v,id);
  offers.push({buyer:buyer.id,name:buyer.name,price:euros(o.price),expires:o.until,weekly:euros(d.weekly),
   currentMinimum:latest&&euros(latest.minimum),sign:euros(d.fee),years:d.years,executable:!!quote});
 }
 const contacts=D.liveInterest42(v,s,{id}).sort();
 const entry={route,day:v.day,ask:ask==null?null:euros(ask),contacts,offers};
 result.cases.push(entry);
 if(ask==null)continue;
 const offer=offers.find(x=>x.executable);
 assert.ok(offer&&offer.price>0,JSON.stringify(entry));
 assert.ok(I.focus28(v,id,offer.buyer));
 const approved=M.saleQuote(v,id);
 const later=approved.deal.options20?.split?Math.floor(approved.price/2):0;
 const paid=euros(approved.price-later);
 const buyer=v.teams[offer.buyer],before=JSON.stringify(v);
 entry.before=[side(v,s),side(v,buyer)];
 const sixth=entry.before[0].firstSeven[5][0];
 assert.ok(entry.before[0].firstSeven.slice(0,5).some(a=>a[0]===id));
 for(const action of ['weigeren','aanvaarden','geld weg','te laat']){
  const copy=JSON.parse(before),seller=copy.teams[club],bidder=copy.teams[offer.buyer];
  const moves=copy.moves,number=copy.globe20.bills.length;
  assert.ok(M.saleQuote(copy,id));
  if(action==='geld weg'||action==='te laat'){
   if(action==='geld weg')bidder.cash=0;
   else copy.day=offer.expires+1;
   assert.equal(M.saleQuote(copy,id),null);
   assert.ok(!I.acceptInterest(copy));
   assert.ok(seller.roster.some(x=>x.id===id));
   assert.equal(copy.moves,moves);
   entry[action]={accepted:false};
   continue;
  }
  if(action==='weigeren'){
   // The same three operations as the declineincoming control in career.js.
   assert.ok(I.decline42(copy));M.note(copy,'Bod afgewezen · '+copy.incoming.name);
   copy.incoming=null;I.reviewInterest(copy);
   assert.ok(copy.bidLog.some(x=>x.other===bidder.id&&x.state==='Afgewezen'));
   assert.ok(!I.all28(copy).some(x=>x.buyer===bidder.id&&x.id===id));
  }else{
   assert.ok(I.acceptInterest(copy));
   assert.equal(M.sell(copy,id),false);
  }
  const snapshots=[side(copy,seller),side(copy,bidder)];
  const bills=copy.globe20.bills.slice(number).filter(x=>!x.conditional&&x.name===p.name);
  entry[action]={snapshots,paidNow:snapshots[0].cash-entry.before[0].cash,guaranteedLater:euros(bills.reduce((n,x)=>n+x.amount,0))};
  const moved=action==='aanvaarden';
  assert.equal(copy.moves,moves+Number(moved));
  assert.equal(snapshots[0].cash,entry.before[0].cash+(moved?paid:0));
  assert.equal(snapshots[1].cash,entry.before[1].cash-(moved?paid+offer.sign:0));
  assert.equal(entry[action].guaranteedLater,moved?euros(later):0);
  assert.equal(seller.roster.some(x=>x.id===id),!moved);
  assert.equal(bidder.roster.filter(x=>x.id===id).length,Number(moved));
  assert.equal(snapshots[0].firstSeven.slice(0,5).some(a=>a[0]===sixth),moved);
  if(!moved)assert.deepEqual(snapshots,entry.before);
  else{
   const hired=bidder.roster.find(a=>a.id===id);
   assert.equal(euros(hired.week17),offer.weekly);
   assert.equal(hired.contract,offer.years);
   assert.equal(F.round9((snapshots[0].cash+snapshots[1].cash)-(entry.before[0].cash+entry.before[1].cash)),-offer.sign);
  }
 }
 assert.equal(before,JSON.stringify(v));
}
assert.equal(JSON.stringify(w),save);
console.log(JSON.stringify(result,null,2));
