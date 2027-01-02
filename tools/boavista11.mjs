// Laatste inschrijfdag van Boavista in de meetreeks 68. Bereken één dag
// op een eigen kopie en vergelijk met de echte stand de volgende ochtend.
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const src=resolve(process.argv[2]);
process.env.SSL_SITE=resolve(src,'../site');
const {world_career:C,world_competitions:K,world_market:M,world_licence:V,world_loans:L,
 world_recruitment:R,world_coach_finance:F,talent29:Y}=await engine();
const id='c271';
const build=createHash('sha256').update(readFileSync(join(process.env.SSL_SITE,'world/game-worker.js'))).digest('hex');
const read=file=>{
 const raw=readFileSync(join(src,file));
 return file.endsWith('.gz')?gunzipSync(raw):raw;
};
const snapshot=file=>{
 const {w,build:source}=deserialize(read(file));
 assert.equal(build,source);
 assert.ok(w.exact&&w.unemployed20&&!w.owner21?.active&&!w.coach);
 return w;
};
const eur=x=>Math.round(x*1000);
function inspect(w){
 const t=w.teams[id];
 const roster=t.roster.map(p=>[p.id,p.name,p.contract,p.loan?.owner]);
 const plan=R.registration43(w,t);
 const result={year:w.year,day:w.day,name:t.name,window:M.windowOpen(w),
  registration:K.registrationPeriod30(w,t.country),gap:K.registrationGap42(w,t),
  count:t.roster.length,cash:eur(t.cash),arrears:eur(F.arrears45(w,t)),
  scheduled:w.fixtures.filter(f=>!['intl','friendly'].includes(f.type)&&(f.h===id||f.a===id)).length,
  pending:!!t.pending22,closed:!!t.insolvent22,ban:V.banned(t,w.year),
  standard:t.watch11?.level,ownedLoans:L.onLoan22(w,t).length,incoming:M.commitments14(w,t).incoming.length,
  outlook:[plan.year,plan.players.length,plan.missing]};
 console.log(result,roster);
 return result;
}
console.log(build);
for(const [file,count] of [['before-3-17.v8.gz',5],['before-3-164.v8.gz',5],['after-3.v8',4]]){
 const row=inspect(snapshot(file));
 assert.equal(row.count,count);
}
const w=snapshot('before-4-17.v8.gz'),t=w.teams[id],before=inspect(w);
assert.ok(before.window&&before.registration&&before.ban&&!before.pending&&!before.closed);
assert.equal(before.gap,2);
assert.equal(before.scheduled,3);
assert.equal(before.ownedLoans+before.incoming,0);
for(const [route,result] of [
 ['koop',M.permitBid11(w,t,1,0,.001)],
 ['transfervrij',M.permitBid11(w,t,0,0,.001)],
 ['huur',V.permit11(w,t,'loan',0,0)]]){
 assert.equal(result.ok,false);
 console.log(route,result.reason);
}
const school=Y.list(w,t);
console.log('Eigen opleiding',school.length);
for(const p of school){
 const reason=Y.blocked(w,t,t,p,Y.ask(w,t,t,p));
 console.log(p.id,p.name,reason);
 assert.ok(reason);
}
C.advance(w,{until:17,stop:false});
const after=inspect(w);
assert.ok(after.window&&!after.registration&&after.pending&&!after.closed);
assert.equal(after.day,18);
assert.equal(after.scheduled,0);
assert.equal(after.gap,2);
assert.equal(K.enrol22(w,t),false);
const actual=JSON.parse(read('wacht-4-18.json.gz'));
assert.equal(actual.build,build);
const saved=actual.clubs.find(c=>c.id===id);
assert.ok(actual.registered);
for(const key of ['gap','pending','ban','closed'])assert.equal(saved[key],after[key]);
// wachtkamer.mjs schrijft geen telvelden bij een lege kalender.
assert.equal(saved.scheduled??0,after.scheduled);
assert.deepEqual(saved.contracts.map(row=>row[0]),t.roster.map(p=>p.id));
assert.deepEqual(after.outlook,[5,1,4]);
for(const key of ['cash','arrears'])assert.equal(eur(saved[key]),after[key]);
console.log('Dag 18 sluit aan',saved.name,saved.cash,saved.pending);
