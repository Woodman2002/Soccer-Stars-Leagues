// Meet drie kredietbesluiten op een onafhankelijke kopie van dezelfde ochtend.
// node tools/jeugdkrediet49.mjs voor7.gz
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_licence:L,world_finance:F,talent29:T}=await engine();
const {world_storage:S}=await engine('ui/game.js','world/lineups.js');
const input=file(process.argv[2]);
const outcomes=[];
for(const mode of ['geen','stil','gemeld']){
 const w=deserialize(gunzipSync(input)),t=w.teams.c61;
 assert.deepEqual([w.year,w.day,w.seed,t.name],[8,7,23901,'Portsmouth']);
 assert.ok(S.validWorld(w));
 if(mode!=='geen')for(const [id,buyer,due] of [['pr20u52-0','c42',9],['pjro4nd-2','c40',10]]){
  const p=T.list(w,t).find(x=>x.id===id),b=w.teams[buyer],q=T.ask(w,b,t,p,undefined,1);
  assert.ok(!p.race29&&T.seen(w,b,t,p));
  assert.equal(T.offer(w,b,t,p,q.weekly,1,true),'');
  const race=p.race29;
  assert.equal(race.due,due);
  assert.equal(race.offers.length,1);
  assert.ok(!race.offers[0].notice&&!T.invitations44(race).includes(t.id));
  // Het enige verschil met de stille biedingen is de melding aan de opleider.
  if(mode==='gemeld')race.offers[0].notice=1;
  console.log(mode,p.name,b.name,race.due,race.offers[0]);
 }
 assert.ok(S.validWorld(w));
 const q=F.agree11(w,t),plan=L.registrationLoan49(w,t,q);
 assert.equal(q.amount,64);
 const races=JSON.stringify(T.list(w,t).map(p=>p.race29));
 L.distress22(w);
 assert.equal(JSON.stringify(T.list(w,t).map(p=>p.race29)),races);
 assert.ok(S.validWorld(w));
 const result={plan,cash:t.cash,debt:t.debt20||0,level:t.watch11?.level,salary:t.salaryDue22};
 console.log(mode,JSON.stringify(result));
 outcomes.push(result);
}
const [none,hidden,reported]=outcomes;
assert.equal(none.debt,64);
assert.equal(reported.debt,0);
assert.deepEqual(hidden,none);
