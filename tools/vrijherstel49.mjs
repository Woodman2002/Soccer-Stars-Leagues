// Look for medical evidence for released players. Never infer the cause
// of their release from the presence of a medical record.
import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_training:T}=await engine();
for(const path of process.argv.slice(2)){
 const {w,build}=deserialize(unpack(read(path)));
 const released=w.free.filter(x=>x.prior20?.year===w.year-1);
 const records=[];
 for(const p of released){
  const job=p.prior20,exit=p.life20?.events?.findLast(e=>e[0]===job.year&&e[3]===job.club&&
    ['Faillissement','Contract afgelopen','Contract ontbonden','Einde contract'].includes(e[2]));
  if(!exit)continue;
  const injury=p.med12?.injuries?.find(x=>x.year===job.year&&x.day<=exit[1]);
  if(!injury)continue;
  const health=T.health21.read(w,p);
  assert.equal(health.days,Math.max(0,(p.injuredUntil||0)-w.day));
  records.push({id:p.id,name:p.name,age:p.age,job,exit,injury,atDeparture:Math.max(0,injury.day+injury.days-exit[1]),remaining:health.days,rehab:health.rehab});
 }
 console.log(JSON.stringify({build,year:w.year,day:w.day,free:w.free.length,released:released.length,records}));
}
