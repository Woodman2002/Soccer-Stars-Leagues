// ui/ground.js
const modUiGround=(()=>{
const {projectBudget,standReview}=modWorldInvestment;
const {buildings,buildingProposal}=modWorldFacilities;
const {cash}=modWorldMarket;
const {btn,esc}=modUiShared;
const modes35=['Basis','Regulier','Intensief'];
const label35=k=>k==='academy'?'Jeugdstaf':'Medische staf';
function supportCard(w,t,k,links=false){
 if(w.custom||!['medical','academy'].includes(k)||t.absent9?.includes(k))return '';
 const F=modWorldFacilities,mode=F.support(t,k),youth=k==='academy';
 const n=F.upgrades(t,k)+1,price=F.departmentCost(t,k,n);
 const locked=t.support35?.[k]?.year===w.year;
 const link=youth?'Scout:Jeugd':'Selectie:Fitheid';
 return '<section class="support35"><strong>'+label35(k)+' · '+modes35[mode+1]+'</strong>'+
  '<small>'+cash(price)+'/jaar · in de exploitatie</small>'+
  (links?'<small>'+(youth?'Begeleiding bij jeugdtraining en instroom.':'Behandeling, terugvalrisico en advies bij de rentree.')+'</small>':'')+
  '<footer>'+btn('support35:'+k,locked?'Keuze bekijken':'Staf beheren','tiny')+
  (links?btn('go15:'+link,youth?'Eigen jeugd':'Blessures','tiny'):'')+'</footer></section>';
}
function supportSheet(w,t,k){
 const F=modWorldFacilities,current=F.support(t,k),youth=k==='academy';
 const budget=modWorldFinance.budgetForecast(w,t),build=F.job(t,k);
 const delta=x=>(x<0?'−':'+')+cash(Math.abs(x));
 const description=youth?'De jeugdstaf werkt met je trainer en de beschikbare velden. Extra begeleiding helpt bij trainingen en kan de volgende lichting verbeteren. De duur telt mee.':
 'Centrum en staf helpen bij preventie en revalidatie. Extra zorg helpt meer bij nieuwe spierklachten dan bij botsingen. De vrijgave bij lopende blessures blijft gelijk.';
 const rows=[-1,0,1].map(mode=>{
  const q=F.supportOffer(w,t,k,mode);
  if(!q)return '';
  const selected=current===mode;
  return '<section class="support35'+(selected?' chosen35':'')+'"><strong>'+modes35[mode+1]+' · '+cash(q.annual)+'/jaar</strong>'+
   (selected?'<small>Huidige keuze</small>':'<small>'+delta(q.extra)+'/jaar · dit seizoen '+delta(q.change)+'</small>'+
   (q.reason?'<small>'+esc(q.reason)+'</small>':'<small>Verwachte eindkas '+cash(budget.closing-q.change)+'</small>'+
    btn('choose35:'+k+':'+mode,modes35[mode+1]+' bevestigen','tiny')))+'</section>';
 }).join('');
 return '<p>'+description+'</p><small>Eén wijziging per seizoen. Je keuze loopt door. Betaling naar rato bij de jaarafrekening.'+(build?' De tarieven gaan bij oplevering mee met het nieuwe niveau.':'')+'</small>'+rows+btn('close','Sluiten');
}
const G=modWorldFacilities,I=modWorldInvestment;
const icons={
 stand:'M2 8a10 4 0 1 0 20 0a10 4 0 1 0-20 0M2 8l2 9q8 6 16 0l2-9M8 12l1 7m7-7-1 7M7 4V1m10 3V1',
 training:'M3 4h18v16H3zM12 4v5m0 6v5M3 9h3v6H3m18-6h-3v6h3M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 academy:'M2 9l10-6 10 6-10 5zM6 12v5q6 5 12 0v-5M22 9v8',
 medical:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 scouting:'M15 15l6 6M2 10a8 8 0 1 0 16 0a8 8 0 1 0-16 0M7 10h6m-3-3v6',
 commerce:'M4 10v11h16V10M2 9l2-6h16l2 6q-2 5-5 1-3 4-5 0-3 4-5 0-3 4-5-1M9 21v-6h6v6'
};
const impact={
 stand:'Meer comfort kan extra publiek trekken. Voor meer plaatsen breid je de tribune uit.',
 training:'Betere velden helpen spelers meer uit trainingen te halen en tussen wedstrijden te herstellen.',
 academy:'De jeugdstaf kan talenten beter begeleiden. Wie doorbreekt hangt ook af van aanleg en speeltijd.',
 medical:'Betere behandeling en revalidatie helpen je medische staf bij herstel en het voorkomen van terugval.',
 scouting:'Scouts werken sneller en kunnen spelers nauwkeuriger inschatten. Er blijft onzekerheid.',
 commerce:'De winkel, horeca en zakelijke ruimtes verdienen aan bezoek en sponsorinteresse. Ook bij lege tribunes betaal je de jaarlast.'
};
const fmt=n=>n.toLocaleString('nl-NL');
const date=day=>new Date(day*86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const signed=x=>(x<0?'−':'+')+cash(Math.abs(x));
const line=(a,b)=>'<div class="siteLine"><span>'+a+'</span><b>'+b+'</b></div>';
const fold=(a,b)=>'<details><summary>'+a+'</summary>'+b+'</details>';
const icon=k=>'<svg width="23" height="23" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const action=(cmd,label,cls='')=>btn('site37:'+cmd,label,cls);
function bar(t,k){
 const n=Math.round(G.state(t,k));
 return '<span class="wear37" style="--health:'+(n<55?'#ff957d':n<78?'#ffd27d':'#65e6be')+'"><span>Staat</span><i><i style="width:'+n+'%"></i></i><b>'+n+'%</b></span>';
}
function work(w,b,compact){
 const q=G.progress(w,b),pct=Math.floor(q.pct*100);
 return '<span class="work37"><strong>'+G.works[b.type]+' · '+pct+'%</strong><progress max="100" value="'+pct+'"></progress>'+
  '<small>Gereed '+date(b.finish)+'</small></span>'+(compact?'':line('Start',date(b.start))+line('Bouwsom',cash(b.cost))+line('Betaald',cash(q.paid))+line('Resterend in depot',cash(q.left)));
}
function running(t,k){
 const o=talent29.overhead(t);
 return G.expense(t,k)+({academy:o.teaching,medical:o.medical,scouting:o.network,stand:Math.round(G.seats(t)*.0007)}[k]||0);
}
function ground(w,t=w.teams[w.club]){
 if(!t||w.custom)return '';
 const g=t.site37,owner=modWorldFinance.human9(w,t),r=standReview(w,t);
 const items=Object.entries(buildings).map(([k,label])=>{
  const n=G.level(t,k),b=G.job(t,k),staff=['medical','academy'].includes(k);
  const title=k==='stand'?esc(I.name(t)):label;
  const info=k==='stand'?'<small>'+fmt(G.seats(t))+' plaatsen'+(r.fill==null?'':' · '+r.fill+'% bezet')+'</small>':'';
  return '<div class="unit37 '+k+'">'+action('view:'+k,
   '<span class="title37">'+icon(k)+'<strong>'+title+'</strong><b>'+(n?n+'/10':'—')+'</b></span>'+info+
   (n?bar(t,k)+'<small>'+cash(running(t,k))+' per jaar</small>':'<small>Nog niet aanwezig</small>')+
   (b?work(w,b,true):'')+'<span class="arrow37">›</span>','open37')+
   (n&&staff?btn('support35:'+k,label35(k)+' · '+modes35[G.support(t,k)+1]+' ›','staff37'):'')+'</div>';
 }).join('');
 const last=g?.history?.at(-1);
 return '<div class="sites37"><div class="overview37"><div><small>'+(owner?'Eigenaar':'Bestuur')+' · clubkas</small><strong>'+cash(t.cash)+'</strong></div>'+
  action('policy','Onderhoud <b>'+G.policies[(g?.mode||0)+1]+' ›</b>','policy37')+'</div>'+
  '<div class="grid37">'+items+'</div>'+
  (last?action('log','Geschiedenis van de clubvoorzieningen ›','link37'):'')+
  '<p class="hint37">Niveau bepaalt de mogelijkheden. Zolang de staat goed is, kan renovatie wachten. '+(owner?'Kies een voorziening om te investeren.':'Je kunt een investering aan het bestuur voorleggen.')+'</p></div>';
}
function history(t){
 const g=t.site37;
 let moved=false;
 return line('Afgerond bouw- en herstelwerk',cash(g.spent||0))+(g.history||[]).map(([day,k,type,n,cost,count,old])=>{
  const label=type==='sale'?'Noodverkoop':type==='cancel'?'Geannuleerd':G.works[type];
  const move=k==='stand'&&type==='sale';
  const place=move&&!moved?esc(I.originalName(t))+' → '+esc(I.name(t)):'';
  moved||=move;
  return '<section><small>'+date(day)+' · '+buildings[k]+'</small>'+line(label,(type==='sale'?'+':'')+cash(cost))+
   '<small>Niveau '+n+(old?' · '+fmt(old)+' → '+fmt(count)+' plaatsen':'')+'</small>'+(place?'<small>'+place+'</small>':'')+'</section>';
 }).reverse().join('')+'<p>Grote wijzigingen sinds de invoering van het overzicht. Kleine reparaties tellen alleen mee in het totaal.</p>';
}
function stadium(w,t){
 const {s,full,fill,mean}=standReview(w,t),g=t.site37;
 const active=s.year===w.year;
 return '<h3>'+esc(I.name(t))+'</h3>'+line('Plaatsen',fmt(G.seats(t)))+
  (G.available(t)!==G.seats(t)?line('Tijdens de bouw',fmt(G.available(t))):'')+
  line('Gemiddeld bezoek',mean?fmt(mean)+' · '+fill+'%':'Nog geen duels')+
  (s.count?line('Uitverkocht',full+' van '+s.count)+line('Vraag boven capaciteit',fmt(Math.round((s.missed||0)/s.count))+' per duel'):'')+
  fold('Kaarten en publiek',line('Los / seizoen','€ '+s.ticket+' / € '+s.pass)+
   line(active?'Seizoenkaarten':'Verwachte verkoop',fmt(s.members))+
   line('Kaartinkomsten',cash(active?s.money-(s.refund||0)+s.loose:0))+
   line('Bezoekersrecord',g.record?fmt(g.record):'—')+
   '<p>Seizoenkaarten gelden voor de competitie. Lege gereserveerde stoelen blijven vrij. Prijzen en verkoop staan bij Geld of Organisatie.</p>'+
   '<small>'+(g.source==='spel'?'Capaciteit in deze carrière.':g.source==='lijst'?'Startcapaciteit afgerond op 500 plaatsen.':'Geschatte startcapaciteit, afgerond op 500 plaatsen.')+'</small>');
}
function detail(w,t,k){
 const n=G.level(t,k),b=G.job(t,k),owner=modWorldFinance.human9(w,t),a=t.site37[k];
 const s=t.commerce9;
 const price=G.saleTerms11(w,t,k);
 const show=type=>{
  const p=buildingProposal(w,t,k,type);
  if(!p||type==='upgrade'&&n===10)return '';
  const label=p.add?'+'+fmt(p.add)+' plaatsen':type==='upgrade'?(n?'Naar niveau '+p.target:'Bouwen'):G.works[type];
  return action('quote:'+k+':'+type,'<span>'+label+'<small>'+p.days+' dagen</small></span><b>'+cash(p.cost)+' ›</b>','option37');
 };
 const instructions=n?line('Kwaliteit','Niveau '+n+' / 10')+bar(t,k):'<b>Nog niet aanwezig</b>';
 const costs=n?fold('Jaarlast en onderhoud',line('Onderhoud',cash(G.expense(t,k)))+
  line('Exploitatie en staf',cash(running(t,k)-G.expense(t,k)))+line('Grote renovatie',a.last?date(a.last):'Niet geregistreerd')+
  '<p>Automatisch onderhoud vertraagt slijtage. Reparaties en renovaties veranderen het niveau niet.</p>'):'';
 const extra=k==='commerce'&&s?.year===w.year?line('Winkelmarge',cash(s.shop-s.cost))+line('Horeca en hospitality',cash(s.hospitality||0)):'';
 return (k==='stand'?stadium(w,t):'')+instructions+'<p>'+impact[k]+'</p>'+extra+costs+
  (b?work(w,b,false)+(owner&&G.progress(w,b).refund?action('stop:'+k,'Annulering bekijken'):''):
   (w.finished?'':t.parallel37?'<p>Er lopen al twee projecten.</p>':'<h3>'+(owner?'Investeren':'Bestuur verzoeken')+'</h3>'+
    show('upgrade')+(k==='stand'?show('section')+show('tier'):'')+
    (n&&a.state<=99?fold('Herstellen en renoveren',(a.state>=82?'<p>Alles werkt goed. Herstel kan wachten.</p>':'')+['repair','part','renew'].map(show).join('')):''))+
    (owner&&price?action('sale:'+k,'Noodverkoop bekijken','danger'):'')+
    (owner&&k==='stand'&&!price&&s?.year===w.year&&!s.closed&&s.remaining&&s.members>3000?
     '<small>De verkochte seizoenkaarten passen niet in het vervangende stadion. Noodverkoop is nu uitgesloten.</small>':''));
}
function proposal(w,t,p){
 const k=p.kind,b=projectBudget(w,t,p),owner=modWorldFinance.human9(w,t);
 const difference=p.add?line('Plaatsen',fmt(G.seats(t))+' → '+fmt(G.seats(t)+p.add)):
  line('Niveau',p.level===p.target?p.level+' / 10':p.level+' → '+p.target);
 const suffix=k+':'+p.type;
 const reason='Je vraagt toestemming. Het bestuur beslist.';
 const motives=['stand','commerce'].includes(k)?['return','De vraag van supporters groeit']:k==='academy'?['youth','Meer spelers uit eigen jeugd']:['squad','Dit helpt de selectie'];
 const argument=G.state(t,k)<82?['state','We moeten achterstallig onderhoud aanpakken']:motives[0]==='squad'?['youth','Geef jonge spelers betere begeleiding']:['squad','Dit past bij onze sportieve ambities'];
 return '<h3>'+G.works[p.type]+'</h3>'+difference+line('Staat bij oplevering',(p.level?Math.round(G.state(t,k))+'% → ':'')+(p.type==='renew'||!p.level?'':'ca. ')+Math.round(p.goal)+'%')+
  line('Bouwtijd',p.days+' dagen')+line('Oplevering',date(G.stamp(w)+p.days))+line('Investering',cash(p.cost))+
  line('Verandering jaarlast',signed(b.annual))+(p.blocked?'<p>Tijdens de bouw zijn maximaal '+fmt(p.blocked)+' plaatsen dicht. Seizoenkaarten houden voorrang.</p>':'')+
  (p.add&&!G.attendance(t).matches?'<p>Na de eerste thuisduels kun je zien hoeveel supporters geen kaart konden krijgen.</p>':b.income==null?'<p>'+(p.level===p.target?'De staat verbetert. Het niveau blijft gelijk.':impact[k])+'</p>':fold('Wat kan dit opleveren?',line('Extra inkomsten per jaar',signed(b.income))+
   (b.years?line('Terugverdiend in','ca. '+b.years+' jaar'):'<p>De verwachte opbrengst dekt de extra kosten niet.</p>')+
   '<small>Ruwe schatting bij vergelijkbaar bezoek en dezelfde prijzen. Vraag, sponsoring en prestaties kunnen veranderen.</small>'))+
  (p.reason?'<p>'+esc(p.reason)+'</p>':owner?line('Kas na reservering',cash(t.cash-p.cost))+
   '<p>De hele bouwsom gaat nu in depot.'+(b.after<0?' Let op, de geraamde eindkas wordt negatief.':'')+'</p>'+
   action('build:'+suffix,'Bevestig voor '+cash(p.cost),'primary'):
   '<p>'+reason+'</p>'+action('ask:'+suffix+':'+motives[0],motives[1],'primary')+
   (motives[0]!==argument[0]?action('ask:'+suffix+':'+argument[0],argument[1]):''))+
  action('view:'+k,'‹ Terug naar '+buildings[k]);
}
function saleProposal11(w,t,k){
 const p=G.saleTerms11(w,t,k);
 if(!p)return '';
 return '<h3>Definitief terug naar niveau 1</h3>'+line('Opbrengst',cash(p.sale))+line('Direct naar lonen',cash(p.paid))+
  line('Resterende clubkas',cash(p.closing))+line('Openstaand loon',cash(p.remaining))+line('Minder onderhoud per jaar',cash(p.saving))+
  '<p>Niveau '+p.level+' vervalt direct. De basisvoorziening heeft 88% technische staat. Andere projecten lopen door.</p>'+
  (k==='stand'?'<p>Je verlaat '+esc(I.name(t))+' voor een eenvoudig sportpark met '+fmt(Math.min(3000,G.seats(t)))+' plaatsen.</p>':
   '<p>'+({training:'Minder begeleiding bij trainingen.',medical:'Minder mogelijkheden voor herstel.',scouting:'Minder bereik en nauwkeurigheid.',academy:'Minder ontwikkelkansen voor de jeugd.',commerce:'Minder verkoopmogelijkheden bij thuisduels.'})[k]+'</p>')+
   action('sell:'+k,'Verkopen en terug naar niveau 1','danger')+action('view:'+k,'Annuleren');
}
function policy(w,t,owner){
 const g=t.site37;
 return '<p>Voor alle voorzieningen samen. De club regelt het dagelijkse onderhoud automatisch.</p>'+
  G.policies.map((title,i)=>{
   const m=i-1,active=m===g.mode;
   const body='<span>'+title+'<small>'+['Snellere slijtage','Normale slijtage','Langzamere slijtage'][i]+'</small></span><b>'+cash(G.policyCost(t,m))+'/jr</b>';
   return !owner||active||g.policyYear===w.year?'<section class="option37 '+(active?'active37':'')+'">'+body+'</section>':action('choose:'+m,body,'option37');
  }).join('')+'<small>'+(owner?'Eén wijziging per seizoen. Het beleid blijft gelden tot je het wijzigt.':'Het bestuur bepaalt het budget.')+'</small>';
}
async function handle(w,t,cmd,button,persist){
 const [op,k,type,arg]=cmd.split(':').slice(1),d=document.querySelector('#sheet');
 if(!t||w.custom||!t.site37)return;
 const owner=modWorldFinance.human9(w,t),manager=t.id===w.club&&!w.unemployed20&&!w.finished&&!owner;
 const open=(title,body)=>modUiShared.modal(title,'<div class="project37">'+body+'</div>');
 if(op==='log')return open('Geschiedenis',history(t));
 if(op==='policy')return open('Onderhoud',policy(w,t,owner));
 if(Object.hasOwn(buildings,k)&&op==='view')return open(buildings[k],detail(w,t,k));
 if(!d.open||!button||!d.contains(button))return;
 if(owner&&op==='choose')return open('Onderhoud bevestigen',line(G.policies[+k+1],cash(G.policyCost(t,+k))+'/jaar')+
  '<p>De nieuwe jaarlast geldt naar rato vanaf vandaag.</p>'+action('set:'+k,'Beleid bevestigen','primary')+action('policy','Terug'));
 if(owner&&op==='set'){
  const ok=G.setPolicy(w,t,+k);
  return persist(ok?'Onderhoud aangepast':'Geen wijziging mogelijk');
 }
 if(!Object.hasOwn(buildings,k))return;
 if(op==='quote'){
  const p=buildingProposal(w,t,k,type);
  if(p)open(buildings[k],proposal(w,t,p));
  return;
 }
 if(manager&&(op==='ask'||op==='accept')){
  const result=modWorldDeals.askChair21(w,k,'',op==='accept',false,{type,argument:arg});
  await persist();
  return open(t.board20.name,'<h3>'+esc(result.answer||'Overleg')+'</h3><p>'+esc(result.text||result.error)+'</p>'+
   (result.answer==='Tegenvoorstel'?action('accept:'+k,'Voorstel en voorwaarde accepteren','primary'):'')+action('view:'+k,'Terug naar '+buildings[k]));
 }
 if(!owner)return;
 if(op==='sale')return open('Noodverkoop',saleProposal11(w,t,k));
 if(op==='sell')return persist(G.emergencySale(w,t,k)?'Noodverkoop verwerkt':'Verkoop niet mogelijk');
 if(op==='build')return persist(G.buildFacility(w,t,k,type)?'De bouw is begonnen':'Controleer de beschikbare middelen');
 if(op==='stop'&&G.job(t,k)){
  const b=G.job(t,k),q=G.progress(w,b);
  return open('Bouw stopzetten',line('Terug uit depot',cash(q.refund))+line('Definitieve kosten',cash(b.cost-q.refund))+
   '<p>Uitgevoerd werk en 7,5% annuleringskosten vervallen. Het niveau en de capaciteit blijven gelijk.</p>'+
   action('cancel:'+k,'Project definitief stoppen','danger')+action('view:'+k,'Terug'));
 }
 if(op==='cancel')return persist(G.cancel(w,t,k)?'Project gestopt':'Annuleren niet meer mogelijk');
}
return {supportCard,supportSheet,label35,ground,handle};
})();
