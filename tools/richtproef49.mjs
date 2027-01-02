// Meet op een kopie van dezelfde positie, pas nadat de opdracht vaststaat.
// De motor, de toevalsbron en de lopende partij veranderen hierbij niet.
import {strict as assert} from 'node:assert';
export function meting({core_match:M,core_players:P,core_physics:F,core_execution:E},m,a,trace){
 if(a.skip21)return;
 const before=m.score.slice(),s=m.turn,p=M.active(m,a.slot),speed=P.powerLimit(p),step=P.angleIncrement(p);
 const run=(angle,power)=>{
  const b=F.cloneBoard(m.board);
  F.launch(b,{slot:a.slot,angle:P.releaseAngle(p,angle),power},speed);
  const goal=F.settle(b).goal;
  return goal<0?0:goal===s?1:-1;
 };
 const same=a.angle===a.intent.angle,planned=a.intent;
 assert.equal(planned.slot,a.slot);
 assert.deepEqual(E.release(m,{...a,...planned},p),a);
 for(const cmd of [a,planned,...trace.trials]){
  const who=M.active(m,cmd.slot);
  assert.ok(Math.abs(P.releaseAngle(who,cmd.angle)-cmd.angle)<1e-10);
  assert.ok(cmd.power>=.035&&cmd.power<=1);
 }
 const exact=run(planned.angle,planned.power);
 const turn={count:m.count,side:s,kick:m.kick,type:a.type,slot:a.slot,step:step*180/Math.PI,
  aim:p.aim,fit:p.fit,skill:P.precision12(p),rush:E.pressure(m),angle:planned.angle,
  steps:Math.round((a.angle-planned.angle)/step),power:planned.power,given:a.power,
  options:trace.trials.length,minimum:Math.min(...trace.trials.map(t=>t.power)),
  expected:trace.trials.some(t=>t.slot===a.slot&&t.angle===planned.angle&&t.power===planned.power&&t.goal===s),
  exact,onlyAngle:same?exact:run(a.angle,planned.power),onlyPower:run(planned.angle,a.power),
  both:run(a.angle,a.power)};
 return end=>{
  const goal=end.score[s]-before[s]-end.score[1-s]+before[1-s];
  assert.equal(turn.kick?0:turn.both,goal);
  turn.xg=end.actions20.at(-1).xg;
  return turn;
 };
}
