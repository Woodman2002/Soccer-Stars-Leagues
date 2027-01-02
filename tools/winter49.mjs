import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const {build,w}=deserialize(gunzipSync(readFileSync(process.argv[2])));
const hash=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
assert.equal(w.day,164);assert.equal(w.prepared,163);
const prior=new Map();
for(const t of Object.values(w.teams))for(const p of t.roster){
 const done=p.life20?.events?.filter(e=>e[0]===w.year&&e[2]==='Verlenging'&&e[3]===t.id)||[];
 prior.set(p.id,{club:t.id,level:t.division,from:p.contract,before:p.week17,role:p.mood17?.role,earlier:done.map(e=>e[1])});
}
// Read the actual alternatives as the board encounters them. Never
// replay an offer in order to infer the source of a different decision.
const log=[],plan=D.renewPlan20;
D.renewPlan20=(world,t,p,d,pending,observer)=>{
 if(t.id!==process.argv[3]||observer)return plan(world,t,p,d,pending,observer);
 const review={variants44:[]};
 const offer=plan(world,t,p,d,pending,review);
 const cost=p.contract>1?1-d.insight+t.board20.patience+d.pressure:0;
 const margin=offer&&D.continuity42(world,t,p,d,offer).margin;
 log.push({name:p.name,role:p.mood17?.role,contract:p.contract,cash:t.cash,pressure:d.pressure,
   contribution:d.contribution,cost,margin,review});
 return offer;
};
C.advance(w,{until:164,stop:false});
D.renewPlan20=plan;
assert.equal(w.day,165);
const renewals=[];
for(const t of Object.values(w.teams))for(const p of t.roster){
 const old=prior.get(p.id);
 if(!old||t.id!==old.club||p.contract<=old.from)continue;
 const signed=p.life20?.events?.find(e=>e[0]===w.year&&e[1]===164&&e[2]==='Verlenging'&&e[3]===t.id);
 if(signed)renewals.push({...old,id:p.id,name:p.name,employer:t.name,after:p.week17,to:p.contract,job:p.mood17?.role,terms:p.terms20});
}
console.log(JSON.stringify({checkpoint:build,hash,year:w.year,seed:w.seed,renewals,log}));
