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
// Compare the work done, the proposed football and the employer's actual
// circumstances. The ranking and the overall trainer rating are not inputs.
function suitability(w,t,b,style=b.style??.5){
 const board=t.board20,q=quality(t),identity=t.clubStyle??t.style;
 const skills=b.craft32||craft32.scores(b.id,55),track=modWorldCoachRecord.track(w,b.id);
 const record=(b.record22||[]).slice(-5);
 const games=record.reduce((s,x)=>s+x.w+x.d+x.l,0);
 const level=games?record.reduce((s,x)=>s+x.opposition,0)/games:50;
 const experience=clamp((level-q)*.15,-4,4)*Math.min(1,games/16);
 const expectations=clamp((q-55)*.17,-3,6)*(1-Math.min(1,games/24));
 const focus=(skills.youth-55)*board.youth+(skills.social-55)*board.immediate+
  ((identity<.4?skills.defence:identity>.6?skills.attack:skills.adapt)-55)*.6;
 const opinion=(noise(w,t,b.id,'inschatting')-.5)*(1-board.skill)*12;
 return (track-50)*.36+experience-expectations+clamp(focus*.07,-4,4)
  +hall32.affinity(w,b.id,t.id)+opinion-7*Math.abs(style-identity)
}
function prospects25(w,t,reputation,expected,place){
 const b=t.boss20,d=b?.deal21,a=modCoreStrategy.traits22(b||{id:t.id},t.style);
 const expires=d&&d.until<=w.year;
 const turnover=!!(b?.caretaker21||modWorldCoachMarket.retiring25(w,b,b?.age+1)||expires&&(
  d.pay<modWorldDeals.wageBase21(w,t)*.73||(b.reputation??t.manager)>quality(t)+9&&t.board20.ambition<.4&&t.support20<60||
  d.freedom===0&&Math.abs((t.clubStyle??t.style)-t.style)>.32)&&a.loyalty<Math.min(96,40+a.ambition*.55));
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
 const reason=interim?'Interim-trainer in functie':urgent?'Bestuur overweegt direct ingrijpen':turnover?'Mogelijk vertrek na dit seizoen':'Onder de sportieve verwachting';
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
function dismissal(w){
 if(w.custom||!w.finished||w.unemployed20||w.owner21?.active===w.club||w.quit20||w.private21?.resign)return null;
 const me=w.teams[w.club],r=boardReport(w),c=w.private21?.contract;
 const own=(me.boss20?.record22||[]).filter(x=>x.club===w.club&&x.year===w.year);
 const games=own.reduce((n,x)=>n+x.w+x.d+x.l,0);
 if(c?.until<=w.year&&w.private21.next?.club!==w.club||r.played<10||games<7||r.goals[0].met)return null;
 const pressure=r.rank-r.plan.place,injured=me.roster.filter(p=>p.injuredUntil>w.day).length;
 const cost=c?.until>w.year?(c.fullExit?c.pay*(c.until-w.year):c.exit):0;
 const threshold=48-13*r.patience-Math.min(6,injured*1.5)-Math.min(6,cost/Math.max(1,c?.pay||0)*2);
 if(pressure<3||r.trust>threshold)return null;
 return 'Het bestuur beëindigt je contract na plaats '+r.rank+' en een vertrouwen van '+r.trust+'/100.';
}
function cover(w,t,year=w.year,initial=false){
 const id='I'+t.id+'-'+year+'-'+w.day;
 t.manager=modWorldCoachMarket.entrant25(w,id);
 t.style=t.clubStyle??t.style;
 t.boss20={id,...modWorldCoachRecord.person(w,t,id),age:44,year,jobs:[],caretaker21:true,cover11:true};
 modWorldPlayerDialogue.handover(w,t,initial);
 if(year===w.year)t.boss20.deal21=modWorldDeals.interimContract22(w,t);
 t.coachAppointment={year,day:year===w.year?w.day:0,name:t.boss20.name,rating:t.manager,style:t.style,fee:0,reason:'Interim na vertrek'};
 (t.coachingHistory??=[]).unshift(t.coachAppointment)
}
function clearDesk(w){
 modWorldTraining.releaseTraining12(w);
 for(const o of w.offers||[])modWorldMarket.logBid(w,o,'Trainer vertrokken');
 Object.assign(w,{watchlist:[],offers:[],saleListings:{},incoming:null,scout:null});
 for(const k of ['inbox28','follow28','pitches28','invitation'])delete w[k];
 const a=w.private21;
 if(a){delete a.invite;delete a.resign;a.extra={}}
}
function changeEmployer(w,destination,reason,now=false){
 const from=w.teams[w.club],to=w.teams[destination],free=w.unemployed20;
 const rating=free?.rating??from.manager,personal=free?.boss||from.boss20;
 const year=w.year+Number(!now),day=now?w.day:0;
 if(!free){
  if(w.year-from.boss20.year>=5&&from.boss20.cups>=2)from.iconCoach20=true;
  from.support20=Math.max(2,from.support20-(reason?1:from.iconCoach20?10:4));
  cover(w,from,year)
 }
 const prev=to.boss20;
 if(prev){
  hall32.leave(w,prev,prev.caretaker21?'Einde interim':prev.deal21?.until<=w.year&&!now?'Einde contract':'Vervangen door opvolger');
  if(!prev.caretaker21&&prev.id!=='me'&&!modWorldCoachMarket.retiring25(w,prev)&&!w.globe20.coaches.some(x=>x.id===prev.id))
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
 modWorldPlayerDialogue.handover(w,to);
}
function apply15(w,id){return modWorldCoachTalk.apply(w,id)}
function coachInterest(w){return modWorldCoachTalk.daily(w,prospects25)}
return {reputation17,apply15,openings15,changeEmployer,coachInterest,dismissal,vacancies,vacancy,allowed,cover,clearDesk,suitability};
})();
