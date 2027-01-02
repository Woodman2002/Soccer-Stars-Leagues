// Follow each recorded surprise in the wide-gap sample. Verify every release
// and simulate alternatives only on copies, after the decision has been made.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {meting} from './richtproef49.mjs';
const file='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
const hash=data=>createHash('sha256').update(data).digest('hex');
const game=hash(readFileSync(site+'/'+file));
const round=await engine(file),{world_career:C,world_competitions:T,data_clubs:B,core_players:Q}=await engine();
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_physics:F,core_execution:E,core_random:R}=round;
const output=row=>console.log(JSON.stringify(row));
const N=256;
function draws(key){
 const random=R.random(R.hash('naloop49/'+key));
 return Array.from({length:N},()=>{
  const length=Math.sqrt(-2*Math.log(1-random())),angle=2*Math.PI*random();
  return [length*Math.cos(angle),length*Math.sin(angle)];
 });
}
function inspect(m,a,trace,key){
 const samples=draws(key),s=m.turn;
 const perceived=F.cloneBoard(m.board);
 perceived.forEach((b,i)=>{
  [b.x,b.y]=trace.observed[i];
  if(i<10){b.restartSeed=m.count;b.returns=0}
 });
 const line=({slot,angle,power,type,score,goal,risk,robust,reply})=>{
  const p=M.active(m,slot),speed=P.powerLimit(p),sigma=E.spread(p,E.pressure(m));
  const cmd={slot,angle,power};
  const trial=(pos,act)=>{
   const board=F.cloneBoard(pos);
   F.launch(board,act,speed);
   return F.settle(board).goal;
  };
  const measure=pos=>{
   let own=0,goals=0;
   for(const [x,y] of samples){
    const g=trial(pos,E.vary(cmd,p,sigma,x,y));
    if(g===s)goals++;
    if(g===1-s)own++;
   }
   return {straight:trial(pos,cmd),goals,own};
  };
  const read=measure(perceived);
  assert.equal(read.straight,goal);
  return {slot,type,angle,power,score,risk,robust,reply:reply?.goal,
   selected:slot===a.intent.slot&&angle===a.intent.angle&&power===a.intent.power,
   read,actual:measure(m.board)};
 };
 const finalists=trace.finalists.map(line);
 assert.ok(finalists.some(t=>t.selected));
 return {key,s,score:m.score.slice(),fit:M.active(m,a.slot).fit,grid:trace.localGrid,heading:a.angle,
  strength:a.power,options:trace.trials.length,board:m.board.map(({x,y})=>[x,y]),seen:trace.observed,finalists};
}
let header,fixture;
output({game,N,node:process.versions.node});
for(const line of gunzipSync(readFileSync(process.argv[2])).toString().trim().split('\n')){
 const r=JSON.parse(line);
 if(r.mode){
  assert.equal(r.game,game);
  header=r;
  const w=r.exhibition?null:C.createWorld(null,r.first);
  fixture=([,l,h])=>r.exhibition?[l,h].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),r.first+7*i)):
   C.matchFor(w,T.fixture(w,0,l,h,'friendly','Niveau')).teams;
  continue;
 }
 const current=header.cases.find(x=>x[0]===r.name);
 // The order of fixtures in the career contributes to the match context.
 const pair=fixture(current);
 if(!['Real–Helmond','Bayern–Helmond','Real–MVV'].includes(r.name))continue;
 for(const g of r.results){
  if(g.score[0]>=g.score[1])continue;
  const id=[r.name,r.seed,header.exhibition?'los':'loopbaan',g.side,g.first].join('/');
  const m=M.createMatch(pair[g.side],pair[1-g.side],{seed:r.seed,perHalf:20,first:g.first^g.side});
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  let index=0;
  const motion=createHash('sha256');
  while(m.phase!=='done'){
   assert.ok(m.count<500);
   if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
   const s=m.turn,count=m.count;
   M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
   M.autoSub(m,s);
   const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
   const turn=meting(round,m,a,trace);
   const d=g.detail[index];
   if(turn&&!m.kick&&(d.both<0||d.exact<0||d.both!==d.exact&&d.xg>=650))
    output(inspect(m,a,trace,id+'/'+(count+1)));
   assert.ok(M.shoot(m,a));
   if(!turn)continue;
   while(m.phase==='rolling')M.tick(m);
   // Compare the archival representation. JSON writes −0 as 0.
   assert.deepEqual(JSON.parse(JSON.stringify(turn(m))),d);
   index++;
   motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
  }
  assert.equal(index,g.detail.length);
  assert.equal(motion.digest('hex'),g.motion);
  output({id,verified:index,score:g.score});
 }
}
