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
  return '<article><div><b>'+label+'</b><span>'+p.level+' / 10</span></div><div class="level-track" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i<p.level?'built':'')+'"></i>').join('')+'</div><small>'+effect(k,p.level)+'</small>'+uses+estimate+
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
return {effect,ground,proposal,saleProposal11};
})();
