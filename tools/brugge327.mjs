// Vaste ploegen op dezelfde ochtend. Geen wijziging van de gespeelde carrière.
// Het betreft losse duels, zonder inzet van latere wedstrijden of voorkennis van de kalender.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const [base,site,round,year='5',n='12',who='c205']=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const data=file(join(base,'before-'+year+'-27.v8.gz'));
const {w,build}=deserialize(unpack(data));
assert.equal(digest(file(join(site,'world/game-worker.js'))),build);
assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[+year,27,23901,20]);
process.env.SSL_SITE=site;
const {world_career:C}=await engine();
process.env.SSL_SITE=round;
const {core_ai:A,core_match:M,core_players:P}=await engine('world/game-round.js');
const active=Object.values(w.teams);
const ref=w.teams[who];
const games=w.fixtures.filter(f=>f.type==='league'&&f.day===27);
assert.ok(ref&&games.length);
const prepared=new Map();
for(const f of games.filter(f=>[f.h,f.a].some(id=>w.teams[id].country===ref.country&&w.teams[id].division===ref.division))){
 for(const t of C.matchTeams(w,f)){
  assert(!prepared.has(t.id)&&t.roster.length>=5);
  prepared.set(t.id,{...t,roster:t.roster.map(({life20,development,...profile})=>profile)});
 }
}
assert.equal(prepared.size,active.filter(t=>t.country===ref.country&&t.division===ref.division&&!t.pending22).length);
assert(prepared.has(who)&&prepared.size>=5);
const state=digest(JSON.stringify([...prepared.values()]));
console.log(JSON.stringify({bron:digest(data),build,ronde:digest(file(join(round,'world/game-round.js'))),state,
 year:+year,who,teams:[...prepared.values()].map(t=>({id:t.id,naam:t.name,trainer:t.manager,
 spelers:t.roster.map(p=>[p.id,p.name,P.overall(p),p.power,p.aim,p.mass,p.stamina,p.fit])}))}));
for(const [id,t] of prepared){
 if(id===who)continue;
 for(let j=0;j<+n;j++){
  const seed=41721+j;
  for(let side=0;side<2;side++)for(let kickoff=0;kickoff<2;kickoff++){
   const pair=[prepared.get(who),t];
   const m=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:kickoff});
   M.setupCoaches(m,[]);
   assert.equal(m.clock.regular,120*240);
   assert.ok(!m.quick13&&!m.ko&&!m.decider);
   const layout=m.teams.map(v=>v.shapeName22);
   const open=m.on.map((a,s)=>a.map(i=>P.overall(m.teams[s].roster[i])));
   A.simulate(m);
   assert.equal(m.phase,'done');
   assert.equal(m.half,2);
   assert.ok(m.clock.elapsed>=m.clock.regular);
   const groups=[side,1-side].map(s=>({score:m.score[s],shots:m.stats[s][2],on:m.stats[s][3],
    xg:m.expected[s][1],opening:layout[s],vijf:open[s]}));
   console.log(JSON.stringify({id,seed,side,first:side^kickoff,groups}));
  }
 }
}
assert.equal(state,digest(JSON.stringify([...prepared.values()])));
