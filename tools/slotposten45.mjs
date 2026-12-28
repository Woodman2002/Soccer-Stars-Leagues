// One copied closing only. No matches, results or inputs are changed.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F}=await engine();
const folder='../Onderzoek-2.44/poging8/sim-23901-20';
const file=folder+'/before-1-172-close.v8.gz',raw=readFileSync(file);
const {w,build}=deserialize(gunzipSync(raw));
assert.equal(build,'7a0b45bdd842ce9549778c78fb523c9a18d39386aa411b279c8955b50ee3c43a');
const actual=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
assert.ok(w.finished&&w.year===1&&w.day===172&&w.seed===23901&&w.unemployed20);
const ids=Object.keys(w.teams);
const info=Object.fromEntries(ids.map(id=>{
 const t=w.teams[id],b=F.budgetForecast(w,t);
 return [id,{staff:Math.round(F.marketIncome(w,t)*(.008+t.manager*.000067)),prior:t.flows?.staff20||0,
  operations:F.round9(b.operations-b.planned37),merit:b.merit,sponsor:F.sponsor9(w,t),
  plan:F.commitment42(w,t).rows[0],bonuses:b.bonuses45}];
}));
assert.ok(C.newSeason(w));
const summary={source:build,review:actual,clubs:ids.length,staff:0,operations:0,merit:0,sponsor:0,range:0,locked:0};
for(const id of ids){
 const t=w.teams[id],b=t.ledger,k=info[id];
 const staff=F.round9(k.prior-(b.staff20||0));
 summary.staff+=Number(staff!==k.staff);
 summary.operations+=Number(F.round9(b.operating)!==k.operations);
 summary.merit+=Number(k.merit!==b.merit);
 summary.sponsor+=Number(F.round9(b.sponsor20||0)!==k.sponsor);
 summary.range+=Number(k.plan.upside!==k.plan.cash||k.plan.cash!==k.plan.downside);
 summary.locked+=k.bonuses||0;
 if(id==='c89')summary.pauli={staff,expected:k.staff,merit:k.merit,closing:b.closing};
}
console.log(JSON.stringify(summary));
assert.ok(raw.equals(readFileSync(file)));
assert.equal(summary.clubs,272);
if(actual!==build){
 for(const k of ['staff','operations','merit','sponsor','range'])assert.equal(summary[k],0,k);
 assert.ok(summary.locked>0);
}else{
 assert.equal(summary.operations,42);
 assert.equal(summary.pauli.staff,21);
}
