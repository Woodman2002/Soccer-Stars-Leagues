function answerFriendly(w,yes){
 const invite=w.invitation;if(!invite||w.day>invite.until)return false;
 if(yes&&!bookFriendly(w,invite.club,invite.day,!!invite.away))return false;
 w.invitation=null;return true;
}
const reservedClubDates=[...cupDays,...euDays,153,157,161];
function enoughForFriendly(w,t){
 return !!t&&(!t.pending22||modWorldTraining.preparing42(w,t))&&!t.insolvent22&&
  modWorldCompetitions.eligible22(w,t)&&t.roster.filter(p=>playable(w,t,p)).length>=5;
}
function validFriendly22(w,f){
 if(modWorldInternational.practice49(f)&&f.day===w.day){
  const pool=modWorldInternational.pool42(w);
  return [f.h,f.a].every(id=>modWorldInternational.generateNational(w,id,pool[id.slice(1)]||[]).roster.length>=5);
 }
 return f.type!=='friendly'||[f.h,f.a].every(id=>enoughForFriendly(w,w.teams[id]));
}
function cancelFriendly22(w){
 // A player can become unavailable between accepting a friendly and kickoff.
 for(const f of w.fixtures)if(f.day===w.day&&!f.sc&&!validFriendly22(w,f)){
  w.fixtures=w.fixtures.filter(x=>x!==f);
  if(modWorldInternational.practice49(f)){
   const name=id=>modDataNations.byCode[id.slice(1)].n;
   note(w,'De oefeninterland tussen '+name(f.h)+' en '+name(f.a)+' vervalt wegens te weinig inzetbare spelers.');continue;
  }
  w.friendlyCount=Math.max(0,(w.friendlyCount||0)-1);
  note(w,'Het oefenduel tussen '+w.teams[f.h].name+' en '+w.teams[f.a].name+' vervalt wegens te weinig inzetbare spelers.');
 }
}
// Build one temporary index for a planner or a single decision. Never
// cache this across a booking, a roster change or an official draw.
function friendlySchedule(w){
 const dates=new Map(),booked=new Map(),ready=new Map();
 for(const f of w.fixtures){
  if(f.withdrawn22||f.type==='intl')continue;
  for(const id of [f.h,f.a]){
   if(!dates.has(id))dates.set(id,[]);
   dates.get(id).push(f.day);
   if(f.type==='friendly'){
    if(!booked.has(id))booked.set(id,[]);
    booked.get(id).push(f.day);
   }
  }
 }
 const gap=(id,day)=>(dates.get(id)||[]).reduce((d,n)=>Math.min(d,Math.abs(n-day)),Infinity);
 function reason(day,id=w.club){
  if(modWorldDeals.world42(w)!==w||w.unemployed20||w.custom||w.finished)return 'Geen planningsbevoegdheid';
  if(!Number.isInteger(day)||day<=w.day||day<2||day>156)return 'Buiten de speelperiode';
  if(!ready.has(id))ready.set(id,enoughForFriendly(w,w.teams[id]));
  if(!ready.get(id))return 'Geen geldige selectie van vijf';
  const pre=day<=17;
  if(!pre){
   if(reservedClubDates.some(d=>Math.abs(day-d)<3))return 'Beker- of Europese speelruimte';
   if([[39,44],[68,73],[96,98]].some(([start,end])=>day>=start-2&&day<=end+2))return 'Interlandperiode';
  }
  const games=(booked.get(id)||[]).filter(n=>(n<=17)===pre);
  if(games.length>=(pre?3:4))return pre?'Al drie oefenduels':'Al vier oefenduels na de voorbereiding';
  if(!pre&&games.some(n=>Math.abs(day-n)<14))return 'Binnen twee weken van ander oefenduel';
  if(gap(id,day)<3)return 'Twee rustdagen nodig';
  return '';
 }
 const can=(opp,day)=>opp!==w.club&&!reason(day)&&!reason(day,opp);
 return {reason,can,gap};
}
function friendlyDateOpen(w,day){
 return !friendlySchedule(w).reason(day);
}
function canPlanFriendly(w,opp,day){
 return friendlySchedule(w).can(opp,day);
}
const requestFor=(w,club)=>w.friendlyRequests?.find(x=>x.club===club);
// Only an accepted invitation, a confirmed counter or a club decision can book.
function bookFriendly(w,opp,day,away){
 if(typeof away!=='boolean'||!canPlanFriendly(w,opp,day))return false;
 fixture(w,day,away?opp:w.club,away?w.club:opp,'friendly',day<=17?'Voorbereiding':'Oefenduel');
 w.friendlyCount=(w.friendlyCount||0)+1;
 note(w,'Oefenduel gepland · '+dateLabel(w,day)+' '+(away?'uit':'thuis')+' tegen '+w.teams[opp].name);
 // A booking takes precedence, a request itself occupies neither date.
 const agenda=friendlySchedule(w);
 const keep=x=>{
  if(x.club!==opp&&agenda.can(x.club,x.day))return true;
  if(x.day!==day||x.club!==opp)note(w,'Het voorstel van '+dateLabel(w,x.day)+' tegen '+w.teams[x.club].name+' vervalt door de nieuwe afspraak.');
  return false;
 };
 if(w.invitation&&!keep(w.invitation))delete w.invitation;
 if(w.friendlyRequests?.length)w.friendlyRequests=w.friendlyRequests.filter(keep);
 return true;
}
function cancelFriendly(w,id){
 if(w.unemployed20||w.finished||modWorldDeals.world42(w)!==w)return false;
 const f=w.fixtures.find(x=>x.id===id);
 if(!f||f.type!=='friendly'||f.sc||f.day<=w.day||![f.a,f.h].includes(w.club))return false;
 w.fixtures=w.fixtures.filter(x=>x!==f);w.friendlyCount=Math.max(0,(w.friendlyCount||0)-1);
 note(w,'Oefenduel met '+w.teams[f.h===w.club?f.a:f.h].name+' op '+dateLabel(w,f.day)+' afgezegd.');
 return true;
}
function requestFriendly(w,club,day,away=false,counter=false,later=false){
 if(typeof away!=='boolean'||day<=w.day+1||!canPlanFriendly(w,club,day)||requestFor(w,club))return false;
 const incoming=w.invitation?.club===club&&w.invitation;
 if(!!incoming!==counter||incoming&&(incoming.until<w.day||day===incoming.day&&away===!!incoming.away))return false;
 const proposal={club,day,away,due:w.day+1};
 const clock=modWorldMarket.clock346;
 if(later){
  const at=clock.now(w)+clock.delay(w,w.club,club,'friendly');
  if(at>=clock.midnight)return false;
  proposal.due=w.day;proposal.at346=at;
 }
 if(incoming){
  proposal.origin={club,day:incoming.day,away:!!incoming.away};
  delete w.invitation;
 }
 (w.friendlyRequests??=[]).push(proposal);
 note(w,(incoming?'Tegenvoorstel':'Aanvraag')+' verstuurd aan '+w.teams[club].name+' voor '+dateLabel(w,day)+' · antwoord op '+dateLabel(w,proposal.due)+(later?' om '+clock.show(proposal.at346):'')+'.');
 return true;
}
function replyFriendly(w,club,accept){
 if(w.unemployed20||w.finished||modWorldDeals.world42(w)!==w)return false;
 const x=requestFor(w,club);
 if(!x||accept&&(x.due!=null||!(x.until>=w.day)||!bookFriendly(w,club,x.day,x.away)))return false;
 w.friendlyRequests=w.friendlyRequests.filter(item=>item!==x);
 if(!accept)note(w,(x.due!=null?'Aanvraag ingetrokken':'Tegenvoorstel afgewezen')+' · '+w.teams[club].name+' op '+dateLabel(w,x.day)+'.');
 return true;
}
// Success means a booking or a counterproposal. Never replace an active
// negotiation. Only the time of the assessment differs from a morning reply.
function planFriendly(w,club,day,away=false){
 if(typeof away!=='boolean'||requestFor(w,club)||w.invitation?.club===club||!canPlanFriendly(w,club,day))return false;
 const x={club,day,away};
 const messages=[];
 const ok=reviewFriendly(w,x,messages);
 for(const msg of messages)note(w,msg);
 return ok;
}
function reviewFriendly(w,x,messages){
  const {club,day,away}=x,agenda=friendlySchedule(w),name=w.teams[club].name;
  // Seek an alternative only for a real scheduling issue. With exactly
  // two days of rest, prefer a nearby date with more rest for both sides.
  const possible=agenda.can(club,day);
  const rest=d=>Math.min(agenda.gap(club,d),agenda.gap(w.club,d));
  const alternatives=[];
  if(!possible||rest(day)===3){
   for(let d=Math.max(day-3,w.day+2);d<=day+3;d++){
    if(d===day||!agenda.can(club,d)||possible&&rest(d)<=rest(day))continue;
    alternatives.push(d);
   }
  }
  if(alternatives.length){
   alternatives.sort((a,b)=>Math.abs(a-day)-Math.abs(b-day)||rest(b)-rest(a)||a-b);
   x.origin={club,day,away};x.day=alternatives[0];x.until=x.day-1;delete x.due;
   x.reason=possible?'Meer rust tussen de wedstrijden':'De oorspronkelijke datum is niet meer beschikbaar';
   messages.push(name+' stelt '+dateLabel(w,x.day)+' voor in plaats van '+dateLabel(w,day)+'. '+x.reason+'. Reageer uiterlijk op '+dateLabel(w,x.until)+'.');
   if(!w.friendlyRequests?.includes(x))(w.friendlyRequests??=[]).push(x);
  }else if(!possible||!bookFriendly(w,club,day,away)){
   if(w.friendlyRequests)w.friendlyRequests=w.friendlyRequests.filter(item=>item!==x);
   note(w,name+' kan het oefenduel van '+dateLabel(w,day)+' niet spelen · '+(agenda.reason(day,club)||agenda.reason(day)) +'.');
   return false;
  }
  return true;
}
function reviewFriendlies(w,messages){
 for(const x of w.friendlyRequests.slice()){
  if(x.due!=null&&x.due<=w.day&&x.at346==null&&w.friendlyRequests.includes(x))reviewFriendly(w,x,messages);
 }
}
