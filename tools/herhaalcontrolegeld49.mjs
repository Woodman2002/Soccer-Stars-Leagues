// Meet na de echte jaarzitting de inschrijving van de herstarters.
// Gebruik alleen een gelezen kopie van het afgesloten vierde seizoen.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [point,site,out,mode='door']=process.argv.slice(2);
assert.ok(point&&site&&out&&['door','laden'].includes(mode),'SLUITPUNT SITE UIT [door|laden]');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const bytes=read(point);
let {w,build:old,roundBuild}=deserialize(unpack(bytes));
assert.deepEqual([old,roundBuild,w.seed,w.year,w.day,w.exact,w.perHalf],
 ['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',round,23901,4,172,true,20]);
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
assert.ok(C.newSeason(w));
import {isDeepStrictEqual as same} from 'node:util';
const b=JSON.parse(JSON.stringify(w));
function collect(a,b,base='',list=[]){
 if(Object.is(a,b)||list.length>=100)return list;
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
  if(a.length!==b.length)list.push([base+'.length',a.length,b.length]);
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
   if(list.length>=100)break;
   collect(a[key],b[key],base+'.'+key,list);
  }
  return list;
 }
 list.push([base,JSON.stringify(a)?.slice(0,120),JSON.stringify(b)?.slice(0,120)]);
 return list;
}
const checks=[];
for(let d=0;d<=19;d++){
 const raw=JSON.stringify(w),loaded=JSON.stringify(b);
 const ok=raw===loaded||same(JSON.parse(raw),JSON.parse(loaded));
 const diff=ok?[]:collect(JSON.parse(raw),JSON.parse(loaded));
 checks.push({day:d,raw:hash(raw),loaded:hash(loaded),ok,diff});
 console.log(d,raw===loaded,ok,JSON.stringify(diff.slice(0,3)));
 save(out,JSON.stringify(checks));
 if(!ok||d===19)break;
 C.advance(w,{until:d,stop:false});
 C.advance(b,{until:d,stop:false});
}
