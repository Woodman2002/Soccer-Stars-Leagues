function register11(){
 const x=modUiLicensing;
 const all=w.decisions11||[],estates=w.estates22||[];
 const related=x.affected(w);
 const scope=(id,country,title,year)=>(!location20||country===location20)&&(!pick20||pick20===year)&&
  (level20!=='volg'||related(id))&&matchName20(title||name(id));
 const chart=all.filter(q=>scope(q.id,q.country,q.name,q.year));
 const settled=estates.filter(q=>scope(q.id,q.country||w.teams[q.id]?.country||w.defunct22?.[q.id]?.country,q.name,q.year));
 const closed=filter20==='Faillissement';
 const rows=x.ordered11(closed?settled:chart.filter(q=>{
  if(filter20==='Sportief')return ['points','drop','refuse','bankrupt'].includes(q.action)||q.points;
  if(filter20==='Uitgaven')return ['ban','limit'].includes(q.action);
  return true;
 }));
 const years=[...new Set([w.year,...all.map(q=>q.year),...estates.map(x=>x.year)])].sort((a,b)=>b-a);
 const filters=[['level20','Volgen',[['','Alle clubs'],['volg','Mijn clubs']],level20],
  ['location20','Land',[['','Alle landen'],...Object.keys(w.strength).map(s=>[s,s])],location20],
  ['year20','Seizoen',[['0','Alle seizoenen'],...years.map(y=>[String(y),'Seizoen '+y])],String(pick20)]];
 const active=[level20==='volg'?'Mijn clubs':'',location20,pick20?'Seizoen '+pick20:'',query20].filter(Boolean).join(' · ');
 const summary='<section class="book11"><div class="kicker11">Licentieregister</div><h2>Financieel toezicht</h2>'+
 stats15(['Besluiten',chart.length],['Degradaties',chart.filter(q=>q.action==='drop').length],['Failliet',settled.length])+
 '<details class="filterBox11"><summary>'+ico('search')+' '+esc(active||'Zoek of filter clubs')+'</summary><div class="filters11">'+filters.map(([id,label,opts,v])=>'<select aria-label="'+label+'" id="'+id+'">'+options(opts,v)+'</select>').join('')+'</div>'+
 search20()+'</details>'+tabs15('filter20',[['','Alles'],['Uitgaven','Uitgaven'],['Sportief','Sportief'],['Faillissement','Boedels']],filter20)+'</section>';
 const results=rows.length?slice20(rows,q=>closed?x.estate11(q):x.record11(w,q)):
  quiet(all.length||estates.length?'Geen besluiten voor deze keuze.':'De bond heeft nog geen besluiten gepubliceerd. Eventuele maatregelen en herstelbesluiten verschijnen hier.');
 return summary+'<section class="reg11 results11">'+results+'</section>';
}
let proposal11=null;
async function toezichtAction11(key,id){
 const d=$('#sheet'),t=w.teams[id];
 if(['register','land','history'].includes(key)){
  d.close();go15('Wereld','Toezicht');
  if(key==='register'&&id==='mine')level20='volg';
  if(key==='land')location20=id;
  if(key==='history')query20=name(id);
  render();return true;
 }
 if(!t||w.custom){toast('Er is geen actueel rapport voor deze club.');return true}
 if(key==='club'){
  modal('Clubrapport',modUiLicensing.clubReport11(w,t));
  return true;
 }
 if(key==='issue'||key==='subscribe'){
  const offer=modWorldDeals.issue11(w,t);
  if(!offer){toast('Er staat geen uitgifte meer open.');return true}
  const signature=JSON.stringify([id,w.year,w.day,offer]);
  if(key==='issue'){
   proposal11=signature;
   modal('Nieuwe aandelen', '<section class="reg11 issue11"><h3>'+esc(t.name)+'</h3>'+
    line15('Je belang',offer.held+'% → '+offer.pct+'%')+line15('Waarde vóór inleg',cash(offer.value))+
    line15('Opbrengst voor de club',cash(offer.cost))+
    line15('Persoonlijke bank',offer.affordable?cash(w.private21.cash)+' → '+cash(w.private21.cash-offer.cost):cash(w.private21.cash))+
    quiet('De club geeft nieuwe aandelen uit. Je inleg gaat naar de clubkas en bestaande aandeelhouders verwateren. Achterstallig loon krijgt voorrang. Je belang kan waardeloos worden en staat één seizoen vast.')+
    (offer.cost<offer.gap?quiet('Na deze inleg blijft naar schatting '+cash(offer.gap-offer.cost)+' ongedekt.'):'')+
    '<div class="moves11">'+(offer.affordable?btn('toezicht11:subscribe:'+t.id,'Inleg van '+cash(offer.cost)+' bevestigen','primary'):quiet('Onvoldoende vrij persoonlijk vermogen.'))+btn('close','Terug')+'</div></section>');
   return true;
  }
  if(!d.open||!$('#sheet .issue11')||proposal11!==signature){toast('Controleer eerst de actuele voorwaarden.');return true}
  proposal11=null;
  if(!modWorldDeals.issue11(w,t,signature)){toast('De inschrijving is niet uitgevoerd.');return true}
  d.close();await saveWorld(w);render();modal('Aandelen uitgegeven',quiet(t.name+' heeft '+cash(offer.cost)+' ontvangen. Je bezit nu '+offer.pct+'%.')+btn('toezicht11:club:'+t.id,'Actueel rapport','primary'));return true;
 }
 if(!['quote','sign'].includes(key)||!modWorldFinance.human9(w,t)||t.insolvent22)return true;
 if(key==='sign'&&(!proposal11||!d.open||!$('#sheet .agreements11')))return true;
 const offer=modWorldLicence.agree11(w,t);
 if(!offer.ok){toast(offer.reason||'Op dit moment is geen regeling mogelijk.');return true}
 const signature=JSON.stringify([w.id,id,w.year,w.day,offer]);
 if(key==='quote'){
  proposal11=signature;
  modal('Betalingsregeling',modUiLicensing.agreement11(t,offer));
  return true;
 }
 if(signature!==proposal11){
  proposal11=signature;
  modal('Nieuw aanbod','<p>De bedragen zijn gewijzigd. Controleer het voorstel opnieuw.</p>'+modUiLicensing.agreement11(t,offer));
  return true;
 }
 proposal11=null;
 const accepted=modWorldLicence.agree11(w,t,true);
 if(!accepted.ok){toast(accepted.reason);return true}
 d.close();
 await saveWorld(w);render();
 modal('Regeling afgesloten','<p>'+esc(t.name)+' heeft '+cash(accepted.amount)+' geleend. De eerste aflossing van '+cash(accepted.due)+' volgt aan het einde van seizoen '+accepted.year+'.</p>'+
  btn('toezicht11:club:'+esc(id),'Bijgewerkt rapport','primary'));
 return true;
}

// The same crest is used in the editor, the club directory and by the canvas.
function emblem22(f,kit=''){
 const primary=/^#[0-9a-f]{6}$/i.test(f.colour)?f.colour:'#136d62',accent=/^#[0-9a-f]{6}$/i.test(f.trim)?f.trim:'#ffdc95';
 const shirt=kit==='uit'&&/^#[0-9a-f]{6}$/i.test(f.away)?f.away:primary;
 const ink=kit==='uit'&&/^#[0-9a-f]{6}$/i.test(f.awayTrim42)?f.awayTrim42:kit==='uit'?primary:accent;
 const design=kit==='uit'&&f.awayPattern42?f.awayPattern42:f.pattern;
 const shape=kit?'M25 10Q40 26 55 10L64 13 79 32 67 43 61 36 61 74H19V36L13 43 1 32 16 13Z':
  f.shape==='Rond'?'M40 3a37 37 0 1 0 .01 0Z':f.shape==='Ruit'?'M40 2L76 40 40 78 4 40Z':'M8 8Q40 4 72 8V36Q70 63 40 77Q10 63 8 36Z';
 const icon=({Ster:'M40 30L45 40 57 41 48 49 50 61 40 55 30 61 32 49 23 41 35 40Z',Ruit:'M40 29L54 46 40 63 26 46Z',Bal:'M40 31A15 15 0 1 0 40.1 31ZM40 38L49 44 45 53H35L31 44Z',Kroon:'M23 36L33 44 40 31 47 44 57 36 52 55H28ZM29 58H51V61H29Z'})[f.mark]||'M22 48L52 28 58 39 28 60Z';
 const pattern=({Banen:'M16 0V80M40 0V80M64 0V80',Dwars:'M0 26H80M0 54H80',Diagonaal:'M0 76L80 4',Helften:'M20 0V80'})[design]||'';
 const letters=String(f.short||'FC').replace(/[^\p{L}0-9]/gu,'').toUpperCase().slice(0,5);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80"><defs><clipPath id="b"><path d="'+shape+'"/></clipPath></defs><path fill="'+shirt+'" d="'+shape+'" stroke="#f8ffff" stroke-width="3"/><g clip-path="url(#b)"><path d="'+pattern+'" stroke="'+ink+'" stroke-width="'+(design==='Helften'?40:12)+'" opacity="'+(kit?.85:.32)+'"/><path d="'+shape+'" fill="none" stroke="'+ink+'" stroke-width="6"/>'+
 (kit?'<circle cx="50" cy="27" r="5" fill="'+primary+'" stroke="'+accent+'" stroke-width="2"/>':'<g transform="'+(f.shape==='Ruit'?'translate(9 11) scale(.77)':'translate(0 0)')+'"><rect x="14" y="13" width="52" height="16" rx="4" fill="'+primary+'"/><text x="40" y="26" text-anchor="middle" fill="'+accent+'" font-family="sans-serif" font-weight="900" font-size="'+(letters.length>4?11:14)+'">'+letters+'</text><path d="'+icon+'" fill-rule="evenodd" stroke="'+primary+'" stroke-width="1" fill="'+accent+'"/></g>')+'</g></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
function founderData22(){
 const v=k=>$('#own'+k+'21')?.value?.trim()||'';
 return {country:v('Land'),place:v('Place'),name:v('Name'),vision:v('Vision'),colour:v('Colour'),trim:v('Trim'),mark:v('Mark'),capital:Number(v('Capital')),short:v('Short'),away:v('Away'),stadium:v('Stadium'),pattern:v('Pattern'),shape:v('Shape'),awayPattern42:v('AwayPattern'),awayTrim42:v('AwayTrim'),wait42:v('Wait')==='Volgend seizoen'};
}
function preview22(f){
 const im=(k,n)=>'<figure><img alt="" src="'+emblem22(f,k)+'"><figcaption>'+n+'</figcaption></figure>';
 return '<div class="identity22"><div>'+im('','Clublogo')+im('thuis','Thuis')+im('uit','Uit')+'</div><b>'+esc(f.name||'Jouw voetbalclub')+'</b><small>'+esc(f.place||'Vestigingsplaats')+' · '+esc(f.stadium||'Stadion')+'</small><div class="preview22"><span><img src="'+emblem22(f)+'" alt="">'+esc(f.short||'FC')+' <strong>0 – 0</strong></span><span>1 <img src="'+emblem22(f)+'" alt=""> '+esc(f.name||'Clubnaam')+'</span></div></div>';
}
function foundView22(t){
 if(t||w.finished)return panel('Club oprichten',quiet(t?'Je hebt al de zeggenschap over '+esc(t.name)+'.':'Start eerst het volgende seizoen.')+(t?jump('Eigendom','Beleid','Naar je club'):''));
 const field=(k,n,l=32)=>label(n,'<input maxlength="'+l+'" autocomplete="off" id="own'+k+'21">');
 const colour=(k,n,c)=>label(n,'<input type="color" value="'+c+'" id="own'+k+'21">');
 const list=(k,n,a,v)=>label(n,'<select id="own'+k+'21">'+options(a.map(x=>[x,x]),v)+'</select>');
 const {cost,fees}=modWorldDeals.openingOwner21(w,me().country);
 const patterns=['Banen','Dwars','Helften','Diagonaal','Effen'];
 const late=w.day>=modWorldCompetitions.cupDays[0];
 const registration=list('Wait','Eerste inschrijving',late?['Volgend seizoen']:['Zodra mogelijk','Volgend seizoen'],late?'Volgend seizoen':'Zodra mogelijk');
 const designer='<h3>Clublogo</h3><div class="ownGrid21">'+list('Shape','Schild',['Schild','Rond','Ruit'])+list('Mark','Symbool',['Ster','Kroon','Bal','Streep','Ruit'])+'</div>'+
  '<h3>Thuistenue en clubkleuren</h3><div class="kit42">'+colour('Colour','Thuiskleur','#0d5e59')+colour('Trim','Accent','#ffdf94')+list('Pattern','Patroon',patterns,'Banen')+'</div>'+
  '<h3>Uittenue</h3><div class="kit42">'+colour('Away','Uitkleur','#f2f6ec')+colour('AwayTrim','Accent','#0d5e59')+list('AwayPattern','Patroon',patterns,'Diagonaal')+'</div>';

 const plan=w.private21.goal10?.kind==='club'&&savingGoal10(w.private21)?.target;
 return panel('Van trainer naar eigenaar',careerCapital22()+quiet('Je blijft in dezelfde carrière. Je behoudt je loopbaan, contract en beleggingen. Je inleg komt volledig van je privérekening. De club betaalt daarna de oprichtingskosten.'))+panel('Clubidentiteit','<div class="found22" id="found22"><div id="preview22"></div><div class="ownGrid21">'+field('Name','Clubnaam')+field('Short','Afkorting',5)+field('Place','Vestigingsplaats')+list('Land','Land',Object.keys(modWorldCompetitions.initialCo),me().country)+field('Stadium','Stadionnaam')+list('Vision','Clubvisie',['Balans','Jeugd','Resultaat','Herstel'])+'</div>'+designer+'<h3>Opbouw en inschrijving</h3>'+registration+
  quiet(late?'De kalender ligt vast. Je kunt al wel spelers werven en investeren.':'Vanaf vijf inzetbare spelers kun je vóór de eerste bekerdag instromen. Kies volgend seizoen om eerst je club op te bouwen. Je betaalt ook tijdens de opbouw de doorlopende kosten.')+'</div>')+
 panel('Oprichtingsbegroting',line15('Stadion · niveau 1',cash(fees.stadion),'3.000 plaatsen')+line15('Training · niveau 1',cash(fees.training))+line15('Medisch centrum · niveau 1',cash(fees.medisch))+line15('Bondslicentie',cash(fees.bondslicentie),'Direct bij oprichting en jaarlijks op dag 1, ook zonder wedstrijden')+
 line15('Totaal uit de clubkas',cash(cost),'Jeugdopleiding, scouting en commercie beginnen op niveau 0.')+
 label('Jouw inleg in duizenden euro’s','<input type="number" step="1" min="'+cost+'" inputmode="numeric" id="ownCapital21" value="'+(plan||cost)+'">')+
 (plan?quiet('Je spaardoel is ingevuld. Je kunt de inleg aanpassen.'):'' )+'<div id="balance22" aria-live="polite"></div>'+
 quiet('Je begint zonder spelers. Koop, huur of contracteer minstens vijf inzetbare spelers. Dit bedrag bevat nog geen salarissen, tekengeld of transfers. De club betaalt ook onderhoud en een waarnemend trainer.')+
 '<div class="actions">'+ownBtn21('review22','Controleer oprichting',true)+btn('save10:budget','Inleg als spaardoel','tiny')+jump('Trainer','Vermogen','Privérekening')+'</div>');
}
let proposed22;
function bindOwner22(){
 const f=ownPending(w);
 if(modWorldDeals.ownerMatch21(w,f)){
  const conflict=!w.unemployed20&&[f.h,f.a].includes(w.club);
  for(const el of document.querySelectorAll('#app [data-act="cplay"]')){
   el.textContent='Live kijken';
   if(conflict)el.insertAdjacentHTML('afterend','<small>Je clubs spelen tegen elkaar. Alleen kijken of simuleren.</small>');
  }
  for(const el of document.querySelectorAll('#app [data-act="prep"]'))el.remove();
 }
 bindShares22();
 if(!$('#found22'))return;
 const update=()=>{
  const data=founderData22(),{cost,running}=modWorldDeals.openingOwner21(w,data.country),cashNow=w.private21.cash,diff=cashNow-data.capital;
  $('#preview22').innerHTML=preview22(data);
  const valid=Number.isSafeInteger(data.capital)&&data.capital>=cost&&diff>=0;
  $('#balance22').innerHTML='<div class="cash22">'+line15('Privé vóór inleg',cash(cashNow))+line15('Privé na inleg',cash(diff))+line15('Vrij in de clubkas',cash(data.capital-cost))+line15('Vaste lasten tot seizoenseinde',cash(running),'Raming zonder spelers of wedstrijdbaten')+'</div>'+(valid&&data.capital-cost<running?'<p class="warning22">Faillissementsrisico. Zonder inkomsten of extra inleg kom je al vóór spelerskosten '+cash(running+cost-data.capital)+' tekort. Je kunt op eigen risico doorgaan.</p>':'')+(!valid?'<p class="warning22">'+(diff<0?'Je komt '+cash(-diff)+' tekort.':'Kies een hele inleg vanaf '+cash(cost)+'.')+'</p>':'');
  $('#app [data-act="own21:review22"]').disabled=!valid;
 };
 $('#found22').oninput=update;$('#ownCapital21').oninput=update;update();
}
