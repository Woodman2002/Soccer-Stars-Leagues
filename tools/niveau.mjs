// Meet vanuit dezelfde carrière. De linkerploeg volgt een vooraf beschreven
// reeks intenties. Dit is geen menselijke beoordeling van de bediening.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const {world_career:C,world_competitions:T,core_ai:A,core_match:M,core_players:P,core_clock:K,core_physics:F}=await engine();
const seed=23901,w=C.createWorld(null,seed);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function selection(m,s){
 const team=m.teams[s];
 return {club:team.name,manager:team.manager,coach:team.boss20?.name,players:team.roster.map((p,i)=>({
  id:p.id,name:p.name,start:m.on[s].includes(i),fit:p.fit,overall:P.overall(p),...Object.fromEntries(Object.keys(P.attributes).map(k=>[k,p[k]])),
  speed:P.powerLimit(p),angle:P.angleIncrement(p)*180/Math.PI
 }))};
}
function input(m,i){
 const ball=m.board[10],own=m.board.slice(0,5).map((b,slot)=>({b,slot,p:M.active(m,slot)})).filter(a=>!a.b.off21);
 const from=a=>Math.hypot(a.b.x-ball.x,a.b.y-ball.y);
 own.sort((a,b)=>from(a)-from(b));
 const tap=i===1,bank=i%7===2,defend=i%5===3;
 const {slot,b}=tap?own.sort((a,b)=>P.overall(a.p)-P.overall(b.p))[0]:defend?own.at(-1):own[0];
 const x=defend?160:ball.x,y=bank?-ball.y:defend?240:ball.y+(ball.y-240)*.055;
 return {slot,power:tap?.06:defend?.45:bank?1:.87,angle:Math.atan2(y-b.y,x-b.x),type:tap?'tik':bank?'band':defend?'dekking':'gericht'};
}
for(const [h,a] of [['c103','c32'],['c32','c103'],['c23','c30'],['c23','c2']]){
 const copy=structuredClone(w),f=T.fixture(copy,0,h,a,'friendly','Niveau');
 const m=C.matchFor(copy,f);m.recordReplays=true;M.setupCoaches(m,[0]);
 const teams=[selection(m,0),selection(m,1)];
 assert.equal(m.clock.regular/F.HZ,240);
 const events=[];
 let i=0;
 while(m.phase!=='done'){
  assert.ok(events.length<300);
  if(m.phase==='break'){M.autoSub(m,1);M.resumeHalf(m);continue}
  const side=m.turn;
  M.advanceAim(m,side?K.preparation(m):2*F.HZ);
  if(m.phase!=='aim'||side!==m.turn)continue;
  if(side)M.autoSub(m,side);
  const action=side?A.computerShot(m):input(m,i++);
  const start=hash(m.board);
  assert.ok(M.shoot(m,action));
  while(m.phase==='rolling')M.tick(m);
  events.push({side,action,start,end:hash(m.board),time:K.clockText(m),score:m.score.slice()});
 }
 console.log(JSON.stringify({seed,h,a,teams,events,score:m.score,regular:m.clock.regular/F.HZ}));
}
