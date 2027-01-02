// Only run on trusted local V8 checkpoints made by tools/simulate.mjs.
// Compare recognition with and without a single expired club observation.
import {engine} from '../tests/bundle.mjs';
import {strict as assert} from 'node:assert';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const {world_recruitment:R,talent29:T}=await engine();
const files=process.argv.slice(2);
assert(files.length,'Geef de bestanden before-<jaar>-0.v8.gz op');
for(const name of files){
 const buffer=readFileSync(name);
 const {w,build}=deserialize(gunzipSync(buffer));
 assert.ok(w.unemployed20&&!w.owner21?.active);
 const players=new Map();
 for(const t of Object.values(w.teams))for(const p of t.roster)players.set(p.id,{p,s:t});
 let reports=0,stale=0,known=0,changed=0;
 for(const t of Object.values(w.teams)){
  for(const id of Object.keys(t.eyes29||{})){
   reports++;
   if(!players.has(id))continue;
   const {p,s}=players.get(id);
   if(s===t||T.prior(w,t,p)>0)continue;
   stale++;
   const withReport=R.known42(w,t,p,s);
   const original=t.eyes29[id];
   let without;
   try{
    delete t.eyes29[id];
    without=R.known42(w,t,p,s);
   }finally{t.eyes29[id]=original}
   if(withReport)known++;
   if(withReport!==without)changed++;
  }
 }
 console.log(JSON.stringify({year:w.year,day:w.day,seed:w.seed,build,
  sha256:createHash('sha256').update(buffer).digest('hex'),reports,stale,known,changed}));
 assert(stale>0&&changed===0);
}
