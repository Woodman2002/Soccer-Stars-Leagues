const euros17=n=>Math.max(1,Math.round(n*1000))/1000;
const rank17=(t,p)=>1+t.roster.filter(x=>x!==p&&(overall(x)>overall(p)||overall(x)===overall(p)&&x.id<p.id)).length;
function fitRole(t,p,players=t.roster){
 // Competition for minutes is continuous. Tied players see equivalent
 // opportunities, with no quota of stars, starters or backup players.
 const here=p.mood17?.club===t.id;
 const rating=overall(p),form=here?(p.life20?.form||0):0;
 let competition=0;
 for(const x of players)if(x!==p)competition+=bound20(.5+(overall(x)-rating-form*.55)/6);
 const demand=competition-(here&&p.mood17.recent?.length?(rate17(p)-.5)*.8:0);
 if(demand<.8&&rating>=(t.prestige??rating))return 7;
 if(demand<1.8)return 6;
 if(demand<3.6)return 5;
 if(demand<4.7)return 4;
 if(demand<5.7)return 3;
 return p.age<=21?(demand>=7.4?0:1):2;
}
function reset17(p,role,club,year){
 p.mood17={club,role,year,recent:[],state:0,run:0,eligible:0,minutes:0};
}
function initialWage12(t,p,role=fitRole(t,p),elapsed=0){
 // Time since signing matters. A fresh short deal is not an old long one.
 const seniority=Math.tanh((p.age-23)/5);
 const ageAtSigning=p.age-elapsed,security=elapsed*(.5-trait17(p,'zeker'));
 const background=(ageAtSigning<21?-.046:ageAtSigning>29?.026:0)*elapsed;
 return modCorePlayers.weeklyOffer49(base17(p)*Math.exp(.035*seniority+.023*(role-4)+background+
  .26*(trait17(p,'loon')-.5)+.028*security));
}
function init17(w,legacy=false,history=null){
 if(!w.custom&&!w.roles20){
  w.roles20=1;const upgrade=v=>[0,2,3,5,7][v]??v;
  for(const t of Object.values(w.teams))for(const p of t.roster){
   for(const m of [p.mood17,p.loan?.paused17,p.loan?.agreed17])if(m)m.role=upgrade(m.role)
  }
  for(const o of [...w.offers,...w.bidLog||[]])if(o.role17!=null)o.role17=upgrade(o.role17);
  if(w.incoming?.deal17)w.incoming.deal17.role=upgrade(w.incoming.deal17.role);
 }
 if(w.custom)return;
 for(const t of Object.values(w.teams)){
  for(const p of t.roster){
   const role=fitRole(t,p);
   if(!p.mood17)reset17(p,role,t.id,w.year);
   if(!p.week17){
    p.week17=legacy?wage(p):initialWage12(t,p,role,history?.get(p)??0);
   }
  }
 }
 if(!w.market17){
  w.market17=1;
  for(const o of w.offers){
   const a=w.teams[o.owner],p=modWorldMarket.registeredPlayer(w,o.owner,o.id);
   if(p){o.week17=euros17(base17(p)*(o.premium||1));o.role17=fitRole(w.teams[w.club],p)}
  }
 }
}
function track17(w,t,p,fraction,minutes,started=false,injuredInMatch=false){
 // Use the entire group for pay comparisons and trust, even when today's
 // match sheet omits injured teammates. Only eligible players reach here.
 if(w.teams[t.id]?.roster.includes(p))t=w.teams[t.id];
 if(!p.mood17||p.mood17.club!==t.id)reset17(p,fitRole(t,p),t.id,w.year);
 const m=p.mood17;
 if(m.year!==w.year){
  if(m.eligible)m.previous14=rate17(p);
  m.year=w.year;m.minutes=0;m.eligible=0;m.chances14=0;m.starts14=0;
 }
 if(p.rel21&&t.id===w.club)p.rel21.before14=relations21.satisfaction(t,p);
 m.chances14=(m.chances14||0)+1;m.starts14=(m.starts14||0)+Number(started);

 const played=addMinutes21(0,fraction*minutes);
 m.minutes=addMinutes21(m.minutes,played);m.eligible++;
 m.recent.push(fraction);
 if(m.recent.length>10)m.recent.shift();
 if(w.globe20)relations21.update(w,t,p,fraction,{minutes:played,available:minutes,started,injured:injuredInMatch});
 const prev=m.state,rate=rate17(p),target=target17[m.role];
 const u=persona20(p),deficit=target-rate,patience=bound20(u.patience*.6+u.resilience*.25+staff20(t).social*.002-u.minutes*.08);
 if((!m.promise20||m.promise20.kind)&&m.recent.length<(m.role===0?8:4))return;
 // A youth role's entire expected share is only .055. After the longer
 // observation window, compare missed game equivalents with patience.
 const thin=m.role===0?rate===0&&deficit*m.recent.length>patience:
  deficit>.055+.07*patience&&rate<target*.84;
 if(m.promise20&&!m.promise20.kind){
  const a=m.promise20;a.left--;a.total+=fraction;
  if(!a.left){
   const kept=a.total>=Math.max(1,3*target*.85);
   if(kept){m.run=0;m.state=0;if(!m.departure42)delete m.request}else{m.state=3;m.run=12;departure42(w,t,p,'Gemiste speeltijdafspraak');m.request='Transfer'}
   if(p.life20)p.life20.trust=bound20(p.life20.trust+(kept?9:-18),0,100);
   if(controls42(w,t))modWorldMarket.note(w,p.name+(kept?' is tevreden met zijn minuten.':' vindt dat je de afspraak hebt geschonden en wil vertrekken.'),t.id);
   delete m.promise20;m.spoken20=w.year;if(!kept){w.requests17=(w.requests17||0)+1;if(controls42(w,t))w.alert16=true}return
  }
 }
 // Evidence accumulates only in eligible games. A player's tolerance is
 // personal and may change; a request is a choice, not a mandatory stage.
 const fit=relations21.satisfaction(t,p)+m.state*5;
 const strain=Math.max(0,(55-fit)/20);
 const concern=thin||strain>.55;
 if(concern)m.run=Math.min(30,m.run+1);
 else m.run=Math.max(0,m.run-(rate>=target?2:1));
 const severity=Math.max(0,deficit-.04)*(.55+u.minutes)+strain*.42;
 const persistence=m.run/(2.5+patience*6);
 const pressure=severity*(.4+persistence)+persistence*.42;
 const exit=.95+u.loyal*.78+u.security*.26+patience*.45-u.ambition*.32;
 const reconsider=m.sport41&&levelChoice41(w,t,p,u).leave;
 if(reconsider)m.state=3;
 else if(concern&&pressure>exit&&m.run>=2&&(u.ambition+u.minutes>u.loyal||fit<37))m.state=3;
 else if(concern&&pressure>.58+.32*patience)m.state=2;
 else if(concern)m.state=1;
 else if(m.run===0||fraction>=target)m.state=Math.max(0,m.state-1);
 if(!p.loan&&(m.departure42||m.sport41||m.recent.length>=6&&m.eligible%3===0))reviewLevel41(w,t,p);
 if(p.life20){
  p.life20.trust=bound20(p.life20.trust+(thin?-2-u.minutes:Math.max(0,1-p.life20.trust/84)),0,100);
  if(m.state===3&&!modWorldMarket.agreement14(w,p)){
   if(!m.sport41&&!p.loan)departure42(w,t,p,thin?'Te weinig minuten':'Onvrede over de samenwerking');
   else if(p.loan)m.request='Transfer';
  }else if(m.departure42?.status!=='open')delete m.request;
  if(m.recent.length>=8&&m.role<5&&rate>target+.26&&p.life20.form>.5&&!m.raise){m.raise=true;if(controls42(w,t))modWorldMarket.note(w,p.name+' wil bij zijn volgende contract een grotere rol.',t.id)}
 }
 if(prev===m.state)return;
 if(m.state===3&&m.request)w.requests17=(w.requests17||0)+1;
 if(!controls42(w,t))return;
 const text=m.state===3&&!m.request?'is ontevreden over zijn situatie tot de overstap.':m.state===3?(m.request==='Verhuur'?'vraagt om verhuur.':'vraagt om een transfer.'):
  m.state<prev&&m.state?'ziet vooruitgang, maar heeft nog zorgen.':
  [m.request?'voelt zich beter, maar houdt zijn verzoek aan.':'is weer tevreden.', thin?'vraagt om meer speeltijd.':'wil zijn situatie bespreken.', thin?'is ontevreden over zijn rol.':'is ontevreden over zijn situatie.'][m.state];
 const why=thin||!m.state?roles17[m.role]+' · '+Math.round(rate*100)+'% gespeeld, '+Math.round(target*100)+'% als richtpunt.':
  relations21.summary(w,t,p).reasons.find(x=>x.startsWith('− ')&&x!=='− '+states17[m.state])?.slice(2)||'Bespreek zijn verwachtingen.';
 modWorldMarket.note(w,p.name+' '+text+' '+why,t.id);
 w.news[0].player17=p.id;if(m.state>0&&!p.rel21?.ask)relations21.request(w,t,p,m.state===3?(m.request==='Verhuur'?'loan':'sale'):thin?'minutes':p.rel21?.rival?'conflict':p.contract===1?'extend':'role');if(m.state>=2)w.alert16=true;
}
function playTime(w,t,played,s,appeared){
 for(const p of t.roster){
  if(p.coverSlot!=null||!(w.teams[t.id]?.roster.includes(p))||p.suspended20>w.day)continue;
  const i=played?.teams[s].roster.findIndex(x=>x.id===p.id);
  if(!(i>=0)||!played.clock?.regular)continue;
  const {minutes,available,forced}=usage14.clock(played,s,i);
  if(available>0)track17(w,t,p,minutes/available,available,i<5,forced);
 }
}
