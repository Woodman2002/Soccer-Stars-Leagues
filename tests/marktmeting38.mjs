// Instrument a temporary copy only. A complete answer is compared under
// the same day and parties. Coinciding outputs never grant cache validity.
import {engine} from './bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const paths=process.argv.slice(2);
assert(paths.length,'Geef de vertrouwde V8-bestanden van de meetdagen');
const sha=x=>createHash('sha256').update(x).digest('hex');
const fields={
 proposal:'[t,p,source?.id,years,role,purpose]',
 aiDeal:'[t,p,source?.id,fee,relief,flags,guaranteed,duration]',
 terms28:'[club,p,resale,buyer?.id,onlyVeto]',
 position:'[club,p]',
 alternatives42:'[t,p]',
 observation42:'[buyer,p]',
 minutes42:'[t,p,role,scenario,until]',
 lineTerms44:'[t,null]',
 budgetForecast:'[t,null]',
 commitment42:'[t,p,through43]'
};
const probe=mkdtempSync('dist/marktproef-'),file='world/game-worker.js';
try{
 mkdirSync(probe+'/world');
 const original=readFileSync((process.env.SSL_SITE||'dist/site')+'/'+file,'utf8');
 let code=original;
 for(const [name,info] of Object.entries(fields)){
  let found=0;
  code=code.replace(new RegExp('function '+name+'\\(([^\\n]*?)\\)\\{','g'),(full,args)=>{
   if(name==='alternatives42'&&args!=='w,t,p,plan')return full;
   found++;
   // Pass resolved defaults. Forwarding ...arguments would evaluate
   // position(w,club,p) a second time for omitted terms28 positions.
   const inputs=name==='terms28'?'w,club,p,resale,buyer,pos,onlyVeto':
    args.split(',').map(x=>x.split('=')[0]).join(',');
   return 'function '+name+'('+args+'){const result=raw_'+name+'('+inputs+');'+
    'globalThis.inspect38("'+name+'",w,'+info+',result);return result}\n'+
    'function raw_'+name+'('+args+'){';
  });
  assert.equal(found,1,name);
 }
 // Label the actual reuse decision separately from identical answers.
 // The temporary hook does not participate in either price calculation.
 const marker='initial=same?price:';
 if(code.includes(marker))code=code.replace(marker,
  'if(!fresh)globalThis.inspectPrice38(buyer,seller,p,same);'+marker);
 writeFileSync(probe+'/'+file,code);
 const common=await engine();
 process.env.SSL_SITE=probe;
 const observed=await engine();
 console.log(JSON.stringify({version:sha(original),node:process.version}));
 for(const path of paths){
  const source=readFileSync(path),{w}=deserialize(path.endsWith('.gz')?gunzipSync(source):source);
  const counters={},options={until:w.day,stop:false};
  const observations={clubs:new Set(),players:new Set(),inputs:new Set(),equal:0};
  const prices={clubs:new Set(),players:new Set(),sellers:new Set(),same:0,changed:0};
  globalThis.inspectPrice38=(buyer,seller,p,same)=>{
   if(!same){prices.changed++;return}
   prices.same++;prices.clubs.add(buyer.id);prices.players.add(p.id);prices.sellers.add(seller.id);
  };
  const get=key=>counters[key]??={clubs:new Set(),players:new Set(),keys:new Map(),calls:0,equal:0,different:0};
  globalThis.inspect38=(key,w,[t,p,...tags],answer)=>{
   if(!t)return;
   const c=get(key);c.calls++;c.clubs.add(t.id);if(p)c.players.add(p.id);
   const id=JSON.stringify([w.year,w.day,t.id,p?.id,...tags]);
   let value=answer;
   if(key==='position')value={...answer,group:undefined,depth:undefined};
   if(key==='observation42'){
    // Exact inputs after deriving confidence. Medical data, potential,
    // fitness and wages are not in observation42 and are never reused.
    const input=JSON.stringify([id,w.seed,t.boss20?.id,answer.confidence,p.name,p.nat,
     p.age,p.contract,p.power,p.aim,p.mass,p.stamina]);
    if(observations.inputs.has(input)){
     observations.equal++;observations.clubs.add(t.id);observations.players.add(p.id);
    }
    observations.inputs.add(input);
   }
   const digest=JSON.stringify(value);
   if(c.keys.has(id)){
    if(c.keys.get(id)===digest)c.equal++;else c.different++;
   }
   c.keys.set(id,digest);
  };
  const run=async modules=>{
   const copy=structuredClone(w);
   await modules.world_simulation_jobs.executeJob({job:'advance',w:copy,options});
   return sha(JSON.stringify(copy));
  };
  const result=await run(observed);
  assert.equal(await run(common),result);
  const rows={};
  for(const [key,c] of Object.entries(counters)){
   const {clubs,players,keys,...totals}=c;
   assert.equal(keys.size+c.equal+c.different,c.calls);
   rows[key]={...totals,clubs:clubs.size,players:players.size};
  }
  const totals=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v instanceof Set?v.size:v]));
  console.log(JSON.stringify({seed:w.seed,year:w.year,day:w.day,input:sha(source),result,
   observations:totals(observations),prices:totals(prices),rows}));
 }
}finally{delete globalThis.inspect38;delete globalThis.inspectPrice38;rmSync(probe,{recursive:true})}
