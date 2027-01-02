// Maak afzonderlijke oefenbestanden voor schermmetingen. Lees alleen.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file,writeFileSync as save} from 'node:fs';
import {join} from 'node:path';
import {gzipSync as zip} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_coach_talk:T,world_jobs:J}=await engine();
const {w,build}=deserialize(file(process.argv[2]||'dist/sim-23901-20/after-1.v8'));
const input=join(process.env.SSL_SITE||'dist/site','world/game-worker.js');
assert.equal(createHash('sha256').update(file(input)).digest('hex'),build);
assert.ok(w.unemployed20&&w.year===2&&w.day===0);
function write(name,w){save(join(process.argv[3]||'dist',name+'.json.gz'),zip(JSON.stringify({format:'ssl-backup-1',w})))}
write('oudvrij',w);
const vacancies=Object.values(w.teams).filter(t=>J.vacancy(w,t)?.now);
console.log(build,w.year,w.day,w.club,w.teams[w.club].name,w.unemployed20.rating,vacancies.length);
let employed;
for(const t of vacancies){
 const q=structuredClone(w);
 if(!T.apply(q,t.id))continue;
 C.advance(q,{until:4,arrive:4,stop:true});
 const r=T.current(q,t.id);
 console.log(t.id,t.name,q.day,r?.state);
 if(!r||r.state!=='Uitnodiging'||!T.bargain(q,r))continue;
 const err=T.propose(q,r,{...r.terms,start:q.year,pay:Math.ceil(.86*r.terms.pay),sign:0});
 if(err)continue;
 const signed=T.sign(q,r);
 if(!signed){
  assert.equal(q.club,t.id);
  console.log(q.teams[q.club].name,q.teams[q.club].roster.length,q.history[0].scores.length);
  employed=q;break;
 }
}
assert.ok(employed&&!employed.unemployed20,'Geen arbeidscontract in dit proefbestand');
write('oudvol',employed);
