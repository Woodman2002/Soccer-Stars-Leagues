// Compare the trusted original worker and the current worker using one seed.
// Swap only opening balances before generating the previous employers.
// No persistent save, offer or career is edited.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {voorKasduur49} from '../tests/startkas49.mjs';
const seed=Number(process.argv[2]||23901);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const {world_career:C,world_finance:F}=await engine();
const cash=w=>Object.values(w.teams).map(t=>[t.id,Math.round(t.cash*1000)]);
const contracts=w=>Object.values(w.teams).flatMap(t=>t.roster.map(({openingElapsed49,...p})=>[t.id,p]));
const take=w=>({cash:digest(JSON.stringify(cash(w))),contracts:digest(JSON.stringify(contracts(w))),
 free:digest(JSON.stringify(w.free)),count:w.free.length});
const now=C.createWorld(null,seed);
if(process.argv.includes('--historisch')){
 console.log(JSON.stringify({build,seed,historical:take(now)}));
}else{
 const prior=voorKasduur49(C,F,null,seed);
 const calc=F.openingAccounts42;
 const swap=(source,legacy)=>{
  try{
   F.openingAccounts42=(w,prices)=>{
    const original=calc(w,prices);
    for(const [t,account] of original)account.cash=source.teams[t.id].cash;
    return original;
   };
   return legacy?voorKasduur49(C,F,null,seed):C.createWorld(null,seed);
  }finally{F.openingAccounts42=calc}
 };
 const restored=swap(prior,false),updated=swap(now,true);
 assert.deepEqual(contracts(now),contracts(prior));
 assert.deepEqual(take(restored),take(prior));
 assert.deepEqual(take(updated),take(now));
 assert.deepEqual(restored.free,prior.free);
 assert.deepEqual(updated.free,now.free);
 const affected=cash(now).filter(([id,c])=>c!==Math.round(prior.teams[id].cash*1000)).length;
 const changes=[];
 for(const id of new Set([...now.free,...prior.free].map(p=>p.id))){
  const old=prior.free.find(p=>p.id===id),p=now.free.find(p=>p.id===id);
  if(JSON.stringify(old)===JSON.stringify(p))continue;
  const club=(p||old).prior20.club;
  const side=w=>({club:w.teams[club].name,cash:Math.round(w.teams[club].cash*1000),contract:w.free.find(p=>p.id===id)?.prior20});
  changes.push({id,name:(p||old).name,club,previous:side(prior),current:side(now)});
 }
 console.log(JSON.stringify({build,seed,previous:take(prior),current:take(now),affected,changes}));
}
