function coachLink26(id,l){
 const key='ex'+id,t=list20().find(t=>t.boss20?.id===key);
 const country=Object.entries(w.globe20.nations).find(([,v])=>v.coach?.id===key)?.[0];
 const free=w.globe20.coaches.some(c=>c.id===key);
 if(!t&&!country&&!free&&w.hall32?.people[key])return line15('Trainersprofiel','Bekijk ›','Gestopt',cabinet32.route(key));
 if(t||country||free)return line15('Trainersprofiel','Bekijk ›',esc(t?.name||name(country)||'Beschikbaar als trainer'),t?'boss20:'+t.id:'coach22:free:'+key);
 return l.coach26?quiet('Na zijn spelerscarrière beschikbaar gekomen als trainer.'):'';
}
function linkBack26(){
 const d=$('#sheet');
 // An explicit route (for example back to the news article) already
 // restores its own context. Do not add a second generic back button.
 if(!d.open||modUiShared.hasReturn345())return null;
 modUiStatistics.keepPanels346(d);
 const nodes=[...d.childNodes],y=d.scrollTop,body=d.querySelector('.sheetbody'),b=body?.scrollTop;
 const focus=d.contains(document.activeElement)?document.activeElement:null;
 return ()=>{
  d.replaceChildren(...nodes);modUiShared.sheetPalette346(d);d.scrollTop=y;
  if(body)body.scrollTop=b;
  focus?.focus({preventScroll:true});
 };
}
function development26(p,l,known){

 const points=[],avg=a=>Math.round(a.reduce((s,n)=>s+n,0)/4);
 function put(t,r,label){
  if(!Number.isFinite(r)||r<1||r>99)return;
  points.push({t,r,label});
 }
 const done=new Set();
 for(const a of p?.development||[]){
  put(a.year,a.before,'S'+a.year+' · start');put(a.year+.9,a.after,'S'+a.year+' · einde');done.add(a.year);
 }
 for(const [y,,,attrs,delta] of l.progress12||[]){
  if(attrs?.length!==4)continue;
  if(delta?.length===4)put(y,avg(attrs.map((a,i)=>a-delta[i])),'S'+y+' · start');
  put(y+.9,avg(attrs),'S'+y+' · einde');done.add(y);
 }
 // Old rows are observations at a club, not guaranteed season endpoints.
 for(const [i,r] of (l.years||[]).entries())if(!done.has(r[0])&&(!p||r[0]!==w.year)){
  put(r[0]+.5+i*.0001,r[2],'S'+r[0]+' · '+team26(r[1]));
 }
 if(p){
  if(p.growth12?.year===w.year&&p.growth12.base?.length===4)put(w.year,avg(p.growth12.base),'S'+w.year+' · start');
  put(w.year+.9,overall(p),'S'+w.year+' · nu');
 }
 points.sort((a,b)=>a.t-b.t);
 
 if(!points.length&&l.final26?.length===4&&l.end26)put(l.end26+.9,avg(l.final26),'S'+l.end26+' · einde');
 const peak=Math.max(l.peak||0,...points.map(a=>a.r));
 if(!points.length)return quiet(known&&peak?'Hoogste registratie '+peak+'. Geen meetreeks beschikbaar.':'Geen ratingmetingen beschikbaar.');
 // Scouting protects absolute abilities. Changes are relative to the first
 // observed rating, never retroactive guesses based on today's scout report.
 if(!known){
  const origin=points[0].r;
  for(const a of points)a.r-=origin;
 }
 const mark=n=>!known&&n>0?'+'+n:String(n);
 const heading=known?'Eerste meting '+points[0].r+' → '+points.at(-1).r+' · hoogste '+peak:'Sinds de eerste meting '+mark(points.at(-1).r);
 const lo=Math.max(known?1:-102,Math.min(...points.map(a=>a.r))-4),hi=Math.min(known?99:102,Math.max(...points.map(a=>a.r))+4);
 const first=points[0],last=points.at(-1),X=a=>last.t===first.t?173:32+278*(a.t-first.t)/(last.t-first.t),Y=n=>112-94*(n-lo)/(hi-lo);
 const grid=[hi,Math.round((hi+lo)/2),lo].map(n=>'<path d="M29 '+Y(n)+' H316" stroke="#30495d"/><text x="3" y="'+(Y(n)+4)+'">'+n+'</text>').join('');
 const line=points.map((a,i)=>(!i||a.t-points[i-1].t>1.2?'M':'L')+X(a)+' '+Y(a.r)).join(' ');
 const markers=points.map(a=>'<circle cx="'+X(a)+'" cy="'+Y(a.r)+'" r="3" fill="#81f3ce"><title>'+esc(a.label)+' · '+mark(a.r)+'</title></circle>').join('');
 return '<div class="trend26"><b>'+heading+'</b><svg viewBox="0 0 324 142" role="img" aria-label="'+(known?'Rating':'Ratingverandering')+' van '+first.r+' naar '+last.r+'">'+grid+'<path d="'+line+'" stroke="#81f3ce" stroke-width="2.6" fill="none"/>'+markers+
 '<text x="30" y="134">S'+Math.floor(first.t)+'</text>'+(Math.floor(last.t)!==Math.floor(first.t)?'<text x="314" text-anchor="end" y="134">S'+Math.floor(last.t)+'</text>':'')+'</svg></div>'+
 (!known?quiet('De grafiek toont de verandering in ratingpunten vanaf de eerste meting. De actuele rating blijft een scoutingsinschatting.'):'')+
 (points.length<2?quiet('De eerste meting is vastgelegd. De lijn verschijnt bij het volgende meetpunt.'):'')+
 '<details><summary>Alle meetpunten</summary>'+points.reverse().map(a=>line15(esc(a.label),mark(a.r))).join('')+'</details>'+skills49(p,l,known)+(known&&!p?activity49(l):'');
}
// Keep estimated foreign activity separate from official playing time.
function activity49(l){
 const rows=(l.progress12||[]).filter(r=>r[3]?.length===4);
 if(!rows.length)return '';
 const m=modCoreMatchStats.minuteText21;
 return '<details><summary>Wedstrijdritme per seizoen</summary>'+rows.slice().reverse().map(([year,club,loan,,,minutes,intl,outside])=>
  line15('S'+year,esc(team26(loan||club)),esc([loan?'Huur':'',minutes==null?'Clubminuten niet bijgehouden':m(minutes)+'′ club',
   intl==null?'Interlands niet bijgehouden':m(intl)+'′ interland',outside?m(outside)+'′ geschat in het buitenland':''].filter(Boolean).join(' · ')))).join('')+'</details>';
}
// Keep the initial and final reading for each measured attribute. A club
// observation or a rating alone does not tell us the four components.
function skills49(p,l,known){
 const rows=p?(p.development||[]).map(d=>[d.year,d.attrs,d.delta]):(l.progress12||[]).map(d=>[d[0],d[3],d[4]]);
 const keys=Object.keys(attributes),points=[];
 const add=(y,v)=>{if(v?.length===4&&v.every(Number.isFinite))points.push([y,v])};
 for(const [year,v,delta] of rows){
  if(v?.length===4&&delta?.length===4)add('S'+year+' · start',v.map((n,i)=>n-delta[i]));
  add('S'+year+' · einde',v);
 }
 if(p){
  if(p.growth12?.year===w.year)add('S'+w.year+' · start',p.growth12.base);
  add('Nu',keys.map(k=>p[k]));
 }else if(!points.length)add('Laatste meting',l.final26);
 if(!points.length)return quiet('Vaardigheden zijn niet bijgehouden.');
 const first=points[0][1],last=points.at(-1)[1];
 const mark=(n,i)=>known?n:n>first[i]?'+'+(n-first[i]):n-first[i];
 const change=keys.map((k,i)=>line15(esc(attributes[k]),points.length>1?mark(first[i],i)+' → '+mark(last[i],i):mark(last[i],i))).join('');
 return '<h3>Vaardigheden</h3>'+change+
  quiet(points.length<2?'Eerdere metingen zijn niet bijgehouden.':known?'Van eerste tot laatste meting.':'Verandering in punten. De eerste meting is het nulpunt.')+
  (points.length<2?'':'<details><summary>Vaardigheden per meting</summary>'+points.slice().reverse().map(([date,v])=>
   '<p>'+esc(date)+'</p><div class="attrs26">'+keys.map((k,i)=>'<span>'+esc(attributes[k])+' <b>'+mark(v[i],i)+'</b></span>').join('')+'</div>').join('')+'</details>');
}
function priorPacts34(l,privateTerms){
 const past=Array.isArray(l.pacts34)?l.pacts34.filter(x=>x?.coach==='me'||x?.binding49&&privateTerms(x.club)):[];
 if(!past.length)return '';
 return '<details><summary>Onze eerdere afspraken · '+past.length+'</summary>'+past.map(x=>{
  const start=Number.isInteger(x.season)&&Number.isInteger(x.startDay34)?at26(x.season,x.startDay34)+' – ':'';
  const end=Number.isInteger(x.year)&&Number.isInteger(x.day)?at26(x.year,x.day):'';
  const goal=x.kind==='minutes'&&Number.isInteger(x.goal)?' · '+quantity(x.goal,'minuut','minuten')+(x.term49?' in '+quantity(x.term49,'beschikbaar duel','beschikbare duels'):''):'';
  const m=modCoreMatchStats.minuteText21;
  const evidence=x.kind==='minutes'&&x.total49!=null?'<small>'+esc(m(x.total49,x.goal)+' min gespeeld'+
   (x.available49!=null?' van '+m(x.available49)+' beschikbaar':' · beschikbare tijd niet bijgehouden')+
   (x.games49!=null?' · '+quantity(x.games49,'duel'):'')+(x.interrupted14?' · onderbroken duel buiten beoordeling':''))+'</small>':'';
  return '<div class="deal26"><small>'+esc(start+end)+' · '+esc(name(x.club))+'</small><div>'+esc(modWorldDeals.relations21.label[x.kind])+esc(goal)+'</div>'+
   '<small>'+esc([x.binding49?'Clubafspraak':x.hard?'Toezegging':'Intentie',x.by42||'Trainer niet bijgehouden'].join(' · '))+'</small><div>'+
   (x.cancelled?'Vervallen':x.kept?'Nagekomen':'Niet gehaald')+' · '+esc(x.reason)+'</div>'+evidence+'</div>';
 }).join('')+'</details>';
}
function recordView20(id,section=''){
 const g=w.globe20,found=byPlayer20(id),t=found.t;
 const nation=!found.p&&Object.values(g.nations).find(n=>n.depth21?.some(a=>a.id===id));
 const retired=!found.p&&!nation&&g.retired.find(a=>a[0]===id);
 const youth=!found.p&&!retired&&!nation&&talent29.locate(w,id);
 const p=found.p||nation?.depth21.find(a=>a.id===id)||youth?.p;
 if(!retired&&!p){toast('Er is nog geen loopbaan bekend.');return}
 const l=p?(p.life20||{}):archivePlayer26(retired);
 if(!l){toast('Het archief van deze speler is onleesbaar.');return}
 const registered=l.years||[],measured=l.detail21||[],events=l.events||[],titles=awards26(l);
 const employer=t||nation?.employer42||youth?.t,student=!!(p?.young42||youth?.p);
 // A manager can control two clubs. Match the squad list of the open
 // office. A national call-up gives playing knowledge, not contract access.
 const desk=modWorldMarket.marketDesk49(w),privateTerms=c=>desk&&!!c&&c===w.club;
 const known=!p||privateTerms(employer?.id)||w.coach&&w.nationalCamp?.squads?.[w.coach]?.includes(id);
 const confidence=known?100:desk?modUiTransferTerms.scouting20(w,p):0;
 const observer=desk||known?w:{seed:w.seed,club:'',observer14:'public'};
 const rate=k=>{
  const [a,b]=modUiTransferTerms.guess20(observer,p,k,confidence);
  return a===b?a:a+'–'+b;
 };
 const attrs=l.progress12?.at(-1)?.[3]||l.final26,age=p?.age??retired[3],nat=p?.nat??retired[2];
 const source=p?.origin42||l.origin42,school=p?.school29||l.school29;
 const clubRoute=c=>w.teams[c]?'clubview:'+c+':history':'';
 const national=c=>modDataNations.byCode[c?.slice(1)]?.n||name(c);
 const count49=n=>Number.isFinite(n)?n:'–';
 const minutes49=n=>Number.isFinite(n)?modCoreMatchStats.minuteText21(n):'–';
 const capTotal=l.caps??p?.caps15??(p&&!p.life20?0:null);
 const clubGames=l.gp??(p&&!p.life20?0:null),clubGoals=l.goals??(p&&!p.life20?0:null);
 // A season row starts on the first appearance or at year end. In the
 // meantime the official match clock can already confirm an unused player.
 // Keep incomplete careers and the chronological register untouched.
 const years=registered.slice();
 if(sum26(registered,3)===clubGames)for(const r of p?.usage14?.rows||[]){
  const [year,c,kind]=r;
  if(kind!=='*'||!(r[9]>0)||r[10]!==0||r[7]!==0)continue;
  const same=a=>a[0]===year&&a[1]===c;
  if(years.some(same)||measured.some(a=>same(a)&&!intl26(a)&&a[3]>0))continue;
  years.push([year,c,null,0,0,0]);
 }
 const unused=years.slice(registered.length);
 const transfer=p&&modWorldMarket.agreement14(w,p);
 const club=p?(employer?.name||(nation?'Buiten de clubcompetities':transfer?'Zonder club':'Transfervrij')):(l.job29?'Gekozen voor ander werk':l.outside?'Buiten de profcompetities':'Gestopt')+(l.end26?' · S'+l.end26+(l.endDay44!=null?' · '+dateLabel({year:l.end26,aug16:l.aug16},l.endDay44):''):'');
 const rating=p?rate('rating'):attrs?.length===4?Math.round(attrs.reduce((a,b)=>a+b)/4):null;
 const character=p?(confidence>=48?modWorldDeals.character20(p,w.day):'Nog onvoldoende gescout'):l.character26;
 const owner=p?.loan?.owner;
 function marketValue(){
  if(!p||nation||student)return '';
  if(privateTerms(owner||employer?.id))return line15('Marktwaarde',cash(value(p)));
  const club=owner?w.teams[owner]||modWorldAbroad.employer42(w,owner):employer;
  const price=club?modWorldPrices.publicAsk42(w,club,p):null;
  return price==null?'':line15('Vraagprijs',cash(price));
 }
 const pr=esc(!known&&p?modWorldMarket.profile42(observer,p,confidence):p?.profile||l.role26||'Spelersgegevens');
 const header='<div class="bio26">'+(t?crest(t):flag(nat))+'<div><b>'+esc(p?.name||retired?.[1]||'Onbekend')+'</b><small>'+esc(club)+'</small><small>'+esc(modDataNations.byCode[nat]?.n||nat)+' · '+age+' jaar</small></div>'+
 (rating?'<strong>'+rating+'<small>'+(!p?'Laatste':known?'Rating':'Schatting')+'</small></strong>':'')+'</div>';
 const totals=stats15(['Clubduels',count49(clubGames)],['Clubgoals',count49(clubGoals)],['Interlands',count49(capTotal)]);
 function afterPlaying(){
  if(p)return '';
  if(l.job29)return 'Na '+l.job29+' seizoen'+(l.job29===1?'':'en')+' zonder contract heeft hij gekozen voor ander werk. Hij is niet meer beschikbaar op de transfermarkt.';
  if(l.outside)return school&&!school[4]?'Hij verliet de opleiding zonder profcontract en zoekt geen club meer.':'Hij is niet meer beschikbaar op de transfermarkt.';
  if(l.end26==null)return '';
  return [events.some(e=>e[2]==='Voorcontract vervallen'&&e[5]==='Speler met pensioen')?'Door zijn afscheid als speler ging het getekende voorcontract niet meer in.':'',
   l.coach26?'Na zijn spelersloopbaan koos hij voor het trainersvak.':''].filter(Boolean).join(' ');
 }
 const departure=afterPlaying();
 const about=(departure?quiet(departure):'')+'<details class="passport26"><summary>'+[pr,esc(character||'')].filter(Boolean).join(' · ')+'</summary>'+
 (!w.custom&&nat?passportRows49(p||{...l,nat},employer,capTotal).map(([label,val])=>line15(label,esc(val))).join(''):'')+
 ((p||l).birth?line15('Geboren',esc(modWorldBirthdays.birthLabel(w,p||l))):'')+
 (owner?line15('Verhuurd door',esc(name(owner))):'')+(!p&&retired[8]?line15('Laatste werkgever',esc(team26(retired[8]))):'')+
 (p&&employer?line15(owner?'Contract bij eigenaar':'Contract',student?'Jeugd':p.contract?p.contract+(p.contract===1?' seizoen':' seizoenen'):'Vrij')+
  (privateTerms(employer.id)&&p.mood17?line15(owner?'Rol bij huurclub':'Contractrol',esc(modWorldDeals.roles17[p.mood17.role])):'')+
  (p.injuredUntil>w.day?line15('Medisch','Geblesseerd'):''):p&&!nation?line15('Contract',modUiPlayerProfile.unattached49(w,p,'Vrij')):'')+
 marketValue()+
 (p||attrs?'<div class="attrs26">'+Object.entries(attributes).map(([k,label],i)=>'<span>'+label+' <b>'+(p?rate(k):attrs[i]??'–')+'</b></span>').join('')+'</div>':'')+
 (p&&!known?quiet('Rating en eigenschappen zijn schattingen van de scouting.'):'')+'</details>';
 const seasons=new Set([...years,...measured,...events].map(r=>r[0]));
 for(const a of p?.development||[])seasons.add(a.year);
 for(const a of l.progress12||[])seasons.add(a[0]);
 if(p)seasons.add(w.year);
 for(const y of [l.debut,l.firstCap26?.[0],school?.[1],school?.[3],source?.year])if(y)seasons.add(y);
 const status=student?'In opleiding · nog geen profcontract':!p?'':!employer&&!transfer?'Beschikbaar op de vrije markt':owner?'Op huurbasis bij '+employer.name:'';
 const firstDate=events.find(e=>e[2]==='Contract'||e[2]==='Jeugdcontract');
 const start=school?.[3]&&school[4]&&firstDate?.[0]===school[3]?firstDate:null;
 const firstCap=l.firstCap26;
 const unsigned=student||p?.free20!=null&&!firstDate&&!clubGames&&!employer;
 const early=firstCap&&school?.[1]&&(firstCap[0]<school[3]||start&&firstCap[0]===start[0]&&firstCap[1]<start[1]||!school[4]&&unsigned);
 const training=(school?line15('Opleiding',school[1]?'S'+school[1]:'–',esc(team26(school[0])),clubRoute(school[0])):'')+
  (source?.employer&&source.employer!==school?.[0]?line15('Eerste registratie','S'+source.year,esc(team26(source.employer))):'')+
  (school?.[4]?line15('Eerste profcontract',start?at26(start[0],start[1]):school[3]?'S'+school[3]:'–',esc(team26(school[4])),clubRoute(school[4])):'')+
  (early?quiet('Hij kwam al vóór zijn eerste profcontract voor zijn land uit.'):'');
 const agreement=p&&t&&privateTerms(t.id)&&p.mood17?.promise20?agreement21(p,t):'';
 const intro=header+(status?quiet(status):'')+(transfer?.summer42?quiet(moveText42(w,transfer)):p&&!student?preEntry42(t?.id||nation?.employer42?.id,p):'')+totals+about+agreement+priorPacts34(l,privateTerms);
 function stats(){
  const opts=[['','Hele loopbaan'],...[...seasons].sort((a,b)=>b-a).map(y=>[String(y),'Seizoen '+y+(p&&y===w.year?' · nu':'')])];
  return '<label class="period26">Periode<select id="season26">'+options(opts,p?String(w.year):'')+'</select></label><div id="figures26"></div>';
 }
 function figures(y){
  const filter=r=>!y||r[0]===y,rows=years.filter(filter),details=measured.filter(filter),ints=details.filter(intl26),clubs=details.filter(r=>!intl26(r));
  const result=new Map();
  for(const r of rows){
   const key=r[0]+'/'+r[1],a=result.get(key)||[r[0],r[1],0,0,0];
   for(const [i,k] of [[2,3],[3,5],[4,4]])a[i]=a[i]!=null&&Number.isFinite(r[k])?a[i]+r[k]:null;result.set(key,a);
  }
  function clubDetail(yr,c,minutes){
   const m=mean26(clubs.filter(r=>r[0]===yr&&r[1]===c));
   return (minutes==null?'Minuten niet bijgehouden':minutes49(minutes)+' min')+(m?' · Gem. '+m.value+' ('+m.n+')':'');
  }
  const lines=[...result.values()].sort((a,b)=>b[0]-a[0]).map(([yr,c,games,goals,minutes])=>
   line15((y?'':'S'+yr+' · ')+esc(team26(c)),count49(games)+' / '+count49(goals),clubDetail(yr,c,minutes),clubRoute(c))).join('');
  const sumKnown=(r,k)=>r.every(x=>Number.isFinite(x[k]))?sum26(r,k):null;
  const covered=sum26(years,3)===clubGames,yearKnown=rows.length||covered;
  const games=y?(yearKnown?sumKnown(rows,3):null):clubGames;
  const goals=y?(yearKnown?sumKnown(rows,5):null):clubGoals;
  const minutes=y?(yearKnown?sumKnown(rows,4):null):l.min??(covered?sumKnown(rows,4):null);
  const summary=stats15(['Duels',count49(games)],['Goals',count49(goals)],['Minuten',minutes49(minutes)]);
  const coverage=sum26(measured.filter(intl26),3)===capTotal;
  const inter=y?(ints.length||coverage?sumKnown(ints,3):null):capTotal;
  const intGoals=y?(inter==null?null:sumKnown(ints,6)):l.countryGoals??(coverage?sumKnown(ints,6):null);
  const intMeasured=sumKnown(ints,5);
  const intMins=inter==null||intMeasured==null?null:intMeasured/10;
  const intlMinutes=y?intMins:l.countryMin21??(coverage?intMins:null);
  const incomplete=[games,goals,minutes,inter,intGoals,intlMinutes].some(n=>!Number.isFinite(n));
  // Estimated overseas activity belongs to the retired player's
  // learning record. Keep it separate from the official match totals.
  const abroad=!p&&(y?l.progress12?.find(row=>row[0]===y)?.[7]:l.outside42);
  const localEstimate=Number.isFinite(abroad)&&abroad>0?
   quiet('Geschatte inzet buiten de speelbare competities · '+(abroad<1?'minder dan één minuut':modUiShared.minuteLabel49(Math.round(abroad)))+
    '. Deze minuten staan los van de officiële cijfers.'):'';
  const capDebut=l.firstCap26;
  const debut=l.debut?line15('Clubdebuut',l.firstGame26?at26(l.debut,l.firstGame26[0]):'S'+l.debut,esc([l.firstGame26&&name(l.firstGame26[1]),l.debutAge&&l.debutAge+' jaar'].filter(Boolean).join(' · '))):'';
  return '<h3>Clubstatistieken</h3>'+summary+(incomplete?quiet('Een streepje betekent niet bijgehouden. Een gemeten nul staat als 0 in het overzicht.'):'')+grades26(clubs,games)+(lines?'<small>Per club · duels / goals</small>'+lines:quiet('Geen clubduels geregistreerd in deze periode.'))+
   localEstimate+modUiStatistics.careerRows21({detail21:clubs})+
   (sum26(rows,3)>sum26(clubs,3)?quiet('Van sommige oudere duels ontbreken de details. Doelpunten konden destijds achteraf worden toegewezen.'):'')+
   (!y&&l.friend49?'<h3>Oefeninterlands</h3>'+stats15(['Duels',l.friend49.games],['Goals',l.friend49.goals],['Minuten',minutes49(l.friend49.minutes)]):'')+
   '<h3>Officiële interlands</h3>'+stats15(['Duels',count49(inter)],['Goals',count49(intGoals)],['Minuten',minutes49(intlMinutes)])+
   grades26(ints,inter)+(!coverage?quiet('De seizoensverdeling van oudere interlands is onvolledig.'):'')+modUiStatistics.careerRows21({detail21:ints})+
   (games||inter?quiet('Voor een wedstrijdcijfer zijn 30 speelminuten in één duel nodig. Verlenging telt mee. Eerder behaalde cijfers blijven staan.'):'')+
   (training||debut||capDebut?'<h3>Opleiding en debuut</h3>'+training+debut+(capDebut?line15('Eerste interland',at26(...capDebut),esc(national(capDebut[2]))):''):'')+
   (p?'':coachLink26(id,l));
 }
 function clubs(){
  const groups=[],history=new Map();
  function track(id){
   if(!id||id==='free')return;
   if(!history.has(id))history.set(id,{id,games:0,goals:0,minutes:0,latest:0});
   return history.get(id);
  }
  for(const [y,c,,gp,min,goals] of registered){
   const team=track(c);if(!team)continue;
   team.games+=gp;team.goals+=goals;
   team.minutes=team.minutes!=null&&Number.isFinite(min)?team.minutes+min:null;team.latest=y;
   let a=groups.at(-1);
   if(!a||a.id!==c||y>a.end+1){a={id:c,start:y,end:y,gp:0,goals:0};groups.push(a)}
   a.end=y;a.gp+=gp;a.goals+=goals;
  }
  for(const [y,c] of unused){
   const team=track(c);if(team)team.latest=Math.max(team.latest,y);
  }
  const transfers=events.filter(e=>moves26.has(e[2])||['Terug na huur','Einde huur','Contract afgelopen','Contract ontbonden','Einde contract','Faillissement','Doorstart','Jeugdcontract','Jeugdopleiding verlaten','Jeugdopleiding onderbroken'].includes(e[2]));
  for(const [y,,kind,c,,from] of transfers){
   const origin=moves26.has(kind)||['Terug na huur','Einde huur'].includes(kind);
   for(const id of origin?[c,from]:[c]){const a=track(id);if(a)a.latest=Math.max(y,a.latest)}
  }
  if(employer)track(employer.id).latest=w.year;
  if(owner)track(owner).latest=w.year;
  const sales=transfers.filter(sale26),rent=transfers.filter(e=>loans26.has(e[2]));
  const money=(sales.length?line15('Transfersommen',amount26(sales),'Totaal bij definitieve overstappen'):'')+
   (rent.length?line15('Huursommen',amount26(rent),'Apart van de transfersommen'):'');
  function payments(id){
   const lines=[];
   for(const [label,entries] of [['Gekocht',sales.filter(e=>e[3]===id)],['Verkocht',sales.filter(e=>e[5]===id)],['Gehuurd',rent.filter(e=>e[3]===id)],['Verhuurd',rent.filter(e=>e[5]===id)]]){
    if(entries.length)lines.push('<div><span>'+label+'</span><b>'+amount26(entries)+'</b></div>');
   }
   if(transfers.some(e=>e[3]===id&&(e[2]==='Transfervrij'||e[5]==='free')))lines.push('<div>Transfervrij gekomen</div>');
   return lines.length?'<div class="payments26">'+lines.join('')+'</div>':'';
  }
  const total=[...history.values()].sort((a,b)=>b.latest-a.latest||b.games-a.games).map(a=>{
   const matches=measured.filter(r=>r[1]===a.id&&!intl26(r)),m=mean26(matches),wins=titles.filter(r=>r[1]===a.id).length;
   const seasons=groups.filter(r=>r.id===a.id);
   const loan=transfers.some(e=>loans26.has(e[2])&&e[3]===a.id);
   const periods=seasons.map(r=>'S'+r.start+(r.end===r.start?'':'–'+r.end))
    .concat(unused.filter(r=>r[1]===a.id).map(r=>'S'+r[0]+' zonder optreden')).join(' · ');
   const transferYears=periods?'':[...new Set(transfers.filter(e=>e[3]===a.id||e[5]===a.id).map(e=>'S'+e[0]))].join(' · ');
   const official=years.filter(r=>r[1]===a.id);
   const count=new Set(official.map(r=>r[0])).size;
   const time=official.length?(a.minutes==null?'Minuten niet bijgehouden':minutes49(a.minutes)+' min · '+quantity(count,'seizoen','seizoenen')):'Geen geregistreerde clubduels';
   const detail=[periods||transferYears,loan?'Huurperiode':'',owner===a.id?'Werkgever':employer?.id===a.id?'Nu':'',w.defunct22?.[a.id]?'Opgeheven':'',wins?wins+(wins===1?' prijs':' prijzen'):''].filter(Boolean).join(' · ');
   return '<div class="team26">'+line15(esc(team26(a.id)),m?'Gem. '+m.value+' ('+m.n+')':'',detail,clubRoute(a.id))+quiet(time)+
    stats15(['Duels',official.length?a.games:'–'],['Goals',official.length?a.goals:'–'],['Assists',matches.length&&sum26(matches,3)===a.games?sum26(matches,7):'–'])+payments(a.id)+'</div>';
  }).join('');
  const list=groups.reverse().map(a=>line15(esc(team26(a.id)),'S'+a.start+(a.end===a.start?'':'–'+a.end),quantity(a.gp,'duel')+' · '+quantity(a.goals,'goal'),clubRoute(a.id))).join('');
  const injury=events.findLast(e=>e[2]==='Blessure');
  function transferLine([y,d,k,c,n,from,summary]){
   const ending=Array.isArray(summary)&&['Terug na huur','Koopoptie'].includes(k)?summary:null;
   const facts=ending?'<small>'+esc(({recall:'Teruggehaald',return:'Teruggestuurd',closing:'Huur voortijdig beëindigd',conflict:'Koop vervallen door een belangenconflict',mutual:'Huur in overleg beëindigd',purchase:'Definitief overgenomen',mandatory:'Verplicht overgenomen',option:'Definitief overgenomen',normal:'Huur afgerond'})[ending[4]]||'Huur')+
    (ending[2]?' · '+modCoreMatchStats.minuteText21(ending[1])+' van '+modCoreMatchStats.minuteText21(ending[2])+' min':' · geen inzetbare minuten')+
    (ending[0]?' · '+ending[0]+'% afgesproken':'')+(ending[5]?' · extra toezegging '+ending[5]+'%'+(ending[6]!=null?' (gerealiseerd '+ending[6]+'%)':''):'')+
    (ending[7]?' · '+(ending[7]>0?'verhuurder':'huurder')+' betaalde '+cash(Math.abs(ending[7])):'')+'</small>':'';

   const deal=moves26.has(k),route=deal||k==='Terug na huur'||k==='Einde huur'&&from;
   const label=loans26.has(k)?'Huur':k==='Koopoptie'?(ending?.[4]==='mandatory'?'Koopverplichting uitgevoerd':ending?.[4]==='purchase'?'Koop na huur':'Koopoptie gelicht'):deal?'Transfer':k;
   const ended=k==='Contract afgelopen'||k==='Einde contract';
   const old=p?.prior20?.club===c&&p.prior20.year===y?p.prior20.exit42:null;
   const exit=typeof summary==='string'?summary:old;
   const reason=ended?modUiClubStart.freeReason({prior20:{year:y,exit42:exit}}):'';
   const fee=deal?(from==='free'||k==='Transfervrij'?'Transfervrij':!Number.isFinite(n)||n<0?'Onbekend':n?cash(n):loans26.has(k)?'Zonder huursom':'Transfervrij'):k==='Contract ontbonden'?
    'Wederzijds akkoord'+(privateTerms(c)&&Number.isFinite(n)?' · vergoeding '+cash(n):''):k==='Jeugdcontract'&&privateTerms(c)&&n?cash(n)+'/wk':'';
   const date=d===end16(y===w.year?w:w.history.find(h=>h.year===y)||{})?'S'+y+' · Seizoenswissel':at26(y,d);
   return '<div class="deal26"><small>'+date+' · '+esc(label)+'</small><div>'+esc((route?team26(from)+' → ':'')+team26(c))+'</div>'+(fee?'<b>'+fee+'</b>':'')+facts+(reason?'<small>'+esc(reason)+'</small>':'')+'</div>';
  }
  const log=transfers.slice().reverse().map(transferLine).join('');
  const ledger='<h3>Transfers en huur</h3>'+empty15(log,'Geen overstappen geregistreerd.')+(money?quiet('Afgesproken bedragen, exclusief tekengeld, bonussen en doorverkoop. Een koopoptie telt pas na het lichten mee.'):'');
  function eventLine(e){
   if(transfers.includes(e))return transferLine(e);
   const [y,d,k,c,n,text]=e,inside=privateTerms(c),hurt=k==='Blessure';
   const contract=['Voorcontract','Contract','Verlenging'].includes(k);
   const plain=['Prijs','Clubdebuut','Eerste interland','Buiten het profvoetbal','Voorcontract',
    'Voorcontract blijft geldig','Voorcontract vervallen','Voorcontract uitgevoerd'].includes(k);
   if(!inside&&!plain&&!contract&&!hurt&&!['Optie gelicht','Kiest voor ander werk'].includes(k))return '';
   const state=hurt?(p?.injuredUntil>w.day&&injury===e?'Lopend':Number.isFinite(n)?quantity(n,'dag','dagen'):'Duur onbekend'):
    contract&&inside&&n?cash(n)+'/wk':'';
   const detail=[k==='Eerste interland'?national(c):name(c),inside||plain?text:''].filter(Boolean).join(' · ');
   return line15(esc(k),esc(state),at26(y,d)+' · '+esc(detail));
  }
  const journal=events.slice();
  if(l.firstGame26&&l.debut)journal.push([l.debut,l.firstGame26[0],'Clubdebuut',l.firstGame26[1]]);
  if(l.firstCap26)journal.push([l.firstCap26[0],l.firstCap26[1],'Eerste interland',l.firstCap26[2]]);
  const extra=journal.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(eventLine).join('');
  return (section?ledger:'')+training+(extra?'<details><summary>Tijdlijn · contracten, blessures en mijlpalen</summary>'+extra+'</details>':'')+money+'<h3>Clubgeschiedenis</h3>'+empty15(total,'Geen clubs geregistreerd.')+(total?quiet('Tussen haakjes staat het aantal beoordeelde duels.'):'')+(list?'<details><summary>Clubperiodes in volgorde</summary>'+list+'</details>':'')+(section?'':ledger);
 }
 function honours(){
  const prize=[],nominees=[];
  for(const a of g.awards){
   const rows=years.filter(r=>r[0]===a.year);
   const detail=rows.length?'Clubseizoen · '+quantity(sum26(rows,3),'duel')+' · '+quantity(sum26(rows,5),'goal'):'';
   for(const label of prizeNames21(a,id))(label.startsWith('Nominatie')?nominees:prize).push(line15(label,'S'+a.year,detail));
  }
  function trophy([y,c,label]){
   const h=w.history.find(v=>v.year===y),league=label==='Landskampioen'||label.startsWith('Divisie ')||label==='Wachtcompetitie';
   const index=h?.reports?.findIndex(f=>f.stage===5&&f.winner===c&&
    (f.type==='cup'&&label==='Beker '+f.code||f.type==='euro'&&euros[f.code]===label));
   const team=h?.track32?.clubs?.[c]?.[2]||team26(c),place=h?.clubs?.[c]?.place;
   const source=index>=0?'Finale bekijken ›':league&&place?'Eindstand · plek '+place:'';
   return line15(esc(label),'S'+y,esc([team,source].filter(Boolean).join(' · ')),index>=0?'oldreport:'+y+':'+index:'');
  }
  const icon=g.icons?.[id],played=icon&&sum26(years.filter(r=>r[1]===icon[1]&&r[0]<=icon[2]),3);
  const iconLine=icon?line15('Clubicoon','S'+icon[2],esc(team26(icon[1]))+' · '+(played>=88?quantity(played,'duel')+' tot en met dat seizoen · grens 88':'Aantal bij toekenning niet bijgehouden')+' · erkenning zonder bonus op het veld',clubRoute(icon[1])):'';
  return iconLine+cabinet32.prizeList(id,false)+'<details><summary>Clubonderscheidingen en nominaties</summary><h3>Teamprijzen</h3>'+empty15(titles.slice().reverse().map(trophy).join(''),'Geen teamprijzen geregistreerd.')+
   '<h3>Onderscheidingen</h3>'+empty15(prize.join(''),'Geen individuele prijzen geregistreerd.')+
   (nominees.length?'<details><summary>Nominaties</summary>'+nominees.join('')+'</details>':'')+'</details>';
 }
 const back=linkBack26();
 const fromPlayer=back&&$('#sheet .sheetbody > .return345')&&$('#sheet .player12,#sheet .bidPages49');
 if(fromPlayer)modUiShared.return345(null,back,'Spelersprofiel');
 const office=p&&!student&&!section&&!w.custom&&modWorldMarket.marketDesk49(w)&&modWorldDeals.controls42(w,me());
 const route=office&&(employer===me()?'player:'+me().roster.indexOf(p):employer?'bid:'+employer.id+':'+id:
  w.free.includes(p)?'bid:free:'+id:'');
 const head=(route?btn(route,'Spelersprofiel bekijken','wide openProfile344'):'')+intro+star49('player',id);
 modal(section&&p?p.name:'Loopbaan','<section class="story26" style="'+esc(modUiPrestige.palette346(employer))+'">'+(back&&!fromPlayer?'<button class="back26">‹ Terug</button>':'')+(section?'<details><summary>Spelersprofiel</summary>'+head+'</details>':head)+
  '<div class="tabs26">'+['Cijfers','Groei','Clubs','Prijzen'].map((n,i)=>'<button data-part26="'+i+'">'+n+'</button>').join('')+'</div><div id="part26"></div>'+
  '</section>');
 if(fromPlayer)$('#sheet .return345').classList.add('back26');
 else if(back)$('#sheet .back26').onclick=back;
 const views=[stats,()=>development26(p,l,known),clubs,honours];
 function show(i){
  $('#part26').innerHTML=views[i]();
  $('#sheet').querySelectorAll('[data-part26]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.part26===i)));
  if(i===0){
   const select=$('#season26');
   select.onchange=()=>{$('#figures26').innerHTML=figures(+select.value)};
   select.onchange();
  }
 }
 $('#sheet').querySelectorAll('[data-part26]').forEach(b=>b.onclick=()=>show(+b.dataset.part26));
 show(section==='clubs'?2:0);
}
// The archive is immutable within a season. Parse retired careers once on
// demand. Retain only the columns needed by the records screen, in memory.
