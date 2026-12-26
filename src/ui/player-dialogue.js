// ui/player-dialogue.js
const modUiPlayerDialogue=(()=>{
const {btn,esc,options,toast}=modUiShared;
const {cash}=modUiShared;
const A=modWorldPlayerDialogue;
const action=(k,text,style='')=>btn('playerTalk34:'+k,text,style);
const date=(w,d)=>esc(modWorldCareer.dateLabel(w,d));
function panel(){
 return '<section class="pTalk34" id="dialogue34"><div class="exchange34" aria-live="polite"></div>'+
 '<div class="edit34"><label>Wat wil je benadrukken?<select id="argument34">'+options(Object.entries(A.topics),'package')+'</select></label>'+
 action('offer','Voorleggen aan zaakwaarnemer','primary')+'</div><div class="timing34"></div></section>';
}
function list(w){
 const t=w.teams[w.club];
 if(!t?.playerTalk34||w.unemployed20||w.finished)return '';
 const rows=t.playerTalk34.map(a=>{
  const p=(w.teams[a.owner]?.roster||w.free).find(p=>p.id===a.id);
  if(!p||!A.find(w,t,p,a.owner)||p.loan||modWorldMarket.agreement14(w,p)||w.offers.some(o=>o.id===p.id))return '';
  const state=A.stage(w,a),renew=a.owner===w.club;
  const when=state==='closed'||state==='expired'||state==='pause'?'':' · t/m '+date(w,Math.min(a.until,A.limit42(w,a.owner,p.id)));
  return btn(renew?'renew:'+t.roster.indexOf(p):'bid:'+esc(a.owner)+':'+esc(p.id),
   '<b>'+esc(p.name)+'</b><small>'+(renew?'Verlenging':'Aankoop')+' · '+A.labels[state]+when+'</small>');
 }).join('');
 return rows?'<div class="openTalks34"><h3>Gesprekken met spelers</h3>'+rows+'</div>':'';
}
function fill(sheet,x,years){
 if(!x)return;
 years.value=x.years;
 sheet.querySelector('#role17').value=x.role;
 sheet.querySelector('#weekly17').value=Math.round(x.weekly*1000);
 sheet.querySelector('#sign28').value=x.flags.sign28*1000;
 sheet.querySelector('#releasePrice28').value=x.flags.buyout?x.flags.releasePrice28*1000:'';
 sheet.querySelector('#dropPrice42').value=x.flags.dropPrice42?x.flags.dropPrice42*1000:'';
 for(const b of sheet.querySelectorAll('[data-clause20]')){
  const k=b.dataset.clause20;
  if(['split','extra','dependent'].includes(k))continue;
  b.checked=k==='step42'?x.flags.step42===true:!!x.flags[k];
 }
 for(const field of sheet.querySelectorAll('[data-bonus34]'))field.value=x.flags[field.dataset.bonus34]*1000||'';
}
function bind(sheet,w,p,owner,years,refresh){
 const t=w.teams[w.club],box=sheet.querySelector('#dialogue34');
 const submit=sheet.querySelector('[data-act^="makebid:"],[data-act^="signrenew:"],[data-act^="sendpackage34:"],[data-act^="desk22:send:"]');
 const edit=box.querySelector('.edit34'),offer=edit.querySelector('button'),argument=edit.querySelector('select');
 const exchange=box.querySelector('.exchange34'),timing=box.querySelector('.timing34');
 const renew=owner===t.id,pending=w.offers.find(o=>o.id===p.id&&o.personal17);
 const current=()=>A.find(w,t,p,owner);
 const initial=current();
 const restore=initial?.offer&&initial.offer.years>(renew?p.contract:0);
 if(restore)fill(sheet,initial.offer,years);
 let draft;
 const text=xs=>'<small>'+esc(xs.join(' · '))+'</small>';
 const changes=(before,after)=>text(A.changes(before,after));
 function draw(q,weekly){
  draft=A.snapshot(q,weekly);
  const a=current(),state=A.stage(w,a);
  const signed=A.ready(w,t,p,owner,draft),stale=signed&&(!q.willing||weekly<q.minimum),agreed=signed&&!stale,changed=a&&draft&&A.changes(a.offer,draft).length;
  const delayed=!renew&&modWorldMarket.deferred14(w,owner);
  const winter=delayed||!renew&&w.day>=164;
  const start=delayed?'Aansluiting op '+date(w,164)+' bij akkoord. ':'';
  const limit=A.limit42(w,owner,p.id);
  const until=state&&['agreed','counter','wait'].includes(state)?'<small>Geldig t/m '+date(w,Math.min(a.until,limit))+'</small>':'';
  submit.hidden=!agreed;
  submit.textContent=pending?'Wijziging bindend bevestigen':renew?'Verlenging ondertekenen':owner==='free'?'Bindend contract aanbieden':'Bindend bod uitbrengen';
  if(!agreed)submit.disabled=true;
  const history=a?.log.length>1?'<details><summary>Eerdere berichten · '+(a.log.length-1)+'</summary>'+a.log.slice(1).reverse().map(([day,me,agent])=>
   '<p><b>'+date(w,day)+' · '+esc(me)+'</b><small>'+esc(agent)+'</small></p>').join('')+'</details>':'';
  const warning=stale?'Sinds ons akkoord zijn de omstandigheden veranderd. Bespreek de nieuwe looneis of het bezwaar hierboven.':state==='expired'?'De termijn is verstreken. Een nieuw gesprek kan andere voorwaarden opleveren.':a?.reply;
  const preview=state==='counter'&&a.counter?'<div class="counter34"><b>De zaakwaarnemer stelt voor</b>'+
   text(A.parts(a.counter))+'<small>Wijzigingen tegenover je voorstel</small>'+changes(a.offer,a.counter)+action('copy','Tegenvoorstel invullen')+'</div>':'';
  exchange.innerHTML='<header><b>'+(stale?'Herbeoordeling':state?A.labels[state]+' · ronde '+a.round:'Concept')+'</b>'+until+'</header>'+
   (a?'<p>'+esc(warning)+'</p>'+preview+history:'<p>Bespreek eerst de persoonlijke voorwaarden. Je legt hiermee nog niets vast.</p>')+
   (draft?'<div class="offer34"><b>'+(agreed?'Afgesproken pakket':'Jouw concept')+'</b>'+text(A.parts(draft))+
    '<small>'+start+(winter?'De looptijd komt bovenop het restant van dit seizoen. ':'')+'Einddatum '+contract16(w,draft.years+Number(winter))+'.</small>'+
    (changed?'<small>Wijzigingen tegenover je vorige voorstel</small>'+changes(a.offer,draft):a?.previous&&!agreed?changes(a.previous,a.offer):'')+'</div>':
    '<p class="warning17">Vul een geldig weekloon in hele euro’s in. Gebruik voor premies en tekengeld hele duizenden.</p>')+
   (agreed?'<small>'+(renew?'Controleer de kosten en onderteken hieronder om te verlengen.':'Jouw bod is bindend zodra je het hieronder verstuurt. Bij akkoord en financiële dekking volgt ondertekening. De speler kan nog voor een ander bod kiezen.')+'</small>':'');
  edit.hidden=agreed||!['','agreed','counter'].includes(state);
  offer.disabled=!draft;
  offer.textContent=state?'Aangepast voorstel bespreken':'Voorleggen aan zaakwaarnemer';
  timing.innerHTML=(['counter','agreed'].includes(state)&&!a.asked&&a.until<limit?action('time','Bedenktijd vragen'):'')+
   (['wait','counter','agreed'].includes(state)?action('pause','Gesprek afbreken'):'')+
   (['pause','expired'].includes(state)||state==='closed'&&a.retry<=w.day?action('resume','Gesprek hervatten'):'');
 }
 box.move34=move=>{
  const a=current();
  if(move==='copy'&&a?.counter&&A.stage(w,a)==='counter'){
   fill(sheet,a.counter,years);argument.value='package';refresh(false);
   offer.focus({preventScroll:true});offer.scrollIntoView({block:'nearest'});return false;
  }
  const result=A.respond(w,t,p,owner,move,draft,argument.value);
  if(!result){toast('Controleer de voorwaarden en de reactietermijn.');return false}
  argument.value='package';
  if(move==='offer')fill(sheet,result.offer,years);
  refresh(false);
  box.scrollIntoView({block:'start'});
  return true;
 };
 return {restore,draw};
}
return {panel,bind,list,fill};
})();
