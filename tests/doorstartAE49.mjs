// H-022. Run with the manifest and worker of the ZIP under test.
import assert from 'node:assert/strict';
import {writeFileSync as write,readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
const ids=['c233','c235','c234'];
const {world_career:C,world_market:M,world_deals:D,world_licence:V,world_competitions:K}=await engine();
const [action,path]=process.argv.slice(2);
if(action==='maken'){
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
 // Controlled failure on three genuine clubs. Use the actual liquidation,
 // booking, intake and change of season. No claim about historical results.
 const w=C.createWorld('c0',23901);
 assert.ok(S.validWorld(w));
 for(const id of ids)w.teams[id].cash=-1e7;
 w.day=21;V.distress22(w);w.day=35;V.distress22(w);
 for(const id of ids)assert.ok(w.teams[id].insolvent22);
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 assert.ok(S.validWorld(w));
 const f=await S.backupFile({format:'ssl-backup-1',w});
 write(path,new Uint8Array(await f.arrayBuffer()));
}else{
 assert.ok(['AE','nieuw'].includes(action));
 const bytes=read(path);
 const sample=JSON.parse(bytes[0]===31?gunzipSync(bytes):bytes).w;
 for(const id of ids)for(const change of [false,true]){
  const w=structuredClone(sample),t=w.teams[id];
  assert.equal(t.licence.action,action==='AE'?'bankrupt':'ok');
  if(change)t.licence.action=t.licence.action==='bankrupt'?'ok':'bankrupt';
  // Isolate the last contract decision. No matches or intervening income.
  w.day=172;
  const before=t.cash,original=D.retention20,seen=new Set();
  D.retention20=(a,b,p,...args)=>{
   if(t===b)seen.add(p.id);
   return original(a,b,p,...args);
  };
  try {M.finalReview42(w,t)} finally {D.retention20=original}
  const signed=t.roster.filter(p=>p.contract>1);
  assert.deepEqual(seen,new Set(t.licence.action==='bankrupt'?[]:t.roster.map(p=>p.id)));
  if(!seen.size)assert.equal(signed.length,0);
  console.log(action,t.name,t.licence.action,'beoordeeld',seen.size,'verlengd',signed.length,
   'direct betaald',Math.round((before-t.cash)*1000));
 }
}
