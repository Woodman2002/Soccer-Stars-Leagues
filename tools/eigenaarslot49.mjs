// Uitgangspunt is de echte ochtend van S1 dag 172, vlak vóór het einde.
// node tools/eigenaarslot49.mjs METING/before-1-172.v8.gz [uitvoermap]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gzipSync,gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_finance:F,world_jobs:J,world_facilities:G,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','world/lineups.js');
const [file='dist/sim-23901-20/before-1-172.v8.gz',folder='dist/eigenaarslot49']=process.argv.slice(2);
const source=readFileSync(file);
mkdirSync(folder,{recursive:true});
const sha=value=>createHash('sha256').update(value).digest('hex');
const site=process.env.SSL_SITE||'dist/site';
const worker=sha(readFileSync(join(site,'world/game-worker.js')));
const fixtures=[];
const sport=w=>JSON.stringify([w.pyramid,w.winners,w.fixtures.map(f=>[f.id,f.h,f.a,f.sc,f.winner])]);
for(const [kind,id] of [['eigenaar','c6'],['dubbel','c95']]){
 const {w,build}=deserialize(gunzipSync(source)),t=w.teams[id],prior=w.club;
 assert.deepEqual([w.seed,w.year,w.day,w.finished,!!w.unemployed20],[23901,1,172,false,true]);
 assert.notEqual(prior,id);
 assert.ok(w.fixtures.length&&w.fixtures.every(f=>f.sc));
 assert.ok(!w.owner21?.active&&!w.jobOffer?.signed);
 assert.ok(S.validWorld(w));
 const played=sport(w);
 // Alleen het benodigde privévermogen toevoegen. De verkoper ontvangt de koopsom.
 const before=t.cash,price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband',prior);
 const reply=D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id,reply);
 assert.equal(w.owner21.portfolio[id].pct,51);
 assert.equal(t.cash,before);
 if(kind==='dubbel'){
  const offer=D.ownerSelf21(w,t,true);
  assert.ok(offer?.proposal,String(offer));
  const result=D.ownerSelf21(w,t);
  assert.equal(w.private21.contract.club,id,result);
  assert.equal(t.boss20.id,'me');
  assert.equal(w.club,id);
 }else assert.equal(w.club,prior);
 H.sync(w);
 C.advance(w,{until:w.day,stop:false});
 assert.ok(w.finished&&G.closingOwner44(w,t));
 assert.equal(sport(w),played);
 assert.notEqual(t.ledger?.year,w.year);
 assert.ok(Number.isFinite(t.opening)&&Number.isFinite(t.cash));
 const rank=w.pyramid[t.country][t.division].indexOf(id)+1;
 const forecast=F.budgetForecast(w,t).prudent29;
 const trainer=kind==='dubbel';
 assert.equal(D.ownerOnly21(w),!trainer);
 assert.equal(J.closingChoice49(w).canQuit,trainer);
 assert.equal(forecast<0,trainer);
 assert.ok(rank>0);
 if(!trainer)assert.deepEqual([t.division,rank],[0,1]);
 assert.ok(S.validWorld(w));
 const packed=gzipSync(JSON.stringify({format:'ssl-backup-1',w}),{level:1});
 writeFileSync(join(folder,kind+'.json.gz'),packed);
 const data={kind,id,prior,name:t.name,rank,year:w.year,price,trainer,forecast,
  cash:Math.round(t.cash*1000),delta:Math.round((t.cash-t.opening)*1000),
  worker,build,source:sha(source),backup:sha(packed)};
 console.log(data);
 fixtures.push(data);
}
writeFileSync(join(folder,'slot.json'),JSON.stringify(fixtures));
