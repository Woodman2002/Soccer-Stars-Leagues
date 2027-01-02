// Onderscheid de kosten van vervanging en het sportieve belang van
// de speler. Controleer iedere geobserveerde prijs bij een gewone worker.
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [archive,site,out,first='1',last=first]=process.argv.slice(2);
assert.ok(out&&+first>0&&+first<=+last,'ARCHIEF SITE UIT [VAN TOT]');
process.env.SSL_SITE=site;
const {world_prices:reference,world_deals:D,world_market:M,world_finance:F,core_players:Q}=await engine();
const anchor='return {floor,ask,replace,listed,margin,affinity,market};';
const {world_prices:P}=await engine(undefined,undefined,s=>{
 assert.equal(s.split(anchor).length,2);
 return s.replace(anchor,'return {floor,ask,replace,listed,margin,affinity,market,detail:{gap,starter,need,roleWeight,shortage,distress,saving,term,listed,risk,importance:baseline*Math.exp(keep),baseline,opportunity,markdown,discount,trust,net,release,absence,finance:plan.finance,burden,share,shortageCost,replacement}};');
});
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const rows=[];
for(let y=+first;y<=+last;y++){
 const s=deserialize(unpack(read(archive+'/before-'+y+'-164.v8.gz'))),w=s.w;
 assert.deepEqual([s.seed,w.year,w.day,w.exact,w.perHalf],[w.seed,y,164,true,20]);
 for(const t of Object.values(w.teams)){
  if(D.controls42(w,t)||t.insolvent22||!M.canBuy14(w,t.id))continue;
  const before=t.roster.filter(p=>p.available20===w.year).map(p=>p.id);
  D.listForRecovery11(w,t);
  const added=t.roster.filter(p=>p.available20===w.year&&!before.includes(p.id));
  if(!added.length)continue;
  const plan=F.commitment42(w,t);
  const next=plan.rows.find(x=>x.cover);
  for(const p of added){
   const {detail,...quote}=P.terms28(w,t,p);
   assert.deepEqual(quote,reference.terms28(w,t,p));
   rows.push({archive:s.build,seed:w.seed,y,club:t.id,name:t.name,id:p.id,player:p.name,age:p.age,years:p.contract,
    value:Q.value(p),ask:quote.ask,market:quote.market,available:D.releaseRisk42(w,t,p).available,
    level:plan.outlook.field49?.division+1,closing:next.cash,...detail});
  }
 }
}
write(out,JSON.stringify({build,rows}));
