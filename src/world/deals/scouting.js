// A potential report describes the observer's projection. Neither that
// projection nor its interval is a limit on the next attribute change.
function potential12(w,team,p,skills,measured){
 const own=!p.young42&&team?.roster?.includes(p);
 const level=team?modWorldFacilities.effective(team,'scouting'):1;
 const observer=team?(team.id+'/'+(team.boss20?.id||'')):'neutral';
 const staff=skills?.market??(team?staff20(team).market:48);
 // The owner and the manager may operate different scouting desks.
 // A report follows the club that paid for it, also from the other view.
 const desk=!own&&team&&w?.owner21&&controls42(w,team)?office42(w,team)||world42(w):w;
 const report=own||!team?0:team.id===desk?.club&&!desk.unemployed20?modWorldMarket.survey21(desk,p).gain:talent29.prior(w,team,p);
 const academy=team?.intake14?.players?.includes(p);
 const known=own?31+Math.min(10,(p.rel21?.met||0)*.65):academy?12+staff20(team).youth*.19:Math.min(32,report*.62);
 const history=Math.min(8,(p.life20?.min||0)/900);
 const confidence=bound20(Math.round(9+(level?10+level*4.4:0)+staff*.17+known+history),9,95);
 // Two persistent sources of uncertainty. Reopening the report, adding a
 // player to a shortlist or reloading a save cannot reroll the opinion.
 const draw=k=>(modCoreRandom.hash([w?.seed,observer,p.id,k].join('/'))%10007)/5003-1;
 const error=(draw('potentiel')+draw('perspectief'))*.68;
 const spread=(100-confidence)*(.115+Math.max(0,25-p.age)*.007)+.85;
 const home=own||academy;
 const seen=home?p:measured??(team?modWorldRecruitment.observation42(w,team,p,skills):
  modWorldMarket.estimates38({seed:w?.seed,club:'',observer14:'public'},p,0));
 const center=modCorePlayers.projection49(p,home?team:null,seen);
 const estimate=bound20(Math.round(center+spread*error),1,99);
 const width=Math.max(1,Math.round(spread));
 return {estimate,low:Math.max(1,estimate-width),high:Math.min(99,estimate+width),confidence,
  label:confidence>=79?'Goed beeld':confidence>=54?'Redelijk beeld':'Beperkt beeld'};
}
// A scout's one-year scenario at similar activity, separate from a possible
// peak. No actual aptitude, future event, growth draw or personal durability
// is consulted. Only the player's own school or club has his training log.
function outlook44(w,t,p){
 const own=t.roster.includes(p)||t.intake14?.players?.includes(p);
 const seen=own?p:modWorldRecruitment.observation42(w,t,p);
 const confidence=own?100:seen.confidence;
 const recent=(p.development||[]).slice(-3);
 const history=own?recent.filter(r=>r.delta?.length===4):[];
 const usage=recent.length?avg20(recent.map(r=>(r.minutes||0)+(r.intl||0)+(r.outside42||0))):null;
 const minutes=usage==null?.5:-Math.expm1(-usage/900);
 const layoff=(p.med12?.injuries||[]).some(x=>x.year===w.year&&modWorldTraining.health21.knownDays49(p,x,w.day)>=20);
 const age=Math.max(0,p.age-15),marks=[];
 for(const [j,key] of Object.keys(modCorePlayers.attributes).entries()){
  const physical=key==='stamina'||key==='power',aim=key==='aim';
  const now=seen[key],room=Math.sqrt(Math.max(0,1-(now/99)**2));
  // Population-level expectation, with more weight on repeated observations.
  const learn=(.74+.86*minutes)*room/(1+(age/(aim?12:10))**2)*(key==='mass'?.61:1);
  const wear=(age/(physical?17:20))**4.2*(physical?.55:aim?.15:.24);
  const drift=learn+2*Math.expm1(-wear);
  const estimate=(3*drift+history.reduce((s,r)=>s+r.delta[j],0))/(3+history.length);
  const change=estimate-(layoff&&physical?.35:0);
  const mid=bound20(Math.round(now+change),1,99);
  const width=Math.round(1.35+(100-confidence)*.085+(3-history.length)*.32+(physical&&layoff?1:0));
  marks.push({key,now,mid,low:Math.max(1,mid-width),high:Math.min(99,mid+width)});
 }
 const mean=k=>Math.round(avg20(marks.map(m=>m[k])));
 const caution=layoff?'Na langdurig letsel is vooral het fysieke herstel onzeker.':
  !history.length?'De scout heeft geen eigen jaarmetingen. De richting is extra onzeker.':
  'De scout weegt '+history.length+(history.length===1?' eigen jaarmeting':' eigen jaarmetingen')+' mee. Een andere rol of belasting kan het beeld veranderen.';
 return {marks,now:mean('now'),mid:mean('mid'),low:mean('low'),high:mean('high'),caution};
}
// Confidence is a current observation. It never writes to the permanent
// player attributes, launch velocity or accuracy.
function confidence12(w,p,t=w.teams?.[w.club]){
 const l=p.life20||{},r=p.rel21||{},m=p.mood17||{};
 const form=l.form||0,trust=(l.trust??50)-50,settled=(r.feel??50)-50;
 const health=modWorldTraining.health21.read(w,p);
 const interruption=health.days>0?Math.min(14,modWorldTraining.health21.interval14(t,p,w.day).estimate*.18):health.rehab?5:0;
 const rhythm=health.rhythm??36;
 return Math.round(bound20(50+form*9+trust*.22+settled*.19+(rhythm-36)*.16-(m.state||0)*4-interruption,0,100))
}
function news20(w,kind,title,club='',id=''){
 if(!w.globe20)return;
 const feed=w.globe20.news;
 // A publication can reappear after several other stories. The same
 // words on a different day, at another club or for a namesake do not
 // describe the same event. Keep the existing bounded public feed.
 if(feed.some(a=>a[0]===w.year&&a[1]===w.day&&a[2]===kind&&a[3]===title&&a[4]===club&&a[5]===id))return;
 feed.unshift([w.year,w.day,kind,title,club,id,...(w.minute346!=null?[w.minute346]:[])]);feed.length=Math.min(180,feed.length)
}
