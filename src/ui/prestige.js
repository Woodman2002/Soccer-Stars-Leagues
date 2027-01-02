// ui/prestige.js
const modUiPrestige=(()=>{
 const {esc,crest,btn,options,short49}=modUiShared;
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
  const old=Object.values(w.defunct22||{}).filter(t=>!w.teams[t.id]).sort((a,b)=>b.year-a.year);
  const countries=Array.from(new Set([...all.map(r=>r.team.country),...old.map(t=>t.country)])).sort();
  const archive=old.length?'<details id="prArchive"><summary>Opgeheven clubs · buiten de ranglijst</summary>'+
   old.map(t=>btn(profile(t.id),crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(t.country)+' · S'+t.founded21.year+'–'+t.year+'</small></span>›','prLink')).join('')+'</details>':'';
  return '<section class="pr36"><header><h2>Clubprestige</h2>'+
   '<p>'+all.length+' clubs · '+(all[0].prior?'Posities sinds '+all[0].reference:'Eerste meting')+'</p>'+
   (mine?'<button id="prMine">'+crest(mine.team)+' Naar mijn plek · #'+mine.rank+'</button>':'')+'</header>'+
   '<details><summary>Hoe werkt de ranglijst?</summary><p>Nationale prestaties tellen voor 50% mee, Europese voor 25%, opgebouwde historie voor 15% en de vijf sterkste spelers op volle fitheid voor 10%. De selectie is actueel. De sportieve balans verandert bij de seizoensafsluiting.</p><p>De ranglijst heeft geen invloed op het spel. Tik op een club voor de opbouw en het verloop. De pijlen tonen plaatsen op de wereldlijst, ook bij een filter.</p>'+btn('go15:Wereld:Reputatie','Bestaande spelreputatie','tiny')+'</details>'+
   '<div class="prTools"><input id="prFind" type="search" aria-label="Zoek club" placeholder="Zoek club of plaats" maxlength="70">'+
   select('Country','Alle landen',countries.map(c=>[c,c]))+select('Tier','Alle niveaus',[0,1,2,3,4].map(d=>[String(d),divName(d)]))+'</div>'+
   '<div class="prCols"><span>#</span><span id="prCount" aria-live="polite">Clubs</span><span>Score</span><span>Pos.</span></div>'+
   '<div id="prRows" role="region" aria-label="Ranglijst clubs" tabindex="0">'+all.map(r=>row(w,r)).join('')+'</div>'+archive+'</section>';
 }
 const norm=s=>talent29.searchKey49(s).replaceAll('.','');
 function bind(w){
  const find=document.getElementById('prFind');if(!find)return;
  const country=document.getElementById('prCountry'),tier=document.getElementById('prTier'),mine=document.getElementById('prMine');
  const archive=document.getElementById('prArchive');
  const lines=Array.from(document.querySelectorAll('#prRows button,#prArchive button')).map(el=>{
   const live=el.dataset.team;
   const t=live?w.teams[live]:w.defunct22[el.dataset.act.split(':')[1]];
   return {el,t,live,text:norm([t.name,place(t),short49(t)].join(' '))};
  });
  const apply=()=>{
   let n=0,old=0;
   const query=norm(find.value.trim());
   for(const {el,t,live,text} of lines){
    el.hidden=!(text.includes(query)&&(!country.value||t.country===country.value)&&(!tier.value||t.division===+tier.value));
    if(!el.hidden){if(live)n++;else old++}
   }
   document.getElementById('prRows').scrollTop=0;
   document.getElementById('prCount').textContent=n?n+(n===1?' club':' clubs'):'Geen clubs';
   if(archive){archive.hidden=!old;archive.open=!!(query&&old)}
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
  return t.founded21?.place||(modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id])?.[0]||'';
 }
 function color(t){
  const c=t.founded21?.colour||(modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id])?.[2];
  return /^#[a-f0-9]{6}$/i.test(c)?c:'#397296';
 }
 // Keep the club colours independent of loading a crest or a past season.
 // The most common second colour is white. A founder chooses both colours.
 const trims49=new Map();
 for(const [ink,clubs] of [
  ['#11151b',[14,17,19,23,26,28,33,39,43,49,51,58,64,65,69,70,73,78,85,86,98,109,116,133,136,138,143,151,152,156,165,176,182,195,201,205,215,224,226,227,229,231,235,243,251,259,900067]],
  ['#faca13',[8,16,137,153,158,161,168,192,233,252]],
  ['#15458b',[15,18,21,22,48,66,103,104,106,114,123,124,131,132,144,147,149,150,159,160,164,173,183,188,189,197,198,204,210,214,218,247,249,256]],
  ['#d62436',[46,74,111,118,134,167,170,175,179,203,213,217,255,260]],
  ['#157142',[5,11,59,79,101,187,230,236,254,265]],
  ['#75bde6',[38,50,55]],['#004d98',[102]],['#ed8c32',[154]]
 ])for(const n of clubs)trims49.set('c'+n,ink);
 function trim49(t){
  const c=t.founded21?.trim||trims49.get(t.id);
  return /^#[a-f0-9]{6}$/i.test(c)?c:'#ffffff';
 }
 // The two registered colours are kept intact on kits and stripes. For text
 // and controls derive a contrasting pair, even for custom white/black kits.
 function theme345(team){
  const first=color(team),second=trim49(team);
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const mix=(a,b,k)=>'#'+rgb(a).map((v,i)=>Math.round(v*(1-k)+rgb(b)[i]*k).toString(16).padStart(2,'0')).join('');
  const light=a=>rgb(a).reduce((sum,n,i)=>{
   const v=n/255;
   return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  },0);
  const shade=light(first)>.56||Math.max(...rgb(first))-Math.min(...rgb(first))<38;
  const hue=shade?light(second)>.72?'#354861':second:first;
  // A hint of the primary hue in the shadows, without turning a yellow
  // or white shirt into a light page. Neutral kits keep the SSL navy.
  const [r,g,b]=rgb(hue),green=g>r*1.15&&g>b*1.15;
  const red=r>g*1.2&&r>b*1.2;
  const base=green?mix('#000d06',hue,.18):red?mix('#16080d',hue,.13):mix('#030e19',hue,.135);
  const panel=green?mix('#00160d',hue,.24):red?mix('#210f15',hue,.17):mix('#071624',hue,.17);
  const hi=mix(panel,'#b0e8fa',.065);
  const pigment=red&&light(second)>.9?second:light(second)>.43&&light(second)<.87&&!shade?second:first;
  let accent=pigment;
  for(let i=1;i<=20&&(light(accent)+.05)/(light(hi)+.05)<4.6;i++)accent=mix(pigment,'#ffffff',i/20);
  return '--club:'+first+';--trim:'+second+';--accent:'+accent+';--on-accent:#06121b;--panel:'+panel+
   ';--panel-hi:'+hi+';--edge:'+mix(hi,'#e1f4ff',.24)+';--base:'+base+';--ink:#f7fbff;--muted:'+mix('#c0ccdb',accent,.11)+
   ';--shade:'+hue+';--stripe:'+(shade||light(second)>.55?first:second);
 }
 // Only presentation tokens cross the career boundary. Local club dossiers
 // can still use their own theme, even when opened from a different employer.
 function palette346(t){
  if(!t)return '';
  const theme=theme345(t);
  const c=color(t),trim=trim49(t);
  const value=k=>theme.split('--'+k+':')[1].split(';')[0];
  const main=value('accent');
  const arena=t.site37&&modWorldFacilities.seats(t)>=30000;
  return '--ssl-club:'+c+';--ssl-trim:'+trim+';--ssl-accent:'+main+';--ssl-ink:'+value('on-accent')+
   ';--ssl-shade:'+value('shade')+';--ssl-stadium:url('+(arena?'arena':'tribune')+'.webp)';
 }
 const line=(a,b)=>'<div class="prLine"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>';
 function explanation(w,t,all=table(w)){
  const id=t.id,r=all.find(x=>x.id===id);
  const mine=all.find(x=>x.id===own(w));
  const weights=[.5,.25,.15,.1];
  const components=['Nationaal','Europees','Historie','Selectie'].map((name,i)=>{
   const part=a=>a[i]*weights[i];
   const diff=r.prior?part(r.a)-part(r.prior.a):0;
   return '<div class="prMeter">'+line(name+' · '+weights[i]*100+'%',fmt(part(r.a))+(Math.abs(diff)>=.05?' ('+delta(diff)+')':''))+'<meter min="0" max="100" value="'+r.a[i]+'"></meter></div>';
  }).join('');
  const seasons=w.history.filter(h=>h.prestige36?.[id]&&(!w.prestige36.legacy||h.year>=w.prestige36.from));
  const trail=seasons.map(h=>['S'+h.year,score(h.prestige36[id])]);
  if(!w.prestige36.legacy&&w.prestige36.initial[id])trail.push(['Start',score(w.prestige36.initial[id])]);
  const last=w.finished?{year:w.year,aug16:w.aug16,clubs:modWorldSeasonRecord.clubSeasonRecords(w)}:
   w.history.find(h=>h.clubs?.[id]||modWorldSeasonRecord.unranked49(h,id)||w.estates22?.some(e=>e.id===id&&e.year===h.year));

  const winners=w.finished?w.winners:last?.winners;
  const recent=last?modUiCompetitionGuide.archiveLines49(w,last,id).slice(0,3):[];
  if(winners?.[t.country]===id)recent.push('Bekerwinnaar');
  const cup=euros.find(n=>winners?.[n]===id);
  if(cup)recent.push('Winnaar '+cup);
  return '<div class="prBody"><div class="score345"><span>Clubprestige<b>#'+r.rank+'</b></span><span>Score<b>'+fmt(r.total)+'</b></span></div><h3>Opbouw van de score</h3>'+
   (r.prior?line('Sinds '+r.reference,delta(r.total-r.prior.total)+' punten · '+(shift(r)==='–'?'zelfde plaats':shift(r)+' pl.')):'<p>De eerste volledige vergelijking volgt na een nieuw meetjaar.</p>')+
   components+'<p>Bijdragen in punten, afzonderlijk afgerond. Je positie hangt ook af van de andere clubs.</p>'+
   (mine&&mine.id!==id?btn('clubview:'+esc(mine.id),line('Mijn club · '+mine.team.name,'#'+mine.rank+' · '+fmt(mine.total)),'inlineClub345 ownRank345'):'')+
   '<h3>In het spel</h3>'+reputation49(t)+
   '<details><summary>Hoe telt prestige mee?</summary><p>Clubprestige is alleen een vergelijking. Je reputatie telt mee bij contracten en inkomsten. Op het veld tellen de spelers die werkelijk meedoen.</p>'+
   '<p>De eindstand, de sterkte van het land en de beker vormen de nationale score. Promotie telt niet apart. Europees telt de bereikte ronde, met het meeste gewicht voor de Champions League. De historie volgt eerdere prestaties in een lager tempo.</p></details>'+
   (w.prestige36.legacy?'<p>Oudere carrière · afgeleid uit de bewaarde resultaten en een schatting per divisie. Oude selecties zijn niet gereconstrueerd.</p>':
    !t.founded21&&w.prestige36.initial[id]?'<details><summary>Basis bij de start</summary><p>Nationale resultaten in 2023/24 en 2024/25, Europese clubpunten over vijf jaar en oudere hoofdprijzen. Nieuwe seizoenen wegen steeds zwaarder.</p></details>':'')+
   (recent.length?'<h3>Seizoen '+last.year+'</h3>'+recent.map(s=>'<p>'+esc(s)+'</p>').join(''):'')+
   '<h3>Verloop</h3>'+[['Nu',r.total],...trail].map(([label,n])=>'<div class="prTrack"><small>'+label+'</small><i style="width:'+n+'%"></i><b>'+fmt(n)+'</b></div>').join('')+'</div>';
 }
 function honours(w,t){
  const id=t.id,prizes=[],timeline=[],results=[];
  let best=null,continental=null;
  const history=w.history.slice();
  if(w.finished&&!history.some(h=>h.year===w.year))history.unshift({year:w.year,clubs:modWorldSeasonRecord.clubSeasonRecords(w),winners:w.winners,fixtures:w.fixtures});
  for(const h of history){
   const rec=h.clubs?.[id],year='S'+h.year;
   const awards=[];
   if(rec&&!rec.withdrawn11&&!rec.uncontested22&&rec.place){
    if(rec.place===1)awards.push(rec.division===0?'Landskampioen':divName(rec.division));
    if(!best||rec.division<best.division||rec.division===best.division&&rec.place<best.place)best={...rec,year};
   }
   if(h.winners?.[t.country]===id)awards.push('Beker '+t.country);
   for(const name of ['Supercup '+t.country,'Europese Supercup'])if(h.winners?.[name]===id)awards.push(name);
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
   if(!f.sc||f.forfeit14||!['league','cup','euro','wait','playoff','supercup'].includes(f.type)||f.h!==id&&f.a!==id)return;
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
  return '<div class="prBody honours345"><h3>'+modUiClubDossier.icon('honours')+' Prijzenkast</h3><small>Gewonnen in deze carrière</small><div class="prCups">'+(prizes.join('')||'<p>Nog geen prijzen gewonnen.</p>')+'</div>'+
   (best||continental||results.some(([diff])=>diff)?'<h3>Records</h3>':'')+(best?line('Beste plaats',divName(best.division)+' · #'+best.place+' · '+best.year):'')+(continental?line('Europa',continental.text):'')+
   (results[0]?.[0]>0?line('Grootste zege',results[0][1]):'')+(results.at(-1)?.[0]<0?line('Grootste nederlaag',results.at(-1)[1]):'')+
   '<div class="recordLinks345">'+btn('records26:'+id,'Spelerrecords en oud-spelers','tiny')+
   (w.hall32?btn('hall32::'+esc(id)+':Trainersrecords','Trainersrecords','tiny'):'')+'</div>'+
   (icons.length?'<h3>Clublegendes</h3><p>Door de club geëerd na minstens 88 wedstrijden.</p>'+icons.map(([pid,[n,,y]])=>btn('story20:'+pid,esc(n)+' · S'+y,'tiny')).join(''):'')+
   (timeline.length?'<h3>Mijlpalen</h3>'+timeline.join(''):'')+'</div>';
 }
 function supporters(w,t,expanded=false){
  if(!Number.isFinite(t.support20))return '';
  const support=Math.round(t.support20),fans=modWorldFinance.fans9(t),start=t.commerce9?.openingFans;
  const seasons=w.history.filter(y=>y.year<w.year&&Number.isFinite(y.clubs?.[t.id]?.staff20?.[2]));
  const last=seasons[0],previous=last?.clubs[t.id].staff20[2];
  const mood=t.founded21&&!fans?'In opbouw':support>=70?'Enthousiast':support>=55?'Positief':support>=45?'Afwachtend':support>=30?'Kritisch':'Onrustig';
  const recent=Array.isArray(t.pulse49)?t.pulse49.slice(-10).filter(row=>Array.isArray(row)&&row.length>=5).reverse():[];
  const names={match:'Uitslagen',price:'Kaartprijzen',icon:'Clubiconen',return:'Clubiconen',coach:'Trainerswissel',ground:'Verhuizing',academy:'Eigen jeugd',promotion:'Promotie',relegation:'Degradatie'};
  const club=id=>w.teams[id]?.name||w.defunct22?.[id]?.name||'andere club';
  const topics=new Map();
  function weigh(label,n){
   if(n)topics.set(label,(topics.get(label)||0)+n);
  }
  // Estimate the remaining contribution over this window only. Show
  // the actual before/after values, including decay and limits.
  let weight=1;
  const events=recent.map(([year,day,key,before,after,x,y,z,comfort,derby])=>{
   const change=after-before,kind=names[key];
   let label=kind;
   if(key==='match'){
    const fade=(5000-before)*.04;
    weigh(kind,weight*(change-fade-comfort));weigh('Stadioncomfort',weight*comfort);
    label=(derby?'Rivalenduel · ':'')+y+'–'+z+' tegen '+club(x)+(comfort?' · '+(comfort>0?'prettig':'tegenvallend')+' stadioncomfort':'');
    weight*=.96;
   }else{
    weigh(kind,weight*change);
    if(key==='price')label='Los kaartje van € '+x+' tegen '+club(y)+' te duur';
    if(key==='coach')label='Vertrek trainer '+x;
    if(key==='return')label='Clubicoon '+x+' keert terug';
    if(key==='icon'||key==='academy')label=(key==='icon'?'Clubicoon ':'Eigen talent ')+x+' naar '+club(y);
    if(key==='promotion'||key==='relegation')label=kind+' naar '+divName(x);
   }
   const fmt=n=>(n/100).toLocaleString('nl-NL',{maximumFractionDigits:Math.abs(change)<10?2:1});
   return '<li><small>S'+year+' · '+esc(modUiNews.day(w,year,day))+'</small><span>'+esc(label)+'</span><b>'+fmt(before)+' → '+fmt(after)+'</b></li>';
  }).join('');
  const factors=[...topics].filter(([,n])=>Math.abs(n)>=1).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const focus=factors.slice(0,3).map(([k,n])=>esc(k)+(n>0?' ↑':' ↓')).join(' · ');
  const culture=t.culture20;
  const direction=culture&&(culture.youth>.6?'Eigen jeugd':culture.risk>.6?'Groeien':culture.tradition>.6?'Traditie':'Evenwicht');
  return '<div class="prFans">'+line('Supporters · '+mood,support+'/100')+
   '<meter min="0" max="100" value="'+support+'" aria-label="Supportersvertrouwen"></meter>'+
   (last?'<small>Eind seizoen '+last.year+' · '+previous+'/100 · '+(support===previous?'onveranderd':
    (support>previous?'+':'')+(support-previous)+(Math.abs(support-previous)===1?' punt':' punten'))+'</small>':'')+
   (focus?'<p>Weegt nu mee · '+focus+'</p>':'')+
   '<details class="pulse49"'+(expanded?' open':'')+'><summary>Verloop en reacties</summary>'+
   line('Vaste aanhang',fans.toLocaleString('nl-NL'))+
   (Number.isFinite(start)&&start!==fans?line('Bij de start van het seizoen',start.toLocaleString('nl-NL')):'')+
   (direction?line('Clubcultuur',direction):'')+
   (events?'<p>Tot tien reacties, van nieuw naar oud. De cijfers tonen het vertrouwen voor en na de gebeurtenis. Na een officieel duel wegen oudere ervaringen iets minder mee.</p><ol>'+events+'</ol>':
    '<p>Nog geen reacties vastgelegd.</p>')+
   (seasons.length>1?'<details><summary>Vertrouwen per seizoen</summary>'+seasons.map(y=>line('Seizoen '+y.year,y.clubs[t.id].staff20[2]+'/100')).join('')+'</details>':'')+'</details></div>';
 }
 function coaches(w,t,compact=false,open=false,hiring=''){
  const h=w.hall32;
  const spells=(h?.spells||[]).filter(s=>!s.national&&s.c===t.id&&!s.owner).reverse();
  const date=d=>new Date(d*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
  const entries=spells.map(s=>{
   const current=!s.end&&s.id===t.boss20?.id,name=h.names[s.id]||(current?t.boss20.name:'Onbekend');
   const title=h.people?.[s.id]||current?btn('bio32:'+encodeURIComponent(s.id),esc(name)+' ›','coach49'):'<b>'+esc(name)+'</b>';
   return '<div>'+title+'<small>'+esc((s.partial?'Bekend vanaf ':'')+date(s.start)+
    ' – '+(s.end?date(s.end):current?'nu':'einde onbekend')+(s.why?' · '+s.why:''))+'</small></div>';
  });
  // An old save can have appointment records without a reliable end date.
  const known=entries.length?entries.join(''):(t.coachingHistory||[]).map(r=>
   '<div><b>'+esc(r.name)+'</b><small>Aangesteld in seizoen '+esc(r.year)+' · '+esc(r.reason)+'</small></div>').join('');
  return (!compact&&t.boss20?line('Trainer',t.boss20.name):'')+
   '<details class="prCoaches fold345"'+(open?' open':'')+'><summary>'+(compact?modUiClubDossier.icon('staff'):'')+'Trainersgeschiedenis</summary><div>'+
    (known||'<p>Nog geen aanstellingen vastgelegd.</p>')+
    (hiring?'<details><summary>Aanstellingskosten en speelstijl</summary>'+hiring+'</details>':'')+
    (!compact&&w.teams[t.id]&&t.boss20?btn('boss20:'+esc(t.id),'Trainersprofiel','tiny'):'')+'</div></details>';
 }
 function reputation49(t){
  const rep=t.rep20;
  return (Number.isFinite(t.prestige)?line('Spelreputatie',fmt(t.prestige)):'')+
   (rep?'<details><summary>Sport, historie, buitenland en financiën</summary>'+[
    ['Sportief','sport'],['Historisch','history'],['Internationaal','world'],['Financieel','finance']
   ].map(([label,key])=>Number.isFinite(rep[key])?line(label,fmt(rep[key])):'').join('')+'</details>':'');
 }
 function kit49(){
  return '<details class="kit49"><summary>Thuis en uit</summary><div>'+
   ['Thuis','Uit'].map(s=>'<figure><canvas width="112" height="112" aria-label="'+s+'"></canvas><figcaption>'+s+'</figcaption></figure>').join('')+'</div></details>';
 }
 function archived49(w,t){
  return '<div class="prBody oldClub345"><div class="club-profile">'+crest(t,'club-emblem')+'<h3>'+esc(t.name)+'</h3>'+'<div>'+esc([short49(t),place(t),t.country].filter(Boolean).join(' · '))+'</div></div>'+
   line('Opgericht','Seizoen '+t.founded21.year)+line('Opgeheven','Seizoen '+t.year)+
   (t.founded21.stadium?line('Eerste stadion',t.founded21.stadium):'')+kit49()+
   '<h3>Laatste gegevens</h3>'+reputation49(t)+supporters(w,t)+coaches(w,t)+honours(w,t)+'</div>';
 }
 function facilities345(w,t){
  const F=modWorldFacilities;
  if(!t.site37)return '';
  return Object.entries(F.buildings).map(([k,label])=>{
   const level=F.level(t,k),b=F.job(t,k);
   return line(label,(level?level+'/10 · staat '+Math.round(F.state(t,k))+'%':'Afwezig')+
    (b?' · '+F.works[b.type]+' '+Math.floor(F.progress(w,b).pct*100)+'%':''));
  }).join('');
 }
 function identity(w,t){
  const primary=!w.custom&&modWorldBoard.currentGoal45(w,t);
  const internal=modWorldDeals.controls42(w,t);
  const goals=primary?[primary,...(internal&&t.assignment?.year===w.year?t.assignment.goals?.slice(1)||[]:[])]:[];
  return (t.founded21?line('Opgericht','Seizoen '+t.founded21.year):'')+
   (Number.isFinite(t.manager)?line('Trainerniveau',t.manager):'')+
   line('Speelstijl',modWorldCoachMarket.styleName(t.style))+
   line('Clubvoorkeur',modWorldCoachMarket.styleName(t.clubStyle??t.style))+
   (goals.length?'<p>'+esc(goals.map(g=>g.label).join(' · '))+'</p>':'');
 }
 return {screen,bind,identity,honours,explanation,color,trim49,supporters,archived49,theme345,palette346,place,coaches,kit49,facilities345};
})();
