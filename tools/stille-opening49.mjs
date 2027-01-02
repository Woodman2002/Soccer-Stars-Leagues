/* Controle zonder code-invoegingen. Vergelijk ook de onzichtbare onderdelen
 * van de opgeslagen wereld, zoals afwijzingen en tijdelijke zoekgegevens. */
import {engine} from '../tests/bundle.mjs';
import {resolve,join} from 'node:path';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [basis,actueel,uit,first='23901',last='0',saved]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const hash=w=>digest(JSON.stringify(w));
const init=async(site,mode)=>{
 process.env.SSL_SITE=resolve(site);
 const {world_career:C}=await engine();
 const capture=JSON.parse(gunzipSync(readFileSync(join(uit,first+'-'+mode+'.json.gz'))));
 assert.equal(digest(readFileSync(join(site,'world/game-worker.js'))),capture.digest);
 const previous=saved&&deserialize(gunzipSync(readFileSync(saved)));
 const w=previous?.w??C.createWorld(null,+first);
 w.exact=true;
 assert.equal(hash(w),capture.start);
 return {C,w,capture};
};
const a=await init(basis,'oud'),b=await init(actueel,'nieuw');
assert.equal(a.capture.start,b.capture.start);
function differences(before,after){
 const summary={},examples=[];
 const path=[];
 function compare(x,y){
  if(Object.is(x,y))return;
  if(x&&y&&typeof x==='object'&&typeof y==='object'){
   const keys=new Set(Object.keys(x).concat(Object.keys(y)));
   for(const k of keys){path.push(k);compare(x[k],y[k]);path.pop()}
   return;
  }
  const group=path.map(k=>/^([cp]?[0-9]|ext[A-Z])/.test(k)?'*':k).join('.');
  summary[group]=(summary[group]||0)+1;
  const brief=v=>typeof v==='object'?JSON.stringify(v).slice(0,200):v;
  if(examples.length<40)examples.push([path.join('.'),brief(x),brief(y)]);
 }
 compare(before,after);
 return {summary,examples};
}
for(let day=a.w.day;day<=Number(last);day++){
 const opening=(a.w.globe20.transfers??[]).filter(r=>r[0]===a.w.year&&r[1]===day);
 assert.deepEqual(opening,(b.w.globe20.transfers??[]).filter(r=>r[0]===b.w.year&&r[1]===day));
 const prior=opening.reduce((counts,row)=>{counts[row[7]]=(counts[row[7]]||0)+1;return counts},{});
 for(const {C,w,capture} of [a,b]){
  assert.equal(w.day,day);
  C.advance(w,{until:day,stop:false});
  assert.equal(w.day,day+1);
  if(opening.length)assert.deepEqual(capture.days.find(x=>x.day===day).signed.slice(-opening.length),opening);
  assert.equal(hash(w),capture.days.find(x=>x.day===day).end,'De invoeging beïnvloedt de wereld');
 }
 const diff=differences(JSON.parse(JSON.stringify(a.w)),JSON.parse(JSON.stringify(b.w)));
 console.log(JSON.stringify({day,prior,...diff}));
}
