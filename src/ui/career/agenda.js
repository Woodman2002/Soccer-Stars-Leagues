function calendar(){
 const ff=w.fixtures.filter(owned).sort((a,b)=>a.day-b.day),next=ff.filter(f=>!f.sc),prev=ff.filter(f=>f.sc).reverse();
 const ev=calendarEvents28(ff),today=ownPending(w),month=page15==='Maand';
 const cursor=selectedDay??w.day,at=n=>dateLabel(w,n);
 const dayName=n=>new Date(epoch16(w)+n*86400000).toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
 const nav=(act,label,cls='')=>btn(act,label,'calBtn28 '+cls);
 const shortDate=n=>{
  const [day,mon]=at(n).split(' ');
  return '<time class="stamp28" aria-label="'+esc(dayName(n))+'"><b>'+day+'</b><span>'+mon+'</span></time>';
 };
 const side=f=>f.type==='intl'?w.coach:modWorldDeals.ownerMatch21(w,f)?w.owner21.active:w.club;
 const opponent=f=>side(f)===f.h?f.a:f.h;
 const badge=id=>crest(w.teams[id]||byId[id]);
 const fixture=f=>{
  const home=side(f)===f.h,opp=opponent(f),where=home?'Thuis':'Uit';
  const label=[modUiRivalry.label(w,f),fixtureName(f)].filter(Boolean).join(' · ')+(f.forfeit14?' · reglementair':'')+(f.postponedFor?' · verplaatst':'');
  const multi=modWorldDeals.ownerMatch21(w,f)||f.type==='intl';
  const title=f.sc||multi||month?esc(name(f.h))+' – '+esc(name(f.a)):esc(name(opp));
  const result=f.sc?'<strong>'+esc(f.sc.join('–'))+'</strong>':'';
  const line='<span class="gameLogo28">'+badge(opp)+'</span><span class="txt28"><small>'+esc(label)+' · '+where+'</small><b>'+title+'</b></span>'+result;
  return month&&!f.sc?'<div class="game28">'+line+'</div>':btn(f.sc?'report:'+f.id:'day:'+f.day,line+ico('next'),'game28');
 };
 const item=(e,focus=false)=>{
  const ks={club:'bank',person:'team',money:'cash',market:'swap',ok:'shield'},due=e.action&&e.day===w.day;
  const links=(e.links||[]).map(([act,label],i)=>nav(act,esc(label),e.action&&!i?'emph28':'')).join('');
  const icon=e.checklist?'shield':e.action?'mail':ks[e.kind];
  const checks=e.checklist?'<dl class="checks28">'+e.checklist.map(([key,value,alert])=>'<div'+(alert?' class="missing28"':'')+'><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+(e.why?'<p>'+esc(e.why)+'</p>':'')+'<p class="rule28">'+esc(e.rule)+'</p>':'';
  const info=(e.summary?'<p>'+esc(e.summary)+'</p>':'')+(e.detail?'<p>'+esc(e.detail)+'</p>':'')+checks;
  const show=focus||due||calendarMode==='actions';
  return '<details class="entry28 '+e.kind+(e.action?' act':'')+(due?' due':'')+'"'+(show?' open':'')+'><summary><span class="txt28"><small>'+ico(icon)+esc(e.status)+(due?' · vandaag':'')+'</small><b>'+esc(e.title)+'</b></span>'+ico('next')+'</summary><div class="more28">'+info+'<div class="links28">'+links+(focus?'':nav('day:'+e.day,'Bekijk dag'))+'</div></div></details>';
 };
 const progress=w.finished?'':today?nav('tab:Overzicht','Naar duel','emph28'):nav('nextday',(w.day>=end16(w)?'Afronden':!w.custom&&w.day>=break15()?'Naar seizoenseinde':'Volgende dag')+ico('next'),'emph28');
 const clock='<div class="clock28">'+btn('day:'+w.day,'<small>Vandaag</small><b>'+esc(dayName(w.day))+'</b>','today28')+progress+'</div>';
 const planHere=month&&friendlyDateOpen(w,cursor);
 const tools='<div class="foot28">'+(!planHere&&!w.custom&&!w.finished&&w.day<156?nav('friendly',ico('calendar')+'Oefenduel plannen'):'')+nav('archive23',ico('chart')+'Wedstrijdanalyse')+'</div>';
 const customNav=w.custom?'<nav class="tabs28" aria-label="Kalender">'+[['Agenda','list'],['Maand','calendar']].map(([p,k])=>nav('go15:Kalender:'+p,ico(k)+p,p===page15?'active28':'')).join('')+'</nav>':'';
 const shell=body=>'<section class="cal28">'+customNav+clock+body+'</section>';
 if(month){
  const dayActions=[],dayEvents=ev.filter(e=>e.day===cursor),games=ff.filter(f=>f.day===cursor);
  const daily=w.news.filter(n=>n.year===w.year&&n.day===cursor).map(n=>btn('letter:'+w.news.indexOf(n),'<small>'+esc(modUiDesk.category(n.msg))+'</small>'+esc(n.msg),'daily16')).join('');
  if(cursor===w.day){
   if(today){
    dayActions.push(nav('cplay',modWorldDeals.ownerMatch21(w,today)?'Wedstrijd bekijken':'Zelf spelen','emph28'),nav('csim','Simuleren'));
   }else if(!w.finished&&w.day<end16(w))dayActions.push(nav('advance',next.length?'Naar wedstrijd':'Doorgaan','emph28'));
   if(w.invitation&&w.invitation.until>w.day)dayActions.push(nav('day:'+w.invitation.until,'Oefenduel met '+esc(name(w.invitation.club))+' · antwoord t/m '+at(w.invitation.until)));
   if(w.incoming&&w.incoming.until!==w.day)dayActions.push(nav('openbids','Bekijk bod'));
   if(w.jobOffer&&!w.jobOffer.signed&&w.jobOffer.until>w.day)dayActions.push(nav('readjob','Trainersaanbod'));
  }
  if(cursor>w.day&&cursor<=end16(w)&&!w.finished)dayActions.push(nav('arrive:'+cursor,'Vooruit naar '+at(cursor),'emph28'));
  if(planHere)dayActions.push(nav('friendly:'+cursor,'Oefenduel op '+at(cursor)));
  const detail='<div class="day-detail" id="day28" tabindex="-1"><div class="when28"><b>'+esc(dayName(cursor))+'</b>'+(cursor===w.day?'<span>Vandaag</span>':nav('day:'+w.day,'Vandaag'))+'</div>'+
    games.map(fixture).join('')+dayEvents.map(e=>item(e,true)).join('')+(!games.length&&!dayEvents.length?'<p>Geen afspraken op deze dag.</p>':'')+
    (dayActions.length?'<div class="links28">'+dayActions.join('')+'</div>':'')+(daily?'<h4>Clubnieuws</h4>'+daily:'')+'</div>';
  return shell('<div class="month28"><div>'+monthGrid(w,cursor,ff,ev)+'</div>'+detail+'</div>'+tools);
 }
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
 const days=[...groups.keys()].sort((a,b)=>past?b-a:a-b);
 const row=day=>'<div class="date28'+(day===w.day?' current28':'')+'"><button class="dateBtn28" data-act="day:'+day+'" aria-label="Bekijk '+esc(dayName(day))+'">'+shortDate(day)+(day===w.day?'<small>Nu</small>':'')+'</button><div class="events28">'+groups.get(day).join('')+'</div></div>';
 const limit=all?6:10;
 const empty=past?'Nog geen wedstrijden gespeeld.':calendarMode==='actions'?'Je hebt geen openstaande acties.':all?'Geen komende afspraken.':'Nog geen komende wedstrijden.';
 const rows=days.length?days.slice(0,limit).map(row).join('')+(days.length>limit?'<details class="later28"><summary>Meer '+(past?'uitslagen':'datums')+' ('+(days.length-limit)+')</summary>'+days.slice(limit).map(row).join('')+'</details>':''):'<p class="empty28">'+empty+'</p>';
 const closest=next[0],id=closest&&opponent(closest);
 const quick=all&&closest?btn('day:'+closest.day,badge(id)+'<span><small>'+(closest.day===w.day?'Vandaag':'Volgend duel')+' · '+(side(closest)===closest.h?'thuis':'uit')+'</small><b>'+esc(name(id))+'</b></span><strong>'+esc(at(closest.day))+'</strong>'+ico('next'),'quick28'):'';
 const shortcuts=today&&all?'<div class="links28">'+nav('cplay',modWorldDeals.ownerMatch21(w,today)?'Wedstrijd bekijken':'Zelf spelen','emph28')+nav('csim','Simuleren')+'</div>':'';
 return shell(quick+shortcuts+chips+'<div class="schedule28">'+rows+'</div>'+(calendarMode==='actions'?'':tools));
}

// The agreement and the move may occur on different dates.
