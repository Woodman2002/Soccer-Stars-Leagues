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
// The end card combines every sporting achievement. The next European
// draw is still conditional on the *next* registration review.
function closing49(w,t,move){
 if(!w.finished||w.custom||!t)return null;
 const K=modWorldCompetitions,tiers=w.pyramid?.[t.country],table=tiers?.[t.division];
 const place=(table?.indexOf(t.id)??-1)+1,contested=table?.length>=2;
 const moments=[];
 if(place===1&&contested)moments.push({kind:'title',text:t.division===0?'Landskampioen':t.division===4?'Winnaar wachtcompetitie':'Kampioen '+K.divName(t.division)});
 if(move.up&&place&&(t.division!==4||contested))moments.push({kind:'up',text:'Sportieve promotie naar '+K.divName(t.division-1)});
 else if(move.down&&place)moments.push({kind:'down',text:'Sportieve degradatie naar '+(t.division===3?'de wachtkamer':K.divName(t.division+1))});
 for(const [title,winner] of Object.entries(w.winners))if(winner===t.id)moments.push({kind:'cup',text:title===t.country?'Beker '+title:title});
 const complete=Object.keys(K.initialCo).every(country=>w.pyramid?.[country]);
 const ticket=complete?K.euros[K.qualifying28(w).findIndex(ids=>ids.includes(t.id))]||null:null;
 let detail='';
 if(ticket){
  moments.push({kind:'europe',text:ticket+' · groepsfase'});
  detail='De inschrijvingscontrole op '+fullDay49(w,w.year+1,17)+' bepaalt of het Europese ticket geldig blijft.';
 }else if(complete&&!K.europeanEligible44(w,t.id)){
  detail='Geen Europees ticket. De club is niet toegelaten tot Europees voetbal in S'+(w.year+1)+'.';
 }
 return {moments,highlights:moments.map(m=>m.text),ticket,detail,place,contested};
}
function rules44(w,cl){
 const next=cl+1;
 return '<p>'+(cl===1?'De kampioen gaat':('De eerste '+cl+' clubs gaan'))+' naar de Champions League (CL). De bekerwinnaar gaat naar de Europa League (EL), ook uit een lagere divisie.</p>'+
  '<p>Heeft de bekerwinnaar al een CL-plaats? Dan gaat nummer '+next+' naar de EL en nummer '+(next+1)+' naar de Conference League (CC).</p>'+
  '<p>Wint nummer '+next+' zelf de beker? Dan speelt die club EL en gaat nummer '+(next+1)+' naar de CC. Wint een lager geplaatste club, dan speelt nummer '+next+' CC.</p>'+
  (cl===1?'<p>Wint nummer 4 de beker? Dan gaat nummer 4 naar de Europa League en nummer 2 naar de Conference League.</p>':'')+
  '<p>Alleen toegelaten clubs tellen mee. Zonder toegelaten bekerwinnaar gaat het EL-ticket naar de hoogst geëindigde club zonder CL-ticket.</p>'+
  '<p>De bond controleert de inschrijving op '+fullDay49(w,w.year+1,17)+'. Valt een club uit, dan schuiven de andere clubs volgens dezelfde regels door. Is er geen vervanger in eigen land, dan telt de rangorde van de landen bij de verdeling.</p>';
}
function europeanPlaces(w,country){
 const pos=ranking(w).findIndex(row=>row.country===country);
 if(pos<0)return '';
 const [cl,el,co]=slots[pos],winner=w.teams[w.winners?.[country]];
 const cup=winner?.country===country?'<p>Bekerwinnaar · '+esc(winner.name)+
   (modWorldCompetitions.europeanEligible44(w,winner.id)?'':' · niet toegelaten')+'</p>':
   '<p>De bekerwinnaar is nog onbekend. De markeringen in de stand zijn voorlopig.</p>';
 const year=2026+w.year;
 return '<details class="qualification"><summary>Europese plaatsen voor S'+(w.year+1)+' · '+year+'/'+String(year+1).slice(-2)+'</summary>'+
  '<p>'+esc(country)+' staat op plaats '+(pos+1)+' in de coëfficiëntenlijst. '+cl+' CL · '+el+' EL · '+co+' Conference League.</p>'+cup+rules44(w,cl)+btn('go15:Competities:Coëfficiënten','Bekijk de landenlijst','tiny')+'</details>';
}
// The licence flag in a closed year describes the first allocation. A
// restarted club can subsequently enrol. Never edit that historic decision
// or infer a return from a club's division several seasons later.
function admission49(w,h,id){
 const record=h.clubs?.[id];
 if(record?.admitted42!==false||!w)return record;
 const year=h.year+1;
 const successor=w.history?.find(y=>y.year===year)?.clubs?.[id];
 const current=w.year===year;
 const pending=current&&w.day<=17&&w.registered42!==year;
 const active=current&&!pending&&w.fixtures?.some(f=>['league','wait','cup','playoff'].includes(f.type)&&[f.h,f.a].includes(id));
 const entered=successor?.unregistered49?null:successor?.division??(active?w.teams?.[id]?.division:null);
 if(entered==null)return pending?{...record,provisional49:true}:record;
 return {...record,next:entered,admitted42:true,rejoined49:true};
}
function archiveLines49(w,h,id){
 // The annual accounts are public. The board's internal wage and risk
 // calculations are private, including after relegation and a job change.
 const record=h.clubs?.[id];
 if(record?.policy11&&(!w||!modWorldDeals.controls42(w,id))){
  const {policy11,...published}=record;
  h={...h,clubs:{[id]:published}};
 }
 const r=admission49(w,h,id);
 if(!r||r.unregistered49){
  const estate=w?.estates22?.find(e=>e.id===id&&e.year===h.year);
  let decision;
  if(estate){
   const when=Number.isInteger(estate.day)?' op '+modWorldCareer.dateLabel(h,estate.day):'';
   const next=estate.closed?' De club is opgeheven.':estate.restarted43===h.year+1?' Doorstart in seizoen '+estate.restarted43+'.':'';
   decision='Failliet verklaard'+when+'.'+next;
  }
  const lines=modWorldSeasonRecord.archiveLines(h,id,decision);
  if(lines.length)return lines;
  const exit=w?.withdrawals22?.find(x=>x.club===id&&x.year===h.year);
  const closedNow=w?.finished&&w.year===h.year;
  if(exit&&!exit.unregistered49)lines.push('Teruggetrokken uit '+modWorldCompetitions.divName(exit.division)+' op dag '+exit.day+'.');
  else if(h.heritage42?.[id]?.preparing49===true||w?.teams?.[id]?.founded21?.wait42===h.year)
   lines.push('Vrijwillig opbouwjaar. Geen eindklassering.');
  else if(exit?.unregistered49||modWorldSeasonRecord.unranked49(h,id)||closedNow&&w.teams?.[id]?.pending22)
   lines.push('Niet ingeschreven voor de competitie. Geen eindklassering.');
  if(decision)lines.push(decision);
  return lines;
 }
 if(!r.rejoined49&&!r.provisional49)return modWorldSeasonRecord.archiveLines(h,id);
 const lines=modWorldSeasonRecord.archiveLines({...h,clubs:{[id]:{...r,admitted42:true}}},id);
 lines.splice(1,0,r.provisional49?'Inschrijving nog niet bevestigd':
  'Alsnog ingeschreven in S'+(h.year+1)+' · '+modWorldCompetitions.divName(r.next));
 return lines;
}
// A waiting club may have no remaining dates for very different reasons.
function emptyProgramme49(w,t){
 if(w.custom||!t||t.division!==4)return '';
 const open=w.day<=17&&w.registered42!==w.year&&!w.finished;
 const isMine=f=>[f.h,f.a].includes(t.id);
 const fixtures=w.fixtures.filter(f=>!f.withdrawn22&&isMine(f));
 const again='Volgend seizoen toetst de bond de inschrijving opnieuw.';
 if(t.pending22){
  if(t.withdrawn22===w.year){
   const exit=w.withdrawals22?.find(x=>x.club===t.id&&x.year===w.year);
   const state=exit?.unregistered49?'Niet ingeschreven. Failliet verklaard op dag '+exit.day+'.':'De club is teruggetrokken.';
   return state+(t.founded21?' De club is opgeheven.':' '+again);
  }
  if(t.founded21?.wait42===w.year)return 'Dit is een opbouwjaar zonder officiële duels. '+again;
  return open?'De club wacht op toelating. De bond controleert de inschrijving op '+fullDay49(w,w.year,17)+'.':
   'Geen toelating tot de wachtcompetitie of de beker. '+again;
 }
 if(fixtures.some(f=>!f.sc&&f.type!=='friendly'))return '';
 const other=division(w,t.country,4).length>=2;
 const wait=fixtures.filter(f=>f.type==='wait');
 const cup=fixtures.filter(f=>f.type==='cup').at(-1);
 const playoff=fixtures.find(f=>f.type==='playoff');
 if(!other)return 'Er is geen andere toegelaten wachtclub. Er volgt geen promotieduel. '+again;
 if(!wait.length)return 'Het wachtprogramma ontbreekt voor een ingeschreven club. Controleer de loting en bewaar de vorige back-up. '+again;
 if(!playoff&&w.day<=157&&!w.pyramid?.[t.country])return 'De bond stelt na de laatste uitslagen de play-offs vast.';
 if(playoff?.winner===t.id)return 'De play-off is gewonnen. De licentiecontrole bepaalt de definitieve indeling.';
 if(cup?.winner===t.id&&cup.stage<5)return 'De volgende bekerloting volgt na deze ronde.';
 const out=cup&&cup.winner!==t.id?'Uitgeschakeld in de beker. ':'';
 return out+(playoff?'De play-off is verloren. ':'Het wachtprogramma is afgelopen. ')+again;
}
// Same ordering as classify21. Only sporting boundaries relevant to the
// competition in question trigger an extra match.
const tieOrder49='Eerst tellen punten, doelsaldo en doelpunten voor. Nog gelijk? Dan tellen dezelfde cijfers uit de onderlinge duels.';
function waitingRoom(w,country,standingsHtml=null){
 const clubs=division(w,country,4);
 const restart=t=>t.licence?.restarted43===w.year?'<small>Doorstart</small>':'';
 const teamLink=t=>btn('clubview:'+t.id,crest(t)+'<span>'+esc(t.name)+restart(t)+'</span><span aria-hidden="true">›</span>','row waitClub346');
 if(!clubs.length)return '<p>Er zijn geen ingeschreven wachtclubs. Er is dit seizoen geen promotie naar of degradatie uit divisie 4.</p>';
 if(clubs.length===1){
  const t=w.teams[clubs[0]];
  return teamLink(t)+'<p>Er is één ingeschreven wachtclub. Zonder tegenstander zijn er geen titel en geen promotie. Alle clubs uit divisie 4 kunnen zich rechtstreeks handhaven.</p>';
 }
 const playoff=division(w,country,3).length>=7;
 const games=w.fixtures.filter(f=>f.type==='wait'&&f.code===country&&!f.withdrawn22);
 const missing='Er is geen nummer zeven in divisie vier. Daardoor vervalt de play-off.';
 // Withdrawals can leave two clubs playing the remains of a group.
 if(clubs.length>=3||games.some(f=>f.pool21)){
  const pairs=new Set(games.map(f=>f.h+'/'+f.a));
  const twice=games.some(f=>pairs.has(f.a+'/'+f.h));
  const rule=(twice?'Iedereen speelt uit en thuis.':'Iedereen speelt één keer tegen elke andere club.')+
   ' Nummer één verdient rechtstreeks promotie. '+(playoff?'Nummer twee speelt tegen nummer zeven van divisie vier.':missing)+
   ' De licentiecontrole beslist over toelating en eventuele vrije plaatsen. '+tieOrder49+' Nog geen verschil? Dan volgt een beslissingsduel.';
  const rows=modWorldCompetitions.standings(w,country,4);
  if(standingsHtml)return '<p>'+rule+'</p>'+standingsHtml(rows,4);
  return '<p>'+rule+'</p>'+rows.map((a,i)=>{
   const team=w.teams[a.id];
   return '<div class="row">'+(a.shared21?a.shared21+'=':i+1)+crest(team)+'<b class="grow">'+esc(team.name)+restart(team)+'<small>'+modUiShared.quantity(a.gp,'duel')+' · '+a.gf+'–'+a.ga+'</small></b><strong>'+a.pts+' pt</strong>'+btn('clubview:'+a.id,'Club')+'</div>';
  }).join('');
 }

 return '<div class="list">'+clubs.map(id=>teamLink(w.teams[id])).join('')+'</div><p>De winnaar van het tweeluik verdient rechtstreeks promotie. De totaalscore telt. Bij een gelijke stand na de return volgen verlenging en zo nodig strafschoppen. '+(playoff?'De andere club speelt tegen nummer zeven van divisie vier.':missing)+' Voor beide clubs geldt de licentiecontrole.</p>';
}
// The July openings, qualification year and European season are three
// different moments. Show a live five-year projection separately. Neither
// rendering nor switching tabs changes entries or the pending qualification.
const season44=y=>String(2025+y)+'/'+String((2026+y)%100).padStart(2,'0');
function finalRanks44(h,selected){
 if(!h.countries44)return '';
 const points=n=>n.toFixed(3).replace(/0$/,'').replace('.',',');
 const dates='De eindstand van '+season44(h.year)+' bepaalt welke plaatsen clubs in '+season44(h.year+1)+' verdienen voor Europees voetbal in '+season44(h.year+2)+'.';
 return '<div class="coef44"><section><details class="yearTable44"><summary>Coëfficiëntenlijst · '+season44(h.year)+'</summary><p>'+dates+'</p>'+
  (h.countries44[0][2]===null?'<p>Er waren geen Europese wedstrijden. De punten bleven staan.</p>':'')+
  '<ol class="ranks44">'+h.countries44.map(([country,total,added,cl,el,cc],i)=>
   '<li class="tier44-'+cl+(country===selected?' myCountry44':'')+'"><b>'+(i+1)+'</b><div>'+flag(LEAGUE[country])+esc(country)+'</div><strong>'+points(total)+'</strong><div>'+
   [cl+' CL',el+' EL',cc+' CC'].map((n,k)=>'<span class="cup44 cup44-'+k+'">'+n+'</span>').join('')+'</div>'+
   (added===null?'':'<small>Dit seizoen verdiend · '+points(added)+'</small>')+'</li>').join('')+'</ol></details></section></div>';
}
function coefficients(w,focus){
 const rows=ranking(w),lastYear=w.year-1;
 const start=modWorldCompetitions.initialCo;
 const atStart=w.co.length===5&&w.co.every(y=>rows.every(r=>y[r.country]===start[r.country]));
 const played=Math.min(5,Math.max(0,lastYear-1)+Number(!atStart&&w.year===2));
 const selected=focus??w.teams?.[(!w.unemployed20&&w.club)||w.owner21?.active]?.country;
 const index=rows.findIndex(r=>r.country===selected);
 const season=season44;
 const fmt=(n,d=2)=>Number(n).toFixed(d).replace('.',',');
 const num=n=>fmt(n,3).replace(/0$/,'');
 const active=c=>c===selected?' class="myCountry44"':'';
 const land=c=>flag(LEAGUE[c])+'<span>'+esc(c)+'</span>';
 const labels=['CL','EL','CC'];
 const tags=i=>slots[i].map((n,k)=>'<span class="cup44 cup44-'+k+'">'+n+' '+labels[k]+'</span>').join('');
 const total=i=>slots[i].reduce((a,b)=>a+b,0);
 const timeline=(y,title)=>'<div class="time44"><div><b>'+title+'</b><span>Landenlijst</span></div><div><b>'+season(y)+'</b><span>Plek verdienen</span></div><div><b>'+season(y+1)+'</b><span>Europa in</span></div></div>';
 const summary='<section class="summary44"><div>'+(index===-1?'<span>Europese clubs</span><strong>'+rows.length+' landen</strong><span>Vijf seizoenen</span>':
  '<span>'+esc(selected)+'</span><strong>'+(index+1)+'e van '+rows.length+'</strong><span>'+num(rows[index].points)+' punten</span>')+'</div><div><span>Te verdienen in '+season(w.year)+'</span><strong>'+(index===-1?'3 tot 5':total(index))+' plaatsen</strong><span>'+(index===-1?'Per land':slots[index].map((n,i)=>n+' '+labels[i]).join(' · '))+'</span></div></section>';
 const live=europeContribution(w);
 const projected=live?ranking({seed:w.seed,year:w.year+1,co:[...w.co.slice(-4),live]}):null;
 const preview='<details class="live44"><summary>Vooruitblik op '+season(w.year+1)+'</summary>'+timeline(w.year+1,season(w.year))+
  (live?'<p>De oudste bijdrage valt weg. De punten uit '+season(w.year)+' tellen mee zodra dit seizoen is afgesloten. Tot dan kan deze stand veranderen.</p><ol>'+projected.map((r,i)=>{
   const old=rows.findIndex(x=>x.country===r.country);
   return '<li'+active(r.country)+'><b>'+(i+1)+'</b><div>'+land(r.country)+'<small>Erbij '+num(live[r.country])+' · eraf '+num(w.co.at(-5)?.[r.country]||0)+'</small></div><div>'+num(r.points)+'<small>'+(old===i?'Gelijk':old>i?'↑ '+(old-i):'↓ '+(i-old))+' · '+total(i)+' plaatsen</small></div><div class="split44">'+tags(i)+'</div></li>';
  }).join('')+'</ol>':w.year===1?'<p>De eerste Europese duels zijn in 2027/28. De startlijst geldt daarom ook voor de plaatsen die je in 2027/28 kunt verdienen voor 2028/29.</p>':'<p>De Europese groepen zijn nog niet ingedeeld. Na de loting zie je hier de voorlopige stand.</p>')+'</details>';
 const history='<details><summary>Opbouw per land en seizoen</summary><p>Elk afgesloten Europees seizoen vervangt de oudste bijdrage. Bij een gelijke som telt eerst het recentste verschil. Is ook dat gelijk, dan volgt loting.</p>'+
  rows.map(r=>'<div class="contributions44" data-contribution346="'+LEAGUE[r.country]+'"><b>'+land(r.country)+'</b><div>'+w.co.slice(-5).map((y,i)=>'<span><small>'+(i<Math.min(5,w.co.length)-played?'Start':season(lastYear-Math.min(5,w.co.length)+1+i))+'</small>'+num(y[r.country]||0)+'</span>').join('')+'</div></div>').join('')+'</details>';
 const list='<section><h2>Coëfficiëntenlijst</h2><p>De landenlijst bepaalt hoeveel clubs per land naar de Champions League (CL), Europa League (EL) en Conference League (CC) mogen. De laatste vijf Europese seizoenen tellen mee. De plaatsen voor dit seizoen liggen vast. Nieuwe resultaten tellen mee voor de volgende verdeling.</p>'+
  (w.year===2&&atStart?'<p>Er waren nog geen Europese duels in 2026/27. De startlijst geldt dus ook voor 2027/28.</p>':'')+
  timeline(w.year,w.year>1?season(lastYear):'Startlijst')+
  '<p class="cap44">Punten over 5 seizoenen · plaatsen '+season(w.year)+'</p><ol class="ranks44">'+rows.map((r,i)=>
   '<li class="tier44-'+slots[i][0]+(r.country===selected?' myCountry44':'')+'"'+(r.country===selected?' aria-current="true"':'')+'><b>'+(i+1)+'</b><div>'+btn('division346:'+LEAGUE[r.country],land(r.country),'countryLabel346')+
   '</div><strong>'+btn('contribution346:'+LEAGUE[r.country],num(r.points),'countryPoints346')+'</strong><div>'+tags(i)+'</div></li>').join('')+'</ol>'+
  '<div class="key44">'+modWorldCompetitions.euros.map((name,i)=>'<span><span class="cup44 cup44-'+i+'">'+labels[i]+'</span> '+esc(name)+'</span>').join('')+'</div>'+preview+history+'</section>';
 const markets=modWorldFinance.tvTable44(w).slice().sort((a,b)=>b.index-a.index);
 const market='<section><h2>Tv-markt per land</h2><p>Gemiddeld vast tv-geld per club in de hoogste divisie. Bij 1,00 ontvangt een club het gemiddelde van de acht landen. De laatste kolom laat zien hoeveel de index sinds de start is veranderd.</p>'+
  '<table class="tv44"><thead><tr><th>Land</th><th>Tv-markt</th><th>Sinds start</th></tr></thead><tbody>'+markets.map(r=>{
   const diff=r.start==null?null:r.index-r.start;
   const shift=diff==null?'–':diff===0?'=':Math.abs(diff)<.01?(diff>0?'↑':'↓')+' &lt; 0,01':(diff>0?'+':'−')+fmt(Math.abs(diff));
   return '<tr'+active(r.country)+'><td>'+land(r.country)+'<small>'+(r.clubs?modUiShared.cash(Math.round(r.amount*1000)/1000):'Geen clubs')+'</small></td><td><b>'+fmt(r.index)+'</b></td><td>'+shift+'</td></tr>';
  }).join('')+'</tbody></table><details><summary>Waarom verandert het tv-geld?</summary><p>De sterkte van de competitie en het bereik van de clubs veranderen de bedragen. Europese zeges tegen buitenlandse clubs verhogen het landelijke deel, nederlagen verlagen het. De laatste vijf Europese seizoenen tellen mee.</p><p>Dit zijn brutobedragen vóór een eventuele afdracht aan een investeerder. Andere landen kunnen ook groeien. Je index kan dus zakken terwijl je meer geld krijgt.'+
  (markets.some(r=>r.start==null)?' Een streepje betekent dat de startwaarde ontbreekt.':'')+'</p></details></section>';
 const places='<section><h2>Plaatsen per positie</h2><table class="places44"><thead><tr><th>Land op lijst</th><th>CL</th><th>EL</th><th>CC</th></tr></thead><tbody>'+
  [[0,2],[2,6],[6,8]].map(([start,end])=>{
   const cl=slots[start][0];
   return '<tr'+(index>=start&&index<end?' class="myCountry44"':'')+'><td><b>'+(start+1)+'–'+end+'</b><span>'+rows.slice(start,end).map(r=>flag(LEAGUE[r.country])).join('')+'</span></td><td>'+(cl===1?'1':'1–'+cl)+'</td><td>Beker</td><td>Volgende</td></tr>';
  }).join('')+'</tbody></table><p>De bekerwinnaar gaat naar de Europa League, ook vanuit een lagere divisie. Speelt de winnaar al Champions League of mag de club niet meedoen? Dan gaat de EL-plaats naar de hoogst geëindigde club die nog geen plaats heeft. De volgende club krijgt de Conference-plaats.</p>'+
  '<details><summary>Voorbeeld voor plek 7 of 8</summary><p>De kampioen gaat naar de CL. Wint nummer 5 de beker, dan speelt nummer 5 EL en nummer 2 CC. Wint de kampioen de beker, dan speelt nummer 2 EL en nummer 3 CC. Wint nummer 2 de beker, dan is die verdeling hetzelfde.</p><p>Alle deelnemers moeten door de licentie- en inschrijvingscontrole komen.</p></details></section>';
 const scores='<section><h2>Zo verdien je punten</h2><table class="points44"><thead><tr><th>Per club</th><th>CL</th><th>EL</th><th>CC</th></tr></thead><tbody>'+
  [['Winst','2','1,2','0,7'],['Gelijkspel','1','0,6','0,35'],['Deelname','+2','–','–'],['Halve finale','+2','+1','+0,5'],['Finale','+2','+1','+0,5'],['Winnaar','+2','+1','+0,5']].map(([label,...a])=>'<tr><td>'+label+'</td>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+
  '</tbody></table><p>Ook de knock-outduels tellen mee. Een duel met een strafschoppenserie telt als gelijkspel. We delen alle punten van het land door het aantal deelnemende clubs en ronden één keer af op drie decimalen.</p></section>';
 return '<div class="coef44">'+summary+list+market+places+scores+'</div>';
}

return {tieOrder49,closing49,emptyProgramme49,archiveLines49,admission49,finalRanks44,coefficients,europeanPlaces,waitingRoom,zone};
})();
