// Use the same live list for the analysis, calendar and preparation shortcuts.
function agendaFixtures49(){
 return w.fixtures.filter(f=>owned(f)&&(!f.withdrawn22||f.sc)).sort((a,b)=>a.day-b.day);
}
function upcoming49(fixtures=agendaFixtures49()){
 return fixtures.filter(f=>!f.sc&&f.day>=w.day);
}
function programme49(f){
 if(f.type==='playoff'){
  const side=side49(f);
  return side===f.h?'Play-off om behoud':side===f.a?'Play-off om promotie':'Play-off';
 }
 if(f.type==='wait'&&!f.pool21&&!f.tie21)return 'Wachtkamer · '+(f.leg?'terugwedstrijd':'heenwedstrijd');
 if(f.type==='cup'&&!f.tie21&&f.stage>=3&&f.stage<=5)
  return fixtureName(f)+' · '+['Kwartfinale','Halve finale','Finale'][f.stage-3];
 if(f.type!=='euro')return fixtureName(f);
 const phase=f.stage<3?(Number.isInteger(f.group)?'Groep '+String.fromCharCode(65+f.group):'Groepsfase'):
  f.stage===5?'Finale':f.stage===4?'Halve finale · terugwedstrijd':'Halve finale · heenwedstrijd';
 return fixtureName(f)+' · '+phase;
}
// Use the score of the completed first game. A return has the opposite
// home side. Name the leader so the order of the current badges is immaterial.
function firstLeg49(f){
 if(!f.leg||!['euro','wait'].includes(f.type))return '';
 const first=w.fixtures.find(g=>g.id===f.leg&&g.type===f.type&&g.code===f.code&&
  g.h===f.a&&g.a===f.h&&g.day<=w.day&&g.day<f.day&&!g.withdrawn22);
 if(!Array.isArray(first?.sc)||first.sc.length!==2||!first.sc.every(Number.isInteger))return '';
 const [h,a]=first.sc;
 const score=Math.max(h,a)+'–'+Math.min(h,a)+(h===a?'':' voor '+name(h>a?first.h:first.a));
 return '<div class="firstLeg49"><span>Heenduel</span><strong>'+esc(score)+'</strong></div>';
}
function preparation49(){
 const pending=ownPending(w),next=upcoming49(),f=pending||next[0];
 const watch=modWorldDeals.ownerMatch21(w,f),resumed=continuing49(f);
 const dayLink=(g,label)=>'<button data-act="prepday49:'+esc(g.id)+'" class="prepDate49" aria-label="'+
  esc('Bekijk '+dateLabel(w,g.day)+' in de kalender · '+name(g.h)+' tegen '+name(g.a))+'">'+ico('calendar')+esc(label)+'</button>';
 const tools='<div class="prepTools49">'+[
  ['tactics','tactics','Formatie'],['lineups','file','Opstellingen'],['tacticsLab','chart','Tactieklab'],['go15:Selectie:Fitheid','heart','Fitheid']
 ].map(([act,icon,text])=>btn(act,ico(icon)+text)).join('')+'</div>';
 if(!f)return panel('Voorbereiding',quiet(w.finished?'Het seizoen is afgelopen.':'De volgende tegenstander is nog niet bekend.')+tools,'prep49');
 // The first game can belong to a different office than the formation tools.
 const role=f.type==='intl'?'Bondscoach':watch?'Eigenaar':'';
 const office=role?'<strong class="prepRole346">'+role+' · '+esc(name(side49(f)))+'</strong> ':'';
 const skin=watch?' style="'+esc(modUiPrestige.palette346(w.teams[side49(f)]))+'"':'';
 const context=g=>[g!==f&&(role||g.type==='intl'||modWorldDeals.ownerMatch21(w,g))?name(side49(g)):'',
  programme49(g),g.h===side49(g)?'Thuis':'Uit',g.postponedFor?'Verplaatst':''].filter(Boolean).join(' · ');
 const rival=g=>g.h===side49(g)?g.a:g.h;
 const date=g=>g.day===w.day?'Vandaag':g.day===w.day+1?'Morgen':dateLabel(w,g.day);
 const rivalry=modUiRivalry.label(w,f);
 const lead=rivalry&&[f.h,f.a].every(id=>rivalry.includes(name(id)))?'Rivalenduel':rivalry;
 const analyse=btn('opposition',ico('chart')+'Analyseer '+esc(name(rival(f))),pending&&!watch?'':'primary');
 const shortage=pending&&!watch&&!resumed&&modWorldCareer.shortage14(w,f);
 const prepare=!pending||watch?'':resumed?btn('cplay',playLabel49(f,'Hervatten'),'primary'):
  btn('prep',ico('team')+(shortage?'Bekijk spelerstekort':'Kies je vijf'),'primary');
 const first='<div class="prepMatch49"'+skin+'><div class="prepMeta49">'+dayLink(f,date(f))+'<span>'+office+esc(context(f))+'</span></div>'+
  (lead?'<strong class="derby49">'+esc(lead)+'</strong>':'')+'<div class="prepPair49">'+[f.h,f.a].map(id=>
   '<div>'+crest(w.teams[id]||byId[id],'ticket-crest')+'<b>'+esc(name(id))+'</b></div>').join('')+'</div>'+
  firstLeg49(f)+'<div class="prepActions49">'+prepare+analyse+'</div></div>';
 const later=next.filter(g=>g!==f).slice(0,2).map(g=>{
  const id=rival(g);
  return '<div class="prepLater49">'+dayLink(g,date(g))+
   '<button data-act="opposition:'+esc(g.id)+'" aria-label="'+esc('Analyseer '+name(id)+' · '+context(g)+' · '+date(g))+'">'+
   crest(w.teams[id]||byId[id])+'<span><b>'+esc(name(id))+'</b><small>'+esc(context(g))+'</small></span>'+ico('next')+'</button></div>';
 }).join('');
 const own=role?'<h3 class="prepCoach346">'+crest(me(),'prepCrest346')+'<span>Trainer van '+esc(me().name)+'</span></h3>':'';
 return '<section class="prep49" aria-label="Wedstrijdvoorbereiding">'+first+own+tools+
  (later?'<h3>Daarna</h3>'+later:'')+'</section>';
}

const calendarName346=new Intl.DateTimeFormat('nl-NL',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const calendarDay346=n=>calendarName346.format(epoch16(w)+n*86400000);
function calendarBirthdays346(){
 const all=birthdays15();
 const rows=all.map(({p,i,day,age})=>{
  const pause=day>end16(w),now=day===w.day;
  const ageText=(day>w.day?'Wordt ':'')+age+' jaar'+(day<w.day?' geworden':'');
  const label=fullDay49(w,w.year,day);
  const player=btn('player:'+i,flag(p.nat)+'<span><b>'+esc(p.name)+'</b><small>'+ageText+'</small></span>'+ico('next'),'birthPlayer346');
  const date=btn('birthday15:'+day,'<span class="context346">'+esc(p.name)+' · '+age+' jaar · </span>'+ico('calendar')+
   '<span>'+esc(label)+(now?'<small>Vandaag</small>':pause?'<small>In de seizoenspauze</small>':'')+'</span>','birthDate346');
  return '<div class="birth346'+(now?' birthdayToday346':'')+'">'+player+date+'</div>';
 });
 return '<section class="cal28 birthdayList346 card346" aria-label="Verjaardagen">'+(rows.join('')||quiet('Er zijn nog geen spelers in deze selectie.'))+'</section>';
}

// A news story already linked to a dated entry belongs with that entry.
// Keep the original index so old messages still open in the right office.
function calendarMail346(events){
 const linked=new Set(events.flatMap(e=>e.links?.map(([act])=>act)||[]));
 const notes=[];
 w.news.forEach((n,i)=>{
  if(n.year===w.year&&n.day<=w.day&&!linked.has('letter:'+i))notes.push({day:n.day,n,i});
 });
 return modUiMonth.onDate(notes);
}
function dailyMail346(list){
 if(!list?.length)return '';
 const rows=list.map(({n,i})=>{
  const subject=modUiDesk.category(n.msg,n);
  const office=subject==='Jeugd'?'':modUiDesk.secondOffice49(w,n);
  const tag=office?subject+' · '+office:subject;
  return btn('letter:'+i,ico('mail')+'<span><small>'+esc(tag+modWorldMarket.clock346.stamp(n))+'</small>'+esc(modUiDesk.mailText49(w,n,subject==='Jeugd'))+'</span>'+ico('next'),'daily16');
 });
 const more=rows.length>3?'<details class="otherNews346"><summary>Meer berichten ('+(rows.length-3)+')'+ico('next')+'</summary>'+rows.slice(3).join('')+'</details>':'';
 return '<section class="news346 card346"><h3>'+ico('mail')+'Clubnieuws</h3>'+rows.slice(0,3).join('')+more+'</section>';
}

function calendarCrest346(id){
 const badge=crest(w.teams[id]||byId[id]);
 if(!w.teams[id]&&!w.defunct22?.[id])return '<span class="gameLogo28">'+badge+'</span>';
 return '<button class="gameLogo28" data-act="clubview:'+esc(id)+'" aria-label="Clubpagina van '+esc(name(id))+'">'+badge+'</button>';
}

// Friendly offers have a response date and a separate proposed match day.
// Only accepted games belong to the fixture list. Use the same live offer
// routes as the inbox, so an expired proposal cannot still be answered here.
function friendlyCards346(){
 if(w.unemployed20||w.finished||w.custom||isOwnerDesk42())return '';
 const items=[w.invitation,...w.friendlyRequests||[]].filter(x=>x&&(x.due??x.until)>=w.day);
 const cards=items.map(x=>{
  const invitation=x===w.invitation,waiting=x.due!=null,due=x.due??x.until;
  const title=waiting?'Aanvraag in behandeling':invitation?'Uitnodiging voor oefenduel':'Tegenvoorstel voor oefenduel';
  const reply=due===w.day?(waiting?'Vandaag antwoord':'Vandaag reageren'):(waiting?'Antwoord op ':'Reageer t/m ')+dateLabel(w,due);
  const offer=invitation&&modUiDesk.invitation49(w,x);
  const controls=offer?offer.buttons():
   btn('sparOffer:'+esc(x.club),waiting?'Aanvraag bekijken':'Vergelijk het voorstel','primary');
  return '<section class="proposal346 card346" id="offer346-'+esc(x.club)+'" tabindex="-1"><h3>'+ico('mail')+title+'</h3>'+
   '<div class="invite346">'+calendarCrest346(x.club)+'<div><b>'+esc(name(x.club))+'</b><small>'+
   esc(offer?offer.when:(x.away?'Uit':'Thuis')+' op '+calendarDay346(x.day))+'</small></div><strong>'+esc(reply)+'</strong></div>'+
   '<div class="answers346">'+controls+'</div></section>';
 });
 return cards.join('');
}
// Viewing a date is always safe. Keep the question and its optional
// pauses next to the selected date, without opening a blocking dialog.
function calendarJump346(target,confirm){
 const choices=w.custom||w.unemployed20&&!w.owner21?.active?[]:[
  ['transfers','Biedingen en transferreacties'],
  ['reports','Scout- en trainingsrapporten'],
  ...(!w.unemployed20?[['friendly','Uitnodigingen en reacties op oefenduels']]:[]),
  ['birthdays','Verjaardagen in de selectie']
 ];
 const options=choices.length?'<details><summary>Extra stops kiezen</summary>'+
  choices.map(([id,text])=>'<label><input type="checkbox" name="'+id+'"><span>'+text+'</span></label>').join('')+'</details>':'';
 const safety=w.custom?'Je stopt voor je volgende wedstrijd.':'Je stopt altijd voor eigen wedstrijden, reactietermijnen en belangrijke beslissingen.';
 return '<section class="jump346" aria-label="Doorspoelen tot '+esc(calendarDay346(target))+'">'+
  '<h3>'+ico('clock346')+'Doorgaan tot deze dag?</h3>'+
  '<p>Nu · '+esc(dateLabel(w))+(w.custom?'':' · '+clockText346())+'</p><p>'+safety+'</p>'+options+
  '<div class="time49">'+confirm+btn('day:'+w.day,'Annuleren','calBtn28')+'</div></section>';
}
function calendar(){
 const ff=agendaFixtures49(),next=upcoming49(ff),prev=ff.filter(f=>f.sc).reverse();
 const ev=calendarEvents28(ff),today=ownPending(w),month=page15==='Maand';
 const finalDay=Math.max(end16(w),...ff.map(f=>f.day),...ev.map(e=>e.day));
 const cursor=Number.isInteger(selectedDay)&&selectedDay>=0&&selectedDay<=finalDay?selectedDay:w.day;
 const at=n=>dateLabel(w,n),dayName=calendarDay346;
 const nav=(act,label,cls='')=>btn(act,label,'calBtn28 '+cls);
 const shortDate=n=>{
  const [day,mon]=at(n).split(' ');
  return '<time class="stamp28" aria-label="'+esc(dayName(n))+'"><b>'+day+'</b><span>'+mon+'</span></time>';
 };
 const side=side49;
 const opponent=f=>side(f)===f.h?f.a:f.h;
 const fixture=f=>{
  const home=side(f)===f.h,opp=opponent(f),where=home?'Thuis':'Uit';
  const role=f.type==='intl'?'Bondscoach · '+name(w.coach):modWorldDeals.ownerMatch21(w,f)?'Eigenaar · '+name(side(f)):w.owner21?.active?'Trainer · '+me().name:'';
  const label=[role,modUiRivalry.label(w,f),programme49(f)].filter(Boolean).join(' · ')+(f.forfeit14?' · reglementair':'')+(f.postponedFor?' · verplaatst'+(f.originalDay!=null?' van '+at(f.originalDay):''):'');
  const multi=modWorldDeals.ownerMatch21(w,f)||f.type==='intl';
  const title=f.sc||multi||month?esc(name(f.h))+' – '+esc(name(f.a)):esc(name(opp));
  const result=f.sc?'<strong>'+esc(f.sc.join('–'))+'</strong>':'';
  const line='<span class="txt28"><small>'+esc(label)+' · '+where+'</small><b>'+title+'</b></span>'+result;
  const past=!f.sc&&f.day<w.day;
  const action=f.sc?'report:'+f.id:month?'opposition:'+f.id:'day:'+f.day;
  return '<div class="gameLine346">'+calendarCrest346(opp)+(past?'<div class="game28">'+line+'</div>':btn(action,line+ico('next'),'game28'))+'</div>';
 };
 const planner=!w.unemployed20&&!w.custom&&!w.finished&&w.day<156&&!isOwnerDesk42();
 // Keep the photo, live event and planner together. On other dates the
 // shortcut remains available without claiming preparation starts again.
 const start=planner&&ev.find(e=>e.day===w.day&&e.kind==='club'&&!e.action&&e.links?.length===1&&e.links[0][0]==='friendly');
 const prepCard=(spar,event)=>'<section class="card346 prepCal346">'+
  btn('go15:Tactiek:Voorbereiding','<span>'+esc(event?.title||'Voorbereiding')+'</span>'+ico('next'),'photo346')+
  (event?.summary?'<p>'+esc(event.summary)+'</p>':'')+spar+'</section>';
 const item=(e,focus=false)=>{
  if(e===start)return prepCard('<div class="sparCalendar49">'+nav('friendly',ico('calendar')+esc(e.links[0][1]))+'</div>',e);
  const ks={club:'bank',person:'team',money:'cash',market:'swap',ok:'shield'},due=e.action&&e.day===w.day;
  const action=e.links?.[0]?.[0]||'';
  const owner=/^(ownerOffer49|office42|toezicht11:club):/.test(action);
  const context=w.owner21?.active&&!w.unemployed20&&e.action&&!e.club?(owner?'Eigenaar · '+name(w.owner21.active):'Trainer · '+me().name)+' · ':'';
  const icon=e.checklist?'shield':e.action?'mail':ks[e.kind]||'calendar';
  const offer=focus&&(action==='invite:yes'?w.invitation?.club:action.startsWith('sparOffer:')?action.slice(10):null);
  if(offer&&e.day>=w.day&&!w.finished&&!w.unemployed20&&!isOwnerDesk42())return btn('calendarOffer346:'+esc(offer),'<span class="mark346">'+ico('mail')+'</span><span class="txt28"><small>'+esc(context+e.status)+'</small><b>'+esc(e.title)+'</b></span>'+ico('next'),'proposalLink346');
  const links=(e.links||[]).filter(([act])=>act!=='friendly'||!planner).map(([act,label],i)=>nav(act,esc(label),e.action&&!i?'emph28':'')).join('');
  const checks=e.checklist?'<dl class="checks28">'+e.checklist.map(([key,value,alert])=>'<div'+(alert?' class="missing28"':'')+'><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+(e.why?'<p>'+esc(e.why)+'</p>':'')+'<p class="rule28">'+esc(e.rule)+'</p>':'';
  const info=(e.summary?'<p>'+esc(e.summary)+'</p>':'')+(e.detail?'<p>'+esc(e.detail)+'</p>':'')+checks;
  const show=focus||due||calendarMode==='actions';
  const selfExplanatory=!e.action&&!context&&e.title.toLocaleLowerCase('nl').includes(e.status.toLocaleLowerCase('nl'));
  const status=selfExplanatory?'':'<small>'+esc(context+e.status)+(due?' · vandaag':'')+'</small>';
  const more=links+(focus?'':nav('day:'+e.day,'Bekijk dag'));
  return '<details class="entry28 '+e.kind+(e.action?' act':'')+(due?' due':'')+'"'+(show?' open':'')+'><summary><span class="mark346">'+ico(icon)+'</span><span class="txt28">'+status+'<b>'+esc(e.title)+'</b></span>'+ico('next')+'</summary><div class="more28">'+info+(more?'<div class="links28">'+more+'</div>':'')+'</div></details>';
 };
 const pendingHere=today&&(month?cursor===w.day:calendarMode==='upcoming');
 const progress=w.finished?'':today?(pendingHere?'':nav('tab:Overzicht','Naar duel'+ico('next'),'emph28')):
  nav('nextday',continueText346()+ico('next'),'emph28');
 const current=btn('day:'+w.day,ico('calendar')+'<span><small>Vandaag</small><b>'+esc(dayName(w.day))+'</b></span>','today28');
 const customNav=w.custom?'<nav class="tabs28" aria-label="Kalender">'+[['Agenda','list'],['Maand','calendar']].map(([p,k])=>'<button data-act="go15:Kalender:'+p+'" class="calBtn28'+(p===page15?' active28':'')+'" aria-pressed="'+(p===page15)+'">'+ico(k)+p+'</button>').join('')+'</nav>':'';
 const tomorrow=!w.finished&&w.day<end16(w)?nav('day:'+(w.day+1),'Morgen bekijken'+ico('next'),'previewDay49'):'';
 const arrive=month&&cursor>w.day&&cursor<=end16(w);
 const forward=ico('next')+ico('next');
 const jump=arrive&&!w.finished&&!today?calendarJump346(cursor,nav('arrive:'+cursor,'Doorspoelen tot '+at(cursor)+forward,'skip49')):'';
 const skip=!w.finished&&!today&&!arrive&&(w.custom||w.day<end16(w))?
  nav('advance',(!w.custom&&w.day>=break15()?'Naar seizoenseinde':'Doorspoelen')+forward,'skip49'):'';
 const clock='<div class="clock28 card346"><div class="nearCal">'+
  '<div class="dates49" role="group" aria-label="Datum bekijken">'+current+tomorrow+'</div>'+
  (progress||skip?'<div class="time49" role="group" aria-label="Verder spelen">'+progress+(!today?timeControl346():'')+skip+'</div>':'')+
  '</div></div>';
 const shortcuts=pendingHere?'<div class="links28 play346">'+nav('cplay',playLabel49(today,modWorldDeals.ownerMatch21(w,today)?'Wedstrijd bekijken':'Zelf spelen'),'emph28')+nav('csim','Simuleren')+'</div>'+simulationNote49(today):'';
 const shell=body=>'<section class="cal28">'+customNav+body+'</section>';
 const analysis=nav('archive23',ico('chart')+'Wedstrijdanalyse');
 if(month){
  const dayActions=[],dayEvents=ev.filter(e=>e.day===cursor),games=ff.filter(f=>f.day===cursor),news=calendarMail346(ev);
  if(cursor===w.day){
   if(w.incoming&&w.incoming.until!==w.day)dayActions.push(nav('openbids','Bekijk bod'));
   if(w.jobOffer&&!w.jobOffer.signed&&w.jobOffer.until>w.day)dayActions.push(nav('readjob','Trainersaanbod'));
  }
  const moved=ff.filter(f=>f.originalDay!=null&&f.day!==f.originalDay).map(f=>({
   day:f.originalDay,status:'Verplaatst',kind:'club',title:name(f.h)+' – '+name(f.a)+' · verplaatst naar '+at(f.day),to:f.day
  }));
  for(const entry of moved)if(entry.day===cursor)dayActions.push(nav('day:'+entry.to,esc(entry.title)));
  const showPrep=!w.unemployed20&&!w.custom&&!w.finished&&!dayEvents.includes(start);
  const reason=showPrep&&planner&&modWorldCareer.friendlySchedule(w).reason(cursor);
  const spar=showPrep&&planner?'<div class="sparCalendar49">'+(reason?
    (cursor>w.day&&!games.length?'<small>'+esc('Niet vrij op '+at(cursor)+' · '+reason)+'</small>':'')+
    nav(cursor>w.day?'friendly:'+Math.max(w.day+1,Math.min(136,cursor-7)):'friendly',ico('calendar')+'Oefenduel · vrije datums'):
    nav('sparDay:'+cursor,ico('calendar')+'Oefenduel op '+esc(at(cursor))+' plannen'+ico('next')))+'</div>':'';
  const prep=showPrep?prepCard(spar):'';
  const step=(direction,icon,label,enabled)=>enabled?'<button data-act="day:'+(cursor+direction)+'" aria-label="'+label+'" title="'+label+'">'+ico(icon)+'</button>':'<span></span>';
  const adjacent='<nav class="stepDay49 when28" aria-label="Andere dag bekijken">'+step(-1,'back','Vorige dag bekijken',cursor>0)+
   '<div aria-live="polite"><small>'+(cursor===w.day?'Vandaag':'Gekozen dag')+'</small><b>'+esc(dayName(cursor))+'</b></div>'+
   step(1,'next','Volgende dag bekijken',cursor<finalDay)+'</nav>';
  const detail='<section class="day-detail card346" id="agenda346" aria-label="Agenda van de gekozen dag" tabindex="-1">'+adjacent+jump+
    games.map(fixture).join('')+shortcuts+dayEvents.map(e=>item(e,true)).join('')+
    (!games.length&&!dayEvents.length&&!dayActions.length?'<p class="free346">Geen afspraken op deze dag.</p>':'')+
    (dayActions.length?'<div class="links28">'+dayActions.join('')+'</div>':'')+'</section>';
  return shell('<div class="month28 split346" id="day28"><div class="column346"><div class="card346 dates346">'+monthGrid(w,cursor,ff,ev.concat(moved),news)+'</div>'+detail+
   '</div><aside class="column346">'+clock+friendlyCards346()+prep+dailyMail346(news.get(cursor))+'<div class="foot28">'+analysis+'</div></aside></div>');
 }
 const tools='<div class="foot28">'+(planner&&!(start&&calendarMode==='upcoming')?nav('friendly',ico('calendar')+'Oefenduel plannen'):'')+analysis+'</div>';
 const upcoming=ev.filter(e=>e.day>=w.day&&!w.finished),tasks=upcoming.filter(e=>e.action);
 const filters=[['upcoming','Komend'],...(!w.custom?[['actions','Acties'+(tasks.length?' '+tasks.length:'')],['games','Duels']]:[]),['past','Gespeeld']];
 const chips='<nav class="tabs28'+(tasks.length?' hasActions28':'')+'" aria-label="Agenda filteren">'+filters.map(([id,label])=>'<button data-act="agenda:'+id+'" aria-pressed="'+(calendarMode===id)+'">'+label+'</button>').join('')+'</nav>';
 const past=calendarMode==='past',all=calendarMode==='upcoming';
 const groups=new Map();
 function append(day,html){if(!groups.has(day))groups.set(day,[]);groups.get(day).push(html)}
 const list=past?prev:calendarMode==='actions'?[]:next;
 const notices=all?upcoming:calendarMode==='actions'?tasks:[];
 for(const e of notices)if(e.action)append(e.day,item(e));
 for(const f of list)append(f.day,fixture(f));
 for(const e of notices)if(!e.action)append(e.day,item(e));
 if(all&&!w.custom)for(const {n,i} of calendarMail346(ev).get(w.day)||[]){
  if(n.youth29||modUiDesk.category(n.msg,n)!=='Jeugd')continue;
  append(w.day,item({day:w.day,kind:'person',status:'Jeugd',title:modUiDesk.mailText49(w,n,true),links:[['letter:'+i,'Lees bericht']]}));
 }
 const days=[...groups.keys()].sort((a,b)=>past?b-a:a-b);
 const row=day=>'<div class="date28'+(day===w.day?' current28':'')+'"><button class="dateBtn28" data-act="day:'+day+'" aria-label="Bekijk '+esc((day===w.day?'vandaag · ':day===w.day+1?'morgen · ':'')+dayName(day))+'">'+shortDate(day)+(day===w.day?'<small>Nu</small>':'')+'</button><div class="events28">'+groups.get(day).join('')+'</div></div>';
 const limit=all?6:10;
 const empty=past?'Nog geen wedstrijden gespeeld.':calendarMode==='actions'?'Je hebt geen openstaande acties.':all?'Geen komende afspraken.':'Nog geen komende wedstrijden.';
 const rows=days.length?days.slice(0,limit).map(row).join('')+(days.length>limit?'<details class="later28"><summary>Meer '+(past?'uitslagen':'datums')+' ('+(days.length-limit)+')</summary>'+days.slice(limit).map(row).join('')+'</details>':''):'<p class="empty28">'+empty+'</p>';
 const closest=next[0],id=closest&&opponent(closest);
 const quick=all&&closest?'<div class="gameLine346 quickLine346">'+calendarCrest346(id)+btn('opposition:'+closest.id,'<span><small>'+
  (closest.day===w.day?'Vandaag':closest.day===w.day+1?'Morgen':'Volgend duel')+' · '+(side(closest)===closest.h?'thuis':'uit')+
  (closest.type==='intl'||modWorldDeals.ownerMatch21(w,closest)?' · '+esc(name(side(closest))):'')+'</small><b>'+esc(name(id))+'</b></span><strong>'+esc(at(closest.day))+'</strong>'+ico('chart'),'quick28')+'</div>':'';
 const withoutClub=w.unemployed20&&!w.owner21?.active&&all?'<div class="links28">'+nav('jobs','Trainersvacatures')+(w.coach?nav('go15:Interlands:Toernooien','Bondscoach · '+esc(name(w.coach))):'')+'</div>':'';
 const explanation=(all||calendarMode==='games')&&!next.length?
  modUiCompetitionGuide.emptyProgramme49(w,w.owner21?.active?w.teams[w.owner21.active]:w.unemployed20?null:me()):'';
 return shell(clock+quick+shortcuts+withoutClub+(explanation?quiet(explanation):'')+chips+'<div class="schedule28 card346">'+rows+'</div>'+(calendarMode==='actions'?'':tools));
}

// The agreement and the move may occur on different dates.
