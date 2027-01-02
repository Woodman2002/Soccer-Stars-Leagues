// 05-29. Use a matched set of career and round bundles from the same
// checkout. Nothing from a counterfactual is ever written to the career.
import {readFileSync as read,appendFileSync as append,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const hash=b=>createHash('sha256').update(b).digest('hex');
const site=process.env.SSL_SITE||'dist/site';
const [file,out,original,limit='128',only]=process.argv.slice(2);
const source=read(file),input=hash(source);
const w=deserialize(gunzipSync(source)),year=w.year;
assert.equal(hash(read(resolve(site,'world/game-worker.js'))),w.stamp);
const scores=original&&original!=='-'?JSON.parse(read(original)):null;
const {engine}=await import(pathToFileURL(resolve('tests/bundle.mjs')));
const {world_tactics:T,core_strategy:S}=await engine();
const code=read(resolve(site,'world/game-round.js'));
const worker=hash(code);
let result;
globalThis.self={postMessage:r=>{if(r.error)throw Error(r.error);result=r.match}};
await import('data:text/javascript;base64,'+code.toString('base64'));
const old=existsSync(out)?read(out,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)):[];
function swap(m){
 const [a,b]=m.teams;
 for(const key of ['manager','boss20'])[a[key],b[key]]=[b[key],a[key]];
 for(const team of m.teams)team.staff20=S.staff20(team);
}
const lineup=m=>m.teams.map((t,s)=>[t.id,t.style,...m.on[s].map(i=>t.roster[i].id)]);
const layout=m=>m.board.slice(0,10).map(p=>[p.x,p.y]);
const rows=w.rows.slice(0,+limit).filter(r=>!only||r.f.id===only);
assert.ok(rows.length&&old.length<=rows.length);
for(const [i,row] of rows.entries()){
 const {raw,f}=row;
 if(i<old.length){
  const saved=old[i];
  assert.ok(saved.input===input&&saved.worker===worker&&saved.year===year&&saved.id===f.id);
  if(scores)assert.deepEqual(saved.base,scores[w.rows.indexOf(row)]);
  continue;
 }
 function prepare(form=false,play=form,kick=false){
  const m=structuredClone(raw);
  if(kick)m.first=m.turn=1-m.first;
  if(form)swap(m);
  T.opening18(w,f,m);
  if(row.quick)m.quick13=true;
  if(form!==play)swap(m);
  assert.deepEqual(lineup(m),lineup(raw));
  assert.equal(m.seed,raw.seed);
  assert.equal(m.first,kick?1-raw.first:raw.first);
  assert.equal(m.turn,m.first);
  return m;
 }
 function run(m){
  result=null;
  self.onmessage({data:structuredClone(m)});
  assert.equal(result.phase,'done');
  return result.score;
 }
 const start=prepare(),other=prepare(true),kick=prepare(false,false,true);
 assert.equal(hash(JSON.stringify(start)),row.prepared);
 const changed=JSON.stringify(layout(start))!==JSON.stringify(layout(other));
 const kickChange=JSON.stringify(layout(start))!==JSON.stringify(layout(kick));
 const base=run(start);
 if(scores)assert.deepEqual(base,scores[w.rows.indexOf(row)]);
 if(i<20){
  const full=structuredClone(start);
  delete full.quick13;
  assert.deepEqual(run(full),base);
 }
 const switched=run(other);
 // With equal opening layouts, metadata alone must have no causal effect.
 const opening=run(prepare(true,false)),later=run(prepare(false,true));
 if(!changed){
  assert.deepEqual(opening,base);
  assert.deepEqual(later,switched);
 }
 const value={input,worker,year,id:f.id,h:f.h,a:f.a,first:start.first,seed:start.seed,
  managers:start.teams.map(t=>t.manager),coaches:start.teams.map(t=>t.boss20.id),
  base,switched,opening,later,kick:run(kick),changed,kickChange};
 append(out,JSON.stringify(value)+'\n');
 if((i+1)%16===0)console.log(year,i+1);
}
