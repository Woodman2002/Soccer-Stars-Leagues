import {test} from 'node:test';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const {core_clock:K,core_ai:A,core_match:M,core_execution:E}=await engine('world/game-round.js');
const {items}=JSON.parse(gunzipSync(file('docs/meting-3.0/veld/traineropeningen.json.gz')));
const set=(m,coach)=>{
 for(const k of ['manager','style','staff20','boss20'])m.teams[0][k]=structuredClone(items[coach].pair[0][k]);
};
function prepare(m){
 M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));M.autoSub(m,m.turn);
 const t={},a=A.computerShot(m,null,A.defaultWeights,t);
 return {m,a,t,who:M.active(m,a.slot).name};
}
function play(x,a){
 const m=structuredClone(x);
 assert.ok(M.shoot(m,a));
 while(m.phase==='rolling')M.tick(m);
 return m;
}
function sequence(coach){
 let m=M.createMatch(...items[0].pair,{seed:23901,first:1,perHalf:20});m.coaches17=[true,true];set(m,coach);
 return Array.from({length:9},(_,i)=>{
  const v=prepare(m);assert.equal(v.m.count,i);
  m=play(m,v.a);return v;
 });
}
test('05-29 · de herstart, de snijbal en de reactie van Femi Adebayo bij twee verschillende trainers',()=>{
 const branches=[sequence(0),sequence(1)], [a,b]=branches;
 const sameInput=v=>[v.a.slot,v.a.angle,v.a.power,v.a.intent];
 for(let i=0;i<7;i++)assert.deepEqual(sameInput(a[i]),sameInput(b[i]));
 for(let i=0;i<5;i++)assert.deepEqual(a[i].m.board,b[i].m.board);
 // Vijfde actie is de goal van TOP. De andere voorbereiding scheelt 11 ticks.
 assert.deepEqual(a[5].m.score,[0,1]);assert.deepEqual(b[5].m.score,[0,1]);
 assert.equal(b[4].m.clock.elapsed-a[4].m.clock.elapsed,11);
 assert.deepEqual(a[5].m.active21[0],b[5].m.active21[0]);
 assert.notDeepEqual(a[5].m.active21[1].points,b[5].m.active21[1].points);
 // Toets de klok afzonderlijk van de trainer en de reeds gemaakte keuzes.
 const clock=structuredClone(a[4].m),coach=structuredClone(a[4].m);
 clock.clock.elapsed=b[4].m.clock.elapsed;set(coach,1);
 assert.deepEqual(play(clock,a[4].a).board,b[5].m.board);
 assert.deepEqual(play(coach,a[4].a).board,a[5].m.board);
 for(const br of branches)assert.equal(br[6].m.log.at(-1),'Directe aftrap telt niet');
 // Hetzelfde schot van TOP na de vervallen aftrap met de andere startposities.
 const places=structuredClone(a[6].m);
 for(let i=5;i<10;i++)Object.assign(places.board[i],{x:b[6].m.board[i].x,y:b[6].m.board[i].y});
 assert.deepEqual(play(places,a[6].a).board,b[7].m.board);
 assert.notEqual(a[7].m.board[10].x,b[7].m.board[10].x);
 assert.deepEqual(branches.map(g=>g[7].who),['Maxime Durand','Noah Kuipers']);
 assert.deepEqual(branches.map(g=>g[8].who),['Femi Adebayo','Lars van der Heijden']);
 for(const br of branches){
  // Op elk van beide borden ook de andere coach laten plannen op exact dezelfde klok.
  const v=br[7];
  for(const other of [0,1]){
   const w=structuredClone(v.m);set(w,other);
   const t={},z=A.computerShot(w,null,A.defaultWeights,t);
   assert.deepEqual(v.t.observed,t.observed);assert.equal(v.t.sight,t.sight);
   assert.deepEqual(z.intent,branches[other][7].a.intent);
   assert.deepEqual(E.release(w,v.t.chosen,M.active(w,v.a.slot)),v.a);
  }
  // Verwissel nu alleen de zet en het antwoord, inclusief de poging
  // zonder loslaatafwijking. De natuurlijke wedstrijd blijft intact.
  for(const attack of branches){
   const next=play(v.m,attack[7].a);
   assert.deepEqual(next.score,[0,1]);
   for(const reply of branches){
    const expected=attack===a&&reply===a?[0,2]:[0,1];
    for(const shot of [reply[8].a,reply[8].a.intent]){
     const end=play(next,shot);
     assert.deepEqual(end.score,expected);
     if(expected[1]===2)assert.equal(end.goals.at(-1).player,'Femi Adebayo');
    }
   }
  }
 }
});
function firstHome(seed,side,coach,five){
 const h=seed-23901,pair=structuredClone(items[h].pair),guest=items[h^1].pair[0];
 if(five){
  // De eerste twee zetten vallen vóór de wissels. De vijf krijgen hier dezelfde lege prioriteiten.
  assert.ok(Object.values(pair[0].line14.priorities).every(v=>Object.values(v).every(x=>!x)));
  pair[0].roster.splice(0,5,...structuredClone(guest.roster.slice(0,5)));
 }
 if(coach)for(const k of ['manager','style','staff20','boss20'])pair[0][k]=structuredClone(guest[k]);
 const m=M.createMatch(...(side?[pair[1],pair[0]]:pair),{seed,first:1-side,perHalf:20});m.coaches17=[true,true];
 const z=prepare(m);
 return prepare(play(m,z.a));
}
function perceive(source,side,other,keys,complete){
 const m=structuredClone(source.m),team=m.teams[side];
 for(const k of keys)team[k]=structuredClone(other[k]);
 const {normal,ticks}=K.timing(m);
 if(complete){
  assert.equal(ticks,normal);
  m.clock.elapsed+=ticks-m.clock.aim;
  m.clock.aim=ticks;
 }
 const t={},a=A.computerShot(m,null,A.defaultWeights,t);
 return {normal,sight:t.sight,grid:t.grid,study:t.study,local:t.localGrid,view:t.observed,type:a.type};
}
test('05-29 · het tempo van de trainer en het waarnemen bij eigen doel',()=>{
 // De acht posities uit de reeks met één andere lokale waarneming op de oorspronkelijke klok.
 const rows=[[23901,1,0,0],[23901,1,0,1],[23902,0,1,0],[23902,0,1,1],[23902,1,1,1],[23904,0,0,0],[23904,0,0,1],[23904,1,0,1]];
 for(const [seed,side,coach,five] of rows){
  const v=firstHome(seed,side,coach,five),other=items[(seed-23901)^(1-coach)].pair[0];
  const base=perceive(v,side,other,[]),skills=perceive(v,side,other,['staff20','manager','boss20']);
  const tempo=perceive(v,side,other,['style']),both=perceive(v,side,other,['style','staff20','manager','boss20']);
  const natural=perceive(v,side,other,['style','staff20','manager','boss20'],true);
  assert.deepEqual(base.view,skills.view);assert.deepEqual(tempo.view,both.view);
  assert.deepEqual(base.view,natural.view);assert.notDeepEqual(base.view,both.view);
  assert.equal(base.grid,both.grid);assert.equal(base.sight,both.sight);
  assert.equal(base.study,1);assert.equal(natural.study,1);assert.ok(both.study<1);
  assert.ok(tempo.normal>base.normal&&tempo.local>base.local);
  if(seed===23904&&!side&&!five){
   assert.deepEqual([base.normal,tempo.normal],[426,481]);
   assert.deepEqual([base.type,tempo.type,natural.type],['netkaats','langs de paal ruimen','netkaats']);
  }
 }
});
