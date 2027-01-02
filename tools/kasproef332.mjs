// Herhaal alleen de eerste twee ochtenden en controleer de waarnemer
// afzonderlijk van het spel. Alleen voor eigen vertrouwde V8-metingen.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {kasmeting332} from './kasmeting332.mjs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {serialize,deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
const path=process.argv[2],site=process.env.SSL_SITE||'dist/site';
const input=file(path);
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=w=>hash(JSON.stringify(w));
const start=()=>deserialize(gunzipSync(input));
const {source}=start();
assert.equal(hash(file(site+'/world/game-worker.js')),source.build);
assert.equal(hash(file(site+'/world/game-round.js')),source.round);
assert.equal(hash(file(site+'/ui/game.js')),source.ui);
assert.equal(source.node,process.versions.node);
assert.equal(source.seed,23901);
assert(!source.ingreep);

async function prepare(s,on){
 const {world_career:C,world_deals:deals,world_finance:finance,world_loans:loans,world_licence:licence}=await engine();
 const {w,source}=s;
 const q=on?kasmeting332(w,{deals,finance,loans,licence},'.',source,s.own):null;
 if(!w.day){q?.opening();q?.opening()}
 const step=async until=>{
  q?.day();
  await C.advanceInBatches(w,{until,stop:false},async()=>{throw Error('Onverwacht duel.')},()=>{q?.day();q?.day()});
  return {w,source,own:q?.state};
 };
 return {deals,w,q,step};
}
const days=[];
for(const route of ['zonder','met','hervat']){
 let {step}=await prepare(start(),route!=='zonder');
 for(const d of [0,1]){
  const y=await step(d);
  assert.equal(y.w.day,d+1);
  const x={world:digest(y.w),state:y.own&&digest(y.own)};
  if(route==='zonder')days.push(x);
  else{
   assert.equal(x.world,days[d].world);
   if(route==='met')Object.assign(days[d],{state:x.state,opeisbaar:y.own.invoices.filter(b=>b.due).length,
    facturen:y.own.invoices.length,nieuw:y.own.issued.length,posten:y.own.events.length,mutaties:y.own.daily.length,
    bytes:gzipSync(JSON.stringify(y.own)).length});
   else assert.equal(x.state,days[d].state);
  }
  if(d===0&&route==='hervat')({step}=await prepare(deserialize(serialize(y)),true));
 }
}
// Afzonderlijke rekenproef. Identieke bedragen voor dezelfde naam en
// op dezelfde dag blijven afzonderlijke nota's en afzonderlijke posten.
let original;
for(const check of [false,true]){
 const {w,q,deals}=await prepare(start(),check);
 const buyer=w.teams.c1,seller=w.teams.c2,p=seller.roster[0],n=w.globe20.bills.length;
 for(let i=0;i<2;i++)deals.spread20(w,buyer,seller,p,603,{split:true,extra:11});
 if(!check){original=digest(w);continue}
 assert.equal(original,digest(w));
 const {events,issued}=deserialize(serialize(q.state));
 assert.deepEqual(issued.map(x=>[x.day,x.player,x.bill.amount,x.first,x.after]),[[0,p.id,301,0,2],[0,p.id,11,0,2],[0,p.id,301,2,4],[0,p.id,11,2,4]]);
 assert.deepEqual(events.map(x=>x[3]),[301,-301,301,-301]);
 assert.deepEqual(issued.map(x=>x.bill),w.globe20.bills.slice(n));
}
assert.equal(hash(file(path)),hash(input));
console.log(JSON.stringify({bron:hash(input),build:source.build,jaar:start().w.year,days,dubbele_facturen:4},null,2));
