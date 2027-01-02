// Run the real summer transition of a saved final day on a fresh copy.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const worker='world/game-worker.js',site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/'+worker));
const {world_career:C,hall32:H}=await engine();

function run(path){
 const raw=read(path),saved=deserialize(raw[0]===31?gunzipSync(raw):raw),w=saved.w??saved;
 const g=w.globe20,n=g.retired.length,year=w.year;
 assert.ok(w.finished&&C.newSeason(w));assert.equal(w.year,year+1);
 const live=H.live(w),results=g.retired.slice(n).map(row=>{
  const [id,name,nat,age,level,games,,caps,club,text]=row,life=JSON.parse(text);
  const x=live.get('ex'+id);
  if(life.coach26){
   assert.ok(x);assert.equal(x.b.name,name);
   assert.equal(x.b.origin22,w.hall32.people['ex'+id].o);
  }
  return {id,name,nat,age,level,club,games,caps,played:Math.round(life.outside42||0),
   why:life.outside?'otherWork':games||caps?'official':life.outside42>0?'abroad':'none',
   role:life.coach26?x.c||'vrij':null};
 });
 const byType=Object.fromEntries(Object.entries(Object.groupBy(results,x=>x.why)).map(([k,a])=>[k,{
  count:a.length,joined:a.filter(x=>x.role).length}]));
 const entries=results.filter(x=>x.role);
 assert.ok(entries.every(x=>x.why==='abroad'||x.why==='official'));
 return {source:saved.build,build,file:path.split('/').at(-1),sha256:hash(raw),seed:w.seed,year,n:results.length,byType,entries};
}
for(const path of process.argv.slice(2))console.log(JSON.stringify(run(path)));
