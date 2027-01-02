// Test de zomer na een al vaststaande degradatie. Elke route begint
// op een ongewijzigde ochtend. Alleen de aparte controles gebruiken de oude raming.
import {engine} from '../tests/bundle.mjs';
import {zonderNiveau49} from './venloniveau49.mjs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
const [dir,day,route]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const c='c28';
assert(['actueel','controle'].includes(route)&&[153,154].includes(+day));
const {world_career:C,world_competitions:T,world_emergency:E,world_licence:V,core_players:Q}=await engine(
 undefined,undefined,route==='controle'?s=>zonderNiveau49(s,c):undefined);
const {build:old,w}=deserialize(unpack(file(dir+'/voor-'+day+'.v8.gz')));
assert.deepEqual([old,w.seed,w.year,w.day,w.perHalf,w.exact,!!w.unemployed20],
 ['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',23901,4,+day,20,true,true]);
const bron=digest(JSON.stringify(w));
const euro=x=>Math.round(x*1000);
const names=new Map(Object.values(w.teams).flatMap(t=>t.roster.map(p=>[p.id,p.name])));
const pact=q=>[names.get(q.id),q.id,euro(q.weekly),euro(q.signing??q.sign??0),q.years];
function check(){
 const t=w.teams[c],r=t.roster.filter(p=>E.registered(t,p));
 const fixtures=w.fixtures.filter(f=>[f.h,f.a].includes(c)&&!f.withdrawn22&&!['friendly','intl'].includes(f.type));
 assert.equal(t.name,'VVV-Venlo');
 assert(w.fixtures.every(f=>!f.sc||!f.quick13));
 return {jaar:w.year,dag:w.day,slot:!!w.finished,divisie:t.division+1,kas:euro(t.cash),verbod:V.banned(t,w.year),
  schuld:euro((t.playerDue11||0)+(t.salaryDue22||0)),duels:fixtures.length,wacht:!!t.pending22,
  inzetbaar:r.filter(p=>E.playable(w,t,p)).length,tekort:T.registrationGap42(w,t),
  selectie:r.map(p=>[p.name,p.id,euro(Q.wage(p)),p.loan?.owner]),
  getekend:(w.summer42||[]).filter(q=>q.to===c).map(pact),open:(w.preBids42||[]).filter(q=>q.to===c).map(pact)};
}
const moments=[check()];
function next(){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.ok(w.finished||w.day===d+1);
 moments.push(check());
}
while(!w.finished&&w.day<=172)next();
assert(w.finished&&C.newSeason(w)&&w.year===5&&w.day===0);
moments.push(check());
while(w.day<18)next();
assert.equal(w.registered42,5);
console.log(JSON.stringify({bron,build,route,day:+day,moments}));
