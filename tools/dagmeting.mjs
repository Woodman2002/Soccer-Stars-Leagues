// Targeted, independent one-day comparisons. No career files are written.
import {engine} from '../tests/bundle.mjs';
import {observeDecisions} from './decision-audit.mjs';
import {readFileSync as read, mkdtempSync, rmSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const [oldSite, newSite, base, ...scenarios]=process.argv.slice(2);
if(!scenarios.length)throw Error('node tools/dagmeting.mjs site-voor dist/site map-met-voorstanden 2 28 18 105 c0:4711 c23:90210');
const sha=x=>createHash('sha256').update(x).digest('hex');
const ms=x=>Math.round(x*10)/10;
const sites={voor:oldSite,na:newSite};
const build=dir=>['game-worker.js','game-round.js'].map(file=>sha(read(resolve(dir,'world',file))));
console.log(JSON.stringify({node:process.version,bundels:Object.fromEntries(Object.entries(sites).map(([k,v])=>[k,build(v)]))}));
const engines={};
for(const [k,v] of Object.entries(sites)){
 process.env.SSL_SITE=resolve(v);
 engines[k]=await engine();
}
function reporter(e,w,dir){
 const {world_career:C,world_facilities:facilities,world_competitions:competitions,world_licence:licence,world_abroad:abroad,world_market:market,
  world_prices:prices,world_recruitment:recruitment,world_loans:loans,core_players:players,world_deals:deals,world_finance:finance,
  world_tactics:tactics,world_jobs:jobs,talent29:youth,world_international:international,world_international_duty:duty}=e;
 return observeDecisions({C,facilities,competitions,licence,abroad,market,prices,recruitment,loans,players,deals,finance,tactics,jobs,youth,international,duty},w,dir)
}
async function run(k,start,watch){
 const w=structuredClone(start),day=w.day;
 const dir=watch&&mkdtempSync('dist/beeld-');
 try{
  const e=engines[k],log=watch&&reporter(e,w,dir),counts={};
  if(watch)for(const [obj,method] of [[e.world_competitions,'standings'],[e.world_prices,'promotionView42'],[e.world_prices,'acceptance28'],[e.world_prices,'openingFee42'],[e.world_recruitment,'strategy42']]){
   const f=obj[method];obj[method]=function(...args){counts[method]=(counts[method]||0)+1;return f.apply(this,args)};
  }
  const stat=process.cpuUsage(),t=performance.now();
  await e.world_simulation_jobs.executeJob({job:'advance',w,options:{until:day,stop:false}});
  const elapsed=ms(performance.now()-t),cpu=process.cpuUsage(stat);
  let rows;
  if(watch){
   log.close('dag');
   const path=dir+'/season-'+w.year+'-events.jsonl.gz';
   rows=existsSync(path)?gunzipSync(read(path)):Buffer.alloc(0);
  }
  return {w,rows,metrics:{ms:elapsed,cpuMs:ms((cpu.user+cpu.system)/1000),...(watch&&{counts})}};
 }finally{if(dir)rmSync(dir,{recursive:true})}
}
for(const [i,scenario] of scenarios.entries()){
 const [id,seed]=scenario.split(':');
 const w=seed?engines.voor.world_career.createWorld(id==='vrij'?null:id,+seed):deserialize(gunzipSync(read(resolve(base,'before-1-'+id+'.v8.gz')))).w;
 const watch=!!process.env.BESLUITEN;
 const start=sha(JSON.stringify(w));
 if(watch&&i)for(const [k,v] of Object.entries(sites)){
  process.env.SSL_SITE=resolve(v);engines[k]=await engine();
 }
 const order=i%2?['na','voor']:['voor','na'];
 const r={};
 for(const k of order)r[k]=await run(k,w,watch);
 const {voor:a,na:b}=r;
 assert.equal(sha(JSON.stringify(w)),start,'bron');
 assert.equal(sha(JSON.stringify(a.w)),sha(JSON.stringify(b.w)),scenario+' wereld');
 assert.deepStrictEqual(a.w,b.w,scenario+' alle velden');
 if(watch){
  assert.equal(sha(a.rows),sha(b.rows),scenario+' gebeurtenissen');
  for(const key of ['acceptance28','openingFee42','strategy42'])assert.equal(a.metrics.counts[key],b.metrics.counts[key],scenario+' '+key)
 }
 const eind=sha(JSON.stringify(a.w));
 console.log(JSON.stringify({scenario,seed:w.seed,year:w.year,dag:w.day,naDag:a.w.day,club:w.unemployed20?null:w.club,helft:w.perHalf,exact:w.exact,
  duels:a.w.fixtures.filter(f=>f.day===w.day&&f.sc).length,order,start,eind,
  ...(watch&&{regels:a.rows.toString().split('\n').length-1,log:sha(a.rows)}),voor:a.metrics,na:b.metrics}));
}
