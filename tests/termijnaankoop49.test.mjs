import {test} from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/app.js');
const {world_career:C,world_deals:D,world_prices:P,world_incoming:I,world_market:M}=await engine();
const sample=C.createWorld('c8',23901);
const fixture=(w=structuredClone(sample))=>({w,b:w.teams.c8,s:w.teams.c4,p:w.teams.c4.roster.find(x=>x.id==='pj2o5op-8')});
const euro=n=>Math.round(n*1000);
const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function buyout(p,price=370){
 if(price)p.terms20={...p.terms20,buyout:price,releasePrice28:price};
}
function submit({w,s,p,b},price=370){
 buyout(p,price);
 const deal=D.aiDeal(w,b,p,s,151,0,{split:true,extra:11},301);
 assert.ok(deal);
 assert.ok(M.offer(w,s.id,p.id,301,deal.years,10,deal.role,deal.weekly,{...deal.options20,sign28:deal.fee,today14:true}));
 M.settleOffers(w);
 const [o]=w.offers;
 assert.equal(o?.state,'counter');
 assert.equal(o.flags.split,true);
 assert.equal(o.flags.extra,11);
 assert.equal(o.sellOn,10);
 return o;
}
function assets({w,b,s,p}){
 return [w.moves,s.cash,b.cash,w.globe20.bills.filter(x=>x.name===p.name).length];
}
function signed(x,before,sign,amount=370,later=0){
 const {w,b,s,p}=x;
 assert.ok(!s.roster.includes(p)&&b.roster.includes(p));
 const [moves,received,paid]=before;
 assert.equal(w.moves,moves+1);
 assert.equal(euro(s.cash-received),1000*(amount-later));
 assert.equal(euro(paid-b.cash),1000*(amount-later+sign));
 assert.deepEqual(p.sellOn,{club:s.id,holder:b.id,price:amount,percent:10});
 assert.equal(p.terms20.split,!!later);
 const invoices=w.globe20.bills.filter(x=>x.name===p.name);
 assert.deepEqual(invoices.map(x=>[x.from,x.to,x.year,x.day,x.amount,x.conditional||false]),[
  ...(later?[[s.id,b.id,2,1,later,false]]:[]),[s.id,b.id,2,1,11,true]]);
}
test('H-073 · een gespreid bod kan alleen met uitdrukkelijk akkoord ineens de afkoopsom bereiken, ook uit een eerdere opslag',async()=>{
 const x=fixture(),o=submit(x),before=assets(x);
 assert.equal(o.ask,370);
 assert.ok(S.validWorld(x.w));
 if(process.env.SSL_PROEF49)writeFileSync(process.env.SSL_PROEF49+'.koop',JSON.stringify({format:'ssl-backup-1',w:x.w}));
 const w=await reload(x.w),z=fixture(w),id=x.p.id;
 const saved=structuredClone(w.offers);
 assert.equal(M.acceptCounter(w,id),false);
 assert.equal(M.acceptCounter(w,id,369),false);
 assert.deepEqual(w.offers,saved);
 assert.deepEqual(assets(z),before);
 assert.ok(M.acceptCounter(w,id,370));
 signed(z,before,o.signing);
 assert.equal(M.acceptCounter(w,id,370),false);
 const restored=await reload(w);
 signed({...fixture(restored),p:restored.teams.c8.roster.find(x=>x.id===id)},before,o.signing);
});
test('Een lager laatste bod blijft gespreid. Een tekort of gewijzigde afkoop geeft geen stilzwijgende toestemming',()=>{
 const x=fixture(),o=submit(x),{w,b,p}=x;
 const pay=M.counterPayment49(w,o,335);
 assert.equal(pay.instalment,167);
 assert.equal(pay.flags.split,true);
 assert.equal(pay.full,0);
 const old=structuredClone(o),cash=b.cash;
 b.cash=200;
 const before=assets(x);
 assert.ok(M.permitBid11(w,b,o.ask,o.signing,o.week17,false,false,185).ok);
 assert.ok(!M.permitBid11(w,b,o.ask,o.signing,o.week17).ok);
 assert.equal(M.acceptCounter(w,p.id,370),false);
 assert.deepEqual(o,old);
 assert.deepEqual(assets(x),before);
 b.cash=cash;
 buyout(p,360);
 assert.equal(M.acceptCounter(w,p.id,370),false);
 assert.equal(M.acceptCounter(w,p.id),false);
 buyout(p,370);
 assert.ok(M.revisedBid(w,p.id,335));
 assert.equal(o.flags.split,true);
 assert.equal(o.bid,335);
 assert.equal(o.flags.extra,11);
 assert.deepEqual(w.globe20.bills.filter(x=>x.name===p.name),[]);
});
test('Een gewone hogere tegenprijs blijft in termijnen, met dezelfde promotiebetaling en winstdeling',()=>{
 const x=fixture(),o=submit(x,0),before=assets(x);
 assert.equal(o.ask,408);
 assert.equal(M.acceptCounter(x.w,x.p.id,408),false);
 assert.ok(M.acceptCounter(x.w,x.p.id));
 signed(x,before,o.signing,408,204);
});
test('Ook de verkoper kan de afkoopsom ineens vragen. Een lager bedrag laat de afgesproken termijnen staan',async()=>{
 const initial=C.createWorld('c4',23901);
 for(const price of [301,370]){
  const x=fixture(structuredClone(initial)),{w,s,p,b}=x;
  buyout(p);
  const deal=D.aiDeal(w,b,p,s,103,0,{split:true,extra:11},205);
  I.submit28(w,b,{seller:s,p,fee:205,deal,sellOn:10});
  assert.ok(w.incoming?.deal17?.options20?.split);
  if(process.env.SSL_PROEF49&&price===370)writeFileSync(process.env.SSL_PROEF49+'.verkoop',JSON.stringify({format:'ssl-backup-1',w}));
  const original=structuredClone(w.incoming);
  assert.equal(I.counterInterest(w,371,371),false);
  assert.equal(I.counterInterest(w,370),false);
  assert.deepEqual(w.incoming,original);
  assert.ok(I.counterInterest(w,price,price===370?price:0));
  const offer=w.incoming,before=assets(x);
  assert.equal(offer.price,price);
  assert.equal(offer.deal17.options20.split,price!==370);
  assert.equal(offer.deal17.options20.extra,11);
  const copy=await reload(w),z=fixture(copy);
  assert.ok(I.acceptInterest(copy));
  assert.equal(I.acceptInterest(copy),false);
  signed(z,before,offer.deal17.fee,price,price===370?0:150);
 }
});
test('De computerkoper mag alleen met ruimte voor het volledige bedrag een lopend gespreid bod aanpassen',()=>{
 for(const amount of [200,469.185]){
  const x=fixture(),{w,s,b,p}=x;
  buyout(p);
  const deal=D.aiDeal(w,b,p,s,151,0,{split:true,extra:11},301);
  w.unemployed20={year:w.year};
  const item={year:w.year,due:w.day,until:w.day,owner:s.id,buyer:b.id,id:p.id,fee:301,deal,sellOn:10};
  b.cash=amount;
  w.tenders28=[item];
  const before=assets(x);
  M.resolve28(w,true);
  if(amount===200){
   assert.deepEqual(assets(x),before);
   assert.equal(item.fee,301);
   assert.equal(item.deal.options20.split,true);
  }else signed(x,before,deal.fee);
 }
});
test('Het andere eigenaarskantoor betaalt uit de juiste kas en een verloren mandaat vervalt ook voor de afkoop',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c8;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 const x=fixture(w),desk=D.office42(w,t);
 const o=submit({...x,w:desk}),before=assets(x);
 const main=w.teams[w.club].cash;
 assert.equal(o.ask,370);
 assert.equal(w.offers.length,0);
 const old=structuredClone(w),cancelled=D.office42(old,old.teams[t.id]);
 old.owner21.active=null;
 assert.equal(M.acceptCounter(cancelled,x.p.id,370),false);
 assert.deepEqual(assets(fixture(old)),before);
 assert.ok(D.ownerDesk22(w,t,b=>M.acceptCounter(b,x.p.id,370)));
 assert.equal(w.teams[w.club].cash,main);
 signed(x,before,o.signing);
});
