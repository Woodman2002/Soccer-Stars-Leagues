// Onderscheid pensioen van ander werk na een tijd zonder contract.
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const [folder,season='4',id='pebeqnx-3']=process.argv.slice(2);
const src=resolve(folder);
process.env.SSL_SITE=resolve(src,'../site');
const {w,build}=deserialize(gunzipSync(readFileSync(join(src,'before-'+season+'-172-close.v8.gz'))));
assert.equal(build,createHash('sha256').update(readFileSync(join(process.env.SSL_SITE,'world/game-worker.js'))).digest('hex'));
assert.ok(w.finished&&w.unemployed20&&!w.owner21?.active&&!w.coach);
const rows=[],work=[];
globalThis.verklaarStop11=(p,row)=>{if(p.id===id)rows.push(row)};
globalThis.verklaarWerk11=(p,row)=>{if(p.id===id)work.push(row)};
const {world_career:C}=await engine(undefined,undefined,s=>{
 const start='return {used,leaving,roll,stop:roll<-Math.expm1(-leaving)}';
 assert.equal(s.split(start).length,2);
 const job='const stop=roll<-Math.expm1(-leaving-outside);';
 assert.equal(s.split(job).length,2);
 const hook='globalThis.verklaarWerk11(p,{vrij:freeYears,kans:-Math.expm1(-leaving-outside),lot:roll,stop});';
 return s.replace(job,job+hook).replace(start,'globalThis.verklaarStop11(p,{naam:p.name,leeftijd:p.age,jaar:w.year,doorspelen:continuing,minuten:played,belasting:strain,toewijding:commitment,kans:-Math.expm1(-leaving),lot:roll});'+start);
});
assert.ok(C.newSeason(w));
delete globalThis.verklaarStop11;
delete globalThis.verklaarWerk11;
const after=deserialize(readFileSync(join(src,'after-'+season+'.v8')));
assert.equal(after.build,build);
const read=a=>a.globe20.retired.find(x=>x[0]===id);
const who=read(w);
assert.ok(who&&rows.length);
assert.deepEqual(who,read(after.w));
const life=JSON.parse(who[9]),last=rows.at(-1),other=work.at(-1);
if(life.outside){
 assert.ok(last.lot>=last.kans&&other?.stop&&other.lot===last.lot&&other.lot<other.kans);
 assert.ok(other.vrij>0&&life.job29===other.vrij);
}else{
 assert.ok(last.lot<last.kans);
}
console.log(build,id,rows.length,last,{debuut:life.debutAge,duels:who[5],gestopt:life.end26,
 reden:life.outside?'Ander werk':'Pensioen',anderWerk:other});
