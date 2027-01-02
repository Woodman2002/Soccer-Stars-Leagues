import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
const [archive,site,observed,out,id='p1je0wyb-5']=process.argv.slice(2);
assert.ok(out,'ARCHIEF SITE EERDERE_DAG UIT [SPELER]');
process.env.SSL_SITE=site;
const {world_career:C,world_deals:D,world_prices:P}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const reference=JSON.parse(read(observed));
const y=reference.y;
const {w,build:source}=deserialize(unpack(read(archive+'/before-'+y+'-164.v8.gz')));
assert.deepEqual([build,source,hash(JSON.stringify(w))],[reference.build,reference.archive,reference.start]);
const item={};
const money=x=>Math.round(x*1000);
const before=P.openingFee42,answer=P.acceptance28,bid=D.aiDeal;
P.openingFee42=function(w,t,p,seller,report,d,ask,limit){
 const quote=before.apply(this,arguments);
 if(p.id===id){
  const desk=item[t.id]??={club:t.name,visits:[]};
  desk.visits.push({ask:money(ask),limit:money(limit),first:money(quote.fee),terms:[],talks:[]});
 }
 return quote;
};
P.acceptance28=function(w,t,p,buyer,o){
 const quote=answer.apply(this,arguments);
 if(p.id===id&&item[buyer.id])item[buyer.id].visits.at(-1).terms.push({min:money(quote.min),quote:money(quote.ask),
  split:!!o.flags?.split,extra:money(o.flags?.extra||0)});
 return quote;
};
D.aiDeal=function(w,t,p,seller,now,relief,flags,fee,report,review){
 const q=bid.apply(this,arguments);
 if(p.id===id&&item[t.id])item[t.id].visits.at(-1).talks.push({agreed:!!q,reason:review?.rejection,price:money(fee)});
 return q;
};
const pool=roundPool(1,site);
assert.equal(pool.hash,reference.round);
try{
 await C.advanceInBatches(w,{until:164,stop:false},async matches=>{
  assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
  return pool.batch(matches);
 });
 assert.equal(w.day,reference.day);
 assert.deepEqual(w.globe20.transfers.filter(x=>x[0]===y&&x[1]>=164),reference.transfers);
 for(const t of Object.values(w.teams)){
  const recap=reference.clubs[t.id];
  assert.equal(money(t.cash),recap.cash);
  if(!t.insolvent22)assert.deepEqual(t.roster.map(p=>p.id),Object.keys(recap.players));
 }
 write(out,JSON.stringify({seed:w.seed,y,source,build,round:pool.hash,id,item},null,2)+'\n');
 console.log('Bezoeken',Object.keys(item).length);
}finally{await pool.close()}
