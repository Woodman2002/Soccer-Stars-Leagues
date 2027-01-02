// Meet het werkelijke spelersaanbod op drie openingsdagen en varieer
// beschikbaarheid daarna alleen op een tijdelijke kopie van het eerste jaar.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir=process.argv[2]||'dist/sim-23901-20',worker='world/game-worker.js';
const sha=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site',worker))).digest('hex');
const {world_career:C,world_international:I,world_international_duty:D}=await engine();
const id='nPAN';
function read(year){
 const {w,build}=deserialize(unpack(file(join(dir,'before-'+year+'-0.v8.gz'))));
 assert.equal(build,sha);
 return w;
}
let before=null;
for(const year of [1,2,3]){
 const w=read(year),people=I.registered42(w);
 const set=[...people.values()].filter(p=>I.nation49(p)==='PAN');
 const added=set.filter(p=>!before?.has(p.id)),changed=before?set.filter(p=>before.has(p.id)&&I.nation49(before.get(p.id))!=='PAN'):[];
 const lost=before?[...before.values()].filter(p=>I.nation49(p)==='PAN'&&!set.some(q=>q.id===p.id)):[];
 const show=a=>a.map(p=>[p.id,p.name,p.age,p.nat,p.school29?.[0]||null]);
 console.log(JSON.stringify({year,total:set.length,ages:set.map(p=>p.age).sort((a,b)=>a-b),available:I.eligibleNationals(w,id).length,
  added:show(added),lost:show(lost),changed:show(changed)}));
 before=people;
}
const w=read(1),f=w.fixtures.find(f=>f.type==='intl'&&[f.h,f.a].includes(id)&&f.day===40);
assert.ok(f);
const pool=I.eligibleNationals(w,id),roster=[...I.registered42(w).keys()].sort();
assert.equal(pool.length,7);
const check=(day,count)=>{
 w.day=day;D.prepareDuty(w);D.prepareDuty(w);
 const selected=w.nationalCamp.squads[id],people=I.registered42(w);
 assert.equal(selected.length,count);assert.equal(new Set(selected).size,count);
 assert.deepEqual(selected.slice().sort(),pool.filter(p=>I.available42(w,p)).map(p=>p.id).sort());
 assert.deepEqual([...people.keys()].sort(),roster);
 console.log(day,count,selected.map(pid=>people.get(pid).name).join(', '));
 return selected;
};
pool[0].suspended20=40;
const first=check(39,6);
assert.ok(!first.includes(pool[0].id));
pool[1].suspended20=42;pool[2].injuredUntil=41;pool[3].suspended20=41;
const lineup=check(40,4);
assert.ok(lineup.includes(pool[0].id)&&!lineup.includes(pool[1].id));
const side=Number(f.a===id);
C.simulateFixture(w,f,true,I.callups(w));
assert.equal(f.forfeit14.available[side],4);
assert.deepEqual(f.sc,side?[3,0]:[0,3]);
assert.ok(pool.every(p=>!p.caps15&&!p.life20?.countryMin21));
check(41,6);check(42,7);
console.log('Reglementair',f.h,f.sc,f.a,'beschikbaar',f.forfeit14.available);
