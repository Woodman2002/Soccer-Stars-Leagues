// Compare two separately recorded test series. Check exactly what reached
// each kickoff instead of equating the trial name with a career fixture.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const [path,archive]=process.argv.slice(2);
const root=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const game=hash(file(root+'/world/game-round.js'));
const {world_career:C,world_competitions:T}=await engine();
const {core_match:M}=await engine('world/game-round.js');
const read=text=>text.trim().split('\n').map(s=>JSON.parse(s));
const [h,...rows]=read(file(path,'utf8'));
assert.equal(h.game,game);
assert.equal(h.amount,16);
assert.equal(h.first,23901);
const shared=new Set(['Real–MVV','Roda–Ajax']);
const matches=new Map();
let info;
for(const row of read(gunzipSync(file(archive)).toString())){
 if(row.game){info=row;assert.equal(info.game,game);continue}
 if(info.exhibition||!shared.has(row.name))continue;
 const key=row.seed+row.name;
 assert.ok(!matches.has(key));
 matches.set(key,{...row,info});
}
assert.equal(matches.size,h.amount*2);

function pair(w,fixture){
 const f=T.fixture(w,0,...fixture.slice(1,3),'friendly','Niveau');
 const m=C.matchFor(w,f);
 assert.ok(m.open18);
 return {id:f.id,first:m.first,teams:m.teams};
}
function strip(team){
 const {formation,shapeName22,...rest}=team;
 return rest;
}
function start(pair,side,first,seed){
 const m=M.createMatch(pair.teams[side],pair.teams[1-side],{seed,perHalf:20,first:first^side});
 M.setupCoaches(m,[]);
 m.coaches17=[true,true];
 return m;
}
function roster(pair){
 return hash(JSON.stringify(pair.teams.map(t=>t.roster.map(p=>[p.id,p.power,p.aim,p.mass,p.stamina,p.fit]))));
}
console.log('seed,groep,plaats,aftrap,duel1,duel2,eerst1,eerst2,formatie_gelijk,bord_gelijk,verloop_gelijk,voor1,tegen1,voor2,tegen2');
for(let seed=h.first;seed<h.first+h.amount;seed++){
 const w=C.createWorld(null,seed);
 for(const name of shared){
  const one=rows.find(r=>r.seed===seed&&r.name===name),two=matches.get(seed+name);
  assert.equal(one.results.length,4);
  assert.equal(two.results.length,4);
  const a=h.cases.findIndex(c=>c[0]===name),b=two.info.cases.findIndex(c=>c[0]===name);
  // All preceding fixtures have a unique ID, even when their teams
  // are not involved here. Rebuild both sequences independently.
  const prepare=(cases,n)=>{
   const copy=structuredClone(w);
   let outcome;
   for(const c of cases.slice(0,n+1))outcome=pair(copy,c);
   return outcome;
  };
  const x=prepare(h.cases,a),y=prepare(two.info.cases,b);
  assert.deepEqual(x.teams.map(strip),y.teams.map(strip));
  const form=x.teams.every((t,i)=>JSON.stringify(t.formation)===JSON.stringify(y.teams[i].formation));
  for(const u of one.results){
   const {side,first}=u,v=two.results.find(r=>r.first===first&&r.side===side);
   assert.equal(roster(x),u.teams);
   assert.equal(roster(y),v.teams);
   assert.deepEqual(u.trainer,v.trainer);
   const p=start(x,side,first,seed),q=start(y,side,first,seed);
   const same=JSON.stringify(p.board)===JSON.stringify(q.board);
   const motion=u.motion===v.motion;
   if(same){
    assert.deepEqual(p,q);
    assert.ok(motion);
    assert.deepEqual(u.score,v.score);
   }
   console.log([seed,name,side,first,x.id,y.id,x.first,y.first,+form,+same,+motion,...u.score,...v.score].join(','));
  }
 }
}
