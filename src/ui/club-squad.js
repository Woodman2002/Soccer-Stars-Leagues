// ui/club-squad.js
// The same roster and scout reports as the dossiers. This view must never
// change a club's order, assign shirt numbers or disclose another desk.
const modUiClubSquad=(()=>{
 const {esc,flag,options,fitness49,shortCash,quantity}=modUiShared;
 const {overall,effective12,wage,value}=modCorePlayers;
 const {minuteText21}=modCoreMatchStats;
 const {guess20,marketDesk49}=modWorldMarket;
 const views=new WeakMap(),prepared=new WeakMap();
 const text=(n,d=0)=>Number.isFinite(n)?n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
 const pair=(lo,hi)=>lo===hi?String(lo):lo+'–'+hi;
 const order=(x,y)=>x.localeCompare(y,'nl',{sensitivity:'base'});
 const own=(w,t)=>marketDesk49(w)&&t.id===w.club;
 const openSkills=(w,t)=>!!w.custom||own(w,t);
 const norm=q=>talent29.searchKey49(q).replaceAll('.','');
 const nameOf=p=>modDataNations.byCode[p.nat]?.n||p.nat||'';
 const keyOf=(w,t)=>(marketDesk49(w)?w.club:'')+'/'+t.id;
 const defaultPair=(w,t)=>({first:'rating',second:openSkills(w,t)?'fit':'potential'});
 const defaults=(w,t,inline=false)=>({...defaultPair(w,t),query:'',filter:'',age:'',role:'',contractRole:'',sort:inline?'lineup':'rating',asc:inline,more:false,year:'',comp:''});
 const settings=(w,t,inline=false)=>{
  const world=modWorldDeals.world42(w);
  if(!views.has(world))views.set(world,new Map());
  // The club page can be opened on top of the manager's own squad.
  // Neither page may change the other's columns, filters or ordering.
  const cache=views.get(world),key=keyOf(w,t)+(inline?'/selection':'');
  if(!cache.has(key))cache.set(key,defaults(w,t,inline));
  return cache.get(key);
 };
 function state(w,t,button){
  const current={...settings(w,t)};
  if(typeof document==='undefined')return current;
  const sheet=document.getElementById('sheet'),body=sheet?.querySelector('.sheetbody'),root=body?.querySelector('.roster345');
  if(!root||root.dataset.club!==t.id)return current;
  const selected=button||document.activeElement?.closest?.('[data-person345]');
  return {...current,scroll:body.scrollTop,top:sheet.scrollTop,focus:selected?.dataset.act,person:selected?.dataset.person345,notes:!!root.querySelector('details[open]')};
 }
 const icons={
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  filter:'M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4M16 3v4M8 15h1m5 0h1',
  list:'M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z',
  star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',both:'m7 9 5-5 5 5M7 15l5 5 5-5',
  next:'m9 6 6 6-6 6'
 };
 const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
 // [full statistic name, compact heading, optional format]. Do not make a
 // private value sortable or searchable even when its column is hidden.
 const stats={
  games:['Wedstrijden','Duels'],starts:['Basisplaatsen','Basis'],subs:['Invalbeurten','Inval'],
  available:['Beschikbare minuten','Besch.','minutes'],participation:['Aandeel speeltijd','Deel','percent'],
  out:['Vervangen','Wissel'],full:['Volledige duels','Voluit'],
  minutes:['Minuten','Min.','minutes'],grade:['Gemiddeld cijfer','Gem.','grade'],goals:['Doelpunten','Goals'],assists:['Assists','Ast.'],
  per90:['Goals per 90 min','G/90','grade'],ownGoals:['Eigen goals','Eigen'],
  xg:['Verwachte goals (xG)','xG','xg'],xa:['Verwachte assists (xA)','xA','xg'],shots:['Doelpogingen','Schot'],target:['Op doel','Op doel'],
  bank:['Via de band','Band'],post:['Paal','Paal'],big:['Grote kansen','Kans'],miss:['Grote kansen gemist','Mis'],board:['Geslaagd via de band','Band ✓'],
  blocks:['Blokkades','Blok'],stops:['Doelreddende blokken','Red.'],steals:['Onderscheppingen','Ond.'],
  motm:['Uitblinker','Ster'],positive:['Positieve acties','Pos.'],negative:['Negatieve acties','Neg.'],
  errors:['Foutsignalen','Fout'],load:['Inspanning','Insp.','effort'],xgGames:['Duels met xG','Met xG'],
  turns:['Zetten','Zet'],touch:['Balcontacten','Bal'],
  gain:['Veroveringen','Winst'],loss:['Balverlies','Verl.'],created:['Kansen voorbereid','Klaar'],
  open:['Schietlijn vrijgemaakt','Vrij'],close:['Schietlijn afgesloten','Dicht']
 };
 const tracked={assists:7,shots:10,target:11,bank:12,blocks:13,stops:14,steals:15,errors:16,positive:17,negative:18,motm:20,load:21,created:22};
 const extras={ownGoals:25,touch:28,post:29,gain:30,loss:31,board:32,turns:33,open:34,close:35};
 const pickStats=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,stats[k]]));
 const attendance=pickStats('games starts subs out full minutes');
 const localStats={...attendance,goals:stats.goals};
 const matchStats={
  'Wedstrijden':{...attendance,...pickStats('grade goals assists motm')},
  'Kansen en doelpunten':pickStats('per90 ownGoals shots target big miss xg xa xgGames post bank board created'),
  'Acties':pickStats('blocks stops steals turns touch gain loss open close positive negative errors load')
 };
 function catalogue(w,t,managed){
  const accessible=openSkills(w,t),groups={
   Speler:{rating:['Rating','Rating'],age:['Leeftijd','Leeft.'],...(accessible?{
    fit:['Fitheid / energie','Fit','fit'],now:['Huidige rating','Nu'],time:['Actietijd','Tijd','time']
   }:{})},
   Kwaliteiten:{power:['Schotkracht','Kracht'],aim:['Precisie','Prec.'],mass:['Massa','Massa'],stamina:['Conditie','Cond.']},
   ...(w.custom?{Wedstrijden:localStats}:matchStats)
  };
  if(!w.custom){
   groups.Ontwikkeling={
    potential:['Potentie','Piek'],...(accessible?{growth:['Groei dit seizoen','Groei','signed']}:{})
   };
   groups.Contract={
    ...(accessible?{worth:['Marktwaarde','Waarde','money'],salary:['Weekloon','Weekloon','money'],
     ...(t.roster.some(p=>p.loan)?{share:['Eigen deel weekloon','Clubdeel','money']}:{})}:
     {worth:['Vraagprijs','Vraagprijs','money'],...(marketDesk49(w)?{salary:['Eigen loonbod','Loonbod','money']}:{})}),
    contract:['Contractduur','Duur','duration'],end:['Einddatum','Einde','date']
   };
  }
  if(managed){
   groups.Speler={...groups.Speler,shirt:['Rugnummer','Nr.'],country:['Land','Land','words'],profile:['Profiel','Profiel','words']};
   groups.Kwaliteiten={...groups.Kwaliteiten,livePower:['Schotkracht nu','Kracht nu','effort'],liveAim:['Precisie nu','Prec. nu','effort']};
   groups.Wedstrijden={...groups.Wedstrijden,...pickStats('available participation')};
   groups['Fitheid en inzet']={rhythm:['Wedstrijdritme','Ritme','fit'],acute:['Recente belasting','Last','effort'],caps:['Interlands','Int.']};
   groups.Kleedkamer={contractRole:['Contractrol','Rol','words'],mood:['Tevredenheid','Tevr.'],influence:['Invloed','Invl.'],attention:['Aandacht','Signaal','words']};
  }
  return groups;
 }
 const includesYear=(r,id,year)=>r[0]===year&&r[1]===id;
 const isClub=k=>k&&!/^(intl|friendly)(\/|$)/.test(k);
 const usageClub=k=>k&&k!=='*'&&k!=='Oefenwedstrijd'&&!k.startsWith('Interland · ');
 // Usage names are less specific than event keys. Merge only unambiguous
 // pairs, e.g. one league division and its single Competitie entry.
 function usageName(k){
  const [type,code]=k.split('/');
  return type==='wait'?'Wachtcompetitie':type==='decider'?'Beslissingsduel':modWorldCareer.fixtureName({type,code});
 }
 // detail21 groups tie-breaks with their source competition. The clock
 // keeps a separate line; combine it only for a unique match as in
 // usage14.reconcile, allowing for rounding in legacy minute totals.
 function tieSource(w,t,p,year){
  const times=modWorldCareer.usage14.report49(w,p,year,t.id).byCompetition;
  const tie=times.Beslissingsduel;
  const candidates=(p.life20?.detail21||[]).filter(r=>{
   if(!includesYear(r,t.id,year)||!/^(league|wait|euro)\//.test(r[2]))return false;
   const base=times[usageName(r[2])];
   if(!base||base.games+tie.games!==r[3]||base.starts+tie.starts!==r[4])return false;
   const ticks=modCoreMatchStats.addMinutes21(base.minutes,tie.minutes)*10;
   return Math.abs(ticks-r[5])<=(Number.isInteger(r[5])?r[3]/2:0)+1e-8;
  });
  return candidates.length===1?candidates[0][2]:null;
 }
 function scopeOf(w,t,s){
  const years=new Set([w.year]);
  for(const p of t.roster){
   const add=r=>{if(r[1]===t.id&&Number.isInteger(r[0])&&r[0]>0&&r[0]<=w.year)years.add(r[0])};
   for(const r of p.life20?.detail21||[])if(isClub(r[2]))add(r);
   for(const r of p.life20?.years||[])add(r);
   for(const r of p.usage14?.rows||[])if(r[2]==='*'||usageClub(r[2]))add(r);
  }
  if(!years.has(+s.year)||+s.year===w.year)s.year='';
  const year=+s.year||w.year;
  const comps=new Set();
  for(const p of t.roster)for(const r of p.life20?.detail21||[])if(includesYear(r,t.id,year)&&isClub(r[2]))comps.add(r[2]);
  // Older seasons can contain playing-time records but no event report.
  // Never sum the two archives, which both record the same appearances.
  const known=[...comps].map(usageName),ties=new Map();
  for(const p of t.roster)for(const r of p.usage14?.rows||[]){
   if(!includesYear(r,t.id,year)||!usageClub(r[2])||known.includes(r[2]))continue;
   if(r[2]==='Beslissingsduel'){
    if(!r[10])continue;
    const key=tieSource(w,t,p,year);
    if(key){ties.set(p,key);continue}
   }
   comps.add('usage/'+r[2]);
  }
  if(!comps.has(s.comp))s.comp='';
  const dates=[...years].sort((a,b)=>b-a).map(n=>[n===w.year?'':String(n),'Seizoen '+n]);
  const names=[...comps].map(k=>[k,k.startsWith('usage/')?k.slice(6):modUiStatistics.compName21(k)]).sort((a,b)=>order(a[1],b[1]));
  const match=s.comp&&usageName(s.comp);
  const usage=match&&known.filter(k=>k===match).length===1?match:null;
  return {year,dates,names:[['','Alle competities'],...names],usage,ties};
 }
 // A player may have several spells with one club in one season. Only
 // trust the season ledger if every appearance was measured (year20[8]).
 // The ledger has no competition key, so it cannot fill gaps in a cup.
 function goals345(p,club,year,games,detail){
  if(games===detail.games)return games?detail.goals:0;
  const rows=(p.life20?.years||[]).filter(r=>r[0]===year&&(!club||r[1]===club));
  if(!rows.length||rows.some(r=>!Number.isInteger(r[3])||r[3]<0||r[8]!==r[3]||!Number.isInteger(r[5])||r[5]<0))return null;
  return rows.reduce((n,r)=>n+r[3],0)===games?rows.reduce((n,r)=>n+r[5],0):null;
 }
 // Match totals come from the same clock and graded appearances as in the
 // player's dossier. Do not mix in other clubs or invent older measurements.
 function performance(w,t,p,{year,usage,ties},comp){
  const u=modWorldCareer.usage14.report49(w,p,year,t.id);
  const clock=(row,n)=>row&&!row.partial49&&row.games===n&&row.matches>0?
   {out:row.subOut,full:row.full,available:row.available,participation:row.share}:{};
  if(w.custom){
   const s=p.seasonStats?.year===year?p.seasonStats:null;
   const games=Math.max(u.games,s?.games||0);
   return {games,...clock(u,games),minutes:games===u.games?u.minutes:s?.minutes,starts:games===u.games?u.starts:null,
    subs:games===u.games?u.subIn:null,goals:!games?0:s?.measured===games?s.goals:null};
  }
  if(comp.startsWith('usage/')){
   const row=u.byCompetition[comp.slice(6)];
   return row?{games:row.games,starts:row.starts,subs:row.subIn,minutes:row.minutes,goals:row.games?null:0,...clock(row,row.games)}:{};
  }
  const lines=(p.life20?.detail21||[]).filter(r=>includesYear(r,t.id,year)&&isClub(r[2]));
  if(year!==w.year&&!lines.length&&!u.matches&&!(p.life20?.years||[]).some(r=>includesYear(r,t.id,year)))return {};
  const records=comp?lines.filter(r=>r[2]===comp):lines;
  const a=squad14.perf(w,t,p,comp,year);
  let timing=comp?usage&&u.byCompetition[usage]:u;
  if(timing&&ties.get(p)===comp){
   const tie=u.byCompetition.Beslissingsduel;
   timing={...timing,minutes:modCoreMatchStats.addMinutes21(timing.minutes,tie.minutes),
    available:modCoreMatchStats.addMinutes21(timing.available,tie.available)};
   timing.share=timing.available?Math.min(1,timing.minutes/timing.available):null;
   for(const k of ['starts','subIn','subOut','full','games','matches'])timing[k]+=tie[k];
  }
  if(comp&&!a.games&&!timing&&u.games>lines.reduce((n,r)=>n+r[3],0))return {};
  const games=Math.max(a.games,timing?.games||0);
  const stamp=timing?.games===games?timing:null;
  const minutes=stamp?stamp.minutes:a.minutes;
  const complete=games===a.games;
  const goals=comp&&!complete?null:goals345(p,t.id,year,games,a);
  const result={games,minutes,...clock(stamp,games),starts:stamp?stamp.starts:a.starts,subs:stamp?stamp.subIn:a.games-a.starts,goals,
   grade:a.grade,graded:a.graded,per90:goals!=null&&minutes>=90?goals*90/minutes:null};
  const sum=i=>records.reduce((n,r)=>n+(r[i]??0),0);
  if(complete){
   for(const [key,i] of Object.entries(tracked))if(records.every(r=>Number.isFinite(r[i])))result[key]=sum(i);
   result.xgGames=games-sum(23);
   if(!games||result.xgGames>0){
    result.xg=sum(8);
    if(records.every(r=>Number.isFinite(r[9])))result.xa=sum(9);
   }
   Object.assign(result,games?modUiStatistics.bigStats21(records):{big:0,miss:0});
   if(!games||sum(36)===games)for(const [key,i] of Object.entries(extras))result[key]=sum(i);
  }
  return result;
 }
 function compare(a,b,s){
  const key=s.sort;
  const x=key==='name'?a.p.name:a.values[key],y=key==='name'?b.p.name:b.values[key];
  const tie=()=>order(a.p.name,b.p.name)||String(a.p.id).localeCompare(String(b.p.id));
  if(x==null||y==null)return Number(x==null)-Number(y==null)||tie();
  return (s.asc?1:-1)*(typeof x==='string'?order(x,y):x-y)||tie();
 }
 function bid(w,t,p){
  if(!marketDesk49(w))return;
  const offer=w.offers?.find(x=>x.owner===t.id&&x.id===p.id&&x.state!=='done'&&x.expires>=w.day)||
   w.preBids42?.find(x=>x.to===w.club&&x.id===p.id&&x.year===w.year);
  return offer?.week17??offer?.weekly;
 }
 // These rows come only from the active manager's own squad screen.
 // In particular, never ask a rival's staff for health, morale or roles.
 function management(row,r){
  const {p,rel,missing,caution,a,ask,val}=r;
  Object.assign(row.values,{
   lineup:r.i,shirt:row.shirt,country:nameOf(p),profile:p.profile,contractRole:p.mood17?.role,
   livePower:r.e.power,liveAim:r.e.aim,rhythm:a.rhythm,acute:a.acute,caps:val.Interlands,
   mood:rel.score,influence:rel.influence,attention:val.Aandacht
  });
  row.display.contractRole=rel.contract;
  row.display.attention=ask?'Verzoek':p.mood17?.promise20?'Afspraak':p.mood17?.state?'Onvrede':'Geen';
  Object.assign(row.tags,r.filters,{injured:r.filters.Blessure,ending:r.filters['Loopt af']});
  row.status=r.status;
  row.rank=rel.rank;
  row.captain=rel.captain;
  row.out=!!missing;
  row.warning=missing?a.estimate:caution?a.warning||'Staf adviseert rust':'';
  row.request=ask||(p.mood17?.promise20?'Afspraak · '+(rel.goal||'speeltijd'):'');
  row.plan=[p.mood17?.role<=1&&p.age<23?'Jong talent':'',r.move].filter(Boolean).join(' · ');
  row.search+=' '+norm(r.search);
  return row;
 }
 function data(w,t,managementRows){
  const home=own(w,t),exact=openSkills(w,t),desk=marketDesk49(w),viewer=desk?w:{seed:w.seed,club:'',observer14:'public'};
  // Derive home numbers from a copy, so merely inspecting a club never
  // creates an assignment. A visitor only sees already registered numbers.
  const numbers=exact?squad14.numbers({...t}):t.shirts14||{};
  const available=exact?t.roster.filter(p=>modWorldEmergency.playable(w,t,p)):[];
  return t.roster.map((p,index)=>{
   const detail=managementRows?.[index];
   const confidence=exact?100:desk?modWorldMarket.scouting20(w,p):0;
   const profile=exact?p.profile:modWorldMarket.profile42(viewer,p,confidence);
   const shirt=Number.isSafeInteger(numbers[p.id])&&numbers[p.id]>0?numbers[p.id]:null;
   const display={},values={age:p.age};
   for(const k of ['rating','power','aim','mass','stamina']){
    const [lo,hi,n]=guess20(viewer,p,k,confidence);
    values[k]=n;
    display[k]=pair(lo,hi);
   }
   if(exact){
    const live=detail?.e||effective12(p);
    Object.assign(values,{fit:p.fit,now:overall(live),time:live.time});
   }
   if(!w.custom){
    const q=detail?.future||modWorldDeals.potential12(w,desk?w.teams[w.club]:null,p);
    values.potential=q.estimate;
    display.potential=home?'≈ '+text(q.estimate):pair(q.low,q.high);
    if(Number.isInteger(p.contract)&&p.contract>0){
     values.end=values.contract=p.contract;
     display.end=contract16(w,p.contract);
    }
    if(home){
     values.growth=detail?detail.val.Groei:modUiPlayerProfile.gain12(w,p);
     values.worth=detail?detail.val.Waarde:value(p);values.salary=wage(p);values.share=values.salary*(p.loan?.share??1);
    }else{
     values.worth=modWorldPrices.publicAsk42(w,t,p);
     if(desk)values.salary=bid(w,t,p);
    }
   }
   const at=available.indexOf(p),base=at>=0&&at<5,bench=at>=5;
   const injured=p.injuredUntil>w.day,abroad=modWorldInternationalDuty.awayOnDuty(w,p);
   const status=injured?'Geblesseerd':p.suspended20>w.day?'Geschorst':abroad?'Interland':base?'Basis':bench?'Bank':exact?'Niet inzetbaar':profile;
   const loan=p.loan?(p.loan.end42!=null?'Terug op '+fullDay49(w,w.year,p.loan.end42):'Huur t/m '+contract16(w,1)):'';
   const tags={base,bench,injured,abroad,ending:!p.loan&&p.contract===1,loan:!!p.loan,priced:!home&&values.worth!=null};
   const search=norm([p.name,nameOf(p),p.nat,modDataNations.byCode[p.dual49?.also]?.n,profile,status,loan?'huur':''].join(' '));
   const route=w.custom?'':home?'player:'+index:desk?'bid:'+t.id+':'+p.id:'story20:'+p.id;
   const row={p,route,shirt,profile,status,loan,search,tags,values,display};
   return detail?management(row,detail):row;
  });
 }
 function selected(rows,s){
  const query=norm(s.query).split(/\s+/);
  return rows.filter(r=>(!s.filter||r.tags[s.filter])&&(!s.role||r.profile===s.role)&&
   (!s.contractRole||s.contractRole===r.display.contractRole)&&
   (!s.age||(s.age==='young'?r.p.age<=21:s.age==='senior'?r.p.age>=30:r.p.age>=22&&r.p.age<30))&&
   query.every(q=>/^#\d+$/.test(q)?Number(q.slice(1))===r.shirt:r.search.includes(q))).sort((a,b)=>compare(a,b,s));
 }
 function show(r,key,format){
  const x=r.values[key];
  if(x==null)return '–';
  if(r.display[key]!=null)return r.display[key];
  switch(format){
   case 'duration':return x+(x===1?' seizoen':' seizoenen');
   case 'money':return shortCash(x);
   case 'signed':return (x>0?'+':'')+text(x);
   case 'fit':return fitness49(x)+'%';
   case 'percent':return modUiShared.minuteShare49(x);
   case 'words':return x||'–';
   case 'grade':return x.toFixed(2).replace('.',',');
   case 'effort':return text(x,1);
   case 'xg':return modUiStatistics.value21(x);
   case 'minutes':return minuteText21(x);
   case 'time':return modUiPlayerProfile.seconds(x);
   default:return text(x);
  }
 }
 function choices(w,t,rows,managed){
  const kinds=[['','Alle spelers']];
  if(openSkills(w,t))kinds.push(['base','Basis'],['bench','Bank']);
  if(!w.custom)kinds.push(['ending','Contract loopt af'],['loan','Gehuurd'],['abroad','Op interland']);
  if(!openSkills(w,t))kinds.push(['priced','Met vraagprijs']);
  kinds.push(['injured','Geblesseerd']);
  const list=key=>[...new Set(rows.map(key).filter(Boolean))].sort(order).map(x=>[x,x]);
  const result={filter:kinds,age:[['','Alle leeftijden'],['young','T/m 21 jaar'],['middle','22–29 jaar'],['senior','30 jaar en ouder']],
   role:[['','Alle profielen'],...list(r=>r.profile)]};
  if(managed){
   // Preserve the medical, contract and dressing-room filters alongside
   // the shared options for starters, substitutes, loanees and age.
   for(const k of Object.keys(managed[0]?.filters||{})){
    if(!['Basis nu','Bank nu','Interland','Loopt af','Gehuurd','Blessure'].includes(k))kinds.push([k,k]);
   }
   result.contractRole=[['','Alle contractrollen'],...list(r=>r.display.contractRole)];
  }
  return result;
 }
 function select(key,label,groups,value,marker){
  const selected=groups.flatMap(([,items])=>items).find(([k])=>k===value);
  const caption={fit:'Fitheid',grade:'Gem. cijfer',xg:'xG',xa:'xA',games:'Duels',contract:'Looptijd',steals:'Onderschept',time:'Actietijd',
   stops:'Blok voor doel',created:'Voorbereid',board:'Band gelukt',xgGames:'Duels met xG',errors:'Foutsignalen',load:'Inspanning'}[value]||selected?.[1];
  const wide=key==='year'||caption?.split(' ').some(word=>word.length>9);
  return '<label class="picker345'+(wide?' room345':'')+'">'+(marker?icon(marker):'')+'<span>'+esc(caption)+'</span>'+icon('down')+
   '<select data-pick345="'+key+'" aria-label="'+label+'">'+
   groups.map(([title,items])=>title?'<optgroup label="'+esc(title)+'">'+options(items,value)+'</optgroup>':options(items,value)).join('')+
   '</select></label>';
 }
 function intro(w,t,rows,managed){
  const item=(k,v)=>'<span>'+esc(k)+'<b>'+esc(v)+'</b></span>';
  const total=rows.length;
  const avg=key=>total?text(rows.reduce((n,r)=>n+r.values[key],0)/total,1):'–';
  return '<div class="top345"><b>'+modUiNavigation.icon('Selectie')+'Selectie ('+total+')</b>'+
   (managed?item('Inzetbaar',managed.filter(r=>!r.missing).length):'')+
   (managed?'<span class="age345">Gem. leeftijd<b>'+avg('age')+'</b></span>':item('Gem. leeftijd',avg('age')))+
   item('Gem. rating',total&&!openSkills(w,t)?'≈ '+avg('rating'):avg('rating'))+'</div>';
 }
 function filtersHtml(s,choices,managed){
  const option=(key,label)=>select(key,label,[['',choices[key]]],s[key]);
  const id=managed?'myFilters345':'filters345';
  return '<div class="find345"><label>'+icon('search')+'<input type="search" data-find345 aria-label="Zoek speler, land, profiel of rugnummer" maxlength="80" placeholder="'+(managed?'Zoek speler of #nr':'Zoek speler')+'" value="'+esc(s.query)+'"></label>'+
   '<button type="button" aria-expanded="'+s.more+'" aria-controls="'+id+'" data-toggle345>'+icon('filter')+'Filter<span></span></button></div>'+
   '<div class="filters345" id="'+id+'"'+(s.more?'':' hidden')+'>'+option('filter','Filter selectie')+option('age','Leeftijdsgroep')+option('role','Spelersprofiel')+
   (managed?option('contractRole','Contractrol')+'<button type="button" data-lineup345 aria-pressed="'+(s.sort==='lineup')+'">Volgorde opstelling</button>':'')+
   '<button type="button" data-reset345>Wis filters</button></div>';
 }
 function fieldsHtml(w,t,s,groups,scope){
  const list=Object.entries(groups).map(([k,cols])=>[k,Object.entries(cols).map(([k,[v]])=>[k,v])]);
  const pick=(key,label)=>select(key,label,key==='first'?list:[['',[['','Eén kolom']]],...list],s[key],key==='first'?'star':'list');
  const useScope=!w.custom&&(stats[s.first]||stats[s.second]);
  return '<div class="columns345">'+pick('first','Eerste statistiek')+pick('second','Tweede statistiek')+'</div>'+
   (useScope?'<div class="scope345">'+select('year','Seizoen',[['',scope.dates]],s.year,'calendar')+
      select('comp','Competitie',[['',scope.names]],s.comp)+'</div>':'');
 }
 function dataLabel(r,k,v,label){
  if(v==='–')return label+' onbekend';
  if(k==='xg'||k==='xa')return label+' '+v+' uit '+quantity(r.values.xgGames,'duel');
  if(k==='grade')return label+' '+v+' uit '+quantity(r.values.graded,'beoordeling','beoordelingen');
  if(k==='end')return 'Contract t/m '+v;
  return label+' '+v;
 }
 function rowHtml(t,r,keys,defs){
  const metrics=keys.map(key=>{
   const [label,,format]=defs[key],v=show(r,key,format);
   const className=v==='–'?'unknown345':key==='rating'||key==='now'?'grade345 '+modUiShared.rating346(v):
    format==='money'?'cash345':format==='words'?'words345':'';
   const energy=key==='fit'&&Number.isFinite(r.values.fit)?'<i aria-hidden="true" style="--pct:'+r.values.fit+'%"></i>':'';
   return '<span class="stat345" data-value345="'+key+'" aria-label="'+esc(dataLabel(r,key,v,label))+'" data-caption="'+esc(label)+'"><strong class="'+className+'">'+esc(v)+'</strong>'+energy+'</span>';
  }).join('');
  const age=r.p.age!=null&&!keys.includes('age')?r.p.age+' jr':'';
  const sub=[age,r.status].filter(Boolean).join(' · ');
  const badge=r.rank?'<i class="captain345" aria-label="'+esc(r.captain)+'" title="'+esc(r.captain)+'">'+['','C','VC','3e'][r.rank]+'</i>':'';
  const extra=(s,tone='')=>s?'<small class="'+tone+'">'+esc(s)+'</small>':'';
  const name='<span class="name345"><b>'+esc(r.p.name)+'</b><small'+(r.out?' class="absent345"':'')+'>'+flag(r.p.nat)+esc(sub)+'</small>'+
   extra(r.warning,'warn345')+extra(r.request,'warn345')+extra(r.loan)+extra(r.plan)+'</span>';
  const shirt=r.shirt?squad14.shirt(r.shirt,t,badge):'<span class="jersey345" aria-hidden="true">'+
   '<svg viewBox="0 0 42 39"><path d="M14 2Q21 9 28 2L35 4 41 13 34 17 32 14V37H10V14L8 17 1 13 7 4Z"/><path d="M17 5h8v31h-8z"/><path d="M12 3Q21 13 30 3M5 10 10 13M37 10 32 13"/></svg></span>';
  return '<button type="button" data-person345="'+esc(r.p.id)+'"'+(r.route?' data-act="'+esc(r.route)+'"':'')+' class="line345">'+
   '<span class="person345">'+shirt+name+'</span>'+metrics+icon('next')+'</button>';
 }
 function table(t,s,rows,defs){
  const keys=[s.first,s.second].filter(Boolean),visible=selected(rows,s);
  const title=key=>{
   const [long,short]=key==='name'?['Naam','Speler']:defs[key];
   const active=s.sort===key,dir=active?s.asc?'up':'down':'both';
   const hint=active?', nu '+(s.asc?'oplopend':'aflopend'):'';
   return '<button type="button" data-sort345="'+key+'" aria-pressed="'+active+'" aria-label="Sorteer op '+esc(long)+hint+'"><span>'+esc(short)+'</span>'+icon(dir)+'</button>';
  };
  const msg=!rows.length?'Nog geen spelers in deze selectie.':!visible.length?'Geen spelers gevonden.':
   visible.length<rows.length?visible.length+' van '+rows.length+' spelers':'';
  return '<div class="count345" role="status">'+esc(msg)+(msg&&rows.length?'<button type="button" data-reset345>Wis filters</button>':'')+'</div>'+
   (!visible.length?'':'<div class="list345" data-columns="'+keys.length+'"><div class="sort345">'+title('name')+keys.map(title).join('')+'</div>'+
   visible.map(r=>rowHtml(t,r,keys,defs)).join('')+'</div>');
 }
 function notes(w,t,open){
  const content=w.custom?'In je eigen competitie tellen alleen de gespeelde wedstrijden van dit toernooi.':
   (own(w,t)?'De rating geldt bij volledige fitheid. Huidige rating en actietijd houden rekening met de beschikbare energie. Je staf schat de potentie.':
    (marketDesk49(w)?'Je scouts schatten de rating, kwaliteiten en potentie. Je ziet alleen openbare vraagprijzen en je eigen openstaande loonbod per week.':
     'Zonder club zie je openbare schattingen en gepubliceerde vraagprijzen.')+' Het contractloon is privé.')+
   '</p><p>Wedstrijdcijfers gelden voor de huidige spelers bij deze club. Alleen officiële clubduels en geregistreerde beoordelingen tellen mee. Voor xG en xA tellen alleen duels met kansanalyse. Grote kansen (minstens 0,40 xG) tellen mee als ook de extra cijfers zijn bijgehouden. Bij een kaatsdoelpunt krijgt de laatste ploeggenoot die de bal raakt de goal. De ploeggenoot die de bal direct daarvoor raakte krijgt de assist. De contractduur omvat het lopende seizoen. Bij huur zie je de terugkeer apart.';
  return '<details class="notes345"'+(open?' open':'')+'><summary>Over de cijfers</summary><p>'+content+
   ' Een streepje betekent dat een cijfer ontbreekt. Tik op een kolomkop om te sorteren.</p></details>';
 }
 function model(w,t,s,managed){
  const groups=catalogue(w,t,managed),defs=Object.assign({},...Object.values(groups));
  const rows=data(w,t,managed),filters=choices(w,t,rows,managed);
  for(const [k,v] of Object.entries(filters))if(!v.some(([x])=>s[k]===x))s[k]='';
  if(!defs[s.first]||s.second&&!defs[s.second]||s.first===s.second)Object.assign(s,defaultPair(w,t));
  if(!(managed&&s.sort==='lineup')&&!['name',s.first,s.second].includes(s.sort))s.sort=s.first;
  if(!managed)s.contractRole='';
  return {rows,groups,defs,filters};
 }
 function fields(w,t,s,model){
  const scope=scopeOf(w,t,s);
  if(stats[s.first]||stats[s.second])for(const r of model.rows){
   for(const k of Object.keys(stats))delete r.values[k];
   Object.assign(r.values,performance(w,t,r.p,scope,s.comp));
  }
  return fieldsHtml(w,t,s,model.groups,scope);
 }
 function html(w,t,previous,manager){
  const managed=manager&&own(w,t)&&!w.custom&&w.teams[w.club]===t&&manager.rows.length===t.roster.length&&
   manager.rows.every((r,i)=>r.p===t.roster[i])?manager.rows:null;
  const s=settings(w,t,!!managed);
  if(previous)for(const k of Object.keys(defaults(w,t)))if(Object.hasOwn(previous,k))s[k]=previous[k];
  const m=model(w,t,s,managed);
  prepared.set(s,m);
  return '<section class="roster345" data-club="'+esc(t.id)+'" aria-label="Selectie van '+esc(t.name)+'">'+intro(w,t,m.rows,managed)+
   (managed?manager.actions:'')+filtersHtml(s,m.filters,managed)+'<div class="fields345">'+fields(w,t,s,m)+'</div>'+
   '<div class="results345">'+table(t,s,m.rows,m.defs)+'</div>'+notes(w,t,previous?.notes)+'</section>';
 }
 // There is no career desk in a custom competition. Show the same player
 // identity and playing characteristics without creating a bid or a contract.
 function customProfile(w,t,r){
  const p=r.p,ui=modUiPlayerProfile,record=performance(w,t,p,w.year,'');
  const stats='<div class="season344"><div class="cap344">Eigen competitie</div><div class="totals344">'+
   ['games','starts','minutes','goals'].map(k=>'<span><b>'+esc(show({values:record,display:{}},k,localStats[k][2]))+'</b>'+esc(localStats[k][1])+'</span>').join('')+'</div></div>';
  modUiShared.modal(p.name,'<div class="player12">'+ui.identity49(w,p,t,{number:r.shirt,role:r.profile,own:true})+
   ui.ability(p,stats)+'</div>');
 }
 // Fit whole values, including old wages with cents. With narrow screens or
 // enlarged text move the two figures under the name instead of breaking
 // the amount. Widths are based on the displayed values, never private data.
 function fit(list){
  if(!list||!list.isConnected||!list.clientWidth)return;
  const titles=list.querySelectorAll('[data-sort345]');
  const names=list.querySelector('.name345>b'),em=parseFloat(getComputedStyle(names).fontSize);
  const widths=[...titles].slice(1).map((th,i)=>{
   const cells=list.querySelectorAll('.line345 > .stat345:nth-child('+(i+2)+') > strong');
   // The sort button keeps its 44px touch target even for a short
   // label such as xA. Reserve that same space in every player row.
   return Math.max(44,Math.ceil(Math.max(th.firstElementChild.getBoundingClientRect().width+18,
    ...[...cells].map(cell=>cell.getBoundingClientRect().width))+6));
  });
  const total=widths.reduce((n,x)=>n+x,0),space=list.clientWidth-34;
  const wrap=total+em*9.3>space;
  const label=Math.ceil(titles[0].firstElementChild.getBoundingClientRect().width)+26;
  list.classList.toggle('stack345',wrap);
  list.classList.toggle('wide345',wrap&&(total+label>space||em*9>space));
  list.style.setProperty('--label',label+'px');
  list.style.setProperty('--first',widths[0]+'px');
  if(widths[1])list.style.setProperty('--second',widths[1]+'px');
 }
 function bind(w,t,previous,restore,room){
  const sheet=document.getElementById('sheet'),body=room?document.scrollingElement:sheet.querySelector('.sheetbody');
  const root=(room||body).querySelector('.roster345');
  if(!root)return;
  const s=settings(w,t,!!room),m=prepared.get(s)||model(w,t,s),find=root.querySelector('[data-find345]'),result=root.querySelector('.results345');
  const filters=Object.keys(m.filters);
  const controls=root.querySelector('.fields345'),more=root.querySelector('[data-toggle345]');
  prepared.delete(s);
  function refreshFilters(){
   for(const el of root.querySelectorAll('.filters345 select'))el.parentNode.querySelector('span').textContent=el.selectedOptions[0].textContent;
   const n=filters.filter(key=>s[key]).length;
   more.querySelector('span').textContent=n?' ('+n+')':'';
   root.querySelector('[data-lineup345]')?.setAttribute('aria-pressed',String(s.sort==='lineup'));
  }
  const tabs=room?null:body.querySelector('.prTabs');
  function resize(){
   const style=tabs&&getComputedStyle(tabs);
   const offset=style?.position==='sticky'?tabs.offsetHeight+(parseFloat(style.top)||0):parseFloat(getComputedStyle(body).scrollPaddingTop)||0;
   result.style.setProperty('--pin',offset+'px');
   fit(result.querySelector('.list345'));
  }
  function draw(){
   refreshFilters();
   result.innerHTML=table(t,s,m.rows,m.defs);
   resize();
  }
  function update(key){
   controls.innerHTML=fields(w,t,s,m);draw();
   if(key)controls.querySelector('[data-pick345="'+key+'"]')?.focus({preventScroll:true});
  }
  find.oninput=()=>{s.query=find.value;draw()};
  more.onclick=()=>{
   s.more=!s.more;
   more.setAttribute('aria-expanded',String(s.more));
   root.querySelector('.filters345').hidden=!s.more;
  };
  root.onchange=e=>{
   const el=e.target,k=el.dataset.pick345;
   if(!k)return;
   if(filters.includes(k)){s[k]=el.value;draw();return}
   if(k==='first'||k==='second'){
    const other=k==='first'?'second':'first',swap=el.value===s[other];
    // Choosing the already visible metric in a disabled second column
    // must not erase the first column or leave a stale sort key.
    if(swap&&!s[k]){el.value='';return}
    if(swap)s[other]=s[k];
    if(s.sort===s[k]&&!swap){
     s.sort=el.value||s[other];s.asc=['age','contract','end'].includes(s.sort);
    }
   }
   s[k]=el.value;
   update(k);
  };
  root.onclick=e=>{
   const el=e.target.closest('button');
   if(!el)return;
   if(el.hasAttribute('data-lineup345')){
    s.sort='lineup';s.asc=true;draw();return;
   }
   if(el.hasAttribute('data-reset345')){
    for(const k of filters){s[k]='';root.querySelector('[data-pick345="'+k+'"]').value=''}
    s.query=find.value='';draw();
    more.focus({preventScroll:true});
    return;
   }
   const key=el.dataset.sort345;
   if(key){
    s.asc=s.sort===key?!s.asc:['name','age','contract','end','shirt','country','profile','fit'].includes(key);
    s.sort=key;draw();
    root.querySelector('[data-sort345="'+key+'"]')?.focus({preventScroll:true});
    return;
   }
   if(!el.hasAttribute('data-person345'))return;
   const r=m.rows.find(row=>String(row.p.id)===el.dataset.person345);
   if(!r||!t.roster.includes(r.p)||!modWorldDeals.validOffice49(w)||
      r.route.startsWith('player:')&&(!own(w,t)||t.roster[+r.route.slice(7)]!==r.p)){
    // The global action dispatcher uses a roster index. A stale button
    // must not open another player's profile or a different club's desk.
    e.preventDefault();e.stopPropagation();return;
   }
   // The biography keeps its own calling dialog (linkBack26), including
   // filters. Player/transfer profiles must refresh the roster on return.
   if(r.route.startsWith('story20:')){el.focus({preventScroll:true});return}
   if(room){
    const scroll=body.scrollTop;
    modUiShared.return345(el,()=>{
     sheet.close();
     const current=document.querySelector('#app [data-sq-page="Spelers"] .roster345');
     if(!current||current.dataset.club!==t.id)return;
     const target=[...current.querySelectorAll('[data-person345]')].find(x=>x.dataset.person345===r.p.id);
     target?.focus({preventScroll:true});
     body.scrollTop=scroll;
    },'Selectie van '+t.name);
    return;
   }
   const snapshot=state(w,t,el);
   modUiShared.return345(el,()=>restore(snapshot),'Selectie van '+t.name);
   if(w.custom)customProfile(w,t,r);
  };
  refreshFilters();resize();
  if(window.ResizeObserver){
   let watching=false;
   const observer=new ResizeObserver(()=>{
    if(!root.isConnected){watching=false;observer.disconnect();return}
    resize();
   });
   function observe(){
    if(watching)return;
    watching=true;
    observer.observe(result);
    if(tabs)observer.observe(tabs);
   }
   observe();
   // An unemployed manager's biography restores the actual dialog nodes.
   root.addEventListener('focusin',observe);
  }
  if(previous){
   const match=[...result.querySelectorAll('[data-person345]')].find(el=>previous.person?el.dataset.person345===previous.person:el.dataset.act===previous.focus);
   match?.focus({preventScroll:true});
   body.scrollTop=previous.scroll||0;sheet.scrollTop=previous.top||0;
  }
 }
 return {html,bind,state,goals345,icon};
})();
