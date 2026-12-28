// Bewaar een controleerbare basis zonder dagen te spelen of spelers aan te passen.
// SSL_SITE wijst naar de uitgepakte, passende Pages-versie.
import {engine} from '../tests/bundle.mjs';
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const {world_career:C,world_emergency:E,core_players:P}=await engine();
const hash=v=>createHash('sha256').update(v).digest('hex');
const build=hash(readFileSync(join(process.env.SSL_SITE||'dist/site','world/game-worker.js')));
const [dir,...seeds]=process.argv.slice(2);
mkdirSync(dir,{recursive:true});
const save=(name,body)=>writeFileSync(join(dir,name),body,{flag:'wx'});
for(const key of seeds){
 const seed=Number(key);assert(Number.isSafeInteger(seed));
 const start=()=>{const w=C.createWorld(null,seed);w.exact=true;return w};
 const w=start(),raw=JSON.stringify(w);
 assert.equal(hash(raw),hash(JSON.stringify(start())));
 const clubs=Object.values(w.teams).map(t=>{
  const players=t.roster.map(p=>({id:p.id,age:p.age,overall:P.overall(p),weekly:P.wage(p),
   contract:p.contract,registered:E.registered(t,p),available:E.playable(w,t,p)}));
  const ratings=players.map(p=>p.overall).sort((a,b)=>b-a);
  const mean=v=>v.length?v.reduce((s,n)=>s+n,0)/v.length:null;
  return {id:t.id,name:t.name,division:t.division+1,roster:players.length,
    five:mean(ratings.slice(0,5)),all:mean(ratings),bench:mean(ratings.slice(5)),
    age:mean(players.map(p=>p.age)),weekly:players.reduce((s,p)=>s+p.weekly,0),
    available:players.filter(p=>p.available).length,cash:t.cash,players};
 });
 const data={build,seed,year:w.year,day:w.day,games:w.fixtures.filter(f=>f.sc).length,sha256:hash(raw),
   clubs:clubs.length,short:clubs.filter(t=>t.available<5).map(t=>t.name),
   free:w.free.length,top:w.free.map(p=>[p.id,P.overall(p),p.age]).sort((a,b)=>b[1]-a[1]).slice(0,5)};
 console.log(JSON.stringify(data));
 save(seed+'.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
 save(seed+'-basis.json',JSON.stringify({...data,teams:clubs}));
}
