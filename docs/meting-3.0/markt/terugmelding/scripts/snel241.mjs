import {open} from './opening.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
// Controleer de geduldstoets met de historische speler en belangstelling, zonder een nieuw aanbod te plaatsen.
for(const year of process.argv.slice(3).map(Number)){
 const {D,Y,w:initial}=await open('363bb09',23901);
 const w=year===1?initial:deserialize(read(process.argv[2]+'/after-'+(year-1)+'.v8')).w;
 const data=JSON.parse(read('bewijs/v241s'+year+'.json','utf8'));
 const rows=data.players.filter(r=>r.signed).sort((a,b)=>a.signed[0]-b.signed[0]);
 for(const r of rows){
  const first=r.events.find(e=>e.k==='b');
  for(;w.day<=first.d;w.day++)Y.birthdays(w,true);
  const p=w.free.find(x=>x.id===r.id);assert.equal(r.name,p.name);
  const {patience,ambition}=D.persona20(p);
  const n=first.live.filter(c=>c!==first.c).length;
  const wait=patience*ambition*(n+1)>=.55;
  assert.equal(first.held,wait&&first.d!==26,r.name);
  console.log(JSON.stringify({year,name:r.name,id:r.id,first:first.d,signed:r.signed[0],club:first.c,live:n,patience,ambition,wait,hold:first.held,deadline:first.d===26&&wait}));
 }
}
