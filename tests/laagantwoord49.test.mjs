import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_prices:P,world_market:M,world_incoming:I,world_training:T}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const start=C.createWorld('c4',23901);
const fixture=(price=205,dependent49=false,alternate=false)=>{
 const w=alternate?C.createWorld('c0',23901):structuredClone(start);
 const {c4:seller,c8:buyer}=w.teams,p=seller.roster.find(a=>a.id==='pj2o5op-8');
 if(alternate){
  seller.owner20='Consortium';
  const ask=D.shareQuote22(w,seller,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,seller,51,ask);
  assert.equal(w.owner21.active,seller.id);
 }
 const deal=D.aiDeal(w,buyer,p,seller,price,0,{},price);
 assert.ok(deal);
 I.submit28(w,buyer,{seller,p,fee:price,deal,dependent49});
 const desk=alternate?D.office42(w,seller):w;
 assert.equal(desk.incoming.price,price);
 return {w,seller,buyer,p,desk};
};
const link=w=>P.bond28(w,w.teams.c4,w.teams.c8);
test('Bij een echte afwijzing als onredelijk beoordeelt hetzelfde bestuur beide openingen gelijk',async()=>{
 const {w}=fixture(),before=link(w);
 assert.ok(I.unreasonable49(w));
 assert.ok(!w.incoming.min&&!w.incoming.ask);
 const saved=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.ok(I.unreasonable49(saved));
 assert.equal(link(saved),before);
 assert.ok(I.decline42(saved,true));
 assert.ok(!I.decline42(saved,true));
 assert.equal(saved.bidLog.length,1);
 assert.match(saved.bidLog[0].reason17,/onredelijk/);
 assert.ok(link(saved)<before);
 const foreign=C.createWorld('c8',23901),{c8:b,c4:s}=foreign.teams,p=s.roster.find(a=>a.id==='pj2o5op-8');
 const q=D.aiDeal(foreign,b,p,s,205,0,{},205);
 assert.ok(M.offer(foreign,s.id,p.id,205,q.years,0,q.role,q.weekly,{...q.options20,sign28:q.fee,today14:true}));
 M.settleOffers(foreign);
 assert.equal(link(saved),link(foreign));
});
test('Een gewone weigering houdt de clubband intact. Het oordeel is een keuze',()=>{
 const {w}=fixture(),initial=link(w);
 assert.ok(I.decline42(w));
 assert.equal(link(w),initial);
 assert.equal(w.bidLog[0].reason17,undefined);
});
test('Geen verwijt bij een afhankelijke, serieuze, achterhaalde of oude opening',()=>{
 for(const route of ['oud','serieus','afhankelijk','verlopen','tegenbod','niet meer beschikbaar']){
  const {w,p,seller}=fixture(route==='serieus'?397:205,route==='afhankelijk');
  if(route==='oud')delete w.incoming.lowOpening49;
  if(route==='verlopen')w.day=w.incoming.until+1;
  if(route==='tegenbod')assert.ok(I.counterInterest(w,397));
  if(route==='niet meer beschikbaar')seller.roster.splice(seller.roster.indexOf(p),1);
  const before=link(w);
  assert.ok(!I.unreasonable49(w),route);
  assert.equal(I.decline42(w,true),false,route);
  assert.equal(link(w),before);
 }
});
test('Een eigenaar reageert uitsluitend vanuit het kantoor van de verkopende club',()=>{
 const {w,desk}=fixture(205,false,true),before=link(w);
 assert.equal(I.decline42(w,true),false);
 assert.equal(link(w),before);
 assert.ok(I.unreasonable49(desk));
 assert.ok(I.decline42(desk,true));
 assert.ok(link(w)<before);
 assert.equal(w.bidLog?.length||0,0);
});

test('Een blessure verandert de afweging per speler. Beide clubs beoordelen het hele pakket opnieuw',()=>{
 const {w,seller,p}=fixture();
 T.health21.injury(w,p,{days:35},seller,'Training');
 assert.ok(I.unreasonable49(w),'Bij Twente bleef het bod ook na de blessure ver onder de kosten');
 const other=C.createWorld('c21',23901),s=other.teams.c21,b=other.teams.c8,x=s.roster.find(a=>a.id==='p18rug6r-3');
 const deal=D.aiDeal(other,b,x,s,190,0,{},190);
 assert.ok(deal);
 I.submit28(other,b,{seller:s,p:x,fee:190,deal});
 assert.ok(I.unreasonable49(other));
 T.health21.injury(other,x,{days:35},s,'Training');
 assert.equal(I.unreasonable49(other),false);
 assert.equal(I.decline42(other,true),false);
 assert.equal(I.decline42(other),true);
 assert.equal(s.trades28?.[b.id],undefined);
});
