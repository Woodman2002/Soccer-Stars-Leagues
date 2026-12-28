// Archival audit only. Compare the estimate on the turn with its eventual outcome.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const {core_match_stats:S}=await engine();
for (const path of process.argv.slice(2)){
 const data=readFileSync(path),{w}=JSON.parse(data[0]===31?gunzipSync(data):data);
 const totals={},byRange={},sample={};
 for(const f of w.fixtures){
  if(!f.sc)continue;
  const r=f.analysis21||S.unpackReport23(f.packed23);
  if(!r?.extra23)continue;
  totals.games=(totals.games||0)+1;
  for(const [k,[n,s,i,h,min,x,y,g,flags,goal]] of r.actions.entries()){
   const [pre,post,pow,rails,d,hits,track,pack,probes]=r.extra23[k];
   if(d&256)continue;
   const scored=goal===s,miss=!scored,shot=!!(flags&1);
   const id=g===0?'zero':g<5?'tiny':g<400?'other':g<995?'big':g===1000?'max':'roundsUp';
   const q=byRange[id]??={};
   for(const [key,val] of Object.entries({turns:1,shots:+shot,goals:+scored,xg:g,onTarget:+!!(flags&2),woodwork:+!!(flags&64),own:+!!(flags&256),offShot:+(!shot&&g>0),lost:miss&&g>=995?1:0})){
    for(const obj of [q,totals])obj[key]=(obj[key]||0)+val;
   }
   if((miss&&g>=995||scored&&g<5||scored&&g>=995)&&!sample[id+scored])sample[id+scored]={id:f.id,n,s,x,y,g,flags,pow,rails,probes};
  }
 }
 console.log(JSON.stringify({version:w.version,year:w.year,day:w.day,totals,byRange,sample}));
}
