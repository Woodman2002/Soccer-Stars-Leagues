import {engine} from '../tests/bundle.mjs';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [simulation,oldSite]=process.argv.slice(2);
const worker=site=>createHash('sha256').update(file(site+'/world/game-worker.js')).digest('hex');
const currentSite=process.env.SSL_SITE||'dist/site';
const current=await engine();
process.env.SSL_SITE=oldSite;
const old=await engine();
const {w,build}=deserialize(gunzipSync(file(simulation+'/before-6-0.v8.gz')));
assert.equal(build,worker(oldSite));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
const {world_career:C,world_deals:D,world_market:M}=old;
const pId='pg77dp5-15';
const source=w.expiring42?.find(x=>x.id===pId&&x.to==='c2');
const tests=[];
const start=w.globe20.transfers.length;
console.error('Verzoek',source);
function check(api,world,o){
 const {world_market:market,world_deals:deals,world_recruitment:recruit,core_players:players}=api;
 const t=world.teams[o.buyer],s=world.teams[o.owner],p=market.registeredPlayer(world,o.owner,o.id),x=o.deal;
 const report=recruit.report9(world,t,p);
 const terms=deals.negotiate20(world,t,p,deals.proposal(world,t,p,s,x.years,x.role,'standalone'),{...x.options20,sign28:x.fee});
 const live=!!market.tender28(world,o);
 const low=!!market.tender28(world,{...o,deal:{...x,weekly:.001}});
 return {dag:world.day,club:t.name,schatting:players.overall(report),kennis:report.confidence,akkoord:!!terms?.willing&&x.weekly>=terms.minimum,geldig:live,ondergrens_boven_euro:terms?.minimum>.001,een_euro:low};
}
const hold=M.hold28;
M.hold28=function(x,t,b,...args){
 if(w===x&&b.p.id===pId){
  const row={owner:b.seller?.id||'free',id:pId,buyer:t.id,year:w.year,due:w.day,until:w.day,fee:b.fee,deal:b.deal,sellOn:b.sellOn};
  const item={dag:w.day,club:t.id,loon:b.deal.weekly,teken:b.deal.fee,som:b.fee};
  const state=serialize({x,row});
  for(const [name,api] of [['oud',old],['nu',current]]){
   const fresh=deserialize(state);
   item[name]=check(api,fresh.x,fresh.row);
  }
  tests.push(item);
  console.error('Controle',item);
 }
 return hold.call(this,x,t,b,...args);
};
while(w.day<=3){
 const day=w.day;
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 console.error('Dag',day,'afgerond');
}
const tx=w.globe20.transfers.slice(0,w.globe20.transfers.length-start).filter(x=>x[2]===pId).reverse();
console.log(JSON.stringify({bron:build,nu:worker(currentSite),jaar:w.year,aanvraag:source,tests,transfers:tx},null,2));
