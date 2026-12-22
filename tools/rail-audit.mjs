// Run with SSL_SITE set to either unpacked release. Compare isolated turns
// from a 720 × 1560 recording. No replay data or original match seed.
// Keep the coordinates, match time and shooter fitness paired. Other
// attributes and both managers come from normal quick-match team generation.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const {core_ai:A,core_match:M,core_players:U,core_physics:P,core_clock:K,
       core_random:{random},data_clubs:{clubs}}=await engine();
const team=(id,seed)=>U.teamFrom(clubs.find(c=>c.id===id),seed);
const scenes=[
  {minute:'30:51',half:1,score:[0,0],elapsed:28.5,count:16,fit:98,
   points:[[80,461],[114,538],[446,946],[281,1032],[533,1154],
           [205,314],[513,318],[489,411],[324,1323],[271.5,776],[494,893.5]]},
  {minute:'74:34',half:2,score:[2,1],elapsed:73.3,count:38,fit:82,
   points:[[164,633],[521,636],[281,795],[238.5,877.5],[370,1224],
           [79,372],[456,335.5],[436,685],[144,762],[600.5,483],[616.5,565]]}
];

function position(scene,id,seed,coach){
  const {half,score,elapsed,count,fit,points}=scene;
  const m=M.createMatch(team('c68',seed),team(id,seed+7),{seed,first:1,perHalf:20});
  Object.assign(m,{half,count,kick:false,score:score.slice(),coaches17:[false,true]});
  m.clock.elapsed=Math.round(elapsed*m.clock.regular/90);
  // Slot 9 is the shooter in both reconstructions. The HUD shows rounded
  // effective stats AFTER release. Approximate the pre-shot values.
  const p=M.active(m,9);
  p.fit=fit;
  if(id==='c33')Object.assign(p,{power:43,aim:39});
  // Inverse of ui/pitch.js for a rotated pitch. The goal lines are
  // 1120 px apart. Vary each measured centre by up to one pixel per axis.
  const rng=random(seed),offset=()=>2*rng()-1,scale=1120/P.W;
  points.forEach(([x,y],i)=>{
    Object.assign(m.board[i],{x:P.W/2+(813.5-y+offset())/scale,y:P.H/2+(x-360+offset())/scale});
  });
  for(const [i,d] of m.board.entries())for(const other of m.board.slice(i+1)){
    assert.ok(Math.hypot(d.x-other.x,d.y-other.y)>=d.r+other.r);
  }
  if(coach!=null){
    const staff=m.teams[1].staff20;
    for(const skill of ['attack','defence','management','adapt'])staff[skill]=coach;
  }
  M.advanceAim(m,K.preparation(m));
  assert.equal(m.turn,1);
  assert.equal(m.phase,'aim');
  return m;
}

// --coach keeps all discs and the manager's preferences fixed per seed.
const cases=process.argv.includes('--coach')?[['c33',35],['c33',65],['c33',95]]:[['c33'],['c102']];
for(const scene of scenes)for(const [id,coach] of cases){
  const start=23731,n=96;
  let predicted=0,goals=0,viaRail=0,railGoals=0,trials=0;
  for(let seed=start;seed<start+n;seed++){
    const m=position(scene,id,seed,coach),trace={},shot=A.direct13(m,trace);
    trials+=trace.trials.length;
    if(!shot.skip21&&trace.finalists[0]?.goal===1)predicted++;
    const ball=m.board[10],actor=m.board[shot.slot],contacts=[];
    assert.ok(M.shoot(m,shot));
    while(m.phase==='rolling')M.tick(m,(kind,a,b)=>{
      if(a!==ball&&b!==ball)return;
      if(kind==='disc'&&(a===actor||b===actor))contacts.push('shot');
      else if(kind==='rail'&&ball.y>=P.H-P.BALL-1)contacts.push('right');
      else contacts.push(kind);
    });
    const goal=m.score[1]>scene.score[1];
    if(goal)goals++;
    if(contacts[0]==='shot'&&contacts[1]==='right'){
      viaRail++;
      if(goal)railGoals++;
    }
  }
  console.log(JSON.stringify({minute:scene.minute,id,coach,start,n,avgTrials:+(trials/n).toFixed(1),predicted,goals,viaRail,railGoals}));
}
