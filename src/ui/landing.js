// ui/landing.js
const modUiLanding=(()=>{
const version='3.0';
const {btn,esc}=modUiShared;
// The tile describes the career, including duties away from the active club.
// Keep it read-only so opening an older summary never advances the calendar.
// A founding number can refer to a different club in every career.
function teamMark49(t){
 if(!t)return;
 const {id,name,logo,founded21}=t;
 if(!founded21)return {id,logo,name};
 return {id,name,logo:logo||modUiShared.emblem22(founded21),founded21:{colour:founded21.colour,trim:founded21.trim}};
}
function summary31(w){
 const {dateLabel,ownPending}=modWorldCareer;
 const {byId}=modUiShared;
 const t=w.teams[modWorldDeals.ownerOnly21(w)?w.owner21.active:!w.unemployed20?w.club:null];
 const national=w.coach&&byId[w.coach],team=t||national;
 const role=national?'Bondscoach · '+national.name:'Vrije trainer';
 const division31=!t?role:w.custom?'Eigen competitie':t.country+' · '+(t.division===4?'Wachtkamer':'Divisie '+(1+t.division));
 function next(){
  if(w.private21?.first34)return 'Bekijk je eerste contract';
  const jobs=modWorldCoachTalk.active(w),job=jobs[0]||w.jobOffer;
  const employer=job&&w.teams[job.id];
  if(w.finished)return job?.signed&&employer?'Nieuw seizoen bij '+employer.name:'Seizoen afgerond';
  if(w.youthReply42?.length)return 'Vandaag · Reageer op de jeugdkeuze';
  let f=ownPending(w);
  if(!f)for(const match of w.fixtures){
   if(match.sc||match.day<=w.day||match.day>=(f?.day??Infinity))continue;
   if(modWorldDeals.ownerMatch21(w,match)||[match.h,match.a].some(id=>id===t?.id||id===national?.id))f=match;
  }
  // The next match and a response can both fall on the same day.
  // Read the same deadlines used by the calendar and the advance dialog.
  let deadline=f?.day??Infinity,decision='',withGame='',count=0;
  function due(day,title,together=title){
   if(!Number.isInteger(day)||day<w.day||day>end16(w)||day>deadline)return;
   if(day<deadline){deadline=day;count=0}
   if(!count){
    decision=title+(day===w.day?' · vandaag':' · t/m '+dateLabel(w,day));
    withGame=together;
   }
   count++;
  }
  for(const x of jobs.length?jobs:job?[job]:[]){
   if(x.signed||modWorldCoachTalk.waiting49(x)||!w.teams[x.id])continue;
   due(x.until,(jobs.length?'Trainersgesprek':'Trainersaanbod')+' · '+w.teams[x.id].name);
  }
  if(!w.custom){
   for(const bid of modWorldIncoming.both42(w))due(bid.until,'Bod op '+bid.name+' · '+w.teams[bid.owner].name);
   const name=id=>w.teams[id]?.name;
   const invite=!w.unemployed20&&w.invitation;
   if(invite&&name(invite.club))due(invite.until,'Uitnodiging '+name(invite.club),'Ook reageren op de uitnodiging van '+name(invite.club));
   if(!w.unemployed20)for(const x of w.friendlyRequests||[]){
    if(x.due==null&&name(x.club))due(x.until,'Oefenduel · tegenvoorstel van '+name(x.club));
   }
   const counters=(club,offers)=>{
    if(!name(club))return;
    for(const o of offers||[])if(o.state==='counter')due(o.expires,'Tegenbod'+(o.name?' voor '+o.name:'')+' · '+name(club));
   };
   if(!w.unemployed20)counters(w.club,w.offers);
   const other=w.owner21?.active;
   if(other&&(w.unemployed20||other!==w.club))counters(other,w.teams[other]?.offers22);
   // A historic header can lack the full rosters needed by calendarReplies.
   if(Array.isArray(w.teams[w.club]?.roster)){
    const labels={partner:'Samenwerking',rentRequest:'Verhuur',terms:'Onderhandeling',pre:'Voorcontract',settlement:'Afkoopsom',loan:'Huurvoorstel'};
    for(const x of modWorldCareer.calendarReplies(w,true)){
     due(x.day,(x.lender49?'Huur':labels[x.kind])+' · '+(x.name||name(x.club)));
    }
   }
  }
  const more=count>1?' · nog '+(count-1)+(count===2?' reactie':' reacties'):'';
  if(decision&&deadline!==f?.day)return decision+more;
  if(f){
   const side=f.type==='intl'?w.coach:modWorldDeals.ownerMatch21(w,f)?w.owner21.active:w.club;
   const own=w.teams[side]||byId[side],rival=f.h===side?f.a:f.h;
   const other=w.teams[rival]||byId[rival];
   const venue=f.h===side?'Thuis tegen ':'Uit bij ';
   if(own&&other)return (f.day===w.day?'Vandaag':dateLabel(w,f.day))+' · '+
    (side===team?.id?venue:own.name+' '+venue.toLowerCase())+other.name+(decision?' · '+withGame+more:'');
  }
  if(decision)return decision+more;
  return dateLabel(w)+' · '+(!t?'Bekijk de vacatures':!w.custom&&w.day>=end16(w)?'Seizoen afronden':'Bekijk je kalender');
 }
 return {team31:teamMark49(team),division31,next31:next()};
}
function colour31(node,t){
 if(!node||!t)return;
 node.style.setProperty('--team',modUiPrestige.color(t));
 node.style.setProperty('--ssl-trim',modUiPrestige.trim49(t));
}
// The same 4×4 illustration sheet as the career menu. Reserve its space
// even on a slow first load. The title and hint carry the accessible name.
function mode346(text,hint,tile,team){
 const pos=v=>100*v/3+'%';
 return '<i class="art346" aria-hidden="true" style="--x:'+pos(tile%4)+';--y:'+pos(Math.floor(tile/4))+'"></i>'+
  '<span>'+esc(text)+'<small>'+(team?modUiShared.crest(team)+' ':'')+esc(hint)+'</small></span>';
}
function landing(hasSaves,career=null){
 const {crest}=modUiShared;
 const team=career?.team31;
 const modes=[
  ['firstSteps','Zo speel je','Zelf proberen · 3 min',4],['setup:quick','Los duel','Tegen de computer',9],
  ['setup:training','Oefenveld','Oefen of meet je schot',0],['tacticsLab','Tactieklab','Teken je opstelling',1],
  ['setup:local','Samen spelen','Duel met z’n tweeën',13],['friendsCup','Vriendenbeker','Met 2 tot 6 spelers',8],
  ['setup:custom','Eigen competitie','4, 6 of 8 clubs',6],['setup:cup16','Landentoernooi','Speel voor je land',10]
 ];
 const art='<div class="art31" aria-hidden="true"><div class="turf31"><i></i></div><div class="disc31 rival31">★</div><div class="disc31 main31">'+(team?crest(team):'★')+'</div><div class="ball31"><svg viewBox="0 0 40 40"><path fill="#142135" d="M17 7 28 13 25 25 13 26 9 15ZM0 21 6 21 10 32 5 36ZM32 9 34 3 40 11 40 19 36 18ZM12 0 21 0 17 4ZM22 40 26 32 35 31 33 37Z"/><path stroke="#26364a" fill="none" d="M17 7V2M28 13 36 7M25 25 28 34M13 26 5 29M9 15 0 13"/></svg></div></div>';
 const season=career?'Seizoen '+career.year:'Clubcarrière';
 const feature='<section class="hero31" style="'+esc(modUiPrestige.palette346(team))+'">'+art+'<div class="copy31"><small>'+season+'</small><h1>'+esc(career?.club||'Kies je club')+'</h1><p>'+esc(career?.division31||'Bouw aan je eigen voetbalverhaal')+'</p></div>'+
 (career?.next31?'<div class="next31">'+esc(career.next31)+'</div>':'')+btn(career?'load:'+esc(career.id):'setup:career',(career?'Carrière hervatten':'Nieuwe carrière')+' <span aria-hidden="true">→</span>','primary')+'</section>';
 const tool=(key,path,text)=>btn(key,'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'+text);
 return '<div class="landing31">'+feature+
  '<div class="headline31"><h2>Speelmodi</h2>'+(career?btn('setup:career','＋ Nieuwe carrière','tiny'):'')+'</div>'+
  '<div class="modes31">'+modes.map(([id,text,hint,index])=>btn(id,mode346(text,hint,index))).join('')+'</div>'+
  '<div class="actions homeTools">'+tool('device','M3 9h4l5-5v16l-5-5H3z M16 9a5 5 0 0 1 0 6 M19 6a9 9 0 0 1 0 12','Geluid en bediening')+
  tool('help','M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14','Spelregels en uitleg')+'</div>'+
  '<section id="saves"></section><p class="bottomnote">'+version+' · <span id="offline">Offlinebestanden controleren…</span></p></div>';
}
return {landing,mode346,teamMark49,summary31,colour31,version};
})();
