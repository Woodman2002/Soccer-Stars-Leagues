// A forecast is an observation, never a ceiling. Personal aptitude affects
// learning opportunities; the forecast itself does not enter any growth draw.
const areas12=['power','aim','mass','stamina'];
const attributes12=p=>areas12.map(a=>p[a]);
function cycle12(w,p){
 if(p.growth12?.year!==w.year){
  p.growth12={year:w.year,base:attributes12(p),intl:0,extra:[0,0,0,0]};
 }
 return p.growth12
}
const {ability12,estimate12}=modCorePlayers;
function environment12(t){
 if(!t)return 0;
 const coach=t.lesson49?.id===t.boss20?.id&&t.lesson49||staff20(t),facility=modWorldFacilities.effective(t,'training')/10;
 // Use the skills for this task. A coach's overall rating already
 // includes the same youth and interpersonal skills.
 return bound20(.42*facility+.4*coach.youth/100+.18*coach.social/100)
}
// Take one observation per completed calendar day, including days when a
// reserve did not get on the field. A transfer carries the accumulated
// instruction to the next club. Injuries remove only the missed practice.
function trainingDay42(w,p,coaching,access){
 const c=cycle12(w,p);
 if(c.day42===w.day)return;
 c.day42=w.day;
 // [days observed, fit days, access, instruction]. No daily log in saves.
 const a=c.work42??=[0,0,0,0];
 a[0]++;
 // A session displaces at most one ordinary day for this skill.
 // Settle against the actual access today, after transfers and call-ups.
 // Academy loads can be fractional. Their training dose and the number
 // of ordinary days they displaced are intentionally separate.
 let displaced;
 if(c.focus49){
  const [day,j,dose]=c.focus49;
  delete c.focus49;
  if(day===w.day){
   const rows=c.replaced49??=[];
   displaced=rows.find(x=>x[0]===j);
   if(!displaced){displaced=[j,0,0,0];rows.push(displaced)}
   displaced[1]+=dose;
  }
 }
 if(p.injuredUntil>w.day)return;
 a[1]++;
 if(modWorldTraining.health21.onDuty49(w,p))return;
 a[2]+=access;a[3]+=access*coaching;
 if(displaced){displaced[2]+=access;displaced[3]+=access*coaching}
 return c;
}
// Estimated club activity abroad is never a recorded appearance, a paid
// contract minute or an international. Only the learning context combines it.
function outsideDay42(w,p,instruction,minutes,opposition,access=1){
 if(w.day<=0)return;
 const c=trainingDay42(w,p,bound20(instruction),bound20(access));
 if(!c||!(minutes>0))return;
 c.outside42=(c.outside42||0)+minutes;
 const levels=c.outsideTest42??=[0,0,0,0];
 for(let j=0;j<4;j++){
  const level=Array.isArray(opposition)?opposition[j]:opposition;
  levels[j]+=minutes*bound20(level??p[areas12[j]],1,99);
 }
}
function instructionDay42(w){
 if(w.day<=0)return;
 const add=(p,coaching,access)=>trainingDay42(w,p,coaching,access);
 for(const t of Object.values(w.teams)){
  const open=!t.insolvent22&&(!t.pending22||modWorldTraining.preparing42(w,t));
  const instruction=environment12(t);
  const access=!open?0:t.absent9?.includes('training')?.15:1;
  for(const p of t.roster)add(p,instruction,access);
  const school=talent29.staff(t);
  if(t.preAcademy42?.[0]!==w.year)t.preAcademy42=[w.year,0,0,0];
  const log=t.preAcademy42;
  if(log[3]!==w.day){
   log[3]=w.day;log[1]++;
   if(open)log[2]+=school.education;
  }
  for(const p of t.intake14?.players||[])add(p,school.education,open&&school.a?1:0);
 }
 for(const p of w.free)add(p,0,.22+.36*trait17(p,'beroep'));
}
// New and old players learn with the same aptitude. The common component
// allows broad learners, the individual one specialists. No target overall
// or predicted ceiling enters this calculation. Round stochastically once,
// so even a fractional expected gain is retained without an annual minimum.
const learningRate42=a=>.10+.65*a+(1.52*a)**4;
const room42=(p,key)=>Math.sqrt(Math.max(0,1-(p[key]/99)**2));
const gain42=(amount,r)=>Math.floor(amount+r());
function sessionGain49(p,key,sessions,prior,instruction,aptitude,work){
 const retention=learningRate42(aptitude)*(.32+.67*instruction+.36*work);
 const effective=Math.log1p(sessions/(7+prior))*7;
 return effective*retention*room42(p,key)/7;
}
// Neutral illustration at current strength, before stochastic rounding.
// Never read the player's hidden aptitude, motivation or actual draw.
function practiceForecast49(w,t,p,key,sessions){
 const j=areas12.indexOf(key);
 if(j<0||!t.roster.includes(p)||!Number.isInteger(sessions)||sessions<0||sessions>7)return;
 const prior=p.growth12?.year===w.year?p.growth12.extra[j]:0;
 return Math.min(99-p[key],sessionGain49(p,key,sessions,prior,environment12(t),.5,.5));
}
function practice12(w,t,p,key,sessions=1,deferred=false){
 const j=areas12.indexOf(key);
 if(j<0||!Number.isFinite(sessions)||sessions<=0)return 0;
 if(!deferred&&w.practice49)modWorldCoachRecord.study49.session(w,t,p,sessions);
 const cycle=cycle12(w,p),prior=cycle.extra[j];
 cycle.extra[j]+=sessions;
 if(!deferred&&w.day>0&&cycle.day42!==w.day)cycle.focus49=[w.day,j,sessions];
 const r=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,p.id,key,prior,'oefenen'].join('/')));
 const q=persona20(p),instruction=t?.intake14?.players.includes(p)?talent29.staff(t).education:environment12(t);
 const gain=gain42(sessionGain49(p,key,sessions,prior,instruction,ability12(p,key),q.pro),r);
 const old=p[key];p[key]=Math.min(99,old+gain);
 p.profile=modCorePlayers.shape24(p);p.potential=estimate12(p,t);return p[key]-old
}
// Learn from opponents actually on the pitch. Neither detailed event
// counts nor a league, reputation, goals or shot volume affect this input.
const matchLevels42=new WeakMap();
function challenge42(w,p,played,side,minutes){
 if(!played?.clock?.regular||!(minutes>0))return;
 let levels=matchLevels42.get(played);
 if(!levels){levels=[];matchLevels42.set(played,levels)}
 const other=1-side;
 if(!levels[other]){
  const sums=[0,0,0,0];let total=0;
  for(const [i,x] of played.teams[other].roster.entries()){
   const actual=minutes21(played,other,i);
   if(!(actual>0))continue;
   total+=actual;
   for(let j=0;j<4;j++)sums[j]+=x[areas12[j]]*actual;
  }
  if(!total)return;
  levels[other]=sums.map(n=>n/total);
 }
 const c=cycle12(w,p),tests=c.test42??=[0,0,0,0];
 c.measured42=addMinutes21(c.measured42||0,minutes);
 for(let j=0;j<4;j++)tests[j]+=levels[other][j]*minutes;
}
// Club and national minutes are already recorded separately. This is
// the loan/coach context and the fallback for older mid-season saves.
function observe12(w,t,p,minutes){
 const c=cycle12(w,p);
 if(p.loan)c.loan=t.id;
 c.coaching=(c.coaching||0)+minutes*environment12(t);
 c.coached=addMinutes21(c.coached||0,minutes);
 if(p.loan)c.loanMinutes=addMinutes21(c.loanMinutes||0,minutes)
}
function context12(w,t,p){
 const l=life20(p,t,w),c=cycle12(w,p),q=persona20(p);
 const rows=l.years;
 let minutes=0;for(let i=rows.length-1;i>=0&&rows[i][0]===w.year;i--)minutes=addMinutes21(minutes,rows[i][4]);
 if(!minutes&&p.mood17?.year===w.year)minutes=p.mood17.minutes||0;
 const games=minutes+c.intl+(c.outside42||0);
 // Opening estimates affect familiarity only. Estimated activity during
 // the career has its own counter, separate from the official records.
 const prior=Math.max(0,(l.min||0)+(l.countryMin21||0)-minutes-c.intl)+(p.exposure42??0)+(l.outside42||0);
 const measured=(c.measured42||0)+(c.outside42||0);
 const opposition=measured?areas12.map((_,j)=>((c.test42?.[j]||0)+(c.outsideTest42?.[j]||0))/measured):null;
 const span=end16(w),days=bound20(l.lost||0,0,span);
 const [observed,healthy,work,hours]=c.work42||[0,0,0,0];
 const legacy=bound20(span-observed-Math.max(0,days-observed+healthy),0,span);
 const staff=c.coached?c.coaching/c.coached:c.instruction??environment12(t);
 const access=t?.absent9?.includes('training')?.15:t?.roster?.length?1:.22+.36*q.pro;
 const available=bound20((work+legacy*access)/span);
 const instruction=(hours+legacy*access*staff)/Math.max(1,work+legacy*access);
 const guide=p.rel21?.mentor&&t?.roster.find(a=>a.id===p.rel21.mentor);
 const mentorship=c.mentor49?c.mentor49[1]/Math.max(12,c.mentor49[0]):
  guide&&guide.mood17?.state<2?Math.min(1,(p.rel21.learning||0)/12)*relations21.leadership(guide):0;
 const settlement=bound20((p.rel21?.settled??75)/100);
 const practice=available*(.22+.58*instruction+.32*q.pro+.21*mentorship)*(.8+.2*settlement);
 // Long inactivity is distinct from a temporary rhythm dip, injury or
 // a youth season with no senior games. Only repeated healthy spells count.
 const last=p.development?.at(-1);
 const idle=last&&last.year===w.year-1&&p.age>21?
  Math.exp(-(games+(last.minutes||0)+(last.intl||0)+(last.outside42||0))/240)*(1-days/span)*bound20(1-(last.lost42||0)/span):0;
 return {l,c,q,practice,days,minutes,mentorship,prior,games,opposition,measured,idle,
  settlement,span,available,instruction,work:work+legacy*access}
}
function grow20(w,t,p,key,r,ctx=context12(w,t,p),trace){
 const {l,q,practice,prior,games,opposition,idle,c}=ctx;
 const technical=key==='aim',physical=key==='stamina'||key==='power',weight=key==='mass';
 const age=Math.max(0,p.age-15),aptitude=ability12(p,key),j=areas12.indexOf(key);
 // Aptitude already determines how rapidly a skill is acquired. Do
 // not impose a second, aptitude-dependent slowdown with maturity.
 const learning=1/(1+(age/(technical?12:10))**2);
 // A successful session replaces that day's routine for this skill only.
 // It was already credited directly, so it cannot earn a second gain
 // through the match component.
 const replacement=c.replaced49?.find(x=>x[0]===j);
 // Old saves only know a number of earlier sessions. Keep that estimate
 // for the unknown part only. Today's measured instruction is removable
 // even when a player spent the rest of the year at a different club.
 const legacy=Math.max(0,(c.extra[j]||0)-(replacement?.[1]||0));
 const displaced=replacement?
  ((.22+.32*q.pro+.21*ctx.mentorship)*replacement[2]+.58*replacement[3]*Math.min(1,ctx.work))*
   (.8+.2*ctx.settlement)/ctx.span:0;
 const drills=Math.max(0,practice*(1-legacy/ctx.span)-displaced);
 const prepared=-Math.expm1(-1.6*practice);
 // Prior encounters overlap less when the actual task changes. Repeated
 // exposure builds familiarity sublinearly, not a growing minute debt.
 // The match itself still needs to be at an appropriate level.
 const challenge=opposition?.[j]??p[key];
 const difference=challenge-(l.challenge42?.[j]??challenge);
 const familiar=prior/(1+(difference/10)**2);
 const match=1/(1+((challenge-p[key]-4)/22)**2);
 const experience=-Math.expm1(-games/(650*(1+Math.log1p(familiar/1300))));
 const application=prepared*experience*match;
 const effort=drills*(technical?.84:.93)+application*(technical?1.54:1.26);
 const gain=effort*learningRate42(aptitude)*learning*room42(p,key)*(weight?.61:1);
 // Age and cumulative workload cause wear. An absence already removes
 // practice, so no additional permanent penalty per missed day. Only a
 // diagnosed serious injury contributes its own risk of lasting damage.
 const condition=p.stamina/100,load=Math.log1p(((l.min||0)+(l.countryMin21||0)+(l.outside42||0)+(c.outside42||0))/3600);
 const wear=Math.pow(age/(physical?17:20),4.2)*(1+load*(physical?.23:.06))*(.27+.66*(1-trait17(p,'duur-'+key)))*
  (1.14-.35*q.pro-.21*condition)*(physical?1:technical?.36:.52);
 const rust=idle*(1-practice*.55)*(physical?.29:.12)*age/15;
 const trauma=(p.med12?.injuries||[]).reduce((s,x)=>s+(x.year===w.year&&x.days>=20?Math.log1p((x.days-19)/90):0),0);
 const loss=wear+rust+trauma*(1-q.resilience)*(physical?.9:.15);
 const gained=gain42(gain,r),lost=r()<-Math.expm1(-loss)?1+Math.floor(r()*3):0;
 // Optional test observer. No extra random draw, save field or UI access.
 if(trace)trace({key,aptitude,learning,prior,games,challenge,familiar,experience,match,prepared,
  practice,available:ctx.available,instruction:ctx.instruction,mentorship:ctx.mentorship,
  displaced,legacy,drills,application,effort,gain,wear,rust,trauma,loss,gained,lost});
 return bound20(p[key]+gained-lost,1,99)
}
function develop12(w,t,p,trace){
 if(p.development?.at(-1)?.year===w.year)return p.development.at(-1);
 const ctx=context12(w,t,p),{l,c,minutes,days,mentorship}=ctx;
 const before=Math.round(avg20(c.base));
 const attrs=areas12.map(key=>grow20(w,t,p,key,modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,p.id,key,'ontwikkeling'].join('/'))),ctx,trace));
 areas12.forEach((key,i)=>p[key]=attrs[i]);p.profile=modCorePlayers.shape24(p);
 const after=overall(p),delta=attrs.map((a,i)=>a-c.base[i]),reasons=[];
 if(ctx.opposition){
  const familiar=l.challenge42;
  const change=familiar?Math.max(...ctx.opposition.map((n,i)=>n-familiar[i])):0;
  if(change>=5)reasons.push('Sterkere tegenstand');
  const use=1-Math.exp(-ctx.measured/900);
  l.challenge42=ctx.opposition.map((n,i)=>Math.round((familiar?familiar[i]+(n-familiar[i])*use:n)*100)/100);
 }
 if(ctx.idle>.5&&delta.some(n=>n<0))reasons.push('Langdurig weinig wedstrijden');
 if(c.loan||p.loan)reasons.push('Huurperiode');
 if(c.outside42)reasons.push('Geschatte clubactiviteit in het buitenland');
 if(minutes+c.intl>=900)reasons.push('Veel wedstrijdminuten');
 if(ctx.games<240)reasons.push('Weinig wedstrijdritme');
 if(days)reasons.push(days+' dagen uit de roulatie');
 if(mentorship){
  const guide=c.mentor49?c.mentor49[2]:p.rel21?.mentor;
  const name=guide&&t?.roster.find(a=>a.id===guide)?.name;
  reasons.push(name?'Begeleiding door '+name:'Begeleiding door een mentor');
 }
 if(c.extra.some(n=>n>0))reasons.push('Extra training');
 if((delta[0]<0||delta[3]<0)&&p.age>30)reasons.push('Fysieke terugval');
 const row={year:w.year,before,after,starts:p.starts||0,club:t?.id||'',minutes,intl:c.intl,attrs,delta,reasons};
 if(days)row.lost42=days;
 if(c.outside42){row.outside42=c.outside42;l.outside42=(l.outside42||0)+c.outside42}
 if(c.loan||p.loan){row.loan=c.loan||t.id;row.loanMinutes=c.loanMinutes||0}
 (p.development??=[]).push(row);
 p.potential=estimate12(p,t);
 l.peak=Math.max(l.peak||0,after);
 if(controls42(w,t)&&before!==after)modWorldMarket.note(w,p.name+' · seizoensontwikkeling '+before+' → '+after,t.id);
 // Carryover from an injury is accounted for in summer(), after this step.
 l.lost=0;l.form=(l.form||0)*.38;
 if(p.rel21?.learning)p.rel21.learning=Math.round(p.rel21.learning*.4);
 delete p.growth12;
 return row
}
// A player can be considering retirement before a new employer spends
// money. Use only his own current circumstances. His view is stable across
// approaches and can change when he actually plays, recovers or declines.
function retirement42(w,p,continuing,q=persona20(p)){
 const l=p.life20||{},last=p.development?.at(-1);
 let played=0;
 if(last?.year===w.year){
  played=(last.minutes||0)+(last.intl||0)+(last.outside42||0);
 }else{
  const rows=l.years||[];
  for(let i=rows.length-1;i>=0&&rows[i][0]===w.year;i--)played=addMinutes21(played,rows[i][4]);
  if(!played&&p.mood17?.year===w.year)played=p.mood17.minutes||0;
  if(p.growth12?.year===w.year)played+=(p.growth12.intl||0)+(p.growth12.outside42||0);
 }
 const used=1-Math.exp(-played/780);
 const decline=Math.max(0,(l.peak||overall(p))-overall(p));
 const fatigue=Math.max(0,100-p.fit)/100;
 const strain=.32*(1-p.stamina/100)+.45*fatigue+.13*Math.log1p(l.inj||0)+.07*decline;
 const commitment=q.pro*.47+q.fight*.34+q.loyal*.17+used*.48+(p.rel21?.stay===w.year ? .55 : 0)+Number(continuing)*.25;
 // A veteran struggling to maintain match fitness weighs that decline
 // even if the contract still has time to run.
 const age=(p.age-35)/2.15+.09*Math.max(0,decline-1);
 const leaving=Math.exp(age+strain-commitment-1.24);
 const roll=roll20(w,p.id+'/loopbaan');
 return {used,leaving,roll,stop:roll<-Math.expm1(-leaving)}
}
function stop12(w,t,p,freeYears=0,continuing=(p.contract||0)>0){
 const l=p.life20||{},q=persona20(p);
 const {used,leaving,roll,stop:retiring}=retirement42(w,p,continuing,q);
 if(!freeYears||retiring)return retiring;
 // Years without a contract are evidence of diminishing opportunities,
 // not a maximum stay on the free list.
 const prospects=freeYears>0?talent29.jobOutlook(w,p,q,freeYears):null;
 const outside=prospects?prospects.risk*(1-.5*used):0;
 const stop=roll<-Math.expm1(-leaving-outside);
 if(stop&&l&&freeYears>0&&roll>=-Math.expm1(-leaving)){
  l.outside=true;l.job29=freeYears;
  log20(w,p,'Kiest voor ander werk','');
 }
 return stop
}
