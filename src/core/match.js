// core/match.js
const modCoreMatch=(()=>{
const {readChance}=modCoreChance;
const {selectedPlayer}=modCorePlayerEvents;
const {startTracking,newStats,finishTracking,ballContact,observeBall}=modCoreMatchStats;
const {beginSeries}=modCorePenalties;
const {ensureClock,makeClock,durationFor,turnLimit,boundary,clockText}=modCoreClock;
const {W,H,R,BALL,GOAL,body,launch,step,restoreDiscs}=modCorePhysics;
const {recordShot}=modCoreReplay;
const {gamePlan}=modCoreStrategy;
const {teamForm,forms,legal}=modCoreFormations;
const {bodyMass,powerLimit,overall,releaseAngle}=modCorePlayers;
const {random,clamp}=modCoreRandom;
function createMatch(home,away,options={}){
 const seed=options.seed??1, first=options.first??Math.floor(random(seed)()*2);
 // At team selection in a standalone match only the published squad
 // ratings are known. Careers supply current club-profile figures instead.
 const public41=options.public41??[home.rating,away.rating];
 const m={teams:[structuredClone(home),structuredClone(away)],public41,seed,first,turn:first,count:0,half:1,
  perHalf:options.perHalf||20,score:[0,0],ko:!!options.ko,leg:!!options.leg,stakes:options.stakes??null,agg:options.agg||[0,0],phase:'aim',kick:true,
  subs:[0,0],used:[[],[]],on:[[],[]],winner:null,log:[],near:[Infinity,Infinity],decider:false};
 if(m.ko&&options.goldenGoal===true)m.goldenGoal=true;
 for(const t of m.teams){
  t.staff20=modCoreStrategy.staff20(t);
  for(const p of t.roster){
   p.startFit12=p.fit;p.effort21=p.contacts12=p.impacts12=0;
  }
 }
 m.measure23=true;m.expected=[[0,0],[0,0]];m.goals=[];m.periods=[];m.playerEvents=[{},{}];m.stats=newStats();m.clock=makeClock(options.durationSeconds??durationFor(m.perHalf));m.discRadius=R;
 m.teams.forEach((t,s)=>m.on[s]=t.roster.slice(0,5).map((_,i)=>i));
 resetBoard(m);if(options.penalties)beginSeries(m);return m;
}
// Only at creation, with both coaches looking at the same public situation.
// The career prepares its own plans, including instructions from the owner.
function setupCoaches(m,controls){
 if(m.count||m.phase!=='aim'||!m.kick||m.clock.aim||m.practice||m.series||m.pending21||m.open18)return m;
 const plans=m.teams.map((_,s)=>controls.includes(s)?null:modCoreFormations.adapt21(m,s,true));
 return applyOpening(m,plans);
}
function applyOpening(m,plans){
 if(!plans.some(Boolean))return m;
 plans.forEach((v,s)=>{
  if(!v)return;
  m.teams[s].formation=structuredClone(v.points);m.teams[s].shapeName22=v.name;
 });
 m.active21=null;resetBoard(m);return m;
}
function active(m,slot){const side=slot<5?0:1;return m.teams[side].roster[m.on[side][slot%5]]}
function resetBoard(m){
 modCoreFormations.restart21(m);
 const r=random((m.seed+Math.imul(m.count+1,6971)+m.half*139)>>>0);
 m.board=m.teams.flatMap((t,s)=>teamForm(t).map(([x,y],i)=>body((s?1-x:x)*W,(s?1-y:y)*H,m.discRadius??R,bodyMass(active(m,s*5+i)),s,i)));
 for(let i=0;i<10;i++)if(active(m,i).out21)m.board[i].off21=true;
 for(const b of m.board)b.restartSeed=(m.seed+Math.imul(m.count+1,6971)+m.half*139)>>>0;
 const x=W*.5,initial=H*(.46+.08*r());let y=initial;
 const free=cy=>cy>=BALL&&cy<=H-BALL&&m.board.every(p=>p.off21||Math.hypot(p.x-x,p.y-cy)>=p.r+BALL+1);
 // A crowded centre used to pin every blocked restart to the nearest
 // disc. Look for space inside the centre circle with the local draw.
 for(let i=0;i<16&&!free(y);i++)y=H/2+(2*r()-1)*(65-BALL);
 if(!free(y)){
  for(let d=1;d<H;d++){
   if(free(initial+d)){y=initial+d;break}if(free(initial-d)){y=initial-d;break}
  }
 }
 m.board.push(body(x,y,BALL,.68,-1,10));m.kick=true;
}
function precisionBoard(m){
 // Both teams shoot from the same layout mirrored about the centre. They
 // may use any of their five players and retain their actual remaining fit.
 const round=m.precisionRound||1,offset=[0,-44,44][(round-1)%3];
 const attackers=[[160,125],[185,345],[420,158],[480,350],[563,244+offset]];
 const defenders=[[766,248],[692,100],[724,380],[611,80],[580,400]];
 const pos=(x,y)=>m.turn===0?[x,y]:[W-x,H-y];
 m.board=m.teams.flatMap((t,s)=>(s===m.turn?attackers:defenders).map(([x,y],i)=>
  body(...pos(x,y),m.discRadius??R,bodyMass(active(m,s*5+i)),s,i)));
 m.board.push(body(...pos(622,236+offset),BALL,.68,-1,10));m.kick=false;
}
// Neighbouring physically possible executions are evaluated from the launch
// state. No match RNG draws or observations from the actual shot are used.
function chance21(m,a,p){
 // A recorded drill can be compared to its film. The same pre-release
 // forecast is used, without pressure or a second set of career totals.
 // Detached trials without a film do not require a report.
 if(m.kick||m.decider||m.practice&&!m.recordReplays||!m.expected)return null;
 return modCoreChance.estimateChance(m.board,m.turn,a.intent??a,p,
  modCoreExecution.spread(p,modCoreExecution.pressure(m)));
}

// One gate for both controllers, including restored games whose clock is
// already at the deadline. The period boundary wins ties, as in advanceAim.
function canAct(m){
 if(m.phase!=='aim'||m.series||m.board.some(p=>!p.off21&&(p.vx||p.vy)))return false;
 const c=ensureClock(m);
 if((!m.decider&&c.elapsed>=boundary(m))||((!m.practice||m.decider)&&c.aim>=turnLimit(m))){
  advanceAim(m,1);return false;
 }
 return true;
}
function shoot(m,a){
 if(a?.skip21)return skip21(m);
 if(!a||!canAct(m)||!Number.isInteger(a.slot)||a.slot<0||a.slot>9||(a.slot<5?0:1)!==m.turn||m.board[a.slot]?.off21||active(m,a.slot).out21||!Number.isFinite(a.angle)||!Number.isFinite(a.power)||a.power<modCoreExecution.minPower||a.power>1)return false;
 restoreDiscs(m.board);
 const p=active(m,a.slot),prior21=chance21(m,a,p);launch(m.board,{...a,angle:releaseAngle(p,a.angle)},powerLimit(p));
 if(m.recordReplays){
  m.currentShot=recordShot(m.board,a.slot,p,a,m.turn,m.kick);
  m.currentShot.time21=clockText(m);m.currentShot.half=m.half;m.currentShot.on=m.on.map(row=>row.slice());
  // The actual plan is public after the restart. Never include a
  // pending order, the coach's book or notes. No entry for a drill.
  const prior=m.shots20?.at(-1);
  if(!m.practice&&!m.decider&&(m.kick||prior?.half!==m.half||prior?.number!==m.count)&&
     m.active21?.length===2&&m.active21.every(v=>modCoreFormations.legal(v?.points))){
   m.currentShot.plans49=m.active21.map(v=>({
    points:v.points.map(p=>p.slice()),name:v.name||modCoreFormations.label21(v.points)
   }));
  }
  m.currentShot.fitness=m.on.map((ids,s)=>ids.map(i=>m.teams[s].roster[i].fit));
 }
 m.opening23??=m.active21?.map(x=>x?.name);
 m.rules13=modCorePhysics.RULES;startTracking(m);selectedPlayer(m,a.slot,a.power);
 if(m.tracking){
  // One transition point preserves old reports, including a save resumed
  // with an old shot still rolling. Retain the immutable xg10 save field.
  if(prior21)m.xgFrom11??=m.count+1;
  m.tracking.test23=prior21?.test23;m.tracking.power23=a.power;m.tracking.xg10=prior21?.xg;m.tracking.prior21=prior21?12*prior21.xg/1000:undefined;m.tracking.near21=prior21?.near;m.tracking.full20=a.power>=.9;m.tracking.kind20=a.type||'Handmatig';
  const map=(m.heat20??=[Array(48).fill(0),Array(48).fill(0)])[m.turn],b=m.board[10];
  map[clamp(Math.floor(b.y*6/H),0,5)*8+clamp(Math.floor(b.x*8/W),0,7)]++;
 }
 physical21(m,p,m.turn,modCorePlayers.kickCost12(a.power));
 m.phase='rolling';m.shotSteps=0;return true;
}
function tick(m,event=null){
 if(m.phase!=='rolling')return;
 const c=ensureClock(m);
 if(m.currentShot&&m.currentShot.rules==null){
  m.currentShot.previousSteps=m.shotSteps||0;m.currentShot.rules=3;
 }
 m.rules13??=m.currentShot?.rules??4;
 if(!m.decider){if(c.elapsed<boundary(m))c.elapsed++;else c.added++}
 const result=step(m.board,(kind,a,b,speed,dvA,dvB)=>{
  ballContact(m,kind,a,b);contact12(m,a,b,dvA,dvB);event?.(kind,a,b,speed);
 },m.currentShot?.rules??m.rules13??4);
 if(m.currentShot&&m.measure23)m.currentShot.digest23=modCoreReplay.digest23(m.board,m.currentShot.digest23);
 observeBall(m);if(result===-2&&m.expected&&m.tracking?.prior21==null)readChance(m);m.shotSteps++;
 if(m.ko&&(m.decider||!m.kick)){
  const b=m.board[10],x=m.turn===0?W:0;
  // A ball that has crossed the line is at zero distance from that goal.
  const horizontal=m.turn===0?Math.max(0,x-b.x):Math.max(0,b.x-x);
  const gap=Math.hypot(horizontal,Math.max(0,Math.abs(b.y-H/2)-GOAL));
  if(m.decider)m.near[m.turn]=Math.min(m.near[m.turn]??Infinity,gap);
  else{
   m.openBest??=[W*2,W*2];
   m.openBest[m.turn]=Math.min(m.openBest[m.turn],gap);
  }
 }
 if(result!==-2)finishTurn(m,result);
}
function log(m,text){m.log.push(text);if(m.log.length>12)m.log.shift()}
function finishTurn(m,goal){
 const shooter=m.turn,valid=goal>=0&&!m.kick;
 if(!m.tracking&&m.measure23)(m.pauses23??=[]).push([m.count+1,m.turn,m.half,clockText(m),+(m.passLog21?.at(-1)?.count===m.count)]);
 if(m.currentShot&&m.measure23)m.currentShot.check23=modCoreReplay.mark23(m.board,m.shotSteps,goal);
 if(valid&&m.goals){
  const touch=modCorePlayerEvents.scorer21(m,goal),player=touch&&m.teams[touch[0]].roster[touch[1]];
  m.goals.push({half:m.half,side:goal,time:clockText(m),player:player?.name||null,own:!!touch&&touch[0]!==goal});
 }
 finishTracking(m,goal,valid);chargeField21(m);injured21(m,valid?goal:null);
 if(m.currentShot){
  m.lastShot={...m.currentShot,goal,valid,number:m.count+1};
  const shots=m.shots20??=[];shots.push(m.lastShot);
  // All launch conditions retained for this match only.
  delete m.currentShot;
 }
 delete m.limit21;m.count++;m.phase='aim';
 if(valid){m.score[goal]++;log(m,'Doelpunt · '+m.teams[goal].name)}
 else if(goal>=0)log(m,'Directe aftrap telt niet');
 m.turn=valid?1-goal:1-shooter;m.kick=false;
 m.clock.aim=0;
 if(m.decider){
  if((m.count-m.precisionStart)%2===0&&resolvePrecision(m))return;
  m.turn=(m.count-m.precisionStart)%2===0?m.first:1-m.first;precisionBoard(m);return;
 }
 for(let side=0;side<2;side++)if(m.on[side].every(i=>m.teams[side].roster[i].out21)){m.resolution='Geen inzetbare spelers';endMatch(m,1-side);return}
 if(valid&&m.goldenGoal&&m.ko&&m.half>=3){finishPeriod(m);return}
 if(m.clock.elapsed>=boundary(m)){finishPeriod(m);return}
 if(valid){
  // Both managers assess the new score before either shape becomes visible.
  for(let s=0;s<2;s++)if(m.coaches17?.[s])modCoreFormations.adapt21(m,s);
  resetBoard(m);
 }else if(goal>=0){const plan=m.pending21;m.pending21=null;resetBoard(m);m.pending21=plan}
}
function resolvePrecision(m){
 if(aggregate(m)!==0){m.resolution='Precisieduel';endMatch(m);return true}
 const near=m.near;
 if(Math.abs(near[0]-near[1])>.001){
  m.resolution='Doelnabijheid';endMatch(m,near[0]<near[1]?0:1);return true;
 }
 if(m.precisionRound>=3){
  const best=m.openBest||[W*2,W*2],different=Math.abs(best[0]-best[1])>.001;
  if(different){m.resolution='Beste kans in open spel';endMatch(m,best[0]<best[1]?0:1);return true}
  // Only legacy saves still reach this precision round. If all their
  // sporting criteria remain tied, play the normal physical shoot-out.
  m.decider=false;beginSeries(m);log(m,'Precisieduel gelijk · strafschoppen');return true;
 }
 m.precisionRound=(m.precisionRound||1)+1;m.near=[1e6,1e6];return false;
}
function finishPeriod(m){
 chargeField21(m);
 if(m.periods&&m.stats&&!m.periods.some(h=>h.half===m.half)){
  m.periods.push({half:m.half,score:m.score.slice(),stats:m.stats.map(row=>row.slice())});
 }
 m.clock.aim=0;m.clock.added=0;
 if(m.half===1){m.phase='break';rest12(m);return}
 if(m.half===2&&(!m.ko||aggregate(m)!==0)){endMatch(m);return}
 if(m.goldenGoal&&m.ko&&m.half>=3&&aggregate(m)!==0){
  m.resolution='Golden Goal';endMatch(m);return;
 }
 if(m.half===4){
  if(aggregate(m)!==0){m.resolution='Verlenging';endMatch(m);return}
  rest12(m);beginSeries(m);log(m,'Strafschoppen');return;
 }
 m.half++;m.phase='break';rest12(m);log(m,m.half===3?'Verlenging':'Rust verlenging');
}
function skip21(m){
 if(m.practice||m.decider||!canAct(m))return false;
 const s=m.turn;
 (m.skips21??=[0,0])[s]++;
 (m.passLog21??=[]).push({s,half:m.half,at:clockText(m),count:m.count});
 log(m,'Beurt overgeslagen · '+m.teams[s].name);
 if(m.clock.aim<1){advanceAim(m,1);if(m.phase!=='aim'||m.turn!==s)return true}
 finishTurn(m,-1);return true;
}
function advanceAim(m,ticks){
 if(m.phase!=='aim'||ticks<=0||(m.practice&&m.relaxedAim&&!m.decider))return;
 const c=ensureClock(m),limit=m.practice&&!m.decider?Infinity:turnLimit(m);
 const n=Math.max(0,Math.min(Math.floor(ticks),limit-c.aim,m.decider?Infinity:boundary(m)-c.elapsed));
 c.aim+=n;if(!m.decider)c.elapsed+=n;
 if(!m.decider&&c.elapsed>=boundary(m)){finishPeriod(m);return}
 if(c.aim>=limit){log(m,'Beurt verstreken · '+m.teams[m.turn].name);finishTurn(m,-1)}
}
const aggregate=m=>m.score[0]+m.agg[0]-m.score[1]-m.agg[1];
function endMatch(m,by=null){m.pending21=[null,null];m.phase='done';m.winner=by??(aggregate(m)>0?0:aggregate(m)<0?1:null)}
function rest12(m){
 // Apply once on entry, so the half-time comparison uses the capacities
 // available at the restart. Saves made at half-time are idempotent.
 const key=m.clock.elapsed;
 if(key===m.rested12)return;
 m.rested12=key;
 for(const t of m.teams)for(const p of t.roster)modCorePlayers.pause12(p,m.half===1?15:5);
}
function resumeHalf(m){
 if(m.phase!=='break')return;
 ensureClock(m);
 rest12(m);delete m.limit21;commitBreak(m);
 if(m.half===1)m.half=2;
 m.clock.aim=0;m.clock.added=0;m.turn=m.half%2===0?1-m.first:m.first;m.phase='aim';resetBoard(m);
}
const maxSubs=2;
const remainingSubs=(m,s)=>Math.max(0,maxSubs-m.subs[s]);
// Never charge idle time. Old suspended matches can still have loadTick21.
function chargeField21(m){m.loadTick21=m.clock.elapsed}
function physical21(m,p,s,effort,shock=0){
 if(m.practice||m.decider||p.out21||!(effort>0||shock>0))return;
 const load=modCorePlayers.exert12(p,effort,shock);
 // A mild injury makes the player less fit, not immune to another hit.
 // Use the ordinary assessment for the actual new effort or collision.
 if(p.hurt21===3)return;
 const id=m.teams[s].roster.indexOf(p);
 const rng=random(modCoreRandom.hash([m.seed,'zorg12',m.count,s,id,p.contacts12||0,m.series?.attempts?.length||0].join('/')));
 const issue=modCorePlayers.assess12(p,load,shock,rng);
 if(!issue||p.hurt21&&(issue.days<=(p.absence21??p.injury12?.days??0)||issue.severity<p.hurt21))return;
 // Settle all contacts from this turn together. Keep completed events
 // in the match log and the longest absence in the career record.
 const pending=p.hurt21&&m.injuries21?.find(x=>!x.done&&x.s===s&&x.id===id);
 modCorePlayers.injuryLoad12(p,issue);
 const event={...issue,s,id,name:p.name,half:m.half,time:clockText(m),count:m.count};
 if(pending)Object.assign(pending,event);
 else (m.injuries21??=[]).push(event);
}
function contact12(m,a,b,dvA,dvB){
 // Only the actual change of velocity is relevant. Glancing contact and
 // an impact with the much lighter ball transfer less momentum.
 if(dvA>0&&a.side>=0&&!a.off21)physical21(m,active(m,a.side*5+a.slot%5),a.side,0,dvA/1000);
 if(dvB>0&&b.side>=0&&!b.off21)physical21(m,active(m,b.side*5+b.slot%5),b.side,0,dvB/1000);
}
function injured21(m,goal=null){
 if(!m.injuries21)return;
 for(const issue of m.injuries21){
  if(issue.done)continue;issue.done=true;
  const {s,id,severity}=issue,team=m.teams[s],p=team.roster[id],k=m.on[s].indexOf(id);if(k<0)continue;
  if(!p.injury12)modCorePlayers.injuryLoad12(p,issue);
  const options=team.roster.map((p,i)=>i).filter(i=>!m.on[s].includes(i)&&!m.used[s].includes(i)&&!team.roster[i].out21);
  const merit=i=>overall(modCorePlayers.effective12(team.roster[i]));
  options.sort((a,b)=>merit(b)-merit(a));
  issue.text=p.name+['',' · lichte tik',' · beperkt inzetbaar',' · moet eruit'][severity];
  if(severity===3&&m.series){
   const order=m.series.orders[s].filter(i=>i!==k);
   if(order.length){
    // The full 120 minutes have already been played before a shoot-out injury.
    charge17(m,s,m.on[s]);
    m.series.orders[s]=order;p.out21=true;p.left21=m.clock.elapsed;
    m.board[s*5+k].off21=true;
   }else{
    m.series.stage='done';m.resolution='Geen inzetbare spelers';endMatch(m,1-s);
   }
  }else if(severity===3){
   // The current goal has not yet been added. A tied knockout still needs
   // the replacement for extra time or the shoot-out.
   const margin=aggregate(m)+(goal===0?1:goal===1?-1:0);
   const closing=!m.decider&&(goal!==null&&m.goldenGoal&&m.ko&&m.half>=3||
    m.clock.elapsed>=boundary(m)&&(m.half===2&&(!m.ko||margin!==0)||m.half===4&&margin!==0));
   if(closing&&remainingSubs(m,s)&&options.length){
    issue.text=p.name+' · geblesseerd bij het eindsignaal';log(m,issue.text);continue;
   }
   charge17(m,s,m.on[s]);
   p.out21=true;p.left21=m.clock.elapsed;
   if(remainingSubs(m,s)&&options.length){
    const into=options[0];
    m.used[s].push(id);m.on[s][k]=into;m.subs[s]++;
    if(m.stats?.[s]?.length>10)m.stats[s][10]++;
    recordChange(m,s,[id],[into],'Noodwissel na uitval');refreshMass(m);
    issue.text+=' · '+team.roster[into].name+' valt in';
   }else{
    m.board[s*5+k].off21=true;
    issue.text+=' · verder met '+m.on[s].filter(i=>!team.roster[i].out21).length+' spelers';
   }
  }
  log(m,issue.text);
 }
}

function charge17(m,s,ids){
 if(!m.clock)return;
 const v=m.time17??={last:[0,0],sum:[{},{}]};
 const duration=Math.max(0,m.clock.elapsed-v.last[s]);
 for(const id of ids)if(!m.teams[s].roster[id].out21)v.sum[s][id]=(v.sum[s][id]||0)+duration;
 v.last[s]=m.clock.elapsed;
}
function recordChange(m,s,out,into,reason){
 (m.changes??=[]).push({side:s,count21:m.count,time:clockText(m),half:m.half,free:!out.length,break21:m.phase==='break',
  out:out.map(i=>m.teams[s].roster[i].name),into:into.map(i=>m.teams[s].roster[i].name),reason});
}
function setBreakLineup(m,s,ids,formation,reason='Rust'){
 if(m.phase!=='break'||![0,1].includes(s)||!Array.isArray(ids)||ids.length!==5||new Set(ids).size!==5||
  ids.some(i=>!Number.isInteger(i)||!m.teams[s].roster[i])||!legal(formation))return false;
 // Keep the original five until play resumes. Draft edits never create appearances.
 const original=m.breakDraft?.[s]?.on||m.on[s];
 if(ids.some(i=>m.used[s].includes(i)||m.teams[s].roster[i].out21&&!original.includes(i))||
   ids.filter(i=>!original.includes(i)).length>remainingSubs(m,s)||
   original.some(i=>m.teams[s].roster[i].out21&&!ids.includes(i)))return false;
 const draft=m.breakDraft??=[null,null];
 draft[s]??={on:original.slice(),form:teamForm(m.teams[s])};
 draft[s].reason=reason;
 m.on[s]=ids.slice();
 const pending=m.pending21?.[s],activePlan=m.active21?.[s],carry=pending||activePlan;
 modCoreFormations.plan21(m,s,formation,carry&&JSON.stringify(carry.points)===JSON.stringify(formation)?carry.name:undefined);
 refreshMass(m);return true;
}
function commitBreak(m){
 for(const s of [0,1]){
  const old=m.breakDraft?.[s];if(!old)continue;
  charge17(m,s,old.on);const out=old.on.filter(i=>!m.on[s].includes(i)),into=m.on[s].filter(i=>!old.on.includes(i));
  m.subs[s]+=out.length;m.used[s].push(...out);
  if(m.stats?.[s]?.length>10)m.stats[s][10]+=out.length;
  const history=m.previousFive??=[[],[]];
  history[s]=[...new Set([...history[s],...old.on])];
  if(out.length||old.on.join()!==m.on[s].join())
   recordChange(m,s,out,into,old.reason);
 }
 delete m.breakDraft;
}
// A loaded board can still contain the previous masses. Switch both
// lineups together on the first substitution, never during a shot.
function refreshMass(m){
 for(let i=0;i<10;i++)m.board[i].m=bodyMass(active(m,i));
}
function substitute(m,side,slot,index,reason='Wissel'){
 if(![0,1].includes(side)||!Number.isInteger(slot)||slot<0||slot>=5||!Number.isInteger(index)||
 !m.teams[side].roster[index]||m.on[side].includes(index))return false;
 if(m.phase==='break')return setBreakLineup(m,side,m.on[side].map((x,k)=>k===slot?index:x),m.pending21?.[side]?.points||teamForm(m.teams[side]),reason);
 if(!canAct(m)||m.turn!==side||!remainingSubs(m,side)||m.used[side].includes(index))return false;
 const out=m.on[side][slot];if(m.teams[side].roster[out].out21||m.teams[side].roster[index].out21)return false;
 m.limit21=modCoreClock.turnLimit(m);
 chargeField21(m);charge17(m,side,m.on[side]);recordChange(m,side,[out],[index],reason);
 if(m.stats?.[side]?.length>10)m.stats[side][10]++;
 if(!m.used[side].includes(out))m.used[side].push(out);
 m.on[side][slot]=index;m.subs[side]++;refreshMass(m);return true;
}
// A change of position is free at half-time. Compare complete fives,
// including moves which put a starter into a role vacated by a team-mate.
// Each state records occupied slots and the number of reserves selected.
function breakFive(m,s,form,plan,grade,bench){
 const on=m.on[s],roster=m.teams[s].roster,limit=remainingSubs(m,s);
 const roles=form.map(([x])=>modCoreFormations.roleAt(x));
 const continuity=3-2*plan.flex+Math.max(0,.6-modCoreClock.progress(m))*6;
 const vacant=on.reduce((mask,i,k)=>roster[i].out21?mask|(1<<k):mask,0);
 const scores=new Float64Array(32*(limit+1)).fill(-Infinity),paths=[];
 scores[vacant]=0;
 for(const i of on.concat(bench)){
  const player=roster[i];if(player.out21)continue;
  const slot=on.indexOf(i),reserve=slot<0;
  if(reserve&&!limit)break;
  // Keeping a healthy starter saves an option. Injuries reduce that value.
  const keep=reserve?0:(player.hurt21||player.fit<63)?.4:continuity;
  const values=roles.map((role,k)=>grade(i,role)+keep-(!reserve&&slot!==k?.125:0));
  for(let n=reserve?limit-1:0;n>=0;n--)for(let mask=30;mask>=0;mask--){
   const from=32*n+mask;if(scores[from]===-Infinity)continue;
   for(let k=0;k<5;k++){
    if(mask&(1<<k))continue;
    const target=from+(1<<k)+(reserve?32:0),score=scores[from]+values[k];
    if(score>scores[target]+1e-8){
     scores[target]=score;paths[target]={prev:paths[from],i,k};
    }
   }
  }
 }
 let best=31;
 for(let n=1;n<=limit;n++){
  const index=32*n+31;
  if(n===limit&&m.ko)scores[index]-=1.1*(1-plan.riskAppetite);
  if(scores[index]>scores[best]+1e-8)best=index;
 }
 const ids=on.slice();
 for(let row=paths[best];row;row=row.prev)ids[row.k]=row.i;
 return ids;
}
// The player inherits the disc's actual position. A direct approach to the
// ball matters more when the lane is open and points toward the far goal.
function liveRole(m,s,k){
 const disc=m.board[5*s+k],ball=m.board[10],own=s?W:0;
 const depth=(s?W-disc.x:disc.x)/W;
 if(m.kick)return {role:modCoreFormations.roleAt(depth),lane:0,run:0};
 const dx=ball.x-disc.x,dy=ball.y-disc.y,length=Math.hypot(dx,dy)||1;
 const run=Math.max(0,length-disc.r-ball.r),ux=dx/length,uy=dy/length;
 const gx=W-own-ball.x,gy=H/2-ball.y;
 let lane=clamp((ux*gx+uy*gy)/Math.max(1,Math.hypot(gx,gy)),0,1);
 for(let j=0;j<10&&lane>0;j++){
  const d=m.board[j];if(d===disc||d.off21)continue;
  const x=d.x-disc.x,y=d.y-disc.y,along=clamp(x*ux+y*uy,0,run);
  const gap=Math.hypot(x-along*ux,y-along*uy)-disc.r-d.r;
  lane*=clamp(1+gap/disc.r,0,1);
 }
 const depthBall=Math.abs(ball.x-own);
 const line=H/2+(ball.y-H/2)*depth*W/Math.max(1,depthBall);
 const cover=depth*W<depthBall?clamp(1-Math.abs(disc.y-line)/(disc.r+GOAL),0,1):0;
 // One deflection can carry a forward back to their own goal. Blend
 // today's visible assignment with actual opportunities on this turn.
 const start=m.active21?.[s]?.points?.[k]?.[0]??depth;
 const role=.4*modCoreFormations.roleAt(start)+.6*(2*depth-1+lane-cover);
 return {role:clamp(role,-1,1),lane,run};
}
function autoSub(m,s){
 let visible=m;
 if(m.phase==='break'){
  if(m.breakDraft?.[s]||m.pending21?.[s]&&!m.pending21[s].automatic)return false;
  // Both coaches decide from the last public five. A rival's private
  // half-time draft is already in m.on for editing, not yet in play.
  const rival=1-s,draft=m.breakDraft?.[rival];
  if(draft){
   visible={...m,on:m.on.slice(),board:modCorePhysics.cloneBoard(m.board),pending21:[null,null],breakDraft:null};
   visible.on[rival]=draft.on;refreshMass(visible);
   visible.pending21[s]=m.pending21?.[s];
  }
  modCoreFormations.adapt21(visible,s);
  if(draft)(m.pending21??=[null,null])[s]=visible.pending21[s]??null;
 }
 const rest=m.phase==='break',elapsed=m.clock.elapsed/m.clock.regular;
 if(!rest&&(m.phase!=='aim'||m.turn!==s||!m.count||!remainingSubs(m,s)))return false;
 const team=m.teams[s],plan=gamePlan(visible,s),on=m.on[s];
 const bench=team.roster.map((p,i)=>i).filter(i=>!m.used[s].includes(i)&&!on.includes(i)&&!team.roster[i].out21);
 if(!rest&&!bench.length)return false;
 const scene=team.line14,grades=[],read=plan.skills.adapt/100;
 const grade=(i,role=0)=>{
  const player=team.roster[i];
  if(player.out21)return -Infinity;
  let row=grades[i];
  if(!row){
   const p=modCorePlayers.effective12(player),base=overall(p),pre=scene?.priorities?.[player.id];
   const observed=m.playerEvents?.[s]?.[i]||{};
   // Read only events on this table. No player grades or xG as an ability bonus.
   const seen=(observed.turns||0)+(observed.blocks||0);
   const fitRole=((observed.blocks||0)+(observed.gain23||0)-(observed.loss23||0))*(1+plan.protect)
     +((observed.target21||0)+(observed.open23||0))*(1+plan.chase);
   const evidence=plan.skills.adapt/100*fitRole/(seen+5);
   const caution=plan.skills.management/100*(1-plan.riskAppetite*.55);
   const exposure=(player.hurt21||0)*4+(player.readiness12?.rehab||0)*3+Math.max(0,75-p.fit)*.12;
   const importance=Math.max(m.ko?.85:.35,m.context?.[s]?.importance||0);
   const tired=(player.effort21||0)*(1.12-.007*p.stamina);
   const protect=pre?.recovery&&elapsed>=.5?6:0;
   const minutes=!on.includes(i)?(pre?.minutes||0)*4:0;
   const future=(pre?.care||0)*.5+(pre?.rotation||0)*.25;
   const fatigue=exposure+tired*.12+(future+protect)*(1.25-importance*.5);
   const order=(scene?.rest?.includes(player.id)?2:0)*(1-importance*.5);
   row=grades[i]={base:base+evidence-caution*fatigue+minutes-order+(p.time-1.8)*1.5,
    attack:(p.power+p.aim)/2-base,anchor:p.mass-base,p};
  }
  const position=role*(.12+.09*read);
  return row.base+(.15+plan.chase*.22+position)*row.attack
    +(.10+plan.protect*.26-position)*row.anchor;
 };
 if(rest){
  const form=m.pending21?.[s]?.points||teamForm(team);
  return setBreakLineup(m,s,breakFive(m,s,form,plan,grade,bench),form,plan.mode);
 }
 const left=Math.max(0,modCoreClock.boundary(m)-m.clock.elapsed);
 const late=m.half>1&&left<2*modCoreClock.turnLimit(m);
 const option=(remainingSubs(m,s)===1&&!late?1.6:0)*(1.3-.7*elapsed);
 const recent=m.lastSub?.[s]==null?0:Math.max(0,5-(m.count-m.lastSub[s]));
 let best=null;
 on.forEach((i,k)=>{
  if(team.roster[i].out21)return;
  const {role,lane,run}=liveRole(m,s,k);
  const current=grade(i,role),outgoing=grades[i].p,emergency=team.roster[i].hurt21||outgoing.fit<63;
  const reach=p=>lane?clamp(.5+(modCorePhysics.rollDistance(p.speed)-run)/(2*R),0,1):0;
  const opening=lane*read*(3+5*plan.chase),access=reach(outgoing);
  for(const j of bench){
   const value=grade(j,role),reserve=grades[j].p;
   const tactical=Math.abs(plan.pressure)*Math.max(0,(plan.pressure>0?reserve.power-outgoing.power:reserve.mass-outgoing.mass)*.05);
   const continuity=(outgoing.fit>83?1.9:.7)*(1.55-plan.flex)+Math.max(0,(outgoing.aim-reserve.aim)*.035);
   const threshold=continuity+option+Math.max(0,.70-elapsed)*8+recent-tactical;
   const recovery=(team.policy21?.rest||0)*Math.max(0,reserve.fit-outgoing.fit);
   // Compare net gains, so a costly change elsewhere cannot rule out a
   // useful replacement for an injured or exhausted player.
   const gain=value-current+opening*(reach(reserve)-access)+recovery-(emergency?Math.min(threshold,.45):threshold);
   if(gain>0&&(!best||gain>best.gain))best={j,k,gain,i};
  }
 });
 if(!best)return false;
 const out=team.roster[best.i];
 const ok=substitute(m,s,best.k,best.j,out.hurt21?'Blessure':out.fit<75?'Vermoeidheid':plan.mode);
 if(ok)(m.lastSub??=[null,null])[s]=m.count;
 return ok;
}

return {setupCoaches,applyOpening,active,advanceAim,physical21,contact12,injured21,chargeField21,skip21,autoSub,createMatch,maxSubs,remainingSubs,resetBoard,resumeHalf,setBreakLineup,shoot,substitute,tick};
})();
