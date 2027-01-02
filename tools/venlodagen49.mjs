// Herhaal een afgesloten marktperiode inclusief elke wedstrijd vanaf de bewaarde ochtend van dag 27.
import {readFileSync as file,writeFileSync as save,renameSync,mkdirSync,linkSync} from 'node:fs';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync} from 'node:zlib';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [base,src,out,first='27']=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(file(base+'/dist/site/world/game-worker.js'));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
process.env.SSL_SITE=resolve(base,'dist/site');
const {roundPool}=await import(resolve(base,'tools/round-pool.mjs'));
const {observeDecisions}=await import(resolve(base,'tools/decision-audit.mjs'));
const {observeContinuity}=await import(resolve(base,'tools/continuity-audit.mjs'));
const {observeLineups}=await import(resolve(base,'tools/lineup-audit.mjs'));
const {observePlayers44}=await import(resolve(base,'tools/players44-audit.mjs'));
const m=await engine();
const C=m.world_career,pool=roundPool(1,process.env.SSL_SITE);
const read=name=>deserialize(unpack(file(name)));
const prior=read(first==='27'?join(src,'before-4-27.v8.gz'):join(out,'herstel.gz'));
const {w,roundBuild,seed,half,node}=prior;
assert.deepEqual([prior.build,roundBuild,seed,half,node,w.year,w.day,w.exact,!!w.unemployed20],
 [build,pool.hash,23901,20,process.versions.node,4,Number(first),true,true]);
const logs=join(out,'audit'+first);
mkdirSync(logs,{recursive:false});
const audit={players:m.core_players,youth:m.talent29,international:m.world_international,duty:m.world_international_duty};
for(const name of ['licence','competitions','finance','facilities','deals','loans','abroad','prices','recruitment','market','jobs','tactics'])audit[name]=m['world_'+name];
const observer=observeDecisions(audit,w,logs),continuity=observeContinuity(audit,w,logs),players=observePlayers44(audit,w,logs);
observeLineups(audit);
const old=file(join(base,'duur.log'),'utf8').split('\n').filter(l=>l.startsWith('{"seed":23901,"year":4,')).map(l=>JSON.parse(l));
console.log(JSON.stringify({build,roundBuild,seed,half,node,first:w.day,begin:digest(JSON.stringify(w))}));
const goals=[28,35,42,49,56,63,70,77,84,86,91,98,105,112,119,126,133,140,147,153,154,155,161,164];
function checkpoint(name){
 const target=join(out,name);
 save(target+'.tmp',gzipSync(serialize({build,roundBuild,seed,half,node,w}),{level:1}),{flag:'wx'});
 renameSync(target+'.tmp',target);
}
try{
 for(const day of goals){
  if(day<=w.day)continue;
  const start=Date.now();
  assert.ok(w.exact&&w.unemployed20&&!w.owner21?.active&&!w.coach&&w.perHalf===20);
  await C.advanceInBatches(w,{until:day-1,stop:false},batch=>{
   assert.ok(batch.every(x=>!x.quick13&&x.clock.regular===120*240));
   return pool.batch(batch);
  });
  assert.equal(w.day,day);
  const known=old.find(x=>x.day===day);
  if(day%14===0){
   continuity.flush();players.flush();observer.close('checkpoint');
   assert.ok(known);
  }
  const done=w.fixtures.filter(f=>f.sc);
  const scores=digest(JSON.stringify(done.map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
  const row={day,scores,games:done.length,moves:w.moves,youth:w.youth,retired:w.retired};
  if(known)for(const k of Object.keys(row))assert.equal(row[k],known[k],day+' '+k);
  if([153,154,155].includes(day))checkpoint('voor-'+day+'.v8.gz');
  if(day%14===0)checkpoint('herstel.gz');
  // Keep the last snapshot before an irreversible sporting result is possible.
  if(day===140)linkSync(join(out,'herstel.gz'),join(out,'voor-140.v8.gz'));
  if(day===154){
   // Both snapshots capture the same morning. Only deduplicate identical bytes.
   const copy=join(out,'herstel.gz'),original=join(out,'voor-154.v8.gz');
   assert.ok(file(copy).equals(file(original)));
   linkSync(original,copy+'.tmp');renameSync(copy+'.tmp',copy);
  }
  if(day===164){
   row.herhaling=digest(JSON.stringify(w));
   row.bewaard=digest(JSON.stringify(read(join(src,'before-4-164.v8.gz')).w));
   if(row.herhaling!==row.bewaard)checkpoint('verschil.gz');
  }
  console.log(JSON.stringify(row));
  console.error(new Date().toISOString(),day,Date.now()-start);
  if(day===164)assert.equal(row.herhaling,row.bewaard);
 }
}finally{await pool.close()}
