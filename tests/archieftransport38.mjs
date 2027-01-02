// Compare actual day jobs from trusted local V8 checkpoints. The input
// may contain values that JSON transport would not preserve.
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
import {deserialize,serialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,world_simulation_jobs:page,world_birthdays:B}=await engine('ui/game.js','ui/month.js');
const {world_simulation_jobs:worker}=await engine();
const hash=w=>createHash('sha256').update(JSON.stringify(w)).digest('hex');
const bytes=w=>serialize(w).byteLength;
const paths=process.argv.slice(2);
assert(paths.length,'Geef de vertrouwde lokale V8-controlepunten.');
for(const file of paths){
 const source=read(file),{w}=deserialize(file.endsWith('gz')?gunzipSync(source):source);
 assert.ok(w.history.length&&w.perHalf===20&&w.exact);
 const before=hash(w),job='advance',options={until:w.day,stop:false};
 const args=w=>({job,w,options});
 const old=w.globe20.retired.find(([id])=>!w.hall32.names[id]);
 assert.ok(old,'De proef heeft een oude speler zonder naamvermelding nodig.');
 const reserved=world=>{
  const t=world.teams.c0,p={...t.roster[0],id:old[0]};
  B.playerRegistry(world)(p,t);
  return p.id;
 };
 const expected=reserved(w);
 assert.notEqual(expected,old[0]);
 const info={world:bytes(w),retired:w.globe20.retired.length,year:w.year,day:w.day,input:before};
 let fallback=false;
 const full=await worker.executeJob(args(structuredClone(w)));
 const lean=await S.withRecentArchive(w,job,async input=>{
  info.reduced=bytes(input);
  assert.equal(reserved(input),expected);
  // A real worker-independent retry runs the UI bundle, including
  // dayRequest and restoration of every packed match.
  return page.runJob(args(input),msg=>{if(msg.fallback)fallback=true},()=>{throw Error('Geen worker')});
 });
 assert.equal(hash(w),before);
 assert.ok(fallback);
 assert.equal(hash(lean),hash(full),file);
 assert.deepStrictEqual(lean,full,file);
 assert.ok(info.reduced<info.world);
 console.log(JSON.stringify({...info,wireSaved:info.world-info.reduced,after:hash(lean),endDay:lean.day,
  admission:lean.registered42,peakKiB:process.resourceUsage().maxRSS}));
}
