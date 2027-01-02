import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_jobs:J,world_coach_market:M,world_education:E,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const base=C.createWorld('c0',23901);
function route(type){
 const w=structuredClone(base),t=w.teams.c1,people=[];
 for(let i=0;i<96;i++){
  const p=structuredClone(t.roster[i%t.roster.length]);
  p.id='test16-'+i;p.age=34;p.exposure42=type==='start'?900:0;
  Object.assign(p.life20,{gp:type==='club'?10:0,min:type==='club'?900:0,
   caps:type==='international'?10:0,countryMin21:type==='international'?900:0,
   outside42:['abroad','other'].includes(type)?900:0,outside:type==='other'});
  D.retire20(w,p,t);
  const x=w.globe20.retired.at(-1),facts=JSON.parse(x[9]);
  const b=w.globe20.coaches.find(x=>x.id==='ex'+p.id);
  assert.equal(!!facts.coach26,!!b);
  assert.equal(x[5],p.life20.gp);assert.equal(x[7],p.life20.caps);
  assert.equal(facts.outside42,p.life20.outside42);
  if(!b)continue;
  assert.equal(b.name,p.name);assert.equal(b.age,p.age);assert.deepEqual(b.jobs,[]);
  assert.equal(E.funds(w,b),0);
  people.push([b.id,b.rating,b.origin22]);
 }
 return {w,people}
}
test('16-13 · Dezelfde loopbaanervaring met buitenlandse inzet, club of land en zonder verzonnen officiële wedstrijden',()=>{
 const club=route('club').people;
 assert.ok(club.length&&club.length<96);
 assert.deepEqual(route('international').people,club);
 assert.deepEqual(route('abroad').people,club);
 assert.deepEqual(route('start').people,[]);
 assert.deepEqual(route('other').people,[]);
 console.log('Instroom met dezelfde ervaring',club.length,'van 96');
});
test('16-13 · Sollicitant, identiteit, beschikbaarheid, wachttijd en diploma blijven na import van elkaar te onderscheiden',async()=>{
 const {w,people}=route('abroad');
 assert.ok(people.length);
 H.sync(w);
 assert.ok(S.validWorld(w));
 const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.ok(S.validWorld(copy));
 const live=H.live(copy);
 for(const [id,rating,origin] of people){
  const job=live.get(id),b=job.b;
  assert.equal(job.c,undefined);
  assert.equal(b.rating,rating);assert.equal(b.origin22,origin);
  assert.equal(copy.hall32.spells.filter(s=>s.id===id).length,0);
  assert.deepEqual(E.diplomas(copy,id),[]);
  assert.equal(J.yearsFree(copy,b),0);
  assert.equal(J.leaveProfession(copy,b),false);
  assert.equal(M.retiring25(copy,b),false);
 }
 copy.year+=2;
 assert.ok(people.every(([id])=>J.yearsFree(copy,live.get(id).b)>0));
});
