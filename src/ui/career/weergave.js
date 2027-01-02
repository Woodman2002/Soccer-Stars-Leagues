function dismissalToday(){
 const last=w.unemployed20&&w.jobHistory?.at(-1);
 return last?.reason==='Ontslag'&&last.detail&&last.year===w.year&&last.day===w.day?last:null
}
function view15(){
 const t=me(),p=page15;
 if(tab==='Eigendom')return (p==='Mijn club'&&w.owner21?.active?decisionsToday(null,null,'',true):'')+ownerView21(p);
 if(w.unemployed20&&tab==='Overzicht'){
  const last=dismissalToday(),owner=modWorldDeals.ownerOnly21(w);
  const dismissal=last?panel('Ontslag bij '+name(last.from),quiet(last.detail+' De assistent neemt het voorlopig over.')+
   (owner||!modUiCoachFinance.settlements(w).length?jump('Trainer','Vermogen','Bekijk je afrekening'):''),'accent'):'';
  return decisionsToday(null,ownPending(w))+dismissal+(owner?ownerView21('Mijn club'):freeHub20())
 }
 if(tab==='Wereld')return world20(p);
 if(tab==='Scout')return p==='Zoeken'?searchPlayers20():p==='Jeugd'?campus29():p==='Vergelijken'?comparison29():p==='Tegenstander'?opposition29():transfer15();
 if(tab==='Bestuur'&&isOwnerDesk42()&&['Overleg','Bestuur'].includes(p))return panel('Clubbeleid',quiet('Als eigenaar bepaal jij de koers. De trainer adviseert je over de selectie.')+jump('Eigendom','Beleid','Clubbeleid')+jump('Eigendom','Overleg','Overleg'));
 if(tab==='Bestuur'&&p==='Directie')return boardView20(t);
 if(tab==='Bestuur'&&p==='Supporters')return fansView20(t);
 if(tab==='Trainer'&&p==='Opleidingen')return studyRoom49.renderPage();
 if(tab==='Trainer'&&p==='Contract')return contractRoom21();
 if(tab==='Trainer'&&p==='Vermogen')return privateRoom21();
 if(tab==='Bestuur'&&p==='Overleg')return chairRoom21();
 if(tab==='Trainer'&&p==='Cijfers')return myStats20();
 if(tab==='Trainer'&&p==='Profiel'&&w.unemployed20)return panel('Mijn profiel',cabinet32.profile('me'))+freeHub20();
 if(tab==='Geld'&&p==='Afspraken')return ledger20();
 if(tab==='Overzicht'){
  const count=Object.keys(w.owner21?.portfolio||{}).length;
  const follow=count?'<div class="followFast22">'+(w.owner21?.active?jump('Eigendom','Mijn club',ico('keys21')+' '+esc(name(w.owner21.active))):'')+jump('Eigendom','Mijn clubs',ico('cup')+' Mijn clubs · '+count)+jump('Trainer','Vermogen',ico('cash')+' Privévermogen')+'</div>':'';
  const extra=follow+investorNews22();
  return w.finished&&!w.custom?extra+closing15():overview(extra+(t.pending22&&t.founded21?rosterPanel22(t):''))
 }
 if(tab==='Menu')return menu15()+btn('manage49',ico('shield')+'Spelbeheer, uitleg en back-up'+ico('next'),'wide settings346')+btn('firstSteps','Schot, wissel en transfer oefenen','wide')+(!w.custom&&!w.unemployed20?btn('guideAgain','Korte uitleg opnieuw bekijken','wide'):'');
 if(tab==='Selectie')return isOwnerDesk42()&&p!=='Planning'?ownerContracts42(t):roster15(p);
 if(tab==='Tactiek'){
 if(p==='Opstelling')return squad();
 if(p==='Oefenduels')return (t.roster.length<5?panel('Te weinig spelers',quiet('Leg eerst minimaal vijf spelers vast.')+jump('Transfers','Markt','Spelers zoeken','primary')):'')+friendlyClub();
 return preparation49();
 }
 if(tab==='Kalender')return p==='Verjaardagen'&&!w.unemployed20&&!w.custom?calendarBirthdays346():calendar();
 if(tab==='Transfers')return transfer15();
 if(tab==='Competities')return w.custom?competition():domestic15();
 if(tab==='Europa')return europe15();
 if(tab==='Interlands')return international15();
 if(tab==='Geld')return finance15();
 if(tab==='Trainer')return trainer15();
 if(tab==='Inbox')return '<section class="postvak21">'+mailbox(w,mail15)+'</section>';
 if(tab==='Statistieken')return p==='Spelers'?roster15('Prestaties'):p==='Competitie'?leaguePanel346(nation,countries15()+tiers15()+
  summary15(w.fixtures.filter(f=>f.type==='league'&&!f.withdrawn22&&f.code===nation+'/'+div)),divName(div)):p==='Interlands'?internationalStats49():teamSummary346(t);
 if(tab==='Historie')return p==='Seizoenen'?archive346():p==='Prijzen'?leaguePanel346('Erelijst',honours15('club'),t.name):leaguePanel346('Beoordelingen',empty15(w.history.filter(x=>x.board&&!x.unemployed20).map(x=>line15('S'+x.year+' · '+esc(modUiTournamentPanels.title33(w,x,x.club)),Number.isFinite(x.board.trust)?x.board.trust+'/100':'Onbekend',(x.board.goals||[]).map(g=>esc(g.label)+' · '+(g.met?'behaald':g.final?'gemist':'lopend')).join('<br>'),x.club?'old20:'+x.year+':'+x.club:'')).join('')));
 if(tab==='Bestuur'){
 if(p==='Bestuur')return board15();
 if(p==='Accommodatie')return panel('Accommodatie',ground(w));
 if(p==='Erelijst')return panel('Erelijst',honours15('club'));
 return panel(t.name,stats15(['Spelreputatie',Math.round(t.prestige)],['Gemiddelde rating van de beste vijf',(t.roster.length>=5?quality(t).toFixed(1).replace('.',','):'tekort van '+(5-t.roster.length))],['Kas',amount15(t.cash)])+club15(t,divName(t.division),'Clubprofiel en ontwikkeling')+jump('Historie','','Clubarchief')+jump('Geld','','Financiën')+btn('rulesworld','Spelbeheer','tiny'));
 }
 return overview();
}
// Include the real menu height in scroll clearance when larger text,
// a different role or a screen rotation changes the number of rows.
// A team name may occupy several lines. Reserve room for its longest
// word before choosing two columns. Rectangles can already span lines.
function teamColumns49(pair){
 // Always measure the same two-column layout. The stacked badge has a
 // different width and could otherwise flip the ResizeObserver every frame.
 pair.classList.remove('stacked49','wide49');
 const range=document.createRange(),ground=pair.querySelector('.ground21');
 let size=0;
 for(const title of pair.querySelectorAll('b')){
  const text=title.firstChild;
  if(text?.nodeType!==Node.TEXT_NODE)continue;
  for(const word of text.data.matchAll(/\S+/g)){
   range.setStart(text,word.index);
   range.setEnd(text,word.index+word[0].length);
   const length=Array.from(range.getClientRects()).reduce((sum,r)=>sum+r.width,0);
   size=Math.max(size,length);
  }
 }
 const gap=parseFloat(getComputedStyle(pair).columnGap)||0;
 // In the compact card the venue sits between the two crests.
 // Both names can use the space beneath it. Stack if either badge
 // or either team's longest word needs more room than is available.
 const space=pair.clientWidth,between=getComputedStyle(ground).position==='absolute';
 const side=(space-(between?gap:ground.offsetWidth+2*gap))/2;
 const crest=pair.querySelector('.ticket-crest');
 const tight=between&&side<(crest?.offsetWidth||0)+ground.offsetWidth+1;
 pair.classList.toggle('stacked49',tight||size>side-.5);
 pair.classList.toggle('wide49',size>space-68);
}
// Keep whole labels in the viewport. The same rail can still be swiped,
// operated by keyboard or expanded to show all destinations.
function sizeRail49(rail){
 const box=rail.parentElement,button=box.querySelector('.expand15'),list=[...rail.children];
 if(!list.length||!button||!box.clientWidth)return;
 const font=parseFloat(getComputedStyle(rail.querySelector('button span')).fontSize);
 if(rail.classList.contains('expanded15')){
  rail.style.setProperty('--tabWidth49',Math.max(110,Math.ceil(font*8))+'px');
  return;
 }
 // A short group fits better on one or two lines. Use a sliding
 // rail with an explicit overview when the labels need more room.
 const cols=list.length<=4?list.length:Math.ceil(list.length/2);
 const fit=list.length<=7&&box.clientWidth>=font*cols*5.9;
 rail.classList.toggle('all346',fit);
 if(fit){
  button.hidden=true;delete rail.dataset.layout;
  rail.style.setProperty('--across346',cols);rail.scrollLeft=0;return;
 }
 const min=Math.max(font*5,...list.map(item=>item.querySelector('span').scrollWidth+14+(item.querySelector('svg')?.clientWidth||0)+5));
 const total=box.clientWidth;
 button.hidden=min*list.length<=total;
 const visible=Math.min(list.length,Math.max(1,Math.floor(rail.clientWidth/min)));
 const key=[visible,rail.clientWidth,list.length].join('/');
 if(rail.dataset.layout===key)return;
 rail.dataset.layout=key;
 rail.style.setProperty('--visible49',visible);
 const active=rail.querySelector('.on');
 if(active)rail.scrollLeft=active.offsetLeft-list[0].offsetLeft;
}
let navigationSize49;
function watchMenu49(nav,rail){
 if(!window.ResizeObserver)return;
 const root=document.documentElement;
 navigationSize49?.disconnect();
 const standings=document.querySelectorAll('#app .stand22');
 const pair=document.querySelector('#app .upcoming21 .fixture-pair');
 let frame;
 navigationSize49=new ResizeObserver((_,observer)=>{
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   if(observer!==navigationSize49)return;
   if(!nav.isConnected){
    root.style.removeProperty('--top49');
    root.style.removeProperty('--bottom49');
    observer.disconnect();
    return;
   }
   if(rail)sizeRail49(rail);
   if(pair)teamColumns49(pair);
   for(const table of standings){
    const size=parseFloat(getComputedStyle(table.querySelector('th')).fontSize);
    // On the dashboard all three values share a single touch target.
    const wrap=table.classList.contains('compact346')?12.5*size:18*size;
    table.classList.toggle('stacked49',table.clientWidth<wrap);
   }
   const styles=getComputedStyle(nav),bottom=styles.position==='fixed';
   const extra=bottom?22:8+(parseFloat(styles.top)||0);
   root.style.removeProperty(bottom?'--top49':'--bottom49');
   root.style.setProperty(bottom?'--bottom49':'--top49',(nav.offsetHeight+extra)+'px');
  });
 });
 navigationSize49.observe(nav,{box:'border-box'});
 for(const table of standings)navigationSize49.observe(table);
 if(rail){navigationSize49.observe(rail);navigationSize49.observe(rail.parentElement)}
 if(pair)navigationSize49.observe(pair);
}
// The owner overview precedes the switch to a separate transfer desk.
// Resolve its club once for both the header and the read-only account summary.
// A free coach's navigation anchor is never a club appointment.
function contextClub346(){
 const base=getW(),owner=base.teams[base.owner21?.active];
 if(owner&&(tab==='Eigendom'||isOwnerDesk42()||base.unemployed20))return owner;
 return base.unemployed20?null:base.teams[base.club];
}
function render(){
 if(!w)return;
 if(w.private21?.first34){
  const app=$('#app');app.dataset.hub='Trainer';
  app.innerHTML='<div class="pages15 ctStart" style="'+modUiPrestige.palette346(w.teams[w.club])+'">'+panel('Je eerste contract',modUiCoachTalk.conversation(w,modWorldCoachTalk.current(w,w.club))+modUiClubStart.challenge(w,w.teams[w.club]))+btn('home','Terug naar het hoofdmenu','tiny')+'</div>';
  return
 }
 const t=me(),custom=w.custom;
 const tabs=isOwnerDesk42()?['Eigendom','Selectie','Scout','Transfers','Geld']:w.unemployed20?['Overzicht','Wereld','Menu','Trainer','Interlands']:custom?['Overzicht','Kalender','Competities']:['Overzicht','Selectie','Menu','Kalender','Transfers'];
 ownerLogos21();const section=view15();
 const nav=tabs.map(x=>'<button data-act="tab:'+x+'" '+(x===tab||x==='Menu'&&!tabs.includes(tab)?'aria-current="page"':'')+'>'+ico(hubs[x]?.[0]||(x==='Menu'?'menu':'home'))+'<span>'+x+'</span></button>').join('');
 const ownedClub=w.teams[w.owner21?.active];
 const current=contextClub346();
 const role=!current?'Vrije trainer':custom?'Eigen competitie':current===ownedClub?
  (!getW().unemployed20&&getW().club===ownedClub.id?'Eigenaar en trainer':'Eigenaar'):'Trainer';
 const status='S'+w.year+' · '+dateLabel(w)+(custom?'':' · '+clockText346())+' · '+role;
 const division=current&&!custom?'<span class="division49">'+esc(divName(current.division))+'</span>':'';
 const clubMark='<span class="clubMark49" aria-hidden="true">'+(current?crest(current):ico('coach'))+'</span>';
 const clubTitle=clubMark+'<span><span class="clubTitle49"><b>'+esc(current?current.name:'Zonder club')+'</b>'+division+'</span><small>'+esc(status)+'</small></span>';
 const home=current?'<button class="homeClub345" data-act="clubpage:'+esc(current.id)+'" aria-label="Clubpagina van '+esc(current.name)+' · '+esc(status)+'">'+clubTitle+'</button>':'<div class="homeClub345">'+clubTitle+'</div>';
 $('#app').innerHTML='<div class="bar15"><div>'+home+'</div>'+(isOwnerDesk42()?jump('Eigendom','Mijn club','Mijn club','post15'):custom||w.unemployed20?'':jump('Inbox','',ico('mail')+'<span class="postTitle49">Inbox</span>'+badge15('Inbox'),'post15'))+'</div>'+
 '<nav class="club-nav nav15" aria-label="Clubnavigatie">'+nav+'</nav><div class="career-pages pages15">'+(custom?'':header15())+(tab==='Overzicht'||tab==='Eigendom'&&page15==='Mijn club'?modUiSaves.reminder(getW()):'')+section+'</div>';
 const bar=$('.bar15');modUiLanding.colour31(bar,current);
 const skin=modUiPrestige.palette346(current);
 for(const el of [bar,$('.nav15'),$('.pages15')])el.style.cssText+=';'+skin;
 $('.pages15').dataset.page=page15;
 $('.pages15').style.cssText+=detailArt346(tab,page15);
 bindMenu49();
 if(tab==='Transfers'&&page15==='Clubrelaties')bindPartners49();
 if(tab==='Inbox')modUiDesk.bindMail32(w,mail15);
 $('#app').dataset.hub=tab;
 if(tab==='Eigendom'&&page15==='Clubhistorie')modUiHeritage42.bind(w,w.teams[w.owner21?.active]||null);
 if($('#inline31'))modUiTeamSheet.editor22(w,t,{pool:t.roster.filter(p=>modWorldEmergency.playable(w,t,p)),mount:$('#inline31'),onBack:render,onApply:()=>{render();toast('Basisopstelling ingesteld')}});
 bindTopics();modUiPrestige.bind(w);modUiNews.bind(w);bindMarket346();squad14.bind(w,render);planning14.bind(w,render);
 bindOwner22();bindCoachOffer49();modUiAccounts.bindCash42(w);modUiLicensing.bindSalary11($('#ownSalary21'));
 if(document.querySelector('#app input:is([data-euros49],[data-euros])'))modUiShared.showEuros42($('#app'),'input:is([data-euros49],[data-euros])');
 if($('#ownCountry21'))$('#ownCountry21').onchange=e=>{ownerCountry21=e.target.value;ownerSelected21='';render()};
 if($('#ownClub21'))$('#ownClub21').onchange=e=>{ownerSelected21=e.target.value;render()};
 if($('#year20'))$('#year20').onchange=e=>{pick20=+e.target.value;page20=0;render()};
 if($('#location20'))$('#location20').onchange=e=>{location20=e.target.value;page20=0;render()};
 if($('#level20'))$('#level20').onchange=e=>{level20=e.target.value;page20=0;render()};
 const findName=$('[data-find20="text"]');
 if(findName)findName.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('[data-act="find20"]').click()}
 };
 if($('#query20'))$('#query20').onkeydown=e=>{if(e.key==='Enter'){query20=e.target.value.trim();page20=0;render()}};
 const rail=$('.rail15');
 if(rail){
  const button=document.createElement('button'),box=document.createElement('div');
  button.className='expand15';
  button.hidden=rail.scrollWidth<=rail.clientWidth+1;
  rail.id='onderdelen49';
  button.setAttribute('aria-controls',rail.id);
  function toggle(open){
   rail.classList.toggle('expanded15',open);
   button.setAttribute('aria-expanded',String(open));
   button.setAttribute('aria-label',open?'Onderdelen inklappen':'Alle onderdelen tonen');
   button.innerHTML=ico(open?'back':'menu');
   if(!open&&rail.parentElement===box){delete rail.dataset.layout;sizeRail49(rail)}
  }
  toggle(false);
  button.onclick=()=>toggle(!rail.classList.contains('expanded15'));
  box.onfocusin=e=>{
   // The browser's default keyboard scroll ignores the fixed navigation.
   const item=e.target;
   if(!rail.contains(item)||!item.matches(':focus-visible'))return;
   requestAnimationFrame(()=>{
    if(document.activeElement!==item)return;
    const rect=item.getBoundingClientRect(),nav=$('.nav15');
    const bar=nav&&getComputedStyle(nav).position==='fixed'?nav.getBoundingClientRect():null;
    const top=bar&&bar.top<=0?bar.bottom:0;
    const bottom=bar&&bar.top>0?bar.top:innerHeight;
    if(rect.top<top+4||rect.bottom>bottom-4)item.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   });
  };
  box.onkeydown=e=>{
   if(e.key!=='Escape'||!rail.classList.contains('expanded15'))return;
   e.preventDefault();
   toggle(false);
   button.focus();
  };
  box.className='rails15';
  rail.before(box);
  box.append(rail,button);
  sizeRail49(rail);
 }
 watchMenu49($('.nav15'),rail);
 const active=$('.rail15 .on');if(active){active.setAttribute('aria-current','page');active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.firstElementChild.offsetLeft}
 if(w.incoming&&$('#netBid14')&&$('#incomingShare49')){
  const select=$('#incomingShare49'),submit=$('[data-act="acceptincoming"]');
  const update=()=>{
   const status={},quote=modWorldMarket.saleQuote(w,w.incoming.id,Number(select.value),status);
   if(submit)submit.disabled=!quote;
   const o=w.incoming,net=$('#netBid14');
   const simple=quote&&quote.price===o.price&&!quote.split&&!quote.extra&&!quote.later&&!quote.share;
   const amount=simple?'Betaling direct na akkoord':quote?incomingAmount14(quote.price):
    status.funds49?'De koper kan nu nog niet betalen. Je kunt tot de einddatum wachten of het bod afwijzen.':
    'Akkoord nu niet mogelijk. Controleer het percentage en de inzetbare selectie. De koper of speler kan ook afhaken.';
   const changed=quote&&quote.sellOn!==(o.sellOn??0);
   net.textContent=changed?(quote.sellOn?'Met '+quote.sellOn+'% van de winst':'Zonder winstaandeel')+
    (simple?' blijft de prijs '+cash(quote.price):' · '+amount):amount;
  };
  select.onchange=update;update();
 }
 if($('#markettext')){
  $('#markettext').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('[data-act="findmarket"]').click()}};
  const pref=$('#marketneed'),sort=$('#marketsort'),fast=$('#sort31');
  const sortChanged=()=>{
   if(sort.value!=='fit')pref.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
  };
  if(fast){fast.innerHTML=sort.innerHTML;fast.value=sort.value;
   fast.previousElementSibling.textContent=({fit:'Stafadvies',price:marketFilter==='loan'?'Huursom ↑':'Kosten ↑',weekly:'Weekloon ↑',contract:'Looptijd ↑'})[sort.value]||sort.selectedOptions[0]?.textContent||'Sorteren';
   fast.onchange=()=>{sort.value=fast.value;sortChanged();$('[data-act="applyfilters"]').click()};
  }
  $('#more-filters').oninput=()=>{$('#warn8').textContent=''};
  const applied=$('#applied8');
  if(applied){
   const f=marketDetail,terms=[];
   if(marketCountry)terms.push(marketCountry);
   if(marketSort!=='fit')terms.push(sort.selectedOptions[0].textContent);
   if(marketNeed)terms.push(pref.querySelector('[aria-pressed=true] b').textContent+' eerst');
   if(marketFee!=='')terms.push('Tot '+cash(marketFee));
   if(marketWage!=='')terms.push('Loon tot '+cash(marketWage)+'/wk');
   if(f.minAge||f.maxAge)terms.push((f.minAge&&f.maxAge?f.minAge+'–'+f.maxAge:f.minAge?'Vanaf '+f.minAge:'Tot en met '+f.maxAge)+' jaar');
   for(const node of document.querySelectorAll('#more-filters select[data-market]'))if(node.value)terms.push(node.selectedOptions[0].textContent);
   if(f.rating)terms.push('Rating ≥ '+f.rating);
   if(f.potential)terms.push('Potentie ≥ '+f.potential);
   if(f.contract)terms.push('Contract ≤ '+f.contract+' jr');
   if(f.price!=null)terms.push('Waarde ≤ '+cash(f.price));
   for(const [k,v] of Object.entries(marketMinima))if(v)terms.push(attributes[k]+' ≥ '+v);
   applied.textContent=terms.join(' · ');
  }
  sort.onchange=sortChanged;
 }
 if($('#marketfilter'))$('#marketfilter').onchange=e=>{page15=e.target.value==='watch'?'Shortlist':'Markt';marketText=$('#markettext').value.trim();marketFilter=e.target.value;marketPage=0;render()};
 if($('#archiveyear')){
  $('#archiveyear').onchange=e=>{archiveYear=Number(e.target.value);render()};
  for(const control of document.querySelectorAll('[data-history33]'))control.onclick=()=>{
   const offset=control.parentElement.scrollLeft;
   archiveYear=Number(control.dataset.history33);
   render();
   const selected=$('[data-history33][aria-pressed=true]');
   if(selected){
    selected.parentElement.scrollLeft=offset;
    selected.focus({preventScroll:true});
    selected.scrollIntoView({block:'nearest',inline:'nearest'});
   }
  };
  if($('#rival33'))$('#rival33').onchange=e=>{
   let count=0;
   for(const row of document.querySelectorAll('[data-rival33]')){
    row.hidden=!!e.target.value&&e.target.value!==row.dataset.rival33;
    if(!row.hidden)count++;
   }
   $('#rivalCount33').textContent=quantity(count,'duel');
  };
 }
 if($('#archiveclub'))$('#archiveclub').onchange=e=>{archiveClub=e.target.value;render()};
 if($('#international-focus'))$('#international-focus').onchange=e=>{internationalFocus=e.target.value;render()};
 if($('#compcountry'))$('#compcountry').onchange=e=>{nation=e.target.value;render()};
 if($('#compdiv'))$('#compdiv').onchange=e=>{div=+e.target.value;render()};
}
