import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const [folder,club='c32',duration='2',season='2']=process.argv.slice(2);
const src=resolve(folder);
process.env.SSL_SITE=resolve(src,'../site');
const {world_career:C,world_deals:D,world_incoming:I,world_market:M,world_prices:P,world_recruitment:R,core_players:Q}=await engine();
const sample=deserialize(readFileSync(join(src,'after-'+(+season-1)+'.v8')));
const {w,build}=sample;
assert.equal(build,createHash('sha256').update(readFileSync(join(process.env.SSL_SITE,'world/game-worker.js'))).digest('hex'));
const prior=JSON.parse(gunzipSync(readFileSync(join(src,'season-'+(+season-1)+'-opening.json.gz'))));
assert.equal(prior.build,build);
const t=w.teams[club],cash=t.cash;
console.log(build,t.name,prior.clubs[club].division,t.division+1,w.year,w.day,t.owner20,t.roster.length,!!w.unemployed20);
assert.ok(prior.clubs[club].division>t.division+1);
const price=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,price+6500,'Loopbaan',club);
const bought=D.tradeOwner21(w,t,51,price);
console.log(price,bought);
assert.equal(w.owner21.active,club);
assert.equal(t.cash,cash);
const d=D.office42(w,t);
console.log('Mandaat',R.mandate14(w,t),w.day);
assert.ok(d);
assert.equal(I.all28(d).length,0);
for(let i=0;i<+duration&&!I.all28(d).length;i++)C.advance(w,{until:w.day,stop:false});
const bids=I.all28(d);
assert.ok(bids.length,'Geen autonoom bod op een speler van deze promovendus');
for(const bid of bids){
 const results=[];
 for(const accept of [false,true]){
  const copy=structuredClone(w),seller=copy.teams[club],office=D.office42(copy,seller);
  const buyer=copy.teams[bid.buyer],p=seller.roster.find(a=>a.id===bid.id);
  const left=seller.cash,right=buyer.cash;
  assert.ok(I.focus28(office,bid.id,bid.buyer));
  const quote=M.saleQuote(office,bid.id);
  assert.equal(quote?.price,bid.price);
  assert.ok(quote.price>0&&quote.price<P.clause28(p));
  const before=seller.roster.slice().sort((a,b)=>Q.overall(b)-Q.overall(a));
  if(accept){
   assert.ok(I.acceptInterest(office,0,quote));
   assert.ok(!seller.roster.includes(p)&&buyer.roster.includes(p));
   assert.ok(seller.cash>left&&buyer.cash<right);
  }else{
   assert.ok(I.decline42(office));
   M.note(office,'Bod afgewezen · '+office.incoming.name);
   office.incoming=null;
   I.reviewInterest(office);
   assert.ok(seller.roster.includes(p)&&!buyer.roster.includes(p));
   assert.equal(left,seller.cash);
   assert.equal(right,buyer.cash);
   assert.equal(office.bidLog[0].state,'Afgewezen');
  }
  const after=seller.roster.slice().sort((a,b)=>Q.overall(b)-Q.overall(a));
  results.push({dag:w.day,ontvanger:t.name,koper:buyer.name,speler:p.name,leeftijd:p.age,spelerId:p.id,prijs:bid.price,akkoord:accept,
   plaats:before.indexOf(p)+1,zesde:before[5]?.name,na:after.indexOf(before[5])+1,
   aantal:after.length,kwaliteit:Q.quality(seller),verkoper:Math.round((seller.cash-left)*1000),koperSaldo:Math.round((buyer.cash-right)*1000)});
 }
 console.log(results);
}
