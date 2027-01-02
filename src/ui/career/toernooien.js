// Keep one reference list beside the displayed figures. The detail uses
// the same fixture ids instead of reconstructing the selection from the
// current tab, which can include a different cup, group or type of match.
function sportSource346(games,id,deduction=0){
 return ' data-scores346="'+esc(JSON.stringify(games.map(f=>String(f.id))))+'" data-side346="'+esc(id||'')+'" data-loss346="'+deduction+'"';
}
function sportDetail346(key,button){
 const source=button?.closest('[data-scores346]');
 if(!source)return;
 const ids=new Set(JSON.parse(source.dataset.scores346)),id=source.dataset.side346;
 const games=w.fixtures.filter(f=>f.sc&&!f.withdrawn22&&ids.has(String(f.id))).sort((a,b)=>b.day-a.day);
 if(!games.length)return;
 const deduction=Number(source.dataset.loss346);
 const forTeam=f=>f.a===id?f.sc.slice().reverse():f.sc;
 const zero=f=>forTeam(f)[1]===0;
 const draw=f=>f.sc[0]===f.sc[1];
 const nil=f=>draw(f)&&f.sc[0]===0;
 const include={clean:zero,draw,nil}[key];
 const picked=include?games.filter(include):games;
 const total=sum15(games.map(f=>f.sc[0]+f.sc[1]));
 const gf=sum15(games.map(f=>forTeam(f)[0])),ga=total-gf;
 const pct=games.length?(picked.length*100/games.length).toFixed(1).replace('.',','):'–';
 const points=f=>{
  const [a,b]=forTeam(f);
  return f.forfeit14?.double?0:a>b?3:a===b?1:0;
 };
 const actions=games.map(points);
 const victories=actions.filter(n=>n===3).length,tied=actions.filter(n=>n===1).length;
 const awarded=games.some(f=>f.forfeit14);
 const titles={table:'Stand',played:'Gespeelde duels',goals:'Doelpunten',average:'Doelpunten per duel',record:'Winst, gelijk en verlies',
  clean:'De nul gehouden',draw:'Gelijkspel',nil:'Doelpuntloze duels',points:'Punten'};
 const summary={
  table:quantity(games.length,'duel')+' · '+victories+' gewonnen · '+tied+' gelijk · '+(games.length-victories-tied)+' verloren · '+
   gf+' voor · '+ga+' tegen · '+(deduction?sum15(actions)+' − '+deduction+' = ':'')+quantity(sum15(actions)-deduction,'punt','punten'),
  played:quantity(games.length,'duel')+' · '+(id?gf+' voor en '+ga+' tegen':quantity(total,'doelpunt','doelpunten')),
  goals:id?gf+' voor · '+ga+' tegen · saldo '+(gf>ga?'+':'')+(gf-ga):quantity(total,'doelpunt','doelpunten')+' in '+quantity(games.length,'duel'),
  average:quantity(total,'doelpunt','doelpunten')+' ÷ '+quantity(games.length,'duel')+' = '+(total/games.length).toFixed(2).replace('.',',')+' per duel'+(id?' (voor en tegen samen)':''),
  record:victories+' gewonnen · '+tied+' gelijk · '+(games.length-victories-tied)+' verloren',
  points:victories+' × 3 + '+tied+' × 1'+(deduction?' − '+quantity(deduction,'strafpunt','strafpunten'):'')+' = '+quantity(sum15(actions)-deduction,'punt','punten')
 }[key]||picked.length+' van '+games.length+' duels · '+pct+'%';
 const body=picked.map(f=>{
  const side=id===f.h?'thuis':'uit',other=id===f.h?f.a:f.h;
  const title=id?name(other)+' · '+side:name(f.h)+' – '+name(f.a);
  const added=key==='points'||key==='table'?' · '+quantity(points(f),'punt','punten'):'';
  const sub=dateLabel(w,f.day)+' · '+fixtureName(f)+(f.forfeit14?' · reglementair':'')+added;
  return line15(esc(title),forTeam(f).join('–'),esc(sub),'report:'+f.id);
 }).join('');
 const caption=id?line15(crest(w.teams[id]||byId[id])+esc(name(id)),'›','Eigen score vooraan',w.teams[id]?'clubview:'+id:'focus15:'+id):'';
 modal(titles[key]||'Wedstrijden','<div class="sportDetail346">'+caption+'<p>'+esc(summary)+'</p>'+
  (awarded?quiet('De stand telt ook reglementaire uitslagen mee.'):'')+
  empty15(body,'Geen wedstrijd met deze uitslag.')+'</div>');
}
// Shared header for competition, country, statistics and archive pages.
// Names and seasons are the actual selection, including older seasons.
function leaguePanel346(title,body,context='',cls=''){
 const index={Competities:8,Europa:9,Interlands:10,Statistieken:14,Historie:15}[tab]??8;
 const year=tab==='Historie'?'':('Seizoen '+w.year);
 const label=[context,year].filter(Boolean).join(' · ');
 return '<section class="panel contest346 '+cls+'"><h2><span>'+(label?'<small>'+esc(label)+'</small>':'')+esc(title)+'</span>'+picture346(index)+'</h2>'+body+'</section>';
}
function contestTools346(code,type){
 return '<div class="contestTools346">'+cabinet32.entry(code)+(type==null?'':leagueStar49(type))+'</div>';
}
function teamSummary346(t){
 const list=w.fixtures.filter(f=>!f.withdrawn22&&f.type!=='friendly'&&[f.h,f.a].includes(t.id));
 const games=list.filter(f=>f.sc).sort((a,b)=>b.day-a.day);
 const next=list.filter(f=>!f.sc).sort((a,b)=>a.day-b.day)[0];
 const current=games.length?'<h3>Uitslagen</h3>'+games.map(fixtureRow).join(''):
  next?'<h3>Eerstvolgende officiële wedstrijd</h3><div class="nextOfficial346">'+fixtureRow(next)+'</div>'+
   jump('Kalender','',ico('calendar')+'Naar de kalender'+ico('next'),'sportDoor346'):'';
 return leaguePanel346(t.name,summary15(list,t.id)+
  (games.some(f=>f.forfeit14)?quiet('Reglementaire uitslagen tellen niet mee in de wedstrijdoverzichten hierboven.'):'')+
  current+jump('Historie','Seizoenen',ico('past')+(w.history.length?'Wedstrijdverslagen van eerdere seizoenen':'Seizoensarchief')+ico('next'),'sportDoor346'),'Officiële clubduels');
}
function archive346(){
 const season=w.history.find(y=>y.year===archiveYear)||w.history[0];
 const content=archiveView(w,archiveYear,archiveClub||w.club);
 const empty='<div class="newArchive346"><strong>Seizoen '+w.year+'</strong>'+content+'</div>';
 return leaguePanel346('Archief',(season?content:empty)+
  (!season&&!w.unemployed20&&!w.custom?jump('Statistieken','',ico('chart')+'Bekijk dit seizoen'+ico('next'),'sportDoor346'):''),
  season?'Seizoen '+season.year:'','archivePanel49');
}
function supercupPanel49(country=null){
 const {code,fixture:f,ids,runner,reason}=modWorldCompetitions.supercup49(w,country);
 const criteria=country?(runner?'De landskampioen won ook de beker. Daarom speelt de nummer twee mee.':
  'Landskampioen tegen bekerwinnaar uit het vorige seizoen.'):'De winnaars van de Champions League en Europa League uit het vorige seizoen.';
 const rules=criteria+' Eén duel met geloot thuisvoordeel en losse kaarten.'+(country?'':' Geen coëfficiëntpunten.');
 const title='<h3>'+esc(code)+'</h3>';
 if(f)return title+quiet(rules)+fixtureRow(f)+(f.winner?quiet('Winnaar · '+name(f.winner)):'');
 const before=w.day<=17&&w.registered42!==w.year;
 const explanation=before&&ids?.every(id=>w.teams[id])?'Mogelijke deelnemers na inschrijving · '+ids.map(name).join(' en ')+'.':
  reason||'Er is dit seizoen geen Supercup ingeroosterd.';
 return '<details><summary>'+esc(code)+'</summary>'+quiet(rules)+quiet(explanation)+'</details>';
}
function playoffHistory49(){
 const h=w.history[0];
 if(!h?.clubs)return '';
 const games=Object.entries(h.clubs).filter(([id,r])=>r.playoff42&&r.playoff42.other&&w.teams[id]?.country===nation);
 if(!games.length)return '';
 const final=w.registered42===w.year||w.day>17;
 const label=final?'Na inschrijving':'Voorlopige indeling';
 return '<h3>Play-offs van seizoen '+h.year+'</h3>'+games.sort((a,b)=>a[1].division-b[1].division).map(([id,r])=>{
  const result=r.playoff42.won?'Gewonnen':'Verloren';
  const right=r.sport42??r.next;
  const current=modUiCompetitionGuide.admission49(w,h,id);
  const place=current.provisional49?'Nog open':current.admitted42===false?'Geen inschrijving':divName(current.next);
  return line15(esc(modUiTournamentPanels.title33(w,h,id)),result,
   'Tegen '+esc(modUiTournamentPanels.title33(w,h,r.playoff42.other))+' · sportief '+divName(right)+' · '+label.toLowerCase()+' · '+place,'old20:'+h.year+':'+id);
 }).join('');
}
function leagueNumbers49(fixtures){
 const valid=fixtures.filter(f=>!f.withdrawn22),voided=fixtures.filter(f=>f.withdrawn22&&f.sc).length;
 const awarded=valid.filter(f=>f.forfeit14).length,started=valid.some(f=>f.sc);
 const note=(awarded?'De clubs tellen ook reglementaire uitslagen mee ('+awarded+'). Het overzicht hierboven toont alleen gespeelde duels. ':'')+
  (voided?'Ingetrokken uitslagen ('+voided+') tellen hier niet mee.':'');
 return summary15(valid)+(note?quiet(note):'')+
  standings(w,nation,div).map(r=>{
   const delta=r.gf-r.ga;
   const points=r.deduction?r.earned42+' − '+r.deduction+' = '+r.pts:r.pts;
   if(!r.gp)return club15(w.teams[r.id],points+' pt',started?'Nog niet gespeeld':'');
   const record=[[r.w,'gewonnen'],[r.d,'gelijk'],[r.l,'verloren']].map(([n,label])=>
    '<span class="'+(n?'positive346':'')+'">'+n+' '+label+'</span>').join('<i aria-hidden="true"> · </i>');
   return club15(w.teams[r.id],points+' pt','<span class="leagueData346">'+record+
    '<i aria-hidden="true"> · </i></span><span class="leagueGoals346">'+r.gf+' voor · '+r.ga+' tegen · saldo '+(delta>0?'+':'')+delta+'</span>');
  }).join('');
}
function domestic15(){
 if(page15==='Coëfficiënten')return coefficients(w);
 const ff=w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div);
 const head=countries15();
 if(page15==='Wachtkamer')return leaguePanel346('Wachtkamer',head+contestTools346('wait/'+nation,4)+waitingRoom(w,nation,standingsHtml)+
  w.fixtures.filter(f=>!f.withdrawn22&&(f.type==='wait'&&f.code===nation||f.tie21==='wait:'+nation)).map(fixtureRow).join(''),nation);
 if(page15==='Play-offs')return leaguePanel346('Promotie en degradatie',head+placementLedger11(nation)+quiet('De kampioen van de lagere divisie promoveert normaal gesproken en de nummer acht van de hogere divisie degradeert. De nummer zeven speelt om behoud tegen de nummer twee van de lagere divisie als beide clubs geplaatst zijn. De bond controleert de licenties bij de seizoensovergang.')+
  empty15(w.fixtures.filter(f=>f.type==='playoff'&&f.code===nation).map(f=>'<h3>'+divName(f.stage)+' / '+divName(f.stage+1)+'</h3>'+fixtureRow(f)).join(''),w.day<=157?'Indeling na de laatste uitslagen op '+dateLabel(w,157)+'.':'Geen play-offs voor dit land.')+playoffHistory49(),nation);
 if(page15==='Cijfers')return leaguePanel346(nation,countries15()+tiers15()+leagueNumbers49(ff),divName(div));
 if(page15==='Kampioenen')return leaguePanel346('Kampioenen',head+tiers15()+empty15(w.history.map(h=>{
 const winner=Object.keys(h.clubs||{}).find(id=>(h.track32?.clubs?.[id]?.[0]||archivedClub11(id)?.country)===nation&&h.clubs[id].division===div&&h.clubs[id].place===1);
 if(!winner)return '';
 const cup=h.winners?.[nation],final=cup&&modUiTournamentPanels.final33(h,nation);
 const code='Supercup '+nation,champ=h.winners?.[code],match=champ&&modUiTournamentPanels.final33(h,code);
 const title=id=>esc(modUiTournamentPanels.title33(w,h,id));
 return line15(title(winner),'S'+h.year,esc(divName(div)),'old20:'+h.year+':'+winner)+
  (champ?line15('Supercup · '+title(champ),match?'Finale '+match.f.sc.join('–'):'S'+h.year,'',match?.action||'old20:'+h.year+':'+champ):'')+
  (cup?line15('Beker · '+title(cup),final?'Finale '+final.f.sc.join('–'):'S'+h.year,'',final?.action||'old20:'+h.year+':'+cup):'');
 }).join('')),nation+' · '+divName(div));
 return competition();
}
function europeScores49(games){
 const clubs=new Map(),points=modWorldCompetitions.europeContribution(w,clubs);
 if(!points)return quiet('De eerste Europese wedstrijden volgen in seizoen twee.');
 const display=(n,d=2)=>n.toLocaleString('nl-NL',{maximumFractionDigits:d});
 const units=value=>display(value/20);
 const totals=new Map();
 for(const [,r] of clubs){
  const summary=totals.get(r.country)||{n:0,units:0};
  summary.n++;summary.units+=r.units;
  totals.set(r.country,summary);
 }
 const clubList=[...clubs].filter(([,r])=>r.cup===cup15)
  .sort(([a,x],[b,y])=>y.units-x.units||name(a).localeCompare(name(b),'nl'));
 const entries=clubList.map(([id,r])=>{
  const at=clubList.findIndex(([,entry])=>entry.units===r.units);
  const own=games.filter(f=>f.sc&&[f.h,f.a].includes(id)).sort((a,b)=>a.day-b.day);
  const amount=f=>f.prizes?.[Number(f.a===id)]||0;
  const paid=sum15(own.map(amount)),all=totals.get(r.country);
  const scores=[[r.entry,'deelname'],[r.results,'uitslagen'],[r.rounds,'rondes'],[r.title,'titel']]
   .filter(([n])=>n).map(([n,label])=>units(n)+' '+label).join(' + ');
  const received=own.filter(amount).map(f=>line15(dateLabel(w,f.day)+' · '+esc(name(f.h===id?f.a:f.h)),cash(amount(f)),
   f.forfeit14?'Reglementaire uitslag':f.stage<3?'Groepsfase':f.stage===5?'Finale':'Halve finale','report:'+f.id)).join('');
  return '<details class="euroClub49"'+(!w.unemployed20&&w.club===id?' open':'')+'><summary>'+
   (at+1)+'. '+crest(w.teams[id]||byId[id])+esc(name(id))+' · '+units(r.units)+' pt'+(r.exit?' · teruggetrokken':'')+
   '<small>'+esc(r.country)+' · '+cash(paid)+' prijzengeld</small></summary>'+
   (scores?quiet(scores+' = '+units(r.units)+' clubpunten.'):quiet('Nog geen punten verdiend.'))+
   quiet(r.country+' · '+units(all.units)+' punten uit de drie toernooien ÷ '+all.n+' clubs = '+display(points[r.country],3)+' landenpunten.')+
   (received||quiet('Nog geen premie ontvangen.'))+
   btn('clubpage:'+id+':money','Financiën van '+esc(name(id)),'tiny')+'</details>';
 }).join('');
 const nations=Object.entries(points).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'nl')).map(([country,n])=>{
  const part=totals.get(country);
  return line15(flag(LEAGUE[country])+esc(country),display(n,3)+' pt',part?units(part.units)+' punten ÷ '+part.n+' clubs':'Geen deelnemers');
 }).join('');
 return summary15(games)+'<h3>Clubpunten · '+esc(euros[cup15])+'</h3>'+
  quiet('Open een club voor de berekening en de betaalde premies. Het startgeld wordt bij de eerste groepsuitslag van die club geboekt.')+
  '<div class="europa cup-'+cup15+'">'+empty15(entries,'Geen deelnemers.')+'</div>'+
  '<h3>Alle toernooien · bijdrage per land</h3>'+nations+
  btn('go15:Europa:Coëfficiënten','Naar de vijfjaarslijst','tiny');
}
function europe15(){
 if(page15==='Coëfficiënten')return coefficients(w);
 if(page15==='Winnaars')return leaguePanel346('Europese winnaars',honours15('eu'));
 const picks=tabs15('cup15',euros.map((n,i)=>[i,['Champions','Europa','Conference'][i]]),cup15);
 const games=w.fixtures.filter(f=>f.type==='euro'&&+f.code===cup15),groups=w.euroGroups[cup15]||[];
 if(page15==='Deelnemers'){
  const moved=[...(w.placements11||[])].reverse().filter(p=>p.year===w.year&&p.source&&p.reason?.includes('voor '+euros[cup15]+' volgens'));
  const club=id=>{
   const t=w.teams[id],place=moved.find(p=>p.id===id);
   const from=place?.source&&(w.teams[place.source]||w.defunct22?.[place.source]);
   return club15(t,flag(LEAGUE[t.country]),esc(t.country+(from?' · plaats overgenomen van '+from.name:'')));
  };
  return leaguePanel346('Groepsloting',picks+empty15(groups.map((g,i)=>'<h3>Groep '+String.fromCharCode(65+i)+'</h3>'+g.map(club).join('')).join(''),'De eerste loting volgt aan het begin van seizoen twee.'),euros[cup15]);
 }
 if(page15==='Prestaties')return leaguePanel346('Europese prestaties',picks+europeScores49(games),euros[cup15]);
 return leaguePanel346('Europees voetbal',picks+contestTools346('euro/'+cup15)+supercupPanel49()+tournamentView(w,standingsHtml,fixtureRow,cup15),euros[cup15]);
}
function practiceDialog49(day){
 const I=modWorldInternational,opportunities=I.practiceOptions49(w);
 const slot=opportunities.find(o=>o.day===day);
 const title='Oefeninterland · '+name(w.coach);
 const rule=quiet('Je gebruikt de gewone interlandperiode. Speeltijd, vermoeidheid en blessures tellen mee. Een oefenwedstrijd telt apart en bindt een speler met twee paspoorten nog niet aan één land.');
 if(slot){
  const list=slot.opponents.map(id=>[id,name(id)]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
  modal(title,'<h3>'+dateLabel(w,day)+'</h3>'+label('Tegenstander','<select id="intlOpponent49">'+options(list)+'</select>')+
   label('Locatie','<select id="intlVenue49">'+options([['home','Thuis'],['away','Uit']])+'</select>')+
   rule+btn('bookIntl49:'+day,'Wedstrijd vastleggen','primary')+btn('intlDates49','Andere datum','tiny'));
  return;
 }
 const current=w.fixtures.filter(f=>I.practice49(f)&&!f.sc&&[f.h,f.a].includes(w.coach)).sort((a,b)=>a.day-b.day);
 const existing=current.map(f=>line15(esc(name(f.h)+' – '+name(f.a)),dateLabel(w,f.day))+
  (I.windows49.some(([a,b])=>f.day>=a&&f.day<=b&&w.day<a)?btn('cancelIntl49:'+f.id,'Afzeggen','tiny'):quiet('De selectie is op reis.'))).join('');
 modal(title,rule+existing+'<h3>Vrije interlanddagen</h3>'+quiet('Beide landen hebben twee vrije dagen rond de wedstrijd nodig en minstens vijf inzetbare spelers. Na vertrek staat de afspraak vast.')+
  empty15(opportunities.map(o=>line15(dateLabel(w,o.day),'Kiezen',quantity(o.opponents.length,'tegenstander')+' beschikbaar','intlDates49:'+o.day)).join(''),'Geen vrije datum meer voor dit seizoen.'));
}
function internationalStats49(){
 const games=w.fixtures.filter(f=>f.type==='intl'&&f.sc),I=modWorldInternational;
 const regular=games.filter(f=>!I.practice49(f)),practice=games.filter(I.practice49);
 const competitions=[...new Set(regular.map(f=>f.source21||f.code))];
 const entries=competitions.map(t=>{
  const own=regular.filter(f=>(f.source21||f.code)===t),played=own.filter(f=>!f.forfeit14);
  const tie=played.filter(f=>f.tie21).length,group=played.filter(f=>!f.ko&&!f.tie21).length;
  return line15(esc(t),quantity(played.length,'duel'),'Groepsduels '+group+' · beslissingsduels '+tie+' · knock-outduels '+(played.length-group-tie)+
    (own.length>played.length?' · reglementaire uitslagen '+(own.length-played.length):''));
 }).join('');
 return leaguePanel346('Interlands',summary15(regular)+quiet('Officiële interlands van dit seizoen. Alleen gespeelde wedstrijden tellen mee in de totalen.')+
   entries+(practice.length?'<h3>Oefeninterlands</h3>'+summary15(practice)+practice.map(fixtureRow).join(''):'')+jump('Interlands','Toernooien','Naar de toernooien'));
}
function rankingHistory49(){
 const previous=w.history.find(h=>h.year<w.year&&h.elo),opening=previous?.elo||
  (w.year===1?Object.fromEntries(nations.map(n=>['n'+n.c,n.elo])):null);
 const label=previous?'einde S'+previous.year:'begin S1';
 if(!opening)return {ranks:{},values:{},label:'eerdere rang onbekend'};
 const ranks=Object.fromEntries(Object.entries(opening).sort((a,b)=>b[1]-a[1]).map(([id],i)=>[id,i+1]));
 return {ranks,values:opening,label};
}
function explainRank49(id,rows,fixtures){
 const I=modWorldInternational,entry=rankingHistory49(),previous=entry.values[id];
 const current=rows.findIndex(([key])=>key===id)+1;
 const position='Plek '+current+' · '+w.elo[id]+' Elo';
 if(previous==null)return quiet(position);
 const state={elo:{...entry.values}},changes=[];
 for(const f of fixtures.filter(f=>f.sc&&!f.forfeit14&&!I.practice49(f)).sort((a,b)=>a.day-b.day)){
  const was=state.elo[id],opponent=state.elo[f.h===id?f.a:f.h];
  I.updateElo(state,f);
  if(![f.h,f.a].includes(id))continue;
  const delta=state.elo[id]-was;
  const home=f.h===id,score=home?f.sc:f.sc.slice().reverse();
  const expected=1/(1+10**((opponent-was)/400)),actual=score[0]===score[1]?'0,5':score[0]>score[1]?'1':'0';
  changes.push(line15(dateLabel(w,f.day)+' · '+esc(name(home?f.a:f.h))+(home?' (thuis)':' (uit)'),(delta>0?'+':'')+delta+' Elo',esc(f.source21||f.code)+' · '+score.join('–')+
   '<br>Verwachte score '+expected.toFixed(2).replace('.',',')+' van 1 · behaald '+actual+'<br>'+was+' → '+state.elo[id]+' Elo','report:'+f.id));
 }
 const trace=state.elo[id]===w.elo[id]?changes.join(''):quiet('De eerdere uitslagen zijn onvoldoende voor een sluitende reconstructie.');
 return '<details class="rankMove49"><summary>'+position+'</summary>'+
  quiet('Stand bij '+entry.label+' · '+name(id)+' op plek '+entry.ranks[id]+' met '+previous+' Elo. De andere landen kunnen ook van plaats veranderen.')+
  quiet('In elke uitslag staan de doelpunten van '+name(id)+' vooraan. Winst telt als 1, gelijk als 0,5 en verlies als 0. De Elo-punten van beide landen bepalen de verwachte score. Het verschil tussen de behaalde en de verwachte score telt 18 keer mee in de groep en 30 keer in een knock-outduel of beslissingsduel. Strafschoppenseries en oefeninterlands tellen niet mee.')+
  empty15(trace,'Dit seizoen nog geen gespeelde officiële wedstrijd.')+'</details>';
}
function dualLabel49(p){
 if(!p?.dual49)return '';
 const I=modWorldInternational,code=I.nation49(p);
 return [modDataNations.byCode[p.nat].n,modDataNations.byCode[p.dual49.also].n].join(' en ')+
  (p.caps15?' · gebonden aan ':' · voorlopige keuze voor ')+modDataNations.byCode[code].n;
}
function nationalRecords49(id){
 if(!w.globe20?.nations?.[id])return;
 // Build the ordinary archive only on request. The first official cap
 // identifies the association, including after retirement and a transfer.
 const records=recordIndex26().filter(r=>r.country===id&&r.caps>0);
 function leaders(field,label){
  const best=records.reduce((n,r)=>Math.max(n,r[field]),0);
  if(!best)return '';
  const holders=records.filter(r=>r[field]===best).sort((a,b)=>a.title.localeCompare(b.title,'nl'));
  return '<h3>'+label+'</h3>'+holders.map(r=>line15(esc(r.title),best,'','story20:'+r.id)).join('');
 }
 modal('Records · '+name(id),quiet('Officiële interlands sinds het begin van deze carrière. Gedeelde records staan bij elkaar. Kies een speler voor de loopbaan.')+
  empty15(leaders('caps','Meeste interlands')+leaders('intGoals','Meeste interlandgoals'),'Nog geen officiële interlands geregistreerd.'));
}
function international15(){
 const focus=internationalFocus||w.coach||'n'+LEAGUE[me().country],all=w.fixtures.filter(f=>f.type==='intl'),rows=Object.entries(w.elo).sort((a,b)=>b[1]-a[1]),tours=w.tournaments||[];
 const buttons='<div class="actions">'+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen','tiny')+(w.coach?btn('nationals','Selectie kiezen','tiny')+btn('intlDates49','Oefeninterland','tiny'):'')+'</div>';
 if(page15==='Winnaars')return leaguePanel346('Internationale winnaars',honours15('nat'));
 if(page15==='Oproepen')return leaguePanel346('Interlandreizen',empty15(modWorldInternationalDuty.localPlayers45(w).filter(p=>awayOnDuty(w,p)).map(p=>{
 const code=modWorldInternational.nation49(p);
 return line15(flag(code)+esc(p.name),'t/m '+dateLabel(w,w.nationalCamp.end),esc(modDataNations.byCode[code].n)+' · kan eerder terugkeren','story20:'+p.id)
 }).join(''),'Nu geen spelers op interlandreis.')+
 '<h3>Oproepen per periode</h3>'+empty15((w.calls15||[]).map(c=>line15('S'+c.year+' · '+dateLabel(c,c.start)+' – '+dateLabel(c,c.end),c.players.length,c.players.map(p=>flag(p.nat)+esc(p.name)+(p.hurt16?' (afgemeld)':p.sub16?' (vervanger)':'')).join(' · '))).join(''))+
 '<h3>Verplaatste wedstrijden</h3>'+empty15(w.fixtures.filter(f=>f.originalDay&&owned(f)).map(f=>quiet(dateLabel(w,f.originalDay)+' → '+dateLabel(w,f.day))+fixtureRow(f)).join('')));
 if(page15==='Landen'||page15==='Ranglijst'){
 const regions=['',...new Set(nations.map(n=>n.k))],previous=rankingHistory49();
 const list=rows.map(([id,n],i)=>({id,n,i})).filter(o=>!region15||modDataNations.byCode[o.id.slice(1)].k===region15);
 if(page15==='Landen')list.sort((a,b)=>name(a.id).localeCompare(name(b.id),'nl'));
 const page=Math.min(rankingPage,Math.floor((list.length-1)/12));
 const rank=page15==='Ranglijst';
 const explain=rank?quiet('De wereldranglijst is gebaseerd op Elo-punten. Hoe meer punten, hoe sterker het land wordt ingeschat. Verandering sinds '+previous.label+'. Open een land voor de berekening.') :quiet('Alle nationale ploegen, ook buiten de acht landen met een speelbare clubcompetitie.');
 return leaguePanel346(page15,buttons+explain+tabs15('region15',regions.map(r=>[r,r||'Alle']),region15)+list.slice(page*12,page*12+12).map(({id,n,i})=>{
  const before=previous.ranks[id],moved=before-(i+1),delta=n-previous.values[id];
  const text=before?(moved>0?'↑ '+moved:moved<0?'↓ '+(-moved):'plek gelijk')+' · '+(delta>0?'+':'')+delta+' Elo':'';
  return line15((rank?(i+1)+'. ':'')+crest(byId[id])+esc(name(id)),rank?n+' Elo':modDataNations.byCode[id.slice(1)].k,
   rank?text:(Object.values(LEAGUE).includes(id.slice(1))?'Met clubcompetitie':'Zonder speelbare clubcompetitie'),'focus15:'+id);
 }).join('')+tabs15('rank15',Array.from({length:Math.ceil(list.length/12)},(_,i)=>[i,i+1]),page));
 }
 if(page15==='Selecties'){
 const I=modWorldInternational,team=I.generateNational(w,focus),fixtures=all.filter(f=>[f.h,f.a].includes(focus)),employers=new Map();
 for(const t of [...Object.values(w.teams),...modWorldAbroad.schools42(w)]){
  for(const p of [...t.roster,...(t.intake14?.players||[])])employers.set(p.id,t);
 }
 const loan=p=>p.loan?.owner?' · gehuurd van '+name(p.loan.owner):'';
 const free=new Set(w.free.map(p=>p.id));
 const n=w.globe20?.nations[focus];
 const reports=team.roster.map(p=>{
  const t=employers.get(p.id);
  const known=w.coach===focus||t&&((!w.unemployed20&&t.id===w.club)||t.id===w.owner21?.active);
  const confidence=known?100:w.unemployed20?0:modUiTransferTerms.scouting20(w,p);
  const [low,high,rating]=modUiTransferTerms.guess20(w,p,'rating',confidence);
  const [min,max]=modUiTransferTerms.guess20(w,p,'fit',confidence);
  const fit=known?modUiShared.fitness49(p.fit):(min===1?0:min)+'–'+(max===99?100:max);
  const profile=known?p.profile:modWorldMarket.profile42(w,p,confidence);
  return {p,t,known,rating,label:known?rating:low+'–'+high,fit,profile};
 });
 const five=reports.map(x=>x.rating).sort((a,b)=>b-a).slice(0,5);
 const estimated=reports.some(x=>!x.known);
 const shared=I.publicSquad49(w,team);
 const strength=five.length?(five.reduce((sum,n)=>sum+n,0)/five.length).toLocaleString('nl-NL',{minimumFractionDigits:1,maximumFractionDigits:1}):'—';
 const history=n?.history?.length?'<details><summary>Bondscoaches door de jaren</summary>'+n.history.slice().reverse().map(([y,b,g,win,r,titles])=>line15(esc(b),'S'+y,r+' Elo · '+quantity(win,'zege')+' uit '+g+' tot dan toe'+(titles?.length?' · '+esc(titles.join(', ')):''))).join('')+'</details>':'';
 const coach=w.coach===focus?'me':n?.coach?.id;
 return leaguePanel346(name(focus),buttons+(n?line15('Bondscoach',w.coach===focus?'Jij':esc(n.coach?.name||'Interim'),quantity(n.games,'interland')+' · '+quantity(n.wins,'zege')+' · '+quantity(n.goals,'goal'),coach?cabinet32.route(coach):'')+history:'')+'<div class="actions">'+jump('Interlands','Landen','Ander land')+(n?btn('landRecords49:'+focus,'Landrecords','tiny'):'')+'</div>'+explainRank49(focus,rows,all)+summary15(fixtures.filter(f=>!I.practice49(f)),focus)+
 (fixtures.some(f=>I.practice49(f)&&f.sc)?quiet('Oefeninterlands staan apart bij het programma en tellen niet mee in bovenstaande cijfers.'):'')+
 (team.roster.length<5?quiet('Te weinig inzetbare spelers. Nog '+(5-team.roster.length)+' nodig voor de basis.'):'')+'<h3>'+(w.nationalCamp?.squads[focus]?'Opgeroepen':'Verwachte selectie')+'</h3>'+
 (shared==null?'':stats15([estimated?'Beste vijf · jouw schatting':'Beste vijf · eigen ploeg',strength],
   ['Beste vijf · openbaar',shared.toLocaleString('nl-NL',{minimumFractionDigits:1,maximumFractionDigits:1})]))+
 (shared==null?(estimated?quiet('De sterkte en fitheid van onbekende spelers zijn geschat.'):''):
   '<details><summary>Wat betekenen de cijfers?</summary>'+quiet('Beide teams gebruiken voor de aftrap dezelfde openbare schatting van de beste vijf. '+
    (estimated?'Jouw schatting houdt ook rekening met wat je al weet. Bij onbekende spelers zie je een bereik voor sterkte en fitheid.':
     'Van je eigen spelers ken je de precieze sterkte en fitheid.'))+'</details>')+
 reports.map(({p,t,label,fit,profile},i)=>{
 return line15('<span class="callOrder346">'+(i+1)+'</span> '+esc(p.name),'<span class="'+modUiShared.rating346(label)+'">'+esc(label)+'</span>',esc(profile)+' · '+esc((t?.name||(free.has(p.id)?'Zonder club':'Geen bekende werkgever'))+loan(p))+'<br>'+fit+'% fit · '+quantity(p.caps15||0,'interland')+' · '+quantity(p.life20?.countryGoals||0,'goal')+
 (p.dual49?'<br>'+esc(dualLabel49(p)):'')+(p.life20?.friend49?.games?'<br>'+quantity(p.life20.friend49.games,'oefeninterland'):''),'story20:'+p.id);
 }).join('')+'<h3>Programma en uitslagen</h3>'+empty15(fixtures.map(fixtureRow).join(''),'Dit seizoen geen wedstrijden gepland.'));
 }
 if(!tours.length)return leaguePanel346('Interlands',nationalCentre(w,focus,rankingPage,fixtureRow,standingsHtml));
 const tour=tours[tour15]||tours[0],g=Math.min(group15,tour.count-1),index=tour.start+g,group=w.natGroups[index],games=all.filter(f=>f.group===index),ko=all.filter(f=>f.ko&&f.code===tour.title),winner=w.winners[tour.title];
 const direct=Math.floor(tour.places/tour.count),more=tour.places%tour.count;
 const first=direct===1?'Elke groepswinnaar gaat door.':direct?'De eerste '+direct+' van elke groep gaan door.':'';
 const best=more===1?'de beste nummer '+(direct+1)+' gaat':'de '+more+' beste nummers '+(direct+1)+' gaan';
 const route=first+(more?(first?' Ook '+best:best.replace(/^d/,'D'))+' door.':'');
 const movement=!tour.title.startsWith('Nations')?'':tour.title.endsWith(' A')?' De laatste drie dalen.':tour.title.endsWith(' C')?' De eerste drie stijgen.':' De eerste drie stijgen en de laatste drie dalen.';
 const placed=new Set(ko.flatMap(f=>[f.h,f.a]));
 const deciders=all.filter(f=>f.tie21&&f.source21===tour.title);
 // Keep upcoming decisions visible. A long history of finished tie-breaks
 // should never push the group selectors off the next few screens.
 const future=deciders.filter(f=>!f.sc),played=deciders.filter(f=>f.sc);
 const decisions=future.map(fixtureRow).join('')+(played.length?
  '<details class="decisions49"><summary>Gespeelde beslissingsduels · '+played.length+'</summary>'+played.map(fixtureRow).join('')+'</details>':'');
 const order=modWorldCompetitions.decided21(w,'intl:'+index,table(group,games,{}));
 function result(r,i){
  const rank=r.shared21?'Gedeeld '+r.shared21+'e':(i+1)+'e'+(r.decided21?' na beslissingsduel':'');
  const decision=placed.size?(placed.has(r.id)?' · Naar de eindronde':' · Uitgeschakeld'):'';
  const ledger=r.gp||r.decided21?rank+' · '+quantity(r.gp,'duel')+' · '+r.gf+' voor · '+r.ga+' tegen':'Nog niet gespeeld';
  return line15(crest(byId[r.id])+esc(name(r.id)),r.pts+' pt',ledger+decision,'focus15:'+r.id);
 }
 return leaguePanel346('Toernooien','<div class="contestTools346">'+buttons+cabinet32.entry('intl/'+tour.title)+'</div>'+tabs15('tour15',tours.map((t,i)=>[i,esc(t.title)]),tour15)+'<h3>'+esc(tour.title)+'</h3>'+
 quiet(tour.count+' groepen · '+tour.places+' plaatsen. '+route+movement)+
 '<details><summary>Bij gelijke stand</summary>'+quiet(modUiCompetitionGuide.tieOrder49+
  ' Voor dezelfde positie in verschillende groepen tellen punten, doelsaldo en doelpunten voor per duel. Bij volledige gelijkheid op de grens volgt een beslissingsduel.')+'</details>'+
 (winner?line15('Winnaar',esc(name(winner)),'','focus15:'+winner):'')+
 tabs15('part15',[[0,'Kwalificatie'],[1,'Eindronde'],[2,'Vierjarig programma']],part15)+
 (part15===0?tabs15('group15',Array.from({length:tour.count},(_,i)=>[i,'Groep '+(i+1)]),g)+order.map(result).join('')+decisions+games.map(fixtureRow).join(''):part15===1?empty15([...new Set(ko.map(f=>f.stage))].map(s=>{const ff=ko.filter(f=>f.stage===s);return '<h3>'+(ff.length===1?'Finale':'Laatste '+2*ff.length)+'</h3>'+ff.map(fixtureRow).join('')}).join(''),'Loting na de kwalificaties op '+dateLabel(w,97)+' en eventuele beslissingsduels.'):Array.from({length:4},(_,i)=>line15('S'+(w.year+i),String(2025+w.year+i)+'/'+String(2026+w.year+i).slice(-2),['EK · Copa América','Nations League · Afrika Cup · Azië Cup · Gold Cup','WK','Nations League · Afrika Cup · Azië Cup · Gold Cup'][(2026+w.year+i)%4])).join('')));
}
