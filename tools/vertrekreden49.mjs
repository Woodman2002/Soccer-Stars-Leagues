// Re-run the closing day, including real renewals, from a trusted local
// checkpoint. Check equivalence outside the new historical annotations.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const [base,year,earlier]=process.argv.slice(2),y=Number(year);
const {world_career:C}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=x=>hash(JSON.stringify(x));
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const previous='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const historical='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
const read=name=>{
 const bytes=file(base+'/'+name);
 const save=deserialize(name.endsWith('.gz')?gunzipSync(bytes):bytes);
 assert.equal(save.build,earlier?historical:previous);
 return save.w
};
const w=read('before-'+y+'-172.v8.gz');
assert.deepEqual([w.year,w.day,w.finished,w.seed],[y,172,false,23901]);
// For an older world, play the same day on both engines. An archive from
// a third version cannot substitute for the reference run.
let replay;
if(earlier){
 assert.equal(hash(file(earlier+'/world/game-worker.js')),previous);
 process.env.SSL_SITE=earlier;
 const {world_career:Old}=await engine();
 const before=read('before-'+y+'-172.v8.gz');
 await Old.advance(before,{until:172,stop:false});
 replay={before,Old};
}
function compare(w,s,phase){
 if(digest(w)!==digest(s)){
  const fields=[...new Set([...Object.keys(w),...Object.keys(s)])].filter(k=>digest([w[k]])!==digest([s[k]]));
  throw Error(phase+' wijkt af in '+fields.join(', '));
 }
 return digest(s);
}
await C.advance(w,{until:172,stop:false});
const evidence=new Map();
function closing(){
 const reference=replay?.before||read('before-'+y+'-172-close.v8.gz');
 for(const t of Object.values(w.teams))for(const p of t.roster){
  const r=p.mood17?.finalReview49;
  if(!r)continue;
  assert.equal(r.club,t.id);assert.equal(r.year,y);
  assert.equal(p.contract,1);
  assert.ok(!evidence.has(p.id));
  evidence.set(p.id,r);
  delete p.mood17.finalReview49;
 }
 const result=compare(w,reference,'Marktsluiting');
 for(const t of Object.values(w.teams))for(const p of t.roster)
  if(evidence.has(p.id))p.mood17.finalReview49=evidence.get(p.id);
 return result
}
const market=closing();
if(replay)assert.ok(replay.Old.newSeason(replay.before));
assert.ok(C.newSeason(w));
const reference=replay?.before||read('after-'+y+'.v8');
const available=new Map(reference.free.map(p=>[p.id,p]));
const years=world=>world.globe20.yearly.find(a=>a.year===y).market;
const changes={},codes=new Set(['noDeal','clubChoice49','request49','talks49','refusedRole','notNeeded']);
const oldCount={},newCount={};
let example;
const plus=(o,k)=>o[k]=(o[k]||0)+1;
for(const p of w.free){
 const before=available.get(p.id),from=before.prior20,to=p.prior20;
 if(to?.year!==y||!w.teams[to.club]||!codes.has(to.exit42))continue;
 assert.equal(from.year,y);assert.equal(from.club,to.club);
 assert.ok(codes.has(from.exit42));
 const proof=evidence.get(p.id);
 if(replay&&p.id==='p1c0weu8-3')example={name:p.name,from:from.exit42,to:to.exit42,proof};
 assert.equal(to.exit42,proof?.club===to.club?proof.kind:'noDeal',p.name);
 plus(oldCount,from.exit42);plus(newCount,to.exit42);
 if(to.exit42===from.exit42)continue;
 plus(changes,from.exit42+' → '+to.exit42);
 const event=p.life20.events.findLast(e=>e[0]===y&&e[2]==='Contract afgelopen'&&e[3]===to.club);
 assert.equal(event[6],to.exit42);
 // Restore JUST the checked annotation in this in-memory comparison.
 event[6]=to.exit42=from.exit42;
}
for(const code of codes){
 const a=years(w),b=years(reference);
 assert.equal((a[code]||0)-(b[code]||0),(newCount[code]||0)-(oldCount[code]||0),code);
}
// The insertion order of the counters changes with the first occurrence.
function sortLedger(world){
 const totals=years(world);
 for(const code of codes)delete totals[code];
 const sorted=Object.entries(totals).sort();
 for(const [k]of sorted)delete totals[k];
 Object.assign(totals,Object.fromEntries(sorted));
}
sortLedger(w);sortLedger(reference);
const next=compare(w,reference,'Volgende seizoen');
console.log(JSON.stringify({build,source:earlier?historical:previous,y,market,next,observed:evidence.size,oldCount,newCount,changes,example}));
