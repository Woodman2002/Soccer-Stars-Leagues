import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_listings:L,world_incoming:I,world_prices:P}=await engine();
const sample=C.createWorld('c0',23901);
function office(id='c1',stake=51){
 const w=structuredClone(sample),t=w.teams[id],u=w.teams.c2;
 t.owner20='Consortium';
 const ask=D.shareQuote22(w,t,stake).ask;
 D.payPrivate21(w,ask*2,'Loopbaan','c1');
 const reason=D.tradeOwner21(w,t,stake,ask);
 assert.equal(w.owner21.active,t.id,reason);
 // Laat de blokkeringsperiode verstrijken zonder andere seizoensbesluiten.
 w.year++;w.day=1;
 const desk=D.office42(w,t),[pub,personal,open]=t.roster;
 assert.ok(L.putOnMarket(desk,pub.id,0));
 assert.ok(L.putOnMarket(desk,personal.id,7,u.id));
 assert.ok(L.invite49(desk,open.id));
 assert.equal(P.publicAsk42(w,t,pub),0);
 assert.equal(P.publicAsk42(w,t,personal,u),7);
 return {w,t,u,desk,pub,personal,open};
}
function sell(w,t,qty=1){
 assert.match(D.tradeOwner21(w,t,-qty,0),/^Verkocht/);
}
function closed({w,t,u,desk,pub,personal,open}){
 assert.equal(w.owner21.active,null);
 assert.equal(w.saleListings[pub.id],undefined);
 assert.equal(w.saleListings[personal.id],undefined);
 assert.equal(L.listing49(w,t,open).ask,null);
 assert.equal(open.recovery43.day,1);
 assert.equal(P.publicAsk42(w,t,pub),undefined);
 assert.equal(P.publicAsk42(w,t,personal,u),undefined);
 assert.ok(!L.putOnMarket(desk,pub.id,0));
 assert.ok(!L.withdraw49(desk,open.id));
}
test('Van 51 naar 50 procent. Alleen de prijzen van de overgedragen club vervallen',()=>{
 const x=office(),{w,t}=x,s=w.teams.c0,b=w.teams.c3,p=s.roster.find(a=>a.id==='p11sdxwd-0');
 assert.ok(L.putOnMarket(w,p.id,37));
 const deal=D.aiDeal(w,b,p,s,37,0,{},37);
 assert.ok(deal);
 I.submit28(w,b,{seller:s,p,fee:37,deal});
 assert.equal(w.incoming.id,p.id);
 const before=structuredClone([w.incoming,w.saleListings[p.id],s.cash,t.cash]);
 sell(w,t);closed(x);
 assert.deepEqual([w.incoming,w.saleListings[p.id],s.cash,t.cash],before);
 assert.equal(w.club,s.id);
 // De vorige prijzen keren ook niet terug bij een nieuw mandaat.
 w.year++;w.day=1;
 const reason=D.tradeOwner21(w,t,1,D.shareQuote22(w,t,1).ask);
 assert.equal(w.owner21.active,t.id,reason);
 const current=D.office42(w,t);
 assert.notEqual(current,x.desk);
 assert.ok(L.putOnMarket(current,x.pub.id,24));
 assert.ok(!L.withdraw49(x.desk,x.pub.id));
 assert.equal(P.publicAsk42(w,t,x.pub),24);
 assert.equal(w.saleListings[x.personal.id],undefined);
});
test('Een resterend trainersmandaat of een resterende meerderheid houdt beide prijzen geldig',()=>{
 for(const [club,pct] of [['c0',51],['c1',52]]){
  const {w,t,u,desk,pub,personal,open}=office(club,pct);
  sell(w,t);
  assert.equal(w.owner21.active,club==='c0'?null:club);
  assert.equal(P.publicAsk42(w,t,pub),0);
  assert.equal(P.publicAsk42(w,t,personal,u),7);
  assert.equal(P.publicAsk42(w,t,personal,w.teams.c3),undefined);
  assert.ok(L.withdraw49(desk,open.id));
 }
});
test('Bij volledige overname is een oude clubcode in een loopbaan zonder baan geen bevoegdheid',()=>{
 const x=office(),{w,t}=x;
 w.unemployed20={year:w.year};w.club=t.id;
 const quote=D.takeover42(w,t);
 assert.ok(quote?.sale>0);
 assert.match(D.sellControl42(w,t,quote.sale),/is verkocht/);
 closed(x);
});
test('Eerdere spelstand met achtergebleven prijzen respecteert de overdracht en de bevoegdheid van de nieuwe verkoper',()=>{
 const {w,t,u,pub,personal}=office();
 const old=structuredClone(w.saleListings);
 w.day++;sell(w,t);
 w.saleListings=old;
 const saved=JSON.parse(JSON.stringify(w));
 const seller=saved.teams[t.id],buyer=saved.teams[u.id],[a,b]=seller.roster;
 assert.equal(P.publicAsk42(saved,seller,a),undefined);
 assert.equal(P.publicAsk42(saved,seller,b,buyer),undefined);
 assert.equal(P.publicAsk42(w,t,pub),undefined);
 assert.equal(P.publicAsk42(w,t,personal,u),undefined);
 // Het nieuwe bestuur kan een eigen prijs bekendmaken.
 saved.day++;
 saved.saleListings[a.id]={owner:t.id,season:saved.year,day:saved.day,ask:0};
 assert.equal(P.publicAsk42(saved,seller,a),0);
 assert.equal(P.publicAsk42(saved,seller,{id:a.id}),0);
 seller.roster.shift();
 assert.equal(P.publicAsk42(saved,seller,a),undefined);
 seller.roster.unshift(a);
 a.loan={owner:'c2'};
 assert.equal(P.publicAsk42(saved,seller,a),undefined);
 delete a.loan;
 saved.forward14=[{id:a.id,from:t.id,to:u.id,start:164}];
 assert.equal(P.publicAsk42(saved,seller,a),undefined);
});

test('Een prijs blijft niet van kracht als de eigenaar-trainer beide functies door faillissement verliest',()=>{
 const {w,t,pub,personal}=office('c0');
 t.licence={action:'bankrupt'};
 D.ownerYear21(w,t,null);
 assert.equal(w.owner21.active,null);
 assert.ok(w.unemployed20);
 assert.equal(w.saleListings[pub.id],undefined);
 assert.equal(w.saleListings[personal.id],undefined);
});
