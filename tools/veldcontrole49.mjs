// Herhaal pas na afloop. Dit bestand maakt geen deel uit van de distributie.
// De afgeleide situaties worden nooit gebruikt om de gespeelde zetten te kiezen.
import assert from 'node:assert/strict';
import {meting} from './verdediging49.mjs';

export function observe(bundle,paired=false){
 const {core_players:P,core_physics:F,core_match:M,core_ai:A,core_clock:K}=bundle;
 const {vooraf}=meting(bundle);
 return (m,a)=>{
  const side=m.turn,actor=M.active(m,a.slot),disc=m.board[a.slot],ball=m.board[10];
  const distance=Math.hypot(disc.x-ball.x,disc.y-ball.y);
  const initial={...m,shots20:[],lastShot:null};
  const {copy,open}=vooraf(initial);
  const trace={},alt=A.computerShot(copy,null,A.defaultWeights,trace);
  if(side===1)assert.deepEqual(a,alt);
  const next=(move,origin=initial)=>{
   const state=structuredClone(origin);
   assert.ok(M.shoot(state,move));
   while(state.phase==='rolling')M.tick(state);
   return state;
  };
  const branch=next(alt);
  const probe=(angle,origin=m)=>{
   const b=F.cloneBoard(origin.board),player=M.active(origin,a.slot);
   F.launch(b,{...a,angle:P.releaseAngle(player,angle)},P.powerLimit(player));
   return F.settle(b).goal;
  };
  const center=probe(a.angle);
  const around=origin=>[.25,.5,1,2].map(d=>[-1,1].map(s=>probe(a.angle+s*d*Math.PI/180,origin)));
  const neighbors=around(m);
  function compare(){
   // Swap only the four abilities on the acting side. No changes to
   // position, identity, insight, fit, earlier substitutions or staff.
   const changed=structuredClone(initial);
   for(let j=0;j<5;j++){
    const slot=j+5*side,here=M.active(changed,slot),other=M.active(m,j+5*(1-side));
    for(const key of ['power','aim','mass','stamina'])here[key]=other[key];
    changed.board[slot].m=P.bodyMass(here);
   }
   if(changed.clock.aim>=K.turnLimit(changed))return {late:true};
   const log={},cmd=A.computerShot(changed,null,A.defaultWeights,log),other=next(cmd,changed);
   const shot=next(a,changed);
   const info=(r,t,c)=>({type:c.type,budget:t.budget,sight:t.sight,level:t.level,
    trials:t.trials.length,goal:r.lastShot.goal,xg:r.actions20.at(-1)?.xg,
    turn:[c.slot,c.angle,c.power],choice:[c.slot,c.intent.angle,c.intent.power]});
   return {same:info(branch,trace,alt),substitute:info(other,log,cmd),
    unchangedInput:{goal:shot.lastShot.goal,xg:shot.actions20.at(-1)?.xg,around:around(changed)}};
  }
  const base={n:m.count+1,side,half:m.half,time:K.clockText(m),kick:m.kick,score:m.score.slice(),
   ball:[ball.x,ball.y],disc:[disc.x,disc.y],distance,slot:a.slot,actor:actor.name,
   qualities:[actor.aim,actor.power,actor.mass,actor.stamina],fit:actor.fit,
   step:P.angleIncrement(actor)*180/Math.PI,aim:a.angle*180/Math.PI,release:P.releaseAngle(actor,a.angle)*180/Math.PI,power:a.power,
   ticks:m.clock.aim,limit:K.turnLimit(m),direct:open,budget:trace.budget,seen:trace.observed[10],comparison:paired&&!m.kick?compare():undefined,
   plan:alt.type,alternative:{slot:alt.slot,score:branch.score,xg:branch.actions20.at(-1)?.xg,
    direct:branch.phase==='aim'&&vooraf(branch).open},center,neighbors};
  return (end,ballTouch,railFirst)=>{
   assert.equal(end.lastShot.goal,center);
   const row=end.actions20.at(-1);
   console.error(JSON.stringify({...base,after:end.score,ballTouch,railFirst,xg:row?.xg,attack:!!row?.attack,on:!!row?.on,
    counter:!!row?.counter,miss:!!row?.miss,exposed:!!row?.exposed,afterLoss:!!row?.afterLoss}));
  };
 };
}
