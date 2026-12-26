import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {freeWorld} from './free-fixture42.mjs';
const {world_career:C,world_deals:D,world_market:M,world_prices:P,world_recruitment:R,world_player_dialogue:A}=await engine();
const seed=123,base=freeWorld(C,seed);
const russo={day:25,id:'p1dyb8f2-1',decision:27};
const dupont={day:51,id:'p1s8lugq-4',decision:52};

function negotiation({day,id}){
 const w=structuredClone(base);w.day=day;
 const p=w.free.find(x=>x.id===id),home=w.teams.c0,rival=w.teams.c1;
 // Original funded desks. The liquidity-loss case removes the cash
 // only after both offers have actually been submitted and saved.
 home.cash=15771;rival.cash=10490;
 if(id===dupont.id)for(const t of [w.teams.c2,w.teams.c3])P.follow28(w,t,p,R.plans14(w,t),2);
 const deal=D.aiDeal(w,rival,p,null,0);
 const terms=D.negotiate20(w,home,p,D.proposal(w,home,p,null,3),{});
 assert.ok(deal&&terms.willing);
 // Freeze the fee as well as the salary before varying submission order.
 const pay=D.euros17(terms.weekly*1.6);
 const rivalBid=()=>assert.ok(M.hold28(w,rival,{seller:null,p,fee:0,deal}));
 const submit=(desk=w,today14=false)=>assert.ok(M.offer(desk,'free',id,0,terms.years,0,terms.role,pay,{sign28:terms.fee,today14}));
 return {w,p,home,rival,deal,terms,pay,rivalBid,submit};
}
function processDay(w){
 M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
}
function signed(w,id,team){
 assert.ok(!w.free.some(p=>p.id===id));
 assert.deepEqual(Object.values(w.teams).filter(t=>t.roster.some(p=>p.id===id)).map(t=>t.id),[team]);
 assert.equal(w.moves,1);
 assert.equal(w.tenders28.length+w.offers.length,0);
}

test('Transfervrij bij en buiten de zomergrens. Dezelfde contracten bereiken de speler in beide volgordes',()=>{
 const rows=[];
 for(const sample of [russo,dupont])for(const order of ['eerst trainer','eerst rivaal','twee AI-clubs']){
  const {w,p,home,rival,deal,terms,pay,rivalBid,submit}=negotiation(sample);
  const {decision,id}=sample;
  const before=home.cash,other=rival.cash;
  if(order==='eerst trainer')submit();
  rivalBid();
  if(order==='eerst rivaal')submit();
  if(order==='twee AI-clubs'){
   w.unemployed20={year:w.year};
   assert.ok(M.hold28(w,home,{seller:null,p,fee:0,deal:{...terms,weekly:pay}}));
  }else{
   const o=w.offers[0],mine=M.standing14(w,home,o,p),competitor=M.live28(w,p,home);
   assert.ok(mine&&competitor&&mine.score>competitor.score);
   assert.equal(o.due,decision);assert.equal(o.expires,decision);
  }
  assert.ok(w.tenders28.every(x=>x.due===decision));
  assert.equal(M.decision42(w,'free',id),decision);
  assert.equal(M.bidDates14(w,'free',false,id).due,decision);
  while(w.day<decision){
   assert.ok(w.free.includes(p));assert.equal(home.cash,before);assert.equal(rival.cash,other);
   ++w.day;processDay(w);
  }
  signed(w,id,home.id);
  assert.equal(p.week17,pay);assert.equal(home.cash,before-terms.fee);assert.equal(rival.cash,other);
  rows.push({id,order,home:pay,rival:deal.weekly,day:w.day,club:p.mood17.club});
 }
 console.log(JSON.stringify({seed,rows}));
});

test('Geen fictieve marktdeadline voor een vrije speler. Alleen een concreet bod begrenst het gesprek',()=>{
 const {w,p,home,pay,terms,rivalBid,submit}=negotiation(dupont);
 assert.equal(D.agent28(w,home,p).interest.length,2);
 assert.equal(M.decision42(w,'free',p.id),undefined);
 assert.deepEqual(M.bidDates14(w,'free',false,p.id),{due:53,expires:58});
 rivalBid();
 assert.equal(A.limit42(w,'free',p.id),51);
 const a=A.respond(w,home,p,'free','offer',A.snapshot(terms,pay));
 assert.equal(a.phase,'agreed');assert.equal(a.until,w.day);
 assert.equal(A.respond(w,home,p,'free','time'),undefined);
 submit();
 assert.equal(w.offers[0].due,52);
 assert.equal(M.bidDates14(w,'free',false,w.free.find(x=>x!==p).id).due,53);
 ++w.day;processDay(w);
 signed(w,p.id,home.id);
});

test('Een oudere save met een latere beoordelingsdatum wordt op tijd herbeoordeeld, ook na kasverlies',()=>{
 for(const withdrew of [false,true]){
  const {w,p,rivalBid,submit}=negotiation(dupont);
  rivalBid();submit();
  Object.assign(w.offers[0],{due:53,expires:58});
  const restored=JSON.parse(JSON.stringify(w));
  if(withdrew)restored.teams.c0.cash=0;
  restored.day=52;processDay(restored);processDay(restored);
  signed(restored,p.id,withdrew?'c1':'c0');
 }
});

test('De afzonderlijke eigenaarsbalie en een expliciet snel verzoek gebruiken dezelfde beoordeling',()=>{
 for(const today of [false,true]){
  const {w,p,home,rivalBid,submit}=negotiation(dupont);
  w.club='c2';w.owner21={active:home.id,portfolio:{c0:{pct:60}}};
  rivalBid();D.ownerDesk22(w,home,desk=>submit(desk,today));
  assert.equal(home.offers22[0].due,today?51:52);
  processDay(w);processDay(w);
  assert.ok(w.free.includes(p));assert.equal(w.moves,0);
  assert.equal(home.offers22[0].due,52);assert.equal(home.offers22[0].expires,52);
  if(today)assert.equal(home.offers22[0].wait20,'Bekijkt alternatieven');
  ++w.day;
  processDay(w);processDay(w);
  assert.equal(home.offers22.length,0);signed(w,p.id,home.id);
 }
});

test('Een geldig tegenbod op de beslisdag laat een laatste reactie toe en vervalt bij doorgaan',()=>{
 for(const match of [true,false]){
  const {w,p,home,rival,deal,terms,rivalBid}=negotiation(dupont);
  deal.weekly=D.euros17(deal.weekly*1.4);
  rivalBid();
  assert.ok(M.offer(w,'free',p.id,0,terms.years,0,terms.role,terms.weekly,{sign28:terms.fee}));
  ++w.day;M.settleOffers(w);M.resolve28(w);
  const o=w.offers[0];
  assert.ok(o?.personal17);assert.equal(o.state,'counter');
  assert.deepEqual(o.rival,{id:rival.id});
  assert.equal(o.expires,w.day);assert.equal(o.reply29,w.day);assert.equal(A.limit42(w,'free',p.id),w.day);
  assert.equal(w.moves,0);
  if(match)assert.ok(M.acceptCounter(w,p.id));
  M.resolve28(w,true);
  signed(w,p.id,match?home.id:rival.id);
 }
});
