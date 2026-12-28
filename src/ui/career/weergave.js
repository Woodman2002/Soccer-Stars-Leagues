function dismissalToday(){
 const last=w.unemployed20&&w.jobHistory?.at(-1);
 return last?.reason==='Ontslag'&&last.detail&&last.year===w.year&&last.day===w.day?last:null
}
function view15(){
 const t=me(),p=page15;
 if(tab==='Eigendom')return ownerView21(p);
 if(w.unemployed20&&tab==='Overzicht'){
  const last=dismissalToday(),owner=modWorldDeals.ownerOnly21(w);
  const dismissal=last?panel('Ontslag bij '+name(last.from),quiet(last.detail+' De assistent neemt het voorlopig over.')+
   (owner||!modUiCoachFinance.settlements(w).length?jump('Trainer','Vermogen','Bekijk je afrekening'):''),'accent'):'';
  return dismissal+(owner?ownerView21('Mijn club'):freeHub20())
 }
 if(tab==='Wereld')return world20(p);
 if(tab==='Scout')return p==='Zoeken'?searchPlayers20():p==='Jeugd'?campus29():p==='Vergelijken'?comparison29():p==='Tegenstander'?opposition29():transfer15();
 if(tab==='Bestuur'&&isOwnerDesk42()&&['Overleg','Bestuur'].includes(p))return panel('Clubbeleid',quiet('Als eigenaar bepaal jij de koers. De trainer adviseert je over de selectie.')+jump('Eigendom','Beleid','Clubbeleid')+jump('Eigendom','Overleg','Overleg'));
 if(tab==='Bestuur'&&p==='Directie')return boardView20(t);
 if(tab==='Bestuur'&&p==='Supporters')return fansView20(t);
 if(tab==='Trainer'&&p==='Contract')return contractRoom21();
 if(tab==='Trainer'&&p==='Vermogen')return privateRoom21();
 if(tab==='Bestuur'&&p==='Overleg')return chairRoom21();
 if(tab==='Trainer'&&p==='Cijfers')return myStats20();
 if(tab==='Trainer'&&p==='Profiel'&&w.unemployed20)return panel('Mijn profiel',cabinet32.profile('me'))+freeHub20();
 if(tab==='Geld'&&p==='Afspraken')return ledger20();
 if(tab==='Overzicht'){
  const count=Object.keys(w.owner21?.portfolio||{}).length;
  const follow=count?'<div class="followFast22">'+(w.owner21?.active?jump('Eigendom','Mijn club',ico('keys21')+' '+esc(name(w.owner21.active))):'')+jump('Eigendom','Mijn clubs',ico('cup')+' Mijn clubs · '+count)+jump('Trainer','Vermogen',ico('cash')+' Privévermogen')+'</div>':'';
  return follow+investorNews22()+(w.finished&&!w.custom?closing15()+board15():(t.pending22&&t.founded21?rosterPanel22(t):'')+overview())
 }
 if(tab==='Menu')return menu15()+btn('firstSteps','Schot, wissel en transfer oefenen','wide')+(!w.custom&&!w.unemployed20?btn('guideAgain','Korte uitleg opnieuw bekijken','wide'):'');
 if(tab==='Selectie')return isOwnerDesk42()?ownerContracts42(t):roster15(p);
 if(tab==='Tactiek'){
 if(p==='Opstelling')return squad();
 const next=w.fixtures.filter(f=>owned(f)&&!f.sc).sort((a,b)=>a.day-b.day);
 if(t.roster.length<5&&p==='Oefenduels')return panel('Oefenwedstrijden',quiet('Leg eerst minimaal vijf spelers vast.')+jump('Eigendom','Spelers','Spelers zoeken','primary'));
 if(p==='Oefenduels')return panel('Oefenwedstrijden',(!w.finished&&w.day<156?btn('friendly','Plan oefenduel','primary'):'')+empty15(w.fixtures.filter(f=>f.type==='friendly'&&owned(f)).map(fixtureRow).join('')));
 return panel('Wedstrijdvoorbereiding',empty15(next.slice(0,3).map(fixtureRow).join(''))+'<div class="actions">'+(next.length?btn('opposition','Analysecentrum'):'')+(ownPending(w)?btn('prep','Kies je vijf'):'')+btn('tactics','Formatie')+btn('lineups','Bewaar of kies opstelling')+btn('tacticsLab','Tactieklab')+jump('Selectie','Fitheid','Fitheid')+'</div>');
 }
 if(tab==='Kalender')return p==='Verjaardagen'?panel('Verjaardagen',birthdays15().map(x=>line15(esc(x.p.name),dateLabel(w,x.day),x.age+' jaar'+(x.day>end16(w)?' · seizoenspauze':''),'birthday15:'+x.day)).join('')):calendar();
 if(tab==='Transfers')return transfer15();
 if(tab==='Competities')return w.custom?competition():domestic15();
 if(tab==='Europa')return europe15();
 if(tab==='Interlands')return international15();
 if(tab==='Geld')return finance15();
 if(tab==='Trainer')return trainer15();
 if(tab==='Inbox')return '<section class="postvak21">'+mailbox(w,mail15)+'</section>';
 if(tab==='Statistieken')return p==='Spelers'?roster15('Prestaties'):p==='Competitie'?panel(nation,countries15()+tiers15()+summary15(w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div))):p==='Interlands'?panel('Interlands',summary15(w.fixtures.filter(f=>f.type==='intl'))+jump('Interlands','','Toernooien')):panel(t.name,summary15(w.fixtures.filter(f=>f.type!=='friendly'),w.club)+jump('Historie','','Wedstrijdverslagen'));
 if(tab==='Historie')return p==='Seizoenen'?panel('Archief',archiveView(w,archiveYear,archiveClub||w.club)):p==='Prijzen'?panel('Erelijst',honours15('club')):panel('Beoordelingen',empty15(w.history.filter(x=>x.board&&!x.unemployed20).map(x=>line15('S'+x.year+' · '+esc(name(x.club)),x.board.trust+'/100',x.board.goals.map(g=>esc(g.label)+' · '+(g.met?'behaald':g.final?'gemist':'lopend')).join('<br>'))).join('')));
 if(tab==='Bestuur'){
 if(p==='Bestuur')return board15();
 if(p==='Accommodatie')return panel('Accommodatie',ground(w));
 if(p==='Erelijst')return panel('Erelijst',honours15('club'));
 return panel(t.name,stats15(['Spelreputatie',Math.round(t.prestige)],['Basis',(t.roster.length>=5?quality(t).toFixed(1).replace('.',','):'tekort van '+(5-t.roster.length))],['Kas',amount15(t.cash)])+club15(t,divName(t.division),'Clubprofiel en ontwikkeling')+jump('Historie','','Clubarchief')+jump('Geld','','Financiën')+btn('rulesworld','Spelbeheer','tiny'));
 }
 return overview();
}
function render(){
 if(!w)return;
 if(w.private21?.first34){
  const app=$('#app');app.dataset.hub='Trainer';
  app.innerHTML='<div class="pages15 ctStart">'+panel('Je eerste contract',modUiCoachTalk.conversation(w,modWorldCoachTalk.current(w,w.club))+modUiClubStart.challenge(w,w.teams[w.club]))+btn('home','Terug naar het hoofdmenu','tiny')+'</div>';
  return
 }
 const t=me(),custom=w.custom;
 const tabs=isOwnerDesk42()?['Eigendom','Selectie','Scout','Transfers','Geld']:w.unemployed20?['Overzicht','Wereld','Menu','Trainer','Interlands']:custom?['Overzicht','Kalender','Competities']:['Overzicht','Selectie','Menu','Kalender','Transfers'];
 ownerLogos21();const section=view15();
 const nav=tabs.map(x=>'<button data-act="tab:'+x+'" '+(x===tab||x==='Menu'&&!tabs.includes(tab)?'aria-current="page"':'')+'>'+ico(hubs[x]?.[0]||(x==='Menu'?'menu':'home'))+'<span>'+x+'</span></button>').join('');
 $('#app').innerHTML='<div class="bar15">'+(w.unemployed20?ico('coach'):crest(t))+'<div><b>'+esc(modWorldDeals.ownerOnly21(w)?w.teams[w.owner21.active].name:w.unemployed20?'Zonder club':t.name)+'</b><small>S'+w.year+' · '+dateLabel(w)+' · '+(isOwnerDesk42()||modWorldDeals.ownerOnly21(w)?'Eigenaar':w.unemployed20?'Vrije trainer':custom?'Eigen competitie':divName(t.division))+'</small></div>'+(isOwnerDesk42()?jump('Eigendom','Mijn club','Mijn club','post15'):custom||w.unemployed20?'':jump('Inbox','',ico('mail')+' Inbox'+badge15('Inbox'),'post15'))+'</div>'+
 '<nav class="club-nav nav15" aria-label="Clubnavigatie">'+nav+'</nav><div class="career-pages pages15">'+(custom?'':header15())+(tab==='Overzicht'||tab==='Eigendom'&&page15==='Mijn club'?modUiSaves.reminder(getW()):'')+section+'</div>';
 const bar=$('.bar15');modUiLanding.colour31(bar,t);
 $('#app').dataset.hub=tab;
 if(tab==='Eigendom'&&page15==='Clubhistorie')modUiHeritage42.bind(w,w.teams[w.owner21?.active]||null);
 if($('#inline31'))modUiTeamSheet.editor22(w,t,{pool:t.roster.filter(p=>modWorldEmergency.playable(w,t,p)),mount:$('#inline31'),onBack:render,onApply:()=>{render();toast('Basisopstelling ingesteld')}});
 bindTopics();modUiPrestige.bind(w);modUiNews.bind(w);squad14.bind(w,render);planning14.bind(w,render);
 bindOwner22();modUiAccounts.bindCash42(w);modUiLicensing.bindSalary11($('#ownSalary21'));
 if($('#ownCountry21'))$('#ownCountry21').onchange=e=>{ownerCountry21=e.target.value;ownerSelected21='';render()};
 if($('#ownClub21'))$('#ownClub21').onchange=e=>{ownerSelected21=e.target.value;render()};
 if($('#year20'))$('#year20').onchange=e=>{pick20=+e.target.value;page20=0;render()};
 if($('#location20'))$('#location20').onchange=e=>{location20=e.target.value;page20=0;render()};
 if($('#level20'))$('#level20').onchange=e=>{level20=e.target.value;page20=0;render()};
 if($('#query20'))$('#query20').onkeydown=e=>{if(e.key==='Enter'){query20=e.target.value.trim();page20=0;render()}};
 const rail=$('.rail15');
 if(rail&&rail.scrollWidth>rail.clientWidth){
  const button=document.createElement('button');button.className='expand15';button.setAttribute('aria-label','Alle onderdelen tonen');button.setAttribute('aria-expanded','false');button.innerHTML=ico('menu');
  button.onclick=()=>{const open=rail.classList.toggle('expanded15');button.setAttribute('aria-expanded',String(open));button.innerHTML=ico(open?'back':'menu');if(!open)rail.scrollLeft=Math.max(0,rail.querySelector('.on')?.offsetLeft||0)};
  const box=document.createElement('div');box.className='rails15';rail.before(box);box.append(rail,button);
 }
 const active=$('.rail15 .on');if(active){active.setAttribute('aria-current','page');active.parentElement.scrollLeft=Math.max(0,active.offsetLeft)}
 if(w.incoming&&$('#netBid14')&&$('#resale')){
  const select=$('#resale'),submit=$('[data-act="acceptincoming"]');
  const update=()=>{
   const quote=modWorldMarket.saleQuote(w,w.incoming.id,Number(select.value));
   if(submit)submit.disabled=!quote;
   $('#netBid14').textContent=quote?incomingAmount14(quote.price):'Akkoord nu niet mogelijk. Controleer het percentage en de inzetbare selectie. De koper of speler kan ook afhaken.';
  };
  select.onchange=update;update();
 }
 if($('#markettext'))$('#markettext').onkeydown=e=>{if(e.key==='Enter'){marketText=e.target.value.trim();marketPage=0;render()}};
 if($('#markettext')){
  $('#markettext').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('[data-act="findmarket"]').click()}};
  const pref=$('#marketneed'),sort=$('#marketsort'),fast=$('#sort31');
  if(fast){fast.innerHTML=sort.innerHTML;fast.value=sort.value;
   fast.onchange=()=>{sort.value=fast.value;if(sort.value!=='fit')pref.value='';$('[data-act="applyfilters"]').click()};
  }
  $('#more-filters').oninput=()=>{$('#warn8').textContent=''};
  const applied=$('#applied8');
  if(applied){
   const f=marketDetail,terms=[];
   if(marketCountry)terms.push(marketCountry);
   if(marketSort!=='fit')terms.push(sort.selectedOptions[0].textContent);
   if(marketNeed)terms.push(pref.selectedOptions[0].textContent);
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
  pref.onchange=()=>{if(pref.value)sort.value='fit'};
  sort.onchange=()=>{if(sort.value!=='fit')pref.value=''};
 }
 if($('#marketfilter'))$('#marketfilter').onchange=e=>{page15=e.target.value==='watch'?'Shortlist':'Markt';marketText=$('#markettext').value.trim();marketFilter=e.target.value;marketPage=0;render()};
 if($('#archiveyear'))$('#archiveyear').onchange=e=>{archiveYear=Number(e.target.value);render()};
 if($('#archiveclub'))$('#archiveclub').onchange=e=>{archiveClub=e.target.value;render()};
 if($('#international-focus'))$('#international-focus').onchange=e=>{internationalFocus=e.target.value;render()};
 if($('#compcountry'))$('#compcountry').onchange=e=>{nation=e.target.value;render()};
 if($('#compdiv'))$('#compdiv').onchange=e=>{div=+e.target.value;render()};
}
