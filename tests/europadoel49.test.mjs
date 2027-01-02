import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_board:B,world_competitions:K}=await engine();

// Controlled final tables isolate qualification from match simulation.
// No assumed match result is fed to a career or a duration test.
function season(){
 const w=oudeBeginstand(23901);w.day=172;w.finished=true;
 const countries=K.ranking(w).map(r=>r.country);
 w.pyramid=Object.fromEntries(countries.map(c=>[c,Array.from({length:5},(_,i)=>K.division(w,c,i))]));
 const id=w.pyramid.Engeland[0][5],t=w.teams[id];
 assert.equal(t.name,'Manchester United');
 w.club=t.id;
 t.assignment={year:w.year,goals:[{type:'europe',target:1,weight:3,label:'Plaats je voor Europees voetbal'}],place:5,q:72,opening:t.opening??t.cash,count:0};
 return {w,t};
}
function verify(w){
 const field=K.qualifying28(w),qualified=new Set(field.flat());
 assert.equal(qualified.size,field.flat().length);
 const before=JSON.stringify([w.co,w.pyramid,w.winners,w.fixtures,w.nextEntries41]);
 for(const club of Object.values(w.teams)){
  assert.equal(B.projected(w,club).europe,qualified.has(club.id),club.name);
 }
 assert.equal(JSON.stringify([w.co,w.pyramid,w.winners,w.fixtures,w.nextEntries41]),before);
 return field.findIndex(a=>a.includes(w.club));
}
test('Eén beoordeling voor het bestuursdoel en de vrijgekomen plaats uit een ander land',()=>{
 const {w,t}=season(),clubs=w.pyramid.België.flat();
 const first=B.boardReport(w);
 assert.equal(verify(w),-1);
 assert.equal(first.goals[0].met,false);
 for(const id of clubs)w.teams[id].licence={action:'refuse',year:2};
 for(const k of [0,1,2,-1]){
  const expected=k!==-1;
  assert.equal(verify(w),k);
  const b=B.boardReport(w);
  assert.equal(b.move.europe,expected);
  assert.equal(b.goals[0].value,Number(expected));
  assert.equal(b.goals[0].met,expected);
  assert.equal(b.trust-first.trust,expected?27:0);
  assert.equal(t.assignment.goals[0].target,1);
  delete w.teams[clubs[k+1]].licence;
 }
});
test('Een verlopen uitsluiting raakt het nieuwe ticket niet, een nieuwe uitsluiting wel',()=>{
 const {w,t}=season();
 w.winners.Engeland=t.id;
 t.licence={action:'refuse',year:w.year};
 assert.equal(verify(w),1);
 assert.equal(B.boardReport(w).goals[0].met,true);
 t.licence.year++;
 assert.equal(verify(w),-1);
 assert.equal(B.boardReport(w).goals[0].met,false);
 delete t.licence;t.insolvent22=true;
 assert.equal(verify(w),-1);
 delete t.insolvent22;
 const tiers=w.pyramid.Engeland;
 w.pyramid={Engeland:tiers};
 assert.equal(B.projected(w,t).europe,true);
 t.pending22=true;
 assert.equal(B.projected(w,t).europe,false);
 delete w.pyramid.Engeland;
 assert.equal(B.projected(w,t).europe,false);
});
