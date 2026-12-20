// core/clock.js
const modCoreClock=(()=>{
const {HZ}=modCorePhysics;
const {timeContribution}=modCorePlayers;
const {clamp}=modCoreRandom;
function turnLimit(m){
 const side=m.turn;
 // A substitution changes the next turn only.
 if(Number.isInteger(m.limit21)&&m.limit21>0)return m.limit21;
 return Math.max(1,Math.round(HZ*m.on[side].reduce((sum,i)=>sum+(m.teams[side].roster[i].out21?0:timeContribution(m.teams[side].roster[i])),0)));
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
 const credit=Array.isArray(stake?.credits19)?stake.credits19.includes(m.score[1-side]):Number.isFinite(stake?.credit19)&&m.score[1-side]>=stake.credit19;
 const target=stake?.draw==='needWin'||stake?.draw==='needGoal'?Math.max(stake.draw==='needWin'?1:0,(stake.target19||1)-Number(credit)):0;
 return {margin,stake,context,target,short:Math.max(0,target-margin),
  secure:margin>0&&margin>=target||margin===0&&stake?.draw==='enough'};
}
function preparation(m){
 const side=m.turn,{context,short,secure}=objective19(m,side);
 const ball=m.board[10],sideSign=side?-1:1;
 const depth=(ball.x/modCorePhysics.W-.5)*sideSign;
 const own=m.board.slice(side*5,side*5+5).filter(b=>!b.off21);
 const nearest=Math.min(...own.map(d=>Math.hypot(d.x-ball.x,d.y-ball.y)));
 const start=m.clock.elapsed-m.clock.aim,limit=turnLimit(m),remaining=boundary(m)-start;
 const late=clamp(start/m.clock.regular,0,1);
 const team=m.teams[side],pace=team.style??.5,skill=(team.staff20?.management??team.manager??60)/100;
 // Waiting out the period consumes this team's own allowance. Don't burn the
 // final possession while still needing another goal to qualify.
 if(!m.decider&&!m.practice&&!m.kick&&secure&&m.half>=2&&remaining<=limit)return limit;
 const urgency=short?(context?.safe19 ? .48 : 1):secure?-.9:clamp(context?.push||0,-.8,1);
 const readTime=1.65+Math.min(nearest/200,1.8)+(1-pace)*.95+Math.abs(depth)*.8;
 const fraction=clamp((readTime-urgency*(.65+late*(2+skill)))/9,.105,.85);
 let ticks=Math.round(limit*fraction);
 if(m.decider||m.practice)return ticks;
 if(secure&&m.half>=2&&depth>0){
  const rival=Math.min(...m.board.slice((1-side)*5,(1-side)*5+5).filter(b=>!b.off21).map(d=>Math.hypot(d.x-ball.x,d.y-ball.y)));
  const isolation=clamp((rival-nearest)/230,0,1)*clamp(depth*2,0,1);
  ticks+=Math.floor((limit-ticks)*isolation*late**3*(1-.46*pace));
 }
 // Estimate the time to read and release. A shot is never executed after
 // either deadline, even when less than one reaction time is left.
 if(!secure||m.half===1||m.kick){
  const reaction=Math.ceil(HZ*(.55-.29*skill));
  ticks=Math.min(ticks,Math.max(reaction,Math.floor(remaining*(.63-.23*skill))));
 }
 return ticks;
}

return {objective19,boundary,clockText,durationFor,ensureClock,makeClock,preparation,progress,turnLimit};
})();
