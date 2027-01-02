// Observe the actual candidate filters in a private copy of the bundled engine.
// Replay the same decisions without observations and compare hires and finances.
import {readFileSync as read, writeFileSync as write, mkdtempSync, unlinkSync, rmdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const lib=await engine(),file='world/game-worker.js';
const code=read((process.env.SSL_SITE||'dist/site')+'/'+file,'utf8');
const nr=JSON.parse(read('src/bundles.json'))[file].indexOf('world/coach-market.worker.js');
const witness='const best=affordable.filter(x=>x.accept25)';
assert.equal(code.split(witness).length,2);
const dir=mkdtempSync('dist/keuze-'),path=dir+'/bundle.mjs';
const event='samples49.push({team:t.id,people:[...applicants.keys()],offers:affordable.map(x=>[x.id,x.accept25,x.fit,x.contract.pay])});';
const extension='export const samples49=[]; export {module'+nr+' as market};';
globalThis.self??={};
let watched;
try{
 write(path,code.replace(witness,event+'\n '+witness)+'\n'+extension);
 watched=await import(pathToFileURL(path))
}finally{unlinkSync(path);rmdirSync(dir)}
const raw=read(process.argv[2]);
const saved=deserialize(raw[0]===31?unpack(raw):raw),w=saved.w??saved;
const options=Object.values(w.teams).filter(t=>t.boss20?.caretaker21&&t.boss20.cover11&&!t.insolvent22&&!t.pending22);
assert.ok(options.length,'Gebruik een snapshot met minstens één open interimfunctie');
const hired=[],cohort=new Set(w.globe20.coaches.filter(x=>x.id.startsWith('ex')).map(x=>x.id));
function attempt(market){
 const v=structuredClone(w),result=[];
 for(const from of options){
  const t=v.teams[from.id],cash=t.cash,old=t.boss20.id;
  const hire=market.coachReview(v,t,2,2,true);
  result.push([t.id,t.name,old,t.boss20.id,cash,t.cash,hire?.name,hire?.fee]);
 }
 return {result,applicants:v.globe20.coaches.map(x=>x.id),deals:v.hall32.offers}
}
const baseline=attempt(lib.world_coach_market),trial=attempt(watched.market);
assert.deepEqual(trial,baseline);
const cases=watched.samples49.map(({team,people,offers})=>{
 const row=trial.result.find(r=>r[0]===team),qualified=offers.filter(([id])=>cohort.has(id));
 return {club:row[1],applicants:people.length,affordable:offers.length,accepted:offers.filter(x=>x[1]).length,
  former:people.filter(id=>cohort.has(id)).length,quoted:qualified.length,willing:qualified.filter(x=>x[1]).length,
  exHired:cohort.has(row[3]),first:row[6]||null,remaining:row[5]}
});
const best=cases.flatMap(s=>s.first?[s.first]:[]);
const count=f=>cases.reduce((sum,c)=>sum+Number(c[f]),0);
console.log(JSON.stringify({seed:w.seed,date:[w.year,w.day],vacancies:options.length,considered:cases.length,
 formerPlayers:cohort.size,interviews:count('former'),affordable:count('quoted'),willing:count('willing'),exHired:count('exHired'),
 totalHired:best.length,cases},null,2));
