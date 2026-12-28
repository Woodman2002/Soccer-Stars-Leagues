// ui/fixture-report.js
const modUiFixtureReport=(()=>{
const {btn,modal,crest,byId,esc}=modUiShared;
const {matchDetail}=modUiStatistics;
const {dateLabel,fixtureName}=modWorldCareer;
const {cash}=modUiShared;
function fixtureReport(f,year){
 if(!f?.sc)return;
 const teams=[f.h,f.a].map(id=>byId[id]),names=teams.map((t,s)=>t?.name||[f.h,f.a][s]);
 const badges=teams.map((t,s)=>'<div>'+crest(t,'ticket-crest')+'<b>'+esc(names[s])+'</b></div>');
 const score='<div class="fixture-pair">'+badges[0]+'<strong>'+f.sc.join(' – ')+'</strong>'+badges[1]+'</div>';
 const tie=[f.aggregate?'Tweeluik '+f.aggregate.join('–'):'',f.pens?f.pens.join('–')+' na strafschoppen':f.forfeit14?null:f.resolution].filter(Boolean).join(' · ');
 const prize=(Array.isArray(f.prizes)?f.prizes:[]).flatMap((fee,i)=>fee?['<p>'+esc(names[i])+' ontvangt '+cash(fee)+' prijzengeld.</p>']:[]).join('');
 modal('Wedstrijduitslag','<p class="muted">'+esc(fixtureName(f))+' · '+esc(dateLabel({year,aug16:f.aug16},f.day))+'</p>'+score+
 (f.forfeit14?'<h3>Reglementaire uitslag</h3><p>'+esc(f.forfeit14.reason)+'</p><p>Inzetbaar · '+f.forfeit14.available.join(' – ')+'</p>':'')+
 (tie?'<p>'+esc(tie)+'</p>':'')+(f.outcome&&!f.forfeit14?'<h3>'+esc(f.outcome)+'</h3>':'')+prize+
 (Number.isFinite(f.attendance)&&Number.isFinite(f.capacity)?'<p>'+f.attendance.toLocaleString('nl-NL')+' van '+f.capacity.toLocaleString('nl-NL')+' plaatsen bezet.</p>':'')+
 (f.sales9&&Number.isFinite(f.sales9.revenue)&&Number.isFinite(f.sales9.organisation)?'<p>Organisatie '+cash(f.sales9.organisation)+'. Verkoop shirts en sjaals '+cash(f.sales9.revenue)+' vóór inkoop.</p><small>Bezoek en stadionverkoop tellen mee voor de clubkas. Thuis spelen geeft geen vaste schotbonus. De reisduur is onbekend en telt niet mee voor de fitheid.</small>':'')+(f.gate?'<p>'+esc(names[0])+' ontvangt '+cash(f.gate)+' extra aan de poort.</p>':'')+(f.forfeit14?'':matchDetail(f,names))+btn('close','Verder','primary'));modUiReview.bindFilm21(f,()=>fixtureReport(f,year));
}

return {fixtureReport};
})();
