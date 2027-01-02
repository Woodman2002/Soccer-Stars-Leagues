// The same proposal and confirmation flow is used in the career, a
// contract negotiation and a board invitation. Quotes never debit a wallet.
const studyRoom49=(()=>{
 const E=modWorldEducation;
 const nameOf=k=>E.courses[k].name;
 const label={active:'Bezig',resit:'Herkansing mogelijk',paused:'Gepauzeerd',stopped:'Gestopt',passed:'Diploma behaald'};
 const when=(year,day)=>dateLabel(year===w.year?w:{year},day)+(year!==w.year?' · seizoen '+year:'');
 const mode=p=>p.leave?'In werktijd':'In eigen tijd';
 const item=(task,name,style='')=>btn('study49:'+task,name,style);
 const back=id=>id?btn('ct34:open:'+id,'Terug naar het gesprek','tiny'):btn('close','Terug naar opleidingen','tiny');
 const actions=body=>'<div class="actions">'+body+'</div>';
 function planDates(q,r){
  const start=r?.terms?.start??w.year;
  const first=(start>w.year?1:w.day+1),n=E.courses[q.key].lessons;
  const outline={...q,state:'active',id:'me',dueYear:start,due:first,done:0,club:r?.id};
  const stamps=r&&start!==w.year?Array.from({length:n},(_,i)=>({day:first+i*7})).filter(s=>s.day<=end16({year:start})):E.dates(w,outline);
  const remaining=n-stamps.length;
  return '<section class="lessonDates346"><h3>'+ico('calendar')+'Voorlopige lesdagen'+(start>w.year?' · seizoen '+start:'')+'</h3>'+
   '<ol>'+stamps.map(x=>'<li>'+esc(dateLabel(start===w.year?w:{year:start},x.day))+'</li>').join('')+'</ol>'+
   (remaining?'<small>'+quantity(remaining,'les','lessen')+' na de seizoenspauze</small>':'')+'</section>'+
   quiet('Eén dag per week. Wedstrijden gaan voor. Een verplaatste les schuift de rest mee. Bij meer gelijktijdige opleidingen blijft minder oefentijd over.');
 }
 function course(k,r){
  const c=E.courses[k];
  const icon={tactics:'tactics',youth:'school',social:'coach',market:'scout'}[k]||'school';
  return '<div class="studyCard49"><h3>'+ico(icon)+esc(c.name)+'</h3>'+
   '<small>'+c.lessons+' lessen · '+cash(c.fee)+' per les</small><p>'+esc(c.about)+'</p>'+
   item('choose:'+k+':'+(r?.id||''),'<span>Bekijk '+esc(c.name)+'</span> <b>'+cash(E.cost(k))+'</b>'+ico('next'),'studyLink346')+'</div>';
 }
 function choices(r){
  const list=E.available(w);
  return list.length?'<div class="studyGrid49">'+list.map(k=>course(k,r)).join('')+'</div>':quiet('Alle vakken zijn gevolgd of staan al in je planning.');
 }
 function history(p){
  const c=E.courses[p.key],active=E.current(w).includes(p),dates=E.dates(w,p),next=dates[0],left=E.balance(p);
  const note=next?(next.exam?'Herkansing':'Volgende les')+' op '+when(w.year,next.day):p.state==='active'?'De opleiding loopt na de seizoenspauze verder.':'';
  const ask=(task,text,cls='tiny')=>item(task+':'+p.key,text,cls);
  const buttons=active&&!w.finished?
   (p.state==='active'?ask('pause','Pauzeren'):p.state==='resit'?ask('resit','Kosteloos herkansen','primary'):
    ask('resume','Hervatten')+(p.share||p.leave?ask('personal','Verder voor eigen rekening'):''))
    +ask('reviewStop','Stoppen'):'';
  const skills=p.state==='passed'?modWorldCoachRecord.study49.summary(w,'me').find(x=>x.key===p.key)?.text:'';
  const exit=E.repayment(w,p);
  const breakdown=p.lessons.map(([y,d,own,share,assistant],i)=>
   line15('Les '+(i+1)+' · '+when(y,d),'Privé '+cash(own)+' · club '+cash(share),
    assistant?'Training door '+esc(assistant):'Eigen tijd')).join('')+
   (p.refunds||[]).map(([y,d,amount])=>line15('Terugbetaling · '+when(y,d),cash(amount))).join('');
  const ledger=[['Privé betaald',p.selfPaid],['Club betaald',p.clubPaid],['Terugbetaald',p.repaid],['Nog terug te betalen',p.owed],['Kwijtgescholden',p.waived]];
  return '<section class="studyCard49"><small>'+label[p.state]+(p.end?' · '+when(...p.end):'')+'</small><h3>'+c.name+'</h3>'+
   (note?'<p><b>'+esc(note)+'</b></p>':'')+quiet(p.reason)+
   '<progress max="'+c.lessons+'" value="'+p.done+'" aria-label="Gevolgde lessen"></progress>'+
   '<p>'+p.done+' van '+c.lessons+' lessen'+(active?' · '+mode(p):'')+'</p>'+
   (skills?'<p>'+esc(skills)+'</p>':'')+
   (p.owed?'<p><b>'+cash(p.owed)+' staat open.</b> Uit je beschikbare saldo gaat dit naar je vorige club.</p>':'')+
   '<details><summary>Lesdagen en betalingen</summary>'+
   (dates.length?'<p>'+dates.map(d=>dateLabel(w,d.day)).join(' · ')+'</p>':'')+
   (p.club&&(p.terms[0]||p.terms[1])?quiet('Afgesproken met '+(w.teams[p.club]?.name||w.defunct22?.[p.club]?.name||'de vorige club')+
    ' op '+when(...p.enrolled)+' · '+p.terms[0]+'% clubbijdrage · '+(p.terms[1]?'werktijd':'eigen tijd')+'.'+
    (p.detached?' Afspraak beëindigd op '+when(...p.detached)+'.':'')):'')+
   (exit?line15('Bij zelf opstappen vandaag',cash(exit)):'')+
   ledger.filter(([,v])=>v!=null).map(([k,v])=>line15(k,cash(v))).join('')+
   (active?line15('Restant privé',cash(left.own))+line15('Restant club',cash(left.club)):'')+
   (p.bound&&!p.detached?quiet('Bij vrijwillig vertrek vóór het einde van seizoen '+p.until+' betaal je de ontvangen bijdrage terug naar verhouding van de resterende contracttijd. Bij ontslag vervalt die plicht.'):'')+
   breakdown+(p.exams||[]).map(([y,d,sub],i)=>line15((i?'Herkansing':'Praktijkproef')+' · '+when(y,d),
    i===p.attempts-1&&p.state==='passed'?'Geslaagd':'Onvoldoende',i&&sub?'Training door '+esc(sub):'Inbegrepen bij de opleiding')).join('')+
   (p.attempts?line15('Praktijkproeven',String(p.attempts)):'')+'</details>'+actions(buttons)+'</section>';
 }
 function renderPage(){
  const mine=w.education49?.people.me,a=mine?.invitation,f=mine?.future;
  const plans=E.current(w),all=E.history(w);
  const invite=a&&a.club===w.club&&!w.unemployed20&&!plans.some(p=>p.key===a.key)&&!E.diplomas(w).includes(a.key)&&f?.key!==a.key?
   panel('Voorstel van de directie',quiet(me().name+' wil '+nameOf(a.key)+' bespreken. Bekijk de actuele kosten en lesdagen voordat je beslist.')+
    actions(item('choose:'+a.key,'Voorstel bespreken','primary')+item('decline','Afwijzen','tiny')),'accent'):'';
  const pending=f?panel('Bij je nieuwe contract',quiet((w.teams[f.club]?.name||'Nieuwe club')+' · vanaf seizoen '+f.start)+quiet(E.summary(f))):'';
  const postponed=(mine?.reminders||[]).filter(q=>q.year===w.year&&w.teams[q.club]).map(q=>
   panel(nameOf(q.key)+' · uitgesteld',quiet(w.teams[q.club].name+' · opnieuw bespreken op '+when(q.year,q.due)+'. '+q.reason)+
    (q.linked?btn('ct34:open:'+q.club,'Ga naar gesprek','tiny'):item('choose:'+q.key,'Aanvraag bekijken','tiny')))).join('');
  const ended=all.filter(p=>!plans.includes(p)).reverse();
  return invite+pending+postponed+(plans.length?coachPanel346('Mijn lesagenda',plans.map(history).join('')+jump('Kalender','Agenda','Bekijk kalender')):'')+
   coachPanel346('Opleidingen',line15('Privésaldo',cash(w.private21?.cash||0))+
    '<details class="studyInfo346"><summary>Wat heb je aan een diploma?</summary>'+
    quiet('Diploma’s zijn vrijwillig. Een bestuur kan ze meewegen bij een sollicitatie. Je leert vooral door de kennis te gebruiken. Ervaring op de werkvloer blijft meetellen.')+'</details>'+
    (w.finished?quiet('Na de seizoenswissel kun je weer een opleiding starten.'):choices()))+
   (ended.length?panel('Diploma’s en eerdere opleidingen',ended.map(history).join('')):'');
 }
 function contractRoom(r){
  modal('Opleiding in je contract',quiet('Bespreek een opleiding met '+w.teams[r.id].name+'. Pas als je tekent wordt de afspraak geldig. Een nieuwe keuze vervangt de vorige.')+
   (r.study49?quiet(E.clause(w,r))+item('clear::'+r.id,'Afspraak verwijderen','tiny'):'')+choices(r)+actions(back(r.id)));
 }
 function choose(key,r,defaults=null){
  const c=E.courses[key],id=r?.id||'',club=r?w.teams[r.id]:!w.unemployed20?me():null;
  const owner=club&&w.owner21?.active===club.id;
  const leave=defaults?defaults.leave:!!club;
  const fields=club?'<label>Bijdrage van '+esc(club.name)+'<select id="educationShare49">'+
   [...new Set([0,25,50,75,100,defaults?.share??100])].sort((a,b)=>a-b).map(n=>'<option value="'+n+'"'+(n===(defaults?.share??100)?' selected':'')+'>'+(n?n+'% · '+cash(Math.round(E.cost(key)*n*10)/1000):'Zelf betalen')+'</option>').join('')+
   '</select></label><label>Lesdagen<select id="educationTime49"><option value="day">Werktijd aanvragen</option><option value="own"'+(!leave?' selected':'')+'>Eigen tijd</option></select></label>':
   quiet('Zonder club regel en betaal je de opleiding zelf. Ook interlands gaan voor.');
  modal(c.name,'<div class="studySheet49">'+line15('Lesgeld',cash(E.cost(key)),c.lessons+' lessen van '+cash(c.fee))+
   '<p>'+esc(c.about)+'</p><p class="courseUse346"><b>Toepassen</b><br>'+esc(c.use)+'</p>'+fields+
   actions(item('check:'+key+':'+id,club&&!owner?'Aan bestuur vragen':'Verdeling controleren','primary')+back(id))+
   planDates({key},r)+quiet('In werktijd verzorgt de assistent de training. Leren naast je werk laat minder oefentijd. Je sluit af met een praktijkproef. Bij onvoldoende resultaat kun je na extra oefening gratis herkansen.')+'</div>');
 }
 function review(key,r,personal=false){
  const id=r?.id||'',share=personal?0:Number($('#educationShare49')?.value||0),leave=!personal&&$('#educationTime49')?.value==='day';
  const q=E.offer(w,'me',key,share,leave,r);
  const own=modWorldFinance.round9(E.courses[key].fee-E.shareFee(q.ok?q:{key,share:0}));
  const poor=own>(w.private21?.cash||0)&&!r;
  const split=q.ok?'<p>'+esc(E.summary(q))+'</p>'+line15('Privésaldo',cash(w.private21?.cash||0))+
    line15('Je eerste les',cash(own),'Betaling op de lesdag')+
    (q.leave&&q.club?quiet((q.start>w.year?'Verwachte vervanger vanaf het nieuwe seizoen · ':'Op lesdagen neemt ')+E.assistant(w,w.teams[q.club],false,q).name+(q.start>w.year?'.':' de training over.')):'')+
    (q.bound?quiet('Bij ontslag of faillissement vervalt de terugbetaling. Anders telt alleen de resterende contracttijd. Een openstaand deel wordt uit je latere saldo betaald.'):'')+
    (poor?quiet('Je privésaldo is te laag. Wacht op je loon of vraag een grotere bijdrage.'):''):'';
  const submit=q.ok&&!poor?item('confirm:'+key+':'+id,r?'Opnemen in voorstel':'Inschrijven','primary'):'';
  const alternative=!q.ok&&(share||leave)?item('self:'+key+':'+id,'Zelf betalen in eigen tijd'):'';
  modal(q.answer||'Voorstel', '<div id="studyOffer49" class="studySheet49"><h3>'+nameOf(key)+'</h3>'+quiet(q.reason)+
   (q.retry!=null?quiet('Vraag opnieuw vanaf '+dateLabel(w,q.retry)+'.'):'')+split+
   actions(submit+(q.retry?item('remind:'+key+':'+id,'Zet in mijn kalender','primary'):'')+alternative+item('choose:'+key+':'+id,'Ander voorstel')+back(id))+
   (q.ok?planDates(q,r)+quiet('Je betaalt alleen gevolgde lessen. Bij geldgebrek pauzeert de opleiding. Zonder werkgever lopen de bestaande clubafspraken af.'):'')+'</div>');
  $('#studyOffer49').quote49=q;
 }
 async function act(action){
  const [type,task,key,id]=action.split(':'),club=type==='studyTalk49'?task:id;
  const r=club&&modWorldCoachTalk.current(w,club);
  if(w.custom||isOwnerDesk42()||club&&!r){toast('Dit voorstel is niet beschikbaar.');return true}
  if(type==='studyTalk49'){contractRoom(r);return true}
  if(task==='choose'){
   const q=$('#studyOffer49')?.quote49;
   const same=q&&q.key===key&&q.linked===!!r&&$('#sheet').open;
   const pending=w.education49?.people.me?.reminders?.find(x=>x.key===key&&x.club===(r?.id||w.club)&&x.linked===!!r);
   const saved=same?{share:q.requested,leave:q.requestLeave}:pending?{share:pending.requested,leave:pending.leave}:null;
   choose(key,r,saved);return true;
  }
  if(task==='check'||task==='self'){review(key,r,task==='self');return true}
  if(task==='reviewStop'){
   modal('Opleiding stoppen?',quiet('De afgeronde lessen blijven betaald. Je krijgt geen diploma voor deze opleiding. Bij een nieuwe inschrijving begin je opnieuw.')+
    actions(item('stop:'+key,'Opleiding stoppen','primary')+btn('close','Verder leren')));return true;
  }
  const quote=$('#studyOffer49')?.quote49;
  if(task==='confirm'&&(!quote||key!==quote.key||quote.linked!==!!r))return true;
  const copy=w.education49&&structuredClone(w.education49),prior=r?.study49;
  const reply=task==='remind'?E.remind(w,quote,r):task==='clear'&&r?E.request(w,r,null):task==='decline'?{ok:E.decline(w),reason:'Het voorstel is afgewezen.'}:
   task==='confirm'?(r?E.request(w,r,quote):E.enrol(w,quote)):E.action(w,'me',key,task);
  if(!reply.ok){toast(reply.reason);return true}
  if(task==='confirm'&&w.education49?.people.me?.invitation?.key===key)E.decline(w);
  try{await saveWorld(w)}
  catch(e){
   if(copy)w.education49=copy;else delete w.education49;
   if(r){if(prior)r.study49=prior;else delete r.study49}
   throw e;
  }
  if(r&&!w.private21?.first34)await modUiCoachTalk.act(w,'open',r.id,saveWorld,go15);
  else{$('#sheet').close();render()}
  toast(reply.reason);return true;
 }
 return {act,renderPage};
})();
