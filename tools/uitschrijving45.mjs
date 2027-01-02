// Copies only. Enter the two desks separately. Do not advance the career.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_competitions:K,world_jobs:J,world_deals:D,world_board:B,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sha=x=>createHash('sha256').update(x).digest('hex');
const dir='../Onderzoek-2.44/poging11/sim-23901-20/';
const source='1254722231b76f74a792aa25481f7b659355ffb2b57a61ce94607b6df1a0b00e';
const review=sha(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const controlled=process.argv[3];
const file=controlled||dir+'before-5-19.v8.gz',raw=read(file);
if(!controlled)assert.equal(sha(raw),'55c08fad03119c9262275464b1c59678cf6d0285be51d80e98a04c6b2465833a');
for(const role of ['trainer','eigenaar']){
 const {w,build}=deserialize(gunzipSync(raw));
 if(controlled){
  assert.ok(w.year===5&&w.day===17&&w.seed===23901&&w.unemployed20&&S.validWorld(w));
  // Registration stress case on a separate copy. Four available players,
  // an expiring contract and no remaining fixtures. Do not edit the decision.
  const team=w.teams.c90;
  for(const p of team.roster.slice(4))p.injuredUntil=24;
  K.registration22(w);w.registered42=w.year;w.day=19;w.prepared=18;
 }else assert.equal(build,source);
 assert.ok(w.year===5&&w.day===19&&w.seed===23901&&w.unemployed20&&S.validWorld(w));
 const t=w.teams[controlled?'c90':'c164'],p=t.roster[0],cash=t.cash;
 if(role==='trainer'){
  const contract=structuredClone(t.boss20.deal21);
  w.unemployed20.rating=t.manager;
  J.changeEmployer(w,t.id,false,true);
  w.private21.contract=contract;
  B.clubObjective(w);w.target=t.assignment.place;
  D.mandate21(w,true);H.sync(w);
 }else{
  // Standalone role fixture. The share purchase uses only the test manager's private account.
  if(!controlled)t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 const details={role,source:build,controlled:!!controlled,review,club:t.name,day:w.day,p:p.name,id:p.id,cash:t.cash,
  contract:p.contract,eligible:D.canRelease11(w,t,p),risk:D.releaseRisk42(w,t,p),valid:S.validWorld(w)};
 console.log(JSON.stringify(details));
 assert.equal(t.cash,cash);
 assert.ok(details.valid&&details.eligible&&t.pending22&&p.contract===1);
 if(process.argv[2])write(process.argv[2]+'/'+role+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
assert.deepEqual(raw,read(file));
