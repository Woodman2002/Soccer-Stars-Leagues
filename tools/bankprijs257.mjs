// Neutrale ongepubliceerde vraagprijs. Geen bod doen, geen besluit aansturen.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [base,...seasons]=process.argv.slice(2);
const hash=src=>createHash('sha256').update(src).digest('hex');
const build=hash(file(process.env.SSL_SITE+'/world/game-worker.js'));
assert(['edada7d1','cf25d2c7'].includes(build.slice(0,8)));
const {world_recruitment:R,world_deals:D,world_prices:P}=await engine();
for(const year of seasons.map(Number)){
 const input=file(base+'/before-'+year+'-0.v8.gz');
 const {w}=deserialize(gunzipSync(input));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,0]);
 const before=hash(JSON.stringify(w));
 const clubs=[];
 R.withViews14(w,()=>{
  for(const t of Object.values(w.teams)){
   if(t.roster.length>8)continue;
   const source=R.saleGroup49(w,t),d=R.view14(w,t);
   const quotes=[];
   for(const p of t.roster){
    if(!D.canRelease11(w,t,p))continue;
    const pos=P.position(w,t,p,source),quote=P.terms28(w,t,p,0,null,pos);
    quotes.push([p.id,p.name,+pos.starter,+pos.surplus,+pos.listed,+quote.replace,quote.floor,quote.ask]);
   }
   clubs.push([t.id,t.name,t.roster.length,d.target,quotes]);
  }
 });
 assert.equal(hash(JSON.stringify(w)),before);
 console.log(JSON.stringify({build,year,input:hash(input),clubs}));
}
