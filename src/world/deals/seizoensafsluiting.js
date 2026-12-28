function ageRivalries41(g){
 // An older career can still carry a historical minimum. Keep the
 // accumulated intensity and apply the same decay to every pairing.
 for(const [key,r] of Object.entries(g.rivals)){
  r.base=0;
  r.n=Math.max(0,r.n-.6);
  if(!r.n)delete g.rivals[key];
 }
}
function playedLevel42(w,t){
 const r=w.globe20?.clubs?.[t.id];
 // Previous saves may contain only the matchday squad observations.
 if(r?.minutes42>0&&Number.isFinite(r.quality42))return r.quality42/r.minutes42;
 if(r?.samples25>0&&Number.isFinite(r.level25))return r.level25/r.samples25;
 return null;
}
function season20(w,records){
 const g=w.globe20;if(!g)return;
 honours26(w,records);
 // A retiree will not be in the next live index. Keep the final age too.
 const ageCoach=b=>{
  b.age++;
  const snapshot=w.hall32?.people?.[b.id];
  if(snapshot)snapshot.a=b.age
 };
 const list=[],trainers=[];
 ageRivalries41(g);
 for(const groups of Object.values(w.pyramid))for(const group of groups){
  if(group.length>=2)rival20(w,group[0],group[1],1.7)
 }
 for(const t of Object.values(w.teams)){
  const rec=records[t.id],rep=t.rep20,b=t.board20,quality=playedLevel42(w,t),r=g.clubs[t.id]||{};
  if(!rec){
   // No league place means no title, not a missing calendar year.
   // A replacement appointed for next year has not worked here yet.
   if(t.pending22||t.withdrawn22===w.year){
    t.titleRun20=0;
    if(t.boss20&&!(t.boss20.year>w.year))ageCoach(t.boss20);
   }
   continue
  }
  const rank=rec.place,expect=expected25(w,t,w.pyramid[t.country][rec.division],rank);
  const titles=Object.keys(w.winners).filter(k=>w.winners[k]===t.id);
  if(rank===1&&(rec.division!==4||w.pyramid[t.country][4].length>=2))titles.push(rec.division===0?'Landskampioen':rec.division===4?'Wachtcompetitie':'Divisie '+(rec.division+1));
  const major=Number(rank===1&&rec.division===0),continental=titles.some(k=>k.includes('League'));
  t.titleRun20=major?(t.titleRun20||0)+1:0;best20(w,'Titels op rij',t,t.titleRun20,t);
  if(major||continental)news20(w,'Competitie',t.name+' · '+titles.join(' en '),t.id)
  // Archive only prior performance. A newly arrived player is yet to
  // feature, and an empty roster cannot rewrite a completed campaign.
  if(quality!=null){
   rep.history=bound20(.968*rep.history+.032*rep.sport,20,98);
   rep.sport=bound20(.64*rep.sport+.36*(quality+expect-rank+major*3+continental*6),20,98);
   rep.world=bound20(.86*rep.world+.14*(rep.sport+(w.entries?.some(x=>x.includes(t.id))?3:0)+continental*15),20,98);
  }
  const credit=modWorldFinance.standing42(w,t);
  if(credit!=null)rep.finance=bound20(.7*rep.finance+.3*credit,20,98);
  t.culture20.youth=.82*t.culture20.youth+.14*b.youth+.04*staff20(t).youth/100;
  t.culture20.risk=.84*t.culture20.risk+.16*b.risk;
  t.culture20.tradition=.92*t.culture20.tradition+.08*b.tradition;
  const name=t.id===w.club&&w.unemployed20?.year>w.year?'Jij':t.boss20?.name||'Interim',rawScore=expect-rank+major*3+continental*5+(rec.next<rec.division?2:0)+(r.w||0)*.10;
  const assessment=modWorldCoachMarket.year22(w,t,rec,titles,rawScore),score=assessment.score;
  if(!t.boss20?.record22?.at(-1)?.owner||t.boss20.record22.at(-1).w+t.boss20.record22.at(-1).d+t.boss20.record22.at(-1).l)trainers.push([name,t.id,score]);rec.staff20=[name,Math.round(rep.sport),Math.round(t.support20),t.board20.name];
  if(t.boss20){ageCoach(t.boss20);t.boss20.wins=(t.boss20.wins||0)+assessment.wins;t.boss20.cups=(t.boss20.cups||0)+assessment.awards;
   if(t.boss20.cups)best20(w,'Meeste trainersprijzen',{id:t.boss20.id,name},t.boss20.cups,t);
   /* Reputation is calculated once for each person after all jobs. */
  }
  let talents=0;
  for(const p of t.roster){
   cycle12(w,p).instruction=environment12(t);
   const l=life20(p,t,w),row=year20(w,t,p);row[2]=overall(p);row[7]=0;delete l.lastCaps;
   l.peak=Math.max(l.peak,overall(p));
   
   if(row[3]&&p.age<=22&&row[4]>=360)talents++;
   const impact=row[5]*2+row[6]*.7+Math.min(16,row[4]/90)*.44+score*.45+overall(p)*.04;
   if(row[3])list.push([p.name,t.id,p.id,row[5],+impact.toFixed(2),p.age,overall(p)]);
   if(!p.icon20&&l.years.filter(x=>x[1]===t.id).reduce((s,x)=>s+x[3],0)>=88){
    p.icon20=t.id;g.icons[p.id]=[p.name,t.id,w.year];news20(w,'Loopbaan',p.name+' wordt clubicoon van '+t.name+'.',t.id,p.id)
   }
   for(const [label,n] of [['Meeste clubduels',l.gp],['Meeste goals',l.goals],['Meeste interlands',l.caps],['Hoogste rating',l.peak]])best20(w,label,p,n,t);
  }
  const staffRecord=t.boss20?.record22?.at(-1);
  if(staffRecord?.club===t.id&&staffRecord.year===w.year){
   staffRecord.repEnd=Math.round(t.boss20.reputation);
   modWorldCoachMarket.learn25(w,t);
   if(!staffRecord.shared)staffRecord.young=talents;
  }
  if(t.id===w.club&&(!w.unemployed20||w.unemployed20.year>w.year)){
   const user=g.user;
   Object.assign(user,{year:w.year,id:t.id,formation:t.formation,style:t.style,cups:titles,coach:w.coach,intlTitles:Object.keys(w.winners).filter(k=>w.winners[k]===w.coach),talents,support:Math.round(t.support20),trust:w.history[0].board.trust})
  }
 }
 list.sort((a,b)=>b[4]-a[4]);
 const cups=Object.fromEntries(Object.entries(g.leaders).map(([k,r])=>[k,Object.values(r).sort((a,b)=>b[1]-a[1])[0]]));
 const awards={year:w.year,stars:[],cups};
 awards21(w,awards,trainers,records);g.awards.unshift(awards);
 if(!awards.groups21&&awards.stars.length)news20(w,'Loopbaan','Wereldvoetballer van het jaar · '+list[0][0],list[0][1],list[0][2]);
 g.yearly.unshift({year:w.year,user:g.user,market:g.activity,news:g.news.filter(x=>x[0]===w.year).slice(0,18)});
 for(const person of [...g.coaches,...(w.unemployed20?.boss?[w.unemployed20.boss]:[])]){
  const row=person.record22?.at(-1);
  if(!row||row.year!==w.year||row.skillEnd25!=null||!(row.w+row.l+row.d))continue;
  const holder=person===w.unemployed20?.boss?w.unemployed20:person;
  if(!Number.isFinite(holder.rating))continue;
  const prior={id:row.club,manager:holder.rating,boss20:person,style:row.style};
  row.shared=true;
  const performance=((row.w-row.l)*2+(row.opposition-row.base)*.05)/(row.w+row.d+row.l);
  
  row.repEnd=Math.round(person.reputation);
  modWorldCoachMarket.learn25(w,prior);holder.rating=prior.manager;
 }
 hall32.review(w);
 for(const t of Object.values(w.teams)){
  const a=t.assistant40;
  if(!a||a.ageYear40>w.year)continue;
  ageCoach(a);a.ageYear40=w.year+1;
  if(modWorldCoachMarket.retiring25(w,a))delete t.assistant40;
 }
 g.coaches=g.coaches.filter(x=>{
  if(x.id==='me')return false;
  // International reserves finish before this review, club players after
  // it. Both enter coaching at their actual age on leaving the pitch.
  if(x.id?.startsWith('ex')&&x.year===w.year&&!x.jobs?.length)return true;
  ageCoach(x);return !modWorldCoachMarket.retiring25(w,x)&&!modWorldJobs.leaveProfession(w,x)
 });
 for(const id of Object.keys(w.elo)){
  const n=g.nations[id]??={games:0,wins:0,goals:0};
  if(n.coach&&n.coach.id!=='me')ageCoach(n.coach);
  n.history??=[];
  if(n.coach){
   const titles=Object.keys(w.winners).filter(k=>w.winners[k]===id);
   n.history.push([w.year,w.coach===id?hall32.me(w)?.name||'Jij':n.coach.name,n.games,n.wins,w.elo[id],titles]);
   if(w.coach!==id)n.coach.cups=(n.coach.cups||0)+titles.length
  }
  const successor=()=>{
   const seed=modCoreRandom.hash(w.seed+id+w.year),r=modCoreRandom.random(seed);
   const key='N'+id+'-'+(w.year+1);
   return {id:key,rating:modWorldCoachMarket.entrant25(w,key),name:modDataNations.nameFor(id.slice(1),r,true),origin22:modDataNations.byCode[id.slice(1)].n,year:w.year+1,age:34+Math.floor(23*r()),jobs:[],style:r()};
  };
  // The reserve can retire during the user's tenure. Replacing only the
  // reserve creates no second active job and does not renew the mandate.
  if(w.coach===id){
   if(!n.coach||modWorldCoachMarket.retiring25(w,n.coach))n.coach=successor();
   continue
  }
  const c=n.coach,job=n.work25;
  if(c&&job?.year===w.year&&job.id===c.id&&job.games){
   
   c.rating=modWorldCoachMarket.practice25(w,c,c.rating,c.style,job.games);
  }
  const retiring=modWorldCoachMarket.retiring25(w,c);
  if(!c||retiring||n.until<=w.year){
   const external=successor();
   const standing=bound20(64+(w.elo[id]-1500)/16,1,99);
   const evaluate=x=>{
    const level=modWorldCoachRecord.reach(w,x.id);
    const record=modWorldCoachRecord.track(w,x.id);
    const traits=modCoreStrategy.traits22(x,x.style);
    const interest=(standing-level)*(.5+traits.ambition/100);
    const random=modCoreRandom.random(modCoreRandom.hash([w.seed,id,w.year,x.id,'bondscoach'].join('/')));
    if(x!==external&&x!==c&&random()>1/(1+Math.exp(-(interest+5)/4)))return -Infinity;
    return .36*(record-50)+bound20((level-standing)*.14,-4,4)+.04*(traits.pressure-50)+6*(random()-.5);
   };
   let best=!c||retiring?external:c,score=evaluate(best);
   for(const x of g.coaches){
    const value=evaluate(x);
    if(value>score){best=x;score=value}
   }
   if(best!==c){
    if(retiring)hall32.leave(w,c,'Pensioen');
    if(c&&!retiring&&c.id!=='me')g.coaches.push(c);
    g.coaches=g.coaches.filter(x=>x.id!==best.id);
    n.coach=best;
   }
   n.until=w.year+4
  }
 }
}
