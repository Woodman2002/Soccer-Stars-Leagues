// Vier tijdelijke arbeidscontracten op dezelfde reeds uitgespeelde kalender.
import {readFileSync as file,writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gzipSync as zip,gunzipSync as unzip} from 'node:zlib';
import {join} from 'node:path';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_jobs:J,world_competitions:K,world_board:B}=await engine();
const {world_storage:S}=await engine('ui/game.js','world/lineups.js');
const {w,build}=deserialize(unzip(file(process.argv[2]||'dist/sim-23901-20/before-1-172-close.v8.gz')));
assert.ok(w.finished&&w.unemployed20);
const ids=K.qualifying28(w);
const club=w.pyramid.Nederland;
const sample=[['champion',club[0][0]],['up',club[1][0]],['down',club[1].at(-1)],['cup',w.winners.Nederland]];
console.log('bron',build,w.year,w.day);
const images=[];
for(const [kind,id] of sample){
 const name=w.teams[id].name;
 const ticket=K.euros[ids.findIndex(group=>group.includes(id))]||'';
 const test=structuredClone(w);
 J.changeEmployer(test,id,false,true);
 if(!test.teams[id].assignment)B.clubObjective(test);
 assert.deepEqual(test.pyramid,w.pyramid);
 assert.deepEqual(test.winners,w.winners);
 assert.deepEqual(test.fixtures,w.fixtures);
 const valid=S.validWorld(test);
 console.log(kind,id,name,ticket,valid);
 assert.ok(valid);
 {
  save(join('dist',kind+'.json.gz'),zip(JSON.stringify({format:'ssl-backup-1',w:test})));
  const team=test.teams[id];
  assert.ok(Number.isFinite(team.opening)&&Number.isFinite(team.cash));
  assert.notEqual(team.ledger?.year,test.year);
  images.push({kind,name,ticket,rank:club[team.division].indexOf(id)+1,
   cash:Math.round(1000*team.cash),delta:Math.round(1000*(team.cash-team.opening))});
 }
}
save('dist/slotclubs.json',JSON.stringify(images));
