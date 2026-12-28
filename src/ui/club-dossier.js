// ui/club-dossier.js
const modUiClubDossier=(()=>{
const {squadTable}=modUiDesk;
const {financesOf}=modUiAccounts;
const {archiveLines}=modWorldSeasonRecord;
const {styleName}=modWorldCoachMarket;
const {overall,quality}=modCorePlayers;
const {divName}=modWorldCompetitions;
const {cash}=modUiShared;
const {btn,esc,crest,modal,byId}=modUiShared;
const title=id=>byId[id]?.name||id;
function boardDecision11(w,id){
 const h=w.history.find(y=>y.clubs?.[id]?.policy11);
 if(!h)return '';
 const a=h.clubs[id].policy11;
 const gap=Math.max(0,a.after-a.capacity);
 const categories=[['Vóór selectieherziening',a.before],['Na selectieherziening',a.after],['Verwachte ruimte voor loon uit het seizoen',a.capacity],['Vrije kas',a.free],['Daarvan inzetbaar volgens bestuur',a.available]];
 const message=gap<=0?'De herziene loonsom paste binnen de raming.':gap>a.available?'Het verwachte tekort van '+cash(gap)+' was groter dan het bestuur uit de vrije kas wilde dekken. De club moet de lopende contracten blijven betalen.':'Voor de herziene loonsom was naar schatting '+cash(gap)+' extra nodig. Dat paste binnen de gekozen kasruimte.';
 return '<details class="risk11" open><summary>Na degradatie · seizoen '+h.year+'</summary><p>Risicobereidheid '+Math.round(100*a.risk)+'/100 · begroot op '+Math.round(100*a.room)+'% van de vrije kas voor extra loonlasten.</p>'+
 categories.map(([k,n])=>'<div class="row"><small class="grow">'+k+'</small><b>'+cash(n)+'</b></div>').join('')+
 '<p>'+message+'</p><small>Spelerslonen op jaarbasis, na contractclausules. De kasruimte is een beleidskeuze. Deze raming boekt geen geld af.</small></details>';
}
function clubDossier(w,team,tab,fixtureRow){
 const id=team.id,teamAct='clubpage:'+id+':';
 const profile=!w.custom&&w.globe20;
 const head=profile?modUiPrestige.head(w,team):'<div class="club-profile">'+crest(team,'club-emblem')+'<div>'+esc(team.country)+' · '+esc(divName(team.division))+'<br>Manager '+team.manager+' · basisrating '+(team.roster.length>=5?quality(team).toFixed(1).replace('.',','):'tekort van '+(5-team.roster.length))+'</div></div>';
 const names={...(profile?{identity:'Club',prestige:'Prestige',honours:'Erelijst'}:{}),squad:'Selectie',schedule:'Wedstrijden',staff:'Trainer',money:'Financiën',history:'Clubarchief',directie:'Bestuur'};
 const tabs=Object.entries(names).map(([k,label])=>btn(teamAct+k,label,k===tab?'sel':''));
 const nav=profile?'<div class="prTabs">'+tabs.slice(0,3).join('')+'</div>'+
  '<details class="prMore"'+(['identity','prestige','honours'].includes(tab)?'':' open')+'><summary>Meer clubgegevens</summary><div class="pills">'+tabs.slice(3).join('')+'</div></details>':
  '<div class="pills">'+tabs.join('')+'</div>';
 let html='';
 if(profile&&tab==='identity')html=modUiNews.followButton(w,id)+modUiPrestige.identity(w,team);
 else if(profile&&tab==='prestige')html=modUiPrestige.explanation(w,team);
 else if(profile&&tab==='honours')html=modUiPrestige.honours(w,team);
 else if(tab==='directie'&&team.board20){
   const b=team.board20;html='<h3>'+esc(b.name)+'</h3><p>'+esc(team.owner20)+' · '+esc(modWorldDeals.vision20(b))+'</p><p>Supportersvertrouwen '+Math.round(team.support20)+'/100</p>'+btn('boss20:'+id,'Profiel trainer');
   html+='<div class="board11"><h3>Koers van het bestuur</h3><div class="policy20">'+[['Risico','risk'],['Ambitie','ambition'],['Financieel inzicht','finance'],['Snel resultaat','immediate']].map(([label,key])=>'<div><small>'+label+'</small><b>'+Math.round(b[key]*100)+'/100</b><meter min="0" max="1" value="'+Number(b[key])+'"></meter></div>').join('')+'</div>'+boardDecision11(w,id)+"</div>";
  }else if(tab==='schedule'){
  const fixtures=w.fixtures.filter(f=>f.h===id||f.a===id).sort((a,b)=>a.day-b.day);
  const recent=fixtures.filter(f=>f.sc).reverse(),next=fixtures.filter(f=>!f.sc);
  for(const [label,list] of [['Komend programma',next],['Gespeelde wedstrijden',recent]]){
   html+='<h3>'+label+'</h3>'+list.slice(0,4).map(fixtureRow).join('')+(list.length>4?'<details><summary>Alle '+list.length+' duels</summary>'+list.slice(4).map(fixtureRow).join('')+'</details>':list.length?'':'<p>Geen wedstrijden.</p>');
  }
 }else if(tab==='money'){
  html=financesOf(w,team);
 }else if(tab==='staff'){
  const current=team.boss20||team.coachAppointment;
  html='<h3>'+esc(current?.name||'Huidige trainer')+'</h3><p>Trainerniveau '+team.manager+' · '+esc(styleName(team.style))+' spel</p><p>Clubvoorkeur · '+esc(styleName(team.clubStyle??team.style))+'</p>'+
   (team.boss20?btn('boss20:'+id,'Trainersprofiel','tiny')+btn('hall32::'+id,'Clubrecords','tiny'):'')+(team.coachingHistory||[]).map(h=>'<div class="row"><div class="grow"><b>Seizoen '+h.year+' · '+esc(h.name)+'</b><small>'+esc(h.reason)+' · '+esc(styleName(h.style))+' · aanstellingskosten '+cash(h.fee)+'</small></div></div>').join('');
 }else if(tab==='history'){
  const entries=[];
  for(const h of w.history){
   const lines=[];
   const staff=h.clubs?.[id]?.staff20;
   if(staff)lines.push(staff[0]+' · sportieve reputatie '+staff[1]+' · fans '+staff[2]+' · voorzitter '+staff[3]);
   for(const [country,champion] of Object.entries(h.champions||{}))if(champion===id)lines.push('Landskampioen '+country);
   for(const [trophy,winner] of Object.entries(h.winners||{}))if(winner===id)lines.push('Winnaar '+trophy);
   lines.push(...archiveLines(h,id));
   const plan=h.clubs?.[id]?.policy11;
   if(plan)lines.push('Risicobereidheid '+Math.round(100*plan.risk)+'/100 · loonsom vóór en na selectieherziening, na contractclausules. Verwachte ruimte voor loon uit het seizoen '+cash(plan.capacity)+'.');
   for(const f of h.shootouts||[])if(f.h===id||f.a===id)
    lines.push(title(f.h)+' '+f.sc.join('–')+' '+title(f.a)+' · '+f.pens.join('–')+' na strafschoppen');
   const hasGames=h.reports?.some(f=>f.h===id||f.a===id)||h.scores?.some(r=>r[0]===id||r[1]===id);
   if(lines.length||hasGames)entries.push('<details><summary>Seizoen '+h.year+'</summary>'+lines.map(s=>'<p>'+esc(s)+'</p>').join('')+(hasGames?btn('clubarchive:'+id+':'+h.year,'Wedstrijden bekijken','tiny'):'')+'</details>');
  }
  html=(w.globe20?btn('records26:'+id,'Spelerrecords en oud-spelers','a21-film'):'')+(entries.join('')||'<p>Er zijn nog geen historische uitslagen of prijzen vastgelegd voor deze club.</p>');
  const deals=(w.deals||[]).filter(d=>d.from===id||d.to===id).slice(0,8);
  if(deals.length)html+='<h3>Recente transfers</h3>'+deals.map(d=>'<div class="row"><div class="grow"><b>'+esc(d.name)+'</b><small>S'+d.year+' · '+(d.to===id?'van '+esc(title(d.from==='free'?'Vrije markt':d.from)):'naar '+esc(title(d.to)))+'</small></div>'+cash(d.fee)+'</div>').join('');
 }else{
  html=squadTable(w,team);
 }
 modal(team.name,head+nav+html);
 document.querySelector('#sheet .sheetbody').scrollTop=0;
}

return {clubDossier};
})();
