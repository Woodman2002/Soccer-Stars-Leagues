// Replay only the partner decisions. Each new date uses the latest
// historical snapshot, with no transfer or player development feedback.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const root=process.argv[2],save=process.argv[3];
assert.ok(root,'Geef de map sim-23901-20 van proef 257.');
if(save)mkdirSync(save,{recursive:true});
const hash=x=>createHash('sha256').update(x).digest('hex');
const source=createHash('sha256');
const {world_market:{partners49:B},world_deals:D,world_recruitment:R,world_loans:L}=await engine();
const worker=hash(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const dates=[0,17,27,164,172];
const economic=w=>hash(JSON.stringify(Object.values(w.teams).map(t=>[t.id,t.cash,t.trades28,t.loanLinks27,t.scouts42,
 t.roster.map(p=>[p.id,p.contract,p.week17,p.loan,p.fit])])));
const read=(year,day)=>{
 const data=readFileSync(root+'/before-'+year+'-'+day+'.v8.gz');
 source.update(data);
 const {w}=deserialize(gunzipSync(data));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,day]);
 assert.ok(w.unemployed20&&!w.owner21?.active&&!w.finished&&!w.custom);
 return w;
};
const rows=[];
let saved;
for(let year=1;year<=10;year++){
 const row={year,offers:0,deals:0,renew:0,continued:0,declined:0,expired:0,ended:0,restart:0,active:0,clubs:0,
  max:0,local:0,international:0,sameTier:0,tips:0,unique:0,unfiltered:0,alreadyKnown:0,bytes:0};
 for(const [i,day] of dates.entries()){
  const w=read(year,day);
  if(saved)w.partners49=saved;
  const before=economic(w);
  if(!day)for(const e of w.estates22||[])if(e.year===year-1&&e.restarted43===year){
   for(const [key,x] of Object.entries(saved?.pairs||{}))if(x.start&&key.split('/').includes(e.id))row.restart++;
   B.remove(w,e.id);
  }
  if(!day&&save)writeFileSync(save+'/'+year+'.json',JSON.stringify(w.partners49??{pairs:{}}));
  for(;w.day<(dates[i+1]??173);w.day++){
   const old=structuredClone(w.partners49?.pairs||{});
   assert.deepEqual(B.day(w),[]);
   const pairs=w.partners49.pairs;
   for(const [key,x] of Object.entries(pairs)){
    const prior=old[key];
    if(x.invite&&!prior?.invite)row[x.start?'renew':'offers']++;
    if(x.start&&!prior?.start)row.deals++;
    if(x.start&&prior?.start&&x.until>prior.until)row.continued++;
   }
   for(const [key,x] of Object.entries(old)){
    const next=pairs[key];
    if(x.invite&&!next?.invite&&next?.closed!=null)row.declined++;
    if(x.start&&!next?.start)row[x.until<w.year?'expired':'ended']++;
   }
   assert.ok(B.valid(w));
   if(w.day===17){
    // Upper bound at this instant. No scout is sent, no discussion starts.
    const offers=D.loanSearch42(w).offers,long=offers.filter(x=>x.p.contract>1),names=new Set();
    for(const buyer of Object.values(w.teams)){
     const pool=L.supportedOnly49(w,buyer)?long:offers;
     const x=B.tip(w,buyer,pool);
     // Counterfactual contact only. Restore recognition before checking
     // the nomination, without changing any player or club information.
     const known=R.known42;
     let unrestricted;
     try{R.known42=()=>false;unrestricted=B.tip(w,buyer,pool)}
     finally{R.known42=known}
     if(unrestricted){
      row.unfiltered++;
      if(known(w,buyer,unrestricted.p,unrestricted.t))row.alreadyKnown++;
     }
     if(!x)continue;
     assert.ok(offers.includes(x)&&x.p.age<=22&&x.t!==buyer);
     assert.ok(unrestricted&&!known(w,buyer,x.p,x.t));
     row.tips++;names.add(x.p.id);
    }
    row.unique=names.size;
   }
  }
  assert.equal(economic(w),before);
  saved=w.partners49;
  if(day!==172)continue;
  const count=new Map();
  for(const [key,x] of Object.entries(saved.pairs)){
   if(!x.start)continue;
   const [a,b]=key.split('/').map(id=>w.teams[id]);
   row.active++;
   row[a.country===b.country?'local':'international']++;
   if(a.division===b.division)row.sameTier++;
   for(const t of [a,b])count.set(t.id,(count.get(t.id)||0)+1);
  }
  row.clubs=count.size;
  row.max=Math.max(0,...count.values());
  row.bytes=Buffer.byteLength(JSON.stringify(saved));
 }
 assert.equal(row.active,(rows.at(-1)?.active||0)+row.deals-row.expired-row.ended-row.restart);
 assert.equal(row.deals+row.continued+row.declined,row.offers+row.renew);
 rows.push(row);
 console.error(year,row.active,row.clubs);
}
console.log(JSON.stringify({worker,source:source.digest('hex'),dates,rows},null,2));
