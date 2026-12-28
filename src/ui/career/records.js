const retiredIndex26=new WeakMap();
function recordIndex26(){
 const g=w.globe20,all=new Map();
 function summary(id,title,l){
  return {id,title,duels:l.gp||0,goals:l.goals||0,caps:l.caps||0,intGoals:l.countryGoals||0,
   rows:(l.years||[]).map(([y,c,,n,,v])=>[y,c,n,v]),
   detail:(l.detail21||[]).map(r=>[r[0],r[1],r[2],r[3],r[6],r[7]||0,r[20]||0,r[14]||0]),
   trophies:awards26(l),links:(l.events||[]).filter(e=>moves26.has(e[2])||['Terug na huur','Contract afgelopen','Jeugdcontract','Faillissement'].includes(e[2])).map(e=>[e[0],e[3],e[5]])};
 }
 let index=retiredIndex26.get(g.retired);
 if(!index||index.length!==g.retired.length){
  index=g.retired.map(row=>{const l=archivePlayer26(row);return l&&summary(row[0],row[1],l)});
  retiredIndex26.set(g.retired,index);
 }
 for(const a of index)if(a)all.set(a.id,a);
 function add(p){
  if(p.life20)all.set(p.id,summary(p.id,p.name,p.life20));
 }
 for(const t of list20())for(const p of t.roster)add(p);
 for(const p of w.free)add(p);
 for(const n of Object.values(g.nations))for(const p of n.depth21||[])if(p.life20?.caps)add(p);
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
   const q={id:a.id,title:a.title,games,goals,titles,caps:a.caps,intGoals:a.intGoals,assists:sum26(details,5),stars:sum26(details,6),years};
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
   return '<div class="leader26">'+link(tied[0],best,label)+(tied.length>1?'<details><summary>Gedeeld met '+(tied.length-1)+' anderen</summary>'+tied.slice(1).map(p=>link(p,best)).join('')+'</details>':'')+'</div>';
  }
  let html=leaders('games',key?'Meeste wedstrijden':'Meeste clubduels')+leaders('goals',key?'Meeste doelpunten':'Meeste clubgoals');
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
  const archiveRow=p=>link(p,quantity(p.games,'duel'),quantity(p.goals,'goal')+' · S'+p.years.join(', S'));
  if(club){
   if(legends.length)html+='<h3>Clublegendes</h3>'+legends.sort((a,b)=>b.games-a.games).map(archiveRow).join('')+quiet('Clubiconen met in meerdere seizoenen een goal, assist, doelreddend blok, uitblinkersrol of teamprijs met speeltijd.');
   html+='<h3>Alle spelers</h3><input id="find26" type="search" aria-label="Zoek in clubhistorie" placeholder="Zoek ook oud-spelers"><div id="archive26"></div>';
  }
  $('#leaders26').innerHTML=empty15(html,'Nog geen records geregistreerd.')+quiet('Vanaf de eerste registratie. Competitierecords tellen uitsluitend duels met spelersgegevens. Historische cijfers van vóór testbouw 13 kunnen achteraf toegewezen goals bevatten.');
  if(club){
   pool.sort((a,b)=>b.games-a.games||b.goals-a.goals||a.title.localeCompare(b.title));
   const search=$('#find26');
   function fill(start=0){
    const q=search.value.toLowerCase().trim(),rows=pool.filter(x=>x.title.toLowerCase().includes(q));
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
 return show20('Bestuur & eigenaar','<div class="hero20"><small>Voorzitter sinds S'+b.year+' · '+dateLabel({year:b.year},b.day)+'</small><h3>'+esc(b.name)+'</h3>'+esc(t.owner20)+'<br>'+esc(modWorldDeals.vision20(b))+'</div>'+quiet('Aanleiding · '+b.reason)+
 '<div class="policy20">'+words.map(([label,k])=>'<div><small>'+label+'</small><b>'+(b[k]<.3?'Laag':b[k]>.68?'Hoog':'Gemiddeld')+'</b><meter min="0" max="1" value="'+b[k]+'"></meter></div>').join('')+'</div>'+
 '<h3>Bestuurshistorie</h3>'+empty15((t.boards20||[]).map(([since,n,v,until,why])=>line15(esc(n),'S'+since+'–'+until,esc(v+' · '+why))).join(''),'Eerste bestuur in deze carrière.'))
}
function fansView20(t){
 const g=w.globe20,r=t.rep20;
 return show20('Supporters',stats15(['Vertrouwen',Math.round(t.support20)],['Sportief',Math.round(r.sport)],['Historisch',Math.round(r.history)])+
 line15('Clubcultuur',t.culture20.youth>.6?'Opleiden':t.culture20.risk>.6?'Groeien':t.culture20.tradition>.6?'Traditie':'Evenwicht')+
 quiet('Supporters reageren op uitslagen, doelpunten, rivalen en het vertrek of de terugkeer van iconen. Dat werkt door in de opkomst en het bestuur.')+modUiRivalry.links(w,t)+'<h3>Clubiconen</h3>'+empty15(Object.entries(g.icons).filter(([,v])=>v[1]===t.id).map(([id,[n,c,y]])=>line15(esc(n),'S'+y,'Loopbaan ›','story20:'+id)).join('')))
}
let location20="",level20="";
function marketDesk20(g){
 const season=pick20===0?w.year:g.yearly[pick20-1]?.year;
 const seasonStats=pick20===0?g.activity:g.yearly[pick20-1]?.market;
 const archived=w.history.find(y=>y.year===season);
 const group=x=>['Huur','Verhuur'].includes(x[7])?'Huur':x[4]==='free'?'Vrij':'Koop';
 const division=x=>{const t=archived?.clubs?.[x[5]];return t?(x[1]===172?t.next:t.division):w.teams[x[5]]?.division};
 const tx=(g.transfers||[]).filter(x=>x[0]===season&&(!location20||w.teams[x[5]]?.country===location20)&&(!level20||String(division(x))===level20));
 const paid=tx.filter(x=>group(x)==='Koop').length,free=tx.filter(x=>group(x)==='Vrij').length,total=tx.length,rent=total-paid-free;
 const scope='<div class="scope20"><select aria-label="Land ontvangende club" id="location20">'+options([['','Alle landen'],...Array.from(new Set(list20().map(t=>t.country))).sort().map(k=>[k,k])],location20)+'</select><select id="level20" aria-label="Niveau ontvangende club">'+options([['','Alle niveaus'],...[0,1,2,3].map(i=>[String(i),'Divisie '+(1+i)]),['4','Wachtkamer']],level20)+'</select></div>';
 const options20=[[0,'Nu · seizoen '+w.year],...g.yearly.map((x,i)=>[i+1,'Seizoen '+x.year])];
 const switcher='<div class="season20">'+btn('year20:'+Math.min(pick20+1,g.yearly.length),'‹','tiny')+'<label><select aria-label="Transferseizoen" id="year20">'+options(options20.map(([k,n])=>[String(k),n]),String(pick20))+'</select></label>'+btn('year20:'+Math.max(0,pick20-1),'›','tiny')+'</div>';
 const composition=total?'<div class="bar20" aria-label="Verdeling overstappen">'+[paid,free,rent].map((n,i)=>'<i style="width:'+100*n/total+'%"></i>').join('')+'</div>':'';
 const split=paid+free?Math.round(free/(paid+free)*100):0;
 const numbers='<div class="hero20"><small>Inkomende transfers</small><h3>'+total+' overstappen</h3>'+composition+
 '<div class="legend20"><span>Koop '+paid+'</span><span>Vrij '+free+'</span><span>Huur '+rent+'</span></div><small style="margin-top:10px">'+(paid+free?free+' van '+(paid+free)+' definitief aangetrokken spelers kwamen transfervrij ('+split+'%).':'Geen definitieve overstappen.')+'</small></div>';
 const more='<details class="find20"><summary>Contracten en transfersommen</summary>'+
  line15('Transfersommen',amount15(tx.filter(x=>group(x)==='Koop').reduce((s,x)=>s+x[6],0)),'Exclusief tekengeld, huur en bonussen')+
  (!location20&&!level20?line15('Verlengingen',seasonStats?.renew||0,'Waarvan vroegtijdig '+(seasonStats?.early||0)):'')+
  line15('Transfervrij',total?Math.round(free/total*100)+'%':'–','Van alle inkomende transfers, inclusief huur')+
  line15('Huurvergoedingen',amount15(tx.filter(x=>group(x)==='Huur').reduce((s,x)=>s+x[6],0)))+'</details>';
 const shown=tx.filter(x=>matchName20([x[3],w.teams[x[4]]?.name||'',name(x[5])].join(' '))&&(!filter20||filter20==='Duurste'||group(x)===filter20));
 if(filter20==='Duurste')shown.sort((a,b)=>b[6]-a[6]);
 return panel('Wereldmarkt',switcher+scope+numbers+more+search20().replace('Zoek op naam','Speler of club')+nav20('filter20',['','Koop','Vrij','Huur','Duurste'],filter20)+slice20(shown,x=>line15(esc(x[3]),group(x)==='Vrij'?'Vrij':group(x)==='Huur'&&x[6]===0?'Zonder huursom':amount15(x[6]),(archived&&x[1]===172?'Seizoenswissel':dateLabel(archived||w,x[1]))+' · '+esc(x[7])+'<br>'+esc(w.teams[x[4]]?.name||'Vrije markt')+' → '+esc(name(x[5])),'story20:'+x[2])))
}

function prizesPage21(a,g){
 const star=(title,x)=>x?line15(title,esc(x[0]),esc(name(x[1]))+' · '+quantity(x[3],'goal')+(x.length>=15?' · '+modCoreMatchStats.minuteText21(x[6])+' min · '+x[8]+' fysiek'+(x[8]?' · '+(x[9]/x[8]/10).toFixed(1).replace('.',',')+' gemiddeld':''):''),'story20:'+x[2]):'';
 const coach=(title,x)=>x?line15(title,esc(x[0]),esc(name(x[1])),x[3]?cabinet32.route(x[3]):'clubview:'+x[1]):'';
 const nominees=a.nominees?.slice(1).map(x=>star('Genomineerd',x)).join('')||'';
 const sections=Object.entries(a.groups21).sort(([k],[l])=>k.localeCompare(l,'nl')).map(([key,r])=>
  '<details><summary>'+esc(modUiStatistics.compName21(key))+'</summary>'+star('Speler',r.top[0])+star('Talent',r.young)+r.goals.map(x=>star('Topscorer',x)).join('')+coach('Trainer',r.coach)+r.top.slice(1).map(x=>star('Genomineerd',x)).join('')+'</details>').join('');
 return panel('Onderscheidingen',cabinet32.entry()+switch20(g)+'<div class="a21-awards">'+star('Wereldvoetballer',a.stars[0])+star('Talent',a.talent)+star('Beste verdediger',a.defence)+star('Beste aanvaller',a.attack)+a.scorers21.map(x=>star('Topscorer clubs',x)).join('')+coach('Trainer van het jaar',a.trainer)+'<details><summary>Wereldvijf en nominaties</summary>'+a.stars.map((x,i)=>star('#'+(i+1),x)).join('')+nominees+'</details>'+
 '<details><summary>Waar tellen we op?</summary><p class="note20">Het cijfer komt uit fysieke duels. Tegenstand, knock-outduels, regelmaat en speelminuten tellen mee. Snelle duels vanaf testbouw 13 tellen ook mee. Oudere snelle duels bevatten alleen goals en minuten. De verdedigersprijs vraagt daarom meetbare ingrepen. De wereldvijf houdt ruimte voor de sterkste aanval en verdediging. Topscorers delen bij gelijkstand de titel.</p></details><h3>Per competitie en toernooi</h3>'+sections+'</div>');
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
 const g=w.globe20,all=list20(),sel=pick20<g.yearly.length?pick20:0,stamp=g.yearly[sel],h=w.history.find(x=>x.year===stamp?.year);
 const rank=all.slice().sort((a,b)=>b.prestige-a.prestige);
 if(p==='Nieuws'){
  const items=g.news.filter(x=>!filter20||x[2]===filter20);
  return show20('Wereldnieuws',jump('Wereld','Clubprestige','Clubprestige · alle clubs ›','prOpen')+
   modUiLicensing.headline11(w)+nav20('filter20',['','Transfers','Competitie','Trainers','Bestuur','Toezicht','Interlands','Loopbaan'],filter20)+
   (!items.length?quiet(filter20?'Er is nog geen nieuws in deze rubriek.':'Hier lees je straks over transfers, uitslagen en trainerswissels.')+
    (filter20?btn('filter20:','Alle berichten'):'<h3>Clubs met de hoogste reputatie</h3>'+rank.slice(0,5).map((t,i)=>club15(t,t.prestige.toFixed(1).replace('.',','),t.country+' · '+divName(t.division))).join('')):slice20(items,x=>line15(esc(x[3]),'›',x[2]+' · S'+x[0]+' · '+dateLabel({year:x[0]},x[1]),x[5]?'story20:'+x[5]:w.teams[x[4]]?'clubview:'+x[4]:'go15:Interlands:Toernooien'))))
 }
 if(p==='Reputatie'){
  const cats={'Sportief':'sport','Historie':'history','Internationaal':'world','Financieel':'finance'};
  const val=t=>cats[filter20]?t.rep20[cats[filter20]]:t.prestige;
  return show20('Spelreputatie',quiet('Deze bestaande waarden spelen mee bij clubbeslissingen. De aparte lijst Clubprestige is uitsluitend informatief.')+search20()+nav20('filter20',['',...Object.keys(cats)],filter20)+slice20(rank.filter(t=>matchName20(t.name)).sort((a,b)=>val(b)-val(a)),(t,i)=>club15(t,'#'+(i+1)+' · '+val(t).toFixed(1).replace('.',','),t.country+' · '+divName(t.division))))
 }
 if(p==='Spelers'){
  const ps=all.flatMap(t=>t.roster.map(x=>[x,t]));
  const val=x=>filter20==='Talent'?modUiTransferTerms.guess20(w,x,'potential')[2]:filter20==='Goals'?x.life20?.goals:filter20==='Interlands'?x.caps15||0:filter20==='Duels'?x.life20?.gp:modUiTransferTerms.guess20(w,x,'rating')[2];
  const rows=ps.filter(([x])=>matchName20(x.name)&&(filter20!=='Talent'||x.age<=21)).map(([p,t])=>[p,t,val(p)]).sort((a,b)=>b[2]-a[2]);
  return show20('Spelersranglijst',search20()+nav20('filter20',['','Talent','Goals','Duels','Interlands','Gestopt','Uit beeld'],filter20)+
   (['Gestopt','Uit beeld'].includes(filter20)?slice20(g.retired.filter(x=>matchName20(x[1])&&x[9]?.includes('\"outside\":true')===(filter20==='Uit beeld')).slice().reverse(),x=>line15(esc(x[1]),x[4]+' ★',(filter20==='Uit beeld'&&x[9]?.includes('"job29":')?'Ander werk · ':'')+quantity(x[5],'duel')+' · '+quantity(x[6],'goal'),'story20:'+x[0])):
   slice20(rows,([x,t])=>line15(esc(x.name),(!filter20||filter20==='Talent')?range20(x,filter20?'potential':'rating'):value20(val(x)),esc(t.name)+' · '+x.age+' jaar','story20:'+x.id))))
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
  return show20('Wereldrecords',btn('hall32:::Trainersrecords','Trainersrecords','a21-film')+cabinet32.entry()+btn('records26','Spelerrecords per competitie en wereldwijd','a21-film')+Object.entries(g.records).map(([k,x])=>line15(k,value20(Math.abs(x.value)),'S'+x.year+' · '+esc(x.name),w.hall32?.people?.[x.id]?cabinet32.route(x.id):w.teams[x.id]?'clubview:'+x.id:'story20:'+x.id)).join('')||quiet('De eerste officiële duels leggen de basis.'))
 }
 if(p==='Transfers')return marketDesk20(g);
 if(p==='Prijzen'){
  const a=g.awards[sel];if(a?.groups21)return prizesPage21(a,g);
  if(!a)return panel('Prijzen',cabinet32.centre({view:'Winnaars'}));
  const star=(label,x)=>x?line15(label,esc(x[0]),esc(name(x[1]))+' · '+quantity(x[3],'goal'),'story20:'+x[2]):'';
  return panel('Onderscheidingen',cabinet32.entry()+switch20(g)+star('Wereldvoetballer',a.stars[0])+star('Talent',a.talent)+star('Topscorer',a.scorer)+(a.trainer?line15('Trainer',esc(a.trainer[0]),esc(name(a.trainer[1])),'clubview:'+a.trainer[1]):'')+
   '<h3>Wereldvijf</h3>'+a.stars.map((x,i)=>star('#'+(i+1),x)).join('')+'<h3>Uitblinkers per toernooi</h3>'+Object.entries(a.cups).filter(([k,v])=>v&&!k.startsWith('league')).map(([k,v])=>line15(esc(k.startsWith('euro')?['Champions League','Europa League','Conference League'][+k.slice(5)]:k.startsWith('intl/')?k.slice(5):k.slice(4)),esc(v[0]),quantity(v[1],'goal'))).join(''))
 }
 if(!h)return panel('Seizoenarchief',quiet('Beschikbaar na het eerste seizoen.')+jump('Historie','Seizoenen','Volledige historie'));
 const finals=[...(h.reports||[]),...(h.scores||[]).map(r=>modWorldSeasonRecord.scoreRecord(r))].filter(f=>f.type==='euro'&&f.stage===5);
 return panel('Seizoenarchief',switch20(g)+'<h3>Europese finales</h3>'+empty15(finals.map((f,i)=>line15(esc(name(f.h))+' – '+esc(name(f.a)),f.sc.join('–'),['Champions League','Europa League','Conference League'][+f.code]+(h.winners?.[['Champions League','Europa League','Conference League'][+f.code]]?' · '+esc(name(h.winners[['Champions League','Europa League','Conference League'][+f.code]])):''))).join(''))+
 '<h3>Kampioenen</h3>'+Object.entries(h.champions).map(([c,id])=>club15(archivedClub11(id),esc(c))).join('')+'<h3>Prijzen</h3>'+Object.entries(h.winners).map(([c,id])=>line15(esc(c),esc(name(id)))).join('')+'<h3>Nieuws</h3>'+stamp.news.slice(0,5).map(x=>quiet(x[3])).join('')+btn('old20:'+stamp.year,'Alle wedstrijden','tiny'))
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
 const t=me(),g=w.globe20,items=g.bills.filter(x=>x.from===t.id||x.to===t.id);
 const map={sponsor20:'Sponsoring',staff20:'Personeel',coach21:'Hoofdtrainer en afkoopsommen',bonus:'Premies spelers',term20:'Correctie termijnen',principal20:'Leningen en aflossing',finance20:'Leenrente',ownerCapital21:'Inleg van eigenaren',dividend21:'Dividend',takeover20:'Kapitaalinjectie'};
 return modUiAccounts.debtCard10(w,t)+show20('Verplichtingen',stats15(['Te betalen',amount15(modWorldDeals.due20(w,t))],['Termijnen',items.length])+
 quiet('Het bedrag hierboven omvat de vaste transfertermijnen. Afspraken bij promotie staan apart in de lijst.')+
 empty15(items.map(x=>line15(esc(x.name),cash((x.to===t.id?-1:1)*x.amount),'S'+x.year+' · '+(x.conditional?x.year>w.year?'Bij promotie':modWorldFinance.billDue29(w,x)?'Promotie behaald':'Vervalt':'Termijn')+' · '+esc(name(x.to===t.id?x.from:x.to)))).join(''),'Geen openstaande termijnen.')+
 '<h3>Geboekt dit seizoen</h3>'+Object.entries(map).map(([k,v])=>line15(v,cash(t.flows?.[k]||0))).join('')+(t.ledger?.preEntry11?quiet('Eerste boekjaar van de club.'):'<h3>Vorig boekjaar</h3>'+Object.entries(map).map(([k,v])=>line15(v,cash(t.ledger?.[k]||0))).join('')+line15('Onverklaard verschil',cash(t.ledger?.other||0))))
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
 return active+'<div class="actions">'+button+(!w.finished&&w.day<end16(w)&&talent29.orders42(w).length<talent29.capacity42(me())?btn('scout','Scout op pad','tiny'):jump('Scout','Rapporten','Rapporten'))+'</div>'
}
