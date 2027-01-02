// Leg de twee volledige rekeningen naast de beknopte jaarregels uit dezelfde wereld.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const first=file(process.argv[2]), second=file(process.argv[3]);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const {w,build}=deserialize(unpack(second));
assert.equal(hash(file(process.env.SSL_SITE+'/world/game-worker.js')),build);
const before=deserialize(unpack(first));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.deepEqual([w.seed,w.perHalf,w.year,w.day,w.club,w.unemployed20||null],[23901,20,3,0,'c0',null]);
const club='c211', t=w.teams[club];
assert.equal(before.build,build);
const a=before.w;
assert.deepEqual([a.seed,a.perHalf,a.year,a.club],[23901,20,2,'c0']);
assert.ok(a.day>=0&&a.day<=172);
const items=[a.teams[club].ledger,t.ledger];
assert.deepEqual([items[0].year,items[0].opening,items[0].closing],[1,1060.171,144.366]);
assert.deepEqual(a.history[0].clubs[club].money,w.history[1].clubs[club].money);
const rows=w.history.slice().reverse().map(h=>{
 const x=h.clubs[club];
 assert.ok(x);
 return {seizoen:h.year,klasse:x.division+1,plaats:x.place,volgende:x.next+1,punten:x.points42,
  club:club,naam:t.name,kaart:x.money,toezicht:x.licence?.action};
});
assert.deepEqual(rows.map(x=>x.seizoen),[1,2]);
assert.deepEqual([t.ledger.year,t.ledger.closing,t.cash],[2,741.043,741.043]);
for(const [i,b] of items.entries()){
 assert.deepEqual(rows[i].kaart.slice(0,5),[b.closing,b.payroll,b.europe,b.sales||0,b.signings||0]);
}
const {world_career:C,world_finance:F}=await engine();
const newWorld=C.createWorld('c0',23901);
const team=newWorld.teams[club],forecast=F.budgetForecast(newWorld,team);
assert.equal(team.name,t.name);
assert.deepEqual([team.cash,Math.round(forecast.closing*1000),team.roster.length],[1060.171,1186984,9]);
const opening={kas:team.cash,raming:forecast.closing,loon:forecast.payroll,selectie:team.roster.length};
console.log(JSON.stringify({build,opening,bron:[hash(first),hash(second)],dag:a.day,rows,boeken:items}));
