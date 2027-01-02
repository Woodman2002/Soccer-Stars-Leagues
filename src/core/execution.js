// Motor error is in the controller, before the common rules for launching.
// These scales are estimates, not measurements of people's accuracy. Standard
// deviations are expressed in radians and fractions of the full drag length.
const modCoreExecution=(()=>{
 const {clamp,hash,random}=modCoreRandom;
 const minPower=.035;
 function pressure(m){
  if(m.series||m.decider)return 1;
  if(m.practice||!m.clock)return 0;
  // A short time to let go matters equally for each team. No score, form,
  // identity, opponent strength, simulated result or live wall clock.
  const remaining=Math.min(modCoreClock.boundary(m)-m.clock.elapsed,
   modCoreClock.turnLimit(m)-m.clock.aim);
  return clamp(1-remaining/(2.5*modCorePhysics.HZ),0,1);
 }
 function spread(p,rush=0){
  // Rough reference: on a ~115 px drag, one lateral pixel is about 0.5°.
  // Even the best rested taker has finite precision. Low stamina affects
  // dexterity through actual fitness, not through the player's club rating.
  const aim=clamp(p.aim/100,0,1),tired=1-clamp((p.fit??100)/100,0,1);
  const stress=1+.38*clamp(rush,0,1);
  return {angle:(.38+1.50*(1-aim)+.72*tired)*stress*Math.PI/180,
   power:(.018+.052*(1-aim)+.031*tired)*stress};
 }
 function vary(a,p,sigma,zAngle,zPower){
  return {...a,angle:modCorePlayers.releaseAngle(p,a.angle+sigma.angle*zAngle),
   power:clamp(a.power+sigma.power*zPower,minPower,1)};
 }
 function release(m,a,p){
  if(a.skip21)return a;
  // An isolated stream, drawn only after choosing. Reopening a turn cannot
  // reroll the hand, and a longer search cannot change the motor sample.
  const rng=random(hash(['release',m.seed,m.half,m.count,m.series?.attempts?.length??-1].join('/')));
  const radius=Math.sqrt(-2*Math.log(1-rng())),direction=2*Math.PI*rng();
  const actual=vary(a,p,spread(p,pressure(m)),radius*Math.cos(direction),radius*Math.sin(direction));
  actual.intent={slot:a.slot,angle:a.angle,power:a.power};
  return actual;
 }
 return {minPower,spread,pressure,vary,release};
})();
