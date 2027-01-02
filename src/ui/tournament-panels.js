// ui/tournament-panels.js
const modUiTournamentPanels=(()=>{
const {scoreRecord}=modWorldSeasonRecord;

const {btn,esc,crest,byId,options}=modUiShared;
const {dateLabel,fixtureName}=modWorldCareer;
const {table}=modWorldCompetitions;
const name=id=>byId[id]?.name||id;
function nationalCentre(w,country,page,fixtureRow,standingsHtml){
 const rows=Object.entries(w.elo).sort((a,b)=>b[1]-a[1]);
 const start=12*Math.min(Math.max(0,page),Math.floor((rows.length-1)/12));
 const focus=country||w.coach||rows[0][0];
 const rank=rows.findIndex(([id])=>id===focus)+1;
 const group=w.natGroups.findIndex(g=>g.includes(focus));
 const fixtures=w.fixtures.filter(f=>f.type==='intl'&&[f.h,f.a].includes(focus)).sort((a,b)=>a.day-b.day);
 const nav='<div class="actions">'+(start?btn('rankpage:'+((start/12)-1),'‹ Vorige','tiny'):'')+'<small>'+String(start+1)+'–'+Math.min(start+12,rows.length)+' van '+rows.length+'</small>'+(start+12<rows.length?btn('rankpage:'+((start/12)+1),'Volgende ›','tiny'):'')+'</div>';
 const selector='<label>Land volgen<select id="international-focus">'+options(rows.map(([id])=>[id,name(id)]).sort((a,b)=>a[1].localeCompare(b[1],'nl')),focus)+'</select></label>';
 const team='<div class="club-profile">'+crest(byId[focus],'club-emblem')+'<div><b>'+esc(name(focus))+'</b><small>Wereldranglijst · plaats '+rank+'</small></div></div>';
 const tournament=w.tournaments?.find(t=>group>=t.start&&group<t.start+t.count);
 const active=w.nationalCamp;
 const away=w.teams[w.club].roster.filter(p=>active?.members[p.id]);
 const travel=away.length?'<div class="plan14"><small>Op interlandreis · uiterlijk t/m '+dateLabel(w,active.end)+'</small>'+away.map(p=>'<b>'+esc(p.name)+' · '+esc(name('n'+p.nat))+'</b>').join('')+'</div>':'';
 const menu=(w.tournaments||[]).map(t=>{
  const games=w.fixtures.filter(f=>f.type==='intl'&&f.code===t.title&&f.ko);
  const title=w.winners[t.title];
  const teams=w.natGroups.slice(t.start,t.start+t.count).flat();
  return '<details><summary>'+esc(t.title)+(title?' · '+esc(name(title)):'')+'</summary><p>'+teams.length+' landen · '+t.count+' groepen · '+t.places+' plaatsen in de eindronde</p>'+
    (t.title.startsWith('Nations League')?'<p>De drie beste en drie laatste landen wisselen na de groepsfase waar mogelijk van divisie.</p>':'')+
    '<div class="tabs">'+teams.map(id=>btn('focusnation:'+id,crest(byId[id])+esc(name(id)),'tiny')).join('')+'</div>'+games.map(fixtureRow).join('')+'</details>';
 }).join('');
 const standings=group<0?'':'<details><summary>Kwalificatie · groep '+(group+1-(tournament?.start||0))+'</summary>'+standingsHtml(table(w.natGroups[group],w.fixtures.filter(f=>f.type==='intl'&&f.group===group),{}))+'</details>';
 return travel+'<h3>'+esc(tournament?.title||fixtures[0]?.code||'Interlands')+'</h3><div class="actions">'+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen')+(w.coach?btn('nationals','Interlandselectie'):'')+'</div>'+selector+team+standings+
 '<div class="list">'+(fixtures.map(fixtureRow).join('')||'<p>Geen wedstrijden in dit toernooi.</p>')+'</div><details><summary>Wereldranglijst</summary>'+rows.slice(start,start+12).map(([id,v],i)=>'<div class="row"><small>'+(start+i+1)+'</small>'+crest(byId[id])+'<b class="grow">'+esc(name(id))+'</b>'+v+' '+btn('focusnation:'+id,'Volgen','tiny')+'</div>').join('')+nav+'</details><h3>Toernooien</h3>'+menu+'<details><summary>Interlandpauzes en uitstel</summary><p>Divisie 1 is vrij tijdens de interlandperiodes. Lagere divisies spelen door. Een opgeroepen speler is tijdelijk afwezig. Je competitieduel wordt uitgesteld als je door oproepen minder dan vijf spelers kunt inzetten, of als er minstens drie opgeroepen zijn van wie minstens twee vaste basisspelers.</p><p>De bond kijkt naar het aandeel basisplaatsen in de duels waarin een speler dit seizoen bij deze club inzetbaar was. De verwachte speeltijd telt mee als één duel. De volgorde in de selectie maakt geen verschil.</p></details>';
}
// include tournament-panels/jaarboek.js

return {archiveView,nationalCentre,scoreRecord,title33,final33};
})();
