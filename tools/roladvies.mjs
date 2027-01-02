// Meet de aanbeveling op dezelfde ochtend per contract. Formele afspraken
// veranderen hierdoor niet. Twee workers lezen onafhankelijk één bewaarde stand.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [before,after,dir,...seasons]=process.argv.slice(2);
const engines=[];
for(const site of [before,after]){
 process.env.SSL_SITE=site;
 console.log(site,createHash('sha256').update(file(site+'/world/game-worker.js')).digest('hex'));
 engines.push(await engine());
}
const [{world_emergency:E,world_deals:D}]=engines;
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const amount=xs=>Math.round(sum(xs)*90*100)/100;
function stats(demand){
 return {clubs:demand.length,average:Math.round(sum(demand)/demand.length*100)/100,
  over:demand.filter(x=>x>450).length,over500:demand.filter(x=>x>500).length,peak:Math.max(...demand)};
}
for(const season of seasons){
 if(season.startsWith('start:')){
  const seed=Number(season.split(':')[1]);
  const initial=engines[0].world_career.createWorld(null,seed);
  for(const [i,{world_career:C}] of engines.entries()){
   const w=structuredClone(initial);
   C.advance(w,{until:1,stop:false});
   assert.equal(w.day,2);
   const groups=Object.values(w.teams);
   const active=groups.map(t=>t.roster.filter(x=>E.playable(w,t,x)));
   const signed=active.flat().filter(p=>p.role42?.year===1&&p.role42.day<2);
   const roles=Array(8).fill(0);
   for(const p of signed)roles[p.mood17.role]++;
   console.log(JSON.stringify({site:[before,after][i],seed,day:w.day,clubs:groups.length,
    players:active.flat().length,contracts:signed.length,roles,
    weekly:Math.round(1000*sum(signed.map(p=>p.week17))),
    pressure:stats(active.map(group=>amount(group.map(x=>D.target17[x.mood17.role]))))}));
  }
  continue;
 }
 const {w}=deserialize(unpack(file(dir+'/before-'+season+'-17.v8.gz')));
 assert.equal(w.day,17);assert.equal(w.year,+season);
 const committed=[],forecast=[[],[]],moved=[],roles=[Array(8).fill(0),Array(8).fill(0)];
 let games=0,zero=0;
 for(const t of Object.values(w.teams)){
  const players=t.roster.filter(x=>E.playable(w,t,x));
  const held=amount(players.map(x=>D.target17[x.mood17.role]));
  const offers=[[],[]];committed.push(held);
  for(const p of players){
   const paths=engines.map(({world_recruitment:R})=>R.minutes42(w,t,p,undefined,'now'));
   assert.equal(paths[0].minutes,paths[1].minutes);
   assert.equal(paths[0].share,paths[1].share);
   assert.equal(paths[0].games,paths[1].games);
   if(!paths[0].games)zero++;
   for(const [i,plan] of paths.entries()){
    roles[i][plan.role]++;
    offers[i].push(D.target17[plan.role]);
   }
   games+=paths[0].games;
  }
  offers.forEach((xs,i)=>forecast[i].push(amount(xs)));
  moved.push([t.name,held,...offers.map(amount)]);
 }
 console.log(JSON.stringify({season,games,zero,committed:stats(committed),forecast:forecast.map(stats),roles,
  highest:moved.sort((a,b)=>b[1]-a[1]).slice(0,5)}));
}
