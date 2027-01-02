// Meet de expliciete formatiekeuze, het geregistreerde raster en de
// werkelijke schijven afzonderlijk. De omgedraaide aftrap betreft beide
// teams. Het ronden van posities maakt de vormnaam niet uniek.
import {readFileSync as read} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';

const [file,original,count='20']=process.argv.slice(2);
const site=process.env.SSL_SITE||'dist/site',w=deserialize(gunzipSync(read(file)));
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(hash(read(resolve(site,'world/game-worker.js'))),w.stamp);
assert.equal(w.rows.length,128);
const {engine}=await import(pathToFileURL(resolve('tests/bundle.mjs')));
const {world_tactics:T,core_match_stats:G}=await engine();
const code=read(resolve(site,'world/game-round.js'));
let result;
globalThis.self={postMessage:r=>{if(r.error)throw Error(r.error);result=r.match}};
await import('data:text/javascript;base64,'+code.toString('base64'));
const scores=original&&original!=='-'?JSON.parse(read(original)):null;
const counters={year:w.year,round:hash(code),names:0,grid:0,discs:0,ball:0,verified:0};
function run(m,quick){
 const copy=structuredClone(m);
 if(quick)copy.quick13=true;
 else delete copy.quick13;
 result=null;
 self.onmessage({data:copy});
 assert.equal(result.phase,'done');
 const {score,first,openingGrid,opening23}=result;
 assert.equal(first,m.first);
 assert.equal(openingGrid.length,2);
 assert.equal(openingGrid.flat().length,10);
 assert.deepEqual(opening23,m.active21.map(x=>x.name));
 return {score,first,openingGrid,opening23};
}
for(const [i,{raw,f,prepared,quick}] of w.rows.entries()){
 const start=structuredClone(raw),kick=structuredClone(raw);
 kick.turn=kick.first=1-kick.first;
 for(const m of [start,kick])T.opening18(w,f,m);
 if(quick)start.quick13=true;
 assert.equal(hash(JSON.stringify(start)),prepared);
 let a;
 if(i<+count){
  a=run(start,true);
  assert.deepEqual(run(start,false),a);
  if(scores)assert.deepEqual(a.score,scores[i]);
  counters.verified++;
 }
 for(const m of [start,kick])G.startTracking(m);
 if(a)assert.deepEqual(a.openingGrid,start.openingGrid);
 const diff=i=>['x','y'].some(k=>start.board[i][k]!==kick.board[i][k]);
 counters.names+=+start.active21.some((x,i)=>x.name!==kick.active21[i].name);
 counters.grid+=+!same(start.openingGrid,kick.openingGrid);
 counters.discs+=+start.board.slice(0,10).some((_,i)=>diff(i));
 counters.ball+=+diff(10);
}
console.log(JSON.stringify(counters));
