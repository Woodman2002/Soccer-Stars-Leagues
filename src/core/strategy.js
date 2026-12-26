// core/strategy.js
const modCoreStrategy=(()=>{
const {progress}=modCoreClock;
const {clamp}=modCoreRandom;

// Assess the ability to get back into play and contest space. Extra stamina
// protects actual fitness over time. It does not buy room to press at kickoff.
// Finer aim changes the available angles, not the amount of defensive cover.
function fieldStrength(m,side){
 return m.on[side].reduce((sum,id)=>{
  const p=m.teams[side].roster[id];
  if(p.out21)return sum;
  const now=modCorePlayers.effective12(p);
  return sum+(now.power+now.mass)/2;
 },0)/5;
}
// Derived only from the coach identity and level. Caches are keyed by
// the actual team object, never by a club ID shared across careers.
const skills14=new WeakMap(),traits14=new WeakMap();
function staff20(team){
 const id=team.boss20?.id??team.formSeed??team.id,level=team.manager??60;
 if(team.boss20?.craft32)return {...team.boss20.craft32};
 const old=skills14.get(team);if(old?.id===id&&old.level===level)return {...old.skills};
 const skills=craft32.scores(id,level);
 skills14.set(team,{id,level,skills});return {...skills}
}
function traits22(b,style=.5){
 const key=b.id||b.name,prev=traits14.get(b);
 if(prev?.key===key&&prev?.style===style&&prev.changes===b.values32)return {...prev.traits};
 const u=key=>(modCoreRandom.hash((b.id||b.name)+'/persoon/'+key)>>>0)/4294967296;
 const n=key=>Math.round(100*u(key));
 const traits={ambition:n('ambitie'),loyalty:n('binding'),discipline:n('beroep'),stubborn:n('eigenwijs'),pressure:n('druk'),leadership:n('leider'),risk:Math.round(64*style+36*u('risico')),direct:n('direct'),security:n('zekerheid'),academy:n('jeugd'),experienced:n('ervaring'),patience:n('geduld'),thrift:n('zuinig'),learning:n('leren'),...b.values32};
 traits14.set(b,{key,style,traits,changes:b.values32});return {...traits};
}
// Reading a pattern takes both a coach and players who can see it on
// the field. No bench, opponent rating, club name or remaining potential.
// A player with no recorded biography uses a neutral experience estimate.
function fieldReading42(m,side){
 let sum=0,count=0;
 for(let j=0;j<m.on[side].length;j++){
  const p=m.teams[side].roster[m.on[side][j]];
  if(m.board?.[side*5+j]?.off21||p.out21||p.fit<=0)continue;
  const minutes=p.readingMinutes42;
  const practice=minutes==null?.5:minutes/(minutes+2*14*90);
  const feel=.55*modCorePlayers.insight(p)+45*practice;
  // Judging a contact draws on aim, familiarity with range and touch.
  const touch=.72*p.aim+.18*p.power+.10*feel;
  sum+=touch*modCorePlayers.capacity12(p.fit);
  count++;
 }
 return count?sum/count:null;
}
function gamePlan(m,s,opening=false){
 const other=1-s,objective=modCoreClock.objective19(m,s);
 const {margin,stake,target,short,optional,secure}=objective,urgency=modCoreClock.timePressure(m,objective);
 const elapsed=progress(m),late=.24+.76*elapsed**1.5;
 const team=m.teams[s],style=2*(team.style??.5)-1;
 const traits=traits22(team.boss20||{id:team.formSeed??team.id},team.style??.5);
 const direct=traits.direct/100,riskAppetite=traits.risk/100,flex=1-traits.stubborn/100;
 // Prepare cover against a strong public squad. A weaker opponent is
 // no evidence that a high press is safe. Once the ball is in play,
 // judge the space from the discs that actually took the field.
 const expected=opening&&m.public41?m.public41[s]-m.public41[other]:0;
 const gap=opening?(Number.isFinite(expected)?clamp(expected/28,-1,0):0):
  clamp((fieldStrength(m,s)-fieldStrength(m,other))/38,-1,1);
 const skills=m.teams[s].staff20||staff20(m.teams[s]),hist=m.play20?.[other]||[],n=hist.length;
 const observation=.64*skills.adapt+.36*skills.management;
 const field=fieldReading42(m,s)??observation;
 const insight=clamp((.55*observation+.45*field-25)/68,.08,1)*(.65+.35*flex);
 const read=n>=4?insight:0;
 // Match sheets are evidence about the opposition, never a look at today's
 // selection. Let actual play replace that evidence over one live window.
 const past=m.opposition?.[other];
 const trust=past?insight*past.games/(past.games+2):0;
 const prior=trust*Math.max(0,1-Math.max(n,m.count/2)/10);
 const liveBanks=read*hist.filter(x=>x[0]).length/(n||1);
 const banks=prior?liveBanks*(1-prior/insight)+prior*past.banks/past.turns:liveBanks;
 const hard=read*hist.filter(x=>x[1]).length/(n||1);
 // A team reaching the target often while conceding few attempts calls
 // for cover. Leave room to press if they regularly allow a clear shot.
 const threat=prior?prior*(past.on/past.turns-past.against/past.faced):0;
 const base=style*.18+(riskAppetite-.5)*.23+(direct-.5)*.066+gap*.31+(skills.attack-skills.defence)*.004
  -threat*(1-riskAppetite*.5);
 // Shorter range means a team needs to keep its attackers closer to the
 // ball. Neither the physical range nor the players' accuracy is changed.
 const ours=m.on[s].map(i=>team.roster[i]).filter(p=>!p.out21);
 const range=ours.reduce((sum,p)=>sum+modCorePhysics.rollDistance(modCorePlayers.powerLimit(p)),0)/Math.max(1,ours.length);
 // Keep the existing tactical thresholds in field units instead of launch speed.
 const buildup=clamp((.737-range/modCorePhysics.W)/.444,0,1);
 const context=m.context?.[s],risk=context?.caution??(m.ko?.24:0);
 let pressure=base-risk*(margin===0?1:.5),reason='';
 if(!margin&&!stake&&context){
  pressure+=(context.push||0)*(.38+.62*late);
  reason=context.label;
 }
 if(margin>0){pressure-=(.68+Math.min(margin-1,2)*.10)*late;reason='Voorsprong vasthouden'}
 if(margin<0){pressure+=(.82+Math.min(-margin-1,2)*.13)*late;reason='Achterstand inlopen'}
 // The required result takes precedence over the scoreboard. A goal
 // reduces the deficit even if it is only the first of several needed.
 if(stake&&(short||margin<=0&&secure)){
  const weight=short ? .34+.66*urgency : .38+.62*late;
  // Keep cover when a narrow lead may already be enough. An outright
  // requirement is different from improving the odds of qualification.
  const push=optional ? .28+.52*riskAppetite : 1;
  pressure=base*(1-weight)+(short?push:-.94)*weight;
  reason=stake.label||(short?'Nog '+short+' nodig':'Een punt volstaat');
 }
 if(margin===0&&!stake&&m.ko&&!context)reason='Gelijk in het knock-outduel';
 if(m.leg&&margin!==0)reason=margin>0?'Voorsprong in het tweeluik verdedigen':'Achterstand in het tweeluik inlopen';
 const stats=m.stats?.[s],against=m.stats?.[other];
 // Require several possessions before changing the plan based on the run of play.
 const recent=m.actions20?.slice(-14)||[];
 const attacks=recent.filter(a=>a.s===s),allowed=recent.filter(a=>a.s===other);
 const danger=items=>items.reduce((sum,a)=>sum+(a.goal===a.s?.8:a.on?.38:a.post?.26:a.attack?.11:0),0);
 const chances=danger(attacks),conceded=danger(allowed);
 // Fade obsolete information. Use only chances already played and observed.
 const stalled=attacks.length>=4?clamp((attacks.length-3-7*chances)/6,0,1)*(.5+read/2):
   stats?clamp((stats[0]-5-4*stats[3])/12,0,1):0;
 const stress=allowed.length>=4?clamp(conceded-chances,0,1)*(.5+read/2):stats&&against?clamp((against[3]-stats[3]-1)/5,0,1):0;
 if(!margin&&!stake){
  pressure+=gap*.25*late;
  if(Math.abs(gap)>.55&&!m.ko&&!reason)reason=gap<0?'Compact blijven en counteren':'Ruimte maken voor een schot';
 }
 pressure+=stalled*.15*Number(!secure)-stress*.16*Number(!short);
 if(!reason&&banks>.32)reason='Sluit de zijkanten tegen bandspel';
 if(!reason&&hard>.45)reason='Houd rugdekking tegen harde schoten';
 pressure=clamp(pressure-(banks*.1+hard*.06)*(short ? .25 : 1),-1,1);
 // The value of another possession changes as alternatives disappear.
 // In particular a defensive underdog must be able to abandon containment.
 if(margin!==0&&!(stake&&short)){
  const relevance=context?.safe19 ? .48 : 1;
  const commitment=clamp(elapsed**(3.65-flex-.55*riskAppetite)*(.73+.12*flex+.14*(context?.importance||0)),0,1);
  pressure=pressure*(1-commitment)+(short?1:-1)*commitment*relevance;
 }
 // Only completed actions are observations. Identify a repeatedly used
 // player by roster index, so swapping positions cannot transfer the read.
 const usage=new Map();let deep=0,high=0;
 for(const a of allowed){
  if(Number.isInteger(a.actor))usage.set(a.actor,1+(usage.get(a.actor)||0));
  if(a.depth19<.30)deep++;
  if(a.depth19>.52)high++;
 }
 const [actor,hits]=[...usage].sort((a,b)=>b[1]-a[1])[0]||[-1,0];
 const repeated=read*clamp((hits-2)/Math.max(2,allowed.length-2),0,1);
 const mark=repeated?m.on[other].indexOf(actor):-1;
 const block=read*deep/Math.max(1,allowed.length);
 const press=read*high/Math.max(1,allowed.length);
 if(!reason&&block>.3)reason='Ruimte zoeken naast het blok';
 if(!reason&&press>.3)reason='Ruimte achter de laatste lijn zoeken';
 const starts=opening&&past?.starts?.length||0;
 const preparation=starts?insight*starts/(starts+2):0;
 return {field,target,short,optional,secure,urgency,block,press,mark:mark<0?-1:other*5+mark,repeated,pressure,banks,hard,skills,stress,stalled,flex,direct,riskAppetite,preparation,
  buildup:clamp(buildup*(1-.5*Math.max(0,-pressure))+.22*(.5-direct),0,1),protect:Math.max(0,-pressure),chase:Math.max(0,pressure),
  style:style<-.34?'Behoudend':style>.34?'Aanvallend':'Gebalanceerd',
  mode:pressure<-.33?'Afsluiten':pressure>.33?'Druk zetten':'Balans houden',reason};
}

return {fieldReading42,fieldStrength,gamePlan,staff20,traits22};
})();
