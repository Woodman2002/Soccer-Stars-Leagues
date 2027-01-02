/** Lees een vertrouwd, lokaal opgeslagen seizoenseinde en vervolg de kalender.
 * Start met node tools/aandelen29.mjs .../after-1.v8.
 */
import {engine} from '../tests/bundle.mjs';
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_coach_finance:I}=await engine();
for(const path of process.argv.slice(2)){
 const {w}=deserialize(read(path));
 assert.equal(w.day,0);
 assert.equal(w.year,2,'Lees het einde van het eerste seizoen.');
 const shareholderIncome=w=>Object.values(w.teams).filter(t=>t.dividend21===w.year&&t.flows?.dividend21<0);
 C.advance(w,{until:1,stop:false});
 const paid=shareholderIncome(w),start=w.owner21?.market42||0;
 const balances=structuredClone(w.owner21?.investors34||{}),cash=w.private21.cash;
 assert.ok(w.day===2||w.day===1);
 C.advance(w,{until:11,stop:false});
 assert.ok(I.validate(w)&&D.validOwner21(w,Object.values(w.teams)));
 const orders=Object.entries(w.owner21?.fund49||{}).filter(([,p])=>p.since===w.year).map(([id,p])=>{
  const t=w.teams[id],v=D.ownerValue21(w,t);
  assert.equal(v.local+v.fund+v.held,100);
  return {id,club:t.name,day:p.day,percentage:p.pct,basis:p.basis,received:+((w.owner21.investors34[id]||0)-(balances[id]||0)).toFixed(3)};
 });
 const reserved=+Object.values(w.teams).filter(t=>t.media44?.year===w.year&&['held','signed'].includes(t.media44.status)).reduce((n,t)=>n+t.media44.advance,0).toFixed(3);
 for(const order of orders)assert.equal(order.received,order.basis);
 const end=w.owner21?.market42||0;
 assert.equal(Math.round((reserved+end+orders.reduce((sum,o)=>sum+o.basis,0))*1000),Math.round(start*1000));
 assert.equal(w.private21.cash,cash);
 console.log(JSON.stringify({seed:w.seed,year:w.year,day:w.day,paying:paid.length,privateBefore:cash,privateAfter:w.private21.cash,start,reserved,orders,end}));
}
