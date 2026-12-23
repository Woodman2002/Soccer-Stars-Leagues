// node tools/cohort-audit.mjs <reference site> <candidate site> <finished V8 world> [...]
// Compare one annual assessment per archived world. No matches or follow-up seasons.
// Both sets of growth and retirement decisions see the reference career's circumstances.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {engine} from '../tests/bundle.mjs';

const [reference,candidate,...files]=process.argv.slice(2);
assert.ok(reference&&candidate&&files.length);
process.env.SSL_SITE=reference;
const {world_career:C,world_deals:D}=await engine();
process.env.SSL_SITE=candidate;
const {world_deals:next}=await engine();
const {develop12,stop12}=D;
const growth=r=>({after:r.after,unchanged:r.delta.every(d=>d===0)});
const mean=xs=>xs.length?Number((xs.reduce((a,b)=>a+b)/xs.length).toFixed(3)):null;
const band=age=>age<21?'u21':age<25?'21-24':age<30?'25-29':age<33?'30-32':age<36?'33-35':'36+';
const groups=(rows,key,summary)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key))
 .map(([k,list])=>[k,summary(list)]));

function assess(file,snapshot){
 const w=deserialize(readFileSync(file));
 assert.ok(w.finished&&!w.custom);
 const season=w.year,players=Object.values(w.teams).flatMap(t=>t.roster).concat(w.free);
 const ids=new Set(players.map(p=>p.id)),seen=new Map();
 assert.equal(ids.size,players.length);
 // Let the actual transition supply minutes, training club, returning loans,
 // contract decisions and completed years of unemployment at the correct time.
 D.develop12=(world,t,p)=>{
  if(!ids.has(p.id))return develop12(world,t,p);
  assert.ok(!seen.has(p.id)&&p.development?.at(-1)?.year!==season);
  const copy=structuredClone(p);
  const b=next.develop12({...world,news:[]},t,copy);
  const a=develop12(world,t,p);
  for(const key of ['year','club','minutes','intl','before'])assert.equal(a[key],b[key]);
  const minutes=a.minutes+a.intl;
  assert.ok(Number.isFinite(minutes)&&minutes>=0);
  seen.set(p.id,{snapshot,age:p.age,club:t?.id,minutes,before:a.before,copy,
   reference:growth(a),candidate:growth(b)});
  return a;
 };
 D.stop12=(world,t,p,years=0)=>{
  const row=seen.get(p.id);
  if(!row)return stop12(world,t,p,years);
  assert.ok(!row.reviewed&&p.age===row.age);
  // Keep the new attributes and peak but apply the very same contract status
  // and personal circumstances as at the reference retirement decision.
  const copy=structuredClone(p);
  for(const key of ['power','aim','mass','stamina','development'])copy[key]=row.copy[key];
  copy.life20.peak=row.copy.life20.peak;
  const result=stop12(world,t,p,years);
  const exit=(stop,x)=>!stop?'active':x.life20.outside?'otherWork':'retired';
  row.reference.exit=exit(result,p);
  row.candidate.exit=exit(next.stop12(world,t,copy,years),copy);
  row.reviewed=true;
  delete row.copy;
  return result;
 };
 try{assert.ok(C.newSeason(w))}
 finally{Object.assign(D,{develop12,stop12})}
 assert.equal(seen.size,players.length);
 const unreviewed=[...seen].filter(([,r])=>!r.reviewed).map(([id,r])=>({id,club:r.club,age:r.age}));
 const rows=[...seen.values()];
 for(const r of rows)delete r.copy;
 return {seed:w.seed,season,rows,unreviewed};
}

function changes(delta){
 return {up:delta.filter(d=>d>0).length,flat:delta.filter(d=>d===0).length,
  down:delta.filter(d=>d<0).length,meanChange:mean(delta)};
}
// Hold membership fixed, including retirees. Re-select the strongest five
// after development. No exits, purchases or incoming academy players here.
function topFive(rows){
 const teams=Object.values(Object.groupBy(rows,r=>r.snapshot+'/'+r.club)).filter(t=>t.length>=5);
 const best=values=>values.sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0);
 const result={n:teams.length};
 for(const key of ['reference','candidate']){
  result[key]=changes(teams.map(t=>(best(t.map(r=>r[key].after))-best(t.map(r=>r.before)))/5));
 }
 return result;
}
function summary(rows){
 const result={n:rows.length,age:mean(rows.map(r=>r.age)),minutes:mean(rows.map(r=>r.minutes)),
  reviewed:rows.filter(r=>r.reviewed).length};
 for(const key of ['reference','candidate']){
  const delta=rows.map(r=>r[key].after-r.before);
  const retired=rows.filter(r=>r[key].exit==='retired');
  result[key]={...changes(delta),unchangedAttributes:rows.filter(r=>r[key].unchanged).length,retired:retired.length,
   retirementAge:mean(retired.map(r=>r.age)),otherWork:rows.filter(r=>r[key].exit==='otherWork').length};
 }
 return result;
}
function breakdown(rows){
 const clubs=rows.filter(r=>r.club),free=rows.filter(r=>!r.club);
 return {all:summary(rows),clubs:summary(clubs),free:summary(free),fixedTopFive:topFive(clubs),
  byAge:groups(clubs,r=>band(r.age),summary),freeByAge:groups(free,r=>band(r.age),summary),
  byMinutes:groups(clubs,r=>r.minutes<240?'under240':r.minutes<900?'240-899':'900+',summary)};
}
const checks=files.map(assess);
console.log(JSON.stringify({reference,candidate,observations:breakdown(checks.flatMap(s=>s.rows)),
 seasons:checks.map(({seed,season,rows,unreviewed})=>({seed,season,unreviewed,...breakdown(rows)}))},null,2));
