// Lees alleen vertrouwde herstelstanden. De controle werkt volledig in geheugen.
// node --expose-gc tools/landen257.mjs MAP_257 MAP_121
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const builds=[
 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',
 '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
];
const site=process.env.SSL_SITE||'dist/site';
const hash=f=>createHash('sha256').update(file(join(site,'world',f))).digest('hex');
const {world_career:C,world_market:M,world_finance:F,world_competitions:K,core_players:Q}=await engine();
const check={worker:hash('game-worker.js'),round:hash('game-round.js')};
const clubs=w=>Object.values(w.teams);
const key=t=>[t.name,t.country,t.division,t.prestige,t.cash,t.roster.map(p=>[p.id,p.age,Q.overall(p),Q.wage(p),p.contract])];
const rounded=x=>+x.toFixed(5);
function run(dir,i){
 const read=(name,year,day)=>{
  const raw=file(join(dir,name));
  const x=deserialize(name.endsWith('.gz')?unpack(raw):raw);
  assert.deepEqual([x.build,x.half,x.seed,x.w.year,x.w.day],[builds[i],20,23901,year,day]);
  assert.ok(x.w.exact&&x.w.unemployed20&&!x.w.owner21?.active&&!x.w.coach&&!x.w.custom);
  return x.w;
 };
 const start=read('before-1-0.v8.gz',1,0);
 const fresh=C.createWorld(null,23901);
 const different=clubs(start).filter(t=>!fresh.teams[t.id]||JSON.stringify(key(t))!==JSON.stringify(key(fresh.teams[t.id])));
 if(!i){
  assert.deepEqual(different.map(t=>t.id),[]);
  assert.deepEqual(start.strength,fresh.strength);
 }
 const series={startDifferent:different.map(t=>t.id),opening:[]};
 function measure(w,played){
  const fixed=F.tvTable44({...w,strength:start.strength}),now=F.tvTable44(w);
  const none=F.tvTable44({...w,tv44:null});
  const table=K.ranking(w);
  if(w.year>1)assert.deepEqual(table.map(r=>[r.country,r.points]),w.history[0].countries44.map(r=>r.slice(0,2)));
  const values=table.map(({country:c,points})=>{
   const rates=a=>Math.round(a.find(r=>r.country===c).amount*1000);
   return [c,points,rates(now),rates(fixed),rates(none),w.strength[c].map(rounded),played?.[c]??[]];
  });
  series.opening.push(values);
 }
 measure(start);
 function year(y){
  const before=read('before-'+y+'-172.v8.gz',y,172);
  const end=read(y===10?'after-10.v8':'before-'+(y+1)+'-0.v8.gz',y+1,0);
  const records=end.history[0].clubs;
  const played=Object.fromEntries(Object.keys(before.strength).map(c=>[c,[[],[],[],[],[]]]));
  for(const t of clubs(before)){
   const r=before.globe20.clubs[t.id],d=records[t.id]?.division;
   if(d==null||!r?.minutes42)continue;
   played[t.country][d].push(r.quality42/r.minutes42);
  }
  for(const [country,levels] of Object.entries(played)){
   levels.forEach((xs,d)=>{
    const prior=before.strength[country][d],value=xs.length?xs.reduce((a,b)=>a+b)/xs.length:null;
    const updated=value==null?prior:prior+(value-prior)*(d===4?.025:.065);
    assert.ok(Math.abs(end.strength[country][d]-updated)<1e-8,[country,y,d,prior,updated,end.strength[country][d]]);
    levels[d]=[xs.length,value==null?null:rounded(value)];
   });
  }
  M.updateLeagues(before,records);
  assert.deepEqual(before.strength,end.strength);
  measure(end,played);
  if(y===10){
   series.exits=end.estates22.map(r=>[r.year,r.id,r.day,r.restarted43]);
   series.missed=end.history.flatMap(h=>[
    ...Object.keys(h.unrankedMoney22||{}),...Object.keys(h.clubs).filter(k=>h.clubs[k].unregistered49)
   ].map(id=>[h.year,id]));
  }
 }
 for(let y=1;y<=10;y++){year(y);global.gc?.()}
 return series;
}
assert.equal(process.argv.length,4,'Geef de twee mappen met de simulaties op.');
for(const [i,dir] of process.argv.slice(2).entries())check[i?'121':'257']=run(dir,i);
console.log(JSON.stringify(check));
