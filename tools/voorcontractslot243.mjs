// Historische herhaling van 2.43. Twee bewaarde meetstanden, geen nieuwe
// competitie. Alleen de twee wedstrijddagen zonder duels worden overgedaan.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [earlyFile,summerFile]=process.argv.slice(2);
const sha=data=>createHash('sha256').update(data).digest('hex');
const build=sha(file(process.env.SSL_SITE+'/world/game-worker.js'));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
const {world_career:C,world_market:M,world_deals:D}=await engine();
const early=file(earlyFile),summer=file(summerFile);
function saved(data,year,day){
 const {w,node,build:id}=deserialize(unpack(data));
 assert.equal(node,process.versions.node);assert.equal(id,build);
 assert.deepEqual([w.seed,w.year,w.day,w.perHalf],[23901,year,day,20]);
 return w;
}
const final=saved(summer,3,0);
const w=saved(early,2,126);
const initial=w.summer42.map(q=>({...q}));
assert.equal(initial.length,87);
const pid='pk0ypwd-4',buyer=w.teams.c116,prior=w.teams.c79;
const pending=w.preBids42.find(r=>r.id===pid);
assert.ok(pending&&pending.from===prior.id&&pending.to===buyer.id);
assert.equal(pending.day,125);assert.equal(pending.due,127);
assert.equal(w.fixtures.filter(f=>f.day>=126&&f.day<=127).length,0);
const euro=n=>Math.round(n*1000);
const money=()=>[euro(buyer.cash),euro(buyer.flows.fees)];
const run=world=>C.advance(world,{until:127,stop:false});
const resolve=M.resolvePre42;
let payment;
M.resolvePre42=function(world){
 assert.equal(world,w);
 const amount=money();
 const result=resolve.call(this,world);
 const x=w.summer42.find(q=>q.id===pid);
 if(x&&!payment){
  assert.equal(w.day,127);
  assert.deepEqual([x.from,x.to,x.weekly,x.signing,x.role,x.years],
   [pending.from,pending.to,pending.weekly,pending.sign,pending.role,pending.years]);
  const after=money(),fee=euro(x.signing);
  assert.deepEqual(after,[amount[0]-fee,amount[1]+fee]);
  assert.ok(prior.roster.some(p=>p.id===pid)&&!buyer.roster.some(p=>p.id===pid));
  payment={before:amount,after,fee,player:pid};
 }
 return result;
};
try{run(w)}finally{M.resolvePre42=resolve}
assert.ok(payment&&w.day===128);
const control=saved(early,2,126);
run(control);
const signature=sha(JSON.stringify(w));
assert.equal(signature,sha(JSON.stringify(control)));
const queue=new Map(w.summer42.map(q=>[q.id,q]));
for(const x of initial)assert.deepEqual(queue.get(x.id),x);
const archived=final.globe20.retired.filter(x=>x[3]&&JSON.parse(x[9]).end26===2);
const cases=[];
for(const [id,name,,age,,,,,club,life] of archived){
 const story=JSON.parse(life),events=story.events.filter(e=>e[0]===2&&e[2]==='Voorcontract');
 if(!events.length)continue;
 assert.equal(events.length,1);
 const [,day,,to,weekly]=events[0];
 const q=queue.get(id);
 assert.deepEqual([q.id,q.year,q.day,q.from,q.to,q.weekly,q.start,q.fee],[id,2,day,club,to,weekly,173,0]);
 assert.ok(!story.outside&&!story.job29);
 assert.equal(!!final.teams[to].insolvent22,false);
 assert.equal(!!final.teams[club].insolvent22,false);
 assert.equal(D.linked21(final,to,club),false);
 assert.ok(!final.free.some(r=>r.id===id));
 assert.ok(!final.globe20.transfers.some(t=>t[2]===id&&t[0]===3));
 cases.push({id,name,age,day,club,old:final.teams[club].name,to,buyer:final.teams[to].name,
  weekly:euro(weekly),bonus:euro(q.signing),years:q.years,role:q.role,stop:story.end26});
}
assert.equal(cases.length,2);
assert.ok(!final.summer42.length);
console.log(JSON.stringify({build,node:process.versions.node,seed:w.seed,opening:sha(early),summer:sha(summer),
 checked:signature,pending,payment,cases,
 signatures:initial.map(q=>[q.id,q.from,q.to,q.day,euro(q.weekly),euro(q.signing),q.years,q.role])},null,1));
