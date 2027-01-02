// ui/opposition.js
const modUiOpposition=(()=>{
const {byId,crest,esc,modal,$,quantity,options}=modUiShared;
const {cutoff,report,limit}=modWorldOpposition;
const {dateLabel,fixtureName}=modWorldCareer;
const pct=(n,d)=>Math.round(n*100/d)+'%';
const decimal=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:n>0&&n<.005?3:2});
const result=r=>r.gf===r.ga?'G':r.gf>r.ga?'W':'V';
function field(points){
 // Half-pitch from our own goal up to halfway, always attacking upwards.
 const spots=points.map(([x,y])=>'<circle cx="'+480*y+'" cy="'+(420-840*x)+'" r="25"/>').join('');
 return '<svg viewBox="-8 -8 496 451" role="img" aria-label="Vijf startposities met het eigen doel onderaan">'+
  '<rect width="480" height="420" fill="#115446"/><path fill="#ffffff0a" d="M0 70h480v70H0zM0 210h480v70H0zM0 350h480v70H0z"/>'+
  '<g fill="none" stroke="#92d1bd" stroke-width="4"><rect width="480" height="420" rx="8"/>'+
  '<path d="M167 0a73 73 0 0 0 146 0M92 420V302h296v118M164 420v16h152v-16"/></g>'+
  '<g fill="#eafff8" stroke="#072c28" stroke-width="6">'+spots+'</g></svg>';
}
function comparison(pair,names){
 const items=[['Via de band',s=>s.banks/s.turns],['Pogingen',s=>s.shots/s.turns],
  ['Op doel',s=>s.on/s.turns],['Op doel tegen',s=>s.against/s.faced]];
 return '<div class="compare37"><small>Gemiddeld per 100 zetten</small>'+
  items.map(([name,rate])=>{
   const bar=i=>{
    const v=pair[i].summary;
    const n=v&&(name==='Op doel tegen'?v.faced:v.turns);
    const value=n?rate(v)*100:0;
    const label=n?decimal(n<100?Math.round(value):Math.round(value*10)/10):'–';
    const title=names[i]+' · '+name+' per 100 zetten · '+label+' · bekijk per duel';
    return '<span>'+(n?'<button type="button" data-compare346="'+i+'" aria-label="'+esc(title)+'"><b>'+label+'</b></button>':'<b>–</b>')+
     '<i><em style="width:'+value+'%"></em></i></span>';
   };
   return '<div>'+bar(0)+'<strong>'+name+'</strong>'+bar(1)+'</div>';
  }).join('')+'<small>Bij ‘Op doel tegen’ tellen de zetten van de tegenpartij. Onder de 100 zetten tonen we hele aantallen. De aantallen per duel staan onder Wedstrijden.</small></div>';
}
// Only the public, filtered match sheets already displayed on this page.
// This is an interpretation, never a peek at a future lineup or tactic.
function reading49(w,own,rival,other){
 if(w.games||!rival?.turns||!rival.faced||
    !(w.coach===own||w.club===own&&!w.unemployed20&&w.teams?.[own]?.boss20?.id==='me')||
    !modWorldCoachRecord.study49.summary(w,'me').some(x=>x.key==='tactics'))return '';
 const chance=(n,d)=>(n+.5)/(d+1);
 function contrast(a,n,b,m){
  const first=chance(a,n),second=chance(b,m);
  const scatter=Math.sqrt(first*(1-first)/(n+2)+second*(1-second)/(m+2));
  return scatter>0?(first-second)/scatter:0;
 }
 const side=other?.turns?contrast(rival.banks,rival.turns,other.banks,other.turns):0;
 const threat=contrast(rival.on,rival.turns,rival.against,rival.faced);
 // Prefer the clearest observable difference, without claiming that the
 // small sample predicts the opponent's next move.
 const bank=side>Math.abs(threat);
 const enough=rival.games>1&&Math.max(side,Math.abs(threat))>=1;
 const rates=bank?'De bal ging bij hen in '+rival.banks+' van de '+rival.turns+' zetten via de lange band. Bij ons in '+other.banks+' van de '+other.turns+'.':
  'Ze schoten in '+rival.on+' van de '+rival.turns+' zetten op doel. Hun tegenstanders in '+rival.against+' van de '+rival.faced+'.';
 const tip=bank?'Houd de directe lijn naar je doel dicht. Kijk ook waar de bal na een kaats langs de zijlijn uitkomt.':
  threat>0?'Laat bij een verre aanval één schijf tussen de bal en je doel. Zo dek je een snelle tegenstoot.':
   'Kijk eerst of een tweede schijf kan aansluiten zonder de weg naar je eigen doel vrij te maken.';
 return '<aside class="deal32" data-lezen49><b>Wedstrijdplan · Tactiek</b><p>'+esc(rates)+'</p>'+
  (enough?'':'<small>Weinig houvast. Controleer dit in de openingszetten.</small>')+
  '<p>'+esc(tip)+'</p></aside>';
}
// Open only the fixture of the already filtered row. A new search by club
// or date can return another leg, the current round or an unrelated archive.
function inspect49(button,f,clubs,names,stamp,profiles){
 const sheet=$('#sheet'),top=sheet.scrollTop,previous=[...sheet.childNodes],links={};
 modUiShared.return345(button,()=>{
  sheet.replaceChildren(...previous);modUiShared.sheetPalette346(sheet);
  sheet.scrollTop=top;
 },'Terug naar analyse');
 modal('Wedstrijdverslag','<p class="muted">'+esc(stamp)+'</p>'+
  modUiFixtureReport.score49(f,names,clubs,profiles?.club)+
  modUiStatistics.matchDetail(f,names,profiles?.profile,links));
 modUiFixtureReport.bindReport346(f,names,links);
}
function showCareer346(w,fixture,rival,actions,profiles){
 show(w,fixture,rival,actions,rival,{},undefined,profiles);
}
function show(w,fixture,rival,actions='',focus=rival,filters={},selected,profiles){
 const own=fixture.h===rival?fixture.a:fixture.h;
 const f=focus===rival?fixture:{h:own,a:focus};
 const ids=[f.h,f.a],team=id=>w.teams?.[id]||byId[id]||{name:id};
 const when=r=>w.games?'Ronde '+(r.day+1):fullDay49(r,r.year,r.day);
 const nameAt=(r,key)=>{
  const past=!w.games&&r.year<w.year&&w.history?.find(h=>h.year===r.year);
  return past?modUiTournamentPanels.title33(w,past,key):team(key).name;
 };
 const tag=w.games&&f.round!=null?w.title+' · ronde '+(f.round+1):f.day!=null?fixtureName(f)+' · '+dateLabel(w,f.day):'Ploegen vergelijken';
 const source=(id,i)=>report(w,id,cutoff(w,fixture),{
  size:filters.period==='recent'?3:limit,opponent:filters.duels?ids[1-i]:null,
  year:filters.period==='year'?w.year:filters.period==='last'?w.year-1:null,
  kind:filters.same?fixture.type:null,code:filters.same?fixture.code:null
 });
 const pair=ids.map(source);
 const tabs=pair.map(({id,rows},s)=>{
  const t=team(id);
  const recent=rows.map(r=>'<i class="outcome'+result(r)+'">'+result(r)+'</i>').join('');
  return '<button data-team37="'+s+'" type="button">'+crest(t)+'<b>'+esc(t.name)+'</b>'+
   '<span>'+(recent||'Nog geen metingen')+'</span></button>';
 }).join('');
 const caption='Beide trainers zien maximaal '+limit+' gemeten duels per ploeg, nieuwste eerst.'+
  (w.finished||w.winner?'':' De huidige '+(w.games?'ronde':'speeldag')+' telt nog niet mee.');
 const pool=w.games?w.groups.flat():w.teams[own]?Object.keys(w.teams):Object.keys(w.elo||{});
 const others=pool.filter(id=>id!==own&&id!==rival).map(id=>[id,team(id).name]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
 const toggle=(key,label,on)=>'<button class="tiny" type="button" aria-pressed="'+!!on+'" data-op06="'+key+'">'+label+'</button>';
 const tools='<details'+(Object.values(filters).some(Boolean)?' open':'')+'><summary>Periode en tegenstander</summary><div class="actions">'+
  toggle('all','Laatste zes',!filters.period)+toggle('recent','Laatste drie',filters.period==='recent')+
  (w.games?'':toggle('year','Dit seizoen',filters.period==='year')+(w.history?.length?toggle('last','Vorig seizoen',filters.period==='last'):''))+
  '</div><div class="actions">'+toggle('duels','Alleen onderling',filters.duels)+
  (fixture.type&&!w.games?toggle('same','Alleen '+esc(fixtureName(fixture)),filters.same):'')+'</div></details>';
 const picker='<label>Vergelijk met<select>'+options([[rival,team(rival).name],...others],focus)+'</select></label>';
 modal('Analysecentrum','<div class="op37"><div class="tag37">'+esc(tag)+'</div>'+tools+'<div class="pair37">'+tabs+'</div>'+
  (pair.some(t=>t.summary)?comparison(pair,ids.map(id=>team(id).name)):'')+'<section aria-live="polite"></section><small class="note37">'+caption+'</small>'+picker+
  (actions&&focus===rival?'<div class="actions">'+actions+'</div>':'')+'</div>');
 const root=$('#sheet .op37'),pane=root.querySelector('section');
 root.querySelector('select').onchange=e=>show(w,fixture,rival,actions,e.target.value,filters,undefined,profiles);
 for(const button of root.querySelectorAll('[data-op06]'))button.onclick=()=>{
  const key=button.dataset.op06;
  const next=key==='duels'||key==='same'?{...filters,[key]:!filters[key]}:{...filters,period:key==='all'?'':key};
  show(w,fixture,rival,actions,focus,next,selected,profiles);
  const control=$('[data-op06="'+key+'"]');
  control.closest('details').open=true;control.focus();
 };
 const switches=root.querySelectorAll('[data-team37]');
 function select(s){
  selected=s;
  switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s)));
  const {rows,summary:a,id}=pair[s];
  const label=esc(team(id).name);
  const title='<h3>'+(profiles?.club(id)?modUiShared.btn('clubview:'+esc(id),label,'analysisName346'):label)+'</h3>';
  if(!a){
   pane.innerHTML=title+'<p>Nog geen gespeelde duels met bruikbare metingen binnen deze keuze. Bekijk een andere periode of speel een volgende wedstrijd.</p>';
   return;
  }
  const entries=rows.map(r=>{
   const game=r.fixture,ids=[game.h,game.a];
   const clubs=ids.map(team);
   const names=ids.map(k=>nameAt(r,k));
   const stamp=[when(r),w.games?w.title:fixtureName(game)].filter(Boolean).join(' · ');
   const film=modCoreReplay.hasFilm49(game);
   const label=film?'Verslag en film':game.analysis21||game.packed23?'Spelersverslag':'Teamcijfers';
   return {game,clubs,names,stamp,label,film};
  });
  const scores=entries.map(({game,names,label,stamp},i)=>{
   const r=rows[i];
   return '<div><button type="button"><span>'+esc(stamp)+'</span><b>'+esc(names.join(' – '))+'</b><strong>'+game.sc.join('–')+'</strong>'+
    '<span>'+label+' ›</span></button>'+
    '<small>'+r.banks+' van '+r.turns+' via de band · '+(r.shots?r.on+' van '+r.shots+' op doel':'geen pogingen')+' · '+r.against+' op doel tegen uit '+quantity(r.faced,'zet','zetten')+(r.xg==null?'':' · '+modUiStatistics.value21(r.xg)+' xG')+'</small></div>';
  }).join('');
  const sum=k=>rows.reduce((n,r)=>n+r[k],0);
  const spot=entries.filter(e=>e.film).length;
  const detail=rows.filter(r=>r.fixture.analysis21||r.fixture.packed23).length;
  const source='<small>'+a.turns+' eigen zetten · '+a.faced+' zetten tegen. '+detail+' van '+a.games+' met spelersverslag, '+spot+' met film.</small>';
  const explore='<details class="danger37"><summary>Doelpunten en uitblinkers</summary><div></div></details>';
  const starts=rows.filter(r=>r.points);
  const advanced=r=>r.points.filter(([x])=>x>=.37).length;
  const high=starts.filter(r=>advanced(r)>=2).length;
  const trend=starts.length>1?'<p>Bij '+high+' van de '+starts.length+' aftrappen stonden minstens twee schijven voorin.</p>':'';
  pane.innerHTML=title+'<p>'+quantity(a.games,'duel')+' · '+sum('gf')+' voor en '+sum('ga')+' tegen<br>'+
   a.banks+' van '+quantity(a.turns,'zet','zetten')+' via de lange band ('+pct(a.banks,a.turns)+'). '+
   (a.shots?a.on+' van '+quantity(a.shots,'poging','pogingen')+' op doel.':'Geen doelpogingen.')+'</p>'+
   source+(a.games===1?'<small class="note37">Eén duel geeft nog geen vast beeld van de speelstijl.</small>':'')+trend+
   (starts.length?'<div class="field37"></div>':'<p>Voor deze duels zijn geen startposities bewaard.</p>')+
   (id!==own?reading49(w,own,a,pair[1-s].summary):'')+
   explore+'<details class="sources37"><summary>Wedstrijden bekijken · '+a.games+'</summary>'+
    '<label><input type="checkbox">Cijfers per duel</label>'+scores+'</details>';
  pane.querySelectorAll('.sources37 button').forEach((button,i)=>{
   const {game,clubs,names,stamp}=entries[i];
   button.onclick=()=>inspect49(button,game,clubs,names,stamp,profiles);
  });
  const more=pane.querySelector('.danger37');
  more.ontoggle=()=>{
   if(!more.open||more.dataset.ready)return;
   const positions=[],stars=new Map();
   for(const r of rows){
    const f=r.fixture,side=Number(r.away),star=f.summary23?.[2];
    if(star?.[2]===side){
     const x=stars.get(star[0])||{id:star[0],name:star[1],n:0};
     x.n++;stars.set(star[0],x);
    }
    // Read individual positions only when the user asks for them.
    let record=f.analysis21;
    if(!record&&f.packed23)try{record=modCoreMatchStats.unpackReport23(f.packed23)}catch{continue}
    if(!record?.extra23)continue;
    for(const [j,action] of record.actions.entries()){
     if(!(action[9]>=0))continue;
     const item=record.extra23[j];
     const spot=modUiStatistics.goalContact06(item?.[5],item?.[6],action[9],side,when(r));
     if(spot)positions.push(spot);
    }
   }
   more.querySelector('div').innerHTML=modUiStatistics.goalMaps06(positions,[sum('gf'),sum('ga')])+
    '<p>Uitblinkers van deze ploeg in de gekozen duels</p>'+
    ([...stars.values()].sort((a,b)=>b.n-a.n).map(v=>'<div>'+(profiles?.profile(v,v.name)||esc(v.name))+' · '+v.n+'×</div>').join('')||'<small>Geen uitblinker voor deze ploeg vastgelegd.</small>');
   more.dataset.ready='true';
  };
  function draw(i){
   const r=starts[i],box=pane.querySelector('.field37');
   const width=r.points.map(([,y])=>y);
   const buttons=starts.length<2?'':'<div><button aria-label="Nieuwere opstelling" '+(!i?'disabled':'')+'>‹</button><span>'+(i+1)+' / '+starts.length+'</span><button aria-label="Oudere opstelling" '+(i===starts.length-1?'disabled':'')+'>›</button></div>';
   box.innerHTML=field(r.points)+'<div><small>Aftrap · '+esc(when(r))+'</small><b>tegen '+esc(nameAt(r,r.opponent))+'</b>'+
    '<span>'+pct(Math.max(...width)-Math.min(...width),1)+' veldbreedte</span><span>'+quantity(advanced(r),'schijf','schijven')+' voorin</span>'+buttons+'</div>';
   box.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>draw(j?i+1:i-1));
  }
  if(starts.length)draw(0);
 }
 for(const button of root.querySelectorAll('[data-compare346]'))button.onclick=()=>{
  const s=Number(button.dataset.compare346);
  if(s!==selected)select(s);
  const sources=pane.querySelector('.sources37');
  if(!sources)return;
  sources.open=true;
  sources.querySelector('input').checked=true;
  sources.querySelector('summary').focus({preventScroll:true});
  sources.scrollIntoView({block:'start'});
 };
 switches.forEach((b,i)=>b.onclick=()=>select(i));
 select(selected??Number(focus===f.a));
}
return {show,showCareer346,reading49};
})();
