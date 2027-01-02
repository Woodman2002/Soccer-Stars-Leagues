// Reproduceer één echte jaarovergang op een kopie. De leeshaak in de
// tijdelijke testmodule verandert geen loting, geen leeftijd en geen keuze.
// SSL_SITE=dist/site node tools/oproepkeuzes49.mjs dist/sim-23901-20 1 RSA NCL
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir=process.argv[2]||'dist/sim-23901-20',year=Number(process.argv[3]||1);
const countries=process.argv.slice(4);
const {w,build}=deserialize(unpack(file(join(dir,'before-'+year+'-172-close.v8.gz'))));
assert.equal(w.year,year);
const saved=deserialize(file(join(dir,'after-'+year+'.v8'))).w;
const worker='world/game-worker.js';
assert.equal(createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site',worker))).digest('hex'),build,
 'De spelmotor moet overeenkomen met die van de waarneming. Geef SSL_SITE mee.');
const {world_career:C,world_deals:D,world_international:I,core_players:P}=await engine(worker,null,
 code=>code.replace('function stop12(', 'globalThis.observeRetirement49=retirement42; function stop12('));
assert.equal(typeof globalThis.observeRetirement49,'function');
const employer=p=>p.mood17?.club||null;
const summary=w=>[...I.registered42(w).values()].map(p=>[p.id,p.nat,I.nation49(p),p.age,P.overall(p),p.fit,p.contract,employer(p)]);
const initial=structuredClone(I.registered42(w));
const old=D.stop12;
const decisions=new Map();
D.stop12=(...args)=>{
 const [v,s,p,,continued=(p.contract||0)>0]=args;
 const result=old(...args);
 if(result){
  const r=globalThis.observeRetirement49(v,p,continued);
  decisions.set(p.id,{club:s?.id,age:p.age,fit:p.fit,contract:p.contract,continued,rating:P.overall(p),
   roll:r.roll,chance:-Math.expm1(-r.leaving),retired:r.stop});
 }
 return result;
};
try{assert.ok(C.newSeason(w))}
finally{D.stop12=old;delete globalThis.observeRetirement49}
assert.deepEqual(summary(w),summary(saved));
const after=I.registered42(saved);
const player=p=>({id:p.id,name:p.name,age:p.age,club:employer(p),rating:P.overall(p),nationality:p.nat,team:I.nation49(p),
 training:p.school29?.[0]||null,second:p.dual49?.also||null,caps:p.life20?.caps||0});
for(const code of countries.length?countries:['RSA','NCL']){
 const from=[...initial.values()].filter(p=>I.nation49(p)===code);
 const to=[...after.values()].filter(p=>I.nation49(p)===code);
 const departed=from.filter(p=>!to.some(q=>q.id===p.id)).map(p=>{
  const last=saved.globe20.retired.find(x=>x[0]===p.id);
  return {...player(p),decision:decisions.get(p.id),reason:last&&JSON.parse(last[9]).events.at(-1),changed:after.has(p.id)};
 });
 const joined=to.filter(p=>!from.some(q=>q.id===p.id)).map(player);
 const moved=to.filter(p=>initial.has(p.id)&&employer(p)!==employer(initial.get(p.id))).map(p=>({
   before:player(initial.get(p.id)),after:player(p),steps:p.life20.events.filter(e=>e[0]===year&&e[2]==='Voorcontract'||e[0]===year+1)
 }));
 console.log(JSON.stringify({year,build,code,initial:from.length,remaining:to.length,departed,joined,moved}));
}
