const hubArt346=['Selectie','Tactiek','Kalender','Inbox','Transfers','Scout','Bestuur','Geld','Competities','Europa','Interlands','Wereld','Trainer','Eigendom','Statistieken','Historie'];
function artPosition346(i){
 return '--x:'+(i%4*100/3)+'%;--y:'+Math.floor(i/4)*100/3+'%';
}
function detailArt346(hub,page){
 const themes={Geld:{Afspraken:13,Contracten:0,Boekhouding:14,Premies:8,Transfers:4},Bestuur:{Overleg:13,Directie:12,Erelijst:15},Wereld:{Trainers:12,Spelers:0,Transfers:4,Prijzen:8,Records:15},Eigendom:{Belangen:14,Boekingen:7,Aandelen:14,Oprichten:6,Spelers:0,Wedstrijden:1}};
 const i=themes[hub]?.[page]??hubArt346.indexOf(hub);
 return i<0?'':';'+artPosition346(i);
}
function picture346(i){
 return '<i class="art346" aria-hidden="true" style="'+artPosition346(i)+'"></i>';
}
function menu15(){
 const descriptions={
  Selectie:'Spelers, training en contracten',Tactiek:'Opstelling en oefenduels',Kalender:'Programma en deadlines',Inbox:'Berichten en uitnodigingen',
  Transfers:'Kopen, huren en verkopen',Scout:'Talenten en rapporten',Bestuur:'Overleg, doelen en stadion',Geld:'Clubkas, lonen en betalingen',
  Competities:'Stand, beker en play-offs',Europa:'Toernooien en plaatsen',Interlands:'Landen en selecties',Wereld:'Nieuws en clubprestige',
  Trainer:'Mijn contract en vacatures',Eigendom:'Clubs en aandelen',Statistieken:'Cijfers en prestaties',Historie:'Erelijst en records'
 };
 const sections=w.unemployed20?[['Voetbalwereld',['Inbox','Kalender','Competities','Europa','Interlands','Wereld','Trainer','Eigendom','Historie']]]:
  [['Wedstrijddag',['Selectie','Tactiek','Kalender','Inbox']],['Clubzaken',['Transfers','Scout','Bestuur','Geld']],['Voetbalwereld',['Competities','Europa','Interlands','Wereld']],['Carrière',['Trainer','Eigendom','Statistieken','Historie']]];
 const tile=k=>jump(k,'',picture346(hubArt346.indexOf(k))+ico(k==='Scout'?'scout':hubs[k][0])+(w.unemployed20&&k!=='Inbox'?'':badge15(k))+'<span>'+hubs[k][1]+'</span><small>'+descriptions[k]+'</small>','tile15');
 return '<div class="routeTools346"><section class="search49" role="search"><label>'+ico('search')+
  '<input type="search" id="route49" aria-label="Zoek een onderdeel" placeholder="Zoek een onderdeel" maxlength="80" aria-controls="routes49"></label>'+
  '<div id="routes49" role="region" aria-label="Gevonden onderdelen" hidden></div></section>'+
  pinMenu49()+'</div>'+sections.map(([title,keys],i)=>'<section class="hub15 tone'+i+'"><h2>'+ico(['calendar','shield','world','coach'][i])+title+'</h2><div>'+keys.map(tile).join('')+'</div></section>').join('');
}
function bindMenu49(){
 const input=$('#route49');if(!input)return;
 const results=$('#routes49');
 const saved=$('#pins49');
 if(saved)saved.ontoggle=()=>{
  const list=saved.querySelector('div');
  if(!saved.open)list.replaceChildren();
  else if(!list.firstChild)refreshPins49();
 };
 const keys=Array.from(document.querySelectorAll('.hub15 .tile15'),b=>b.dataset.act.split(':')[1]);
 const normal=s=>s.toLocaleLowerCase('nl').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const pages=keys.flatMap(k=>routes(k).map(([p,icon])=>({k,p,icon,search:normal([k,hubs[k][1],p,routeLabel49(k,p),p==='Shortlist'?'volglijst volgen':'',p==='Poule & KO'?'knock-out':p==='Coëfficiënten'?'landenlijst plaatsen':''].join(' '))})));
 input.oninput=()=>{
  const text=normal(input.value.trim()),words=text.split(/\s+/);
  const hits=text?pages.filter(row=>words.every(word=>row.search.includes(word))):[];
  results.hidden=!text;
  const fav=text&&words.every(word=>'mijn favorieten gevolgde bewaarde'.includes(word));
  const manage=text&&words.every(word=>'spelbeheer instellingen uitleg regels spelregels bediening geluid versie back-up backup export opslag meldingen teller'.includes(word));
  const training=text&&!w.custom&&!w.unemployed20&&!isOwnerDesk42()&&me().boss20?.id==='me'&&
   words.every(word=>'spelers selectie trainen training trainingen begeleiding trainingsschema extra groei individuele ontwikkeling'.includes(word));
  results.innerHTML=(training?btn('training49',ico('up')+'<span>Selectie · Extra training</span>','route49'):'')+(manage?btn('manage49','Spelbeheer, uitleg en back-up','route49'):'')+
   (fav?btn('openPins49','Mijn favorieten','route49'):'')+hits.map(({k,p,icon})=>jump(k,p,ico(icon)+'<span>'+esc(hubs[k][1]+' · '+routeLabel49(k,p))+'</span>','route49')).join('')+
   (text&&!hits.length&&!fav&&!manage&&!training?quiet('Geen onderdeel gevonden. Probeer een andere zoekterm.'):'');
 };
 input.onkeydown=e=>{
  if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus()}
  if(e.key==='Escape'){input.value='';input.oninput()}
 };
}
const places31=new Map();
// Remember view state, not a copy of the club, form values or the rendered
// page. Returning to a deadline must re-run the checks against today's data.
function location49(){
 const root=$('.pages15'),ownerDesk=isOwnerDesk42();
 const topics=Array.from(root?.querySelectorAll('[data-topics] button[aria-pressed=true][aria-controls]')||[],b=>b.getAttribute('aria-controls'));
 const expanded=Array.from(root?.querySelectorAll('details[open] > summary')||[],el=>el.textContent);
 const focus=root?.contains(document.activeElement)?document.activeElement?.dataset.act:null;
 const loc={tab,page:page15,scroll:scrollY,club:w.club,ownerDesk,topics,expanded,focus,
  fields:{location20,level20,filter20,query20,page20,pick20,sort15,filter15,asc,part15}};
 // Ook de statistieken gebruiken de gedeelde land- en divisiekeuze.
 if(tab==='Competities'||(tab==='Statistieken'&&page15==='Competitie'))loc.league={nation,div,compTab,round,roundMode};
 if(tab==='Europa')loc.europe={cup15};
 if(tab==='Interlands')loc.nations={internationalFocus,tour15,group15,region15,rankingPage};
 if(tab==='Geld')loc.books={year15,cup15,nation};
 if(tab==='Kalender')loc.calendar={calendarMode,selectedDay};
 if(tab==='Selectie'&&$('#plCohort'))loc.comparison=['plCohort','plRival','plLeft','plRight']
  .map(id=>[id,document.getElementById(id)?.value]);
 if(tab==='Selectie'&&$('#plTest'))loc.scenario={
  values:Array.from(document.querySelectorAll('#plTest select'),s=>[s.id,s.value]),
  picked:Array.from(document.querySelectorAll('[data-pl-id]:checked'),x=>x.dataset.plId)
 };
 if(tab==='Transfers')loc.market={marketFilter,marketSort,marketPage,marketText,marketNeed,marketFee,marketWage,marketCountry,marketMinima,marketDetail};
 if(tab==='Inbox')loc.mail=mail15;
 if(tab==='Menu')loc.menu=$('#route49')?.value;
 if(tab==='Historie')loc.archive={archiveYear,archiveClub,rival:$('#rival33')?.value};
 return loc;
}
function restore49(loc){
 ({location20,level20,filter20,query20,page20,pick20,sort15,filter15,asc,part15}=loc.fields);
 if(loc.league)({nation,div,compTab,round,roundMode}=loc.league);
 if(loc.europe)({cup15}=loc.europe);
 if(loc.nations)({internationalFocus,tour15,group15,region15,rankingPage}=loc.nations);
 if(loc.books)({year15,cup15,nation}=loc.books);
 if(loc.calendar)({calendarMode,selectedDay}=loc.calendar);
 if(loc.market)({marketFilter,marketSort,marketPage,marketText,marketNeed,marketFee,marketWage,marketCountry,marketMinima,marketDetail}=loc.market);
 if(loc.mail)mail15=loc.mail;
 if(loc.archive)({archiveYear,archiveClub}=loc.archive);
}
function resume49(loc){
 if(!loc)return;
 const root=$('.pages15');
 if(loc.menu&&$('#route49')){$('#route49').value=loc.menu;$('#route49').oninput()}
 for(const b of root.querySelectorAll('[data-topics] button[aria-controls][aria-pressed=false]'))
  if(loc.topics.includes(b.getAttribute('aria-controls')))b.click();
 if(loc.archive?.rival){
  const rival=$('#rival33');
  if(rival&&Array.from(rival.options).some(o=>o.value===loc.archive.rival)){
   rival.value=loc.archive.rival;
   rival.dispatchEvent(new Event('change'));
  }
 }
 if(loc.comparison)for(const [id,value] of loc.comparison){
  const el=document.getElementById(id);
  if(!el||!value||el.value===value||!Array.from(el.options).some(o=>o.value===value))continue;
  el.value=value;
  el.dispatchEvent(new Event('change'));
 }
 // Een eerder ingevuld scenario kan achter een ander planningsblad staan.
 // Herstel dan ook het formulier zonder het actieve blad te veranderen.
 if(loc.scenario)mountPlanning346(root.querySelector('[data-planning="scenario"]'));
 if(loc.scenario&&$('#plTest')){
  for(const [id,value] of loc.scenario.values){
   const el=document.getElementById(id);
   if(el&&Array.from(el.options).some(o=>o.value===value))el.value=value;
  }
  for(const x of root.querySelectorAll('[data-pl-id]'))x.checked=loc.scenario.picked.includes(x.dataset.plId);
  $('#plTest').dispatchEvent(new Event('change'));
 }
 for(const el of root.querySelectorAll('details > summary'))
  if(loc.expanded.includes(el.textContent))el.parentElement.open=true;
 // De lijst moet op hoogte zijn voordat go15 de vorige scrollpositie herstelt.
 if(tab==='Menu')refreshPins49();
 if(loc.focus)Array.from(root.querySelectorAll('[data-act]')).find(el=>el.dataset.act===loc.focus&&el.offsetWidth)?.focus({preventScroll:true});
}
function push49(loc=location49()){
 trail.push(loc);if(trail.length>16)trail.shift();
}
// Een knop in de inhoud opent een vervolgscherm, ook binnen hetzelfde onderdeel.
// De tabbladen boven de inhoud blijven op hetzelfde niveau.
function goDetail347(k,p){
 go15(k,p,false,false,true);
}
function go15(k,p='',back=false,restore=false,drillDown=false){
 if(isOwnerDesk42()&&(!['Transfers','Scout','Selectie','Geld','Bestuur','Competities','Europa'].includes(k)||back&&!back.ownerDesk)){
  switchDesk42(false);
  if(!back&&k!=='Eigendom'){k='Eigendom';p='Mijn club'}
  if(!back)back=true;
  restore=false;
 }
 if(k==='Scout'&&p==='Shortlist')k='Transfers';
 if(w.unemployed20&&!['Overzicht','Kalender','Wereld','Menu','Trainer','Interlands','Historie','Competities','Europa','Eigendom','Inbox'].includes(k)){toast('Je hebt nog geen club.');return}
 const prior=back||restore&&tab!==k&&k!=='Overzicht'&&places31.get(k);
 const dest=prior&&prior.club===w.club&&prior.ownerDesk===isOwnerDesk42()?prior:null;
 if(dest)p=dest.page;
 const old=deskOrigin49||location49();deskOrigin49=null;
 if(old.ownerDesk===isOwnerDesk42()&&(!back||back.ownerDesk===old.ownerDesk))places31.set(tab,old);
 // A link in the page opens a detail, even within the same section.
 // Switching adjacent tabs in the horizontal bar stays on the same level.
 const target=p||routes(k)[0]?.[0]||'';
 if(!back&&(tab!==k||old.ownerDesk!==isOwnerDesk42()||drillDown&&page15!==target))push49(old);
 if(k==='Overzicht')trail=[];
 location20=level20=filter20=query20='';page20=pick20=0;tab=k;page15=target;
 sort15='';filter15='';asc=false;part15=0;
 if(k==='Kalender'&&!back&&!restore&&page15==='Agenda'){selectedDay=null;calendarMode='upcoming'}
 if(k==='Transfers'||k==='Scout'){
  transferSection=['Scouting','Transacties'].includes(page15)?page15:['Markt','Shortlist'].includes(page15)?'Markt':'Biedingen';
  if((page15==='Shortlist')!==(marketFilter==='watch')&&['Shortlist','Markt'].includes(page15)){marketFilter=page15==='Shortlist'?'watch':'all';marketPage=0;marketText=marketCountry=marketNeed=marketWage=marketFee='';marketMinima={};marketDetail={}}
 }
 if(k==='Competities'){compTab=page15==='Beker'?'Beker':'Stand';round=null;roundMode='Stand'}
 if(k==='Bestuur')office=page15;
 if(dest)restore49(dest);
 // De Wachtkamer is geen vijfde divisie. Kies dezelfde geldige competitie
 // in het klassement en de statistieken wanneer de gebruiker daaruit komt.
 if(div===4&&((k==='Competities'&&page15!=='Wachtkamer')||(k==='Statistieken'&&page15==='Competitie')))div=3;
 if(!w.custom&&me().lastDay!=null&&me().lastDay<w.day)recover(w,me());
 render();resume49(dest);window.scrollTo(0,dest?.scroll||0);
 if(page15==='Clubprestige'&&!dest?.scroll&&!back&&innerHeight<760)document.querySelector('.pr36')?.scrollIntoView({block:'start'});
}
function header15(){
 if(tab==='Eigendom'&&page15==='Mijn club')return '<div class="oaBack42">'+btn('back15',ico('back')+' Terug')+jump('Eigendom','Belangen','Alle belangen')+'</div>';
 const menu=tab==='Menu',list=routes(tab),title=menu?'Carrièremenu':tab==='Transfers'&&page15==='Markt'?'Transfermarkt':tab==='Scout'&&page15==='Jeugd'?'Jeugdopleiding':hubs[tab]?.[1];
 if(!title)return '';
 return '<div class="head15"><button data-act="back15" aria-label="Terug">'+ico('back')+'<span>Terug</span></button><h2>'+ico(menu?'menu':tab==='Scout'?(page15==='Jeugd'?'school':'scout'):tab==='Geld'?'coins':tab==='Bestuur'?'shield':hubs[tab][0])+title+'</h2>'+'<span aria-hidden="true"></span>'+'</div>'+
 (list.length>1?'<nav class="rail15" aria-label="'+title+'">'+list.map(([p,i])=>jump(tab,p,ico(i)+'<span>'+esc(routeLabel49(tab,p))+'</span>',p===page15?'on':'')).join('')+'</nav>':'');
}
function forecast49(t,report){
 const plan=modWorldFinance.wagePlan10(w,t),o=plan.outlook;
 const funding=modWorldDeals.careerSupport21(w,t);
 const rise=t.pending22?'Deze raming veronderstelt dat de club mag deelnemen. ':
  funding.returnBid>0?'Na degradatie wil het bestuur een groter deel van de vrije kas inzetten om de kern te behouden. ':'';
 const old=report.plan.closedPlan49;
 const last=t.review?.year===w.year?t.review:null;
 const at=last&&last.goal?'<h3>Laatste beoordeling</h3>'+quiet(dateHC21(last)+' · '+last.chair+' · '+last.trust+'/100. Doel toen · '+last.goal+'.'):'';
 const contracts=t.roster.filter(p=>p.contract===1&&!p.loan).length;
 return '<details class="chairBudget49"><summary>Waar rekent de club op?</summary>'+
  quiet(t.board20.name+' · '+modWorldDeals.vision20(t.board20))+
  (o.place?line15('Verwachte eindplaats','rond '+Math.round(o.place),'Op basis van de selectie, uitslagen en eerdere seizoenen.'):'')+
  line15('Inkomsten volgend seizoen',cash(plan.next),'Raming van het bestuur')+
  line15('Vrije kas voor toekomstige lonen',Math.round(100*funding.room)+'%','Deel van het geld dat na verplichtingen overblijft.')+
  quiet(rise+(contracts===1?'Er loopt één spelerscontract af.':'Er zijn '+contracts+' aflopende spelerscontracten.')+' De inkomstenraming is nog geen geld in kas. Een akkoord over een budget blijft onder de betaalgrenzen vallen.')+
  (o.known?quiet('Voor volgend seizoen staat '+cash(o.known)+' Europees startgeld vast.'):'')+at+
  (old?quiet(old.label+' · '+old.reason+'.'):'')+jump('Geld','','Bekijk begroting')+'</details>';
}
function boardHeader346(t,b){
 const F=modWorldFacilities,g=t.site37;
 const feature=btn('clubpage:'+esc(t.id),crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(t.country)+' · '+esc(divName(t.division))+'</small></span>'+picture346(6),'clubHero346');
 const links=jump('Bestuur','Supporters',ico('team')+'Supporters <strong>'+(Number.isFinite(t.support20)?Math.round(t.support20)+' / 100':'–')+'</strong>')+
  jump('Bestuur','Directie',ico('bank')+'Directie <strong>'+esc(t.board20?.name||'–')+'</strong>');
 const venue=jump('Bestuur','Accommodatie','<span>'+ico('tactics')+'Accommodatie'+ico('next')+'</span>'+
  '<i class="stand346"></i><b>'+esc(modWorldInvestment.name(t))+'</b><small>'+F.seats(t).toLocaleString('nl-NL')+' plaatsen</small>','site346');
 const levels=['training','academy','medical'].map(k=>{
  const n=F.level(t,k);
  return '<small>'+esc(F.buildings[k])+'</small><span><progress max="10" value="'+n+'" aria-label="'+esc(F.buildings[k])+'"></progress>'+(n?n+' / 10':'Afwezig')+'</span>';
 }).join('');
 const facilities=jump('Bestuur','Accommodatie','<span>'+ico('chart')+'Faciliteiten'+ico('next')+'</span>'+levels,'site346');
 return '<section class="board346">'+feature+'<section class="pulse31 core346">'+pulse346(t,b)+'</section>'+
  '<div class="boardLinks346">'+links+'</div>'+(g?'<div class="boardSites346">'+venue+facilities+'</div>':'')+'</section>';
}
function board15(){
 const b=boardReport(w),t=me(),signed=x=>(x>0?'+':'')+x;
 const waiting=t.division===4,meeting=b.meeting;
 const tone=b.trust>=75?'Sterk vertrouwen':b.trust>=60?'Veel vertrouwen':b.trust>=45?'Voldoende vertrouwen':b.trust>=30?'Onder druk':'Weinig vertrouwen';
 const heading=w.finished?'Eindbeoordeling':!b.played?'Start van het seizoen':tone;
 const evaluation=w.finished?'Seizoen '+w.year:meeting?'Volgend overleg '+(b.nextReview!=null?'op '+dateLabel(w,b.nextReview):'na '+meeting+' competitieduels'):'Beoordeling bij de jaarafsluiting';
 const base=!b.managed&&!w.finished;
 const keyStats=[['Klassering',b.results],['Laatste vier duels',b.form],['Doelen',b.objectives],['Ongedekte betalingen',b.pressure],['Relaties en steun',b.relations],['Afspraken',b.agreements]];
 const details=keyStats.map(([label,n])=>'<div><span>'+label+'</span><b class="'+(n<0?'minus21':n>0?'plus21':'')+'">'+signed(n||0)+'</b></div>').join('');
 const important=keyStats.filter(x=>x[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 const note=base&&b.played?'Je neemt de stand van de club over. De recente vorm telt vanaf je eigen eerste duel.':base?'Je begint met 50 van de 100 punten. Je resultaten en afspraken bepalen hoe het vertrouwen verandert.':
   important.length?'Grootste invloed op het vertrouwen · '+important[0][0].toLowerCase()+' ('+signed(important[0][1])+').':'Het vertrouwen staat nog op het beginniveau.';
 const rank=!waiting?(b.played?'Nu '+b.rank+'e · ':'')+'Raming bij start '+b.plan.place+'e van 8':'Wachtkamer · '+t.country;
 const items=b.goals.map(g=>{
  const price=['sales','gain','reserve'].includes(g.type),rank=g.type==='rank';
  const label=g.until?'Meerjarig · '+(g.since?'S'+g.since+' t/m S':'t/m seizoen ')+g.until:g.weight===3?'Hoofddoel':'Nevendoel';
  const result=g.final?(g.met?'Behaald':'Gemist'):g.met?'Op koers':g.until?'Lopend':'Nog te halen';
  const binary=['role','retain','up','stay','build','europe'].includes(g.type);
  const title=({clean:'Houd '+g.target+' keer de nul in de competitie',home:'Haal thuis '+quantity(g.target,'punt','punten'),wins:'Win '+quantity(g.target,'competitieduel'),youth:'Geef spelers t/m 22 jaar samen '+quantity(g.target,'officiële speelbeurt','officiële speelbeurten'),cup:'Win '+g.target+(g.target===1?' bekerduel':' bekerduels'),continental:'Haal '+quantity(g.target,'punt','punten')+' in de Europese groepsfase'})[g.type]||g.label;
  const val=g.type==='paycut'?g.value+'% van '+g.target+'%':price?amount15(g.value)+' van '+amount15(g.target):rank?(g.value?'Plaats '+g.value:'Nog niet gestart'):g.value+' van '+g.target;
  const ratio=rank?g.value?Math.min(1,g.target/g.value):0:Math.min(1,Math.max(0,g.value/g.target));
  const x=g.revision49;
  const mandate=x?quiet(dateHC21(x)+' · '+x.chair+' wijzigde ‘'+x.original+'’ wegens '+x.reason+'.'+
    (x.bonus?' Bij het besluit volgde de doelpremie van '+cash(x.bonus)+' het nieuwe doel.':'')):
   g.until?quiet((g.chair?'Afgesproken met '+g.chair+'. ':'')+'Tussendoel dit seizoen · '+b.goals[0].label+'.'):'';
  return '<article class="goal15 measure21 '+(g.met?'met':g.final?'miss':'')+'"><div><small>'+label+'</small><span>'+result+'</span></div><h3>'+esc(title)+'</h3>'+
   (binary?'':(rank?'':'<progress aria-label="'+esc(title)+'" max="1" value="'+ratio+'"></progress>')+'<b>'+val+'</b>')+mandate+'</article>';
 }).join('');
 const lead='<div class="trust14" style="--trust:'+b.trust+'%"><strong>'+b.trust+'</strong><div><b>'+heading+'</b><small>'+evaluation+'</small></div></div>';
 const main=b.goals[0],distance=b.plan.place-main.target;
 const ambition=!waiting&&main.type==='rank'&&distance>0?
  ' Het bestuur vraagt je '+(distance===1?'één plaats':distance+' plaatsen')+' boven de raming te eindigen.':'';
 const basis='<details class="goalBasis49"><summary>Waarom deze doelen?</summary>'+
  (waiting?'<p>Vanuit de wachtkamer is doorstromen naar divisie 4 het sportieve doel.</p>':
   '<p>Bij de raming vergelijkt het bestuur de beste vijf spelers van elke club, het clubprestige, de kas en de prestaties in deze divisie in de vorige twee seizoenen.'+ambition+'</p>')+
  '<p>De raming is een verwachting. Het bestuur kiest elk seizoen een opdracht. Over een te zware opdracht kun je in overleg met de voorzitter.</p>'+
  '<p>Bij de nevendoelen spelen de selectie, de begroting en de voorkeuren van het bestuur mee. Het bestuur kiest waar mogelijk andere opdrachten dan vorig seizoen.</p></details>';
 const more='<details class="scoreExplain21"><summary>Hoe wordt het vertrouwen berekend?</summary><div><span>Startvertrouwen</span><b>50</b></div>'+details+
   '<div><span>Vertrouwen</span><b>'+b.trust+' / 100</b></div><p>Een hoofddoel telt driemaal zo zwaar als een nevendoel. Een meerjarig doel telt dubbel. Het vertrouwen blijft tussen 5 en 99.</p>'+
   '<p>Je leidde '+quantity(b.managed,'competitieduel')+' van de '+b.played+'. '+
   (b.measured?'Bij '+quantity(b.measured,'duel')+' uit de recente reeks telt de sterkte van beide beschikbare selecties op de speeldag mee. ':'')+
   (b.measured<b.points.length?'Bij ontbrekende wedstrijdgegevens vergelijken we de punten met de verwachting bij de start.':'')+'</p></details>';
 return boardHeader346(t,b)+panel('Bestuurskamer',lead+quiet(note)+(t.review?.year===w.year?quiet(t.review.msg):'')+
   '<div class="boardLine21"><b>'+esc(rank)+'</b>'+jump('Bestuur','Overleg',w.private21?.invite?'Reageren':'Overleg')+'</div>'+
   (w.private21?.invite?quiet('De voorzitter wil je spreken.'):'')+
   '<div class="cards15">'+items+'</div>'+basis+more+forecast49(t,b)+'<div class="actions">'+jump('Geld','','Begroting')+jump('Geld','Contracten','Contracten')+jump('Inbox','','Inbox')+'</div>');
}
function birthdays15(){
 return me().roster.map((p,i)=>{
 const b=modWorldBirthdays.birthday(w,p),d=new Date(Date.UTC(2025+w.year+Number(b.key<(w.aug16?805:705)),Math.floor(b.key/100)-1,b.key%100));
 return {p,i,day:(+d-epoch16(w))/86400000,age:d.getUTCFullYear()-b.year};
 }).sort((a,b)=>a.day-b.day);
}
function roster15(mode){
 if(!w.custom&&mode==='Planning')return planning14.view(w);
 if(!w.custom&&mode==='Vergelijken')return planning14.compare(w);
 if(!w.custom&&squad14.pages.includes(mode))return squad14.view(w,mode);
 if(mode==='Kleedkamer')return dressing21();
 if(mode==='Rollen'){
  const all=me().roster,watch=all.filter(p=>p.mood17?.state>0);
  const items=(filter15==='watch'?watch:all).slice().sort((a,b)=>(b.mood17?.state||0)-(a.mood17?.state||0)||(b.mood17?.role||0)-(a.mood17?.role||0));
  return panel('Rollen & speeltijd',tabs15('filter15',[['','Iedereen'],['watch','Aandacht · '+watch.length]],filter15)+
   quiet('De streep markeert de afspraak. Alleen de laatste tien officiële clubduels waarvoor de speler beschikbaar was tellen mee.')+
   (items.map(p=>btn('player:'+all.indexOf(p),'<span class="player17"><b>'+esc(p.name)+'</b><small>'+overall(p)+' ›</small></span>'+modUiTransferTerms.mood17(w,p),'role17')).join('')||quiet('Iedereen is tevreden.'))+jump('Selectie','Contracten','Naar contracten'));
 }
 const t=me(),players=t.roster,b=budgetForecast(w,t),loan=outgoingLoans(w),due=players.filter(p=>!p.loan&&p.contract===1).length;
 const cols={Spelers:['Rating','Leeftijd','Fit'],Ratings:['Rating','Potentie','Kracht','Precisie','Massa','Conditie'],Waarde:['Waarde','Loon','Rating'],Fitheid:['Fit','Ritme','Conditie','Rating'],Groei:['Leeftijd','Rating','Potentie','Groei'],Prestaties:['Duels','Goals','Cijfer','Caps'],Contracten:['Loon','Einde','Rating'],Landen:['Land','Caps','Fit']}[mode];
 const pay=p=>wage(p)*(p.loan?.share??1);
 const gradeSeason21=p=>{const a=(p.life20?.detail21||[]).filter(r=>r[0]===w.year&&r[1]===w.club),num=sum15(a.map(r=>r[3]-(r[24]||0)));return num?Math.round(sum15(a.map(r=>r[19]))/num)/10:null};
 const val=(p,col)=>({Rating:overall(p),Leeftijd:p.age,Fit:p.fit,Ritme:Math.round(modWorldTraining.health21.read(w,p).rhythm),Potentie:modUiTransferTerms.guess20(w,p,'potential')[2],Kracht:p.power,Precisie:p.aim,Massa:p.mass,Conditie:p.stamina,Waarde:value(p),Loon:pay(p),Einde:p.loan?1:p.contract,Land:name('n'+p.nat),Cijfer:gradeSeason21(p),Caps:p.caps15||0,Duels:p.seasonStats?.year===w.year?p.seasonStats.games:0,Goals:p.seasonStats?.year===w.year&&p.seasonStats.measured?p.seasonStats.goals:null,Groei:modUiPlayerProfile.gain12(w,p)})[col];
 const key=cols.includes(sort15)?sort15:cols[mode==='Contracten'?1:0],inc=cols.includes(sort15)?asc:['Contracten','Fitheid','Groei'].includes(mode);
 sort15=key;asc=inc;
 const filters=mode==='Contracten'?['Loopt af','Huur']:['Basis','Bank','U23','Blessure','Interland'];
 const list=players.map((p,i)=>({p,i})).filter(({p,i})=>!filter15||({Basis:i<5,Bank:i>=5,U23:p.age<=22,Blessure:p.injuredUntil>w.day,Interland:awayOnDuty(w,p),'Loopt af':!p.loan&&p.contract===1,Huur:!!p.loan})[filter15]).sort((a,b)=>{
 const x=val(a.p,key),y=val(b.p,key);return x==null?Number(y!=null):y==null?-1:(inc?1:-1)*(typeof x==='string'?x.localeCompare(y):x-y)});
 if((mode==='Fitheid'||mode==='Groei')&&!w.custom){
  const cards=list.map(({p,i})=>modUiPlayerProfile.rosterRow12(w,t,p,i,mode)).join('');
  const loans=mode==='Groei'&&loan.length?'<h3>Verhuurd</h3>'+loan.map(({p,t})=>line15(esc(p.name),overall(p),esc(t.name)+' · '+(t.outside42?'geschatte inzet '+Math.round(p.growth12?.outside42||0)+'′':modCoreMatchStats.minuteText21(p.growth12?.year===w.year?p.growth12.loanMinutes||0:0)+'′ bij huurclub'),'loanProgress12:'+p.id)).join(''):'';
  return panel(mode,tabs15('filter15',[['','Alle'],...filters.map(x=>[x,x])],filter15)+
   '<div class="order16">Sorteer '+cols.map(c=>btn('sort15:'+c,(c==='Fit'?'Fitheid':c)+(c===key?inc?' ↑':' ↓':''),c===key?'sel':'')).join('')+'</div>'+
   quiet(mode==='Groei'?'Groei sinds de seizoensstart. Potentie is een schatting. Tik voor details en training.':'De ring toont de fitheid. Tik voor belasting, herstel en medisch advies.')+
   '<div class="grid12">'+(cards||quiet('Geen spelers binnen deze selectie.'))+'</div>'+loans);
 }
 const header=mode==='Contracten'?stats15(['Per week',cash(b.weekly)],['Seizoenslast',amount15(b.payroll)],['Loopt af',due]):stats15(['Gem. rating',!players.length?'–':(sum15(players.map(overall))/players.length).toFixed(1).replace('.',',')],['Gem. leeftijd',!players.length?'–':(sum15(players.map(p=>p.age))/players.length).toFixed(1).replace('.',',')],['Waarde',amount15(sum15(players.map(value)))]);
 if(mode==='Contracten'){
 const cards=list.map(({p,i})=>{
  const future=modWorldMarket.agreement14(w,p),urgent=!future&&!p.loan&&p.contract===1,canSign=modWorldPlayerDialogue.canDiscuss49(w,p);
  return '<article class="contract16'+(urgent?' urgent16':'')+'"><div>'+btn('player:'+i,esc(p.name)+'<small>'+p.age+' jaar · '+overall(p)+'</small><small>'+(modWorldDeals.roles17[p.mood17?.role]||'')+'</small>','name16')+'<b>'+cash(pay(p))+'<small>per week</small></b></div><div><span><b>'+(future?'Vertrekt '+moveDate42(w,future):p.loan?'Huur':urgent?'Loopt af':quantity(p.contract,'seizoen','seizoenen'))+'</b><small>'+(p.loan?.end42?'Terug op '+dateLabel(w,p.loan.end42):'t/m '+contract16(w,p.loan?1:p.contract))+'</small></span>'+(canSign?btn('renew:'+i,'Verlengen',urgent?'sign16':'tiny'):btn('player:'+i,'Profiel','tiny'))+'</div></article>'
 }).join('');
 return panel('Contracten',header+tabs15('filter15',[['','Alle'],...filters.map(x=>[x,x])],filter15)+
 '<div class="order16">Sorteer '+cols.map(c=>btn('sort15:'+c,c+(c===key?inc?' ↑':' ↓':''),c===key?'sel':'')).join('')+'</div>'+
 (cards||quiet('Geen spelers binnen deze selectie.'))+loan.map(({p,t})=>line15(esc(p.name),cash(wage(p)*(1-(p.loan.share??1))), 'Verhuurd aan '+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):''))).join('')+quiet('Bedragen zijn inclusief jouw aandeel in de lonen van huurspelers.'));
 }
 const rows=list.map(({p,i})=>{
 const status=mode==='Contracten'?(p.loan?'Huur':p.contract===1?'Loopt af':quantity(p.contract,'seizoen','seizoenen'))+' · '+p.age+' jr':p.injuredUntil>w.day?'Blessure · '+esc(modWorldTraining.health21.advice(w,t,p).estimate):awayOnDuty(w,p)?'Op interlandreis':mode==='Waarde'?(p.loan?'Huur':modWorldListings.listing49(w,t,p)?'Te koop':'Onder contract'):(i<5?'Basis':'Bank')+' · '+esc(p.profile);
 return '<tr><td>'+btn('player:'+i,esc(p.name)+'<small class="'+(/Loopt af|Blessure/.test(status)?'warn15':'')+'">'+status+'</small>')+'</td>'+cols.map(c=>{
 const n=val(p,c);return '<td>'+(n==null?'–':c==='Cijfer'?n.toFixed(1).replace('.',','):c==='Land'?flag(p.nat)+' '+esc(n):c==='Einde'?contract16(w,n):c==='Loon'?cash(n):c==='Waarde'?amount15(n):c==='Fit'?n+'%':c==='Potentie'?range20(p,'potential'):n)+'</td>'}).join('')+'</tr>';
 }).join('');
 const edit=mode==='Spelers'&&!w.unemployed20&&!modWorldDeals.ownerOnly21(w)?btn('tactics',modUiSubstitutions.miniature21(teamForm(t))+'Opstelling · '+esc(t.shapeName22||modCoreFormations.label21(teamForm(t))),'preview22'):'';
 return panel(mode,header+edit+tabs15('filter15',[['','Alle'],...filters.map(x=>[x,x])],filter15)+
 '<div class="table15"><table><thead><tr><th>Speler</th>'+cols.map(c=>'<th>'+btn('sort15:'+c,c+(c===key?inc?' ↑':' ↓':''))+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
 (!rows?quiet('Geen spelers binnen deze selectie.'):'')+
 (mode==='Contracten'?quiet('Einde op de laatste seizoensdag. Kies de looptijd bij het bespreken van een nieuw contract. Loon toont het eigen weekaandeel.')+loan.map(({p,t})=>line15(esc(p.name),cash(wage(p)*(1-(p.loan.share??1))), 'Verhuurd aan '+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):''))).join(''):mode==='Prestaties'?quiet('Duels dit seizoen. Goals en cijfers alleen voor fysieke duels. Cijfers gelden voor je huidige club. Tik op een naam voor de volledige analyse.'):mode==='Groei'?quiet('Groei sinds de laatste seizoensbeoordeling.'):mode==='Spelers'?jump('Tactiek','','Bekijk de opstelling'):''));
}
const countries15=()=>'<div class="flags15">'+Object.keys(LEAGUE).map(x=>'<button data-act="country:'+x+'" aria-pressed="'+(x===nation)+'" aria-label="'+esc(x)+'">'+flag(LEAGUE[x])+'</button>').join('')+'</div>';
const tiers15=()=>tabs15('tier15',[0,1,2,3].map(d=>[d,'Div. '+(d+1)]),div);
const club15=(t,right,sub='')=>t?line15(crest(t)+esc(t.name),right,sub,w.teams[t.id]?'clubview:'+t.id:''):line15('Onbekende club',right,sub);
const archivedClub11=id=>w.teams[id]||w.defunct22?.[id];
