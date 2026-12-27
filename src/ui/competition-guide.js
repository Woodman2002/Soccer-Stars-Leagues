// ui/competition-guide.js
const modUiCompetitionGuide=(()=>{
const {ranking,slots,division,europeContribution}=modWorldCompetitions;
const {flag,esc,crest,btn,byId}=modUiShared;
const {LEAGUE}=modDataNations;

function zone(rank,divisionIndex){
 if(rank===8)return {name:'Rechtstreeks omlaag',tone:'down'};
 if(rank===7)return {name:'Play-off om behoud',tone:'playoff'};
 if(divisionIndex>0&&rank===1)return {name:'Rechtstreeks omhoog',tone:'up'};
 if(divisionIndex>0&&rank===2)return {name:'Promotieplay-off',tone:'playoff'};
 if(rank===1)return {name:'Titelplaats',tone:'up'};
 return null;
}
function europeanPlaces(w,country){
 const pos=ranking(w).findIndex(row=>row.country===country);
 if(pos<0)return '';
 const [cl,el,co]=slots[pos];
 return '<details class="qualification"><summary>Europese plaatsen · '+cl+' CL / '+el+' EL / '+co+' CO</summary><p>De eerste '+cl+' naar de Champions League. De bekerwinnaar heeft voorrang voor de Europa League. Bij dubbele kwalificatie schuift de plaats door in de stand. De volgende beschikbare ploeg krijgt het Conference-ticket.</p></details>';
}
function waitingRoom(w,country){
 const clubs=division(w,country,4);
 const restart=t=>t.licence?.restarted43===w.year?'<small>Doorstart</small>':'';
 if(!clubs.length)return '<p>Er zijn geen ingeschreven wachtclubs. Er is dit seizoen geen promotie naar of degradatie uit divisie 4.</p>';
 if(clubs.length===1){
  const t=w.teams[clubs[0]];
  return '<div class="row">'+crest(t)+'<b class="grow">'+esc(t.name)+restart(t)+'</b>'+btn('clubview:'+t.id,'Club')+'</div><p>Er is één ingeschreven wachtclub. Zonder tegenstander zijn er geen titel en geen promotie. Alle clubs uit divisie 4 kunnen zich rechtstreeks handhaven.</p>';
 }
 if(clubs.length>=3){
  const ids=modWorldCompetitions.waitOrder21(w,country);
  const rows=modWorldCompetitions.table(ids,w.fixtures.filter(f=>f.type==='wait'&&f.code===country),w.teams);
  return '<p>Iedereen speelt uit en thuis. De eerste verdient rechtstreeks promotie en de tweede een play-off, beide onder voorbehoud van de licentie. De bond kan vrijgekomen plaatsen doorschuiven.</p>'+ids.map((id,i)=>{
   const a=rows.find(x=>x.id===id);
   return '<div class="row">'+(i+1)+crest(w.teams[id])+'<b class="grow">'+esc(w.teams[id].name)+restart(w.teams[id])+'<small>'+modUiShared.quantity(a.gp,'duel')+' · '+a.gf+'–'+a.ga+'</small></b><strong>'+a.pts+' pt</strong>'+btn('clubview:'+id,'Club')+'</div>';
  }).join('')
 }

 return '<div class="list">'+clubs.map(id=>'<div class="row">'+crest(w.teams[id])+'<b class="grow">'+esc(w.teams[id].name)+restart(w.teams[id])+'</b>'+btn('clubview:'+id,'Club')+'</div>').join('')+'</div><p>De winnaar van het tweeluik verdient rechtstreeks promotie. De andere club speelt tegen nummer zeven van divisie vier. Voor beide clubs geldt de licentiecontrole.</p>';
}
function coefficients(w){
 const rows=ranking(w),lastYear=w.year-1,played=Math.min(5,Math.max(0,lastYear-1));
 const live=europeContribution(w);
 const projected=live?ranking({seed:w.seed,year:w.year+1,co:[...w.co.slice(-4),live]}):null;
 const preview=live?'<details><summary>Lopend seizoen · voorlopige ticketverdeling</summary><p>Inclusief deelnamepunten en gespeelde Europese duels. De plaatsen die clubs dit seizoen kunnen verdienen liggen al vast.</p><table><thead><tr><th>Land</th><th>Bijdrage</th><th>Voorlopige rang</th><th>CL / EL / CO</th></tr></thead><tbody>'+projected.map((r,i)=>'<tr><td>'+flag(LEAGUE[r.country])+' '+esc(r.country)+'</td><td>'+live[r.country].toFixed(3).replace('.',',')+'</td><td>'+(i+1)+'</td><td>'+slots[i].join(' / ')+'</td></tr>').join('')+'</tbody></table></details>':'';
 return '<table class="coef-table"><thead><tr><th>#</th><th>Land</th><th>Punten</th><th>CL / EL / CO</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+flag(LEAGUE[r.country])+' '+esc(r.country)+'</td><td>'+r.points.toFixed(3).replace('.',',')+'</td><td>'+slots[i].join(' / ')+'</td></tr>').join('')+'</tbody></table>'+
 preview+'<details class="qualification"><summary>Opbouw per land en seizoen</summary><p>De eerste reeks gebruikt de startcoëfficiënten. Elk afgerond Europees seizoen vervangt de oudste bijdrage. We delen de punten door het aantal deelnemers en ronden één keer af op drie decimalen, halven omhoog. Bij gelijke som telt eerst het recentste verschil, daarna loting. Een bijdrage uit seizoen 2 werkt voor het eerst door in de tickets van seizoen 4.</p><div class="overflow"><table><thead><tr><th>Land</th>'+w.co.map((_,i)=>'<th>'+(i<w.co.length-played?'Start':'S'+(lastYear-w.co.length+1+i))+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><td>'+flag(LEAGUE[r.country])+' '+esc(r.country)+'</td>'+w.co.map(y=>'<td>'+Number(y[r.country]||0).toFixed(3).replace('.',',')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}

return {coefficients,europeanPlaces,waitingRoom,zone};
})();
