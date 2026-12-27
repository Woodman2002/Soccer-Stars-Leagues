import {engine} from './bundle.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_coach_market:M,hall32:H}=await engine();
function empty(age){
 const w=C.createWorld(null,23901),t=w.teams.c32,b=t.boss20;
 w.finished=true;w.day=172;t.pending22=true;b.age=age;
 w.history=[{year:w.year,clubs:{},board:{trust:50}}];
 t.titleRun20=3;
 const cash=t.cash,old=t.boss20.id;
 D.season20(w,{});M.reviewCoaches(w);H.sync(w);
 console.log(t.name,age,b.age,old,t.boss20.id,t.titleRun20);
 assert.equal(t.cash,cash);
 return {w,t,b};
}
test('Geen wedstrijdprogramma stopt de veroudering niet en maakt geen titelreeks langer',()=>{
 const {w,t,b}=empty(40);
 assert.equal(b.age,41);assert.equal(H.data(w).people[b.id].a,41);
 assert.equal(t.titleRun20,0);
 assert.equal(t.boss20.id,b.id);assert.equal(t.coachReviewSeason,w.year);
 assert(!b.record22?.some(r=>r.year===w.year));
});
test('Een pensioengerechtigde trainer buiten de indeling moet kunnen vertrekken zonder extra aanstelling',()=>{
 const {w,t,b}=empty(98);
 assert.ok(M.retiring25(w,b));assert.notEqual(t.boss20.id,b.id);
 assert.ok(t.boss20.caretaker21);assert.equal(t.boss20.year,2);
 assert.equal(H.live(w).has(b.id),false);
 assert.equal(H.data(w).spells.findLast(s=>s.id===b.id).why,'Pensioen');
});
test('Geen automatische keuze namens eigenaar of een al aangewezen opvolger',()=>{
 for(const key of ['mandaat','opvolger','mens']){
  const w=C.createWorld('c32',23901),t=w.teams.c32;
  t.pending22=true;w.finished=true;w.day=172;
  if(key!=='mens'){
   const v=C.createWorld(null,23901);
   t.boss20=v.teams.c32.boss20;t.boss20.age=98;w.unemployed20=v.unemployed20;
   if(key==='mandaat')t.policy21={};
  }
  const b=t.boss20;M.reviewCoaches(w,key==='opvolger'?t.id:null);
  assert.equal(t.boss20.id,b.id);
 }
});
