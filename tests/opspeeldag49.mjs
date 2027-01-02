// Meetdag voor de opslagproef. Lees uitsluitend zelfgemaakte simulaties.
// Maak twee nieuwe meetkopieën. De bronbestanden blijven ongemoeid.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize,serialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gunzipSync as unpack} from 'node:zlib';
import {join} from 'node:path';
import {engine} from './bundle.mjs';
const {world_career:C}=await engine();
const [folder,...files]=process.argv.slice(2);
assert(folder&&files.length);
for(const source of files){
 const bytes=read(source);
 const {w}=deserialize(bytes[0]===31?unpack(bytes):bytes);
 assert(w.exact&&w.unemployed20&&w.day===17&&!w.finished);
 C.advance(w,{until:17,stop:false});
 assert.equal(w.day,18);
 const count=()=>w.fixtures.filter(f=>f.sc).length;
 const archive=()=>createHash('sha256').update(JSON.stringify(w.history)).digest('hex');
 const old=count(),years=archive();
 const save=()=>write(join(folder,'s'+w.year+'d'+w.day+'.v8'),serialize({w}),{flag:'wx'});
 save();
 C.advance(w,{until:18,stop:false});
 assert.equal(w.day,19);
 assert.ok(count()>old);
 assert.equal(archive(),years);
 assert.deepEqual(read(source),bytes);
 save();
 console.log(w.year,w.seed,'duels',old,count(),'historie',years);
}
