import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import {summer} from './voorcontractpad.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S,ui_club_start:UI}=await engine('ui/game.js','ui/career.js');
const {world_market:M,world_deals:D}=await engine();
const sample=oudeBeginstand(23901);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const reason=(key,year=1)=>UI.freeReason({prior20:{exit42:key,year}});

test('Een oude beoordeling bewijst geen uitgesproken wens of keuze van de club',()=>{
 assert.doesNotMatch(reason('refusedRole'),/wilde|weigerde|verzoek/);
 assert.doesNotMatch(reason('notNeeded'),/voorrang|overbodig/);
 assert.match(reason('refusedRole',0),/wilde/);
 assert.match(reason('preSigned42'),/voorcontract/);
 assert.match(reason('insolvent'),/failliet/);
});

test('De laatste bespreking blijft controleerbaar na laden. Een zwakkere ploeg bij de afrekening kan geen verzoek maken',async()=>{
 const w=structuredClone(sample);w.day=172;
 const observed=new Map(),entries=new Map();
 for(const t of Object.values(w.teams)){
  if(t.id===w.club)continue;
  for(const p of t.roster){
   if(p.contract!==1||p.loan||p.coverSlot!=null)continue;
   entries.set(p.id,t.id);
   if(entries.size%5===0){
    p.mood17.request='Transfer';
    p.mood17.departure42={status:'open',request:'Transfer',cause:'Speeltijd',noRenew:true,from:1,day:158};
   }
  }
  M.finalReview42(w,t);
  for(const p of t.roster){
   const record=p.mood17?.finalReview49;
   if(p.contract!==1){assert.equal(record,undefined);continue}
   if(!record)continue;
   assert.equal(record.club,t.id);assert.equal(record.year,w.year);
   if(record.kind==='request49'){
    assert.equal(p.mood17.request,'Transfer');
    assert.equal(p.mood17.departure42.status,'open');
    assert.ok(p.mood17.departure42.noRenew);
   }
   observed.set(p.id,record.kind);
  }
 }
 assert.ok(observed.size>10&&[...observed.values()].includes('request49'));
 assert.ok([...observed.values()].includes('talks49'));
 const saved=await restore(w);
 for(const t of Object.values(saved.teams))for(const p of t.roster)
  assert.equal(p.mood17?.finalReview49?.kind,observed.get(p.id));
 const invalid=[...observed.keys()].filter(id=>saved.teams[entries.get(id)].roster.find(x=>x.id===id).age<25).slice(0,4);
 assert.equal(invalid.length,4);
 for(const [i,id] of invalid.entries()){
  const m=saved.teams[entries.get(id)].roster.find(x=>x.id===id).mood17;
  if(i===0)delete m.finalReview49;
  if(i===1)m.finalReview49.year=0;
  if(i===2)m.finalReview49.club='c0';
  if(i===3)m.finalReview49.kind='insolvent';
 }
 summer(saved);
 const found=new Set();
 for(const p of saved.free){
  if(!observed.has(p.id))continue;
  const expected=invalid.includes(p.id)?'noDeal':observed.get(p.id);
  assert.equal(p.prior20.exit42,expected,p.name);
  const event=p.life20.events.findLast(e=>e[2]==='Contract afgelopen');
  assert.equal(event[6],expected);
  assert.notEqual(reason(expected),'Reden onbekend.');
  found.add(p.id);
 }
 assert.ok(found.size>10);
 assert.ok(invalid.every(id=>found.has(id)));
 assert.equal([...Object.values(saved.teams)].flatMap(t=>t.roster).filter(p=>p.mood17?.finalReview49).length,0);
 console.log('Herleid tot de laatste bespreking',observed.size,found.size);
});

test('Een bekende einddatum blijft zichtbaar als de reden ontbreekt, ook vóór een andere loopbaanstap',()=>{
 const card=(events,year=1,extra={})=>{
  const p={prior20:{year,club:'c0'},life20:{events}};
  return UI.background(p,()=> 'Testclub',{year:3,history:[{year:1,long16:false},{year:2,long16:true}],...extra});
 };
 const end=[1,172,'Contract afgelopen','c0'];
 const late=[1,172,'Clubicoon','c0'];
 assert.match(card([end,late]),/einde van seizoen 1.*Verdere reden onbekend/);
 assert.match(card([[2,320,'Einde contract','c0']],2),/einde van seizoen 2/);
 assert.doesNotMatch(card([[2,172,'Einde contract','c0']],2),/einde van seizoen 2/);
 assert.match(card([[1,32,'Contract afgelopen','c0']]),/6 aug.*seizoen 1/);
 for(const rows of [[end],[late],[end,late]]){
  assert.doesNotMatch(card(rows,2),/einde van seizoen|contract liep af/);
 }
 assert.doesNotMatch(card([[1,172,'Einde contract','c1']]),/einde van seizoen|contract liep af/);
 const event=[...end,0,'','request49'];
 assert.match(card([event]),/vroeg om een transfer/);
 assert.doesNotMatch(card([event],2),/vroeg om een transfer/);
});
