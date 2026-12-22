// Compare 1% at the opening ask with the bid in a saved simulation.
// Each quote stands alone. No portfolio, purchase, dividend or further
// simulation is assumed. The simulation files are only read.
// node tools/coach-investment.mjs dist/coach-audit-23412.v8
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_finance:B}=await engine();
const quantile=values=>{
 const sorted=values.toSorted((a,b)=>a-b);
 return [0,.5,1].map(q=>B.round9(sorted[Math.round((sorted.length-1)*q)]));
};
const opening=[];
for(const [team,seed] of [['c0',123],['c238',23412],['c12',23411]]){
 const w=C.createWorld(team,seed);
 for(const t of Object.values(w.teams)){
  const pay=D.managerCost21(w,t),income=B.operatingIncome(w.strength[t.country][t.division],t.prestige);
  const q=D.ownerValue21(w,t).max?D.shareQuote22(w,t,1):null;
  if(q)assert.ok(q.ask>q.investor.per);
  opening.push({pay,rate:100*pay/income,ask:q?.ask});
 }
}
const offers=opening.filter(o=>o.ask);
console.log({teams:opening.length,annualPay:quantile(opening.map(x=>x.pay)),
 payAsPctOfBase:quantile(opening.map(x=>x.rate)),offers:offers.length,onePctAsk:quantile(offers.map(x=>x.ask))});
for(const file of process.argv.slice(2)){
 const snapshot=deserialize(readFileSync(file)),w=snapshot.w||snapshot;
 assert.ok(w.year>1&&w.history.length);
 const team=w.history.at(-1).club;
 const first=C.createWorld(team,w.seed);
 const quotes=[];
 for(const [id,t] of Object.entries(first.teams)){
  const before=D.ownerValue21(first,t);
  if(!before.max)continue;
  const {ask,investor}=D.shareQuote22(first,t,1);
  const a=w.teams[id];
  // Give the original counterparty the proceeds of the hypothetical
  // purchase. The clubs and their operating balances remain untouched.
  const probe={...w,owner21:{refused:{},portfolio:{[id]:{pct:1,since:1,day:0,old:t.owner20}},
   investors34:{[id]:B.round9(investor.cash+ask)}}};
  const after=D.ownerValue21(probe,a);
  const gone=w.estates22?.some(e=>e.id===id);
  const bid=gone?0:D.shareQuote22(probe,a,1).sale,value=gone?0:after.value/100;
  quotes.push({id,club:a.name,movement:t.division-a.division,ask,bid,ratio:bid/ask,
   start:before.value/100,value,premium:10000*ask/before.value,
   offer:value?100*bid/value:0,players:[before.players,after.players],cash:[t.cash,a.cash]});
 }
 quotes.sort((a,b)=>a.ratio-b.ratio);
 console.log({file,seed:w.seed,team,year:w.year,day:w.day,first:quotes[0],last:quotes.at(-1)});
 for(const [movement,rows] of Object.entries({...Object.groupBy(quotes,q=>Math.sign(q.movement)),all:quotes})){
  console.log({movement,count:rows.length,rose:rows.filter(q=>q.value>q.start).length,
   aboveCost:rows.filter(q=>q.value>q.ask).length,profitableBid:rows.filter(q=>q.bid>q.ask).length,
   noBid:rows.filter(q=>!q.bid).length,askPct:quantile(rows.map(q=>q.premium)),
   bidPct:quantile(rows.map(q=>q.offer)),returnPct:quantile(rows.map(q=>100*(q.ratio-1)))});
 }
}
