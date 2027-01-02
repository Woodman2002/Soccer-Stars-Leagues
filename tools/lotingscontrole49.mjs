// Compare two built career workers on the exact submitted draws. Old saves
// are read from disk, never overwritten or advanced in the source folders.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [before,...files]=process.argv.slice(2);
const digest=v=>createHash('sha256').update(v).digest('hex');
const build=path=>digest(file(path+'/world/game-worker.js'));
process.env.SSL_SITE=before;
const old=await engine();
delete process.env.SSL_SITE;
const fresh=await engine();
console.log('Workers',build(before),build('dist/site'));
let different=0,total=0;
function draw(api,w){
 const {world_competitions:K,core_random:{hash}}=api;
 return (w.entries||[]).map((clubs,k)=>K.drawGroups(clubs,w.teams,hash(w.seed+'/'+w.year+'/'+k),k?2:4));
}
function compare(w,phase){
 const a=draw(old,w),b=draw(fresh,w),label=phase+' S'+w.year+' dag '+w.day;
 const changed=[];
 for(let k=0;k<a.length;k++){
  total++;
  if(!same(a[k],b[k])){
   changed.push({k,oud:a[k],nieuw:b[k]});different++;
  }
 }
 const delayed=w.fixtures.filter(f=>f.type==='euro'&&f.group!=null&&f.stage>0&&f.stage<3)
  .flatMap(f=>[f.h,f.a].filter(id=>!w.fixtures.some(g=>g.type==='euro'&&g.code===f.code&&g.stage<f.stage&&(g.h===id||g.a===id))));
 console.log(label,'clubs',a.map(g=>g.flat().length),'trekking',changed.length?JSON.stringify(changed):'gelijk','opgeschoven betaling',delayed);
}
for(const path of files){
 const bytes=file(path),saved=deserialize(bytes[0]===31?unpack(bytes):bytes),w=saved.w??saved;
 console.log('Bron',path,saved.build?.slice(0,12));
 compare(w,'Voor');
 if(w.day===17){
  const copy=structuredClone(w);
  old.world_competitions.registration22(w);
  fresh.world_competitions.registration22(copy);
  compare(copy,'Na');
  for(const key of ['entries','euroGroups','fixtures','placements11','winners','co']){
   if(!same(w[key],copy[key]))console.log('VERSCHIL',path,key);
  }
  console.log('Wereld na inschrijving',same(w,copy)?'gelijk':'verschil');
 }
 if(saved.build===build(before)&&w.year===1&&w.day===17){
  const a=deserialize(bytes[0]===31?unpack(bytes):bytes).w,b=structuredClone(a);
  old.world_career.advance(a,{until:a.day,stop:false});
  fresh.world_career.advance(b,{until:b.day,stop:false});
  assert.equal(a.day,18);
  const bytesA=JSON.stringify(a),bytesB=JSON.stringify(b);
  console.log('Dag 17 → 18',a.seed,'gelijk',bytesA===bytesB,digest(bytesA),digest(bytesB));
  assert.equal(digest(bytesA),digest(bytesB));
 }
}
console.log('Alle rondes',total,'gewijzigd',different);
