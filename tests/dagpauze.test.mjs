import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorKasduur49} from './startkas49.mjs';
const {world_deals:D,world_career:C,world_finance:F,world_simulation_jobs:J,world_prices:P,world_loans:L,world_recruitment:R,core_random:rng}=await engine();

function small(){
 const w=C.createWorld('c0',123,['c0','c1','c2','c3']);
 w.perHalf=6;
 return w;
}
const unavailable=()=>{throw Error('Geen worker')};
function stub(post){
 return {postMessage:post,terminate(){}};
}

test('Stop tijdens een ronde rondt beide duels af en bereikt dezelfde ochtend, ook zonder worker',async()=>{
 const source=small(),expected=structuredClone(source),before=structuredClone(source);
 const ctrl=new AbortController(),events=[];
 C.advance(expected,{until:2,arrive:2,stop:false});
 let copy=await J.runJob({job:'advance',w:source,options:{until:8,stop:false}},e=>{
  events.push(e);
  if(e.completed===1)ctrl.abort();
 },unavailable,ctrl.signal);
 assert.deepStrictEqual(source,before);
 assert.deepStrictEqual(copy,expected);
 assert.equal(copy.day,2);
 assert.equal(copy.prepared,2);
 assert.deepEqual(events.filter(e=>e.dayDone).map(e=>e.day),[0,1]);
 assert.ok(events.some(e=>e.total===2&&e.completed===2));
 const options={until:4,arrive:4,stop:false};
 C.advance(expected,options);
 copy=await J.runJob({job:'advance',w:copy,options},()=>{},unavailable);
 assert.deepStrictEqual(copy,expected);
});

test('Werkproces wacht op ieder dagantwoord en eerbiedigt ook een eerder verplicht eigen duel',async()=>{
 const w=small(),expected=structuredClone(w),ctrl=new AbortController(),answers=[];
 C.advance(expected,{until:5});
 const previous=self.postMessage;
 try{
  const worker=stub(data=>{
   if('pauseAfterDay' in data)answers.push(data.pauseAfterDay);
   queueMicrotask(()=>self.onmessage({data:structuredClone(data)}));
  });
  self.postMessage=data=>queueMicrotask(()=>worker.onmessage({data:structuredClone(data)}));
  const next=await J.runJob({job:'advance',w,options:{until:5}},()=>{},()=>worker,ctrl.signal);
  assert.deepStrictEqual(next,expected);
  assert.deepEqual(answers,[false]);
  assert.ok(C.ownPending(next));
  answers.length=0;
  const paused=await J.runJob({job:'advance',w,options:{until:5,stop:false}},e=>{
   if(e.dayDone)ctrl.abort();
  },()=>worker,ctrl.signal);
  assert.deepEqual(answers,[true]);
  const arrival=structuredClone(w);
  C.advance(arrival,{until:1,arrive:1,stop:false});
  assert.deepStrictEqual(paused,arrival);
 }finally{self.postMessage=previous}
});

test('Fout na dagbevestiging behoudt de gekozen pauzedag en de invoer',async()=>{
 const w=small(),ctrl=new AbortController(),before=structuredClone(w),expected=structuredClone(w);
 C.advance(expected,{until:2,arrive:2,stop:false});
 const replies=[];
 const worker=stub(function(data){
  if(data.job==='advance')return this.onmessage({data:{progress:{dayDone:true,day:0}}});
  replies.push(data.pauseAfterDay);
  if(replies.length===1)return this.onmessage({data:{progress:{dayDone:true,day:1}}});
  this.onerror({});
 });
 const next=await J.runJob({job:'advance',w,options:{until:7,stop:false}},e=>{
  if(e.dayDone&&e.day===1)ctrl.abort();
 },()=>worker,ctrl.signal);
 assert.deepEqual(replies,[false,true]);
 assert.deepStrictEqual(next,expected);
 assert.deepStrictEqual(w,before);
});

test('De dag laat alleen volle rapportteksten achter. Gewijzigde volgorde en nieuwe duels blijven intact',async()=>{
 const w=small(),[f,g,h]=w.fixtures;
 Object.assign(f,{sc:[1,0],packed23:'L1:oud',stats:[[1],[2]],summary23:[[3]]});
 Object.assign(g,{sc:[0,1],packed23:'M1:nieuw',expected:[[1],[2]]});
 const before=structuredClone(w);
 let sent;
 const worker=stub(function(data){
  sent=structuredClone(data.w);
  const x=structuredClone(data.w);
  Object.assign(x.fixtures[2],{sc:[1,2],packed23:'M1:derde'});
  x.fixtures.reverse();this.onmessage({data:{w:x}});
 });
 const next=await J.runJob({job:'advance',w},()=>{},()=>worker);
 assert.deepStrictEqual(w,before);
 assert.deepStrictEqual(sent.fixtures[0],{...f,packed23:null});
 assert.deepStrictEqual(sent.fixtures[1],{...g,packed23:null});
 assert.deepStrictEqual(next.fixtures.find(x=>x.id===f.id),f);
 assert.deepStrictEqual(next.fixtures.find(x=>x.id===g.id),g);
 assert.equal(next.fixtures.find(x=>x.id===h.id).packed23,'M1:derde');
 await assert.rejects(J.runJob({job:'advance',w},()=>{},()=>stub(function(){
  this.onmessage({data:{w:{fixtures:[]}}});
 })),/Wedstrijdverslag/);
 const rollover=await J.runJob({job:'season',w},()=>{},()=>stub(function(data){
  this.onmessage({data:{w:structuredClone(data.w)}});
 }));
 assert.deepStrictEqual(rollover,w);
});

test('Eenzelfde bod gebruikt de laatste waardering. De volgende offerte leest de nieuwe kas en selectie',()=>{
 const w=C.createWorld(null,23901),t=w.teams.c1,b=w.teams.c8,p=t.roster.at(-1);
 R.withFixtureIndex(w,()=>{
  const depth=R.view14(w,t);
  const fixtures=R.fixtures14(w,t);
  assert.deepEqual(fixtures,w.fixtures.filter(f=>f.h===t.id||f.a===t.id));
  const before=P.acceptance28(w,t,p,b,{flags:{}});
  const remove=depth.secured42.find(a=>a.id!==p.id);
  assert.ok(remove);
  t.cash-=100;t.roster=t.roster.filter(a=>a.id!==remove.id);p.terms20={...p.terms20,buyout:1};
  const after=P.acceptance28(w,t,p,b,{flags:{}});
  assert.ok(before.min>after.min);
  assert.equal(after.ask,1);
  assert.equal(R.view14(w,t).quoteCash44,depth.quoteCash44-100);
  assert.equal(R.view14(w,t).secured42.length,depth.secured42.length-1);
 });
 const newGame={h:t.id,a:b.id,day:16};
 w.fixtures.push(newGame);
 R.withFixtureIndex(w,()=>assert.ok(R.fixtures14(w,t).includes(newGame)));
});

function promotionSearch(w){
 const visits=new Map(),sample=new Set();
 const view=P.promotionView42,evaluate=P.acceptance28,tenant=L.tenant42;
 const rentals=new Set();
 L.tenant42=(...args)=>{
  const result=tenant(...args);
  const [world,buyer,,,terms]=args;
  if(terms.purchase42?.trigger==='promotion'&&result.purchase49){
   rentals.add(buyer.id);
   assert.equal(result.purchase49.chance,view(world,buyer));
   // An independent valuation with an uncached sporting condition
   // must make the same financial assessment, including any gap.
   assert.deepEqual(result,tenant(...args.slice(0,6),()=>view(world,buyer)));
  }
  return result;
 };
 P.promotionView42=(world,buyer)=>{
  visits.set(buyer.id,1+(visits.get(buyer.id)||0));
  return view(world,buyer);
 };
 let quotes=0;
 P.acceptance28=(...args)=>{
  const result=evaluate(...args),[world,seller,p,buyer,o,basis]=args;
  if(basis&&o.flags?.extra>0){
   quotes++;
   if(!sample.has(buyer.id)){
    sample.add(buyer.id);
    assert.deepStrictEqual(result,evaluate(world,seller,p,buyer,o));
   }
  }
  return result;
 };
 try{
  R.recruitBetweenSeasons(w,rng.random(29),true);
  assert.ok(sample.size>1&&quotes>sample.size);
  assert.ok([...visits.values()].every(n=>n===1));
  assert.ok([...sample].every(id=>visits.has(id)));
  return {buyers:sample.size,quotes,leases:rentals.size,both:[...rentals].filter(id=>sample.has(id))};
 }finally{P.acceptance28=evaluate;P.promotionView42=view;L.tenant42=tenant}
}
test('Promotieprognose wordt per koper hergebruikt binnen één zoekronde. Betaalvormen blijven afzonderlijke afwegingen',()=>{
 // Run both unrestricted openings. The club may now discuss a known
 // player who was never advertised, using one of its existing contacts.
 const first=promotionSearch(voorKasduur49(C,F));
 const second=promotionSearch(voorKasduur49(C,F,null,717));
 // Keep the earlier, narrower set of leads as an independent test case.
 // No quote, promotion probability, fee or strategy is supplied. This
 // fixture must still reach a loan and a purchase for the same buyer.
 const original=D.loanSearch42;
 let removed=0;
 D.loanSearch42=(...args)=>{
  const search=original(...args),shortlist=search.shortlist;
  const listed=new Set(search.offers.map(x=>x.p.id));
  search.shortlist=(buyer,depth,need,orders,promotion)=>{
   const seen=orders.seen;
   try{
    orders.seen=new Set([...seen].filter(id=>listed.has(id)));
    removed+=seen.size-orders.seen.size;
    return shortlist(buyer,depth,need,orders,promotion);
   }finally{orders.seen=seen}
  };
  return search;
 };
 try{
  const overlap=promotionSearch(voorKasduur49(C,F,null,717));
  assert.ok(removed>0);
  assert.ok(overlap.both.length>0,'Een koper vergelijkt kopen met huur onder een promotievoorwaarde.');
  assert.ok(overlap.both.includes('c125'),'Oviedo bespreekt beide betalingsvormen met de eerdere contactlijst.');
  console.log('Eerdere openingsbudgetten',first,second,overlap);
 }finally{D.loanSearch42=original}
});
test('Nieuwe kassen en twee vrije markten. Iedere promotieprognose blijft aan de eigen koper gebonden',()=>{
 const results=[23901,44110].map(seed=>promotionSearch(C.createWorld(null,seed)));
 console.log('Huidige opening',results);
 // A new crop of free agents need not lead to a conditional rental.
 // The same freshness and per-buyer check applies to every actual quote.
 for(const market of results)assert.ok(market.buyers>1&&market.quotes>market.buyers);
});
