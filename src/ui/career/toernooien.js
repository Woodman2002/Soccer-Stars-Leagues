function domestic15(){
 if(page15==='Coëfficiënten')return coefficients(w);
 const ff=w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div);
 const head=countries15()+'<h3>'+esc(nation)+'</h3>';
 if(page15==='Wachtkamer')return panel('Wachtkamer',head+cabinet32.entry('wait/'+nation)+(division(w,nation,4).length>=3?standingsHtml(standings(w,nation,4),4)+quiet('De kampioen promoveert rechtstreeks en de nummer twee speelt om promotie, onder voorbehoud van de licentiecontrole.'):waitingRoom(w,nation))+w.fixtures.filter(f=>f.type==='wait'&&f.code===nation||f.tie21==='wait:'+nation).map(fixtureRow).join(''));
 if(page15==='Play-offs')return panel('Promotie en degradatie',head+placementLedger11(nation)+quiet('Doorgaans wisselen de nummers één en acht van divisie. Nummer zeven speelt tegen de nummer twee van het niveau eronder. De bond verwerkt de licenties bij de seizoensovergang.')+empty15(w.fixtures.filter(f=>f.type==='playoff'&&f.code===nation).map(f=>'<h3>'+divName(f.stage)+' / '+divName(f.stage+1)+'</h3>'+fixtureRow(f)).join(''),'Indeling na het wachtkamertweeluik op '+dateLabel(w,157)+'.'));
 if(page15==='Cijfers')return panel(nation,countries15()+tiers15()+summary15(ff)+standings(w,nation,div).map(r=>club15(w.teams[r.id],r.gf+' – '+r.ga,r.w+' W · '+r.d+' G · '+r.l+' V')).join(''));
 if(page15==='Kampioenen')return panel('Kampioenen',head+tiers15()+empty15(w.history.map(h=>{
 const winner=Object.keys(h.clubs||{}).find(id=>archivedClub11(id)?.country===nation&&h.clubs[id].division===div&&h.clubs[id].place===1);
 return winner?club15(archivedClub11(winner),'S'+h.year,'Beker · '+esc(name(h.winners[nation]))):'';
 }).join('')));
 return competition();
}
function europe15(){
 if(page15==='Coëfficiënten')return coefficients(w);
 if(page15==='Winnaars')return panel('Europese winnaars',honours15('eu'));
 const picks=tabs15('cup15',euros.map((n,i)=>[i,['Champions','Europa','Conference'][i]]),cup15);
 const games=w.fixtures.filter(f=>f.type==='euro'&&+f.code===cup15),groups=w.euroGroups[cup15]||[];
 if(page15==='Deelnemers')return panel('Groepsloting',picks+empty15(groups.map((g,i)=>'<h3>Groep '+String.fromCharCode(65+i)+'</h3>'+g.map(id=>club15(w.teams[id],flag(LEAGUE[w.teams[id].country]),esc(w.teams[id].country))).join('')).join(''),'De eerste loting volgt aan het begin van seizoen twee.'));
 if(page15==='Prestaties'){
 const points=modWorldCompetitions.europeContribution(w);
 return panel('Europese prestaties',picks+summary15(games)+groups.flat().map(id=>club15(w.teams[id],cash(sum15(games.map(f=>f.prizes?.[f.h===id?0:f.a===id?1:2]||0))),'Prijzengeld')).join('')+'<h3>Alle toernooien · bijdrage per land</h3>'+empty15(Object.entries(points||{}).sort((a,b)=>b[1]-a[1]).map(([country,n])=>line15(flag(LEAGUE[country])+country,n.toFixed(3).replace('.',','))).join('')));
 }
 return panel('Europees voetbal',picks+cabinet32.entry('euro/'+cup15)+tournamentView(w,standingsHtml,fixtureRow,cup15));
}
function international15(){
 const focus=internationalFocus||w.coach||'n'+LEAGUE[me().country],all=w.fixtures.filter(f=>f.type==='intl'),rows=Object.entries(w.elo).sort((a,b)=>b[1]-a[1]),tours=w.tournaments||[];
 const buttons='<div class="actions">'+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen','tiny')+(w.coach?btn('nationals','Selectie kiezen','tiny'):'')+'</div>';
 if(page15==='Winnaars')return panel('Internationale winnaars',honours15('nat'));
 if(page15==='Oproepen')return panel('Interlandreizen',empty15(modWorldInternationalDuty.localPlayers45(w).filter(p=>awayOnDuty(w,p)).map(p=>line15(flag(p.nat)+esc(p.name),dateLabel(w,w.nationalCamp.end),'Uiterlijk terug na')).join(''),'Nu geen spelers op interlandreis.')+
 '<h3>Oproepen per periode</h3>'+empty15((w.calls15||[]).map(c=>line15('S'+c.year+' · '+dateLabel(c,c.start)+' – '+dateLabel(c,c.end),c.players.length,c.players.map(p=>flag(p.nat)+esc(p.name)+(p.hurt16?' (afgemeld)':p.sub16?' (vervanger)':'')).join(' · '))).join(''))+
 '<h3>Verplaatste wedstrijden</h3>'+empty15(w.fixtures.filter(f=>f.originalDay&&owned(f)).map(f=>quiet(dateLabel(w,f.originalDay)+' → '+dateLabel(w,f.day))+fixtureRow(f)).join('')));
 if(page15==='Landen'||page15==='Ranglijst'){
 const regions=['',...new Set(nations.map(n=>n.k))],prev=w.history[0]?.elo;
 const list=rows.map(([id,n],i)=>({id,n,i})).filter(o=>!region15||modDataNations.byCode[o.id.slice(1)].k===region15);
 if(page15==='Landen')list.sort((a,b)=>name(a.id).localeCompare(name(b.id),'nl'));
 const page=Math.min(rankingPage,Math.floor((list.length-1)/12));
 return panel(page15,buttons+tabs15('region15',regions.map(r=>[r,r||'Alle']),region15)+list.slice(page*12,page*12+12).map(({id,n,i})=>line15((i+1)+'. '+crest(byId[id])+esc(name(id)),n+(prev?.[id]!=null?' ('+(n>prev[id]?'+':'')+(n-prev[id])+')':''),modDataNations.byCode[id.slice(1)].k,'focus15:'+id)).join('')+tabs15('rank15',Array.from({length:Math.ceil(list.length/12)},(_,i)=>[i,i+1]),page));
 }
 if(page15==='Selecties'){
 const team=modWorldInternational.callups(w)[focus],fixtures=all.filter(f=>[f.h,f.a].includes(focus)),employers=new Map(Object.values(w.teams).flatMap(t=>t.roster.map(p=>[p.id,t])));
 const n=w.globe20?.nations[focus];
 const reports=team.roster.map(p=>{
  const t=employers.get(p.id);
  const known=w.coach===focus||t&&((!w.unemployed20&&t.id===w.club)||t.id===w.owner21?.active);
  const confidence=known?100:w.unemployed20?0:modUiTransferTerms.scouting20(w,p);
  const [low,high,rating]=modUiTransferTerms.guess20(w,p,'rating',confidence);
  const [min,max]=modUiTransferTerms.guess20(w,p,'fit',confidence);
  const fit=known?Math.round(p.fit):(min===1?0:min)+'–'+(max===99?100:max);
  const profile=known?p.profile:modWorldMarket.profile42(w,p,confidence);
  return {p,t,known,rating,label:known?rating:low+'–'+high,fit,profile};
 });
 const five=reports.map(x=>x.rating).sort((a,b)=>b-a).slice(0,5);
 const estimated=reports.some(x=>!x.known);
 const strength=five.length?(five.reduce((sum,n)=>sum+n,0)/five.length).toLocaleString('nl-NL',{minimumFractionDigits:1,maximumFractionDigits:1}):'—';
 const history=n?.history?.length?'<details><summary>Bondscoaches door de jaren</summary>'+n.history.slice().reverse().map(([y,b,g,win,r,titles])=>line15(esc(b),'S'+y,r+' punten · '+win+' zeges uit '+g+' tot dan toe · '+esc(titles.join(', ')))).join('')+'</details>':'';
 return panel(name(focus),buttons+(n?line15('Bondscoach',w.coach===focus?'Jij':esc(n.coach?.name||'Interim'),quantity(n.games,'interland')+' · '+quantity(n.wins,'zege')+' · '+quantity(n.goals,'goal'))+history:'')+jump('Interlands','Landen','Ander land')+summary15(fixtures,focus)+'<h3>'+(w.nationalCamp?.squads[focus]?'Opgeroepen':'Verwachte selectie')+' · '+(estimated?'ca. ':'')+strength+'</h3>'+
 (estimated?quiet('De sterkte van de beste vijf is een schatting. Bij spelers van buiten je eigen ploegen zie je een bereik voor rating en fitheid.'):'')+
 reports.map(({p,t,label,fit,profile},i)=>{
 return line15((i+1)+'. '+esc(p.name),label,esc(profile)+' · '+esc(t?.name||'Buiten de clubcompetities')+' · '+fit+'% fit · '+quantity(p.caps15||0,'interland')+' · '+quantity(p.life20?.countryGoals||0,'goal'),'story20:'+p.id);
 }).join('')+'<h3>Programma en uitslagen</h3>'+empty15(fixtures.map(fixtureRow).join(''),'Dit seizoen geen wedstrijden gepland.'));
 }
 if(!tours.length)return panel('Interlands',nationalCentre(w,focus,rankingPage,fixtureRow,standingsHtml));
 const tour=tours[tour15]||tours[0],g=Math.min(group15,tour.count-1),index=tour.start+g,group=w.natGroups[index],games=all.filter(f=>f.group===index),ko=all.filter(f=>f.ko&&f.code===tour.title),winner=w.winners[tour.title];
 return panel('Toernooien',buttons+cabinet32.entry('intl/'+tour.title)+tabs15('tour15',tours.map((t,i)=>[i,t.title.replace('Nations League','NL')]),tour15)+'<h3>'+esc(tour.title)+'</h3>'+
 quiet(tour.count+' groepen · '+tour.places+' plaatsen. Eerst de groepspositie. Daarna punten, saldo en goals per duel. Bij volledige gelijkheid op de grens volgt een beslissingsduel.'+(tour.title.startsWith('Nations')?' Drie stijgers en dalers waar mogelijk.':''))+
 all.filter(f=>f.tie21&&f.source21===tour.title).map(fixtureRow).join('')+
 (winner?line15('Winnaar',esc(name(winner)),'','focus15:'+winner):'')+
 tabs15('part15',[[0,'Kwalificatie'],[1,'Eindronde'],[2,'Cyclus']],part15)+
 (part15===0?tabs15('group15',Array.from({length:tour.count},(_,i)=>[i,'G'+(i+1)]),g)+modWorldCompetitions.decided21(w,'intl:'+index,table(group,games,{})).map(r=>line15(crest(byId[r.id])+esc(name(r.id)),r.pts+' pt',quantity(r.gp,'duel')+' · '+r.gf+' – '+r.ga,'focus15:'+r.id)).join('')+games.map(fixtureRow).join(''):part15===1?empty15([...new Set(ko.map(f=>f.stage))].map(s=>{const ff=ko.filter(f=>f.stage===s);return '<h3>'+(ff.length===1?'Finale':'Laatste '+2*ff.length)+'</h3>'+ff.map(fixtureRow).join('')}).join(''),'Loting na de kwalificaties op '+dateLabel(w,97)+' en eventuele beslissingsduels.'):Array.from({length:4},(_,i)=>line15('S'+(w.year+i),2025+w.year+i,['EK · Copa América','Nations League · Afrika Cup · Azië Cup · Gold Cup','WK','Nations League · Afrika Cup · Azië Cup · Gold Cup'][(2026+w.year+i)%4])).join('')));
}
