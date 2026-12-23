// Probe a saved market without playing any matches or appointing anyone.
// node tools/coach-outlook.mjs dist/sim-23901-20/after-10.v8
// Set SSL_SITE to compare the same save with another unpacked release (2.40+).
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,unlinkSync,rmdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {engine} from '../tests/bundle.mjs';

const paths=process.argv.slice(2);
assert(paths.length,'Geef een of meer .v8-bestanden van de seizoensproef op.');
const code=readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js','utf8');
const sha=createHash('sha256').update(code).digest('hex');
// Expose private decision functions in a temporary test copy only.
const marker='return {canApproach,recentlyLeft';
assert(code.includes(marker),'Onbekende trainersmarkt');
const tmp=mkdtempSync('dist/coach-test-'),worker=tmp+'/world/game-worker.js';
mkdirSync(tmp+'/world');
writeFileSync(worker,code.replace(marker,'return {acceptsOffer,targetStyle,legacy:typeof standing25==="function"?standing25:null,canApproach,recentlyLeft'));
process.env.SSL_SITE=tmp;
let api;
try{api=await engine()}finally{unlinkSync(worker);rmdirSync(tmp+'/world');rmdirSync(tmp)}
const {world_coach_market:M,world_jobs:J,world_deals:D}=api;
function spread(data){
 if(!data.length)return {n:0};
 assert(data.every(Number.isFinite));
 return {n:data.length,min:Math.min(...data),mean:+(data.reduce((a,b)=>a+b)/data.length).toFixed(2),max:Math.max(...data)};
}
function report(w){
 const clubs=Object.values(w.teams).filter(t=>!t.insolvent22&&!t.pending22);
 const free=w.globe20.coaches.filter(b=>b.id!=='me');
 const profile={seed:w.seed,year:w.year,day:w.day,sha,clubs:spread(clubs.map(t=>t.manager)),
  free:spread(free.map(b=>b.rating)),high:free.filter(b=>b.rating>=80).length};
 if(J.yearsFree)profile.yearsFree=spread(free.map(b=>J.yearsFree(w,b)));
 const offered=createHash('sha256'),tiers={};
 for(const t of clubs){
  const appeal=M.legacy?M.legacy(t):J.prospectsLevel(w,t),style=M.targetStyle(t);
  const x=tiers[t.division+1]??={offers:0,yes:0,high:0,highYes:0,largeCut:0,largeCutYes:0};
  for(const b of free){
   // Test willingness only. A club may not need or afford a replacement.
   const c=D.draftCoach21(w,t,w.year,b),pay=b.record22?.at(-1)?.pay;
   offered.update(JSON.stringify([t.id,b.id,c.pay,c.years,c.freedom]));
   const yes=Number(M.acceptsOffer(w,t,b,c,appeal,style));
   x.offers++;x.yes+=yes;
   if(b.rating>=80){x.high++;x.highYes+=yes}
   if(pay>4*c.pay){x.largeCut++;x.largeCutYes+=yes}
  }
 }
 return {...profile,offered:offered.digest('hex'),tiers}
}
for(const file of paths){
 const saved=deserialize(readFileSync(file));
 console.log(JSON.stringify(report(saved.w??saved)));
}
