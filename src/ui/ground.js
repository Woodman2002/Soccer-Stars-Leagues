// ui/ground.js
const modUiGround=(()=>{
const {projectBudget,standReview}=modWorldInvestment;
const {capacity,buildings,buildingProposal}=modWorldFacilities;
const {cash}=modWorldMarket;
const {btn,esc}=modUiShared;
const {dateLabel}=modWorldCareer;
function effect(kind,level){
 if(level===0)return {academy:'Geen eigen jeugdinstroom',commerce:'Geen clubwinkel of artikelverkoop',scouting:'Externe scouting, minder bereik en hogere opdrachtkosten'}[kind]||'Nog niet beschikbaar';
 const n=level-1;
 if(!n&&kind!=='stand')return {medical:'Basiszorg, begeleiding en revalidatie',training:'Reguliere trainingen en herstel',academy:'Lokale jeugdinstroom',scouting:'Een eigen netwerk en persoonlijke rapporten',commerce:'Clubwinkel en artikelverkoop'}[kind];
 return {stand:capacity[n].toLocaleString('nl-NL')+' plaatsen',medical:'Meer begeleiding bij herstel en rentree · kleinere kans op blessures en terugval',training:'Betere trainingsomstandigheden en begeleiding bij herstel',academy:'Meer mogelijkheden om jeugd te begeleiden en op te leiden',scouting:'Groter bereik, sneller onderzoek en nauwkeurigere inschattingen',commerce:'+'+(n*1.2).toLocaleString('nl-NL',{maximumFractionDigits:1})+'% vaste inkomsten'}[kind];
}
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
 const budget=modWorldFinance.budgetForecast(w,t),build=t.construction?.kind===k;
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
 return '<p>'+description+'</p><small>Eén wijziging per seizoen. Je keuze loopt door. Betaling naar rato bij de jaarafrekening.'+(build?' Bedragen inclusief de lopende uitbreiding.':'')+'</small>'+rows+btn('close','Sluiten');
}
function ground(w){
 const t=w.teams[w.club],build=t.construction;
 const g=standReview(w,t),pct=g?Math.round(g.total/g.seats*100):0;
 const record=g?'<div class="occupancy"><strong>'+pct+'% bezet</strong><small>'+g.soldOut+' van '+g.matches+' thuisduels uitverkocht</small><meter min="0" max="100" value="'+pct+'"></meter></div>':'';
 return '<div class="ground">'+(build?'<p class="works">'+buildings[build.kind]+' in aanbouw · gereed '+dateLabel(w,build.due)+'</p>':'')+
 '<div class="market-summary"><b>'+cash(t.cash)+'</b><small>Onderhoud '+cash(t.facilities?.maintenance||0)+'/jaar</small></div>'+
 Object.entries(buildings).map(([k,label])=>{
  const p=buildingProposal(w,t,k);
  const estimate=p.reason&&p.cost&&!w.finished?'<small>Volgende niveau · '+cash(p.cost)+' · +'+cash(p.maintenance+p.staff29)+'/jaar'+(p.reason==='Te weinig kasreserve'?'<br>Benodigde kas '+cash(Math.ceil(p.cost*1.6)):'')+'</small>':'';
  const uses=k==='stand'?record+(g?.sample?'<small>Met een extra ring hadden de '+g.sample+' duels bij deze capaciteit naar schatting '+cash(g.extra)+' extra opgeleverd bij het huidige prestige.</small>':''):'';
  return '<article><div><b>'+label+'</b><span>'+p.level+' / 10</span></div><div class="level-track" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i<p.level?'built':'')+'"></i>').join('')+'</div><small>'+effect(k,p.level)+'</small>'+uses+supportCard(w,t,k,true)+estimate+
  '<div>'+(p.reason?'<small>'+esc(p.reason)+'</small>':btn('buildquote:'+k,'Uitbreiden · '+cash(p.cost),'tiny'))+(modWorldFacilities.saleTerms11(w,t,k,p)?btn('salequote:'+k,'Noodverkoop','tiny danger'):'')+'</div></article>';
 }).join('')+'</div>';
}
function proposal(w,k,p){
 const b=projectBudget(w,w.teams[w.club],k,p);
 const change=b?'<div class="project-budget"><small>Verwachte eindkas zonder bouw</small><b>'+cash(b.before)+'</b><small>Met bouw, onderhoud en exploitatie</small><b>'+cash(b.after)+'</b></div>'+(b.more?'<p>De hogere vaste inkomsten van '+cash(b.more)+' zijn meegerekend.</p>':'')+(b.after<0?'<p class="works">Let op, je begroting laat met dit project een tekort zien.</p>':'')+'<small>Bij dezelfde selectie. Toekomstige wedstrijdinkomsten zijn buiten de raming gehouden.</small>':'';
 return '<h3>'+effect(k,p.level)+' → '+effect(k,p.level+1)+'</h3><p>Oplevering op '+dateLabel(w,w.day+p.days)+' na '+p.days+' dagen. Jaarlijks extra onderhoud '+cash(p.maintenance)+'.'+(p.staff29?' Extra exploitatie per jaar '+cash(p.staff29)+'.':'')+'</p><p>De bouw kost '+cash(p.cost)+'. Na akkoord blijft '+cash(w.teams[w.club].cash-p.cost)+' in kas. Na oplevering kun je een nieuw project starten.</p>'+change+
 (k==='stand'?'<p>Meer plaatsen maken extra losse verkoop mogelijk. Bezetting en opbrengst hangen af van de prijzen en belangstelling.</p>':'')+btn('buildfacility:'+k,'Bouw bevestigen','primary');
}

function saleProposal11(w,t,k,action){
 const p=modWorldFacilities.saleTerms11(w,t,k);
 if(!p)return '';
 return '<p>'+esc(t.name)+' ontvangt <b>'+cash(p.sale)+'</b> voor de afbouw van '+buildings[k].toLowerCase()+'.</p>'+
  (p.paid?'<p>'+cash(p.paid)+' gaat direct naar openstaande lonen.</p>':'')+
  '<p>Clubkas na de verkoop <b>'+cash(p.closing)+'</b>.'+(p.remaining?' Nog te betalen loon <b>'+cash(p.remaining)+'</b>.':'')+'</p>'+
  '<p>Niveau '+p.level+' vervalt. Je bespaart '+cash(p.annual)+' onderhoud per jaar. Opnieuw uitbreiden kost geld en tijd.</p>'+
  btn(action,'Verkopen en terug naar niveau 1','danger')+btn('close','Annuleren');
}
return {supportCard,supportSheet,label35,effect,ground,proposal,saleProposal11};
})();
