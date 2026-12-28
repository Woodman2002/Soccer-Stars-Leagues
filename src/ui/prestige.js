// ui/prestige.js
const modUiPrestige=(()=>{
 const {esc,crest,btn,options}=modUiShared;
 const {table,score}=modWorldPrestige;
 const {divName,euros}=modWorldCompetitions;
 const fmt=n=>n.toFixed(1).replace('.',',');
 const delta=n=>(n>0?'+':'')+fmt(n);
 const own=w=>w.unemployed20?w.owner21?.active:w.club;
 const profile=(id,page='identity')=>'clubpage:'+id+':'+page;
 const shift=r=>!r.prior?'·':r.prior.rank===r.rank?'–':(r.prior.rank>r.rank?'▲ ':'▼ ')+Math.abs(r.prior.rank-r.rank);
 const movement=r=>!r.prior?'':r.prior.rank>r.rank?'rise':r.prior.rank<r.rank?'fall':'';

 function row(w,r){
  const t=r.team,self=t.id===own(w);
  return '<button class="prRow'+(self?' prSelf':'')+'" data-act="'+profile(t.id)+'" data-team="'+t.id+'"><b>'+r.rank+'</b>'+crest(t)+
   '<span><strong>'+esc(t.name)+'</strong><small>'+esc(t.country)+' · '+divName(t.division)+'</small></span><b>'+fmt(r.total)+'</b><small class="'+movement(r)+'">'+shift(r)+'</small></button>';
 }
 function screen(w){
  const all=table(w),mine=all.find(x=>x.id===own(w));
  const select=(key,label,values)=>'<select aria-label="'+label+'" id="pr'+key+'">'+options([['',label],...values],'')+'</select>';
  const countries=Array.from(new Set(all.map(r=>r.team.country))).sort();
  return '<section class="pr36"><header><h2>Clubprestige</h2>'+
   '<p>'+all.length+' clubs · '+(all[0].prior?'Posities sinds '+all[0].reference:'Eerste meting')+'</p>'+
   (mine?'<button id="prMine">'+crest(mine.team)+' Naar mijn plek · #'+mine.rank+'</button>':'')+'</header>'+
   '<details><summary>Hoe werkt de ranglijst?</summary><p>Nationale prestaties tellen voor 50% mee, Europese voor 25%, opgebouwde historie voor 15% en de vijf sterkste spelers op volle fitheid voor 10%. De selectie is actueel. De sportieve balans verandert bij de seizoensafsluiting.</p><p>De ranglijst heeft geen invloed op het spel. Tik op een club voor de opbouw en het verloop. De pijlen tonen plaatsen op de wereldlijst, ook bij een filter.</p>'+btn('go15:Wereld:Reputatie','Bestaande spelreputatie','tiny')+'</details>'+
   '<div class="prTools"><input id="prFind" type="search" aria-label="Zoek club" placeholder="Zoek club of plaats" maxlength="70">'+
   select('Country','Alle landen',countries.map(c=>[c,c]))+select('Tier','Alle niveaus',[0,1,2,3,4].map(d=>[String(d),divName(d)]))+'</div>'+
   '<div class="prCols"><span>#</span><span id="prCount" aria-live="polite">Clubs</span><span>Score</span><span>Pos.</span></div>'+
   '<div id="prRows" role="region" aria-label="Ranglijst clubs" tabindex="0">'+all.map(r=>row(w,r)).join('')+'</div></section>';
 }
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.]/g,'');
 function bind(w){
  const find=document.getElementById('prFind');if(!find)return;
  const country=document.getElementById('prCountry'),tier=document.getElementById('prTier'),mine=document.getElementById('prMine');
  const lines=Array.from(document.querySelectorAll('#prRows button')).map(el=>{
   const t=w.teams[el.dataset.team];
   return {el,t,text:norm(t.name+' '+place(t))};
  });
  const apply=()=>{
   let n=0;
   for(const {el,t,text} of lines){
    el.hidden=!(text.includes(norm(find.value.trim()))&&(!country.value||t.country===country.value)&&(!tier.value||t.division===+tier.value));
    if(!el.hidden)n++;
   }
   document.getElementById('prRows').scrollTop=0;
   document.getElementById('prCount').textContent=n?n+(n===1?' club':' clubs'):'Geen clubs';
  };
  find.oninput=country.onchange=tier.onchange=apply;
  apply();
  if(mine)mine.onclick=()=>{
   find.value=country.value=tier.value='';apply();
   const target=document.querySelector('.prSelf');
   target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
  };
 }
 function place(t){
  return t.founded21?.place||modDataIdentity.clubs[t.id]?.[0]||'';
 }
 function color(t){
  const c=t.founded21?.colour||modDataIdentity.clubs[t.id]?.[2];
  return /^#[a-f0-9]{6}$/i.test(c)?c:'#397296';
 }
 function head(w,t){
  const r=table(w).find(x=>x.id===t.id);
  if(!r)return '';
  const info=modDataIdentity.clubs[t.id];
  return '<button class="prHead" style="--club:'+color(t)+'" data-act="'+profile(t.id,'prestige')+'">'+crest(t,'club-emblem')+
   '<span><strong>'+esc([place(t),info?.[1]].filter(Boolean).join(' · ')||t.country)+'</strong><small>'+esc(t.country)+' · '+divName(t.division)+'</small></span>'+
   '<span><small>#'+r.rank+' · Prestige</small><b>'+fmt(r.total)+'</b></span></button>';
 }
 const line=(a,b)=>'<div class="prLine"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>';
 function explanation(w,t){
  const id=t.id,r=table(w).find(x=>x.id===id);
  const weights=[.5,.25,.15,.1];
  const components=['Nationaal','Europees','Historie','Selectie'].map((name,i)=>{
   const part=a=>a[i]*weights[i];
   const diff=r.prior?part(r.a)-part(r.prior.a):0;
   return '<div class="prMeter">'+line(name+' · '+weights[i]*100+'%',fmt(part(r.a))+(Math.abs(diff)>=.05?' ('+delta(diff)+')':''))+'<meter min="0" max="100" value="'+r.a[i]+'"></meter></div>';
  }).join('');
  const seasons=w.history.filter(h=>h.prestige36?.[id]&&(!w.prestige36.legacy||h.year>=w.prestige36.from));
  const trail=seasons.map(h=>['S'+h.year,score(h.prestige36[id])]);
  if(!w.prestige36.legacy&&w.prestige36.initial[id])trail.push(['Start',score(w.prestige36.initial[id])]);
  const last=w.finished?{year:w.year,clubs:modWorldSeasonRecord.clubSeasonRecords(w)}:w.history.find(h=>h.clubs?.[id]);
  const start=modDataIdentity.clubs[id];
  const winners=w.finished?w.winners:last?.winners;
  const recent=last?modWorldSeasonRecord.archiveLines(last,id).slice(0,3):[];
  if(winners?.[t.country]===id)recent.push('Bekerwinnaar');
  const cup=euros.find(n=>winners?.[n]===id);
  if(cup)recent.push('Winnaar '+cup);
  return '<div class="prBody"><h3>Opbouw van de score</h3>'+
   (r.prior?line('Sinds '+r.reference,delta(r.total-r.prior.total)+' punten · '+(shift(r)==='–'?'zelfde plaats':shift(r)+' pl.')):'<p>De eerste volledige vergelijking volgt na een nieuw meetjaar.</p>')+
   components+'<p>Bijdragen in punten, afzonderlijk afgerond. Je positie hangt ook af van de andere clubs.</p>'+
   '<p>De eindstand, de sterkte van het land en de beker vormen de nationale score. Promotie telt niet apart. Europees telt de bereikte ronde, met het meeste gewicht voor de Champions League. De historie volgt eerdere prestaties in een lager tempo.</p>'+
   (w.prestige36.legacy?'<p>Oudere carrière · afgeleid uit de bewaarde resultaten en een schatting per divisie. Oude selecties zijn niet gereconstrueerd.</p>':
    !t.founded21&&w.prestige36.initial[id]?'<details><summary>Basis bij de start</summary><p>Nationale resultaten in 2023/24 en 2024/25, Europese clubpunten over vijf jaar en oudere hoofdprijzen. Nieuwe seizoenen wegen steeds zwaarder.</p></details>':'')+
   (start?.[5]?'<p>Vóór deze carrière · '+esc(start[5])+'</p>':'')+
   (recent.length?'<h3>Seizoen '+last.year+'</h3>'+recent.map(s=>'<p>'+esc(s)+'</p>').join(''):'')+
   '<h3>Verloop</h3>'+[['Nu',r.total],...trail].map(([label,n])=>'<div class="prTrack"><small>'+label+'</small><i style="width:'+n+'%"></i><b>'+fmt(n)+'</b></div>').join('')+'</div>';
 }
 function honours(w,t){
  const id=t.id,prizes=[],timeline=[],results=[];
  let best=null,continental=null;
  const history=w.history.slice();
  if(w.finished)history.unshift({year:w.year,clubs:modWorldSeasonRecord.clubSeasonRecords(w),winners:w.winners,fixtures:w.fixtures});
  for(const h of history){
   const rec=h.clubs?.[id],year='S'+h.year;
   const awards=[];
   if(rec&&!rec.withdrawn11&&!rec.uncontested22&&rec.place){
    if(rec.place===1)awards.push(rec.division===0?'Landskampioen':divName(rec.division));
    if(!best||rec.division<best.division||rec.division===best.division&&rec.place<best.place)best={...rec,year};
   }
   if(h.winners?.[t.country]===id)awards.push('Beker '+t.country);
   const victory=euros.findIndex(n=>h.winners?.[n]===id);
   if(victory>=0)awards.push(euros[victory]);
   const z=modWorldPrestige.results(h)[id],cup=victory>=0?victory:z?.eu??rec?.europe;
   const round=victory>=0?3:z?.stage===5?2:z?.stage>=3?1:0;
   if(cup!=null){
    const value=[1,.72,.49][cup]*[23,66,84,100][round];
    if(!continental||value>continental.value)continental={value,text:euros[cup]+' · '+['poule','halve finale','finale','winnaar'][round]+' · '+year};
   }
   for(const p of awards)prizes.push('<div class="prCup"><b>'+year+'</b><span>'+esc(p)+'</span></div>');
   const events=awards.slice();
   if(rec?.next!=null&&rec.next!==rec.division&&!rec.withdrawn11)events.push((rec.next<rec.division?'Promotie naar ':'Degradatie naar ')+divName(rec.next));
   if(cup!=null&&round<3)events.push(euros[cup]+' · '+['poule','halve finale','finale'][round]);
   if(events.length)timeline.push(line(year,events.join(' · ')));
  }
  function game(f,y){
   if(!f.sc||f.forfeit14||!['league','cup','euro','wait','playoff'].includes(f.type)||f.h!==id&&f.a!==id)return;
   const side=Number(f.a===id),opp=side?f.h:f.a;
   results.push([f.sc[side]-f.sc[1-side],f.sc[side]+'–'+f.sc[1-side]+' tegen '+(w.teams[opp]?.name||w.defunct22?.[opp]?.name||opp)+' · S'+y]);
  }
  for(const f of w.fixtures)game(f,w.year);
  for(const h of w.history){
   for(const f of h.reports||[])game(f,h.year);
   for(const a of h.scores||[])if(a[0]===id||a[1]===id)game(modWorldSeasonRecord.scoreRecord(a),h.year);
  }
  results.sort((a,b)=>b[0]-a[0]);
  const icons=Object.entries(w.globe20?.icons||{}).filter(([,v])=>v[1]===id);
  return '<div class="prBody"><small>Vanaf de start van deze carrière · geregistreerde duels</small><h3>Prijzenkast</h3><div class="prCups">'+(prizes.join('')||'Nog geen prijzen.')+'</div>'+
   '<h3>Records</h3>'+(best?line('Beste plaats',divName(best.division)+' · #'+best.place+' · '+best.year):'')+(continental?line('Europa',continental.text):'')+
   (results[0]?.[0]>0?line('Grootste zege',results[0][1]):'')+(results.at(-1)?.[0]<0?line('Grootste nederlaag',results.at(-1)[1]):'')+
   btn('records26:'+id,'Spelerrecords en oud-spelers','tiny')+
   (icons.length?'<h3>Clublegendes</h3><p>Door de club geëerd na minstens 88 wedstrijden.</p>'+icons.map(([pid,[n,,y]])=>btn('story20:'+pid,esc(n)+' · S'+y,'tiny')).join(''):'')+
   (timeline.length?'<h3>Mijlpalen</h3>'+timeline.join(''):'')+'</div>';
 }
 function supporters(w,t){
  if(!Number.isFinite(t.support20))return '';
  const support=Math.round(t.support20);
  const last=w.history.find(y=>y.year<w.year&&Number.isFinite(y.clubs?.[t.id]?.staff20?.[2]));
  const previous=last?.clubs[t.id].staff20[2];
  const mood=support>=70?'Enthousiast':support>=55?'Positief':support>=45?'Afwachtend':support>=30?'Kritisch':'Onrustig';
  return '<div class="prFans">'+line('Supporters · '+mood,support+'/100')+
   '<meter min="0" max="100" value="'+support+'" aria-label="Supportersvertrouwen"></meter>'+
   (last?'<small>Eind seizoen '+last.year+' · '+previous+'/100 · '+(support===previous?'onveranderd':
    (support>previous?'+':'')+(support-previous)+' punten')+'</small>':'')+'</div>';
 }
 function coaches(w,t){
  const h=w.hall32;
  const spells=(h?.spells||[]).filter(s=>!s.national&&s.c===t.id&&!s.owner).reverse();
  const date=d=>new Date(d*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
  const entries=spells.map(s=>{
   const current=!s.end&&s.id===t.boss20?.id,name=h.names[s.id]||(current?t.boss20.name:'Onbekend');
   return '<div><b>'+esc(name)+'</b><small>'+esc((s.partial?'Bekend vanaf ':'')+date(s.start)+
    ' – '+(s.end?date(s.end):current?'nu':'einde onbekend')+(s.why?' · '+s.why:''))+'</small></div>';
  });
  // An old save can have appointment records without a reliable end date.
  const known=entries.length?entries.join(''):(t.coachingHistory||[]).map(r=>
   '<div><b>'+esc(r.name)+'</b><small>Aangesteld in seizoen '+esc(r.year)+' · '+esc(r.reason)+'</small></div>').join('');
  return (t.boss20?line('Trainer',t.boss20.name):'')+
   '<details class="prCoaches"><summary>Trainersgeschiedenis</summary>'+
    (known||'<p>Nog geen aanstellingen vastgelegd.</p>')+
    btn(profile(t.id,'staff'),'Trainer en aanstellingen')+'</details>';
 }
 function identity(w,t){
  const info=modDataIdentity.clubs[t.id],primary=modWorldBoard.currentGoal45(w,t);
  const goals=primary?[primary,...(t.assignment?.year===w.year?t.assignment.goals?.slice(1)||[]:[])]:[];
  const stadium=modWorldInvestment.name(t);
  const F=modWorldFacilities,n=F.seats(t);
  const sites=t.site37?'<details><summary>Voorzieningen</summary>'+
   Object.entries(F.buildings).map(([k,label])=>{
    const level=F.level(t,k),b=F.job(t,k);
    return line(label,(level?level+'/10 · staat '+Math.round(F.state(t,k))+'%':'Afwezig')+
     (b?' · '+F.works[b.type]+' '+Math.floor(F.progress(w,b).pct*100)+'%':''));
   }).join('')+'</details>':'';
  return '<div class="prBody">'+supporters(w,t)+coaches(w,t)+line('Stadion in het spel',n.toLocaleString('nl-NL')+' plaatsen')+
   (stadium?line(t.founded21||t.site37?.moved?'Thuisbasis':'Stadion in clubhistorie',stadium):'')+sites+
   (t.founded21?line('Opgericht','Seizoen '+t.founded21.year):info?.[4]||info?.[5]?'<h3>Vóór deze carrière</h3>'+(info[4]?'<p>'+esc(info[4])+'</p>':'')+
    (info[5]?(info[4]?'<details><summary>Sportieve achtergrond</summary><p>'+esc(info[5])+'</p></details>':'<p>'+esc(info[5])+'</p>'):''):'')+
   modUiRivalry.links(w,t)+
   '<h3>Clubkoers in deze carrière</h3>'+line('Basisrating',t.roster.length>=5?fmt(modCorePlayers.quality(t)):'Tekort van '+(5-t.roster.length))+
   line('Trainerniveau',t.manager)+line('Spelvoorkeur',modWorldCoachMarket.styleName(t.clubStyle??t.style))+
   (goals.length?'<p>'+esc(goals.map(g=>g.label).join(' · '))+'</p>':t.board20?'<p>'+esc(modWorldDeals.vision20(t.board20))+'</p>':'')+
   '<div class="actions">'+btn(profile(t.id,'honours'),'Prijzen en records','tiny')+btn(profile(t.id,'prestige'),'Waarom deze score?','tiny')+'</div></div>';
 }
 return {screen,bind,head,identity,honours,explanation,color};
})();
