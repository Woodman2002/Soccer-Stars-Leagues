import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.indexedDB={open(){throw Error('Opslag bereikt')}};
const {world_storage:S,world_career:C}=await engine('ui/game.js','ui/month.js');
const older=seed=>JSON.parse(gunzipSync(readFileSync(new URL('./beginstanden/'+seed+'.json.gz',import.meta.url))));
async function check(w,valid){
 assert.ok(S.validWorld(w),'De overige validaties moeten slagen.');
 await assert.rejects(async()=>S.importBackup({format:'ssl-backup-1',w},'ssl-81-nieuw'),
  valid?/Opslag bereikt/:/Ongeldige carrière/);
}

test('Drie echte oude beginstanden zijn geldig zonder moderne bestandsinventaris',async()=>{
 for(const seed of [123,23901,23903])await check(older(seed).w,true);
});
test('Oude export mist één complete divisie, andere competities zijn intact',async()=>{
 const {w}=older(23901),league=w.fixtures.find(f=>f.type==='league');
 w.fixtures=w.fixtures.filter(f=>f.code!==league.code);
 await check(w,false);
});
test('Een ontbrekende club in alle speelronden mag een kleiner, sluitend schema niet maskeren',async()=>{
 const {w}=older(123),club=w.fixtures.find(f=>f.type==='league').h;
 w.fixtures=w.fixtures.filter(f=>f.type!=='league'||![f.h,f.a].includes(club));
 await check(w,false);
});
test('Dezelfde tweede thuiswedstrijd met eigen nummer in een eigen competitie',async()=>{
 const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
 await check(w,true);
 w.fixtures.push({...w.fixtures[0],id:'extra'});
 await check(w,false);
});
test('Volledige lotingen gekoppeld aan de verkeerde divisie',async()=>{
 const {w}=older(23903),codes=[...new Set(w.fixtures.filter(f=>f.type==='league').map(f=>f.code))];
 for(const f of w.fixtures)if(f.type==='league'&&codes.indexOf(f.code)<2)f.code=codes[1-codes.indexOf(f.code)];
 await check(w,false);
});
test('Bij de jaargrens tellen de deelnemers van het gespeelde seizoen',async()=>{
 const {w}=older(23901);
 for(const t of Object.values(w.teams)){
  w.pyramid[t.country]??=Array.from({length:5},()=>[]);
  w.pyramid[t.country][t.division].push(t.id);
 }
 w.finished=true;
 const [a,b]=w.pyramid.Nederland;
 w.teams[a[0]].division=1;
 w.teams[b[0]].division=0;
 await check(w,true);
 w.fixtures=w.fixtures.filter(f=>f.type!=='league'||f.code!=='Nederland/0');
 await check(w,false);
});
