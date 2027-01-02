function life20(p,t,w){
 return p.life20??={first:t?.id||'',debut:0,peak:overall(p),years:[],events:[],gp:0,min:0,goals:0,caps:p.caps15||0,form:0,inj:0,trust:50}
}
// Observation only. Store actual marks as signed tenths, negative for knockout games.
// Simulated and live fixtures feed exactly the same post-match report.
function evidence24(p){
 const log=p.life20?.marks24||[],n=log.length;
 const avg=rows=>rows.length?rows.reduce((s,x)=>s+Math.abs(x),0)/rows.length/10:null;
 const mean=avg(log),cup=log.filter(x=>x<0),other=log.filter(x=>x>=0);
 const spread=n<5?null:Math.sqrt(log.reduce((s,x)=>s+(Math.abs(x)/10-mean)**2,0)/n);
 return {n,mean,spread,knockout:avg(cup),regular:avg(other),cup:cup.length,other:other.length,
  diff:cup.length>=3&&other.length>=3?avg(cup)-avg(other):null};
}
function experience24(p){
 const l=p.life20||{};
 return (l.gp||0)+(l.caps??p.caps15??0);
}
function persona20(p,today){
 const l=p.life20||{},age=p.age;
 // Staff see only the effects of injuries that have actually lasted
 // twenty days. A player's own priorities remain personal.
 const long=Number.isInteger(today)?modWorldTraining.health21.longHistory49(p,today):l.inj||0;
 const trait=k=>trait17(p,k);
 // An older player can value security more, without turning a whole
 // interval of different ambitions into exactly the same personality.
 const ambition=trait('ambitie');
 const later=Math.tanh(Math.max(0,age-31)/5)*trait('zeker');
 const sporting=age<24?bound20(ambition+.12):ambition/(1+later*(1-ambition));
 // Missing a promised role or trying to keep an international place
 // can make playing time more important. Use appearances, not a call-up
 // or the mere existence of a national team.
 const m=p.mood17;
 const unmet=m?.recent?.length?Math.max(0,(target17[m.role]??0)-rate17(p))*m.recent.length/(m.recent.length+2):0;
 const recent=p.growth12?.intl||0;
 const caps=Math.tanh(recent/180+Math.max(0,(l.countryMin21||0)-recent)/900);
 const priority=Math.max(unmet*(1-trait('geduld')),caps*sporting);
 const usual=bound20(trait('tijd')+(age<24?.18:0));
 const minutes=usual+(1-usual)*priority;
 return {loyal:bound20(trait('binding')+(p.rel21?.link||0)*.006+Math.min(.2,(l.years?.length||0)*.01)),ambition:sporting,money:bound20(trait('geld')+(age>30?.07:0)),patience:bound20(trait('geduld')+((l.trust??50)-50)*.005),pro:bound20(trait('beroep')+Math.min(.06,(p.rel21?.learning||0)*.005)+.002*(age-22)),risk:bound20(trait('risico')-long*.06),fight:bound20(trait('strijd')+(l.form||0)*.02),minutes,security:bound20(trait('zeker')+Math.min(.3,long*.1)),adapt:bound20(trait('taal')+(l.events?.filter(x=>x[2]==='Transfer').length||0)*.03),resilience:trait('herstel'),home:trait('thuis')}
}
function character20(p,today){
 const q=persona20(p,today);
 return Object.entries({Loyaal:q.loyal,Ambitieus:q.ambition,'Loonbewust':q.money,Geduldig:q.patience,Professioneel:q.pro,Avontuurlijk:q.risk,Competitief:q.fight,'Wil spelen':q.minutes,'Zoekt zekerheid':q.security,Flexibel:q.adapt,Veerkrachtig:q.resilience,Honkvast:q.home}).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(' · ')
}
function log20(w,p,kind,club,fee=0,from=''){
 if(!w.globe20)return;
 const l=life20(p,w.teams[club],w),event=[w.year,w.day,kind,club,fee,from];
 // The next signature clears prior20. Preserve only this employer's
 // classification, never infer a refusal from an expired agreement.
 if((kind==='Contract afgelopen'||kind==='Einde contract')&&p.prior20?.club===club&&
    p.prior20.year===w.year&&p.prior20.exit42)event.push(p.prior20.exit42);
 l.events.push(event);
}
function year20(w,t,p){
 const l=life20(p,t,w),club=t.id;
 let row=l.years.at(-1);
 if(!row||row[0]!==w.year||row[1]!==club){row=[w.year,club,overall(p),0,0,0,0,0,0];l.years.push(row)}
 return row
}
function record20(w,t,p,f,played,s,index,playedMinutes){
 if(!w.globe20||f.type==='friendly'||p.coverSlot!=null)return;
 const intl=f.type==='intl',ev=played?.playerEvents?.[s]?.[index],l=life20(p,t,w);
 const minutes=playedMinutes??minutes21(played||{},s,index);
 challenge42(w,p,played,s,minutes);
 if(intl){
  const c=cycle12(w,p);
  if(minutes>0)c.lastCapDay42=w.day;
  c.intl=addMinutes21(c.intl,minutes);
  if(modWorldInternational.practice49(f)){
   const friendly=l.friend49??={games:0,minutes:0,goals:0};
   friendly.games++;friendly.minutes=addMinutes21(friendly.minutes,minutes);friendly.goals+=ev?.goals||0;
   return;
  }
  l.countryMin21=addMinutes21(l.countryMin21||0,minutes);
  if(p.caps15===1)l.firstCap26=[w.year,w.day,t.id];
  l.caps=p.caps15;l.countryGoals=(l.countryGoals||0)+(ev?.goals||0);return}
 const row=year20(w,t,p);
 observe12(w,t,p,minutes);
 const goals=ev?.goals||0;row[3]++;row[4]=addMinutes21(row[4],minutes);row[5]+=goals;row[6]+=ev?.blocks||0;row[8]+=played?1:0;
 l.gp++;l.min=addMinutes21(l.min||0,minutes);l.goals+=goals;
 talent29.firstGame(t,p);
 if(!l.debut&&minutes>0){l.firstRating42=overall(p);l.debut=w.year;l.debutAge=p.age;l.firstGame26=[w.day,t.id];best20(w,'Jongste debutant',p,-p.age,t)}
 l.form=bound20(l.form*.76+(f.sc[s]-f.sc[1-s])*.22+goals*.5+(ev?.blocks||0)*.18,-3,3);
 // A rounded minute in the legacy record does not satisfy a contract clause.
 const payer=w.teams[p.loan?.owner||t.id],terms=p.terms20;
 if(terms&&payer){
  const payout=(minutes>=20?terms.appearance||0:0)+goals*(terms.goal28||0);
  if(payout)post20(payer,'bonus',-payout);
 }
}
function best20(w,name,p,value,t){
 const records=w.globe20.records,old=records[name];
 if(!old||old.value<value){
  records[name]={value,year:w.year,name:p.name,id:p.id,club:t.id};
 }else if(value&&value===old.value&&p.id!==old.id&&!old.ties33?.some(row=>row[0]===p.id)){
  // Store the first matching achievement per holder. Later jobs or
  // a new name must not transfer an existing record to another club.
  (old.ties33??=[]).push([p.id,p.name,t.id,w.year]);
 }
}
function match20(w,f,teams,played){
 if(f.type==='supercup'&&f.winner)w.winners[f.code]=f.winner;
 const g=w.globe20;if(!g||f.type==='friendly')return;
 const [h,a]=teams,interest=rivalry20(w,h.id,a.id),derby=interest>=5;
 if(f.ko&&f.stage>=4&&!f.forfeit14)rival20(w,h.id,a.id,2);
 for(let i=0;i<2;i++){
  const t=teams[i],d=f.sc[i]-f.sc[1-i],win=d>0,loss=d<0||f.forfeit14?.double;
  if((w.club===t.id&&!w.unemployed20)||t.id===w.coach){g.user[win?'w':loss?'l':'d']++;g.user.goals+=f.sc[i];if(f.type==='intl')g.user.intl++}
  if(f.type==='intl'){
   const n=g.nations[t.id]??={games:0,wins:0,goals:0};n.games++;
   if(w.coach!==t.id&&n.coach){
    if(n.work25?.year!==w.year||n.work25.id!==n.coach.id)n.work25={year:w.year,id:n.coach.id,games:0,wins:0,losses:0};
    n.work25.games++;if(win)n.work25.wins++;if(loss)n.work25.losses++;
   }
   if(f.sc[i]){
    const table=g.leaders['intl/'+(f.source21||f.code)]??={},rng=modCoreRandom.random(modCoreRandom.hash(w.year+'/'+w.seed+'/'+f.id+'/'+t.id));
    if(played){
     for(const [j,ev] of Object.entries(played.playerEvents?.[i]||{})){
      const p=played.teams[i].roster[j];
      if(p&&ev.goals){const e=table[p.id]??=[p.name,0,t.id];e[1]+=ev.goals}
     }
    }
   }n.goals+=f.sc[i];if(win)n.wins++;
   if(f.ko&&f.winner===t.id&&f.stage>=2)news20(w,'Interlands',t.name+' door in '+f.code+' tegen '+teams[1-i].name+' ('+f.sc.join('–')+').',t.id);
   continue
  }
  const club=w.teams[t.id];if(!club)continue;
  // A real cup or European payout arrived after today's payroll. The
  // match bonuses have already been posted, also for the other side.
  if(f.prizes?.[i]>0)clearArrears11(w,club);
  modWorldCoachMarket.match22(w,club,teams[1-i],f,i,played);
  const r=g.clubs[t.id]??={w:0,d:0,l:0,gf:0,ga:0};r[win?'w':loss?'l':'d']++;r.gf+=f.sc[i];r.ga+=f.sc[1-i];
  if((f.type==='league'||f.type==='wait')&&!f.forfeit14&&club.roster.length){
   const loss=club.policy21?.loss31,level=modCorePlayers.quality(club);
   if(loss&&loss.boss===club.boss20.id&&loss.year===w.year&&level<loss.before)loss.affected++;
   r.level25=(r.level25||0)+level;r.samples25=(r.samples25||0)+1;
  }
  if(f.forfeit14)continue;
  club.streak20=loss?0:(club.streak20||0)+1;
  best20(w,'Ongeslagen reeks',club,club.streak20,club);
  if(win)best20(w,'Grootste zege',{name:club.name+' '+f.sc[i]+'–'+f.sc[1-i]+' '+teams[1-i].name,id:club.id},d,club);
  const rel=bound20((teams[1-i].prestige-club.prestige)/15,-1,1);
  // Only actual home visitors react. The usual match-to-match decay
  // keeps this small effect from accumulating indefinitely.
  const visitors=f.attendance-(f.sales9?.away||0);
  const comfort=club.id===f.h&&visitors>0&&f.sales9?modWorldFacilities.comfortReview(club).mood:0;
  // Tension grows with a run of title races or finals and wears off
  // with time. A historical name on the fixture cannot restore it.
  const reaction=(Math.sign(d)*2+rel*1.25+(f.sc[i]>=3?.5:0))*(1+.1*Math.min(7,interest))*(f.ko?1.2:1);
  const mood=bound20(50+(club.support20-50)*.96+comfort+reaction,0,100);
  support49(w,club,mood,'match',teams[1-i].id,f.sc[i],f.sc[1-i],Math.round(comfort*100),derby?1:0);
  if(win&&(derby||rel>.8&&d>=2||f.ko&&f.stage===5))news20(w,'Competitie',club.name+' wint '+(derby?'het rivalenduel ':'' )+'van '+teams[1-i].name+' met '+f.sc[i]+'–'+f.sc[1-i]+'.',club.id);
  if(f.type==='euro'||f.type==='cup'||f.type==='league'||f.type==='wait'){
   const table=g.leaders[f.type+'/'+f.code]??={};
   for(const p of t.roster){
    const j=played?.teams[i].roster.findIndex(x=>x.id===p.id);
    const gl=played?.playerEvents?.[i]?.[j]?.goals||f.scorers20?.filter(x=>x[1]===p.id).length||0;
    if(gl){const entry=table[p.id]??=[p.name,0,t.id];entry[1]+=gl}
   }
  }
 }
}
