function queue28(){
 const list=modWorldIncoming.all28(w);
 if(list.length<2)return '';
 return panel('Alle ontvangen biedingen · '+list.length,list.slice().sort((a,b)=>a.until-b.until||b.price-a.price).map(o=>
  line15(esc(o.name),cash(o.price),esc(name(o.buyer))+' · t/m '+dateLabel(w,o.until)+(o===w.incoming?' · geopend':''),'focus28:'+o.id+':'+o.buyer)).join(''));
}
function marketPanel28(){
 if(w.finished)return '';
 const t=me(),inbound=modWorldIncoming.all28(w).concat(modWorldLoans.requests49(w)),today=inbound.filter(x=>x.until===w.day).length+w.offers.filter(x=>x.expires===w.day).length;
 const counter=w.offers.filter(x=>x.state==='counter').length;
 const last=w.day===26||w.day===end16(w);
 const attention=[];
 for(const p of t.roster){
  if(p.loan)continue;
  const clubs=modWorldDeals.liveInterest42(w,t,p);
  if(p.contract===1||p.mood17?.state===3||clubs.length)attention.push([p,clubs]);
 }
 const pitches=(w.pitches28||[]).map(x=>[x,w.free.find(p=>p.id===x.id)]).filter(([x,p])=>p&&!modWorldMarket.agreement14(w,p)&&!w.offers.some(o=>o.id===p.id));
 const replies=modWorldMarket.partners49.list(w).filter(x=>x.from===x.id);
 const links='<div class="actions">'+(replies.length?jump('Transfers','Clubrelaties','Samenwerking · '+replies.length):'')+(inbound.length&&page15!=='Ontvangen'?jump('Transfers','Ontvangen','Ontvangen · '+inbound.length):'')+
  (counter&&page15!=='Tegenbod'?jump('Transfers','Tegenbod','Tegenbod · '+counter):'')+(last&&page15==='Ontvangen'?marketStep14():'')+'</div>';
 const title=last?'Laatste transferdag · '+dateLabel(w)+' · '+clockText346():'Transferzaken';
 const events=attention.map(([p,clubs])=>{
  const facts=[p.contract===1?'Loopt af':'',p.mood17?.state===3?'Wil vertrekken':'',clubs.length?'Gevolgd door '+clubs.slice(0,3).map(name).join(', ')+(clubs.length>3?' en '+(clubs.length-3)+' andere clubs':''):''].filter(Boolean);
  return line15(esc(p.name),cash(value(p)),esc(facts.join(' · ')),'player:'+t.roster.indexOf(p)+':Beheer');
 }).join('');
 const rows=pitches.map(([a,p])=>line15(esc(p.name),cash(a.weekly)+'/wk',esc(modWorldRecruitment.observation42(w,me(),p).profile)+' · '+p.age+' jaar · '+modWorldDeals.roles17[a.role],'bid:free:'+p.id)).join('');
 if(!last&&!events&&!rows&&!counter&&!inbound.length&&!replies.length)return '';
 return '<section class="hub28'+(last?' urgent28':'')+'"><strong>'+title+'</strong>'+
  (today?'<p>'+today+' '+(today===1?'voorstel verloopt':'voorstellen verlopen')+' vandaag.</p>':'')+
  (last?'<p>De markt sluit om 00:00. Bij een laat bod kan het antwoord te laat komen.</p>':'')+links+
  (events?'<details><summary>Interesse en contracten · '+attention.length+'</summary><small>Deze clubs volgen de speler. Recente doelpunten kunnen extra aandacht trekken. Een bod is nog onzeker.</small>'+events+'</details>':'')+
  (rows?'<details><summary>Aangeboden door zaakwaarnemers · '+pitches.length+'</summary><small>Transfervrij · laatste looneis bij de aanbeveling</small>'+rows+'</details>':'')+'</section>';
}

function marketClock14(){
 if(w.finished)return quiet('Het seizoen is afgesloten. Bieden kan weer bij de start van het nieuwe seizoen.');
 const open=windowOpen(w),last=w.day<=26?26:end16(w);
 const date=n=>'<span class="marketDate14">'+esc(dateLabel(w,n))+'</span>';
 return '<div class="marketClock14"><b'+(open?'':' class="later14"')+'>'+
  (open?'Directe transfers en huur · '+(last===w.day?'Laatste transferdag · ':'open t/m ')+date(last):'Nu kopen · aansluiting vanaf '+date(164))+'</b>'+
  (open?'':'<span>Tot die datum blijft de speler bij zijn club. Huur is nu gesloten.</span>')+
  (open?'<span>'+(last===w.day?'Laatste kalenderdag. Reageer vóór 00:00.':quantity(last-w.day,'dag','dagen')+' tot de deadline')+'</span>':'')+
  '<span>Voorcontracten vanaf '+date(Math.ceil(end16(w)/2))+' · aansluiting volgend seizoen</span><span>Clubloze spelers en eerste profcontracten voor eigen jeugd · het hele seizoen</span>'+
  '<small>Alle clubs kunnen dagelijks bieden en verkopen.'+(open?' Zodra de overstap rond is, kan een beschikbare speler meteen meedoen.':'')+'</small></div>';
}
function futureOffer14(owner,sale=false){
 if(!modWorldMarket.deferred14(w,owner))return '';
 const start=esc(dateLabel(w,164));
 return '<div class="pendingDeal14"><b>'+(sale?'Vertrek vanaf ':'Aansluiting vanaf ')+start+'</b><span>'+
  (sale?'Tot zijn vertrek hoort hij bij je selectie en betaal je zijn loon. De club ontvangt de transfersom bij de overstap.':
   'Bij akkoord vóór de opening gaan de volledige transfersom en het tekengeld direct in depot. Hij blijft bij zijn club tot de overstap. Dan gaat ook zijn loon in. De looptijd telt vanaf de volgende voorbereiding.')+
  '</span><small>Bij akkoord vanaf '+start+' gaat de transfer direct in.</small></div>';
}
function futureDeals14(t,open=false){
 const {incoming,outgoing,weekly,paid}=modWorldMarket.commitments14(w,t);
 const n=incoming.length+outgoing.length;
 if(!n)return '';
 const item=(a,join)=>{
  const when=esc(dateLabel(w,a.start)),club=esc(name(join?a.from:a.to));
  return '<div class="futureRow14"><b>'+esc(a.name)+'</b><span>'+when+' · '+(join?'van ':'naar ')+club+'</span>'+
   '<small>'+(join?cash(a.fee)+' transfersom + '+cash(a.signing)+' tekengeld · '+cash(a.weekly)+'/wk · '+a.years+' '+(a.years===1?'seizoen':'seizoenen')+' · '+esc(modWorldDeals.roles17[a.role]||''):
    cash(a.fee)+' transfersom bij vertrek')+'</small>'+(join?modUiPlayerDialogue.pendingPact49(w,t,a):'')+'</div>';
 };
 return '<details class="futureDeals14"'+(open?' open':'')+'><summary>Vastgelegde transfers · '+n+
  '<small>'+incoming.length+' in · '+outgoing.length+' uit · vanaf '+esc(dateLabel(w,164))+'</small></summary>'+
  (incoming.length?'<h3>Inkomend</h3>'+incoming.map(a=>item(a,true)).join('')+
   '<p>'+cash(paid)+' in depot, al afgeschreven. Extra loon vanaf de overstap · '+cash(weekly)+' per week.</p>':'')+
  (outgoing.length?'<h3>Uitgaand</h3>'+outgoing.map(a=>item(a,false)).join('')+'<p>Je club betaalt het loon tot de overstap. De opbrengst kan lager uitvallen door een doorverkoopclausule.</p>':'')+
  '</details>';
}
function saleTerms14(owner,id){
 const t=w.teams[owner],p=t?.roster.find(x=>x.id===id);
 const risk=p&&modWorldDeals.releaseRisk42(w,t,p);
 if(risk?.next45){
  const right=risk.expires45?'Zijn contract loopt af. Ook als je hem houdt, telt hij nog niet mee voor volgend seizoen.':
   risk.option45?'Bij verkoop verlies je de optie om zijn contract te verlengen.':'Bij verkoop verlies je een speler voor volgend seizoen.';
  return 'Dit seizoen speel je geen wedstrijden meer. '+right+' Voor de volgende inschrijving verwacht je zonder hem '+
    risk.available+(risk.available===1?' inzetbare speler.':' inzetbare spelers.')+(risk.short?' Je hebt er vijf nodig.':'');
 }
 if(risk?.short){
  const atRisk=modWorldDeals.fixtureRisk46(w,t,p);
  return 'Let op, na vertrek '+(risk.later?'verwacht de staf nog '+quantity(risk.available,'inzetbare speler')+'.':(risk.available===1?'blijft er ':'blijven er ')+quantity(risk.available,'speler')+' inzetbaar.')+
   (atRisk.games?' Zonder vervanging dreigt bij '+atRisk.games+(atRisk.games===1?' wedstrijd':' wedstrijden')+
    ' reglementair verlies. De eerste is op '+dateLabel(w,atRisk.first)+'. Dit is een schatting met de bekende afspraken en afwezigen.':
    ' Je kunt hierdoor de inschrijving missen of een wedstrijd reglementair verliezen.');
 }
 return modWorldMarket.deferred14(w,owner)?
  'Controleer de bezetting bij de overstap. Alleen getekende transfers liggen vast.':
  'Met minder dan vijf inzetbare spelers riskeer je reglementair verlies. Een opvolger is niet verzekerd.';
}
function pendingTerms14(o){
 if(o.state!=='counter'&&modWorldMarket.offerDate49(o)>=164)return 'Bij akkoord vanaf '+dateLabel(w,164)+' sluit hij direct aan.';
 return 'Aansluiting vanaf '+dateLabel(w,164)+' · tot die datum blijft hij bij zijn club.';
}
function acceptPrice49(desk,o,owner=false){
 const {full,total}=modUiTransferTerms.bidPayment49(desk,o);
 const act=(owner?'desk22:yes:':'accept:')+esc(o.id)+(full?':'+full:'');
 return btn(act,full?'Afkoop accepteren · '+cash(total):o.personal17?'Loon accepteren':'Tegenbod accepteren',owner?'tiny':'primary tiny');
}
function incomingAmount14(amount,full=false){
 const terms=w.incoming?.deal17?.options20;
 const p=me().roster.find(x=>x.id===w.incoming?.id);
 const share=p&&w.teams[p.sellOn?.club]?modWorldDeals.resaleShare(p,w.club,amount):0;
 const added=(share?' · '+cash(share)+' naar '+name(p.sellOn.club)+' · netto '+cash(amount-share):'')+
  (terms?.extra?' · '+cash(terms.extra)+' extra bij promotie van de koper':'');
 if(terms?.split&&!full)return cash(Math.ceil(amount/2))+' direct · '+cash(Math.floor(amount/2))+' volgend seizoen'+added;
 return (modWorldMarket.deferred14(w,w.club)?'Transfersom bij overstap vanaf '+dateLabel(w,164)+' · ':'Directe transfersom ')+cash(amount)+added;
}
function marketStep14(){
 if(w.finished)return '';
 if(ownPending(w))return jump('Overzicht','','Naar de wedstrijd');
 return btn('nextday',continueText346(),'primary')+timeControl346();
}
function nextWindow14(){
 return w.finished?'Het seizoen is afgesloten.':'Directe clubtransfers zijn weer mogelijk van '+dateLabel(w,164)+' tot en met '+dateLabel(w,end16(w))+'. Nieuwe huur kan alleen met wedstrijden in de huurperiode.';
}
function bidDates14(){
 return '<div class="clauses20"><label><input id="today14" type="checkbox" aria-describedby="bidReply14"><span>Vandaag antwoord vragen<small>De speler kan ook voor een andere club kiezen.</small></span></label></div>'+
  '<small class="bidDates14" id="bidReply14" aria-live="polite"></small>';
}
function feedback29(o){
 const agreed=me().roster.some(p=>p.id===o.id);
 toast(o.name+' · '+(o.state==='counter'?(o.personal17?'Nieuwe looneis · '+cash(o.personal17)+'/wk':'Tegenbod · '+cash(o.ask)):
  o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':agreed?'Contract getekend':o.state==='open'?'Reactie rond '+dateLabel(w,modWorldMarket.offerDate49(o)):'Geen akkoord')));
}
function preWhen42(day){
 return day===w.day?'vandaag':'op '+dateLabel(w,day);
}
function preSummary42(o){
 const role=modWorldDeals.roles17[o.role]||'';
 return esc(role)+' · '+quantity(o.years,'jaar','jaar')+' · '+cash(o.weekly)+'/wk'+
  '<small>'+cash(o.signing??o.sign)+' tekengeld '+(o.summer42?'betaald':'bij akkoord')+'</small>'+
  modUiPlayerDialogue.pendingPact49(w,me(),o);
}
function preEntry42(owner,p){
 if(!owner||owner===w.club||owner==='free'||w.custom||w.unemployed20||p.contract!==1||p.loan||p.young42||p.coverSlot!=null)return '';
 const signed=modWorldMarket.agreement14(w,p);
 if(signed)return signed.summer42?'<div class="preNote42 pendingDeal14">'+esc(modUiPlayerProfile.moveText42(w,signed))+'</div>':'';
 if(w.finished)return '';
 const pending=w.preBids42?.find(o=>o.year===w.year&&o.id===p.id&&o.to===w.club);
 const open=modWorldMarket.preOpen42(w,p),first=Math.ceil(end16(w)/2);
 if(!open&&w.day>=first)return '';
 return '<div class="preNote42 pendingDeal14"><b>'+(pending?'Je voorcontract ligt bij de speler':'Laatste contractjaar')+'</b>'+
  '<small>'+(pending?'Besluit '+preWhen42(pending.due)+'.':open?'Zonder transfersom naar je club vanaf volgend seizoen.':
   'Een voorcontract kan vanaf '+dateLabel(w,first)+'. De speler sluit dan volgend seizoen aan.')+'</small>'+
  (open?btn('pre42:'+owner+':'+p.id,pending?'Voorstel bekijken':'Voorcontract aanbieden','a21-film'):'')+'</div>';
}
