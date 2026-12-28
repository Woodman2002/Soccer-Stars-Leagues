// ui/ground.js
const modUiGround=(()=>{
const {projectBudget,standReview}=modWorldInvestment;
const {buildings,buildingProposal}=modWorldFacilities;
const {cash}=modUiShared;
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
   (q.reason?'<small>'+esc(q.reason)+'</small>':'<small>Verwacht saldo aan het eind van het seizoen '+cash(budget.closing-q.change)+'</small>'+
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
 stand:'Comfort verbetert de zitplaatsen, verlichting en toegang. Voor meer plaatsen bouw je een vak of tribune bij.',
 training:'Betere velden helpen spelers meer uit trainingen te halen en tussen wedstrijden te herstellen.',
 academy:'De jeugdstaf kan talenten beter begeleiden. Wie doorbreekt hangt ook af van aanleg en speeltijd.',
 medical:'Betere behandeling en revalidatie helpen je medische staf bij herstel en het voorkomen van terugval.',
 scouting:'Scouts werken sneller en kunnen spelers nauwkeuriger inschatten. Er blijft onzekerheid.',
 commerce:'De winkel, horeca en zakelijke ruimtes verdienen aan bezoek en sponsorinteresse. Ook bij lege tribunes betaal je de jaarlast.'
};
const fmt=n=>n.toLocaleString('nl-NL');
const date=day=>new Date(day*86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const signed=x=>!x?cash(0):(x<0?'−':'+')+cash(Math.abs(x));
// Keep construction quotes exact. Annual returns are estimates and fit
// next to the construction period even on a narrow phone.
const approx=x=>signed(Number(x.toPrecision(3)));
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
  '<small>Gereed '+date(b.finish)+'</small></span>'+(compact?'':line('Start',date(b.start))+line('Projectsom',cash(b.cost))+line('Betaald',cash(q.paid))+line('Resterend in depot',cash(q.left)));
}
function running(t,k){
 const o=talent29.overhead(t);
 return G.expense(t,k)+({academy:o.teaching,medical:o.medical,scouting:o.network,stand:Math.round(G.seats(t)*.0007)}[k]||0);
}
function ground(w,t=w.teams[w.club]){
 if(!t||w.custom)return '';
 const g=t.site37,owner=modWorldFinance.human9(w,t),r=standReview(w,t);
 const annual=Object.keys(buildings).reduce((sum,k)=>sum+running(t,k),0);
 const jobs=G.jobs(t).length;
 const advice=owner&&G.recoveryPlan44(w,t);
 const items=Object.entries(buildings).map(([k,label])=>{
  const n=G.level(t,k),b=G.job(t,k),staff=['medical','academy'].includes(k);
  const title=k==='stand'?esc(I.name(t)):label;
  const info=k==='stand'?'<small>'+fmt(G.seats(t))+' plaatsen'+(r.fill==null?'':' · '+r.fill+'% bezet')+'</small>'+
   (g.right42?'<small>Bouwrechten '+(b?.right42?'in depot ':'')+cash(g.right42)+'</small>':''):'';
  return '<div class="unit37 '+k+'">'+action('view:'+k,
   '<span class="title37">'+icon(k)+'<strong>'+title+'</strong><b>'+(n?n+'/10':'—')+'</b></span>'+info+
   (n?bar(t,k)+'<small>'+cash(running(t,k))+' per jaar</small>':'<small>Nog niet aanwezig</small>')+
   (b?work(w,b,true):'')+'<span class="arrow37">›</span>','open37')+
   (n&&staff?btn('support35:'+k,label35(k)+' · '+modes35[G.support(t,k)+1]+' ›','staff37'):'')+'</div>';
 }).join('');
 const last=g?.history?.at(-1);
 return '<div class="sites37"><div class="overview37"><div><small>'+(owner?'Eigenaar':'Bestuur')+' · clubkas</small><strong>'+cash(t.cash)+'</strong></div>'+
  action('policy','Onderhoud <b>'+G.policies[(g?.mode||0)+1]+' ›</b>','policy37')+'</div>'+
  '<div class="summary37"><span>Jaarlast <b>'+cash(annual)+'</b></span><span>'+(jobs?jobs+(jobs===1?' project':' projecten')+' in uitvoering':owner?'Zelf investeren':'Bestuur beslist')+'</span></div>'+
  (advice?'<p class="hint37"><b>Achterstallig loon · '+cash(advice.arrears)+'</b><br>'+
   (advice.choice.length?'Advies van de staf. Bekijk de verkoop van '+advice.choice.map(k=>esc(buildings[k])).join(' en ')+
    ' voor '+cash(advice.proceeds)+'. Je beslist zelf.':esc(advice.reason))+'</p>':'')+
  '<div class="grid37">'+items+'</div>'+
  (last?action('log','Geschiedenis van de clubvoorzieningen ›','link37'):'')+
  '<p class="hint37">Niveau bepaalt de mogelijkheden. Zolang de staat goed is, kan renovatie wachten. '+(owner?'Kies een voorziening om te investeren.':'Je kunt een investering aan het bestuur voorleggen.')+'</p></div>';
}
function history(t){
 const g=t.site37;
 let moved=false;
 return line('Afgerond bouw- en herstelwerk',cash(g.spent||0))+(g.history||[]).map(([day,k,type,n,cost,count,old])=>{
  const partial=k==='stand'&&type==='sale'&&count>3000;
  const label=partial?'Tribune verkleind':type==='sale'?'Noodverkoop':type==='cancel'?'Geannuleerd':type==='service'?'Afkoop stadionservice':G.works[type];
  const move=k==='stand'&&type==='sale'&&!partial;
  const place=move&&!moved?esc(I.originalName(t))+' → '+esc(I.name(t)):'';
  moved||=move;
  return '<section><small>'+date(day)+' · '+buildings[k]+'</small>'+line(label,(type==='sale'?'+':'')+cash(cost))+
   '<small>Niveau '+n+(old?' · '+fmt(old)+' → '+fmt(count)+' plaatsen':'')+'</small>'+(place?'<small>'+place+'</small>':'')+'</section>';
 }).reverse().join('')+'<p>Grote wijzigingen sinds de invoering van het overzicht. Kleine reparaties tellen alleen mee in het totaal.</p>';
}
function serviceChoice44(w,t,confirm=false){
 const p=G.serviceTerms44(w,t);
 if(!p)return '';
 const owner=modWorldFinance.human9(w,t);
 return line('Afkoop stadionservice',cash(p.fee))+line('Lagere jaarlast',cash(p.saving))+
  line('Besparing dit seizoen',cash(p.remaining))+line('Netto dit seizoen',signed(p.remaining-p.fee))+
  '<small>De exploitant ontvangt direct één volledig jaar servicekosten. Eerder opgebouwde kosten en onderhoud blijven verschuldigd.'+
  (p.rent?' De huur van het sportpark blijft '+cash(p.rent)+' per jaar. De bouwrechten blijven bij de exploitant.':'')+'</small>'+
  (p.reason?'<p>'+esc(p.reason)+'</p>':owner?(confirm?action('payservice:stand','Betaal '+cash(p.fee)+' en beëindig service','primary'):
   action('service:stand','Afkoop bekijken')):'');
}
function stadium(w,t){
 const {s,full,fill,mean}=standReview(w,t),g=t.site37;
 const v=modWorldFinance.settlement(w,t),venue=modWorldFinance.round9(v.venue42-v.fieldNet44);
 const active=s.year===w.year,voice=G.comfortReview(t);
 const feedback=voice.pressure>0?'Supporters vragen om meer comfort.':voice.mood>0?'Supporters waarderen het comfort.':'Het comfort voldoet aan de verwachtingen.';
 return '<div class="price37"><strong>'+esc(I.name(t))+'</strong><b>'+fmt(G.seats(t))+' plaatsen</b></div>'+
  (g.right42?line('Bouwrechten sportpark',cash(g.right42))+
   (G.job(t,'stand')?.right42?'<small>Dit bedrag zit in het bouwdepot. Bij oplevering krijgt de club de bouwrechten terug.</small>':
    '<small>Spelen, onderhoud en renovatie kunnen doorgaan. De getoonde prijzen voor uitbreiden en comfort verbeteren zijn inclusief de eenmalige terugkoop van de bouwrechten.</small>'):'')+
  (g.rent42?line('Gebruik en service per jaar',cash(g.rent42))+
   '<small>Bij terugkoop stopt de huur van het sportpark. '+
   (g.rent42>modWorldFinance.round9(.055*g.right42)?'De serviceafspraak blijft gelden.':'De stadionservice is afgekocht.')+'</small>':'')+
  (g.service42?line('Servicecontract per jaar',cash(g.service42))+
   '<small>Onderhoud en toezicht op het nieuwe terrein tellen mee voor dit bedrag. Alleen het resterende deel staat extra bij onderhoud.</small>':'')+
  serviceChoice44(w,t)+(venue?line('Zaalhuur dit seizoen',cash(venue))+
   '<small>De vaste inkomsten bevatten de verhuur van ruimtes buiten wedstrijden. '+(g.rent42?'De oude verhuur telt tot de verhuizing mee. ':'')+'Bij de seizoensstart wordt het contract opnieuw bepaald.</small>':'')+
  (G.available(t)!==G.seats(t)?line('Tijdens de bouw',fmt(G.available(t))):'')+
  line('Gemiddeld bezoek',s.count?fmt(mean)+' · '+fill+'%':'Nog geen duels')+
  (s.count?line('Uitverkocht',full+' van '+s.count):'')+
  (voice.known?'<small class="voice37'+(voice.pressure?' concern37':'')+'">'+feedback+'</small>':'')+
  fold('Kaarten en publiek','<p>Na enkele thuisduels telt comfort mee voor de tevredenheid. Bij hogere prijzen en drukte verwachten fans meer.</p>'+(s.count?line('Gemiste verkoop',fmt(Math.round((s.missed||0)/s.count))+' per duel'):'')+line('Los / seizoen',cash(s.ticket/1000)+' / '+cash(s.pass/1000))+
   line(active?'Seizoenkaarten':'Verwachte verkoop',fmt(s.members))+
   line('Kaartinkomsten',cash(active?s.money-(s.refund||0)+s.loose:0))+
   line('Bezoekersrecord',g.record?fmt(g.record):'—')+
   '<p>Seizoenkaarten gelden voor de competitie. Lege gereserveerde stoelen blijven vrij. Prijzen en verkoop staan bij Geld of Organisatie.</p>'+
   '<small>'+(g.source==='spel'?'Capaciteit in deze carrière.':g.source==='lijst'?'Startcapaciteit afgerond op 500 plaatsen.':'Geschatte startcapaciteit, afgerond op 500 plaatsen.')+'</small>');
}
function detail(w,t,k){
 const n=G.level(t,k),b=G.job(t,k),owner=modWorldFinance.human9(w,t),a=t.site37[k];
 const s=t.commerce9;
 const price=owner&&G.saleTerms11(w,t,k);
 const extensions=k==='stand'?Object.keys(G.expansions(t)):[];
 const full=k==='stand'&&!extensions.length;
 const description=full?'De maximale capaciteit van '+fmt(G.maxSeats)+' plaatsen is bereikt.':impact[k];
 const show=type=>{
  const p=buildingProposal(w,t,k,type);
  if(!p||type==='upgrade'&&n===10)return '';
  const upgrade=type==='upgrade',repair=!upgrade&&!p.add;
  const label=p.add?'+'+fmt(p.add)+' plaatsen':upgrade?(n?(k==='stand'?'Comfort naar ':'Naar niveau ')+p.target:'Bouwen'):G.works[type];
  const q=repair?null:G.estimate(w,t,p);
  const hint=repair?'Naar '+Math.round(p.goal)+'%':q.net==null?signed(p.annualChange)+'/jr kosten':
   '<em class="'+(q.net<0?'minus37':'plus37')+'">'+approx(q.net)+'/jr netto</em>';
  return action('quote:'+k+':'+type,'<span>'+label+'<small>'+hint+'</small></span><span><b>'+cash(p.cost)+' ›</b><small>'+p.days+' dagen</small></span>','option37');
 };
 const instructions=n?'<div class="quality37">'+icon(k)+'<b>'+(k==='stand'?'Comfort ':'Niveau ')+n+' / 10</b>'+bar(t,k)+'</div>':'<b>Nog niet aanwezig</b>';
 const costs=n?fold('Jaarlast en onderhoud',line('Onderhoud',cash(G.expense(t,k)))+
  line('Exploitatie en staf',cash(running(t,k)-G.expense(t,k)))+line('Grote renovatie',a.last?date(a.last):'Niet geregistreerd')+
  '<p>Automatisch onderhoud vertraagt slijtage. Reparaties en renovaties veranderen het niveau niet.</p>'):'';
 const extra=k==='commerce'&&s?.year===w.year?line('Winkelmarge',cash(s.shop-s.cost))+line('Horeca en hospitality',cash(s.hospitality||0)):'';
 const invest=n<10||extensions.length>0;
 return instructions+(k==='stand'?stadium(w,t):'')+'<p>'+description+'</p>'+extra+costs+
  (b?work(w,b,false)+(owner&&G.progress(w,b).refund?action('stop:'+k,'Annulering bekijken'):''):
   (w.finished?'':t.parallel37?'<p>Er lopen al twee projecten.</p>':(invest?'<h3>'+(owner?'Investeren':'Bestuur verzoeken')+'</h3>':'')+
    (invest&&(k==='stand'||k==='commerce')?'<small>'+(t.site37.markets?.some(r=>r[0]>=w.year-2)?'Raming na opening bij gelijke prijzen.':'Eerste raming, nog geen thuisduels gemeten.')+'</small>':'')+
    show('upgrade')+extensions.map(show).join('')+
    (n&&a.state<=99?fold('Herstellen en renoveren',(a.state>=82?'<p>Alles werkt goed. Herstel kan wachten.</p>':'')+['repair','part','renew'].map(show).join('')):''))+
    (price?action('sale:'+k,k==='stand'?'Noodverkoop hele stadion bekijken':'Noodverkoop bekijken','danger'):'')+
    (owner&&k==='stand'&&!price&&s?.year===w.year&&!s.closed&&s.remaining&&s.members>3000?
     '<small>De verkochte seizoenkaarten passen niet op het sportpark. Noodverkoop van het stadion is nu uitgesloten.</small>':''));
}
function returns(t,p,b){
 const k=p.kind,renew=p.type!=='upgrade'&&!p.add;
 if(b.net==null){
  const restoration=G.state(t,k)>=82?'De voorziening werkt nu al op volle sterkte. Herstel kan wachten.':
   p.goal>=82?'Na herstel werkt de voorziening weer op volle sterkte.':'Dit herstelt een deel van de achterstand. De voorziening blijft minder goed werken.';
  return line('Jaarlast na oplevering',cash(running(t,k)+b.annual))+
   '<p>'+(renew?restoration:impact[k])+'</p>';
 }
 const sample=!b.sample?'Eerste raming op basis van de lokale vraag.':b.sample===1?'Voorlopige raming uit één thuisduel.':'Raming uit '+b.sample+' thuisduels in de competitie.';
 const visitors=!p.add?'':b.extraFans>0?'Circa '+fmt(b.extraFans)+' extra bezoekers per duel. ':'De huidige capaciteit lijkt voldoende. ';
 const payback=b.years?(b.years>50?'Terugverdientijd langer dan 50 jaar.':'Terugverdientijd circa '+b.years+' jaar na opening.'):'Bij deze vraag verdien je de bouwsom niet terug.';
 return '<div class="yield37 '+(b.net<0?'minus37':'plus37')+'"><div>Geschat netto per jaar <strong>'+approx(b.net)+'</strong></div>'+
  '<small>'+visitors+payback+'</small></div>'+
  fold('Hoe is dit berekend?',
   '<p>'+sample+' Zelfde prijzen en divisie, zonder bekers. De bedragen zijn verschillen per jaar.</p>'+
   line('Losse en seizoenkaarten',signed(b.tickets))+line('Winkel en horeca',signed(b.trade))+
   (b.venue42?line('Zaalhuur bij nieuw contract',signed(b.venue42)):'')+
   line('Sponsor bij verlenging',signed(b.sponsor))+line('Wedstrijdorganisatie',signed(-b.events))+
   line('Vaste lasten',signed(-b.annual))+line('Netto per jaar',signed(b.net))+
   line('Bij 15% minder vraag',signed(b.downside))+
   (b.lost?line('Gemist tijdens de bouw',signed(-b.lost)):'')+
   '<small>De terugverdientijd houdt rekening met de bouwsom en gemiste inkomsten tijdens de bouw. Bezoek en contracten kunnen veranderen.</small>');
}
function proposal(w,t,p){
 const k=p.kind,b=projectBudget(w,t,p),owner=modWorldFinance.human9(w,t);
 const comfort=k==='stand'&&p.type==='upgrade',concern=comfort&&G.comfortReview(t).pressure>0;
 const difference=p.add?line('Plaatsen',fmt(G.seats(t))+' → '+fmt(G.seats(t)+p.add))+line('Comfort',p.level+' / 10 · gelijk'):
  comfort?line('Comfort',p.level+' → '+p.target)+line('Plaatsen',fmt(G.seats(t))+' · gelijk'):
  line('Niveau',p.level===p.target?p.level+' / 10':p.level+' → '+p.target);
 const suffix=k+':'+p.type;
 const motives=b.net!=null?['return',p.add?'Geef meer supporters een plek':'Kijk naar de opbrengst op termijn']:k==='academy'?['youth','Meer spelers uit eigen jeugd']:['squad','Dit helpt de selectie'];
 const argument=concern?['fans','Luister naar de klachten over comfort']:G.state(t,k)<82&&!p.add?['state','Pak het achterstallige onderhoud aan']:motives[0]==='squad'?['youth','Geef jonge spelers betere begeleiding']:['squad','Dit past bij onze sportieve ambities'];
 const last=p.add&&G.seats(t)+p.add===G.maxSeats;
 const title=last?'Laatste uitbreiding':comfort?'Stadioncomfort verbeteren':G.works[p.type];
 return '<div class="price37"><strong>'+title+'</strong><b>'+cash(p.cost)+'</b></div>'+difference+
  (p.fieldLoss44?line('Vervallen veldhuur dit seizoen',signed(-p.fieldLoss44))+'<small>De gemeente verliest de gereserveerde tijd. Annuleren brengt de uren niet terug.</small>':'')+
  (p.right42?line('Bouwwerk',cash(p.cost-p.right42))+line('Bouwrechten inbegrepen',cash(p.right42))+
   '<small>De bouwrechten gaan mee in het depot. Bij oplevering zijn ze weer van de club. Bij annulering krijgt de club het bedrag voor de rechten volledig terug.</small>':'')+
  line('Staat bij oplevering',(p.level?Math.round(G.state(t,k))+'% → ':'')+(p.type==='renew'||!p.level?'':'ca. ')+Math.round(p.goal)+'%')+
  line('Bouwtijd',p.days+' dagen · '+date(G.stamp(w)+p.days))+line('Verandering jaarlast',signed(b.annual))+
  (p.blocked?'<small>Tijdelijk maximaal '+fmt(p.blocked)+' plaatsen dicht. Seizoenkaarten houden voorrang.</small>':'')+
  (concern?'<small class="voice37 concern37">Beter comfort kan de onvrede onder supporters verminderen.</small>':'')+
  returns(t,p,b)+
  (p.reason?'<p>'+esc(p.reason)+'</p>':owner?line('Kas na reservering',cash(t.cash-p.cost))+line('Verwacht saldo aan het eind van het seizoen',cash(b.after))+
   '<small>Het hele bedrag gaat nu in depot.'+(b.after<0?' Let op, het verwachte saldo aan het eind van het seizoen wordt negatief.':'')+'</small>'+
   action('build:'+suffix,'Bevestig voor '+cash(p.cost),'primary'):
   '<p>Wat leg je het bestuur voor?</p>'+action('ask:'+suffix+':'+motives[0],motives[1],'primary')+
   action('ask:'+suffix+':'+argument[0],argument[1]))+
  action('view:'+k,'‹ Terug naar '+buildings[k]);
}
function saleProposal11(w,t,k){
 const p=G.saleTerms11(w,t,k);
 const cancel=action('view:'+k,'Annuleren');
 if(!p)return '<p>Deze noodverkoop is niet meer mogelijk.</p>'+cancel;
 const amount=(label,value)=>line(label,'<span style="white-space:nowrap">'+value+'</span>');
 const settlement=(p.fieldLoss44?amount('Vervallen veldhuur dit seizoen',signed(-p.fieldLoss44)):'')+amount('Direct naar lonen',cash(p.paid))+amount('Resterende clubkas',cash(p.closing))+amount('Openstaand loon',cash(p.remaining));
 if(k==='stand'){
  const seats=Math.min(3000,G.seats(t));
  const support=p.support42;
  const forecast=modWorldFinance.stadiumForecast(w,t,{seats,stand:1,commerce:G.effective(t,'commerce'),moved:true,support42:support});
  const missed=Math.round(support.missed),loss=fmt(support.loss);
  // Rent is already in maintenance, room bookings in the revenue forecast.
  const net=modWorldFinance.round9(forecast.income+p.saving+p.operations42);
  return '<div class="price37"><strong>Opbrengst hele stadion</strong><b>'+cash(p.sale)+'</b></div>'+
   '<small class="voice37 concern37">Je raakt '+esc(I.name(t))+' definitief kwijt en verhuist naar een sportpark op niveau 1. '+(forecast.venue42<0?'De zaalhuur daalt. ':'')+
    'Je betaalt huur en houdt de serviceverplichtingen. Terugbouwen kost tijd en meer geld dan deze verkoop oplevert.</small>'+
   line('Plaatsen',fmt(G.seats(t))+' → '+fmt(seats))+
   (missed||support.loss?'<small>'+(missed?'Bij een gemiddeld thuisduel '+(missed===1?'past één vaste bezoeker':'passen naar schatting '+fmt(missed)+' vaste bezoekers')+' er niet meer bij. ':'')+
    (support.loss?'De steun kan met '+loss+(support.loss===1?' punt':' punten')+' dalen. ':'')+
    'Onvrede kan de vraag naar kaarten en fanartikelen verlagen.</small>':'')+
   amount('Boekverlies',cash(t.site37.stand.book-p.sale))+
   amount('Netto verschil per jaar · raming',signed(net))+
   amount('Verschil zaalhuur per jaar',signed(forecast.venue42))+amount('Gebruik en service per jaar',cash(p.rent42))+
   (p.exit44?amount('Vrijwillige afkoopsom service',cash(p.exit44))+
   '<small>De exploitant aanvaardt beëindiging tegen één jaar servicekosten. Dit staat los van de huur en terugkoop van bouwrechten. De afkoopsom is niet in de raming verwerkt.</small>':
   '<small>Het bestaande servicecontract loopt door. De exploitant heeft geen afkooprecht aangeboden.</small>')+
   fold('Wat telt mee in het netto verschil?',
    '<p>Een volledig jaar bij gelijke prijzen en divisie. Verkoopopbrengst en boekverlies zijn eenmalig. Dit seizoen telt de oude zaalhuur mee tot de verhuizing.</p>'+
    amount('Kaarten',signed(forecast.tickets))+amount('Winkel en horeca',signed(forecast.trade))+
    amount('Sponsor bij verlenging',signed(forecast.sponsor))+amount('Effect wedstrijdkosten',signed(-forecast.events))+
    amount('Zaalhuur',signed(forecast.venue42))+amount('Onderhoud en huur',signed(p.saving))+
    amount('Exploitatie plaatsen',signed(p.operations42))+
    '<small>De zaalhuur telt bij de inkomsten mee. De huur van het sportpark en de servicekosten van het oude stadion zitten al in het onderhoud.</small>')+
   '<div class="yield37 minus37"><div>Bouwrechten sportpark <strong>'+cash(p.sale)+'</strong></div>'+
   '<small>De koper krijgt de bouwrechten. Bij de eerste uitbreiding of comfortverbetering koop je ze eenmalig terug voor de verkoopprijs. Bij oplevering stopt de huur. Het servicecontract loopt door. Onderhoud en toezicht op de nieuwe locatie tellen dan mee voor dat contract.</small></div>'+
   settlement+
   action('sell:stand','Hele stadion verkopen voor '+cash(p.sale),'danger')+cancel;
 }
 return '<h3>Definitief terug naar niveau 1</h3>'+line('Opbrengst',cash(p.sale))+settlement+line('Minder onderhoud per jaar',cash(p.saving))+
  '<p>Niveau '+p.level+' vervalt direct. De basisvoorziening heeft 88% technische staat. Andere projecten lopen door.</p>'+
  '<p>'+({training:'Minder begeleiding bij trainingen.',medical:'Minder mogelijkheden voor herstel.',scouting:'Minder bereik en nauwkeurigheid.',academy:'Minder ontwikkelkansen voor de jeugd.',commerce:'Minder verkoopmogelijkheden bij thuisduels.'})[k]+'</p>'+
  action('sell:'+k,'Verkopen en terug naar niveau 1','danger')+cancel;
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
 if(op==='service'&&k==='stand')return open('Stadionservice afkopen',serviceChoice44(w,t,true)+action('view:stand','Annuleren'));
 if(op==='payservice'&&k==='stand')return persist(G.endService44(w,t)?'Stadionservice afgekocht':'Afkoop niet meer mogelijk');
 if(op==='sale')return open('Noodverkoop',saleProposal11(w,t,k));
 if(op==='sell')return persist(G.emergencySale(w,t,k)?'Noodverkoop verwerkt':'Verkoop niet mogelijk');
 if(op==='build'){
  const p=buildingProposal(w,t,k,type);
  if(p&&!p.reason){
   const b=projectBudget(w,t,p);
   const exposure=t.cash-p.cost-(t.commerce9?.deferred||0)-modWorldDeals.due20(w,t);
   if(Math.min(b.after,exposure)<0&&!window.confirm('Risico op een tekort. Verwacht saldo aan het eind van het seizoen '+cash(b.after)+
    '. Na aftrek van kaartverplichtingen en termijnen blijft '+cash(exposure)+' beschikbaar. Toch bouwen?'))return;
  }
  return persist(G.buildFacility(w,t,k,type)?'De bouw is begonnen':'Controleer de beschikbare middelen');
 }
 if(op==='stop'&&G.job(t,k)){
  const b=G.job(t,k),q=G.progress(w,b);
  return open('Bouw stopzetten',line('Terug uit depot',cash(q.refund))+
   (b.right42?line('Waarvan bouwrechten',cash(b.right42))+
    '<small>Het bedrag voor de bouwrechten komt volledig vrij. Bij een volgende uitbreiding of comfortverbetering moet de club ze alsnog terugkopen.</small>':'')+
   line('Definitieve kosten',cash(b.cost-q.refund))+
   '<p>De club betaalt het uitgevoerde werk en 7,5% van de bouwsom aan annuleringskosten. Het niveau en de capaciteit blijven gelijk.</p>'+
   action('cancel:'+k,'Project definitief stoppen','danger')+action('view:'+k,'Terug'));
 }
 if(op==='cancel')return persist(G.cancel(w,t,k)?'Project gestopt':'Annuleren niet meer mogelijk');
}
return {supportCard,supportSheet,label35,ground,handle};
})();
