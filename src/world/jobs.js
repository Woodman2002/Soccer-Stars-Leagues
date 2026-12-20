// world/jobs.js
const modWorldJobs=(()=>{
const {budgetForecast}=modWorldFinance;
const {quality}=modCorePlayers;
const {hash}=modCoreRandom;
const {boardReport}=modWorldBoard;

function squad17(t){
 const five=t.roster.map(modCorePlayers.overall).sort((a,b)=>b-a).slice(0,5);
 if(!five.length)return t.prestige; return five.reduce((sum,n)=>sum+n,0)/five.length;
}
function reputation17(w,report=boardReport(w)){
 if(w.unemployed20)return Math.max(1,(w.unemployed20.boss?.reputation??w.unemployed20.rep??w.unemployed20.rating)-Math.min(6,(w.year-w.unemployed20.year)*1.1));
 const t=w.teams[w.club],level=squad17(t),reliability=Math.min(1,report.played/10);
 const recent=w.history.slice(0,3).reduce((sum,h,i)=>{
  if(h.withdrawn11||h.unemployed20)return sum;
  const change=h.nextDivision<h.division?2.3:h.nextDivision>h.division?-2:h.rank===1?1.8:0;
  return sum+(change+((h.board?.trust??50)-50)*.035)*[1,.6,.35][i];
 },0);
 const last=Math.max(-4,Math.min(4,recent));
 const results=((w.target-report.rank)*1.45+(report.trust-50)*.095)*reliability;
 const levelFit=Math.max(-2.5,Math.min(2.5,(t.manager-level)*.12));
 return Math.max(1,Math.min(99,(t.boss20?.reputation??level)*.74+.26*level+results+last+levelFit));
}
// Clubs opening a vacancy assess recent finish, squad strength and wage resources.
function prospects25(w,t,reputation,expected,place){
 const b=t.boss20,d=b?.deal21,a=modCoreStrategy.traits22(b||{id:t.id},t.style);
 const expires=d&&d.until<=w.year;
 const turnover=!!(b?.caretaker21||modWorldCoachMarket.retiring25(w,b,b?.age+1)||expires&&(
  d.pay<modWorldDeals.wageBase21(w,t)*.73||(b.reputation??t.manager)>quality(t)+9&&t.board20.ambition<.4&&t.support20<60||
  d.freedom===0&&Math.abs((t.clubStyle??t.style)-t.style)>.32)&&a.loyalty<Math.min(96,40+a.ambition*.55));
 const gap=place-expected;
 const candidate=w.unemployed20?{boss20:w.unemployed20.boss,manager:w.unemployed20.rating}:w.teams[w.club];
 const skills=modCoreStrategy.staff20(candidate),board=t.board20;
 const profile=(skills.youth-candidate.manager)*board.youth+(skills.management-candidate.manager)*board.immediate;
 const level=.56*reputation+.44*candidate.manager+.24*profile;
 const need=.7*squad17(t)+.3*(t.rep20?.sport??t.prestige);
 const change=hash([w.seed,w.year,t.id,candidate.boss20?.id,'interesse bestuur'].join('/'))/4294967296;
 const opinion=level-need+hall32.affinity(w,'me',t.id)+(1-board.skill)*(hash([w.seed,w.year,t.id,'inschatting'].join('/'))/4294967296-.5)*12+Math.max(0,gap)*board.immediate;
 return {turnover,change,opinion,gap,interest:(turnover||gap>=2)&&change<1/(1+Math.exp(-(opinion+3)/3))};
}
function vacancies(w){
 if(w.owner21?.active===w.club&&!w.unemployed20)return [];
 if(w.custom||!w.finished||w.private21?.next?.club===w.club)return [];
 if(w.jobOffer?.signed)return [{t:w.teams[w.jobOffer.id],reason:'Voorcontract getekend'}];
 const me=w.teams[w.club],record=boardReport(w);
 const reputation=reputation17(w,record);
 return Object.values(w.teams).filter(t=>!t.insolvent22&&!t.pending22&&t.id!==w.owner21?.active&&t!==me&&t.division<4&&t.cash>=0).map(t=>{
  const table=w.pyramid[t.country]?.[t.division]||[];
  const place=table.indexOf(t.id)+1;
  const expected=modWorldDeals.expected25(w,t,table);
  const x=prospects25(w,t,reputation,expected,place);
  return {t,place,expected,change:x.change,gap:squad17(t)-reputation,interested:x.interest,reason:place-expected>=2?'Onder de sportieve verwachting':'Trainer vertrekt na dit seizoen'};
 }).filter(x=>x.place>0&&x.interested)
 .filter(({t})=>{
  // A signed pre-contract was returned above. This is a new engagement.
  const current=w.private21?.contract,draft=modWorldDeals.draftCoach21(w,t,w.year+1,modWorldDeals.applicant10(w));
  const buy=current?.until>w.year&&!w.unemployed20&&!dismissal(w)?current.buy:0;
  const exit=t.boss20?.deal21?.until>w.year?t.boss20.deal21.exit||0:0;
  return modWorldDeals.coachPermit11(w,t,buy+exit,draft.pay).ok
 })
 .sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap)||a.change-b.change).slice(0,6);
}

// A board only breaks the contract after its final review. An interim contract
// keeps a career playable if no other board is prepared to appoint this coach.
function dismissal(w){
 if(w.owner21?.active===w.club)return null;
 if(w.custom||!w.finished||w.unemployed20)return null;
 const me=w.teams[w.club];
 // Offer the chance to rebuild when a licence hearing is pending.
 if(me.licence?.years>=4&&budgetForecast(w,me)?.closing<0)return null;
 const report=boardReport(w);
 if(report.played<14||report.rank-w.target<3||report.trust>48-13*(me.board20?.patience??.5)||report.goals[0].met)return null;
 // An open post elsewhere is not a condition for ending a contract.
 return 'Het bestuur beëindigt je contract na plaats '+report.rank+' en een vertrouwen van '+report.trust+'/100.';
}
function changeEmployer(w,destination,reason){
 const from=w.teams[w.club],to=w.teams[destination];
 if(to.boss20)hall32.leave(w,to.boss20,'Vervangen door opvolger');
 const rating=w.unemployed20?.rating||from.manager;
 const personal=w.unemployed20?.boss||from.boss20;
 if(to.boss20&&to.boss20.id!=='me'&&!modWorldCoachMarket.retiring25(w,to.boss20)&&!w.globe20.coaches.some(x=>x.id===to.boss20.id))w.globe20.coaches.push({...to.boss20,rating:to.manager,style:to.style});
 if(!w.unemployed20){
  const tenure=w.year-from.boss20.year+1;
  if(tenure>=6&&from.boss20.cups>=2)from.iconCoach20=true;
  from.support20=Math.max(2,from.support20-(reason?1:from.iconCoach20?10:4));
  from.boss20={id:'I'+from.id+w.year,name:'Interim-trainer',age:46,year:w.year+1,jobs:[]};
 }
 to.boss20={...personal,name:'Jij',id:'me',year:w.year+1,jobs:[...(personal?.jobs||[]),from.id]};
 if(to.iconCoach20)to.support20=Math.min(98,to.support20+8);
 const wasFree=!!w.unemployed20;delete w.unemployed20;
 w.jobHistory??=[];w.jobHistory.push({year:w.year+1,from:from.id,to:to.id,rating,reason:reason?'Ontslag':'Overstap'});
 // Appoint a caretaker from the former club's own staff until the next review.
 if(!wasFree){from.manager=modWorldCoachMarket.entrant25(w,from.boss20.id);
 from.coachAppointment={year:w.year+1,name:'Interim-trainer',previous:rating,rating:from.manager,style:from.clubStyle??from.style,fee:0,reason:'Vacature na vertrek van de trainer'};
 from.style=from.coachAppointment.style;
 (from.coachingHistory??=[]).unshift(from.coachAppointment)}
 to.clubStyle??=to.style;
 to.coachAppointment={year:w.year+1,name:'Jouw aanstelling',previous:to.manager,rating,style:to.style,fee:0,reason:'Aanbod ondertekend'};
 to.manager=rating;(to.coachingHistory??=[]).unshift(to.coachAppointment);
 w.club=to.id;w.watchlist=[];modWorldTraining.releaseTraining12(w);
}

function openings15(w){
 if(w.owner21?.active===w.club&&!w.unemployed20)return [];
 if(w.finished||w.custom||w.day<105||w.day>155||w.jobOffer?.signed||w.private21?.next)return [];
 const me=w.teams[w.club],r=boardReport(w),rep=reputation17(w,r);
 return Object.values(w.teams).filter(t=>!t.insolvent22&&!t.pending22&&t.id!==w.owner21?.active&&t!==me&&t.division<4&&t.cash>=0&&!(w.jobContacts||[]).includes(t.id)).map(t=>{
 const rows=modWorldCompetitions.standings(w,t.country,t.division),rank=rows.findIndex(x=>x.id===t.id)+1;
 const expected=modWorldDeals.expected25(w,t,rows.map(x=>x.id)),x=prospects25(w,t,rep,expected,rank);
 return {t,rank,gap:x.gap,score:x.gap-Math.abs(x.opinion)*.16};
 }).filter(x=>x.gap>=2).sort((a,b)=>b.score-a.score||a.rank-b.rank).slice(0,6);
}
function apply15(w,id){
 if(w.jobOffer||w.applications?.some(a=>a.state==='In behandeling')||!openings15(w).some(x=>x.t.id===id))return false;
 (w.applications??=[]).unshift({id,year:w.year,due:w.day+4,state:'In behandeling'});
 (w.jobContacts??=[]).push(id);return true;
}
function coachInterest(w){
 if(!w.hall32)hall32.sync(w);
 const application=w.applications?.find(a=>a.year===w.year&&a.state==='In behandeling');
 if(application){
  if(w.day<application.due){if(w.day%7===0)hall32.scout(w,prospects25,reputation17(w));return}
  const club=w.teams[application.id],me=w.teams[w.club],report=boardReport(w);
  const reputation=reputation17(w,report),level=squad17(club);
  const skills=modCoreStrategy.staff20(w.unemployed20?{manager:w.unemployed20.rating,boss20:w.unemployed20.boss}:me);
  const draft=modWorldDeals.draftCoach21(w,club,w.year+1,modWorldDeals.applicant10(w));
  const exit=club.boss20.deal21?.until>w.year?club.boss20.deal21.exit:0,buy=!w.unemployed20&&w.private21?.contract?.until>w.year?w.private21.contract.buy:0;
  const possible=!club.pending22&&!club.insolvent22&&modWorldDeals.coachPermit11(w,club,exit+buy,draft.pay).ok;
  const assessment=hall32.affinity(w,'me',club.id)+(application.fit21||0)+(club.board20.youth-.5)*(skills.youth-60)*.28+(club.board20.immediate-.5)*(skills.management-60)*.23+(club.iconCoach20?3:0)+(reputation-level)*1.6+((w.unemployed20?.rating||me.manager)-level)*.35+(w.unemployed20?0:report.trust-50)*.1;
  const accepted=possible&&assessment>=-2+(hash([w.seed,w.year,club.id,w.club,'gesprek'].join('/'))%600)/100-3;
  application.state=accepted?'Aanbod':'Afgewezen';
  if(accepted)w.jobOffer={id:club.id,until:w.day+5,signed:false};
  return club.name+(accepted?' biedt je een voorcontract aan.':' heeft je sollicitatie afgewezen.');
 }
 if(w.jobOffer&&w.day>w.jobOffer.until&&!w.jobOffer.signed){
 const a=w.applications?.find(x=>x.year===w.year&&x.id===w.jobOffer.id);if(a)a.state='Verlopen';delete w.jobOffer;
 }
 if(w.day>=105&&w.day%7===0)return hall32.scout(w,prospects25,reputation17(w));
}

return {reputation17,apply15,openings15,changeEmployer,coachInterest,dismissal,vacancies};
})();
