// Herlees uitsluitend het al afgesloten seizoen, zonder wedstrijden of nieuwe marktdag.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_market:M}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const sha=x=>createHash('sha256').update(x).digest('hex');
const dir='../Onderzoek-2.44/poging11/sim-23901-20/';
const source='1254722231b76f74a792aa25481f7b659355ffb2b57a61ce94607b6df1a0b00e';
const review=sha(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const file=dir+'before-5-172-close.v8.gz',raw=read(file);
assert.equal(sha(raw),'1e84868033065de7ac1be891d01ee2f6d953cfbd20d085869cd8949ed951f32d');
const {w,build}=deserialize(gunzipSync(raw));
assert.equal(build,source);
assert.ok(w.finished&&w.year===5&&w.day===172&&w.unemployed20&&S.validWorld(w));
const pact=M.agreement14(w,'p1cmnyts-1');
assert.ok(pact?.summer42);
const seller=w.teams[pact.from],buyer=w.teams[pact.to];
const before={club:seller.name,buyer:buyer.name,day:pact.day,fee:pact.fee,bonus:pact.signing,weekly:pact.weekly,years:pact.years};
assert.ok(C.newSeason(w));
const player=buyer.roster.find(p=>p.id===pact.id);
const after={year:w.year,day:w.day,priorFailed:w.estates22.some(e=>e.id===pact.from&&e.year===5),
 free:w.free.some(p=>p.id===pact.id),registered:!!player,weekly:player?.week17,years:player?.contract,
 remaining:!!M.agreement14(w,pact.id),valid:S.validWorld(w),reload:S.validWorld(JSON.parse(JSON.stringify(w)))};
console.log(JSON.stringify({source,review,before,after}));
assert.ok(after.priorFailed&&after.valid&&after.reload&&!after.remaining);
assert.equal(after.year,6);assert.equal(after.day,0);
assert.ok(raw.equals(read(file)));
if(review===source)assert.ok(!player&&after.free);
else{
 assert.ok(player&&!after.free);
 assert.equal(player.week17,pact.weekly);assert.equal(player.contract,pact.years);
}
