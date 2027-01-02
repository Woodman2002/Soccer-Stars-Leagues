import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_prices:P,world_market:M,world_recruitment:R}=await engine();

test('H-073 · FC Twente mag dezelfde lage opening van Go Ahead Eagles afwijzen, ongeacht wie de koop doet',()=>{
 const sample=C.createWorld('c8',23901);
 for(const split of [false,true]){
  const w=structuredClone(sample),buyer=w.teams.c8,seller=w.teams.c4,p=seller.roster.find(x=>x.id==='pj2o5op-8');
  assert.equal(p.name,'Teun Bos');
  const view=R.view14(w,buyer),report=R.report9(w,buyer,p);
  const limit=P.ceiling28(w,buyer,report,view,R.recruitmentNeed(buyer,view));
  const ask=P.terms28(w,seller,p,0,buyer).ask;
  const first=P.openingFee42(w,buyer,p,seller,report,view,ask,limit).fee;
  const flags={split},reply=P.acceptance28(w,seller,p,buyer,{flags});
  assert.deepEqual([first,ask,limit,reply.ask],[205,397,532,split?413:397]);
  const mandate=fee=>D.aiDeal(w,buyer,p,seller,split?Math.ceil(fee/2):fee,0,flags,fee);
  const q=mandate(first);
  assert.ok(q&&mandate(reply.ask),'beide bedragen zijn afzonderlijk betaalbaar');
  const summary=()=>[w.moves,buyer.cash,seller.cash,w.globe20.bills.length,buyer.roster.includes(p),seller.roster.includes(p)];
  const before=summary();
  const computer=R.payment42(w,buyer,seller,p,{first,ask,limit,split,alternate:false,sellOn:0,conditional:false},x=>x);
  assert.ok(M.offer(w,seller.id,p.id,first,q.years,0,q.role,q.weekly,{...q.options20,sign28:q.fee,today14:true}));
  M.settleOffers(w);
  assert.equal(w.offers.length,0);
  assert.equal(w.bidLog[0].state,'Afgewezen');
  assert.match(w.bidLog[0].reason17,/te ver onder de kosten van vervanging/);
  assert.deepEqual(summary(),before);
  assert.equal(computer,null,'een afgewezen opening levert geen tegenprijs aan de computerkoper');
 }
});

test('H-073 · ook de buitenlandse koper krijgt na een te laag bod geen tegenprijs',()=>{
 const w=C.createWorld('c0',23901),buyer=B.employer42(w,'extBEL'),seller=w.teams.c4;
 const p=seller.roster.find(a=>a.id==='pj2o5op-8');
 const q=P.acceptance28(w,seller,p,buyer,{});
 for(const fee of [0,205]){
  const reply=B.check42(w,buyer,seller,p,{fee});
  assert.deepEqual(reply,{reason:'De verkoper vindt het bod te laag.'});
 }
 assert.equal(B.check42(w,buyer,seller,p,{fee:366}).counter,393);
 assert.ok(q.min>366&&q.min<393);
 assert.equal(w.moves,0);
});
