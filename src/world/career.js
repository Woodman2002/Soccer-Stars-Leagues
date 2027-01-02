// world/career.js
// A cohort is drawn once per season, before the squad faces a shortage.
// Only signed players enter registration, the wage bill and the match pool.
const module14academy=(()=>{
 function open(w){
  if(w.custom||w.year!==1||!w.academy14||w.day!==1)return;
  delete w.academy14;
  const register=modWorldBirthdays.playerRegistry(w);
  for(const t of Object.values(w.teams)){
   const size=t.roster.length;
   modWorldMarket.intake12(w,t,0,register);
   for(const p of t.roster.slice(size)){
    modWorldFinance.splitPastWages(w,null,0,t,modCorePlayers.wage(p));
    p.joined17=w.year;
   }
  }
  modWorldDeals.init17(w);modWorldDeals.init20(w);modWorldBirthdays.birthdays(w,true);
  const own=w.teams[w.club],owner=w.teams[w.owner21?.active];
  if(!w.unemployed20&&own.intake14?.players.length)
   modWorldMarket.note(w,'De nieuwe jeugdlichting is bekend.',own.id).intake49='trainer';
  if(owner&&(w.unemployed20||owner!==own)&&owner.intake14?.players.length)
   modWorldMarket.note(w,owner.name+' · De nieuwe jeugdlichting is bekend.',owner.id).intake49='owner';
 }
 function list(w,t){return talent29.list(w,t)}
 function reason(w,t,p,staff=false){
  if(!p||!list(w,t).includes(p)||(staff?!talent29.authorized42(w,t,t):!modWorldDeals.controls42(w,t)))return 'Deze speler is niet meer beschikbaar.';
  return talent29.blocked(w,t,t,p,talent29.ask(w,t,t,p))
 }
 function sign(w,t,p,staff=false){
  if(reason(w,t,p,staff))return false;
  return !talent29.offer(w,t,t,p,talent29.ask(w,t,t,p).weekly,p.contract,staff)
 }
 function review(w){talent29.review(w)}
 return {open,list,sign,reason,review};
})();

// Store one compact line per season, employer and competition. Match totals
// are derived from the same clock as the live view (no invented minutes).
const usage14=(()=>{
 const {addMinutes21}=modCoreMatchStats;
 const fields=['starts','subIn','subOut','full','minutes','available','matches','games','injured','rest','tactical','other','streak','unused','load','forced'];
 const reasons=['Basis','Ingevallen','Blessure','Rust','Tactische keuze','Geschorst','Interland','Niet speelgerechtigd','Uitgevallen'];
 const total='*';
 const competition=f=>f.type==='intl'?'Interland · '+(f.source21||f.code||'Landenwedstrijd'):
  f.type==='decider'?'Beslissingsduel':f.type==='wait'?'Wachtcompetitie':modWorldCareer.fixtureName(f)||'Clubwedstrijd';
 const isNational=k=>k.startsWith('Interland · ');
 const competitive=k=>!isNational(k)&&k!=='Oefenwedstrijd';
 function valid(p){
  const u=p.usage14;
  if(u==null)return true;
  const amount=x=>Number.isFinite(x)&&x>=0;
  const row=r=>Array.isArray(r)&&Number.isSafeInteger(r[0])&&r[0]>=1&&typeof r[1]==='string'&&typeof r[2]==='string'&&r.slice(3).every(amount);
  return Array.isArray(u.rows)&&u.rows.every(r=>row(r)&&r.length===3+fields.length&&r[7]<=r[8]+1e-6&&r[10]<=r[9])&&
   Array.isArray(u.recent)&&u.recent.length<=12&&u.recent.every(r=>row(r)&&r.length===9&&r[4]<=r[5]+1e-6&&r[6]<=1&&reasons[r[7]]);
 }
 function bucket(){
  return {starts:0,subIn:0,subOut:0,full:0,minutes:0,available:0,matches:0,games:0,injured:0,rest:0,tactical:0,other:0,streak:0,unused:0,load:0,forced:0,share:null};
 }
 function add(b,row){
  for(let i=0;i<fields.length;i++){
   const k=fields[i];
   b[k]=k==='minutes'||k==='available'?addMinutes21(b[k],row[i+3]):(k==='streak'||k==='unused'?0:b[k])+row[i+3];
  }
  b.share=b.available?Math.min(1,b.minutes/b.available):null;
 }
 function summary(w,p,year=w.year,club=null){
  const b=bucket(),byCompetition=Object.create(null),recent=[],years=new Set();
  for(const row of p?.usage14?.rows||[]){
   const [y,id,k]=row;
   years.add(y);
   if((year!=null&&y!==year)||club&&club!==id&&!isNational(k))continue;
   if(k===total)add(b,row);
   else add(byCompetition[k]??=bucket(),row);
  }
  for(const [y,id,k,day,minutes,available,start,why,load] of p?.usage14?.recent||[]){
   if(y===year&&(!club||id===club)&&competitive(k))recent.push({day,competition:k,minutes,available,start:!!start,reason:reasons[why],load,club:id});
  }
  return {...b,year,club,byCompetition,recent,years:[...years].reverse()};
 }
 // Read-only coverage check for player pages. The * rows are the only
 // source of eligible time. A legacy match can have a recorded playing
 // time without any observation of the bench or injury clock.
 function report49(w,p,year=w.year,club=null){
  const u=summary(w,p,year,club),l=p?.life20||{},years=new Set(u.years);
  const scope=r=>{years.add(r[0]);return (year==null||r[0]===year)&&(!club||r[1]===club)};
  const matches=(l.years||[]).filter(scope);
  const events=(l.detail21||[]).filter(r=>!r[2].startsWith('intl/')&&scope(r));
  const sum=(rows,i)=>rows.every(r=>Number.isFinite(r[i]))?rows.reduce((n,r)=>addMinutes21(n,r[i]),0):null;
  const played=sum(matches,3),measured=sum(events,3),all=year==null&&!club;
  const games=Math.max(u.games,played,measured,all?l.gp||0:0);
  u.years=[...years].sort((a,b)=>b-a);
  if(games===u.games)return u;
  const starts=measured===games?sum(events,4):null,detail=measured===games?sum(events,5):null;
  const minutes=(played===games?sum(matches,4):null)??(all&&l.gp===games?l.min:null)??(detail==null?null:detail/10);
  return {...u,partial49:true,games,starts,subIn:starts==null?null:games-starts,minutes,available:null,share:null};
 }
 // Only a forced exit stops eligibility. A voluntary substitution is a
 // tactical choice. A player injured after the final whistle loses no minutes.
 function clock(m,s,i){
  const p=m.teams[s].roster[i],duration=m.clock.regular?m.clock.elapsed*90/m.clock.regular:0;
  const forced=!!p.out21&&Number.isFinite(p.left21)&&p.left21<m.clock.elapsed;
  const available=forced?p.left21*90/m.clock.regular:duration;
  const minutes=Math.min(available,modCoreMatchStats.minutes21(m,s,i));
  return {minutes,available,duration,forced};
 }
 function record(w,f,t,m,s){
  const club=w.teams[t.id],k=competition(f),players=club?.roster||t.roster,team=m.teams[s];
  const actors=new Map(team.roster.map((p,i)=>[p.id,i]));
  for(const p of players){
   if(p.coverSlot!=null)continue;
   const i=actors.get(p.id),actor=team.roster[i],present=i!=null;
   const {minutes,available,duration,forced}=present?clock(m,s,i):{minutes:0,available:0,duration:0,forced:false};
   const start=present&&i<5,entered=minutes>0||actor?.effort21>0||actor?.absence21>0;
   const replaced=entered&&m.used?.[s]?.includes(i);
   const why=forced?8:entered?(start?0:1):!present?(p.injuredUntil>w.day?2:p.suspended20>w.day?5:modWorldInternationalDuty.awayOnDuty(w,p)?6:7):
    team.line14?.rest?.includes(p.id)?3:4;
   const load=actor?.effort21||0;
   const u=p.usage14??={rows:[],recent:[]};
   u.recent.push([w.year,t.id,k,w.day,minutes,available,+start,why,load]);
   if(u.recent.length>12)u.recent.shift();
   const addLine=category=>{
    let row=u.rows.findLast(r=>r[0]===w.year&&r[1]===t.id&&r[2]===category);
    if(!row){row=[w.year,t.id,category,...Array(fields.length).fill(0)];u.rows.push(row)}
    row[3]+=+start;row[4]+=+(!start&&entered);row[5]+=+!!replaced;
    row[6]+=+(start&&duration>0&&Math.abs(minutes-duration)<1e-7);
    row[7]=addMinutes21(row[7],minutes);row[8]=addMinutes21(row[8],available);row[9]++;row[10]+=+entered;
    row[11]+=+(why===2);row[12]+=+(why===3);row[13]+=+(why===4);
    row[14]+=+(why>=5&&why<=7);
    row[15]=start?row[15]+1:0;
    // Injury and duty are not a run of tactical omissions.
    if(available>0)row[16]=entered?0:row[16]+1;
    row[17]+=load;row[18]+=+forced;
   };
   addLine(k);
   if(competitive(k))addLine(total);
  }
 }
 // Older careers kept unrounded clocks in usage14 alongside rounded
 // biographies. Reconcile only the same season, employer and sample.
 // Never infer lost minutes from results, ratings or games played.
 function reconcile(p){
  const u=p.usage14?.rows,l=p.life20;
  if(!u?.length||!Array.isArray(l?.years))return;
  const sum=(rows,k)=>rows.reduce((n,r)=>addMinutes21(n,r[k]),0);
  // An open three-match promise has its own counter in older saves.
  // Replay only a complete, unchanged agreement whose old total matches.
  const mood=p.mood17,pact=mood?.promise20;
  if(pact?.kind==='minutes'&&!pact.revised14&&[1,2].includes(pact.left)&&
     pact.season===mood.year&&Number.isSafeInteger(pact.day14)&&Array.isArray(p.usage14.recent)){
   const games=p.usage14.recent.filter(([year,id,k,day,,available,,why])=>
    year===pact.season&&id===mood.club&&competitive(k)&&day>=pact.day14&&available>0&&why!==8);
   if(games.length===3-pact.left&&games.reduce((n,r)=>n+Math.round(r[4]/r[5]*r[5]),0)===pact.total)
    pact.total=sum(games,4);
  }
  const measured=(year,id,category,games,old,scale=1)=>{
   if(!games||!Number.isSafeInteger(old))return;
   const rows=u.filter(r=>r[0]===year&&r[1]===id&&r[2]===category);
   if(rows.length!==1||rows[0][10]!==games)return;
   const value=addMinutes21(0,rows[0][7]*scale);
   if(Math.abs(value-old)<=games/2+1e-8)return value;
  };
  if(l.years.every(Array.isArray)&&sum(l.years,3)===l.gp&&sum(l.years,4)===l.min){
   const corrections=new Map();
   for(const r of l.years){
    const [y,id,,games,old]=r,value=measured(y,id,total,games,old);
    if(value==null||value===old)continue;
    r[4]=value;
    corrections.set(y,addMinutes21(corrections.get(y)||0,value-old));
    const m=p.mood17;
    if(m?.year===y&&m.club===id&&m.minutes===old)m.minutes=value;
   }
   if(corrections.size){
    l.min=sum(l.years,4);
    for(const d of p.development||[])if(corrections.has(d.year)&&Number.isFinite(d.minutes)){
     const actual=sum(l.years.filter(r=>r[0]===d.year),4);
     if(addMinutes21(d.minutes,corrections.get(d.year))===actual)d.minutes=actual;
    }
   }
  }
  const countries=u.filter(r=>isNational(r[2]));
  const national=(rows,old)=>{
   const games=sum(rows,10),value=sum(rows,7);
   return games&&Number.isSafeInteger(old)&&Math.abs(value-old)<=games/2+1e-8?value:old;
  };
  if(countries.length&&sum(countries,10)===l.caps&&Number.isFinite(l.countryMin21)){
   l.countryMin21=national(countries,l.countryMin21);
   for(const d of [...p.development||[],p.growth12])if(Number.isFinite(d?.intl))
    d.intl=national(countries.filter(r=>r[0]===d.year),d.intl);
  }
  if(!Array.isArray(l.detail21))return;
  for(const r of l.detail21){
   if(!Array.isArray(r)||typeof r[2]!=='string')continue;
   const [type,...code]=r[2].split('/');
   const k=competition({type,code:code.join('/')});
   let value=measured(r[0],r[1],k,r[3],r[5],10);
   // A tie-break is grouped with its source competition in detail21.
   // Include it only if the whole sample uniquely matches that grouping.
   if(value==null&&['league','wait','euro'].includes(type)&&Number.isSafeInteger(r[5])){
    const rows=u.filter(a=>a[0]===r[0]&&a[1]===r[1]&&(a[2]===k||a[2]==='Beslissingsduel'));
    const ticks=addMinutes21(0,sum(rows,7)*10);
    if(rows.length===2&&sum(rows,10)===r[3]&&Math.abs(ticks-r[5])<=r[3]/2+1e-8)value=ticks;
   }
   if(value!=null)r[5]=value;
  }
 }
 return {summary,report49,valid,clock,record,reconcile};
})();

const modWorldCareer=(()=>{
const {birthdays}=modWorldBirthdays;
const {dailyNews}=modWorldDayEvents;
const {openBooks,creditPrize}=modWorldFinance;
const {shortage14,outcome14,settle14,registerCover,playable,settleCover22}=modWorldEmergency;
const {reviewLoanOptions}=modWorldLoans;
const {matchdayIncome,considerBuilding,initialiseGround,completeBuildings}=modWorldFacilities;
const {prepareDuty,awayOnDuty}=modWorldInternationalDuty;
const {clubSeasonRecords,compactResult}=modWorldSeasonRecord;
const {addAppearance}=modCorePlayerEvents;
const {reviewCoaches}=modWorldCoachMarket;
const {trainingDay}=modWorldTactics;
const {nations}=modDataNations;
const {coachInterest,vacancies,dismissal,changeEmployer}=modWorldJobs;
const {boardMeeting,clubObjective,objectiveProgress}=modWorldBoard;
const {reviewInterest}=modWorldIncoming;
const {completeTraining}=modWorldTraining;
const {fixtureStakes,matchContext}=modWorldStakes;
const {clubs}=modDataClubs;
const {teamFrom,overall,quality}=modCorePlayers;
const {random,hash,clamp}=modCoreRandom;
const {createMatch}=modCoreMatch;
const {simulate}=modCoreAi;
const {leagueDays,cupDays,euDays,euros,setupSeason,standings,ranking,initialCo,updateEurope,afterDomestic,fixture,rounds}=modWorldCompetitions;
const {setupInternational,initNations,callups,afterInternational,updateElo}=modWorldInternational;
const {note,settleOffers,annual,initialFreeAgents}=modWorldMarket;
function birthdayNote346(w,msg,club,player){
 const news=note(w,msg,club);
 news.birthday346=true;
 news.career29=player;
}

// The career hires a starting group only once. Standalone matches and
// custom cups keep the fixed exhibition teams from teamFrom.
function openingRoster42(w,t,basis,fresh,history,priorManager){
 const b=t.board20,r=random(hash([w.seed,t.id,'beleid'].join('/')));
 const academy=modWorldFacilities.effective(t,'academy')/10;
 const youth=.45*b.youth+.27*academy+.28*(1-b.immediate);
 const ageCentre=27+6*(b.immediate-b.youth)+4*(r()-.5);
 const spread=6+6*r();
 // Price five regulars plus the equivalent of two full-time salaries
 // for rotation. This is a market reference, not a balance or a target.
 const {player,scale11}=modCorePlayers;
 const annual=52*scale11(t.rating),reference=7*annual;
 const investment=(b.investment+b.risk+b.immediate)/3;
 // Allow some headroom for replacing a player and for renegotiation.
 // Past contracts can still be expensive after a downturn. Use relative
 // coverage to price appointments, never guarantee a surplus or add cash.
 const contingency=annual*(1-investment+b.finance);
 const room=Math.max(0,basis.income-basis.overhead-contingency);
 const cover=room/(reference+room);
 const budget=reference*Math.exp((cover-.5)*(1+b.finance));
 // Minimum coverage for five starters and two changes. Each other field
 // player can have a deputy. A larger payroll can also favour depth over
 // an expensive individual. Spend the envelopes before assessing talent.
 const depth=(cover+b.investment+b.patience+youth)/4;
 let size=7;
 for(let place=2;place<5;place++)if(r()<depth)size++;
 // A productive academy also makes an extra contract more plausible.
 if(r()<youth*academy)size++;
 const rotation=(depth+r())/2;
 const reserveRate=(1+rotation)/3;
 const premium=3*investment*r()**2;
 const unit=budget/(5+premium+(size-5)*reserveRate);
 for(let i=0;i<size;i++){
  const reserve=i>=5;
  const apprentice=r()<youth*(reserve?.51:.09);
  let age=apprentice?17+Math.floor(7*r()):Math.round(ageCentre+spread*(r()+r()-1));
  if(age<17){
   const draw=random(hash([w.seed,t.id,i,'geboortejaar'].join('/')));
   while(age<17)age=Math.round(ageCentre+spread*(draw()+draw()-1));
  }
  // An employer may recruit above or below the expected pay grade.
  // Age and education affect readiness, never an individual's aptitude.
  const offer=unit*(reserve?reserveRate:i===0?1+premium:1);
  const readiness=Math.max(0,23-age)*r()*(1-academy);
  const level=modWorldMarket.openingGrade(t,offer/52)+
   (4+4*(1-rotation))*(r()+r()-1)-readiness;
  const seed=hash(w.seed+':'+t.id+':'+i);
  const p=player(t,seed,level,i,apprentice,seed);
  p.age=age;
  t.roster.push(p);
 }
 t.roster.sort((a,b)=>overall(b)-overall(a));
 const fifth=overall(t.roster[4]);
 for(const [i,p] of t.roster.entries()){
  const responsibility=i>=5?Math.exp((overall(p)-fifth)/6):1;
  const duration=modWorldMarket.openingDuration42(t,p,responsibility,r());
  const oldest=Math.min(p.age-17,duration-1);
  p.contract=duration-oldest+Math.floor(r()*(oldest+1));
  // The actual elapsed years survive the opening salary rounding.
  // This is a fact about the starting contract, not a new season event.
  p.openingElapsed49=duration-p.contract;
  history.set(p,p.openingElapsed49);
  if(p.contract===duration)fresh.push({t,p,priorManager});
  p.potential=modCorePlayers.estimate12(p,t);
 }
}
// Only the opening professionals have an unobserved playing history.
// Use a normal league season as the common unit, even for an unattached
// player. The current role is a clue, not a record of past appearances.
function startExperience42(p,season=14*90){
 if(p.exposure42!=null)return;
 const r=random(hash(p.id+'/speelverleden'));
 // Entry to the senior game can be early or many years after the academy.
 const start=16-4*Math.log1p(-r());
 const years=Math.max(0,p.age-start);
 const role=modWorldDeals.target17[p.mood17?.role];
 // Today's role is most informative for the recent part of the career.
 const past=r(),share=role==null?past:past+(role-past)/(1+years);
 p.exposure42=Math.round(years*season*share);
}
function openingExperience42(w){
 const clubs=new Set();
 let minutes=0;
 for(const f of w.fixtures)if(f.type==='league'){
  clubs.add(f.h);clubs.add(f.a);minutes+=2*90;
 }
 const season=minutes/clubs.size;
 const estimate=p=>startExperience42(p,season);
 for(const t of Object.values(w.teams))t.roster.forEach(estimate);
 w.free.forEach(estimate);
}
function createWorld(club='c0',seed=1,custom=null){
 // Older saves, competition views and league filters always have a team key.
 // In an unemployed start this is only a navigation anchor, never an employer.
 const free=club===null&&!custom;
 if(free)club=clubs[seed%clubs.length].id;
 const specs=custom?clubs.filter(c=>custom.includes(c.id)):clubs;
 const w={v:1,calendar16:true,id:'ssl-'+seed+'-'+club,seed,year:1,day:0,club,teams:Object.fromEntries(specs.map(c=>[c.id,custom?teamFrom(c,seed):teamFrom(c,seed,0,false)])),news:[],history:[],co:Array.from({length:5},()=>({...initialCo})),free:[],offers:[],moves:0,retired:0,youth:0,investments:0,restructures:0,exact:false,followLeague:!custom,custom,formationBook:{},strength:{},perHalf:20};
 if(custom){w.seq=0;w.fixtures=[];rounds(custom).forEach((list,k)=>list.forEach(([h,a])=>fixture(w,k*4+1,h,a,'custom','Eigen competitie',k)));return w}
 for(const c in initialCo)w.strength[c]=Array.from({length:5},(_,d)=>{const a=specs.filter(t=>t.country===c&&t.division===d);return a.reduce((s,t)=>s+t.rating,0)/a.length});
 // The generic match constructor has no signed career contracts.
 // Start each ordinary career from the actual local operation below.
 w.rights41From=w.finance30From=w.year;
 for(const t of Object.values(w.teams))initialiseGround(t);
 if(free){
  w.id='ssl-'+seed+'-free';
  w.unemployed20={year:1,day:0,rating:55,rep:50,boss:modWorldCoachTalk.beginner()};
 }
 w.academy14=true;
 const budgets=new Map(),fresh=[],history=new WeakMap();
 for(const t of Object.values(w.teams)){
  const manager=t.manager;
  modWorldDeals.openingBoard42(w,t);
  const basis=modWorldFinance.openingBasis42(w,t,manager);
  openingRoster42(w,t,basis,fresh,history,manager);
  budgets.set(t,modWorldFinance.openingBasis42(w,t,manager));
 }
 modWorldDeals.init17(w,false,history);
 for(const [t,account] of modWorldFinance.openingAccounts42(w,budgets)){
  t.cash=account.cash;
  openBooks(t);
  t.start9=modWorldFinance.balance9(w,t).equity;
 }
 w.free=initialFreeAgents(w,fresh);
 modWorldDeals.init20(w,true);birthdays(w,true);initNations(w);setupSeason(w);setupInternational(w,true);setObjective(w);hall32.sync(w);inviteFriendly(w);
 if(!w.custom&&w.strength)w.tvStart44=Object.fromEntries(modWorldFinance.tvTable44(w).map(r=>[r.country,r.index]));
 openingExperience42(w);
 if(free){w.private21.available34=true;note(w,'Je bent beschikbaar als hoofdtrainer. Volg vacatures en werk je profiel bij.')}
 else note(w,'Welkom bij '+w.teams[club].name+'. Bekijk je selectie of plan een oefenduel.');
 modWorldPrestige.start(w);
 return w;
}
function setObjective(w){clubObjective(w);modWorldBoard.openGoals45(w)}
function inviteFriendly(w){
 if(w.unemployed20)return;
 const own=w.teams[w.club];
 const r=random(hash([w.seed,w.year,w.day,w.club,'uitnodiging'].join('/')));
 const day=w.day===0?9+Math.floor(r()*7):w.day+5+Math.floor(r()*7);
 if(!friendlyDateOpen(w,day))return;
 const schedule=friendlySchedule(w);
 const options=Object.values(w.teams).filter(t=>t!==own&&!requestFor(w,t.id)&&Math.abs(quality(own)-quality(t))<=10&&
  (t.country===own.country||r()<.04)&&schedule.can(t.id,day)&&
  !w.fixtures.some(f=>f.type==='friendly'&&[f.h,f.a].includes(t.id)));
 if(!options.length)return;
 const opponent=options[Math.floor(r()*options.length)];
 w.invitation={club:opponent.id,day,until:day-2-Math.floor(r()*3)};
 note(w,opponent.name+' nodigt je uit voor een oefenduel op '+dateLabel(w,day));
}
function detailedFixture(w,f,exact,stakes){
 // All matches the user can play or watch must use identical physics,
 // including unattended fixtures at a second club or national team.
 const mine=id=>id!=null&&(f.h===id||f.a===id);
 if(exact||!w.unemployed20&&mine(w.club)||mine(w.coach)||modWorldDeals.ownerMatch21(w,f)||f.ko||f.leg||stakes?.some(Boolean))return true;
 if(!w.followLeague||w.custom)return false;
 const club=w.teams[w.club];
 return f.type==='league'&&f.code===club.country+'/'+club.division;
}
// include career/oefenduels.js
function recover(w,t){
 const from=t.lastDay??w.day;
 if(w.day>from){
  const heal=p=>{if(p.fit<100)p.fit=Math.min(100,p.fit+modWorldTraining.health21.recovery(t,p,from,w.day,w))};
  t.roster.forEach(heal);
  t.intake14?.players?.forEach(heal);
 }
 t.lastDay=w.day;
}
function recoverDay12(w){
 for(const t of Object.values(w.teams))recover(w,t);
 modWorldInternational.return21(w);
 if(w.day>w.freeDay12)for(const p of w.free)if(p.fit<100)p.fit=Math.min(100,p.fit+modWorldTraining.health21.recovery(null,p,w.freeDay12,w.day,w));
 w.freeDay12=w.day;
}
function fixturePlan17(w,t,f){
 const d=f?.start17;
 const mine=f?.type==='intl'?t.id===w.coach:t.id===w.club&&!w.unemployed20;
 return d&&d.club===t.id&&mine&&[f.h,f.a].includes(t.id)&&
  typeof d.name==='string'&&d.name.length<=36&&modCoreFormations.legal(d.points)&&
  Array.isArray(d.ids)&&d.ids.length===5&&new Set(d.ids).size===5&&d.ids.every(id=>typeof id==='string')?d:null;
}
// A national call-up fixes membership, not the starting five. A fixture
// order carries player IDs only, never a copy of a player's condition.
function nationalPlan44(w,f,ids,points,name){
 if(!f||f.type!=='intl'||!w.coach||![f.h,f.a].includes(w.coach)||f!==ownPending(w))return false;
 const team=modWorldInternational.generateNational(w,w.coach);
 const start17={club:team.id,ids,points,name};
 if(!fixturePlan17(w,team,{...f,start17})||!ids.every(id=>team.roster.some(p=>p.id===id)))return false;
 f.start17=structuredClone(start17);
 return true;
}
function available(w,t,f){
 recover(w,t);
 const valid=t.roster.filter(p=>playable(w,t,p));
 const line14=valid.length>=5?modWorldTraining.health21.arrange(w,t,valid,f):null;
 // A one-match sheet belongs to this fixture, not to the season roster.
 const draft=fixturePlan17(w,t,f);
 if(draft&&valid.length>=5){
  const ids=draft.ids;
  const keep=ids.map(id=>valid.find(p=>p.id===id)),rest=valid.filter(p=>!keep.includes(p));
  const five=keep.map(p=>p||rest.shift());
  valid.splice(0,valid.length,...five,...rest);
  line14.captain=modWorldDeals.relations21.captain(t,five)?.id;
  line14.rest=line14.rest.filter(id=>!five.some(p=>p.id===id));
  return {...t,line14,roster:valid,formation:structuredClone(draft.points),shapeName22:draft.name};
 }
 // A standalone competition has a persistent team AI, no hiring market.
 // Reuse its original identity without creating extra people or contracts.
 if(w.custom&&t.id!==w.club&&!t.boss20)return {...t,line14,roster:valid,boss20:{id:String(t.formSeed),book18:t.customBook18}};
 return {...t,line14,roster:valid};
}
function matchTeams(w,f,pool){
 if(f.type==='intl'){
  if(!pool){recoverDay12(w);modWorldInternational.return21(w)}
  const nat=pool||callups(w),teams=[nat[f.h],nat[f.a]];
  if(f.start17&&w.coach&&[f.h,f.a].includes(w.coach)){
   const side=Number(f.a===w.coach),t=teams[side],draft=fixturePlan17(w,t,f);
   if(draft){
    // Leave the camp and any shared call-up pool untouched. A subsequent
    // absence can only be covered from the current eligible squad.
    const five=draft.ids.map(id=>t.roster.find(p=>p.id===id));
    const bench=t.roster.filter(p=>!five.includes(p));
    if(t.roster.length>=5)teams[side]={...t,roster:five.map(p=>p||bench.shift()).concat(bench),
     formation:structuredClone(draft.points),shapeName22:draft.name};
   }
  }
  return teams;
 }
 return [f.h,f.a].map(id=>available(w,w.teams[id],f));
}
function aggregate(w,f){return f.leg?w.fixtures.find(x=>x.id===f.leg).sc.slice().reverse():[0,0]}
// The winner of the return can still lose the tie. Use the recorded
// decision, including penalties, without inferring it from the two scores.
function waitOutcome49(f,name){
 return f.type==='wait'&&f.leg&&!f.forfeit14&&name?name+' wint het tweeluik':'';
}
function waitDecision49(f,name){
 const result=waitOutcome49(f,name);
 if(!result||!f.aggregate)return '';
 return (f.resolution==='Verlenging'?' (na verlenging)':'')+' · totaal '+f.aggregate.join('–')+
  (f.pens?' · strafschoppen '+f.pens.join('–'):'')+' · '+result;
}
function outcomes(w,f){
 const title=f.tie21?'':f.type==='supercup'?'de '+f.code:f.type==='cup'&&f.stage===5?'de nationale beker':f.type==='euro'&&f.stage===5?euros[+f.code]:f.type==='intl'&&f.ko&&w.fixtures.filter(x=>x.type==='intl'&&x.day===f.day&&x.code===f.code).length===1?f.code:'';
 return [f.h,f.a].map((id,s)=>{
  const team=w.teams[id]?.name||nations.find(n=>'n'+n.c===id)?.n||id;
  if(title)return team+' wint '+title;
  if(f.type==='playoff')return team+(s?' promoveert':' handhaaft zich');
  if(f.ko&&!f.tie21){
   const next=f.type==='cup'?[null,'achtste finales','kwartfinales','halve finales','finale'][f.stage]:
    f.type==='euro'&&f.stage===4?'finale':null;
   if(next)return team+' plaatst zich voor de '+next;
   if(['cup','euro','intl'].includes(f.type))return team+' gaat door naar de volgende ronde';
  }
  return f.ko?waitOutcome49(f,team)||team+' wint het beslissende duel':'';
 });
}
// National teams borrow live player objects. Their employers supply their
// medical context and receive any injury when the fixture is committed.
const employers12=new WeakMap();
function careTeam12(w,t,p){
 const local=w.teams[t.id];if(local)return local;
 const club=employers12.get(p);
 if(club&&w.teams[club.id]===club&&club.roster.includes(p))return club;
 const employer=w.teams[p.mood17?.club]||modWorldAbroad.employer42(w,p.mood17?.club);
 if(employer?.roster.includes(p))return employer;
 const school=w.teams[p.school29?.[0]]||modWorldAbroad.employer42(w,p.school29?.[0]);
 if(school?.intake14?.players.includes(p))return school;
 const found=Object.values(w.teams).find(c=>c.roster.includes(p));
 if(found)employers12.set(p,found);
 return found||null;
}
function readiness12(w,m,teams){
 teams.forEach((t,s)=>t.roster.forEach((p,i)=>{
  const actor=m.teams[s].roster[i];
  actor.readiness12=modWorldTraining.health21.ready(w,careTeam12(w,t,p),p);
  actor.startFit12=p.fit;
  const career=p.life20;
  // Only activity during this career informs tactical reading. A starting
  // estimate of earlier exposure belongs solely to learning in context12.
  actor.readingMinutes42=(career?.min||0)+(career?.countryMin21||0)+(career?.outside42||0);
  actor.effort21=actor.impacts12=actor.contacts12=0;
 }));
}
// Keep the full scouting, rivalry, fitness and opening inputs for every
// mode. Only the amount of analysis retained after play may differ.
function quickMatch13(w,f,teams,stakes=fixtureStakes(w,f)){
 const m=matchFor(w,f,null,stakes,teams);
 m.quick13=true;
 return m;
}
// Import and test callers can supply a historical result without a match.
function projectLoad12(w,f,teams){
 return simulate(quickMatch13(w,f,teams));
}
function matchFor(w,f,pool,stakes=fixtureStakes(w,f),prepared=null){
 const teams=prepared||matchTeams(w,f,pool);
 if(teams.some(t=>t.roster.length<5))return outcome14(w,f,teams);
 // Keep biographies on the world roster. Match results are committed by ID.
 const sides=teams.map(t=>({...t,roster:t.roster.map(({life20,development,...actor})=>actor)}));
 // The club profile shows the best five under registration, including
 // unavailable players. Do not infer the rival's lineup from match eligibility.
 const public41=f.type==='intl'?teams.map(t=>modWorldInternational.publicSquad49(w,t)):
  [quality(w.teams[f.h]),quality(w.teams[f.a])];
 const m=createMatch(...sides,{public41,seed:hash([w.seed,w.year,f.id].join('/')),perHalf:w.perHalf,agg:aggregate(w,f),ko:f.ko,leg:!!f.leg,stakes});
 readiness12(w,m,teams);
 m.context=matchContext(w,f);
 modWorldOpposition.prepare(m,w,f);
 if(f.ko)m.outcomes=outcomes(w,f);if(!w.custom&&!w.unemployed20&&[f.h,f.a].includes(w.club))m.clubMeeting21=true;
 if(modWorldDeals.rivalry20(w,f.h,f.a)>=5){m.occasion='Rivalenduel';for(const ctx of m.context||[])if(ctx)ctx.importance=Math.max(.85,ctx.importance||0)}
 if(f.tie21)m.occasion='Beslissingsduel';
 if(f.type==='supercup')m.occasion=f.code;
 if(f.type==='playoff')m.occasion='Promotieduel';
 if(f.type==='euro')m.occasion=f.stage===5?'Europese finale':'Europese avond';
 if(f.type==='cup'&&f.stage===5)m.occasion='Bekerfinale';
 if(f.type==='intl'&&m.outcomes?.[0]?.includes(f.code)&&f.code)m.occasion='Toernooifinale';
 if([f.h,f.a].some(id=>id===w.club&&!w.unemployed20||id===w.coach||id===w.owner21?.active))m.recordReplays=true;
 return modWorldTactics.opening18(w,f,m);
}
function commitMatch(w,f,sc,winner,played=null,pool=null,prepared=null){
 if(f.sc)return false;
 if(w.globe20&&!w.hall32)hall32.sync(w);
 // A retried worker response may contain a detached copy of the fixture.
 if(f.id!=null)f=w.fixtures.find(g=>g.id===f.id)??f;
 if(f.sc||!validFriendly22(w,f))return false;
 if(w.aug16)f.aug16=true;
 const shortage=played?.forfeit14||(!played&&shortage14(w,f,pool));
 if(shortage)return settle14(w,f,shortage,played?.teams||prepared||matchTeams(w,f,pool));
 if(f.leg){
  const first=played?.agg||aggregate(w,f);
  f.aggregate=sc.map((goals,side)=>goals+first[side]);
 }
 if(played?.series){f.pens=played.series.goals.slice();f.kicks=played.series.attempts.map(x=>({...x}))}
 if(f.ko&&winner!=null)f.outcome=waitOutcome49(f,w.teams[winner?f.a:f.h]?.name)||(played?.outcomes||outcomes(w,f))[winner];
 if(played?.recordReplays&&(played.shots20?.length||played.penReplays21?.length))f.film21=modCoreReplay.pack21(played);
 if(played?.resolution)f.resolution=played.resolution;
 const measured21=played?modCoreMatchStats.report21(played):null;
 if(measured21){
  if(played.quick13||!played.recordReplays)f.packed23=modCoreMatchStats.packReport23(measured21);else f.analysis21=measured21;
  const star=measured21.rows.find(x=>x.motm);
  f.summary23=[played.teams.map(t=>[t.boss20?.id||'',t.boss20?.name||'']),measured21.opening23||null,star?[star.id,star.name,star.s,star.grade]:null,
    [0,1].map(s=>['big21','saves21','ownGoals','assists21'].map(k=>measured21.rows.reduce((a,x)=>a+(x.s===s&&x.v[k]||0),0)))];
  if(played.openingGrid)f.summary23.push(played.openingGrid);
 }
 if(played?.quick13)f.quick13=true;
 if(played?.expected)f.expected=played.expected.map(r=>r.slice());
 if(played?.playerEvents&&[f.h,f.a].some(id=>id===w.club||id===w.coach||id===w.owner21?.active)){
  f.performance=played.playerEvents.map((side,s)=>Object.entries(side).map(([i,{bins21,...v}])=>({name:played.teams[s].roster[i].name,...v})));
 }
 if(played?.passLog21)f.passLog21=structuredClone(played.passLog21);if(played?.skips21)f.skips21=played.skips21;
 if(played?.injuries21)f.injuries21=structuredClone(played.injuries21);
 if(played?.changes)f.changes=structuredClone(played.changes);
 if(played?.goals)f.goals=played.goals.map(g=>({...g}));
 if(played?.periods?.length)f.periods=structuredClone(played.periods);
 if(played?.stats)f.stats=played.stats.map(row=>row.slice());
 const gate=matchdayIncome(w,f);if(gate)f.gate=gate;
 f.sc=sc.slice();f.winner=winner===null?null:winner===0?f.h:f.a;
 const teams=prepared||matchTeams(w,f,pool),physical=played;
 const practice=modWorldInternational.practice49(f),friendly=f.type==='friendly'||practice,intl=f.type==='intl';
 const context=intl?'Interland':friendly?'Oefenduel':'Wedstrijd';
 teams.forEach((t,s)=>{
  if(!physical){if(w.teams[t.id])creditPrize(w.teams[t.id],f,s,w.fixtures);return}
  const actors=physical.teams[s].roster,exposures=new Map();
  actors.forEach((actor,i)=>{
   const minutes=modCoreMatchStats.minutes21(physical,s,i);
   if(minutes>0||actor.effort21>0||actor.absence21>0)exposures.set(actor.id,{actor,i,minutes});
  });
  const appeared=new Set(exposures.keys());
  usage14.record(w,f,t,physical,s);
  const captain=physical.teams[s].line14?.captain;
  if(captain)(f.captains14??=[null,null])[s]=captain;
  settleCover22(w,w.teams[t.id],f,played?actors:t.roster,appeared);
  if(!w.custom&&!friendly&&!intl)modWorldDeals.playTime(w,t,physical,s,appeared);
  if(!w.custom&&!friendly&&!intl&&(t.id===w.club&&!w.unemployed20||w.teams[t.id]?.assignment?.year===w.year)){
   const a=t.id===w.club&&!w.unemployed20?clubObjective(w):w.teams[t.id].assignment;
   a.count=(a.count||0)+t.roster.filter(p=>appeared.has(p.id)&&p.coverSlot==null&&p.age<=22).length;
  }
  // Only legacy saves can hold pre-14 temporary appearances.
  const players=actors.some(a=>a.coverSlot!=null)?t.roster.concat(actors.filter(a=>a.coverSlot!=null)):t.roster;
  for(const p of players){
   const exposure=exposures.get(p.id);
   if(!exposure)continue;
   const {actor,i,minutes}=exposure;
   p.fit=actor.fit;
   modWorldTraining.health21.used(w,p,minutes,actor.effort21||0,context);
   const injury=actor.injury12||(actor.absence21?{kind:'Blessure',days:actor.absence21,severity:actor.hurt21}:null);
   if(injury)modWorldTraining.health21.injury(w,p,injury,careTeam12(w,t,p),context);
   if(intl&&!practice)p.caps15=(p.caps15||0)+1;
   if(!friendly&&!intl){
    if(i<5)p.starts=(p.starts||0)+1;
    if(p.seasonStats?.year!==w.year)p.seasonStats={year:w.year,games:0,goals:0,measured:0};
    p.seasonStats.games++;
    p.seasonStats.minutes=modCoreMatchStats.addMinutes21(p.seasonStats.minutes||0,minutes);
    if(played?.playerEvents){
     p.seasonStats.measured++;
     p.seasonStats.goals+=played.playerEvents[s][i]?.goals||0;
    }
   }
   modWorldDeals.record20(w,t,p,f,played,s,i,minutes);
   if(played?.playerEvents&&!friendly)addAppearance(p,played.playerEvents[s][i],intl?'international':'club');
   registerCover(w,w.teams[t.id],p);
  }
  if(w.teams[t.id])creditPrize(w.teams[t.id],f,s,w.fixtures);
 });
 modWorldTactics.learn18(w,f,played);
 if(!practice){
  modWorldDeals.match20(w,f,teams,played);modWorldDeals.seasonStats21(w,f,teams,played,measured21);
  hall32.match(w,f,teams,measured21);modWorldDeals.relations21.after(w,f,played);
 }
 if(!w.custom&&!w.unemployed20&&f.type==='league'&&[f.h,f.a].includes(w.club))boardMeeting(w);
 if(f.type==='intl'){
   updateElo(w,f);
   if(!f.tie21&&f.ko&&w.fixtures.filter(x=>x.type==='intl'&&x.day===f.day&&x.code===f.code).length===1)note(w,'Interlands · '+teams[winner].name+' wint '+f.code+' ('+sc.join('–')+(f.pens?', '+f.pens.join('–')+' na strafschoppen':'')+').');
  }
 const recipient=[w.club,w.employer22,w.owner21?.active].find(id=>(id===f.h||id===f.a)&&modWorldDeals.controls42(w,id));
 if(recipient&&f.prizes?.[+(f.a===recipient)])note(w,'Prijzengeld · '+fixtureName(f)+' · '+modWorldMarket.cash(f.prizes[+(f.a===recipient)]),recipient);
 if(recipient){
  const detail=waitDecision49(f,teams[winner]?.name)||(f.pens?' · '+f.pens.join('–')+' na strafschoppen · '+f.outcome:'');
  note(w,teams[0].name+' '+sc.join('–')+' '+teams[1].name+detail,recipient).match32=f.id;
 }
 return true;
}
function simulateFixture(w,f,exact=false,pool=null){
 if(f.sc)return;
 const stakes=fixtureStakes(w,f);
 // Resolve decisive table objectives and second legs on the table, including
 // for AI clubs in a career using the accelerated background calendar.
 if(detailedFixture(w,f,exact,stakes)){const m=simulate(matchFor(w,f,pool,stakes));return commitMatch(w,f,m.score,m.winner,m,pool)}
 const teams=matchTeams(w,f,pool),m=simulate(quickMatch13(w,f,teams,stakes));
 return commitMatch(w,f,m.score,m.winner,m,pool,teams);
}
function ownPending(w){
 if(w.youthReply42?.length)return;
 return w.fixtures.find(f=>f.day===w.day&&!f.sc&&validFriendly22(w,f)&&(modWorldDeals.ownerMatch21(w,f)||!w.unemployed20&&(f.h===w.club||f.a===w.club)||w.coach&&(f.h===w.coach||f.a===w.coach)))
}
// Calendar and fast-forward share the published recovery range. An
// uncertain return must not reveal a hidden medical date by stopping time.
function entryOutlook49(w,t){
 const check=17,remaining=check-w.day;
 let low=0,high=0,injured=0,suspended=0;
 for(const p of t.roster){
  if(!modWorldEmergency.registered(t,p))continue;
  if(p.suspended20>check){suspended++;continue}
  const recovery=modWorldTraining.health21.interval14(t,p,w.day);
  if(recovery.low<=remaining)high++;else injured++;
  if(recovery.high<=remaining)low++;
 }
 const missing=['stand','training','medical'].filter(k=>t.absent9?.includes(k)&&!(modWorldFacilities.job(t,k)?.due<=check));
 return {low,high,injured,suspended,missing,issues:low<5||missing.length>0};
}
function advance(w,options={}){
 const run=calendarSteps(w,options,false);run.next();
}
async function advanceInBatches(w,options,batch,onDay,stage){
 const run=calendarSteps(w,options,true,onDay,!!stage);
 for(let step=run.next();!step.done;){
  if(typeof step.value==='string'){
   const done=step.value==='done';
   const pause=await stage(done?{day:w.day-1,dayDone:true}:{day:w.day,stage:step.value});
   step=run.next(done&&pause===true);continue;
  }
  const result=await batch(step.value,w.day);
  if(!Array.isArray(result)||result.length!==step.value.length||result.some(m=>m?.phase!=='done'))
   throw Error('Onvolledige speeldag');
  step=run.next(result);
 }
}
// include career/reactietermijnen.js
// include career/speeldag.js
function* calendarSteps(w,options,parallel,onDay,stages=false){
 if(w.private21?.first34)return;
 if(!w.custom)hall32.sync(w);
 const limit=options.until??w.day+14,stop=options.stop!==false,started=w.day;
 const reviewEntry=options.pauseForEntry&&stop&&!w.custom&&w.day<16;
 const prefs=options.stops346;
 const watchTransfers=stop&&prefs?.transfers&&!w.custom;
 let arrive=options.arrive,birthdayStop=false;
 while(!w.finished&&w.day<=limit){
  const previousTransfer=watchTransfers&&modWorldMarket.clock346.lastTransfer(w);
  if(!w.custom&&started===w.day&&arrive!==w.day&&moments346(w,options,stop))return;
  if(stages)yield 'start';
  const ownerBids=w.teams[w.owner21?.active]?.offers22||[];
  const ownerReply=ownerBids.some(o=>modWorldMarket.dueReply49(w,o));
  const replies=!w.custom&&w.offers.some(o=>modWorldMarket.dueReply49(w,o));
  if(w.prepared!==w.day||ownerReply||replies){
   const report=!w.custom&&((talent29.orders42(w).some(o=>o.due===w.day))||w.training?.due===w.day);
   const deadline=!w.custom&&((w.jobOffer?.until===w.day&&!w.jobOffer.signed)||modWorldIncoming.both42(w).some(o=>o.until===w.day)||w.offers.some(o=>o.state==='counter'&&o.expires===w.day));
   const previousInterest=w.incoming,oldOffers28=w.inbox28?.length||0;
   if(!w.birthCalendar&&!w.custom)birthdays(w,true);if(!w.custom){
    clubObjective(w);
    if(w.teams[w.club].objective45?.year!==w.year)modWorldBoard.openGoals45(w);
   }
   if(w.prepared!==w.day)recoverDay12(w);
   if(!w.custom)modWorldMarket.processForward14(w);
   const dutyNews=w.custom?[]:prepareDuty(w);
   let sparReplies=0,sparEvent=false;
   if(!w.custom&&w.prepared!==w.day){
    modWorldEducation.day(w);
    if(w.day===modWorldLoans.halfLoanEnd42(w))dutyNews.push(...modWorldLoans.finishShort42(w));
    if(w.academy14&&w.year===1&&w.day===1)module14academy.open(w);
    for(const t of Object.values(w.teams))if(t.mission29||t.scouts42?.length)talent29.reviewAI(w,t);
    // Review proven recovery before the market reads yesterday's ban.
    for(const t of Object.values(w.teams)){
     const decision=modWorldDeals.openingRecovery45(w,t);
     if(decision&&(modWorldDeals.controls42(w,t)||w.owner21?.portfolio?.[t.id]))dutyNews.push(decision);
    }
    // A previous sale may leave a service agreement with a buyout
    // option. Review at opening, before allocating new transfer money.
    if(w.day===0)for(const t of Object.values(w.teams))modWorldFacilities.openingService49(w,t);
    modWorldAbroad.migrate42(w);modWorldAbroad.activate42(w);
    modWorldLoans.pruneRequests49(w);
    dutyNews.push(...modWorldMarket.partners49.day(w));
    if(stages)yield 'market';
    modWorldRecruitment.withFixtureIndex(w,()=>{
     modWorldAbroad.buyers42(w);
     modWorldDeals.planWindow20(w);
    });
    const orders=modWorldRecruitment.recruitBetweenSeasons(w,random(hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
    if(stages)yield 'clubs';
    dutyNews.push(...modWorldLoans.review27(w));modWorldDeals.day20(w);modWorldDeals.careerDay21(w);modWorldDeals.relations21.day(w);modWorldDeals.rent20(w,orders);dutyNews.push(...reviewLoanOptions(w),...completeBuildings(w));
    module14academy.review(w);
    if(w.day===14&&!w.unemployed20){
     const t=w.teams[w.club],d=modWorldRecruitment.depth12(w,t);
     if(modWorldRecruitment.exposure14(w,t,d).expected<7){
      dutyNews.push('Je staf ziet weinig ruimte voor uitval of vertrek. De bond vraagt op '+dateLabel(w,17)+' minimaal 5 inzetbare spelers. Bekijk de verwachting in Kalender. Ook na de controle mogen nieuwe spelers meedoen.');
      w.alert16=true;
     }
    }
    dutyNews.push(...modWorldLicence.distress22(w));
    const approach=coachInterest(w,dutyNews);
    if(approach)dutyNews.push({trainer49:approach});
    if(w.friendlyRequests?.length){
     sparEvent=w.friendlyRequests.some(x=>x.due!=null&&x.due<=w.day&&x.at346==null);
     const before=dutyNews.length;
     reviewFriendlies(w,dutyNews);
     sparReplies=dutyNews.length-before;
    }
    const invitation=w.invitation;
    if(!w.unemployed20&&!w.invitation&&w.day>0&&w.day<161&&random(hash([w.seed,w.year,w.day,'sparring'].join('/')))()<.024)inviteFriendly(w);
    if(w.invitation&&invitation!==w.invitation)sparEvent=true;
    modWorldTraining.health21.prepare(w);const event=dailyNews(w);
    if(event?.stop)dutyNews.push(event.msg);else if(event)note(w,event.msg);
    if(!w.unemployed20&&w.day===164)dutyNews.push('De transfermarkt is weer open. Controleer je contracten en huurspelers.');
    if(!w.unemployed20&&w.day===modWorldLoans.optionDay14(w)&&w.teams[w.club].roster.some(p=>modWorldLoans.optionalPurchase49(w,p)))dutyNews.push('Je kunt nu over de koopopties beslissen. Open Transfers en kies Huur.');
    const owner=w.teams[w.owner21?.active];
    if(owner&&(w.unemployed20||w.club!==owner.id)){
     if(w.day===modWorldLoans.optionDay14(w)&&owner.roster.some(p=>modWorldLoans.optionalPurchase49(w,p)))dutyNews.push(owner.name+' · Controleer als eigenaar de koopopties onder Eigendom › Spelers.');
     if(w.day===finals16(w)+5||w.day===end16(w)){
      const due=owner.roster.filter(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
      if(due.length)dutyNews.push(owner.name+' · Nog te verlengen vóór de jaarwisseling · '+due.map(p=>p.name).join(', '));
     }
    }
    if(!w.unemployed20&&w.day===(finals16(w)+5)){
     const due=w.teams[w.club].roster.filter(p=>p.contract===1&&!p.loan);
     if(due.length)dutyNews.push('Contractbesluit vóór de seizoenswisseling · '+due.map(p=>p.name).join(', '));
    }
   }
   for(const item of dutyNews){
    if(item?.loan27){note(w,item.msg,item.loan27[1]).loan27=item.loan27}
    else if(item?.office32)note(w,item.msg,item.office32);
    else if(item?.application49)note(w,item.msg,null).application49=item.application49;
    else if(item?.trainer49)note(w,item.trainer49,null);
     else note(w,item);
   }
   if(!w.custom){settleOffers(w);modWorldDeals.ownerDay22(w);modWorldMarket.resolve28(w);completeTraining(w);reviewInterest(w);if(w.prepared!==w.day){trainingDay(w);if(w.day===20||w.day===91){
     const tables=new Map();
     for(const club of Object.values(w.teams))considerBuilding(w,club,tables);
    }}}
   if(!w.custom&&w.prepared!==w.day&&w.nationalCamp)for(const msg of prepareDuty(w)){dutyNews.push(msg);note(w,msg)}
   if(!w.custom&&w.friendlyCount)cancelFriendly22(w);
   if(!w.custom&&w.prepared!==w.day)for(const item of modWorldLoans.recallFixture49(w)){
    note(w,item.msg,item.office32);dutyNews.push(item);
   }
   const youthReply=w.prepared!==w.day&&w.youthReply42?.length;
   // Show a new reservation before the first payroll and once more on
   // the last decision day. A repeated click may leave the offer open.
   const owner44=!w.custom&&w.prepared!==w.day&&w.teams[w.owner21?.active];
   const fund44=owner44&&modWorldFinance.human9(w,owner44)&&owner44.media44;
   const decision44=fund44?.year===w.year&&fund44.status==='held'&&(w.day===2||w.day===fund44.until);
   if(decision44&&w.day===fund44.until)note(w,owner44.name+' · Laatste dag voor het bod op mediarechten. Beslis op dag '+w.day+' bij Geld. Zonder akkoord vervalt het aanbod.');
   // The user can elect to skip a visible deadline, but has not seen
   // an invitation issued this morning that expires before tomorrow.
   const freshRent=stop&&w.prepared!==w.day&&w.rentRequests49?.length&&
    modWorldLoans.requests49(w,true).some(r=>r.day===w.day&&(r.until===w.day||!options.single&&(!prefs||prefs.transfers)));
   const lastReply=stop&&w.prepared!==w.day&&(!options.single?calendarReplies(w).length:
    dutyNews.some(n=>n?.loan27?.[4])&&calendarReplies(w).some(x=>x.kind==='loan'&&
     dutyNews.some(n=>n?.loan27?.[4]&&x.id===n.loan27[0]&&x.club===n.loan27[1])));
   if(options.interactive346&&!w.custom&&w.prepared!==w.day)modWorldMarket.clock346.plan(w);
   w.prepared=w.day;
   // A concurrent injury, dismissal or board decision takes precedence
   // over the optional transfer signal, regardless of notification order.
   const alert=w.alert16&&(w.alert16!=='transfer'||!prefs||prefs.transfers);delete w.alert16;
   if(stop&&(youthReply||decision44||lastReply||freshRent))return;
   if(stop&&!options.single){
    // Date jumps can pass routine news. A counter expiring today, a
    // decision or a match must still leave the user time to intervene.
    const duty=dutyNews.length>(prefs&&!prefs.friendly?sparReplies:0);
    const bids=!prefs||prefs.transfers;
    if(prefs&&(sparEvent&&prefs.friendly||marketDeadline346(w)||
     modWorldCoachTalk.active(w).some(x=>x.until===w.day&&!['Interesse','In behandeling'].includes(x.state))))return;
    if(deadline&&w.owner21?.active||bids&&ownerReply||ownerBids.some(o=>o.state==='counter'&&o.expires===w.day)||duty&&w.owner21?.active)return;
    if(w.unemployed20&&(deadline||alert||dutyNews.some(msg=>msg?.application49||msg?.trainer49||typeof msg==="string"&&/trainer|reactie|sollicitatie|contractverlenging|vacature|gesprek/i.test(msg))))return;
    const activity=replies||(w.inbox28?.length||0)>oldOffers28||w.incoming&&w.incoming!==previousInterest;
    // Timed reports stop at delivery, not twice (morning and afternoon).
    if(!w.unemployed20&&(alert||modWorldMarket.clock346.deadline(w)||bids&&activity||duty||deadline||
     report&&!prefs||w.invitation?.until===w.day||w.friendlyRequests?.some(x=>x.until===w.day)))return;
   }
  }
  if(arrive===w.day||birthdayStop||watchTransfers&&modWorldMarket.clock346.lastTransfer(w)!==previousTransfer)return;
  if(!w.custom&&moments346(w,options,stop))return;
  // Only for a user-initiated jump from before the last preparation day.
  // Leave time for a loan or a contract before the actual cut-off.
  if(reviewEntry&&w.day===16&&w.registered42!==w.year){
   const clubs=[!w.unemployed20&&w.teams[w.club],w.teams[w.owner21?.active]];
   if(clubs.some(t=>t&&!t.insolvent22&&t.founded21?.wait42!==w.year&&entryOutlook49(w,t).issues))return;
  }
  if(w.day===2)modWorldFinance.earlyMedia44(w);
  if(w.youthReply42?.length)talent29.finishReplies42(w);
  if(!w.custom)modWorldAbroad.settle42(w);
  // One cut-off after *all* decisions due on the registration date,
  // including pending counters, academy replies and overseas signatures.
  if(!w.custom&&w.day===17&&w.registered42!==w.year){
   modWorldMarket.resolve28(w,true);
   const messages=modWorldLoans.recallEntry49(w);
   messages.push(...modWorldCompetitions.registration22(w));
   w.registered42=w.year;
   for(const msg of messages)note(w,msg);
   if(messages.length&&stop&&!options.single)return;
  }
  
  let today=w.fixtures.filter(f=>f.day===w.day&&!f.sc);
  if(today.some(f=>!validFriendly22(w,f))){cancelFriendly22(w);today=today.filter(f=>validFriendly22(w,f))}
  if(stop&&ownPending(w))return;
  if(!w.custom&&(w.tenders28?.length||w.owner21?.active))modWorldMarket.resolve28(w,true);
  if(!w.custom&&(w.preBids42?.length||w.closingReview42?.length))modWorldMarket.resolvePre42(w);
  if(stop&&!options.single&&w.teams[w.owner21?.active]?.policy21?.at===w.day){delete w.teams[w.owner21.active].policy21.at;return}
  // Overseas bids and pre-contracts resolve at the close, after timed
  // responses. Finish all decisions and registration before pausing.
  if(watchTransfers&&modWorldMarket.clock346.lastTransfer(w)!==previousTransfer)return;
  let pool;if(today.some(f=>f.type==='intl')){
   modWorldInternational.return21(w);pool=callups(w);

  }
  const exact=options.exact??w.exact;
  let completed;
  // No shared players or same-day table dependency. National call-ups and
  // double bookings always follow the sequential route.
  if(parallel&&!pool&&today.length>1&&new Set(today.flatMap(f=>[f.h,f.a])).size===2*today.length){
   const work=today;
   if(work.length>1){
    const results=yield work.map(f=>{
     const stakes=fixtureStakes(w,f);
     return detailedFixture(w,f,exact,stakes)?matchFor(w,f,null,stakes):quickMatch13(w,f,matchTeams(w,f),stakes);
    });
    completed=new Map(work.map((f,i)=>[f.id,results[i]]));
   }
  }
  for(const f of today){
   const match=completed?.get(f.id);
   if(match)commitMatch(w,f,match.score,match.winner,match);
   else simulateFixture(w,f,exact,pool);
  }
  if(w.fixtures.some(f=>f.day===w.day&&f.tie21))modWorldCompetitions.settle21(w);
  if(w.custom){
   modWorldCompetitions.customTies21(w);
   if(w.fixtures.every(f=>f.sc)){w.finished=true;return}
  }else{
   if(w.day===146)modWorldCompetitions.domesticTies21(w);
   if([18,37,51,65,79,93,102,107,121,128,135,143,150,157].includes(w.day))afterDomestic(w,w.day);
   const home16=w.nationalCamp?modWorldInternationalDuty.localPlayers45(w).filter(p=>w.nationalCamp.members[p.id]):[];
   if(w.day===97||w.fixtures.some(f=>f.day===w.day&&f.tie21&&f.type==='intl')||w.day>=finals16(w)&&w.day<=end16(w)-2)afterInternational(w,w.day);
   const back=home16.filter(p=>!w.nationalCamp.members[p.id]);
   if(back.length)note(w,'Terug van interland · '+back.map(p=>p.name).join(', '));
   modWorldDeals.instructionDay42(w);
   modWorldEducation.closeDay(w);
   modWorldAbroad.day42(w);
   hall32.endMonth(w);
   if(w.day>=end16(w)){
    if(w.fixtures.some(f=>!f.sc))throw Error('Er staat nog een wedstrijd open.');
    modWorldLicence.closingBids44(w);
    for(const o of w.offers)modWorldMarket.logBid(w,o,'Verlopen');
    for(const item of modWorldIncoming.all28(w))modWorldMarket.logBid(w,item,'Verlopen');delete w.inbox28;delete w.news28;delete w.tenders28;delete w.awaitSale49;for(const t of Object.values(w.teams))delete t.search28;
    const owned=w.teams[w.owner21?.active];
    if(owned&&(w.unemployed20||owned.id!==w.club))modWorldDeals.ownerDesk22(w,owned,desk=>{
     for(const o of desk.offers)modWorldMarket.logBid(desk,o,'Verlopen');
     for(const o of modWorldIncoming.all28(desk))modWorldMarket.logBid(desk,o,'Verlopen');
     desk.offers=[];desk.incoming=null;delete desk.inbox28;delete desk.news28;delete desk.pitches28;
    });
    w.incoming=null;w.offers=[];w.finished=true;return
   }
  }
  const injury=w.hurt16===w.day;delete w.hurt16;
  w.day++;delete w.minute346;modWorldCoachTalk.expire(w);
  if(injury)w.alert16=true;
  const birthdayNews=birthdays(w,false,(msg,club,id)=>birthdayNote346(w,msg,club,id));
  birthdayStop=stop&&prefs?.birthdays&&birthdayNews.length>0;
  // Keep the coach record on the actual date, independent of how often
  // a caller pauses, saves or reopens the calendar between two matches.
  if(!w.custom)hall32.sync(w);
  if(w.invitation&&w.day>w.invitation.until)w.invitation=null;
  if(w.friendlyRequests?.length)w.friendlyRequests=w.friendlyRequests.filter(x=>x.due!=null||x.until>=w.day);
  onDay?.(w.day-1);
  // A requested pause is an ordinary calendar arrival. Process the
  // next morning as usual, including responses and automatic stops,
  // so nobody can act on the new date before its scheduled decisions.
  if(stages&&(yield 'done'))arrive=w.day;
 }
}
function newSeason(w,destination=null,quit=false){
 if(!w.finished||w.custom)return false;
 if(quit&&!modWorldJobs.closingChoice49(w).canQuit)return false;
 hall32.sync(w);
 if(w.jobOffer?.signed){
  if(destination&&destination!==w.jobOffer.id)return false;
  destination=w.jobOffer.id;
 }
 if(destination&&(!w.jobOffer?.signed||!w.teams[destination]||w.teams[destination].insolvent22))return false;
 // Take the final European results into next year's wage and financing
 // decisions. The current books still settle on the earlier package.
 w.tv44=modWorldCompetitions.television44(w);
 modWorldCoachTalk.closeSeason(w);
 const reason=dismissal(w);
 if(destination||w.private21?.next)delete w.quit20;
 if(!destination&&(reason||quit||w.private21?.resign&&!w.private21?.next))w.quit20=true;
 const closing45=[];
 for(const t of Object.values(w.teams))modWorldDeals.closeCouncil24(w,t,closing45);
 const staff45=new Map(Object.values(w.teams).map(t=>[t.id,modWorldFinance.staffCost45(w,t)]));
 const coachClaims34=modWorldDeals.settlementCareer21(w,reason,destination,closing45);
 const leaving=reason?'Ontslag':destination?'Overstap':w.private21?.contract?.until<=w.year?'Einde contract':'Vrijwillig vertrek';
 if(w.quit20&&!destination&&!w.unemployed20){
  const t=w.teams[w.club];
  w.unemployed20={year:w.year+1,rep:modWorldJobs.reputation17(w),rating:t.manager,boss:t.boss20};
  if(w.year-t.boss20.year>=5&&t.boss20.cups>=2)t.iconCoach20=true;
  modWorldDeals.support49(w,t,Math.max(0,t.support20-(reason?1:t.iconCoach20?10:4)),'coach',t.boss20.name);
  delete w.quit20;
 }

 const board=modWorldBoard.boardReport(w),finalObjective=board.goals[0];
 for(const g of board.plan.goals)if(g.until)g.completed=board.goals.find(x=>x.type===g.type).met;
 const my=w.teams[w.club],old=my.division,place=my.founded21&&my.pending22?null:w.pyramid[my.country][old].indexOf(w.club)+1;
 
 modWorldPrestige.start(w);
 const prestige36=modWorldPrestige.closing(w,clubSeasonRecords(w));
 const champions={};for(const c in w.pyramid){
  const tabs=w.pyramid[c];champions[c]=tabs[0][0];
  for(let d=0;d<4;d++){
   if(tabs[d+1][0]&&(d<3||tabs[d+1].length>=2)){if(tabs[d][7])w.teams[tabs[d][7]].division=d+1;w.teams[tabs[d+1][0]].division=d;}
   const po=w.fixtures.find(f=>f.type==='playoff'&&f.stage===d&&f.code===c);
   if(po&&po.winner===po.a){w.teams[po.h].division=d+1;w.teams[po.a].division=d}
  }
 }
 // Retain the most significant manually played fixture of this season in the archive.
 const film21=w.fixtures.filter(f=>f.film21).sort((a,b)=>Number(!!b.ko)-Number(!!a.ko)||b.day-a.day)[0];
 for(const item of w.fixtures)if(item!==film21)delete item.film21;
 const keep20=f=>[f.h,f.a].some(id=>id===w.club||id===w.coach||id===w.owner21?.active)||f.tie21||f.type==='playoff'||f.ko&&f.stage>=4;
 w.history.unshift({prestige36,unemployed20:!!w.unemployed20&&w.unemployed20.year<=w.year,year:w.year,aug16:!!w.aug16,club:w.club,division:old,rank:place,nextDivision:my.division,reports:w.fixtures.filter(f=>f.stats&&keep20(f)).map(({id,h,a,sc,stats,expected,goals,periods,changes,performance,analysis21,packed23,summary23,injuries21,passLog21,film21,day,type,code,tie21,source21,label21,pens,kicks,aggregate,stage,outcome,resolution,prizes,gate,attendance,capacity,winner,captains14,leg})=>({id,h,a,sc,stats,expected,goals,periods,changes,performance,analysis21,packed23,summary23,injuries21,passLog21,film21,day,type,code,tie21,source21,label21,pens,kicks,aggregate,stage,outcome,resolution,prizes,gate,attendance,capacity,winner,captains14,leg})),shootouts:w.fixtures.filter(f=>f.pens&&([f.h,f.a].includes(w.club)||[f.h,f.a].includes(w.coach)||['cup','euro','supercup'].includes(f.type)&&f.stage===5)).map(f=>({h:f.h,a:f.a,sc:f.sc,pens:f.pens,winner:f.winner,aggregate:f.aggregate})),champions,winners:{...w.winners},target:w.target});
 w.history[0].scores=w.fixtures.filter(f=>f.sc&&(!f.stats||!keep20(f))).map(compactResult);
 if(!w.history[0].unemployed20){
  w.history[0].assignment=finalObjective;
  w.history[0].board={trust:board.trust,goals:board.goals}
 }
 w.history[0].elo={...w.elo};w.history[0].clubs=clubSeasonRecords(w);
 for(const t of Object.values(w.teams))for(const p of t.roster)if(p.mood17?.promise20?.kind)modWorldDeals.relations21.check(w,t,p,'review');
 modWorldInternational.finishDepth12(w);hall32.finish(w,w.history[0].clubs);modWorldDeals.season20(w,w.history[0].clubs);
 if(w.unemployed20?.year===w.year+1&&my.boss20.id==='me'){
  w.unemployed20.rating=my.manager;w.unemployed20.boss=my.boss20;
  (w.jobHistory??=[]).push({year:w.year,day:w.day,from:my.id,to:null,rating:my.manager,reason:leaving});
  (my.boss20.jobs??=[]).push(my.id);
  modWorldJobs.cover(w,my,w.year+1);modWorldJobs.clearDesk(w);
 }
 reviewCoaches(w,destination);annual(w,w.history[0].clubs,destination??(w.unemployed20?null:w.club),coachClaims34,staff45);
 for(const evaluate of closing45)evaluate();
 // Outside renewals and competing bids for next season still need
 // the same post-licence field as the domestic contract decisions.
 modWorldAbroad.close42(w);
 delete w.nextEntries41;
 updateEurope(w);
 for(const id of Object.keys(w.owner21?.portfolio||{}))modWorldDeals.ownerYear21(w,w.teams[id],w.history[0].clubs[id]||{division:4,next:4,place:Infinity});
 w.history[0].nextDivision=my.division;
 w.history[0].finance={...my.ledger};
 // Unregistered clubs still close their books without a sporting result.
 // Midseason withdrawals receive their own record in finishClosures22.
 const archive=w.history[0];
 for(const t of Object.values(w.teams)){
  const b=t.ledger,r=archive.clubs[t.id];
  // Cash is not net income. Keep the final equity-based result without
  // changing the seven legacy fields or creating a sporting record.
  if(b?.year===w.year&&!b.preEntry11&&Number.isFinite(b.balance9?.profit))
   (archive.profit44??={})[t.id]=b.balance9.profit;
  if(!r&&(t.withdrawn22===w.year||b?.year!==w.year))continue;
  const money=[b.closing,b.payroll,b.europe,b.sales||0,b.signings||0,b.rescue||0,b.investor||0];
  if(r)r.money=money;
  else (archive.unrankedMoney22??={})[t.id]=money;
 }
 if(destination&&w.teams[destination]?.licence?.action==='bankrupt'){
  // The old release was already booked. Losing the new employer at the
  // licence hearing cannot restore an ended contract or pay signing money.
  if(!w.unemployed20){
   const b=my.boss20;
   w.unemployed20={year:w.year+1,rep:modWorldJobs.reputation17(w),rating:my.manager,boss:b};
   (b.jobs??=[]).push(my.id);
   (w.jobHistory??=[]).push({year:w.year,day:w.day,from:my.id,to:null,rating:my.manager,reason:'Nieuwe werkgever failliet'});
   modWorldJobs.cover(w,my,w.year+1);modWorldJobs.clearDesk(w)
  }
  note(w,'De nieuwe werkgever is failliet. Je aanstelling vervalt en je bent beschikbaar voor een andere club.');
  destination=null;
 }
 // Currently employed staff aged with their club. Free coaches must
 // advance before signing a new contract, even when re-hired this year.
 if(w.unemployed20?.boss&&w.unemployed20.year<=w.year)w.unemployed20.boss.age++;
 if(destination)changeEmployer(w,destination,reason);
 modWorldSeasonRecord.preserve42(w,w.history[0]);
 modWorldLicence.finishClosures22(w);
 delete w.jobOffer;delete w.jobContacts;delete w.invitation;delete w.friendlyRequests;
 if(w.unemployed20?.year===w.year+1||destination)hall32.leave(w,{id:'me'},leaving);
 hall32.archive(w);
 if(w.aug16)w.lastAug16=w.year;w.calendar16=true;w.aug16=w.long16=false;w.year++;delete w.minute346;delete w.rentRequests49;
 for(const t of Object.values(w.teams))for(const p of t.roster)delete p.rentList49;
 w.freeDay12=0;w.prepared=-1;w.offers=[];w.saleListings={};w.incoming=null;delete w.inbox28;delete w.follow28;delete w.pitches28;w.scout=null;for(const t of Object.values(w.teams)){t.lastDay=0;delete t.scouts42;delete t.studies42;delete t.offers22;if(t.desk42)delete t.desk42.scout;if(t.policy21)delete t.policy21.youth42}
 // Snapshot after appointments and departures, before pre-contract arrivals.
 // A trainer who also owns a different club can receive both sets of news.
 const summer=[];
 for(const t of Object.values(w.teams))if(modWorldDeals.controls42(w,t)){
  for(const p of t.roster)if(p.birth)summer.push([t,p,p.age]);
 }
 delete w.nationalCamp;
 modWorldLicence.openRestarts43(w);
 setupSeason(w);modWorldMarket.arrivePre42(w);for(const msg of completeBuildings(w))note(w,msg);
 // A late signing can help at the next opening. No prior bankruptcy
 // grants automatic admission and no club can enter last year's draw.
 let changed43=false;
 for(const t of Object.values(w.teams))if(t.pending22&&modWorldCompetitions.enrol22(w,t))changed43=true;
 if(changed43)modWorldFinance.groundYear42(w);
 modWorldDeals.init17(w);modWorldDeals.init20(w);birthdays(w,true);
 const openingDate=new Date(epoch16(w));
 for(const [t,p,age] of summer)if(p.age>age&&modWorldDeals.controls42(w,t)&&t.roster.includes(p)){
  birthdayNote346(w,modWorldBirthdays.birthdayMessage(p,p.age,openingDate),t.id,p.id);
 }
 setupInternational(w);setObjective(w);hall32.sync(w);modWorldDeals.startCareer21(w);modWorldEducation.opening(w);talent29.openContacts45(w);inviteFriendly(w);if(destination)note(w,'Aangesteld als trainer van '+w.teams[destination].name);note(w,w.unemployed20?'Nieuw seizoen · je bent beschikbaar voor een nieuwe club.':'Nieuw seizoen · '+clubObjective(w).goals[0].label);return true;
}
function dateLabel(w,day=w.day){
 return calendarDate49(epoch16(w)+day*86400000);
}
function fixtureName(f){if(f.type==='supercup')return f.code;if(f.pool21)return 'Wachtcompetitie · ronde '+(f.stage+1);if(f.tie21||f.type==='decider')return 'Beslissingsduel · '+(f.label21||f.code);return ({league:'Competitie',cup:'Nationale beker',euro:euros[+f.code],intl:f.code,playoff:'Play-off',wait:'Wachtkamertweeluik',friendly:'Oefenwedstrijd',custom:'Eigen competitie'})[f.type]}

return {waitOutcome49,waitDecision49,calendarReplies,friendlySchedule,requestFriendly,replyFriendly,cancelFriendly,entryOutlook49,startExperience42,fixturePlan17,nationalPlan44,academy14:module14academy,usage14,shortage14,projectLoad12,health21:modWorldTraining.health21,advance,advanceInBatches,answerFriendly,canPlanFriendly,commitMatch,createWorld,dateLabel,detailedFixture,fixtureName,friendlyDateOpen,matchFor,matchTeams,newSeason,ownPending,planFriendly,recover,simulateFixture};
})();
// ui/game and world/worker share this exact source. The draw belongs to the
// academy, the observations to a club, and development to the player.
const talent29=(()=>{
 const {overall,quality,wage,value,attributes}=modCorePlayers;
 const {random,hash,clamp}=modCoreRandom;
 const club=modWorldDeals,league=modDataNations.LEAGUE, market=modWorldMarket, attr=Object.keys(attributes);
 const roll=(...a)=>hash(a.join('/'))/4294967296;
 const level=(t,k)=>!t||t.absent9?.includes(k)?0:modWorldFacilities.upgrades(t,k)+1;
 const human=(w,t)=>club.controls42(w,t);
 const watched=human;
 // A coach's freedom to pick a team is never permission to sign players.
 // The mandate is personal, limited to this school and this season.
 function delegated42(w,t){
  const m=t?.policy21?.youth42,b=t?.boss20;
  return !!m&&t.id===w.owner21?.active&&b?.id!=='me'&&!b?.caretaker21&&
   m.coach===b?.id&&m.year===w.year&&m.scope==='school';
 }
 function delegate42(w,t,allow){
  if(!club.validOffice49(w)||!t||w.teams[t.id]!==t||w.owner21?.active!==t.id||!t.policy21||w.finished||typeof allow!=='boolean')return false;
  const b=t.boss20;
  if(allow){
   if(!b||b.id==='me'||b.caretaker21||t.insolvent22)return false;
   t.policy21.youth42={scope:'school',coach:b.id,year:w.year,day:w.day};
  }else{
   delete t.policy21.youth42;
   for(const p of list(w,t)){
    const o=p.race29?.offers.find(o=>o.club===t.id);
    // Regranting authority later cannot ratify an old, unsigned draft.
    if(o?.coach42)delete o.coach42;
   }
  }
  return true;
 }
 function authorized42(w,t,origin){
  return club.validOffice49(w)&&(human(w,t)?t===origin&&delegated42(w,t):modWorldRecruitment.mandate14(w,t));
 }
 function approval42(w,origin,o){
  const t=w.teams[o.club];
  return !!t&&t.id===w.owner21?.active&&!o.owner42&&
   !(o.coach42&&o.coach42===t.boss20?.id&&authorized42(w,t,origin));
 }
 // Up to two human desks can qualify for the same invitation. Keep one
 // deadline per player. Sort only the recipients, never the proposals.
 function invitations44(race){
  return !race?.invited42?[]:race.also44?[race.invited42,race.also44]:[race.invited42];
 }
 function disclosed49(race,club,home){
  const own=race?.offers.find(o=>o.club===club);
  const seen=home&&race?race.offers.filter(o=>o.notice):[];
  const invited=invitations44(race).includes(club),known=!!(own||seen.length||invited);
  return {own,seen,invited,known,due:known?race.due:null};
 }
 function recipients44(race,ids){
  const [first,second]=[...new Set(ids)].sort();
  if(first)race.invited42=first;else delete race.invited42;
  if(second)race.also44=second;else delete race.also44;
 }
 // Never turn a legacy staff proposal into an owner's signature. Keep
 // the exact text of the draft available until its original deadline.
 function pending42(w,origin,p){
  const race=p.race29;
  const o=race?.offers.find(x=>approval42(w,origin,x));
  if(!o||race.due>w.day)return false;
  const waiting=w.youthReply42?.some(([,id])=>id===p.id);
  const others=waiting?invitations44(race).filter(id=>human(w,id)&&!race.offers.some(x=>x.club===id)):[];
  race.contacted42=true;recipients44(race,[o.club,...others]);
  if(!waiting){
   (w.youthReply42??=[]).push([origin.id,p.id]);
   tell(w,p.name+' · Als eigenaar moet je het jeugdvoorstel zelf bevestigen. Zonder akkoord vervalt het bij doorgaan.',o.club);
   w.news[0].youth29=p.id;
  }
  return true;
 }
 const active=(w,t)=>!!t&&!t.insolvent22&&t.licence?.action!=='bankrupt'&&t.withdrawn22!==w.year;
 const round=modWorldFinance.round9;
 function tell(w,msg,desk){market.note(w,msg,desk);w.alert16=true}
 function overhead(t,project=null,w=null,portion=1){
  const a=project?.kind==='academy'?project.level:level(t,'academy'),s=project?.kind==='scouting'?project.level:level(t,'scouting');
  // Annual operations in k€, separate from the construction price and maintenance.
  const m=project?.kind==='medical'?project.level:level(t,'medical');
  const teaching=modWorldFacilities.departmentCost(t,'academy',a,w,portion);
  const medical=modWorldFacilities.departmentCost(t,'medical',m,w,portion);
  const network=Math.round(s*(.55+.18*s));
  return {teaching,medical,network,total:round(teaching+network+medical)}
 }
 function staff(t,season=null){
  const sc=modWorldFacilities.effective(t,'scouting'),a=modWorldFacilities.effective(t,'academy'),coach=club.staff20(t);
  const reach=clamp(.05+.055*sc+.0036*coach.market,0,1);
  // Replace part of the academy contribution, keeping coach and field intact.
  const guidance=modWorldFacilities.weighted(season,t,'academy',m=>m<0?-.014*a:m>0?.05+.006*a:0);
  const mentor=t.lesson49?.id===t.boss20?.id&&t.lesson49||coach;
  const education=t.outside42?t.education42:a?clamp(.039*a+guidance+.022*modWorldFacilities.effective(t,'training')+.0027*mentor.youth+.0012*mentor.social,0,1):0;
  const recent=t.alumni29;
  // Overseas teams have no official domestic fixtures. Measure their
  // opportunities on the same playing dates used to estimate experience.
  // Some old registrations omit an own graduate signed after a free spell.
  const used=(t.outside42?recent?.estimatedUse44:recent?.played)||0;
  const path=(used+.5)/(Math.max(used,recent?.promoted||0)+1);
  return {reach,education,path,sc,a,coach}
 }
 function stat(t,key,n=1){
  const r=t.alumni29??={promoted:0,played:0};
  r[key]=round((r[key]||0)+n);
 }
 function graduate(w,t,p){
  if(!p.school29||p.school29[4]||p.free20==null)return;
  p.school29[3]=w.year;p.school29[4]=t.id;p.school29[6]=overall(p);
  const origin=school42(w,p.school29[0]);
  if(origin)stat(origin,'trialContracts');
  if(origin===t)stat(t,'promoted');
  else{stat(t,'other');if(origin)stat(origin,'lost')}
  w.youth++;
 }
 function firstGame(t,p){
  if(p.school29?.[0]===t.id&&p.school29[4]===t.id&&!p.school29[5]){
   p.school29[5]=true;stat(t,'played')
  }
 }
 function schoolUse44(t,p,minutes){
  if(!t.outside42||!(minutes>0)||p.school29?.[0]!==t.id||p.school29[4]!==t.id)return;
  // As in priorJobs42, accumulate the chance of at least one selection.
  // Marginal shares are not a full appearance. A transfer or a loan
  // cannot award the original school any additional playing time.
  const old=p.schoolUse44||0;
  p.schoolUse44=old+(1-old)*clamp(minutes/90,0,1);
  const recent=t.alumni29??={promoted:0,played:0};
  recent.estimatedUse44=(recent.estimatedUse44||0)+(p.schoolUse44-old);
 }
 function sale(w,p,from,fee){
  if(!(fee>0)||!from||p.school29?.[0]!==from||p.school29[4]!==from)return;
  const origin=school42(w,from);
  if(origin){stat(origin,'sales',fee);stat(origin,'sold')}
 }
 function expected49(t,x=staff(t)){
  // Local participation and the reputation of the programme affect applications.
  // Never look at first-team vacancies or at a target number of professionals.
  const appeal=Math.tanh(((t.rep20?.sport??t.prestige)-60)/28);
  // Capacity, outreach, the youth coach, progression and sporting appeal.
  // Teaching facilities already influence capacity through the first term.
  return .66+.34*Math.sqrt(x.a)+.42*x.reach+.39*x.coach.youth/100+.24*x.path+.16*appeal;
 }
 function production(w,t,cohort){
  const weather=roll(w.seed,cohort,t.id,'cohort');
  return expected49(t,staff(t,w))*(.79+.42*weather);
 }
 function education42(w,t,cohort){
  const c=t.preAcademy42;
  // An upgrade or coach change on the closing day cannot rewrite the
  // tuition a generation already received. Old careers have no such log.
  return c?.[0]===cohort&&c[1]?c[2]/c[1]:staff(t,w).education;
 }
 function entryLevel42(w,source,cohort,education,individual){
  const pop=roll(w.seed,cohort,source,'generatie')-.5;
  return 27+53*clamp(education,0,1)**1.35+individual+2.4*pop;
 }
 function entry42(w,source,cohort,education,r){
  const u=Math.min(1-1e-10,Math.max(1e-10,r()));
  const individual=3.25*Math.log(u/(1-u))+6*(r()+r()+r()-1.5);
  return entryLevel42(w,source,cohort,education,individual);
 }
 function entry(w,t,cohort,individual){
  return entryLevel42(w,t.id,cohort,education42(w,t,cohort),individual);
 }
 function eligible(w,t){
  return !!level(t,'academy')&&(!t.pending22||modWorldTraining.preparing42(w,t))&&!t.insolvent22&&t.licence?.action!=='bankrupt';
 }
 // A school place is an option if a professional contract does not
 // follow. The pupil remains free to accept offers or leave the game.
 function schoolChoice49(w,t,p){
  const x=t?.intake14;
  if(!x?.plans49||x.year!==w.year||!human(w,t))return '';
  return x.plans49[p.id]||'';
 }
 function schoolDecision49(w,t,p){
  const trueWorld=club.world42(w);
  if(!p||!t||trueWorld.teams[t.id]!==t||!human(trueWorld,t)||w.custom||w.finished||!active(w,t)||
     !list(w,t).includes(p))return 'Je kunt hier geen opleidingsplek aanbieden.';
  if(!eligible(w,t))return 'Een vervolgjaar vereist een actieve opleiding.';
  if(p.age>=21)return 'Vanaf 21 jaar is een extra opleidingsjaar niet mogelijk.';
  if(p.contact45?.after)return 'De speler bekijkt zijn kansen op een profcontract. Wacht zijn keuze af.';
  if(p.race29?.offers.some(o=>o.club===t.id))return 'Je club heeft al een profvoorstel gedaan. Wacht eerst op de speler.';
  return '';
 }
 function decideSchool49(w,t,p,action){
  if(!['invite','release','reset'].includes(action)||schoolDecision49(w,t,p))return false;
  const x=t.intake14;
  if(action==='reset'){
   if(!x.plans49?.[p.id])return false;
   delete x.plans49[p.id];
  }else (x.plans49??={})[p.id]=action;
  return true;
 }
 // One end-of-school decision for both playable and foreign schools.
 // The employer owns the roster. A departure must be detached by the caller.
 function route42(w,t,p,year,open,progress,x=staff(t,w)){
  const interest=p.contact45;
  delete p.contact45;
  if(interest?.year===year&&interest.after&&year===w.year)
   return leave45(w,t,p,year,open,interest.after);
  const contact=!!p.race29||!!p.interest29||p.declined29!=null;
  delete p.race29;delete p.declined29;delete p.refusals44;delete p.interest29;
  const q=club.persona20(p),est=club.potential12(w,t,p);
  const squad=t.roster.filter(a=>!a.young42).map(overall).sort((a,b)=>b-a);
  const reserve=squad[5]??squad.at(-1)??est.estimate;
  const choice=schoolChoice49(w,t,p);
  // Ordinarily the school weighs a prospect against the first reserve.
  // An explicit invitation waives a shortage of room at this club only.
  // Individual progress and the player's own considerations still count.
  const room=(est.estimate-reserve)*.073;
  const fit=(choice==='invite'?Math.max(0,room):room)+.19*(progress.after-progress.before);
  const patience=1.65*(q.patience+q.loyal-.9)+x.education+x.path*.7-(p.age-17)*.95-.08;
  const canStay=open&&p.age<21;
  const stay=canStay&&choice!=='release'&&roll(w.seed,year,p.id,'blijven')<1/(1+Math.exp(-fit-patience));
  if(choice){
   const reason=!open?'Opleiding onderbroken':p.age>=21?'Leeftijdsgrens bereikt':choice==='release'?'Geen vervolgplaats aangeboden':
    stay?'Uitnodiging voor vervolgjaar aangenomen':'Uitnodiging voor vervolgjaar afgewezen';
   club.log20(w,p,'Jeugdopleiding',t.id,0,reason);
   market.note(w,t.name+' · '+p.name+' · '+reason+'.');
  }
  // An actual request for a call can outlive the old season, never a
  // closed school, the age limit or a failed licence. No salary or bid
  // carries over. Keep the ordinary fallback if no agreement follows.
  if(open&&p.age<21&&interest?.year===w.year&&interest.school===t.id&&Array.isArray(interest.clubs)){
   const clubs=interest.clubs.filter(id=>w.nextEntries41?.[0]?.includes(id)&&active(w,w.teams[id]));
   if(clubs.length)p.contact45={year,school:t.id,clubs,after:stay?'stay':null};
  }
  if(stay||p.contact45){
   if(!t.outside42)p.week17=club.initialWage12(t,p);
   if(stay)return 'stay';
  }
  // Seeking a professional contract uses the actual lower-league markets
  // open to free agents. No applicant inherits a national reference rating.
  const markets=Object.values(w.strength).map(levels=>levels[3]).filter(Number.isFinite);
  const opportunity=overall(p)+.25*(est.estimate-overall(p));
  const chance=markets.reduce((s,n)=>s+1/(1+Math.exp((n-opportunity)/5-.7*Number(contact))),0)/Math.max(1,markets.length);
  const drive=q.pro+q.fight+.65*q.ambition+.4*q.patience-.45*q.security;
  const persist=1/(1+Math.exp(1.38-drive+.34*(p.age-18)+.36*(p.life20?.inj||0)));
  const after=roll(w.seed,year,p.id,'proefperiode')<chance*persist?'free':'outside';
  if(p.contact45){p.contact45.after=after;return 'stay'}
  return leave45(w,t,p,year,open,after);
 }
 function leave45(w,t,p,year,open,after){
  stat(t,'left');delete p.young42;delete p.declined29;delete p.refusals44;delete p.interest29;
  if(after==='free'){
   p.contract=0;p.free20=year;delete p.week17;delete p.mood17;delete p.salaryFactor;
   club.log20(w,p,open?'Jeugdopleiding verlaten':'Jeugdopleiding onderbroken',t.id);
   w.free.push(p);stat(t,'released');return 'free';
  }
  club.life20(p,t,w).outside=true;
  club.log20(w,p,'Buiten het profvoetbal',t.id,0,open?'Geen vervolg in de opleiding':'Jeugdopleiding onderbroken');
  club.retire20(w,p,t);stat(t,'stopped42');
  if(w.watchlist)w.watchlist=w.watchlist.filter(a=>a.id!==p.id);
  const desk=w.teams[w.owner21?.active]?.desk42;
  if(desk?.watchlist)desk.watchlist=desk.watchlist.filter(a=>a.id!==p.id);
  return 'outside';
 }
 function intake(w,t,cohort,generate){
  if(t.cohort14===cohort)return;
  const year=cohort+1,previous=t.intake14?.players||[],open=eligible(w,t);
  // A school that lost its licence still owes each pupil a decision.
  // Keep the old registration available to the teacher during assessment.
  t.cohort14=cohort;

  const x=staff(t,w),r=random(hash([w.seed,cohort,t.id,'lichting'].join('/')));
  const pool=[],kept=[],leaving=[];
  for(const p of previous){
   p.school29??=[t.id,cohort,overall(p)];
   const c=club.cycle12(w,p);
   c.instruction??=x.education;
   const progress=club.develop12(w,t,p);
   modWorldTraining.health21.summer(w,p,t);
   const route=talent29.route42(w,t,p,year,open,progress,x);
   if(route==='stay'){pool.push(p);kept.push(p.name)}
   if(route==='free')leaving.push(p.id);
  }
  delete t.intake14;
  if(!open){
   if(previous.length&&watched(w,t))market.note(w,t.name+' · De opleiding stopt. '+leaving.length+' van de '+previous.length+' spelers zoeken een club. De andere loopbanen zijn gearchiveerd.');
   return;
  }
  const trial=production(w,t,cohort);
  let arrivals=0;
  for(let i=20,wait=0;;i++){
   wait-=Math.log(1-r());if(wait>trial)break;
   const p=generate(w,t,i,r,cohort);
   p.school29=[t.id,year,overall(p)];pool.push(p);arrivals++;
  }
  t.intake14={year,players:pool,new29:arrivals,kept29:kept.length,exited29:previous.length-kept.length,...(leaving.length?{released29:leaving}:{})};
  if(watched(w,t)&&previous.length>kept.length){
   market.note(w,t.name+' · '+(previous.length-kept.length)+' uit de opleiding vertrokken. '+(leaving.length?leaving.length+' zoeken een club via de vrije markt. ':'')+'Bekijk Scouting › Jeugd.');
  }
  stat(t,'intake',arrivals);
 }
 function schoolDay(w,t,group){
  // Sparse training blocks, no youth fixtures, false minutes or senior bonuses.
  if(!group.length)return;
  const x=staff(t);
  for(const p of group){
   p.school29??=[t.id,w.year,overall(p)];
   const d=hash(p.id+'training')%26;
   if((w.day+d)%26!==0)continue;
   const health=modWorldTraining.health21;
   const c=club.cycle12(w,p);
   c.instruction=c.instruction==null?x.education:(c.instruction+x.education)/2;
   if(p.injuredUntil>w.day||modWorldInternationalDuty.awayOnDuty(w,p))continue;
   // Academy members recover once a day, including during national duty.
   const r=random(hash([w.seed,w.year,w.day,p.id,'opleiding'].join('/'))),key=attr[Math.floor(r()*4)];
   const load=.65+x.education*.7;
   if(health.session12(w,t,p,key,load*3,r))club.practice12(w,t,p,key,load);
   if(p.med12?.recent)delete p.med12.recent;
  }
 }
 const list=(w,t)=>t?.intake14?.year===w.year&&!t.insolvent22&&(t.outside42||level(t,'academy'))?t.intake14.players:[];
 const school42=(w,id)=>w.teams[id]||modWorldAbroad.employer42(w,id);
 const schools42=w=>Object.values(w.teams).concat(modWorldAbroad.schools42(w));
 function candidates(w){return schools42(w).filter(t=>list(w,t).length)}
 // One read-only index per day. Keep references to offers, not copies of
 // their prices. Recheck the deadline, mandate and player on every read.
 // A save or worker transfer rebuilds this index from the actual schools.
 const pendingSchool44=new WeakMap();
 function index44(index,origin,p,o){
  let group=index.clubs.get(o.club);
  if(!group)index.clubs.set(o.club,group=new Map());
  group.set(p,{origin,o});
 }
 function schoolBids44(w,t,except,record49){
  if(w.custom||w.finished||!t||t.outside42)return;
  const base=club.world42(w);
  let index=pendingSchool44.get(base);
  if(!index||index.day!==w.day||index.year!==w.year||index.teams!==w.teams){
   index={year:w.year,day:w.day,teams:w.teams,clubs:new Map()};
   for(const origin of schools42(w))for(const p of list(w,origin))
    if(p.race29)for(const o of p.race29.offers)index44(index,origin,p,o);
   pendingSchool44.set(base,index);
  }
  const group=index.clubs.get(t.id);
  if(!group)return;
  let bids;
  for(const [p,{origin,o}] of group){
   const race=p.race29;
   if(p.id===except||!race||race.due<w.day||!race.offers.includes(o)||
      !list(w,origin).includes(p)||approval42(w,origin,o))continue;
   // Older saves did not persist the signing bonus. Use the same
   // live quote as the final check, without rewriting the draft.
   const fee=o.fee??ask(w,t,origin,p,o.weekly,o.years).fee;
   record49?.(race.due,fee,o.weekly,o.years);
   (bids??=[]).push({day:race.due,fee,weekly:o.weekly});
  }
  return bids;
 }
 function locate(w,id){
  for(const t of schools42(w)){
   const p=list(w,t).find(p=>p.id===id);if(p)return {t,p};
  }
  return {};
 }
 // Each club gets independent, persistent leads. A different day can reveal a
 // player, reopening a menu cannot. Ordered traversal is identical for AI and UI.
 function followed42(w,t,p){
  if(!human(w,t))return false;
  const office=club.office42(w,t)||club.world42(w);
  return !!(tracking(office,p).first||market.survey21(office,p).latest);
 }
 // A late enquiry is not an offer. Require a feasible indicative term
 // and the usual authority at either desk. Looking at a card is inert.
 function canContact45(w,t,origin,p,ai=false){
  if(w.custom||w.finished||w.day<164||w.nextEntries41||!p||p.age>=21||p.race29||!origin||!t||w.teams[t.id]!==t||
     (ai?!authorized42(w,t,origin):!human(w,t))||p.contact45?.clubs?.includes(t.id))return false;
  const wait=club.europe41(w,t,p,origin);
  if(!wait.reason||wait.hard||club.league41(w,t,p,origin).reason)return false;
  return [1,2,3,4].some(years=>{
   const q=ask(w,t,origin,p,undefined,years);
   return q.reason===wait.reason&&!admission45(w,t,origin,p,q,ai&&human(w,t),wait.reason);
  });
 }
 function contact45(w,t,origin,p,ai=false){
  if(!canContact45(w,t,origin,p,ai))return false;
  (p.contact45??={year:w.year,school:origin.id,clubs:[]}).clubs.push(t.id);
  return true;
 }
 function returning45(w,p,t){
  const c=p.contact45;
  return !!c?.after&&!!t&&w.day===0&&c.year===w.year&&c.clubs.includes(t.id)&&w.entries?.[0]?.includes(t.id);
 }
 function finishContact45(w,origin,p){
  const c=p.contact45;
  if(!c?.after||c.year!==w.year||p.race29)return;
  if(c.after==='stay'){delete p.contact45;return}
  const group=origin.outside42?origin.roster:origin.intake14.players,index=group.indexOf(p);
  if(index<0)return;
  const level=overall(p);
  talent29.route42(w,origin,p,w.year,true,{before:level,after:level});
  group.splice(index,1);
 }
 function openContacts45(w){
  for(const origin of schools42(w))for(const p of list(w,origin).slice()){
   const c=p.contact45;if(!c?.after||c.year!==w.year)continue;
   c.clubs=c.clubs.filter(id=>returning45(w,p,w.teams[id])&&active(w,w.teams[id])&&
    (id===origin.id||!club.linked21(w,id,origin.id)));
   if(!c.clubs.length||p.age>=21){finishContact45(w,origin,p);continue}
   for(const id of c.clubs)if(human(w,w.teams[id])){
    tell(w,p.name+' · Je club heeft de Champions League gehaald. Zijn zaakwaarnemer heeft opnieuw contact opgenomen via Scouting › Jeugd.',id);
    w.news[0].youth29=p.id;
   }
  }
 }
 function discovery(w,t,origin,p,x=staff(t)){
  if(t===origin||p.race29?.offers.some(o=>o.club===t.id)||prior(w,t,p)>0||followed42(w,t,p))return true;
  if(!active(w,t)||!active(w,origin)||t.pending22&&!t.founded21||club.linked21(w,t.id,origin.id))return false;
  const local=t.country===origin.country;
  const hazard=(local?.115:.012)*(.2+1.6*x.reach*x.reach)*(1+Math.max(0,w.day-1)/77);
  return roll(w.seed,w.year,t.id,p.id,'jeugdnet')<1-Math.exp(-hazard)
 }
 function prospects(w,t,sources=candidates(w),x=staff(t)){
  const found=[];
  for(const origin of sources)if(origin!==t){
   // A local connection is cheaper to maintain. Advanced networks reach
   // additional regions instead of sampling a fixed number of players.
   const chance=origin.country===t.country?.4+.55*x.reach:.08+.52*x.reach;
   const reachable=roll(w.seed,w.year,t.id,origin.id,'regio')<=chance;
   for(const p of list(w,origin))if(returning45(w,p,t)||(reachable?discovery(w,t,origin,p,x):prior(w,t,p)>0||followed42(w,t,p)))
    found.push({t:origin,p});
  }
  return found;
 }
 function seen(w,t,origin,p){
  if(returning45(w,p,t))return true;
  if(t===origin||p.race29?.offers.some(o=>o.club===t.id)||prior(w,t,p)>0||followed42(w,t,p))return true;
  const x=staff(t);
  return roll(w.seed,w.year,t.id,origin.id,'regio')<=(origin.country===t.country?.4+.55*x.reach:.08+.52*x.reach)&&discovery(w,t,origin,p,x)
 }
 function indication44(w,t,origin,p,years){
  const home=origin===t;
  // A club proposes the role it sees. The player independently estimates
  // his path. Neither pay nor sporting value is copied from the school.
  const report=home?p:modWorldRecruitment.report9(w,t,p);
  const plan=modWorldRecruitment.minutes42(w,t,report,undefined,w.finished||w.day>=164?'next':'now');
  const q=club.proposal(w,t,p,origin,years,plan.role,'academy');
  return {report,plan,q}
 }
 function ask(w,t,origin,p,weekly,years=p.contract||1){
  return assess44(t,origin,p,weekly,years,indication44(w,t,origin,p,years))
 }
 function assess44(t,origin,p,weekly,years,{plan,q}){
  if(!q)return {club:t.id,years,weekly,fee:0,role:plan.role};
  const u=club.persona20(p),home=origin===t;
  weekly??=q.weekly;
  // Only a new proposal may change the signing bonus. An older save has
  // no archived amount. Reassess the player's role and willingness today.
  const bid=p.race29?.offers.find(o=>o.club===t.id&&o.weekly===weekly&&o.years===years);
  const fee=bid?.fee??q.fee;
  const income=club.package42(t,p,{...q,weekly,fee});
  const education=staff(t);
  const exposure=education.path*.55*u.pro;
  const abroad=t.country!==origin.country&&(t.code||league[t.country])!==p.nat;
  const relocation=abroad?u.home*(1.3-u.adapt)*.75:0;
  // Staying in education, waiting and having no job remain genuine
  // alternatives. The score already includes the value of playing time.
  const wait=staff(origin).education*u.patience*(p.age<20?.6:.15);
  const score=income.score+exposure-relocation-wait+.12*u.security;
  const minimum=-.23-.34*u.security+.12*u.ambition;
  return {club:t.id,role:q.role,years,weekly,fee,score,minimum,home,
   ...(q.payOffset49?{payOffset49:q.payOffset49}:{}),
   reason:q.reason,accept:q.willing&&weekly>=q.minimum&&score>=minimum,
   route:plan.share,minutes:plan.minutes,credibility:plan.credibility,indication:q.weekly}
 }
 function blocked(w,t,origin,p,q,delegated=false){
  return admission45(w,t,origin,p,q,delegated,'');
 }
 function admission45(w,t,origin,p,q,delegated,waiting){
  if(!t||!p||!origin||w.custom||w.finished||!active(w,t)||!active(w,origin)||!list(w,origin).includes(p))return 'Deze speler is niet beschikbaar.';
  if(delegated&&t===origin&&schoolChoice49(w,t,p))return 'Je hebt voor deze speler zelf een opleidingskeuze gemaakt.';
  if(t!==origin&&club.linked21(w,t.id,origin.id))return 'Beide clubs zijn bestuurlijk verbonden.';
  if(t!==origin&&!market.windowOpen(w))return 'Een speler uit een andere opleiding kan alleen in een transferperiode tekenen.';
  if(!seen(w,t,origin,p))return 'Dit talent is nog niet door deze club ontdekt.';
  // A first professional offer cannot bypass a player's sporting minimum.
  const reason=q.reason||club.league41(w,t,p,origin).reason||club.europe41(w,t,p,origin).reason;
  if(reason&&reason!==waiting)return reason;
  if(!t.outside42&&modWorldLoans.availablePlaces(w,t)<=0)return 'Alle rugnummers zijn bezet.';
  if(!Number.isInteger(q.years)||q.years<1||q.years>4||!Number.isFinite(q.weekly)||q.weekly<=0||q.weekly>100000||!Number.isSafeInteger(Math.round(q.weekly*1000)))return 'Controleer het weekloon en de looptijd.';
  if(!Number.isSafeInteger(q.fee)||q.fee<0)return 'Controleer het tekengeld.';
  if(modWorldLicence.banned(t,w.year))return 'Transferverbod wegens financiële problemen. Ook een eerste profcontract is nu uitgesloten.';
  if(modWorldCoachFinance.arrears45(w,t))return 'Er staan nog lonen open. Eerst moet de club de achterstand betalen.';
  if(t.watch11?.level>=3)return 'Vanwege de financiële problemen mag de club tijdens het herstelplan geen eerste profcontract aanbieden.';
  if(t.outside42)return modWorldAbroad.canHire42(w,t,q)?'':'De buitenlandse opleider heeft onvoldoende contractruimte.';
  const permit=market.permitBid11(w,t,0,q.fee,q.weekly);
  if(!permit.ok)return permit.reason;
  const budget=modWorldFinance.commitment42(w,t,p,delegated?{...q,delegated}:q);
  if(!budget.ok)return budget.reason||'De club heeft onvoldoende ruimte voor dit contract.';
  // The licence, cash and credit checks above already cover today's fee.
  if(!club.withinOwner21(t,q.fee,q.weekly,w,delegated))return 'Onvoldoende ruimte binnen het mandaat.';
  return '';
 }
 function clearReply31(w,origin,p){
  if(!w.youthReply42)return;
  w.youthReply42=w.youthReply42.filter(([school,id])=>school!==origin.id||id!==p.id);
  if(!w.youthReply42.length)delete w.youthReply42;
 }
 // Run before changing control. An unconfirmed proposal must not become
 // a normal club offer when its former owner's policy ceases to exist.
 // The personal youth mandate expires here. Only a proposal confirmed
 // by the owner or a contract already signed can survive that change.
 // Other suitors retain their decision date, even during a saved pause.
 function handover31(w,t){
  for(const origin of schools42(w))for(const p of (origin.intake14?.players||[]).slice()){
   const race=p.race29;
   const index=race?.offers.findIndex(o=>o.club===t.id&&!o.owner42);
   if(!(index>=0))continue;
   race.offers.splice(index,1);
   if(race.offers.length)continue;
   clearReply31(w,origin,p);
   delete p.race29;
   finishContact45(w,origin,p);
  }
 }
 function conclude(w,origin,p){
  const competition=p.race29;if(!competition||!club.validOffice49(w))return false;
  clearReply31(w,origin,p);
  delete p.interest29;
  const offers=competition.offers,own=offers.some(o=>club.controls42(w,o.club));
  let unconfirmed,declined;
  const requested=offers.flatMap(o=>{
   const t=school42(w,o.club);if(!t)return [];
   if(approval42(w,origin,o)){
    unconfirmed=t;
    tell(w,p.name+' · Het jeugdvoorstel van '+t.name+' is niet bevestigd en is vervallen.',t.id);
    return [];
   }
   const q=ask(w,t,origin,p,o.weekly,o.years);
   const error=talent29.blocked(w,t,origin,p,q,!!o.coach42);
   if(error&&human(w,t))tell(w,p.name+' · contract vervallen. '+error,t.id);
   if(!error&&!q.accept){
    // Remember a declined package only at that desk. A rival that never
    // spoke to the pupil must remain able to act, even on the next day.
    const key=t.id+'/'+q.years,book=p.refusals44??={},old=book[key];
    // Preserve refusals of other roles, so a change back to an earlier
    // role cannot by itself turn the old offer into a new one.
    if(old&&old[2]!==q.role)book[key+'/'+old[2]]=old;
    delete book[key+'/'+q.role];
    book[key]=[q.weekly,q.years,q.role,Math.round(q.minutes||0),q.fee,q.indication];
    // Preserve the first rejection at our desk even after a later signing
    // clears the live offer book. No public terms or other clubs' offers.
    if(club.controls42(w,t)){
     declined??=t;
     const l=club.life20(p,origin,w);
     if(!l.events.some(e=>e[0]===w.year&&e[2]==='Jeugdaanbod afgewezen'&&e[3]===t.id))
      club.log20(w,p,'Jeugdaanbod afgewezen',t.id);
    }
   }
   return !error&&q.accept?[q]:[];
  }).sort((a,b)=>b.score-a.score||roll(w.seed,w.year,p.id,a.club,'keuze')-roll(w.seed,w.year,p.id,b.club,'keuze'));
  delete p.race29;
  if(!requested.length){
   if(!unconfirmed||offers.length>1)p.declined29=w.day;
   if(declined)tell(w,p.name+' tekent niet. Het aanbod of het sportieve perspectief voldeed niet.',declined.id);
   finishContact45(w,origin,p);
   return false;
  }
  const best=requested[0],t=school42(w,best.club),school=origin===t;
  if(!list(w,origin).includes(p))return false;
  p.school29??=[origin.id,w.year,overall(p)];
  if(t.outside42){
   if(!modWorldAbroad.signYouth42(w,t,p,best,origin))return false;
  }else{
   // Overseas intake is a filtered view of a single, persistent registry.
   const g=origin.outside42?origin.roster:origin.intake14.players;
   if(!g.includes(p))return false;
   g.splice(g.indexOf(p),1);delete p.young42;
   p.school29[4]=t.id;p.school29[6]=overall(p);
   market.cashDay44(w,t,best.fee);
   modWorldFinance.splitPastWages(w,null,0,t,best.weekly);
   t.cash=round(t.cash-best.fee);modWorldFinance.flow(t,'fees',best.fee);modWorldFinance.flow(t,'academyFee29',best.fee);
   club.life20(p,t,w);
   // The trainer responsible for this squad and the person who approved
   // these terms need not coincide. Use only the winning, rechecked offer.
   const signed=offers.find(o=>o.club===best.club);
   const by=signed.coach42&&signed.coach42===t.boss20?.id?t.boss20.name:
    signed.owner42&&signed.byOwner49?'Eigenaar':undefined;
   club.sign17(p,t,w,{...best,options20:{}},by);
   t.roster.push(p);
   club.log20(w,p,'Jeugdcontract',t.id,p.week17,club.roles17[best.role]);
  }
  if(origin.intake14?.plans49)delete origin.intake14.plans49[p.id];
  delete p.contact45;delete p.declined29;delete p.refusals44;p.school29[3]=w.year;w.youth++;
  if(school)stat(t,'promoted');
  else{stat(t,'other');stat(origin,'lost')}
  modWorldRecruitment.invalidate14(t);
  if(t.pending22)modWorldCompetitions.enrol22(w,t);
  if(watched(w,t)||watched(w,origin)||own)tell(w,p.name+' tekent bij '+t.name+(human(w,t)?' voor '+market.cash(best.weekly)+' per week.':'.')+(school?' Vanuit de eigen opleiding.':' Opgeleid door '+origin.name+'.'),watched(w,t)?t.id:watched(w,origin)?origin.id:offers.find(o=>club.controls42(w,o.club)).club);
  if(offers.length>1)stat(t,'contested');
  return true;
 }
 function offer(w,t,origin,p,weekly,years,ai=false){
  if(!p||!origin||!t||(ai?!authorized42(w,t,origin):!human(w,t)))return 'Geen bevoegdheid voor dit aanbod.';
  if(!Number.isFinite(weekly)||weekly<=0||weekly>100000)return 'Controleer het weekloon.';
  const delegated=ai&&human(w,t);
  const q=ask(w,t,origin,p,round(weekly),years),reason=blocked(w,t,origin,p,q,delegated);
  if(reason)return reason;
  const old=p.race29?.offers.find(o=>o.club===t.id);
  if(delegated&&old&&!old.coach42)return 'De eigenaar heeft dit voorstel in behandeling.';
  if(old&&old.weekly===q.weekly&&old.years===years&&!(human(w,t)&&!ai&&!old.owner42))return 'Dit voorstel ligt al bij de speler.';
  const open=market.windowOpen(w);
  const end=w.day<=26?26:end16(w);
  const u=club.persona20(p),home=ask(w,origin,origin,p);
  // A convincing first offer can close a deal before another team reacts.
  const haste=(1-u.patience)*(.15+.45*u.risk)*(1+Math.tanh((q.score-home.score)/3));
  const quick=q.accept&&roll(w.seed,w.year,p.id,t.id,'direct')<haste;
  const decision=!open||quick?w.day:Math.min(end,w.day+2+Math.round(u.patience*3),w.day<=16?16:Infinity);
  const race=p.race29??={due:decision,offers:[]};
  race.due=Math.min(race.due,decision);
  const item={club:t.id,weekly:q.weekly,years:q.years,fee:q.fee};
  if(delegated)item.coach42=t.boss20.id;
  else if(!ai){
   item.owner42=true;
   // owner42 also covers an employed human coach. The owner can sell
   // before the pupil decides. Keep the role with the approved terms.
   if(w.owner21?.active===t.id)item.byOwner49=true;
  }
  if(old){
   // A revision after a change of control is a new decision.
   delete old.coach42;delete old.owner42;delete old.byOwner49;
   Object.assign(old,item);
  }else race.offers.push(item);
  const index=pendingSchool44.get(club.world42(w));
  if(index)index44(index,origin,p,old||item);
  if(origin!==t&&!old&&race.due>w.day){
   const openTalk=.08+.46*u.loyal+.18*u.pro+.10*u.security+.12*Math.tanh((home.score-q.score)/2);
   const draw=roll(w.seed,w.year,p.id,t.id,'vertrouwen');
   const contact=draw<openTalk&&home.score>=home.minimum-.7;
   const news=contact||draw<openTalk+.25*staff(origin).reach;
   if(news){
    item.notice=contact?2:1;
    const when=modWorldCareer.dateLabel(w,race.due);
    const line=contact?'“Ik heb een aanbod van '+t.name+' voor '+market.cash(q.weekly)+' per week. Ik wil best blijven. Wat kunnen jullie me bieden?”':t.name+' heeft een profcontract aangeboden.';
    if(watched(w,origin)){
     const already=race.offers.some(o=>o.club===origin.id);
     tell(w,p.name+' · '+line+' '+(already?'Je voorstel ligt er al. ':'')+'Besluit op '+when+'. Bekijk Scouting › Jeugd.',origin.id);
     w.news[0].youth29=p.id;
    }
   }
  }
  if(!ai&&invitations44(race).includes(t.id)){
   recipients44(race,invitations44(race).filter(id=>id!==t.id&&human(w,id)));
  }
  if(!ai&&race.due<=w.day){
   invite42(w,origin,p);
   if(!pending42(w,origin,p)&&(!race.invited42||!w.youthReply42?.some(([,id])=>id===p.id)))finishReplies42(w,origin,p);
  }
  return '';
 }
 function wanted(w,t,origin,p,depth,need){
  const own=origin===t;
  const report=own?p:modWorldRecruitment.report9(w,t,p);
  const r=overall(report),grade=own?club.potential12(w,t,p).estimate:report.potential;
  const impact=modWorldRecruitment.impact42(w,t,report,w.finished||w.day>=164?'next':'now');
  const minutes=impact.share;
  const bench=need.players.map(overall).sort((a,b)=>b-a)[5]??need.q;
  const risk=Math.max(0,5-depth.available);
  const growth=Math.max(0,grade-r);
  const guidance=staff(t).education;
  const runway=minutes+(1-minutes)*guidance*depth.plan.youth;
  const upside=growth*(.12+.46*depth.plan.youth)*runway;
  const utility=.24*(report[need.attr]-r)+Number(!need.players.some(x=>x.profile===report.profile))*.75;
  const demand=Math.tanh(depth.pressure*.55)*(2+depth.plan.insight)+2*risk+depth.loss*.6;
  const cost=Math.log1p(modCorePlayers.scale11(r)/Math.max(.001,depth.wageRoom));
  const improvement=impact.gain+.4*impact.bench+impact.successor*depth.plan.insight;
  const timing=own&&p.age>=19?guidance*depth.plan.youth*growth*.25:0;
  return .49*(r-bench)+.36*improvement+upside+timing+utility+demand+minutes-
   .75*(1+depth.plan.finance)*cost-Math.max(0,-depth.pressure)*(.75+depth.plan.finance)
   +(roll(w.seed,w.year,p.id,t.id,'inschatting')-.5)*(1-depth.plan.insight)*3;
 }
 function previous44(p,clubId,q){
  const key=clubId+'/'+q.years,last=p.refusals44?.[key];
  return last&&last[2]===q.role?last:p.refusals44?.[key+'/'+q.role];
 }
 // A negotiating desk compares the guarantee over the whole term with
 // the agent's public asking wage. It never uses the pupil's verdict.
 // Look for a new job, a further quarter of an hour on the field, first
 // meeting the request or a gain worth a week's pay over the contract.
 // Smaller changes can accumulate since the last actual refusal.
 function reconsider44(old,q){
  if(!old||q.years!==old[1]||q.role!==old[2])return true;
  const minutes=Math.round(q.minutes||0);
  if(old[4]==null)return q.weekly!==old[0]||minutes!==old[3];
  if(minutes>=old[3]+15)return true;
  // Compare both packages at today's proposed start date. A summer
  // pre-contract, unlike an immediate first job, has all weeks left.
  const weeks=club.payWeeks49(q),prior=weeks*old[0]+old[4],offered=weeks*q.weekly+q.fee;
  if(old[5]>0&&q.indication>0){
   if(old[0]<old[5]&&q.weekly>=q.indication&&offered>=prior-1e-8)return true;
   return offered/q.indication-prior/old[5]>=1-1e-8;
  }
  return offered-prior>=old[0]-1e-8;
 }
 function approach42(w,t,origin,p,d,fit=talent29.wanted(w,t,origin,p,d,modWorldRecruitment.recruitmentNeed(t,d))){
  const years=clamp(Math.round(1.7+d.plan.youth+d.plan.risk+d.plan.insight*.5),1,4);
  // A shorter commitment can fit a later payment date. A longer one
  // can offer security. Do not retry the same declined terms.
  const order=[1,2,3,4].sort((a,b)=>Math.abs(a-years)-Math.abs(b-years));
  let best;
  for(const term of order){
   const proposal=term44(w,t,origin,p,d,term);
   if(!proposal)continue;
   const q=proposal.q;
   if(!reconsider44(previous44(p,t.id,q),q))continue;
   // The pupil can sign immediately. The club does not know the
   // player's private decision or a rival's offer before sending its own.
   const timing=t.outside42?null:modWorldFinance.payPressure44(w,t,p,{...q,academy44:true});
   const score=fit-(timing?.penalty??0);
   if(score>0&&(!best||score>best.score))best={...proposal,score,timing};
   if(!timing)break;
  }
  return best;
 }
 function term44(w,t,origin,p,d,years){
  const plan=d.plan,race=p.race29;
  const ours=race?.offers.find(o=>o.club===t.id);
  const informed=origin===t?race?.offers.filter(o=>o.notice===2)||[]:[];
  const shared=Math.max(0,...informed.map(o=>o.weekly));
  const quote=indication44(w,t,origin,p,years),terms=quote.q;
  if(!terms)return;
  // Price this job independently. Matching every personal quote by the
  // same factor would silently cancel a player's concessions for minutes,
  // coaching or familiar surroundings when comparing two actual offers.
  const r=overall(quote.report),role=terms.role,band=Math.round(r/5);
  const base=w.labour11?.[r]||modCorePlayers.scale11(r);
  const peers=w.labour42?.jobs?.[band+'/'+Math.floor(role/2)]||0;
  const nearby=t.roster.filter(x=>!x.young42&&x.week17>0&&!x.loan&&Math.abs(overall(x)-r)<=4&&Math.abs((x.mood17?.role??3)-role)<=1);
  const local=nearby.reduce((sum,x)=>sum+Math.log(wage(x)/club.base17(x)),0)/(nearby.length+1);
  const rate=base*Math.exp(.024*(role-4)+.3*Math.tanh(peers)+.21*Math.tanh(local)+
   .07*plan.ambition-.1*plan.finance*plan.insight+.04*plan.risk);
  // The agent names a price. The club weighs it against its own pay scale
  // and a rival's wage only when the player chose to share that figure.
  const offer=terms.weekly*Math.exp((.25+.35*plan.insight)*Math.tanh(Math.log(rate/terms.weekly)));
  const weekly=modCorePlayers.weeklyOffer49(Math.max(shared*(.75+.3*plan.risk),offer));
  if(ours&&ours.weekly>=weekly)return;
  const q=assess44(t,origin,p,weekly,years,quote);
  if(!talent29.blocked(w,t,origin,p,q,human(w,t)))return {t,origin,p,q};
 }
 // An agent can contact a known club. Gather responses against the same
 // outstanding offers before any club hears about another response.
 function depth42(w,t){
  const d=modWorldRecruitment.view14(w,t);
  return t.outside42?{...d,wageRoom:modWorldAbroad.room42(w,t)/52}:d;
 }
 function invite42(w,origin,p){
  const race=p.race29;
  if(!race||race.contacted42||!market.windowOpen(w))return;
  race.contacted42=true;
  const u=club.persona20(p),replies=[];
  const invited=[];
  const canvass=u.ambition+u.money+u.risk>u.loyal+u.security;
  for(const t of schools42(w)){
   if(!active(w,t)||!human(w,t)&&!modWorldRecruitment.mandate14(w,t)||race.offers.some(o=>o.club===t.id))continue;
   if(t!==origin&&(!canvass||!seen(w,t,origin,p)||!modWorldRecruitment.attention14(w,t,'jeugd')))continue;
   if(t===origin&&!race.offers.some(o=>o.notice)&&!canvass)continue;
   const d=depth42(w,t);
   const fit=talent29.wanted(w,t,origin,p,d,modWorldRecruitment.recruitmentNeed(t,d));
   if(!(fit>0))continue;
   if(human(w,t)&&!authorized42(w,t,origin)){
    // Staff may lack a mandate to act independently. A manager can still
    // make a legal offer and is free to choose a different term or wage.
    if(!blocked(w,t,origin,p,ask(w,t,origin,p,.001,1)))invited.push(t.id);
    continue;
   }
   const reply=talent29.approach42(w,t,origin,p,d,fit);if(reply)replies.push(reply);
  }
  for(const {t,q} of replies)talent29.offer(w,t,origin,p,q.weekly,q.years,true);
  if(!invited.length)return;
  // A reply may have brought the deadline forward. Do not expose the
  // other bids or grant a free extra day to a manager who was contacted.
  recipients44(race,invited);
  const today=race.due===w.day;
  if(today)(w.youthReply42??=[]).push([origin.id,p.id]);
  else if(invited.length===1&&invited[0]===origin.id&&race.offers.some(o=>o.notice))return;
  const when=today?'Reageer nu. Bij doorgaan beslist hij meteen.':'Besluit op '+modWorldCareer.dateLabel(w,race.due)+'.';
  const names=invitations44(race).map(id=>w.teams[id].name).join(' en ');
  tell(w,p.name+' · De zaakwaarnemer vraagt om een voorstel van '+names+'. '+when+' Bekijk Scouting › Jeugd.',invited.length===1?invited[0]:null);
  w.news[0].youth29=p.id;
 }
 function finishReplies42(w,origin,player){
  if(player)talent29.conclude(w,origin,player);
  else{
   const due=w.youthReply42||[];
   delete w.youthReply42;
   for(const [school,id] of due){
    const t=school42(w,school),p=t?.intake14?.players.find(x=>x.id===id);
    if(p?.race29?.due===w.day)talent29.conclude(w,t,p);
   }
  }
 }
 // The agent need not wait for a competing formal offer. In the last
 // window a pupil weighing an exit can sound out clubs that already
 // know him. The timing is personal, independent of the order of desks.
 function enquiry44(w,p,origin){
  if(p.race29||!market.windowOpen(w))return false;
  if(p.contact45?.after&&p.contact45.year===w.year&&w.day===0)return true;
  const declined=p.declined29===w.day-1;
  if(!declined){
   if(w.day<164)return false;
   const day=164+Math.floor(roll(w.seed,w.year,p.id,'kennismaking')*(end16(w)-164));
   if(w.day!==day)return false;
  }
  const u=club.persona20(p),home=staff(origin).path;
  const drive=u.fight+u.ambition+u.pro+(p.age-18)*.5+Number(declined);
  const wait=u.loyal+u.patience+home;
  return roll(w.seed,w.year,w.day,p.id,'benadering')<1/(1+Math.exp(wait-drive));
 }
 function review(w){
  if(w.custom||w.finished||w.review29?.[0]===w.year&&w.review29[1]===w.day)return;
  w.review29=[w.year,w.day];
  const sources=candidates(w),open=market.windowOpen(w),pending=new Set(),prepared=[],calls=[];
  for(const t of sources){
   // The opening morning is the first ordinary chance to submit a bid.
   // An offer made then keeps its usual deadline and right of reply.
   if(w.day>0&&w.day<=26)for(const p of list(w,t).filter(p=>p.contact45?.after))finishContact45(w,t,p);
   const group=list(w,t);schoolDay(w,t,group);
   for(const p of group){
    for(const o of p.race29?.offers||[])pending.add(o.club);
    if(open&&talent29.enquiry44(w,p,t))calls.push({p,t});
   }
  }
  modWorldRecruitment.withViews14(w,()=>{
   for(const t of schools42(w)){
    if(!active(w,t))continue;
    const contacts=calls.filter(({p,t:origin})=>p.contact45?.after?returning45(w,p,t):origin!==t&&seen(w,t,origin,p));
    if(human(w,t)&&contacts.length){
     // The owner retains control of outside applications, including
     // when an employed coach has a mandate for the home school.
     for(const {p,t:origin} of contacts){
      if(returning45(w,p,t))continue;
      const d=depth42(w,t);
      if(talent29.wanted(w,t,origin,p,d,modWorldRecruitment.recruitmentNeed(t,d))<=0||
         blocked(w,t,origin,p,ask(w,t,origin,p)))continue;
      tell(w,p.name+' · De zaakwaarnemer vraagt of '+t.name+' een eerste profcontract wil aanbieden. Bekijk Scouting › Jeugd.',t.id);
      w.news[0].youth29=p.id;
     }
    }
    if(!authorized42(w,t,t))continue;
    const group=list(w,t),rival=group.some(p=>p.race29?.offers.some(o=>o.notice));
    const owner=t.id===w.owner21?.active;
    const reviewDue=w.day===end16(w)-1&&group.length;
    if(!rival&&!reviewDue&&!contacts.length&&(pending.has(t.id)||!modWorldRecruitment.attention14(w,t,'jeugd')&&!owner))continue;
    const d=depth42(w,t),plan=d.plan;
    const look=open&&roll(w.seed,w.year,w.day,t.id,'verkennen')<(.08+.45*plan.youth+.13*plan.insight+.16*Math.tanh(d.pressure))&&
     (t.cash>0||!t.outside42&&modWorldFinance.bridgeRoom44(w,t)>0);
    const pool=group.map(p=>({p,t}));if(!owner)pool.push(...(look?prospects(w,t,sources):contacts.filter(item=>item.t!==t)));
    const need=modWorldRecruitment.recruitmentNeed(t,d);
    let best=null,high=0;const considered=[];
    for(const {t:origin,p} of pool){
     const ours=p.race29?.offers.find(o=>o.club===t.id);
     const threat=origin===t&&p.race29?.offers.some(o=>o.notice);
     if((pending.has(t.id)||ours)&&!threat&&!reviewDue)continue;
     if(p.injuredUntil>w.day&&d.available<5)continue;
     const score=talent29.wanted(w,t,origin,p,d,need);
     if(origin!==t&&score>0&&!p.race29&&!p.interest29&&roll(w.seed,w.year,t.id,p.id,'signaal')<staff(origin).reach*.8)considered.push({origin,p});
     if(score>high){
      const ready=talent29.approach42(w,t,origin,p,d,score);
      if(!ready&&w.day>=164)contact45(w,t,origin,p,true);
      if(ready&&ready.score>high){best=ready;high=ready.score}
     }
    }
    for(const {origin,p} of considered)if(p!==best?.p){
     p.interest29=[t.id,w.day];
     if(watched(w,origin)){
      market.note(w,t.name+' volgt '+p.name+' uit je opleiding. Er ligt nog geen voorstel.');
      w.news[0].youth29=p.id;
     }
    }
    const before=t.roster.length;
    if(best)prepared.push(best);
    const target=considered.find(o=>o.p!==best?.p&&!prior(w,t,o.p));
    if(target)aiObserve(w,t,{p:target.p,seller:target.origin,fee:0,reserve:best?.q.fee||0},plan);
    if(owner){
     const action=best?'Ik heb '+best.p.name+' een profcontract aangeboden.':group.length?'Ik zie nu geen passend jeugdcontract.':'Er is geen kandidaat uit de eigen opleiding beschikbaar.';
     if(t.reviews14?.[0]?.action!==action||t.reviews14[0].year!==w.year||t.reviews14[0].coach!==t.boss20?.name){
      (t.reviews14??=[]).unshift({year:w.year,day:w.day,coach:t.boss20?.name||t.name,available:d.available,target:d.target,n:before,action});
      t.reviews14.length=Math.min(5,t.reviews14.length)
     }
    }
   }
  });
  for(const {t,origin,p,q} of prepared)talent29.offer(w,t,origin,p,q.weekly,q.years,true);
  const races=[];
  for(const t of sources)for(const p of list(w,t))if(p.race29){
   invite42(w,t,p);
   races.push({t,p});
  }
  // An earlier decision can consume a place or money. The following
  // candidate rechecks the budget and expected minutes at signature.
  races.sort((a,b)=>a.p.race29.due-b.p.race29.due||a.p.id.localeCompare(b.p.id));
  w.youthReply42?.sort((a,b)=>a[1].localeCompare(b[1]));
  for(const {t,p} of races){
   if(pending42(w,t,p)||w.youthReply42?.some(([school,id])=>school===t.id&&id===p.id))continue;
   if(p.race29.due<=w.day)talent29.conclude(w,t,p);
   else if(p.race29.due===w.day+1&&human(w,t)&&p.race29.offers.some(o=>o.notice)&&!p.race29.offers.some(o=>o.club===t.id))
    tell(w,'Laatste kans om '+p.name+' een eigen voorstel te doen. Bekijk Scouting › Jeugd.',t.id);
  }
 }
 // An assistant changes the lead time of a new report. A visit already
 // under way keeps its agreed route, return day and fee.
 function route49(t,scope,target,assisted){
  const x=staff(t),home=scope===t.country;
  const travel=target?1:!scope?3:home?1.35:2.2;
  const pace=1.28-.74*x.reach-(assisted?.16:0);
  const days=Math.max(2,Math.round((target?6:home?7:scope?10:15)*pace));
  const price=round(travel*(.18+.035*x.sc+.015*days)*(x.sc?1:1.55));
  return {price,days}
 }
 // The same euros cannot pay a scout and a due invoice. A compulsory
 // purchase may still be a loan today. Its later part is not due twice.
 function tripDue49(w,t){
  if(t.outside42||w.custom)return club.due20(w,t);
  const loans=modWorldLoans;
  let due=modWorldFinance.dueNow42(w,t)+(t.salaryDue22||0)+(t.playerDue11||0);
  if(w.day>=loans.optionDay14(w))for(const p of t.roster)if(p.loan?.must28)
   due+=loans.due42(p.loan)-(p.loan.purchase42?.later||0);
  return due
 }
 // Check the dates of outstanding agreements against the calendar, not
 // against today's balance. Neither a forecast nor a reserve is a debit.
 function tripRisk49(w,t,price,plan){
  if(!plan.reserved)return;
  const F=modWorldFinance,L=modWorldLoans,H=modWorldCoachFinance,dates=new Set();
  const slot=(year,day)=>year+'/'+day;
  const next=day=>dates.add(slot(w.year+1,day));
  for(const x of w.globe20?.bills||[])if(x.to===t.id&&F.billDue29(w,x)&&
    (x.year>w.year||x.year===w.year&&(x.day??1)>w.day))dates.add(slot(x.year,x.day??1));
  for(const p of t.roster)if(p.loan?.must28){
   const later=p.loan.purchase42?.later||0;
   if(L.due42(p.loan)>later&&L.optionDay14(w)>w.day)dates.add(slot(w.year,L.optionDay14(w)));
   if(later)next(1);
  }
  if(H.forthcoming49(w,t)?.sign)next(0);
  const exit=H.changeDue49(w,t)>0;
  if(!dates.size&&!exit)return;
  const drawing=plan.free<price;
  let worst;
  for(const {year,events} of F.paymentCalendar43(w,t,null,{},plan))for(const e of events){
   if(e.kind==='pay')continue;
   if(e.kind==='close'){
    if(year!==w.year||!exit)continue;
   }else if(!dates.delete(slot(year,e.day)))continue;
   const peak=Math.max(0,F.round9(price-e.cash));
   if(peak&&(!worst||peak>worst.peak))worst={year,day:e.day,peak,extra:Math.min(price,peak)};
  }
  if(worst||drawing)return {drawing,unknown:!!dates.size,...worst};
 }
 function quote(w,t,scope,target=false){
  const {price,days}=route49(t,scope,target,club.careerSupport21(w,t).scout);
  const reason=!active(w,t)?'Deze club is niet actief.':w.finished||w.day>=end16(w)?'Het seizoen is afgelopen.':w.day+days>end16(w)?'Onvoldoende tijd voor de seizoenswissel.':
   t.cash<price?'Er is onvoldoende geld beschikbaar.':modWorldLicence.permit11(w,t,'project',price,0).reason||
   (t.cash-price<tripDue49(w,t)-1e-8?'Dit geld is gereserveerd voor een betaling die nu opeisbaar is.':'');
  const result={price,days,due:w.day+days,reason};
  if(!reason&&!t.outside42&&!w.custom){
   const f=modWorldFinance,pay=f.shortTerm42(w,t),plan=f.commitment42(w,t);
   // One journey, paid now. Today's invoices, next pay run and the
   // season estimate are alternative horizons, never additive reserves.
   result.afterPay43=round(t.cash-price-f.dueNow42(w,t)-pay.total+f.payCoverage42(w,t,pay));
   result.afterClose43=round(plan.rows[0].cash-price);
   result.payday44=f.payPressure44(w,t,null,{fee:price});
   const late=tripRisk49(w,t,price,plan);
   if(late)result.later49=late;
  }
  return result
 }
 function pay(t,price){
  t.cash=round(t.cash-price);
  if(t.outside42){t.scoutCost42=round((t.scoutCost42||0)+price);return}
  modWorldFinance.flow(t,'projects',price);modWorldFinance.flow(t,'missions29',price);
 }
 function studies42(t){
  return [...t.studies42||[],...t.mission29?[t.mission29]:[]];
 }
 // A successor may choose the same assignment independently. A trip
 // that was paid for must then disappear from the unpaid planning list.
 function depart49(t,id,rival){
  if(!Array.isArray(t.waitScout49)||!id&&!rival)return;
  t.waitScout49=t.waitScout49.filter(x=>x&&(id?x.id!==id:x.rival!==rival));
  if(!t.waitScout49.length)delete t.waitScout49;
 }
 function aiObserve(w,t,choice,plan){
  const current=studies42(t);
  for(const order of t.scouts42||[])if(!order.done)current.push([order.target20]);
  if(current.length>=capacity42(t)||human(w,t)||w.finished||!choice||w.day+2>end16(w)||current.some(x=>x[0]===choice.p.id))return;
  const p=choice.p;
  if(prior(w,t,p)>=52||t.cash<=0||roll(w.seed,w.year,w.day,t.id,'studie')>
    (.04+.24*plan.insight+.12*plan.finance+.23*plan.youth*Number(p.age<23)))return;
  const q=quote(w,t,choice.seller?.country,true);
  const room=t.cash-q.price-(choice.reserve||0)-(choice.fee||0)-(choice.deal?.fee||0)-tripDue49(w,t);
  if(q.reason||room < -1e-8)return;
  if(!t.outside42){
   // A negative prospect can deter another discretionary trip. Some
   // clubs accept the exposure for a useful lead. No income is booked.
   const risk=plan.risk??t.board20?.risk??.5;
   const extra=Math.max(q.payday44?.extra??0,q.later49?.extra??0);
   const reserve=Math.max(0,-q.afterPay43,-q.afterClose43,q.payday44?.peak??0,q.later49?.peak??0)*(1-risk)*(1+plan.finance);
   if(extra*(1+plan.finance)>q.price*(risk+plan.insight))return;
   if(room<reserve-1e-8)return;
  }
  pay(t,q.price);depart49(t,p.id);
  if(t.mission29)(t.studies42??=[]).push(t.mission29);
  t.mission29=[p.id,q.due,choice.seller?.id||'free',w.day,q.price,choice.seller?.country||''];
 }
 function reviewAI(w,t){
  if(!club.validOffice49(w))return;
  if(human(w,t)){
   if(t.mission29)takeScouts42(w,t);
   return;
  }
  // An inherited search retains its country, filters, payment and return
  // date. Evaluate it from the club's perspective, never the former coach's.
  let desk;
  const office=()=>desk??={...w,club:t.id,unemployed20:{},offers:[],watchlist:[],reports15:t.scoutReports42??=[]};
  if(t.scouts42?.some(o=>o.due<=w.day)){
   for(const o of t.scouts42)if(o.due<=w.day)finishOrder42(office(),o,true);
   t.scouts42=t.scouts42.filter(o=>!o.done);
   if(!t.scouts42.length)delete t.scouts42;
  }
  if(!t.mission29)return;
  const todo=[];
  for(const m of studies42(t)){
   if(m[1]>w.day){todo.push(m);continue}
   if(!active(w,t))continue;
   if(t.outside42){
    if(!t.roster.some(p=>p.id===m[0]))(t.eyes29??={})[m[0]]=[w.year,w.day,m[2]];
    continue;
   }
   // The paying club retains the report for the next authorised desk,
   // even when a computer coach commissioned and received the work.
   const [target20,due,source,sent29,price29,country]=m;
   finishOrder42(office(),{target20,due,club29:t.id,sent29,price29,country:country??w.teams[source]?.country??''},true);
  }
  t.studies42=todo;t.mission29=todo.pop();
  if(!t.mission29){delete t.mission29;delete t.studies42}
 }
 function information49(w,year,weight){
  if(!Number.isInteger(year)||year>w.year)return 0;
  return Math.max(0,weight-18*(w.year-year));
 }
 function prior(w,t,p){
  if(!club.validOffice49(w))return 0;
  const insight=t?.eyes29?.[p.id];
  return !insight?0:information49(w,insight[0],insight[3]??52)
 }
 function sourceOf(w,id){
  for(const t of schools42(w)){
   const p=t.roster.find(p=>p.id===id&&!p.young42);
   if(p)return {p,t}
  }
  return {p:w.free.find(p=>p.id===id),t:null}
 }
 function assignmentTarget42(w,t,id){
  const z=sourceOf(w,id);
  if(z.p)return z;
  const youth=locate(w,id);
  return youth.p&&seen(w,t,youth.t,youth.p)?youth:{};
 }
 function longWatch(w,t,p,source){
  const q=grades(w,t,p);
  const owner=source?.id??(w.free.includes(p)?'free':null);
  return {id:p.id,owner,year:w.year,day:w.day,mins:p.life20?.min||0,rating:q.r,price:value(q.g)}
 }
 function tracking(w,p){
  const first=w.watchlist?.find(x=>x.id===p.id);
  if(!Number.isInteger(first?.day))return {gain:0,days:0};
  const days=Math.max(0,(w.year-first.year)*172+w.day-first.day);
  const minutes=Math.max(0,(p.life20?.min||0)-first.mins);
  return {first,days,minutes,gain:Math.round(11*(1-Math.exp(-days/49))+13*(1-Math.exp(-minutes/366)))}
 }
 function grades(w,t,p){
  const g=modWorldRecruitment.report9(w,t,p);
  g.rating=overall(g);
  return {n:g.confidence,g,r:g.rating,talent:g.potential}
 }
 function fit(t,p,obs,goal,policy,q,free=false,today=t.lastDay){
  const {g,r,talent}=obs,focus=policy.attr||goal.attr;
  // Only the two reported qualities may affect a scout's ranking. More
  // detail about private preferences becomes available through negotiation.
  const character=obs.n>=48?club.character20(p,today):'',room=q.share42;
  const lifestyle=1.6*character.includes('Professioneel')+Number(character.includes('Competitief'))-
    .8*character.includes('Wil spelen')*(1-room);
  const expense=(q.weekly*52+q.fee+(free?0:q.price??value(g)))/Math.max(1,t.cash);
  const upside=Math.max(0,talent-r)*(.5+room*.5);
  const immediate=(r-goal.q)*.73+(g[focus]-goal.q)*.57+room*3;
  const future=upside*.88+(talent-goal.q)*.62+g[focus]*.25-Math.max(0,p.age-21)*2;
  const aim=policy.aim29==='later'?future:policy.aim29==='now'?immediate:immediate*.71+future*.29;
  return aim+lifestyle-(q.willing?0:16)-Math.log1p(expense)*8-(1-g.fit/100)*room
 }
 function searchKey49(s){
  // Compare names without changing their spelling in the archive.
  // Lowercase ẞ first. Unicode decomposition does not turn ß into ss.
  return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/ß/g,'ss');
 }
 // Both desks show the work country for an external employer. Search
 // that label as well as the club name. A former employer contributes
 // geography only and never grants current contract rights.
 function playerSearch49(w,p,source,text){
  const last=!source&&p.prior20?.club;
  const club=source||(last&&school42(w,last));
  const former=last&&!club&&(w.defunct22?.[last]||modDataClubs.clubs.find(c=>c.id===last)||modDataClubs.former.find(c=>c.id===last));
  const key=searchKey49([p.name,club?.name||former?.name,club?.country||former?.country,modDataNations.byCode[p.nat]?.n].join(' '));
  return searchKey49(text).split(/\s+/).every(word=>key.includes(word));
 }
 function inspect(w,t,source,p,a={},goal=modWorldRecruitment.recruitmentNeed(t)){
  // Match the transfer desk. Geography may refer to a free player's last
  // employer, but its division and contract rights no longer belong to him.
  const country=source?.country??school42(w,p.prior20?.club)?.country;
  if(source===t||a.text&&!playerSearch49(w,p,source,a.text)||
    (a.status==='Verhuurd'?!p.loan:p.loan)||a.status==='Laatste contractjaar'&&(!source||p.contract!==1)||
    a.status==='Onder contract'&&!source||a.age&&p.age>+a.age||a.minage&&p.age<+a.minage||
    a.contract&&source&&p.contract>+a.contract||a.nat&&a.nat!==p.nat||a.country&&country!==a.country||a.div&&source?.division!==+a.div||
    a.region==='local'&&country!==t.country||a.region==='away'&&(!country||country===t.country))return;
  // Insolvency can end the current employment without cancelling a
  // signed future job. Keep the player searchable by name but never
  // present him as a free agent or estimate a new negotiation.
  const signed=market.agreement14(w,p),locked=p.loan||signed;
  if(a.status==='Vrij'&&(source||locked)||signed&&(a.interest||a.status==='Transferlijst'||a.status==='Huur')||
    a.status==='Transferlijst'&&(!source||!(source.outside42?modWorldAbroad.quote42(w,source,p,t).listed:modWorldPrices.position(w,source,p).listed))||
    a.status==='Huur'&&(!source||(source.outside42?modWorldAbroad.quote42(w,source,p,t,true).reason:!modWorldLoans.loanTerms(w,source.id,p.id,1,false))))return;
  const obs=grades(w,t,p),{r,n,g,talent}=obs;
  if(a.profile&&g.profile!==a.profile||a.value&&value(g)*1000>+a.value||a.rating&&r<+a.rating||a.maxrating&&r>+a.maxrating||a.potential&&talent<+a.potential||
    a.attr&&g[a.attr]<(+a.min||60)||attr.some(k=>a['min_'+k]&&g[k]<+a['min_'+k]))return;
  if(a.trait&&(n<48||!club.character20(p,w.day).includes(a.trait)))return;
  const path=modWorldRecruitment.minutes42(w,t,g),role=path.role;
  const terms=club.contractQuote(g,3);
  if(a.role&&role!==+a.role||a.wage&&(locked||Math.round(terms.weekly*1000)>+a.wage))return;
  const worth=value(g),price=source?modWorldPrices.publicAsk42(w,source,p)??worth:0;
  if(a.price&&(locked||price*1000>+a.price))return;
  if(a.budget){
   if(locked||!market.permitBid11(w,t,price,terms.fee,terms.weekly).ok||
    !club.withinOwner21(t,price,terms.weekly,w))return;
  }
  if(a.place49){
   // Compare the same player estimate to the current five and the two
   // substitute places. A marginal gain deep in the reserve list does
   // not by itself imply an improvement to the matchday bench.
   const m=modWorldRecruitment.impact42(w,t,g);
   const place=m.rank<5?'start':m.rank<7&&m.bench>0?'bench':'depth';
   if(a.place49!==place)return;
  }
  // A scout can estimate interest, never read an unsigned player's
  // private minimum or know how the player will respond.
  const available=!source||p.mood17?.request==='Transfer'||p.available20===w.year;
  const share42=path.share,visibility=modWorldRecruitment.signal42(w,p,source);
  const step=(t.rep20?.sport??goal.q)-visibility;
  const interest=share42<.14&&p.age>22||step<-12&&!available?'Laag':available||share42>.65&&step>0?'Hoog':'Open';
  const q={weekly:terms.weekly,fee:terms.fee,price,share42,willing:interest!=='Laag'};
  if(a.interest&&a.interest!==interest)return;
  return {club:source,p,...obs,interest:signed?null:interest,role,weekly:locked?null:q.weekly,worth,price:locked?null:price,score:fit(t,p,obs,goal,a,q,!source,w.day)}
 }
 function filter(w,t,a={},order=null){
  if(!club.validOffice49(w))return [];
  const out=[],goal=modWorldRecruitment.recruitmentNeed(t),x=staff(t);
  const search=()=>modWorldRecruitment.withViews14(w,()=>{
   for(const s of [...schools42(w),null]){
    if(s===t||s&&s.insolvent22)continue;
    for(const p of s?s.roster:w.free){
     if(p.young42)continue;
     if(order){
      const familiarity=(!s||s.country===t.country?.29:.04)+(order.country?.12:0);
      if(roll(w.seed,w.year,order.sent29,t.id,p.id,'zoeken')>=familiarity+x.reach*.89)continue;
     }
     const v=inspect(w,t,s,p,a,goal);
     if(!v)continue;
     if(order)v.score+=.6*(order.need?club.needsScore(v.g,order.need):v.g[order.attr]);
     out.push(v)
    }
   }
   return out.sort((a,b)=>b.score-a.score)
  });
  return a.budget?modWorldFinance.withBridge44(w,t,search):search()
 }
 function scope42(scope){
  return !scope||Object.hasOwn(league,scope)||modDataNations.nations.some(n=>n.n===scope);
 }
 function capacity42(t){return 1+Math.floor(Math.max(0,modWorldFacilities.edge(t,'scouting')||0)/3)}
 // Stable within this club, including handovers and simultaneous completions.
 // Neither the date nor the report's position in the archive identifies a trip.
 function studyId346(t){
  return t.studySerial346=(Number.isSafeInteger(t.studySerial346)?t.studySerial346:0)+1;
 }
 // The club keeps the work. Only the current desk presents the most
 // recent task separately for compatibility with the original scout UI.
 function remember42(t,x){
  for(const row of x.rows){
   const old=t.eyes29?.[row.id],gain=x.focused21?52:39;
   if(!old||old[0]<x.year||old[0]===x.year&&(old[3]??52)<gain)
    (t.eyes29??={})[row.id]=[x.year,x.day,row.owner,gain];
  }
 }
 function leaveScouts42(w,t,desk=club.office42(w,t)||w){
  if(!t||desk.club!==t.id||!club.validOffice49(desk))return;
  // Earlier saves kept paid club support among personal board promises.
  // Transfer it before the desk is cleared, without another cash entry.
  const legacy=desk.private21?.extra?.assistant;
  if(legacy?.year===w.year&&legacy.club===t.id&&legacy.value&&t.scoutStaff49?.year!==w.year)
   t.scoutStaff49={year:w.year};
  // A manager's instructions do not travel to the next job or revive
  // on reappointment. An owner retaining control keeps the school plan.
  if(t.intake14?.plans49&&(desk!==club.world42(w)||w.owner21?.active!==t.id))delete t.intake14.plans49;
  if(desk.scout&&!desk.scout.done)(t.scouts42??=[]).push(desk.scout);
  desk.scout=null;
  const records=desk.reports15?.filter(x=>x.club===t.id);
  if(records?.length){
   t.scoutReports42=records;
   for(const x of records)remember42(t,x);
  }
  delete desk.reports15;
 }
 function takeScouts42(w,t){
  if(!t||!human(w,t))return;
  const desk=club.office42(w,t)||w;
  if(t.scoutReports42){
   desk.reports15=t.scoutReports42;
   delete t.scoutReports42;
  }
  for(const [id,due,source,sent29,price29,country] of studies42(t)){
   // Older saves can have work on both desks for the same target.
   const running=[...t.scouts42||[],desk.scout].find(o=>o&&!o.done&&o.target20===id);
   if(running){running.due=Math.min(running.due,due);continue}
   const order={target20:id,due,club29:t.id,sent29,price29,
    country:country??w.teams[source]?.country??'',filters29:{}};
   if(desk.scout&&!desk.scout.done)(t.scouts42??=[]).push(desk.scout);
   desk.scout=order;
  }
  delete t.mission29;delete t.studies42;
  if(!desk.scout&&t.scouts42?.length)desk.scout=t.scouts42.pop();
 }
 function orders42(w){
  // The pending orders belong to the paying club. A previously open
  // owner view can outlive a sale and still refer to that club's roster.
  if(w.unemployed20||!club.validOffice49(w))return [];
  const t=w.teams[w.club];
  if(t?.mission29)takeScouts42(w,t);
  return [...t?.scouts42||[],...w.scout&&!w.scout.done?[w.scout]:[]]
 }
 function cancel42(w,i){
  const t=w.teams[w.club],active=orders42(w);
  if(!active[i]||!human(w,t))return false;
  active.splice(i,1);w.scout=active.pop()||null;t.scouts42=active;return true;
 }
 function start(w,scope,attrName,need=null,maxFee=0,filters={},id=null){
  const t=w.teams[w.club];
  if(!t||!active(w,t)||w.custom||w.unemployed20||!human(w,t)||orders42(w).length>=capacity42(t)||id&&orders42(w).some(q=>q.target20===id)||!attr.includes(attrName)||!scope42(scope)||
    ![null,'','anchor','creator','shooter','talent'].includes(need)||!Number.isFinite(maxFee)||maxFee<0)return false;
  const target=id&&assignmentTarget42(w,t,id);
  if(id&&(!target.p||target.t===t||market.survey21(w,target.p).full))return false;
  const rival=filters?.rival49;
  if(rival&&(id||!Object.hasOwn(w.teams,rival)||!active(w,w.teams[rival])||rival===t.id||w.teams[rival].country!==scope||
    orders42(w).some(o=>o.filters29?.rival49===rival)))return false;
  const q=quote(w,t,scope,!!id);if(q.reason)return false;
  pay(t,q.price);depart49(t,id,rival);
  if(w.scout&&!w.scout.done)(t.scouts42??=[]).push(w.scout);
  w.scout={study346:studyId346(t),attr:attrName,need,maxFee,country:scope,due:q.due,sent29:w.day,club29:t.id,price29:q.price,
    target20:id,priority21:attrName,filters29:id?{}:{...filters,country:scope,value:maxFee*1000||(filters?.value==='0'?'0':'')}};
  // Keep the scout's original view, never recreate an earlier opinion
  // from today's player or transfer an observation to a new employer.
  if(id)w.scout.first49=market.guess20(w,target.p,'rating').slice(0,2);
  return true
 }
 function complete(w){
  const t=w.teams[w.club],list=orders42(w);
  if(!list.length)return;
  for(const o of list)if(o.due<=w.day)finishOrder42(w,o);
  const pending=list.filter(o=>!o.done);
  w.scout=pending.pop()||list.at(-1);t.scouts42=pending;
 }
 function finishOrder42(w,order,ai=false){
  const t=w.teams[w.club];
  if(!order||order.done||order.due>w.day)return;
  order.done=true;order.results=[];
  if(!active(w,t)||!ai&&w.unemployed20||order.club29&&order.club29!==t.id)return;
  const one=order.target20&&assignmentTarget42(w,t,order.target20),a=order.filters29||{country:order.country,value:order.maxFee*1000};
  // A club visit surveys its public senior squad. Use only visible experience
  // to choose examples. Neither internal order nor a future formation is a clue.
  const rival=a.rival49&&w.teams[a.rival49];
  const found=one?(one.p&&one.t!==t?[{club:one.t,p:one.p}]:[]):a.rival49?
   (active(w,rival)&&t!==rival?rival.roster.filter(p=>!p.young42).slice().sort((x,y)=>
    (y.life20?.min||0)-(x.life20?.min||0)||x.id.localeCompare(y.id)).map(p=>({p,club:rival})):[]):filter(w,t,a,order);
  const rows=found.slice(0,Math.round(6+staff(t).reach*7)).map(({p,club:s})=>({id:p.id,name:p.name,owner:s?.id||'free',price:value(grades(w,t,p).g)}));
  order.results=rows.map(r=>[r.owner,r.id]);
  const x={year:w.year,day:w.day,aug16:!!w.aug16,club:t.id,focused21:!!one,attr21:order.priority21||order.attr,need21:order.need,
    area29:order.country||'',price29:order.price29,found29:found.length,rows};
  // A trip that started in an earlier version has no ID until delivery.
  if(!ai&&!order.study346)order.study346=studyId346(t);
  if(order.study346)x.study346=order.study346;
  if(rival)x.rival49=rival.id;
  if(Number.isInteger(order.sent29))x.sent49=order.sent29;
  (w.reports15??=[]).unshift(x);w.reports15.length=Math.min(w.reports15.length,12);
  remember42(t,x);
  if(w.practice49&&rows.length)modWorldCoachRecord.study49.report(w,t);
  rows.forEach((r,i)=>{
   const p=found[i].p;
   const obs=grades(w,t,p);r.rating=obs.r;r.price=value(obs.g);r.outlook29=market.guess20(w,p,'potential').slice(0,2);r.basis29=obs.n;
   r.range49=market.guess20(w,p,'rating',obs.n).slice(0,2);
   if(order.target20===p.id&&Array.isArray(order.first49))r.first49=order.first49.slice(0,2);
   // One compact dated observation. No duplicate player object, exact
   // contract, aptitude, future recovery date or private role commitment.
   r.seen49=[...attr.map(k=>obs.g[k]),p.life20?.gp||0,p.life20?.min||0,
    +(p.injuredUntil>w.day),p.contract||0];
   // Record actual use when available. The role promised by another
   // club and the player's private wishes are never recorded here.
   const recent=p.mood17?.recent;
   if(recent?.length)r.seen49.push(Math.round(100*club.rate17(p)),recent.length);
  });
  if(!ai){
   const context=rival?.name||[x.area29||'Wereldwijd',attributes[x.attr21]].filter(Boolean).join(' · ');
   const text=one?rows.length?'Scoutingrapport · '+rows[0].name:'De gevolgde speler is niet meer beschikbaar.':
    rows.length?'Scoutingrapport · '+rows.length+(rows.length===1?' kandidaat':' kandidaten')+' · '+context:
    'Geen spelers gevonden. '+context+'.';
   market.clock346.report(w,text,12,t.id,x.study346);
  }
 }
 function jobOutlook(w,p,q,years){
  // A shortlist entry by itself never counts as an offer. Recency decays,
  // and a second approach cannot push the search clock back to zero.
  const age=p.lead29?Math.max(0,w.year-p.lead29[0]+(w.day-p.lead29[1])/end16(w)):Infinity;
  const proposal=Math.exp(-2.2*age);
  const attention=Object.values(w.follow28?.[p.id]||{}).filter(until=>until>=w.day).length;
  const contacts=Math.tanh(.55*attention);
  const history=Math.log1p(p.life20?.inj||0);
  const personal=.52*(q.security-.5)+.46*(.5-q.fight)+.33*(.5-q.pro)+.13*history;
  const uncertainty=.105+.15*(1-q.ambition)+.075*(1-q.patience);
  return {risk:Math.pow(years,1.52)*uncertainty*Math.exp(personal-.95*proposal-.44*contacts),proposal,contacts}
 }

 return {information49,playerSearch49,searchKey49,handover31,route49,schoolChoice49,schoolDecision49,decideSchool49,expected49,canContact45,contact45,returning45,openContacts45,previous44,reconsider44,schoolBids44,invitations44,disclosed49,enquiry44,approach42,conclude,scope42,capacity42,orders42,cancel42,takeScouts42,leaveScouts42,authorized42,delegated42,delegate42,approval42,pending42,level,overhead,staff,jobOutlook,graduate,firstGame,schoolUse44,sale,production,entry,education42,entry42,route42,intake,list,locate,prospects,seen,ask,blocked,offer,wanted,review,finishReplies42,aiObserve,reviewAI,prior,quote,pay,start,complete,inspect,longWatch,tracking,fit,filter,sourceOf,grades};
})();
