import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_training:T,world_deals:D,world_prices:P,world_market:M,world_recruitment:R}=await engine();

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_storage:S}=await engine('ui/game.js','ui/app.js');
async function reload(w){
 const file=await S.backupFile({format:'ssl-backup-1',w});
 const data=await S.readBackupFile(file);
 assert.ok(S.validWorld(data.w));
 return data.w;
}
const sample=C.createWorld('c8',23901);
function fixture(w=structuredClone(sample)){
 const buyer=w.teams.c8,seller=Object.values(w.teams).find(t=>t.name==='RKC Waalwijk');
 const p=seller.roster.find(x=>x.id==='p18rug6r-3'),other=seller.roster.find(x=>x.id==='p191u1vq-0');
 const quote=()=>P.terms28(w,seller,p,0,buyer).ask;
 const sales=()=>[w.moves,seller.cash,buyer.cash,seller.roster.includes(p),buyer.roster.includes(p),w.globe20.bills.length];
 const record=()=>[buyer.trades28?.[seller.id],seller.trades28?.[buyer.id]];
 const injury=()=>T.health21.injury(w,other,{days:35},seller,'Training');
 return {w,buyer,seller,p,quote,sales,record,injury};
}
function submit({w,buyer,seller,p},price,ai=false,contacts=[],fast=false){
 const deal=D.aiDeal(w,buyer,p,seller,price,0,{},price);
 assert.ok(deal);
 if(ai){
  w.unemployed20={year:w.year};
  assert.ok(M.hold28(w,buyer,{seller,p,fee:price,sellOn:0,deal},true,contacts));
  return w.tenders28[0];
 }
 assert.ok(M.offer(w,seller.id,p.id,price,deal.years,0,deal.role,deal.weekly,{...deal.options20,sign28:deal.fee,today14:fast},contacts));
 return w.offers[0];
}
function settle(w,ai=false){
 if(ai)M.resolve28(w,true);else M.settleOffers(w,true);
}
test('H-073 · RKC trekt zich na een blessure terug uit dezelfde serieuze koop, bij beide kopers zonder verwijt',()=>{
 for(const contacts of [[],['c8','c5','c9']])for(const ai of [false,true]){
  const x=fixture(),before=x.sales();
  assert.equal(x.quote(),307);
  const o=submit(x,307,ai,contacts);
  assert.equal(o.due,contacts.length?2:0);
  assert.ok(ai?M.tender28(x.w,o):M.standing14(x.w,x.buyer,o,x.p));
  assert.deepEqual(x.sales(),before);
  // Een opgeslagen aanbod blijft een aanbod. Controleer ook het antwoord
  // wanneer de ploeg op de dag van de beslissing onveranderd is.
  const original=fixture(structuredClone(x.w));
  original.w.day=o.due;
  settle(original.w,ai);
  assert.ok(original.buyer.roster.includes(original.p));
  assert.equal(original.seller.cash,before[1]+307);
  x.injury();
  x.w.day=o.due;
  const ask=x.quote();
  assert.equal(ask,contacts.length?678:676);
  settle(x.w,ai);
  assert.deepEqual(x.sales(),before);
  assert.deepEqual(x.record(),[undefined,undefined]);
  assert.equal(x.quote(),ask);
  if(!ai){
   assert.equal(x.w.bidLog[0].state,'Afgewezen');
   assert.match(x.w.bidLog[0].reason17,/nu te laag/);
  }
 }
});
test('Alleen een daadwerkelijk ingediende, veel te lage opening schaadt de relatie, precies één keer',()=>{
 const x=fixture(),{w,buyer,seller,p}=x,before=x.sales();
 const ask=x.quote();
 const enquire=first=>R.payment42(w,buyer,seller,p,{first,ask,limit:ask,split:false,alternate:false},y=>y);
 assert.equal(enquire(1),null);
 assert.equal(enquire(ask).fee,ask);
 assert.equal(enquire(245).fee,ask);
 assert.equal(w.offers.length,0);
 assert.deepEqual(x.record(),[undefined,undefined]);
 const o=submit(x,1);
 assert.deepEqual(x.record(),[undefined,undefined]);
 w.day=o.due;
 settle(w);settle(w);
 assert.equal(w.bidLog[0].state,'Afgewezen');
 assert.deepEqual(x.sales(),before);
 assert.deepEqual(x.record(),[[1,-.12],[1,-.12]]);
});
test('Een bespreekbare opening en een antwoord op een tegenbod verliezen hun eerdere goede trouw niet',()=>{
 for(const action of ['afwachten','herzien','aanvaarden']){
  const x=fixture(),{w,seller,buyer,p}=x,before=x.sales();
  const o=submit(x,245,false,[],action!=='afwachten');
  assert.equal(o.transferUntil42,undefined);
  assert.ok(o.bid<P.acceptance28(w,seller,p,buyer,o).min);
  assert.equal(P.rejectOpening49(seller,o.bid,P.acceptance28(w,seller,p,buyer,o)),false);
  if(action!=='afwachten'){
   settle(w);
   assert.equal(o.state,'counter');
   assert.equal(o.ask,307);
   if(action==='herzien')assert.ok(M.revisedBid(w,p.id,295));
  }
  x.injury();
  if(action==='aanvaarden')assert.equal(M.acceptCounter(w,p.id),false);
  else {w.day=o.due;settle(w)}
  assert.equal(w.bidLog[0].state,'Afgewezen');
  assert.deepEqual(x.sales(),before);
  assert.deepEqual(x.record(),[undefined,undefined],action);
 }
});
test('Herstart bewaart het oordeel van de verkoper. De back-up bevat geen prijsgrens',async()=>{
 const x=fixture();
 const offer=submit(x,1);
 assert.equal(offer.lowOpening49,true);
 const restored=fixture(await reload(x.w));
 const [o]=restored.w.offers;
 assert.equal(o.lowOpening49,true);
 assert.equal(o.min,undefined);
 assert.equal(o.ask,undefined);
 o.lowOpening49='ja';
 assert.equal(S.validWorld(restored.w),false);
 o.lowOpening49=true;
 // Voor een oudere, nog open offerte ontbreekt bewijs over de eerste dag.
 // De prijs blijft afwijsbaar, zonder de eerdere clubband te herschrijven.
 const legacy=fixture(structuredClone(restored.w));
 delete legacy.w.offers[0].lowOpening49;
 assert.ok(S.validWorld(legacy.w));
 legacy.w.day=o.due;
 settle(legacy.w);
 assert.equal(legacy.w.bidLog[0].state,'Afgewezen');
 assert.deepEqual(legacy.record(),[undefined,undefined]);
 restored.w.day=o.due;
 settle(restored.w);
 assert.deepEqual(restored.record(),[[1,-.12],[1,-.12]]);
 const done=fixture(await reload(restored.w));
 settle(done.w);
 assert.deepEqual(done.record(),restored.record());
});
test('Een prijs die bij de reactie wél bespreekbaar is geeft alsnog een tegenbod zonder reputatieschade',()=>{
 const x=fixture(),{w,seller,buyer,p}=x;
 const o=submit(x,190);
 assert.equal(o.lowOpening49,true);
 T.health21.injury(w,p,{days:35},seller,'Training');
 w.day=o.due;
 assert.equal(P.rejectOpening49(seller,o.bid,P.acceptance28(w,seller,p,buyer,o)),false);
 settle(w);
 assert.equal(o.state,'counter');
 assert.ok(o.ask>o.bid&&o.ask<307);
 assert.deepEqual(x.record(),[undefined,undefined]);
});
test('De eigenaar krijgt na herladen hetzelfde antwoord en houdt de twee kantoren gescheiden',async()=>{
 const sample=C.createWorld('c0',23901),t=sample.teams.c8;
 t.owner20='Consortium';
 const price=D.shareQuote22(sample,t,51).ask;
 D.payPrivate21(sample,price+6500,'Loopbaan','c1');
 D.tradeOwner21(sample,t,51,price);
 assert.equal(sample.owner21.active,t.id);
 for(const low of [false,true]){
  const original=fixture(structuredClone(sample));
  const office=D.office42(original.w,original.buyer);
  const o=submit({...original,w:office},low?1:original.quote(),false,['c8','c5','c9']);
  assert.equal(!!o.lowOpening49,low);
  assert.equal(original.w.offers.length,0);
  assert.equal(original.buyer.offers22.length,1);
  const saved=fixture(await reload(original.w)),{w,buyer}=saved;
  const before=saved.sales(),otherCash=w.teams.c0.cash;
  if(!low)saved.injury();
  w.day=o.due;
  D.ownerDesk22(w,buyer,desk=>settle(desk));
  assert.equal(buyer.bidLog22[0].state,'Afgewezen');
  assert.equal(buyer.offers22.length,0);
  assert.equal(w.bidLog?.length||0,0);
  assert.equal(w.teams.c0.cash,otherCash);
  assert.deepEqual(saved.sales(),before);
  assert.deepEqual(saved.record(),low?[[1,-.12],[1,-.12]]:[undefined,undefined]);
 }
});
test('Na een serieus tegenbod telt het nieuwe antwoord. Intrekking houdt zijn eigen gevolg',()=>{
 for(const action of ['intrekken','herzien','aanvaarden']){
  const x=fixture(),{w,seller,buyer,p}=x,before=x.sales();
  const o=submit(x,190);
  assert.equal(o.lowOpening49,true);
  T.health21.injury(w,p,{days:35},seller,'Training');
  w.day=o.due;
  settle(w);
  assert.equal(o.state,'counter');
  const expected=o.ask;
  if(action!=='aanvaarden')assert.ok(M.revisedBid(w,p.id,expected-1));
  if(action==='intrekken'){
   M.logBid(w,o,'Ingetrokken');w.offers.splice(w.offers.indexOf(o),1);
   assert.deepEqual(x.record(),[[1,-.06],[1,-.06]]);
  }else{
   // Als ook een ploeggenoot uitvalt gaat het om de bezetting. De
   // verkoper wacht na het verhoogde bod nog tot de gestelde deadline.
   x.injury();
   assert.ok(P.closed17(w,seller,p,buyer));
   if(action==='aanvaarden')assert.equal(M.acceptCounter(w,p.id),false);
   else {
    w.day=o.due;settle(w);
    assert.equal(o.wait20,'Wacht op vervanger');
   }
   for(let day=w.day;day<=o.expires&&o.state!=='done';day++){
    w.day=day;settle(w);
   }
   assert.equal(w.bidLog[0].state,'Afgewezen');
   assert.match(w.bidLog[0].reason17,/niet meer missen/);
   if(action==='herzien')assert.equal(w.bidLog[0].day,o.expires);
   assert.deepEqual(x.record(),[undefined,undefined]);
  }
  assert.deepEqual(x.sales(),before);
 }
});
