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
 if(!d.open)return null;
 const nodes=[...d.childNodes],y=d.scrollTop,body=d.querySelector('.sheetbody'),b=body?.scrollTop;
 return ()=>{d.replaceChildren(...nodes);d.scrollTop=y;if(body)body.scrollTop=b};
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
 if(!points.length)return quiet(peak?'Hoogste registratie '+peak+'. Geen meetreeks beschikbaar.':'Geen ratingmetingen beschikbaar.');
 // Scouting protects absolute abilities. Changes are relative to the first
 // observed rating, never retroactive guesses based on today's scout report.
 if(!known){
  const origin=points[0].r;
  for(const a of points)a.r-=origin;
 }
 const mark=n=>!known&&n>0?'+'+n:String(n);
 const heading=known?'Hoogste registratie '+peak:'Sinds de eerste meting '+mark(points.at(-1).r);
 const lo=Math.max(known?1:-102,Math.min(...points.map(a=>a.r))-4),hi=Math.min(known?99:102,Math.max(...points.map(a=>a.r))+4);
 const first=points[0],last=points.at(-1),X=a=>points.length===1?173:32+278*(a.t-first.t)/(last.t-first.t),Y=n=>112-94*(n-lo)/(hi-lo);
 const grid=[hi,Math.round((hi+lo)/2),lo].map(n=>'<path d="M29 '+Y(n)+' H316" stroke="#30495d"/><text x="3" y="'+(Y(n)+4)+'">'+n+'</text>').join('');
 const line=points.map((a,i)=>(!i||a.t-points[i-1].t>1.2?'M':'L')+X(a)+' '+Y(a.r)).join(' ');
 const markers=points.map(a=>'<circle cx="'+X(a)+'" cy="'+Y(a.r)+'" r="3" fill="#81f3ce"><title>'+esc(a.label)+' · '+mark(a.r)+'</title></circle>').join('');
 return '<div class="trend26"><b>'+heading+'</b><svg viewBox="0 0 324 142" role="img" aria-label="'+(known?'Rating':'Ratingverandering')+' van '+first.r+' naar '+last.r+'">'+grid+'<path d="'+line+'" stroke="#81f3ce" stroke-width="2.6" fill="none"/>'+markers+
 '<text x="30" y="134">S'+Math.floor(first.t)+'</text>'+(Math.floor(last.t)!==Math.floor(first.t)?'<text x="314" text-anchor="end" y="134">S'+Math.floor(last.t)+'</text>':'')+'</svg></div>'+
 (!known?quiet('De grafiek toont de verandering in ratingpunten vanaf de eerste meting. De actuele rating blijft een scoutingsinschatting.'):'')+
 (points.length<2?quiet('De eerste meting is vastgelegd. De lijn verschijnt bij het volgende meetpunt.'):'')+
 '<details><summary>Alle meetpunten</summary>'+points.reverse().map(a=>line15(esc(a.label),mark(a.r))).join('')+'</details>'+modUiPlayerProfile.archive12(w,l);
}
function priorPacts34(l){
 const past=Array.isArray(l.pacts34)?l.pacts34.filter(x=>x?.coach==='me'):[];
 if(!past.length)return '';
 return '<details><summary>Onze eerdere afspraken · '+past.length+'</summary>'+past.map(x=>{
  const start=Number.isInteger(x.season)&&Number.isInteger(x.startDay34)?at26(x.season,x.startDay34)+' – ':'';
  const end=Number.isInteger(x.year)&&Number.isInteger(x.day)?at26(x.year,x.day):'';
  const goal=x.kind==='minutes'&&Number.isInteger(x.goal)?' · '+x.goal+' minuten in drie beschikbare duels':'';
  return '<p class="pastRoom21">'+esc(name(x.club))+' · '+esc(modWorldDeals.relations21.label[x.kind])+goal+' · '+
   (x.hard?'Toezegging':'Intentie')+(x.cancelled?' vervallen':x.kept?' nagekomen':' niet gehaald')+'</p>'+
   '<small>'+esc(start+end)+' · '+esc(x.reason)+'</small>';
 }).join('')+'</details>';
}
function recordView20(id){
 const g=w.globe20,found=byPlayer20(id),t=found.t;
 const nation=!found.p&&Object.values(g.nations).find(n=>n.depth21?.some(a=>a.id===id));
 const p=found.p||nation?.depth21.find(a=>a.id===id),retired=!p&&g.retired.find(a=>a[0]===id);
 if(!retired&&!p){toast('Er is nog geen loopbaan bekend.');return}
 const l=p?(p.life20||{}):archivePlayer26(retired);
 if(!l){toast('Het archief van deze speler is onleesbaar.');return}
 const years=l.years||[],measured=l.detail21||[],events=l.events||[],titles=awards26(l);
 const known=!p||t&&((t.id===w.club&&!w.unemployed20)||t.id===w.owner21?.active)||w.coach&&w.nationalCamp?.squads?.[w.coach]?.includes(id);
 const confidence=known?100:w.unemployed20?0:modUiTransferTerms.scouting20(w,p);
 const rate=k=>{
  const [a,b]=modUiTransferTerms.guess20(w,p,k,confidence);
  return a===b?a:a+'–'+b;
 };
 const attrs=l.progress12?.at(-1)?.[3]||l.final26,age=p?.age??retired[3],nat=p?.nat??retired[2];
 const club=p?(nation?'Buiten de clubcompetities':t?.name||'Transfervrij'):(l.job29?'Gekozen voor ander werk':l.outside?'Buiten de profcompetities':'Gestopt')+(l.end26?' · S'+l.end26+(l.endDay44!=null?' · '+dateLabel({year:l.end26,aug16:l.aug16},l.endDay44):''):'');
 const rating=p?rate('rating'):attrs?.length===4?Math.round(attrs.reduce((a,b)=>a+b)/4):null;
 const character=p?(confidence>=48?modWorldDeals.character20(p):'Nog onvoldoende gescout'):l.character26;
 const owner=p?.loan?.owner;
 const pr=esc(!known&&p?modWorldMarket.profile42(w,p,confidence):p?.profile||l.role26||'Spelersgegevens');
 const header='<div class="bio26">'+(t?crest(t):flag(nat))+'<div><b>'+esc(p?.name||retired?.[1]||'Onbekend')+'</b><small>'+esc(club)+'</small><small>'+esc(modDataNations.byCode[nat]?.n||nat)+' · '+age+' jaar</small></div>'+
 (rating?'<strong>'+rating+'<small>'+(!p?'Laatste':known?'Rating':'Schatting')+'</small></strong>':'')+'</div>';
 const totals=stats15(['Clubduels',l.gp||0],['Clubgoals',l.goals||0],['Interlands',l.caps??p?.caps15??0]);
 const about=(!p&&l.job29?quiet('Na '+l.job29+' seizoen'+(l.job29===1?'':'en')+' zonder contract heeft hij gekozen voor ander werk. Hij is niet meer beschikbaar op de transfermarkt.'):'')+'<details class="passport26"><summary>'+[pr,esc(character||'')].filter(Boolean).join(' · ')+'</summary>'+
 (p?.birth?line15('Geboren',esc(modWorldBirthdays.birthLabel(w,p))):'')+(owner?line15('Verhuurd door',esc(name(owner))):'')+
 (p&&!nation?line15(owner?'Contract bij eigenaar':'Contract',t&&p.contract?p.contract+(p.contract===1?' seizoen':' seizoenen'):'Vrij')+line15('Marktwaarde',cash(value(known?p:modWorldRecruitment.report9(w,me(),p)))):'')+
 (p||attrs?'<div class="attrs26">'+Object.entries(attributes).map(([k,label],i)=>'<span>'+label+' <b>'+(p?rate(k):attrs[i]??'–')+'</b></span>').join('')+'</div>':'')+
 (p&&!known?quiet('Rating en eigenschappen zijn schattingen van de scouting.'):'')+'</details>';
 const seasons=new Set([...years,...measured,...events].map(r=>r[0]));
 for(const a of p?.development||[])seasons.add(a.year);
 for(const a of l.progress12||[])seasons.add(a[0]);
 if(p)seasons.add(w.year);
 const transfer=p&&modWorldMarket.agreement14(w,p);
 const intro=header+(transfer?.summer42?quiet(moveText42(w,transfer)):p?preEntry42(t?.id||nation?.employer42?.id,p):'')+totals+about+priorPacts34(l);
 function stats(){
  const opts=[['','Hele loopbaan'],...[...seasons].sort((a,b)=>b-a).map(y=>[String(y),'Seizoen '+y+(p&&y===w.year?' · nu':'')])];
  return '<label class="period26">Periode<select id="season26">'+options(opts,p?String(w.year):'')+'</select></label><div id="figures26"></div>';
 }
 function figures(y){
  const filter=r=>!y||r[0]===y,rows=years.filter(filter),details=measured.filter(filter),ints=details.filter(intl26),clubs=details.filter(r=>!intl26(r));
  const result=new Map();
  for(const r of rows){
   const key=r[0]+'/'+r[1],a=result.get(key)||[r[0],r[1],0,0,0];
   a[2]+=r[3];a[3]+=r[5];a[4]+=r[4];result.set(key,a);
  }
  function clubDetail(yr,c,minutes){
   const m=mean26(clubs.filter(r=>r[0]===yr&&r[1]===c));
   return modCoreMatchStats.minuteText21(minutes)+' min'+(m?' · Gem. '+m.value+' ('+m.n+')':'');
  }
  const lines=[...result.values()].sort((a,b)=>b[0]-a[0]).map(([yr,c,games,goals,minutes])=>
   line15((y?'':'S'+yr+' · ')+esc(team26(c)),games+' / '+goals,clubDetail(yr,c,minutes),w.teams[c]?'clubview:'+c+':history':'')).join('');
  const summary=stats15(['Duels',y?sum26(rows,3):l.gp||0],['Goals',y?sum26(rows,5):l.goals||0],['Minuten',modCoreMatchStats.minuteText21(y?sum26(rows,4):l.min)]);
  const capCount=l.caps??p?.caps15??0,coverage=sum26(measured.filter(intl26),3)===capCount;
  const inter=y?(ints.length||coverage?sum26(ints,3):null):capCount;
  const capDebut=l.firstCap26;
  const debut=l.debut?line15('Clubdebuut',l.firstGame26?at26(l.debut,l.firstGame26[0]):'S'+l.debut,esc([l.firstGame26&&name(l.firstGame26[1]),l.debutAge&&l.debutAge+' jaar'].filter(Boolean).join(' · '))):'';
  return '<h3>Clubstatistieken</h3>'+summary+grades26(clubs,y?sum26(rows,3):l.gp)+(lines?'<small>Per club · duels / goals</small>'+lines:quiet('Geen clubduels geregistreerd in deze periode.'))+
   modUiStatistics.careerRows21({detail21:clubs})+
   (sum26(rows,3)>sum26(clubs,3)?quiet('Een deel van de oudere duels mist detailmetingen. Vóór testbouw 13 konden goals achteraf worden toegewezen.'):'')+
   '<h3>Interlands</h3>'+stats15(['Duels',inter??'–'],['Goals',y?inter==null?'–':sum26(ints,6):l.countryGoals??(coverage?sum26(ints,6):'–')],['Minuten',modCoreMatchStats.minuteText21(y?inter==null?null:sum26(ints,5)/10:l.countryMin21??(coverage?sum26(ints,5)/10:null))])+
   grades26(ints,inter)+(!coverage?quiet('De seizoensverdeling van oudere interlands is onvolledig.'):'')+modUiStatistics.careerRows21({detail21:ints})+
   quiet('Een cijfer vereist vanaf testbouw 24 minimaal 30 gespeelde minuten in één duel, inclusief verlenging. Eerdere cijfers blijven meetellen.')+
   (debut||capDebut?'<h3>Debuut</h3>'+debut+(capDebut?line15('Eerste interland',at26(...capDebut),esc(name(capDebut[2]))):''):'')+
   (p?'':coachLink26(id,l));
 }
 function clubs(){
  const groups=[],history=new Map();
  function track(id){
   if(!w.teams[id])return;
   if(!history.has(id))history.set(id,{id,games:0,goals:0,minutes:0,latest:0});
   return history.get(id);
  }
  for(const [y,c,,gp,min,goals] of years){
   const team=track(c);if(!team)continue;
   team.games+=gp;team.goals+=goals;team.minutes+=min;team.latest=y;
   let a=groups.at(-1);
   if(!a||a.id!==c||y>a.end+1){a={id:c,start:y,end:y,gp:0,goals:0};groups.push(a)}
   a.end=y;a.gp+=gp;a.goals+=goals;
  }
  const transfers=events.filter(e=>moves26.has(e[2])||['Terug na huur','Contract afgelopen','Faillissement','Jeugdcontract'].includes(e[2]));
  for(const [y,,kind,c,,from] of transfers){
   for(const id of [c,from]){const a=track(id);if(a)a.latest=Math.max(y,a.latest)}
  }
  if(t)track(t.id).latest=w.year;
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
   const periods=seasons.map(r=>'S'+r.start+(r.end===r.start?'':'–'+r.end)).join(' · ');
   const transferYears=periods?'':[...new Set(transfers.filter(e=>e[3]===a.id||e[5]===a.id).map(e=>'S'+e[0]))].join(' · ');
   const detail=[periods||transferYears,loan?'Huurperiode':'',t?.id===a.id?'Nu':'',wins?wins+(wins===1?' prijs':' prijzen'):''].filter(Boolean).join(' · ');
   return '<div class="team26">'+line15(esc(team26(a.id)),m?'Gem. '+m.value+' ('+m.n+')':'',detail,'clubview:'+a.id+':history')+
    stats15(['Duels',a.games],['Goals',a.goals],['Assists',matches.length?sum26(matches,7):'–'])+payments(a.id)+'</div>';
  }).join('');
  const list=groups.reverse().map(a=>line15(esc(team26(a.id)),'S'+a.start+(a.end===a.start?'':'–'+a.end),quantity(a.gp,'duel')+' · '+quantity(a.goals,'goal'),'clubview:'+a.id+':history')).join('');
  const other=events.filter(e=>!transfers.includes(e)&&e[2]!=='Prijs');
  const log=transfers.slice().reverse().map(([y,d,k,c,n,from,summary])=>{
   const ending=Array.isArray(summary)&&['Terug na huur','Koopoptie'].includes(k)?summary:null;
   const facts=ending?'<small>'+esc(({recall:'Teruggehaald',return:'Teruggestuurd',closing:'Club beëindigd',purchase:'Definitief overgenomen',mandatory:'Verplicht overgenomen',option:'Definitief overgenomen',normal:'Huur afgerond'})[ending[4]]||'Huur')+
    (ending[2]?' · '+modCoreMatchStats.minuteText21(ending[1])+' van '+modCoreMatchStats.minuteText21(ending[2])+' min':' · geen inzetbare minuten')+
    (ending[0]?' · '+ending[0]+'% afgesproken':'')+(ending[5]?' · extra toezegging '+ending[5]+'%'+(ending[6]!=null?' (gerealiseerd '+ending[6]+'%)':''):'')+
    (ending[7]?' · terugbetaald '+cash(ending[7]):'')+'</small>':'';

   const deal=moves26.has(k),route=deal||k==='Terug na huur';
   const label=loans26.has(k)?'Huur':k==='Koopoptie'?(ending?.[4]==='mandatory'?'Koopverplichting uitgevoerd':ending?.[4]==='purchase'?'Koop na huur':'Koopoptie gelicht'):deal?'Transfer':k;
   const fee=deal?(from==='free'||k==='Transfervrij'?'Transfervrij':!Number.isFinite(n)||n<0?'Onbekend':n?cash(n):loans26.has(k)?'Zonder huursom':'Transfervrij'):k==='Jeugdcontract'&&n?cash(n)+'/wk':'';
   const date=d===((y===w.year?w.long16:w.history.find(h=>h.year===y)?.long16)?320:172)?'S'+y+' · Seizoenswissel':at26(y,d);
   return '<div class="deal26"><small>'+date+' · '+esc(label)+'</small><div>'+esc((route?team26(from)+' → ':'')+team26(c))+'</div>'+(fee?'<b>'+fee+'</b>':'')+facts+'</div>';
  }).join('');
  const extra=other.reverse().map(([y,d,k,c,n,from],i)=>line15(esc(k),k==='Blessure'?p?.injuredUntil>w.day&&i===other.findIndex(x=>x[2]==='Blessure')?'Lopend':quantity(n,'dag','dagen'):n&&(k!=='Voorcontract'||c===w.club&&!w.unemployed20)?cash(n)+'/wk':'',at26(y,d)+' · '+esc([name(c),from].filter(Boolean).join(' · ')))).join('');
  return money+'<h3>Clubgeschiedenis</h3>'+empty15(total,'Geen clubs geregistreerd.')+(total?quiet('Tussen haakjes staat het aantal beoordeelde duels. Assists tellen mee vanaf de eerste meting.'):'')+(list?'<details><summary>Clubperiodes in volgorde</summary>'+list+'</details>':'')+'<h3>Transfers en huur</h3>'+empty15(log,'Geen overstappen geregistreerd.')+(money?quiet('Afgesproken bedragen, exclusief tekengeld, bonussen en doorverkoop. Een koopoptie telt pas na het lichten mee.'):'')+(extra?'<details><summary>Overige gebeurtenissen</summary>'+extra+'</details>':'');
 }
 function honours(){
  const prize=[],nominees=[];
  for(const a of g.awards)for(const label of prizeNames21(a,id))(label.startsWith('Nominatie')?nominees:prize).push(line15(label,'S'+a.year));
  const icon=g.icons?.[id];
  return cabinet32.prizeList(id,false)+'<details><summary>Clubonderscheidingen en nominaties</summary><h3>Teamprijzen</h3>'+empty15(titles.slice().reverse().map(([y,c,label])=>line15(esc(label),'S'+y,esc(team26(c)))).join(''),'Geen teamprijzen geregistreerd.')+
   '<h3>Onderscheidingen</h3>'+(icon?line15('Clubicoon','S'+icon[2],esc(team26(icon[1]))):'')+empty15(prize.join(''),'Geen individuele prijzen geregistreerd.')+
   (nominees.length?'<details><summary>Nominaties</summary>'+nominees.join('')+'</details>':'')+'</details>';
 }
 const back=linkBack26();
 modal('Loopbaan','<section class="story26">'+(back?'<button class="back26">‹ Terug</button>':'')+intro+
  '<div class="tabs26">'+['Cijfers','Groei','Clubs','Prijzen'].map((n,i)=>'<button data-part26="'+i+'">'+n+'</button>').join('')+'</div><div id="part26"></div>'+
  (p&&!nation&&t?.id!==w.club&&!w.unemployed20?btn('bid:'+(t?.id||'free')+':'+id,'Transfer bekijken','tiny'):'')+'</section>');
 if(back)$('#sheet .back26').onclick=back;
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
 show(0);
}
// The archive is immutable within a season. Parse retired careers once on
// demand. Retain only the columns needed by the records screen, in memory.
