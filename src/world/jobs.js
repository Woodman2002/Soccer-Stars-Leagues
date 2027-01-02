// world/jobs.js
const modWorldJobs=(()=>{
const {quality}=modCorePlayers;
const {hash,clamp}=modCoreRandom;
const {boardReport}=modWorldBoard;
const noise=(w,t,id,key)=>hash([w.seed,w.year,t.id,id,key].join('/'))/4294967296;
function reputation17(w){
 const b=hall32.me(w);
 return clamp((b?.reputation??w.unemployed20?.rep??50)-Math.min(6,(w.year-(w.unemployed20?.year??w.year))*1.1),1,99)
}
// A board gives weight to evidence that addresses an above-average
// priority of this job. A second certificate does not stack on the first.
// This is a hiring judgement only, never a change to skills or reputation.
function diploma49(w,t,b){
 const held=modWorldEducation.diplomas(w,b.id);
 if(!held.length)return;
 const board=t.board20,goal=modWorldBoard.currentGoal45(w,t);
 const urgency=goal?.type==='stay'?1-board.risk:goal?.type==='europe'?board.europe:
  goal?.type==='up'||goal?.type==='rank'&&goal.target===1?board.ambition:0;
 const size=Math.max(1,t.roster.length);
 let young=0,unhappy=0,expiry=0;
 for(const p of t.roster){
  if(p.age<=22)young++;
  if(p.mood17?.state>=2)unhappy++;
  if(p.contract===1||p.loan)expiry++;
 }
 const need={
  tactics:board.immediate*(1+urgency),
  youth:board.youth*(1+young/size),
  social:board.patience*(1+unhappy/size),
  market:board.investment*(1+expiry/size)
 };
 const keys=Object.keys(need);
 let key;
 for(const k of keys)if(held.includes(k)&&(!key||need[k]>need[key]))key=k;
 if(!key)return;
 const mean=Object.values(need).reduce((sum,n)=>sum+n,0)/keys.length;
 const alignment=need[key]>mean?1-mean/need[key]:0;
 const uncertainty=modWorldCoachRecord.unfamiliarity49(w,b);
 const project={tactics:'onze sportieve opdracht',youth:'de ontwikkeling van jong talent',
  social:'de begeleiding van de groep',market:'de opbouw van de selectie'}[key];
 // Use the ordinary club-fit scale and shrink it with the same prior
 // as performance. Results and previous employers are never scored again.
 return {key,name:modWorldEducation.courses[key].name,project,uncertainty,weight:alignment*4*uncertainty}
}
const impression49=(w,t,id)=>(noise(w,t,id,'inschatting')-.5)*(1-t.board20.skill)*12;
// Compare the work done, the proposed football and the employer's actual
// circumstances. The ranking and the overall trainer rating are not inputs.
function suitability(w,t,b,style=b.style??.5,review){
 const board=t.board20,q=quality(t),identity=t.clubStyle??t.style;
 const skills=b.craft32||craft32.scores(b.id,55),track=modWorldCoachRecord.track(w,b.id);
 const record=(b.record22||[]).slice(-5);
 const games=record.reduce((s,x)=>s+x.w+x.d+x.l,0);
 const level=games?record.reduce((s,x)=>s+x.opposition,0)/games:50;
 const experience=clamp((level-q)*.15,-4,4)*Math.min(1,games/16);
 const expectations=clamp((q-55)*.17,-3,6)*(1-Math.min(1,games/24));
 const focus=(skills.youth-55)*board.youth+(skills.social-55)*board.immediate+
  ((identity<.4?skills.defence:identity>.6?skills.attack:skills.adapt)-55)*.6;
 const opinion=impression49(w,t,b.id);
 const diploma=diploma49(w,t,b);
 if(review)review.diploma=diploma;
 return (track-50)*.36+experience-expectations+clamp(focus*.07,-4,4)
  +hall32.affinity(w,b.id,t.id)+opinion-7*Math.abs(style-identity)+(diploma?.weight||0)
}
// The strength of a competition is revised from the clubs competing there.
// Neither a tier label nor a club name sets the appeal of a coaching job.
function prospectsLevel(w,t,q=quality(t)){
 const league=w.strength[t.country][t.division];
 const standing=.18*t.prestige+.12*(t.rep20?.sport??t.prestige)+.34*league;
 return q==null?standing/.64:.36*q+standing;
}
// In an older save, use the actual last appointment, including national
// teams. New entrants have no imaginary salary, games or career gap.
function yearsFree(w,b){
 const last=w.hall32?.spells.findLast(s=>s.id===b.id);
 if(last)return last.end==null?0:Math.max(0,(hall32.stamp(w)-last.end)/365.25);
 const recorded=b.record22?.at(-1)?.year;
 if(!b.year&&!recorded)return 0;
 const from=Math.max((b.year||0)+Number(b.id.startsWith('ex')),recorded?recorded+1:0);
 return Math.max(0,(hall32.stamp(w)-hall32.stamp({year:from},0))/365.25)
}
// A sustained expression of interest is an option, not another signed deal.
// Ignore speculation, withdrawn searches and the hiring club's own approach.
function otherPay(w,b,t){
 let best=0;
 for(const row of w.hall32?.watch||[]){
  if(row.id!==b.id||row.stage<3||row.c===t?.id)continue;
  const club=w.teams[row.c];
  if(allowed(w,club)&&club.boss20.id!==b.id&&club.cash>0&&row.pay>best)best=row.pay
 }
 return best
}
function expectations(w,t,b,level=b.rating,style=b.style){
 const a=modCoreStrategy.traits22(b,style);
 const idle=yearsFree(w,b),rep=b.reputation??level;
 const market=.40*modWorldCoachRecord.reach(w,b.id)+.35*level+.25*rep;
 const flexibility=(1-Math.exp(-idle/2))*(1.3-a.patience/150-a.ambition/200);
 const previous=b.deal21?.pay||(Number.isSafeInteger(b.lastPay41)&&b.lastPay41>0?b.lastPay41:b.record22?.findLast(r=>r.pay>0)?.pay);
 // Comparable work uses the same annual wage curve as a club's offer.
 // Salary history carries less weight as time out of the game increases.
 const typical=52*modCorePlayers.scale11(market)*(.2+.003*level+.002*rep);
 const anchor=previous ? .65*Math.exp(-idle/3) : 0;
 const pay=typical*(previous?previous/typical:1)**anchor*Math.exp(-.65*flexibility);
 return {level:market-7*flexibility,pay:Math.max(1,pay,otherPay(w,b,t)*.8)}
}
function wageInterest(id,a,pay,expected){
 const money=(hash(id+'geld')%100)/100;
 return Math.min(3,Math.log(pay/expected)*(4+money*3+a.security*.025))
}
// A coach can take another line of work. Reconsider once per year, after
// at least a full year available and without an active negotiation.
function leaveProfession(w,b){
 const idle=yearsFree(w,b);
 if(idle<1||otherPay(w,b))return false;
 const a=modCoreStrategy.traits22(b,b.style);
 const resolve=(a.patience+a.ambition+a.discipline)/300;
 const options=(hash(b.id+'/ander beroep')%100)/100;
 const pressure=.12*(idle-.75)*Math.exp(1.7*(.5-resolve)+options-.5+(b.age-50)/45);
 return modCoreRandom.random(hash([w.seed,w.year,b.id,'ander werk'].join('/')))() < -Math.expm1(-pressure)
}
// Evaluate only the next contract. A lower-valued project can still be
// attractive through security, loyalty, support or a credible route back.
function declinesRenewal(w,t,offer){
 const b=t.boss20,d=b?.deal21;
 if(!d||d.renew22||b.caretaker21||b.id==='me')return false;
 // Ordinary annual reviews wait for expiry. A binding longer term
 // offered by the owner still needs this coach's agreement.
 if(d.until>w.year&&!(offer.start===w.year+1&&offer.start+offer.years-1>d.until))return false;
 const a=modCoreStrategy.traits22(b,t.style);
 const q=quality(t),out=expectations(w,t,b,t.manager,t.style);
 const league=w.strength[t.country][t.division];
 const ambition=(out.level-league)*a.ambition/100;
 const backing=(q-league)*(.2+.32*t.board20.ambition)+hall32.affinity(w,b.id,t.id);
 const security=Math.log(offer.pay/Math.max(out.pay,d.pay))*(4+a.security/20)+(offer.years-2)*a.security/50;
 const fit=offer.freedom===0?8*Math.abs((t.clubStyle??t.style)-t.style):0;
 const stay=6+a.loyalty*.11+backing+security+(t.support20-50)/15-ambition-fit;
 return stay<(noise({year:d.until,seed:w.seed},t,b.id,'verlengen')-.5)*8
}
function prospects25(w,t,reputation,expected,place){
 const b=t.boss20,d=b?.deal21;
 const turnover=!!(b?.caretaker21||b?.retirementNotice49===w.year||
  d&&d.until<=w.year&&declinesRenewal(w,t,modWorldDeals.draftCoach21(w,t,w.year+1)));
 const gap=place-expected,opinion=suitability(w,t,hall32.me(w)),change=noise(w,t,'me','interesse bestuur');
 return {turnover,change,opinion,gap,interest:(turnover||gap>=2)&&change<1/(1+Math.exp(-(opinion+3)/3))};
}
function allowed(w,t){
 return !w.custom&&!!t&&!t.insolvent22&&!t.pending22&&!t.policy21&&t.id!==w.owner21?.active&&
  (w.unemployed20||t.id!==w.club&&w.owner21?.active!==w.club)&&!!t.boss20&&t.roster.length>=5
}
function vacancy(w,t,orders={}){
 if(!allowed(w,t)||w.private21?.next||w.jobOffer?.signed)return;
 const b=t.boss20,interim=b.caretaker21;
 if(!interim&&(w.day<60||t.division===4))return;
 const order=w.finished?w.pyramid[t.country]?.[t.division]:
  (orders[t.country+t.division]??=modWorldCompetitions.standings(w,t.country,t.division).map(v=>v.id));
 const place=order?.indexOf(t.id)+1;
 if(!place&&!interim)return;
 const expected=modWorldDeals.expected25(w,t,order||[]),gap=place-expected;
 const turnover=interim||w.day>=105&&prospects25(w,t,0,expected,place).turnover;
 const urgent=interim||gap>=3+Math.round(t.board20.patience)&&w.day>=75&&t.support20<55;
 if(!turnover&&gap<2)return;
 const reason=interim?'Interim-trainer in functie':urgent?'Bestuur overweegt direct ingrijpen':
  b.retirementNotice49===w.year?'De trainer heeft zijn pensioen aangekondigd':turnover?'Mogelijk vertrek na dit seizoen':'Onder de sportieve verwachting';
 return {t,place,rank:place,expected,gap,reason,now:!w.finished&&urgent&&w.day<finals16(w),urgent}
}
function openings15(w){
 if(w.custom||w.private21?.next||w.jobOffer?.signed)return [];
 const orders={};
 return Object.values(w.teams).map(t=>vacancy(w,t,orders)).filter(Boolean)
  .sort((a,b)=>Number(b.now)-Number(a.now)||b.gap-a.gap||a.t.name.localeCompare(b.t.name))
}
function vacancies(w){
 if(w.jobOffer?.signed)return [{t:w.teams[w.jobOffer.id],reason:'Voorcontract getekend'}];
 return openings15(w)
}
// A mid-season hire has no responsibility for the previous manager's
// record. The observations also separate earlier jobs within the same year.
function currentSpell(w,t){
 const id=t.boss20.id,c=id==='me'?w.private21?.contract:t.boss20.deal21;
 const since=(c?.start===w.year&&c.startDay34)||(t.coachAppointment?.year===w.year&&t.coachAppointment.day);
 if(!since)return null;
 return (hall32.current(w).form[id]||[]).filter(r=>r[1]===t.id&&r[0]>=since&&r[5]!=null)
}
function dismissal(w,report){
 // Notice given during the season takes precedence. A click on the final
 // screen cannot retrospectively turn a dismissal into a resignation.
 if(w.custom||!w.finished||w.unemployed20||w.owner21?.active===w.club||w.private21?.resign)return null;
 const me=w.teams[w.club],r=report??boardReport(w),c=w.private21?.contract;
 const own=(me.boss20?.record22||[]).filter(x=>x.club===w.club&&x.year===w.year);
 const games=own.reduce((n,x)=>n+x.w+x.d+x.l,0);
 if(c?.until<=w.year&&w.private21.next?.club!==w.club||r.played<10||games<7||r.goals[0].met)return null;
 const spell=currentSpell(w,me);
 if(spell&&(spell.length<7||spell.reduce((sum,r)=>sum+r[5],0)>=0))return null;
 const pressure=r.rank-r.plan.place,injured=me.roster.filter(p=>p.injuredUntil>w.day).length;
 const cost=c?.until>w.year?(c.fullExit?c.pay*(c.until-w.year):c.exit):0;
 const threshold=48-13*r.patience-Math.min(6,injured*1.5)-Math.min(6,cost/Math.max(1,c?.pay||0)*2);
 if(pressure<3||r.trust>threshold)return null;
 return 'Het bestuur beëindigt je contract na plaats '+r.rank+' en een vertrouwen van '+r.trust+'/100.';
}
function option49(w,report){
 const a=w.private21,c=a?.contract;
 return !!(c?.extend&&c.until===w.year&&!a.resign&&!a.next&&!w.jobOffer?.signed&&
  report.trust>=35-Math.round(w.teams[w.club].board20.patience*6));
}
function closingChoice49(w,report){
 const a=w.private21,c=a?.contract,signed=!!w.jobOffer?.signed;
 if(!w.finished||w.custom||w.unemployed20||!c||c.club!==w.club||c.released)return {signed,canQuit:false};
 report??=boardReport(w);
 const reason=dismissal(w,report),resigned=!!(a.resign&&!a.next&&!signed),option=option49(w,report);
 const expires=!signed&&!a.next&&!resigned&&!option&&c.until<=w.year;
 const canQuit=!signed&&!a.next&&!resigned&&!reason&&!expires;
 return {signed,reason,resigned,option,expires,canQuit};
}
// A board can act on its latest league result. Assess only games managed by
// this coach. In particular, a successor does not inherit a losing streak.
function assessment40(w,t,table,games){
 const b=t.boss20,board=t.board20,me=b?.id==='me';
 const deal=me?w.private21?.contract:b?.deal21;
 if(!board||!deal||deal.club!==t.id||deal.released||deal.renew22||b.caretaker21||t.policy21||
    t.pending22||t.insolvent22||t.id===w.owner21?.active||t.division>=4||
    w.jobOffer?.signed&&w.jobOffer.id===t.id||me&&(w.unemployed20||w.private21.next||w.private21.resign||w.quit20))return;
 const appointment=t.coachAppointment;
 const since=appointment?.year===w.year?appointment.day||0:0;
 const own=games.filter(f=>{
  const id=f.summary23?.[0]?.[Number(f.a===t.id)]?.[0];
  return f.day>=since&&(!id||id===b.id)&&!f.withdrawn22;
 });
 const played=own.length;
 if(played<5||own.at(-1)?.day!==w.day-1)return;
 const rank=table.findIndex(x=>x.id===t.id)+1;
 if(rank<2)return;
 const expected=modWorldDeals.expected25(w,t,table.map(x=>x.id));
 // Even an outsider has a reason to protect the playoff place.
 const target=Math.min(table.length-1,expected);
 if(rank<=target)return;
 const pts=own.map(f=>{
  const side=Number(f.a===t.id),gap=f.sc[side]-f.sc[1-side];
  return gap>0?3:gap===0&&!f.forfeit14?.double?1:0;
 });
 const total=pts.reduce((a,b)=>a+b,0),recent=pts.slice(-4).reduce((a,b)=>a+b,0);
 // A close table or a recovery is reason to wait. A bottom club can still
 // lose confidence in a manager even when survival was always the goal.
 const gap=rank-target,behind=table[Math.round(target)-1].pts-table[rank-1].pts;
 if(recent>=6||total>=1.5*played||behind<4&&total*2>=played)return;
 const hardship=t.roster.filter(p=>p.injuredUntil>w.day).length;
 const compensation=modWorldCoachFinance.severance(w,deal);
 const trust=me?w.private21.trust?.[t.id]:t.council24?.manager===b.id?t.council24.trust?.[t.id]:0;
 const patience=board.patience??.5;
 const tolerance=6+3*patience+(1-(board.immediate??.5))+.55*Math.min(3,hardship)+
  Math.min(2,compensation/Math.max(1,deal.pay))+.1*clamp(trust||0,-10,10)+.02*((t.support20??50)-50);
 // The existing coach ledger evaluates the two sides actually available
 // on each matchday. Later transfers cannot rewrite that evidence.
 const observations=hall32.current(w).form[b.id]?.filter(r=>r[1]===t.id&&r[0]>=since&&r[2].startsWith('league/')&&r[5]!=null)||[];
 const shortfall=observations.length===played?
  Math.max(0,-observations.reduce((n,r)=>n+r[5],0)/(100*played)):
  Math.max(0,1.4+(4.5-target)*.17-total/played);
 // Standings describe the urgency. Give a new hire responsibility only
 // for the part of the season managed, and give a recovery time to stick.
 const position=clamp(gap,0,5)*.6+Math.min(3,Math.max(0,behind)*.32);
 const pressure=position*played/games.length+shortfall*2+
  (5-recent)*.45+(played-5)*.2-pts.at(-1)*.4;
 if(!Number.isFinite(pressure-tolerance)||pressure<tolerance)return;
 const due=Math.max(0,modWorldDeals.accrual10(deal.pay,modWorldDeals.portion11(w))-(deal.paidYear===w.year?deal.paid||0:0));
 const room=t.cash-modWorldDeals.due20(w,t)-(t.salaryDue22||0)-(t.playerDue11||0)-due;
 if(room<=compensation||!modWorldDeals.coachPermit11(w,t,compensation,modWorldDeals.interimContract22(w,t).pay).ok)return;
 return {rank,played,total,recent};
}
function inSeason40(w){
 if(w.custom||w.finished||!w.globe20||w.day<=0||w.day>=finals16(w))return;
 const affected=new Set();
 for(const f of w.fixtures)if(f.type==='league'&&f.sc&&f.day===w.day-1){
  affected.add(f.h);affected.add(f.a)
 }
 if(!affected.size)return;
 const tables=new Map(),fixtures=new Map(),future=new Set();
 for(const f of w.fixtures)if(f.type==='league'){
  for(const id of [f.h,f.a])if(affected.has(id)){
   if(!f.sc){future.add(id);continue}
   if(!fixtures.has(id))fixtures.set(id,[]);
   fixtures.get(id).push(f);
  }
 }
 const decisions=[];
 for(const id of affected){
  const t=w.teams[id],games=fixtures.get(id);
  if(!t||!future.has(id)||!games||games.length<5)continue;
  const key=t.country+'/'+t.division;
  if(!tables.has(key))tables.set(key,modWorldCompetitions.standings(w,t.country,t.division));
  const result=assessment40(w,t,tables.get(key),games.sort((a,b)=>a.day-b.day));
  if(result)decisions.push([t,result]);
 }
 let notice,changed=false;
 for(const [t,{rank,total,played,recent}] of decisions){
  const b=t.boss20;
  const detail='plaats '+rank+' met '+total+' punten uit '+played+' competitieduels, waarvan '+recent+' in de laatste vier';
  if(b.id==='me'){
   const reason=t.name+' heeft je ontslagen. Je stond op '+detail+'.';
   if(modWorldCoachTalk.dismissNow(w,reason))notice=reason+' De assistent neemt het voorlopig over.';
   continue;
  }
  modWorldDeals.payroll21(w,modWorldDeals.portion11(w),t);
  modWorldDeals.managerExit21(w,t,true);
  const last=b.record22?.at(-1);
  if(last?.year===w.year&&last.club===t.id){last.end34=w.day;last.shared=true}
  hall32.leave(w,b,'Ontslag');
  (b.jobs??=[]).push(t.id);b.rating=t.manager;b.style=t.style;
  b.lastPay41=b.deal21.pay;delete b.deal21;
  w.globe20.coaches.push(b);
  cover(w,t);
  modWorldDeals.news20(w,'Trainers',t.name+' ontslaat '+b.name+'. De ploeg staat op '+detail+'. Assistent '+t.boss20.name+' neemt voorlopig over.',t.id);
  changed=true;
 }
 if(changed)hall32.sync(w);
 return notice
}
// Keep a returning assistant's own identity and results. A dormant assistant
// is not a second head coach and is not on the free-agent market.
function standDown(w,t){
 const b=t.boss20;if(!b?.assistant40)return;
 const last=b.record22?.at(-1);
 if(last?.year===w.year&&last.club===t.id&&last.end34==null){last.end34=w.day;last.shared=true}
 const {deal21,...person}=b;
 if(!w.finished||!modWorldCoachMarket.retiring25(w,b))t.assistant40={...person,rating:t.manager,style:t.style,ageYear40:w.year+Number(!!w.finished)};
}
// Preview the club's real deputy without appointing anyone or changing a
// save. Once the deputy teaches, keep this person available for later cover.
function deputy49(w,t,year=w.year,day=w.day){
 if(t.assistant40)return t.assistant40;
 const id='I'+t.id+'-'+year+'-'+day;
 return {id,...modWorldCoachRecord.person(w,t,id),age:31+Math.floor(noise(w,t,id,'leeftijd assistent')*25),jobs:[],
  rating:modWorldCoachMarket.entrant25(w,id),style:t.clubStyle??t.style,ageYear40:year,
  assistant40:true,caretaker21:true,cover11:true};
}
function cover(w,t,year=w.year,initial=false){
 const back=deputy49(w,t,year);
 delete t.assistant40;
 const {ageYear40,rating,style,...person}=back;
 person.age+=Math.max(0,year-ageYear40);
 t.manager=rating;t.style=style;
 t.boss20={...person,year,caretaker21:true,cover11:true,assistant40:true};
 modWorldPlayerDialogue.handover(w,t,initial);
 if(year===w.year)t.boss20.deal21=modWorldDeals.interimContract22(w,t);
 t.coachAppointment={year,day:year===w.year?w.day:0,name:t.boss20.name,rating:t.manager,style:t.style,fee:0,reason:'Assistent neemt tijdelijk over'};
 (t.coachingHistory??=[]).unshift(t.coachAppointment)
}
function clearDesk(w){
 if(w.club!==w.owner21?.active)modWorldLoans.closeRentDesk49(w,w.teams[w.club]);
 // The employer paid for scouting. Neither the work nor another club's
 // contacts disappear when this manager leaves.
 talent29.leaveScouts42(w,w.teams[w.club],w);
 modWorldTraining.releaseTraining12(w);
 for(const o of w.offers||[])modWorldMarket.logBid(w,o,'Trainer vertrokken');
 const kept=Object.fromEntries(Object.entries(w.saleListings||{}).filter(([,x])=>x.owner===w.owner21?.active));
 Object.assign(w,{watchlist:[],offers:[],saleListings:kept,incoming:null,scout:null});
 for(const k of ['inbox28','pitches28','invitation','friendlyRequests'])delete w[k];
 const a=w.private21;
 if(a){
  // Paid services outlive the employment. An unapproved request expires
  // with the mandate and cannot revive after a later reappointment.
  for(const x of a.talks||[])if(x.club===w.club&&x.due!=null&&!x.closed)x.closed=true;
  delete a.invite;delete a.resign;a.extra={}
 }
}
function changeEmployer(w,destination,reason,now=false){
 const from=w.teams[w.club],to=w.teams[destination],free=w.unemployed20;
 const rating=free?.rating??from.manager,personal=free?.boss||from.boss20;
 const year=w.year+Number(!now),day=now?w.day:0;
 if(!free){
  if(w.year-from.boss20.year>=5&&from.boss20.cups>=2)from.iconCoach20=true;
  modWorldDeals.support49(w,from,Math.max(0,from.support20-(reason?1:from.iconCoach20?10:4)),'coach',from.boss20.name);
  cover(w,from,year)
 }
 const prev=to.boss20;
 if(prev){
  standDown(w,to);
  hall32.leave(w,prev,prev.caretaker21?'Einde interim':prev.deal21?.until<=w.year&&!now?'Einde contract':'Vervangen door opvolger');
  if(!prev.caretaker21&&prev.id!=='me'&&(!w.finished||!modWorldCoachMarket.retiring25(w,prev))&&!w.globe20.coaches.some(x=>x.id===prev.id))
   w.globe20.coaches.push({...prev,rating:to.manager,style:to.style,jobs:[...(prev.jobs||[]),to.id]})
 }
 clearDesk(w);
 to.boss20={...personal,id:'me',year,jobs:[...(personal.jobs||[]),...(!free?[from.id]:[])]};
 delete to.boss20.deal21;
 delete w.unemployed20;
 (w.jobHistory??=[]).push({year,day,from:free?null:from.id,to:to.id,rating,reason:reason?'Ontslag':free?'Aanstelling':'Overstap'});
 to.clubStyle??=to.style;
 to.coachAppointment={year,day,name:to.boss20.name,previous:to.manager,rating,style:to.style,fee:0,reason:'Aanbod ondertekend'};
 to.manager=rating;(to.coachingHistory??=[]).unshift(to.coachAppointment);
 w.club=to.id;
 // A returning owner moves the separate desk intact in ownerSelf21.
 if(to.id!==w.owner21?.active||!to.desk42)talent29.takeScouts42(w,to);
 modWorldPlayerDialogue.handover(w,to);
}
function apply15(w,id){return modWorldCoachTalk.apply(w,id)}
function coachInterest(w,duty){
 const notice=inSeason40(w);
 // Ask at the weekly staffing review once succession planning starts.
 // Save a public answer on the person. Opening a vacancy list must
 // neither conduct this meeting nor consult the year-end decision.
 if(!w.custom&&!w.finished&&w.day>=105&&w.day%7===0){
  for(const t of Object.values(w.teams)){
   const b=t.boss20;
   if(!b||b.caretaker21||b.year>w.year||t.insolvent22||t.pending22||b.retirementNotice49===w.year)continue;
   if(modWorldCoachMarket.retiring25(w,b,b.age+1))b.retirementNotice49=w.year;
  }
 }
 const message=modWorldCoachTalk.daily(w,prospects25,duty);
 if(notice&&message)modWorldMarket.note(w,message);
 return notice||message
}
return {prospectsLevel,yearsFree,expectations,wageInterest,leaveProfession,declinesRenewal,currentSpell,reputation17,apply15,openings15,changeEmployer,coachInterest,dismissal,option49,closingChoice49,vacancies,vacancy,allowed,cover,deputy49,standDown,clearDesk,suitability,diploma49,impression49};
})();
