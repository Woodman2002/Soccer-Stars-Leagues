import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_lineups:L,core_formations:F}=await engine('ui/game.js','ui/month.js');
const unique=[[.115,.49],[.23,.14],[.25,.84],[.45,.29],[.43,.68]];
function setup(){
 const team={roster:Array.from({length:8},(_,id)=>({id:'s'+id}))};
 const w={club:'c0',teams:{c0:team}};
 const chosen=[4,5,0,2,1].map(i=>team.roster[i]);
 L.saveShape(w,'Links',unique,chosen);
 assert.ok(L.applyShape(team,unique,chosen,'Links'));
 L.toggle17(w,'Links');
 return {team,w,chosen};
}
test('Naam en kopie volgen de oorspronkelijke spelers, ook na een transfer of blessure',()=>{
 const {w,team,chosen}=setup();
 const ids=chosen.map(p=>p.id);
 team.roster.splice(1,1);
 const available=team.roster.slice(1);
 const oldRoster=structuredClone(team.roster);
 L.copyShape(w,'Links','Links 2');
 L.copyShape(w,'Links','Flank',true);
 assert.deepEqual(w.formationPlayers22,{'Links 2':ids,Flank:ids});
 assert.notEqual(w.formationPlayers22['Links 2'],w.formationPlayers22.Flank);
 assert.deepEqual(w.formationBook,{'Links 2':unique,Flank:unique});
 assert.notEqual(w.formationBook['Links 2'][0],w.formationBook.Flank[0]);
 assert.deepEqual(team.roster,oldRoster);
 assert.deepEqual(w.stars17,['Flank']);
 assert.equal(team.shapeName22,'Flank');
 const restored=JSON.parse(JSON.stringify(w));
 assert.equal(L.lineupFor(restored,'Flank',available).missing,2);
 assert.equal(new Set(L.lineupFor(restored,'Flank',available).players).size,5);
 assert.equal(L.lineupFor(restored,'Flank',available.slice(0,4)),null);
 L.saveShape(restored,'Links 2',F.forms.Breed,available.slice(0,5),'Links 2');
 assert.deepEqual(restored.formationBook.Flank,unique);
 assert.deepEqual(restored.formationBook['Links 2'],F.forms.Breed);
 assert.deepEqual(restored.formationPlayers22.Flank,ids);
 assert.ok(L.deleteShape(restored,'Flank'));
 assert.deepEqual(restored.teams.c0.roster,oldRoster);
 assert.deepEqual(restored.teams.c0.formation,unique);
 assert.notEqual(restored.teams.c0.shapeName22,'Flank');
 assert.deepEqual(restored.stars17,[]);
 assert.equal('Flank' in restored.formationPlayers22,false);
});
test('Namen zijn uniek. Een fout kan de bewaarde vijf, actieve vorm en favorieten niet aantasten',()=>{
 const {w}=setup();
 L.saveShape(w,'Los',F.forms.Balans,null);
 L.copyShape(w,'Los','Vrij');
 assert.equal(L.savedPlayers(w,'Vrij'),null);
 const snapshot=structuredClone(w);
 for(const name of ['',' Los','Los ','BreEd','__proto__','club','toString','a'.repeat(29),'los','Vrij']){
  assert.throws(()=>L.copyShape(w,'Links',name,true));
  assert.throws(()=>L.copyShape(w,'Links',name));
  assert.deepEqual(w,snapshot);
 }
 assert.throws(()=>L.copyShape(w,'Onbekend','Nieuw',true));
 assert.deepEqual(w,snapshot);
 L.copyShape(w,'Links','LINKS',true);
 assert.deepEqual(w.stars17,['LINKS']);
 assert.equal(w.teams.c0.shapeName22,'LINKS');
});
