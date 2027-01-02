// Meet alleen de naamcontrole. Geen dagverwerking. Dezelfde paren in wisselende volgorde per build.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,...sites]=process.argv.slice(2);
const hash=x=>createHash('sha256').update(x).digest('hex');
const original='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const body=file(join(base,'before-5-17.v8.gz'));
const {w,build}=deserialize(unpack(body));
assert.deepEqual([build,w.year,w.day,w.seed],[original,5,17,23901]);
const before=hash(JSON.stringify(w));
const models=[];
for(const site of sites){
 process.env.SSL_SITE=resolve(site);
 const {world_recruitment:R}=await engine();
 models.push({R,build:hash(file(join(site,'world/game-worker.js'))),cpu:[],wall:[]});
}
assert.equal(models.length,2);
const clubs=Object.values(w.teams);
const workers=clubs.flatMap(t=>t.roster.map(p=>[p,t]));
// Spreid 112 contacten per club over verschillende landen en divisies.
// De deelnemerslijst staat vast voordat de eerste meting begint.
const pairs=[];
for(const [i,t] of clubs.entries()){
 for(let j=0;j<112;j++){
  const [p,s]=workers[(i*79+j*127)%workers.length];
  if(t!==s)pairs.push([t,p,s]);
 }
}
function sample(mod){
 const {R}=mod;
 let n=0;
 const start=performance.now(),counter=process.cpuUsage();
 R.withViews14(w,()=>{
  for(const [a,p,b] of pairs)n+=Number(R.known42(w,a,p,b));
 });
 const cost=process.cpuUsage(counter);
 mod.cpu.push(+(0.001*(cost.user+cost.system)).toFixed(3));
 mod.wall.push(Math.round(performance.now()-start));
 if(mod.n!=null)assert.equal(n,mod.n);
 mod.n=n;
}
for(const mod of models){sample(mod);mod.cpu=[];mod.wall=[]}
for(let turn=0;turn<6;turn++)for(const mod of turn%2?models.slice().reverse():models)sample(mod);
assert.equal(hash(JSON.stringify(w)),before);
for(const {R,...mod} of models)console.log(JSON.stringify({bron:hash(body),paren:pairs.length,...mod,gelijk:true}));
