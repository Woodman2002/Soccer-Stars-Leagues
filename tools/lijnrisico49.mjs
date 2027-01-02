// Paired decision test. Only the test copy omits the allowance for motor
// uncertainty. Both hands, the visible board, the clock and physics stay live.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {engine} from '../tests/bundle.mjs';
const file='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
const digest=data=>createHash('sha256').update(data).digest('hex');
const normal=await engine(file);
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_physics:F,core_execution:E,core_random:R}=normal;
const {data_clubs:{clubs},core_players:Q}=await engine();
const variant=process.argv[4];
const extra=variant?await import('./risicovarianten49.mjs'):null;
const {core_ai:B}=await engine(file,undefined,code=>{
 if(variant)return extra.probe(code,variant);
 const shot='const hand=executionRisk(board,a,p,rush,side);';
 const defense='entry.score-=hand.own/hand.tries*(530+plan.protect*78);';
 for(const line of [shot,defense])assert.equal(code.split(line).length,2,line);
 return code.replace(shot,'const hand={goals:0,own:0,tries:0};').replace(defense,'');
});
const first=Number(process.argv[2]||62813),count=Number(process.argv[3]||4);
assert.ok(Number.isInteger(first)&&Number.isInteger(count)&&count>0);
const cases=[['c103','c33'],['c23','c33'],['c103','c102']];
if(variant)cases.push(['c68','c33'],['c23','c2'],['c103','c32']);
const output=row=>console.log(JSON.stringify(row));
const N=256;
output({worker:digest(readFileSync(site+'/'+file)),version:process.version,first,count,cases,N,variant});
// Independent normal variates. The two options see the same draws.
function samples(key){
 const random=R.random(R.hash('toets-lijn49/'+key));
 return Array.from({length:N},()=>{
  const radius=Math.sqrt(-2*Math.log(1-random())),angle=2*Math.PI*random();
  return [radius*Math.cos(angle),radius*Math.sin(angle)];
 });
}
function trial(m,action,draws){
 if(action.skip21)return {skip:true,goals:0,own:0,exact:0,played:0};
 const a=action.intent,p=M.active(m,a.slot),speed=P.powerLimit(p),sigma=E.spread(p,E.pressure(m));
 const roll=cmd=>{
  const board=F.cloneBoard(m.board);
  F.launch(board,cmd,speed);
  const {goal}=F.settle(board);
  return goal<0?0:goal===m.turn?1:-1;
 };
 let goals=0,own=0;
 for(const [x,y] of draws){
  const result=roll(E.vary(a,p,sigma,x,y));
  if(result>0)goals++;
  if(result<0)own++;
 }
 return {...a,type:action.type,aim:p.aim,fit:p.fit,goals,own,exact:roll(a),played:roll(action)};
}
for(let seed=first;seed<first+count;seed++)for(const [l,r] of cases){
 const pair=[l,r].map((id,i)=>Q.teamFrom(clubs.find(t=>t.id===id),seed+7*i));
 for(const side of [0,1])for(const starts of [0,1]){
  const baseline=(seed-first+side+starts)%2===0;
  const id=[seed,l,r,side,starts].join('/');
  const m=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:side^starts});
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  let total=0,different=0;
  while(m.phase!=='done'){
   assert.ok(m.count<500);
   if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
   const s=m.turn,n=m.count;
   M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||s!==m.turn||m.count!==n)continue;
   M.autoSub(m,s);
   const a=A.computerShot(m),b=B.computerShot(structuredClone(m));
   const changed=a.skip21!==b.skip21||JSON.stringify(a.intent)!==JSON.stringify(b.intent);
   if(!m.kick)total++;
   if(changed){
    assert.ok(!m.kick);
    different++;
    const draws=samples(id+'/'+n);
    output({id,baseline,n,s,half:m.half,board:digest(JSON.stringify(m.board)),rush:E.pressure(m),
     ...(variant?{original:trial(m,a,draws),combined:trial(m,b,draws)}:
      {withRisk:trial(m,a,draws),withoutRisk:trial(m,b,draws)})});
   }
   assert.ok(M.shoot(m,baseline?a:b));
   while(m.phase==='rolling')M.tick(m);
  }
  output({id,baseline,total,different,score:m.score});
 }
}
