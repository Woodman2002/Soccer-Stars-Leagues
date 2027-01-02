import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_international:I,world_international_duty:D,world_competitions:K,
 world_abroad:B,core_ai:A,hall32}=await engine();
const sample=C.createWorld('c0',23901),world=()=>structuredClone(sample);
const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const country='nBRA',people=w=>[...I.registered42(w).values()];
test('406 · twee familieherkomsten, één sportieve keuze, eerste officiële speelminuut bindt',async()=>{
 const w=world(),dual=people(w).filter(p=>p.dual49);
 assert.ok(dual.length>0);
 const other=dual.filter(p=>I.nation49(p)!==p.nat);
 assert.ok(other.length&&other.length<dual.length);
 const pool=I.pool42(w);
 for(const p of dual){
  assert.notEqual(p.dual49.also,p.nat);
  const groups=Object.entries(pool).filter(([,g])=>g.includes(p));
  assert.deepEqual(groups.map(([id])=>id),[I.nation49(p)]);
 }
 const choices=I.callups(w);
 const roster=Object.values(choices).flatMap(t=>t.roster);
 assert.equal(roster.length,new Set(roster.map(p=>p.id)).size);
 const p=other.find(p=>roster.includes(p)&&w.fixtures.some(f=>f.type==='intl'&&[f.h,f.a].includes('n'+I.nation49(p))));
 const id='n'+I.nation49(p);
 w.coach=id;hall32.sync(w);
 const f=w.fixtures.find(f=>f.type==='intl'&&[f.h,f.a].includes(id));
 const [source,secondary]=[p.nat,p.dual49.also];
 w.day=f.day-1;D.prepareDuty(w);w.day=f.day;D.prepareDuty(w);
 assert.ok(w.nationalCamp.squads[id].includes(p.id));
 const team=I.callups(w)[id],order=[p.id,...team.roster.filter(x=>x!==p).slice(0,4).map(x=>x.id)];
 assert.ok(C.nationalPlan44(w,f,order,team.formation||team.form,'Eigen'));
 const m=A.simulate(C.matchFor(w,f));
 assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
 assert.equal(p.caps15,1);assert.equal(p.life20.firstCap26[2],id);
 delete w.nationalCamp;
 const after=await reload(w),next=I.registered42(after).get(p.id);
 assert.deepEqual([next.nat,next.dual49.also],[source,secondary]);
 assert.equal(I.nation49(next),secondary);
 // Make the first association more accessible. An official cap is binding.
 for(const x of people(after))if(x.nat===source&&x.id!==p.id)x.injuredUntil=172;
 I.associations49(after);assert.equal(I.nation49(next),secondary);
 next.dual49.rep=source;assert.ok(!S.validWorld(after));
 console.log('Dubbel',dual.length,'tweede bond',other.length,p.name,source,secondary,id);
});
function booking(){
 const w=world();w.coach=country;hall32.sync(w);
 const free=I.practiceOptions49(w);
 assert.ok(free.length);
 const slot=free.find(x=>x.day===40),other=slot.opponents[0];
 const f=I.bookPractice49(w,slot.day,other);
 assert.ok(f);return {w,f};
}
test('411 · alleen vrije interlanddagen, geen dubbele boeking of verschuiving van een kwalificatieduel',()=>{
 const {w,f}=booking();
 assert.deepEqual(w.fixtures.filter(x=>x!==f),sample.fixtures);
 assert.equal(I.bookPractice49(w,f.day,f.a),null);
 assert.equal(I.bookPractice49(w,69,country),null);
 assert.equal(I.bookPractice49(w,34,'nBEL'),null);
 const occupied=w.fixtures.find(g=>g.type==='intl'&&g.day===43);
 assert.equal(I.bookPractice49(w,43,occupied.h),null);
 w.day=39;assert.equal(I.bookPractice49(w,43,'nARG'),null);
 assert.ok(!I.cancelPractice49(w,f.id));w.day=38;
 assert.ok(I.cancelPractice49(w,f.id));
 assert.deepEqual(w.fixtures,sample.fixtures);
 w.coach=null;assert.deepEqual(I.practiceOptions49(w),[]);
});
test('411 · dezelfde mensen na opslaan, reële belasting, geen officiële cap, ranglijstmutatie, premie of titel',async()=>{
 const {w:prior,f:booked}=booking();
 prior.day=39;D.prepareDuty(prior);
 const w=await reload(prior),f=w.fixtures.find(x=>x.id===booked.id);
 const participants=new Set([f.h,f.a].flatMap(id=>w.nationalCamp.squads[id]));
 assert.ok(participants.size>=10);
 const elo=structuredClone(w.elo),winners=structuredClone(w.winners);
 const counts=[f.h,f.a].map(id=>w.globe20.nations[id].games);
 w.day=40;D.prepareDuty(w);
 assert.equal(C.ownPending(w),f);
 const m=A.simulate(C.matchFor(w,f));assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
 assert.equal(C.commitMatch(w,booked,m.score,m.winner,m),false);
 assert.deepEqual(w.elo,elo);assert.deepEqual(w.winners,winners);
 assert.deepEqual([f.h,f.a].map(id=>w.globe20.nations[id].games),counts);
 assert.ok(!f.prizes&&!f.gate&&!f.ko);
 const used=people(w).filter(p=>p.life20?.friend49?.games);
 assert.ok(used.length>=10);
 for(const p of used){
  assert.ok(participants.has(p.id));
  assert.ok(!p.caps15&&!p.life20.firstCap26);
  assert.equal(p.life20.friend49.games,1);
  assert.ok(p.life20.friend49.minutes>0);
  assert.ok(D.awayOnDuty(w,p));
 }
 w.day=45;D.prepareDuty(w);
 assert.ok(used.every(p=>!D.awayOnDuty(w,p)));
 assert.ok(S.validWorld(w));
 console.log('Oefeninterland',f.h,f.a,f.sc,'spelers',used.length);
});
test('411 · te weinig inzetbaren, oefeninterland vervalt zonder verzonnen 3–0',()=>{
 const {w,f}=booking();
 w.day=39;D.prepareDuty(w);
 const own=I.registered42(w);
 for(const p of own.values())if(I.nation49(p)===f.h.slice(1))p.injuredUntil=50;
 w.day=40;D.prepareDuty(w);assert.ok(!C.ownPending(w));
 assert.equal(C.commitMatch(w,f,[3,0],0),false);
 assert.ok(!f.sc&&!f.forfeit14);
});
test('406/411 · een paspoort uit een oud bestand wordt niet herverdeeld, een vrije dag is geen toernooidag',async()=>{
 const w=world();
 for(const p of people(w))delete p.dual49;
 const state=await reload(w);
 const codes=people(state).map(p=>[p.id,p.nat]);
 I.associations49(state);
 assert.deepEqual(people(state).map(p=>[p.id,I.nation49(p)]),codes);
 assert.ok(people(state).every(p=>!p.dual49));
 const {w:practice,f}=booking();
 assert.ok(S.validWorld(practice));
 f.day=41;assert.ok(!S.validWorld(practice));f.day=40;
 f.ko=true;assert.ok(!S.validWorld(practice));f.ko=false;
 const same={...f,id:'duplicate'};practice.fixtures.push(same);
 assert.ok(!S.validWorld(practice));practice.fixtures.pop();
 f.a='c0';assert.ok(!S.validWorld(practice));
});
