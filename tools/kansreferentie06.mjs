// Test only. The fine integral uses a two-dimensional Halton sequence,
// transformed to independent Gaussian errors by the Box–Muller map.
// The estimate is made before the saved execution is even inspected.
// For a stricter, slower comparison, --ticks bypasses the static solver.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {scenarios} from '../tests/kansborden06.mjs';
const {core_chance:Q,core_physics:P,core_players:U,core_execution:E}=await engine();
const count=Number(process.argv[2]||4096),ticks=process.argv.includes('--ticks');
assert(Number.isSafeInteger(count)&&count>=2);
const original=scenarios(P,U,E);
// Controlled stick inputs, not observations of real players. No AI release.
const cards=process.argv.includes('--invoer')?original.flatMap(c=>
 [-1,-.49,0,.49,1].flatMap(step=>[0,-.015].map(delta=>{
  const plan={...c.plan,angle:c.plan.angle+step*U.angleIncrement(c.player),
   power:Math.max(.035,c.plan.power+delta)};
  return {...c,source:[step,delta],plan,action:plan,sigma:E.spread(c.player,0)};
 }))):original;
function halton(index,base){
 let factor=1,sum=0;
 while(index){
  factor/=base;
  sum+=(index%base)*factor;
  index=Math.floor(index/base);
 }
 return sum;
}
const draws=Array.from({length:count},(_,i)=>{
 const norm=Math.sqrt(-2*Math.log(halton(1+i,2))),angle=halton(1+i,3)*Math.PI*2;
 return [norm*Math.cos(angle),norm*Math.sin(angle)];
});
const rate=(n,d)=>+(n/d).toFixed(6);
for(const c of cards){
 const {board,turn,plan,player:p,sigma}=c,before=structuredClone(c);
 const value=Q.estimateChance(board,turn,plan,p,sigma),old=Q.estimate10(board,turn,plan,p);
 const speed=U.powerLimit(p);
 function execute(angle,power){
  const b=P.cloneBoard(board);
  P.launch(b,{angle,power,slot:plan.slot},speed);
  if(!ticks)return Number(P.settle(b).goal===turn);
  for(let n=0;n<1200;n++){
   const outcome=P.step(b);
   if(outcome!==-2)return Number(outcome===turn);
  }
  throw Error('Onvoltooide balbaan');
 }
 let hits=0,half=null,lower=0,upper=0,same=0;
 for(const [i,[z,r]] of draws.entries()){
  const power=Math.max(.035,Math.min(1,plan.power+sigma.power*r));
  const angle=U.releaseAngle(p,plan.angle+sigma.angle*z);
  hits+=execute(angle,power);
  if(i===Math.floor(count/2)-1)half=rate(hits,i+1);
  if(power<plan.power)lower++;else if(power>plan.power)upper++;else same++;
 }
 assert.deepEqual(c,before);
 const actual=execute(U.releaseAngle(p,c.action.angle),c.action.power);
 const reference=rate(hits,count);
 console.log(JSON.stringify({type:c.type,source:c.source,old:old.xg,oldFirst:old.initial23,forecast:value.xg,samples:value.samples,actual,
  half,reference,error:+(value.xg/1000-reference).toFixed(6),count,hits,lower,upper,same}));
}
