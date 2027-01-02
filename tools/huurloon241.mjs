// Uitvoeren vanuit de gecontroleerde historische checkout met de bijbehorende testlader.
// Geen code uit het aangeleverde HTML-bestand wordt uitgevoerd.
import {readFileSync as file} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {engine}=await import(pathToFileURL(resolve('tests/bundle.mjs')));
const {world_career:C,world_deals:D,core_players:Q}=await engine();
const check='787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d';
const hash=a=>createHash('sha256').update(a).digest('hex');
assert.equal(hash(file(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))),check);
const [dir,arg]=process.argv.slice(2);
const y=Number(arg),next=y+1;
assert(y>=1&&y<=10);
function read(year,what){
 const data=JSON.parse(unpack(file(resolve(dir,'season-'+year+'-'+what+'.json.gz'))));
 assert.equal(data.year,year);
 assert.equal(data.seed,23901);
 if(data.build)assert.equal(data.build,check);
 return data;
}
function state(year){
 if(year===1){
  const w=C.createWorld('c0',23901);
  w.perHalf=20;
  return w;
 }
 const source=year<=3?'voor-'+year+'.v8.gz':'voor-'+(year-1)+'-172.v8.gz';
 const {w,build}=deserialize(unpack(file(resolve(dir,source))));
 assert.equal(build,check);
 assert.equal(w.seed,23901);
 assert.equal(w.perHalf,20);
 if(w.finished)assert.ok(C.newSeason(w));
 assert.equal(w.year,year);
 return w;
}
const entries=read(y,'players').market.filter(a=>a[0]===y&&a[7]==='Huur');
function opening(){
 const w=state(y);
 assert(w.day===0||w.day===14);
 if(!w.day)C.advance(w,{until:13,stop:false});
 C.advance(w,{until:26,stop:false});
 assert.equal(w.day,27);
 const window=read(y,'after-window').clubs;
 const signed=new Map();
 for(const t of Object.values(w.teams)){
  const contract=x=>[x.id,x.owner,x.weekly];
  // Day 27 has not yet been played. New wages for an owned player
  // negotiated on day 27 are not the wages during an existing loan.
  const roster=window[t.id].roster.filter(x=>x.owner);
  assert.deepEqual(t.roster.filter(p=>p.loan).map(p=>[p.id,p.loan.owner,Q.wage(p)]).sort(),roster.map(contract).sort(),t.id);
  for(const p of t.roster)if(p.loan){
   const {owner,share,fee,start,option}=p.loan;
   assert(!signed.has(p.id));
   signed.set(p.id,{from:owner,to:t.id,share,fee,start,option,weekly:Q.wage(p),since:D.portion11(w,start)});
  }
 }
 assert.equal(signed.size,entries.length);
 return signed;
}
const signed=opening();
const closing=state(next);
const people=new Map([...Object.values(closing.teams).flatMap(t=>t.roster),...closing.free].map(p=>[p.id,p]));
const rows=[];
for(const [,day,id,name,from,to,fee] of entries){
 const p=people.get(id);
 const a=signed.get(id);
 assert.deepEqual([a.from,a.to,a.fee,a.start],[from,to,fee,day]);
 const event=p?.life20?.events?.find(e=>e[0]===y&&e[6]&&['Terug na huur','Koopoptie'].includes(e[2])&&(e[5]===to||e[3]===to));
 const usage=p?.usage14?.rows?.find(r=>r[0]===y&&r[1]===to&&r[2]==='*');
 const end=event?.[1];
 const through=end==null?null:D.portion11({...closing,year:y},end);
 rows.push({id,...a,end,through,assessment:event?.[6],usage:usage?.slice(3,10)});
}
console.log(JSON.stringify({version:check,y,rows}));
