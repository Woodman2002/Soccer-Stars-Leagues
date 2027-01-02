import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,world_birthdays:B,world_prices:P,world_career:C,core_players:U}=await engine('ui/game.js','ui/month.js');

// Exercise the actual hand-off at the archive boundary without playing four seasons.
function sample(){
 const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
 w.year=7;
 w.history=Array.from({length:6},(_,i)=>({year:6-i,clubs:{c0:{next:1}}}));
 const r=U.overall(w.teams.c0.roster[0]);
 const transfers=Array.from({length:11},(_,i)=>[i<4?7:i<9?6:5,1,'p'+i,'Test '+i,'c1','c2',Math.round(1.7*U.valueFrom(r)),'Koop',r]);
 w.globe20={awards:[{year:6}],yearly:[{year:6}],retired:[['a','Oud-speler','NED',39,78,300]],transfers};
 return w;
}
test('Archief · actuele en vorige verkopen tellen even zwaar mee als in de volledige wereld',async()=>{
 const w=sample(),base=structuredClone(w),empty=structuredClone(w);
 const probe=x=>x.teams.c0.roster[0];
 empty.globe20.transfers=[];P.refresh28(empty);P.refresh28(base);
 assert.notEqual(U.value(probe(empty)),U.value(probe(base)),'De vergelijkbare verkopen veranderen de schatting');
 const restored=await S.withRecentArchive(w,'advance',input=>{
  assert.deepEqual(input.globe20.transfers,w.globe20.transfers.slice(0,9));
  const copy=structuredClone(input);P.refresh28(copy);return copy;
 });
 assert.deepEqual(restored,base);
});
test('Archief · behoud bij een inschrijving, nieuwe overgang en schoolverlater, ook bij hervatting',async()=>{
 const w=sample(),before=structuredClone(w);
 const added=[w.year,17,'p13','Test 13','c1','c3',1,'Koop',70];
 const result=await S.withRecentArchive(w,'advance',input=>{
  assert.equal(input.history.length,5);
  assert.deepEqual(input.globe20.retired,[['a','Oud-speler','NED']]);
  const copy=structuredClone(input);
  copy.globe20.retired.push(['b'],['c']);
  copy.globe20.transfers.unshift(added);
  copy.registered42=copy.year;
  copy.history[0].clubs.c0.next=2;
  return copy;
 });
 assert.deepEqual(w,before,'De bron blijft bruikbaar als de opslag mislukt');
 const expected=structuredClone(w);
 expected.globe20.retired.push(['b'],['c']);
 expected.globe20.transfers.unshift(added);
 expected.registered42=expected.year;
 expected.history[0].clubs.c0.next=2;
 assert.deepEqual(result,expected);
 assert.deepEqual(await S.withRecentArchive(result,'fixture',v=>structuredClone(v)),expected);
});
test('Archief · jaarovergang houdt alles, beperkte ouderdom en ontbrekend transferarchief blijven geldig',async()=>{
 const w=sample();
 assert.deepEqual(await S.withRecentArchive(w,'season',v=>structuredClone(v)),w);
 delete w.globe20.transfers;
 assert.deepEqual(await S.withRecentArchive(w,'advance',v=>structuredClone(v)),w);
 w.history=w.history.slice(0,3);
 assert.deepEqual(await S.withRecentArchive(w,'advance',v=>structuredClone(v)),w);
});
test('Archief · een oude speler zonder vermelding in hall32 houdt zijn eigen id',async()=>{
 const w=sample();
 const player={...w.teams.c0.roster[0],id:'a'};
 assert.ok(!w.hall32?.names?.a);
 const expected={...player};B.playerRegistry(w)(expected,w.teams.c0);
 assert.equal(expected.id,'a-2');
 const saved=await S.withRecentArchive(w,'advance',input=>{
  B.playerRegistry(input)(player,w.teams.c0);
  assert.deepEqual(player,expected);
  return structuredClone(input);
 });
 assert.deepEqual(saved,w);
});
test('Archief · film blijft lokaal, wedstrijdinformatie en talenthistorie blijven bruikbaar',async()=>{
 const w=sample();w.hall32={...w.hall32,origins34:true};
 for(const h of w.history){
  h.scores=[['c0','c1',1,0,18,'league','Nederland',1,null,0,null,null,[[1],[2]]]];
  h.reports=[{h:'c0',a:'c1',day:10,stats:[[7],[8]],packed23:'oud '+h.year,analysis21:{rows:[h.year]}}];
  h.track32={y:h.year,skills34:{k:[8,h.year]},runs:{c0:4}};
 }
 const before=structuredClone(w);
 const restored=await S.withRecentArchive(w,'advance',input=>{
  const [last,earlier,old]=input.history;
  assert.ok(!last.reports[0].packed23&&!last.reports[0].analysis21);
  assert.deepEqual(last.reports[0].stats,w.history[0].reports[0].stats);
  assert.equal(last.scores[0].length,13);
  assert.equal(earlier.scores[0].length,12);
  assert.deepEqual(earlier.track32,w.history[1].track32);
  assert.deepEqual(old.track32.skills34,w.history[2].track32.skills34);
  assert.ok(!old.track32.runs);
  const next=structuredClone(input);
  next.history[0].clubs.c0.next=3;
  next.registered42=next.year;
  return next;
 });
 assert.deepEqual(w,before);
 before.history[0].clubs.c0.next=3;before.registered42=before.year;
 assert.deepEqual(restored,before);
});
