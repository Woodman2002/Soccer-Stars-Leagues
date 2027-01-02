// Re-run just the actual registration morning. No inserted player, promise
// or income. The control-121 snapshot was taken after the last open bids.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_loans:L,world_competitions:T}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const stamp=body=>createHash('sha256').update(body).digest('hex');
const [file,out,selected]=process.argv.slice(2);
assert.ok(file&&out,'node tools/terugroep49.mjs controle-proef-6.v8.gz resultaat.json [naam]');
const zip=read(file);
assert.equal(stamp(zip),'5f9d7b1bfe240a704dba751b18e96c812e3bb8c991ef562d8e351b693a884264');
const test=stamp(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const data=deserialize(unpack(zip)),{w}=data,t=w.teams.c58;
assert.equal(w.day,17);assert.equal(w.prepared,17);assert.equal(t.name,'Sheffield United');
assert.ok(S.validWorld(w));assert.notEqual(w.registered42,w.year);assert.equal(T.registrationGap42(w,t),1);
const input={source:data.build,hash:stamp(zip),test,year:data.year,day:data.day};
const roster=()=>Object.fromEntries(Object.values(w.teams).map(a=>[a.id,a.roster.map(p=>p.id)]));
const bookings=()=>Object.fromEntries(Object.values(w.teams).map(a=>[a.id,a.cash]));
const players=L.onLoan22(w,t).map(p=>({p,tenant:Object.values(w.teams).find(t=>t.roster.includes(p))}));
const choice=players.map(({p,tenant:q})=>({id:p.id,name:p.name,from:q.id,club:q.name,weekly:p.week17,share:p.loan.share,
 weeks:52*L.remaining42(w,p),extra:F.round9(52*L.remaining42(w,p)*p.loan.share*p.week17),
 terms:p.loan.pact27,eligible:L.eligible27(w,q,p,1),payout:L.settlement42(w,p.loan,1).net,minutes:L.progress27(w,q,p).available}));
function record(t){
 const b=F.budgetForecast(w,t),line=F.bridgeLine44(w,t);
 return {club:t.name,active:!t.pending22,gap:T.registrationGap42(w,t),size:t.roster.length,cash:t.cash,
  week:F.round9(b.weekly),annual:b.payroll,nextDay:line.day,receipts:line.receipts,claims:line.claims,
  bills:line.obligations,secured:line.secured,closing:b.closing,bankEnd:line.bankEnd44};
}
const parties=[t,...players.map(x=>x.tenant)];
const before=parties.map(record),clubs=roster(),balances=bookings();

if(selected){
 const {p,tenant}=players.find(x=>x.p.name===selected);
 assert.ok(L.end27(w,tenant,p,1));
}
C.advance(w,{until:17,stop:false});
assert.equal(w.registered42,w.year);assert.equal(w.day,18);
assert.ok(S.validWorld(w));assert.deepEqual(bookings(),balances);
const newClubs=roster(),touched=Object.keys(clubs).filter(k=>clubs[k].join()!==newClubs[k].join());
const moved=players.filter(x=>t.roster.includes(x.p)).map(x=>({name:x.p.name,from:x.tenant.id,result:x.p.life20.events.at(-1)}));
const absent=Object.values(w.teams).filter(x=>x.pending22).map(t=>t.name);
const after=parties.map(record);
assert.equal(Math.round(before.reduce((s,t)=>s+t.annual,0)*1000),Math.round(after.reduce((s,t)=>s+t.annual,0)*1000));
console.log(JSON.stringify({input,choice:choice.map(({terms,...x})=>x),before:before[0],after:after[0],touched,moved,absent},null,2));
write(out,JSON.stringify({input,choice,before,after,touched,moved,absent},null,2)+'\n');
