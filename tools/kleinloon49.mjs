// Herhaal per opening dezelfde onderhandelingsvraag bij een werkgever uit
// het laagste budgetkwartiel én een andere werkgever uit hetzelfde land.
// Geen gewijzigde kenmerken, clubkas, interviews of fictieve ondertekeningen.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const {world_deals:D,world_abroad:B,world_market:M,world_finance:F,core_players:Q}=await engine();
const folder=process.argv[2],build=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const euro=x=>Math.round(x*1000);
for(let year=1;year<=4;year++){
 const start=deserialize(unzip(file(join(folder,'before-'+year+'-0.v8.gz'))));
 assert.equal(start.build,build);
 const w=start.w;
 assert.equal(w.year,year);assert.equal(w.day,0);
 const teams=Object.values(w.teams).map(t=>({t,room:euro(F.wagePlan10(w,t).capacity)})).sort((a,b)=>a.room-b.room);
 const low=teams.slice(0,68);
 const alternatives=low.map(({t})=>teams.slice(68).filter(b=>b.t.country===t.country).at(-1));
 const selected=[];
 for(const [i,p]of [...w.free].sort((a,b)=>a.id.localeCompare(b.id)).entries()){
  const idx=i%low.length;
  const u=D.persona20(p);
  function assess({t,room}){
   const q=B.contract42(w,t,null,p,2,6);
   return {id:t.id,name:t.name,tier:t.division+1,five:Q.quality(t),room,
    willing:!!q?.willing,reason:q?.reason,permission:q?M.permitBid11(w,t,0,q.fee,q.weekly).ok:false,
    wage:euro(q?.weekly),bonus:euro(q?.fee),role:q?.role,years:q?.years};
  }
  selected.push({id:p.id,name:p.name,age:p.age,level:Q.overall(p),ambition:u.ambition,other:u.money,
   waited:year-(p.free20||year),small:assess(low[idx]),large:assess(alternatives[idx])});
 }
 console.log(JSON.stringify({year,build,seed:w.seed,selected}));
}
