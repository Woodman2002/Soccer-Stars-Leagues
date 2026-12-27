import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_finance:F,world_deals:D,world_facilities:G,world_licence:V}=await engine();
const old='d864d8d10bafed5e5bbc130a14d47592c15b2fc65ec6c700ca1b3fc0761dfd96';
const site=process.env.SSL_SITE||'dist/site';
const hash=createHash('sha256').update(readFileSync(site+'/world/game-worker.js')).digest('hex');
console.log('motor',hash);
const read=d=>{
 const {w,build,seed}=deserialize(gunzipSync(readFileSync('../Onderzoek-2.44/poging5/sim-23901-20/before-1-'+d+'.v8.gz')));
 assert.equal(build,old);assert.equal(seed,23901);assert.equal(w.year,1);assert.equal(w.day,d);return w;
}
const r=F.round9,over=t=>r((t.playerDue11||0)+(t.salaryDue22||0));
const a=read(18),b=read(19),c=read(20),d=read(21);
const ids=Object.keys(a.teams).filter(id=>over(a.teams[id])>0);
console.log('werkelijke achterstand d18→d21',...[a,b,c,d].map(w=>[w.day,ids.filter(id=>over(w.teams[id])).length,r(ids.reduce((s,id)=>s+over(w.teams[id]),0))]));
F.saleDay9(a);V.distress22(a);
for(const id of ids){
 const t=a.teams[id],daily=b.teams[id];
 if(over(t))continue;
 console.log(t.name,'abo',t.commerce9.money,'betaald',over(t)===0,'toezicht',daily.watch11?.level||0,t.watch11?.level||0,'na betaling',t.cash);
 assert.equal(t.cash,daily.cash);
}
F.saleDay9(c);F.month11(c,6/52);D.payroll21(c,6/52);V.distress22(c);
for(const id of ids){
 const t=c.teams[id],oldTeam=d.teams[id];
 if(!over(t))continue;
 const gap=r(over(t)-t.cash);
 G.considerBuilding(c,t);
 const fee=t.flows.serviceExit44||0;
 console.log(t.name,'tekort',gap,'verkoop',t.lastSale.kind,t.lastSale.price,'toezicht',oldTeam.watch11?.level||0,t.watch11?.level||0,'afkoop',fee,'huur',t.site37.rent42,'rest',over(t),'kas voor en na',oldTeam.cash,t.cash);
 assert.equal(t.lastSale.kind,oldTeam.lastSale.kind);
 assert.equal(t.lastSale.price,oldTeam.lastSale.price);
 assert.equal(t.cash,r(oldTeam.cash-fee));assert.equal(over(t),0);
}
