import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F,world_licence:L,world_market:M,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);

function arrears(amount){
 const w=structuredClone(sample),t=w.teams.c25;
 w.day=20;
 t.cash=1-amount;t.playerDue11=1;t.ledger={income:56};
 return {w,t};
}

test('Het bestuur weegt ook combinaties als alleen het stadion op zichzelf genoeg opbrengt',()=>{
 for(const gap of [2,31,78]){
  const {w,t}=arrears(gap),seats=G.seats(t);
  const quotes=Object.fromEntries(Object.keys(G.buildings).map(k=>[k,G.saleValue(w,t,k)]));
  const other=Object.keys(quotes).filter(k=>k!=='stand'&&quotes[k]);
  assert.ok(quotes.stand>gap);
  if(gap>2)assert.ok(other.every(k=>quotes[k]<gap));
  assert.ok(other.reduce((s,k)=>s+quotes[k],0)>=gap);
  G.restructure(w,t);
  const sold=t.site37.history.filter(r=>r[2]==='sale');
  assert.equal(sold.length,gap===2?1:gap===31?2:4);
  assert.ok(sold.every(r=>other.includes(r[1])&&quotes[r[1]]===r[4]));
  const money=sold.reduce((s,r)=>s+r[4],0);
  assert.ok(money>=gap&&sold.every(r=>money-r[4]<gap));
  assert.equal(t.flows.liquidation,money);
  assert.equal(t.cash,money-gap);
  assert.equal(t.playerDue11,0);
  assert.equal(G.seats(t),seats);
  assert.ok(!t.site37.moved&&!t.site37.right42);
 }
});

test('Een werkelijke terugbetaling bij annulering kan de gehele achterstand oplossen',()=>{
 const w=structuredClone(sample),t=w.teams.c25;
 w.day=20;t.cash=10000;
 assert.ok(G.buildFacility(w,t,'training'));
 const refund=G.progress(w,t.construction).refund;
 assert.ok(refund>2&&refund<t.construction.cost);
 t.cash=-1;t.playerDue11=1;t.ledger={income:56};
 G.restructure(w,t);
 assert.ok(!t.construction);
 assert.equal(t.cash,F.round9(refund-2));
 assert.equal(t.playerDue11,0);
 assert.equal(t.site37.history.at(-1)[2],'cancel');
 assert.ok(!t.flows.liquidation&&!t.lastSale);
});

test('De tweede kredietcontrole laat een bestuur opnieuw handelen bij een resterende loonachterstand',()=>{
 const w=structuredClone(sample),t=w.teams.c25;
 t.roster.splice(4);t.cash=-120;t.playerDue11=5;
 // Isolate the two hearings. No match or trading income in between.
 for(const [day,released] of [[7,27],[14,49]]){
  w.day=day;
  L.distress22(w);
  assert.equal(t.flows.liquidation,released);
  assert.equal(t.cash,-120+released);
  assert.equal(t.playerDue11,5);
  assert.equal(t.watch11.shortfall,125-released);
  assert.equal(L.report11(w,t).shortfall,t.watch11.shortfall);
  assert.ok(!t.insolvent22&&!t.site37.moved);
 }
 assert.deepEqual(t.site37.history.filter(r=>r[2]==='sale').map(r=>r[1]),['academy','training']);
});

function bid(split=false,gap=330){
 const w=structuredClone(sample),t=w.teams.c25,buyer=w.teams.c0,p=t.roster[3];
 w.day=7;t.cash=10-gap;t.playerDue11=10;
 buyer.cash=50000;
 const q=D.proposal(w,buyer,p,t,2);
 assert.ok(q.willing);
 assert.ok(M.offer(w,t.id,p.id,340,2,0,q.role,q.weekly,{split}));
 assert.equal(M.decision42(w,t.id,p.id),w.day);
 assert.equal(M.strongest14(w,p).best.seller,t);
 assert.equal(L.report11(w,t).shortfall,gap);
 return {w,t,buyer,p};
}
test('Een concreet financierbaar bod kan verkoop voorkomen en betaalt pas bij de overdracht',()=>{
 const {w,t,buyer,p}=bid();
 assert.equal(G.earlyReview42(w,t,L.report11(w,t)),false);
 assert.equal(t.cash,-320);
 assert.equal(t.playerDue11,10);
 assert.ok(!t.flows.liquidation&&t.roster.includes(p));
 M.settleOffers(w);
 assert.ok(buyer.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,10);
 assert.equal(t.playerDue11,0);
 assert.ok(!t.flows.liquidation);
});
test('Een afgehaakte koper of een termijn van volgend jaar dekt het volledige tekort vandaag niet',()=>{
 for(const split of [true,false]){
  const {w,t,buyer,p}=bid(split);
  if(!split){
   buyer.cash=0;
   assert.ok(!M.strongest14(w,p));
  }
  assert.ok(G.earlyReview42(w,t,L.report11(w,t)));
  assert.ok(t.flows.liquidation>0);
  assert.equal(t.cash,-320+t.flows.liquidation);
  const before=t.cash;
  M.settleOffers(w);
  assert.equal(buyer.roster.includes(p),split);
  assert.equal(t.cash,before+(split?170:0));
  assert.equal(t.playerDue11,10);
 }
});
test('Een eerste termijn samen met andere bezittingen kan tijd geven zonder de verhuizing door te drukken',()=>{
 const {w,t,p,buyer}=bid(true,240);
 assert.ok(G.earlyReview42(w,t,L.report11(w,t)));
 assert.ok(!t.flows.liquidation&&!t.lastSale);
 assert.equal(t.cash,-230);
 M.settleOffers(w);
 assert.ok(buyer.roster.includes(p));
 assert.equal(t.cash,-60);
 assert.equal(t.playerDue11,10);
 assert.ok(!t.flows.liquidation&&!t.lastSale);
 // Still €70,000 short after the first real instalment. The club can
 // make a separate emergency sale. Booking the future half is forbidden.
 assert.equal(L.report11(w,t).shortfall,70);
 assert.equal(L.permit11(w,t,'transfer',0,1.56).ok,false);
 const q=G.saleTerms11(w,t,'academy');
 assert.ok(q.sale>0&&q.sale<60);
 assert.ok(G.emergencySale(w,t,'academy'));
 assert.equal(t.cash,-60+q.sale);
 assert.equal(t.playerDue11,10);
 assert.equal(L.report11(w,t).shortfall,70-q.sale);
 assert.ok(!t.site37.moved);
});
