// Test de eerste backup uit 2.48 zonder de bestandsinhoud te herschrijven.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,...sites]=process.argv.slice(2);
const hash=x=>createHash('sha256').update(x).digest('hex');
const bytes=file(base);
const {format,w}=JSON.parse(bytes[0]===31?unpack(bytes):bytes);
assert.deepEqual([format,w.seed,w.year,w.day],['ssl-backup-1',23901,2,0]);
const before=hash(JSON.stringify(w));
for(const site of sites){
 process.env.SSL_SITE=resolve(site);
 const {world_recruitment:R,world_deals:D}=await engine();
 const rows=R.withViews14(w,()=>{
  const results=[];
  for(const s of Object.values(w.teams))for(const p of s.roster){
   const keys=new Set((p.usage14?.rows||[]).filter(r=>r[0]===1&&r[2]==='*').map(r=>r[1]));
   for(const id of keys){
    const t=w.teams[id];
    if(!t||s===t)continue;
    const visible=R.known42(w,t,p,s);
    const report=R.report9(w,t,p);
    results.push([p.id,id,s.id,visible,report.confidence,hash(JSON.stringify(report)),D.controls42(w,t)]);
   }
  }
  return results;
 });
 assert.equal(hash(JSON.stringify(w)),before);
 const visible=rows.filter(x=>x[3]).length;
 console.log(JSON.stringify({bron:hash(bytes),build:hash(file(join(site,'world/game-worker.js'))),aantal:rows.length,
  zichtbaar:visible,onbekend:rows.length-visible,beeld:hash(JSON.stringify(rows.map(x=>[...x.slice(0,3),...x.slice(4)]))),gelijk:true}));
}
