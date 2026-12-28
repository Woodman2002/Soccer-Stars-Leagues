// world/deals.js
const modWorldDeals=(()=>{
const {flow}=modWorldFinance;
const {minutes21,addMinutes21,minuteText21}=modCoreMatchStats;
const {wage,value,overall}=modCorePlayers;
// Player and club have separate decisions. The player's preferences are stable across reloads.
// Persistent football identities. Each family of preferences has a stable initial value.
const avg20=a=>a.reduce((s,n)=>s+n,0)/Math.max(1,a.length);
const bound20=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const roll20=(w,key)=>modCoreRandom.random(modCoreRandom.hash(w.seed+'/'+w.year+'/'+key))();
const staff20=t=>modCoreStrategy.staff20(t);
const name20=(t,id)=>modDataNations.nameFor(modDataNations.LEAGUE[t.country],modCoreRandom.random(modCoreRandom.hash(id)));
// A potential report describes the observer's projection. Neither that
// projection nor its interval is a limit on the next attribute change.
function potential12(w,team,p,skills){
 const own=!p.young42&&team?.roster?.includes(p);
 const level=team?modWorldFacilities.effective(team,'scouting'):1;
 const observer=team?(team.id+'/'+(team.boss20?.id||'')):'neutral';
 const staff=skills?.market??(team?staff20(team).market:48);
 // The owner and the manager may operate different scouting desks.
 // A report follows the club that paid for it, also from the other view.
 const desk=!own&&team&&w?.owner21&&controls42(w,team)?office42(w,team)||world42(w):w;
 const report=own||!team?0:team.id===desk?.club&&!desk.unemployed20?modWorldMarket.survey21(desk,p).gain:talent29.prior(w,team,p);
 const known=own?31+Math.min(10,(p.rel21?.met||0)*.65):team?.intake14?.players.includes(p)?12+staff20(team).youth*.19:Math.min(32,report*.62);
 const history=Math.min(8,(p.life20?.min||0)/900);
 const confidence=bound20(Math.round(9+(level?10+level*4.4:0)+staff*.17+known+history),9,95);
 // Two persistent sources of uncertainty. Reopening the report, adding a
 // player to a shortlist or reloading a save cannot reroll the opinion.
 const draw=k=>(modCoreRandom.hash([w?.seed,observer,p.id,k].join('/'))%10007)/5003-1;
 const error=(draw('potentiel')+draw('perspectief'))*.68;
 const spread=(100-confidence)*(.115+Math.max(0,25-p.age)*.007)+.85;
 const center=p.potential??overall(p);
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
 const layoff=(p.med12?.injuries||[]).some(x=>x.year===w.year&&x.days>=20);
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
function confidence12(w,p){
 const l=p.life20||{},r=p.rel21||{},m=p.mood17||{};
 const form=l.form||0,trust=(l.trust??50)-50,settled=(r.feel??50)-50;
 const health=modWorldTraining.health21.read(w,p);
 const interruption=health.days>0?Math.min(14,health.days*.18):health.rehab?5:0;
 const rhythm=health.rhythm??36;
 return Math.round(bound20(50+form*9+trust*.22+settled*.19+(rhythm-36)*.16-(m.state||0)*4-interruption,0,100))
}
function news20(w,kind,title,club='',id=''){
 if(!w.globe20)return;
 const feed=w.globe20.news;
 if(feed.slice(0,20).some(a=>a[0]===w.year&&a[3]===title))return;
 feed.unshift([w.year,w.day,kind,title,club,id]);feed.length=Math.min(180,feed.length)
}
function board20(w,t,reason){
 const id=w.seed+t.id+'/'+w.year+'/'+w.day+'/'+reason,b={year:w.year,day:w.day,name:name20(t,id),reason};
 for(const k of ['risk','patience','ambition','youth','finance','negotiation','growth','tradition','debt','skill','business','investment','europe','immediate'])b[k]=+(roll20(w,id+k)).toFixed(3);
 if(t.culture20){
  for(const k of ['youth','tradition','risk'])b[k]=.75*b[k]+.25*t.culture20[k];
 }
 if(t.board20){
  const prev=t.board20;
  (t.boards20??=[]).unshift([prev.year,prev.name,vision20(prev),w.year,reason,t.owner20]);
  const text=t.name+' · '+b.name+' volgt '+prev.name+' op. '+reason+' · '+vision20(b)+'.';
  news20(w,'Bestuur',text,t.id);
  if(controls42(w,t))modWorldMarket.note(w,'Bestuur · '+text+' De lopende afspraken blijven geldig.')
 }
 b.until=w.year+3+Math.floor(roll20(w,id+'term')*6);t.board20=b;return b
}
function vision20(b){
 return (b.youth>.64?'Jeugdopleiding':b.immediate>.67?'Direct resultaat':b.business>.65?'Commerciële groei':b.europe>.72?'Internationale groei':b.tradition>.6?'Clubtraditie':'Selectieopbouw')+' · '+(b.risk<.32?'voorzichtig':b.risk>.66?'ondernemend':'evenwichtig')
}
// One initial intake. A country supplies a recruitment area, never a
// previous employer. From here on only actual career events change the pool.
function initialCoaches(w){
 const pool=[];
 for(const country of Object.keys(w.strength)){
  const count=2+Math.floor(roll20(w,country+'/vrije trainers')*3);
  for(let i=0;i<count;i++){
   const id='F'+w.seed+'-'+modDataNations.LEAGUE[country]+'-'+i;
   pool.push({id,...modWorldCoachRecord.person(w,{country},id),year:w.year,jobs:[],
    age:31+Math.floor(roll20(w,id+'/leeftijd')*31),style:roll20(w,id+'/stijl'),rating:modWorldCoachMarket.entrant25(w,id)});
  }
 }
 return pool;
}
function openingBoard42(w,t){
 if(t.board20)return;
 const b=board20(w,t,'Aantreden');
 t.owner20=b.tradition>.45?'Ledenvereniging':'Lokale aandeelhouders';
 t.culture20={youth:b.youth,risk:b.risk,tradition:b.tradition};
 t.support20=50;t.rep20={history:t.prestige,sport:t.prestige,world:t.prestige,finance:t.prestige};
 t.boss20={id:'M'+w.seed+t.id,...(t.coachAppointment?.name?{name:t.coachAppointment.name}:modWorldCoachRecord.person(w,t,'M'+w.seed+t.id)),age:35+Math.floor(roll20(w,t.id+'leeftijd')*26),year:w.year,jobs:[]};
 if(t.id===w.club&&!w.unemployed20){t.boss20=modWorldCoachTalk.beginner();t.manager=craft32.mean(t.boss20.craft32)}
}
function init20(w,newCareer=false){
 if(w.custom)return;
 // Honour the running budget of pre-30 careers, including rights already
 // paid in instalments. Never reprice a season when reopening a save.
 w.rights41From??=w.year+Number(w.day>0);
 w.finance30From??=w.year+Number(w.day>0);
 const first=!w.globe20;
 w.globe20??={news:[],coaches:newCareer?initialCoaches(w):[],records:{},rivals:{},bills:[],active:[],retired:[],old:[],archive:[],nations:{},icons:{},freeDeals:[],awards:[],yearly:[]};
 const g=w.globe20;
 if(!w.clockMinutes32){
  if(!first){
   for(const t of Object.values(w.teams))for(const p of t.roster)usage14.reconcile(p);
   for(const p of w.free)usage14.reconcile(p);
   for(const n of Object.values(g.nations))for(const p of n.depth21||[])usage14.reconcile(p);
  }
  w.clockMinutes32=true;
 }
 for(const t of Object.values(w.teams)){
  openingBoard42(w,t);
  for(const p of t.roster){life20(p,t,w);relations21.ensure(w,t,p)}
 }
 if(first)for(const [a,b] of modDataClubs.openingRivals){
  if(w.teams[a]&&w.teams[b])g.rivals[pair20(a,b)]={base:0,n:7}
 }
 if(g.year!==w.year){g.year=w.year;g.activity={looked:0,priced:0,wages:0,closed:0,unwilling:0,bids:0,loans:0,free:0,paid:0,terms:0,renew:0,out:0};g.shortlist={};g.clubs={};g.leaders={};delete g.measure21;g.user={w:0,d:0,l:0,intl:0,goals:0};g.notes={}}
 initCareer21(w);
}
const pair20=(a,b)=>[a,b].sort().join('/');
function rivalry20(w,a,b){return w.globe20?.rivals?.[pair20(a,b)]?.n||0}
function rival20(w,a,b,n){
 if(!a||!b||a===b||!w.teams[a]||!w.teams[b])return;
 const rec=w.globe20.rivals[pair20(a,b)]??={base:0,n:0};
 const prev=rec.n;rec.n=Math.min(12,rec.n+n);if(prev<5&&rec.n>=5)news20(w,'Competitie',w.teams[a].name+' en '+w.teams[b].name+' zijn uitgegroeid tot sportieve rivalen.',a)
}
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
function persona20(p){
 const l=p.life20||{},age=p.age;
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
 return {loyal:bound20(trait('binding')+(p.rel21?.link||0)*.006+Math.min(.2,(l.years?.length||0)*.01)),ambition:sporting,money:bound20(trait('geld')+(age>30?.07:0)),patience:bound20(trait('geduld')+((l.trust??50)-50)*.005),pro:bound20(trait('beroep')+Math.min(.06,(p.rel21?.learning||0)*.005)+.002*(age-22)),risk:bound20(trait('risico')-(l.inj||0)*.06),fight:bound20(trait('strijd')+(l.form||0)*.02),minutes,security:bound20(trait('zeker')+Math.min(.3,(l.inj||0)*.1)),adapt:bound20(trait('taal')+(l.events?.filter(x=>x[2]==='Transfer').length||0)*.03),resilience:trait('herstel'),home:trait('thuis')}
}
function character20(p){
 const q=persona20(p);
 return Object.entries({Loyaal:q.loyal,Ambitieus:q.ambition,'Loonbewust':q.money,Geduldig:q.patience,Professioneel:q.pro,Avontuurlijk:q.risk,Competitief:q.fight,'Wil spelen':q.minutes,'Zoekt zekerheid':q.security,Flexibel:q.adapt,Veerkrachtig:q.resilience,Honkvast:q.home}).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(' · ')
}
function log20(w,p,kind,club,fee=0,from=''){
 if(!w.globe20)return;
 const l=life20(p,w.teams[club],w);l.events.push([w.year,w.day,kind,club,fee,from]);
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
  c.intl=addMinutes21(c.intl,minutes);l.countryMin21=addMinutes21(l.countryMin21||0,minutes);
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
 const records=w.globe20.records;
 if(!records[name]||records[name].value<value)records[name]={value,year:w.year,name:p.name,id:p.id,club:t.id}
}
function match20(w,f,teams,played){
 const g=w.globe20;if(!g||f.type==='friendly')return;
 const [h,a]=teams,key=pair20(h.id,a.id),derby=rivalry20(w,h.id,a.id)>=5;
 if(f.ko&&f.stage>=4)rival20(w,h.id,a.id,2);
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
   r.level25=(r.level25||0)+modCorePlayers.quality(club);r.samples25=(r.samples25||0)+1;
  }
  club.streak20=loss?0:(club.streak20||0)+1;
  best20(w,'Ongeslagen reeks',club,club.streak20,club);
  if(win&&!f.forfeit14)best20(w,'Grootste zege',{name:club.name+' '+f.sc[i]+'–'+f.sc[1-i]+' '+teams[1-i].name,id:club.id},d,club);
  if(f.forfeit14)continue;
  const rel=bound20((teams[1-i].prestige-club.prestige)/15,-1,1);
  // Only actual home visitors react. The usual match-to-match decay
  // keeps this small effect from accumulating indefinitely.
  const comfort=club.id===f.h&&f.attendance>0&&f.sales9?modWorldFacilities.comfortReview(club).mood:0;
  club.support20=bound20(50+(club.support20-50)*.96+comfort+(Math.sign(d)*2+rel*1.25+(f.sc[i]>=3?.5:0))*(derby?1.7:1)*(f.ko?1.2:1),4,98);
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
function post20(t,kind,amount){
 if(!Number.isFinite(amount))throw Error('Ongeldige boeking '+kind);
 if(!amount)return;
 t.cash+=amount;modWorldFinance.flow(t,kind,amount)
}
// Only realised proceeds can cure arrears. An offer, add-on or future
// instalment is never used for paying a wage early.
function clearArrears11(w,t,opening=false){
 if(!t||t.insolvent22)return;
 if(t.playerDue11)modWorldFinance.settlePlayers11(w,t);
 if(t.salaryDue22)settleSalary22(w,t);
 const message=modWorldLicence.recheck44(w,t);
 // The morning desk already delivers its own notice via dutyNews.
 if(message&&!opening&&(controls42(w,t)||w.owner21?.portfolio?.[t.id]))modWorldMarket.note(w,message);
 return message;
}
// A restored pre-market desk can still hold yesterday's net proceeds.
// Pay only due claims. An open severance proposal remains a reservation.
function openingRecovery45(w,t){
 if(t.cash>0&&!t.insolvent22&&(t.playerDue11||t.salaryDue22)){
  if(t.bank10?.year!==w.year||t.bank10.day!==w.day)modWorldFinance.accrue10(w,t);
  return clearArrears11(w,t,true);
 }
 return modWorldLicence.recheck44(w,t);
}
function bill20(w,day){
 const g=w.globe20;if(!g)return;
 // Resolve the complete batch before judging who can now pay wages.
 // Otherwise the same outgoing invoice can be counted both as a debit
 // and as an outstanding claim, depending only on the array order.
 const recipients=new Set();
 g.bills=g.bills.filter(b=>{
  if(b.year>w.year||b.year===w.year&&(b.day??1)>day)return true;
  if(!modWorldFinance.billDue29(w,b))return false;
  if(b.estate22)modWorldLicence.collectEstate11(w,b.estate22,b.amount,recipients);
  else{post20(w.teams[b.from],'term20',b.amount);recipients.add(b.from)}
  post20(w.teams[b.to],'term20',-b.amount);return false
 });
 for(const id of recipients)clearArrears11(w,w.teams[id]);
}
function financial20(w,t,pos,staff=modWorldFinance.staffCost45(w,t)){
 modWorldFinance.settleSponsor11(w,t,1,true);post20(t,'staff20',-staff);
 modWorldFinance.financeYear10(w,t);
}
function movement11(w,t,pos,signed){
 const up=pos&&pos.division>t.division,down=pos&&pos.division<t.division;
 t.change20=up?1:down?-1:0;
 if(up||down){
  t.support20=bound20(t.support20+(up?8:-9),4,98);
  for(const p of t.roster){const deal=p.terms20;if(!deal||signed?.has(p.id))continue;
   if(up)post20(t,'bonus',-(deal.promotion||0));
   // The promotion bonus was earned this year. A new pay rate and
   // release clause only apply if this contract covers next year.
   if(p.contract<=1)continue;
   // Before a fixed sum was negotiable the contract specified 75% of
   // the value at relegation. Honour only that existing agreement.
   if(down&&deal.release)p.exit20=deal.dropPrice42??Math.round(modCorePlayers.value(p)*.75);
   if(deal.adjust)p.week17=euros17(wage(p)*(up?1.12:.88))
  }
 }
 // Only the licence decision establishes where the club will play.
 for(const p of t.roster){
  if(p.mood17?.promise20?.kind==='promotion')relations21.check(w,t,p,'division',up);
  if(p.mood17&&!p.loan&&!modWorldMarket.agreement14(w,p))reviewLevel41(w,t,p,true);
 }
}
function boardCheck20(w,t,mid=false){
 if(!t.board20||t.policy21)return;
 const b=t.board20,r=roll20(w,t.id+(mid?'mid':'renew'));
 // Today's uncovered obligations matter. A covered overdraft and a
 // previous licence warning don't, by themselves, trigger a change.
 const limit=mid?.05:.18,pressure=r<limit?modWorldFinance.strain44(w,t):0;
 const unrest=t.support20<29,rotation=!mid&&r<.003+.016*pressure;
 const why=rotation?'Bestuurswissel':r<limit*pressure?'Herstel na tekorten':unrest&&r<(mid?.08:.20)?'Supportersdruk':!mid&&b.until<=w.year&&r<.49?'Einde bestuurstermijn':r<(mid?.003:.013)?'Vrijwillig vertrek':'';
 if(!why)return;
 // A new chair does not transfer shares, alter the legal form or
 // replace the owner. The coach meets the incoming board.
 const next=board20(w,t,why);
 if(rotation&&t.boss20?.id)hall32.link(w,t.boss20.id,'b',t.id+'|'+next.name,Math.sign(next.ambition-b.ambition)*3,'Bestuurswissel bij '+t.name,true,Math.round((next.patience-.5)*8));
}
// Compare a coaching career to leaving the sport. No minimum appearance
// count, target share or reserved appointment. The labour market decides hiring.
function afterPlaying26(w,p,t,l){
 if(l.outside||!(l.gp||l.caps))return;
 const q=persona20(p),lead=trait17(p,'leiden'),interest=1-trait17(p,'vak');
 const learning=trait17(p,'lesgeven'),experience=Math.log1p((l.min||0)+(l.countryMin21||0))/10;
 const opportunity=(t?.academy||0)/10+(p.icon20?0.35:0);
 const attraction=1.6*interest+.75*learning+.62*lead+.46*q.ambition+.4*q.pro+.24*q.patience+.22*experience+.18*opportunity;
 const alternative=2.28+.58*q.security+.36*q.money+.28*trait17(p,'buiten voetbal');
 if(attraction<=alternative)return;
 const id='ex'+p.id,skill=modWorldCoachMarket.entrant25(w,id)+9*(learning-.5)+6*(lead-.5)+4*(q.pro-.5);
 return {id,name:p.name,age:p.age,style:trait17(p,'stijl'),jobs:[],year:w.year,
  rating:Math.round(bound20(skill,1,99)),origin22:modDataNations.byCode[p.nat]?.n};
}
function retire20(w,p,t){
 const g=w.globe20;if(!g||!p.life20)return;
 const l=p.life20;modWorldDeals.relations21.archive(p,w);
 if(p.development?.length)l.progress12=p.development.map(d=>[d.year,d.club,d.loan,d.attrs,d.delta,d.minutes,d.intl,...(d.outside42>0?[d.outside42]:[])]);
 const candidate=afterPlaying26(w,p,t,l);
 // The index already owns the counters. Keep the payload lazy and exclude
 // transient negotiation, form, injury and staff state.
 const archive={years:l.years,events:l.events,first:l.first,debut:l.debut,debutAge:l.debutAge,
  firstRating42:l.firstRating42,outside42:l.outside42,origin42:p.origin42,
  firstGame26:l.firstGame26,firstCap26:l.firstCap26,countryGoals:l.countryGoals,countryMin21:l.countryMin21,
  school29:p.school29,departure42:p.mood17?.departure42,outside:l.outside,job29:l.job29,detail21:l.detail21,progress12:l.progress12,min:l.min,end26:w.year,endDay44:w.day,aug16:w.aug16||undefined,
  character26:character20(p),role26:p.profile,coach26:candidate?1:undefined,pacts34:l.pacts34};
 if(!archive.progress12?.length)archive.final26=attributes12(p);
 g.retired.push([p.id,p.name,p.nat,p.age,l.peak,l.gp,l.goals,l.caps,t?.id||p.prior20?.club||l.first,JSON.stringify(archive)]);
 if(!l.outside&&(l.gp>=90||p.icon20))news20(w,'Loopbaan',p.name+' stopt na '+l.gp+' clubduels en '+l.caps+' interlands.',t?.id,p.id);
 if(candidate)g.coaches.push(candidate);
}
// Positional arrays keep the active set and the archive small.
// [name,team,id,goals,impact,age,minutes,games,sampled,marks,defence,attack,steady,assists,man,weighted,simGoals,sampledMinutes]
function accumulate21(a,minutes,x,v,goals,weight){
 a[3]+=goals;a[6]=addMinutes21(a[6],minutes);a[7]++;
 if(x){
  const pos=(k)=>v[k]||0,stop=pos('blocks')+.75*pos('saves21')+.45*pos('cuts21')-.3*pos('exposed21');
  if(x.grade!=null){a[8]++;a[9]+=x.grade}a[10]+=stop*weight;
  a[11]+=(pos('assists21')*.75+pos('created21')*.32+pos('target21')*.21)*weight;
  if(x.grade>=68)a[12]++;
  a[13]+=pos('assists21');if(x.motm)a[14]++;
  if(x.grade!=null)a[15]+=(x.grade-60)*weight/10;a[17]=addMinutes21(a[17],minutes);
 }else a[16]+=goals;
 a[11]+=goals*weight;
}
function seasonStats21(w,f,teams,played,report){
 const g=w.globe20;if(!g||f.type==='friendly'||!played||!report)return;
 const category=hall32.key(f);
 const comps=g.measure21??={};
 const board=comps[category]??={};
 for(let s=0;s<2;s++){
  const t=teams[s],opp=modCorePlayers.quality(teams[1-s]);
  const weight=bound20(1+(opp-70)*.009,.72,1.3)*(f.ko?1.12:1)*(f.type==='euro'||f.type==='intl'?1.06:1);
  for(const p of t.roster){
   if(p.coverSlot!=null)continue;
   const x=report.rows.find(r=>r.s===s&&r.id===p.id);
   if(!x)continue;
   const minutes=x.minutes,actor=played.teams[s].roster[x.i];
   if(!(minutes>0||actor?.effort21>0||actor?.absence21>0))continue;
   // This is a read of credited minutes, independent of permanent learning.
   // No appearance, no contribution to recorded domestic playing strength.
   if((f.type==='league'||f.type==='wait')&&minutes>0&&!f.forfeit14){
    const row=g.clubs[t.id],registered=w.teams[t.id]?.roster.find(a=>a.id===p.id);
    if(row&&registered){
     row.minutes42=(row.minutes42||0)+minutes;
     row.quality42=(row.quality42||0)+minutes*overall(registered);
    }
   }
   const v=x.v||{},goals=v.goals||0;
   const a=board[p.id]??=[p.name,t.id,p.id,0,0,hall32.age(w,p),...Array(12).fill(0)];
   a[1]=t.id;accumulate21(a,minutes,x,v,goals,weight);
   if(!p.life20)continue;
   modWorldPrices.measure28(w,t,p,f,x,weight);
   const l=p.life20,rows=l.detail21??=[];
   l.last21={year:w.year,day:w.day,grade:x.grade,motm:!!x.motm,ko:!!f.ko};
   if(Number.isFinite(x.grade)&&x.grade>0){
    const log=l.marks24??=[];log.push(f.ko?-x.grade:x.grade);
    if(log.length>16)log.shift();
   }
   let r=rows.findLast(z=>z[0]===w.year&&z[1]===t.id&&z[2]===category);
   if(!r){r=[w.year,t.id,category,...Array(20).fill(0)];rows.push(r)}
   // Retain the saved unit (tenths of a minute), including fractions of a tenth.
   r[5]=addMinutes21(r[5],minutes*10);
   const add=[1,+x.start,0,v.goals,v.assists21,v.xg21,v.xa21,v.fires,v.target21,v.bank,v.blocks,v.saves21,v.cuts21,v.error21,v.positive21,v.negative21,x.grade,+!!x.motm,x.load,v.created21];
   for(let j=0;j<add.length;j++)r[j+3]+=add[j]||0;
   // Count the appearances without xG separately (old rows have 23 fields).
   if(!played.expected)r[23]=(r[23]||0)+1;
   r[24]=(r[24]||0)+Number(x.grade==null);
   for(const [j,key] of ['ownGoals','big21','miss23','touch23','post23','gain23','loss23','board23','turns','open23','close23'].entries())r[25+j]=(r[25+j]||0)+(v[key]||0);
   r[36]=(r[36]||0)+Number(!!report.version23);
   if(v.assists21){l.assists21=(l.assists21||0)+v.assists21;best20(w,'Meeste gemeten assists',p,l.assists21,t)}
  }
 }
}
function awards21(w,a,trainers,records){
 const g=w.globe20,all={},groups={},clubGoals={};
 function score(q){
  // Separate measured and quick exposures. Quick games have no individual defensive tracking.
  const played=q[17]/90,virtual=Math.max(0,(q[6]-q[17])/90),sample=q[6]/90;
  const measured=played>0?(q[15]+q[12]*.18+q[14]*.22)/(played+3):0;
  const attack=(q[11]-q[16])/(played+3);
  const virtualForm=q[16]/(virtual+4);
  const row=w.track32?.world32?.[q[2]];
  q[4]=+(row?hall32.playerScore(row):measured+.24*attack+virtualForm*.60+Math.log1p(sample)*.1).toFixed(4);
  return q
 }
 const byImpact=(u,v)=>v[4]-u[4]||v[12]-u[12]||v[6]-u[6];
 const take=(x,limit=3)=>x.slice(0,limit).map(q=>q.slice(0,15).map((z,i)=>i!==6&&typeof z==='number'?Math.round(z*100)/100:z));
 const scorers=q=>{const max=Math.max(0,...q.map(r=>r[3]));return max?q.filter(r=>r[3]===max):[]};
 for(const [key,table] of Object.entries(g.measure21||{})){
  const rows=Object.values(table).map(score).sort(byImpact);
  if(!rows.length)continue;
  const coaches=key.startsWith('league/')?trainers.filter(x=>w.teams[x[1]]?.country+'/'+records[x[1]]?.division===key.slice(7)):[];
  groups[key]={top:take(rows),young:take(rows.filter(x=>x[5]<=20),1)[0],goals:take(scorers(rows),Infinity),coach:coaches[0]};
  for(const q of rows){
   const b=all[q[2]]??=[q[0],q[1],q[2],0,0,q[5],...Array(12).fill(0)];
   if(!key.startsWith('intl/')){
    b[1]=q[1];
    const c=clubGoals[q[2]]??=[q[0],q[1],q[2],0];c[1]=q[1];c[3]+=q[3];
   }
   for(let i=3;i<18;i++)if(i!==4&&i!==5)b[i]=i===6||i===17?addMinutes21(b[i],q[i]):b[i]+q[i];
  }
 }
 const list=Object.values(all).map(score).sort(byImpact);delete w.track32.world32;
 if(!list.length)return;
 const defence=list.filter(x=>x[10]>0).sort((a,b)=>b[10]/(b[17]/90+4)-a[10]/(a[17]/90+4));
 const attack=list.filter(x=>x[11]>0).sort((a,b)=>b[11]/(b[6]/90+4)-a[11]/(a[6]/90+4));
 const five=[];
 for(const q of [list[0],defence[0],attack[0],...list])if(q&&!five.includes(q)&&five.length<5)five.push(q);
 a.stars=take(five,5);a.nominees=take(list);a.talent=take(list.filter(q=>q[5]<=20),1)[0];
 a.defence=take(defence,1)[0];a.attack=take(attack,1)[0];a.groups21=groups;
 a.scorers21=scorers(Object.values(clubGoals));a.scorer=a.scorers21[0];
 hall32.align(w,a);
 const playerById=new Map(Object.values(w.teams).flatMap(t=>t.roster.map(p=>[p.id,p])));
 function award(q,title){
  const pl=playerById.get(q?.[2]);if(!pl?.life20||pl.life20.award21?.year===w.year)return;
  pl.life20.award21={year:w.year,title};
  if(w.teams[w.club].roster.includes(pl))news20(w,'Loopbaan',pl.name+' · '+title,w.club,pl.id)
 }
 award(a.stars[0],'Wereldvoetballer van het jaar');award(a.talent,'Talent van het jaar');
 award(a.defence,'Beste verdediger');award(a.attack,'Beste aanvaller');
 for(const q of a.scorers21)award(q,'Topscorer van het jaar');
 for(const [key,r] of Object.entries(groups)){
  const [type,code,d]=key.split('/');
  const title=type==='league'?code+' D'+(+d+1):type==='euro'?['Champions League','Europa League','Conference League'][+code]:type==='cup'?'Beker '+code:code;
  award(r.top[0],'Speler van het seizoen · '+title);award(r.young,'Talent · '+title);
  for(const q of r.goals)award(q,'Topscorer · '+title);
 }
 delete g.measure21;
 if(a.stars[0])news20(w,'Loopbaan','Wereldvoetballer van het jaar · '+a.stars[0][0],a.stars[0][1],a.stars[0][2]);
}

// Compare the pre-match resources actually observed. A missing match
// in a partial save cannot be reconstructed from today's transfer market.
// An opponent without evidence contributes no surprise to the table.
function expected25(w,t,order,place=order.indexOf(t.id)+1){
 function sample(a){
  const r=w.globe20?.clubs?.[a.id];
  if(r?.samples25>0&&Number.isFinite(r.level25))return r.level25/r.samples25;
  if(r?.minutes42>0&&Number.isFinite(r.quality42))return r.quality42/r.minutes42;
  return w.finished?null:modCorePlayers.quality(a);
 }
 const q=sample(t);
 if(q==null)return Math.max(1,place);
 let expected=1;
 for(let i=0;i<order.length;i++){
  const id=order[i];if(id===t.id||!w.teams[id])continue;
  const other=sample(w.teams[id]);
  expected+=other==null?Number(i<place-1):other>q?1:other===q?.5:0;
 }
 return expected;
}
// Credit a title only in the competition and team in which a player appeared.
// This also covers a player sold or released before the award ceremony.
function honours26(w,records){
 const clubs=new Map();
 for(const [id,r] of Object.entries(records)){
  const t=w.teams[id];if(!t)continue;
  const titles=new Map();
  if(r.place===1&&r.division<4)titles.set('league/'+t.country+'/'+r.division,r.division?'Divisie '+(r.division+1):'Landskampioen');
  if(r.place===1&&r.division===4&&w.pyramid[t.country]?.[4]?.length>=2)titles.set('wait/'+t.country,'Wachtcompetitie');
  if(w.winners[t.country]===id)titles.set('cup/'+t.country,'Beker '+t.country);
  modWorldCompetitions.euros.forEach((name,i)=>{if(w.winners[name]===id)titles.set('euro/'+i,name)});
  if(titles.size)clubs.set(id,titles);
 }
 for(const t of [...Object.values(w.teams),{roster:w.free}])for(const p of t.roster){
  const l=p.life20,rows=l?.detail21;if(!rows)continue;
  for(let i=rows.length-1;i>=0&&rows[i][0]===w.year;i--){
   const [,id,key,games]=rows[i],award=clubs.get(id)?.get(key);
   if(games&&award&&!l.events.some(e=>e[0]===w.year&&e[2]==='Prijs'&&e[3]===id&&e[5]===award))
    log20(w,p,'Prijs',id,0,award);
  }
 }
}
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
 const coach=staff20(t),facility=modWorldFacilities.effective(t,'training')/10;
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
 if(p.injuredUntil>w.day)return;
 a[1]++;
 const back=w.nationalCamp?.released42;
 if(c.lastCapDay42===w.day||modWorldInternationalDuty.awayOnDuty(w,p)||
    back?.day===w.day&&back.ids.includes(p.id))return;
 a[2]+=access;a[3]+=access*coaching;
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
function practice12(w,t,p,key,sessions=1){
 const j=areas12.indexOf(key);
 if(j<0||!Number.isFinite(sessions)||sessions<=0)return 0;
 const cycle=cycle12(w,p),prior=cycle.extra[j];
 cycle.extra[j]+=sessions;
 const r=modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,p.id,key,prior,'oefenen'].join('/')));
 const q=persona20(p),instruction=t?.intake14?.players.includes(p)?talent29.staff(t).education:environment12(t);
 const retention=learningRate42(ability12(p,key))*(.32+.67*instruction+.36*q.pro);
 const effective=Math.log1p(sessions/(7+prior))*7;
 const gain=gain42(effective*retention*room42(p,key)/7,r);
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
 const mentorship=guide&&guide.mood17?.state<2?Math.min(1,(p.rel21.learning||0)/12)*relations21.leadership(guide):0;
 const settlement=bound20((p.rel21?.settled??75)/100);
 const practice=available*(.22+.58*instruction+.32*q.pro+.21*mentorship)*(.8+.2*settlement);
 // Long inactivity is distinct from a temporary rhythm dip, injury or
 // a youth season with no senior games. Only repeated healthy spells count.
 const last=p.development?.at(-1);
 const idle=last&&last.year===w.year-1&&p.age>21?
  Math.exp(-(games+(last.minutes||0)+(last.intl||0)+(last.outside42||0))/240)*(1-days/span)*bound20(1-(last.lost42||0)/span):0;
 return {l,c,q,practice,days,minutes,mentorship,prior,games,opposition,measured,idle}
}
function grow20(w,t,p,key,r,ctx=context12(w,t,p)){
 const {l,q,practice,prior,games,opposition,idle,c}=ctx;
 const technical=key==='aim',physical=key==='stamina'||key==='power',weight=key==='mass';
 const age=Math.max(0,p.age-15),aptitude=ability12(p,key),j=areas12.indexOf(key);
 // Aptitude already determines how rapidly a skill is acquired. Do
 // not impose a second, aptitude-dependent slowdown with maturity.
 const learning=1/(1+(age/(technical?12:10))**2);
 // A successful session replaces that day's routine for this skill only.
 // It was already credited directly, so it cannot earn a second gain
 // through the match component.
 const drills=practice*Math.max(0,1-(c.extra[j]||0)/end16(w));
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
 return bound20(p[key]+gained-lost,1,99)
}
function develop12(w,t,p){
 if(p.development?.at(-1)?.year===w.year)return p.development.at(-1);
 const ctx=context12(w,t,p),{l,c,minutes,days,mentorship}=ctx;
 const before=Math.round(avg20(c.base));
 const attrs=areas12.map(key=>grow20(w,t,p,key,modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,p.id,key,'ontwikkeling'].join('/'))),ctx));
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
 if(mentorship)reasons.push('Begeleiding door '+t.roster.find(a=>a.id===p.rel21.mentor).name);
 if(c.extra.some(n=>n>0))reasons.push('Extra training');
 if((delta[0]<0||delta[3]<0)&&p.age>30)reasons.push('Fysieke terugval');
 const row={year:w.year,before,after,starts:p.starts||0,club:t?.id||'',minutes,intl:c.intl,attrs,delta,reasons};
 if(days)row.lost42=days;
 if(c.outside42){row.outside42=c.outside42;l.outside42=(l.outside42||0)+c.outside42}
 if(c.loan||p.loan){row.loan=c.loan||t.id;row.loanMinutes=c.loanMinutes||0}
 (p.development??=[]).push(row);
 p.potential=estimate12(p,t);
 l.peak=Math.max(l.peak||0,after);
 if(controls42(w,t)&&before!==after)modWorldMarket.note(w,p.name+' · seizoensontwikkeling '+before+' → '+after);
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
function day20(w){
 for(const t of Object.values(w.teams))if(t.salaryDue22)settleSalary22(w,t);
 modWorldFinance.saleDay9(w);
 ownerDay21(w);
 if(!w.globe20)return;
 for(const t of Object.values(w.teams))councilDay24(w,t);
 if(w.day===85)for(const t of Object.values(w.teams))boardCheck20(w,t,true);
 if(w.globe20.bills.some(b=>b.year<w.year||b.year===w.year&&(b.day??1)<=w.day))bill20(w,w.day);
}

// Make a retention decision while there is still a transfer window.
// A move is only completed if a real buyer can satisfy both sides.
function retention20(w,t,p,pending41){
 const r=overall(p),m=p.mood17,u=persona20(p),b=t.board20;
 const youth=p.age<=23,rank=rank17(t,p);
 const specialist=!t.roster.some(x=>x!==p&&x.profile===p.profile&&overall(x)>=r-3);
 const starter=rank<=5,form=p.life20?.form||0;
 // The player under review is still uncommitted even if the settlement
 // loop has already removed him from the list of outstanding team-mates.
 const review=pending41&&new Set(pending41).add(p);
 const d=modWorldRecruitment.view14(w,t,review),profile=d.plan;
 const option=modWorldRecruitment.reserve14(w,t,p,d);
 const impact=modWorldRecruitment.impact42(w,t,p,undefined,pending41);
 const access=impact.share;
 // A full bench today can hide several vacancies next summer. Let the
 // manager weigh that forecast against the present job. Never count the
 // actual outcome of a pending negotiation as known.
 const future=p.contract===1&&!review&&!w.finished&&!w.custom?modWorldRecruitment.opening14(w,t,d):null;
 const back=future?modWorldRecruitment.reserve14(w,t,p,future):option;
 const foresight=profile.insight*(1+b.patience)/2;
 let cover=option.value+foresight*(back.value-option.value);
 // Would the bench still be covered without this renewal? Count the
 // same signed arrivals, loan returns and likely exits as recruitment.
 // A present-day absence need not be a vacancy next season. Use only
 // the forward estimate here, never the projected wage saving as cash.
 const plan=future&&modWorldRecruitment.coverPlan42(t,d,t.roster.filter(x=>x!==p),d.secured42,d.quality??r);
 const shortage=Math.max(plan?.future||0,plan?.registration||0);
 if(shortage&&!starter){
  // Compare to the alternatives already under contract. Do not promise
  // the player this scenario: his agent still judges the actual minutes.
  const fallback=modWorldRecruitment.reserve14(w,t,p,{...future,roster:[...d.secured42,p],pressure:shortage-1});
  const reliance=bound20(shortage)*(foresight+(1-foresight)*w.day/end16(w));
  cover+=reliance*Math.max(0,fallback.value-cover);
 }
 const need=starter?3+Math.max(0,d.pressure):cover;
 const growth=youth?Math.min(11,potential12(w,t,p).estimate-r)*(.18+profile.youth*.37)*access:0;
 const market=modWorldFinance.marketIncome(w,t);
 const forecast=modWorldFinance.wagePlan10(w,t,review);
 const policy=careerSupport21(w,t);
 const fixed=forecast.capacity+Math.max(0,t.cash-due20(w,t))*policy.room;
 const total=52*forecast.weekly;
 const pressure=bound20(total/Math.max(1,fixed)-1,-.2,1.3);
 const cost=(pressure*(1+b.finance*(1-b.risk))+(t.cash<0&&!d.backed44?.42:0))*Math.min(4,52*wage(p)/Math.max(1,market)*12);
 const ageCost=Math.max(0,p.age-31)*(.43+profile.youth*.4);
 const duels24=experience24(p),experience=duels24/(duels24+40)*(1-profile.youth)*profile.confidence;
 const roleGap=impact.gain*.48+impact.bench*.16+impact.successor*profile.insight*.26;
 const contribution=need+roleGap+growth+form*.52+Number(specialist)*1.1+
  (p.icon20===t.id?b.tradition*2:0)+u.pro*.6+experience-cost-ageCost;
 // Discontent over minutes is not in itself a refusal. A player can
 // still say no to the proposed role, especially after broken promises.
 const exit=m?.departure42?.status==='open'&&!!m.departure42.noRenew||m?.state===3&&u.loyal<.55||
  levelChoice41(w,t,p,u).leave;
 const retain=contribution>=-1.6&&!exit;
 // A refusal of a normal renewal does not mean the club cannot ask
 // about a conditional exit. Never convert a refusal into consent here.
 const bridge=exit&&contribution>0&&m?.departure42?.sporting&&m.departure42.status==='open'&&
  !t.outside42&&canRelease11(w,t,p)&&!t.playerDue11;
 return {retain,bridge:!!bridge,contribution,exit,starter,pressure,rank,cover,shortage,depth:d.pressure,
  access,successor:impact.successor,anticipated:future?.pressure??d.pressure,insight:profile.insight}
}
function renewPermit11(w,t,p,fee,weekly,deal={},review){
 const delta=weekly-wage(p);
 // A board cap must not bar a saving on an expensive existing contract.
 if(delta>0&&w.owner21?.active!==t.id&&t.policy21?.cap!=null&&52*(modWorldFinance.wagePlan10(w,t).weekly+delta)>t.policy21.cap+1e-7){
  if(review)review.cap=true;
  return {ok:false,reason:'Dit weekloon overschrijdt het salarisbudget van de eigenaar.'};
 }
 const permit=modWorldLicence.permit11(w,t,'renew',fee,52*delta);
 if(!permit.ok)return permit;
 const check=modWorldFinance.commitment42(w,t,p,{...deal,years:deal.years??p.contract,fee,weekly,renew:true,priority:rank17(t,p)<=5});
 if(review)review.plan=check;
 if(!check.ok)return {ok:false,reason:check.reason||'Deze verlenging is niet gedekt door de meerjarenbegroting.'};
 return permit
}
// A board sees the quote, the agent's reaction and any communicated
// counter. Only the player uses his private reservation price.
function response42(w,t,p,q,offer,agent){
 if(!q?.willing||!Number.isFinite(offer)||offer<=0||offer>100000)return {};
 if(offer>=q.minimum)return {agreed:true};
 agent??=agent28(w,t,p);
 if(q.minimum-offer>q.minimum*(.18+.34*agent.patience-.12*agent.firm))return {};
 return {counter:q.weekly};
}
// The club knows its own wage structure, scout report, budget and what
// the agent communicated. Never pass private reservation wages to this step.
function opening42(w,t,report,quote,{urgency=0,premium=0,renew=false,pending41}={}){
 const b=t.board20,skill=.65*b.negotiation+.35*staff20(t).market/100;
 const rating=overall(report),base=w.labour11?.[rating]||modCorePlayers.scale11(rating);
 const peers=t.roster.filter(x=>x.id!==report.id&&!x.loan&&Math.abs(overall(x)-rating)<=4&&x.week17>0);
 const anchor=base*Math.exp(peers.reduce((sum,x)=>sum+Math.log(wage(x)/base17(x)),0)/(peers.length+3));
 const pressure=urgency*(b.ambition+b.risk)*(1.2-.5*skill);
 const gap=Math.tanh(Math.log(anchor/quote));
 const patience=b.patience??.5;
 const caution=b.finance*(.4+skill)*(.5+patience);
 const edge=.32*gap+.17*pressure+.09*b.risk+.06*b.ambition-.18*caution-.085*skill+premium;
 // Matching the quote is an option when the negotiator sees no useful
 // price difference. The board may also overpay to move quickly.
 const wageOffer=Math.abs(edge)<.04*(1-skill+patience)?quote:quote*Math.exp(edge);
 const argument=caution>1&&pressure<.3?'final':gap<-.5&&skill>.6?'alternative':
   rating>t.prestige&&b.ambition>b.finance?'ambition':
   report.age<23&&b.youth>.55?'develop':renew&&b.patience>.55?'security':b.immediate>.55?'role':'package';
 // A low opening is a tactic. Reconsider a counter against the value
 // of this particular job, independently of the size of that first step.
 const impact=modWorldRecruitment.impact42(w,t,report,undefined,pending41);
 const cover=Math.tanh((impact.gain+impact.bench*.28+impact.successor*b.growth)/6);
 const projection=renew?potential12(w,t,report).estimate:report.potential;
 const outlook=Number.isFinite(projection)?Math.tanh((projection-rating)/8)*b.youth:0;
 const judgement=.21*cover+.11*outlook+.08*b.ambition+.06*b.risk-.09*b.finance+
  .13*pressure+premium;
 const localWeight=.25+.42*(1-skill);
 const worth=Math.exp(localWeight*Math.log(anchor/quote)+judgement)*quote;
 return {opening:euros17(wageOffer),argument,ceiling:euros17(Math.max(wageOffer,worth)),anchor};
}
function bid42(w,t,p,q,report,options={}){
 if(!q?.willing||!report)return null;
 const plan=opening42(w,t,report,q.weekly,options);
 const opening=plan.opening;
 const reply=response42(w,t,p,q,opening);
 // Straight offers and conversations are available to both negotiators.
 // A club can walk away from a counter instead of automatically meeting it.
 if(reply.agreed)return {...q,weekly:opening,opening42:opening};
 if(!reply.counter)return null;
 if(reply.counter<=plan.ceiling)return {...q,weekly:reply.counter,opening42:opening};
 if(w.finished||t.outside42||!options.owner||plan.argument==='package')return null;
 const answer=modWorldPlayerDialogue.consult42(w,t,p,options.owner,q,opening,plan.argument);
 if(answer?.phase==='agreed')return {...q,weekly:opening,opening42:opening};
 if(answer?.phase!=='counter'||!answer.counter||plan.argument==='final')return null;
 const x=answer.counter;
 const revised=negotiate20(w,t,p,proposal(w,t,p,employer42(w,options.owner),x.years,x.role),{...q.options20,...x.flags,
  extend:!!x.flags.extend,adjust:!!x.flags.adjust,release:!!x.flags.release});
 if(!revised?.willing||!response42(w,t,p,revised,x.weekly).agreed)return null;
 const guaranteed=x.weekly+(revised.fee-q.fee)/(52*x.years);
 if(guaranteed>plan.ceiling)return null;
 return {...revised,weekly:x.weekly,opening42:opening};
}
// Compare expiry dates on the same calendar. A summer arrival starts
// a season later than an immediate renewal. A borrowed player who goes
// home is not an expiring employment contract of the borrowing club.
function horizons42(w,t,p,summer=false,decision=null,pending41){
 const b=t.board20,r=overall(p),estimate=decision?potential12(w,t,p).estimate:p.potential;
 const growth=Number.isFinite(estimate)?estimate-r:0;
 const age=p.age+Number(summer);
 const pull=decision?Math.tanh(decision.contribution/6)*b.ambition-decision.pressure*b.finance:0;
 const duration=2+b.patience+b.youth*Math.tanh((25-age)/5)+b.growth*growth/12+
   (b.risk-b.finance)*.72-Math.max(0,age-29)*(.1+.22*b.finance)+pull;
 const ending=new Map();
 function add(years,role){
  const job=target17[role]??.5;
  ending.set(years,(ending.get(years)||0)+job);
 }
 for(const x of t.roster){
  if(x.id===p.id||x.young42||x.coverSlot!=null||modWorldMarket.agreement14(w,x))continue;
  if(x.loan){
   if(x.loan.must28)add(x.loan.agreed17.years+1,x.loan.agreed17.role);
   continue;
  }
  add(x.contract-Number(!!pending41?.has(x)),x.mood17?.role)
 }
 for(const x of modWorldLoans.onLoan22(w,t))if(!x.loan.must28&&x.id!==p.id)add(x.contract,x.loan.homeRole42);
 for(const x of modWorldMarket.summers42(w,t).incoming)add(x.years+1,x.role);
 for(const x of modWorldMarket.commitments14(w,t).incoming)add(x.years+1,x.role);
 const attention=((b.skill??b.negotiation)+b.patience+b.finance)/3;
 const cost=y=>(y-duration)**2+attention*Math.log1p(ending.get(y+Number(summer))||0);
 return [1,2,3,4].filter(y=>!decision||summer||w.finished||y>p.contract).sort((a,b)=>cost(a)-cost(b));
}
// Record a sporting promise separately from a release clause. Only a
// real, feasible bid refused by the employer can break that promise.
function declinedStep42(w,seller,p,buyer,fee){
 if(p?.terms20?.step42!==true||p.terms20.stepBroken42||!canRelease11(w,seller,p)||
    !Number.isSafeInteger(fee)||fee<0||!modWorldPrices.stepUp42(w,seller,buyer)||
    fee<modWorldPrices.terms28(w,seller,p,0,buyer).floor)return false;
 const r=relations21.ensure(w,seller,p),u=persona20(p);
 p.terms20.stepBroken42=true;
 log20(w,p,'Afspraak geschonden',seller.id,0,buyer.id);
 // A separately promised acceptance of this very bid has its own
 // verdict. Never count that breach twice.
 const pact=p.mood17?.promise20;
 if(!(pact?.kind==='bid'&&pact.buyer14===buyer.id&&pact.coach===seller.boss20?.id)){
  const loss=8+12*(1-u.patience);
  p.life20.trust=Math.round(bound20(p.life20.trust-loss,0,100));
  r.feel=Math.round(bound20(r.feel-11,0,100));
  r.link=bound20(r.link-5,-18,18);
 }
 relations21.request(w,seller,p,'trust');
 if(controls42(w,seller))modWorldMarket.note(w,p.name+' verliest vertrouwen na het afwijzen van '+buyer.name+'. Je had medewerking aan een stap hoger beloofd.');
 return true;
}
function keptStep42(w,seller,buyer,p){
 if(p?.terms20?.step42!==true||p.loan||seller?.outside42||!modWorldPrices.stepUp42(w,seller,buyer))return;
 const event=p.life20?.events?.findLast(e=>e[3]===seller.id&&['Stap hoger afgesproken','Stap hoger gezet'].includes(e[2]));
 if(event?.[2]==='Stap hoger gezet'&&event[5]===buyer.id)return;
 log20(w,p,'Stap hoger gezet',seller.id,0,buyer.id);
}
// The credit quote has already deducted every guaranteed instalment.
// For a decision from cash only, the board still sets these sums aside.
function netRoom44(w,t,weekly,needed){
 const reserved=due20(w,t);
 const room=modWorldFinance.bridgeRoom44(w,t,weekly,needed+reserved);
 return room>t.cash?room:room-reserved;
}
function renewPlan20(w,t,p,decision,pending41,review){
 // Optional test observer. No proposal is repeated for reporting.
 let variant;
 function obstacle(key,reason){
  if(variant){variant.decision=key;if(reason)variant.reason=reason}
  if(review){
   review[key]=(review[key]||0)+1;
   if(reason)review[key+'Reason']=reason;
  }
  return false;
 }
 if(decision.exit&&!decision.bridge)return;
 if(w.finished)pending41??=new Set();
 const board=t.board20;
 const reserves=Math.max(0,t.cash-due20(w,t));
 const durations=horizons42(w,t,p,false,decision,pending41);
 const role=modWorldRecruitment.minutes42(w,t,p,undefined,undefined,pending41).role,old=p.mood17?.role??role;
 const roles=[role,...(old!==role?[old]:[]),role+1,role-1];
 const alternatives=[];
 function affordable(deal){
  const weekly=deal?.weekly;
  if(!weekly)return obstacle('negotiation');
  if(review){
   const cost=deal.fee+weekly*52*(deal.years-portion11(w));
   if(!review.cheapest||cost<review.cheapest.cost)review.cheapest={years:deal.years,role:deal.role,weekly,fee:deal.fee,cost};
  }
  if(variant)Object.assign(variant,{weekly,fee:deal.fee});
  if(deal.fee>reserves){
   if(deal.fee>netRoom44(w,t,weekly-wage(p),deal.fee))return obstacle('signing');
  }
  const extra=Math.max(0,weekly-wage(p))*52;
  if(!decision.starter&&(decision.pressure>.12&&extra>reserves*(.1+.17*board.risk)||
     decision.pressure>.32&&weekly>wageAsk11(w,p)*1.12))return obstacle('policy');
  const audit=variant&&{};
  const permit=renewPermit11(w,t,p,deal.fee,weekly,{...deal,pending41},audit);
  if(variant){
   if(permit.ok)variant.decision='possible';
   if(audit.plan)variant.balances=audit.plan.rows.map(row=>[row.year,row.cash,row.delta]);
  }
  return permit.ok||obstacle('funding',permit.reason);
 }
 for(const years of durations)for(const next of new Set(roles)){
  if(next<0||next>7||Math.abs(role-next)>1&&next!==old)continue;
  if(review?.variants44)review.variants44.push(variant={years,role:next});
  const quote=proposal(w,t,p,t,years,next,undefined,pending41);
  const conditional=decision.bridge&&quote?.stepReview42;
  if(decision.exit&&!conditional){obstacle('exit',quote?.reason);continue}
  let deal=negotiate20(w,t,p,quote,{
   extend:p.age<23&&t.board20.youth>.6,adjust:t.board20.finance>.5,goal28:p.power>p.aim&&t.board20.immediate>.61,
   title28:t.board20.ambition>.7,promotion:t.division>0&&t.board20.ambition>.58,europe28:t.division===0&&t.board20.europe>.5,
   ...(conditional||p.terms20?.step42?{step42:true}:{}),
   buyout:board.ambition>board.negotiation&&p.age<25,release:board.risk>.55,appearance:board.finance>board.risk&&p.age>=27
  });
  if(!deal?.willing){obstacle('refused',deal?.reason);continue}
  if(review)review.offers=(review.offers||0)+1;
  const bid={urgency:Number(p.contract===1&&decision.starter),renew:true,owner:t.id,pending41};
  deal=bid42(w,t,p,deal,p,bid);
  const ok=affordable(deal);
  // An affordable advance can still displace a pay run. Ask the same
  // agent to reprice the same job and clauses without it. A counter can
  // change terms, so check the new agreement and its full cost again.
  if(deal?.fee>0&&(!ok||modWorldFinance.payPressure44(w,t,p,{...deal,renew:true}))){
   const base=deal.years===years&&deal.role===next?quote:proposal(w,t,p,t,deal.years,deal.role,undefined,pending41);
   const revised=negotiate20(w,t,p,base,{...deal.options20,sign28:0});
   if(review?.variants44)review.variants44.push(variant={years:deal.years,role:deal.role,noAdvance:true});
   if(revised?.willing){
    if(review)review.offers=(review.offers||0)+1;
    const other=bid42(w,t,p,revised,p,bid);
    if(affordable(other)&&(!ok||continuity42(w,t,p,decision,other).margin>
                            continuity42(w,t,p,decision,deal).margin))return other;
   }else obstacle('refused',revised?.reason);
  }
  if(ok)return deal;
  if(decision.shortage>0)alternatives.push({quote,conditional});
 }
 // When the usual packages fail and the club needs cover, try a plain
 // contract without an advance or wage rise. The same negotiation
 // reprices the lost bonuses. No access to private wage demands here.
 for(const {quote,conditional} of alternatives){
  if(review?.variants44)review.variants44.push(variant={years:quote.years,role:quote.role,plain:true});
  const flags=conditional||p.terms20?.step42?{step42:true,sign28:0}:{sign28:0};
  const q=negotiate20(w,t,p,quote,flags);
  if(!q?.willing){obstacle('refused',q?.reason);continue}
  const weekly=Math.min(q.weekly,wage(p));
  if(review)review.offers=(review.offers||0)+1;
  if(!response42(w,t,p,q,weekly).agreed){obstacle('negotiation');continue}
  const deal={...q,weekly,opening42:weekly};
  if(affordable(deal))return deal;
 }
}
// The ability to field a team is checked at registration and kick-off.
// A signed agreement, a loan or insolvency can prevent a new sale.
// A shortage is a real risk for whoever decides, not a transfer veto.
function canRelease11(w,t,p){
 return !!t&&!t.insolvent22&&!!p&&!p.loan&&p.coverSlot==null&&p.contract>0&&
  t.roster.includes(p)&&!modWorldMarket.agreement14(w,p)
}
// A closed registration is distinct from a quiet week or a cup draw
// still to come. Check the real calendar as well as the admission flag.
function noFixtures45(w,t){
 if(w.finished||w.custom||!t?.pending22||t.outside42||t.insolvent22||
    (w.registered42!==w.year&&t.founded21?.wait42!==w.year))return false;
 return !modWorldRecruitment.fixtures14(w,t).some(f=>!f.sc&&!f.withdrawn22&&
  f.day>=w.day&&(f.h===t.id||f.a===t.id));
}
function noFieldRisk45(w,t,p){
 return p?.contract===1&&!p.terms20?.extend&&noFixtures45(w,t)&&canRelease11(w,t,p);
}
function releaseRisk42(w,t,p,departures){
 const later=modWorldMarket.deferred14(w,t.id);
 if(noFixtures45(w,t)){
  const next=modWorldRecruitment.entryGroup43(w,t,1);
  const available=next.filter(x=>x.id!==p.id&&!departures?.has(x.id)).length;
  return {later,available,short:Math.max(0,5-available),next45:true,
   expires45:noFieldRisk45(w,t,p),option45:p.contract===1&&!!p.terms20?.extend};
 }
 let available=later?modWorldRecruitment.handover42(w,t,164,p,departures):0;
 if(later)return {later,available,short:Math.max(0,5-available)};
 for(const x of t.roster){
  if(x===p||x.contract<=0||x.loan?.owner===t.id||departures?.has(x.id)||x.coverSlot!=null)continue;
  if(!modWorldEmergency.playable(
    w.finished&&x.health21?.[0]===w.year+1?{year:w.year+1,day:0}:w,t,x))continue;
  available++;
 }
 return {later,available,short:Math.max(0,5-available)}
}
function combinedSale42(w,t,p,departures){
 if(!canRelease11(w,t,p))return false;
 const offer=departures?.get?.(p.id)?.best;
 if(controls42(w,t)||offer&&offer.fee>=modWorldPrices.clause28(p))return true;
 const gap=releaseRisk42(w,t,p,departures);
 // Zero exposure cannot require a positive appetite for sporting risk.
 // The buyer, the contract and the actual fee still need approval.
 if(gap.expires45)return true;
 // A team may still have seven for today's match but be selling
 // one of the last five signed for registration. A player already
 // leaving in summer cannot create this second loss.
 const b=t.board20;
 let forward=0;
 if(p.contract>1&&!w.finished&&!w.custom&&
    (w.day>17||w.registered42===w.year||t.founded21?.wait42===w.year)){
  const next=modWorldRecruitment.entryGroup43(w,t,1);
  if(next.some(x=>x.id===p.id)){
   const remaining=next.filter(x=>x.id!==p.id&&!departures?.has(x.id)).length;
   if(remaining<5&&remaining<gap.available){
    // Time to negotiate and risk appetite influence this assessment.
    // Charge only the incremental shortage, never both losses in full.
    const time=Math.max(0,end16(w)-w.day)+17;
    forward=(Math.min(5,gap.available)-remaining)*(b.ambition+b.patience)*(1-b.risk)/(1+time/26);
   }
  }
 }
 if(gap.available>=7&&!forward)return true;
 const distress=recoverySale11(w,t);
 const start=gap.later?164:w.day;
 const dates=modWorldRecruitment.fixtures14(w,t).filter(f=>!f.sc&&!f.withdrawn22&&f.day>=start&&
  (f.h===t.id||f.a===t.id)).map(f=>f.day);
 // Prior to a new draw the club can still miss registration.
 const time=dates.length?Math.min(...dates)-start:Math.max(0,end16(w)-start);
 const urgency=1/(1+time/7);
 // Losing one of two substitutes is a smaller exposure than losing
 // the last one. Only the current marginal decision is priced here.
 // Only a right that could actually survive until the next entry
 // can cost this club a place. Keep a live extension option at risk.
 const cover=gap.available>=7?0:gap.short||b.immediate/(gap.available-4);
 const pressure=forward+cover*(urgency+b.ambition+b.patience*(1-b.risk));
 const promised=offer&&p.terms20?.step42===true&&modWorldPrices.stepUp42(w,t,departures.get(p.id).buyer);
 const exit=promised||p.mood17?.request==='Transfer'||p.available20===w.year;
 const available=offer?(offer.deal?.options20?.split?Math.ceil(offer.fee/2):offer.fee):0;
 const saving=available/(available+Math.max(1,modCorePlayers.value(p)));
 const relief=(distress?1+b.finance:0)+b.risk*(exit?1+b.finance:.5)+saving*b.finance;
 return relief>pressure
}
// Depth is a sporting preference of the AI board. A club with overdue
// payroll, an overdraft or an uncovered recovery plan may trade depth for
// liquidity. A completed sale can remove that need before the next offer.
function recoverySale11(w,t){
 if(modWorldCoachFinance.arrears45(w,t)>0)return true;
 if(t.cash<0&&(t.outside42||!modWorldFinance.bridgeLine44(w,t).backed))return true;
 const watch=t.watch11;
 return !!(watch?.level>=3&&(watch.deficit>0||watch.shortfall>0)&&
  (t.cash<due20(w,t)||(modWorldFinance.budgetForecast(w,t)?.closing??0)<0))
}
function sellerOpen11(w,t,p,buyer=null){
 if(!canRelease11(w,t,p))return false;
 if(controls42(w,t)||p.exit20||Number.isFinite(modWorldPrices.clause28(p)))return true;
 if(p.terms20?.step42===true&&modWorldPrices.stepUp42(w,t,buyer))return true;
 if(t.roster.length<=5&&!combinedSale42(w,t,p))return false;
 if(noFieldRisk45(w,t,p)||recoverySale11(w,t))return true;
 const d=modWorldMarket.deferred14(w,t.id)?modWorldRecruitment.opening14(w,t):modWorldRecruitment.view14(w,t),plan=d.plan;
 const willing=p.mood17?.request==='Transfer'||p.mood17?.state===3||p.available20===w.year;
 const timing=w.finished?0:unitWindow14(w);
 const reserve=modWorldRecruitment.reserve14(w,t,p,d);
 // The board can hear an offer even for its last reserve. An injury
 // cluster, poor alternatives and a short deadline can change its answer.
 const exposure=Math.max(0,d.pressure+1)*(.45+plan.insight*.45+timing*.3)+
   Math.max(0,reserve.value)*.28;
 const tolerance=1+plan.risk*2+plan.confidence*.5+(willing?1.45:0)+
  Number(p.contract===1)*plan.finance;
 return exposure<tolerance;
}
function unitWindow14(w){
 return w.day<=26?bound20(w.day/26):w.day>=164?bound20((w.day-164)/(end16(w)-164)):0;
}
// Review sale candidates before the transfer desks open. An asking
// price is not income. Only an accepted offer changes the books.
function advertise43(w,t,p){
 if(p.available20!==w.year){
  p.available20=w.year;
  p.recovery43={year:w.year,day:w.day,club:t.id};
  w.globe20.activity.advertised=(w.globe20.activity.advertised||0)+1;
 }
}
function listingAge43(w,t,p){
 const ad=p.recovery43;
 return p.available20===w.year&&ad?.year===w.year&&ad.club===t.id?Math.max(0,w.day-ad.day):0;
}
function listForRecovery11(w,t){
 if(controls42(w,t)||t.insolvent22||!t.roster.length)return;
 const b=t.board20,watch=t.watch11;
 const forecast=modWorldFinance.wagePlan10(w,t);
 const exposed=Math.max(0,52*forecast.weekly-forecast.capacity);
 const cash=t.cash-due20(w,t);
 const covered=cash<0&&modWorldFinance.bridgeLine44(w,t).backed;
 const gap=Math.max(0,(t.salaryDue22||0)+(t.playerDue11||0)-(covered?0:cash),watch?.shortfall||0,(watch?.deficit||0)*b.finance,
   exposed-Math.max(0,cash)*careerSupport21(w,t).room);
 if(!gap)return;
 if(!exposed&&!modWorldCoachFinance.arrears45(w,t)&&(cash>=0||covered)&&!(watch?.level>=3))return;
 const candidates=[];
 const start=modWorldMarket.deferred14(w,t.id)?164:w.day;
 const weeks=52*(1-portion11(w,start));
 for(const p of t.roster){
  if(!canRelease11(w,t,p)||p.joined17===w.year||modWorldMarket.activeSale42(w,t,p))continue;
  const decision=retention20(w,t,p);
  // Wages earned before the handover remain payable. A high asking
  // price with no response is poor evidence of a feasible rescue.
  const saving=wage(p)*weeks,ask=modWorldPrices.askingPrice(w,t,p);
  const silence=listingAge43(w,t,p)/(1+liveInterest42(w,t,p).length);
  const price=ask/(1+silence/(1+26*b.patience));
  const importance=noFieldRisk45(w,t,p)?0:Math.max(0,decision.contribution)+(decision.starter?b.ambition*5:0)+Math.max(0,potential12(w,t,p).estimate-overall(p))*b.youth*(p.age<24?.6:0);
  const benefit=Math.min(price,gap)+Math.min(saving,exposed)*(1+b.finance);
  candidates.push({p,price,saving,score:benefit/(1+importance*(1+b.risk))})
 }
 let wanted=gap;const proposed=new Set();
 for(const {p,price,saving} of candidates.sort((a,b)=>b.score-a.score)){
  if(wanted<=0)break;
  if(!combinedSale42(w,t,p,proposed))continue;
  proposed.add(p.id);
  advertise43(w,t,p);
  wanted-=price+Math.min(saving,exposed)
 }
}
function wageCover29(w,t,p){
 const d=retention20(w,t,p);
 return d.retain&&(d.starter||d.cover>0)&&d.pressure<=0&&netRoom44(w,t,0,.001)>0;
}
// Timing of a voluntary extension. The agent and licensing tests have
// already checked this exact package. Compare the cost of committing
// today with the exposure if the player is still unsigned in the summer.
// Staff, age and the other contracts are evidence, not vetoes.
function continuity42(w,t,p,d,offer){
 const b=t.board20,ability=overall(p);
 const salary=w.labour11?.[ability]||base17(p);
 const contract=offer.years-portion11(w);
 const effective=offer.weekly+offer.fee/(52*contract);
 const saving=Math.log(salary/effective);
 const headroom=netRoom44(w,t,offer.weekly-wage(p),offer.fee);
 const remaining=Math.max(0,headroom-(t.playerDue11||0)-(t.salaryDue22||0));
 const outlay=offer.fee+52*(offer.weekly-wage(p))*(1-portion11(w));
 const squeeze=Math.max(0,d.pressure)*(1+b.finance)+Math.asinh(outlay/Math.max(1,remaining));
 const service=(1+b.growth)*Math.tanh((potential12(w,t,p).estimate-ability)/10);
 const decline=contract/(1+Math.exp((31-p.age)/3))*(1-b.risk/2);
 const cover=Math.tanh(d.cover/3),gap=Math.tanh((d.successor||0)/5);
 const vacancy=Math.tanh(d.anticipated);
 const stake=d.starter?d.access+gap:cover+d.access;
 const job=stake*(1+b.ambition)+d.insight*vacancy;
 const freeSoon=Math.min(1,2*w.day/end16(w));
 const exposure=freeSoon+Math.log1p(liveInterest42(w,t,p).length);
 const urgency=exposure*Math.max(0,stake)*(.5+b.skill);
 // Compare the cost of covering this job against committing to the
 // incumbent. A cheaper player can be a sensible stopgap. The estimated
 // cost of recruitment is never added to the budget as sale proceeds.
 const price=modCorePlayers.value(p);
 const replacement=Math.max(0,stake)*price/(price+52*contract*effective);
 const protection=replacement*d.insight*(b.finance+b.growth);
 const value=job+urgency+service*b.youth+saving*(1+b.finance)+protection;
 const timing=modWorldFinance.payPressure44(w,t,p,offer.renew?offer:{...offer,renew:true});
 const wait=squeeze*(1+b.finance-b.risk/2)+decline+b.patience*(1-freeSoon)+(timing?.penalty??0);
 return {value,wait,margin:value-wait,timing}
}
function planWindow20(w){
 if(!w.globe20||w.finished)return;
 modWorldPrices.refresh28(w);
 const a=w.globe20.activity,closing=w.day===end16(w);
 for(const t of Object.values(w.teams)){
  if(w.day===0||w.day===164||closing){
   // A repayment or fulfilled promise after the last match must still
   // reach the player before the final conversation, on every desk.
   for(const p of t.roster)if(p.mood17&&!p.loan&&(!closing||p.mood17.departure42?.status==='open')&&!modWorldMarket.agreement14(w,p))reviewLevel41(w,t,p);
  }
  if(controls42(w,t)||t.insolvent22)continue;
  if(modWorldMarket.canBuy14(w,t.id)&&(w.day===0||w.day===164||recoverySale11(w,t)))listForRecovery11(w,t);
  if(closing){modWorldMarket.finalReview42(w,t);continue}
  // Review next summer's core while a full sale window is still ahead.
  // Never defer an actual expiring contract to make room for this review.
  const forward=w.day===164;
  // Review threatened jobs at opening, at the end of the first window
  // and before agents may commit elsewhere, even between normal visits.
  const checkpoint=w.day===0||w.day===26||w.day===Math.ceil(end16(w)/2)-1||w.day===end16(w)-1;
  const alert=(checkpoint||forward)&&(modWorldRecruitment.watchCover42(w,t)||
    modWorldRecruitment.entryGroup43(w,t,1).length<5);
  if(!forward&&!alert&&!modWorldRecruitment.attention14(w,t,'contract'))continue;
  const review=[];
  for(const p of t.roster){
   if(p.loan||p.contract!==1&&!(forward&&p.contract===2)||p.coverSlot!=null||['sale','leave','bid'].includes(p.mood17?.promise20?.kind)||w.preBids42?.some(x=>x.id===p.id)||modWorldMarket.agreement14(w,p)||modWorldMarket.activeSale42(w,t,p))continue;
   // A signing from this summer may have taken on a different job.
   // Do not immediately renegotiate the deal at the same desk.
   if(p.joined17===w.year&&(p.role42?.day===w.day||
    !p.starts&&!(p.seasonStats?.year===w.year&&p.seasonStats.minutes>0)&&!(alert&&w.day>0)))continue;
   // A failed search is not a permanent ban on keeping the player.
   // Promises, active offers and actual sales were excluded above.
   const advertised=p.available20===w.year;
   if(advertised){
    if(t.policy21||modWorldPrices.publicAsk42(w,t,p)!=null)continue;
    const age=listingAge43(w,t,p);
    const wait=Math.max(0,Math.min(end16(w)-w.day,26*t.board20.patience));
    const legacy=!p.recovery43&&w.day===end16(w)-1;
    if((p.review29!==w.year||recoverySale11(w,t))&&age<=wait&&!legacy)continue;
   }
   if(p.terms20?.extend&&p.mood17?.state!==3&&wageCover29(w,t,p))continue;
   const d=modWorldDeals.retention20(w,t,p);
   if(p.contract>1&&(!d.starter&&d.cover<=0||d.contribution<=0))continue;
   review.push({p,d,advertised});
  }
  // An inexpensive fringe renewal must not take first refusal simply
  // because it appeared first in the database. Refresh after each deal.
  review.sort((x,y)=>x.p.contract-y.p.contract||y.d.contribution-x.d.contribution||x.p.id.localeCompare(y.p.id));
  let changed=false;
  for(const item of review){
   const {p,advertised}=item;
   const d=changed?modWorldDeals.retention20(w,t,p):item.d,offer=d.retain||d.bridge?modWorldDeals.renewPlan20(w,t,p,d):null;
   const early=p.contract>1;
   const costOfWaiting=early?(1-d.insight)+t.board20.patience+d.pressure:0;
   if(offer&&offer.years>p.contract&&continuity42(w,t,p,d,offer).margin>costOfWaiting){
    changed=true;
    modWorldMarket.cashDay44(w,t,offer.fee);
    modWorldFinance.splitPastWages(w,t,wage(p),t,offer.weekly);
    t.cash-=offer.fee;modWorldFinance.flow(t,'fees',offer.fee);modWorldDeals.sign17(p,t,w,offer);
    a.early=(a.early||0)+1
   }else if(!advertised&&!offer&&(!early||p.mood17?.request==='Transfer')&&
     (!d.retain||recoverySale11(w,t)||d.pressure>0&&t.cash<due20(w,t)+52*wage(p)||
     forward&&d.contribution>0&&t.board20.finance>t.board20.patience)&&sellerOpen11(w,t,p)){
    advertise43(w,t,p);p.review29=w.year
   }
  }
 }
}

// A player and employer negotiate guaranteed work, ambition and freedom
// to move. The default amounts belong to this particular offer. They are
// independent of the displayed transfer estimate and are never repriced
// on a second review of an agreed package.
// A rival offer can change today's wage demand. Keep this employer's
// original package as the yardstick for the price of an exit. Otherwise
// even a losing outside bid would change two identical options.
function clauseReference42(p,q){
 const wageOffer=q?.weekly??wage(p);
 const fee=q?.fee??0;
 if(q?.comparisonWeekly42==null||q.comparisonFee42==null)return {wageOffer,fee};
 return {wageOffer:q.comparisonWeekly42,fee:q.comparisonFee42};
}
// The event records the new employer, including a sale initiated by a manager.
const acquisition45=kind=>['Transfervrij','Aankoop','Verkoop','Transfer','Concurrerend bod','Koopoptie'].includes(kind);
function clauseAmounts42(w,t,p,q,guaranteed=0,signing){
 const u=persona20(p),board=t.board20||{};
 const years=q?.years??Math.max(1,p.contract||1);
 const work=q?.access42??target17[q?.role??p.mood17?.role]??.5;
 const {wageOffer,fee}=clauseReference42(p,q);
 const annual=52*wageOffer;
 const commitment=annual*years+(signing??fee);
 const career=Math.log1p(Math.max(0,32-p.age));
 const continuity=work*((board.ambition??.5)+(board.negotiation??.5));
 const future=career*(board.youth??.5)*(.5+work);
 const freedom=u.ambition*(1+u.risk)/(1+u.security+u.loyal);
 // A sale soon after investing in a player can leave a sizeable part
 // of the actual purchase cost unrecovered. Do not invent a fee for
 // free signings, and do not charge a new employer for an old purchase.
 // On purchase count the whole firm bid (including delayed instalments).
 // The signing payment is already in commitment. No contingent extras,
 // inherited price or automatic right to recover the outlay.
 const last=q?.renew&&p.life20?.events?.findLast(x=>x[3]===t.id&&acquisition45(x[2]));
 const spent=q?.renew?(last?last[4]/(1+Math.max(0,w.year-last[0])):0):guaranteed;
 const cover=commitment*(1+continuity+future)+spent;
 const ordinary=cover*(1+(board.finance??.5)+u.loyal)/(1+freedom);
 // Relegation changes the club's incentive to release committed wages
 // and the player's willingness to play at a lower level.
 const burden=annual/(annual+Math.max(0,t.cash||0));
 const retained=cover*(1+work*(board.ambition??.5))/(1+u.ambition+burden+(board.finance??.5));
 return {buyout:Math.max(1,Math.round(ordinary)),dropPrice42:Math.max(1,Math.round(retained))};
}
// Before the player talks, the buyer can offer the seller a share of
// the benefit of promotion. Use the buyer's own payroll and policy,
// never a hidden salary, potential or valuation of the target.
function promotionOffer42(t,p){
 if(!t.division)return 0;
 const board=t.board20||{};
 const pros=t.roster.filter(x=>!x.young42&&x.coverSlot==null);
 const payroll=pros.reduce((a,x)=>a+wage(x)*(x.loan?.share??1),0);
 const ambition=(board.ambition??.5)+(board.risk??.5);
 const investment=(board.youth??.5)*Math.tanh((29-p.age)/7);
 return Math.max(1,Math.round(52*payroll/Math.max(1,pros.length)*ambition*(1+investment)/(1+(board.finance??.5))));
}
function options20(w,t,p,flags={},bases=modWorldPlayerDialogue.amounts(p),q,guaranteed=0){
 const x={appearance:0,promotion:0,adjust:!!flags.adjust,release:!!flags.release,extend:!!flags.extend,buyout:0,split:!!flags.split,
  extra:flags.extra===true?promotionOffer42(t,p):flags.extra||0};
 const buyout=flags.releasePrice28??(flags.buyout===true?null:flags.buyout);
 const draft=(flags.buyout&&buyout==null||x.release&&flags.dropPrice42==null)?clauseAmounts42(w,t,p,q,guaranteed,flags.sign28):null;
 if(flags.buyout)x.buyout=buyout??draft.buyout;
 if(x.release)x.dropPrice42=flags.dropPrice42??draft.dropPrice42;
 // Boolean flags are the original proposal. A number is the negotiated
 // amount in thousands and must survive the second check on transfer day.
 for(const [key,base] of Object.entries(bases)){
  if(flags[key])x[key]=flags[key]===true?base:flags[key];
 }
 if(t.division===0){x.promotion=0;x.extra=0}
 if(flags.sign28!=null)x.sign28=flags.sign28;
 if(x.buyout)x.releasePrice28=x.buyout;
 if(flags.step42!=null)x.step42=flags.step42;
 return x
}
function negotiate20(w,t,p,q,flags,guaranteed=0){
 if(!q||!flags)return q;
 const bases=modWorldPlayerDialogue.amounts(p);
 const money=n=>Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(n*1000);
 // A checked box requests a suggestion. The desk also reuses already
 // negotiated numeric options as input, with zero meaning not selected.
 if(flags.release!=null&&typeof flags.release!=='boolean'||
    flags.dropPrice42!=null&&(!flags.release||!money(flags.dropPrice42))||
    flags.releasePrice28!=null&&(!flags.buyout||!money(flags.releasePrice28))||
    typeof flags.buyout==='number'&&flags.releasePrice28!=null&&flags.buyout!==flags.releasePrice28||
    [flags.buyout,flags.extra].some(x=>x!=null&&typeof x!=='boolean'&&x!==0&&!money(x)))return null;
 const x=options20(w,t,p,flags,bases,q,guaranteed),u=persona20(p);
 const fee=flags.sign28??q.fee;
 if(flags.step42!=null&&(flags.step42!==true||!q.renew||p.loan||t.outside42||q.years<=p.contract))return null;
 if(x.step42&&q.stepReview42){
  // A promise is worth what this player believes the club will do.
  // Neither money nor the identity of a particular club guarantees trust.
  const {pressure,trust}=q.stepReview42;
  const credibility=trust/100;
  const benefit=credibility*(u.ambition+u.risk+u.patience+u.security*credibility);
  const delay=(q.years-p.contract)*(1-u.patience)*u.ambition;
  const doubt=1-credibility+Math.max(0,pressure-3)/3+delay;
  if(benefit>doubt)q={...q,reason:'',willing:true};
 }
 if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(fee*1000)||
    flags.buyout&&!money(x.buyout)||x.release&&!money(x.dropPrice42)||x.extra&&!money(x.extra))return null;
 for(const key of Object.keys(bases)){
  const amount=flags[key];
  if(amount!=null&&typeof amount!=='boolean'&&(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(amount*1000)))return null;
 }
 const quote=package42(t,p,{...q,options20:x,fee});
 const unilaterallyRetained=x.extend?(.04+.045*u.ambition)*(1-u.security*.45):0;
 // Compare affordability against actual guaranteed pay. A more expensive
 // relegation right adds nothing if a cheaper general exit already exists.
 const original=clauseReference42(p,q);
 const fixed=52*q.years*original.wageOffer+(flags.sign28??original.fee);
 const option=amount=>amount?fixed/(fixed+amount):0;
 const general=option(x.buyout),drop=option(x.dropPrice42);
 const mobility=.09*u.ambition*general+.032*u.risk*Math.max(0,drop-general);
 const divisionRisk=x.adjust?.12*(.5-.4*Math.tanh((q.stage42??0)/10))*u.security:0;
 const leverage=1+unilaterallyRetained+divisionRisk-mobility;
 const reference42=(q.reference42??q.weekly+q.fee/(52*q.years))*leverage;
 const certainty=quote.guarantee*(.88+.12*u.money);
 // Speculative rewards have diminishing utility and never replace all fixed pay.
 const offset=certainty+quote.bonus/(1+quote.bonus/Math.max(.001,q.weekly*(.12+.35*u.risk)));
 const weekly=euros17(Math.max(reference42-offset,q.weekly/(1+u.money+u.risk)));
 const minimum=euros17(Math.max((q.minimum+q.fee/(52*q.years))*leverage-offset,q.minimum/(1+u.money+u.risk)));
 return {...q,fee,options20:x,weekly:Math.max(minimum,weekly),minimum,reference42,
  ...(q.comparisonReference42!=null?{comparisonReference42:q.comparisonReference42*leverage}:{})};
}
function spread20(w,buyer,seller,p,bid,x){
 if(!seller||!x)return;
 const part=x.split?Math.floor(bid/2):0;
 if(part){
  post20(buyer,'term20',part);post20(seller,'term20',-part);
  w.globe20.bills.push({year:w.year+1,day:1,to:buyer.id,from:seller.id,amount:part,name:p.name})
 }
 if(x.extra)w.globe20.bills.push({year:w.year+1,day:1,to:buyer.id,from:seller.id,amount:x.extra,name:p.name,base:buyer.division,conditional:true})
}
function due20(w,t){return (w.globe20?.bills||[]).reduce((s,x)=>s+(x.to===t.id&&modWorldFinance.billDue29(w,x)?x.amount:0),0)}
function employer42(w,id){
 return w.teams[id]||modWorldAbroad.employer42(w,id)
}
function move20(w,p,from,to,fee,type,loan){
 const g=w.globe20;if(!g)return;
 const source=employer42(w,from),t=employer42(w,to),a=g.activity;
 modWorldPrices.moved28(w,p,source,t,fee,loan);
 log20(w,p,type,to,fee,from);
 const tx=[w.year,w.day,p.id,p.name,from,to,fee,type,overall(p)];
 (g.transfers??=[]).unshift(tx);
 if(!loan&&source&&fee){
  const price=modCorePlayers.value(p);a.fees=(a.fees||0)+fee;a.paidValue=(a.paidValue||0)+price;
  if(fee<price)a.discount=(a.discount||0)+1;
 }
 if(loan)a.loans++;else if(!source)a.free++;else a.paid++;
 if(!loan&&source){
  best20(w,'Duurste transfer',p,fee,t);
  if(p.icon20===from&&!source.outside42){source.support20=Math.max(2,source.support20-7);rival20(w,from,to,2)}
  if(p.icon20===to&&!t.outside42)t.support20=Math.min(98,t.support20+8);
  if(fee>=modCorePlayers.valueFrom(source.prestige)*1.6)rival20(w,from,to,1)
 }
 if(t&&(p.icon20===to||p.icon20===from||overall(p)>84||fee>9000))news20(w,'Transfers',p.name+(p.icon20===to?' keert terug bij ':' naar ')+t.name+' · '+(fee?modWorldMarket.cash(fee):loan?'zonder huursom':'transfervrij'),t.id,p.id)
}
// Club relationships live on the player, separately from shot physics and ratings.
// Historical coach links are small tuples [coach, trust, last year, club].
const relations21=(()=>{
 const own=(w,t)=>!w.unemployed20&&t.id===w.club&&t.boss20?.id==='me';
 const cap=n=>Math.round(bound20(n,0,100)),stamp=w=>w.year*180+Math.min(w.day,179);
 const label={bid:'Lopend bod accepteren',start:'Basisplaats',pay:'Salarisbespreking',minutes:'Meer minuten',role:'Grotere rol',extend:'Contract verlengen',loan:'Verhuur',sale:'Op de transferlijst',leave:'Vertrek',guide:'Begeleiding',recover:'Rustig terugkeren',promotion:'Promotie dit seizoen'};
 const issues={results29:'De resultaten vallen tegen. Hoe kunnen we hier onze ambities waarmaken?',drop29:'Na de degradatie twijfel ik over mijn toekomst. Wat is het plan?',missed29:'Die overstap ging niet door. Hoe zie jij mijn toekomst bij deze club?',training:'Kunnen we de uitkomst van mijn trainingsblok bespreken?',trust:'Ik twijfel of je me nog ziet zitten. Hoe staan we ervoor?',pressure:'Ik bleef in de knock-outduels onder mijn niveau. Kunnen we dat bespreken?',band:'Waarom ben ik geen aanvoerder meer?',minutes:'Ik wil vaker spelen. Waar sta ik?',role:'Mijn bijdrage is gegroeid. Past mijn rol daar nog bij?',extend:'Zullen we mijn contract bespreken?',loan:'Kan ik ergens anders minuten maken?',sale:'Ik wil met andere clubs kunnen praten.',leave:'Ik zoek een volgende stap.',guide:'Hoe kan ik de volgende stap zetten?',recover:'Wat is het plan voor mijn terugkeer?',group:'Een paar jongens willen weten waar ze aan toe zijn.',retire:'Is er volgend seizoen nog plek voor me?',bid:'Wat gaan we met dat bod doen?',happy:'Ik voel me thuis bij deze ploeg.',review:'Laten we op onze afspraak terugkomen.',pay:'Mijn salaris past volgens mij niet meer bij mijn bijdrage.',conflict:'Het loopt stroef met een ploeggenoot.'};
 const tones={support:'Ik sta achter jullie. Durf verantwoordelijkheid te nemen.',calm:'Blijf rustig. Laat elkaar vrijlopen en houd overzicht.',demand:'Ik wil meer initiatief zien van iedereen.',praise:'Dit is wat we samen kunnen. Houd dit vast.',critical:'We laten te veel liggen. Kijk ook naar je eigen aandeel.',honest:'We kennen onze grenzen. Denk per actie en help elkaar.'};
 function remember(w,t,p,code){
  const r=p.rel21;if(!r||!own(w,t))return;
  (r.notes??=[]).unshift([w.year,w.day,code]);r.notes.length=Math.min(20,r.notes.length);
 }
 function notice(w,t,p,msg,urgent=false){
  if(!own(w,t))return;
  modWorldMarket.note(w,p.name+' · '+msg);w.news[0].player17=p.id;if(urgent)w.alert16=true;
 }
 function archive(p,w){
  const r=p.rel21,l=p.life20;
  if(!r||!l)return;
  const old=(l.coach21||[]).filter(a=>a[0]!==r.boss);
  old.unshift([r.boss,Math.round(l.trust),w.year,r.club]);old.sort((a,b)=>Number(b[0]==='me')-Number(a[0]==='me'));
  l.coach21=old.slice(0,5);
 }
 function bond(t,p){
  const k=t.boss20?.id;
  if(!k)return 50;
  if(p.rel21?.boss===k)return p.life20?.trust??50;
  return p.life20?.coach21?.find(a=>a[0]===k)?.[1]??50;
 }
 function transferable42(a,t){
  return a?.hard&&a.club===t.id&&['sale','leave','promotion','bid','loan','extend'].includes(a.kind);
 }
 function ensure(w,t,p){
  const l=life20(p,t,w),boss=t.boss20?.id||t.id;
  let r=p.rel21;
  const pact=p.mood17?.promise20;
  // A loan temporarily removes the relation record. A binding promise
  // still belongs to the parent club if a different manager is waiting.
  if(pact?.coach&&pact.coach!==boss&&transferable42(pact,t)){
   pact.signatory42??=pact.coach;pact.coach=boss;
  }
  if(!r||r.club!==t.id||r.boss!==boss){
   if(r){
    archive(p,w);
    l.trust=cap(50+.82*(bond(t,p)-50));
    if(p.mood17?.promise20?.coach&&p.mood17.promise20.coach!==boss){
     remember(w,t,p,'Afspraak vervallen na trainerswissel · '+label[p.mood17.promise20.kind]);delete p.mood17.promise20;
    }
    if(p.mood17)delete p.mood17.plan14;
   }
   if(!r&&l.coach21?.some(a=>a[0]===boss))l.trust=cap(50+.82*(bond(t,p)-50));
   if(!r||r.club!==t.id){
    const fresh=p.joined17===w.year||!!p.loan,local=p.nat===modDataNations.LEAGUE[t.country];
    r=p.rel21={club:t.id,boss,feel:56,settled:fresh?cap(36+41*trait17(p,'taal')+(local?18:0)):82,link:0,met:0};
   }else{
    r.boss=boss;delete r.minutes34;delete r.later34;delete r.facts24;delete r.positive14;delete r.ask;delete r.spoke;delete r.review;delete r.due;
   }
  }
  return r;
 }
 function leadership(p){
  return .68*trait17(p,'leiden')+.20*persona20(p).pro+.12*experience24(p)/(experience24(p)+40);
 }
  // Included in relations21 by the bundler. This layer only observes match results.
 const rankFields=['','captain21','vice14','third14'];
 const rankNames=['','Aanvoerder','Viceaanvoerder','Derde aanvoerder'];
 const clamps=val=>bound20(val,-1,1);
 function influence(t,p){
  const m=p.mood17,r=p.rel21;
  const esteem=t.roster.reduce((s,x)=>s+Number(x.rel21?.mate===p.id||x.rel21?.mentor===p.id),0);
  const tenured=Math.min(1,(r?.met||0)/45);
  return cap(55*leadership(p)+13*tenured+12*Math.min(1,esteem/3)+
   10*(m?.recent.length?rate17(p):target17[m?.role]||0)+6*(m?.role||0)/7+4*(p.id===t.captain21));
 }
 function naturalLeader(t,players){
  let best=null,high=-Infinity;
  for(const p of players){
   const value=influence(t,p)+8*leadership(p)-4*(p.mood17?.state||0);
   if(value>high){best=p;high=value}
  }
  return best;
 }
 function captain(t,players=t.roster){
  // If the captain slot is empty, the club chooses a senior player first.
  // An absent appointed leader is always replaced in the agreed order.
  const first=t.roster.find(p=>p.id===t.captain21)||
    naturalLeader(t,t.roster.filter(p=>p.id!==t.vice14&&p.id!==t.third14));
  for(const id of [first?.id,t.vice14,t.third14]){
   const active=players.find(p=>p.id===id);if(active)return active;
  }
  return naturalLeader(t,players);
 }
 function appoint(w,t,p,rank){
  if(!t.roster.includes(p)||!Number.isInteger(rank)||rank<0||rank>3)return false;
  const former=captain(t),old=rankFields.findIndex(k=>k&&t[k]===p.id),key=rankFields[rank];
  if(old===rank||(!rank&&old<1))return false;
  if(old>0){
   if(rank&&t[key])t[rankFields[old]]=t[key];
   else delete t[rankFields[old]];
  }
  if(rank)t[key]=p.id;
  const next=captain(t);
  if(former&&former!==next){
   const q=persona20(former),r=ensure(w,t,former);
   const loss=(q.fight+q.ambition)*(1-q.resilience*.65)*(1+(former.age>=28?.4:0));
   r.feel=cap(r.feel-6*loss);
   if(loss>.85){
    former.life20.trust=cap(former.life20.trust-4*loss);
    request(w,t,former,'band');
   }
   remember(w,t,former,'Aanvoerdersband overgedragen');
  }
  ensure(w,t,p);remember(w,t,p,rankNames[rank]||'Plaats in volgorde vrijgegeven');
  return true;
 }
 function plan(w,t,p,role){
  if(!t.roster.includes(p)||!p.mood17||role!==null&&(!Number.isInteger(role)||!roles17[role]))return false;
  ensure(w,t,p);
  if(role===null)delete p.mood17.plan14;else p.mood17.plan14=role;
  return true;
 }
 const windows14={role:35,extend:35,sale:15,leave:100,loan:100,pay:21};
 function elapsed14(w,a){
  return a.season===w.year&&a.day14!=null?w.day-a.day14:stamp(w)-a.start;
 }
 function daysLeft(w,a){
  return Math.max(0,Math.min(end16(w)-w.day,(windows14[a.kind]||0)+(a.extra14||0)-elapsed14(w,a)));
 }
 function reviewCause(w,t,p,a){
  if(!a?.kind||a.revised14||a.season==null||['bid','recover','promotion'].includes(a.kind))return '';
  if(p.injuredUntil>w.day&&p.injuredUntil!==(a.injury14||0))return 'Blessure';
  if(a.interrupted14)return 'Uitval tijdens een duel';
  if(a.count14!=null&&a.count14!==t.roster.length)return 'Gewijzigde selectie';
  if(a.cash14!=null&&a.cash14>=0&&t.cash<0)return 'Kastekort';
  return '';
 }
 function commitment(w,t,p){
  const a=p.mood17?.promise20;if(!a)return {goal:'',deadline:'',progress:'',canReview:false};
  const goal=label[a.kind]||'Meer speeltijd';
  if(a.kind==='promotion')return {goal,dueDay:end16(w),deadline:'Na de licentiebeslissing',progress:'Volgend seizoen een divisie hoger spelen',canReview:false};
  const deadline=a.kind==='bid'?'Uiterlijk dag '+a.until14:a.left!=null?'Nog '+a.left+' beschikbare duel'+(a.left===1?'':'s'):'Nog '+daysLeft(w,a)+' dagen';
  const progress=({minutes:minuteText21(a.total,a.goal)+' van '+a.goal+' minuten',start:'Eenmaal in de basis',recover:'Maximaal 45 min bij terugkeer',
   guide:a.total+' van 2 duels begeleid of een trainingsblok',role:'Boven '+roles17[a.role],pay:'Loon bespreken, geen verhoging beloofd',
   bid:'Bod van '+(w.teams[a.buyer14]?.name||'de koper')+' aanvaarden',sale:'Plaats op de transferlijst',leave:'Definitieve overgang',loan:'Een huurclub vinden',extend:'Contract tekenen'})[a.kind]||'';
  const dueDay=a.kind==='bid'?a.until14:windows14[a.kind]&&Number.isFinite(a.start)?w.day+daysLeft(w,a):null;
  return {goal,dueDay,progress:progress+(a.interrupted14?' · onderbroken duel buiten beoordeling':''),deadline,canReview:!!reviewCause(w,t,p,a)};
 }
 // Compare against a nearby peer rather than the club-wide average salary.
 // These factors describe the player's own view; they never change a rating.
 function factors(t,p){
  const m=p.mood17,r=p.rel21||{},l=p.life20||{},q=persona20(p);
  const out=[],add=(v,lo,hi)=>{if(Number.isFinite(v)&&Math.abs(v)>.25)out.push([v,v<0?lo:hi])};
  if(!m)return out;
  const rate=m.recent.length?rate17(p):target17[m.role];
  const startRate=(m.chances14||0)>0?m.starts14/m.chances14:rate;
  const expectation=target17[m.role];
  add((rate-expectation)*(16+18*q.minutes)*Math.min(1,m.recent.length/4),'Speelt minder dan afgesproken','Krijgt ruim speeltijd');
  add((startRate-expectation)*6*q.fight*Math.min(1,(m.chances14||0)/4),'Weinig basisplaatsen','Regelmatig in de basis');
  add(((m.previous14??rate)-rate)*-6*q.minutes,'Minder minuten dan vorig seizoen','Meer minuten dan vorig seizoen');
  add((bond(t,p)-50)*.24,'Vertrouwen in trainer gedaald','Vertrouwen in trainer');
  add(((r.settled??70)-70)*.13,'Moet nog wennen','Voelt zich thuis');
  add(r.mate?2.5:0,'','Goede band met ploeggenoot');
  add(r.rival?-4-q.fight*3:0,'Spanning met ploeggenoot','');
  add(m.raise?-4:0,'Wil grotere rol','');
  add((r.link||0)*.35,'Afstand tot de club','Clubbinding');
  add(((r.feel??56)-56)*.15,'Recente teleurstelling','Goed teamgevoel');
  add((l.form||0)*q.pro,'Zoekt zijn vorm','Tevreden over eigen spel');
  add(r.group14||0,'Onvrede over behandeling ploeggenoot','Waardeert nagekomen afspraken');
  add(r.review&&!r.review.routine?(r.review.kept?3:-5):0,'Afspraak niet gehaald','Afspraak nagekomen');
  if(t.playerDue11>0)add(-(q.security+q.money)*4,'Achterstallig spelersloon','');
  add((r.interest14||0),'Transferverzoek afgewezen','Voelt zich gewild');
  add((r.ambition14||0)*q.ambition,'Sportieve vooruitzichten','Sportieve vooruitzichten');
  if(p.age<25)add(q.ambition*((t.facilities?.training||0)/3+Number(!!r.mentor)+rate-.85),'Mist ontwikkelkansen','Ruimte om te groeien');
  if(!p.loan&&p.contract===1)add(-q.security*3,'Aflopend contract','');
  const ow=wage(p),rating=overall(p);
  let group=0,count=0;
  for(const x of t.roster)if(x!==p&&Math.abs(overall(x)-rating)<=3&&x.week17>0){group+=wage(x);count++}
  if(count&&ow>0)add(q.money*8*clamps(Math.log(ow*count/group)),'Loon onder dat van concurrenten','Gunstig loon in de groep');
  return out;
 }
 function satisfaction(t,p){
  if(!p.mood17)return 50;
  return cap(64+factors(t,p).reduce((s,a)=>s+a[0],0)-5*p.mood17.state);
 }
 function summary(w,t,p){
  const m=p.mood17||{},r=p.rel21||{},n=m.recent?.length||0;
  const share=n?rate17(p):null,actual=share==null?'Nog geen duels':share===0?'Niet ingezet':share<.15?'Back-up':share<.3?'Reserve':share<.5?'Rotatiespeler':share<.7?'Regelmatige basis':share<.85?'Vaste basis':'Vaste waarde';
  const score=satisfaction(t,p),weight=influence(t,p),status=weight>=72?'Boegbeeld':weight>=55?'Invloedrijk':weight>=38?'Groepslid':'Weinig invloed';
  const reasons=factors(t,p);
  if(m.state)reasons.push([-5*m.state,m.sport41?'Wil hogerop spelen':states17[m.state]]);
  const labels=reasons.filter(([v])=>Math.abs(v)>=1).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).map(([v,name])=>(v<0?'− ':'+ ')+name);
  if(!labels.length)labels.push('Geen uitgesproken signalen');
  const designated=rankFields.findIndex(k=>k&&t[k]===p.id);
  const rank=designated>0?designated:captain(t)===p?1:0;
  return {contract:roles17[m.role]||'Geen afspraak',plan:roles17[m.plan14??modWorldRecruitment.minutes42(w,t,p).role],actual,standing:status,influence:weight,
   score,reasons:labels,trend:score-(r.before14??score),captain:rankNames[rank],rank,...commitment(w,t,p)};
 }
 // One player's experience changes how those who know him receive subsequent
 // assurances. No effect on match physics or player attributes.
 function confidenceEvent(w,t,p,kept,weight){
  const visibility=influence(t,p)/100;
  for(const peer of t.roster)if(peer!==p&&peer.rel21&&peer.life20){
   const r=peer.rel21,q=persona20(peer);
   const connection=Number(r.mate===p.id||r.mentor===p.id);
   const change=(kept?1:-2.7)*weight*(visibility+connection)*(.3+q.loyal*.7);
   r.group14=+bound20((r.group14||0)+change,-10,5).toFixed(2);
  }
  const boss=t.boss20;
  if(boss)boss.words14=+bound20((boss.words14||0)*.9+weight*(kept?1:-1),-10,10).toFixed(2);
 }
 function bid29(w,t,p,buyer=null,except=null){
  if(!controls42(w,t))return;
  const match=o=>o&&o.owner===t.id&&o.id===p.id&&o.until>=w.day&&(!buyer||o.buyer===buyer)&&o.buyer!==except;
  return modWorldIncoming.both42(w).find(match);
 }
 function refresh14(w,t,p,r){
  const prev=w.history?.[0]?.clubs?.[t.id];
  const move=prev&&Number.isFinite(prev.next)&&(p.joined17??0)<w.year?Math.sign(prev.division-prev.next):0;
  const continental=w.entries?.some(g=>g.includes(t.id));
  const recent=p.mood17?.year===w.year?p.mood17.eligible||0:0;
  r.ambition14=(continental?2:0)+4*move*Math.max(0,1-recent/10);
  if(r.group14)r.group14*=.84;
  if(bid29(w,t,p))r.interest14=r.interest14<0?r.interest14:2;
  else if(r.interest14)r.interest14*=.8;
  for(const key of ['mate','mentor','rival'])if(r[key]&&!t.roster.some(x=>x.id===r[key])){
   if(key==='mate')r.feel=cap(r.feel-4*persona20(p).loyal);
   delete r[key];
  }
 }
 function bidResult(w,o,state){
  const t=w.teams[o.owner],p=t?.roster.find(x=>x.id===o.id);
  if(!p?.mood17||!p.rel21||!o.buyer)return;
  const r=p.rel21,a=p.mood17.promise20,q=persona20(p);
  if(r.ask==='bid'&&!bid29(w,t,p,null,o.buyer))delete r.ask;
  if(state==='Ingetrokken'){
   if(a?.kind==='bid'&&a.buyer14===o.buyer){
    remember(w,t,p,'Het bod is niet langer uitvoerbaar. Afspraak vervallen.');
    delete p.mood17.promise20;
   }
   return;
  }
  const accepted=state==='Afgerond'||state==='Vastgelegd';
  if(!accepted){
   const upgrade=((w.teams[o.buyer]?.prestige??t.prestige)-t.prestige)/10;
   const interest=clamps(upgrade*q.ambition+.4*p.mood17.state-q.loyal);
   r.interest14=Math.min(0,-interest*6);
  }
  if(a?.kind==='bid'&&a.buyer14===o.buyer&&a.coach===t.boss20?.id){
   verdict(w,t,p,accepted,accepted?'Bod aanvaard':state==='Verlopen'?'Bod verlopen':'Bod afgewezen of verloren na tegenvoorstel');
  }
 }
 // A signed deferred purchase is a commitment, not a second registration.
 // The player can still be selected and paid under the present contract.
 function forwardBlocks14(w,p,kind){
  return !!((w.forward14?.length||w.summer42?.length)&&(career29(kind)||['bid','sale','leave','loan','role','extend','promotion'].includes(kind))&&modWorldMarket.agreement14(w,p));
 }
 function forwardPromise14(w,t,p){
  const d=modWorldMarket.agreement14(w,p);
  if(!d||d.from!==t.id||!t.roster.includes(p)||!p.mood17)return false;
  const r=ensure(w,t,p),m=p.mood17,a=m.promise20;
  keptStep42(w,t,employer42(w,d.to),p);
  const buyer=employer42(w,d.to)?.name||'de nieuwe club';
  const why='Getekend bij '+buyer+(d.summer42?' · vanaf volgend seizoen':' · aansluiting op '+modWorldCareer.dateLabel(w,d.start));
  if(career29(r.ask)||['sale','leave','loan','role','extend','bid'].includes(r.ask))delete r.ask;
  // Do not change any agreed wage, role, minutes or training plan. A
  // request to leave can be resolved without imposing a mood correction.
  resolveDeparture42(w,t,p,why);
  if(m.request==='Transfer'||m.request==='Verhuur')delete m.request;
  if(r.interest14<0)delete r.interest14;
  if(!a?.kind||a.coach!==t.boss20?.id)return false;
  if(['sale','leave'].includes(a.kind)||a.kind==='bid'&&a.buyer14===d.to){
   verdict(w,t,p,true,why);return true;
  }
  if(['loan','role','extend','bid','promotion'].includes(a.kind)){
   // Both parties agreed to a different solution. A purchase never
   // counts as a successful loan or extension, nor as a broken one.
   const message=label[a.kind]+' vervalt na gezamenlijk akkoord · '+why;
   remember(w,t,p,message);notice(w,t,p,message);
   delete m.promise20;return true;
  }
  return false;
 }

 function mentor(t,p){
  if(p.age>24)return null;
  let best=null,score=.56;
  for(const a of t.roster)if(a.age>=27&&a.age>=p.age+6&&a.mood17?.state<2&&a.id!==p.rel21?.rival&&persona20(a).pro>.51){
   const value=leadership(a)+(a.nat===p.nat?.06:0)+(a.profile===p.profile?.08:0);
   if(value>score){best=a;score=value}
  }
  return best;
 }
 function verdict(w,t,p,kept,reason){
  const r=ensure(w,t,p),m=p.mood17,a=m.promise20;
  if(!a?.kind)return;
  const q=persona20(p),topic=['start','minutes'].includes(a.kind)?'minutes':a.kind;
  const evidence=topic==='recover'?String(p.life20.inj||0)+'/'+(a.injury14||0):String(w.year);
  const routine=kept&&r.kept24?.[topic]===evidence&&!a.request24;
  if(kept)(r.kept24??={})[topic]=evidence;
  const weight=routine?0:a.hard?1:.4;
  // Discussing a missed promotion cannot itself restore credibility.
  if(a.kind==='promotion'){
   if(kept){delete r.failedPromotion41;delete m.failedPromotion42}
   else{
    const old=m.failedPromotion42||r.failedPromotion41;
    m.failedPromotion42=r.failedPromotion41={year:w.year,weight:weight+(old?old.weight/(1+w.year-old.year):0)};
   }
  }
  if(weight)p.life20.trust=cap(p.life20.trust+weight*(kept?6+4*q.loyal:-8-12*(1-q.patience)));
  if(weight)r.feel=cap(r.feel+(kept?7:-11)*weight);
  r.link=bound20(r.link+(kept?3:-5)*weight,-18,18);
  if(kept){
   if(!routine&&(a.kind==='minutes'||a.kind==='role'&&rate17(p)>=target17[m.role])){
    m.run=Math.max(0,m.run-5);m.state=Math.max(0,m.state-2);if(m.state<2&&!m.departure42)delete m.request;
   }
  }else if(a.hard){
   m.run=Math.min(12,m.run+2);
   if(m.state>=2&&q.patience<.4&&p.life20.trust<38&&!modWorldMarket.agreement14(w,p)){m.state=3;m.request=prefersLoan29(p)?'Verhuur':'Transfer'}
   else if(m.state<2)m.state++;
  }
  const msg=(a.hard?'Afspraak':'Intentie')+(kept?' nagekomen':' niet gelukt')+' · '+label[a.kind]+' · '+reason;
  if(weight){confidenceEvent(w,t,p,kept,weight);hall32.contact(w,t,p,(kept?5:-7)*weight,msg)}
  if(controls42(w,t)&&['bid','leave','loan'].includes(a.kind)&&kept)log20(w,p,'Afspraak nagekomen',t.id,0,label[a.kind]);
  remember(w,t,p,msg);delete m.promise20;
  if(!kept&&a.hard&&['leave','sale','bid','promotion'].includes(a.kind)){
   const cause='Gemiste afspraak · '+label[a.kind];
   const d=departure42(w,t,p,cause,a.kind==='promotion');
   if(d){
    // A missed commitment can aggravate an existing request. The old
    // reason and review date cannot make this new objection disappear.
    if(d.cause!==cause){
     log20(w,p,'Afspraak gemist',t.id,0,cause);
     d.cause=cause;d.review=w.year;d.reviewDay=Math.min(end16(w),w.day+35);
     d.eligible=m.eligible;d.division=t.division;d.share=rate17(p);
    }
    d.status='open';d.last=reason;d.noRenew=true;m.request=d.request='Transfer';
   }
  }
  r.review={kind:a.kind,kept,routine,reason,from:a.start,season:a.season,end:stamp(w),hard:a.hard};
  if(a.coach){
   Object.assign(r.review,{coach:a.signatory42||a.coach,by42:a.by42,club:t.id,goal:a.goal,day:w.day,year:w.year,startDay34:a.day14});
   (p.life20.pacts34??=[]).unshift({...r.review});
   p.life20.pacts34.length=Math.min(12,p.life20.pacts34.length);
  }
  if(!kept)r.ask='review';
  notice(w,t,p,msg,!kept&&a.hard);
 }
 function can(w,t,p,kind){
  if(w.finished||!p.mood17||p.mood17.promise20||!Object.hasOwn(label,kind)||forwardBlocks14(w,p,kind))return false;
  const i=t.roster.indexOf(p);
  if(i<0)return false;
  switch(kind){
   case 'promotion':return !p.loan&&t.division>0&&!t.pending22&&w.fixtures.some(f=>!f.sc&&[f.h,f.a].includes(t.id)&&['league','playoff','wait'].includes(f.type));
   case 'start':return !w.finished;
   case 'pay':return !w.finished&&!p.loan&&!(p.rel21?.paidTalk14===w.year&&p.rel21?.talkWage14===wage(p));
   case 'bid':{
    const o=bid29(w,t,p);
    if(!own(w,t)||!o)return false;
    const desk=o===w.incoming?w:{...w,incoming:o,inbox28:modWorldIncoming.all28(w).filter(x=>x!==o)};
    return !!modWorldMarket.saleQuote(desk,p.id,0);
   }
   case 'minutes':return rate17(p)<.98;
   case 'guide':return !!mentor(t,p)||!!(p.rel21?.mentor&&t.roster.some(a=>a.id===p.rel21.mentor&&a.mood17?.state<2))||
    modWorldTraining.guidance42(w,t,p);
   case 'recover':return p.injuredUntil>w.day||p.fit<75;
   case 'role':return p.mood17.role<7&&!p.loan&&p.contract<4&&!w.finished;
   case 'extend':return !p.loan&&p.contract<4&&!w.finished;
   case 'loan':return p.contract>=1&&(rank17(t,p)>5||p.mood17?.request==='Verhuur'||recoverySale11(w,t))&&
    sellerOpen11(w,t,p)&&modWorldLoans.loanCalendar42(w,t,p,windows14.loan);
   case 'sale':return !w.saleListings?.[p.id]&&p.available20!==w.year&&sellerOpen11(w,t,p)&&!w.finished;
   case 'leave':return sellerOpen11(w,t,p)&&!w.finished;
  }return false;
 }
 function pact(w,t,p,kind,hard=true,agreedMinutes=null){
  if(!can(w,t,p,kind))return false;
  // A hired coach can discuss tactics and workload. Only the employer
  // can promise a new role under contract, a transfer or a financial change.
  if(t.id===w.owner21?.active&&!own(w,t)&&['sale','leave','bid','promotion','loan','extend','pay','role'].includes(kind))return false;
  const r=ensure(w,t,p),m=p.mood17;
  if(agreedMinutes!=null&&(kind!=='minutes'||minutesPlan(w,t,p)?.goal!==agreedMinutes||!Number.isInteger(agreedMinutes)||agreedMinutes<1||agreedMinutes>270))return false;
  delete r.minutes34;delete r.later34;
  const a=m.promise20={kind,hard,coach:r.boss,by42:t.boss20?.name||t.name,club:t.id,start:stamp(w),season:w.year};
  if(r.ask===kind||kind==='start'&&r.ask==='minutes')a.request24=true;
  Object.assign(a,{count14:t.roster.length,injury14:p.injuredUntil||0,cash14:t.cash,day14:w.day});
  if(kind==='start'){a.left=3;a.total=0;a.goal=1}
  else if(kind==='promotion')reviewLevel41(w,t,p);
  else if(kind==='minutes'||kind==='recover'){
   a.left=kind==='minutes'?3:1;a.total=0;a.goal=kind==='minutes'?agreedMinutes??Math.ceil(Math.min(1,Math.max(rate17(p)+.12,target17[m.role]*.9,.25))*270):45;
  }else if(kind==='guide'){a.left=3;a.total=0}
  else if(kind==='role')a.role=m.role;
  else if(kind==='bid'){const o=bid29(w,t,p);a.buyer14=o.buyer;a.until14=o.until}
  if(!controls42(w,t)&&['sale','leave'].includes(kind))p.available20=w.year;
  const terms=commitment(w,t,p);
  remember(w,t,p,(hard?'Beloofd':'Voornemen')+' · '+label[kind]+' · '+terms.progress+' · '+terms.deadline);
  return true;
 }
 function check(w,t,p,ev,arg,details){
  const m=p.mood17,a=m?.promise20;
  if(a?.coach!==t.boss20?.id&&transferable42(a,t))ensure(w,t,p);
  if(ev==='extension'){
   if(p.rel21?.ask==='extend')delete p.rel21.ask;
   if(a?.kind==='extend'&&a.coach===t.boss20?.id)verdict(w,t,p,true,'Cluboptie gelicht');
   return;
  }
  if((ev==='salary'||ev==='contract'&&a?.kind==='pay')&&p.rel21){p.rel21.paidTalk14=w.year;p.rel21.talkWage14=wage(p)}
  if(ev==='contract'&&['role','extend','pay'].includes(p.rel21?.ask))delete p.rel21.ask;
  if(!a?.kind)return;
  if(a.coach!==t.boss20?.id&&ev!=='move')return;
  const k=a.kind,age=elapsed14(w,a);
  const finish=(ok,why)=>verdict(w,t,p,ok,why);
  if(ev==='move'){
   if(arg&&transferable42(a,t)&&k!=='loan')return;
   const ok=arg?k==='loan':['sale','leave'].includes(k);
   if(ok)finish(true,arg?'Uitgeleend':'Overgestapt');
   else {remember(w,t,p,'Afspraak vervallen na overstap');delete m.promise20}
   return;
  }
  if(k==='promotion'){
   if(ev==='division')finish(!!arg,arg?'Promotie bevestigd':'Geen promotie dit seizoen');
   return;
  }
  if(k==='pay'&&['salary','contract'].includes(ev))return finish(true,'Weekloon besproken');
  if(ev==='contract'&&['role','extend'].includes(k)&&(!a.role&&k==='extend'||m.role>a.role))return finish(true,k==='extend'?'Bijgetekend':roles17[m.role]);
  if(k==='sale'&&(w.saleListings?.[p.id]?.owner===t.id||p.available20===w.year))return finish(true,'Beschikbaar voor biedingen');
  if(k==='guide'&&ev==='training')return finish(true,'Trainingsblok afgerond');
  if(ev==='match'&&['guide','minutes','recover','start'].includes(k)){
   const minutes=details?.minutes??arg*90;
   if(k==='start'&&details?.started)return finish(true,'In de basis gestart');
   if(k==='recover')return finish(minutes<=45,minuteText21(minutes,45)+' minuten gespeeld');
   // A forced medical departure cannot consume a promised opportunity.
   if(details?.injured){a.interrupted14=true;return}
   a.left--;
   if(k==='start'){if(!a.left)return finish(false,'Geen basisplaats in de beschikbare duels');return}
   a.total=addMinutes21(a.total,k==='guide'?Number(!!p.rel21?.mentor&&p.rel21.absent!==stamp(w)):minutes);
   if(!a.left){
    if(k==='guide'){if(w.training?.id===p.id&&w.training?.club===t.id||t.course12?.id===p.id){a.left=1;return}return finish(a.total>=2,a.total+' duels met begeleiding')}
    return finish(a.total>=a.goal,minuteText21(a.total,a.goal)+' van '+a.goal+' min');
   }
  }
  if(ev==='review'){
   if(['guide','recover','minutes','start'].includes(k))return;
   if(k==='bid'){
    if(a.until14<w.day||w.finished)return finish(false,'De termijn voor het afgesproken bod is verstreken');
    if(!bid29(w,t,p,a.buyer14)){
     remember(w,t,p,'Het bod is niet langer uitvoerbaar. Afspraak vervallen.');delete m.promise20;
    }
    return;
   }
   if(w.finished||age>(windows14[k]??100)+(a.extra14||0))return finish(false,'De afgesproken termijn verstreek');
   if(own(w,t)&&daysLeft(w,a)===0&&a.alert14!==stamp(w)){
    a.alert14=stamp(w);notice(w,t,p,'Laatste dag om je afspraak na te komen · '+label[k],true);
   }
  }
 }
 function update(w,t,p,fraction,details){
  const r=ensure(w,t,p),m=p.mood17,q=persona20(p);
  m.seen21=stamp(w);r.met++;r.settled=cap(r.settled+(.6+q.adapt*3+(r.mate?1:0))*(1-r.settled/115));
  if(r.due&&stamp(w)>r.due)delete r.due;
  if(r.mentor){
   const a=t.roster.find(x=>x.id===r.mentor);
   if(!a||a.mood17?.state>=2)delete r.mentor;
   else if(a.injuredUntil>w.day){r.absent=stamp(w)}
   else {r.learning=Math.min(16,(r.learning||0)+1);r.settled=cap(r.settled+2)}
  }
  if((r.ask==='minutes'||r.ask==='loan'||r.ask==='sale')&&m.state===0&&!m.request)delete r.ask;
  if(r.ask==='bid'&&!bid29(w,t,p))delete r.ask;
  if(r.ask==='recover'&&p.fit>=85)delete r.ask;
  if(r.ask==='role'&&!m.raise)delete r.ask;
  check(w,t,p,'match',fraction,details);
 }
 function request(w,t,p,key){
  const r=ensure(w,t,p),m=p.mood17;
  if(!key||!issues[key]||forwardBlocks14(w,p,key)||r.ask||m.promise20||r.spoke!=null&&stamp(w)-r.spoke<21)return;
  if(r.lastKey===key&&r.lastYear===w.year)return;
  r.ask=key;r.lastKey=key;r.lastYear=w.year;
  if(own(w,t)&&!['happy','guide'].includes(key)&&!w.news.slice(0,6).some(n=>n.year===w.year&&n.day===w.day&&n.player17===p.id))notice(w,t,p,issues[key],key==='sale'||key==='leave');
 }
 const career29=key=>key==='results29'||key==='drop29'||key==='missed29';
 function outlook29(w,t,p){
  if(p.loan||modWorldMarket.agreement14(w,p))return;
  const r=p.rel21,q=persona20(p),rec=t.boss20?.record22?.at(-1);
  const demands=q.ambition+.3*q.fight-.55*q.loyal-.25*q.patience+(50-bond(t,p))/100;
  const previous=w.history?.[0]?.clubs?.[t.id];
  const drop=previous&&previous.next>previous.division&&(p.joined17??0)<w.year;
  const played=p.mood17?.year===w.year?p.mood17.eligible||0:0;
  if((r.interest14||0)<0&&demands-r.interest14/8>1)return 'missed29';
  if(drop&&demands+q.ambition/(1+played*.35)>1)return 'drop29';
  if(!rec||rec.club!==t.id||rec.year!==w.year||rec.w>=rec.l)return;
  const games=rec.w+rec.d+rec.l;
  const expected=Math.tanh((rec.base-rec.opposition)/(games*14));
  const shortfall=(rec.l-rec.w+games*expected)/(games+6);
  if(shortfall>0&&demands*shortfall>q.patience*.35+.23)return 'results29';
 }
 function priority(w,t,p,capId,problems){
  const m=p.mood17,r=p.rel21,q=persona20(p),l=p.life20;
  if(bid29(w,t,p))return 'bid';
  if(r.rival&&q.fight>.64)return 'conflict';
  if(p.id===capId&&problems>=2&&leadership(p)>.6)return 'group';
  if(m.state>=3||m.request)return m.request==='Verhuur'?'loan':'sale';
  if(p.injuredUntil>w.day+6&&q.security>.56)return 'recover';
  if(m.state>=1&&m.run>1+q.patience*3&&q.minutes+.35*q.ambition>.48)return m.state>=2&&prefersLoan29(p)?'loan':'minutes';
  if(m.raise)return 'role';
  if(m.recent.length>=6&&rate17(p)>.66&&q.money>.67&&wage(p)<wageAsk11(w,p)*.88)return 'pay';
  if(p.age>=35&&m.eligible>=5&&q.security>.62)return 'retire';
  if(p.contract===1&&w.day>110&&q.security>.56&&!p.loan)return 'extend';
  const ambition=outlook29(w,t,p);
  if(ambition)return ambition;
  if(w.day>100&&q.ambition>.86&&overall(p)>t.prestige+5&&q.loyal<.48)return 'leave';
  const block=l.block24;
  if(block?.club===t.id&&block.year===w.year&&block.day>=w.day-21&&block.trained&&block.after===block.before&&q.ambition>q.patience&&r.facts24?.training!==block.year+'/'+block.day)return 'training';
  if(l.trust<35&&q.security>q.risk)return 'trust';
  if(l.last21?.ko&&l.last21.year===w.year&&l.last21.day===w.day&&evidence24(p).diff<-.35&&q.pro>.5)return 'pressure';
  if(p.age<=21&&!r.mentor&&r.met>=5&&q.pro>.68&&l.form<.35)return 'guide';
  if(r.met>=7&&l.form>=1&&q.loyal>.72&&satisfaction(t,p)>73)return 'happy';
 }
 function after(w,f,played){
  if(!w.globe20||f.type==='intl')return;
  for(const [side,id] of [f.h,f.a].entries()){
   const t=w.teams[id];if(!t?.boss20)continue;
   const diff=f.sc[side]-f.sc[1-side],capId=captain(t)?.id;
   // An acting captain never displaces a recovering appointee. Reassess
   // leadership on a coaching change, departure or a visible loss of trust.
   if(!own(w,t)&&t.roster.length){
    const incumbent=t.roster.find(p=>p.id===t.captain21);
    if(!incumbent||incumbent.mood17?.state===3||t.leadBoss14!==t.boss20.id){
     const choice=t.roster.slice().sort((a,b)=>(influence(t,b)-influence(t,a))+10*(leadership(b)-leadership(a))-5*((b.mood17?.state||0)-(a.mood17?.state||0)));
     if(incumbent!==choice[0])appoint(w,t,choice[0],1);
     t.leadBoss14=t.boss20.id;
    }
    if(!t.roster.some(p=>p.id===t.vice14&&p.id!==t.captain21)){
     delete t.vice14;
     const deputy=captain(t,t.roster.filter(p=>p.id!==t.captain21));if(deputy)appoint(w,t,deputy,2);
    }
   }
   if(played?.speech21?.[side])for(const x of played.speech21[side])speak(w,t,x.id,x.delta,x.key);
   if(!own(w,t)&&f.type!=='friendly'&&(f.ko||Math.abs(diff)>=3)){
    const wisdom=staff20(t).social;
    speak(w,t,diff>0?'praise':diff<0?(wisdom>60?'support':'critical'):wisdom>65?'calm':'demand',diff,'wedstrijd/'+w.year+'/'+f.id);
   }
   const problems=t.roster.filter(p=>p.mood17?.state>=2).length;
   const used=p=>p.mood17?.recent.at(-1)>0&&p.mood17?.seen21===stamp(w);
   for(const p of t.roster){
    const m=p.mood17;if(!m)continue;
    const r=ensure(w,t,p),q=persona20(p);
    if(f.type!=='friendly'){
     refresh14(w,t,p,r);
     const changed=p.injuredUntil>w.day&&r.medical!==p.injuredUntil;
     const playedNow=used(p);
     if(playedNow&&r.met>=3){
      const friend=t.roster.find(x=>x!==p&&used(x)&&x.id!==r.rival&&(x.nat===p.nat||Math.abs(x.age-p.age)<=3)&&Math.abs(trait17(x,'beroep')-q.pro)<.36);
      if(friend&&(!r.mate||!t.roster.some(x=>x.id===r.mate)))r.mate=friend.id;
     }
     if(m.state>=2&&q.fight>.61&&q.patience<.55){
      const other=t.roster.find(x=>x!==p&&used(x)&&x.profile===p.profile&&x.id!==r.mate);
      if(other)r.rival=other.id;
     }else if(m.state===0||!t.roster.some(x=>x.id===r.rival))delete r.rival;
     const event=playedNow?diff*(2+3*q.fight)+(p.life20.form||0)*2:m.state?-3:0;
     const medical=changed?-(13-6*q.resilience):0;
     if(changed)r.medical=p.injuredUntil;
     r.feel=cap(56+(r.feel-56)*(.82-.24*q.resilience)+event+medical+(r.mate&&playedNow?1:0));
     if(playedNow&&diff>0)r.link=Math.min(18,r.link+.4*q.loyal);
     if(r.ask==='conflict'&&!r.rival||r.ask==='trust'&&p.life20.trust>=50||r.ask==='training'&&p.life20.block24?.year!==w.year)delete r.ask;
     if(career29(r.ask)&&outlook29(w,t,p)!==r.ask)delete r.ask;
     if(!r.ask)request(w,t,p,priority(w,t,p,capId,problems));
     if(!own(w,t)&&r.ask)auto(w,t,p);
    }
   }
  }
 }
 // A negotiated playing-time plan is a draft until the coach explicitly
 // commits. Use the same three eligible matches and verdict as other pacts.
 function minutesPlan(w,t,p){
  const r=p.rel21,a=r?.minutes34;
  if(!a||!Number.isInteger(a.goal)||a.goal<1||a.goal>270||a.year!==w.year||a.day!==w.day||a.boss!==t.boss20?.id||a.met!==r.met||!can(w,t,p,'minutes'))return;
  return a;
 }
 function discuss34(w,t,p,action){
  const m=p.mood17,r=ensure(w,t,p),u=persona20(p);
  if(!own(w,t)||w.finished||!m)return null;
  const bid=bid29(w,t,p),buyer=w.teams[bid?.buyer];
  if(action==='interest34'&&bid&&buyer){
   const terms=bid.deal17,appeal=terms?target17[terms.role]-target17[m.role]:0;
   const difference=(buyer.prestige-t.prestige)*u.ambition/12+appeal*u.minutes+(m.state||0)/4-u.loyal;
   const termsMsg=terms?'Ze zien mij als '+roles17[terms.role].toLowerCase()+' voor '+modWorldMarket.cash(terms.weekly)+' per week. ':'';
   return termsMsg+(difference>0?'Ik wil met '+buyer.name+' verder. Wil je het bod aanvaarden?':
    m.state?'Ik wil liever duidelijkheid over mijn kansen hier. Kunnen we een speelplan maken?':'Ik hoef niet weg. Wat is jullie plan als ik blijf?');
  }
  if(action==='return34'){
   const event=p.life20.events.findLast(e=>e[2]==='Terug na huur'&&e[3]===t.id&&e[0]>=w.year-1);
   if(!event)return null;
   const [target,minutes,available]=event[6]||[];
   const share=available?Math.round(100*minutes/available):null;
   const msg=share==null?'Ik heb geen goed beeld van mijn speelritme.':
    'Bij '+(w.teams[event[5]]?.name||'de huurclub')+' speelde ik '+share+'% van de beschikbare minuten.'+(target&&share<target?' Dat was minder dan de afgesproken '+target+'%.':'');
   return msg+' '+(fitRole(t,p)>=m.role?'Kan ik die ervaring hier gebruiken? Spreek concrete minuten met me af.':'Er is hier veel concurrentie. Wil je me houden of opnieuw verhuren?');
  }
  if(action==='reviewLater34'){
   if(m.promise20||r.later34?.year===w.year||w.day>=end16(w))return null;
   const day=Math.min(end16(w),w.day+7,bid?.until??Infinity);
   if(day<=w.day)return 'Het bod loopt vandaag af. Ik wil het er nu over hebben.';
   r.later34={day,year:w.year,boss:r.boss,ask:r.ask||'minutes',buyer:buyer?.id};
   remember(w,t,p,'Vervolggesprek gepland · '+modWorldCareer.dateLabel(w,day));
   return 'Laten we op '+modWorldCareer.dateLabel(w,day)+' verder praten. Daarmee verandert mijn rol nog niet.';
  }
  if(!can(w,t,p,'minutes'))return null;
  let a=minutesPlan(w,t,p);
  if(action==='minutes34'){
   if(r.review&&!r.review.kept)return 'Ik wil eerst bespreken waarom de vorige afspraak niet is gehaald.';
   if(!a){
    const baseline=Math.max(.15,target17[m.role],rate17(p));
    const requested=Math.min(1,baseline+(m.state?u.minutes*.15:.05));
    a=r.minutes34={day:w.day,year:w.year,boss:r.boss,met:r.met,goal:Math.ceil(270*requested)};
   }
   const need=m.request?'Met genoeg minuten wil ik mijn vertrekwens opnieuw bekijken. ':'';
   return need+'Ik denk aan '+a.goal+' minuten in de volgende drie duels waarin ik beschikbaar ben. Kun je dat toezeggen?';
  }
  if(!a)return null;
  if(action==='counter34'&&!a.countered){
   a.countered=true;
   const competing=t.roster.filter(x=>x!==p&&x.mood17?.promise20?.kind==='minutes').length;
   const trust=bond(t,p)/100+(t.boss20?.words14||0)*.02;
   if(u.minutes+u.security*.35+m.state*.15+competing*.12>trust+u.patience*.7)
    return 'Ik houd het bij '+a.goal+' minuten. Voor minder wil ik liever andere opties bekijken.';
   a.goal=Math.max(1,a.goal-30);
   return 'Dan kunnen we uitkomen op '+a.goal+' minuten. Wel graag een duidelijke toezegging.';
  }
  if(action==='confirm34'&&pact(w,t,p,'minutes',true,a.goal)){
   if(['minutes','loan','sale','leave'].includes(r.ask))delete r.ask;
   delete r.minutes34;delete r.later34;
   return 'Afgesproken. Na drie beschikbare duels bespreken we hoe het is gegaan.';
  }
  return null;
 }
 function answer(w,t,p,action){
  if(typeof action!=='string'||!t.roster.includes(p)||!p.mood17)return null;
  const r=ensure(w,t,p),m=p.mood17,l=p.life20,u=persona20(p),kind=action.split('-')[1];

  if(action.endsWith('34'))return discuss34(w,t,p,action);
  const recent=r.spoke!=null&&stamp(w)-r.spoke<7;
  const current=r.ask,starter=rank17(t,p)<=5,peer24=r.rival,review24=r.review?.end;

  let score=0,reply='',event='';
  const next=()=>u.minutes>.6&&!starter?'Kan ik minuten maken op huurbasis?':u.ambition>.7?'Welke rol heb je voor mij in gedachten?':'Kunnen we dit over een paar wedstrijden opnieuw bekijken?';
  if(action==='future42'){
   const d=m.departure42;if(!d||d.status==='closed')return null;
   reviewLevel41(w,t,p);
   return d.status==='closed'?d.reason:d.status==='paused'?'Ik wacht de afgesproken promotie af.':d.noRenew?'Mijn verzoek blijft staan. Ik teken voorlopig niet bij.':'Ik luister naar een nieuw voorstel, maar mijn verzoek staat nog open.';
  }else if(action==='renegotiate'){
   const a=m.promise20,cause=reviewCause(w,t,p,a);if(!cause)return null;
   const accepted=(l.trust/100+u.patience+u.resilience*.4)>.55+u.security*.35;
   a.revised14=true;
   if(accepted){
    if(a.left!=null)a.left++;
    else a.extra14=Math.min(14,Math.max(0,end16(w)-w.day-daysLeft(w,a)));
   }
   const change=accepted?(a.left!=null?'Eén extra beschikbaar duel':a.extra14?a.extra14+' extra dagen':'De seizoensgrens blijft gelden'):'Termijn ongewijzigd';
   event=cause+' · '+change;
   reply=accepted?'Ik begrijp het. '+change+'.':'Ik wil onze oorspronkelijke afspraak houden.';
    }else if(action==='training'){
   const b=l.block24;if(!b||b.club!==t.id)return null;
   const attr=modCorePlayers.attributes[b.attr].toLowerCase();
   event='Training · '+attr+' · '+b.sessions+' sessies · '+b.before+' → '+b.after;
   if(!b.trained)reply='Ik kon het blok niet normaal afronden. Kunnen we mijn belasting eerst bekijken?';
   else if(b.after>b.before){
    reply=u.ambition>u.patience?'Ik merk vooruitgang. Krijg ik ook de kans om dat te laten zien?':'Het extra werk aan '+attr+' helpt. Ik wil daarop voortbouwen.';
    score=u.pro+u.ambition-.5;
   }else if(u.patience+u.pro>1){
    reply='Ik zie nog geen verschil, maar ik wil het langer proberen. Kun je me daarbij begeleiden?';
   }else{
    reply='Ik had meer van dit blok verwacht. Ik wil een andere aanpak bespreken.';
    score=u.ambition>.55?-1:0;
   }
  }else if(action==='trust'){
   event='Vertrouwen in de trainer';
   if(r.review&&!r.review.kept)reply='Onze afspraak over '+label[r.review.kind].toLowerCase()+' zit me nog dwars. Laten we die eerst bespreken.';
   else if(m.promise20)reply='Voor mij telt wat er van onze afspraak terechtkomt. Ik wacht dat af.';
   else if(l.trust<40||(r.group14||0)<-3)reply='Ik wil eerst zien dat je doet wat je zegt. Alleen een gesprek is voor mij te weinig.';
   else if(m.state||satisfaction(t,p)<48)reply=l.trust>=55?'Ik vertrouw je, maar ik ben nog niet tevreden met mijn situatie.':'Ik mis duidelijkheid. '+next();
   else if(l.trust>=65)reply=u.loyal>u.ambition?'Ik voel me hier thuis en weet wat ik aan je heb.':'Ik kan open met je praten. Wat wordt mijn volgende stap?';
   else reply=experience24(p)>40?'Ik heb al met verschillende situaties te maken gehad. Ik kijk vooral hoe je met de groep omgaat.':'Ik leer je nog kennen. Leg me uit wat je van me verwacht.';
  }else if(action==='pressure'){
   const e=evidence24(p);
   event='Presteren in knock-outduels';
   reply=e.diff==null?'Er zijn nog te weinig cijfers om mijn spel in knock-outduels te vergelijken.':
    e.diff<-.35?(u.resilience>u.security?'Ik bleef onder mijn niveau. Laten we de beslissende acties terugkijken.':'De cijfers vallen tegen. Ik zou graag vooraf mijn taak duidelijker afspreken.'):
    e.diff>.35?(u.fight>.5?'Ik speel dit soort duels graag. Ik wil verantwoordelijkheid nemen.':'Ik heb het goed gedaan, maar de tegenstander en mijn rol verschillen per wedstrijd.'):
    'Mijn cijfers liggen dicht bij elkaar. De ene beslissende wedstrijd is de andere niet.';
  }else if(action==='consistency'){
   const e=evidence24(p);event='Regelmaat in prestaties';
   reply=e.spread==null?'Laten we dit na een paar beoordeelde wedstrijden opnieuw bekijken.':
    e.spread>=.8?(u.pro>.5?'Mijn niveau wisselt. Ik wil mijn beste en minste wedstrijd terugkijken.':'Mijn cijfers lopen uiteen. Ik wil weten welke taak ik vaker krijg.'):
    e.mean>=6.5?'Ik houd mijn niveau vast. Welke stap zie je nog voor me?':'Mijn niveau wisselt weinig, maar ik kan nog beter. '+next();
  }else if(action==='lead'){
   event='Leidersrol besproken';
   reply=t.captain21===p.id?'Ik wil ook de ploeggenoten die weinig spelen bij de groep houden.':
    leadership(p)>.6&&u.fight>u.patience?'Ik had de band graag gedragen. Ik wil weten waar je keuze op gebaseerd is.':
    experience24(p)>35?'Ik kan ook zonder band jongere spelers helpen.':'Laat me eerst mijn plek in de groep vinden.';
  }else if(action==='salary'){
   const market=wageAsk11(w,p),ratio=wage(p)/Math.max(.001,market);
   reply=ratio<.9&&u.money>.4?'Ik vind dat mijn loon achterblijft. Ik wil een nieuw voorstel.':'Ik kijk ook naar mijn rol en zekerheid. Wat kun je me bieden?';
   event='Weekloon besproken';check(w,t,p,'salary');
  }else if(action==='ambition'||action==='stay'&&m.sport41){
   const europe=europe41(w,t,p,t),league=league41(w,t,p,t,u);
   const ready=(t.facilities?.training||0)>1||w.entries?.some(g=>g.includes(t.id))||t.support20>60;
   const concern=europe.reason||league.hard||m.sport41||career29(current)&&u.ambition>u.patience+l.trust/100;
   score=ready&&!concern?u.ambition:-u.ambition;
   event='Ambities besproken';
   reply=europe.hard?'Ik wil Champions League spelen. Alleen dan teken ik bij.':
    europe.reason?'Ik wacht tot het Champions League-ticket voor volgend seizoen vaststaat.':
    league.hard?'Ik wil op een hoger competitieniveau spelen. Een beter salaris verandert dat niet.':
    concern?'Ik wil eerst verbetering zien. Anders wil ik de mogelijkheid van een overstap bespreken.':
    ready?'De club biedt perspectief. Ik wil daar een rol in spelen.':'Ik wil eerst zien hoe we die stap gaan zetten.';
  }else if(action==='conduct'){
   score=r.rival?u.pro+u.resilience-u.fight:-2;
   event='Gedrag besproken';reply=r.rival?'Ik werk aan mijn houding, maar wil dat je ook de ander spreekt.':'Ik herken dat beeld van mijn gedrag niet.';
  }else if(action==='refuse'){
   const needed=t.roster.filter(x=>x!==p&&!(x.injuredUntil>w.day||x.suspended20>w.day)).length<7;
   score=u.loyal+(needed?u.pro:0)-u.ambition-u.minutes-m.state*.5;
   r.interest14=Math.min(0,score*2);
   event='Vertrekwens afgewezen';reply=score>=0?'Ik begrijp dat jullie me nodig hebben.':'Ik ben teleurgesteld. Ik wil weten wanneer ik wel mag gaan.';
  }else if(action.startsWith('yes-')||action.startsWith('try-')){
   const hard=action.startsWith('yes-');
   if(!pact(w,t,p,kind,hard))return null;
   reply=hard?(l.trust+(r.group14||0)+(t.boss20?.words14||0)>=46?'Goed, ik reken erop.':'Ik houd je eraan. Ik wil het eerst zien.'):(u.security>.55?'Ik had liever zekerheid gehad. Ik weet dat je niets garandeert.':'Dank je. Dan wachten we de mogelijkheden af.');
   score=!hard&&u.security>.72?-1:0;
  }else if(action==='praise'||action==='criticism'){
   const measured=l.last21?.year===w.year&&w.day-l.last21.day<=14&&Number.isFinite(l.last21.grade);
   if(!measured)return 'Laten we een recent beoordeeld duel afwachten. Dan kunnen we het over mijn spel hebben.';
   const compliment=action==='praise',good=l.last21.grade>=70||l.last21.motm,bad=l.last21.grade<55;
   const justified=compliment?good:bad;
   score=justified?(compliment?2+u.fight*2:(u.pro+u.resilience)*3-3):compliment?-1:-5;
   reply=compliment?good?'Fijn dat je ziet wat ik bijdraag.':'Ik heb volgens mij nog geen reden om tevreden te zijn.':!bad?'Waarop baseer je dat? Mijn recente prestaties geven een ander beeld.':score>=0?'Daar kan ik iets mee. Ik wil gericht aan een zwak punt werken.':'Ik weet dat het beter moet. Geef me ook de kans om het te laten zien.';
   if(good&&compliment&&m.state>=2)reply='Dank je, maar één goede wedstrijd verandert mijn vraag om meer kansen niet.';
   else if(good&&compliment&&l.trust<40)reply='Fijn dat je het ziet. Ik weet nog niet waar ik bij jou aan toe ben.';
   else if(good&&compliment&&u.ambition>.75)reply='Dank je. Ik wil dit vaker laten zien. Hoe zie jij mijn rol?';
   event=(compliment?'Compliment':'Kritiek')+' · '+(l.last21.grade/10).toFixed(1).replace('.',',');
  }else if(action==='mentor'){
   const a=mentor(t,p);if(!a||r.mentor===a.id)return null;
   const accepts=u.adapt+.5*u.pro+l.trust/100>.82;
   if(accepts)r.mentor=a.id;
   score=accepts?1:-1;event=accepts?'Begeleiding door '+a.name:'Begeleiding afgewezen';
   reply=accepts?'Ik ga na de training met '+a.name+' zitten.':'Ik werk liever zelfstandig. Kunnen we een individueel programma afspreken?';
  }else if(action==='captain'){
   if(t.captain21===p.id)return null;
   if(!appoint(w,t,p,1))return null;
   score=leadership(p)>.56?3:0;reply=score?'Ik zorg dat iedereen aan bod komt, ook de jongens op de bank.':'Ik zal het proberen. Ik kan wel advies van een ervaren ploeggenoot gebruiken.';
  }else if(action==='mediate'){
   const peer=t.roster.find(a=>a.id===r.rival);if(!peer)return null;
   const accepted=u.pro+persona20(peer).pro+l.trust/100>1.36;
   if(accepted){delete r.rival;if(peer.rel21?.rival===p.id)delete peer.rel21.rival}
   score=accepted?2:-1;reply=accepted?'Ik spreek het uit. We hoeven geen vrienden te zijn om samen te werken.':'Ik wil eerst duidelijkheid over onze rollen.';event=accepted?'Conflict besproken':'Conflict blijft spelen';
  }else if(action==='stay'){
   score=u.loyal*3+l.trust/30-u.ambition*2-m.state;
   reply=score>1?'Ik voel me hier thuis. Ik wil weten hoe je verder met me wilt.':'Ik waardeer de interesse. '+next();event='Toekomst besproken';
  }else if(action==='retire'&&p.age>=32){
   const wants=l.trust*.01+u.fight+.45*u.loyal-(l.inj||0)*.16+rate17(p)*.4;
   if(wants>1.42)r.stay=w.year;
   reply=r.stay===w.year?'Ik overweeg nog een jaar. Dat hangt ook van mijn lichaam af.':'Ik wil aan het einde van het seizoen bekijken wat nog haalbaar is.';event='Pensioen besproken';
  }else if(action==='milestone'){
   const recentPrize=l.award21?.year>=w.year-1,worthy=recentPrize||l.gp===1||l.gp>0&&l.gp%25===0||p.icon20===t.id||l.caps===1;
   const honour=recentPrize?'prijs'+l.award21.year:l.caps===1?'interland':p.icon20===t.id?'icoon':l.gp;
   if(!worthy||r.celebrated===honour)return null;
   r.celebrated=honour;score=3;reply=recentPrize?'Een prijs voor mij, en ook iets van de hele ploeg. Bedankt.':'Dank je. Mooi dat we daar even bij stilstaan.';event=recentPrize?'Gefeliciteerd met '+l.award21.title:'Mijlpaal gevierd';
  }else if(action==='explain'){
   const other=t.roster.find(a=>a!==p&&a.mood17?.recent.at(-1)>.48&&(a.life20?.form||0)>l.form);
   score=other?2*u.pro+.5*u.resilience-u.fight:-3;
   reply=other?'Ik snap dat '+other.name+' in vorm is. '+next():'Wie dan? Mijn vorm is minstens zo goed als die van de vaste spelers.';event='Concurrentie besproken';
  }else if(action==='plain'){
   r.due=stamp(w)+7;score=1-u.minutes*3;
   reply=score<0?'Dat valt me tegen. '+next():'Duidelijk. Ik blijf me inzetten als ik mijn kans krijg.';event='Geen basisplaats gegarandeerd';
  }else if(action==='circumstances'){
   const evidence=p.injuredUntil>w.day||p.fit<72||w.nationalCamp?.members?.[p.id]||p.suspended20>w.day||r.medical&&Math.abs(w.day-r.medical)<16;
   score=evidence?u.pro+u.resilience:-2;
   reply=evidence?'Mijn beschikbaarheid speelde inderdaad mee. Hoe wil je me straks inzetten?':'Ik was gewoon beschikbaar. Zeg me liever waar ik aan moet werken.';event='Beschikbaarheid besproken';
  }else if(action==='tactics'){
   const tasks={aim:'de laatste pass',mass:'de dekking voor ons doel',power:'de afronding',stamina:'het verplaatsen tussen de linies'};
   const best=Object.keys(tasks).sort((a,b)=>p[b]-p[a])[0];
   score=u.pro+l.trust/100-.82;
   reply=score>0?'Ik neem '+tasks[best]+' op me. Dat past bij mijn kwaliteiten.':'Ik kan '+tasks[best]+' verzorgen, maar ik wil weten hoeveel ik ga spelen.';event='Besproken taak · '+tasks[best];
  }else if(action==='care'){
   const hurt=p.injuredUntil>w.day||p.fit<75;
   score=hurt?u.security*3:0;reply=hurt?'Ik wil herstellen zonder direct een hele wedstrijd te moeten spelen.':'Ik ben beschikbaar. Wat verwacht je bij de volgende wedstrijd?';event='Belasting besproken';
  }else if(action==='focus'){
   const attr=Object.keys(modCorePlayers.attributes).sort((a,b)=>p[a]-p[b])[0];
   score=2*u.pro-u.fight;
   reply='Dan neem ik '+modCorePlayers.attributes[attr].toLowerCase()+' als aandachtspunt. Wil je daar een training voor plannen?';event='Ontwikkeling besproken';
  }else if(action==='review'){
   if(!r.review)return null;
   score=r.review.kept?1:u.patience+u.resilience-1;
   reply=r.review.kept?'Ik waardeer dat je je woord hebt gehouden.':score>=0?'Ik begrijp dat de situatie kon veranderen. Wat spreken we nu af?':'Ik had meer van je verwacht. Aan nieuwe beloften heb ik nu weinig.';event='Afspraak geëvalueerd';delete r.review;
  }else if(action==='listen'&&captain(t)===p&&current==='group'){
   const others=t.roster.filter(x=>x!==p&&satisfaction(t,x)<48);
   reply=others.length?'Begin eens bij '+others.map(x=>x.name).join(' en ')+'. Ze willen weten waar ze aan toe zijn.':'Nu ik de groep hoor, lijkt het alweer rustiger.';event='Signaal van de aanvoerder';
  }else if(action==='listen'){
   score=current&&l.trust>40?1:0;
   reply=current?(current==='happy'?'Het gaat goed. Ik wil me hier verder ontwikkelen.':issues[current]+' '+next()):satisfaction(t,p)<52?next():'Ik ben tevreden met mijn situatie en wil blijven bijdragen.';event='Situatie besproken';
  }else return null;
  // Feedback belongs to evidence, not to the passing of a week. Opposite
  // judgements of the same performance are one conversation.
  const mark=l.last21,block=l.block24;
  const keys={
   praise:['game',mark&&mark.year+'/'+mark.day],criticism:['game',mark&&mark.year+'/'+mark.day],
   training:['training',block&&block.year+'/'+block.day],care:['care',p.injuredUntil||l.inj||0],
   circumstances:['absence',p.injuredUntil||p.suspended20||l.inj||0],
   explain:['competition',r.met],conduct:['conduct',r.rival],mediate:['mediate',peer24],
   mentor:['mentor',r.mentor],milestone:['honour',r.celebrated],
   captain:['band',w.year],listen:['listen',current&&r.lastYear+'/'+current],
   review:['review',review24],refuse:['refusal',bid29(w,t,p)?.buyer||w.year]
  };
  const [subject,fact]=keys[action]||[action,w.year];
  const duplicate=fact!=null&&r.facts24?.[subject]===fact;
  // Reflections and fulfilment reviews do not award the verdict twice.
  if(duplicate||action==='review'||action==='listen'||action==='refuse'||
     action==='mediate'&&!r.rival&&peer24==null)score=0;
  if(score>0&&(recent||fact==null||r.positive14?.[action]===r.met))score=0;
  if(score>0)(r.positive14??={})[action]=r.met;
  const relevant={
   minutes:['plain','explain','circumstances','yes-start','try-start','yes-minutes','try-minutes','yes-loan','try-loan'],
   role:['plain','yes-role','try-role'],pay:['salary','yes-pay','try-pay'],guide:['focus','mentor','training','yes-guide','try-guide'],
   band:['captain','explain','lead'],conflict:['mediate','conduct'],recover:['care','try-recover','yes-recover'],
   sale:['refuse','try-sale','yes-sale','yes-leave','try-leave','yes-promotion','try-promotion'],leave:['stay','refuse','try-sale','yes-sale','yes-leave','try-leave','yes-promotion','try-promotion'],
   loan:['refuse','try-loan','yes-loan','plain'],bid:['refuse','try-bid','yes-bid'],happy:['listen','praise'],
   group:['listen'],extend:['stay','plain','yes-extend','try-extend'],retire:['retire'],review:['review'],
   training:['training','focus'],trust:['trust','review'],pressure:['pressure','consistency']
  };
  const answered=current&&(career29(current)?[...relevant.leave,'ambition','yes-loan','try-loan'].includes(action):relevant[current]?.includes(action));
  if(answered&&r.ask===current)delete r.ask;
  if(!duplicate||answered||action==='review'){
   if(fact!=null)(r.facts24??={})[subject]=fact;
   if(score){
    const history=hall32.value(w,t.boss20?.id,'p',p.id,true);
    if(history< -10&&action==='stay'){score-=1;reply='Ik wil eerst zien dat onze afspraken iets veranderen.'}
    r.feel=cap(r.feel+2*score);l.trust=cap(l.trust+score);hall32.contact(w,t,p,score,event||reply)
   }
   if(score||answered||action==='review'||action.startsWith('yes-')||action.startsWith('try-'))r.spoke=stamp(w);
   if(event)remember(w,t,p,event+' · '+reply);
  }
  return duplicate&&['praise','criticism','training'].includes(action)?'Dat hebben we al besproken. Laten we eerst kijken hoe het verder gaat.':reply;

 }
 function auto(w,t,p){
  const r=p.rel21,key=r.ask,skill=staff20(t).social;
  let action='listen';
  if(key==='minutes'){
   const u=persona20(p),q=skill/100,boss=modCoreStrategy.traits22(t.boss20||t,t.style);
   const available=modWorldRecruitment.minutes42(w,t,p,p.mood17.role).share;
   const intent=target17[p.mood17.role];
   const recent=rate17(p),needed=Math.min(1,Math.max(recent+.12,intent*.9,.25));
   const estimate=.76*available+.24*recent;
   // Confidence in the projected opening versus short-term pressure to reassure.
   const pressure=u.minutes*.18+u.fight*.08+p.mood17.state*.05;
   const bias=(trait17(p,'gesprek/'+r.boss)-.5)*.51;
   const confidence=(t.boss20?.words14||0)*.009;
   const recentCompetition=t.roster.filter(x=>x!==p&&x.mood17?.promise20?.kind==='minutes').length;
   const margin=estimate-needed+(1-q)*(pressure+bias)+.10*(t.board20?.risk-.5||0)+confidence-.045*q*recentCompetition;
   // A tactful intention is easier to offer when a coach dislikes direct
   // refusals. Any coach can still judge the opportunity incorrectly.
   const flexibility=(100-boss.direct)*.0011+boss.risk*.0006+u.patience*.035;
   action=margin>=0?'yes-minutes':margin>-flexibility?'try-minutes':'plain';
  }

  if(career29(key)){
   const d=retention20(w,t,p);
   action=!d.retain&&can(w,t,p,'sale')?'try-sale':d.starter&&skill/100>persona20(p).patience?'stay':'ambition';
  }
  if(key==='sale'||key==='leave')action=retention20(w,t,p).retain?'refuse':'try-sale';
  if((key==='drop29'||key==='sale'&&p.mood17.sport41)&&can(w,t,p,'promotion')){
   const b=t.board20,other=w.strength[t.country][t.division];
   const prospect=Math.tanh((modCorePlayers.quality(t)-other)/12)+b.ambition+b.risk-b.finance;
   if(prospect>1&&t.cash>=due20(w,t))action=prospect>1.5?'yes-promotion':'try-promotion';
  }
  if(key==='band')action='lead';
  if(['trust','pressure','training'].includes(key))action=key;
  if(key==='conflict')action='mediate';
  if(key==='guide')action=mentor(t,p)?'mentor':'focus';
  if(key==='review')action='review';
  if(key==='recover')action='care';
  if(['role','extend','pay'].includes(key)){
   const wants=retention20(w,t,p).retain;
   action=wants&&p.contract===1&&can(w,t,p,'extend')?'try-extend':wants?'stay':'plain';
  }
  if(key==='pay'&&skill>55&&p.contract>1)action='salary';
  if(key==='loan')action=can(w,t,p,'loan')?'try-loan':'plain';
  if(key==='retire')action='retire';
  if(key==='happy')action='praise';
  if(!answer(w,t,p,action))answer(w,t,p,'listen');
  if(r.ask===key)delete r.ask;
 }
 function speak(w,t,id,diff,key){
  if(!Object.hasOwn(tones,id)||t.meeting21?.key===key)return null;
  const reactions={positive:[],neutral:[],negative:[]};
  const repeated=t.meeting21&&stamp(w)-t.meeting21.at<4;
  for(const p of t.roster){
   const r=ensure(w,t,p),q=persona20(p),young=p.age<23,tense=diff<0||r.feel<42;
   const res=({support:(tense?1:.1)+(young?.4:0)-q.fight*.5,calm:.55+q.resilience*.48-(diff<0?q.fight:0),demand:q.fight+q.pro-1.08+(diff<=0?.25:-.3),praise:diff>0?1.1:diff<0?-1.35:-.2,critical:diff>=0?-1.5:q.pro+q.resilience-1.15-(young?.33:0),honest:.85+q.pro-.95*q.ambition-.35*q.fight})[id];
   const outcome=res*(repeated?.24:1);
   r.feel=cap(r.feel+outcome*4);p.life20.trust=cap(p.life20.trust+outcome*1.35);
   reactions[outcome>.33?'positive':outcome<-.2?'negative':'neutral'].push(p.name);
  }
  t.meeting21={at:stamp(w),key,id};return reactions;
 }
 function day(w){
  if(!w.globe20)return;
  const teams=Object.values(w.teams);
  for(const t of teams){
   if(t.playerTalk34)modWorldPlayerDialogue.day(w,t);
   if(own(w,t))for(const p of t.roster){
    const r=p.rel21,a=r?.later34;
    if(!a||a.sent||a.boss!==t.boss20.id||a.year!==w.year||a.day>w.day)continue;
    a.sent=true;
    if(p.mood17?.promise20)continue;
    const formerBid=a.buyer&&!bid29(w,t,p,a.buyer);
    if(!r.ask)r.ask=formerBid?'missed29':a.ask;
    notice(w,t,p,formerBid?'Het bod is van tafel. Ik wil mijn toekomst bij deze club bespreken.':'We zouden vandaag verder praten. '+(issues[r.ask]||''),true);
   }
   for(const p of t.roster){
    if(p.mood17?.promise20?.kind)check(w,t,p,'review');
    const d=p.mood17?.departure42;
    if(t.playerDue11>0&&w.day%7===0||d&&d.status!=='closed'&&(w.year>d.review||w.year===d.review&&w.day>=d.reviewDay))
     reviewLevel41(w,t,p);
   }
  }
 }
 function exit(w,t,p,loan){
  if(!p.rel21||p.rel21.club!==t.id)return;
  if(p.mood17?.club===t.id){
   check(w,t,p,'move',loan);
   if(!loan||p.mood17.request==='Verhuur')resolveDeparture42(w,t,p,loan?'Uitgeleend':'Vertrokken bij de club');
  }
  archive(p,w);delete p.rel21;p.life20.trust=50;
 }
 return {transferable42,minutesPlan,summary,appoint,plan,commitment,bid29,bidResult,forwardPromise14,ensure,after,day,update,check,bond,satisfaction,issues,label,tones,stamp,leadership,mentor,captain,pact,can,answer,speak,request,exit,archive};
 })();

function prefersLoan29(p){
 if(p.loan||p.contract<2)return false;
 const u=persona20(p),m=p.mood17;
 const growth=Math.max(0,p.potential-overall(p));
 return u.loyal+u.security+u.minutes*(1-rate17(p))+growth/(growth+10)>
  u.ambition+u.risk+Math.max(0,p.age-25)/(p.contract+Math.max(1,p.age-25))+(m?.state===3?1-u.patience:0);
}
// A proposal takes up real scouting and negotiation time. The calendar
// carries only this day's chosen leads to settlement, never a saved order.
function rent20(w,orders){
 if(!w.globe20||!modWorldMarket.windowOpen(w)||orders&&!orders.size)return;
 return modWorldRecruitment.withViews14(w,()=>loanSearch42(w).settle(orders));
}
function loanSearch42(w){
 const L=modWorldLoans,R=modWorldRecruitment;
 // A club without admission can lend out a player. As a borrower it
 // can still assemble its first five before the registration cut-off.
 // Keep the fixture check in shortlist and loanPermit11 at settlement.
 const teams=Object.values(w.teams).filter(t=>!controls42(w,t)&&!t.insolvent22&&t.withdrawn22!==w.year);
 const offers=[];
 function offered(t,p){
  if(!t.roster.includes(p)||!L.canLend29(w,t,p)||L.pendingLoan44(w,t,p)||!sellerOpen11(w,t,p))return false;
  if(recoverySale11(w,t)||p.available20===w.year||p.mood17?.promise20?.kind==='loan'||p.mood17?.state>=1)return true;
  const forecast=R.view14(w,t);
  if(forecast.thin||forecast.pressure>0)return false;
  const minutes=p.mood17?.recent?.length?rate17(p):R.minutes42(w,t,p,undefined,'now').share;
  const level=overall(p),growth=Math.max(0,potential12(w,t,p).estimate-level);
  return minutes<Math.max(target17[p.mood17?.role]||0,forecast.plan.youth*growth/(growth+5))||
    forecast.pressure<0&&wage(p)>modCorePlayers.scale11(level)&&minutes<forecast.plan.finance
 }
 for(const t of teams)for(const p of t.roster)if(offered(t,p))offers.push({p,t});
 // The seller can indicate availability without revealing his minimum
 // price. Only the public signal is used to allocate new contacts.
 for(const x of offers)x.estimate=modCorePlayers.valueFrom(R.signal42(w,x.p,x.t));
 offers.sort((a,b)=>a.estimate-b.estimate||a.p.id.localeCompare(b.p.id));
 // One club can discuss multiple possible terms. Only its favourite
 // affordable proposal for each player goes on the shortlist.
 function discuss(buyer,depth,need,{p,t,prospect},options){
  const answer=proposal(w,buyer,p,t,2,undefined,'loan');
  if(!answer?.willing)return null;
  const review=L.review42(w,t,buyer,p,prospect);
  // Settlement starts with a fresh view. An earlier offer cannot grant
  // credit, nor should a small positive balance hide a current quote.
  depth=R.bidDepth44(w,buyer,depth);
  if(need.depth!==depth)need={...need,depth};
  review.depth=depth;review.need=need;review.held=options?.held||0;
  // held can include payroll already in the calendar. Only concurrent
  // bids are an extra commitment there, with their own weekly amount.
  review.heldBids=options?.heldBids;
  review.heldPay=options?.heldPay;
  review.delayedPay=options?.delayedPay;
  review.school=options?.school;
  const funds=R.spending44(buyer,depth,w)-modWorldFinance.dueNow42(w,buyer)-(options?.held||0);
  const also=options?.choices;
  if(also?.length){
   const next=R.recruitmentNeed(buyer,{...depth,roster:[...need.players,prospect]});
   review.options=L.foregone42(w,buyer,prospect,depth,need);
   for(const x of also){
    if(x.p.loan||x.bid?.loan||!(x.seller?.roster||w.free).includes(x.p))continue;
    const estimate=R.report9(w,buyer,x.p);
    const fee=x.fee+x.deal.fee;
    if(fee>funds||x.deal.weekly>depth.wageRoom&&52*x.deal.weekly+fee>funds)continue;
    const together=x.p.id===p.id?0:R.recruitScore(buyer,estimate,x.fee,next);
    const score=x.fit*estimate.confidence/100;
    review.options.push({fee,weekly:x.deal.weekly,score,competes:Math.max(0,score-Math.max(0,together))});
   }
  }
  const build=need.build??R.building42(w,buyer,need,options?.heldBids,options?.heldPay,options?.delayedPay,options?.school);
  let best,longTerm;
  function consider(terms,pact){
   if(!pact.ok||funds<L.upfront42(terms)+(options?.weeks??0)*wage(p)*terms.share)return;
   const grade=L.tenant42(w,buyer,p,pact,terms,review);
   const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);
   if(score<=(best?.score??0)||!L.loanPermit11(w,buyer,p,terms).ok)return;
   best={p,t,buyer,prospect,...terms,pact,score};
  }
  for(const share of [1,.75,.5,0]){
   const fee=L.loanFee12(w,p,share,false,t,buyer,review);
   if(funds<fee)continue;
   const term=p.contract===1?{end42:L.halfLoanEnd42(w)}:{};
   consider({share,fee,...term},L.offer27(w,t,buyer,p,share,false,null,0,review));
   if(p.contract===1||w.day>=L.optionDay14(w))continue;
   if(longTerm===undefined){
    const quote=review.quote=modWorldPrices.terms28(w,t,p,0,buyer);
    const agreed17=!quote.replace&&L.optionDeal14(w,buyer,p,t);
    if(!agreed17){longTerm=null;continue}
    review.limit=modWorldPrices.buyerLimit28(w,buyer,p);
    longTerm={agreed17,option:quote.ask};
   }
   if(!longTerm)continue;
   const {agreed17,option}=longTerm;
   const basis={owner:t.id,agreed17,option,share,fee:L.loanFee12(w,p,share,true,t,buyer,review)};
   const optional=L.offer27(w,t,buyer,p,share,true,null,0,review);
   for(const must of [false,true]){
    const pact=must?L.offer27(w,t,buyer,p,share,true,{goal:optional.goal,rights:0,must28:true},0,review):optional;
    if(!pact.ok)continue;
    const risk=must?L.securityDemand42(w,buyer,t,option):0;
    const security42=risk>t.board20.risk?'full':risk>0?'half':'none';
    const trigger42=review.future?.uncertainty>review.future?.conviction?'games':
     buyer.division>0&&buyer.board20.risk>buyer.board20.finance?'promotion':
     buyer.division===0&&buyer.board20.finance>buyer.board20.risk?'europe':'date';
    const offer=L.priced28(w,buyer,p,basis,{goal:pact.goal,rights:pact.rights,must28:must,trigger42,
     games42:Math.max(1,Math.round(answer.share42*R.fixtures14(w,buyer).filter(f=>!f.sc&&!f.withdrawn22&&f.type!=='intl'&&(f.h===buyer.id||f.a===buyer.id)).length)),
     security42,split42:buyer.board20.finance>t.board20.finance},0,review);
    if(offer)consider(offer,pact);
   }
  }
  return best&&Object.assign(best,L.preference42(w,t,buyer,p,best,answer))
 }
 function shortlist(buyer,depth,need,options){
  if(!offers.length||modWorldLicence.banned(buyer,w.year)||L.availablePlaces(w,buyer)<=0||!L.hasLoanFixtures14(w,buyer))return [];
  const scout=staff20(buyer),dossiers=[];
  const {resources}=L.resources42(w,buyer,depth,options?.held);
  for(const {p,t} of offers){
   if(t===buyer||buyer.offers22?.some(o=>o.id===p.id)||linked21(w,buyer.id,t.id)||
      (options?!options.seen.has(p.id)||options.pledged.has(p.id):!R.known42(w,buyer,p,t)))continue;
   const prospect=R.report9(w,buyer,p,scout);
   // Initial ranking uses an indicative cost from the scout. Actual fees
   // and the wage split are only discovered by discussing the terms.
   const expected=Math.round(prospect.week17*52*L.remaining42(w,p));
   const {interest}=L.interest42(buyer,prospect,0,need);
   if(interest<=0)continue;
   const cost=expected/Math.max(1,resources);
   const candidate=interest+L.memory27(w,t,buyer).trust*(1+depth.plan.insight)-Math.log1p(cost)*depth.plan.finance;
   if(candidate>0)dossiers.push({p,t,prospect,candidate});
  }
  dossiers.sort((a,b)=>b.candidate-a.candidate||a.p.id.localeCompare(b.p.id));
  const reach=2+Math.floor(scout.market/34),choices=[];
  for(const dossier of dossiers.slice(0,reach)){
   const bid=discuss(buyer,depth,need,dossier,options);
   if(bid)choices.push(bid);
  }
  return choices.sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id));
 }
 function settle(orders){
  const desks=[],fallback=[];
  // A losing bidder may still have a real purchase on the desk. Do not
  // automatically sign the second-best rental after losing the favourite.
  function compare(t,bids){
   const choices=(orders?.get(t)?.choices||[]).filter(x=>R.stillPossible42(w,t,x));
   const best=Math.max(0,...bids.map(x=>x.score));
   if(choices.length&&choices[0].fit>=best){
    fallback.push({buyer:t,choices,lost:true});
    return false;
   }
   return bids.length>0;
  }
  for(const buyer of teams){
   if(orders&&!orders.has(buyer))continue;
   const options=orders?.get(buyer),depth={...R.view14(w,buyer)};
   // Only previously discussed alternatives survive. Changes to a player's
   // situation, another transfer or a bill require fresh consent.
   if(options){
    options.seen=options.discussed;
    depth.wageRoom-=options.heldPay;
   }
   const choices=shortlist(buyer,depth,R.recruitmentNeed(buyer,depth),options);
   if(compare(buyer,choices))desks.push(choices);
  }
  // Compare concurrent offers on the same roster. Winners of a round
  // never share a club. Reassess the alternatives at affected clubs
  // before the next round, including release, financing and player consent.
  for(let pending=desks;pending.length;){
   const changed=new Set(),signed=new Set();
   for(const best of L.matches42(w,pending)){
    const {p,t,buyer,share,fee,pact,option=null,agreed17=null,must28=false}=best;
    changed.add(t);changed.add(buyer);signed.add(buyer);
    modWorldMarket.cashDay44(w,buyer,L.upfront42(best),t);
    L.handoff12(w,t,buyer,p,true);
    t.roster.splice(t.roster.indexOf(p),1);
    relations21.exit(w,t,p,true);p.loan={owner:t.id,year:w.year,start:w.day,share,option,fee,paused17:p.mood17,...(option?{agreed17}:{}),...L.clauses42(best)};L.deposit28(w,buyer,p);L.sign27(w,t,buyer,p,pact);
    reset17(p,R.minutes42(w,buyer,p,undefined,'now').role,buyer.id,w.year);buyer.roster.push(p);L.loanChange22(w);
    R.invalidate14(t);R.invalidate14(buyer);
    buyer.cash-=fee;t.cash+=fee;recordDeal(w,p,t.id,buyer.id,fee,'Huur');modWorldMarket.lost14(w,p,buyer)
   }
   const next=[];
   for(const choices of pending){
    const {buyer}=choices[0];
    if(signed.has(buyer))continue;
    const remaining=[];
    for(const bid of choices){
     if(bid.p.loan)continue;
     if(!changed.has(buyer)&&!changed.has(bid.t)){remaining.push(bid);continue}
     if(!offered(bid.t,bid.p)||L.availablePlaces(w,buyer)<=0)continue;
     const options=orders?.get(buyer),depth={...R.view14(w,buyer)};
     depth.wageRoom-=options?.heldPay||0;
     const current=discuss(buyer,depth,R.recruitmentNeed(buyer,depth),bid,options);
     if(current)remaining.push(current);
    }
    if(compare(buyer,remaining))next.push(remaining);
   }
   pending=next;
  }
  if(fallback.length){
   // A winning loan may have moved a seller or the player himself.
   for(const desk of fallback)desk.choices=desk.choices.filter(x=>R.stillPossible42(w,desk.buyer,x));
   R.resolveBids42(w,fallback);
  }
 }
 return {offers,shortlist,settle};
}
// Financial units follow the club ledger (thousands of euros). Private
// transactions retain euro precision. Weekly salary is assessed to the nearest euro.
function private21(w){
 return w.private21??={cash:0,earned:0,entries:[],years:[],contracts:[],talks:[],promises:[],balance:{},trust:{},refusals:{}}
}
function payPrivate21(w,amount,description,employer=''){
 const a=private21(w);
 if(!Number.isFinite(amount)||!Number.isSafeInteger(Math.round(amount*1000))||!description)return false;
 const euro=Math.round(amount*1000),next=Math.round(a.cash*1000)+euro;
 if(!Number.isSafeInteger(next)||next<0)return false;
 if(!euro)return true;
 a.cash=next/1000;
 a.entries.unshift([w.year,w.day,String(description),euro/1000,a.cash,employer]);
 if(employer&&euro>0){a.earned=modWorldFinance.round9(a.earned+euro/1000);a.balance[description]=modWorldFinance.round9((a.balance[description]||0)+euro/1000)}
 return true
}
// A coach contract is priced against the same domestic salary scale as
// players. Player wages in a particular roster are an expense, never a way
// of bidding up the manager's own salary. No owner funds are assumed.
function salaryGuide10(w,t,candidate=null,future=false){
 const quality=candidate?.rating??t.manager;
 const reputation=candidate?(candidate.reputation??quality):(t.boss20?.reputation??quality);
 const income=modWorldFinance.marketIncome(w,t,t.division,future);
 // Quote the package in force when the appointment would start.
 const reference=income/8.6;
 const salaries=t.roster.map(p=>52*wage(p)).sort((a,b)=>a-b),mid=salaries.length>>1;
 const median=salaries.length?(salaries[mid]+salaries[(salaries.length-1)>>1])/2:0;
 const payroll=t.roster.reduce((s,p)=>s+wage(p)*52*(p.loan?.share??1),0)+
  modWorldLoans.onLoan22(w,t).reduce((s,p)=>s+wage(p)*52*(1-(p.loan.share??1)),0);
 const contracted=payroll+(t.facilities?.maintenance||0)+(t.salaryDue22||0)+(t.playerDue11||0)+(t.debt20||0)+due20(w,t);
 const funds=t.cash+(t.pending22?0:income)-(t.commerce9?.deferred||0);
 // At equal skill and reputation 60, the baseline is half of one
 // representative player contract. A weak balance sheet limits a new offer.
 const request=reference*(.2+.003*quality+.002*reputation);
 const affordability=bound20(funds/Math.max(1,contracted+request));
 const pay=Math.max(1,Math.round(request*affordability));
 return {pay,reference,median,quality,reputation,affordability,request}
}
function wageBase21(w,t,candidate=null){return salaryGuide10(w,t,candidate).pay}
function applicant10(w){
 const current=w.teams[w.club],free=w.unemployed20;
 return {rating:free?.rating??current.manager,reputation:free?.boss?.reputation??free?.rep??current.boss20?.reputation}
}
function draftCoach21(w,t,start=w.year,candidate=null){
 const b=t.board20,base=salaryGuide10(w,t,candidate,start>w.year).pay,years=1+Math.round(b.patience+(.5*b.growth));
 return {club:t.id,start,until:start+years-1,years,stay34:0,cup34:0,fullExit:false,raise34:0,cut34:0,pay:base,sign:0,bonus:Math.round(base*.055),promote:t.division?Math.round(base*.2):0,title:t.division<4?Math.round(base*.2):0,europe:t.division===0?Math.round(base*.16):0,
  buy:Math.round(base*(.25+b.negotiation*.46)),exit:Math.round(base*.23),extend:true,freedom:b.risk>.78?2:b.finance>.88?0:1,policy:'evenwicht',style:'flexibel',plan:'balans',horizon:'ontwikkeling',target:'volgens plan'}
}
// Interim cover is salaried from the day of appointment. It has no
// severance clause and expires at the end of the current season.
function interimPay10(w,t){
 // Limited duties of a caretaker. Same rate in the founding quote and contract.
 const base=modWorldFinance.marketIncome(w,t);
 return Math.max(3,Math.round(base*(.004+.000113*t.manager)))
}
function interimContract22(w,t){
 const offer=draftCoach21(w,t),pay=interimPay10(w,t);
 return {...offer,pay,bonus:0,title:0,promote:0,europe:0,years:1,until:w.year,exit:0,buy:0,sign:0,paidYear:w.year,paid:accrual10(pay,portion11(w))};
}
function syncCareer21(w){
 if(w.custom)return;
 const a=private21(w);
 if(w.unemployed20||a.first34){a.contract=null;return a}
 const club=w.teams[w.club];
 if(a.contract?.club!==club.id&&a.next?.club===club.id&&a.next.start===w.year){a.contract={...a.next}}
 if(a.contract?.club!==club.id){
  a.contract=draftCoach21(w,club);
  a.contracts.unshift({...a.contract,reason:'Aanstelling'});
 }
 return a
}
function initCareer21(w){
 if(w.custom)return;
 const a=syncCareer21(w);
 for(const t of Object.values(w.teams)){
  const boss=t.boss20;
  if(!boss||boss.id==='me'||t.insolvent22)continue;
  const d=boss.deal21;
  if(d?.renew22?.start===w.year){
   Object.assign(d,d.renew22,{exit:Math.ceil(d.renew22.pay*.25),sign:0});
   delete d.renew22;
   if(t.hire21)t.hire21.pay=d.pay;
  }
  if(!boss.deal21||boss.deal21.club!==t.id||boss.deal21.until<w.year){
   if(boss.caretaker21){boss.deal21=interimContract22(w,t);continue}
   const draft=draftCoach21(w,t);
   // At the start of a new world, some coaches will only cover the
   // preseason search when a short, restrictive job offers too little security.
   if(w.year===1&&w.day===0&&!w.hall32&&draft.years===1){
    const prefs=modCoreStrategy.traits22(boss,t.style);
    if(prefs.security>78+17*t.board20.patience&&prefs.loyalty<55&&draft.freedom<2){
     boss.caretaker21=true;boss.cover11=true;boss.deal21=interimContract22(w,t);continue
    }
   }
   // No new discretionary commitment above the authorised salary. A
   // paid caretaker covers essential duties if the old contract expires.
   // Licensing and payroll can still change after the first review.
   // Use the same coach decision on the final, unsigned proposal.
   const refused=d?.until===w.year-1&&t.coachReviewSeason===d.until&&modWorldJobs.declinesRenewal(w,t,draft);
   if(refused||!coachPermit11(w,t,0,draft.pay).ok){
    if(d){
     w.globe20.coaches.push({...boss,rating:t.manager,style:t.style,jobs:[...(boss.jobs||[]),t.id],lastPay41:d.pay,deal21:null});
     hall32.leave(w,boss,refused?'Vrijwillig vertrek':'Einde contract')
    }
    modWorldJobs.cover(w,t,w.year,!w.hall32);
    news20(w,'Trainers',refused?boss.name+' wijst het nieuwe contract bij '+t.name+' af. De assistent neemt voorlopig over.':
     t.name+' zet een betaalde interim-trainer in. Het contractvoorstel valt buiten de financiële kaders.',t.id);
   }else boss.deal21=draft
  }
 }
 if(!a.years.length)a.years.push([w.year-1,a.cash,0,a.cash]);
}
// Contract totals use k€. Cumulative accrual and settlement use whole
// euros, including an appointment or handover between two pay dates.
function accrual10(pay,portion){return Math.round(pay*1000*bound20(portion))/1000}
function dueSalary10(w,c,portion){
 if(!c||c.start>w.year||c.until<w.year)return 0;
 const assessed=c.paidYear===w.year?(c.paid||0):0;
 return modWorldFinance.round9(Math.max(0,accrual10(c.pay,portion)-assessed))
}
function receivedSalary10(w,t){
 if(!t)return 0;
 return modWorldFinance.round9((w.private21?.entries||[]).reduce((n,[year,day,kind,amount,bal,id])=>
  year===w.year&&kind==='Salaris'&&id===t.id?n+amount:n,0))
}
// The fixture calendar is condensed. Its endpoints are exactly 52 pay
// weeks apart. Interpolate within each week for mid-week transfers.
const payDay11=(w,week)=>Math.round(end16(w)*week/52);
function portion11(w,day=w.day){
 const d=Math.min(end16(w),Math.max(0,day));
 if(d===end16(w))return 1;
 let n=Math.floor(d*52/end16(w));
 if(payDay11(w,n+1)<=d)n++;
 const start=payDay11(w,n);
 return (n+(d-start)/(payDay11(w,n+1)-start))/52
}
function nextSalary10(w,c){
 if(!c||w.private21?.settled===w.year)return null;
 for(let q=1;q<=52;q++){
  const day=payDay11(w,q),amount=dueSalary10(w,c,q/52);
  if(day>=w.day&&amount>0)return {day,amount,week:q}
 }
 return null
}
// The owner desk may be acting for a different club from the employer.
function coachContract11(w,t){
 return t.id===w.club&&!w.unemployed20&&w.private21?.contract?.club===t.id?w.private21.contract:t.boss20?.deal21
}
function coachPermit11(w,t,upfront,pay,immediate=false){
 const current=coachContract11(w,t);
 if(immediate){
  // An accepted offer can outlive the quote. Reserve outstanding obligations
  // and the outgoing coach's newly accrued pay before either job is closed.
  const earned=dueSalary10(w,current,portion11(w));
  const room=modWorldFinance.round9(t.cash-earned-(t.salaryDue22||0)-(t.playerDue11||0)-modWorldFinance.dueNow42(w,t));
  if(upfront>room)return {ok:false,reason:'De clubkas is onvoldoende voor de eindafrekening en de directe kosten van je aanstelling.'}
 }
 return modWorldLicence.permit11(w,t,'coach',upfront,pay-(current?.renew22?.pay??current?.pay??0))
}
function managerCost21(w,t){
 const c=coachContract11(w,t);
 return c?.club===t.id?Math.max(0,c.pay-(c.paidYear===w.year?c.paid||0:0)):wageBase21(w,t)
}
// The creditor may have moved on or returned to the staff since this wage
// was booked. Resolve the original person for ordinary and estate payments.
function creditCoach40(w,t,id,amount){
 if(!id)return;
 const boss=t?.boss20?.id===id?t.boss20:t?.assistant40?.id===id?t.assistant40:hall32.live(w).get(id)?.b;
 if(boss)boss.earned21=modWorldFinance.round9((boss.earned21||0)+amount)
}
// Debt remains on the balance sheet until wages actually change hands.
// Revisit in booking order after new receipts, including season settlement.
function settleSalary22(w,t,redeem=false){
 if(!t.unpaid22?.length||t.insolvent22)return;
 for(const bill of t.unpaid22){
  if(bill.settlement34){
   if(!redeem&&!modWorldCoachFinance.expired(w,bill.settlement34))continue;
   delete bill.settlement34;
  }
  const n=Math.min(bill.amount,Math.floor(t.cash*1000+1e-7)/1000);
  // Later settlement offers may still expire even with an empty treasury.
  if(n<=0)continue;
  if(bill.user&&!payPrivate21(w,n,bill.text,t.id))throw Error('Privérekening niet beschikbaar');
  post20(t,'coach21',-n);t.cash=modWorldFinance.round9(t.cash);
  t.flows.coach21=modWorldFinance.round9(t.flows.coach21);
  if(bill.text==='Salaris'||bill.text==='Interim')t.flows.coachPaid11=modWorldFinance.round9((t.flows.coachPaid11||0)+n);
  if(!bill.user)creditCoach40(w,t,bill.id,n);
  bill.amount=modWorldFinance.round9(bill.amount-n)
 }
 t.unpaid22=t.unpaid22.filter(b=>b.amount>0);
 t.salaryDue22=modWorldFinance.round9(t.unpaid22.reduce((s,b)=>s+b.amount,0))
}
function payCoach21(w,t,c,text,amount,user,boss=t.boss20,settlement34=null){
 if(!amount)return;
 if(!Number.isSafeInteger(Math.round(amount*1000))||modWorldFinance.round9(amount)!==amount||amount<0||c.club!==t.id)throw Error('Ongeldige trainersboeking');
 const bill={year:w.year,day:w.day,text,amount,user,id:user?'me':boss?.id};
 if(settlement34){bill.settlement34=settlement34;w.private21.settlementDue34=true}
 (t.unpaid22??=[]).push(bill);
 settleSalary22(w,t);
 if(t.salaryDue22&&(user||t.id===w.owner21?.active))modWorldMarket.note(w,t.name+' · '+modWorldMarket.cash(t.salaryDue22)+' aan trainersvergoedingen staat nog open.');
}
function payroll21(w,portion=1,only=null){
 for(const t of only?[only]:Object.values(w.teams)){
  if(t.insolvent22)continue;
  const user=t.id===w.club&&!w.unemployed20,c=user?w.private21?.contract:t.boss20?.deal21;
  if(c?.club!==t.id||c.start>w.year||c.until<w.year)continue;
  if(c.paidYear!==w.year){c.paidYear=w.year;c.paid=0}
  const due=dueSalary10(w,c,portion);
  if(due>0){payCoach21(w,t,c,'Salaris',due,user);c.paid=modWorldFinance.round9(c.paid+due)}
 }
}
function managerExit21(w,t,reason){
 const boss=t.boss20,c=boss?.deal21;
 if(!reason||!c||c.club!==t.id||c.released)return;
 modWorldCoachFinance.exit(w,t,c,false);
}
function canTalk21(w,t){
 return !!t&&!w.custom&&!t.insolvent22&&!t.pending22&&!w.private21?.next&&!w.jobOffer?.signed&&
  (t.id===w.club&&!w.unemployed20&&t.id!==w.owner21?.active||modWorldJobs.allowed(w,t)&&!!modWorldCoachTalk.current(w,t.id))
}
const questions21={policy:['evenwicht','kas bewaken','investeren'],style:['flexibel','aanvallen','controle'],plan:['balans','jeugd','ervaren kern','gerichte aankoop'],horizon:['ontwikkeling','direct resultaat'],target:['volgens plan','stap hoger']};
const moneyTerms21=['pay','sign','bonus','promote','title','europe','buy','exit'];
function validateTerms21(c){
 return c&&moneyTerms21.every(k=>Number.isSafeInteger(c[k])&&c[k]>=0&&c[k]<=1000000)&&c.pay>0&&[1,2,3,4].includes(c.years)&&[0,1,2].includes(c.freedom)&&typeof c.extend==='boolean'&&Object.entries(questions21).every(([k,l])=>l.includes(c[k]))
}
// A cup win can qualify a lower-tier champion for Europe in the same
// season as promotion. The top tier has no promotion and the waiting
// competition has no title bonus. Once the first tier is known, count
// signing money only in that season. A later season may be in tiers 2–4.
function peakExtras10(c,firstTier){
 const always=c.bonus+c.europe+(c.stay34||0)+(c.cup34||0);
 const opening=c.sign+(firstTier===0?0:c.promote)+(firstTier===4?0:c.title);
 return always+Math.max(opening,c.years>1||c.extend?c.promote+c.title:0)
}
// A response is only a quote. Only coach-talk.sign may bind the parties.
function coachDeal21(w,id,inputs,argument=0){
 const t=w.teams[id],a=private21(w);
 if(!canTalk21(w,t))return {error:'Dit gesprek is niet meer beschikbaar.'};
 const same=t.id===w.club&&!w.unemployed20,current=a.contract,first=a.first34===id;
 const today=first||!w.finished&&inputs?.start===w.year&&!same;
 if(today&&!first&&!modWorldCoachTalk.current(w,id)?.now)return {error:'Het bestuur bespreekt alleen een start na dit seizoen.'};
 const standard=draftCoach21(w,t,w.year+Number(!today),applicant10(w)),terms={...standard};
 if(!validateTerms21(inputs)||!modWorldCoachTalk.validExtras(inputs))return {error:'Controleer bedragen en looptijd.'};
 for(const k of [...moneyTerms21,...Object.keys(questions21),'freedom','extend','years','fullExit','raise34','cut34','stay34','cup34'])terms[k]=inputs[k]??standard[k];
 if(terms.fullExit)terms.exit=0;
 terms.until=terms.start+terms.years-1;
 if(terms.sign&&a.contracts.some(x=>x.club===id&&x.start===w.year&&x.ended===w.year))return {error:'Bij terugkeer in hetzelfde seizoen biedt de club geen tweede tekengeld. Zet dit bedrag op nul.'};
 if(same&&!first&&current.until>terms.until)return {error:'Een verlenging kan je lopende contract niet verkorten.'};
 if(same&&!first&&terms.sign&&current.until===terms.until)return {error:'Vraag alleen tekengeld als je minimaal één nieuw seizoen vastlegt.'};
 if(same&&!first&&modWorldJobs.dismissal(w))return {error:'De directie neemt na dit seizoen afscheid.'};
 const b=t.board20,base=standard.pay,person=hall32.me(w);
 const trust=same&&!first?modWorldBoard.boardReport(w).trust:50;
 const fit={skills:person.craft32,score:(first?0:modWorldJobs.suitability(w,t,person))+(trust-50)*.29+argument};
 const buyout=!same&&current?.until>=terms.start&&!w.unemployed20&&!modWorldJobs.dismissal(w)?current.buy:0;
 const plan=terms.plan==='jeugd'?b.youth*(fit.skills.youth-55)*.32:terms.plan==='ervaren kern'?b.immediate*2-2*b.youth:terms.plan==='gerichte aankoop'?b.investment*4-2:0;
 const fitPolicy=terms.policy==='kas bewaken'?b.finance*4-2:terms.policy==='investeren'?(b.risk+b.investment-b.finance-.5)*3:0;
 const horizon=terms.horizon==='direct resultaat'?b.immediate*4-2:b.growth*4-2;
 const style=terms.style==='flexibel'?0:(t.style-.5)*(terms.style==='aanvallen'?6:-6);
 const score=fit.score+plan+fitPolicy+horizon+style+(terms.target==='stap hoger'&&modWorldBoard.higherRank45(w,t)?1:0);
 const cap=base*bound20(1.20+score*.012+.13*b.ambition-.1*b.negotiation-.05*(terms.years-2)-.08*(terms.freedom-1)+(terms.extend?0:.03),.73,1.76);
 // Signing money is due in full on day one. A coach can leave or
 // renegotiate next year, so later years cannot fund this first payment.
 // Assess new employers and extensions against the same first-year budget.
 const liability=terms.pay+terms.sign+.38*terms.bonus+.14*terms.promote+.1*terms.title+.15*terms.europe+.1*terms.exit+.50*terms.stay34+.12*terms.cup34+
  terms.pay*((terms.fullExit?.09*terms.years:0)+terms.raise34*.004-terms.cut34*.0015);
 // Expected cost alone would allow an oversized success fee at a club
 // likely to qualify. Also reserve for the highest payable combination,
 // using the board's normal bonus package as its contingency allowance.
 const movement=w.finished?modWorldBoard.projected(w,t):null;
 const firstTier=movement?t.division+Number(movement.down)-Number(movement.up):null;
 const funded=cap+peakExtras10({...standard,years:terms.years,extend:terms.extend},firstTier);
 const peak=terms.pay+peakExtras10(terms,firstTier);
 const upfront=terms.sign+buyout,available=Math.max(0,Math.floor(t.cash*.2)-due20(w,t));
 const abort=message=>({refused:true,message});
 if(same&&!first&&trust<33)return abort('Ook met een lager salaris ontbreekt het vertrouwen in onze samenwerking.');
 if(!first&&score< -12)return abort('Je ervaring en laatste prestaties passen onvoldoende bij de vacature.');
 if(buyout>available)return abort('De club kan de afkoopsom van je huidige contract niet dragen.');
 if(terms.sign&&liability>cap*2.35)return abort('Het volledige tekengeld is bij aanvang verschuldigd. Met je salaris en premies gaat dat ver boven onze begroting voor het eerste seizoen.');
 if(liability>cap*2.35||terms.exit>base*3||terms.buy>base*5)return abort('Je eisen liggen te ver boven de begroting.');
 if(peak>funded*2.35)return abort('De maximale uitbetaling in een succesvol seizoen gaat ver boven onze begroting.');
 const risk=terms.years>2&&terms.fullExit&&b.patience<.6||!first&&trust<44&&terms.years>1&&current?.until<=w.year;
 if(risk||peak>funded||liability>cap||upfront>available||terms.freedom===2&&(b.finance>b.risk+.28&&score<12)||terms.buy<base*.12){
  const counter={...terms,freedom:Math.min(1,terms.freedom),pay:Math.max(1,Math.floor(Math.min(terms.pay,cap*.82))),sign:Math.min(terms.sign,Math.floor(base*.07),available-buyout),buy:Math.max(terms.buy,Math.ceil(base*.2)),exit:Math.min(terms.exit,Math.floor(base*.25))};
  if(risk){counter.years=Math.max(1,(same?current?.until??w.year:w.year)-terms.start+1);counter.until=terms.start+counter.years-1;counter.fullExit=false}
  for(const key of ['bonus','promote','title','europe','cup34','stay34'])counter[key]=Math.min(terms[key],Math.floor(base*.14));
  const remaining=cap-counter.sign-.38*counter.bonus-.14*counter.promote-.1*counter.title-.15*counter.europe-.1*counter.exit-.50*counter.stay34-.12*counter.cup34-
   counter.pay*((counter.fullExit?.09*counter.years:0)+counter.raise34*.004);
  counter.pay=Math.max(1,Math.min(counter.pay,Math.floor(remaining),Math.floor(funded-peakExtras10(counter,firstTier))));
  if(counter.pay>remaining||counter.pay+peakExtras10(counter,firstTier)>funded)return abort('Zelfs het laagste vaste loon past met deze voorwaarden niet in de begroting.');
  const message=risk?'We willen eerst één seizoen zien hoe de samenwerking loopt. Kies voor een korter contract of minder bescherming bij ontslag.':
   terms.freedom>counter.freedom&&b.finance>b.risk+.28?'De financiële risico’s zijn te groot voor een ruim mandaat. We willen samen over aankopen beslissen.':
   terms.buy<base*.12?'We verlangen meer compensatie van een club die je tussentijds overneemt.':
   terms.sign>counter.sign?'Het hele tekengeld telt mee in het eerste seizoen. Dit bedrag en de volgende voorwaarden passen binnen onze begroting.':peak>funded?'Ook als alle haalbare premies tegelijk vallen, moeten we ze kunnen betalen. Bekijk ons tegenvoorstel.':'We willen de vaste kosten beperken en zeggenschap delen. Bekijk ons tegenvoorstel.';
  return {counter,buyout,message}
 }
 const termination=!same&&t.boss20?.deal21?.until>=terms.start?modWorldCoachFinance.severance(w,t.boss20.deal21):0;
 const permitted=coachPermit11(w,t,upfront+termination,terms.pay);
 if(!permitted.ok)return {error:permitted.reason};
 return {ok:true,terms,buyout,message:'Het bestuur gaat akkoord met dit pakket. Controleer de afspraken vóór je tekent.'};
}
// Sporting ambition determines how much *existing* free cash a board
// will risk on recurring contracts. No assumed revenue for winning back
// a place. A mandate may change spending authority but never move cash.
function careerSupport21(w,t){
 const human=t.boss20?.id==='me'||w.private21?.contract?.club===t.id&&!w.unemployed20;
 const a=human?w.private21:t.council24?.manager===t.boss20?.id?t.council24:null,c=human?a?.contract:t.boss20?.deal21,b=t.board20||{};
 const risk=t.fiscal42?.year===w.year?t.fiscal42.risk:b.risk??.5,finance=b.finance??.5,ambition=b.ambition??.5;
 const horizon=b.immediate??.5;
 const ordinary=.12+.52*risk+.12*ambition-.10*finance*(1-risk);
 const returnBid=t.change20===-1?(1-ordinary)*risk*ambition*horizon:0;
 const manager=!!c&&(!human||!w.unemployed20)&&c.club===t.id;
 const authority=manager?(c.freedom??1)-1+(a?.extra?.mandate?.year===w.year&&a.extra.mandate.club===t.id?1:0):0;
 const extra=key=>manager&&a?.extra?.[key]?.year===w.year&&a.extra[key].club===t.id?a.extra[key].value:0;
 const share=bound20(ordinary+returnBid+.072*authority+extra('reserve')+extra('wages')-.1*extra('solvency'));
 return {room:share,buffer:extra('reserve'),wages:extra('wages'),scout:extra('assistant'),risk,returnBid};
}
const brief24={
 results:'Hoe beoordelen jullie de resultaten en de vorm van de ploeg?',
 expectations:'Wat verwachten jullie dit seizoen en op langere termijn?',
 squadPlan:'Welke keuzes in de selectie vragen nu aandacht?',
 cooperation:'Hoe staat het met het vertrouwen en onze samenwerking?',
 futurePlan:'Hoe zien jullie mijn toekomst bij deze club?'
};
function briefReply24(w,t,a,key,r,f){
 const b=t.board20,goal=r.goals[0],open=a.promises.filter(x=>x.club===t.id&&!x.result);
 const unhappy=t.roster.filter(p=>p.mood17?.state>=2);
 const due=t.roster.filter(p=>p.contract===1&&!p.loan);
 const long=r.goals.find(x=>x.until>w.year);
 const place=r.played?'Na '+r.played+(r.played===1?' competitieduel':' competitieduels')+' staan we op plek '+r.rank+'. ':'De competitie is nog niet begonnen. ';
 const pressure=modWorldFinance.strain44(w,t)>0;
 const judgement=pressure?'De kas vraagt nu voorrang.':r.trust<43?'We willen eerst sportief herstel zien.':r.trust>=65?'Je hebt onze steun.':'We houden vast aan de afspraken.';
 switch(key){
  case 'results':return place+(r.played?(r.form<0?'De recente resultaten blijven achter. ':r.form>0?'De laatste resultaten helpen ons. ':'De laatste resultaten passen bij de verwachtingen. '):'')+'Hoofddoel · '+goal.label+'.';
  case 'expectations':return goal.label+'. '+(long?'Verder kijken we naar S'+long.until+' · '+long.label+'.':'Onze koers · '+vision20(b)+'.')+(pressure?' Bewaak ook de begroting.':'');
  case 'squadPlan':return unhappy.length?unhappy[0].name+' is ontevreden. Bespreek de rol en de speeltijd voordat de onrust toeneemt.':due.length?(due.length===1?'Het contract van '+due[0].name+' loopt af. Bespreek zijn toekomst.':due.length+' aflopende contracten. Bespreek de toekomst van '+due[0].name+'.'):t.roster.length<8?'De bank is krap bij uitval. Kijk naar betaalbare versterkingen.':b.youth>b.immediate?'Geef jonge spelers kansen als ze er klaar voor zijn.':'Bewaak de balans tussen de basis en de bank.';
  case 'cooperation':return 'Vertrouwen · '+r.trust+'/100. '+judgement+(open.length?' We komen terug op deze afspraak · '+open[0].terms+'.':r.agreements<0?' Eerdere afspraken wegen nog mee.':'');
  case 'futurePlan':return a.next?'Je volgende contract is al ondertekend.':a.resign?'We houden rekening met je vertrek.':a.contract?'Je contract loopt tot en met S'+a.contract.until+'. '+judgement+(a.contract.until===w.year?' Bespreek de voorwaarden bij je contract.':''):'Er staat geen lopend contract geregistreerd.';
 }
}
// AI directors and managers use the same evaluator, limits, deadlines and
// financial forecasts. Keep their mandates separate from the human ledger.
function boardScope24(w,t){
 const id=t.boss20.id;
 let a=t.council24;
 if(!a||a.manager!==id)a=t.council24={manager:id,trust:{},talks:[],promises:[],extra:{}};
 a.contract=t.boss20.deal21;
 return {...w,club:t.id,unemployed20:null,private21:a,target:t.assignment?.place??4,history:w.history.filter(x=>x.club===t.id)};
}
function councilDay24(w,t){
 if(!t.boss20?.deal21||t.boss20.id==='me'||t.insolvent22||t.pending22||t.id===w.owner21?.active||!t.board20||!t.roster.length)return;
 const prev=t.council24,delayed=prev?.manager===t.boss20.id&&prev.talks.find(x=>x.year===w.year&&x.due===w.day&&!x.closed);
 if(!delayed&&w.day!==12&&w.day!==84&&w.day!==164)return;
 let key;
 if(!delayed){
  const concern=t.roster.find(p=>p.mood17?.state>=2);
  const thin=t.roster.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day)).length<7;
  const exits=t.roster.filter(p=>p.contract===1&&!p.loan);
  if(modWorldFinance.strain44(w,t)>0)key='solvency';
  else if(w.day===84){
   if(t.support20<40&&t.roster.filter(p=>p.injuredUntil>w.day+8).length>=2)key='goal';
   else if(concern)key='squadPlan';
   else if(t.support20<40)key='results';
  }else if(thin)key='reserve';
  else if(exits.length&&exits.some(p=>overall(p)>=modCorePlayers.quality(t)))key='wages';
  else if(t.board20.youth>t.board20.immediate&&t.roster.some(p=>p.age<=21)&&w.day===12)key='project';
  if(!key||prev?.manager===t.boss20.id&&prev.talks.some(x=>x.year===w.year&&x.key===key))return;
 }
 const local=boardScope24(w,t),a=local.private21;
 if(delayed){key=delayed.key;delayed.closed=true}
 const row=askChair21(local,key,'',false,!!delayed);
 if(row.answer==='Tegenvoorstel'&&modWorldFinance.budgetForecast(w,t).closing>=0&&!modWorldFinance.strain44(w,t))askChair21(local,key,'',true);
 if(key==='squadPlan'){
  const p=t.roster.find(p=>p.mood17?.state>=2);
  if(p&&!p.rel21?.ask&&!p.mood17.promise20)relations21.request(w,t,p,'minutes');
 }
 a.talks.length=Math.min(10,a.talks.length);
}
const cashPledge45='Bij ‘Kas bewaken’ moet na de jaarafrekening minstens € 0 overblijven. We trekken het loon af dat de club al had moeten betalen aan spelers en trainers.';
const treasury45=p=>p.key==='solvency'||p.key==='reserve'||p.key==='wages';
// The decision to appoint or release a coach precedes the final cash
// settlement. Keep that meeting separate from the promise made to the
// outgoing board. These callbacks only live inside newSeason.
function councilScore45(w,t,a,user,points,weight,pending,closing){
 const id=t.id,manager=t.boss20.id,chair=t.board20.name,year=w.year;
 const base=(a.trust[id]||0)*.62;
 let done=false;
 function finish(){
  if(done)return;
  done=true;
  for(const p of pending){
   // Liquidation may already have retired the manager's contract and
   // promises. Never reward a funding injection into its successor.
   if(p.result)continue;
   if(t.insolvent22||t.withdrawn22===year||t.licence?.action==='bankrupt'&&t.licence.year===year+1){
    p.result='Vervallen bij faillissement';continue;
   }
   const b=t.ledger;
   if(b?.year!==year||!Number.isFinite(b.closing))throw Error('Ontbrekende jaarafrekening bij kasafspraak');
   // The book already includes all cash payments. Count only the
   // unpaid, matured remainder, not pending settlement proposals.
   const due=modWorldCoachFinance.arrears45(w,t);
   const cash=modWorldFinance.round9(b.closing),net=modWorldFinance.round9(cash-due),ok=net>=p.value;
   p.result=ok?'Nagekomen':'Gemist';points+=ok?2:-3;
   p.closing45={cash,due,net};
   if(user){
    const money=modWorldMarket.cash;
    modWorldMarket.note(w,t.name+' · Kasafspraak '+(ok?'nagekomen':'gemist')+'. Eindsaldo '+money(cash)+
     (due?', openstaand loon '+money(due)+', over '+money(net):'')+'.');
   }
  }
  if(user&&points)hall32.link(w,manager,'b',id+'|'+chair,Math.sign(points)*3,points>0?'Bestuursafspraken nagekomen':'Bestuursafspraken gemist',false,points);
  a.trust[id]=bound20(Math.round(user?base+points+weight:base+(points+weight)),-12,10);
 }
 if(pending.length)closing.push(finish);else finish();
}
function closeCouncil24(w,t,closing=[]){
 const a=t.council24;
 if(!a)return;
 if(a.manager!==t.boss20?.id){
  for(const p of a.promises||[])if(!p.result&&treasury45(p))p.result='Einde dienstverband';
  return;
 }
 if(t.boss20.id==='me'||!t.board20||t.insolvent22)return;
 const active=a.promises.filter(p=>!p.result),pending=[];
 let points=0,weight=0;
 if(t.pending22||!t.roster.length){
  // A missing fixture list supplies no sporting score, but this club
  // still closes its books and owes its current staff their pay.
  for(const p of active)if(treasury45(p)&&p.until<=w.year)pending.push(p);
  if(!pending.length)return;
 }else if(active.length){
  const r=modWorldBoard.boardReport(boardScope24(w,t));
  for(const p of active){
   if(p.until>w.year){if(p.key==='project')p.carried=(p.carried||0)+r.plan.count;continue}
   if(treasury45(p)){pending.push(p);continue}
   const ok=p.key==='project'?r.plan.count+(p.carried||0)>=p.value:r.goals[0].met;
   p.result=ok?'Nagekomen':'Gemist';points+=ok?2:-3;
  }
  weight=(r.trust-50)*.07;
 }
 councilScore45(w,t,a,false,points,weight,pending,closing);
 a.extra={};a.promises=a.promises.filter(p=>!p.result||p.until===w.year);
}
const topics21={results:"Resultaten",expectations:"Seizoensdoelen",squadPlan:"Selectiebeleid",cooperation:"Samenwerking",futurePlan:"Mijn toekomst",reserve:'Transferbudget',wages:'Salarisruimte',assistant:'Scoutingassistent',training:'Trainingsveld',scouting:'Scoutingcentrum',academy:'Jeugdopleiding',medical:'Medische post',stand:'Stadion',commerce:'Commerciële ruimte',retain:'Sleutelspeler houden',solvency:'Financieel herstel',goal:'Doel bijstellen',project:'Jeugdproject',mandate:'Meer zeggenschap',policy:'Beleid ter discussie'};
function roomMsg21(w,key,text,answer,more={}){
 const a=private21(w),t=w.teams[w.club],row={year:w.year,day:w.day,club:w.club,chair:t.board20.name,key,text,answer,...more};
 if(t.boss20?.id&&['Akkoord','Tegenvoorstel'].includes(answer))hall32.link(w,t.boss20.id,'b',t.id+'|'+t.board20.name,answer==='Akkoord'?3:1,topics21[key]||text,false,answer==='Akkoord'?2:1);
 a.talks.unshift(row);
 if(a.talks.length>180)a.talks.length=180;
 return row
}
function promise21(w,key,terms,value,years=1){
 const a=private21(w);
 if(a.promises.some(x=>x.key===key&&x.club===w.club&&!x.result))return;
 a.promises.unshift({year:w.year,until:w.year+years-1,club:w.club,key,terms,value});
}
function mandate21(w,source){
 const a=private21(w),c=a.contract;
 if(!c||c.club!==w.club||w.unemployed20||!source)return;
 const t=w.teams[w.club],r=modWorldBoard.boardReport(w);
 if(c.policy==='kas bewaken')promise21(w,'solvency','Houd bij de jaarafrekening minstens € 0 over na aftrek van opeisbaar, onbetaald loon',0);
 if(c.plan==='jeugd'&&t.roster.some(p=>p.age<=21))promise21(w,'project','Geef jeugdspelers samen vijf officiële speelbeurten',5);
 const rank=c.target==='stap hoger'&&modWorldBoard.higherRank45(w,t);
 if(rank)promise21(w,'goal',rank===1?'Word kampioen':'Eindig bij de beste '+rank,rank);
 if(c.plan==='gerichte aankoop'&&modWorldLoans.availablePlaces(w,t)>0&&t.cash>0)promise21(w,'new','Trek een versterking aan',t.roster.map(x=>x.id));
 if(c.horizon==='direct resultaat')promise21(w,'target','Haal het primaire bestuursdoel',1);
 if(c.policy==='investeren'&&t.cash>0&&modWorldFinance.budgetForecast(w,t).closing>0){
  a.extra??={};a.extra.reserve={year:w.year,club:t.id,value:.065}
 }
}
function settlementCareer21(w,reason,destination,closing=[]){
 const a=syncCareer21(w),old=w.teams[w.club],c=a.contract;
 if(a.settled===w.year)return;
 a.settled=w.year;
 payroll21(w);
 const claims=[];
 for(const t of Object.values(w.teams)){
  const user=t===old&&!w.unemployed20,o=user?c:t.boss20?.deal21;
  if(!o||o.club!==t.id||o.start>w.year||o.until<w.year)continue;
  const order=w.pyramid[t.country][t.division],place=order.indexOf(t.id)+1;
  if(!place||t.pending22||t.insolvent22||o.released)continue;
  // A legacy career already on its closing screen may have no recorded
  // mandate. Retain its old calculation only for this one settlement.
  const target=modWorldBoard.earnedGoal45(w,t,place)??(user?modWorldBoard.boardReport(w).goals[0]:
   {type:'rank',met:place<=order.slice().sort((x,y)=>modCorePlayers.quality(w.teams[y])-modCorePlayers.quality(w.teams[x])).indexOf(t.id)+1});
  claims.push({club:t.id,c:o,boss:t.boss20,user,target});
 }
 if(c){
  const report=modWorldBoard.boardReport(w),club=w.club,until=c.until;
  const pending=[];
  let points=0;
  for(const p of a.promises){
   if(p.result||p.club!==club)continue;
   if(p.until>w.year&&!destination&&!w.quit20&&!reason&&(until>w.year||a.next?.club===club||c.extend&&report.trust>=35-Math.round(old.board20.patience*6))){
    if(p.key==='project')p.carried=(p.carried||0)+report.plan.count;
    continue
   }
   if(treasury45(p)&&p.until<=w.year){pending.push(p);continue}
   const met=p.key==='project'?report.plan.count+(p.carried||0)>=p.value:p.key==='retain'?old.roster.some(x=>x.id===p.value&&x.contract>1):
    p.key==='goal'?report.rank<=p.value:p.key==='new'?old.roster.some(x=>!p.value.includes(x.id)):report.goals[0].met;
   const early=p.until>w.year;p.result=early?'Overgedragen':met?'Nagekomen':'Gemist';
   points+=early?0:met?2:-3
  }
  councilScore45(w,old,a,true,points,(report.trust-50)*.07,pending,closing);
  if(reason&&a.next?.club===club){
   modWorldCoachFinance.exit(w,old,a.next);
   a.contracts.unshift({...a.next,ended:w.year,reason:'Ontslag vóór verlenging'});
   delete a.next;
  }else if(reason&&until>w.year)modWorldCoachFinance.exit(w,old,c);
  if(destination&&destination!==club&&until>w.year&&!reason&&c.buy){
   post20(w.teams[destination],'coach21',-c.buy);post20(old,'coach21',c.buy)
  }
  if(!destination&&!w.quit20&&!reason&&!a.next&&until<=w.year){
   if(c.extend&&report.trust>=35-Math.round(old.board20.patience*6)){
    c.until++;c.extend=false;c.years++;a.contracts.unshift({...c,reason:'Verlengingsoptie'})
   }else w.quit20=true
  }
  if(destination||w.quit20||reason){
   const tenure=w.year-old.boss20.year+1;
   const status=reason?'Ontslag':destination?'Overstap':until<=w.year?'Einde contract':'Vertrek';
   const farewell=tenure>=6&&(old.boss20.cups||0)>1?'Een clubicoon neemt afscheid.':report.trust<38?'Het vertrouwen was weg.':tenure<=1?'Het blijft bij één seizoen.':'De club bedankt je voor de samenwerking.';
   roomMsg21(w,'departure',farewell,status);
   news20(w,'Trainers',old.name+' · '+status+'. '+farewell,club);
   a.contracts.unshift({...c,ended:w.year,reason:status})
  }
 }
 if(destination&&(w.unemployed20||w.teams[destination]!==old)){
  managerExit21(w,w.teams[destination],true);
  if(a.next?.club!==destination)a.next=draftCoach21(w,w.teams[destination],w.year+1,applicant10(w))
 }
 a.extra={};delete a.invite;
 return claims;
}
function startCareer21(w){
 const a=private21(w),t=w.teams[w.club],signed=a.next;
 if(signed&&signed.club===w.club&&signed.start===w.year&&!w.unemployed20){
  a.contract={...signed};a.contracts.unshift({...signed,reason:'Ondertekend'});
  modWorldCoachFinance.start(w,t,a.contract);
  if(signed.style!=='flexibel')t.style=signed.style==='controle'?.29:.74;
  modWorldMarket.note(w,'Trainer · je contract bij '+t.name+' loopt tot en met seizoen '+signed.until+'.');
 }
 delete a.next;delete a.resign;syncCareer21(w);
 if(a.contract?.start===w.year)mandate21(w,true);
}
// Judge the use of a facility independently of how the manager presents it.
// A long payback can still suit a patient board. No projected profit is
// assumed for training, rehabilitation or youth development.
function projectReview37(w,t,p,argument){
 const G=modWorldFacilities,b=t.board20,k=p.kind,health=G.state(t,k);
 const q=G.estimate(w,t,p),cost=p.cost+q.lost;
 const young=t.roster.filter(x=>x.age<=22).length;
 const hurt=t.roster.filter(x=>x.injuredUntil>w.day).length;
 const repairs=!p.add&&p.type!=='upgrade',commercial=q.income!=null&&!repairs;
 const term=G.horizon37(t,p);
 const cover=commercial?q.net*term/Math.max(1,cost):0;
 const need=health<82&&p.goal>health&&!p.add;
 const room=cost+2*Math.max(0,q.annual);
 const money=modWorldMarket.cash;
 const number=x=>Math.round(x).toLocaleString('nl-NL');
 let score=0,reason='';
 if(commercial){
  const crowd=G.attendance(t);
  const reach=q.extraFans>=1?number(q.extraFans)+' extra bezoekers per duel':'nauwelijks extra publiek';
  const base=q.sample?'Bij het huidige bezoek':'Volgens onze eerste marktschatting';
  const margin=q.net<0?'komen we jaarlijks '+money(-q.net)+' tekort':q.net>0?'houden we jaarlijks '+money(q.net)+' over':'spelen we quitte';
  reason=p.add?base+' verwachten we '+reach+' voor '+number(p.add)+' nieuwe plaatsen.':
   base+' '+margin+' op deze investering.';
  // A speculative expansion ties up capital and incurs expenses even if
  // the building itself is affordable. A full house alone proves no margin.
  score=bound20((cover-1)*(7+5*b.finance-3*b.risk),-15,10);
  if(p.add){
   const reliance=q.sample?q.constrained/q.sample:0;
   score-=(1-b.risk)*(5*bound20(1-q.extraFans/p.add,0,1)+3*(1-reliance));
   if(q.sample&&!q.constrained&&!q.extraFans)
    reason='Gemiddeld is '+number(crowd.fill*100)+'% bezet. Met alle '+number(G.seats(t))+' plaatsen beschikbaar verwachten we geen tekort.';
  }
  if(k==='stand'&&!p.add){
   const voice=G.comfortReview(t);
   const request=Math.min(1,voice.pressure);
   score+=request*(3+5*b.tradition);
   if(argument==='fans'){
    score+=request*6;
    reason=(request?'Supporters vragen om meer comfort. ':voice.known?'Het huidige comfort voldoet voor onze fans. ':'We hebben nog te weinig thuisduels om de vraag te beoordelen. ')+reason;
   }
  }
  if(argument==='return')score+=bound20((cover-.6)*6,-4,6);
  if(argument==='squad')score+=b.ambition*4-2;
 }else{
  if(argument==='youth')score=bound20(young*2+b.youth*7-4,-4,12);
  if(argument==='squad')score=b.ambition*7+Math.min(6,hurt*2)-2;
  const school=t.intake14?.year===w.year?t.intake14.players?.length||0:0;
  if(k==='academy'&&school)reason=school===1?'We begeleiden nu één speler in de opleiding.':'We begeleiden nu '+school+' spelers in de opleiding.';
  else if(k==='medical'&&hurt)reason=hurt===1?'Eén speler is nu geblesseerd.':'Er zijn nu '+hurt+' geblesseerden in de selectie.';
  else if(k==='scouting'&&argument!=='youth'){
   const due=t.roster.filter(x=>x.contract===1&&!x.loan).length;
   reason=due?'Met '+(due===1?'één aflopend contract':due+' aflopende contracten')+' willen we vervangers op tijd in beeld hebben.':'We hebben nu geen aflopende spelerscontracten.';
  }else if(argument==='youth'||k==='academy'||k==='training')reason=young===1?'Eén selectiespeler is 22 jaar of jonger.':young?'De selectie telt '+young+' spelers van 22 jaar of jonger.':'Alle selectiespelers zijn ouder dan 22.';
  else reason='Ons medisch centrum staat op niveau '+p.level+'. Ook preventie telt voor ons mee.';
 }
 if(repairs||argument==='state'&&need){
  reason='De technische staat is '+number(health)+'%. '+(need?'We kunnen die naar circa '+number(p.goal)+'% brengen.':'De voorziening werkt nog op volle sterkte.');
  if(argument==='state')score+=bound20((78-health)*.48,-7,14);
  if(repairs&&!need)score-=bound20((health-82)*1.1,0,16)*(1-b.risk*.5);
 }
 return {score,reason,room,cover,commercial};
}
function askChair21(w,key,player='',accept=false,scheduled=false,request37=null){
 const a=private21(w),t=w.teams[w.club],b=t.board20;
 if(w.custom||w.unemployed20||w.finished||!Object.hasOwn(topics21,key)||w.owner21?.active===w.club)return {error:'Geen gesprek mogelijk.'};
 const prior=a.talks.find(r=>r.key===key&&r.year===w.year&&r.club===w.club);
 const injuries=key==='goal'?t.roster.filter(p=>p.injuredUntil>w.day+8).length:0;
 const newAbsences=injuries>=2&&injuries>(prior?.injuries??0)&&prior?.answer==='Afgewezen';
 const repeat=!newAbsences&&prior&&prior.chair===b.name&&prior.player===player&&w.day-prior.day<10;
 const r=modWorldBoard.boardReport(w),f=modWorldFinance.budgetForecast(w,t),q=modCorePlayers.quality(t),income=f.income;
 const playerObj=t.roster.find(p=>p.id===player&&!p.loan);
 if(accept&&(!prior||prior.answer!=='Tegenvoorstel'))return {error:'Dit voorstel geldt niet meer.'};
 if(prior?.due!=null&&!prior.closed&&!scheduled)return {error:'Het bestuur bespreekt dit op dag '+prior.due+'.'};
 if(accept&&(prior.chair!==b.name||prior.player!==player))return {error:'Laat de huidige voorzitter het voorstel opnieuw beoordelen.'};
 if(!scheduled&&!accept&&repeat&&(Object.hasOwn(brief24,key)||Math.abs(t.cash-prior.cash)<Math.max(1,income*.1)))return {error:'Besproken op dag '+prior.day+'. Probeer later opnieuw bij nieuwe omstandigheden.'};
 const record=(answer,text,fields={})=>roomMsg21(w,key,text,answer,{player,cash:t.cash,...(key==='goal'?{injuries}:{}),...fields});
 if(Object.hasOwn(brief24,key))return record('Besproken',briefReply24(w,t,a,key,r,f));
 const outcome=msg=>record('Afgewezen',msg);
 const extra=a.extra??={};
 if(extra[key]?.year===w.year&&extra[key]?.club===t.id)return outcome(Object.hasOwn(modWorldFacilities.buildings,key)?'We hebben dit seizoen al een investering voor deze afdeling goedgekeurd.':'De afgesproken ruimte is al beschikbaar.');
 const project=accept?prior.alternative37:scheduled?prior?.request37:request37;
 const kind=project?.type||'upgrade',argument=project?.argument;
 let review;
 const ask=modWorldFacilities.buildingProposal(w,t,key,kind),cost=ask?.cost||(key==='assistant'?Math.max(1,Math.round(income*.009)):0);
 const money=modWorldMarket.cash;
 if(Object.hasOwn(modWorldFacilities.buildings,key)){
  const G=modWorldFacilities;
  if(!ask||ask.reason||accept&&!project)return outcome(ask?.reason||'Dit ontwerp is vervallen.');
  if((scheduled||accept)&&project?.cost!=null&&(project.cost!==cost||
    project.target!=null&&project.target!==ask.target||project.add!=null&&project.add!==ask.add))
   return outcome('Het plan of de raming is veranderd. Vraag een nieuwe offerte aan.');
  const books=modWorldLicence.report11(w,t);
  const spend=Math.min(books.forecast,t.cash-books.reserve)-books.expenses*(.2+.22*b.finance-.15*b.risk);
  review=projectReview37(w,t,ask,argument);
  const tight=review.room>spend;
  if(accept&&ask.add&&review.cover<=0)return outcome(review.reason+' Het kleinere vak dekt nu ook de extra lasten niet meer.');
  if(!accept&&(tight||kind==='tier'&&review.cover<1)){
   const altType=kind==='tier'?'section':kind==='renew'?'part':'repair';
   const alt=G.buildingProposal(w,t,key,altType);
   if(alt&&!alt.reason&&alt.cost<cost&&(alt.add||G.state(t,key)<78)){
    const plan=projectReview37(w,t,alt,argument);
    if(plan.room<=spend&&alt.cost<=f.closing&&(!alt.add||plan.cover>0&&(tight||plan.cover>review.cover))){
     const what=alt.add?alt.add.toLocaleString('nl-NL')+' extra plaatsen':G.works[altType].toLowerCase();
     return record('Tegenvoorstel',(tight?'We houden geld vrij voor de selectie.':review.reason)+
      ' We stellen '+what+' voor. Dat kost '+money(alt.cost)+' en duurt '+alt.days+' dagen. We vragen je de kas te bewaken. '+cashPledge45,
      {alternative37:{type:altType,cost:alt.cost,target:alt.target,add:alt.add,argument}});
    }
   }
  }
  if(tight)return outcome('Na reservering voor lonen en termijnen hebben we '+money(Math.max(0,spend))+
   ' ruimte. Met de bouw en de extra lasten willen we '+money(review.room)+' kunnen opvangen.');
 }
 if(key==='assistant'){
  const consent=modWorldLicence.permit11(w,t,'project',cost,0);
  if(!consent.ok)return outcome(consent.reason)
 }
 if(cost&&(cost>t.cash||f.closing-cost<0))return outcome('De verwachte kas dekt dit project niet.');
 if(key==='retain'&&(!playerObj||playerObj.contract!==1))return outcome('Alleen een aflopend eigen contract komt in aanmerking.');
 if(key==='goal'&&(r.goals[0].met||t.division===4))return outcome('Dit doel kan nu niet worden aangepast.');
 const pressure=bound20((f.closing-cost)/Math.max(1,income),-1,1);
 const focus={reserve:b.investment,wages:b.risk,assistant:b.growth,training:b.investment,scouting:b.growth,academy:b.youth,medical:b.skill,stand:b.business,commerce:b.business,retain:b.tradition,solvency:b.finance,goal:b.patience,project:b.youth,mandate:1-b.immediate,policy:b.patience}[key];
 const reputation=t.boss20?.id==='me'?modWorldJobs.reputation17(w,r):t.boss20?.reputation??t.manager;
 // Past commitments already enter the report. Only carry the part not yet reflected there.
 const credit=hall32.affinity(w,t.boss20?.id,t.id)*.4+(a.trust[w.club]||0)-r.agreements*.63+bound20(reputation-q,-10,10)*.6;
 const score=(review?.score??0)+(r.trust-50)*.63+credit+(focus-.5)*27+pressure*9-(b.finance-.5)*4+((key==='solvency'&&pressure<.1)?16:0);
 if(['wages','reserve','mandate'].includes(key)&&(pressure<=0||modWorldFinance.strain44(w,t)>0))return outcome('Eerst moeten de betalingen gedekt zijn en de prognose voldoende ruimte bieden.');
 if(review&&!accept){
  if(score< -6||score<0&&(scheduled||w.day>=end16(w)-6))
   return outcome(review.reason+' '+(r.trust<43?'We willen eerst betere resultaten zien.':focus<.35?'Dit past minder goed bij onze koers.':'We houden die '+money(cost)+' liever beschikbaar voor de selectie.'));
  if(score<0)return record('Uitgesteld',review.reason+' We wegen de kosten nog af tegen de ruimte voor de selectie. Op dag '+(w.day+5)+' hoor je ons besluit.',
   {due:w.day+5,request37:{type:kind,cost,argument,target:ask.target,add:ask.add}});
 }else if(!review){
  if(score< -6)return outcome(r.trust<43?'We willen eerst betere resultaten zien.':focus<.35?'Dit past niet bij onze huidige koers.':'De financiële ruimte is onvoldoende.');
  if(score<0&&!scheduled&&!accept&&w.day<end16(w)-6)return record('Uitgesteld','De directie bespreekt dit over vijf dagen opnieuw.',{due:w.day+5});
 }
 if(score<7&&!accept&&['wages','reserve','mandate','project'].includes(key))return record('Tegenvoorstel','We willen dit doen als je de kas bewaakt. '+cashPledge45);
 if(key==='project'&&w.fixtures.filter(f=>!f.sc&&f.type!=='friendly'&&[f.h,f.a].includes(t.id)).length<6)return outcome('Te weinig duels voor een volledig jeugdtraject.');
 if(key==='project'&&!t.roster.some(p=>p.age<=21))return outcome('Er is nog geen geschikte jeugdspeler.');
 if(key==='goal'){
  const g=t.assignment.goals[0],victims=injuries;
  if(victims<2&&modCorePlayers.quality(t)>=r.plan.q-3&&!modWorldFinance.strain44(w,t))return outcome('De selectie en de financiën zijn voldoende voor het afgesproken doel.');
  if(g.type==='rank'&&g.target<6){g.target++;w.target=g.target;g.label='Eindig in de top '+g.target}
  else if(g.type==='points'&&g.target>10){g.target-=2;g.label='Haal '+g.target+' competitiepunten'}
  else return outcome('Er is geen verdedigbaar alternatief voor dit doel.');
  // Only an accepted revision by the board replaces the annual mandate.
  t.objective45={year:w.year,type:g.type,target:g.target};
 }
 if(ask&&!modWorldFacilities.buildFacility(w,t,key,kind))return outcome('Project inmiddels niet meer uitvoerbaar.');
 if(key==='assistant')post20(t,'staff20',-cost);
 if(key==='retain')promise21(w,key,'Verleng met '+playerObj?.name+' en houd hem bij de club',player);
 if(key==='project')promise21(w,key,'Minstens zes officiële speelbeurten voor de jeugd in twee seizoenen',6,2);
 if(key==='solvency'||accept)promise21(w,'solvency','Houd bij de jaarafrekening minstens € 0 over na aftrek van opeisbaar, onbetaald loon',0);
 if(key==='mandate'&&!accept)promise21(w,'target','Haal het primaire bestuursdoel',1);
 if(key==='policy'&&!a.invite)a.invite={year:w.year,day:w.day,topic:'policy',text:'Welke koers wil je met ons inslaan?'};
 extra[key]={year:w.year,club:t.id,value:key==='wages'?.09:key==='reserve'?.13:key==='retain'?player:1};
 if(ask){
  const basis=accept?'De afspraak over de kas geldt ook voor dit voorstel.':review.commercial&&review.cover<1?'We willen vooruitlopen op groei.':'';
  const plan=ask.add?'voor '+ask.add.toLocaleString('nl-NL')+' extra plaatsen':kind==='upgrade'?'voor niveau '+ask.target:'voor het herstel';
  return record('Akkoord',review.reason+(basis?' '+basis:'')+' We reserveren '+money(cost)+' '+plan+'. Het werk begint vandaag.');
 }
 return record('Akkoord',{
 reserve:'Er mag meer uit de kas naar aanwinsten. De kas zelf verandert niet.',wages:'Een groter deel van de reserve mag toekomstige lonen dekken.',assistant:'De assistent verkort de resterende scoutingopdrachten dit seizoen.',retain:'We reserveren extra loonruimte voor '+playerObj?.name+'. Doe zelf een verlengingsvoorstel.',mandate:'Je krijgt dit jaar meer ruimte voor aanwinsten.',project:'Jeugd krijgt voorrang. We evalueren de speelbeurten bij de jaarafsluiting.',solvency:'We reserveren meer kasgeld. Je kasafspraak staat bij het overleg.',policy:'Leg ons een alternatieve koers voor.',goal:t.assignment.goals[0].label
 }[key]||'Opgenomen in de afspraken.')
}
function checkChair21(w,report){
 const a=private21(w);
 if(w.unemployed20||w.owner21?.active===w.club||!a.contract||a.invite)return;
 const team=w.teams[w.club],trouble=report.trust<42;
 const finance=modWorldFinance.strain44(w,team)>0;
 const phase=report.played;
 const key=finance&&!a.talks.some(x=>x.club===w.club&&x.year===w.year&&x.key==='deficit')?'deficit':!a.next&&a.contract.until===w.year&&phase>=8?'future':trouble?'review':phase>=8&&w.teams[w.club].roster.some(x=>x.mood17?.state>=2)?'squad':'';
 if(!key||a.talks.some(x=>x.year===w.year&&x.club===w.club&&x.key===key))return;
 a.invite={year:w.year,day:w.day,topic:key,text:key==='deficit'?'De verwachte betalingen staan onder druk. Kunnen we een herstelafspraak maken?':key==='future'?'Het contract loopt af. Wil je over verlenging praten?':key==='review'?'Het resultaat baart ons zorgen. Wat is je herstelplan?':'De spelers vragen duidelijkheid. Welke afspraak kunnen we vastleggen?'};
 w.alert16=true;modWorldMarket.note(w,'Bestuur · '+a.invite.text+' Ga naar Overleg in de bestuurskamer.')
}
function stockMark22(w,id){
 const a=w.owner21?.portfolio[id],t=w.teams[id];if(!a||!t)return;
 const marks=a.prices22??=[],last=marks.at(-1);
 if(last&&last[0]===w.year&&last[1]===w.day)return;
 marks.push([w.year,w.day,ownerValue21(w,t).value]);
}
function careerDay21(w){
 if(w.custom)return;
 modWorldCoachFinance.tick(w);
 if(!w.private21)initCareer21(w);
 const week=Math.round(52*w.day/end16(w));
 if(week>0&&week<=52&&payDay11(w,week)===w.day){
  modWorldFinance.month11(w,week/52);
  payroll21(w,week/52);
  if(week%13===0&&week<52)for(const id of Object.keys(w.owner21?.portfolio||{}))stockMark22(w,id);
 }
 const a=private21(w);
 for(const request of a.talks.filter(x=>x.due!=null&&x.due<=w.day&&x.year===w.year&&x.club===w.club&&!x.closed)){
  request.closed=true;
  const r=askChair21(w,request.key,request.player,false,true);
  if(!r.error){modWorldMarket.note(w,'Bestuur · '+topics21[request.key]+' · '+r.answer+'. '+r.text);w.alert16=true}
 }
}
// Cost basis is weighted by the holding before every partial sale. A loss
// on a dissolved stake cannot remain parked in the unrealised total.
function equityResult21(w,total){
 const lots=new Map();
 for(const x of (w.owner21?.book||[]).slice().reverse()){
  const lot=lots.get(x.id)||{pct:0,basis:0};
  const qty=Number(x.what.match(/(\d+)%/)?.[1]||0);
  if(x.what.startsWith('Aankoop')||x.what.startsWith('Emissie')){lot.pct+=qty;lot.basis-=x.amount}
  if(x.what==='Oprichting'){lot.pct=100;lot.basis-=x.amount}
  if(x.what==='Kapitaalstorting')lot.basis-=x.amount;
  if(x.what.startsWith('Verkoop')&&lot.pct){lot.basis*=Math.max(0,1-qty/lot.pct);lot.pct-=qty}
  if(x.what==='Aandelen vervallen'){lot.basis=0;lot.pct=0}
  lots.set(x.id,lot)
 }
 const basis=[...lots.values()].reduce((s,v)=>s+v.basis,0),unrealised=total.value-basis;
 return {unrealised,realised:total.result-total.dividends-unrealised,basis}
}

// A portfolio never receives operating cash. Prices and entries use k€.
function owner21(w){
 return w.owner21??={portfolio:{},active:null,book:[],talks:[],refused:{},offers:{},foundings:[]}
}
const pct21=(w,id)=>w.owner21?.portfolio?.[id]?.pct||0;
const ownerOnly21=w=>!!w.unemployed20&&!!w.owner21?.active;
function ownerMatch21(w,f){return !!f&&!!w.owner21?.active&&(w.unemployed20||w.club!==w.owner21.active)&&[f.h,f.a].includes(w.owner21.active)}
function linked21(w,a,b){return !!(w.owner21&&a&&b&&a!==b&&((pct21(w,a)&&pct21(w,b))||(!w.unemployed20&&[a,b].includes(w.owner21.active)&&[a,b].includes(w.employer22||w.club)&&w.owner21.active!==(w.employer22||w.club))))}
// Saves before personal finances have neither journal. Existing saves use k€.
// Check the recorded amounts in whole euros without repricing past dealings.
function reconciledOwner21(w){
 const a=w.private21,z=w.owner21,book=z?.book??[];
 if(!a)return !book.length&&!Object.keys(z?.portfolio||{}).length&&!z?.foundings?.length;
 if(!Array.isArray(a.entries)||!a.balance||typeof a.balance!=='object'||Array.isArray(a.balance)||!Array.isArray(book))return false;
 const euros=n=>{
  if(!Number.isFinite(n))return NaN;
  const v=Math.round(n*1000);
  return Number.isSafeInteger(v)&&Math.abs(v/1000-n)<1e-7?v:NaN;
 };
 let cash=0,earned=0;
 const categories=new Map(),settlements=[];
 for(let i=a.entries.length-1;i>=0;i--){
  const row=a.entries[i];if(!Array.isArray(row))return false;
  const [year,day,what,sum,balance,club]=row,amount=euros(sum);
  if(!Number.isSafeInteger(year)||year<1||!Number.isSafeInteger(day)||day<0||typeof what!=='string'||!what||!amount)return false;
  cash+=amount;
  if(!Number.isSafeInteger(cash)||cash<0||euros(balance)!==cash)return false;
  if(club){
   if(!Object.hasOwn(w.teams,club)&&!w.defunct22?.[club])return false;
   if(amount>0){earned+=amount;categories.set(what,(categories.get(what)||0)+amount)}
  }else if(/^(?:Aankoop \d+%|Emissie \d+%|Verkoop \d+%|Oprichting|Kapitaalstorting|Dividend) · /.test(what))settlements.push(row);
 }
 if(euros(a.cash)!==cash||euros(a.earned)!==earned||Object.keys(a.balance).length!==categories.size)return false;
 for(const [what,n] of categories)if(!Object.hasOwn(a.balance,what)||euros(a.balance[what])!==n)return false;
 const stakes=new Map(),dividends=new Map(),founded=new Set();
 let j=0;
 for(let i=book.length-1;i>=0;i--){
  const x=book[i];
  if(!x||typeof x.what!=='string'||typeof x.id!=='string'||!w.teams[x.id]&&!w.defunct22?.[x.id])return false;
  const {id,what,year,day}=x,amount=euros(x.amount),held=stakes.get(id)||0;
  if(!Number.isSafeInteger(year)||year<1||!Number.isSafeInteger(day)||day<0||!Number.isSafeInteger(amount))return false;
  if(what==='Aandelen vervallen'){
   if(amount!==0||!held)return false;
   stakes.delete(id);continue;
  }
  const row=settlements[j++];
  if(!row||row[0]!==year||row[1]!==day||row[2]!==what+' · '+(w.teams[id]||w.defunct22[id]).name||euros(row[3])!==amount)return false;
  const deal=/^(Aankoop|Emissie|Verkoop) ([1-9]\d?|100)%$/.exec(what);
  if(deal){
   const buy=deal[1]!=='Verkoop',after=held+(buy?1:-1)*Number(deal[2]);
   if(after<0||after>100||buy!==(amount<0))return false;
   if(after)stakes.set(id,after);else stakes.delete(id);
  }else if(what==='Oprichting'){
   if(held||amount>=0||founded.has(id)||!(w.teams[id]||w.defunct22[id]).founded21)return false;
   founded.add(id);stakes.set(id,100);
  }else if(what==='Kapitaalstorting'){
   if(held<=50||amount>=0)return false;
  }else if(what==='Dividend'){
   if(!held||amount<=0||dividends.get(id)===year)return false;
   dividends.set(id,year);
  }else return false;
 }
 if(j!==settlements.length||stakes.size!==Object.keys(z?.portfolio||{}).length||founded.size!==(z?.foundings?.length||0))return false;
 for(const [id,n] of stakes)if(pct21(w,id)!==n)return false;
 return true;
}
function validOwner21(w,teams){
 const z=w.owner21;
 if(!reconciledOwner21(w))return false;
 const applicants=w.applicants11??[];
 if(!Array.isArray(applicants)||new Set(applicants).size!==applicants.length||
    applicants.some(id=>!/^c[1-9]\d{6,}$/.test(id)||!w.teams[id]?.applicant11||w.teams[id].founded21)||
    teams.some(t=>t?.applicant11&&(!applicants.includes(t.id)||!Object.hasOwn(modWorldCompetitions.initialCo,t.country))))return false;
 const ordinary=272+applicants.length;
 if(!z)return teams.length===ordinary;
 if(!z.portfolio||!Array.isArray(z.foundings)||!Array.isArray(z.book)||!Array.isArray(z.talks)||!z.refused||!z.offers)return false;
 const added=teams.filter(t=>t?.founded21);
 if(new Set(z.foundings).size!==z.foundings.length||added.length+Object.keys(w.defunct22||{}).length!==z.foundings.length||teams.length!==ordinary+added.length||z.foundings.some(id=>!w.teams[id]?.founded21&&!w.defunct22?.[id]?.founded21)||added.some(t=>!z.foundings.includes(t.id)||!Object.hasOwn(modWorldCompetitions.initialCo,t.country)||!/^c[0-9]+$/.test(t.id)))return false;
 for(const {founded21:k} of added)if((k.awayPattern42!=null||k.awayTrim42!=null)&&!validKit42(k)||
   k.wait42!=null&&k.wait42!==k.year)return false;
 for(const t of added)if(!/^#[a-f0-9]{6}$/i.test(t.founded21.colour)||!/^#[a-f0-9]{6}$/i.test(t.founded21.trim)||!['Streep','Ruit','Ster','Bal','Kroon'].includes(t.founded21.mark))return false;
 for(const c in modWorldCompetitions.initialCo)for(let d=0;d<5;d++)if(d<4&&modWorldCompetitions.division(w,c,d).length>8)return false;
 if(z.active&&pct21(w,z.active)<=50)return false;
 return Object.entries(z.portfolio).every(([id,a])=>Object.hasOwn(w.teams,id)&&a&&Number.isInteger(a.pct)&&a.pct>0&&a.pct<=100&&(a.prices22==null||Array.isArray(a.prices22)&&a.prices22.length<=5*w.year&&a.prices22.every(x=>Array.isArray(x)&&x.length===3&&x.every(n=>Number.isSafeInteger(n)&&n>=0)))&&(a.pct<=50||z.active===id));
}
function ownerValue21(w,t){
 const b=t.board20,L=t.ledger||{},r=t.rep20,base=modWorldFinance.marketIncome(w,t);
 // The purchase of a player is evidence of a price. Signing a free agent
 // is not evidence that a different club will immediately pay his list value.
 // Blend the observed fee into the estimated resale value as competitive
 // minutes accumulate. Never mark above our resale estimate after overpaying.
 const out=modWorldLoans.onLoan22(w,t),owned=t.roster.filter(p=>!p.loan).concat(out);
 let players=0,unproven=0;
 for(const p of owned){
  if(!(p.contract>0))continue;
  // The published player estimate can exceed the rights this owner holds.
  const price=Math.min(modWorldPrices.clause28(p),modCorePlayers.value(p)*(.42+.106*p.contract));
  let mark=price;
  const events=p.life20?.events||[];
  for(let i=events.length-1;i>=0;i--){
   const [year,day,kind,to,fee]=events[i];
   if(to!==t.id||!acquisition45(kind))continue;
   const minutes=(p.life20.years||[]).reduce((n,r)=>n+(r[0]>=year&&r[1]===t.id?r[4]:0),0);
   // Three games is the characteristic observation period. An unplayed
   // contract never jumps to list value simply because the calendar flips.
   const market=1-Math.exp(-minutes/270);
   mark=Math.min(price,fee)+(price-Math.min(price,fee))*market;
   unproven+=price-mark;
   break;
  }
  players+=mark-(p.sellOn&&w.teams[p.sellOn.club]?resaleShare(p,t.id,mark):0);
 }
 const balance=modWorldFinance.balance9(w,t),ground=balance.buildings;
 const income=.55*base+.45*(L.income||base)+(L.gate||0)*.7+(L.prizes||0)*.12;
 const brand=income*(.08+t.support20*.002+r.history*.002+r.sport*.002+r.world*.001);
 // One year forward. Loans end at season close, when players revert to
 // their parent club. Unpaid bills, deferred receipts and loan principal
 // enter the NAV once. Do not deduct principal repayment as an expense.
 const elapsed=bound20(portion11(w)),remaining=1-elapsed;
 let payroll=0;
 for(const p of t.roster)if(p.contract>0){
  const term=p.loan?.end42?modWorldLoans.remaining42(w,p):remaining;
  payroll+=52*wage(p)*(term*(p.loan?.share??1)+(!p.loan&&p.contract>1?elapsed:0))
 }
 for(const p of out)if(p.contract>0)payroll+=52*wage(p)*(remaining-(p.loan.end42?modWorldLoans.remaining42(w,p):remaining)*(p.loan.share??1)+(p.contract>1?elapsed:0));
 const coach=coachContract11(w,t);
 const renewal=w.private21?.next?.club===t.id?w.private21.next:coach?.renew22;
 const pay=(coach?.pay||0)*remaining+elapsed*(renewal?.pay??(coach?.until>w.year?coach.pay:0));
 const st=modWorldFinance.settlement(w,t);
 const normal=st.income+(t.pending22?0:modWorldFinance.middlePrize41(w,t)+modWorldFinance.gatePlan41(w,t)+modWorldFinance.sponsor9(w,t));
 const costs=payroll+pay+st.operating+st.maintenance+2+Math.round(base*(.008+t.manager*.000067))+
  (t.debt20||0)*.055+Math.max(0,-t.cash)*.04;
 const shortfall=modWorldFinance.round9(Math.max(0,costs-normal));
 const due=modWorldFinance.round9(balance.due+balance.debt+balance.salaryDue+(balance.playerDue||0)+balance.deferred+(balance.mediaAdvance44||0));
 const assets=players+ground+balance.claim+(balance.depot14||0)+(t.pending22?0:brand+income*.32);
 // The income effect of a possible change in level is partly reflected
 // before season close. Use the actual domestic market, not a price jump.
 const levels=w.strength[t.country],results=w.globe20?.clubs?.[t.id]||{};
 const wins=results.w||0,losses=results.l||0,games=wins+losses+(results.d||0);
 const edge=(wins-losses+((r.sport??t.prestige)-levels[t.division])*.18)/(games+6);
 const next=levels[t.division-Math.sign(edge)];
 const outlook=t.pending22||next==null?0:Math.round(.32*Math.min(1,Math.abs(edge))*(modWorldFinance.marketIncome(w,t,t.division-Math.sign(edge),true)-base));
 const nav=Math.max(0,assets+t.cash-due-shortfall+outlook);
 const value=t.insolvent22?0:Math.round(nav);
 const pressure=bound20((due+shortfall-t.cash)/Math.max(income,1),0,1.5);
 const held=pct21(w,t.id),association=t.owner20==='Ledenvereniging';
 const max=association||t.insolvent22||!value?0:100;
 // Control requires negotiating with the controlling shareholder. A club
 // in need of cash may accept a smaller premium. Never reprice past sales.
 // The larger premium for control is assessed once in shareQuote22.
 const premium=Math.max(1,1.008+.06*b.negotiation+.025*b.tradition-.13*pressure);
 const suspended=(w.owner21?.refused[t.id]||0)===w.year;
 return {value,outlook,shortfall,unproven:Math.round(unproven),players:Math.round(players),ground:Math.round(ground),income:Math.round(income),due,pressure,held,association,premium,max:suspended?0:Math.max(0,max-held),suspended}
}
// A new issue funds the club. The investor already owns a fraction of
// the pre-money value. Solve (held*value+deposit)/(value+deposit) for the
// requested final holding. Existing shares are diluted, never cashed out.
function issue11(w,t,confirm=false){
 if(!t||w.custom||w.finished||w.teams[t.id]!==t||t.insolvent22||t.pending22||t.founded21&&t.policy21||
    t.issue11?.year===w.year||t.watch11?.level<3||!t.watch11)return null;
 const v=ownerValue21(w,t),held=v.held;
 if(!v.max||held>=50||!v.value)return null;
 const gap=modWorldFinance.round9(Math.max((t.playerDue11||0)+(t.salaryDue22||0)-t.cash,-modWorldFinance.budgetForecast(w,t).closing));
 if(gap<=0)return null;
 const board=t.board20;
 const room=Math.min(v.max,50-held,Math.floor((100-held)*(1-board.tradition)/(2-board.finance*.5)));
 if(room<1)return null;
 const qty=Math.min(room,Math.ceil(gap*(100-held)/(v.value+gap))),pct=held+qty;
 const cost=Math.ceil(v.value*qty/(100-pct));
 if(!Number.isSafeInteger(cost)||cost<1)return null;
 const terms={held,qty,pct,cost,gap,value:v.value,affordable:(w.private21?.cash||0)>=cost};
 if(!confirm)return terms;
 if(!terms.affordable||confirm!==JSON.stringify([t.id,w.year,w.day,terms]))return null;
 if(!ownerEntry21(w,t,-cost,'Emissie '+qty+'%'))return null;
 const z=owner21(w),a=z.portfolio[t.id]??={since:w.year,pct:0,old:t.owner20};
 a.pct=pct;a.since=w.year;a.day=w.day;delete z.offers[t.id];chair21(w,t);
 modWorldFinance.accrue10(w,t);
 post20(t,'ownerCapital21',cost);clearArrears11(w,t);
 t.issue11={year:w.year,day:w.day,pct,qty,cost};
 stockMark22(w,t.id);
 news20(w,'Toezicht',t.name+' haalt '+modWorldMarket.cash(cost)+' op via een aandelenuitgifte. Het herstel wordt opnieuw beoordeeld.',t.id);
 return terms;
}
function shareQuote22(w,t,qty){
 const v=ownerValue21(w,t),board=t.board20,control=qty+v.held>50&&v.held<=50;
 const concession=control?Math.max(0,.14+.32*board.tradition+.13*board.ambition-.2*v.pressure):0;
 // The premium is for control of the club, even if a single share tips the balance.
 const ask=Math.ceil(v.value*(qty/100*v.premium+concession));
 const investor=modWorldCoachFinance.investors(w,t,v);
 const sale=Number.isSafeInteger(qty)&&qty>0&&qty<=investor.max?modWorldFinance.round9(investor.per*qty):0;
 return {control,ask,sale,investor}
}
function stake22(w,t){
 const pct=pct21(w,t.id),value=ownerValue21(w,t).value*pct/100;
 const entries=(w.owner21?.book||[]).filter(x=>x.id===t.id);
 const net=entries.reduce((s,x)=>s+x.amount,0);
 const dividends=entries.reduce((s,x)=>s+(x.what==='Dividend'?x.amount:0),0);
 const result=value+net,details=equityResult21({owner21:{book:entries}},{result,value,dividends});
 return {pct,value,dividends,result,...details}
}
function netOwner21(w){
 let value=0,dividends=0,net=0;
 for(const [id,a] of Object.entries(w.owner21?.portfolio||{}))value+=ownerValue21(w,w.teams[id]).value*a.pct/100;
 for(const x of w.owner21?.book||[]){net+=x.amount;if(x.what==='Dividend')dividends+=x.amount}
 return {value,dividends,result:value+net};
}
function ownerEntry21(w,t,amount,what){
 if(modWorldCoachFinance.balance44(w.private21?w.private21.cash:0,amount)==null||
    amount&&!modWorldDeals.payPrivate21(w,amount,what+' · '+t.name))return false;
 owner21(w).book.unshift({year:w.year,day:w.day,id:t.id,amount,what});return true;
}
function chair21(w,t){
 const z=owner21(w),a=z.portfolio[t.id];
 if(a.pct>50){
  const acquired=z.active!==t.id;
  z.active=t.id;
  if(acquired)talent29.takeScouts42(w,t);
  t.owner20=a.pct===100?'Privébezit · jij':'Consortium · jij hebt de meerderheid';
  t.policy21??={style:t.style,vision:'Balans',goal:'Opbouwen',transfer:null,cap:null,relation:50};
 }else{
  if(z.active===t.id){
   if(w.unemployed20||w.club!==t.id)talent29.leaveScouts42(w,t);
   z.active=null;delete t.policy21;delete t.desk42;delete t.offers22
  }
  t.owner20=a.old;
 }
 if(!a.pct)delete z.portfolio[t.id];
}
// A full block may need a new buyer. Identical circumstances within
// the season produce the same mandate. Reopening the dialog never draws
// new investors, adds to club funds or changes an existing valuation.
function takeover42(w,t){
 const a=w.owner21?.portfolio?.[t?.id];
 if(!a||w.teams[t.id]!==t||a.pct<=50||t.insolvent22||w.finished||w.custom)return null;
 const v=ownerValue21(w,t),investor=modWorldCoachFinance.investors(w,t,v);
 if(!investor.unlocked||!v.value)return null;
 const r=modCoreRandom.random(modCoreRandom.hash([w.seed,t.id,w.year,'overnamemandaat'].join('/')));
 const capital=modWorldCoachFinance.balance44(investor.cash,w.owner21.market42??0);
 if(capital==null)return null;
 const room=Math.max(0,v.income-v.shortfall);
 const support=Math.max(0,t.support20||0)/100;
 const pressure=Math.tanh((v.due+v.shortfall)/Math.max(1,v.value));
 const proceeds=v.ground+v.players+Math.max(0,t.cash)-v.due;
 const opportunity=room*(.4+support+r())+proceeds*(.55+.4*r());
 const offer=Math.min(capital,Math.floor(Math.min(v.value,opportunity)*(1-.4*pressure)*a.pct/100));
 return {pct:a.pct,capital,sale:Math.max(0,offer),year:w.year};
}
function sellControl42(w,t,expected){
 const q=takeover42(w,t);
 if(!q||!q.sale||expected!==q.sale)return 'Er is geen geldig overnamebod voor dit bedrag.';
 const z=w.owner21,stake=z.portfolio[t.id];
 const investor=modWorldCoachFinance.investors(w,t,ownerValue21(w,t));

 // Spend local buyers' savings first. Any balance comes out of a
 // separate acquisition fund. Neither payment enters the club treasury.
 const local=Math.min(q.sale,investor.cash);
 const CF=modWorldCoachFinance;
 const draft={...w,owner21:{...z,investors34:{...z.investors34}}};
 if(!CF.transfer(draft,t,-local,investor.cash)||!CF.take44(draft,CF.balance44(q.sale,-local))||
    !ownerEntry21(w,t,q.sale,'Verkoop '+q.pct+'%'))return 'De koopsom kon niet worden geboekt.';
 for(const k of ['investors34','market42','origins44'])z[k]=draft.owner21[k];
 (z.acquisitions42??=[]).push({...q,id:t.id,day:w.day});
 stake.pct=0;stake.old='Investeringsgroep';chair21(w,t);z.refused[t.id]=w.year;
 news20(w,'Bestuur',t.name+' is overgenomen. Het nieuwe bestuur respecteert de lopende contracten.',t.id);
 return 'Je hele belang is verkocht voor '+modWorldMarket.cash(q.sale)+'.';
}
function tradeOwner21(w,t,qty,bid){
 if(!t||w.teams[t.id]!==t||w.custom||!Number.isInteger(qty)||!qty)return 'Kies een heel percentage.';
 const v=ownerValue21(w,t),held=v.held,stake=held+qty;
 if(stake<0||stake>100)return 'Controleer je belang.';
 if(qty<0){
  const z=w.owner21;
  if(z.portfolio[t.id].since>=w.year||z.portfolio[t.id].since===w.year-1&&w.day<(z.portfolio[t.id].day||0))return 'De aandelen zijn tot een vol seizoen na aankoop geblokkeerd.';
  const {sale:amount,investor}=shareQuote22(w,t,-qty);
  if(amount<=0||!modWorldCoachFinance.transfer(w,t,-amount,investor.cash,
     ()=>ownerEntry21(w,t,amount,'Verkoop '+(-qty)+'%')))return 'Er is geen koper voor dit belang.';
  z.portfolio[t.id].pct=stake;chair21(w,t);z.refused[t.id]=w.year;
  return 'Verkocht voor '+modWorldMarket.cash(amount)+'.';
 }
 if(qty>v.max)return v.association?'Deze ledenclub geeft geen aandelen uit.':'De aandeelhouders gaan niet zo ver.';
 if(stake>50&&(w.jobOffer?.signed&&w.jobOffer.id===t.id||w.private21?.next?.club===t.id))return 'Rond eerst de lopende aanstelling bij deze club af.';
 if(stake>50&&w.owner21?.active&&w.owner21.active!==t.id)return 'Eén controlerend belang tegelijk. Verkoop eerst je meerderheid elders.';
 if(stake>50&&t.licence?.action==='bankrupt')return 'Wacht op de afronding van de doorstart.';
 if(!Number.isSafeInteger(bid)||bid<1)return 'Bied in hele duizenden euro’s.';
 const {ask:price,investor}=shareQuote22(w,t,qty);
 if(bid<price){
  const z=owner21(w);
  const n=z.offers[t.id]?.year===w.year?z.offers[t.id].n+1:1;
  z.offers[t.id]={year:w.year,n,price,qty};
  if(n>=3||bid<.55*price){z.refused[t.id]=w.year;return 'Het bod lag te laag. De eigenaar breekt de gesprekken af voor dit seizoen.'}
  return 'Tegenvoorstel voor '+qty+'% van de aandelen · '+modWorldMarket.cash(price)+'.';
 }
 if(!modWorldCoachFinance.transfer(w,t,bid,investor.cash,
    ()=>ownerEntry21(w,t,-bid,'Aankoop '+qty+'%')))return 'De koopsom kan niet uit het beschikbare vermogen worden betaald.';
 const z=w.owner21;
 if(stake>50){if(w.jobOffer?.id===t.id)delete w.jobOffer;for(const x of w.applications||[])if(x.id===t.id&&x.state==='In behandeling')x.state='Teruggetrokken'}
 const a=z.portfolio[t.id]??={since:w.year,pct:0,old:t.owner20};
 a.pct=stake;a.since=w.year;a.day=w.day;delete z.offers[t.id];chair21(w,t);if(!held)stockMark22(w,t.id);
 if(stake>50&&held<=50)news20(w,'Bestuur',t.name+' krijgt een nieuwe meerderheidsaandeelhouder.',t.id);
 return 'Je bezit nu '+stake+'%. De verkoper ontvangt de koopsom.';
}
function dividendLimit42(w,t){
 const b=t.ledger;
 if(!b||b.year!==w.year-1||w.finished||w.custom||t.insolvent22||t.pending22||t.owner20==='Ledenvereniging'||
    t.salaryDue22||t.playerDue11||t.watch11?.level>=3||t.dividend21===w.year||t.licence?.years||t.cash<=0||t.debt20>0)return 0;
 // Deposits, principal and advance tickets are not distributable profit.
 const profit=b.balance9?.profit??((b.net||0)-(b.ownerCapital21||0)-(b.takeover20||0)-(b.investor||0)-(b.rescue||0)-Math.max(0,b.principal20||0)-(b.liquidation||0));
 if(!(profit>0))return 0;
 const v=ownerValue21(w,t),plan=modWorldFinance.budgetForecast(w,t);
 const liabilities=Math.max(v.due,modWorldFinance.dueNow42(w,t));
 const room=Math.min(t.cash-liabilities,plan.prudent29)-plan.payroll*.5-plan.maintenance;
 return Math.max(0,Math.floor(Math.min(profit,room)));
}
function ownerDividend21(w,t){
 const a=w.owner21?.portfolio?.[t.id];
 if(!a||a.since>=w.year)return 0;
 return a.pct>50?dividendLimit42(w,t):distribution42(w,t);
}
function distribution42(w,t){
 const b=t.board20;
 // A return to shareholders competes with the next investment cycle.
 const appetite=Math.max(0,(b.business+b.finance-b.investment-b.growth)/2);
 return appetite?Math.floor(dividendLimit42(w,t)*appetite+1e-8):0;
}
function payDividend42(w,t,payout){
 const pct=pct21(w,t.id),share=modWorldFinance.round9(payout*pct/100);
 const cash=w.owner21?.investors34?.[t.id]??0;
 const other=modWorldCoachFinance.balance44(payout,-share);
 const left=modWorldCoachFinance.balance44(modWorldFinance.round9(t.cash),-payout);
 if(other==null||left==null||!modWorldCoachFinance.transfer(w,t,other,cash,
    ()=>!share||ownerEntry21(w,t,share,'Dividend')))return false;
 post20(t,'dividend21',-payout);t.cash=left;t.dividend21=w.year;
 return true;
}
function shareholderDay42(w,t){
 const a=w.owner21?.portfolio?.[t.id];
 if(w.teams[t.id]!==t||w.day!==1||t.policy21||a&&(a.pct>=50||a.since>=w.year))return;
 const payout=distribution42(w,t);
 if(!payout||!payDividend42(w,t,payout))return;
 // Some holders retain their share of the distribution for this club;
 // others commit it to acquiring a new interest. Never pledge it twice.
 const others=modWorldFinance.round9(payout-modWorldFinance.round9(payout*(a?.pct||0)/100));
 modWorldCoachFinance.allot42(w,t,modWorldFinance.round9(others*(1-t.board20.investment)));
}
function invest42(w,t,n,external=false){
 if(!t||w.teams[t.id]!==t||t.insolvent22||w.custom||!Number.isSafeInteger(n)||n<=0)return false;
 if(external){
  const cash=w.owner21?.investors34?.[t.id]??0;
  if(t.policy21||pct21(w,t.id)>=50||t.owner20==='Ledenvereniging'||n>cash||
    !modWorldCoachFinance.transfer(w,t,-n,cash))return false;
 }else if(pct21(w,t.id)<=50||w.owner21.active!==t.id||!ownerEntry21(w,t,-n,'Kapitaalstorting'))return false;
 modWorldFinance.accrue10(w,t);
 post20(t,'ownerCapital21',n);t.cash=modWorldFinance.round9(t.cash);clearArrears11(w,t);
 return true;
}
function ownerFund21(w,t,mode,n){
 const a=w.owner21?.portfolio?.[t?.id];
 if(!a||w.teams[t.id]!==t||t.insolvent22)return 'Je bezit geen actieve aandelen.';
 if(mode==='dividend'){
  const limit=ownerDividend21(w,t);
  if(n!=null&&(!Number.isSafeInteger(n)||n<0||n>limit||a.pct<=50&&n&&n!==limit))return 'Kies een geldige uitkering binnen de beschikbare winst.';
  const payout=n||limit,share=modWorldFinance.round9(payout*a.pct/100);
  if(!payout||!payDividend42(w,t,payout))return 'Geen uitkeerbare winst of onvoldoende vrije kas.';
  return 'Dividend ontvangen · '+modWorldMarket.cash(share)+'.';
 }
 if(a.pct<=50||!Number.isSafeInteger(n)||n<=0)return 'Een meerderheid en een positief bedrag zijn nodig.';
 if(mode==='debt'){
  const due=modWorldFinance.dueNow42(w,t)+(t.salaryDue22||0)+(t.playerDue11||0);
  if(n>(t.debt20||0)||n>t.cash-due)return 'Betaal eerst opeisbare termijnen en achterstallige lonen. Controleer ook de restschuld.';
  modWorldFinance.accrue10(w,t);post20(t,'principal20',-n);t.debt20-=n;return t.debt20?'Extra aflossing geboekt.':'Lening afgelost. Opgebouwde rente volgt bij de jaarafsluiting.';
 }
 if(mode!=='inject'||!invest42(w,t,n))return 'Controleer je persoonlijke vermogen.';
 return 'Het bedrag is als eigen vermogen geboekt, zonder extra aandelen.';
}
function openingOwner21(w,country){
 const id='c'+(272+(w.owner21?.foundings.length||0)),rating=bound20(Math.round(w.strength[country][4]-4),22,78);
 const t=modCorePlayers.teamFrom({id,country,name:'Club',rating,division:4,empty22:true},w.seed);
 t.facilities={maintenance:6,stand:0,training:0,medical:0,scouting:0,commerce:0};
 t.absent9=['academy','scouting','commerce'];t.academy=0;t.cash=0;t.support20=0;t.pending22=true;
 const fees={stadion:Math.round(modWorldFacilities.capacity[0]*.046),training:30,medisch:36,bondslicentie:modWorldFinance.licenceCost42};
 t.manager=modWorldCoachMarket.entrant25(w,'M'+w.seed+t.id);
 const base=modWorldFinance.marketIncome(w,{country,prestige:rating},4);
 const pay=interimPay10(w,t);
 const expenses=modWorldFinance.settlement(w,t);
 const running=expenses.operating+expenses.maintenance+Math.round(base*(.008+t.manager*.000067))+pay-accrual10(pay,portion11(w));
 return {club:t,fees,running,cost:Object.values(fees).reduce((a,b)=>a+b,0)}
}
const cuts42=['Banen','Dwars','Helften','Diagonaal','Effen'];
function validKit42(k){
 return cuts42.includes(k.pattern)&&cuts42.includes(k.awayPattern42)&&['Rond','Ruit','Schild'].includes(k.shape)&&
  [k.colour,k.trim,k.away,k.awayTrim42].every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))&&
  k.colour.toLowerCase()!==k.trim.toLowerCase()&&k.away.toLowerCase()!==k.awayTrim42.toLowerCase();
}
function foundOwner21(w,config){
 const z=owner21(w);
 if(w.custom||z.active||w.finished)return 'Oprichten kan tijdens het seizoen zonder ander meerderheidsbelang.';
 const {country,capital,colour,trim,mark,vision}=config,name=String(config.name||'').trim(),place=String(config.place||'').trim();
 if(!Object.hasOwn(modWorldCompetitions.initialCo,country)||!['Streep','Ruit','Ster','Bal','Kroon'].includes(mark)||!['Balans','Jeugd','Resultaat','Herstel'].includes(vision))return 'Kies een land, embleem en clubvisie.';
 const allowed=/^[\p{L}\p{M}0-9 .&'’()\-]{2,32}$/u;
 const short=String(config.short||name.slice(0,3)).trim().toUpperCase(),stadium=String(config.stadium||place+' Park').trim(),away=config.away||trim;
 if(!allowed.test(name)||!allowed.test(place)||!allowed.test(stadium)||!/^([\p{L}0-9]){2,5}$/u.test(short)||Object.values(w.teams).some(t=>t.name.toLowerCase()===name.toLowerCase()))return 'Kies een unieke naam, 2–5 letters voor je afkorting, een plaats en een stadionnaam.';
 if(![colour,trim,away].every(x=>/^#[0-9a-f]{6}$/i.test(x))||colour.toLowerCase()===trim.toLowerCase())return 'Kies twee verschillende clubkleuren.';
 const kit={colour,trim,away,awayTrim42:config.awayTrim42||colour,shape:config.shape||'Schild',
  pattern:config.pattern||'Banen',awayPattern42:config.awayPattern42||config.pattern||'Banen'};
 if(!validKit42(kit))return 'Kies voor elk tenue een geldig ontwerp en een afwijkende accentkleur.';
 const {club:t,cost,fees}=openingOwner21(w,country),id=t.id;
 if(!Number.isSafeInteger(capital)||capital<cost||!ownerEntry21(w,{name,id},-capital,'Oprichting'))return 'Investeer minimaal '+modWorldMarket.cash(cost)+' uit je eigen banksaldo voor de drie basisvoorzieningen en de eerste bondslicentie.';
 w.teams[id]=t;t.name=name;t.short=short;t.founded21={year:w.year,day:w.day,place,...kit,mark,short,stadium,fees};
 if(config.wait42===true)t.founded21.wait42=w.year;
 modWorldFacilities.openSite(t);modWorldFinance.openBooks(t);post20(t,'ownerCapital21',capital);post20(t,'stadium9',fees.bondslicentie-cost);
 post20(t,'licence9',-fees.bondslicentie);t.licenceYear9=w.year;t.start9=0;
 init17(w);init20(w);modWorldBirthdays.birthdays(w,true);
 t.support20=0;t.owner20='Lokale aandeelhouders';z.foundings.push(id);z.portfolio[id]={pct:100,since:w.year,day:w.day,old:t.owner20};
 chair21(w,t);directionOwner21(w,t,vision);t.policy21.changed=0;
 t.boss20.caretaker21=true;
 t.manager=modWorldCoachMarket.entrant25(w,t.boss20.id);
 t.boss20.deal21=interimContract22(w,t);stockMark22(w,id);hall32.sync(w);
 t.founded21.opening42=modWorldSeasonRecord.heritage42(w,t);
 news20(w,'Bestuur',name+' uit '+place+' is opgericht en werft de eerste spelers.',id);
 return 'Club opgericht. De bondslicentie en de drie basisvoorzieningen zijn betaald. Stel je selectie samen.';
}
// The controlled club may be different from the employer. Both have a
// human desk. Holding shares without control does not create one.
function controls42(w,t){
 const id=typeof t==='string'?t:t?.id;
 return !!id&&(w.owner21?.active===id||!w.unemployed20&&(w.club===id||w.employer22===id));
}
// Only desk-specific fields move with the role. All other changes, including
// deadlines, fees and the single player registry, belong to the same world.
// The view never goes to IndexedDB or to a worker.
const source42=new WeakMap();
const world42=w=>source42.get(w)||w;
const deskKeys42=['incoming','inbox28','news28','watchlist','scout','reports15','pitches28','foreignBids42'];
function office42(w,t){
 w=world42(w);
 if(!t||w.teams[t.id]!==t||t.id!==w.owner21?.active)return null;
 if(!w.unemployed20&&t.id===w.club)return w;
 const state=t.desk42??={watchlist:[],incoming:null};
 const extra={club:t.id,unemployed20:null,employer22:w.unemployed20?t.id:w.club,
  otherBids14:w.unemployed20?null:{club:w.club,offers:w.offers,bidLog:w.bidLog??=[]}};
 t.offers22??=[];t.bidLog22??=[];
 const key=k=>k==='offers'?'offers22':k==='bidLog'?'bidLog22':k;
 const owner=k=>k==='offers'||k==='bidLog'?t:deskKeys42.includes(k)?state:Object.hasOwn(extra,k)?extra:w;
 const view=new Proxy(w,{
  get:(_,k)=>owner(k)[key(k)],
  set(_,k,v){owner(k)[key(k)]=v;return true},
  deleteProperty(_,k){return delete owner(k)[key(k)]},
  ownKeys:()=>[...new Set([...Object.keys(w),...Object.keys(extra),...deskKeys42])],
  getOwnPropertyDescriptor:(_,k)=>({configurable:true,enumerable:true,writable:true,value:owner(k)[key(k)]})
 });
 source42.set(view,w);return view;
}
function ownerDesk22(w,t,fn){
 const desk=!w.finished&&office42(w,t);
 if(!desk)return false;
 const value=fn(desk);
 if(t.pending22&&t.roster.length>=5)modWorldCompetitions.enrol22(world42(w),t);
 return value
}
function ownerDay22(w){
 const t=w.teams[w.owner21?.active];if(!t)return;
 if(w.unemployed20||w.club!==t.id){
  const desk=office42(w,t);
  if(desk.offers.length||desk.scout)modWorldMarket.settleOffers(desk);
  modWorldIncoming.reviewInterest(desk);
 }
 if(t.pending22&&t.roster.length>=5)modWorldCompetitions.enrol22(w,t)
}
function directionOwner21(w,t,vision){
 const p=t?.policy21,b=t?.board20;
 const data={Balans:[.47,.5,.5,.5],Jeugd:[.82,.35,.27,.68],Resultaat:[.27,.64,.82,.39],Herstel:[.50,.14,.35,.24]};
 if(t?.id!==w.owner21?.active||!p||w.finished||!Object.hasOwn(data,vision))return 'Geen mandaat.';
 if(p.changed===w.year)return 'De koers is dit seizoen al vastgesteld.';
 const aim=data[vision];p.vision=vision;p.changed=w.year;
 for(const [i,k] of ['youth','risk','immediate','growth'].entries())b[k]=.45*b[k]+.55*aim[i];
 t.culture20.youth=.80*t.culture20.youth+.20*b.youth;
 t.culture20.risk=.80*t.culture20.risk+.20*b.risk;
 b.finance=.6*b.finance+.4*(1-aim[1]);b.debt=.6*b.debt+.4*aim[1];
 return 'Nieuwe koers · '+vision+'. Lopende afspraken blijven geldig.';
}
function ownerStrategy21(w,t,plan){
 const p=t?.policy21;
 if(!p||w.owner21?.active!==t.id||w.finished)return 'Geen mandaat tijdens de afsluiting.';
 if(!['Opbouwen','Tophelft','Promotie','Europa','Handhaving'].includes(plan.goal)||['Europa'].includes(plan.goal)&&t.division!==0||plan.goal==='Promotie'&&!t.division||['Handhaving','Tophelft'].includes(plan.goal)&&t.division===4)return 'Kies een doel dat past bij het niveau.';
 if(!['power','aim','mass','stamina',''].includes(plan.focus)||![.22,.5,.78].includes(plan.style)||![plan.transfer,plan.cap].every(x=>Number.isSafeInteger(x)&&x>=0))return 'Controleer de financiële kaders.';
 if(![plan.transfer,plan.cap].every(x=>Number.isSafeInteger(x*1000)))return 'Controleer de financiële kaders.';
 const prev=t.hire21;
 if(prev&&!prev.breached&&(plan.transfer<prev.budget||Math.abs(plan.style-prev.style)>.45||plan.goal!==prev.goal&&prev.freedom>1)){
  prev.breached=true;p.relation=Math.max(0,p.relation-15);
  p.ask='budget';p.request='Onze afspraken zijn gewijzigd. Ik wil het budget en de selectie opnieuw bespreken.';
 }
 Object.assign(p,{transfer:plan.transfer,cap:plan.cap,focus:plan.focus,goal:plan.goal,style:plan.style,year:w.year});
 t.clubStyle=plan.style;
 if(t.boss20.id==='me')t.style=plan.style;
 return 'Kaders vastgelegd. De trainer bewaakt de speelwijze. Bestaande contracten blijven geldig.';
}
function withinOwner21(t,fee,extra,w=null,delegated=false){
 if(w?.owner21?.active===t.id&&!delegated)return true;
 const p=t.policy21;if(!p)return true;
 const prepaid=t.deposits14?.reduce((s,x)=>s+x.fee,0)||0;
 return (p.transfer==null||fee+(t.flows?.signings||0)+prepaid<=p.transfer)&&(p.cap==null||
  52*((w?modWorldFinance.wagePlan10(w,t).weekly:t.roster.reduce((s,x)=>s+wage(x)*(x.loan?.share??1),0)+(t.deposits14?.reduce((s,x)=>s+x.weekly,0)||0))+extra)<=p.cap+1e-7);
}
function ownerCandidates21(w,t,from=null){
 const q=modCorePlayers.quality(t),income=modWorldFinance.marketIncome(w,t);
 const p=t.policy21;
 if(!p||t.insolvent22)return [];
 // Only price the occupied post the owner actually opened. Recheck the
 // identity, employer and compensation before a binding offer.
 let pool;
 if(from!=null){
  const src=w.teams[from];
  if(!src||src===t||w.finished||w.jobOffer?.signed||w.private21?.next||p.closed?.[src.boss20?.id]===w.year||
    linked21(w,t.id,from)||!modWorldCoachMarket.canApproach(w,src,true)||modWorldCoachMarket.recentlyLeft(w,t,src.boss20))return [];
  pool=[{...src.boss20,rating:src.manager,style:src.style}];
 }else{
  const occupied=new Set([...Object.values(w.teams).map(a=>a.boss20?.id),...Object.values(w.globe20.nations).map(n=>n.coach?.id)]);
  pool=w.globe20.coaches.filter(x=>x.id!=='me'&&!occupied.has(x.id)&&Number.isFinite(x.rating)&&!modWorldCoachMarket.recentlyLeft(w,t,x)).sort((a,b)=>Math.abs(a.rating-(q??t.manager))-Math.abs(b.rating-(q??t.manager)));
  for(let i=0;i<4;i++){
   const x=modWorldCoachMarket.local25(w,t,i);
   if(!w.hall32?.people[x.id]&&!occupied.has(x.id)&&!pool.some(a=>a.id===x.id))pool.push(x);
  }
 }
 const need=t.roster.length?modWorldRecruitment.recruitmentNeed(t):{attr:p.focus||'aim'};
 const strain=modWorldFinance.strain44(w,t);
 return pool.map(x=>{
  const style=x.style??.5,skills=staff20({manager:x.rating,boss20:x,formSeed:x.id});
  const personality=modWorldCoachMarket.traits22(x,style);
  const standing=modWorldJobs.prospectsLevel(w,t,q);
  const terms=modWorldJobs.expectations(w,t,x);
  const gap=terms.level-standing;
  const budget=Math.floor(income*(.07+.10*bound20(gap/12)+.12*roll20(w,x.id+'eis')));
  const pay=from?wageBase21(w,t,x):Math.max(1,Math.round(salaryGuide10(w,t,x).request*(1+bound20(gap/14,-.34,1.3))));
  const youth=skills.youth>skills.management,freedom=(skills.management>76||gap>4)?2:1,sign=from?Math.round(pay*.04):Math.ceil(pay*.21);
  const room=p.transfer??Math.max(0,t.cash*.4),goals=['Promotie','Europa'].includes(p.goal);
  const project=(t.facilities?.training||0)*.35+(t.academy||0)*skills.youth/230+(p.vision==='Jeugd'&&youth?1.5:0);
  const financial=Math.max(strain*(4+personality.discipline/25),t.debt20>income?2:0);
  const wageInterest=modWorldJobs.wageInterest(x.id,personality,pay,terms.pay);
  const interest=12+wageInterest+project+hall32.affinity(w,x.id,t.id)+hall32.value(w,x.id,'o',t.id)*.06-financial-gap*(.78+personality.ambition/190)-13*Math.abs(style-p.style)-5*Number(room<budget)-3*Number(goals&&(q==null||q<w.strength[t.country][t.division]))-Number(p.vision==='Resultaat'&&youth)*2+2*t.support20/100;
  const reason=interest<0?(financial>3?'Ik wil zekerheid over de betalingen.':wageInterest< -5?'Ik zoek betere loonvoorwaarden.':gap>7?'Ik zoek een hoger niveau.':room<budget?'Ik kan de selectie zo niet versterken.':'De speelwijze en doelstelling passen niet bij mij.'):null;
  return {id:x.id,name:x.name,person:x,style,skills,youth,budget,pay,freedom,reason,sign,from,buyout:from?x.deal21.buy:0,profile:need.attr,rating:x.rating,personality,interest,fit:Math.round(100*(1-Math.abs(style-p.style)))};
 })
}
// Settle the outgoing post exactly once. Immediate successors do not
// create an extra caretaker with an invented one-day employment record.
function releaseOwnerCoach(w,t){
 const old=t.boss20,c=old.deal21,price=modWorldCoachFinance.severance(w,c);
 if(t.cash-modWorldFinance.dueNow42(w,t)<price)return 'De afkoopsom past niet in de clubkas.';
 if(c){
  const due=dueSalary10(w,c,portion11(w));
  if(t.cash-modWorldFinance.dueNow42(w,t)<price+due)return 'Er is onvoldoende ruimte voor de eindafrekening.';
  payroll21(w,portion11(w),t);
  modWorldCoachFinance.exit(w,t,c,false)
 }
 const row=old.record22?.at(-1);
 if(row?.year===w.year&&row.club===t.id){row.shared=true;row.end34=w.day}
 if(old.caretaker21)modWorldJobs.standDown(w,t);
 else{
  if(!modWorldCoachMarket.retiring25(w,old,old.age+1))w.globe20.coaches.push({...old,rating:t.manager,style:t.style,jobs:[...(old.jobs||[]),t.id],lastPay41:c?.pay,deal21:null});
  t.support20=bound20(t.support20-(old.cups?6:2),2,98);
 }
 delete t.hire21;t.policy21.relation=50;delete t.policy21.request;
 hall32.leave(w,old,old.caretaker21?'Einde interim':'Ontslag door eigenaar');
 delete t.boss20;
}
function ownerDismiss21(w,t){
 if(!t||t!==w.teams[t.id]||t.insolvent22||w.owner21?.active!==t.id||!t.policy21||w.finished||t.boss20.id==='me'||t.boss20.caretaker21)return 'Geen trainer om te ontslaan.';
 const old=t.boss20,error=releaseOwnerCoach(w,t);
 if(error)return error;
 modWorldJobs.cover(w,t);
 news20(w,'Trainers',old.name+' vertrekt bij '+t.name+'. De assistent neemt het over.',t.id);
 hall32.sync(w);return 'Contract beëindigd. De assistent neemt voorlopig over.';
}
function offerOwner21(w,t,id,pay,freedom,years=2,move=null){
 if(![1,2,3,4].includes(years)||!Number.isSafeInteger(pay*1000))return 'Kies een geldige looptijd en een heel jaarloon.';
 if(!t||t!==w.teams[t.id]||t.insolvent22||w.owner21?.active!==t.id||!t.policy21||w.finished||w.private21?.next||!Number.isSafeInteger(pay)||pay<1||![0,1,2].includes(freedom))return 'Controleer je aanbod.';
 const p=t.policy21,o=ownerCandidates21(w,t,move?.from).find(a=>a.id===id);
 if(!o||p.closed?.[id]===w.year)return 'De kandidaat is niet meer beschikbaar.';
 if(move&&(!o.from||move.buyout!==o.buyout))return 'De afkoopsom is gewijzigd. Bekijk het contract opnieuw.';
 const src=w.teams[o.from],previous=t.manager;
 const decline=text=>{(p.closed??={})[id]=w.year;return text};
 if(!src){
  if(o.reason){
   const expected=modWorldJobs.expectations(w,t,o.person).pay;
   const difference=modWorldJobs.wageInterest(o.id,o.personality,pay,expected)-modWorldJobs.wageInterest(o.id,o.personality,o.pay,expected);
   if(o.interest+difference+(years-2)*o.personality.security/50<0)return decline(o.reason);
  }
  if(years===1&&o.personality.security>55&&pay<Math.ceil(o.pay*1.12))return 'Voor één seizoen wil ik '+modWorldMarket.cash(Math.ceil(o.pay*1.12))+' per jaar, of bied me twee seizoenen aan.';
  if(pay<.78*o.pay||freedom<o.freedom)return decline('Ik krijg hier onvoldoende zekerheid of zeggenschap. Ik zie ervan af.');
  if(pay<o.pay)return 'Ik wil minimaal '+modWorldMarket.cash(o.pay)+' per jaar.';
 }
 const replacing=t.boss20.id==='me',agreement=w.private21?.contract;
 if(replacing&&w.jobOffer?.signed)return 'Er is al een volgende aanstelling vastgelegd.';
 const c0=replacing?agreement:t.boss20.deal21;
 const exit=replacing||t.boss20.caretaker21?0:modWorldCoachFinance.severance(w,c0);
 const due0=c0?dueSalary10(w,c0,portion11(w)):0;
 const upfront=o.sign+exit+o.buyout,consent=coachPermit11(w,t,upfront,pay);
 if(!consent.ok)return consent.reason;
 const room=modWorldFinance.round9(t.cash-due0-(t.salaryDue22||0)-(t.playerDue11||0)-modWorldFinance.dueNow42(w,t));
 if(room<upfront)return 'Te weinig kasgeld voor de afkoopsom, het tekengeld en de eindafrekening.';
 if(src&&!modWorldCoachMarket.acceptsMove(w,t,src,{pay,freedom,years}))return decline('Ik blijf liever bij '+src.name+'.');
 if(replacing){
  // A voluntary handover has no recruiting club. The inter-club
  // buyout is not a personal early departure penalty.
  if(agreement)payroll21(w,portion11(w),t);
  const recent=t.boss20.record22?.at(-1);
  if(recent?.year===w.year&&recent.club===t.id){recent.shared=true;recent.end34=w.day}
  const reason='Overdracht aan hoofdtrainer';
  if(agreement)w.private21.contracts.unshift({...agreement,ended:w.year,endDay34:w.day,reason});
  for(const a of w.private21.promises)if(!a.result&&a.club===t.id)a.result='Einde dienstverband';
  hall32.leave(w,t.boss20,reason);
  for(const x of w.private21.talks)if(x.club===t.id&&x.due!=null)x.closed=true;
  (t.boss20.jobs??=[]).push(t.id);
  w.unemployed20={year:w.year,day:w.day,rep:modWorldJobs.reputation17(w),rating:t.manager,boss:t.boss20};
  (w.jobHistory??=[]).push({year:w.year,day:w.day,from:t.id,to:null,rating:t.manager,reason});
  t.desk42=Object.fromEntries(deskKeys42.filter(k=>w[k]!=null).map(k=>[k,w[k]]));
  t.offers22=w.offers;t.bidLog22=w.bidLog||[];w.offers=[];w.bidLog=[];
  for(const k of deskKeys42)delete w[k];
  const listings=w.saleListings,leads=w.follow28;
  modWorldJobs.clearDesk(w);w.saleListings=listings;if(leads)w.follow28=leads;
 }else{
  const error=releaseOwnerCoach(w,t);if(error)return error;
 }
 const person=src?modWorldCoachMarket.takeCoach(w,t,src,true):o.person;
 w.globe20.coaches=w.globe20.coaches.filter(x=>x.id!==id);
 t.boss20={...person,year:w.year,jobs:person.jobs||[]};t.style=o.style;t.manager=o.rating;
 const preferred=o.style<.33?(o.personality.direct>50?'Schuine as':'Dubbel anker'):o.style>.66?(o.personality.direct>50?'Pressie':'Breed'):(o.youth?'Breed':'Ruit');
 const choices=modCoreFormations.layouts18(t.boss20);
 const familiar=choices.slice().sort((a,b)=>b.uses-a.uses)[0];
 t.formation=structuredClone(familiar?.points||modCoreFormations.forms[preferred]);
 delete t.shapeName22;delete p.start18;
 t.boss20.deal21={...draftCoach21(w,t),until:w.year+years-1,years,pay,freedom,sign:o.sign,exit:Math.ceil(.25*pay)};
 modWorldCoachFinance.start(w,t,t.boss20.deal21);
 modWorldPlayerDialogue.handover(w,t);
 t.hire21={id,budget:o.budget,style:p.style,goal:p.goal,freedom,year:w.year,pay};
 p.relation=55;p.focus=o.profile;
 for(const k of ['request','young','rest','wanted'])delete p[k];
 if(p.compare22)p.compare22=p.compare22.filter(x=>x!==id);
 if(p.list22)p.list22=p.list22.filter(x=>x!==id);
 const entry={year:w.year,day:w.day,name:o.name,previous,rating:o.rating,style:o.style,fee:o.sign,reason:'Aangesteld door eigenaar'};
 if(src)Object.assign(entry,{id,from:o.from,buyout:o.buyout});
 t.coachAppointment=entry;(t.coachingHistory??=[]).unshift(entry);
 news20(w,'Trainers',o.name+' gaat aan de slag bij '+t.name+'.',t.id);syncCareer21(w);
 hall32.sync(w);return 'Aangesteld tot en met seizoen '+t.boss20.deal21.until+' · '+o.name+'.';
}
function extendCoach22(w,t,pay,years){
 const c=t?.boss20?.deal21,p=t?.policy21;
 if(!c||!p||t.insolvent22||t.boss20.caretaker21||t.id!==w.owner21?.active||t.boss20.id==='me'||w.finished||!Number.isSafeInteger(pay)||!Number.isSafeInteger(pay*1000)||pay<1||![1,2,3].includes(years))return 'Geen geldige verlenging mogelijk.';
 if(c.until!==w.year)return 'We hebben nog een doorlopend contract.';
 const a=modWorldCoachMarket.traits22(t.boss20,t.style);
 if(modWorldCoachMarket.retiring25(w,t.boss20,t.boss20.age+1)||p.relation<30||p.relation<45&&a.loyalty<35)return 'Ik wil na dit seizoen vertrekken.';
 const min=Math.max(1,Math.ceil(c.pay*(.88+.20*a.ambition/100+.23*(50-p.relation)/100+.12*(years===1))));
 if(pay<min)return 'Ik wil minstens '+modWorldMarket.cash(min)+' per jaar.';
 if(modWorldJobs.declinesRenewal(w,t,{pay,years,freedom:c.freedom}))return 'Het sportieve perspectief en de voorwaarden overtuigen me nog niet.';
 const consent=coachPermit11(w,t,0,pay);
 if(!consent.ok)return consent.reason;
 c.renew22={start:w.year+1,years,pay};c.until=w.year+years;
 return 'Verlengd tot en met seizoen '+c.until+'. Het nieuwe loon geldt vanaf volgend seizoen.';
}
function ownerSelf21(w,t,review=false){
 if(!t||t!==w.teams[t.id]||t.insolvent22||w.owner21?.active!==t.id||!w.unemployed20||w.finished||w.jobOffer?.signed||w.private21?.next)return 'Rond eerst je contract elders af.';
 // Check the exact replacement contract before dismissing anyone.
 const previous=t.boss20.deal21,exit=modWorldCoachFinance.severance(w,previous);
 const future={...t,manager:w.unemployed20.rating,boss20:w.unemployed20.boss};
 const due=previous?dueSalary10(w,previous,portion11(w)):0;
 future.cash-=exit+due;
 const proposal={...draftCoach21(w,future),signed34:[w.year,w.day]};
 const consent=coachPermit11(w,t,exit,proposal.pay);
 if(!consent.ok)return consent.reason;
 if(t.cash-modWorldFinance.dueNow42(w,t)<exit+due)return 'Er is onvoldoende ruimte voor de eindafrekening.';
 if(review)return {proposal,exit,due,boss:t.boss20.id};
 const error=releaseOwnerCoach(w,t);if(error)return error;
 const listings=w.saleListings,leads=w.follow28;
 modWorldJobs.changeEmployer(w,t.id,false,true);
 w.saleListings=listings;if(leads)w.follow28=leads;
 t.coachAppointment.reason=w.jobHistory.at(-1).reason='Eigenaar en trainer';
 for(const r of modWorldCoachTalk.active(w)){r.state='Teruggetrokken';r.closed=w.day}
 delete w.jobOffer;delete w.private21.available34;
 w.offers=t.offers22||[];t.offers22=[];w.bidLog=t.bidLog22||[];delete t.bidLog22;
 Object.assign(w,t.desk42);delete t.desk42;
 w.private21.contract=proposal;
 modWorldBoard.clubObjective(w);w.target=t.assignment.place;
 modWorldCoachFinance.start(w,t,proposal);
 w.private21.contracts.unshift({...proposal,reason:'Eigenaar en trainer'});
 hall32.sync(w);return 'Je traint nu ook je eigen club.';
}
const topicsOwner21={preview:'Plan voor het volgende duel',report:'Laatste wedstrijd analyseren',credit:'Trainer complimenteren',question:'Aanpak kritisch bespreken',attack:'Aanvallender spelen',defend:'Lager verdedigen',shape:'Formatie bespreken',youth:'Jongeren meer minuten',rest:'Herstel en wissels',profile:'Profiel voor versterking',sale:'Speler laten gaan',team:'Sfeer en contracten',result:'Resultaten en doel',player:'Speler evalueren',future:'Toekomst en verlenging',budget:'Budget en afspraken'};
function talkOwner21(w,t,key,id){
 if(!t||t.insolvent22||w.owner21?.active!==t.id||!t.policy21||w.finished||t.boss20.id==='me'||!Object.hasOwn(topicsOwner21,key))return 'Geen gesprek beschikbaar.';
 const p=t.policy21,b=t.boss20,person=staff20(t),z=owner21(w),need=t.roster.length?modWorldRecruitment.recruitmentNeed(t):{attr:p.focus||'aim'},q=modCorePlayers.quality(t);
 const recent=z.talks.find(a=>a.club===t.id&&a.boss===b.id&&a.key===key);
 if(!['preview','report','credit','question','player'].includes(key)&&recent&&recent.year===w.year&&recent.day+7>w.day)return 'Geef de trainer eerst tijd om iets met het overleg te doen.';
 const five=t.roster.slice(0,5),player=t.roster.find(a=>a.id===id),angry=t.roster.filter(a=>a.mood17?.state>=2);
 const form=w.fixtures.filter(f=>f.sc&&!f.withdrawn22&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(-5);
 const pts=form.reduce((v,f)=>v+modWorldCompetitions.points44(f,Number(f.a===t.id)),0);
 const wish=key==='attack'?.82:key==='defend'?.18:p.style;
 const fit=key==='youth'?person.youth/100:key==='rest'?1-Math.min(100,...five.map(x=>x.fit))/100+.42:key==='sale'&&player?bound20(.5+(q-overall(player))/12+(player.mood17?.state||0)*.10):key==='profile'?Number(!p.focus||need.attr===p.focus):1-Math.abs(t.style-wish);
 const character=modWorldCoachMarket.traits22(b,t.style);
 const trust=p.relation*.006+person.adapt*.003+fit*.49+(.5-character.stubborn/100)*.18+(key==='sale'||key==='youth'?(character.leadership-50)*.001:0)-(t.hire21?.freedom===2?.14:0);
 let msg='',change=0,reply=trust>.76?'akkoord':trust>.58?'proef':'afwijzing',yes=reply!=='afwijzing',scale=reply==='proef'?.25:.57;
 if(['preview','report','credit','question'].includes(key)){
  const info=modWorldCoachMarket.coachForecast22(w,t);
  if(key==='preview'||key==='report'){msg=info[key];reply='toelichting'}
  else{
   const f=info.prev;
   if(!f||f.trainers22?.[t.id]!==b.id||f.human22===t.id||f.type==='friendly')return 'Ik beoordeel alleen officiële duels onder leiding van deze trainer zonder eigen besturing.';
   if(p.review22===w.year+'/'+f.id)return 'Dit duel is al beoordeeld.';
   p.review22=w.year+'/'+f.id;
   const i=Number(f.a===t.id),v=modWorldCompetitions.result44(f,i),praise=key==='credit',target=w.teams[i?f.h:f.a],gap=q-(target?modCorePlayers.quality(target):q);
   const fair=praise?v>0||v===0&&gap<0:v<0||v===0&&gap>0;
   change=fair?(praise?1:character.pressure>=50?0:-1):praise?0:-2;
   reply=fair?'besproken':'kanttekening';
   msg=info.report+' '+(praise?(fair?'Dank je, ik houd vast aan onze sterke punten.':'Dank je, maar ik ben zelf nog niet tevreden.'):(fair?'Ik begrijp je kritiek en bespreek dit met mijn staf.':'Ik kijk anders naar het resultaat gezien de krachtverhoudingen.'));
  }
 }else if(['attack','defend','shape'].includes(key)){
  const name=wish>.65?'Pressie':wish<.35?'Dubbel anker':'Ruit';
  if(yes){t.style+=scale*(wish-t.style);if(modCoreFormations.forms[name]&&reply==='akkoord'){t.formation=structuredClone(modCoreFormations.forms[name]);p.start18={coach:b.id,points:structuredClone(t.formation)};delete t.shapeName22}}
  msg=yes?(reply==='proef'?'Ik test een kleine aanpassing.':'Ik kies '+name+' als uitgangspunt.')+' Tijdens de wedstrijd pas ik me aan de stand aan.':'Dat past niet bij mijn speelwijze. Ik wil mijn huidige afstanden behouden.';
 }else if(key==='youth'){
  if(yes)p.young=scale*6;
  msg=!t.roster.some(x=>x.age<=22)?'Er is nu niemand van 22 jaar of jonger. Ik zoek versterking in die leeftijdsgroep.':yes?'Ik geef talenten bij vergelijkbaar niveau vaker een kans.':'De basis staat onder druk. Ik kies voorlopig voor ervaring.';
 }else if(key==='rest'){
  if(yes)p.rest=scale*.20;msg=!five.length?'Eerst een selectie samenstellen. Ik zal letten op de belastbaarheid.':yes?'Bij vermoeidheid krijgen frisse spelers eerder de voorkeur, ook bij wissels.':'Mijn sterkste vijf zijn nog fit genoeg. Ik wil de wissels bewaren.';
 }else if(key==='profile'){
  if(yes)p.wanted=p.focus||need.attr;
  msg='Mijn voorkeur is '+({aim:'precisie',mass:'massa',stamina:'conditie',power:'schotkracht'})[need.attr]+'. '+(yes?'Ik neem je voorstel mee in de zoektocht.':'Ik wil eerst dat tekort oplossen.');
 }else if(key==='sale'){
  if(!player||player.loan)return 'Kies een eigen speler.';
  if(!canRelease11(w,t,player))return 'Deze speler kan contractueel niet worden verkocht.';
  msg=player.name+(yes?' kan volgens mij weg bij een goed bod. Jij beslist over de transferlijst.':' blijft belangrijk. Ik wil eerst een vervanger.');
 }else if(key==='team'){
  msg=angry.length?'Ik maak me zorgen over '+angry.map(a=>a.name).join(', ')+'. Laten we de rollen herzien.':'De sfeer is rustig. Er zijn '+t.roster.filter(a=>a.contract===1).length+' aflopende contracten.';
 }else if(key==='future'){
  const contract=b.deal21;
  msg=b.caretaker21?'Ik neem tijdelijk waar. Benader op de trainersmarkt een vaste opvolger.':
   !contract?'Ik heb nog geen contract ontvangen.':contract.until>w.year?'Ik lig vast tot en met seizoen '+contract.until+'. '+(character.ambition>65?'Ik wil onze ambities tegen het licht houden.':'Ik wil het elftal geleidelijk verder ontwikkelen.'):
   modWorldCoachMarket.retiring25(w,b,b.age+1)?'Ik wil aan het einde van dit seizoen met pensioen.':
   p.relation<30||p.relation<45&&character.loyalty<35?'Ik zoek na dit seizoen een andere uitdaging.':
   'Mijn contract loopt dit seizoen af. Ik sta open voor verlenging. '+(character.security>55?'Ik heb liever zekerheid voor meerdere jaren.':'Een korter contract is bespreekbaar.');
 }else if(key==='result'){
  msg=form.length?pts+(pts===1?' punt':' punten')+(form.length===1?' uit het laatste duel. ':' uit de laatste '+form.length+' duels. ')+(['Promotie','Europa'].includes(p.goal)&&q<w.strength[t.country][t.division]?'De ambitie ligt hoog voor deze selectie.':'Ik werk verder aan '+p.goal.toLowerCase()+'.'):'Ik heb nog geen resultaten om te beoordelen.';
 }else if(key==='player'){
  if(!player)return 'Kies een speler.';
  const route=modWorldRecruitment.minutes42(w,t,player);
  msg=player.name+' · '+(player.seasonStats?.games||0)+' duels en '+(player.seasonStats?.goals||0)+' goals. '+
    (player.fit<76?'Eerst herstellen. ':'')+'Ik zie hem als '+roles17[route.role].toLowerCase()+
    (player.mood17?.role>route.role?'. De beloofde rol ligt hoger. Ik kies zelf wie speelt.':'.');
 }else{
  msg=t.hire21&&p.transfer<t.hire21.budget?'Mijn beloofde budget ontbreekt. Dit schaadt ons vertrouwen.':talent29.delegated42(w,t)?'Ik kan onze eigen jeugd een eerste profcontract bieden binnen de afgesproken kaders. Voor alle andere contracten beslis jij.':'Ik adviseer je over de selectie. Jij beslist over alle contracten.';
 }
 if(['team','player','budget','result','future'].includes(key))reply='toelichting';
 else if(!['preview','report','credit','question'].includes(key))change=yes?1:-3;
 if(p.request&&p.ask===key){p.request=null;change+=2}
 p.relation=bound20(p.relation+change,0,100);if(change)hall32.link(w,b.id,'o',t.id,change*2,msg,false,change);
 z.talks.unshift({year:w.year,day:w.day,club:t.id,boss:b.id,key,name:b.name,reply,msg});z.talks.length=Math.min(150,z.talks.length);
 return msg;
}
function ownerDay21(w){
 const t=w.teams[w.owner21?.active],p=t?.policy21;if(!p||t.insolvent22||t.boss20.id==='me')return;
 if([8,87,135].includes(w.day)&&!p.request){
  const angry=t.roster.some(a=>a.mood17?.state>=2);
  const low=t.cash<0||p.transfer!=null&&p.transfer<(t.hire21?.budget||0);
  p.ask=w.day===135&&t.boss20.deal21?.until===w.year&&!t.boss20.caretaker21?'future':angry?'team':low?'budget':w.day===135?'result':t.roster.some(a=>a.age<=22)?'youth':'profile';
  p.request=t.boss20.name+' wil overleggen · '+topicsOwner21[p.ask];p.at=w.day;
 }
}
function ownerYear21(w,t,pos){
 const z=w.owner21;
 if(t.licence?.action==='bankrupt'&&z?.investors34&&w.teams[t.id]===t){
  // Equity was lost. Uncommitted private funds do not belong to the estate.
  if(!z.investors34[t.id]||modWorldCoachFinance.allot42(w,t,z.investors34[t.id]))delete z.investors34[t.id];
 }
 if(!z||!z.portfolio[t.id])return;
 if(t.licence?.action==='bankrupt'){
  z.portfolio[t.id].pct=0;chair21(w,t);delete t.hire21;
  const text='Faillissement · '+t.name+(t.founded21?' houdt op te bestaan. Je aandelen vervallen.':' maakt een doorstart zonder jouw aandelen.');
  ownerEntry21(w,t,0,'Aandelen vervallen');news20(w,'Bestuur',text,t.id);
  if(t.id===w.club&&!w.unemployed20){
   w.unemployed20={year:w.year+1,rating:t.manager,boss:t.boss20,rep:t.manager};
   t.boss20={id:'R'+w.year+t.id,age:45,year:w.year+1,...modWorldCoachRecord.person(w,t,'R'+w.year+t.id),jobs:[]};t.manager=modWorldCoachMarket.entrant25(w,t.boss20.id);
  }
  return;
 }
 const p=t.policy21;if(!p)return;
 const ok=p.goal==='Promotie'?t.division<pos.division:p.goal==='Handhaving'?pos.division>=t.division:p.goal==='Tophelft'?pos.place<=4:p.goal==='Europa'?w.entries?.some(g=>g.includes(t.id)):t.cash>=0;
 const record=t.boss20.record22?.at(-1),shared=record?.year===w.year&&record?.club===t.id&&record.shared;
 p.relation=bound20(p.relation+(shared?0:ok?4:-6)-(p.request?3:0),0,100);
 p.review={year:w.year,goal:p.goal,ok};
 p.transfer=null;p.cap=null;p.request=null;
 if(pos.next!==pos.division)p.goal='Opbouwen';
 if(t.boss20.id==='me')return;
 const retiring=modWorldCoachMarket.retiring25(w,t.boss20);
 // A fixed-term contract still binds the coach. With an expiring contract
 // the manager can reject a renewal for sporting or personal reasons.
 if(retiring||!t.boss20.caretaker21&&t.boss20.deal21?.until<=w.year){
  const boss=t.boss20;
  if(!retiring)w.globe20.coaches.push({...boss,rating:t.manager,style:t.style,jobs:[...(boss.jobs||[]),t.id],lastPay41:boss.deal21?.pay,deal21:null});
  hall32.leave(w,boss,retiring?'Pensioen':'Einde contract');
  modWorldJobs.cover(w,t,w.year+1);p.relation=50;
  delete t.hire21;news20(w,'Trainers',boss.name+' vertrekt bij '+t.name+'. De assistent neemt tijdelijk over.',t.id);
 }
}

const roles17=['Jeugdspeler','Toekomstig talent','Reserve','Rotatiespeler','Belangrijke rotatiespeler','Basisspeler','Sleutelspeler','Sterspeler'];
const target17=[.055,.13,.19,.32,.45,.58,.69,.79];
const states17=['Tevreden','Twijfelt','Ontevreden','Wil vertrekken'];
const {hash:hash17,clamp:limit17}=modCoreRandom;
const trait17=(p,key)=>(hash17(p.id+'/17/'+key)>>>0)/4294967296;
const mean17=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const rate17=p=>mean17(p.mood17?.recent||[]);
const base17=p=>modCorePlayers.scale11(overall(p));
// Public information available to both negotiators at the end of the
// season. Compare competing employers of similarly skilled players.
// One-off windfalls, the bidder's cash and its own proposed wage cannot
// increase a quote. Nothing changes inside an existing contract.
function labourSurvey11(w){
 const peers=Array.from({length:100},()=>[]);
 // Public labour statistics are fixed before the first negotiation.
 // Salaries are ratios relative to the market for the same skill.
 const jobs={},pool={};
 for(const t of [...Object.values(w.teams),{roster:w.free}])for(const p of t.roster){
  if(p.loan)continue;
  const band=Math.round(overall(p)/5);
  const a=pool[band]??=[0,0];
  a[0]++;a[1]+=Number(!t.id||p.contract===1||p.available20===w.year||p.mood17?.request==='Transfer');
  if(t.id&&p.week17){
   const key=band+'/'+Math.floor((p.mood17?.role??3)/2);
   (jobs[key]??=[]).push(Math.log(wage(p)/base17(p)));
  }
 }
 w.labour42={pool,jobs:Object.fromEntries(Object.entries(jobs).map(([k,a])=>{
  a.sort((a,b)=>a-b);return [k,a.length/(a.length+6)*a[a.length>>1]];
 }))};
 for(const t of Object.values(w.teams)){
  if(t.insolvent22||t.pending22||t.roster.length<5||!t.ledger?.income)continue;
  const positions=t.roster.map(base17),weight=positions.reduce((a,b)=>a+b,0);
  const receipts=t.ledger.income-(t.ledger.wageAid42||0)+modWorldFinance.middlePrize41(w,t,t.ledger.division)+
   (t.flows?.sponsor20||0)+(t.ledger.leagueNet41??modWorldFinance.gatePlan41(w,t));
  const overhead=t.ledger.operating+t.ledger.maintenance+Math.max(0,-(t.flows?.staff20||0))+(t.flows?.coachPaid11||0)+2;
  const capacity=Math.max(0,receipts-overhead)/52;
  if(!capacity||!weight)continue;
  for(const rating of new Set(t.roster.map(overall)))peers[rating].push(capacity*modCorePlayers.scale11(rating)/weight);
 }
 w.labour11=peers.map((rows,i)=>{
  if(rows.length<3)return null;
  rows.sort((a,b)=>a-b);
  const mid=(rows[rows.length>>1]+rows[(rows.length-1)>>1])/2;
  // A negotiating reference combines the experience-based pay scale
  // with the observed purchasing power of comparable employers.
  return euros17(Math.sqrt(mid*modCorePlayers.scale11(i)));
 });
}
const wageAsk11=(w,p)=>w.labour11?.[overall(p)]||base17(p);
// A place in the Champions League is a personal goal, not a perk of
// the club name. A late agreement concerns next year. During the season
// use the entry list, never the number of rounds a team has survived.
function europe41(w,t,p,source,closing=false,currentLoan=false,u=persona20(p)){
 const next=!currentLoan&&(closing||w.finished||w.day>=164);
 const field=next?w.nextEntries41:w.entries;
 const qualified=!!field?.[0]?.includes(t.id);
 const undecided=next&&!field;
 const markets=Object.values(w.strength||{}).map(levels=>levels[0]);
 if(!markets.length||(!field&&!next))return {preference:0,pressure:0,discount:0,reason:'',label:'',hard:false,qualified:false};
 // Ambition alone does not establish a credible alternative. Compare
 // current ability with the active first-division labour markets.
 const prospects=1/(1+Math.exp((avg20(markets)-overall(p))/5));
 const focus=trait17(p,'kampioenen');
 const waiting=source?0:Math.log1p(searchYears41(w,p))*(1-u.patience)*(.12+.25*u.security);
 const preference=bound20(prospects*(.65*u.ambition+.55*focus+.14*u.fight-.16*u.money-.12*u.security)-waiting);
 const strict=preference>.79;
 const hard=strict&&!qualified&&!undecided;
 const reason=hard?'Hij tekent alleen bij een deelnemer aan de Champions League.':
  strict&&undecided?'Hij wacht op bevestiging van een Champions League-ticket voor volgend seizoen.':'';
 const label=strict?'Harde eis · Champions League':preference>.53?'Sterke voorkeur voor de Champions League':
  preference>.27?'Speelt graag Champions League':'';
 const pressure=hard?6:qualified||undecided?0:preference**2*(3+u.ambition);
 const discount=qualified&&preference>.27?.15*preference*(1-u.money):0;
 return {preference,pressure,discount,reason,label,hard,qualified};
}
// The gap is the extra level a player could realistically reach in this
// pyramid. A higher division still needs a willing employer.
function step41(w,t,p){
 const levels=w.strength[t.country],market=levels?.[t.division];
 if(!t.division||!Number.isFinite(market))return 0;
 // Recent registered opponents can already be stronger or weaker than
 // the slowly moving commercial reference, especially after promotions.
 const level=i=>{
  const actual=w.catchments25?.local?.[t.country+'/'+i];
  return actual?.count?(levels[i]+actual.sum/actual.count)/2:levels[i];
 };
 const here=level(t.division);
 const top=Math.max(...levels.slice(0,t.division).map((_,i)=>level(i)));
 return Math.max(0,Math.min(overall(p),top)-here);
}
function league41(w,t,p,source,u=persona20(p),wait=source?0:searchYears41(w,p)){
 const step=step41(w,t,p);
 const horizon=1/(1+Math.max(0,p.age-29)*(.05+.1*u.security));
 const attachment=source===t?u.loyal:0;
 // Missing out on work can change what an unattached player considers.
 // The wage in the new bid cannot alter a minimum sporting requirement.
 const search=1+Math.log1p(wait)*(1-u.patience)*(.5+u.security);
 const pressure=step*(.18+.62*u.ambition+.15*u.fight)*horizon/search;
 const preference=bound20(pressure/(10+4*attachment+2*u.money));
 const hard=preference>.79;
 const label=hard?'Harde eis · hoger competitieniveau':preference>.52?'Sterke voorkeur voor een hoger competitieniveau':
  preference>.27?'Voorkeur voor een hoger competitieniveau':'';
 const reason=hard?'Het competitieniveau past niet bij zijn ambitie. Hij tekent alleen op een hoger niveau.':'';
 return {step,pressure,preference,hard,label,reason};
}
function nextSeason41(w,t,source,purpose){
 // A temporary loan ends this season. An agreed purchase option or
 // deferred signing binds the player for the following one.
 return purpose==='option'||purpose==='expiry'||!['loan','academy'].includes(purpose)&&!!(source&&source!==t&&modWorldMarket.deferred14(w,source.id));
}
function levelChoice41(w,t,p,u=persona20(p),closing=false,league=league41(w,t,p,t,u),europe=europe41(w,t,p,t,closing,false,u)){
 const m=p.mood17;
 if(!m||p.loan)return {leave:false,pressure:0};
 const year=w.year+Number(closing||w.finished);
 const recent=m.year===year?m.eligible||0:0;
 const share=m.recent.length?rate17(p):target17[m.role];
 const drop=t.change20===-1&&(p.joined17??0)<year;
 const setback=drop?(2+4*share)/(1+recent/6):0;
 const career=league.pressure+europe.pressure+setback*u.ambition;
 const salary=Math.log(Math.max(.01,wage(p)/wageAsk11(w,p)));
 const security=(u.money+u.security)*Math.tanh(salary)*(1+p.contract);
 const attachment=3*u.loyal+2*u.patience+2*u.minutes*share+Math.max(0,p.age-29)*u.home*.45;
 const trust=relations21.bond(t,p);
 const pact=m.promise20?.kind==='promotion'&&m.promise20.season===year&&m.promise20.coach===t.boss20?.id;
 const missed=m.failedPromotion42||p.rel21?.failedPromotion41;
 const doubt=missed?missed.weight/Math.max(1,year-missed.year):0;
 const belief=pact?(m.promise20.hard?5:2)*u.patience*trust/(60*(1+doubt)):0;
 const bidding=w.preBids42?.some(o=>o.id===p.id)||modWorldIncoming.both42(w).some(o=>o.id===p.id)||w.tenders28?.some(o=>o.id===p.id)||w.crossBids42?.some(o=>o.id===p.id)||
  w.offers?.some(o=>o.id===p.id)||w.teams[w.owner21?.active]?.offers22?.some(o=>o.id===p.id);
 const offers=bidding?agent28(w,t,p,league,europe,u).offers:0;
 const continental=(closing||w.finished||w.day>=164?w.nextEntries41:w.entries)?.some(g=>g.includes(t.id));
 // A breakthrough is established by senior appearances and evidence.
 // A strong performance can matter even without a division change.
 const stage=marketLevel42(w,t)??overall(p);
 const relative=Math.max(0,overall(p)-stage);
 const evidence=bound20((m.recent.length-3)/6)*share;
 let rise=evidence*relative*u.ambition*(.32+.46*bound20((p.life20?.form||0)/2));
 // A regular can outgrow his side even in a strong competition. Compare
 // with the project he accepted, never with the club's starting rating.
 // For an older dossier, use only observed growth this season.
 const agreed=p.role42?.club===t.id?p.role42.rating42:undefined;
 const base=p.growth12?.base;
 const then=agreed??(base?.length===4?Math.round(mean17(base)):undefined);
 if(evidence>0&&then<overall(p)&&!t.outside42){
  const gap=Math.max(0,overall(p)-(modCorePlayers.quality(t)??overall(p)));
  const progress=1-modCorePlayers.scale11(then)/base17(p);
  // A concrete approach already enters below. A scouting lead by itself
  // is never a job offer and does not create an exit request.
  rise=Math.max(rise,evidence*gap*progress*u.ambition*(1+u.fight*(1-u.loyal)));
 }
 // Wage arrears are booked per employer. Express them in weeks of its
 // actual payroll. A forecast deficit is not a missed payment.
 const payment=payRisk42(t,u);
 const project=t.hire21?.breached&&t.policy21?.transfer<t.hire21.budget?u.ambition*(1+u.pro)*(1-trust/100)*2:0;
 const target=t.policy21?.goal;
 const missedTarget=closing&&((target==='Promotie'&&t.change20!==1)||(target==='Europa'&&!continental&&w.nextEntries41));
 const setbackGoal=missedTarget&&!missed?u.ambition*(1+u.fight)*(1-u.patience)*2:0;
 const pressure=career+Math.max(0,rise-league.pressure)+Math.log1p(offers)*u.ambition*4+3*doubt-belief-
   attachment-security-(trust-50)*.04-(continental?2:0)+payment+project+setbackGoal;
 const cause=payment>Math.max(career,rise,3*doubt,project)?'Achterstallig spelersloon':
   missed?'Gemiste promotiebelofte':drop?'Degradatie':europe.hard?'Champions League':
   offers?'Concreet aanbod':setbackGoal?target==='Europa'?'Europees ticket gemist':'Promotiedoel gemist':
   project>career?'Investering uitgebleven':rise>league.pressure?'Doorbraak':'Competitieniveau';
 return {pressure,leave:europe.hard||league.hard||pressure>3,hard:europe.hard||league.hard,cause};
}
// The player's wish, formal request and club's promise are distinct.
 // Reaching a review date prompts a decision, never an automatic release.
function departure42(w,t,p,cause,sporting=false){
 const m=p.mood17;
 if(!m||p.loan||modWorldMarket.agreement14(w,p))return;
 let d=m.departure42;
 if(!d||d.status==='closed'){
  d=m.departure42={club:t.id,cause,status:'open',from:w.year,day:w.day,division:t.division,
   review:w.year,reviewDay:Math.min(end16(w),w.day+35),eligible:m.eligible,share:rate17(p),role:m.role,trust:relations21.bond(t,p)};
  log20(w,p,'Vertrekwens',t.id,0,cause);
 }
 if(sporting){
  d.sporting=true;m.sport41=true;
  if(cause==='Degradatie')d.step42??=step41(w,t,p);
 }
 if(d.status==='open'){
  d.noRenew=!!d.sporting||persona20(p).loyal<.55;
  m.request=d.sporting||!prefersLoan29(p)?'Transfer':'Verhuur';
  d.request=m.request;
 }
 return d;
}
function resolveDeparture42(w,t,p,reason,wait=false){
 const m=p.mood17,d=m?.departure42;
 if(!d||d.status==='closed')return;
 d.status=wait?'paused':'closed';d.reason=reason;d.until=w.year;d.end=w.day;d.noRenew=false;
 delete m.request;
 if(!wait)delete m.sport41;
 if(['sale','leave','loan'].includes(p.rel21?.ask))delete p.rel21.ask;
 log20(w,p,wait?'Vertrek uitgesteld':'Vertrekwens afgerond',t.id,0,reason);
 if(controls42(w,t))modWorldMarket.note(w,p.name+' · '+reason);
}
function reviewLevel41(w,t,p,closing=false){
 const m=p.mood17;
 if(!m||p.loan||modWorldMarket.agreement14(w,p))return;
 const u=persona20(p),choice=levelChoice41(w,t,p,u,closing);
 if(choice.leave){
  if(!m.sport41||!m.departure42){
   if(m.request!=='Transfer')w.requests17=(w.requests17||0)+1;
   m.state=3;
   const d=departure42(w,t,p,choice.cause,choice.cause!=='Achterstallig spelersloon');
   if(d&&choice.cause==='Achterstallig spelersloon'){d.noRenew=true;m.request=d.request='Transfer'}
  }
  if(m.departure42?.status==='paused'){
   m.departure42.status='open';m.departure42.noRenew=true;
   m.request='Transfer';delete m.departure42.reason;
  }
  const d=m.departure42;
  if(d&&(w.year>d.review||w.year===d.review&&w.day>=d.reviewDay)){
   d.review=w.year+Number(w.day>=end16(w));d.reviewDay=w.day>=end16(w)?26:Math.min(end16(w),w.day+35);
   d.eligible=m.eligible;d.last='Mijn verzoek staat nog open.';
  }
  if(!closing)relations21.request(w,t,p,'sale');
  return;
 }
 if(m.sport41&&!m.departure42)departure42(w,t,p,'Eerder vertrekverzoek',true);
 const d=m.departure42;
 if(!d||d.status==='closed')return;
 if(d.cause==='Achterstallig spelersloon'){
  if(t.playerDue11>0)return;
  if(relations21.bond(t,p)>=d.trust||u.security+u.loyal>u.money||
     m.recent.length>=6&&rate17(p)>=target17[m.role]&&relations21.bond(t,p)>=60&&!m.run){
   resolveDeparture42(w,t,p,'De loonachterstand is ingelopen.');
   if(!m.run)m.state=0;
   return;
  }
 }
 if(m.promise20?.kind==='promotion'){
  if(d.status==='open')resolveDeparture42(w,t,p,'Ik wacht de promotie af.',true);
  if(!m.run)m.state=0;
  return;
 }
 const raised=t.division<d.division||d.cause==='Champions League'&&europe41(w,t,p,t,closing).qualified;
 // Review the actual objection. A breakthrough or a transfer approach
 // is not a request for more minutes. A regular playing every minute
 // cannot play 120%, nor can maximum trust rise by ten more points.
 const share=rate17(p),target=target17[m.role];
 const trust=relations21.bond(t,p);
 const delivered=m.recent.length>=6&&share>=target;
 const opportunity=delivered&&!m.run&&(d.share<target||trust>=d.trust||share>d.share);
 const settled=(trust/100+u.loyal+u.patience+u.minutes*(share-target))/(1+u.ambition);
 // More minutes in the same lower division alone do not repair a
 // relegation. Reassess after progress in the competition or a new campaign.
 const setback=d.cause==='Degradatie'&&t.change20===-1&&t.division>=d.division&&
   step41(w,t,p)>=(d.step42??0);
 const reconsider=d.sporting&&!setback&&delivered&&trust>=Math.min(d.trust,60)&&
   choice.pressure<3*settled&&!m.run;
 const due=w.year>d.review||w.year===d.review&&(w.day>=d.reviewDay||m.eligible>=d.eligible+6);
 const firm=['leave','bid'].includes(m.promise20?.kind);
 if(!firm&&d.cause!=='Achterstallig spelersloon'&&(raised||due&&(d.sporting?reconsider:opportunity))){
  resolveDeparture42(w,t,p,raised||d.sporting?'Het sportieve perspectief voldoet weer.':'Ik krijg nu genoeg kansen en wil blijven.');
  if(!m.run)m.state=0;
 }else if(due){
  if(d.status==='paused'){d.status='open';d.noRenew=!!d.sporting;m.request=d.request;delete d.reason}
  d.review=w.year+Number(w.day>=end16(w));d.reviewDay=w.day>=end16(w)?26:Math.min(end16(w),w.day+35);
  d.eligible=m.eligible;d.last=closing?'Na de seizoensafrekening wil ik nog steeds een andere stap zetten.':'Mijn verzoek staat nog open.';
 }
}
const euros17=n=>Math.max(1,Math.round(n*1000))/1000;
const rank17=(t,p)=>1+t.roster.filter(x=>x!==p&&(overall(x)>overall(p)||overall(x)===overall(p)&&x.id<p.id)).length;
function fitRole(t,p){
 // Competition for minutes is continuous. Tied players see equivalent
 // opportunities, with no quota of stars, starters or backup players.
 const here=p.mood17?.club===t.id;
 const rating=overall(p),form=here?(p.life20?.form||0):0;
 let competition=0;
 for(const x of t.roster)if(x!==p)competition+=bound20(.5+(overall(x)-rating-form*.55)/6);
 const demand=competition-(here&&p.mood17.recent.length?(rate17(p)-.5)*.8:0);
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
 return euros17(base17(p)*Math.exp(.035*seniority+.023*(role-4)+background+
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
   const a=w.teams[o.owner],p=(a?.roster||w.free).find(x=>x.id===o.id);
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
 if(w.globe20)relations21.update(w,t,p,fraction,{minutes:played,started,injured:injuredInMatch});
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
   if(controls42(w,t))modWorldMarket.note(w,p.name+(kept?' is tevreden met zijn minuten.':' vindt dat je de afspraak hebt geschonden en wil vertrekken.'));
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
  if(m.recent.length>=8&&m.role<5&&rate>target+.26&&p.life20.form>.5&&!m.raise){m.raise=true;if(controls42(w,t))modWorldMarket.note(w,p.name+' wil bij zijn volgende contract een grotere rol.')}
 }
 if(prev===m.state)return;
 if(m.state===3&&m.request)w.requests17=(w.requests17||0)+1;
 if(!controls42(w,t))return;
 const text=m.state===3&&!m.request?'is ontevreden over zijn situatie tot de overstap.':m.state===3?(m.request==='Verhuur'?'vraagt om verhuur.':'vraagt om een transfer.'):
  m.state<prev&&m.state?'ziet vooruitgang, maar heeft nog zorgen.':
  [m.request?'voelt zich beter, maar houdt zijn verzoek aan.':'is weer tevreden.', thin?'vraagt om meer speeltijd.':'wil zijn situatie bespreken.', thin?'is ontevreden over zijn rol.':'is ontevreden over zijn situatie.'][m.state];
 const why=thin||!m.state?roles17[m.role]+' · '+Math.round(rate*100)+'% gespeeld, '+Math.round(target*100)+'% als richtpunt.':
  relations21.summary(w,t,p).reasons.find(x=>x.startsWith('− ')&&x!=='− '+states17[m.state])?.slice(2)||'Bespreek zijn verwachtingen.';
 modWorldMarket.note(w,p.name+' '+text+' '+why);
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
function searchYears41(w,p){
 // A proposal conditional on expiry has no transfer fee, but the
 // applicant is still employed. Older saves can have an incomplete
 // release record. Respect a real registration on the free list.
 if(p.contract>0&&p.free20==null&&!w.free?.includes(p))return 0;
 const departure=p.prior20&&p.life20?.events?.findLast(e=>e[0]===p.prior20.year&&e[3]===p.prior20.club&&
  (e[2]==='Contract afgelopen'||e[2]==='Faillissement'));
 // A release at the season boundary has zero search time on opening day.
 const elapsed=departure?.[2]==='Faillissement'?Math.min(1,departure[1]/end16(w)):Number(!!p.prior20);
 const duration=Math.max(0,w.year-(p.free20??p.prior20?.year??w.year)+w.day/end16(w)-elapsed);
 if(!duration)return 0;
 // Search time can increase the need for work, but the opportunity to
 // wait for a better fit can outweigh the need for an immediate income.
 const u=persona20(p);
 return duration*bound20(1-u.patience+u.security+u.money+u.minutes-u.ambition);
}
function marketLevel42(w,t){
 // An outside employer represents a separate local market. Sharing a
 // country with a playable league does not grant that league's status.
 return t.outside42?t.market42:w.strength[t.country]?.[t.division];
}
// Capture the outstanding request before exit() closes the old dossier.
// A job at a lower level remains a sporting compromise at another club,
// too. An unfulfilled salary claim or a lack of minutes is not a request
// for a stronger league. European qualification has its own check.
function previous42(w,t,p,division=t.division){
 const previous={club:t.id,wage:wage(p),year:w.year};
 const m=p.mood17,d=m?.departure42;
 const external=t.outside42&&!d&&levelChoice41(w,t,p,persona20(p),true);
 const wanted=m?.sport41&&(!d||d.status==='open')||external?.leave;
 const cause=d?.cause??external?.cause;
 const current=marketLevel42(w,t);
 const played=t.outside42?current:w.strength[t.country]?.[division];
 // Past employment is evidence, not a demand to go up a division.
 // Store the level at release, before the old club can move again.
 if(!t.outside42&&m?.recent?.length)previous.share42=rate17(p);
 if(!wanted||cause==='Champions League'||cause==='Achterstallig spelersloon'){
  if(Number.isFinite(played))previous.played42=played;
  return previous;
 }
 previous.higher41=true;
 if(Number.isFinite(current))previous.level42=Math.max(played??current,current+step41(w,t,p));
 return previous;
}
function opportunity42(w,path){
 const calendar=modWorldCompetitions.leagueDays;
 const dates=path.next?calendar.length:calendar.reduce((n,day)=>n+Number(day>=w.day),0);
 return path.minutes/(90*Math.max(1,dates,path.games));
}
function payRisk42(t,u){
 if(!(t.playerDue11>0))return 0;
 const payroll=t.roster.reduce((s,x)=>s+wage(x)*(x.loan?.share??1),0);
 return Math.log1p(t.playerDue11/Math.max(.001,payroll))*(1.2+1.6*u.money+2*u.security);
}
// Only the fixture index is cached. Read scores live, without projecting
// a promotion or relegation into the actual competition or its entry list.
const campaignIndex42=new WeakMap();
function campaign42(w,t,u){
 const levels=w.strength[t.country],games=w.fixtures;
 if(!games?.length||w.finished||w.custom||t.outside42||t.division>=4||!levels)return 0;
 let index=campaignIndex42.get(games);
 if(!index||index.n!==games.length){
  index={n:games.length,byTeam:new Map()};
  for(const g of games)if(g.type==='league')for(const id of [g.h,g.a]){
   if(!index.byTeam.has(id))index.byTeam.set(id,[]);
   index.byTeam.get(id).push(g);
  }
  campaignIndex42.set(games,index);
 }
 const schedule=index.byTeam.get(t.id);
 if(!schedule?.length)return 0;
 let edge=0;
 for(const f of schedule)if(f.sc&&f.day<=w.day&&!f.withdrawn22)
  edge+=modWorldCompetitions.result44(f,Number(f.a===t.id));
 const possible=levels[t.division-Math.sign(edge)];
 if(!edge||!Number.isFinite(possible))return 0;
 // Stronger evidence as results accumulate. One player's faith in a
 // promotion bid need not mirror another's aversion to relegation.
 return (possible-levels[t.division])*(edge/schedule.length)**2*(edge>0?u.risk:u.security);
}
// The signed forecast is not a promise that every undecided rival
// leaves. Compare with the same competition including those who can
// stay. Never add matches, count a signed departure, or consult a
// manager's unannounced decision. The player's assessment is private.
function prospect42(w,t,p,path,u,pending41){
 const access=opportunity42(w,path);
 if(!path.next||!access)return access;
 const open=t.roster.filter(x=>x.id!==p.id&&!x.loan&&!x.young42&&x.contract===1&&
  (!w.finished||!pending41||pending41.has(x))&&!modWorldMarket.agreement14(w,x));
 if(!open.length)return access;
 const R=modWorldRecruitment;
 const firm=t.outside42?R.externalFuture42(w,t):R.squad42(w,t,1,pending41).players;
 const field=firm.filter(x=>x.id!==p.id).concat(open,p);
 const crowded=R.allocation42(t,field,0,t.outside42?t.board20.youth:R.plans14(w,t).rotation).find(x=>x.p===p).share;
 const evidence=mean17(open.map(x=>x.mood17?.recent?.length?rate17(x):target17[x.mood17?.role]??0));
 const caution=(1-u.risk+u.security+evidence)/3;
 return access*(1-caution*Math.max(0,1-crowded/path.share));
}
function outlook(w,t,p,source,search=source?0:searchYears41(w,p),
 league=league41(w,t,p,source,persona20(p),search),europe=europe41(w,t,p,source,nextSeason41(w,t,source)),purpose,u=persona20(p),access){
 const r=overall(p),m=p.mood17,role=fitRole(t,p);
 const available=t.outside42?t.roster.filter(x=>!x.young42):t.roster;
 const rating=available.length?mean17(available.map(overall).sort((a,b)=>b-a).slice(0,5)):t.market42??null;
 const future=nextSeason41(w,t,source,purpose)||purpose!=='loan'&&(w.finished||w.day>=164);
 const strength=(marketLevel42(w,t)??rating)+(future?campaign42(w,t,u):0);
 const rep=t.rep20;
 const home=p.nat===(t.code||modDataNations.LEAGUE[t.country]),returning=p.life20?.first===t.id||p.icon20===t.id;
 // The applicant sees enforcement and actual wage arrears, not a private bank balance.
 const overdraft=t.watch11?.level>=3||t.licence?.ban?u.security*2:0;
 const risk=Math.max(overdraft,source===t?0:payRisk42(t,u));
 const status=(rating??strength)*.47+strength*.20+t.prestige*.25+(rep?.world||strength)*.08+(home?u.home*.9:-(1-u.adapt)*.95)+(returning&&p.age>=29?u.loyal*4:0)+bound20((t.manager-(rating??strength))*.035,-1,1)-risk;
 const owner=source&&source!==t&&purpose!=='academy'?source:null,renew=source===t&&purpose!=='academy';
 const listed=!!owner&&(owner.outside42?p.available20===w.year||m?.request==='Transfer':modWorldPrices.position(w,owner,p).listed);
 const settled=!!owner&&m?.state===0&&!listed&&(m.recent.length>=4?rate17(p)>=.65:m.role>=5&&trait17(p,'thuis')<.67);
 const blocked=m?.recent?.length>=5&&rate17(p)<.29;
 const need=!!(blocked||listed||m?.state>=2);
 const elite=(future?w.nextEntries41:w.entries)?.some(g=>g.includes(t.id));
 const training=modWorldFacilities.effective(t,'training');
 const draw=status+hall32.value(w,t.boss20?.id,'p',p.id,true)*.015+(relations21.bond(t,p)-50)*.045+(elite?2:0)+Math.min(1.6,Math.max(0,training-1)*.20);
 const ambition=u.ambition,loyal=u.loyal;
 const change=league.step,higher=owner?Math.max(0,step41(w,owner,p)-change):0;
 const move=renew?levelChoice41(w,t,p,u,false,league,europe):null;
 // Compare the new opportunity with the level the player was seeking.
 // Count the stronger signal once. Old saves only knew the former club.
 let pressure=league.pressure*.8;
 // Someone signing before expiry has a current job to compare with
 // the new role. Use present appearances and the present league, not
 // a guessed relegation or a fabricated spell as a free agent.
 const employer=purpose==='expiry'&&!source&&employer42(w,m?.club);
 const employed=employer&&employer.roster.includes(p);
 const prior=employed?{
  club:employer.id,played42:marketLevel42(w,employer),share42:m.recent?.length?rate17(p):undefined,
  openingRole42:target17[m.role],
  higher41:!!m.sport41&&(!m.departure42||m.departure42.status==='open'),
  level42:marketLevel42(w,employer)+step41(w,employer,p)
 }:!source&&p.prior20;
 // At career start there are no individual match records. A player's
 // outlook then uses the role available at the old club. A later exit
 // always replaces this estimate with the observed employment record.
 const previousShare=prior?.share42??prior?.openingRole42;
 if(prior?.higher41&&!league.reason&&!europe.reason){
  const gap=Number.isFinite(prior.level42)?Math.max(0,prior.level42-strength):prior.club===t.id?change:0;
  pressure=Math.max(pressure,gap*ambition/(1+search*6));
 }else if(previousShare>0&&Number.isFinite(prior.played42)&&!league.reason&&!europe.reason){
  // A reserve can trade a strong league for a route into the side.
  // A proven regular has more to lose, even without a formal request.
  const gap=Math.max(0,Math.min(r,prior.played42)-strength);
  pressure=Math.max(pressure,gap*previousShare*ambition/(1+search));
 }
 const diff=r-draw+(renew?Math.max(0,move.pressure):pressure+europe.pressure);
 const allowance=6.1+5*(1-ambition)+
  (need&&!m?.sport41?4:0)+(m?.state===3&&!m.sport41?2:0)+(p.age>=31?2:0)+
  (source?Math.min(higher,5)*ambition:employed?0:2+Math.log1p(search)*(5-3*u.patience));
 let reason='';
 if(!renew&&purpose!=='academy'&&purpose!=='loan'){
  // A preference for minutes is valuable only where real games and a
  // place on the team are in prospect. Judge the professional move
  // before haggling. The offered wage cannot buy out this judgement.
  access??=opportunity42(w,modWorldRecruitment.minutes42(w,t,p));
  const early=bound20((27-p.age)/9),late=bound20((p.age-28)/8);
  const staff=staff20(t);
  const coaching=(staff.youth+staff.management)/200;
  const development=early*(u.pro+u.ambition)*((training/10+coaching)*.5-.5);
  const route=(access-.5)*(4+6*early)*u.minutes+6*development;
  const distance=home?-u.home*.17:u.home*(1-u.adapt)*.44;
  const focus=Math.max(0,.3+.9*u.ambition+.32*u.fight+.16*u.patience+distance-.29*u.money-.2*u.risk-.12*late);
  // A promotion in status can still cost a regular his place. A
  // sustained playing record matters more than a speculative job title.
  const played=m?.recent?.length?rate17(p)*m.recent.length/(m.recent.length+1):prior?.share42??0;
  const sacrifice=Math.max(0,played-access)*u.minutes*(u.pro+u.fight);
  const venture=u.risk+u.money+Math.max(0,development)+Math.log1p(search)*u.security;
  if(sacrifice>venture)reason='Hij wil zijn speeltijd niet opgeven voor dit vooruitzicht.';
  else if(Math.max(0,diff)*focus>allowance+route)
   reason=risk>overdraft&&Math.max(0,diff-risk+overdraft)*focus<=allowance+route?'Hij twijfelt aan de betaalzekerheid door openstaande spelerslonen.':
    source||employed?'Het sportieve vooruitzicht weegt niet op tegen de stap terug.':'Hij wacht liever op een club die beter bij zijn sportieve ambities past.';
 }else if(!renew&&diff>allowance&&(u.ambition>u.minutes+u.money*.35||u.home>u.adapt+.4&&!home))reason='Het sportieve niveau ligt te ver onder zijn ambitie.';
 if(owner&&settled&&loyal>.74&&draw<owner.prestige-3)reason='Hij speelt veel en wil zijn huidige club niet verlaten voor deze stap.';
 else if(move?.leave&&move.cause==='Achterstallig spelersloon')reason='Hij wil eerst dat de achterstallige salarissen betaald worden.';
 else if(move?.leave||renew&&m?.departure42?.noRenew&&m.departure42.sporting)reason='Hij wil op een hoger niveau spelen en staat niet open voor verlenging.';
 else if(renew&&m?.departure42?.noRenew)reason='Hij houdt vast aan zijn vertrekverzoek en wil nu niet verlengen.';
 else if(renew&&m?.state===3&&loyal<.55)reason='Hij wil eerst meer spelen voordat hij opnieuw onderhandelt.';
 const sporting=[europe.reason,league.reason].filter(Boolean).join(' ');
 const request=m?.departure42;
 const stepReview42=renew&&request?.sporting&&request.status==='open'&&request.noRenew&&
  !sporting&&!t.playerDue11&&!p.loan&&!t.outside42&&!blocked&&!p.terms20?.stepBroken42&&
  !['leave','sale','bid'].includes(m.promise20?.kind)&&
  ['Doorbraak','Competitieniveau','Concreet aanbod','Degradatie','Europees ticket gemist','Promotiedoel gemist'].includes(request.cause)?
  {pressure:move.pressure,trust:relations21.bond(t,p)}:null;
 return {role,listed,settled,blocked,need,elite,diff,ambition,loyal,renew,reason:sporting||reason,
   ...(stepReview42?{stepReview42}:{})};
}
// Value all routes in weekly thousands. A guaranteed signing payment,
 // optional year and conditional premia have different risk and timing.
function package42(t,p,d){
 const u=persona20(p),x=d.options20||{};
 const share=d.share42??target17[d.role]??0;
 const exposure=d.games42??14,years=Math.max(1,d.years||1);
 const games=exposure*bound20(share*1.25);
 const finishRate=(p.life20?.goals||0)/((p.life20?.min||0)/90+5);
 const rank=t.ledger?.merit||0,prospect=(1+Math.tanh((d.stage42??0)/10))*.5;
 const chance=prospect*(rank>0?.5:.25);
 const uncertain=games*(x.appearance||0)+exposure*share*finishRate*(x.goal28||0)+
  chance*((x.title28||0)+(t.division===0?x.europe28||0:x.promotion||0));
 const discount=(.5+.5*u.risk)/(1+u.security);
 const bonus=uncertain*discount/52;
 const guarantee=(d.fee||0)/(52*years);
 const extras=guarantee+bonus;
 // A salary concession for opportunities is already in the quote. Compare
 // offers by their surplus over the player's valuation, never add minutes again.
 // A pre-contract can raise the asking price for an extension. Once
 // both packages qualify, don't charge that premium to the incumbent
 // a second time when the player chooses between those same offers.
 const value=(d.weekly+extras)/Math.max(.001,d.comparisonReference42??d.reference42??base17(p));
 return {bonus,guarantee,extras,score:Math.log(Math.max(.0001,value))*(4+4*u.money)};
}
function liveInterest42(w,t,p){
 const visits=w.follow28?.[p.id]||{};
 return Object.keys(visits).filter(k=>{
  if(k===t.id||!(visits[k]>=w.day))return false;
  const club=employer42(w,k);
  return !!club&&!modWorldLicence.banned(club,w.year)&&club.licence?.action!=='bankrupt';
 });
}
// Even a player content with his sporting level can be willing to
// wait for a better contract. A lead carries no guaranteed extra pay.
function comparison42(u){
 return u.ambition+(1-u.ambition)*u.money*u.risk;
}
// The agent can advise comparing terms before there is a second bid.
// For a simultaneous batch there is no privileged first proposal. Its
// shared clock uses the set of contacts; rank individual packages later.
function freeReview42(w,t,p,deal,contacts,together,u=persona20(p)){
 const base=u.ambition+comparison42(u)*contacts;
 const old=p.prior20;
 if(!old)return base;
 const search=Math.log1p(searchYears41(w,p));
 const urgency=search*(u.security+u.money)*(1-u.patience);
 if(together||!(deal?.weekly>0))return base/(1+urgency);
 const pay=deal.weekly+package42(t,p,deal).extras;
 const loss=old.wage>0?Math.max(0,Math.log(old.wage/pay)):0;
 const stage=marketLevel42(w,t);
 // Opening free agents have a named last club but no invented minutes.
 // Never infer its historical level after a promotion or relegation.
 const first=old.year===0&&w.year===1&&w.teams[old.club];
 const target=old.level42??old.played42??(first?marketLevel42(w,first):undefined);
 const drop=Number.isFinite(target)&&Number.isFinite(stage)?Math.max(0,target-stage):0;
 const credibility=deal.credibility42??1;
 const role=target17[deal.role]??0;
 const access=Math.min(role,deal.access42??deal.share42??role)*credibility;
 const minutes=Number.isFinite(old.share42)?old.share42-access:role-access;
 const cost=u.money*loss+u.ambition*Math.tanh(drop/10)+u.minutes*minutes;
 // A long spell without income can erode readiness to wait. A higher
 // wage alone cannot turn a failed sporting test into a viable offer.
 return (base+Math.max(0,cost)*(1+u.pro))/(1+urgency);
}
function agent28(w,t,p,league,europe,u=persona20(p),alone=false){
 const source=employer42(w,p.mood17?.club);
 league??=league41(w,t,p,source,u);
 europe??=europe41(w,t,p,source,nextSeason41(w,t,source),false,u);
 const interest=liveInterest42(w,t,p);
 const other=modWorldIncoming.both42(w).filter(o=>{
  if(o.id!==p.id||o.buyer===t.id||!o.deal17)return false;
  const club=w.teams[o.buyer],x=o.deal17,owner=w.teams[o.owner];
  return !!club&&!club.insolvent22&&canRelease11(w,owner,p)&&!linked21(w,club.id,o.owner)&&
    modWorldLoans.availablePlaces(w,club)>0&&withinOwner21(club,o.price,x.weekly,w)&&
    modWorldMarket.permitBid11(w,club,o.price,x.fee,x.weekly,false,false,x.options20?.split?Math.floor(o.price/2):0).ok;
 });
 const peers=alone?[]:other.map(o=>o.deal17.weekly);
 // A conditional enquiry about an expiring player is not a job offer.
 // Count live international contracts on the same footing as domestic
 // alternatives. Ignore loans, withdrawn authorizations and lost funds.
 if(!alone&&source)for(const o of w.crossBids42||[]){
  if(o.id!==p.id||o.to===t.id||o.from!==source.id||o.loan||!o.authorized||o.year!==w.year||o.due<w.day)continue;
  const buyer=employer42(w,o.to);
  if(!buyer||buyer.insolvent22||!canRelease11(w,source,p)||!modWorldMarket.windowOpen(w)||w.finished||
     !buyer.outside42&&modWorldLoans.availablePlaces(w,buyer)<=0)continue;
  const fee=o.fee+o.sign;
  if(buyer.outside42?!modWorldAbroad.canHire42(w,buyer,{fee:o.sign,weekly:o.weekly,years:o.years},o.fee):
   !modWorldMarket.permitBid11(w,buyer,o.fee,o.sign,o.weekly).ok||!withinOwner21(buyer,o.fee,o.weekly,w)||
   !modWorldFinance.commitment42(w,buyer,p,{fee,weekly:o.weekly,years:o.years}).ok)continue;
  peers.push(o.weekly);
 }
 if(!alone&&(w.tenders28?.length||w.offers?.length||w.otherBids14?.offers?.length||w.teams[w.owner21?.active]?.offers22?.length))
  peers.push(...modWorldMarket.alternatives42(w,p,t));
 // Keep other live offers in both valuations. The current pre-contract
 // round only changes the agent's demands in a renewal negotiation.
 let outsideRound;
 if(!alone&&source===t&&p.contract===1)for(const o of w.preBids42||[]){
  if(o.id!==p.id||o.from!==source.id||o.year!==w.year||o.due<w.day||linked21(w,o.from,o.to))continue;
  const buyer=employer42(w,o.to);
  if(!buyer||buyer.insolvent22||modWorldMarket.preFunds42(w,buyer,p,{weekly:o.weekly,fee:o.sign,years:o.years}).reason)continue;
  outsideRound??={offers:peers.length,alternative:Math.max(0,...peers)};
  peers.push(o.weekly);
 }
 const priority=europe.reason?'deelname aan de Champions League':league.hard?'een hoger competitieniveau':
  [[europe.preference,'deelname aan de Champions League'],[league.preference,'een hoger competitieniveau'],
   [u.money,'loon en tekengeld'],[u.minutes,'een geloofwaardige rol'],[u.ambition,'sportieve groei'],[u.security,'contractzekerheid'],[u.home,'een vertrouwde omgeving']].sort((a,b)=>b[0]-a[0])[0][1];
 return {interest,offers:peers.length,alternative:Math.max(0,...peers),priority,outsideRound,
  patience:u.patience*.64+u.security*.2+u.pro*.16,firm:u.money*.42+u.ambition*.32+u.security*.26};
}
function proposal(w,t,p,source,years=3,role,purpose,pending41){
 const expiry=purpose==='expiry';
 const path=modWorldRecruitment.minutes42(w,t,p,role,purpose==='loan'?'now':purpose==='option'||expiry?'next':purpose==='academy'&&!w.finished&&w.day<164?'now':undefined,pending41,
  purpose==='loan'&&p.contract===1?modWorldLoans.halfLoanEnd42(w):undefined);
 role??=path.role;
 if(![1,2,3,4].includes(years)||!Number.isInteger(role)||!roles17[role])return null;
 const u=persona20(p),wait=source?0:searchYears41(w,p);
 const europe=europe41(w,t,p,source,nextSeason41(w,t,source,purpose),purpose==='loan',u),league=league41(w,t,p,source,u,wait);
 const access=prospect42(w,t,p,path,u,pending41);
 const a=outlook(w,t,p,source,wait,league,europe,purpose,u,access),m=p.mood17,up=role-path.role;
 const academy=purpose==='academy';
 let reason=a.reason;
 if(role<=1&&p.age>22)reason='Een jeugdrol past niet meer bij zijn leeftijd.';
 const others=t.roster.filter(x=>x.id!==p.id&&!x.young42);
 if(role>=4&&up>0&&path.credibility<.26+.26*u.minutes-.15*u.risk)reason='Hij ziet te veel concurrentie voor de beloofde rol.';
 if(path.role-role>=3&&p.age<32&&!(role===0&&p.age<=20&&path.role===3)&&a.diff>-7)reason='Hij verwacht een grotere rol in de selectie.';
 if(a.renew&&m?.state>=2&&role<m.role&&a.loyal<.68)reason='Hij accepteert geen kleinere rol na de gemiste speeltijd.';
 if(a.renew&&m?.raise&&role<=m.role&&u.ambition>.55)reason='Hij verwacht na zijn prestaties een grotere rol.';
 const base=wageAsk11(w,p),drive=u.money,current=wage(p);
 const initial=!academy&&source&&source!==t&&!a.need?modWorldPrices.recent28(w,source,p):0;
 if(initial&&role<=m?.role&&initial*(u.loyal+u.security)>u.ambition+u.risk&&t.prestige<=source.prestige)reason='Hij wil eerst zijn kans bij zijn nieuwe club afwachten.';
 const agent=agent28(w,t,p,league,europe,u,purpose==='standalone');
 const proof=p.market28?p.market28[0]/(10+p.market28[1]):0;
 const band=Math.round(overall(p)/5);
 const [supply,available]=w.labour42?.pool?.[band]||[0,0];
 const scarcity=supply?.075*Math.log((supply+4)/(available+4)):0;
 const similar=w.labour42?.jobs?.[band+'/'+Math.floor(role/2)]||0;
 const nearby=others.filter(x=>x.week17>0&&Math.abs(overall(x)-overall(p))<=4&&!x.loan&&Math.abs((x.mood17?.role??3)-role)<=1);
 const local=nearby.length?mean17(nearby.map(x=>Math.log(wage(x)/base17(x)))):0;
 const peers=.29*Math.tanh(similar)+.16*Math.tanh(local);
 const interest=Math.log1p(agent.interest.length),interestWeight=comparison42(u);
 // The value of waiting falls while a search is fruitless. A long
 // spell out of work stops being an unqualified discount as soon as
 // there is a concrete alternative. Leads alone give less bargaining power.
 const search=Math.log1p(wait)*(.16+.27*(1-agent.patience)+.09*u.minutes);
 const physical=.11*Math.tanh(Math.max(0,(p.injuredUntil||0)-w.day)/35);
 const late=Math.max(0,p.age-29);
 // A future employer negotiates against the actual wage. No part of
 // the old contract is guaranteed past its expiry (source is null).
 const last=academy?0:source||expiry?current:p.prior20?.wage||0;
 // An old wage informs the conversation, but a former reserve negotiating
 // for a leading role is valued on present ability and evidence.
 const history=last?.08*Math.tanh(Math.log(last/base))/(1+Math.abs(role-(m?.role??role))):0;
 // An incumbent can keep the guaranteed wage for the remaining term.
 // Compare packages over that same period. Near expiry the fallback is
 // weaker. The existing contract is untouched until a signature.
 // A live extension replaces the old wage today. Both terms include
 // the current season, even on a partial pay week. Once books close
 // a new deal starts next season with its full term still to run.
 const elapsed=a.renew?(w.finished?1:portion11(w)):0;
 const oldRemaining=a.renew?Math.max(0,p.contract-elapsed):0;
 const newRemaining=w.finished?years:years-elapsed;
 const certainty=oldRemaining*(.35+.65*u.security);
 const experience=Math.log1p((p.life20?.min||0)/900);
 const achievement=.045*Math.tanh(experience/2)*u.ambition+.08*Math.tanh((p.caps15||0)/15)*u.money;
 const trust=a.renew&&m?Math.tanh((50-relations21.bond(t,p))/24)*u.security*.065:0;
 const status=role>=6?.045*u.fight*(role-5)*path.credibility:0;
 const responsibility=.024*(role-4);
 // A starting role in one remaining game does not offer a whole
 // season of work. Compare to the league dates still on the market.
 // Never infer extra fixtures from a future admission or a cup run.
 const opportunity=(.5-access)*.22*u.minutes;
 const attachment=academy&&t===source?-.095*u.loyal:a.renew?-.05*u.loyal:
  (a.settled?.10+a.loyal*.21:0)+initial*(u.loyal+1-u.adapt)*.19;
 const term=(years-2)*(.034*u.ambition*Math.tanh((26-p.age)/5)-.044*u.security);
 const health=physical+late*(.008+.01*u.security);
 const support=academy?talent29.staff(t).education*u.pro*.13:0;
 const locked=source&&!a.renew&&!academy?bound20((p.contract-portion11(w))/years):0;
 const guarantee=Math.max(locked*current*(.45*u.security+.55*drive),
  a.renew&&newRemaining>0?last*oldRemaining/newRemaining*(.55+.45*u.security):0);
 const months=academy?.5+drive*2+u.ambition:source?(a.renew?1.7:.6):Math.max(0,drive*12+u.risk*3+Math.max(0,a.diff)*.45-Math.max(0,p.age-28)*.55);
 function price({offers,alternative},diff){
  const pressure=limit17(diff*.012,-.11,.26);
  const demand=.026*interestWeight*interest+.095*Math.log1p(offers);
  const unemployment=Math.tanh(search)/(1+offers+interest*interestWeight);
  const market=base*Math.exp(scarcity+peers+proof*.86+(p.life20?.form||0)*.021+demand+
     responsibility+history+.17*(drive-.45)-health-unemployment);
  const target=market*Math.exp(opportunity+term+attachment+pressure-status-support+achievement+trust);
  let quote=target+(certainty>0?Math.max(0,last-target)*certainty/(certainty+newRemaining):0);
  // Compare with the last actual salary in a comparable role. A path
  // from the bench to the side can offset a cut in fixed pay.
  if(!source&&!academy&&last>target&&p.prior20?.share42>0){
   const share=p.prior20.share42;
   const gain=u.minutes*Math.max(0,access-share);
   const weight=u.money*u.patience*share/(1+gain+wait+years*u.security);
   quote*=Math.exp(weight*Math.tanh(Math.log(last/target)));
  }
  const rival=alternative*(.52+.44*drive);
  const minimum=euros17(Math.max(quote*(.83+.14*agent.firm),guarantee,rival));
  const weekly=euros17(Math.max(minimum,quote));
  const fee=Math.round(weekly*(months+(years-1)*.7+drive*.6));
  return {minimum,weekly,fee,reference42:weekly+fee/(52*years)};
 }
 const terms=price(agent,a.diff);
 if(a.renew&&agent.outsideRound){
  // An approach can also increase career pressure. Keep its effects on
  // willingness and wages above. The comparison alone uses the same
  // circumstances without the competing bids currently being ranked.
  const context={...w,preBids42:w.preBids42.filter(o=>o.id!==p.id)};
  const baseline=outlook(context,t,p,source,wait,league,europe,purpose,u,access);
  const own=price(agent.outsideRound,baseline.diff);
  terms.comparisonReference42=own.reference42;
  terms.comparisonWeekly42=own.weekly;
  terms.comparisonFee42=own.fee;
 }
 const {weekly}=terms;
 if(a.renew&&agent.offers&&agent.alternative>weekly&&agent.patience*u.ambition>u.loyal&&role<=m?.role&&w.day<end16(w))reason='Zijn zaakwaarnemer wil eerst het andere aanbod bespreken.';
 const sporting=europe.reason||league.reason;
 if(sporting)reason=a.reason;
 // The player can still accept work which ends this season. A binding
 // transfer for next year and a renewal require an intention to continue.
 // The clubs hear the answer, never the underlying private assessment.
 const continues=years>1||purpose==='option'||w.finished||w.day>=164||nextSeason41(w,t,source,purpose);
 if((!reason||a.stepReview42)&&!academy&&purpose!=='loan'&&continues&&retirement42(w,p,true,u).stop)
  reason='Hij overweegt na dit seizoen te stoppen en wil nu niet voor volgend seizoen tekenen.';
 if(a.stepReview42&&(reason!==a.reason||years<=p.contract))delete a.stepReview42;
 return {...a,role,years,...terms,reason,willing:!reason,
  share42:path.share,games42:path.games,credibility42:path.credibility,access42:access,
  stage42:(modCorePlayers.quality(t)??overall(p))-(marketLevel42(w,t)??overall(p)),
  ...(sporting?{sporting41:europe.hard||league.hard?'refused':'pending'}:{})};
}
function sign17(p,t,w,deal){
 if(w.preBids42?.length)modWorldMarket.clearPre42(w,p.id,'Hij tekent bij '+t.name+'.');
 modWorldPlayerDialogue.complete(t,p);
 talent29.graduate(w,t,p);
 if(w.globe20){
  const renew=p.mood17?.club===t.id&&!p.loan;
  if(!renew)p.intent32={club:t.id,sign:deal.fee||deal.signing||0};
  p.terms20=deal.options20||options20(w,t,p,{});
  p.role42={club:t.id,coach:t.boss20?.id||t.id,by:t.id===w.owner21?.active?'Eigenaar':t.boss20?.name||t.name,
   year:w.year,day:w.day,role:deal.role,years:deal.years,rating42:overall(p)};
  delete p.lead29;delete p.free20;delete p.prior20;delete p.available20;delete p.review29;delete p.recovery43;delete p.exit20;if(renew)w.globe20.activity.renew++;
  const prior=p.mood17?.club&&employer42(w,p.mood17.club);
  if(!renew&&prior)relations21.exit(w,prior,p,false);
  log20(w,p,renew?'Verlenging':'Contract',t.id,deal.weekly,roles17[deal.role]+' · '+deal.years+' jr');
  if(renew&&p.terms20.step42)log20(w,p,'Stap hoger afgesproken',t.id,0,'Meewerken aan een sportieve stap hoger');
 }
 if(deal.years>0&&p.mood17?.club!==t.id)p.joined17=w.year;p.week17=deal.weekly;p.contract=deal.years+Number(!deal.renew&&!w.finished&&(w.day>=164||!!p.loan));delete p.salaryFactor;
 const old=p.mood17;
 if(old?.club===t.id){
  if(!p.loan){
   const sporting=old.departure42?.sporting&&old.departure42.status!=='closed';
   resolveDeparture42(w,t,p,'Nieuwe voorwaarden overeengekomen');
   // Clear the resolved objection in both representations. A concurrent
   // dispute about playing time survives the signature.
   if(sporting&&!old.run&&rate17(p)>=target17[deal.role])old.state=0;
  }
  if(deal.role>old.role)delete old.raise;old.run=Math.max(0,old.run-1);old.role=deal.role}
 else reset17(p,deal.role,t.id,w.year);
 if(w.globe20){relations21.ensure(w,t,p);relations21.check(w,t,p,'contract')}
}
function aiDeal(w,t,p,source,fee,relief=0,flags=null,guaranteed=fee,report,review=null,duration){
 // The optional observer receives only the actual first obstacle. It
 // never reruns a negotiation, changes an offer or enters the save.
 const reject=(rejection,reason)=>{
  if(review)Object.assign(review,{rejection,reason});
  return null;
 };
 if(linked21(w,t.id,source?.id)||!Number.isFinite(fee)||fee<0)return reject('scope');
 report??=modWorldRecruitment.report9(w,t,p);
 const years=duration??horizons42(w,t,report,w.day>=164||!!source&&modWorldMarket.deferred14(w,source.id))[0];
 if(![1,2,3,4].includes(years))return reject('scope');
 if(review)review.duration=years;
 let q=proposal(w,t,p,source,years,modWorldRecruitment.minutes42(w,t,report).role);
 if(!q.willing&&q.role>=5)q=proposal(w,t,p,source,years,q.role-1);
 if(!q?.willing)return reject('player',q?.reason);
 // Contract options change what the player will accept. Agree on those
 // before negotiating the wage, just as in an offer from the manager.
 q=negotiate20(w,t,p,q,flags??{extend:p.age<23&&t.board20?.youth>.6,adjust:t.board20?.finance>.5},source?guaranteed:0);
 if(!q)return reject('options');
 const policy=modWorldRecruitment.plans14(w,t),judgment=staff20(t).market/100;
 const deadline=modWorldPrices.urgency28(w,modWorldRecruitment.view14(w,t)),confidence=policy.confidence;
 const patience=modCoreStrategy.traits22(t.boss20||t,t.style).patience/100;
 const haste=policy.ambition*(1-judgment)*(deadline+policy.pressure*confidence)*(1.3-.6*patience);
 const premium=haste*(1-policy.finance)*policy.risk;
 q=bid42(w,t,p,q,report,{urgency:deadline,premium,owner:source?.id||'free'});
 if(!q)return reject('wage');
 const weekly=q.weekly;
 const start=source&&modWorldMarket.deferred14(w,source.id)?164:w.day;
 const terms={...q,instalment:Math.max(0,guaranteed-fee)};
 if(review)Object.assign(review,{proposedWeekly:weekly,proposedSigning:q.fee});
 const permit=modWorldMarket.permitBid11(w,t,guaranteed,q.fee,weekly,false,false,terms.instalment,review);
 if(!permit.ok)return reject('permit',permit.reason);
 if(!withinOwner21(t,guaranteed,weekly,w))return reject('owner');
 if(!modWorldFinance.sustainableSigning(w,t,{...p,week17:weekly},fee+q.fee+due20(w,t),relief,start,null,terms))return reject('budget');
 return q;
}
// A coach may value continuity or a young reserve more highly than a
// colleague. This only ranks candidates, never modifies match attributes.
function rotation17(w,t,p,staff=staff20(t),traits=modCoreStrategy.traits22(t.boss20||{id:t.formSeed??t.id},t.style)){
 const brief=t.policy21,m=p.mood17;
 const played=m?.club===t.id&&m.recent?.length?rate17(p):null;
 const debt=played===null?0:Math.max(0,(target17[m.role]||0)-played);
 const habit=played===null?0:played*(traits.stubborn*.036+traits.loyalty*.014);
 const promise=m?.promise20?.kind;
 const intent=promise==='minutes'?Math.max(0,m.promise20.goal-m.promise20.total)/Math.max(1,m.promise20.left)/90*6:promise==='recover'?-7:0;
 const current=modCorePlayers.effective12(p);
 const skill=(current.power+current.aim+p.mass+p.stamina)/4;
 const attention=.7+staff.adapt*.003-traits.stubborn*.002;
 const ability=overall(p)*(1-attention)+skill*attention;
 const youth=p.age<=22?(brief?.young||0)+(staff.youth-50)*.027+(traits.academy-50)*.022:p.age>=28?(traits.experienced-50)*.025:0;
 const fitStyle=((t.style??.5)-.5)*(current.power-p.mass)*.12;
 const plan=p.loan?.pact27;
 let agreement=0;
 if(plan){
  const q=modWorldLoans.progress27(w,t,p);
  const target=Math.max(q.target,(plan.pledge?.[2]||0)/100);
  const shortfall=Math.max(0,target-(q.follow??q.share??target));
  agreement=(shortfall+(plan.warning!=null&&q.gap>0?q.gap*.5:0))*staff.social/100*(1-traits.stubborn/100)*5;
 }
 return ability+agreement+intent+habit+youth+fitStyle-(100-p.fit)*(brief?.rest||0)+
  (p.life20?.form||0)*.62+debt*(4+staff.management*.08);
}

function resaleProfit45(price,percent,fee){
 return Math.round(Math.max(0,fee-price)*percent/100);
}
function resaleShare(p,from,fee){
 const c=p.sellOn;
 return c&&c.holder===from?resaleProfit45(c.price,c.percent,fee):0;
}
function recordDeal(w,p,from,to,fee,type,by32){
 const loan=type==='Huur'||type==='Verhuur';
 move20(w,p,from,to,fee,type,loan);const c=p.sellOn,beneficiary=c&&w.teams[c.club];
 const share=!loan&&beneficiary&&w.teams[from]?resaleShare(p,from,fee):0;
 if(share){
  modWorldMarket.cashDay44(w,w.teams[from],share,beneficiary);
  w.teams[from].cash-=share;beneficiary.cash+=share;flow(beneficiary,'sales',share);
  if([from,c.club].some(id=>controls42(w,id)))w.news.unshift({day:w.day,year:w.year,msg:'Doorverkoop · '+p.name+' · '+beneficiary.name+' ontvangt € '+(share*1000).toLocaleString('nl-NL')});
 }
 if(!loan)delete p.sellOn;
 if(!loan)talent29.sale(w,p,from,fee-share);
 hall32.transaction(w,p,from,to,fee,type,by32,fee-share);
 if(w.teams[from])flow(w.teams[from],'sales',fee-share);
 if(share)clearArrears11(w,beneficiary);
 if(fee>share&&w.teams[from])clearArrears11(w,w.teams[from]);
 if(w.teams[to])flow(w.teams[to],'signings',fee);
 // All transfer desks submit the same complete application, including
 // a domestic free signing. A promise by itself cannot admit the club.
 const entrant=w.teams[to];
 if(entrant?.pending22&&entrant.roster.includes(p)&&!w.finished)
  modWorldCompetitions.enrol22(world42(w),entrant);
 w.deals??=[];w.deals.unshift({year:w.year,day:w.day,id:p.id,name:p.name,from,to,fee,type,...(share?{share,beneficiary:c.club}:{})});
 // User-club deals are retained for the whole career. Keep recent world deals for browsing.
 let count=0;w.deals=w.deals.filter(d=>controls42(w,d.from)||controls42(w,d.to)||controls42(w,d.beneficiary)||++count<=120);
}
function contractQuote(player,years=3){
 if(![1,2,3,4].includes(years))return null;
 const base=base17(player);
 const premium=years===1?1.12:years===2?1.05:years===4&&player.age<26?1.10:1;
 const signing=player.contract===0?Math.max(3,8-Math.max(0,player.age-28)*.55):0;
 return {years,weekly:base*premium,fee:Math.round(base*premium*((years-1)*.7+signing)),premium};
}
function needsScore(p,need){
 if(need==='anchor')return .62*p.mass+.28*p.stamina+.10*p.aim;
 if(need==='creator')return .73*p.aim+.17*p.stamina+.10*p.power;
 if(need==='shooter')return .59*p.power+.32*p.aim+.09*p.stamina;
 if(need==='talent')return p.potential*.6+(p.potential-overall(p))*.45-Math.max(0,p.age-22)*2;
 return overall(p);
}
const feeEstimate=(p,owner)=>owner==='free'?0:value(p);

return {openingRecovery45,cashPledge45,netRoom44,listingAge43,clauseAmounts42,promotionOffer42,declinedStep42,keptStep42,horizons42,continuity42,previous42,freeReview42,comparison42,shareholderDay42,invest42,noFieldRisk45,releaseRisk42,combinedSale42,liveInterest42,loanSearch42,takeover42,sellControl42,opening42,bid42,response42,office42,world42,controls42,playedLevel42,package42,ageRivalries41,league41,europe41,validateTerms21,stockMark22,payCoach21,creditCoach40,interimContract22,accrual10,dueSalary10,mandate21,agent28,expected25,brief24,closeCouncil24,councilDay24,experience24,evidence24,potential12,outlook44,confidence12,issue11,movement11,labourSurvey11,portion11,payDay11,canRelease11,recoverySale11,sellerOpen11,coachPermit11,renewPermit11,listForRecovery11,shareQuote22,stake22,settleSalary22,ownerDesk22,ownerDay22,extendCoach22,relations21,seasonStats21,awards21,planWindow20,renewPlan20,retention20,options20,negotiate20,spread20,due20,rent20,news20,roll20,post20,day20,season20,init20,openingBoard42,match20,board20,vision20,boardCheck20,life20,staff20,year20,equityResult21,private21,payPrivate21,syncCareer21,initCareer21,receivedSalary10,nextSalary10,salaryGuide10,applicant10,peakExtras10,wageBase21,managerCost21,payroll21,draftCoach21,managerExit21,canTalk21,questions21,moneyTerms21,coachDeal21,careerSupport21,topics21,roomMsg21,askChair21,checkChair21,careerDay21,settlementCareer21,startCareer21,character20,persona20,financial20,record20,retire20,log20,cycle12,instructionDay42,outsideDay42,estimate12,practice12,develop12,stop12,grow20,rival20,rivalry20,contractQuote,feeEstimate,needsScore,recordDeal,resaleProfit45,resaleShare,reset17,rotation17,proposal,init17,initialWage12,sign17,aiDeal,playTime,track17,fitRole,roles17,states17,target17,base17,rate17,trait17,euros17,outlook,openingOwner21,owner21,ownerOnly21,ownerMatch21,validOwner21,netOwner21,linked21,ownerValue21,tradeOwner21,ownerDividend21,ownerFund21,foundOwner21,directionOwner21,ownerStrategy21,withinOwner21,ownerCandidates21,offerOwner21,ownerDismiss21,ownerSelf21,talkOwner21,topicsOwner21,ownerYear21};
})();
