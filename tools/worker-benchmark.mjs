// Compare the real worker on exactly the same jobs. Never shorten the clock,
// skip simulation steps, or commingle this probe with career statistics.
import assert from 'node:assert/strict';
import {availableParallelism} from 'node:os';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
const {world_career:C,core_match:M}=await engine();
const seed=23901;
const w=C.createWorld('c0',seed);
w.perHalf=20;
const ids=Object.keys(w.teams);
const samples=Array.from({length:32},(_,i)=>
 M.createMatch(w.teams[ids[i]],w.teams[ids[i+32]],{seed:seed+i,first:i%2,perHalf:w.perHalf}));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const jobs=digest(samples);
const lanes=[1,Math.min(4,availableParallelism())];
const pools=lanes.map(n=>roundPool(n,process.env.SSL_SITE));
const results=[];
let reference;
try{
 for(const pool of pools)await pool.batch(samples.slice(0,pool.size*2));
 for(const pool of [...pools,...pools.slice().reverse()]){
  const cpu=process.cpuUsage(),start=performance.now();
  const matches=await pool.batch(samples);
  const ms=Math.round(performance.now()-start),used=process.cpuUsage(cpu);
  assert.equal(digest(samples),jobs);
  assert.equal(matches.length,samples.length);
  if(reference)assert.deepEqual(matches,reference);
  else reference=matches;
  const row={workers:pool.size,ms,cpuMs:Math.round((used.user+used.system)/1000),matches:matches.length,perHalf:w.perHalf,hash:pool.hash,results:digest(matches)};
  console.log(JSON.stringify(row));
  results.push(row);
 }
 const total=n=>results.filter(row=>row.workers===n).reduce((a,b)=>a+b.ms,0);
 console.log(JSON.stringify({jobs,speedup:total(lanes[0])/total(lanes[1])}));
}finally{await Promise.all(pools.map(p=>p.close()))}
