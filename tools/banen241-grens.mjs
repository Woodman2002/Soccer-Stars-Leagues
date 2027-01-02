// Read trusted 2.41 checkpoints at the final year boundary. No game code
// executes. The V8 decoder needs the whole uncompressed buffer in memory.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {join} from 'node:path';
import {buffer,json} from 'node:stream/consumers';
import {deserialize} from 'node:v8';
import {createGunzip} from 'node:zlib';

const [dir,file]=process.argv.slice(2);
const raw=await json(createReadStream(file).pipe(createGunzip()));
const sources={};
async function snapshot(name,year,day){
 const stream=createReadStream(join(dir,name)),hash=createHash('sha256');
 stream.on('data',data=>hash.update(data));
 const data=await buffer(name.endsWith('.gz')?stream.pipe(createGunzip()):stream);
 sources[name]=hash.digest('hex');
 const {w,node,build,roundBuild,seed,half}=deserialize(data);
 assert.deepEqual([w.year,w.day,!!w.finished,node,build,roundBuild,seed,half],
  [year,day,day===172,process.versions.node,raw.version,raw.round,raw.seed,20]);
 return w;
}
const takeovers=w=>Object.values(w.teams).flatMap(t=>(t.coachingHistory||[])
 .filter(r=>r.reason==='Assistent neemt tijdelijk over').map(r=>[t.id,r.year,r.day,r.name]));
async function closed(){
 const w=await snapshot('voor-10-172.v8.gz',10,172);
 assert.equal(sources['voor-10-172.v8.gz'],raw.source);
 assert.ok(w.fixtures.every(f=>f.sc));
 assert.deepEqual(takeovers(w),raw.cover.filter(([,year])=>year<=10));
 const spells=w.hall32.spells,extra=[];
 for(const [i,s] of spells.entries()){
  const copy={...raw.spells[i]};
  if(s.end==null&&copy.end!=null){
   delete copy.end;delete copy.why;
   extra.push(i+1);
  }
  assert.deepEqual(s,copy);
 }
 return {periods:spells.length,closedAtTurn:extra};
}
async function opened(){
 const w=await snapshot('after-10.v8',11,0);
 assert.deepEqual(w.hall32.spells,raw.spells);
 assert.deepEqual(w.hall32.names,raw.names);
 assert.deepEqual(takeovers(w),raw.cover);
 assert.deepEqual(Object.values(w.teams).map(t=>[t.id,t.boss20.id,!!t.boss20.caretaker21]),raw.starts.at(-1).open);
 assert.deepEqual(w.globe20.coaches.map(x=>x.id),raw.free);
 assert.deepEqual(Object.values(w.teams).map(t=>t.assistant40?.id).filter(Boolean),raw.staff);
 assert.deepEqual(Object.values(w.globe20.nations).map(x=>x.coach.id),raw.coaches);
}
const turn=await closed();
await opened();
console.log(JSON.stringify({sources,...turn}));
