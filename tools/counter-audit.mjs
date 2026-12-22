// Sample each turn of fixed reference matches. Try the new decision on
// the same board. In both branches the reference coach plays the reply.
// node tools/counter-audit.mjs <unpacked 2.38> [matches] [first seed]
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [site,count='64',start='24000']=process.argv.slice(2);
const n=Number(count),first=Number(start);
assert.ok(site&&Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(first));
const {core_ai:current}=await engine();
process.env.SSL_SITE=site;
const {core_ai:reference,core_players:U,core_match:M,core_clock:K,data_clubs:{clubs}}=await engine();
const team=(id,seed)=>U.teamFrom(clubs.find(c=>c.id===id),seed);
const fixtures=[['c68','c102'],['c23','c33'],['c68','c33'],['c0','c16']];
const totals={};
function prepare(m){
  const turn=m.turn;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||turn!==m.turn)return false;
  M.autoSub(m,turn);
  return true;
}
function play(m,action){
  const side=m.turn,before=m.score.slice();
  assert.ok(M.shoot(m,action));
  while(m.phase==='rolling')M.tick(m);
  return m.score[side]-before[side]-(m.score[1-side]-before[1-side]);
}
function reply(m){
  if(m.phase!=='aim'||!prepare(m))return 0;
  return play(m,reference.direct13(m));
}
function measure(group,changed,old,now){
  const total=totals[group]??={positions:0,changed:0,old:[0,0,0],now:[0,0,0]};
  total.positions++;
  if(changed)total.changed++;
  for(const [key,[goal,next]] of Object.entries({old,now})){
    if(goal>0)total[key][0]++;
    if(goal<0)total[key][1]++;
    if(next>0)total[key][2]++;
  }
}
for(let seed=first;seed<first+n;seed++){
  const [h,a]=fixtures[seed%fixtures.length];
  const m=M.createMatch(team(h,seed),team(a,seed+7),{seed,first:Math.floor(seed/fixtures.length)%2,perHalf:20});
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  let pending;
  while(m.phase!=='done'){
    if(m.phase==='break'){
      for(const s of [0,1])M.autoSub(m,s);
      M.resumeHalf(m);
      continue;
    }
    if(!prepare(m)){
      if(pending)pending(0);
      pending=null;continue;
    }
    const trace={},before=reference.direct13(m,trace),after=current.direct13(m);
    const changed=['slot','angle','power','skip21'].some(k=>before[k]!==after[k]);
    const kind=m.kick?'aftrap':trace.finalists[0].goal===m.turn?'afwerking':'opbouw';
    const alt=changed?structuredClone(m):null;
    const goal=play(m,before);
    // Reuse the actual following turn of the reference match, never a
    // restart or a shot in another half. Do not feed the result into play.
    if(pending)pending(goal);
    const altGoal=changed?play(alt,after):goal;
    const altReply=changed&&!altGoal?reply(alt):0;
    pending=next=>{
      const old=[goal,next],now=changed?[altGoal,altReply]:old;
      measure('alle',changed,old,now);
      measure(kind,changed,old,now);
    };
    if(goal||m.phase!=='aim'){pending(0);pending=null}
  }
  if(pending)pending(0);
}
console.log(JSON.stringify({first,n,columns:['gescoord','eigen doelpunt','tegengoal volgende beurt'],totals}));
