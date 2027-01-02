// Run from the project directory. SSL_SITE can select a dated worker.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_abroad:B,core_players:U,world_market:M,world_recruitment:R,talent29:T}=await engine();
const worker=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const skills=['rating','power','aim','mass','stamina','potential'];
const out={worker,cohorts:[]};
for(const seed of [23901,23903,123]){
 const w=C.createWorld('c0',seed),t=w.teams.c0,b=B.employer42(w,'extBRA'),candidate=b.roster.find(a=>!a.young42);
 const players=Object.values(w.teams).filter(x=>x!==t).flatMap(x=>x.roster);
 const group={seed,n:players.length,byKnowledge:[],live:[],sameLevel:{},sameInterval:{}};
 out.cohorts.push(group);
 const histogram=(table,k)=>{table[k]=(table[k]||0)+1};
 for(const n of [0,40,70,85,92,97]){
  const row={n,below:0,center:0,above:0,outsideLow:0,outsideHigh:0,absError:0,width:0,predicted:0,symmetric:0};
  for(const p of players){
   const [l,h,a]=M.guess20(w,p,'rating',n),r=U.overall(p);
   assert.equal(a,U.overall(M.estimates38(w,p,n)));
   assert.ok(l>=1&&h<=99&&l<=a&&a<=h);
   row.below+=r*2<l+h;row.center+=r*2===l+h;row.above+=r*2>l+h;
   row.outsideLow+=r<l;row.outsideHigh+=r>h;
   row.absError+=Math.abs(a-r);row.width+=h-l;row.predicted+=a===r;
   row.symmetric+=a*2===l+h;
   if(r===67)histogram(group.sameLevel[n]??={},l+'–'+h);
  }
  assert.equal(row.below+row.center+row.above,players.length);
  group.byKnowledge.push(row);
 }
 t.facilities.scouting=0;
 w.day=1;
 const measure=()=>{
  const report=R.report9(w,t,candidate);
  const confidence=M.scouting20(w,candidate);
  const ranges=Object.fromEntries(skills.map(k=>[k,M.guess20(w,candidate,k)]));
  assert.equal(report.confidence,confidence);
  assert.equal(U.overall(report),ranges.rating[2]);
  const peers={};
  for(const x of players){
   const [l,h]=M.guess20(w,x,'rating',confidence);
   if(l===ranges.rating[0]&&h===ranges.rating[1])histogram(peers,U.overall(x));
  }
  group.sameInterval[confidence]=peers;
  return {day:w.day,name:candidate.name,id:candidate.id,real:U.overall(candidate),profile:report.profile,confidence,ranges}
 };
 group.live.push(measure());
 assert.ok(T.start(w,b.country,'aim',null,0,{},candidate.id));
 w.day=w.scout.due;T.complete(w);
 group.live.push(measure());
 assert.ok(group.live[1].confidence>group.live[0].confidence);
}
console.log(JSON.stringify(out,null,2));
