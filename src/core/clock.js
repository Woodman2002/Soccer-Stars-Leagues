// core/clock.js
const modCoreClock=(()=>{
const {HZ}=modCorePhysics;
const {timeContribution}=modCorePlayers;
const {clamp}=modCoreRandom;
// Preview and active countdown use the same sum and the same final rounding.
// The preview is never allowed to read or overwrite a frozen turn.
const ticksFor=(seconds,relaxed)=>Math.max(1,Math.round((relaxed?1.5:1)*HZ*seconds));
const contribution=p=>p.out21?0:timeContribution(p);
function fieldTicks(players,relaxed=false){
 return ticksFor(players.reduce((sum,p)=>sum+contribution(p),0),relaxed);
}
function turnLimit(m,side=m.turn){
 // A substitution changes the next turn only.
 if(side===m.turn&&Number.isInteger(m.limit21)&&m.limit21>0)return m.limit21;
 return ticksFor(m.on[side].reduce((sum,i)=>sum+contribution(m.teams[side].roster[i]),0),m.relaxedAim);
}
const durationFor=n=>n>=25?300:n>=20?240:n<=6?60:n>=16?180:120;
function makeClock(seconds){return {elapsed:0,regular:Math.round(seconds*HZ),aim:0,added:0}}
function ensureClock(m){
 if(m.clock)return m.clock;
 const c=makeClock(durationFor(m.perHalf));
 c.elapsed=Math.round(c.regular*Math.min(m.count/(m.perHalf*2),1));
 if(m.half>=3){
  c.elapsed=c.regular+Math.round(c.regular/3*Math.min(1,Math.max(0,(m.count-2*m.perHalf)/4)));
  if(c.elapsed>=Math.round(c.regular*7/6))m.half=4;
 }
 if(m.decider){c.elapsed=Math.round(c.regular*4/3);m.precisionStart??=m.count-(m.count%2)}
 m.discRadius??=m.board?.[0]?.r;
 m.clock=c;return c;
}
function boundary(m){return Math.round(m.clock.regular*([0,.5,1,7/6,4/3][m.half]??4/3))}
function progress(m){return m.clock?Math.min(1,m.clock.elapsed/m.clock.regular):Math.min(1,m.count/(m.perHalf*2))}
function clockText(m){
 const c=ensureClock(m);
 const t=Math.floor(c.elapsed*5400/c.regular),mm=Math.floor(t/60);
 if(c.added&&m.phase==='rolling')return mm+'+'+Math.ceil(c.added*90/c.regular)+'′';
 return mm+':'+String(t%60).padStart(2,'0');
}
// Use only the published standings, current score and aggregate. A one-goal
// lead may still be a losing result on goal difference or goals scored.
function objective19(m,side){
 const context=m.context?.[side],stake=m.leg?null:m.stakes?.[side]??context?.stake19;
 const margin=m.score[side]+(m.agg?.[side]||0)-m.score[1-side]-(m.agg?.[1-side]||0);
 const against=m.score[1-side];
 const credit=(scores,min)=>Array.isArray(scores)?scores.includes(against):Number.isFinite(min)&&against>=min;
 let target=0;
 if(stake?.draw==='enough')target=Math.min(0,stake.floor19||0);
 if(stake?.draw==='needWin'||stake?.draw==='needGoal'){
  const earned=credit(stake.credits19,stake.credit19);
  target=Math.max(stake.draw==='needWin'?1:0,(stake.target19||1)-Number(earned));
 }
 // The minimum to stay in contention can differ from the margin that
 // clinches a place independently of other, still unknown results.
 const minimum=target;
 if(stake?.secure19!=null){
  const earned=credit(stake.secureCredits19,stake.secureCredit19);
  target=Math.max(target,stake.secure19-Number(earned));
 }
 const short=Math.max(0,target-margin),optional=short>0&&margin>=minimum;
 const secure=!short&&(margin>0||stake?.draw==='enough'||stake?.draw==='needGoal'||stake?.secure19!=null);
 return {margin,stake,context,minimum,target,short,optional,secure};
}
// Estimate the interval between two opportunities from actual release times.
// Begin with two five-second turns.
function opportunityInterval(m){
 const actions=m.actions20||[];
 let span=10*HZ,turns=2;
 for(let i=actions.length-1;i>0&&turns<8;i--){
  const a=actions[i],b=actions[i-1];
  if(a.h!==m.half||a.h!==b.h||!(a.clock>b.clock))break;
  span+=a.clock-b.clock;turns++;
 }
 return 2*span/turns;
}
// Never assume extra time before it starts.
const matchEnd=m=>Math.round(m.clock.regular*(m.half>=3?4/3:1));
function timePressure(m,{short,context,optional}){
 if(!short||!m.clock||m.practice||m.decider)return 0;
 const start=m.clock.elapsed-m.clock.aim,end=matchEnd(m);
 const need=short*opportunityInterval(m),remaining=Math.max(0,end-start);
 const scarcity=need/(remaining+need);
 const late=clamp(start/end,0,1);
 return (context?.safe19 ? .48 : optional ? .68 : 1)*(scarcity+(1-scarcity)*.58*late**1.5);
}
function reaction(m,side){
 const team=m.teams[side],skill=(team.staff20?.management??team.manager??60)/100;
 return Math.ceil(HZ*(.55-.29*skill));
}
function timing(m){
 const side=m.turn,objective=objective19(m,side),{context,short,secure}=objective;
 const start=m.clock.elapsed-m.clock.aim,limit=turnLimit(m),remaining=boundary(m)-start;
 const late=clamp(start/matchEnd(m),0,1);
 const team=m.teams[side],pace=team.style??.5,skill=(team.staff20?.management??team.manager??60)/100;
 // The period wins a tie with the turn limit, including on a restart.
 if(!m.decider&&!m.practice&&secure&&m.half>=2&&remaining<=limit)return {ticks:limit,normal:limit};
 const read=modCoreAi.readingTime(m),normal=Math.round(limit*clamp((read+(1-pace)*.95)/9,.105,.85));
 if(m.decider||m.practice)return {ticks:normal,normal};
 let ticks=normal;
 const traits=modCoreStrategy.traits22(team.boss20||{id:team.formSeed??team.id},pace);
 if(short){
  const urgency=timePressure(m,objective);
  // A patient coach can invest in a difficult contact if the match still
  // offers time to recover. A restart cannot go straight in.
  const complexity=m.kick?0:clamp((read-1.4)/2,0,1);
  const care=complexity*traits.patience/100*(.6+.4*traits.pressure/100);
  const rush=urgency*(.84+.24*traits.direct/100)*(1-care*(1-urgency**2));
  ticks=Math.round(normal*(1-clamp(rush,0,1)));
 }else if(secure){
  // Only spend time left over after reading the position. As the number
  // of possible replies falls, using the rest of this turn matters more.
  const cycle=opportunityInterval(m),left=Math.max(0,matchEnd(m)-start-limit);
  const scarcity=cycle/(cycle+left);
  const patience=(traits.patience+traits.security)/200;
  // A fast, obvious finish leaves little to reconsider. In a crowded
  // position, a cautious manager also checks the consequences of a miss.
  const caution=modCoreAi.counterRisk(m)*patience;
  const review=normal*caution;
  ticks+=Math.floor((limit-normal)*(scarcity+(1-scarcity)*review/limit));
 }else{
  const push=clamp(context?.push||0,-.8,1);
  ticks=Math.round(limit*clamp((read+(1-pace)*.95-push*(.65+late*(2+skill)))/9,.105,.85));
 }
 const ball=m.board[10],depth=(ball.x/modCorePhysics.W-.5)*(side?-1:1);
 if(secure&&m.half>=2&&depth>0){
  const nearest=s=>Math.min(...m.board.slice(s*5,s*5+5).filter(b=>!b.off21).map(d=>Math.hypot(d.x-ball.x,d.y-ball.y)));
  const isolation=clamp((nearest(1-side)-nearest(side))/230,0,1)*clamp(depth*2,0,1);
  ticks+=Math.floor((limit-ticks)*isolation*late**3*(1-.46*pace));
 }
 // A legal final shot can roll past the whistle. Leave more of the
 // period for a restart or when another goal will still be needed.
 const minimum=reaction(m,side);
 if(!secure||m.half===1){
  const reserve=Math.max(1,short,short&&m.kick?2:1);
  ticks=Math.min(ticks,Math.floor(remaining*(.63-.23*skill)/reserve));
 }
 return {ticks:Math.min(limit,Math.max(minimum,ticks)),normal};
}
function preparation(m){return timing(m).ticks}

return {fieldTicks,objective19,timePressure,timing,reaction,boundary,clockText,durationFor,ensureClock,makeClock,preparation,progress,turnLimit};
})();
