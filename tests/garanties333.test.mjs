import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

const {world_career:C,world_deals:D,core_players:P}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');

// Een gelijk gemiddelde na herladen kan twee verwisselde eigenschappen verbergen.
// Vergelijk met de eigen bron per speler, ook bij minder of meer dan vier reserves.
function employees(w){
 const rows=new Map();
 for(const t of Object.values(w.teams)){
  for(const p of t.roster){
   assert.ok(!rows.has(p.id));
   rows.set(p.id,[t.id,p.name,p.age,p.contract,p.week17,p.exposure42,
     ...['power','aim','mass','stamina'].map(k=>[p[k],P.ability12(p,k)])]);
  }
 }
 return rows;
}
for(const [version,seed] of [['2.46.1',23901],['2.46.1',23903],['actueel',23901]]){
 test('H-T02 · '+version+' / '+seed+' · elke basisspeler en reserve behoudt de vier eigenschappen, aanleg en loon na twee bestandslezingen',async()=>{
  const past=version==='2.46.1';
  const w=past?oudeBeginstand(seed):C.createWorld('c0',seed);
  const before=employees(w);
  assert.equal(Object.keys(w.teams).length,272);
  if(past)assert.equal(before.size,272*9);
  else assert.ok(new Set(Object.values(w.teams).map(t=>t.roster.length)).size>1);
  let file=past?new Blob([readFileSync(new URL('./beginstanden/'+seed+'.json.gz',import.meta.url))]):
    await S.backupFile({format:'ssl-backup-1',w});
  for(let n=0;n<2;n++){
   const backup=await S.readBackupFile(file);
   assert.ok(S.validWorld(backup.w));
   D.init17(backup.w);D.init20(backup.w);
   const after=employees(backup.w);
   assert.equal(after.size,before.size);
   for(const [id,row] of before)assert.deepEqual(after.get(id),row,id);
   if(!n)file=await S.backupFile(backup);
  }
 });
}
