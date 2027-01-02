import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_international_duty:N,core_ai:A}=await engine();
const sample=C.createWorld('c46',23901);
const load=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const selected=(w,t)=>t.roster.filter(p=>N.awayOnDuty(w,p));
const id=p=>p.id,desk=(team,first)=>[...first,...team.roster.filter(p=>!first.includes(p))];
const game=(w,day)=>w.fixtures.find(f=>f.type==='league'&&f.day===day&&[f.h,f.a].includes('c46'));

// Play two league games. Only the manager's actual choice of starters differs.
// The real squads are called up before testing a changed team sheet.
for(const [five,defer] of [[[0,1,2,9,10],true],[[1,3,4,6,7],false]]){
 test('Uitstel bij drie of meer internationals met '+(defer?'vaste basisspelers':'alleen reserves')+' blijft gelijk bij verslepen, AI en laden',async()=>{
  const w=structuredClone(sample),t=w.teams.c46;
  t.roster=desk(t,five.map(i=>t.roster[i]));
  for(const day of [27,34]){
   w.day=day;
   const f=game(w,day),m=A.simulate(C.matchFor(w,f));
   assert(C.commitMatch(w,f,m.score,m.winner,m));
  }
  assert(t.roster.slice(0,5).every(p=>p.mood17.starts14===2&&p.mood17.chances14===2));
  w.day=39;
  const preview=structuredClone(w);
  N.prepareDuty(preview);
  const called=selected(preview,preview.teams.c46).map(id);
  assert(called.length>=3&&t.roster.length-called.length>=5);
  assert.equal(t.roster.slice(0,5).filter(p=>called.includes(p.id)).length>=2,defer);
  t.roster=desk(t,t.roster.filter(p=>called.includes(p.id)!==defer));
  assert.equal(t.roster.slice(0,5).filter(p=>called.includes(p.id)).length>=2,!defer);
  const fixture=game(w,41);
  N.prepareDuty(w);
  assert.deepEqual(selected(w,t).map(id).sort(),called.sort());
  assert.equal(fixture.day>44,defer);
  if(defer)assert.equal(fixture.postponedFor,t.id);
  for(const state of [w,await load(w)]){
   const team=state.teams.c46;
   const f=state.fixtures.find(x=>x.id===fixture.id);
   const date=f.day;
   for(const roster of [team.roster,team.roster.toReversed(),team.roster.toSorted((a,b)=>a.mood17.starts14-b.mood17.starts14)]){
    for(const controller of [state,{...state,club:'c0',unemployed20:true}]){
     const before=roster.map(id);
     assert.equal(N.needsPostponement(controller,{...team,roster}),defer);
     assert.deepEqual(roster.map(id),before);
    }
   }
   N.prepareDuty(state);
   assert.equal(f.day,date);
  }
 });
}
function camp(t,players){
 return {year:1,day:41,club:t.id,nationalCamp:{end:44,members:Object.fromEntries(players.map(p=>[p.id,true]))}};
}
test('Oudere loopbaan met minuten zonder basisstatistiek, clubwissel en jaarwisseling',async()=>{
 const copy=structuredClone(sample),t=copy.teams.c46;
 const sorted=t.roster.toSorted((a,b)=>b.power+b.aim+b.mass+b.stamina-a.power-a.aim-a.mass-a.stamina);
 const called=sorted.slice(-3),w=camp(t,called);
 for(const p of t.roster){
  const starts=sorted.slice(-5).includes(p);
  const recent=[0,0,0,0,0,0,...Array(4).fill(Number(starts))];
  p.mood17={...p.mood17,recent,eligible:4,minutes:starts?360:0};
  delete p.mood17.chances14;delete p.mood17.starts14;
 }
 assert.equal(N.needsPostponement(w,t),true);
 const old=(await load(copy)).teams.c46;
 assert.equal(N.needsPostponement(w,old),true);
 assert.equal(N.needsPostponement({...w,year:2},t),false);
 assert.equal(N.needsPostponement(w,{...t,id:'c0'}),false);
 // First game with start counts after loading. Retain the three earlier
 // eligible games, but never count the newest game twice.
 for(const p of t.roster){
  const m=p.mood17;
  m.starts14=sorted.slice(0,5).includes(p)?1:0;
  m.chances14=1;
  m.recent[m.recent.length-1]=m.starts14;
 }
 assert.equal(N.needsPostponement(w,t),true);
 // A real start counts even if the starter was replaced early.
 for(const p of t.roster){
  p.mood17.starts14=sorted.slice(0,5).includes(p)?4:0;
  p.mood17.chances14=4;
 }
 assert.equal(N.needsPostponement(w,t),false);
});
test('Zonder historie blijft ook een gelijkwaardige groep onafhankelijk van volgorde, vijf inzetbaar is voldoende bij twee afwezigen',()=>{
 const t=structuredClone(sample.teams.c46),people=t.roster;
 for(const p of people){
  Object.assign(p,{power:75,aim:75,mass:75,stamina:75,fit:100,profile:'Allrounder'});
  delete p.mood17;
 }
 const outcomes=new Set();
 for(let i=0;i<people.length;i++){
  const order=people.slice(i).concat(people.slice(0,i)),w=camp(t,order.slice(0,3));
  const result=N.needsPostponement(w,t);
  outcomes.add(result);
  assert.equal(N.needsPostponement(w,{...t,roster:order}),result);
  assert.equal(N.needsPostponement(w,{...t,roster:order.toReversed()}),result);
 }
 assert.equal(outcomes.size,2);
 const w=camp(t,people.slice(0,2));
 assert.equal(N.needsPostponement(w,{...t,roster:people.slice(0,7)}),false);
 assert.equal(N.needsPostponement(w,{...t,roster:people.slice(0,6)}),true);
 assert.equal(N.needsPostponement({...w,day:45},{...t,roster:people.slice(0,6)}),false);
});
