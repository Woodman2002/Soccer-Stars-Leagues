// Isolated recovery from a copied, already finished season. No advances.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const sha=x=>createHash('sha256').update(x).digest('hex');
const dir='../Onderzoek-2.44/poging9/sim-23901-20/';
const source='0e2b1538227f5f2ca5589830c9264fe2f3e40bf74c8be79f770cbe56d61ec4b7';
const review=sha(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
for(const y of [1,2]){
 const file=dir+'before-'+y+'-172-close.v8.gz',raw=read(file),after=dir+'after-'+y+'.v8',out=read(after);
 const {w,build}=deserialize(gunzipSync(raw)),saved=deserialize(out);
 assert.equal(build,source);assert.equal(saved.build,source);
 assert.ok(w.finished&&w.year===y&&w.day===172&&w.seed===23901&&w.unemployed20&&S.validWorld(w));
 const scores=sha(JSON.stringify(w.fixtures.filter(f=>f.sc).map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
 const summary=JSON.parse(read(dir+'../logs/sim.jsonl','utf8').trim().split('\n').at(13*y));
 assert.equal(scores,summary.scores);
 const goals=Object.values(w.teams).filter(t=>t.objective45?.type==='up').map(t=>[t.id,t.division,t.boss20?.record22?.at(-1)]);
 assert.ok(C.newSeason(w));assert.equal(w.year,y+1);
 const valid=S.validWorld(w),jsonValid=S.validWorld(JSON.parse(JSON.stringify(w)));
 const queue=w.buildQueue,active=Object.values(w.teams).filter(t=>t.construction).map(t=>t.id);
 const incorrect=goals.filter(([id,d,r])=>r?.year===y&&r.club===id&&r.goal&&((d===4)!==r.goal.includes('Stroom door'))).map(([id])=>id);
 const previousValid=S.validWorld(saved.w);
 const legacy=JSON.parse(JSON.stringify(saved.w)),expect=JSON.parse(JSON.stringify(saved.w));
 if(y===2)expect.buildQueue=expect.buildQueue.filter(id=>id!=='c242');
 if(review!==source){
  S.restoreQueue45(legacy);assert.ok(S.validWorld(legacy));
  assert.equal(sha(JSON.stringify(legacy)),sha(JSON.stringify(expect)));
  assert.equal(incorrect.length,0);assert.ok(jsonValid&&valid);
  assert.deepEqual([...queue].sort(),active.sort());
 }else{
  assert.equal(valid,y===1);assert.equal(jsonValid,valid);
 }
 assert.equal(previousValid,y===1);
 const costs=w.teams.c242.site37.history?.filter(x=>x[2]==='cancel').map(x=>x[4]);
 if(y===2)assert.deepEqual(costs,[376.668]);
 console.log(JSON.stringify({source,review,y,scores,raw:sha(raw),opening:sha(out),previousValid,valid,jsonValid,queue,active:active.length,incorrect,costs}));
 assert.ok(raw.equals(read(file))&&out.equals(read(after)));
}
