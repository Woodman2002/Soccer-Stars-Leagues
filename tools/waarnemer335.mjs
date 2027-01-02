// Controleer de invloed van de financiële waarnemer zonder iets in de
// hoofdreeks te schrijven. Gebruik alleen zelfgemaakte onderzoeksstanden.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {kasmeting332} from './kasmeting332.mjs';
import {roundPool} from './round-pool.mjs';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
const dir=process.argv[2],site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const opening=gunzipSync(file(join(dir,'opening-1.v8.gz')));
const pool=roundPool(2,site);
async function run(observe){
 const {world_career:C,world_deals:deals,world_finance:finance,world_loans:loans,world_licence:licence,world_market:market}=await engine();
 const {source,w}=deserialize(opening);
 assert.equal(source.build,hash(file(site+'/world/game-worker.js')));
 assert.equal(source.ui,hash(file(site+'/ui/game.js')));
 assert.equal(source.round,pool.hash);
 assert.equal(source.node,process.versions.node);
 assert(!source.ingreep&&w.year===1&&w.day===0);
 const observer=observe?kasmeting332(w,{deals,finance,loans,licence,market,career:C},'.',source):null;
 observer?.opening();
 const result=[];
 for(const day of [0,17,19,27]){
  if(day){
   observer?.day();
   await C.advanceInBatches(w,{until:day-1,stop:false},batch=>pool.batch(batch),observer?()=>observer.day():undefined);
  }
  assert.equal(w.day,day);
  const bytes=JSON.stringify(w);
  const record=JSON.parse(file(join(dir,'1-'+day+'-opslag.json')));
  const played=w.fixtures.filter(f=>f.sc);
  assert.equal(record.build,source.build);
  assert.equal(record.games,played.length);
  assert.equal(record.bytes,Buffer.byteLength(bytes));
  assert.equal(record.gameHash,hash(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))));
  result.push({dag:day,duels:played.length,bytes:record.bytes,wereld:hash(bytes)});
 }
 return {kern:source.build,start:source.seed,result};
}
try{
 const before=await run(false);
 const after=await run(true);
 assert.deepEqual(after,before);
 console.log(JSON.stringify(before,null,2));
}finally{await pool.close()}
