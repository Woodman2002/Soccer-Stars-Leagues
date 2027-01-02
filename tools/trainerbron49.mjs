// Read the actual starting position before and after the managerial
// decision. Run from the checkout that supplied the match bundles.
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const [out,source,matching]=process.argv.slice(2);
const {engine}=await import(pathToFileURL(resolve('tests/bundle.mjs')));
const {world_career:C,world_tactics:T,core_ai:A}=await engine();
const hash=b=>createHash('sha256').update(b).digest('hex');
const load=path=>deserialize(gunzipSync(read(path)));
const w=source==='start'?C.createWorld('c0',23901):load(source).w;
if(source==='start')w.perHalf=20;
assert.equal(w.seed,23901);
assert.equal(w.perHalf,20);
assert.ok(w.day<=27);
const stamp=hash(read(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js')));
const opening=T.opening18,rows=[];
T.opening18=(world,f,m)=>{
 if(f.type==='league'){
  assert.equal(world.year,w.year);
  assert.equal(f.day,27);
  rows.push({f:structuredClone(f),raw:structuredClone(m)});
 }
 return opening(world,f,m);
};
const stop=Error('Eerste competitieronde bereikt');
const take=async jobs=>{
 if(!rows.length)return jobs.map(m=>A.simulate(m));
 assert.equal(jobs.length,128);
 assert.equal(rows.length,jobs.length);
 if(matching){
  const recorded=load(matching).jobs;
  assert.deepEqual(jobs,recorded);
 }
 for(const [i,m] of jobs.entries()){
  const {f,raw}=rows[i];
  assert.deepEqual(m.teams.map(t=>t.id),[f.h,f.a]);
  assert.equal(m.seed,raw.seed);
  rows[i].quick=!!m.quick13;
  rows[i].opening=m.open18;
  rows[i].prepared=hash(JSON.stringify(m));
 }
 write(out,gzipSync(serialize({stamp,year:w.year,club:w.club,unemployed20:!!w.unemployed20,coach:w.coach,rows})));
 console.log(stamp,w.year,rows.length,hash(JSON.stringify(jobs)));
 throw stop;
};
try{
 if(!w.day)await C.advanceInBatches(w,{until:13,stop:false},take);
 await C.advanceInBatches(w,{until:27,stop:false},take);
 throw Error('De ronde ontbreekt');
}catch(e){if(e!==stop)throw e}
