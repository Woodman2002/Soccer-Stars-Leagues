function fixtureRow(f){
 const rivalry=modUiRivalry.label(w,f);
 const repeats=rivalry&&[f.h,f.a].every(id=>rivalry.includes(name(id)));
 const inCompetition=['Competities','Europa','Interlands','Statistieken'].includes(tab);
 const label=(id,logo)=>{
  const text=(logo||inCompetition?crest(w.teams[id]||byId[id]):'')+esc(name(id));
  if(inCompetition&&w.elo?.[id]!=null&&id.startsWith('n'))return btn('focus15:'+esc(id),text,'inlineClub345');
  return w.teams[id]||w.defunct22?.[id]?btn('clubview:'+esc(id),text,'inlineClub345'):text;
 };
 const score='<b>'+(f.sc?f.sc.join('–')+(f.aggregate?' · totaal '+f.aggregate.join('–'):'')+(f.pens?' · '+f.pens.join('–')+' ns':'')+(f.ko&&f.winner?' ✓':''):'–')+'</b>';
 const title=f.stats?'Cijfers':'Uitslag';
 const result=f.sc&&inCompetition?btn('report:'+f.id,score+'<small>'+title+'</small>','scoreCard346'):
  score+(f.sc?btn('report:'+f.id,title,'tiny'):'');
 return '<div class="row fixtureRow49"><div class="grow"><b>'+label(f.h,true)+(inCompetition?'<span class="pairDash346"> – </span>':' – ')+label(f.a,false)+'</b><small>'+esc(dateLabel(w,f.day))+' · '+esc([repeats?'Rivalenduel':rivalry,fixtureName(f)].filter(Boolean).join(' · '))+(f.type==='euro'?' · '+(f.stage<3?'Poule '+String.fromCharCode(65+f.group):f.stage===5?'Finale':'Halve finale'):'')+(f.forfeit14?' · reglementair':'')+(f.type==='league'&&f.withdrawn22?' · telt niet mee voor de stand':'')+(f.postponedFor?' · verplaatst wegens interlands':'')+(f.resolution&&!f.forfeit14?' · '+esc(f.resolution)+(f.winner?' · '+esc(name(f.winner)):''):'')+'</small></div>'+result+'</div>';
}
let guideStep=null,pausedFixture49=null;
const continuing49=f=>!!f&&pausedFixture49?.id===f.id&&pausedFixture49.year===w.year;
function playLabel49(f,label){
 return continuing49(f)?modWorldDeals.ownerMatch21(w,f)?'Verder kijken':'Duel hervatten':label;
}
function simulationNote49(f){
 return f?modUiShared.simulationHint49(continuing49(f),modWorldDeals.ownerMatch21(w,f)):'';
}
async function openCareer(world,view='Overzicht',firstGuide=false){
 guideStep=firstGuide?0:null;
 pausedFixture49=null;
 places31.clear();migrate16(world);modWorldFacilities.migrate(world);modWorldPrestige.start(world);modWorldDeals.init17(world,true);modWorldDeals.init20(world);modWorldAbroad.migrate42(world);hall32.sync(world);modWorldCoachTalk.migrate(world);w=world;deskFilter22='free';deskPage22=0;search22='';proposed22=null;ownerSelected21='';ownerCountry21='';ownerStaff21='';coachView22={};trail=[];location20=level20=filter20=query20='';page20=pick20=0;scout20={};compare29=[];opponent29='';draft29=null;page15=routes(view)[0]?.[0]||'';tour15=cup15=group15=part15=year15=0;mail15='Alles';sort15=filter15=region15=bid15='';if(!w.custom)modWorldBoard.clubObjective(w);office='Bestuur';roundMode='Stand';round=null;marketFilter='all';marketSort='fit';transferSection='Markt';calendarMode='upcoming';internationalFocus='';rankingPage=0;archiveYear=null;archiveClub=w.club;marketMinima={};marketDetail={};selectedDay=null;marketNeed='';marketWage='';marketFee='';marketPage=0;marketText='';marketCountry='';tab=view;nation=me().country;div=Math.min(3,me().division);compTab='Stand';
 const pending=ownPending(w);
 if(pending){
  const game=await read('match/'+world.id);
  if(world!==w)return;
  if(game?.worldId===w.id&&game.year===w.year&&game.fid===pending.id)pausedFixture49={id:game.fid,year:game.year};
 }
 render();window.scrollTo(0,0);
}
function placementLedger11(nation,tier=null){
 if(!nation||w.custom)return '';
 const places=(w.placements11||[]).filter(q=>q.country===nation&&(tier==null||q.from===tier||q.to===tier));
 const exits=(w.withdrawals22||[]).filter(x=>x.year===w.year&&(tier==null||x.division===tier)&&w.teams[x.club]?.country===nation);
 const dates=[...new Set(places.map(q=>q.year))].sort((a,b)=>b-a);
 const list=year=>places.filter(q=>q.year===year).map(q=>
  '<li><b>'+esc(name(q.id))+'</b><span>'+esc(q.reason)+(q.source&&q.source!==q.id&&w.teams[q.source]?' · '+esc(name(q.source)):'')+'</span></li>').join('');
 const archive=dates.slice(1).map(y=>'<details><summary>Seizoen '+y+'</summary><ul>'+list(y)+'</ul></details>').join('');
 const removed=exits.map(e=>'<li><b>'+esc(name(e.club))+' · dag '+e.day+'</b><span>'+(e.unregistered49?'Failliet verklaard. De club was niet ingeschreven.':'Uit de competitie. De gespeelde wedstrijden blijven in het archief en tellen niet mee voor deze stand.')+'</span></li>').join('');
 return '<details class="placements11"'+(exits.length?' open':'')+'><summary>Licenties en indeling · '+(exits.length+places.length)+'</summary>'+
  '<p>De stand telt behaalde punten min de aftrek van dit seizoen. Bij aanhoudende wanbetaling volgt na toetsing maximaal zes punten aftrek. In de wachtkamer kan de hogere licentie vervallen. Een financiële degradatie of een faillissement neemt eerst de gewone degradatieplaats in. De kampioen en de winnaar van de play-off behouden hun recht bij een geldige licentie. Extra plaatsen gaan op volgorde van de eindstand naar gerechtigden één niveau lager. Zijn die er niet, dan spelen minder clubs uit en thuis. Inschrijving vereist vijf inzetbare spelers, stadion, trainingsveld en medische zorg vóór dag 18.</p>'+
  (removed?'<ul>'+removed+'</ul>':'')+(dates.length?'<h4>Seizoen '+dates[0]+'</h4><ul>'+list(dates[0])+'</ul>'+archive:'')+'</details>';
}
function formGuide31(rows,fixtures){
 const games=fixtures.filter(f=>f.sc).sort((a,b)=>a.day-b.day);
 if(!games.length)return '';
 return '<details class="guide31"><summary>Vorm per club · laatste vijf</summary><small>Nieuwste rechts · winst, gelijk of verlies</small>'+rows.map(r=>{
  const games5=games.filter(f=>f.h===r.id||f.a===r.id).slice(-5);
  return btn((r.id.startsWith('n')&&modDataNations.byCode[r.id.slice(1)]?'focus15:':'clubview:')+esc(r.id),crest(w.teams[r.id]||byId[r.id])+'<span>'+esc(name(r.id))+'</span>'+games5.map(f=>{
   const i=f.h===r.id?0:1,d=f.sc[i]-f.sc[1-i],key=f.forfeit14?.double||d<0?'V':d>0?'W':'G';
   return '<b class="g'+key+'" aria-label="'+esc(name(f.h)+' '+f.sc.join('–')+' '+name(f.a))+'">'+key+'</b>';
  }).join(''),'formrow31');
 }).join('')+'</details>';
}
function standingsHtml(rows,tier=null,compact=false,groupGames=null){
 const marks=new Map(),club=w.teams[rows[0]?.id],nation=club?.country;
 const hasRelegation=tier!=null&&tier<4&&nation&&division(w,nation,tier+1).length>=2;
 const hasPlayoff=tier>0&&nation&&division(w,nation,tier-1).length>=7;
 const K=modWorldCompetitions,rank=tier!=null&&!w.custom?ranking(w).findIndex(x=>x.country===nation):-1;
 let tickets=[];
 if(rank>=0){
  // The cup may be won below the top flight. Before the final tables,
  // always project from division one, not from the table being viewed.
  if(Object.keys(K.initialCo).every(c=>w.pyramid?.[c]))tickets=K.qualifying28(w);
  else{
   const first=tier===0?rows:standings(w,nation,0);
   const field=K.europeanCandidates44(w,nation,first.map(r=>r.id),w.winners?.[nation]);
   tickets=K.tickets(field.order,rank,field.cup);
  }
 }
 const legend={title:'Kampioen',up:'Direct omhoog',play:'Promotieplay-off',drop:'Degradatieplay-off',down:'Direct omlaag',cl:'Champions League',el:'Europa League',co:'Conference League'};
 const symbols={title:'★',up:'↑',play:'P↑',drop:'P↓',down:'↓',cl:'CL',el:'EL',co:'CC'};
 const marker=k=>'<i aria-hidden="true" class="pos22 '+k+'">'+symbols[k]+'</i>';
 const tied=rows.some(r=>r.shared21!=null);
 // Use row numbers only before play, never for a sporting decision or a points deduction.
 const opening=tier!=null&&rows.length>1&&rows.every(r=>r.gp===0&&r.pts===0&&!r.deduction&&!r.decided21);
 const myIndex=compact?rows.findIndex(r=>r.id===w.club):-1;
 // Use the identical membership and match type as the official table.
 const roster=new Set(rows.map(r=>r.id));
 const source=groupGames||(tier!=null?w.fixtures.filter(f=>tier===4?f.type==='wait'&&f.code===nation:
  f.type==='league'&&f.code===nation+'/'+tier):w.custom?w.fixtures.filter(f=>f.type==='custom'):[]);
 const played=source.filter(f=>f.sc&&!f.withdrawn22&&roster.has(f.h)&&roster.has(f.a));
 const body=rows.map((r,i)=>{
  // Keep the original table position. Slicing first changes the zone markers.
  if(compact&&i>=3&&Math.abs(i-myIndex)>1)return '';
  const cs=[];
  if(tier!=null&&!w.custom){
   if(!i&&rows.length>1){cs.push('title');if(tier>0)cs.push('up')}
   if(i===1&&hasPlayoff)cs.push('play');
   if(hasRelegation&&i===6)cs.push('drop');
   if(hasRelegation&&i===7)cs.push('down');
   const e=tickets.findIndex(ids=>ids.includes(r.id));if(e>=0)cs.push(['cl','el','co'][e]);
  }
  // Shared ranks do not award a ticket or a relegation mark. A lower
  // division cup winner can still have an independent European ticket.
  const projected=r.shared21!=null&&rows.length>1;
  const byCup=projected&&tier>0&&r.id===w.winners?.[nation];
  for(const key of cs){
   if(!marks.has(key))marks.set(key,[]);
   if(tied)marks.get(key).push(tier>0&&key==='el'?'beker':i+1);
  }
  const visible=projected||!r.gp&&!r.decided21?cs.filter(k=>(byCup||r.id===w.winners?.[nation])&&k==='el'):cs;
  const place=opening?i+1:r.shared21??i+1;
  const own=r.id===w.owner21?.active||!w.unemployed20&&r.id===w.club;
  const desc=[(opening?'Rij ':projected?'Gedeelde plaats ':'')+place,...visible.map(k=>legend[k]),...(r.decided21?['na beslissingsduel']:[])].join(' · ');
  const matches=played.filter(f=>[f.h,f.a].includes(r.id));
  const links=matches.length&&matches.length===r.gp;
  const upcoming=!r.gp&&w.teams[r.id]&&source.some(f=>!f.sc&&!f.withdrawn22&&[f.h,f.a].includes(r.id));
  const figure=(key,value,label)=>{
   const target=links?'sport346:'+key:upcoming?'clubpage:'+r.id+':schedule':'';
   if(!target)return value;
   const title=name(r.id)+' · '+label+(upcoming?' · Programma':'');
   return '<button type="button" class="scoreLink346" data-act="'+esc(target)+'" aria-label="'+esc(title)+'">'+value+'</button>';
  };
  const deduction=r.deduction?'<small class="loss11" aria-label="Puntenaftrek '+r.deduction+'">−'+r.deduction+'</small>':'';
  const goals=r.gf+'–'+r.ga;
  // The compact home card has room for one touch target beside the club.
  // Its three values open one breakdown of the same official matches.
  const numbers=compact?
   '<td>'+figure('table','<span class="trio346"><span>'+r.gp+'</span><span>'+goals+'</span><strong>'+r.pts+'</strong></span>',
    quantity(r.gp,'duel')+' · '+r.gf+' voor, '+r.ga+' tegen · '+quantity(r.pts,'punt','punten'))+deduction+'</td>':
   '<td>'+figure('played',r.gp,'Duels '+r.gp)+'</td><td>'+figure('goals',goals,r.gf+' voor, '+r.ga+' tegen')+'</td><td>'+figure('points','<strong>'+r.pts+'</strong>','Punten '+r.pts)+deduction+'</td>';
  return '<tr class="'+(own?'my22':'')+'"'+(links?sportSource346(matches,r.id,r.deduction):'')+'><td aria-label="'+esc(desc)+'"><span class="rank22">'+place+(projected&&!opening?'=':r.decided21?' ✓':'')+(visible.length?'<span class="zones49">'+visible.map(marker).join('')+'</span>':'')+'</span></td><td>'+btn((r.id.startsWith('n')&&modDataNations.byCode[r.id.slice(1)]?'focus15:':'clubview:')+esc(r.id),crest(w.teams[r.id]||byId[r.id])+'<span>'+esc(name(r.id))+'</span>','tableclub')+'</td>'+numbers+'</tr>';
 }).join('');
 const land=rows[0]?.id?.startsWith('n')&&modDataNations.byCode[rows[0].id.slice(1)];
 const key='<span>G = gespeeld</span><span>V–T = goals voor en tegen</span><span>Pt = punten</span>';
 const heading=compact?'<th aria-label="Gespeeld, doelpunten voor en tegen, punten"><span class="trio346"><span>G</span><span>V–T</span><span>Pt</span></span></th>':
  '<th aria-label="Gespeeld">G</th><th aria-label="Doelpunten voor en tegen">V–T</th><th aria-label="Punten">Pt</th>';
 return '<table class="stand22'+(compact?' compact346':'')+'"><thead><tr><th aria-label="Plaats">#</th><th>'+(land?'Land':'Club')+'</th>'+heading+'</tr></thead><tbody>'+body+'</tbody></table>'+(compact?
  (opening?quiet('Voorlopige volgorde · nog niet gespeeld'):tied?quiet('= gedeelde plaats'):''):
  '<div class="legend22">'+key+[...marks].map(([key,places])=>'<span>'+marker(key)+legend[key]+(places.length?' · '+places.join(' / '):'')+'</span>').join('')+'</div>'+
 (opening?quiet('Nog geen wedstrijden gespeeld. De nummers geven de volgorde in de lijst aan.'):tied?quiet('= gedeelde plaats. De volgorde bij gelijke stand geeft nog geen recht op een plek.'):'')+
 (rows.some(r=>r.decided21)?quiet('✓ Plaats bepaald in een beslissingsduel.'):'')+
 (tier!=null&&!w.custom?rows.filter(r=>r.deduction).map(r=>'<button class="deduct11" data-act="toezicht11:club:'+r.id+'"><span>'+esc(name(r.id))+' · '+(r.pts+r.deduction)+' − '+r.deduction+' = '+String(r.pts).replace('-', '−')+' pt</span><strong>Besluit ›</strong></button>').join('')+placementLedger11(nation,tier):''));
}
function break15(){return 7+Math.max(161,...w.fixtures.filter(f=>!['intl','friendly'].includes(f.type)).map(f=>f.day))}
function side49(f){return f?.type==='intl'?w.coach:modWorldDeals.ownerMatch21(w,f)?w.owner21.active:w.club}
function matchCard21(f,pending,derby,title){
 const club=id=>w.teams[id]||byId[id];
 const h=club(f.h),a=club(f.a);
 const league=!w.custom&&f.type==='league'&&h&&a&&h.division===a.division&&h.country===a.country&&h.division<4;
 const rows=league?standings(w,h.country,h.division):[];
 const team=id=>{
  const t=club(id),i=rows.findIndex(r=>r.id===id),r=rows[i];
  const info=r?.gp?'<span class="league21">'+(r.shared21!=null?'Gedeeld '+r.shared21+'e':(i+1)+'e')+' · '+r.pts+' pt</span>':'';
  const face=crest(t||byId[id],'ticket-crest')+'<b>'+esc(name(id))+'</b>'+info;
  return w.teams[id]?.roster?btn('clubview:'+id,face,'look21'):'<div>'+face+'</div>';
 };
 const place=f.h===side49(f)?'Thuis':f.a===side49(f)?'Uit':'Duel';
 const date=pending?'Vandaag':f.day===w.day+1?'Morgen':dateLabel(w,f.day);
 const rivalry=derby?'<strong class="derby49">'+esc(derby)+'</strong>':'';
 const final=title==='Finale';
 const competition=final||f.type==='euro'&&[3,4].includes(f.stage)?fixtureName(f):f.tie21?f.label21||f.code:programme49(f);
 const detail=competition&&title!==competition?esc(competition)+' · ':'';
 return '<div class="ticket-date'+(final?' cupDay49':'')+'"><h2>'+ico(final?'cup':'calendar')+esc(title)+'</h2><span>'+detail+'<b>'+esc(date)+'</b></span></div>'+
  '<div class="fixture-ticket">'+rivalry+'<div class="fixture-pair">'+team(f.h)+'<small class="ground21">'+place+'</small>'+team(f.a)+'</div>'+firstLeg49(f)+'</div>';
}

function invitation49(inv){
 if(!inv)return '';
 const today=inv.until===w.day,offer=modUiDesk.invitation49(w,inv);
 const team=w.teams[inv.club]||byId[inv.club];
 const role=w.owner21?.active?'<small>Trainer · '+esc(me().name)+'</small>':'';
 const reply=today?'Vandaag reageren':'Reageer t/m '+dateLabel(w,inv.until);
 return '<div class="invitation49">'+role+'<div class="inviteClub49">'+crest(team)+
  '<div><b>Oefenduel tegen '+esc(name(inv.club))+'</b><small>'+esc(offer.when)+'</small></div>'+
  '<strong>'+esc(reply)+'</strong></div>'+
  '<div class="inviteChoices49">'+offer.buttons()+'</div></div>';
}

function shortText14(f,a){
 return '<p class="danger">'+esc(name(f.h))+' · '+a.available[0]+' inzetbaar<br>'+esc(name(f.a))+' · '+a.available[1]+' inzetbaar</p><p>'+esc(a.reason)+'</p>'
}
function moment31(t,label,line){
 const lines=Array.isArray(line)?line:[line];
 const summary=lines.map(text=>'<p>'+esc(text).replace(/\bDivisie (\d+)\b/g,'Divisie&nbsp;$1')+'</p>').join('');
 return '<div class="moment31">'+crest(t)+'<small>'+esc(label)+'</small><h2>'+esc(t?.name)+'</h2>'+summary+'</div>';
}
function pulse346(t,b){
 const goal=modWorldBoard.clubObjective(w).goals[0],licence=modUiLicensing.licence346(w,t);
 const aim={rank:goal.target===1?'Kampioen':'Top '+goal.target,stay:'Handhaving',up:'Promotie',points:goal.target+' punten',europe:'Europa'}[goal.type]||goal.label;
 const stat=(act,icon,label,value,tone='',more='')=>{
  const body=ico(icon)+'<small>'+label+'</small><b class="'+tone+'">'+esc(value)+'</b>'+more;
  if(tab==='Bestuur'&&act==='go15:Bestuur:Bestuur')return btn('boardFocus346:'+icon,body,'stat31');
  return btn(act,body,'stat31');
 };
 return stat('go15:Bestuur:Bestuur','deal','Vertrouwen',b.trust+' / 100','','<progress aria-label="Bestuursvertrouwen" max="100" value="'+b.trust+'"></progress>')+
  stat('go15:Bestuur:Bestuur','target','Doelstelling',aim)+
  stat('go15:Geld:Overzicht','coins','Clubkas',amount15(t.cash),t.cash<0?'negative346':'positive346')+
  stat('go15:Geld:Toezicht','shield','Licentie'+(licence.year===w.year?'':' S'+licence.year),licence.title,licence.tone);
}
function dashboard31(pending,invite,next){
 const t=me(),rank=t.division<4?standings(w,t.country,t.division):[];
 const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const b=boardReport(w),dashboard={notice:''},alerts=decisionsToday(t,pending,invite,false,dashboard);
 const context=next&&(next.type==='intl'||modWorldDeals.ownerMatch21(w,next))?'<h2>'+esc(t.name)+' · Trainer</h2>':'';
 const stats='<section class="pulse31 core346">'+context+pulse346(t,b)+'</section>';
 const league='<section class="box346 league346">'+btn('ownLeague346',ico('cup')+'<span>Stand · '+esc(divName(t.division))+'</span><strong>'+(rank.length?'Volledige stand':'Bekijk clubs')+'</strong>'+ico('next'),'section346')+
  (rank.length?standingsHtml(rank,t.division,true):quiet(t.division===4?'De wachtkamer heeft geen reguliere competitiestand.':'Nog geen stand beschikbaar.'))+'</section>';
 const news='<section class="box346 news346">'+jump('Wereld','Nieuws',ico('press')+'<span>Clubnieuws</span>'+ico('next'),'section346')+'<div class="feed346"></div></section>';
 const mail='<section class="box346 inbox346">'+jump('Inbox','Post',ico('mail')+'<span>Inbox</span>'+inboxBadge49(w)+ico('next'),'section346')+mailbox(w,'Alles',true)+'</section>';
 const shortcuts='<nav class="quick346" aria-label="Snelkoppelingen">'+
  [['Selectie','Fitheid','team','Inzetbaar',fit+' / '+t.roster.length],['Tactiek','Opstelling','tactics','Tactiek'],['Scout','Zoeken','scout','Scouting'],['Scout','Jeugd','school','Jeugd'],['Geld','Overzicht','coins','Financiën'],['Bestuur','Bestuur','shield','Clubbeheer']].map(([hub,page,icon,label,number])=>jump(hub,page,ico(icon)+'<span>'+label+'</span>'+(number?'<small>'+number+'</small>':''),'fast346')).join('')+'</nav>';
 const details='<section class="office346">'+btn('clubpage:'+esc(t.id),crest(t)+'<span>Rating beste vijf<b>'+(t.roster.length<5?'–':quality(t).toFixed(1).replace('.',','))+'</b></span>')+
  jump('Trainer','Profiel',ico('coach')+'<span>Trainerniveau<b>'+esc(t.manager)+'</b></span>')+
  jump('Selectie','Kleedkamer',ico('team')+' Kleedkamer')+btn('rulesworld',ico('menu')+' Spelbeheer')+
  jump('Bestuur','Bestuur','Bestuursdoel · '+esc(modWorldBoard.clubObjective(w).goals[0].label)+ico('next'))+'</section>';
 return {alerts,stats,league,news,mail,shortcuts,details,notice:dashboard.notice};
}
function careerGuide(){
 const step=guideStep;
 if(!Number.isInteger(step)||step<0||step>4||w.custom||w.unemployed20||isOwnerDesk42())return '';
 const [heading,text,route]=[
  ['Je eerste schot','Trek een eigen schijf terug en laat los. Verder trekken geeft meer kracht. Schuif terug naar het begin om te annuleren. De lijn toont je richting.',''],
  ['Je opstelling','Kies vijf spelers. Sleep ze op het veld en bevestig als je tevreden bent.',['Tactiek','Opstelling','Opstelling bekijken']],
  ['Je eerste duel','Kijk in je agenda wanneer je speelt. Bij de aftrap kies je zelf spelen of simuleren.',['Kalender','Agenda','Agenda bekijken']],
  ['Je selectie','Controleer de inschrijving en wie er vertrekt. Je hebt minstens vijf inzetbare spelers nodig.',['Selectie','Planning','Planning bekijken']],
  ['Je geld','De kas is wat je nu hebt. Het verwachte saldo kan nog veranderen. Als trainer bespreek je geld met het bestuur.',['Geld','Overzicht','Financiën bekijken']]
 ][step];
 return '<aside class="careerGuide" aria-label="Korte uitleg"><small>Wegwijs · '+(step+1)+' van 5</small><h3>'+heading+'</h3><p>'+text+'</p><div class="actions">'+
  (route?jump(...route):btn('tryGuide','Zelf proberen · 3 min','primary'))+btn('guideNext',step===4?'Klaar':'Volgende tip','primary')+(step<4?btn('guideSkip','Overslaan','tiny'):'')+'</div></aside>';
}
function clockText346(){
 const clock=modWorldMarket.clock346;
 return clock.show(clock.now(w));
}
function continueText346(){
 return w.day>=end16(w)&&modWorldMarket.clock346.next(w)==null?'Seizoen afronden':'Verder';
}
function timeControl346(){
 if(w.custom||w.finished||ownPending(w))return '';
 const clock=modWorldMarket.clock346;
 return clock.now(w)>=1439?'':'<button type="button" class="clock346" data-act="clock346" aria-label="Wachten tot een tijdstip · nu '+clockText346()+'">'+ico('clock346')+clockText346()+'</button>';
}
function clockDialog346(){
 const clock=modWorldMarket.clock346,now=clock.now(w);
 if(w.custom||w.finished||ownPending(w)||now>=1439)return;
 const times=Array.from({length:14},(_,i)=>(i+10)*60).concat(1439).filter(m=>m>now);
 const day=esc(dateLabel(w));
 modal('Wachten tot', '<div class="wait346"><header>'+ico('clock346')+'<span>Vandaag · '+day+'</span><b>'+clockText346()+'</b></header>'+
  '<p>Kies een tijdstip. Bij een eerder bericht of een beslissing stopt de klok vanzelf.</p>'+
  (clock.deadline(w)?'<strong>Deadline Day · sluit om 00:00</strong><p>Een laat bod kan te laat komen voor een akkoord.</p>':'')+
  '<div>'+times.map(m=>btn('wait346:'+m,clock.show(m),clock.deadline(w)&&m>=clock.evening?'late346':'')).join('')+'</div>'+
  btn('close','Annuleren','wide')+'</div>');
}
function overview(extra=''){
 const pending=ownPending(w),next=pending||w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&owned(f)).sort((a,b)=>a.day-b.day)[0];
 const watch=modWorldDeals.ownerMatch21(w,pending);
 const shortage=pending&&modWorldCareer.shortage14(w,pending);
 const action=shortage?shortText14(pending,shortage)+btn('csim','Reglement toepassen','primary'):
  pending?btn('cplay',playLabel49(pending,watch?'Live kijken':'Zelf spelen'),'primary')+btn('csim','Simuleren')+
   (watch||continuing49(pending)?'':btn('prep','Kies je vijf'))+btn('opposition','Analysecentrum'):
  !w.finished?btn('nextday',continueText346(),'primary')+
   (w.custom?btn('advance',next?'Naar wedstrijd':'Doorgaan'):timeControl346()):
  w.custom?'':btn('season','Nieuw seizoen →','primary')+btn('jobs','Trainersmarkt');
 const final=next?.ko&&next?.stage===5&&['cup','euro'].includes(next.type);
 const semi=next?.type==='euro'&&[3,4].includes(next.stage);
 const title=w.finished?'Seizoen afgerond':final?'Finale':semi?'Halve finale · '+(next.leg?'terugwedstrijd':'heenwedstrijd'):
  next?.type==='playoff'?programme49(next):next?.tie21?'Beslissingsduel':pending?'Wedstrijddag':next?'Volgende wedstrijd':w.day>=157?'Interlands en clubzaken':'Kalender';
 const results=w.fixtures.filter(f=>f.sc&&!f.withdrawn22&&f.type==='league'&&[f.h,f.a].includes(w.club)).sort((a,b)=>a.day-b.day).slice(-5);
 const form=results.length?'<div class="recent-form"><span>Competitievorm</span>'+results.map(f=>{
  const side=f.h===w.club?0:1,delta=f.sc[side]-f.sc[1-side],mark=delta>0?'W':delta<0||f.forfeit14?.double?'V':'G';
  const hint=({W:'Winst',G:'Gelijkspel',V:'Verlies'})[mark]+' · '+name(f.h)+' '+f.sc.join('–')+' '+name(f.a);
  return '<button class="form-'+mark+'" data-act="report:'+esc(f.id)+'" aria-label="'+esc(hint)+'" title="'+esc(hint)+'">'+mark+'</button>';
 }).join('')+'</div>':'';
 const story=fixtureStories(w,next)[0];
 const focusSide=next?.h===side49(next)?0:1;
 const stakeText=next&&(fixtureStakes(w,next)?.[focusSide]?.label||
  (!final&&!semi&&next.type!=='playoff'&&!next.leg&&!next.tie21&&modWorldStakes.matchContext(w,next)?.[focusSide]?.label));
 const nextStake=next?.type==='league'&&stakeText?stakeText.replace(/^Nr[.] [0-9]+ tegen nr[.] [0-9]+(?: · )?/,'').replace(/^./,x=>x.toUpperCase()):stakeText;
 const derby=modUiRivalry.label(w,next);
 const subtitle=next?matchCard21(next,pending,derby,title):'<h2>'+esc(title)+'</h2><p class="muted">'+
  (w.finished?'De eindstand is beschikbaar.':'De volgende tegenstander volgt na de loting.')+'</p>';
 const recap=w.finished||pending?'':w.custom?'Stopt bij je volgende duel.':
  modWorldMarket.clock346.deadline(w)?'Deadline Day · sluit om 00:00':
  w.day>=157?'Eindrondes vanaf '+dateLabel(w,finals16(w))+' · afsluiting op '+dateLabel(w,end16(w))+'.':
  'Stopt bij belangrijk nieuws.';
 const desk=w.custom?{alerts:'',stats:''}:dashboard31(pending,invitation49(w.invitation),next);
 const actions='<div class="actions dayChoices">'+action+'</div>'+(shortage?'':simulationNote49(pending));
 const today=!w.custom&&!w.finished&&!pending;
 const more=!pending&&!w.finished&&next?btn('opposition','Analysecentrum'):'';
 const regular=!w.custom&&next&&next.type!=='league'&&upcoming49().find(f=>f.type==='league'&&[f.h,f.a].includes(w.club));
 const later=regular?btn('prepday49:'+regular.id,'Competitie · '+esc(dateLabel(w,regular.day))+'<br>'+esc(name(regular.h))+' – '+esc(name(regular.a))+ico('next'),'also346'):'';
 const note=recap||more?'<div class="matchLinks49">'+(recap?quiet(recap):'')+more+'</div>':'';
 const match='<section class="panel accent upcoming21 matchDay49">'+subtitle+
   (today?'<div class="todayActions">'+actions+'</div>':actions)+note+
   (story?'<p class="match-story"><b>'+esc(story.label)+'</b> '+esc(story.text)+'</p>':'')+
   (nextStake?'<p class="match-stake">'+esc(nextStake)+'</p>':'')+form+'</section>';
 if(w.custom)return '<div class="grid matchBoard49">'+match+'</div>'+extra+
  panel('Competitie','<div class="metrics">'+metric('Rating beste vijf',me().roster.length<5?'–':quality(me()).toFixed(1).replace('.',','))+metric('Trainerniveau',me().manager)+'</div><p class="muted">'+w.custom.length+' deelnemers · heen en terug</p>'+btn('rulesworld','Spelbeheer','tiny'));
 return '<div class="home346">'+desk.stats+desk.alerts+
  '<div class="matchBoard49 columns346"><div>'+match+later+desk.notice+desk.league+'</div><div>'+desk.news+desk.mail+'</div></div>'+
  extra+careerGuide()+desk.shortcuts+desk.details+'</div>';
}
