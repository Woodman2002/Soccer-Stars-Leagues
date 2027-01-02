import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [archive,site,out,first='1',last=first]=process.argv.slice(2);
assert.ok(out&&+first>0&&+first<=+last,'ARCHIEF SITE UIT [VAN TOT]');
process.env.SSL_SITE=site;
const {world_finance:F,world_deals:D,world_market:M,world_prices:P}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const rows=[];
for(let y=+first;y<=+last;y++){
 const s=deserialize(unpack(read(archive+'/before-'+y+'-164.v8.gz'))),w=s.w;
 assert.deepEqual([s.seed,w.year,w.day,w.exact,w.perHalf],[w.seed,y,164,true,20]);
 let ads=0,blocked=0;
 for(const t of Object.values(w.teams)){
  if(D.controls42(w,t)||t.insolvent22||!M.canBuy14(w,t.id))continue;
  const before=t.roster.filter(p=>p.available20===w.year).map(p=>p.id),review={};
  D.listForRecovery11(w,t,review);
  const added=t.roster.filter(p=>p.available20===w.year&&!before.includes(p.id));
  if(!added.length)continue;
  const buyer=Object.values(w.teams).find(x=>x!==t&&!x.insolvent22&&x.country===t.country&&!D.linked21(w,x.id,t.id));
  assert.ok(buyer);
  const due=F.dueNow42(w,t)+(t.salaryDue22||0)+(t.playerDue11||0)-t.cash;
  const together=new Map();
  for(const p of added){
   const fee=P.terms28(w,t,p,0,buyer).ask;
   together.set(p.id,{buyer,best:{p,fee,deal:{options20:{}}}});
  }
  for(const p of added){
   const bid=together.get(p.id);
   const one=new Map([[p.id,bid]]);
   const own=D.combinedSale42(w,t,p,one);
   const listed=D.combinedSale42(w,t,p,together);
   const gap=D.releaseRisk42(w,t,p);
   ads++;if(!own)blocked++;
   rows.push({archive:s.build,seed:w.seed,y,club:t.id,name:t.name,id:p.id,player:p.name,available:gap.available,
    value:bid.best.fee,own,listed,shortfall:review.shortfall,urgent:review.urgent,due});
  }
 }
 console.log(y,ads,blocked);
}
write(out,JSON.stringify({build,rows}));
