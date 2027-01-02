// Eén beoordeling per aflopend contract bij de elf openingen uit proef 257.
// Geen inschrijving, kalenderstap of nieuwe geldstroom.
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const root=process.argv[2];
assert.ok(root,'Geef de map sim-23901-20 van proef 257.');
const {world_player_dialogue:A,world_deals:D}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
console.error('Worker',hash(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))));
const evidence=w=>hash(JSON.stringify(Object.values(w.teams).map(t=>[t.id,t.cash,t.boss20?.words14,
 t.roster.map(p=>[p.id,p.contract,p.week17,p.mood17?.promise20,p.life20?.trust,p.life20?.pacts34])])));
console.log('opening;aflopend;voorstel;zonder;basis;minuten;begeleiding;waardering_hoger;gelijk;lager;verschil_loon_of_bereidheid');
for(let y=1;y<=11;y++){
 const data=y===1?gunzipSync(file(join(root,'before-1-0.v8.gz'))):file(join(root,'after-'+(y-1)+'.v8'));
 const {build,w}=deserialize(data);
 assert.equal(build,'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f');
 assert.deepEqual([w.seed,w.year,w.day],[23901,y,0]);
 const before=evidence(w),k={start:0,minutes:0,guide:0,none:0};
 let eligible=0,proposed=0,up=0,down=0,equal=0,different=0;
 for(const t of Object.values(w.teams)){
  if(t.insolvent22)continue;
  for(const p of t.roster){
   if(p.contract!==1||p.loan||p.coverSlot!=null)continue;
   eligible++;
   const d=D.retention20(w,t,p);
   if(!d.retain&&!d.bridge)continue;
   const offer=D.renewPlan20(w,t,p,d);
   if(!offer)continue;
   proposed++;
   const flags=offer.options20,kind=flags?.pact49;
   k[kind||'none']++;
   if(!kind)continue;
   assert.ok(A.pactChoices49(w,t,p).includes(kind));
   const other={...flags};
   delete other.pact49;
   const q=D.proposal(w,t,p,t,offer.years,offer.role);
   const comparison=f=>D.negotiate20(w,t,p,q,f);
   const terms=d=>[d.willing,d.reason,d.minimum,d.fee,d.weekly,d.years,d.role];
   if(!isDeepStrictEqual(terms(comparison(flags)),terms(comparison(other))))different++;
   const delta=D.package42(t,p,offer).score-D.package42(t,p,{...offer,options20:other}).score;
   assert.ok(Number.isFinite(delta));
   if(delta>0)up++;else if(delta<0)down++;else equal++;
  }
 }
 assert.equal(before,evidence(w));
 assert.equal(proposed,k.none+k.start+k.minutes+k.guide);
 assert.equal(proposed-k.none,up+equal+down);
 console.log([y,eligible,proposed,k.none,k.start,k.minutes,k.guide,up,equal,down,different].join(';'));
 assert.equal(different,0);
}

