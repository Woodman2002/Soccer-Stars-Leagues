const official=new Set(['league','cup','euro','wait','playoff','supercup','decider','custom']);
const relevant=(f,id)=>f.h===id||f.a===id;
function scoreLine(games,id){
 const r={gp:0,w:0,d:0,l:0,gf:0,ga:0};
 for(const f of games){
  const i=Number(f.a===id),a=f.sc[i],b=f.sc[1-i];
  r.gp++;r.gf+=a;r.ga+=b;
  r[a>b?'w':a<b?'l':'d']++;
 }
 return r;
}
function played345(w,id){
 return w.fixtures.filter(f=>f.sc&&relevant(f,id)&&!f.forfeit14&&official.has(f.type)).sort((a,b)=>a.day-b.day);
}
function ribbon345(w,t){
 const K=modWorldCompetitions;
 const r=(w.custom?K.table(w.custom,w.fixtures.filter(f=>f.type==='custom'),w.teams):
  K.standings(w,t.country,t.division)).find(row=>row.id===t.id);
 if(!r)return '';
 return '<div class="summary345"><strong>'+icon('calendar')+esc(w.custom?'Competitie':divName(t.division))+' · S'+w.year+'</strong><div>'+
  [['Duels',r.gp],['Winst',r.w],['Gelijk',r.d],['Verlies',r.l],['Voor–tegen',r.gf+'–'+r.ga],['Punten',r.pts]].map(([k,v])=>'<span><b>'+v+'</b>'+k+'</span>').join('')+
  '</div>'+(r.deduction?'<small>'+modUiShared.quantity(r.deduction,'strafpunt','strafpunten')+' verwerkt</small>':'')+'</div>';
}
function form345(w,t){
 const list=played345(w,t.id).slice(-5);
 return '<button class="form345" data-act="clubpage:'+esc(t.id)+':schedule"><span>Vorm</span><strong>'+
   (list.length?list.map(f=>{
    const i=Number(f.a===t.id),d=f.sc[i]-f.sc[1-i],letter=d>0?'W':d<0?'V':'G';
    return '<i class="recent'+letter+'" aria-label="'+esc((d>0?'Winst':d<0?'Verlies':'Gelijk')+' tegen '+title(w,i?f.h:f.a)+' '+f.sc[i]+'–'+f.sc[1-i])+'">'+letter+'</i>';
   }).join(''):'Nog geen duels')+'</strong>'+icon('next')+'</button>';
}
function balance345(list,id){
 const rows=[['Thuis',list.filter(f=>f.h===id)],['Uit',list.filter(f=>f.a===id)],['Totaal',list]];
 return '<table class="balance345"><caption>Gespeelde officiële duels</caption><thead><tr><th>Plek</th>'+
  [['Duels','Gespeeld'],['W','Winst'],['G','Gelijk'],['V','Verlies'],['Voor–tegen','Doelpunten voor en tegen']].map(([key,title])=>'<th scope="col" aria-label="'+title+'">'+key+'</th>').join('')+
  '</tr></thead><tbody>'+rows.map(([label,fixtures])=>{
   const r=scoreLine(fixtures,id);
   return '<tr><th scope="row">'+label+'</th>'+[r.gp,r.w,r.d,r.l,r.gf+'–'+r.ga].map(n=>'<td>'+n+'</td>').join('')+'</tr>';
  }).join('')+'</tbody></table>';
}
function oldGames345(h,id){
 const games=(h.reports||[]).flatMap((f,i)=>relevant(f,id)?[{...f,route:'oldreport:'+h.year+':'+i}]:[]);
 const keys=new Set(games.map(f=>[f.day,f.h,f.a,f.type].join('/')));
 for(const [i,row] of (h.scores||[]).entries()){
  if(row[0]!==id&&row[1]!==id)continue;
  const f=modWorldSeasonRecord.scoreRecord(row);
  const key=[f.day,f.h,f.a,f.type].join('/');
  if(!keys.has(key)){
   keys.add(key);games.push({...f,route:'archscore:'+h.year+':'+i});
  }
 }
 return games.sort((a,b)=>a.day-b.day);
}
function historicGames345(w,h,games){
 const name=id=>esc(modUiTournamentPanels.title33(w,h,id));
 const pair=f=>'<span>'+name(f.h)+' – '+name(f.a)+'<small>'+esc(modWorldCareer.dateLabel({year:h.year,aug16:h.aug16},f.day))+' · '+esc(modWorldCareer.fixtureName(f))+'</small></span>';
 const results=games.filter(f=>f.sc).map(f=>btn(f.route,pair(f)+'<b>'+f.sc.join('–')+'</b>'+icon('next'),'game345')).join('');
 return results?'<details><summary>Wedstrijden bekijken</summary>'+results+'</details>':'';
}
function archive345(w,t){
 const id=t.id,entries=[];
 for(const h of w.history){
  const staff=h.clubs?.[id]?.staff20,lines=[];
  if(staff)lines.push(staff[0]+' · sportieve reputatie '+staff[1]+' · fans '+staff[2]+' · voorzitter '+staff[3]);
  for(const [country,champion] of Object.entries(h.champions||{}))if(champion===id)lines.push('Landskampioen '+country);
  for(const [trophy,winner] of Object.entries(h.winners||{}))if(winner===id)lines.push('Winnaar '+(trophy===t.country?'beker '+trophy:trophy));
  lines.push(...modUiCompetitionGuide.archiveLines49(w,h,id));
  const plan=modWorldDeals.controls42(w,t)&&h.clubs?.[id]?.policy11;
  if(plan)lines.push('Risicobereidheid '+Math.round(100*plan.risk)+'/100 · verwachte ruimte voor loon '+cash(plan.capacity)+'.');
  for(const f of h.shootouts||[])if(relevant(f,id))
   lines.push(title(w,f.h)+' '+f.sc.join('–')+' '+title(w,f.a)+' · '+f.pens.join('–')+' na strafschoppen');
  const games=oldGames345(h,id),played=games.filter(f=>f.sc&&official.has(f.type)&&!f.forfeit14);
  if(lines.length||games.length)entries.push('<details class="year345"><summary>Seizoen '+h.year+'</summary>'+
    (played.length?balance345(played,id):'')+lines.map(s=>'<p>'+esc(s)+'</p>').join('')+
    historicGames345(w,h,games)+'</details>');
 }
 return entries.length?'<h3>Clubarchief</h3>'+entries.join(''):'';
}
function schedule345(w,t,fixtureRow){
 const id=t.id,fixtures=w.fixtures.filter(f=>relevant(f,id)&&(!f.withdrawn22||f.sc)).sort((a,b)=>a.day-b.day);
 const recent=fixtures.filter(f=>f.sc).reverse(),next=fixtures.filter(f=>!f.sc);
 const block=(title,list,empty='Geen wedstrijden.')=>'<div class="gameGroup345"><h3>'+title+'</h3>'+
  list.slice(0,4).map(f=>fixtureRow(f)).join('')+(list.length>4?'<details><summary>Nog '+(list.length-4)+' bekijken</summary>'+
  list.slice(4).map(f=>fixtureRow(f)).join('')+'</details>':list.length?'':'<p>'+esc(empty)+'</p>')+'</div>';
 return '<div class="prBody matches345">'+ribbon345(w,t)+balance345(played345(w,id),id)+
  '<div class="pair345">'+block('Komend programma',next,modUiCompetitionGuide.emptyProgramme49(w,t)||'Geen wedstrijden gepland.')+block('Gespeelde wedstrijden',recent)+'</div>'+
  (w.globe20?btn('records26:'+esc(id),'Spelerrecords en oud-spelers','jump345'):'')+
  archive345(w,t)+'</div>';
}
