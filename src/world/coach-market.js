// world/coach-market.js
const modWorldCoachMarket=(()=>{
const {flow}=modWorldFinance;
const {quality,valueFrom}=modCorePlayers;
const {random,hash,clamp}=modCoreRandom;


// A club keeps its football identity when a coach leaves. Legacy clubs inherit
// their current preference on the first review. All fees are in thousands.
const styleName=style=>style<.34?'behoudend':style>.66?'aanvallend':'gebalanceerd';
// One identity per applicant. The recruiting club has no say in their skill.
function entrant25(w,id){
 const r=random(hash([w.seed,id,'opleiding trainer'].join('/')));
 return clamp(Math.round(57+20*(r()+r()+r()+r()-2)),30,96)
}
function local25(w,t,i){
 const id='O'+w.year+'-'+t.id+'-'+i,seed=w.seed+id,r=random(hash(seed));
 const style=r();r();
 return {id,...modWorldCoachRecord.person(w,t,id),style,rating:entrant25(w,id),age:31+Math.floor(r()*22),jobs:[]}
}
// A decision for this season, stable between dialogue, renewal and review.
function retiring25(w,b,endAge=b?.age){
 if(!b||b.id==='me'||!Number.isFinite(endAge))return false;
 const a=traits22(b,b.style??.5);
 const commitment=(a.ambition+a.discipline)/200;
 const hazard=Math.exp((endAge-73)/3.3+.95*(.5-commitment));
 return random(hash([w.seed,b.id||b.name,w.year,'pensioen trainer'].join('/')))() < -Math.expm1(-hazard);
}
// Training and erosion reflect professional habits and work actually done.
// Reputation, opponent names and employer prestige do not enter ability.
function practice25(w,b,level,style,games,load=0){return hall32.grow(w,b,level,style,games,load)}
function learn25(w,t){
 const b=t.boss20,r=b?.record22?.at(-1);
 if(!r||r.club!==t.id||r.year!==w.year||r.skillEnd25!=null)return;
 const spells=b.record22.filter(row=>row.year===w.year);
 const games=spells.reduce((n,x)=>n+x.w+x.d+x.l,0);
 if(!games||spells.some(x=>x.skillEnd25!=null))return;
 const load=spells.reduce((n,x)=>n+x.opposition-x.base,0)/games;
 r.skillStart25=t.manager;
 t.manager=r.skillEnd25=practice25(w,b,t.manager,t.style,games,load);
 if(b.rating!=null)b.rating=t.manager;
}
// A public shortlist is a lead, not permission to move. Check both jobs
// again when a club is ready to sign, including after loading an older save.
function autonomous(w,t){
 return !!t&&!t.policy21&&!t.insolvent22&&!t.pending22&&t.licence?.action!=='bankrupt'&&
  t.id!==w.owner21?.active&&(w.unemployed20||t.id!==w.club)&&t.boss20?.id!=='me'&&
  t.id!==w.private21?.next?.club&&!(w.jobOffer?.signed&&w.jobOffer.id===t.id)
}
function canApproach(w,t,now){
 const b=t?.boss20,c=b?.deal21;
 if(!autonomous(w,t)||!c||c.club!==t.id||b.caretaker21||c.renew22||c.released||c.start>w.year||b.year>w.year)return false;
 if(now){
  if(w.finished||c.until<w.year||!Number.isSafeInteger(c.buy)||c.buy<0||modWorldCoachTalk.current(w,t.id))return false;
  if(c.start===w.year&&c.startDay34===w.day||t.coachAppointment?.year===w.year&&t.coachAppointment.day===w.day)return false;
 }else if(c.until!==w.year)return false;
 return !retiring25(w,b,b.age+Number(!w.finished))
}
function recentlyLeft(w,t,b){
 const last=b.record22?.at(-1);
 if(last?.year===w.year&&last.end34!=null&&(last.end34===w.day||last.club===t.id))return true;
 // Someone replaced before their first match has no performance row.
 return b.jobs?.at(-1)===t.id&&w.hall32.spells.findLast(s=>s.id===b.id&&s.c===t.id)?.end>=hall32.stamp(w,0)
}
function interimBudget(w,t,q){
 const d=modWorldDeals,c=t.boss20.deal21,portion=d.portion11(w);
 const due=c?Math.max(0,d.accrual10(c.pay,portion)-(c.paidYear===w.year?c.paid||0:0)):0;
 const room=modWorldFinance.round9(t.cash-due-(t.playerDue11||0)-(t.salaryDue22||0));
 const limit=Math.min(t.cash*.10,valueFrom(q)*.065,room);
 function fits(pay,buy){
  const price=buy+Math.round(pay*.04);
  return price<=limit&&modWorldFinance.round9(price+pay-d.accrual10(pay,portion))<=room
 }
 return {limit,fits}
}

function targetStyle(t){
 if(Number.isFinite(t.policy21?.style))return t.policy21.style;
 const five=t.roster.slice().sort((a,b)=>modCorePlayers.overall(b)-modCorePlayers.overall(a)).slice(0,5);
 const physical=five.reduce((v,p)=>v+p.mass-p.aim,0)/Math.max(1,five.length);
 return clamp((t.clubStyle??t.style)-physical*.008,.06,.94)
}
// A manager with a job weighs the gain over staying. A larger employer
// can offer a sporting step, while a longer deal or more freedom can also
// make a smaller project attractive. A buy-out alone never buys consent.
function moveInterest(w,t,src,x,offer,traits,standing,target){
 const c=x.deal21;
 const step=(standing-modWorldJobs.prospectsLevel(w,src))*(.25+traits.ambition/160);
 const project=((t.academy||0)-(src.academy||0))*x.craft32.youth/230+
  ((t.facilities?.training||0)-(src.facilities?.training||0))*.35;
 const fit=9*(Math.abs(x.style-(src.clubStyle??src.style))-Math.abs(x.style-target));
 const loyalty=traits.loyalty*.09+hall32.affinity(w,x.id,src.id)-hall32.affinity(w,x.id,t.id);
 const conditions=(offer.years-(c.until-w.year+1))*traits.security/50+
  (offer.freedom-(c.freedom??1))*2+Math.log(offer.pay/Math.max(1,c.pay))*4;
 return step+project+fit+conditions-loyalty;
}
function acceptsOffer(w,t,x,contract,standing,target,src=null,terms=modWorldJobs.expectations(w,t,x)){
 const individual=x.id||x.name;
 const skills=modCoreStrategy.staff20({manager:x.rating,boss20:x,formSeed:individual});
 const traits=modCoreStrategy.traits22(x,x.style),gap=terms.level-standing;
 const project=(t.facilities?.training||0)*.35+(t.academy||0)*skills.youth/230;
 let interest=12+project+hall32.affinity(w,x.id,t.id)-(src||x.source32?traits.loyalty*.13:0)-gap*(.78+traits.ambition/190)-13*Math.abs(x.style-target)+
  2*t.support20/100+modWorldJobs.wageInterest(individual,traits,contract.pay,terms.pay)+(contract.years-2)*traits.security/50;
 if(src)interest=Math.min(interest,moveInterest(w,t,src,x,contract,traits,standing,target));
 if(x.origin22&&x.origin22!==t.country)interest+=5*((hash(individual+'buitenland')%100)/100-.7);
 const roll=random(hash([w.seed,w.year,individual,t.id,'interesse'].join('/')))();
 return roll<1/(1+Math.exp(-interest/3));
}
function acceptsMove(w,t,src,offer){
 if(t===src||!canApproach(w,src,true))return false;
 return acceptsOffer(w,t,{...src.boss20,rating:src.manager,style:src.style},offer,modWorldJobs.prospectsLevel(w,t),targetStyle(t),src)
}
// Both employers have already agreed the terms. Close the old appointment
// before replacing it, so any final pay goes to the right person.
function takeCoach(w,t,src,now=true){
 const b=src.boss20,buy=now?b.deal21.buy:0;
 if(now){
  modWorldDeals.payroll21(w,modWorldDeals.portion11(w),src);
  if(buy){
   modWorldDeals.post20(t,'coach21',-buy);
   modWorldDeals.post20(src,'coach21',buy);
   modWorldDeals.settleSalary22(w,src);
  }
  b.deal21.released=true;
  const r=b.record22?.at(-1);
  if(r?.year===w.year&&r.club===src.id){r.shared=true;r.end34=w.day}
 }
 const {deal21,...person}=b;
 person.jobs=[...(b.jobs||[]),src.id];person.rating=src.manager;person.style=src.style;
 hall32.leave(w,b,now?'Overstap':'Overstap na contract');
 modWorldJobs.cover(w,src,w.year+Number(!now));
 if(w.hall32)w.hall32.watch=w.hall32.watch.filter(v=>v.c!==t.id&&v.id!==b.id&&v.c!==src.id);
 modWorldDeals.news20(w,'Trainers',b.name+' vertrekt bij '+src.name+' en tekent bij '+t.name+'. '+src.boss20.name+' neemt voorlopig over.',src.id);
 return person
}
function coachReview(w,t,place,expected,now=false){
 const start=w.year+Number(!now);
 if(!autonomous(w,t)||t.boss20?.year>w.year||!place||!expected)return null;
 if(now?(!t.boss20.caretaker21||!t.boss20.cover11||w.finished||modWorldCoachTalk.current(w,t.id)):t.coachReviewSeason===w.year)return null;
 if(!now)t.coachReviewSeason=w.year;
 t.clubStyle??=t.style??.5;
 const rng=random(hash([w.seed,w.year,t.id,'trainer'].join('/')));
 const patience=t.board20?.patience??.5;
 let shortfall=place-expected;
 const retires=!now&&retiring25(w,t.boss20);
 const agreement=t.boss20?.deal21;
 const dissatisfied=!now&&agreement?.until<=w.year&&modWorldJobs.declinesRenewal(w,t,modWorldDeals.draftCoach21(w,t,start));
 // Compare the finish to the available squad before paying severance.
 const recent=(t.boss20.record22||[]).filter(r=>r.club===t.id&&r.year<w.year&&!r.shared).slice(-2);
 const form=recent.reduce((s,r)=>s+(r.l-r.w)/Math.max(1,r.w+r.l+r.d),0)/Math.max(1,recent.length);
 const id=t.boss20.id,own=modWorldJobs.currentSpell(w,t);
 // Cap pressure from the inherited position at the successor's own
 // shortfall against expectations in this spell.
 if(own)shortfall=Math.min(shortfall,own.length>=7?own.reduce((n,r)=>n-r[5]/100,0):0);
 const review32=hall32.assessment(own?{form:{[id]:own}}:hall32.current(w),id).now;
 const rebuild=shortfall+form+(review32==null?0:(60-review32)*.016)+(.5-t.support20/100)*.75+(t.board20.immediate-.5);
 const cost=modWorldCoachFinance.severance(w,agreement);
 const threshold=1.5+2.6*patience+(cost>0?.6:0);
 const leaves=t.boss20.caretaker21||retires||dissatisfied||shortfall>0&&rebuild>=threshold&&t.cash>cost;
 if(!leaves||t.cash<=0&&!retires&&!dissatisfied)return null;
 const q=quality(t),target=targetStyle(t);
 const budget=now?interimBudget(w,t,q):null;
 const reserve=budget?.limit??Math.max(0,Math.min(t.cash*.10,t.cash-(retires||dissatisfied?0:cost),valueFrom(q)*.065));
 const affordable=[],g=w.globe20,board=t.board20;
 const standing=modWorldJobs.prospectsLevel(w,t,q);
 const occupied=new Set([...Object.values(w.teams).map(v=>v.boss20?.id),...Object.values(g.nations).map(v=>v.coach?.id)]);
 const applicants=new Map(g.coaches.filter(x=>!occupied.has(x.id)).map(x=>[x.id,x]));
 for(const row of w.hall32?.watch||[]){
  if(row.c!==t.id||row.stage<(now?2:3))continue;
  const src=w.teams[row.at],b=src?.boss20;
  if(src!==t&&b?.id===row.id&&canApproach(w,src,now))
   applicants.set(b.id,{...b,rating:src.manager,style:src.style,source32:src.id,buyout:now?b.deal21.buy:0});
 }
 for(let i=0;i<4;i++){
  const x=local25(w,t,i);
  if(!w.hall32?.people[x.id]&&!occupied.has(x.id)&&!applicants.has(x.id))applicants.set(x.id,x);
 }
 for(const x of applicants.values()){
  if(x.id==='me'||x.id===t.boss20.id||!Number.isFinite(x.rating))continue;
  if(now&&recentlyLeft(w,t,x))continue;
  if(!x.craft32){craft32.identity(x,x.rating,x.style)}
  const style=x.style??.5;
  const contract=modWorldDeals.draftCoach21(w,t,start,x);
  const upfront=Math.round(contract.pay*.04);
  const price=upfront+(x.buyout||0);
  if(price>reserve||budget&&!budget.fits(contract.pay,x.buyout||0))continue;
  const fit=modWorldJobs.suitability(w,t,x,style)-price/Math.max(1,reserve)*4;
  const track=w.hall32?.watch.find(v=>v.id===x.id&&v.c===t.id);
  affordable.push({...x,style,upfront,contract,fit:fit+(track?.stage||0)*board.skill*.45})
 }
 for(const x of affordable){
  const contract=x.contract;
  const individual=x.id||x.name;
  const money=(hash(individual+'geld')%100)/100,security=(hash(individual+'duur')%100)/100;
  const terms=modWorldJobs.expectations(w,t,x);
  const wageRatio=contract.pay/terms.pay;
  const autonomy=(hash(individual+'rol')%100)/100;
  x.fit+=Math.max(-8,Math.min(3,Math.log(wageRatio)*money*7))+(contract.freedom-1)*autonomy*3+(contract.years-2)*security*3;
  x.accept25=acceptsOffer(w,t,x,contract,standing,target,now&&x.source32?w.teams[x.source32]:null,terms);
 }
 const best=affordable.filter(x=>x.accept25).sort((a,b)=>b.fit-a.fit||String(a.id).localeCompare(String(b.id))).find(x=>
  modWorldDeals.coachPermit11(w,t,x.upfront+(x.buyout||0)+(retires||dissatisfied?0:cost),x.contract.pay).ok);
 if(!best&&(now||!retires&&!dissatisfied))return null;
 const old=t.boss20;
 if(w.hall32&&best){
  const interviews=affordable.filter(z=>w.hall32.watch.some(v=>v.c===t.id&&v.id===z.id&&v.stage>=(now?2:3)));
  for(const z of interviews)if(z.id===best.id||!z.accept25&&z.fit>=best.fit){
   (w.hall32.offers??=[]).unshift([w.year,t.id,z.id,z.contract.pay,z.id===best.id]);
  }
  if(w.hall32.offers)w.hall32.offers=w.hall32.offers.filter(r=>r[0]>=w.year-1)
  if(!best.source32)w.hall32.watch=w.hall32.watch.filter(v=>v.c!==t.id&&v.id!==best.id);
 }
 const moved=best?.source32?takeCoach(w,t,w.teams[best.source32],now):null;
 if(now)modWorldDeals.payroll21(w,modWorldDeals.portion11(w),t);
 hall32.leave(w,old,retires?'Pensioen':old.caretaker21?'Einde interim':dissatisfied?'Vrijwillig vertrek':'Ontslag');
 modWorldDeals.managerExit21(w,t,!retires&&!dissatisfied&&shortfall>0);
 if(old&&!old.caretaker21&&old.id!=='me'){
  (old.jobs??=[]).push(t.id);old.rating=t.manager;old.style=t.style;
  if(!retires&&!g.coaches.some(x=>x.id===old.id))g.coaches.push(old)
 }
 if(old.caretaker21)modWorldJobs.standDown(w,t);
 if(!best){
  // A real departure without a successor is covered by the club's own staff.
  modWorldJobs.cover(w,t,start);
  modWorldDeals.news20(w,'Trainers',old.name+(retires?' gaat met pensioen.':' vertrekt bij '+t.name+'.')+' Assistent '+t.boss20.name+' neemt voorlopig over bij '+t.name+'.',t.id);
  return t.coachAppointment
 }
 g.coaches=g.coaches.filter(x=>x.id!==best.id);
 t.boss20=moved||{craft32:best.craft32,values32:best.values32,learn32:best.learn32,book18:best.book18,record22:best.record22,reputation:best.reputation,origin22:best.origin22,id:best.id||'M'+t.id+'-'+w.year,name:best.name,age:best.age||36+Math.floor(rng()*19),jobs:best.jobs||[],wins:best.wins||0,cups:best.cups||0};
 t.boss20.year=start;t.boss20.earned21=modWorldFinance.round9(((moved||best).earned21||0)+best.upfront);
 const repertoire=modCoreFormations.layouts18(t.boss20);
 const familiar=repertoire.slice().sort((a,b)=>b.uses-a.uses)[0];
 if(familiar)t.formation=structuredClone(familiar.points);
 else delete t.formation;
 delete t.shapeName22;
 t.boss20.deal21=best.contract;
 if(now){
  modWorldCoachFinance.start(w,t,best.contract);
  modWorldPlayerDialogue.handover(w,t)
 }
 modWorldDeals.news20(w,'Trainers',t.name+' stelt '+best.name+' aan na '+(retires?'het pensioen':old.caretaker21?'de interim-periode':dissatisfied?'het vertrek':'het ontslag')+' van '+(old?.name||'de trainer')+'.',t.id);
 const record={year:start,day:now?w.day:0,name:best.name,previous:t.manager,rating:best.rating,style:best.style,fee:best.upfront,reason:retires?'Pensioen':old.caretaker21?'Einde interim':dissatisfied?'Vertrek na het seizoen':'Resultaat onder verwachting'};
 if(best.source32)Object.assign(record,{id:best.id,from:best.source32,buyout:best.buyout});
 t.cash-=best.upfront;flow(t,'coach',best.upfront);t.manager=best.rating;t.style=best.style;t.coachAppointment=record;
 t.coachingHistory??=[];t.coachingHistory.unshift(record);return record;
}
function interimSearch(w){
 if(!w.day||w.day%7||w.finished||w.day>=finals16(w))return;
 let changed=false;
 for(const t of Object.values(w.teams)){
  const b=t.boss20;
  if(!b?.caretaker21||!b.cover11||t.policy21||t.insolvent22||t.pending22)continue;
  const since=t.coachAppointment?.year===w.year?t.coachAppointment.day||0:0;
  if(w.day-since<10+Math.round(t.board20.patience*15))continue;
  const r=modWorldCoachTalk.current(w,t.id);
  if(r&&w.day<=r.until)continue;
  const order=modWorldCompetitions.standings(w,t.country,t.division).map(v=>v.id);
  const appointment=coachReview(w,t,order.indexOf(t.id)+1,modWorldDeals.expected25(w,t,order),true);
  if(appointment)changed=true
 }
 if(changed)hall32.sync(w)
}
function reviewCoaches(w,joining=null){
 // An unregistered club has no sporting rank or performance review. Keep
 // the manager's own decision to retire or decline an expiring contract.
 // An unaffiliated paid appointment still requires the ordinary permits.
 for(const t of Object.values(w.teams)){
  const b=t.boss20;
  if(!t.pending22||!b||b.year>w.year||t.insolvent22||t.withdrawn22===w.year||
    t.policy21||t.id===joining||t.id===w.owner21?.active||b.id==='me'||
    t.id===w.private21?.next?.club||w.jobOffer?.signed&&w.jobOffer.id===t.id||
    t.coachReviewSeason===w.year)continue;
  t.coachReviewSeason=w.year;
  if(!retiring25(w,b))continue;
  hall32.leave(w,b,'Pensioen');
  modWorldJobs.cover(w,t,w.year+1);
  modWorldDeals.news20(w,'Trainers',b.name+' gaat met pensioen. Assistent '+t.boss20.name+' neemt voorlopig over bij '+t.name+'.',t.id);
 }
 for(const tiers of Object.values(w.pyramid))for(const order of tiers){
  order.forEach((id,i)=>{if(id!==joining)coachReview(w,w.teams[id],i+1,modWorldDeals.expected25(w,w.teams[id],order))});
 }
}

// Stable identity and a record of what was actually observed. A referee's
// score, rather than a penalty shoot-out tally, is used for points per game.
const traits22=modCoreStrategy.traits22;
function summary22(b){
 const a=b?.record22||[];
 const total=k=>a.reduce((n,r)=>n+(r[k]||0),0);
 const games=total('w')+total('d')+total('l'),measured=total('measured'),owned=total('owner');
 return {games,measured,owned,years:new Set(a.map(r=>r.year)).size,w:total('w'),d:total('d'),l:total('l'),gf:total('gf'),ga:total('ga'),euro:total('euro'),young:total('young'),xgf:total('xgf')/1000,xga:total('xga')/1000,ppg:games?(3*total('w')+total('d'))/games:null};
}
function match22(w,t,opponent,f,s,played){
 const b=t.boss20;if(!b||f.type==='intl'||f.type==='friendly')return;
 const rec=b.record22??=[];
 let r=rec.at(-1);
 if(!r||r.year!==w.year||r.club!==t.id||r.end34!=null){
  const c=b.id==='me'?w.private21?.contract:b.deal21;
  r={year:w.year,club:t.id,name:t.name,tier:t.division,w:0,d:0,l:0,gf:0,ga:0,owner:0,euro:0,xgf:0,xga:0,measured:0,base:0,opposition:0,young:0,style:t.style,rep:Math.round(b.reputation??t.manager),pay:c?.pay,until:c?.until,form:modCoreFormations.label21(modCoreFormations.teamForm(t))};
  rec.push(r);
 }
 if(t.policy21){
  f.boss22=b.id;
  (f.trainers22??={})[t.id]=b.id;
 }
 if(f.human22===t.id&&b.id!=='me'){r.owner++;return}
 const a=f.sc[s],z=f.sc[1-s];
 r[a>z?'w':a<z||f.forfeit14?.double?'l':'d']++;r.gf+=a;r.ga+=z;
 r.base+=Math.round(quality(t)||0);r.opposition+=Math.round(quality(opponent)||0);
 if(f.type==='euro')r.euro++;
 if(played?.expected&&played.stats){
  r.xgf+=played.expected[s][1];r.xga+=played.expected[1-s][1];r.measured++;
 }
}
function year22(w,t,standing,titles,score){
 const b=t.boss20,r=b?.record22?.at(-1);
 if(!r||r.year!==w.year||r.club!==t.id)return b&&modWorldJobs.currentSpell(w,t)?{score:0,wins:0,awards:0}:{score,wins:w.globe20.clubs[t.id]?.w||0,awards:titles.length};
 const all=w.globe20.clubs[t.id]||{},games=r.w+r.d+r.l;
 const shared=!!r.owner||games!==(all.w||0)+(all.d||0)+(all.l||0);
 Object.assign(r,{place:standing.place,next:standing.next,goal:modWorldBoard.currentGoal45(w,t,standing.division)?.label||null,ownerGoal45:t.policy21?.goal||null,titles,shared});
 // In shared seasons only the coach's own games count. Relative strength
 // remains context for the result, never a multiplier on the pitch.
 const personal=shared?(games?((r.w-r.l)*2+(r.opposition-r.base)*.05)/games:0):score;
 return {score:personal,wins:r.w,awards:shared?0:titles.length}
}
function coachForecast22(w,t){
 const latest=w.fixtures.filter(f=>f.type!=='intl'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 const next=latest.find(f=>!f.sc),prev=latest.filter(f=>f.sc).at(-1);
 function preview(){
  if(!next)return 'Geen volgend duel gepland.';
  const i=Number(t.id===next.a),opp=w.teams[i?next.h:next.a];
  if(!opp)return 'De tegenstander is nog niet bekend.';
  const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
  if(fit.length<5)return 'Tegen '+opp.name+' heb ik op dit moment maar '+fit.length+' beschikbare spelers. Eerst de bezetting op orde brengen.';
  const recent=modWorldOpposition.report(w,opp.id,modWorldOpposition.cutoff(w,next)).summary;
  const difference=(t.prestige??50)-(opp.prestige??50);
  const stakes=modWorldStakes.fixtureStakes(w,next)?.[i],context=modWorldStakes.matchContext(w,next)?.[i];
  const urgency=stakes?.draw==='needWin',guard=stakes?.draw==='enough';
  const style=traits22(t.boss20,t.style);
  const thin=fit.slice(0,5).sort((a,b)=>a.fit-b.fit)[0];
  const tactic=urgency?'We moeten naar voren, ook als dat ruimte kost.':guard?'Ik wil rugdekking houden en hoef geen late risico’s te nemen.':difference>6?'We hebben meer kwaliteit. Ik wil het initiatief nemen.':difference< -6?'Zij zijn op papier sterker. Ik wil vanuit een compact blok uitbreken.':style.risk>55?'Ik wil druk zetten met één speler achter de bal.':'Ik kies voor een gesloten as en een geduldige opbouw.';
  const task=recent?'In '+(recent.games===1?'één duel':recent.games+' duels')+' kwamen ze '+recent.on+' keer op doel. De bal raakte bij '+recent.banks+' van hun '+recent.turns+' zetten de lange band.':'Er zijn nog geen gemeten duels van deze tegenstander.';
  return [opp.name+' · '+(stakes?.label||context?.label||'Volgend duel')+'.',tactic,task,'Basisvorm · '+modCoreFormations.label21(modCoreFormations.teamForm(t))+'.',thin.fit<80?thin.name+' is '+Math.round(thin.fit)+'% fit. '+(fit.length>5?'Ik overweeg een wissel.':'Ik mis een fitte reserve.'):fit.length+' spelers zijn nu beschikbaar.'].join(' ');
 }
 function report(){
  if(!prev)return 'Nog geen wedstrijd gespeeld.';
  if(prev.forfeit14)return 'Reglementaire uitslag · '+prev.sc.join('–')+'. '+prev.forfeit14.reason;
  const i=Number(prev.a===t.id),own=prev.sc[i],opp=prev.sc[1-i],a=prev.stats?.[i],b=prev.stats?.[1-i],x=prev.expected;
  const facts=['Tegen '+(w.teams[i?prev.h:prev.a]?.name||'de tegenstander')+' werd het '+own+'–'+opp+'.'];
  if(prev.human22===t.id)facts.push('Je bestuurde de schijven zelf. Dit duel telt apart.');
  else if(prev.trainers22?.[t.id]!==t.boss20.id)facts.push('Ik kan de keuzes van de trainer van toen niet beoordelen.');
  if(a&&b){
   facts.push('Pogingen op doel · '+a[3]+' van '+a[2]+' voor, '+b[3]+' van '+b[2]+' tegen.');
   if(x)facts.push('Geschatte xG '+(x[i][1]/1000).toFixed(2).replace('.',',')+' tegen '+(x[1-i][1]/1000).toFixed(2).replace('.',',')+'.');
   facts.push(b[3]>a[3]?'Ik zou onze dekking bij balverlies eerst bekijken.':a[2]>2*a[3]?'We krijgen de bal te weinig op doel. Ik wil meer tijd voor een vrije schotlijn.':a[2]===0?'Ik wil een extra aanspeelpunt voorin.':'Ik wil onze beste schotposities terugkijken.');
   const v=prev.performance?.[i]?.slice().sort((x,y)=>(y.goals||0)-(x.goals||0)||(y.saves21||0)-(x.saves21||0)).find(p=>p.goals||p.saves21);
   if(v)facts.push(v.name+' · '+(v.goals||0)+(v.goals===1?' goal':' goals')+' en '+(v.saves21||0)+(v.saves21===1?' doelreddend blok.':' doelreddende blokken.'));
  }else facts.push('Er zijn geen schotgegevens voor dit duel.');
  return facts.join(' ');
 }
 return {next,prev,preview:preview(),report:report()};
}

return {canApproach,recentlyLeft,interimBudget,acceptsMove,takeCoach,interimSearch,entrant25,local25,practice25,learn25,retiring25,traits22,summary22,match22,year22,coachForecast22,coachReview,reviewCoaches,styleName};
})();
