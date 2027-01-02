import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {roundPool} from './round-pool.mjs';
import assert from 'node:assert/strict';
const [start,blocks,pilot]=process.argv.slice(2);
const {world_career:C}=await engine();
const {w,build}=deserialize(unpack(file(start)));
assert.deepEqual([w.year,w.day,w.club,w.seed],[3,0,'c0',23901]);
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
const pool=roundPool(1,process.env.SSL_SITE);
try{
 await C.advanceInBatches(w,{until:0,stop:false},x=>pool.batch(x));
 assert.equal(w.day,1);
 const hash=createHash('sha256').update(JSON.stringify(w)).digest('hex');
 const row=JSON.parse(file(pilot+'/pilot.log','utf8').trim().split('\n').at(-1));
 assert.equal(row.slot,hash);
 assert.equal(hash,'2b83660b9e43cfb54c5c9fe7d7c5492ebc06bc3d034ed1edb68adca0291f1041');
 console.log('Ongeobserveerde dag 0',hash);
 const short=JSON.parse(unpack(file(pilot+'/controle-dag0.json.gz')));
 const orig=JSON.parse(unpack(file(blocks+'/blok-3-0.json.gz')));
 assert.deepEqual(short.dayRows,orig.dayRows.slice(0,1));
 const selected=short.events.filter(row=>!['dekking','betaling','voorkeur','herzie','door','vergelijk','uitslag','loon','beleid','ingediend'].includes(row[2]));
 assert.deepEqual(selected,orig.events.filter(r=>r[0]===0));
 assert.deepEqual([selected.length,short.events.length-selected.length],[498,16]);
 console.log('Gelijke observaties',selected.length,'nieuwe',short.events.length-selected.length,'wereld',build);
}finally{await pool.close()}
