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
const {world_career:C,world_jobs:J,world_deals:D,world_board:B,world_finance:F,hall32:H,talent29:Y}=await engine();
const {world_storage:S,ui_accounts:A}=await engine('ui/game.js','ui/month.js');
const sha=x=>createHash('sha256').update(x).digest('hex');
const dir='../Onderzoek-2.44/poging10/sim-23901-20/';
const current=process.argv[3]==='--actueel';
const source=current?'Moreirense S1, gecontroleerd blessuregeval':'67ca772bdc45ee6021e3dca35a4ce55c65edb347f83790e8dc3c6d25286fe09a';
const review=sha(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const file=dir+'before-3-35.v8.gz',raw=current?null:read(file);
if(!current)assert.equal(sha(raw),'e5f948419c18d863b1adc18953a17069043592276808fad5e4c7abbc4ffac528');
for(const role of ['trainer','eigenaar']){
 const {w,build}=current?{w:C.createWorld(null,23901),build:source}:deserialize(gunzipSync(raw));
 if(current){
  // Synthetic stress case, without advancing any matches. Only four players remain fit.
  w.day=1;C.academy14.open(w);w.day=18;F.saleDay9(w);w.day=w.prepared=35;
  const club=w.teams.c246;
  club.roster.slice(4).forEach(p=>p.injuredUntil=148);
  club.cash=400;
 }
 assert.equal(build,source);
 assert.ok(w.year===(current?1:3)&&w.day===35&&w.seed===23901&&w.unemployed20&&S.validWorld(w));
 const t=w.teams.c246,p=current?Y.list(w,t)[0]:t.intake14.players.find(p=>p.id==='p1hfdkdo-1');
 if(role==='trainer'){
  const contract=structuredClone(t.boss20.deal21);
  w.unemployed20.rating=t.manager;
  J.changeEmployer(w,t.id,false,true);
  w.private21.contract=contract;
  B.clubObjective(w);w.target=t.assignment.place;
  D.mandate21(w,true);H.sync(w);
 }else{
  // Standalone role fixture. The share purchase uses only the test manager's private account.
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 const q=Y.ask(w,t,t,p,current?.068:undefined,1),b=F.budgetForecast(w,t),plan=F.commitment42(w,t,p,q);
 const details={role,source,review,club:t.name,day:w.day,p:p.name,id:p.id,cash:t.cash,passes:b.passes45,
  weekly:q.weekly,fee:q.fee,home:plan.rows[0].home45,permitted:plan.ok,reason:plan.reason,block:Y.blocked(w,t,t,p,q),valid:S.validWorld(w)};
 console.log(JSON.stringify(details));
 assert.equal(t.cash,current?400:177.667);
 assert.ok(details.valid);
 if(process.argv[2])write(process.argv[2]+'/'+role+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
if(!current)assert.deepEqual(raw,read(file));
