// Een werkelijk hervatpunt van de herhaling van 2.43 met nog lopende afspraken.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_market:M}=await engine();
const recorded=JSON.parse(file(new URL('../docs/meting-3.0/markt/aansluitingen/slot243.json',import.meta.url)));
const source=file(process.argv[2]);
assert.equal(createHash('sha256').update(source).digest('hex'),recorded.opening);
const {w,build}=deserialize(unpack(source));
assert.equal(build,recorded.build);
assert.deepEqual([w.seed,w.year,w.day,w.summer42.length,w.preBids42.length],[23901,2,126,87,3]);
// Back-ups zijn JSON. Bij externe clubs ontbreekt het optionele veld by32.
const promises=JSON.parse(JSON.stringify(w.summer42));
const bids=JSON.parse(JSON.stringify(w.preBids42));
const backup=await S.backupFile({format:'ssl-backup-1',w});
const {w:later}=await S.readBackupFile(backup);
assert.deepEqual(later.summer42,promises);
assert.deepEqual(later.preBids42,bids);
const ids=new Set(recorded.rows.filter(a=>a[9]).map(a=>a[0]));
for(const pact of promises){
 assert.ok(ids.delete(pact.id));
 assert.deepEqual(M.agreement14(later,pact.id),pact);
}
assert.equal(ids.size,0);
for(const bid of bids)assert.equal(M.agreement14(later,bid.id),null);
assert.deepEqual(later.preBids42.find(r=>r.id===recorded.pending.id),recorded.pending);
console.log('Seizoen 2, dag 126. Alle 87 afspraken en 3 open biedingen zijn ongewijzigd.');
