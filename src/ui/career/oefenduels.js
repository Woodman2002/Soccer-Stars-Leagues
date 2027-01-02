// The same planner opens from a club, the calendar or a decision card.
// All dates, opponent lists and comparisons are projections of the world.
function friendlyCompare(original,proposal){
 const fields=x=>[dateLabel(w,x.day),name(x.club),x.away?'Uit bij '+name(x.club):'Thuis bij '+me().name,
  (x.day<=17?'Voorbereiding':'Tijdens het seizoen')+' · één oefenduel · € 0 vergoeding · geen punten of kaartverkoop'];
 const before=original&&fields(original),after=fields(proposal);
 return '<dl class="sparCompare">'+['Datum','Tegenstander','Locatie','Afspraak'].map((key,i)=>{
  const change=before&&before[i]!==after[i];
  return '<div><dt>'+key+'</dt><dd>'+(change?'<s>'+esc(before[i])+'</s><strong>'+esc(after[i])+'</strong>':esc(after[i]))+'</dd></div>';
 }).join('')+'</dl>';
}
function friendlyOfferButtons(){
 return [w.invitation,...w.friendlyRequests||[]].filter(Boolean).map(x=>{
  const label=x.due!=null?'In behandeling':x===w.invitation?'Uitnodiging':'Tegenvoorstel';
  return btn('sparOffer:'+esc(x.club),crest(w.teams[x.club])+'<span><small>'+label+' · '+(x.due!=null?'antwoord op '+dateLabel(w,x.due)+(x.at346?' om '+modWorldMarket.clock346.show(x.at346):''):'reageer t/m '+dateLabel(w,x.until))+'</small>'+
   '<b>'+esc(name(x.club))+' · '+dateLabel(w,x.day)+' '+(x.away?'uit':'thuis')+'</b></span>'+ico('next'),'sparRow sparOpen');
 }).join('');
}
function friendlyClub(){
 const games=w.fixtures.filter(f=>f.type==='friendly'&&owned(f)).sort((a,b)=>a.day-b.day);
 const create=!w.finished&&w.day<156?btn('friendly','Plan oefenduel','primary'):'';
 return panel('Oefenwedstrijden',create+friendlyOfferButtons()+empty15(games.map(f=>fixtureRow(f)+
  (f.day>w.day&&!f.sc?btn('sparCancel:'+esc(f.id),'Afzeggen','tiny'):'')).join(''),'Nog geen oefenduels bevestigd.'));
}
function friendlyList(first){
 const schedule=modWorldCareer.friendlySchedule(w);
 const count=21,origin=w.day+1;
 const start=first>=origin&&first<=156?first:origin,end=Math.min(156,start+count-1);
 const days=[];
 for(let day=start;day<=end;day++){
  const game=w.fixtures.find(f=>f.day===day&&!f.withdrawn22&&[f.h,f.a].includes(w.club));
  const pending=w.friendlyRequests?.find(x=>x.day===day&&x.due!=null);
  const offer=w.invitation?.day===day?w.invitation:w.friendlyRequests?.find(x=>x.day===day&&x.until!=null);
  const why=schedule.reason(day);
  const text=game?(game.h===w.club?'Thuis · ':'Uit · ')+name(game.h===w.club?game.a:game.h):why||'Vrij';
  const date=new Date(epoch16(w)+day*86400000).toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
  const extra=offer?'Jouw reactie nodig':pending?'Aanvraag in behandeling':game?fixtureName(game):'';
  const label='<time>'+esc(date)+'</time><span><b>'+esc(text)+'</b>'+(extra?'<small>'+esc(extra)+'</small>':'')+'</span>';
  days.push(game?.type==='friendly'?btn('sparCancel:'+esc(game.id),label+ico('next'),'sparRow'):
   why?'<div class="sparRow sparClosed">'+label+'</div>':btn('sparDay:'+day,label+ico('next'),'sparRow sparFree'));
 }
 const prev=start>origin?btn('friendly:'+Math.max(origin,start-count),'Eerder'):'';
 const next=end<156?btn('friendly:'+(end+1),'Later'):'';
 modal('Oefenduels',friendlyOfferButtons()+'<div class="sparPages">'+prev+'<b>'+dateLabel(w,start)+' – '+dateLabel(w,end)+'</b>'+next+'</div>'+
  '<p class="muted">Twee rustdagen voor beide clubs. Een voorstel houdt geen dag bezet.</p>'+days.join('')+
  (prev||next?'<div class="sparPages">'+prev+next+'</div>':''));
}
function friendlyOffer(club){
 const incoming=w.invitation?.club===club;
 const x=incoming?w.invitation:w.friendlyRequests?.find(o=>o.club===club);
 if(!x)return toast('Dit voorstel is vervallen.');
 const waiting=x.due!=null;
 const links=waiting?btn('sparDrop:'+club,'Aanvraag intrekken'):
   incoming?modUiDesk.invitation49(w,x).buttons():
   btn('sparYes:'+club,'Inplannen','primary')+btn('sparDrop:'+club,'Afwijzen');
 const intro=waiting?esc(name(club))+' beslist op '+dateLabel(w,x.due)+(x.at346?' om '+modWorldMarket.clock346.show(x.at346):''):'Reageer uiterlijk op '+dateLabel(w,x.until);
 modal(waiting?'Aanvraag in behandeling':incoming?'Uitnodiging':'Tegenvoorstel',
  '<p>'+intro+'. '+(x.reason?esc(x.reason)+'.':'')+'</p>'+friendlyCompare(x.origin,x)+
  '<div class="actions">'+links+'</div>'+btn('friendly','Naar de planner','tiny'));
}
function friendlyForm(initial,counter){
 const schedule=modWorldCareer.friendlySchedule(w);
 const incoming=counter&&w.invitation?.club===counter?w.invitation:null;
 const dates=[];
 for(let d=Math.max(2,w.day+(incoming?2:1));d<=156;d++)if(!schedule.reason(d)&&(!incoming||schedule.can(incoming.club,d)))dates.push(d);
 if(!dates.length)return toast('Geen geschikte speeldatum meer. Controleer de beschikbaarheid van beide teams.');
 if(!incoming&&!dates.includes(initial))return friendlyList(initial);
 const at=dates.includes(initial)?initial:dates[0];
 modal(incoming?'Tegenvoorstel':'Oefenduel plannen',
  '<section class="sparForm49"><div class="sparFields49">'+
  label('Vrije datum','<select id="friendlyday">'+options(dates.map(n=>[String(n),dateLabel(w,n)]),String(at))+'</select>')+
  label('Locatie','<select id="sparVenue"><option value="home">Thuis</option><option value="away">Uit</option></select>')+
  '</div><input id="opp" type="hidden"><div id="sparChosen"></div>'+
  '<div id="sparPicker">'+label('Tegenstander','<input id="sparSearch" type="search" autocomplete="off" enterkeyhint="search" placeholder="Zoek club of land">')+
  '<p id="sparFound" role="status"></p><div id="sparClubs"></div></div>'+
  '<div id="sparChanges" aria-live="polite"></div><div id="sparDecision">'+
  '<p id="friendinfo" aria-live="polite"></p><div id="sparPending"></div><div class="sparActions49">'+
  (incoming?'':btn('addfriendly','Nu antwoord vragen','primary'))+
  btn(incoming?'sparLater:'+counter:'sparLater','Later vandaag')+
  btn(incoming?'sparSend:'+counter:'sparSend',incoming?'Tegenvoorstel sturen':'Antwoord op '+dateLabel(w,w.day+1)+' vragen',incoming?'primary':'')+'</div></div>'+
  (incoming?'':'<p class="sparFee49">€ 0 vergoeding · geen kaartverkoop of punten</p>')+
  '<small id="sparRules"></small>'+
  btn(incoming?'sparOffer:'+counter:'friendly:'+Math.max(w.day+1,at-10),incoming?'Terug naar uitnodiging':'Terug naar planner','tiny')+'</section>');
 const opponent=$('#opp'),field=$('#friendlyday'),venue=$('#sparVenue');
 const send=$('#sheet [data-act^="sparSend"]'),now=$('#sheet [data-act="addfriendly"]');
 const chosen=$('#sparChosen'),list=$('#sparClubs'),search=$('#sparSearch');
 if(incoming?.away)venue.value='away';
 const own=quality(me()),key=s=>talent29.searchKey49(s).replace(/[\p{M}\p{P}\s]/gu,'');
 // Sort by scouting estimates throughout. Never expose the opponent's true five.
 const clubs=Object.values(w.teams).filter(t=>t.id!==w.club&&(!incoming||t.id===counter)).map(t=>({
  t,q:modUiDesk.squadEstimate49(w,t),lookup:key([t.name,t.short,t.country].join(' '))
 })).sort((a,b)=>Math.abs(a.q-own)-Math.abs(b.q-own)||a.t.name.localeCompare(b.t.name));
 const badge=({t,q})=>crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(t.country)+'</small></span>'+
  '<strong aria-label="Geschatte sterkte '+(q==null?'onbekend':Math.round(q))+'">'+(q==null?'–':'≈ '+Math.round(q))+'</strong>';
 const results=()=>{
  const text=key(search.value);
  const hits=clubs.filter(c=>c.lookup.includes(text)&&schedule.can(c.t.id,+field.value));
  $('#sparFound').textContent=hits.length?hits.length+' beschikbaar · geschatte sterkte':
   text?'Geen vrije club gevonden. Zoek op een andere naam of kies een andere datum.':'Geen vrije club. Kies een andere datum.';
  list.innerHTML=hits.map(c=>'<button class="sparOption49" data-opp="'+esc(c.t.id)+'">'+badge(c)+'</button>').join('');
  list.scrollTop=0;
 };
 const paint=()=>{
  const day=+field.value,club=opponent.value,away=venue.value==='away';
  const pick=clubs.find(c=>c.t.id===club&&schedule.can(club,day));
  const open=day>w.day+1;
  $('#sparRules').textContent='Twee rustdagen voor beide clubs. '+(day<=17?'Maximaal drie oefenduels in de voorbereiding.':'Na de voorbereiding maximaal vier oefenduels met twee weken ertussen.');
  $('#sparPicker').hidden=!!pick;
  $('#sparDecision').hidden=!pick;
  if(!pick){
   opponent.value='';chosen.innerHTML='';
   if(club)search.value='';
   results();
   if(club)$('#sparFound').prepend(name(club)+' is op deze datum verhinderd. ');
   return;
  }
  chosen.innerHTML='<div class="sparOption49">'+badge(pick)+'</div>'+(incoming?'':'<button type="button" class="tiny">Andere club kiezen</button>');
  const same=incoming&&day===incoming.day&&away===!!incoming.away;
  const pending=!incoming&&(w.invitation?.club===club||w.friendlyRequests?.some(x=>x.club===club));
  $('#sparChanges').innerHTML=incoming?friendlyCompare(incoming,{day,club,away}):'';
  $('#sparPending').innerHTML=pending?btn('sparOffer:'+esc(club),'Bekijk het voorstel'):'';
  send.disabled=!open||!!same||!!pending;
  const later=$('#sheet [data-act^="sparLater"]'),clock=modWorldMarket.clock346;
  const answer=clock.now(w)+clock.delay(w,w.club,club,'friendly');
  later.hidden=!open||answer>=clock.midnight;
  later.disabled=send.disabled||later.hidden;
  later.textContent=(incoming?'Tegenvoorstel':'Antwoord')+' · '+clock.show(answer);
  if(now){now.disabled=!!pending;send.hidden=!open}
  $('#friendinfo').textContent=same?'Wijzig de datum of de locatie.':pending?'Er loopt al een voorstel met '+name(club)+'.':
   name(club)+(incoming?' kan reageren '+(later.hidden?'':'om '+clock.show(answer)+' of ')+'op '+dateLabel(w,w.day+1)+'.':open?' beslist nu, '+(later.hidden?'':'om '+clock.show(answer)+' ')+'of op '+dateLabel(w,w.day+1)+'.':' moet vandaag beslissen om morgen te kunnen spelen.')+
   ' Bij akkoord staat het duel vast. De club kan ook een andere datum voorstellen.';
 };
 field.onchange=paint;
 venue.onchange=paint;
 search.oninput=results;
 list.onclick=e=>{
  const id=e.target.closest('button')?.dataset.opp;
  if(!id)return;
  opponent.value=id;paint();
  chosen.querySelector('button')?.focus({preventScroll:true});
  chosen.scrollIntoView({block:'nearest'});
 };
 chosen.onclick=e=>{
  if(!e.target.closest('button')||incoming)return;
  opponent.value='';search.value='';paint();search.focus();
 };
 if(incoming)opponent.value=counter;
 paint();
}
async function friendlyAction(k,v){
 if(w.unemployed20||isOwnerDesk42()||w.finished||w.custom){toast('Er is geen actieve trainersagenda.');return true}
 const C=modWorldCareer;
 if(k==='friendly')friendlyList(+v);
 else if(k==='sparDay')friendlyForm(+v);
 else if(k==='sparOffer')friendlyOffer(v);
 else if(k==='sparCounter'&&w.invitation?.club===v)friendlyForm(w.invitation.day,v);
 else if(k==='sparCancel'){
  const f=w.fixtures.find(x=>x.type==='friendly'&&x.id===v&&x.day>w.day&&!x.sc&&owned(x));
  if(f)modal('Oefenduel afzeggen?',fixtureRow(f)+'<div class="actions">'+btn('sparConfirm:'+esc(v),'Duel afzeggen')+btn('close','Behouden','primary')+'</div>');
 }else{
  let ok,msg,day,alternative;
  if((k==='addfriendly'||k==='sparSend'||k==='sparLater')&&$('#friendlyday')){
   const club=$('#opp').value,away=$('#sparVenue').value==='away';
   day=+$('#friendlyday').value;
   if(k==='addfriendly'){
    ok=planFriendly(w,club,day,away);
    alternative=ok&&w.friendlyRequests?.find(x=>x.club===club&&x.until!=null);
    msg=name(club)+' gaat akkoord. Oefenduel ingepland op '+dateLabel(w,day)+'.';
   }
   else if(k==='sparLater'&&(!v||v===club)){
    ok=C.requestFriendly(w,club,day,away,!!v,true);
    msg='Verstuurd · kies Verder om te wachten op het antwoord.';
   }
   else if(!v||v===club){ok=C.requestFriendly(w,club,day,away,!!v);msg='Verstuurd · antwoord op '+dateLabel(w,w.day+1)+'.'}
  }else if(k==='sparDrop'||k==='sparYes'){
   const x=w.friendlyRequests?.find(o=>o.club===v);day=x?.day;
   ok=C.replyFriendly(w,v,k==='sparYes');
   msg=k==='sparYes'?'Oefenduel ingepland op '+dateLabel(w,day)+'.':x?.due!=null?'Aanvraag ingetrokken.':'Tegenvoorstel afgewezen.';
  }else if(k==='sparConfirm'){ok=C.cancelFriendly(w,v);msg='Oefenduel afgezegd.'}
  if(!ok){toast('Controleer de speeldatum en de beschikbaarheid van beide clubs.');return true}
  if(day&&tab==='Kalender'&&page15==='Maand'&&!alternative&&['addfriendly','sparYes'].includes(k))selectedDay=day;
  $('#sheet').close();await saveWorld(w);render();
  if(alternative)friendlyOffer(alternative.club);
  else toast(msg);
 }
 return true;
}
