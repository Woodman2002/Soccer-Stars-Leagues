import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {openingO42} from './openingO42.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_prices:P,world_recruitment:R,world_listings:L,core_players:Q}=await engine();
const sample=C.createWorld('c13',23901);
function inspect({target='',price=null,withdraw=false,ai=false}={}){
 const w=structuredClone(sample),[free]=openingO42(w,'p12pll9j-0');
 const seller=w.teams.c13,p=seller.roster.find(a=>a.id==='p1dzdulg-9');
 w.free=[free];w.globe20.nations={nBEL:w.globe20.nations.nBEL};
 const away=B.employer42(w,'extBEL'),home=w.teams.c1;
 const players=away.roster.filter(x=>!x.young42).slice(0,4);
 away.roster.splice(0,away.roster.length,...players);
 for(const x of players)Object.assign(x,{power:45,aim:45,mass:45,stamina:45,contract:3});
 away.cash=10000;away.facilities.scouting=0;
 away.eyes29={[free.id]:[w.year,w.day,'free'],[p.id]:[w.year,w.day,seller.id]};
 P.follow28(w,home,free,R.plans14(w,home),5);
 if(price!==null)assert.ok(L.putOnMarket(w,p.id,price,target));
 if(withdraw)assert.ok(L.withdraw49(w,p.id));
 if(ai)w.unemployed20={year:w.year};
 assert.equal(D.controls42(w,seller),!ai);
 const before=P.terms28,open=P.openingFee42,asks=[],seen=[];
 try{
  P.terms28=(...args)=>{
   const terms=before(...args);
   if(args[1]===seller&&args[2]===p)asks.push(terms.ask);
   return terms;
  };
  P.openingFee42=(...args)=>{
   const q=open(...args);
   if(args[1]===away&&args[2]===p)seen.push({
    ask:args[6],estimate:Math.min(P.clause28(p),Q.value(args[4])),fee:q.fee
   });
   return q;
  };
  B.buyers42(w);
 }finally{P.terms28=before;P.openingFee42=open}
 assert.equal(seen.length,1);
 return {asks,...seen[0]};
}
test('H-073 · een buitenlandse koper krijgt geen door de computer bedachte vraagprijs van de gebruiker',()=>{
 const regular=inspect();
 assert.deepEqual(regular.asks,[]);
 assert.equal(regular.ask,regular.estimate);
 assert.ok(regular.fee>0);
 assert.deepEqual(inspect({target:'c3',price:80}),regular);
 assert.deepEqual(inspect({target:'extBEL',price:80,withdraw:true}),regular);
 const ai=inspect({ai:true});
 assert.ok(ai.asks.includes(ai.ask));
 assert.notEqual(ai.ask,regular.ask);
});
test('H-073 · een gerichte en openbare prijs zijn voor de ontvanger gelijk, ook bij nul euro',()=>{
 for(const price of [0,80]){
  const publicOffer=inspect({price}),privateOffer=inspect({target:'extBEL',price});
  for(const x of [publicOffer,privateOffer]){
   assert.deepEqual(x.asks,[]);
   assert.equal(x.ask,price);
   if(price)assert.ok(x.fee>0&&x.fee<price);
   else assert.equal(x.fee,0);
  }
  assert.equal(privateOffer.fee,publicOffer.fee);
 }
});
