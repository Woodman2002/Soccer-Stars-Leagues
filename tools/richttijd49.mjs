// Two versions choose from the identical visible position. Alternate the order,
// then reverse it. Measure the main thread only. No trace, clone, clock or
// simulation of the resulting shot is part of the measured decision.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
const dirs=process.argv.slice(2);
assert.equal(dirs.length,2,'node tools/richttijd49.mjs <oude site> <nieuwe site>');
const file='world/game-round.js',round=[],hash=[];
for(const dir of dirs){
 process.env.SSL_SITE=dir;
 hash.push(createHash('sha256').update(readFileSync(dir+'/'+file)).digest('hex'));
 round.push(await engine(file));
}
assert.notEqual(...hash);
const {data_clubs:B,core_players:Q}=await engine();
const cases=[['c103','c33'],['c68','c33'],['c103','c32'],['c23','c33'],['c23','c2'],['c103','c102']];
console.log(JSON.stringify({version:process.versions.node,hash,unit:'microseconds',cases}));
const measure=(ai,position)=>{
 const start=process.threadCpuUsage();
 const move=ai.computerShot(position);
 const {user,system}=process.threadCpuUsage(start);
 return [move,user+system];
};
for(const seed of [23899,23901,23902])for(const [i,ids] of cases.entries()){
 // One unreported opening match per version warms the code.
 if(seed===23899&&i>=2)continue;
 const lead=(i+seed)%2;
 const {core_clock:K,core_match:M}=round[lead];
 const [a,b]=ids.map((id,j)=>Q.teamFrom(B.clubs.find(x=>x.id===id),seed+7*j));
 const m=M.createMatch(a,b,{seed,perHalf:20,first:seed%2});
 M.setupCoaches(m,[]);m.coaches17=[true,true];
 const decisions=[];
 while(m.phase!=='done'){
  assert.ok(m.count<500);
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const s=m.turn,count=m.count;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  M.autoSub(m,s);
  const first=(i+seed+decisions.length)%2;
  const moves=[],times=[[],[]];
  for(const z of [first,1-first,1-first,first]){
   const [move,time]=measure(round[z].core_ai,structuredClone(m));
   if(moves[z])assert.deepEqual(move,moves[z]);
   moves[z]=move;
   times[z].push(time);
  }
  assert.deepEqual(round[lead].core_ai.computerShot(m),moves[lead]);
  const key=({slot,angle,power,skip21})=>JSON.stringify([slot,angle,power,!!skip21]);
  decisions.push({count,s,first,times,same:key(moves[0])===key(moves[1])});
  assert.ok(M.shoot(m,moves[lead]));
  while(m.phase==='rolling')M.tick(m);
 }
 if(seed!==23899)console.log(JSON.stringify({lead,seed,ids,score:m.score,decisions}));
}
