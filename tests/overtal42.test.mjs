import {oudeBeginstand} from './beginstand.mjs';
// In deze start heeft Feyenoord een overbodige reserve zonder eigen vertrekverzoek.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_incoming:I,world_listings:L}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const original=C.createWorld('c0',23901);
test('Publieke verkoopbeslissing en zoektips voor dezelfde selectie, zonder rapport van de verkoper',()=>{
 const initial=oudeBeginstand(23901),w=structuredClone(initial);
 const {c0:mine,c1:s}=w.teams;
 const rows=R.withViews14(w,()=>P.leads42(w,s));
 const listed=rows.filter(x=>x.listed).map(x=>x.p);
 assert.deepEqual(listed,s.roster.filter(p=>P.position(w,s,p).listed));
 const p=listed.find(q=>q.available20!==w.year&&q.mood17.state<2&&!q.mood17.request&&P.position(w,s,q).surplus);
 assert.ok(p);
 assert.deepEqual(Object.keys(rows.find(r=>r.p===p)).sort(),['listed','p','t']);
 assert.ok(!P.leads42(w,mine).some(x=>x.listed));
 assert.deepEqual(w,initial);
 // A newly signed reserve is no longer an automatic surplus listing.
 p.joined17=w.year;
 assert.equal(P.position(w,s,p).listed,false);
 assert.equal(P.leads42(w,s).some(x=>x.p===p),false);
 p.available20=w.year;
 assert.equal(P.leads42(w,s).find(x=>x.p===p)?.listed,true);
 p.loan={owner:mine.id};
 assert.equal(P.leads42(w,s).some(x=>x.p===p),false);
});
test('Nul is een echte vraagprijs. Geen gedwongen verkoop, behoud betaaltoetsen en registratie na laden',()=>{
 const w=structuredClone(original),{c0:s,c1:t}=w.teams,p=s.roster.at(-1),id=p.id;
 assert.equal(L.putOnMarket(w,id,0),true);
 assert.equal(P.publicAsk42(w,s,p),0);
 assert.equal(P.publicAsk42(w,t,p),undefined);
 assert.ok(P.leads42(w,s).some(x=>x.p===p&&x.listed));
 assert.equal(P.publicAsk42({...w,year:w.year+1},s,p),undefined);
 const deal=D.aiDeal(w,t,p,s,0);
 assert.ok(deal?.weekly>0);
 const submit=fee=>I.submit28(w,t,{p,seller:s,fee,deal});
 for(const fee of [-1,NaN,Infinity,.5])submit(fee);
 assert.ok(!w.incoming);
 submit(0);
 assert.equal(w.incoming?.price,0);
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 const agree=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(agree));
 const seller=agree.teams[s.id],buyer=agree.teams[t.id],start=[seller.cash,buyer.cash];
 buyer.cash=-1;
 assert.equal(I.acceptInterest(agree),false);
 assert.ok(seller.roster.some(x=>x.id===id));
 buyer.cash=start[1];
 assert.equal(M.saleQuote(agree,id)?.price,0);
 assert.ok(I.acceptInterest(agree));
 assert.ok(!seller.roster.some(x=>x.id===id));
 assert.equal(buyer.roster.find(x=>x.id===id)?.week17,deal.weekly);
 assert.equal(seller.cash,start[0]);
 assert.equal(buyer.cash,start[1]-deal.fee);
 assert.equal(agree.saleListings[id],undefined);
 assert.ok(S.validWorld(agree));
 // The original seller can also let the same offer lapse.
 w.day=w.incoming.until+1;I.reviewInterest(w);
 assert.ok(!w.incoming&&s.roster.includes(p));
});
test('De echte zoekronde en het bod volgen de openbare nulprijs, zonder de speler automatisch over te boeken',()=>{
 const w=structuredClone(original),t=w.teams.c0,p=t.roster.at(-1),first=D.aiDeal,prices=[];
 assert.ok(L.putOnMarket(w,p.id,0));
 D.aiDeal=function(...args){
  if(args[2]===p)prices.push([args[4],args[7]]);
  return first(...args);
 };
 try{
  // Exercise an active search, not a calendar advance or match.
  R.recruitBetweenSeasons(w,()=>0,true);
 }finally{D.aiDeal=first}
 assert.ok(prices.length>0);
 assert.ok(prices.every(([now,total])=>now===0&&total===0));
 const offers=I.all28(w).filter(x=>x.id===p.id);
 assert.ok(offers.length&&offers.every(o=>o.price===0&&o.deal17.weekly>0));
 assert.ok(t.roster.includes(p)&&w.saleListings[p.id].ask===0);
});
