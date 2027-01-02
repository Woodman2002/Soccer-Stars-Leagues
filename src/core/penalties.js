// core/penalties.js
const modCorePenalties=(()=>{
// The keeper's guess and the taker's target use independent seeded streams.
// Neither policy receives the other decision. Outcomes always come from contact physics.
const {W,H,R,BALL,HZ,body,step,launch}=modCorePhysics;
const {releaseAngle,powerLimit,bodyMass}=modCorePlayers;
const {random,hash}=modCoreRandom;
const directions=['Links','Midden','Rechts'];
const playerAt=(m,slot)=>m.teams[Math.floor(slot/5)].roster[m.on[Math.floor(slot/5)][slot%5]];
const ability=p=>(p.aim*.60+p.power*.40)*modCorePlayers.capacity12(p.fit);
function suggested(m,s){return [0,1,2,3,4].filter(i=>!playerAt(m,s*5+i).out21).sort((a,b)=>ability(playerAt(m,s*5+b))-ability(playerAt(m,s*5+a)))}
function beginSeries(m){
 m.pending21=[null,null];m.phase='penalties';m.kick=false;m.turn=m.first;m.clock.aim=0;
 m.series={stage:'order',orders:[suggested(m,0),suggested(m,1)],ready:[false,false],attempts:[],goals:[0,0],keeper:null};
}
function confirmOrder(m,s,order=m.series.orders[s]){
 const p=m.series;
 if(![0,1].includes(s)||!Array.isArray(order)||p.stage!=='order'||p.ready[s]||order.length!==suggested(m,s).length||new Set(order).size!==order.length||!order.every(n=>suggested(m,s).includes(n)))return false;
 p.orders[s]=order.slice();p.ready[s]=true;
 if(p.ready.every(Boolean))setupAttempt(m);
 return true;
}
function remainingTakers(m,s){
 const p=m.series;
 // A withdrawn player must not cause another to skip a turn.
 const taken=new Map();
 for(const a of p.attempts)if(a.side===s)taken.set(a.player,(taken.get(a.player)||0)+1);
 const count=i=>taken.get(playerAt(m,s*5+i).id)||0;
 const previous=Math.min(...p.orders[s].map(count));
 return {previous,slots:p.orders[s].filter(i=>count(i)===previous).map(i=>s*5+i)};
}
function nextStriker12(m,s){
 return remainingTakers(m,s).slots[0];
}
// A penalty taker can start closer to the ball. Choose a short approach
// when even a full straight strike cannot physically reach an empty goal.
// Keep the spot, keeper, contacts, drag and launch limits unchanged.
const shortRun12=R+BALL+1;
function reaches12(taker,distance){
 const striker=body(W-148-distance,H/2,R,bodyMass(taker),0,0),ball=body(W-148,H/2,BALL,.68,-1,10);
 striker.vx=powerLimit(taker);
 return modCorePhysics.settle([striker,ball]).goal===0;
}
function restSeries12(m){
 const series=m.series,n=series.attempts.length;
 // One minute to collect the ball. A longer break after complete sets,
 // or at a change of ends when neither side has the physical range for
 // a straight shot at an empty goal, even with the shortest approach.
 const exhausted=n%2===0&&[0,1].every(s=>series.orders[s].every(k=>!reaches12(playerAt(m,s*5+k),shortRun12)));
 const pause=exhausted?15:n&&n%10===0?Math.min(15,n/2):0;
 series.pause12=pause;
 const minutes=(n?1:0)+pause;
 if(!minutes)return;
 for(const s of [0,1])for(const i of m.on[s]){
  const p=m.teams[s].roster[i];
  if(p.out21)continue;
  const ceiling=p.hurt21===2?87:p.hurt21===1?97:100;
  const room=ceiling-p.fit;
  if(room>0)p.fit-=room*Math.expm1(-minutes*(.0075+.0001*p.stamina));
 }
}
function setupAttempt(m){
 const p=m.series,s=m.turn,sign=s?-1:1,spot=s?148:W-148;
 p.striker=nextStriker12(m,s);
 restSeries12(m);
 p.approach12=reaches12(playerAt(m,p.striker),94)?94:shortRun12;
 p.goalie=(1-s)*5+suggested(m,1-s).sort((a,b)=>bodyMass(playerAt(m,(1-s)*5+b))-bodyMass(playerAt(m,(1-s)*5+a)))[0];
 const place=(idx,x,y)=>{const a=m.board[idx];Object.assign(a,{x,y,vx:0,vy:0,r:R,m:bodyMass(playerAt(m,idx))})};
 place(p.striker,spot-sign*p.approach12,H/2);place(p.goalie,spot+sign*129,H/2);
 m.board[10]=body(spot,H/2,BALL,.68,-1,10);
 p.keeper=null;delete p.lane21;p.delay21=0;p.stage='keeper';p.ticks=0;p.touched=false;
}
function keeperChoice(m,n,delay=0){
 if(m.series.stage!=='keeper'||!Number.isFinite(n)||Math.abs(n)>1||!Number.isFinite(delay)||delay<0||delay>.34)return false;
 m.series.delay21=Math.round(delay*HZ);m.series.keeper=n+0;m.series.stage='handoff';return true;
}
function revealTaker(m){if(m.series.stage!=='handoff')return false;m.series.stage='aim';return true}
const stream=(m,role)=>random(hash([m.seed,'serie',m.series.attempts.length,role].join('/')));
// Only completed, observable attempts inform a decision. A taker cannot see a pending dive.
function chooseLane21(m,keeper,rng){
 const t=m.teams[keeper?1-m.turn:m.turn];
 const skill=(65+.58*((t.staff20?.adapt??t.manager??60)-65))/100;
 const counts=[0,0,0],key=keeper?'lane21':'dive21';
 for(const a of m.series.attempts)if(a.side===m.turn&&Number.isFinite(a[key]))
  counts[a[key]<-.36?0:a[key]>.36?2:1]++;
 const weights=counts.map((n,i)=>keeper?1+n*skill:1/(1+n*skill));
 let x=rng()*(weights[0]+weights[1]+weights[2]);
 return x<weights[0]?-1:x<weights[0]+weights[1]?0:1;
}
function aiKeeper(m){
 const rng=stream(m,'keeper'),side=chooseLane21(m,true,rng);
 // Same 1% increments as the keeper's direction slider.
 return Math.round(100*(side?side*(.76+.24*rng()):(rng()-.5)*.24))/100;
}
function keeperWait21(m){
 const rng=stream(m,'moment'),p=playerAt(m,m.series.striker);
 // A less powerful taker gives a keeper time to delay the dive.
 return Math.round(100*rng()*Math.min(.24,.065+Math.max(0,650-powerLimit(p))*.00045))/100;
}
function aiPenalty(m){
 const slot=m.series.striker,p=playerAt(m,slot);
 return modCoreExecution.release(m,{slot,...planPenalty(m)},p);
}
function planPenalty(m){
 const rng=stream(m,'schutter'),s=m.turn,sign=s?-1:1,p=playerAt(m,m.series.striker);
 const lane=chooseLane21(m,false,rng);
 // The earlier inset leaves room for the post, radial contact and the player's angular step.
 // An uncertain taker leaves a larger margin to the post, without
 // observing the keeper. The same execution model applies on both sides.
 const error=modCoreExecution.spread(p,modCoreExecution.pressure(m));
 const target=lane*(42+18*rng()-Math.min(14,150*error.angle))+(rng()-.5)*8;
 const distance=m.series.approach12??94;
 const speed=powerLimit(p),power=Math.min(1,(510+115*rng())/speed);
 const aim=y=>{
  const heading=Math.atan2(y,148);
  return releaseAngle(p,Math.atan2(-Math.sin(heading)*(R+BALL),sign*(distance-Math.cos(heading)*(R+BALL))));
 };
 // Only a limited strike needs a reach check. The keeper's move stays
 // unknown. A wide target is of little use if the ball stops short.
 if(power===1){
  for(const y of [target,target*.52,target*.22]){
   const angle=aim(y);
   const free=modCorePhysics.cloneBoard([m.board[m.series.striker],m.board[10]]);
   launch(free,{slot:0,angle,power},speed);
   if(modCorePhysics.settle(free).goal===s)return {angle,power};
  }
  return {angle:aim(0),power};
 }
 return {angle:aim(target),power};
}
function dive12(m){
 const p=m.series,g=playerAt(m,p.goalie);
 m.board[p.goalie].vy=p.velocity21;
 modCoreMatch.physical21(m,g,1-m.turn,modCorePlayers.kickCost12(Math.abs(p.keeper)*.62));
}
function penaltyShot(m,a){
 const p=m.series;
 if(p.stage!=='aim'||!a||!Number.isFinite(a.angle)||!Number.isFinite(a.power)||a.power<modCoreExecution.minPower||a.power>1)return false;
 const player=playerAt(m,p.striker);
 launch(m.board,{slot:p.striker,angle:releaseAngle(player,a.angle),power:a.power},powerLimit(player));
 modCoreMatch.physical21(m,player,m.turn,modCorePlayers.kickCost12(a.power));
 const g=playerAt(m,p.goalie);
 // Left/right directions are always from the taker's perspective.
 p.velocity21=p.keeper*(m.turn?-1:1)*(206+g.stamina*.45)*modCorePlayers.capacity12(g.fit);
 if(!p.delay21)dive12(m);
 p.rules13=modCorePhysics.RULES;
 if(m.recordReplays)p.launch21={rules:p.rules13,board:modCorePhysics.cloneBoard(m.board),delay:p.delay21,velocity:p.velocity21,slot:p.striker,goalie:p.goalie,player:player.name,power:a.power,turn:m.turn};
 p.stage='rolling';return true;
}
function recordAttempt(m,result){
 const p=m.series,s=m.turn,scored=result==='Raak';
 const taker=playerAt(m,p.striker),keeper=playerAt(m,p.goalie);
 p.attempts.push({side:s,player:taker.id,name:taker.name,keeper:keeper.name,result,pause12:p.pause12,lane21:p.lane21,dive21:p.keeper});
 if(p.launch21){(m.penReplays21??=[]).push({...p.launch21,ticks:p.ticks,result});delete p.launch21}
 if(scored)p.goals[s]++;
 modCoreMatch.injured21(m);
 if(m.phase==='done')return;
 const n=p.attempts.length,a=Math.ceil(n/2),b=Math.floor(n/2);
 const used=m.first?[b,a]:[a,b],g=p.goals;
 const won=n<=10?(g[0]>g[1]+5-used[1]||g[1]>g[0]+5-used[0]):n%2===0&&g[0]!==g[1];
 if(won){m.phase='done';m.winner=g[0]>g[1]?0:1;m.resolution='Strafschoppen';p.stage='done'}
 else p.stage='result';
}
function nextAttempt(m){
 if(m.series.stage!=='result')return false;
 m.turn=1-m.turn;setupAttempt(m);return true;
}
function penaltyTick(m,event=null){
 const p=m.series;if(p.stage!=='rolling')return;
 const ball=m.board[10],t=m.board[p.striker],g=m.board[p.goalie];
 let hit='';
 const previousX=ball.x,previousY=ball.y;
 if(p.delay21&&p.ticks===p.delay21)dive12(m);
 const result=step([t,g,ball],(kind,a,b,speed,dvA,dvB)=>{
  modCoreMatch.contact12(m,a,b,dvA,dvB);
  event?.(kind,a,b,speed);
  if(a!==ball&&b!==ball)return;
  if(kind==='post')hit='Paal';
  if(kind==='rail')hit='Naast';
  if(kind==='disc'&&(a===g||b===g))hit='Gered';
  if(kind==='disc'&&(a===t||b===t)){if(p.touched)hit='Tweede contact';p.touched=true}
 },p.rules13??4);
 if(p.touched&&p.lane21==null&&Math.abs(ball.vx)>.1){
  const lane=(m.turn?-1:1)*ball.vy/Math.abs(ball.vx)*148/modCorePhysics.GOAL;
  p.lane21=Math.round(1000*Math.max(-1,Math.min(1,lane)))/1000+0;
 }
 if(p.launch21&&m.measure23)p.launch21.digest23=modCoreReplay.digest23(m.board,p.launch21.digest23);
 p.ticks++;
 // A shot ending at the side rail or the first save gets no second attempt.
 if(hit)recordAttempt(m,hit);
 else if(result===m.turn)recordAttempt(m,'Raak');
 else if(result!==-2||p.ticks>=5*HZ||(p.touched&&Math.abs(ball.x-previousX)+Math.abs(ball.y-previousY)<.00001))
  recordAttempt(m,'Gemist');
}
function automateSeries(m){
 const p=m.series;
 if(p.stage==='order'){for(const s of [0,1])if(!p.ready[s])confirmOrder(m,s)}
 if(p.stage==='keeper')keeperChoice(m,aiKeeper(m),modCorePenalties.keeperWait21(m));
 if(p.stage==='handoff')revealTaker(m);
 if(p.stage==='aim')penaltyShot(m,aiPenalty(m));
 while(p.stage==='rolling')penaltyTick(m);
 if(p.stage==='result')nextAttempt(m);
}

return {aiKeeper,aiPenalty,remainingTakers,nextStriker12,keeperWait21,suggested,automateSeries,beginSeries,confirmOrder,directions,keeperChoice,nextAttempt,penaltyShot,penaltyTick,playerAt,recordAttempt,revealTaker,setupAttempt};
})();
