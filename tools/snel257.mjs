// Herhaal alleen de echte beslisdagen. De nieuwe versie krijgt uitsluitend een
// kopie van het tijdstip direct voor de keuze, zonder herverdeling van spelers.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
const [src,year]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const now=await engine();
const newBuild=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
process.env.SSL_SITE=src+'/../site';
const old=await engine();
const {world_career:C,world_market:M,world_deals:D}=old;
assert([9,10].includes(+year));
const [id,start,end]=+year===9?['p11538s6-3',0,1]:['p1d7aauc-0',164,164];
const input=file(src+'/before-'+year+'-'+start+'.v8.gz');
const {build,w}=deserialize(unpack(input));
assert.equal(build,'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f');
assert.equal(build,digest(file(process.env.SSL_SITE+'/world/game-worker.js')));
assert.deepEqual([w.seed,w.year,w.day,w.perHalf],[23901,+year,start,20]);
const log=[];
function compare(rows){
 const bytes=serialize({w,rows});
 for(const [motor,api] of [['257',old],['vergelijking',now]]){
  const {world_market:market,world_deals:deals,world_recruitment:recruit,core_players:players}=api;
  const {w:v,rows:checks}=deserialize(bytes);
  const review=checks.map(o=>{
   const t=v.teams[o.buyer],s=v.teams[o.owner],p=market.registeredPlayer(v,o.owner,o.id),x=o.deal;
   const report=recruit.report9(v,t,p);
   const answer=deals.negotiate20(v,t,p,deals.proposal(v,t,p,s,x.years,x.role,'standalone'),{...x.options20,sign28:x.fee});
   const valid=market.tender28(v,o);
   const tooLow=market.tender28(v,{...o,deal:{...x,weekly:.001}});
   assert(!tooLow);
   if(motor==='257')assert(valid&&answer.willing&&answer.minimum<=x.weekly);
   return {id:t.id,club:t.name,vorige:o.owner,schatting:players.overall(report),kennis:report.confidence,
    week:x.weekly,jaren:x.years,rol:x.role,teken:x.fee,som:o.fee,afkoop:x.options20?.buyout,
    persoonlijk:!!answer?.willing&&x.weekly>=answer.minimum,eenEuroBuitenBereik:!!answer?.willing&&answer.minimum>.001,
    geldig:!!valid,eenEuro:!!tooLow,voorkeur:valid?.score};
  });
  const selected=checks.length>1?market.live28(v,market.registeredPlayer(v,'free',id)):null;
  log.push({motor,dag:w.day,review,keuze:selected?.buyer.id});
 }
}
const live=M.live28,hold=M.hold28,sign=D.sign17;
M.live28=function(x,p,exclude){
 if(x===w&&p.id===id&&!exclude&&w.day===1&&!log.length){
  const rows=w.tenders28.filter(o=>o.id===id);
  if(rows.length===3&&rows.some(r=>r.buyer==='c126'&&r.deal.weekly===3.5))compare(rows);
 }
 return live.call(this,x,p,exclude);
};
M.hold28=function(x,t,b,...args){
 if(x===w&&b.p.id===id&&x.day===164){
  compare([{owner:b.seller.id,id,buyer:t.id,year:w.year,due:w.day,until:w.day,fee:b.fee,deal:b.deal,sellOn:b.sellOn}]);
 }
 return hold.call(this,x,t,b,...args);
};
D.sign17=function(p,t,x,d,...args){
 if(x===w&&p.id===id){
  assert(d.willing&&d.weekly>=d.minimum);
  log.push({motor:'ondertekend',dag:w.day,speler:p.name,club:t.id,week:d.weekly,jaren:d.years,rol:d.role,teken:d.fee,
   kas:t.cash,afkoop:d.options20?.buyout,instemming:!!d.willing});
 }
 return sign.call(this,p,t,x,d,...args);
};
const n=w.globe20.transfers.length;
C.advance(w,{until:end,stop:false});
assert.equal(w.day,end+1);
const sales=w.globe20.transfers.slice(0,w.globe20.transfers.length-n).filter(a=>a[2]===id);
assert.equal(sales.length,1);
assert.deepEqual(sales[0].slice(4,7),+year===9?['free','c126',0]:['c202','c90',69]);
assert.equal(log.length,3,JSON.stringify(log));
console.log(JSON.stringify({id,jaar:+year,bron:digest(input),build,newBuild,sales,log}));
