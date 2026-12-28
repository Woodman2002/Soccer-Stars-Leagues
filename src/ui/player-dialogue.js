// ui/player-dialogue.js
const modUiPlayerDialogue=(()=>{
const {btn,cash,esc,options,toast}=modUiShared;
const A=modWorldPlayerDialogue;
const action=(k,text,style='')=>btn('playerTalk34:'+k,text,style);
const date=(w,d)=>esc(modWorldCareer.dateLabel(w,d));
function panel(){
 return '<section class="pTalk34" id="dialogue34"><div class="exchange34" aria-live="polite"></div>'+
 '<div class="edit34"><label>Wat wil je benadrukken?<select id="argument34">'+options(Object.entries(A.topics),'package')+'</select></label>'+
 action('offer','Ik leg dit voorstel voor','primary')+'</div><div class="timing34"></div></section>';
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
// Compare two proposals already exchanged with this club. Editing the
// current draft does not change either column of this conversation.
function compareOffers(mine,theirs){
 const left=mine.flags,right=theirs.flags;
 const row=(term,a,b,keep=false)=>a===b&&!keep?'':'<div><dt>'+esc(term)+'</dt><dd>'+esc(a)+
  '</dd><dd'+(a!==b?' class="askedChange"':'')+'>'+esc(b)+'</dd></div>';
 const money=(key,title,keep=false)=>row(title,cash(left[key]||0),cash(right[key]||0),keep);
 const option=(key,title)=>row(title,left[key]?'Ja':'Nee',right[key]?'Ja':'Nee');
 const role=x=>modWorldDeals.roles17[x.role];
 return '<dl class="offerDiff"><div><dt>Voorstel</dt><dd>Je bood</dd><dd>Tegenbod</dd></div>'+
  money('sign28','Tekengeld',true)+row('Per week',cash(mine.weekly),cash(theirs.weekly),true)+
  row('Seizoenen',mine.years,theirs.years)+row('Rol',role(mine),role(theirs))+
  Object.entries(A.extras).map(([key,title])=>money(key,title)).join('')+
  money('releasePrice28','Afkoopsom')+money('dropPrice42','Bij degradatie')+
  option('adjust','Loon bij klassewissel')+option('extend','Cluboptie')+option('step42','Stap hoger')+
  '</dl>';
}
function currentTerms(x){
 const extras=A.parts(x).slice(4);
 return '<div class="myTerms"><span>Per week<b>'+cash(x.weekly)+'</b></span>'+
  '<span>Tekengeld<b>'+cash(x.flags.sign28)+'</b></span></div>'+
  '<small>'+esc([modWorldDeals.roles17[x.role],modUiShared.quantity(x.years,'seizoen','seizoenen'),...extras].join(' · '))+'</small>';
}
function bind(sheet,w,p,owner,years,refresh){
 const t=w.teams[w.club],box=sheet.querySelector('#dialogue34');
 const submit=sheet.querySelector('[data-act^="makebid:"],[data-act^="signrenew:"],[data-act^="sendpackage34:"],[data-act^="desk22:send:"]');
 const edit=box.querySelector('.edit34'),offer=edit.querySelector('button'),argument=edit.querySelector('select');
 const exchange=box.querySelector('.exchange34'),timing=box.querySelector('.timing34');
 const renew=owner===t.id,pending=w.offers.find(o=>o.id===p.id&&o.personal17);
 // Keep signing and alternate replies together. For a bid, the date
 // and financial conditions still precede the binding action.
 const jump=sheet.querySelector('#focusPay');
 if(renew&&jump)timing.before(sheet.querySelector('#reply17'),submit);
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
  else if(jump){
   const label=renew?'Ik verleng dit contract':owner==='free'?'Ik bied dit contract aan':'Ik breng dit bod uit';
   const term=modUiShared.quantity(draft.years,'seizoen','seizoenen');
   submit.classList.add('contractAnswer');
   submit.innerHTML=label+'<small>Bindend · '+term+' · '+cash(draft.weekly)+' per week</small>';
  }
  const history=a?.log.length>1?'<details><summary>Eerdere berichten · '+(a.log.length-1)+'</summary>'+a.log.slice(1).reverse().map(([day,me,agent])=>
   '<p><b>'+date(w,day)+' · '+esc(me)+'</b><small>'+esc(agent)+'</small></p>').join('')+'</details>':'';
  const warning=stale?'Sinds ons akkoord zijn de omstandigheden veranderd. Bespreek de nieuwe looneis of het bezwaar hierboven.':state==='expired'?'De termijn is verstreken. Een nieuw gesprek kan andere voorwaarden opleveren.':a?.reply;
  const counterFirst=state==='counter'&&a.counter&&!changed;
  const preview=state==='counter'&&a.counter?'<div class="counter34"><b>De zaakwaarnemer stelt voor</b>'+
   compareOffers(a.offer,a.counter)+action('copy','Ik neem dit over<small>Vul het tegenbod in als concept</small>',counterFirst?'primary':'')+'</div>':'';
  exchange.innerHTML='<header><b>'+(stale?'Herbeoordeling':state?A.labels[state]+' · ronde '+a.round:'Concept')+'</b>'+until+'</header>'+
   (a?'<p class="agentSays"><b>Zaakwaarnemer</b>'+esc(warning)+'</p>'+preview+(agreed?'':history):
   '<p>Bespreek je voorstel. Dit gesprek legt nog niets vast.</p>')+
   (draft?'<div class="offer34"><b>'+(agreed?'Afgesproken pakket':'Jouw concept')+'</b>'+currentTerms(draft)+
    '<small>'+start+(winter?'De looptijd komt bovenop het restant van dit seizoen. ':'')+'Einddatum '+contract16(w,draft.years+Number(winter))+'.</small>'+
    (changed?'<small>Wijzigingen tegenover je vorige voorstel</small>'+changes(a.offer,draft):a?.previous&&!agreed?changes(a.previous,a.offer):'')+'</div>':
    '<p class="warning17">Vul een geldig weekloon in hele euro’s in. Gebruik voor premies en tekengeld hele duizenden.</p>')+
   (agreed&&!renew?'<small>Je bod wordt bindend zodra je het verstuurt. De speler kan nog voor een ander bod kiezen. Ondertekening volgt bij akkoord en financiële dekking.</small>':'');
  edit.hidden=agreed||!['','agreed','counter'].includes(state);
  offer.disabled=!draft;
  offer.textContent=!state?'Ik leg dit voorstel voor':changed?'Ik bespreek dit nieuwe voorstel':'Ik licht mijn voorstel toe';
  offer.classList.toggle('primary',!counterFirst);
  timing.innerHTML=(agreed&&jump&&!renew?'<button type="button" class="primary" id="reviewTerms">Ik controleer de betaling</button>':'')+
   (agreed&&jump?'<button type="button" id="reviseTerms">Ik stel iets anders voor</button>':'')+
   (['counter','agreed'].includes(state)&&!a.asked&&a.until<limit?action('time','Ik wil meer bedenktijd'):'')+
   (['wait','counter','agreed'].includes(state)?action('pause','Ik onderbreek het gesprek'):'')+
   (['pause','expired'].includes(state)||state==='closed'&&a.retry<=w.day?action('resume','Ik wil verder praten'):'')+
   (agreed?history:'');
  if(agreed&&jump){
   timing.querySelector('#reviseTerms').onclick=()=>jump.click();
   if(!renew)timing.querySelector('#reviewTerms').onclick=()=>{
    const cost=sheet.querySelector('#costpreview');
    cost.tabIndex=-1;cost.focus({preventScroll:true});cost.scrollIntoView({block:'start'});
   };
  }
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
