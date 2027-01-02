// Isolated invoice treatment using the original 2.43 worker. No new
// season simulated here. All other day-one bills remain in both copies.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {engine} from '../tests/bundle.mjs';

const raw=file(process.argv[2]);
const archive=name=>JSON.parse(file(new URL('../docs/meting-3.0/markt/'+name,import.meta.url)));
const prior=archive('vrijewinst243.json');
const full=JSON.parse(file(process.argv[3]));
assert.deepEqual(full.volgende_dag,[3,0]);
assert.deepEqual(full.ketens,prior.ketens);
assert.deepEqual([full.alle,full.snel],[14,3]);
for(const [key,hash] of Object.entries(prior.blokken))assert.equal(full.blokken[key],hash);
const extra=Object.fromEntries(Object.entries(full.blokken).filter(([k])=>!(k in prior.blokken)));
assert.deepEqual(Object.keys(extra),[126,140,154,168].map(d=>'periode-2-'+d+'.jsonl.gz'));
const continuation={through:full.volgende_dag,count:full.alle,fast:full.snel,extra};
const ledger=archive('koster-rekeningen.json');
const sha=data=>createHash('sha256').update(data).digest('hex');
const build=sha(file(resolve(process.env.SSL_SITE,'world/game-worker.js')));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
const {world_deals:D}=await engine();
const player='p1er2h9s-2',people=['c49','c47','c44'];
const val=n=>Math.round((n||0)*1000);
function run(remove){
 const read=deserialize(gunzipSync(raw));
 assert.equal(read.node,process.versions.node);assert.equal(read.build,build);
 const w=read.w;
 assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[3,0,23901,20]);
 const chain=w.globe20.transfers.filter(x=>x[2]===player&&x[0]===2&&x[1]<=27).reverse();
 assert.deepEqual(chain,ledger.moves);
 const who=b=>b.name===chain[0][3];
 const bills=w.globe20.bills.filter(who);
 assert.deepEqual(bills.map(x=>[x.from,x.to,x.year,x.day,x.conditional,x.base,x.amount]),
  [['c49','c47',3,1,true,1,97],['c47','c44',3,1,true,1,116]]);
 assert.deepEqual(bills,ledger.bills);
 if(remove)w.globe20.bills=w.globe20.bills.filter(b=>!who(b));
 const snapshot=()=>Object.fromEntries(people.map(id=>{
  const t=w.teams[id];
  return [id,{name:t.name,tier:t.division+1,cash:val(t.cash),term:val(t.flows?.term20)}];
 }));
 const source=snapshot();
 D.day20(w);
 assert.equal(w.globe20.bills.filter(who).length,remove?0:2);
 const start=snapshot();
 w.day=1;
 D.day20(w);
 assert.equal(w.globe20.bills.filter(who).length,0);
 const end=snapshot();
 D.day20(w);
 const repeated=snapshot();
 assert.deepEqual(repeated,end);
 return {source,start,end,repeated,bills:remove?[]:bills};
}
const without=run(true),withBills=run(false);
assert.deepEqual(without.source,withBills.source);
assert.deepEqual(without.start,withBills.start);
const effects={};
for(const id of people){
 const due=withBills.bills.filter(b=>withBills.start[b.to].tier<=b.base);
 const amount=due.reduce((sum,b)=>sum+val(b.amount)*((b.from===id)-(b.to===id)),0);
 const actual=withBills.end[id],check=without.end[id];
 assert.equal(actual.term-check.term,amount);
 assert.equal(actual.cash-check.cash,amount);
 effects[id]={name:actual.name,tier:actual.tier,amount};
}
assert.equal(people.reduce((s,id)=>s+effects[id].amount,0),0);
console.log(JSON.stringify({build,snapshot:sha(raw),node:process.versions.node,continuation,effects,withBills,without},null,2));
