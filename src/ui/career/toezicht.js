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
  if(filter20==='Uitgaven')return x.spending49(q);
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
 const results=rows.length?slice20(rows,q=>closed?x.estate11(q,w):x.record11(w,q)):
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

const {emblem22}=modUiShared;
function founderData22(){
 const v=k=>$('#own'+k+'21')?.value?.normalize('NFC').trim().replace(/ +/g,' ')||'';
 return {country:v('Land'),place:v('Place'),name:v('Name'),vision:v('Vision'),colour:v('Colour'),trim:v('Trim'),mark:v('Mark'),capital:Number(v('Capital'))/1000,short:v('Short').toUpperCase(),away:v('Away'),stadium:v('Stadium'),pattern:v('Pattern'),shape:v('Shape'),awayPattern42:v('AwayPattern'),awayTrim42:v('AwayTrim'),wait42:v('Wait')==='Volgend seizoen'};
}
// A work in progress belongs to the actual live career, never to its name
// or a second club that happens to have the same seed. Only 'bewaren' persists it.
const foundingEdits346=new WeakMap(),foundingSteps346=new WeakMap();
function foundingCash346(n){
 const tone=n<0?'negative':n>0?'positive':'zero';
 return '<span class="opening346 '+tone+'">'+esc(cash(n))+'</span>';
}
function preview22(f){
 const im=(k,n)=>'<figure><img alt="" src="'+emblem22(f,k)+'"><figcaption>'+n+'</figcaption></figure>';
 return '<div class="identity22" style="'+esc(modUiPrestige.palette346({founded21:f}))+'"><div>'+im('','Clublogo')+im('thuis','Thuis')+im('uit','Uit')+'</div><b>'+esc(f.name||'Jouw voetbalclub')+'</b><small>'+esc(f.place||'Vestigingsplaats')+' · '+esc(f.stadium||'Stadion')+'</small><small class="example346">Voorbeeld op het scorebord en in de stand</small><div class="preview22"><span><img src="'+emblem22(f)+'" alt="">'+esc(f.short||'FC')+' <strong>0 – 0</strong></span><span>1 <img src="'+emblem22(f)+'" alt=""> '+esc(f.name||'Clubnaam')+'</span></div></div>';
}
function shirtWarning30(f){
 // Relative luminance in linear sRGB. This only advises on the preview.
 const light=hex=>[.2126,.7152,.0722].reduce((sum,k,i)=>{
  const c=parseInt(hex.slice(1+i*2,3+i*2),16)/255;
  return sum+k*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
 },0);
 const low=(a,b)=>Math.max(light(a),light(b))+.05<3*(Math.min(light(a),light(b))+.05);
 const messages=[];
 if(low(f.colour,f.trim))messages.push('Kies voor een leesbaarder logo een lichter of donkerder thuisaccent.');
 if(low(f.away,f.awayTrim42))messages.push('Het uitaccent valt weinig op.');
 if(low(f.colour,f.away))messages.push('Thuis en uit hebben ongeveer dezelfde helderheid.');
 return messages.length?'<p class="warning22">'+messages.join(' ')+'</p>':'';
}
function foundingBalance30(f){
 const {cost,running,first,recurring:r}=modWorldDeals.openingOwner21(w,f.country);
 const personal=w.private21.cash,diff=personal-f.capital,club=f.capital-cost;
 const valid=Number.isSafeInteger(f.capital)&&club>=0&&diff>=0;
 const amounts=line15('Privé vóór inleg',foundingCash346(personal))+line15('Privé na inleg',foundingCash346(diff))+
  line15('Vrij in de clubkas',foundingCash346(club))+line15('Na de vaste lasten',foundingCash346(club-running),'Zonder spelers, wedstrijden, sponsor of extra inkomsten');
 const explain=!Number.isSafeInteger(f.capital)?'Kies een veelvoud van € 1.000.':
  club<0?'De club komt '+cash(-club)+' tekort voor oprichting. Verhoog je inleg tot minstens '+cash(cost)+'.':
  diff<0?'Je komt privé '+cash(-diff)+' tekort. Verlaag je inleg of spaar eerst verder.':
  club<running?'Zonder extra inkomsten of inleg kom je al vóór spelerskosten '+cash(running-club)+' tekort. Je kunt op eigen risico doorgaan.':'';
 const goal=w.private21.goal10?.kind==='club'&&savingGoal10(w.private21)?.target;
 const target=goal?quiet('Spaardoel · '+cash(goal)+(goal!==f.capital?' · Je inleg wijkt af van dit doel.':'')):'';
 $('#balance22').innerHTML=target+'<div class="cash22">'+amounts+'</div>'+(explain?'<p class="warning22">'+explain+'</p>':'');
 $('#recurring30').innerHTML=line15('Exploitatie',cash(r.operating))+line15('Onderhoud',cash(r.maintenance))+line15('Staf',cash(r.staff))+
  line15('Interim-trainer',cash(r.coach),first?'Hierin zit de eerste loonbetaling van '+cash(first.amount)+' op '+dateLabel(w,first.day)+'.':'Geen loonbetaling meer deze jaargang.')+
  line15('Vaste lasten tot seizoenseinde',cash(running),'Raming bij een lege selectie en ongewijzigde voorzieningen');
 $('#app [data-act="own21:review22"]').disabled=!valid;
}
function foundingForm30(){
 const form=$('#found22'),wait=$('#ownWait21'),message=$('#draftStatus30');
 const fields=Array.from(form.querySelectorAll('input,select'));
 const career=getW(),last=foundingEdits346.get(career);
 const values=()=>Object.fromEntries(fields.map(el=>[el.id,el.value]));
 const snapshot=()=>({seed:w.seed,euro49:true,step:current,values:values()});
 const remember=()=>foundingEdits346.set(career,snapshot());
 const steps=Array.from(form.querySelectorAll('.steps30 [data-step30]'));
 let current=1;
 // Keep all controls mounted. Switching steps must not rebuild the kit,
 // lose unsaved changes or create a new draft in another career.
 const show=(number,move=true)=>{
  current=number;
  for(const [i,button] of steps.entries()){
   const active=i+1===number;
   $('#step30-'+(i+1)).hidden=!active;
   if(active)button.setAttribute('aria-current','step');
   else button.removeAttribute('aria-current');
  }
  if(move){
   $('#step30-'+number).focus({preventScroll:true});
   form.scrollIntoView({block:'start'});
  }
 };
 for(const jump of form.querySelectorAll('[data-step30]'))jump.onclick=()=>{
  show(+jump.dataset.step30);
  foundingSteps346.set(career,current);
 };
 const draft=last||modUiSaves.preferences(w.id).founder30;
 if(draft&&draft.seed===w.seed&&draft.values){
  for(const field of fields){
   const v=draft.values[field.id];
   if(typeof v!=='string'||v.length>(field.maxLength>0?field.maxLength:64))continue;
   if(field.options&&![...field.options].some(o=>o.value===v))continue;
   if(field.type==='color'&&!/^#[a-f0-9]{6}$/i.test(v))continue;
   // Locally stored earlier drafts used thousands of euros. The
   // financial model and exported saves keep the same units as before.
   field.value=field.id==='ownCapital21'&&!draft.euro49&&v?String(Number(v)*1000):v;
  }
  if(Number.isInteger(draft.step)&&draft.step>0&&draft.step<=steps.length)current=draft.step;
  message.textContent=last?'Je laatste invoer is hersteld. Bewaar het ontwerp om het later te laden.':'Opgeslagen ontwerp geladen. Controleer je saldo en de nieuwe inschrijfdatum.';
 }
 show(foundingSteps346.get(career)||current,false);
 $('#draftSave30').onclick=()=>{
  const stored=modUiSaves.change(w.id,{founder30:snapshot()});
  if(stored)foundingEdits346.delete(career);
  message.textContent=stored?'Ontwerp op dit toestel bewaard. Je hebt nog niets betaald.':'Het ontwerp blijft alleen in dit venster beschikbaar.';
 };
 $('#draftDelete30').onclick=()=>{
  const stored=modUiSaves.change(w.id,{founder30:null});
  if(stored){foundingEdits346.delete(career);foundingSteps346.delete(career)}
  message.textContent=stored?'Bewaarversie gewist. De invoer blijft staan tot je vertrekt.':'Wissen op dit toestel lukt nu niet.';
 };
 const designs=Array.from(form.querySelectorAll('[data-design]'),button=>{
  const code=button.parentElement.dataset.options,field=$('#own'+code+'21'),value=button.dataset.design;
  const [property,kit]={Mark:['mark',''],Pattern:['pattern','thuis'],AwayPattern:['awayPattern42','uit']}[code];
  button.onclick=()=>{
   if(value===field.value)return;
   field.value=value;
   field.dispatchEvent(new Event('input',{bubbles:true}));
  };
  return data=>{
   const img=button.querySelector('img'),src=emblem22({...data,[property]:value},kit);
   if(img.getAttribute('src')!==src)img.src=src;
   button.setAttribute('aria-pressed',String(field.value===value));
  };
 });
 let choice=wait.value;
 const update=e=>{
  if(e?.target===wait)choice=wait.value;
  const K=modWorldCompetitions,period=K.registrationPeriod30(w,$('#ownLand21').value),last=K.cupDays[0]-1;
  wait.value=period?choice:'Volgend seizoen';wait.disabled=!period;
  const data=founderData22(),deadline=dateLabel(w,last);
  const when=data.wait42?'Volgende kans in seizoen '+(w.year+1)+', op '+dateLabel({...w,year:w.year+1},last)+'. Tot die tijd kun je spelers werven en investeren.':
   'Inschrijfcontrole op '+deadline+' na de reacties van die dag. Een open bod telt nog niet mee.';
  $('#calendar30').textContent=(!period?'De kalender ligt vast. ':data.wait42?'Je kiest een opbouwjaar. ':'')+when+' De kosten lopen ook zonder wedstrijden door.';
  form.style.cssText=modUiPrestige.palette346({founded21:data});
  if(!e||e.target.closest('.kitForm30')){
   for(const renderDesign of designs)renderDesign(data);
  }
  $('#preview22').innerHTML=preview22(data);
  const title=$('#clubDraft346');
  title.querySelector('img').src=emblem22(data);
  title.querySelector('b').textContent=data.name||'Eigen club oprichten';
  title.querySelector('small').textContent=[data.place,data.country,data.stadium].filter(Boolean).join(' · ');
  $('#contrast30').innerHTML=shirtWarning30(data);
  foundingBalance30(data);
  if(e){
   remember();
   $('#foundError346').hidden=true;
   const errorField=form.querySelector('[aria-invalid]');
   errorField?.removeAttribute('aria-invalid');
   errorField?.removeAttribute('aria-describedby');
   message.textContent='Je laatste wijziging is nog niet bewaard.';
  }
 };
 form.oninput=update;update();
}
function foundView22(t){
 if(t||w.finished)return panel('Club oprichten',quiet(t?'Je hebt al de zeggenschap over '+esc(t.name)+'.':'Start eerst het volgende seizoen.')+(t?jump('Eigendom','Beleid','Naar je club'):''));
 const field=(k,n,l=32)=>label(n,'<input required minlength="2" maxlength="'+l+'" autocomplete="off" id="own'+k+'21">');
 const colour=(k,n,c)=>label(n,'<input type="color" value="'+c+'" id="own'+k+'21">');
 const list=(k,n,a,v)=>label(n,'<select id="own'+k+'21">'+options(a.map(x=>[x,x]),v)+'</select>');
 const {cost,fees}=modWorldDeals.openingOwner21(w,me().country);
 const patterns=['Banen','Dwars','Helften','Diagonaal','Effen'];
 const registration=list('Wait','Eerste inschrijving',['Zodra mogelijk','Volgend seizoen'],'Zodra mogelijk');
 // The short visual choices write through the same fields as the native pickers.
 const gallery=(key,title,options)=>'<div class="kitOptions346" role="group" aria-label="'+title+'" data-options="'+key+'">'+
  options.map(value=>'<button type="button" aria-label="'+title+' · '+value+'" data-design="'+value+'"><img alt=""></button>').join('')+'</div>';
 const marks=['Ster','Kroon','Bal','Streep','Ruit'];
 const designer='<h3>Clublogo</h3><div class="ownGrid21">'+list('Shape','Schild',['Schild','Rond','Ruit'])+list('Mark','Symbool',marks)+'</div>'+gallery('Mark','Clubsymbool',marks)+
  '<h3>Thuistenue en clubkleuren</h3><div class="kit42">'+colour('Colour','Thuiskleur','#0d5e59')+colour('Trim','Accent','#ffdf94')+list('Pattern','Patroon',patterns,'Banen')+'</div>'+gallery('Pattern','Thuistenue',patterns)+
  '<h3>Uittenue</h3><div class="kit42">'+colour('Away','Uitkleur','#f2f6ec')+colour('AwayTrim','Accent','#0d5e59')+list('AwayPattern','Patroon',patterns,'Diagonaal')+'</div>'+gallery('AwayPattern','Uittenue',patterns);

 const plan=w.private21.goal10?.kind==='club'&&savingGoal10(w.private21)?.target;
 const names=['Vestiging','Identiteit','Thuisbasis','Begroting'];
 const symbols=['world','shield','bank','coins'];
 const jump30=(i,text,cls='tiny')=>'<button type="button" class="'+cls+'" data-step30="'+i+'" aria-controls="step30-'+i+'">'+text+'</button>';
 const step=(i,title,content)=>'<section id="step30-'+i+'" tabindex="-1"'+(i===1?'':' hidden')+'>'+panel(i+' van 4 · '+title,content+
  '<div class="actions stepMoves49">'+(i>1?jump30(i-1,'‹ Vorige'):'')+
  (i<4?jump30(i+1,'Naar '+names[i]+' ›','primary'):ownBtn21('review22','Controleer oprichting',true))+'</div>')+'</section>';
 const seats=modWorldFacilities.capacity[0].toLocaleString('nl-NL');
 return '<div id="found22"><div id="clubDraft346"><img alt=""><div><b></b><small></small></div></div>'+
 '<nav aria-label="Oprichting" class="steps30">'+names.map((n,i)=>jump30(i+1,ico(symbols[i])+(i+1)+' · '+n)).join('')+'</nav>'+
 '<p role="alert" id="foundError346" hidden></p>'+
 step(1,'Vestiging','<div class="ownGrid21">'+list('Land','Land',Object.keys(modWorldCompetitions.initialCo),me().country)+field('Place','Vestigingsplaats')+'</div>'+
 quiet('Na toelating speel je in de wachtcompetitie van dit land. Je houdt je contract en beleggingen.')+
 line15('Privé beschikbaar',foundingCash346(w.private21.cash),'Je kiest je inleg bij Begroting. Alleen de laatste bevestiging kost geld.')+
 line15('Minimale inleg',cash(cost),'Stadion, training, medische zorg en bondslicentie')+
 (w.private21.cash<cost?'<p class="warning22">Je kunt je club al ontwerpen. Voor de oprichting heb je nog '+cash(cost-w.private21.cash)+' nodig.</p>':'')+
 '<details><summary>Hoe is mijn vermogen opgebouwd?</summary>'+careerCapital22()+'</details>')+
 step(2,'Naam, clublogo en tenues','<div class="found22"><div id="preview22"></div><div class="kitForm30"><div class="ownGrid21">'+field('Name','Clubnaam')+field('Short','Afkorting',5)+'</div>'+
 quiet('Kies een unieke naam met 2 tot 32 tekens en een afkorting met 2 tot 5 letters of cijfers.')+designer+'<div id="contrast30"></div></div></div>')+
 step(3,'Thuisbasis en voorbereiding','<div class="ownGrid21">'+field('Stadium','Stadionnaam')+list('Vision','Clubvisie',['Balans','Jeugd','Resultaat','Herstel'])+'</div>'+
 '<div class="siteStart346">'+ico('bank')+'<span><b>Eigen stadion</b><small>'+seats+' plaatsen · niveau 1</small></span></div>'+
 quiet('Ook het trainingsveld en het medisch centrum starten op niveau 1. Dit is het minimum voor inschrijving. Jeugdopleiding, scouting en commercie ontbreken nog.')+
 registration+'<p id="calendar30"></p>'+quiet('Bij de start heb je geen spelers. Voor de wachtcompetitie en de beker zijn minstens vijf inzetbare spelers met een geldige inschrijving nodig. Koop, huur of contracteer ze zelf. Op de wedstrijddag telt wie dan mag spelen.'))+
 step(4,'Begroting en inleg',label('Van privé naar de club (€)','<input type="number" step="1000" min="'+(cost*1000)+'" inputmode="numeric" id="ownCapital21" value="'+((plan||cost)*1000)+'">')+
 quiet('Minimaal '+cash(cost)+'. Kies een veelvoud van € 1.000.')+
 line15('Totaal bij oprichting',cash(cost),'De club betaalt de voorzieningen en de eerste licentie uit je inleg.')+
 '<div id="balance22" aria-live="polite"></div>'+
 '<details><summary>Waar gaat het geld naartoe?</summary><h3>Eenmalige aankoop</h3>'+line15('Stadion · niveau 1',cash(fees.stadion),seats+' plaatsen')+line15('Training · niveau 1',cash(fees.training))+line15('Medisch centrum · niveau 1',cash(fees.medisch))+
 '<h3>Licentie en inschrijving</h3>'+line15('Bondslicentie',cash(fees.bondslicentie),'Te betalen aan de bond bij oprichting en daarna elk jaar, ook zonder wedstrijden. Volgende betaling op '+fullDay49(w,w.year+1,1))+line15('Inschrijving',cash(0),'Geen aparte inschrijfkosten')+
 '<h3>Doorlopende kosten</h3><div id="recurring30"></div></details>'+
 quiet('Je hebt nog geen spelerslonen. Reserveer ruimte voor loon, tekengeld en transfers. Een sponsor en inkomsten uit wedstrijden zijn onzeker.')+
 '<div class="actions">'+btn('save10:budget','Inleg als spaardoel','tiny')+jump('Trainer','Vermogen','Privérekening')+'</div>')+
 '<div class="foundDraft49"><div class="actions"><button type="button" id="draftSave30">Ontwerp bewaren</button><button type="button" id="draftDelete30">Ontwerp wissen</button></div>'+
 '<p role="status" id="draftStatus30"></p>'+quiet('Je ontwerp blijft op dit toestel bij deze carrière en gaat niet mee in een export.')+'</div></div>';
}
let proposed22;
function bindOwner22(){
 const f=ownPending(w);
 if(modWorldDeals.ownerMatch21(w,f)){
  const conflict=!w.unemployed20&&[f.h,f.a].includes(w.club);
  for(const el of document.querySelectorAll('#app [data-act="cplay"]')){
   el.textContent=playLabel49(f,'Live kijken');
   if(conflict)el.insertAdjacentHTML('afterend','<small>Je clubs spelen tegen elkaar. Alleen kijken of simuleren.</small>');
  }
  for(const el of document.querySelectorAll('#app [data-act="prep"]'))el.remove();
 }
 bindShares22();
 if($('#found22'))foundingForm30();
}
