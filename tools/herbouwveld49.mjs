// X-16. Volg het alternatieve beleid tot het eerste daadwerkelijk gespeelde
// clubduel na de herinschrijving. De proef op dag 18 blijft ongewijzigd.
import {engine} from '../tests/bundle.mjs';
import {observeLineups} from './lineup-audit.mjs';
import {roundPool} from './round-pool.mjs';
import {existsSync,readFileSync,writeFileSync,mkdirSync,renameSync,statfsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {serialize,deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [trial,out]=process.argv.slice(2);
assert.ok(trial&&out&&trial!==out,'node tools/herbouwveld49.mjs PROEF APARTE_UITVOER');
const source=trial+'/toelating.v8.gz',checkpoint=out+'/hervatten.v8.gz',result=out+'/controle.json';
assert.ok(!existsSync(result),'Het eerste duel is al gecontroleerd.');
const data=readFileSync(source),origin=deserialize(gunzipSync(data));
const {build,roundBuild,id}=origin.meta,year=origin.meta.year+1;
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const site=process.env.SSL_SITE||'dist/site';
assert.equal(sha(readFileSync(site+'/world/game-worker.js')),build);
assert.equal(sha(readFileSync(site+'/world/game-round.js')),roundBuild);
assert.deepEqual([origin.w.year,origin.w.day,origin.w.registered42,origin.w.exact],[year,18,year,true]);
assert.ok(origin.w.fixtures.every(f=>!f.sc));
const meta={...origin.meta,source18:sha(data)};
const state=existsSync(checkpoint)?deserialize(gunzipSync(readFileSync(checkpoint))):{...origin,meta};
assert.deepEqual(state.meta,meta);
const {w,rows}=state;
let checked=state.checked;
assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
const api=await engine();
const pool=roundPool(1,site);
const audit=observeLineups({players:api.core_players,tactics:api.world_tactics,deals:api.world_deals,duty:api.world_international_duty},rows);
mkdirSync(out,{recursive:true});
function save(path){
 const space=statfsSync(out);
 assert.ok(space.bavail*space.bsize>384*1024*1024);
 const temp=path+'.'+process.pid;
 writeFileSync(temp,gzipSync(serialize({meta,w,checked,rows}),{level:1}),{flag:'wx'});
 renameSync(temp,path);
}
const ours=f=>f.h===id||f.a===id;
const first=()=>w.fixtures.filter(f=>ours(f)&&f.sc&&!f.forfeit14&&!f.withdrawn22)
 .sort((a,b)=>a.day-b.day||String(a.id).localeCompare(String(b.id)))[0];
try{
 while(!first()&&!w.finished){
  const day=w.day;
  const scheduled=w.fixtures.filter(f=>ours(f)&&!f.sc&&f.day>=day&&!f.withdrawn22);
  if(!scheduled.length&&w.teams[id].pending22)break;
  if(scheduled.some(f=>f.day===day))save(out+'/voor-duel.v8.gz');
  if(day===27)save(out+'/dag27.v8.gz');
  await api.world_career.advanceInBatches(w,{until:day,stop:false},async matches=>{
   assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   checked+=matches.length;
   return pool.batch(matches);
  });
  assert.ok(w.finished||w.day===day+1);
  assert.ok(w.year===year&&w.unemployed20&&!w.owner21?.active&&!w.coach);
  if(day===19||day===22||day===26||first())save(checkpoint);
  console.log(new Date().toISOString(),year,day,checked,first()?.id);
 }
 const clean=audit.finish(w,out,build);
 assert.equal(clean.missing,0);
 const proof={meta,year,day:w.day,played:first()?.day??null,fixture:first()?.id??null,
  players:w.teams[id].roster.length,cash:Math.round(w.teams[id].cash*1000),checked:checked-origin.checked,...clean};
 writeFileSync(result,JSON.stringify(proof,null,2)+'\n');
 console.log(proof);
}finally{await pool.close()}
