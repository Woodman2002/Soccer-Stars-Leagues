// Bewaar de echte, nog niet doorgespeelde start uit de aangewezen versie.
// Vergelijk de zes volledige starts vóór dezelfde wereld wordt opgeslagen.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {gzipSync as zip} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [site,out]=process.argv.slice(2);
assert.ok(site&&out,'SITE UIT');
process.env.SSL_SITE=site;
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(read(site+'/world/game-worker.js'));
const round=digest(read(site+'/world/game-round.js'));
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
function diff(a,b,path,rows){
 if(Object.is(a,b))return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&
  (!Array.isArray(a)||a.length===b.length)){
  for(const key of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[key],b[key],[...path,key],rows);
 }else rows.push(b===undefined?[path]:[path,b]);
}
const data={build,round,seed:23901,roles:{}};
for(const club of [null,'c0','c131','c170','c16','c23']){
 const w=JSON.parse(JSON.stringify(C.createWorld(club,data.seed)));
 assert.ok(S.validWorld(w));
 assert.equal(w.free.find(p=>p.id==='p102v9jj-0').name,'Adrián Álvarez');
 if(!data.w)data.w=w;
 const rows=data.roles[String(club)]=[];
 diff(data.w,w,[],rows);
 const check=structuredClone(data.w);
 for(const [keys,value]of rows){
  const k=keys.at(-1),o=keys.slice(0,-1).reduce((a,b)=>a[b],check);
  if(value===undefined)delete o[k];else o[k]=value;
 }
 assert.deepEqual(check,w);
 console.log(club,rows.length,w.free.length);
}
const bytes=zip(JSON.stringify(data),{level:9});
console.log(build,digest(bytes),bytes.length);
save(out,bytes);
