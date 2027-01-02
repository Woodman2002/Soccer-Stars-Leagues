// core/chance.js
const modCoreChance=(()=>{
const {W,H,BALL,GOAL,POST}=modCorePhysics;

// Observe once per action, before its outcome is known. The value assesses the
// moving ball after contact; kickoff shots and shootouts are separate rules.
function readChance(m){
 const t=m.tracking;
 if(!t?.touch||t.chance||m.kick||m.decider)return;
 const b=m.board[10],side=m.turn,sign=side?-1:1,depth=side?b.x:W-b.x,speed=Math.hypot(b.vx,b.vy);
 if(depth<0||depth>W*.5||b.vx*sign<40)return;
 const y=b.y+depth*b.vy/(b.vx*sign),miss=Math.abs(y-H/2);
 if(miss>GOAL*2.15)return;
 const range=modCorePhysics.rollDistance(speed,true,m.currentShot?.rules??m.rules13);
 if(range*(sign*b.vx/speed)<depth*.70)return;
 let clear=1;
 for(const p of m.board.slice((1-side)*5,(1-side)*5+5)){
  const dx=p.x-b.x,dy=p.y-b.y,along=(dx*b.vx+dy*b.vy)/speed;
  if(along<=0||along>depth*speed/(sign*b.vx)+p.r)continue;
  const perpendicular=Math.abs(dx*b.vy-dy*b.vx)/speed;
  clear=Math.min(clear,Math.max(0,perpendicular/(p.r+BALL)));
 }
 t.chance=[Math.min(2,miss/(GOAL-POST-BALL)),depth/(W*.5),clear,Math.min(2,range*(sign*b.vx/speed)/Math.max(depth,10))];
}

// Logistic fit on 3,359 first threatening trajectories (legacy method, see docs/kansen.md).
const weights=[-10.01470553,-1.92204646,-.20959415,6.05744861,1.56683994,1.74695000,2.75897417,-.88411593];
function chanceValue([miss,depth,clear,travel]){
 const features=[1,miss,depth,clear,travel,Number(miss<1),Number(travel>1),clear*Math.max(0,1-miss)];
 const logit=features.reduce((sum,v,i)=>sum+v*weights[i],0);
 return 1/(1+Math.exp(-logit));
}

// The intended launch is known before the ball moves. Integrate over the
// controller's two independent normal errors without reading the match, its
// seed, the drawn errors, the actual release or the score. For manual shots
// the same spread is a reference for comparison, never a change to the input.
//
// Normal midpoint quantiles, positive half of 120 equal strata, i = 60..119.
// statistics.NormalDist().inv_cdf((i + .5) / 120), rounded to nine places.
// Start with 40 pairs. They coincide exactly with indices 3k+1 on both
// axes of the denser lattice since 11(3k+1)+5 = 3(11k+5)+1. Thus the
// extra probes fill the gaps without repeating or reweighting old rows.
const halfNormal=[
 0.010444474,0.031337982,0.052245180,0.073175243,0.094137414,
 0.115141037,0.136195583,0.157310685,0.178496164,0.199762071,
 0.221118713,0.242576699,0.264146977,0.285840875,0.307670153,
 0.329647051,0.351784345,0.374095410,0.396594286,0.419295753,
 0.442215414,0.465369787,0.488776411,0.512453961,0.536422381,
 0.560703032,0.585318864,0.610294610,0.635657014,0.661435083,
 0.687660394,0.714367440,0.741594044,0.769381839,0.797776846,
 0.826830159,0.856598768,0.887146559,0.918545531,0.950877299,
 0.984234960,1.018725436,1.054472452,1.091620367,1.130339175,
 1.170831119,1.213339622,1.258161561,1.305664526,1.356311745,
 1.410699178,1.469612744,1.534120544,1.605729606,1.686670816,
 1.780464342,1.893184535,2.036834132,2.241402728,2.638257273
];
const quantiles=halfNormal.map(x=>-x).reverse().concat(halfNormal);
const coarse=quantiles.length/3;
function estimateChance(board,turn,aimed,p,spread=modCoreExecution.spread(p)){
 const speed=modCorePlayers.powerLimit(p),tick=modCorePlayers.angleIncrement(p);
 const axis=modCorePlayers.releaseAngle(p,aimed.angle),b=board[10],d=board[aimed.slot];
 // Use errors relative to the attack, so mirroring the pitch mirrors every
 // angle/power pair. For a ball exactly on the centre line the shooter's
 // side breaks the tie, then the rest of the formation in slot order.
 const lateral=b.y-H/2||d.y-H/2||board.find(z=>z.y!==H/2)?.y-H/2||Math.sin(aimed.angle);
 const side=(turn?-1:1)*Math.sign(lateral||1);
 const start=Math.hypot((turn?0:W)-b.x,Math.max(0,Math.abs(b.y-H/2)-GOAL));
 const counts=[0,0,0],trials=new Map();
 let near=Infinity,close=0,wide=0,samples=coarse;
 for(let j=0;j<samples;j++){
  const k=j-coarse;
  const i=k<0?3*j+1:3*Math.floor(k/2)+2*(k%2);
  const sample=modCoreExecution.vary(aimed,p,spread,side*quantiles[i],quantiles[(11*i+5)%quantiles.length]);
  // Snapping the angle and clipping power give some launches real mass,
  // especially at full power. Count each occurrence but settle it only once.
  const key=sample.angle+','+sample.power;
  let r=trials.get(key);
  if(!r){
   const copy=modCorePhysics.cloneBoard(board);
   modCorePhysics.launch(copy,sample,speed);
   r=modCorePhysics.settle(copy,turn);
   trials.set(key,r);
  }
  if(r.goal===turn)counts[Math.min(2,Math.round(Math.abs(sample.angle-axis)/tick))]++;
  if(r.near<start-1e-8){
   if(r.near<20)close++;
   if(r.near<75)wide++;
   near=Math.min(near,r.near);
  }
  if(j===coarse-1){
   // A narrow opening can fall between trials. Refine possible near misses
   // and apparently perfect shots. Never consult the real release or score.
   const goals=counts[0]+counts[1]+counts[2];
   if(goals>=coarse-1||goals===1||(!goals&&wide))samples=quantiles.length;
  }
 }
 // Keep the compact report: goals on the same direction, one step away,
 // or further, then near misses. The final field stores the denominator
 // where historical reports had a refinement count in [0,2].
 const test23=[...counts,wide,close,Math.abs(b.x-(turn?0:W)),Math.abs(b.y-H/2),
  Math.hypot(d.x-b.x,d.y-b.y),p.fit,modCorePlayers.precision12(p),aimed.power,d.m,speed,samples];
 const goals=counts[0]+counts[1]+counts[2],xg=Math.round(1000*goals/samples);
 return {goals,samples,near:near<20?1:near<75?2:near<155?3:4,test23,xg,initial23:xg};
}

// Historical diagnostics for archived games and the paired model comparison
// in tools/xg-audit.mjs. New turns always use estimateChance above.
// Diagnostic for archival Testbouw 10 captures only. A scorer is never
// needed to assess the scoring chance of the team that starts a turn.
function ownTrial10(board,turn,side){
 const m={turn,board,tracking:{touch:false,attempt:0,post:false,bank:false},on:[[0,1,2,3,4],[0,1,2,3,4]],playerEvents:[{},{}]};
 const contact=(kind,a,b)=>modCoreMatchStats.ballContact(m,kind,a,b);
 for(let n=0;n<1200;n++){
  const result=modCorePhysics.step(board,contact,4);
  modCoreMatchStats.observeBall(m);
  if(result!==-2){
   if(result!==side)throw new Error('Afwijkende proefbaan');
   return modCorePlayerEvents.ownGoal22(m,result);
  }
 }
 throw new Error('Onvoltooide proefbaan');
}

// All twelve probes are different from the chosen launch, including at the
// power limits. Offset by whole, physically selectable aim increments.
function samples10(a,p){
 const base=modCorePlayers.releaseAngle(p,a.angle),tick=modCorePlayers.angleIncrement(p),f=a.power;
 const adjust=(offset,alternate)=>{
  const raw=f*(1+offset);
  return raw>=.035&&raw<=1?raw:f*(1+alternate);
 };
 const list=[[-.10,.07],[-.04,.02],[.04,-.02],[.10,-.07]].map(([v,u])=>[0,adjust(v,u)]);
 for(const sign of [-1,1])list.push([sign,adjust(-.06,.12)],[sign,f],[sign,adjust(.06,-.12)],[sign*2,f]);
 return list.map(([k,power])=>({slot:a.slot,angle:base+tick*k,power,band:Math.abs(k)}));
}
function features10(board,turn,a,p){
 const speed=modCorePlayers.powerLimit(p),counts=[0,0,0],ball=board[10];
 const start=Math.hypot((turn?0:W)-ball.x,Math.max(0,Math.abs(ball.y-H/2)-GOAL));
 let close=0,wide=0,near=Infinity;const pattern=[];
 function make(sample){
  const trial=modCorePhysics.cloneBoard(board);modCorePhysics.launch(trial,sample,speed);return trial;
 }
 for(const sample of samples10(a,p)){
  const r=modCorePhysics.settle(make(sample),turn);
  // A bank shot, deflection or pushed defender can all win the point.
  pattern.push(+(r.goal===turn));if(r.goal===turn)counts[sample.band]++;
  if(r.near<start-1e-8){
   if(r.near<20)close++;
   if(r.near<75)wide++;
   near=Math.min(near,r.near);
  }
 }
 const [same,one,two]=counts;
 return {same,one,two,goals:same+one+two,near:near<20?1:near<75?2:near<155?3:4,close,wide,pattern};
}

// Fitted only on batches 1–7. The three binomial features measure how well
// the opportunity survives variations in power and one/two aiming steps.
// The target is any goal FOR the side on turn. No scoreboard, RNG or actual shot result.
function value10({same,one,two,wide}){
 if(!(wide||same||one||two))return 0;
 const odds=(hits,n)=>Math.log((hits+.5)/(n+.5-hits));
 // A near miss alone is weaker evidence than an execution that can score.
 const z=-.432328+1.124961*odds(same,4)+.440245*odds(one,6)+.145713*odds(two,2)
  +(same+one+two>0?1.671741:0);
 return Math.round(1000/(1+Math.exp(-z)));
}
// Fitted coefficients, in feature order. Keep the two stages paired with their
// input vectors. These measure stability of a chosen launch and never guide AI play.
const chanceWeights={
 // successes by angle, near misses, distances, capacity and shot mechanics
 initial:Object.freeze([1.83789528, 0.24973215, 0.15936963, -0.27122337, -2.35173583, 2.82360353, 0.04010666, -1.20080846, 0.00487684, 0.57756019, 1.30209282, -0.85642627, 2.70562978, 0.1613226, -0.97479203, 2.18527127, -0.1759078, -1.0087757]),
 // initial log odds, joint hits, geometry, then closely spaced power probes
 refine:Object.freeze([0.735288556, -1.243198242, 0.24469006, 0.549774532, 0.840330373, -2.310851262, -0.483916976, -0.12809109, 0.240126391, -0.38530667, -0.191588502, 0.660799336, 0.113507902, 5.484726178, 0.60925561])
};
function estimate10(board,turn,a,p){
 const trial=features10(board,turn,a,p);
 const {same,one,two,wide,close}=trial,b=board[10],d=board[a.slot];
 const test23=[same,one,two,wide,close,Math.abs(b.x-(turn?0:W)),Math.abs(b.y-H/2),Math.hypot(d.x-b.x,d.y-b.y),p.fit,modCorePlayers.precision12(p),a.power,d.m,modCorePlayers.powerLimit(p)];
 const initial23=((x)=>{
 const [s,o,t,w,c,d,h,r,f,acc,p,m,speed]=x,odds=(k,n)=>Math.log((k+.5)/(n+.5-k));
 const features=[odds(s,4),odds(o,6),odds(t,2),+(s+o+t>0),+(w>0),+(c>0),+(s===4),+(s===0),w/12,c/12,d/840,h/240,r/840,f/100,acc/100,p,m/2,speed/1200];
 const z=features.reduce((a,v,i)=>a+v*chanceWeights.initial[i],1.43665664);
 return s+o+t+w===0?0:Math.round(1000/(1+Math.exp(-z)));
})(test23);
 const result={goals:trial.goals,near:trial.near,test23,xg:initial23,initial23};
 if(!(trial.goals||trial.wide))return result;
 // Two smaller errors on the same selectable aim. At either power limit
 // both offsets point inwards. Neither can be the executed launch.
 const bits=trial.pattern;
 const angle=modCorePlayers.releaseAngle(p,a.angle);
 function probe(dir,gap){
  const scale=a.power>.985?-gap*(dir===1?.5:1):a.power<.036?gap*(dir===1?.5:1):dir*gap;
  const copy=modCorePhysics.cloneBoard(board);
  modCorePhysics.launch(copy,{slot:a.slot,angle,power:a.power*(1+scale)},test23[12]);
  return +(modCorePhysics.settle(copy).goal===turn);
 }
 bits.push(probe(-1,.015),probe(1,.015));
 const [s,o,t,w,c,distance,h,r,fit,acc,pow]=test23;
 const z=Math.log((initial23+.5)/(1000.5-initial23));
 const inputs=[z,bits[1]+bits[2],bits[1]*bits[2],bits[5]+bits[9],bits[5]*bits[9],+(s>0),+(o>0),c/12,w/12,r/840,h/240,pow,acc/100,bits[12]+bits[13],bits[12]*bits[13]];
 const weights=chanceWeights.refine;
 let score=inputs.reduce((v,k,i)=>v+k*weights[i],-3.29112434);
 const hits=bits[12]+bits[13];
 result.test23.push(hits);
 // The wider pair can straddle the minimum power needed to cross the
 // line. At the upper limit both trials are weaker, so even two misses
 // merit a closer check when a variant came within 20 units of goal.
 // Only a change in the hit count updates the log-odds. Coefficient fit
 // on seed 50936, games 0–199. Power-limit check on 883119 and 991733.
 if(hits===1||pow>.985&&(hits===2||c>0)){
  const refined=probe(-1,.005)+probe(1,.005);
  // Residual log-odds fitted on seasons 2 and 3 of 32679 and 47989.
  // The inward probes at full power can both fall just short. Conversely
  // a goal on the wider pair alone provides less evidence of a chance.
  // At maximum power both original probes are weaker. They can both
  // score while the harder strike deflects off a post. If the closer
  // probes disagree, use their existing hit features *instead* of
  // double-counting the two wider successes. Never probe the real shot.
  if(hits===2)score+=weights[13]*(refined-hits)+weights[14]*(Number(refined===2)-1);
  else score+=hits===0&&refined===1?weights[13]:3.5*(refined-hits);
  if(hits===0&&refined===1)score+=1.1499859816184732;
  else if(hits===1&&refined===0)score-=1.8767218953514995;
  result.test23.push(refined);
 }
 result.xg=Math.round(1000/(1+Math.exp(-score)));
 return result;
}
return {chanceValue,readChance,estimateChance,features10,ownTrial10,samples10,estimate10,value10};
})();
