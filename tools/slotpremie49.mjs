// Meet één echte jaarafrekening. Wijzig geen positie, loon of overeenkomst.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const digest=data=>createHash('sha256').update(data).digest('hex');
const src=process.argv[2],year=Number(process.argv[3]||1);
const raw=file(src+'/before-'+year+'-172.v8.gz');
const {build,w}=deserialize(gunzipSync(raw));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
assert.equal(w.year,year);
assert.equal(w.day,172);
const worker=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
if(!w.finished)C.advance(w,{until:w.day,stop:false});
assert.ok(w.finished);
const paid=new Map(),euro=x=>Math.round((x||0)*1000);
const observe=D.movement11;
D.movement11=function(world,t,position,added){
 assert.equal(world,w);
 assert.ok(!paid.has(t.id));
 const data={id:t.id,name:t.name,opening:euro(t.flows?.bonus),title:0,europe:0,promotion:0,players:[]};
 const winners=position.place===1&&position.division<4;
 const promotion=position.division>t.division;
 const europe=w.nextEntries41.flat().includes(t.id);
 for(const p of t.roster){
  if(!p.terms20||added?.has(p.id))continue;
  const title=winners?euro(p.terms20.title28):0;
  const international=europe?euro(p.terms20.europe28):0;
  const move=promotion?euro(p.terms20.promotion):0;
  if(!title&&!international&&!move)continue;
  data.title+=title;data.europe+=international;data.promotion+=move;
  data.players.push([p.id,p.name,title,international,move]);
 }
 paid.set(t.id,data);
 const result=observe.apply(this,arguments);
 assert.equal(euro(t.flows?.bonus),data.opening-data.promotion,t.name);
 return result;
};
try{assert.ok(C.newSeason(w))}finally{D.movement11=observe}
assert.equal(w.year,year+1);
const extract=()=>[...paid.values()].map(data=>{
 const t=w.teams[data.id],ledger=t.ledger;
 assert.equal(ledger.year,year,data.name);
 assert.equal(euro(ledger.bonus),data.opening-data.title-data.promotion-data.europe,data.name);
 return [t.cash,ledger.closing,ledger.bonus];
});
const after=extract();
assert.equal(C.newSeason(w),false);assert.deepEqual(extract(),after);
const details=[...paid.values()].filter(x=>x.players.length),total=k=>details.reduce((s,x)=>s+x[k],0);
const count=i=>details.reduce((n,x)=>n+x.players.filter(a=>a[i]>0).length,0);
const amount={title:total('title'),europe:total('europe'),promotion:total('promotion')};
const contracts={title:count(2),europe:count(3),promotion:count(4)};
assert.ok(paid.size>0);
console.log(JSON.stringify({build,worker,input:digest(raw),year,checked:paid.size,clubs:details.length,contracts,amount,details},null,2));
