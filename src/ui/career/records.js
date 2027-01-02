const retiredIndex26=new WeakMap();
function recordIndex26(){
 const g=w.globe20,all=new Map();
 function summary(id,title,l,nat){
  const country=l.firstCap26?.[2]||(l.caps&&nat?'n'+(l.dual49?.rep||nat):null);
  return {id,title,country,duels:l.gp||0,minutes:l.min,goals:l.goals||0,caps:l.caps||0,intGoals:l.countryGoals||0,
   rows:(l.years||[]).map(([y,c,,n,m,v])=>[y,c,n,v,m]),
   detail:(l.detail21||[]).map(r=>[r[0],r[1],r[2],r[3],r[6],r[7]||0,r[20]||0,r[14]||0,r[5]]),
   trophies:awards26(l),links:(l.events||[]).filter(e=>moves26.has(e[2])||['Terug na huur','Einde huur','Contract afgelopen','Contract ontbonden','Einde contract','Jeugdcontract','Faillissement'].includes(e[2])).map(e=>[e[0],e[3],e[5]])};
 }
 let index=retiredIndex26.get(g.retired);
 if(!index||index.length!==g.retired.length){
  index=g.retired.map(row=>{const l=archivePlayer26(row);return l&&summary(row[0],row[1],l,row[2])});
  retiredIndex26.set(g.retired,index);
 }
 for(const a of index)if(a)all.set(a.id,a);
 function add(p){
  if(p.life20)all.set(p.id,summary(p.id,p.name,p.life20,modWorldInternational.nation49(p)));
 }
 for(const t of list20()){
  for(const p of t.roster)add(p);
  for(const p of t.intake14?.players||[])if(p.life20?.caps)add(p);
 }
 for(const p of w.free)add(p);
 for(const n of Object.values(g.nations))for(const p of n.depth21||[])if(p.life20?.caps||p.life20?.gp)add(p);
 return [...all.values()];
}
function records26(club=''){
 const all=recordIndex26(),g=w.globe20,keys=new Set();
 if(!club)for(const p of all)for(const row of p.detail)keys.add(row[2]);
 const back=linkBack26();
 modal(club?team26(club):'Spelerrecords','<section class="story26">'+(back?'<button class="back26">‹ Terug</button>':'')+
 (club?'<h3>Clubhistorie</h3>':'<label class="period26">Competitie<select id="scope26">'+options([['','Wereldwijd'],...[...keys].sort().map(k=>[k,modUiStatistics.compName21(k)])],'')+'</select></label>')+'<div id="leaders26"></div></section>');
 if(back)$('#sheet .back26').onclick=back;
 function draw(key){
  const pool=[],legends=[];
  for(const a of all){
   const rows=club?a.rows.filter(r=>r[1]===club):a.rows;
   const details=key?a.detail.filter(r=>r[2]===key):club?a.detail.filter(r=>r[1]===club):a.detail;
   const games=key?sum26(details,3):club?sum26(rows,2):a.duels,goals=key?sum26(details,4):club?sum26(rows,3):a.goals;
   const titles=club?a.trophies.filter(x=>x[1]===club).length:a.trophies.length;
   const years=club?[...new Set([...rows.map(r=>r[0]),...a.links.filter(r=>r[1]===club||r[2]===club).map(r=>r[0])])].sort((a,b)=>a-b):[];
   if(club&&!years.length||key&&!details.length)continue;
   // Count a season once even when the player returned to the first club.
   // Measured competitions store tenths, the career ledger stores minutes.
   const sample=key?details:rows,index=key?8:4;
   const seasons=new Set(sample.filter(r=>r[key?3:2]>0).map(r=>r[0])).size;
   const minutes=!club&&!key?a.minutes:sample.every(r=>Number.isFinite(r[index]))?
    sample.reduce((m,r)=>modCoreMatchStats.addMinutes21(m,r[index]/(key?10:1)),0):null;
   const q={id:a.id,title:a.title,games,goals,titles,minutes,seasons,caps:a.caps,intGoals:a.intGoals,assists:sum26(details,5),stars:sum26(details,6),years};
   pool.push(q);
   // Club icons are earned in the simulation. A legend here also needs
   // multiple seasons of actual service and a documented sporting contribution.
   if(club&&g.icons?.[a.id]?.[1]===club){
    const counted=new Set(details.filter(r=>r[4]||r[5]||r[6]||r[7]).map(r=>r[0]));
    for(const r of rows)if(r[3])counted.add(r[0]);
    for(const [year,id] of a.trophies)if(id===club&&rows.some(r=>r[0]===year&&r[2]))counted.add(year);
    if(counted.size>1)legends.push(q);
   }
  }
  const link=(p,n,detail='')=>line15(esc(p.title),n,esc(detail),'story20:'+p.id);
  function leaders(field,label){
   let best=0,tied=[];
   for(const p of pool){
    const value=p[field];if(!value||value<best)continue;
    if(value>best){best=value;tied=[]}
    tied.push(p);
   }
   if(!best)return '';
   const display=field==='minutes'?modCoreMatchStats.minuteText21(best)+' min':best;
   return '<div class="leader26">'+link(tied[0],display,label)+(tied.length>1?'<details><summary>Gedeeld met '+(tied.length-1)+' anderen</summary>'+tied.slice(1).map(p=>link(p,display)).join('')+'</details>':'')+'</div>';
  }
  let html=leaders('games',key?'Meeste wedstrijden':'Meeste clubduels')+leaders('goals',key?'Meeste doelpunten':'Meeste clubgoals');
  html+=leaders('minutes',key?'Meeste gemeten minuten':'Meeste clubminuten')+leaders('seasons','Meeste seizoenen met een duel');
  if(key||club)html+=leaders('assists','Meeste gemeten assists')+leaders('stars','Meest gekozen als uitblinker');
  if(!club&&!key)html+=leaders('caps','Meeste interlands')+leaders('intGoals','Meeste interlandgoals');
  if(!key){
   html+=leaders('titles','Meeste teamprijzen');
   const fees=(g.transfers||[]).filter(t=>t[6]>0&&t[7]!=='Transfervrij'&&!loans26.has(t[7])&&t[4]!=='free'&&(!club||[t[4],t[5]].includes(club)));
   function recordFee(list,label){
   const best=list.reduce((n,r)=>Math.max(n,r[6]),0);
   for(const a of list)if(a[6]===best)html+=link({id:a[2],title:a[3]},cash(best),label+' · S'+a[0]+' · '+team26(a[4])+' → '+team26(a[5]));
   }
   if(club){
    recordFee(fees.filter(r=>r[5]===club),'Duurste aankoop');
    recordFee(fees.filter(r=>r[4]===club),'Duurste verkoop');
   }else recordFee(fees,'Duurste transfer');
  }
  const archiveRow=p=>link(p,quantity(p.games,'duel'),quantity(p.goals,'goal')+' · '+(p.minutes==null?'Minuten niet bijgehouden':modCoreMatchStats.minuteText21(p.minutes)+' min')+' · S'+p.years.join(', S'));
  if(club){
   if(legends.length)html+='<h3>Clublegendes</h3>'+legends.sort((a,b)=>b.games-a.games).map(archiveRow).join('')+quiet('Clubiconen met in meerdere seizoenen een beslissende bijdrage of een teamprijs met speeltijd.');
   html+='<h3>Alle spelers</h3><input id="find26" type="search" aria-label="Zoek in clubhistorie" placeholder="Zoek ook oud-spelers"><div id="archive26"></div>';
  }
  $('#leaders26').innerHTML=empty15(html,'Nog geen records geregistreerd.')+quiet('Vanaf de eerste registratie. Competitierecords tellen uitsluitend duels met spelersgegevens. Historische cijfers van vóór testbouw 13 kunnen achteraf toegewezen goals bevatten.');
  if(club){
   pool.sort((a,b)=>b.games-a.games||b.goals-a.goals||a.title.localeCompare(b.title));
   const search=$('#find26');
   function fill(start=0){
    const q=talent29.searchKey49(search.value),rows=pool.filter(x=>talent29.searchKey49(x.title).includes(q));
    $('#archive26').innerHTML=empty15(rows.slice(start,start+12).map(archiveRow).join(''),'Geen spelers gevonden.')+
     '<div class="pages26">'+(start?'<button id="prev26">‹ Vorige</button>':'')+(start+12<rows.length?'<button id="next26">Volgende ›</button>':'')+'</div>';
    for(const [id,d] of [['#prev26',-12],['#next26',12]])if($(id))$(id).onclick=()=>{fill(start+d);search.scrollIntoView({block:'center'})};
   }
   search.oninput=()=>fill();fill();
  }
 }
 if(!club)$('#scope26').onchange=e=>draw(e.target.value);
 draw('');
}
function boardView20(t){
 const b=t.board20,r=t.rep20;if(!b)return '';
 const words=[['Ambitie','ambition'],['Geduld','patience'],['Financiële kennis','finance'],['Risicobereidheid','risk'],['Jeugdbeleid','youth'],['Investeren','investment'],['Onderhandelen','negotiation'],['Schuldruimte','debt']];
 return show20('Bestuur & eigenaar','<div class="hero20"><small>Voorzitter sinds S'+b.year+' · '+dateLabel(boardCalendar49(b),b.day)+'</small><h3>'+esc(b.name)+'</h3>'+esc(t.owner20)+'<br>'+esc(modWorldDeals.vision20(b))+'</div>'+quiet('Aanleiding · '+b.reason)+
 quiet(w.owner21?.active===t.id?'Als meerderheidseigenaar bepaal je het beleid. De trainer voert de sportieve taken uit binnen je mandaat.':
  'De voorzitter spreekt namens het bestuur over koers, doelen en extra budget. De trainer kan een herziening vragen. Getekende afspraken blijven bij een bestuurswissel geldig.')+
 '<div class="policy20">'+words.map(([label,k])=>'<div><small>'+label+'</small><b>'+(b[k]<.3?'Laag':b[k]>.68?'Hoog':'Gemiddeld')+'</b><meter min="0" max="1" value="'+b[k]+'"></meter></div>').join('')+'</div>'+
 '<h3>Bestuurshistorie</h3>'+empty15((t.boards20||[]).map(([since,n,v,until,why])=>line15(esc(n),'S'+since+'–'+until,esc(v+' · '+why))).join(''),'Eerste bestuur in deze carrière.'))
}
function fansView20(t){
 const g=w.globe20;
 return show20('Supporters',modUiPrestige.supporters(w,t,true)+
 quiet('De stemming werkt door in de opkomst en in beslissingen van het bestuur.')+modUiRivalry.links(w,t)+'<h3>Clubiconen</h3>'+empty15(Object.entries(g.icons).filter(([,v])=>v[1]===t.id).map(([id,[n,c,y]])=>line15(esc(n),'S'+y,'Loopbaan ›','story20:'+id)).join('')))
}
let location20="",level20="";
function marketDesk20(g){
 const season=pick20===0?w.year:g.yearly[pick20-1]?.year;
 const seasonStats=pick20===0?g.activity:g.yearly[pick20-1]?.market;
 const archived=w.history.find(y=>y.year===season);
 const group=x=>['Huur','Verhuur'].includes(x[7])?'Huur':x[4]==='free'?'Vrij':'Koop';
 const clubName=id=>archived?modUiTournamentPanels.title33(w,archived,id):name(id);
 const division=x=>{const t=archived?.clubs?.[x[5]];return t?(x[1]===172?t.next:t.division):archived?undefined:w.teams[x[5]]?.division};
 const country=id=>archived?.track32?.clubs?.[id]?.[0]||archivedClub11(id)?.country||modWorldAbroad.employer42(w,id)?.country;
 const all=(g.transfers||[]).filter(x=>x[0]===season);
 const tx=all.filter(x=>(!location20||country(x[5])===location20)&&(!level20||String(division(x))===level20));
 const paid=tx.filter(x=>group(x)==='Koop').length,free=tx.filter(x=>group(x)==='Vrij').length,total=tx.length,rent=total-paid-free;
 const scope='<div class="scope20"><select aria-label="Land ontvangende club" id="location20">'+options([['','Alle landen'],...Array.from(new Set([...list20().map(t=>t.country),...(g.transfers||[]).map(r=>country(r[5])).filter(Boolean)])).sort().map(k=>[k,k])],location20)+'</select><select id="level20" aria-label="Niveau ontvangende club">'+options([['','Alle niveaus'],...[0,1,2,3].map(i=>[String(i),'Divisie '+(1+i)]),['4','Wachtkamer']],level20)+'</select></div>';
 const options20=[[0,'Nu · seizoen '+w.year],...g.yearly.map((x,i)=>[i+1,'Seizoen '+x.year])];
 const switcher='<div class="season20">'+btn('year20:'+Math.min(pick20+1,g.yearly.length),'‹','tiny')+'<label><select aria-label="Transferseizoen" id="year20">'+options(options20.map(([k,n])=>[String(k),n]),String(pick20))+'</select></label>'+btn('year20:'+Math.max(0,pick20-1),'›','tiny')+'</div>';
 const composition=total?'<div class="bar20" aria-label="Verdeling overstappen">'+[paid,free,rent].map((n,i)=>'<i style="width:'+100*n/total+'%"></i>').join('')+'</div>':'';
 const split=paid+free?Math.round(free/(paid+free)*100):0;
 const selected=[location20,level20==='4'?'Wachtkamer':level20?'Divisie '+(1+Number(level20)):''].filter(Boolean).join(' · ');
 const transfers=n=>quantity(n,'overstap','overstappen');
 const definitive=paid+free;
 const note=!definitive?'Geen definitieve overstappen.':definitive===1?'De enige definitieve overstap was '+(free?'transfervrij.':'een aankoop.'):
  free+' van de '+definitive+' definitief aangetrokken spelers '+(free===1?'kwam':'kwamen')+' transfervrij ('+split+'%).';
 const numbers='<div class="hero20"><small>Wereldwijd in seizoen '+season+'</small><h3>'+transfers(all.length)+'</h3>'+
  (selected?'<small>'+esc(selected)+' · '+transfers(total)+'</small>':'')+composition+
  '<div class="legend20"><span>Koop '+paid+'</span><span>Vrij '+free+'</span><span>Huur '+rent+'</span></div><small style="margin-top:10px">'+note+'</small></div>';
 const more='<details class="find20"><summary>Contracten en transfersommen</summary>'+
  line15('Transfersommen',amount15(tx.filter(x=>group(x)==='Koop').reduce((s,x)=>s+x[6],0)),'Exclusief tekengeld, huur en bonussen')+
  (!location20&&!level20?line15('Verlengingen',seasonStats?.renew||0,'Waarvan vroegtijdig '+(seasonStats?.early||0)):'')+
  line15('Transfervrij',total?Math.round(free/total*100)+'%':'–','Van alle inkomende transfers, inclusief huur')+
  line15('Huurvergoedingen',amount15(tx.filter(x=>group(x)==='Huur').reduce((s,x)=>s+x[6],0)))+'</details>';
 const shown=tx.filter(x=>matchName20([x[3],x[4]==='free'?'Vrije markt':clubName(x[4]),clubName(x[5])].join(' '))&&(!filter20||filter20==='Duurste'&&group(x)==='Koop'&&x[6]>0||group(x)===filter20));
 if(filter20==='Duurste')shown.sort((a,b)=>b[6]-a[6]);
 const count=query20||filter20?'<p role="status" id="matches49">'+(shown.length?quantity(shown.length,'treffer'):'Geen treffers')+'</p>':'';
 const list=shown.length?slice20(shown,x=>line15(esc(x[3]),group(x)==='Vrij'?'Vrij':group(x)==='Huur'&&x[6]===0?'Zonder huursom':amount15(x[6]),(archived&&x[1]===172?'Seizoenswissel':dateLabel(archived||w,x[1]))+' · '+esc(x[7])+'<br>'+esc(x[4]==='free'?'Vrije markt':clubName(x[4]))+' → '+esc(clubName(x[5])),'story20:'+x[2])):
  query20?btn('query20:clear','Zoekopdracht wissen','tiny'):'';
 return panel('Wereldmarkt',switcher+scope+numbers+more+search20('Speler of club')+
  nav20('filter20',['','Koop','Vrij','Huur','Duurste'],filter20)+count+list)
}

function prizesPage21(a,g){
 const h=w.history.find(v=>v.year===a.year);
 const then=id=>h?modUiTournamentPanels.title33(w,h,id):name(id);
 // Older nominee lists can hold a different employer after a mid-season
 // move. Use the club credited to this exact player in the election.
 const winner=(type,x)=>{
  const id=x&&h?.track32?.prizes?.find(([k,t,p,c,m])=>k==='@wereld'&&t===type&&p===x[2]&&!m)?.[3];
  return id&&id!==x[1]?[x[0],id,...x.slice(2)]:x;
 };
 const best=winner('P',a.stars[0]);
 const star=(title,x)=>x?line15(title,esc(x[0]),'S'+a.year+' · '+esc(then(x[1]))+' · '+quantity(x[3],'goal')+(x.length>=15?' · '+modCoreMatchStats.minuteText21(x[6])+' min · '+x[8]+' met cijfer'+(x[8]?' · '+(x[9]/x[8]/10).toFixed(1).replace('.',',')+' gemiddeld':''):''),'story20:'+x[2]):'';
 const coach=(title,x)=>x?line15(title,esc(x[0]),'S'+a.year+' · '+esc(then(x[1])),x[3]?cabinet32.route(x[3]):'clubview:'+x[1]):'';
 const nominees=a.nominees?.slice(1).map(x=>star('Genomineerd',x)).join('')||'';
 const sections=Object.entries(a.groups21).sort(([k],[l])=>k.localeCompare(l,'nl')).map(([key,r])=>
  '<details><summary>'+esc(modUiStatistics.compName21(key))+'</summary>'+star('Speler',r.top[0])+star('Talent',r.young)+r.goals.map(x=>star('Topscorer',x)).join('')+coach('Trainer',r.coach)+r.top.slice(1).map(x=>star('Genomineerd',x)).join('')+'</details>').join('');
 return panel('Onderscheidingen',cabinet32.entry()+switch20(g)+'<div class="a21-awards">'+star('Wereldvoetballer',best)+star('Talent',winner('Y',a.talent))+star('Beste verdediger',a.defence)+star('Beste aanvaller',a.attack)+a.scorers21.map(x=>star('Topscorer clubs',x)).join('')+coach('Trainer van het jaar',a.trainer)+'<details><summary>Wereldvijf en nominaties</summary>'+a.stars.map((x,i)=>star('#'+(i+1),i?x:best)).join('')+nominees+'</details>'+
 '<details><summary>Hoe zijn de prijzen bepaald?</summary><p class="note20">Speler en talent worden beoordeeld op cijfers, tegenstand, speelminuten, regelmaat en aanvallende en verdedigende bijdragen. Talent is maximaal 20 bij seizoensstart. Trainers krijgen ook krediet voor de resultaten tegen sterke tegenstanders. De wereldprijs omvat officiële clubduels en interlands. Snelle duels vanaf testbouw 13 tellen ook mee. Oudere snelle duels bevatten alleen goals en minuten. De verdedigersprijs vraagt daarom meetbare ingrepen. De wereldvijf houdt ruimte voor de sterkste aanval en verdediging. Topscorers delen bij gelijkstand de titel.</p></details><h3>Per competitie en toernooi</h3>'+sections+'</div>');
}
function prizeNames21(a,id){
 if(!a.groups21)return [a.stars[0]?.[2]===id?'Wereldvoetballer':'',a.scorer?.[2]===id?'Topscorer':'',a.talent?.[2]===id?'Talent':'',a.stars.some(x=>x[2]===id)?'Wereldvijf':''].filter(Boolean);
 const result=[];
 const add=(q,title)=>{if(q?.[2]===id)result.push(title)};
 add(a.stars[0],'Wereldvoetballer');add(a.scorers21.find(x=>x[2]===id),'Topscorer clubs');add(a.defence,'Beste verdediger');add(a.attack,'Beste aanvaller');add(a.talent,'Talent');add(a.stars.find(x=>x[2]===id),'Wereldvijf');add(a.nominees?.slice(1).find(x=>x[2]===id),'Nominatie wereldvoetballer');
 for(const [k,g] of Object.entries(a.groups21)){
  const n=esc(modUiStatistics.compName21(k));add(g.top[0],'Speler · '+n);add(g.top.slice(1).find(x=>x[2]===id),'Nominatie · '+n);add(g.young,'Talent · '+n);add(g.goals.find(x=>x[2]===id),'Topscorer · '+n)
 }
 return result
}

function world20(p){
 if(p==='Clubprestige'||p==='Clubs')return modUiPrestige.screen(w);
 if(p==='Toezicht')return register11();
 if(p==='Clubranglijst')return accounts33();
 const g=w.globe20,all=list20(),sel=pick20<g.yearly.length?pick20:0,stamp=g.yearly[sel],h=w.history.find(x=>x.year===stamp?.year);
 const rank=all.slice().sort((a,b)=>b.prestige-a.prestige);
 if(p==='Nieuws'){
  return show20('Wereldnieuws',jump('Wereld','Clubprestige','Clubprestige · alle clubs ›','prOpen')+
   modUiLicensing.headline11(w)+modUiNews.screen()+(!g.news.length?
    '<details><summary>Clubs met de hoogste reputatie</summary>'+rank.slice(0,5).map(t=>club15(t,t.prestige.toFixed(1).replace('.',','),t.country+' · '+divName(t.division))).join('')+'</details>':''))
 }
 if(p==='Reputatie'){
  const cats={'Sportief':'sport','Historie':'history','Internationaal':'world','Financieel':'finance'};
  const val=t=>cats[filter20]?t.rep20[cats[filter20]]:t.prestige;
  let place=0;
  const ordered=rank.sort((a,b)=>val(b)-val(a)).map((t,index)=>{
   if(!index||val(t)!==val(rank[index-1]))place=index+1;
   return {t,place};
  });
  return show20('Spelreputatie',quiet('Reputatie speelt mee bij clubbeslissingen. Clubprestige is een aparte, informatieve ranglijst. Zoeken behoudt de positie op de wereldlijst.')+search20()+nav20('filter20',['',...Object.keys(cats)],filter20)+slice20(ordered.filter(({t})=>matchName20(t.name)),({t,place})=>club15(t,'#'+place+' · '+val(t).toFixed(1).replace('.',','),t.country+' · '+divName(t.division))))
 }
 if(p==='Spelers'){
  const filters=nav20('filter20',['','Talent','Goals','Duels','Interlands','Verhuurd','Gestopt','Uit beeld'],filter20);
  if(filter20==='Verhuurd'){
   const current=all.concat(modWorldAbroad.schools42(w)).flatMap(t=>t.roster.filter(p=>p.loan?.owner)
    .map(p=>[p,name(p.loan.owner),t.name])).filter(row=>matchName20([row[0].name,...row.slice(1)].join(' ')))
    .sort(([p],[q])=>p.name.localeCompare(q.name,'nl'));
   return show20('Spelersranglijst',quiet('Lopende huur in S'+w.year+' · '+dateLabel(w)+'. Van de werkgever naar de huidige ploeg.')+
    search20('Speler of club')+filters+slice20(current,([p,a,b])=>
     line15(esc(p.name),'Verhuurd',esc(a)+' → '+esc(b),'story20:'+p.id)));
  }
  const ps=all.flatMap(t=>t.roster.map(x=>[x,t]));
  // The ranking covers club teams. An explicit name search should
  // still find a career between two registrations.
  if(!filter20&&query20.trim())for(const x of w.free)ps.push([x,null]);
  // An unemployed manager's w.club only anchors the simulation. Its
  // private scouting file and roster knowledge must not inform this list.
  const neutral=w.unemployed20&&{seed:w.seed,club:'',observer14:'public'};
  function figures(x){
   const kind=filter20==='Talent'?'potential':'rating';
   if(['Goals','Interlands','Duels'].includes(filter20)){
    const n=filter20==='Goals'?x.life20?.goals:filter20==='Interlands'?x.caps15:x.life20?.gp;
    return [n??-1,n==null?'–':value20(n)];
   }
   const range=()=>{
    if(!neutral)return modUiTransferTerms.guess20(w,x,kind);
    if(kind==='rating')return modUiTransferTerms.guess20(neutral,x,kind,0);
    const v=modWorldDeals.potential12(w,null,x);
    return [v.low,v.high,v.estimate];
   };
   const [lo,hi,mid]=range();
   return [mid,lo===hi?lo:lo+'–'+hi];
  }
  const rows=['Gestopt','Uit beeld'].includes(filter20)?[]:ps.filter(([x])=>matchName20(x.name)&&(filter20!=='Talent'||x.age<=21)).map(([p,t])=>[p,t,...figures(p)]).sort((a,b)=>b[2]-a[2]);
  // The retired index stores peak strength. A career card shows the
  // final values separately. Only decode players on the visible page.
  function archived(row){
   const l=archivePlayer26(row);
   const label=l?.job29?'Ander werk':l?.outside?(!l.school29?.[4]&&l.school29?'Na de opleiding':'Uit beeld'):'Gestopt';
   const age=Number.isFinite(row[3])?row[3]+' jaar':'';
   const peak=Number.isFinite(row[4])?'Piek '+row[4]:'–';
   const games=Number.isFinite(row[5])?quantity(row[5],'clubduel'):'';
   const goals=Number.isFinite(row[6])?quantity(row[6],'goal'):'';
   return line15(esc(row[1]),peak,[label,age,games,goals].filter(Boolean).join(' · '),'story20:'+row[0]);
  }
  const definition={Gestopt:'Deze spelers hebben hun spelersloopbaan beëindigd. Piek toont het hoogst geregistreerde niveau.',
   'Uit beeld':'Deze spelers verlieten de opleiding of kozen ander werk. Wie nog een contract zoekt, blijft op de vrije markt. Piek toont het hoogst geregistreerde niveau.',
   Talent:'Tot en met 21 jaar nu. '+(neutral?'Openbare schatting.':'Geschat bereik uit scouting.')+' De talentprijs heeft een eigen leeftijdsgrens.',Goals:'Clubgoals over de hele loopbaan.',Duels:'Clubduels over de hele loopbaan.',Interlands:'Interlands over de hele loopbaan.'};
  return show20('Spelersranglijst',quiet(definition[filter20]||(!filter20?'Actuele inschatting van het niveau.':'Laatste geregistreerde loopbaancijfers.'))+search20()+filters+
   (['Gestopt','Uit beeld'].includes(filter20)?slice20(g.retired.filter(x=>matchName20(x[1])&&x[9]?.includes('\"outside\":true')===(filter20==='Uit beeld')).slice().reverse(),archived):
   slice20(rows,([x,t,,label])=>line15(esc(x.name),label,esc(t?.name||modUiPlayerProfile.unattached49(w,x))+' · '+x.age+' jaar','story20:'+x.id))))
 }
 if(p==='Trainers'){
  const live=hall32.live(w),staff=Object.values(w.teams).filter(t=>t.assistant40);
  const assistants=new Set(staff.map(t=>t.assistant40.id));
  const found=staff.filter(t=>matchName20(t.assistant40.name)||matchName20(t.name));
  const group=found.length?'<details><summary>Assistenten · '+found.length+'</summary>'+found.slice(0,40).map(t=>line15(esc(t.assistant40.name),t.assistant40.rating+' ★','Assistent bij '+esc(t.name),cabinet32.route(t.assistant40.id))).join('')+(found.length>40?quiet('Zoek op club of naam voor andere assistenten.'):'')+'</details>':'';
  const history=Object.entries(w.hall32.people).filter(([id,z])=>!live.has(id)&&!assistants.has(id)&&id!=='me'&&matchName20(w.hall32.names[id])).sort((a,b)=>b[1].y-a[1].y);
  return show20('Managerranglijst',search20()+btn('hall32:::Trainersrecords','Trainersrecords','a21-film')+group+(history.length?'<details><summary>Gestopt · '+history.length+'</summary>'+history.slice(0,40).map(([id,z])=>line15(esc(w.hall32.names[id]),z.q+' ★','Laatst actief in S'+z.y,cabinet32.route(id))).join('')+(history.length>40?quiet('Gebruik de zoekfunctie voor andere trainers.'):'')+'</details>':'')+jump('Trainer','Vacatures','Vacatures')+modUiCoachRecord.ranking(w,{},query20))
 }
 if(p==='Records'){
  return show20('Wereldrecords',btn('hall32:::Trainersrecords','Trainersrecords','a21-film')+cabinet32.entry()+btn('records26','Spelerrecords per competitie en wereldwijd','a21-film')+empty15(recordList33(g.records),'De eerste officiële duels leggen de basis.'))
 }
 if(p==='Transfers')return marketDesk20(g);
 if(p==='Prijzen'){
  const a=g.awards.find(row=>row.year===stamp?.year)||g.awards[sel];if(a?.groups21)return prizesPage21(a,g);
  if(!a)return panel('Prijzen',cabinet32.centre({view:'Winnaars'}));
  const star=(label,x)=>x?line15(label,esc(x[0]),esc(name(x[1]))+' · '+quantity(x[3],'goal'),'story20:'+x[2]):'';
  return panel('Onderscheidingen',cabinet32.entry()+switch20(g)+star('Wereldvoetballer',a.stars[0])+star('Talent',a.talent)+star('Topscorer',a.scorer)+(a.trainer?line15('Trainer',esc(a.trainer[0]),esc(name(a.trainer[1])),'clubview:'+a.trainer[1]):'')+
   '<h3>Wereldvijf</h3>'+a.stars.map((x,i)=>star('#'+(i+1),x)).join('')+'<h3>Uitblinkers per toernooi</h3>'+Object.entries(a.cups).filter(([k,v])=>v&&!k.startsWith('league')).map(([k,v])=>line15(esc(k.startsWith('euro')?['Champions League','Europa League','Conference League'][+k.slice(5)]:k.startsWith('intl/')?k.slice(5):k.slice(4)),esc(v[0]),quantity(v[1],'goal'))).join(''))
 }
 if(!h)return panel('Seizoenarchief',quiet('Beschikbaar na het eerste seizoen.')+jump('Historie','Seizoenen','Volledige historie'));
 return yearbook33(g,h,stamp);
}
function coach20(t){
 return coachBio22(t.boss20,t.manager,t.style,t.country,t.name);
}
function myStats20(){
 const years=w.globe20.yearly.filter(x=>x.user?.id);
 const tactics=years.map(x=>x.user.formation).map(v=>modCoreFormations.legal(v)?modCoreFormations.label21(v):v).filter(x=>typeof x==='string');
 const fav=tactics.sort((a,b)=>tactics.filter(x=>x===b).length-tactics.filter(x=>x===a).length)[0];
 const historic=years.map(({year,user:u})=>{
  const h=w.history.find(h=>h.year===year),finance=h?.club===u.id?h.finance:null;
  const games=h?.track32?.form?.me;
  const team=games?hall32.totals(games.filter(r=>r[1]===u.id)):u.intl?null:u;
  return line15('S'+year+' · '+esc(name(u.id)),team?team.w+'–'+team.d+'–'+team.l:'Geen uitsplitsing','Bestuur '+u.trust+' · fans '+u.support+' · '+quantity(u.talents,'jonge speler','jonge spelers')+' met 360+ minuten'+(finance?' · clubuitgaven transfers '+amount15(finance.signings||0)+' · inkomsten '+amount15(finance.sales||0):''),'clubview:'+u.id)
 }).join('');
 return show20('Mijn loopbaan',cabinet32.profile('me','Cijfers')+btn('archive23','Wedstrijdanalyse · alle seizoenen','a21-film')+
  (historic?'<details><summary>Cluboverzichten bij de seizoensafsluiting</summary>'+(fav?line15('Favoriete formatie',esc(fav)):'')+historic+'</details>':''))
}
function ledger20(){
 const t=me(),g=w.globe20,items=g.bills.filter(x=>x.from===t.id||x.to===t.id).sort((a,b)=>a.year-b.year||(a.day??1)-(b.day??1));
 // The balance includes unpaid compulsory loan purchases, net of
 // advances and deposits. The transfer register alone does not.
 const due=modWorldFinance.balance9(w,t).due;
 const loans=modUiAccounts.instalments49(w,t,null,true);
 const previous=modUiDesk.books49(w,t).find(b=>b.year===w.year-1);
 const current=t.ledger?.year===w.year&&!t.ledger.preEntry11?t.ledger:t.flows;
 const conditional=items.filter(x=>x.to===t.id&&x.conditional&&x.year>w.year);
 const total=list=>list.reduce((sum,x)=>sum+x.amount,0);
 const invoice=x=>{
  const {buyer,note,recipient,amount}=modUiAccounts.billLine49(w,t,x);
  const partner=recipient||name(buyer?x.from:x.to);
  const id=buyer?x.from:x.to;
  return line15(esc(x.name||'Termijn'),signed(amount),modUiAccounts.paymentDate49(w,x)+' · '+(note||'Termijn')+' · '+esc(partner),
    !recipient&&w.teams[id]?'clubpage:'+esc(id)+':money':'');
 };
 const signed=modUiShared.changeCash49;
 const map={sponsor20:'Sponsoring',staff20:'Personeel',coach21:'Hoofdtrainer en afkoopsommen',bonus:'Premies spelers',term20:'Correctie termijnen',principal20:'Leningen en aflossing',finance20:'Leenrente',ownerCapital21:'Inleg van eigenaren',dividend21:'Dividend',takeover20:'Kapitaalinjectie'};
 return modUiAccounts.debtCard10(w,t)+show20('Verplichtingen',stats15(['Vast te betalen',cash(due)],['Vandaag opeisbaar',cash(modWorldFinance.dueNow42(w,t))])+
 (conditional.length?line15('Mogelijk extra bij promotie',cash(total(conditional))):'')+
 quiet('Je ontvangt bedragen met + en betaalt bedragen met −.'+(items.some(x=>x.conditional&&x.year>w.year)?' De promotiepremie geldt als de koper promoveert.':''))+
 empty15(items.map(invoice).join('')+(loans?'<h3>Overnames en huurafspraken</h3>'+loans+
  jump('Geld','Transfers','Bedragen en voorwaarden'):''),
  due?'Openstaande verplichtingen zonder losse termijn.':'Geen openstaande termijnen.')+
 '<h3>Geboekt dit seizoen</h3>'+Object.entries(map).map(([k,v])=>line15(v,current?signed(current[k]??0):'Onbekend')).join('')+
 jump('Geld','Boekhouding','Boekhouding · S'+w.year)+
 (previous?'<h3>Vorig boekjaar · S'+previous.year+'</h3>'+
  Object.entries(map).map(([k,v])=>line15(v,Number.isFinite(previous[k])?signed(previous[k]):'–')).join('')+
  line15('Onverklaard verschil',Number.isFinite(previous.other)?cash(previous.other):'–')+
  btn('book346:'+previous.year,'Open verslag · S'+previous.year,'wide'):
  quiet(t.ledger?.preEntry11||w.year===1?'Eerste boekjaar van de club.':'Geen verslag beschikbaar van vorig seizoen.')))
}
const range20=(x,k)=>modUiTransferTerms.grade20(w,x,k);
function limit21(attr){
 const five=me().roster.slice(0,5);
 if(!five.length)return Math.max(1,Math.min(99,Math.round(me().prestige)));
 return Math.min(99,1+Math.round(sum15(five.map(p=>p[attr]))/five.length))
}
function focus21(attr,a){
 const active=a.attr?'<small>Je zoekt op '+attributes[a.attr].toLowerCase()+' vanaf '+(+a.min||60)+'.</small>':'';
 const button=a.attr===attr&&+a.min===limit21(attr)?btn('wipe20','Wis filters','tiny'):btn('focus21:'+attr,'Zoek op '+attributes[attr].toLowerCase()+' ≥ '+limit21(attr),'tiny');
 return active+button
}
