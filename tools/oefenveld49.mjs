// One hypothetical friendly per copy. Keep the actual career match,
// including the first team's stance, context, readiness and opponent data.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {engine} from '../tests/bundle.mjs';

const root=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const {world_career:C,world_competitions:T}=await engine();
const {core_ai:A,core_match:M,core_physics:F}=await engine('world/game-round.js');
const list=[
 ['Real–Helmond','c103','c33'],['Bayern–Helmond','c68','c33'],
 ['Real–MVV','c103','c32'],['Roda–Helmond','c23','c33'],['Roda–TOP','c23','c30'],
 ['Roda–Ajax','c23','c2'],['Real–Barcelona','c103','c102']
];
const first=Number(process.argv[2]||23901),amount=Number(process.argv[3]||16);
assert.ok(Number.isInteger(amount)&&amount>0&&Number.isInteger(first));
console.log(JSON.stringify({first,amount,list,bundles:['worker','round'].map(n=>hash(file(root+'/world/game-'+n+'.js')))}));
for(let seed=first;seed<first+amount;seed++){
 const base=C.createWorld(null,seed);
 base.perHalf=20;
 for(const [name,left,right] of list){
  let players;
  for(const side of [0,1]){
   const w=structuredClone(base);
   const f=T.fixture(w,w.day,side?right:left,side?left:right,'friendly','Niveau');
   const m=C.matchFor(w,f);
   assert.equal(m.clock.regular,240*F.HZ);
   assert.ok(m.open18?.every(Boolean));
   const original=structuredClone(m);
   M.setupCoaches(m,[]);
   assert.deepEqual(m,original,'tweede openingskeuze in een carrièreduel');
   const order=[side,1-side],read=arr=>order.map(i=>arr[i]);
   const team=hash(JSON.stringify(read(m.teams).map(t=>t.roster.map(p=>[p.id,p.aim,p.mass,p.stamina,p.power,p.fit,p.readiness12]))));
   players??=team;
   assert.equal(team,players);
   const opening=read(m.open18).map(x=>x.name);
   const before=hash(JSON.stringify(m.board));
   A.simulate(m);
   assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
   assert.deepEqual(f.sc,m.score);
   assert.deepEqual(f.stats,m.stats);
   assert.deepEqual(f.expected,m.expected);
   assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
   if(seed===first){
    for(const exact of [true,false]){
     const copy=structuredClone(base);
     const other=T.fixture(copy,f.day,f.h,f.a,f.type,f.code);
     assert.equal(other.id,f.id);
     assert.ok(C.simulateFixture(copy,other,exact));
     for(const k of ['sc','stats','expected'])assert.deepEqual(other[k],f[k]);
    }
   }
   console.log(JSON.stringify({seed,name,side,first:+(original.first!==side),id:f.id,field:original.seed,team,opening,before,
    score:read(f.sc),stats:read(f.stats),expected:read(f.expected),verified:seed===first}));
  }
 }
}
