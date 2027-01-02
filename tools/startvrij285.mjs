// Exercise the ordinary opening contract for the complete selectable list.
import {engine} from '../tests/bundle.mjs';
import {strict as assert} from 'node:assert';
import {openSync,writeSync,closeSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
const {world_career:C,world_coach_talk:T,world_education:E}=await engine();
const seed=23901,ids=Object.keys(C.createWorld('c0',seed).teams);
assert.equal(ids.length,272);
const fd=openSync(process.argv[2],'wx');
const log=row=>writeSync(fd,JSON.stringify(row)+'\n');
const worker=read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js');
log({seed,clubs:ids.length,worker:createHash('sha256').update(worker).digest('hex')});
for(const id of ids){
 const w=C.createWorld(id,seed),t=w.teams[id];
 assert.ok(T.first(w),id);assert.deepEqual(E.diplomas(w),[]);
 const r=T.current(w,id);
 assert.equal(T.sign(w,r),'',id);assert.equal(w.private21.contract.club,id);
 assert.equal(t.boss20.id,'me');assert.equal(E.current(w).length,0);
 assert.equal(E.diplomas(w).length,0);assert.ok(E.valid(w));assert.ok(T.validate(w));
 log({club:id,name:t.name,country:t.country,division:t.division,status:r.state,coach:t.boss20.id});
}
closeSync(fd);
