// ui/heritage42.js
const modUiHeritage42=(()=>{
 const {esc,options,crest,btn}=modUiShared;
 const {cash}=modUiShared,F=modWorldFacilities,R=modWorldSeasonRecord;
 const fmt=n=>Number.isFinite(n)?n.toLocaleString('nl-NL',{maximumFractionDigits:1}):'—';
 const money=n=>Number.isFinite(n)?cash(n):'—';
 const note=s=>'<p class="haHint">'+esc(s)+'</p>';
 const line=(k,v)=>'<div class="haLine"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
 const day=n=>new Date(n*86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const club=(w,id)=>w.teams[id]||w.defunct22?.[id];
 const metrics={value:['Clubwaarde',money],sport:['Sportieve reputatie',fmt],fans:['Supporters',fmt],
  seats:['Stadionplaatsen',fmt],faith:['Supportersvertrouwen',fmt],cash:['Clubkas',money],reputation:['Clubreputatie',fmt]};
 const views={home:'Verloop',year:'Seizoenen',return:'Rendement',squad:'Spelers',coaches:'Trainers',ground:'Sportpark'};
 function choices(w,t){
  const list=(w.owner21?.foundings||[]).map(id=>club(w,id)).filter(Boolean);
  if(t&&!list.includes(t))list.push(t);
  return list;
 }
 function timeline(w,t){
  const id=t.id,book=(w.owner21?.book||[]).filter(x=>x.id===id);
  const live=!!w.teams[id],opening=t.founded21?.opening42;
  const years=(w.history||[]).filter(h=>h.year>=(t.founded21?.year||1)&&h.year<=(live?w.year:t.year)).slice().reverse();
  const spectators=new Map((t.crowds9||[]).map(a=>[a[0],a]));
  const rows=years.map(h=>{
   const rec=h.clubs?.[id],r=h.heritage42?.[id],save=rec?.money??h.unrankedMoney22?.[id];
   const b=r?.ledger||(h.club===id&&h.finance?.year===h.year?h.finance:t.ledger?.year===h.year?t.ledger:null);
   const crowd=spectators.get(h.year);
   const data=r||{cash:b?.closing??save?.[0],fans:crowd?.[7],sport:rec?.staff20?.[1],faith:rec?.staff20?.[2]};
   return {year:h.year,label:'S'+h.year,h,rec,b,crowd,data,save};
  });
  const points=[...(t.founded21?[{label:'Start',data:opening||{}}]:[]),...rows];
  if(live)points.push({label:'Nu',data:R.heritage42(w,t)});
  return {w,t,id,rows,points,live,book};
 }
 function chart(points,k){
  const [label,format]=metrics[k],n=points.length;
  const a=points.map(p=>p.data[k]),values=a.filter(Number.isFinite);
  if(!values.length)return note('Geen metingen voor '+label.toLowerCase()+'.');
  const lo=Math.min(...values),hi=Math.max(...values);
  const x=i=>n===1?150:8+284*i/(n-1),y=v=>hi===lo?48:86-76*(v-lo)/(hi-lo);
  const plot=a.map((v,i)=>!Number.isFinite(v)?'':(Number.isFinite(a[i-1])?'L':'M')+x(i).toFixed(2)+','+y(v).toFixed(2)).join('');
  const dots=a.map((v,i)=>!Number.isFinite(v)?'':'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(i===n-1?4:2.5)+'"><title>'+esc(points[i].label+' · '+format(v))+'</title></circle>').join('');
  const range=hi===lo?format(lo):format(lo)+' – '+format(hi);
  return '<div class="haChart"><strong>'+esc(format(a.at(-1)))+'</strong><small>Bereik '+esc(range)+'</small>'+
   '<svg role="img" aria-label="'+esc(label+' per meetmoment')+'" viewBox="0 0 300 96"><path d="M8 10H292M8 48H292M8 86H292" fill="none" stroke="#90c2d542" stroke-dasharray="3 4"/>'+
   '<path d="'+plot+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>'+dots+'</svg>'+
   '<div><span>'+esc(points[0].label)+'</span><span>'+esc(points.at(-1).label)+'</span></div></div>';
 }
 function home({w,t,points},k='value'){
  const last=points.at(-1)?.data||{},start=points[0]?.data||{};
  return '<label class="haSelect">Toon<select id="haMetric">'+options(Object.entries(metrics).map(([v,[s]])=>[v,s]),k)+'</select></label>'+
   '<div id="haChart">'+chart(points,k)+'</div><div class="haCompare"><small>Meetmoment</small><small>'+esc(points[0]?.label)+'</small><small>'+esc(points.at(-1)?.label)+'</small>'+
   Object.entries(metrics).map(([key,[name,f]])=>'<span>'+name+'</span><span>'+esc(f(start[key]))+'</span><b>'+esc(f(last[key]))+'</b>').join('')+'</div>'+
   note('Elk punt staat voor een meting bij oprichting, jaarafsluiting of vandaag. Clubwaarde is de geschatte waarde van alle aandelen. Een streepje betekent dat de meting ontbreekt.')+
   modUiPrestige.honours(w,t);
 }
 function year({rows,id,t,w},selected){
  if(!rows.length)return note('Na de eerste afsluiting staat hier per seizoen de eindstand, de ontwikkeling van de club en de jaarrekening.');
  const r=rows.find(x=>x.year===selected)||rows.at(-1),d=r.data;
  const lines=modUiCompetitionGuide.archiveLines49(w,r.h,id);
  const honours=Object.entries(r.h.winners||{}).filter(([,winner])=>winner===id).map(([name])=>name===t.country?'Beker '+name:name);
  if(r.rec?.place===1&&!r.rec.uncontested22&&!r.rec.withdrawn11)honours.unshift(r.rec.division===0?'Landskampioen':'Winnaar '+modWorldCompetitions.divName(r.rec.division));
  const places=Object.entries(d.site||{}).map(([k,[level,state]])=>line(F.buildings[k],level?'Niv. '+level+' · '+state+'%':'Afwezig')).join('');
  const tx=(w.globe20?.transfers||[]).filter(a=>a[0]===r.year&&(a[4]===id||a[5]===id));
  const games=(r.h.reports||[]).some(a=>a.h===id||a.a===id)||(r.h.scores||[]).some(a=>a[0]===id||a[1]===id);
  return '<label class="haSelect">Jaarboek<select id="haYear">'+options(rows.map(x=>[x.year,'Seizoen '+x.year]).reverse(),r.year)+'</select></label>'+
   (honours.length?'<h3>'+esc(honours.join(' · '))+'</h3>':'')+(lines.length?lines.map(note).join(''):note('Geen geregistreerde eindklassering.'))+
   (games?btn('clubarchive:'+id+':'+r.year,'Wedstrijden van dit seizoen','tiny'):'')+
   '<h3>Club aan het einde van het seizoen</h3>'+Object.entries(metrics).map(([k,[name,f]])=>line(name,f(d[k]))).join('')+
   (r.crowd?line('Seizoenkaarten',fmt(r.crowd[1]))+line('Per thuisduel',r.crowd[4]?fmt(Math.round(r.crowd[2]/r.crowd[4])):'—'):'')+
   (places?'<details><summary>Voorzieningen en staat</summary>'+places+'</details>':'')+
   (tx.length?'<details><summary>Transfers · '+tx.length+'</summary>'+tx.map(a=>line((a[4]===id?'Uit · ':'In · ')+a[3],a[7]+' · '+money(a[6]))).join('')+'</details>':'')+
   '<h3>Jaarrekening</h3>'+(r.b?.balance9?.profit!=null?line('Geboekt resultaat',money(r.b.balance9.profit)):'')+
   (r.b?modUiAccounts.report(r.b):r.save?line('Betaald spelersloon',money(r.save[1]))+line('Europees',money(r.save[2]))+line('Verkoop',money(r.save[3]))+line('Aankoop',money(r.save[4]))+note('Alleen de bewaarde posten uit dit boekjaar zijn bekend.'):note('Geen bewaarde jaarrekening.'));
 }
 function personal({book,t,live,w}){
  if(!book.length)return note('Je hebt geen aandelen of uitkeringen in dit clubjournaal.');
  const total=test=>modWorldFinance.round9(book.reduce((sum,x)=>sum+(test(x)?x.amount:0),0));
  const paid=-total(x=>x.amount<0),dividend=total(x=>x.what==='Dividend'),resale=total(x=>x.amount>0&&x.what!=='Dividend');
  const stake=live?modWorldDeals.stake22(w,t):{pct:0,value:0,unrealised:0,realised:resale-paid};
  const net=modWorldFinance.round9(stake.value+resale+dividend-paid);
  return '<div class="haReturn"><small>Totaal rendement</small><strong>'+esc(money(net))+'</strong><span>'+(paid?fmt(100*net/paid)+'% van je inleg':'')+'</span></div>'+
   line('Totale eigen inleg',money(paid))+line('Ontvangen bij verkoop',money(resale))+line('Ontvangen dividend',money(dividend))+
   line('Waarde resterend belang · '+stake.pct+'%',money(stake.value))+
   note('Rendement telt alle ontvangsten en de geschatte waarde van je resterende belang op en trekt alle inleg af. Het percentage geldt over de hele periode.')+
   line('Gerealiseerd op aandelen',money(stake.realised))+line('Ongerealiseerde waardeverandering',money(stake.unrealised))+
   '<h3>Persoonlijke transacties</h3>'+book.map(x=>line('S'+x.year+' · dag '+x.day+' · '+x.what,money(x.amount))).join('');
 }
 function coaches({w,t,id}){
  const spells=(w.hall32?.spells||[]).filter(x=>x.c===id&&!x.national).reverse();
  return '<h3>Hoofdtrainers · '+spells.length+' perioden</h3>'+
   (spells.map(x=>btn('bio32:'+esc(x.id)+':Profiel','<b>'+esc(w.hall32.names[x.id]||x.id)+'</b><small>'+day(x.start)+' – '+(x.end?day(x.end):'heden')+
    (x.why?' · '+esc(x.why):'')+(x.partial?' · deels bekend':'')+'</small>','haName')).join('')||note('Geen volledige dienstverbanden bewaard.'))+
   (t.coachingHistory?.length?'<details><summary>Bewaarde aanstellingen</summary>'+t.coachingHistory.map(r=>line('S'+r.year+' · '+r.name,r.reason||money(r.fee))).join('')+'</details>':'');
 }
 function ground({t,points}){
  const end=points.at(-1)?.data||{},initial=points[0]?.data||{},history=t.site37?.history||[];
  const state=(v,k)=>v.site?.[k]?fmt(v.site[k][0]):'—';
  return '<h3>'+esc(modWorldInvestment.name(t))+'</h3>'+line('Capaciteit',fmt(initial.seats)+' → '+fmt(end.seats))+
   Object.entries(F.buildings).map(([k,s])=>line(s,state(initial,k)+' → '+state(end,k))).join('')+
   note('Niveaus bij de eerste en laatste meting. Nul betekent dat de voorziening ontbreekt.')+
   line('Afgerond bouw- en herstelwerk',money(t.site37?.spent||0))+'<h3>Grote wijzigingen</h3>'+
   (history.slice().reverse().map(([stamp,k,type,n,cost,count,old])=>line(day(stamp)+' · '+F.buildings[k]+' · '+(F.works[type]||({sale:'Noodverkoop',cancel:'Geannuleerd'})[type]||type),
    (old?fmt(old)+' → '+fmt(count)+' plaatsen':'Niveau '+n)+' · '+money(cost))).join('')||note('Geen bouwactiviteiten geregistreerd.'))+
   note('Kleine reparaties tellen alleen mee in het totaal.');
 }
 // Resolve archived careers only on the players tab. A career can have
 // several spells in one season, stints with zero minutes and loan returns.
 function people({w,t,id,rows}){
  const pool=new Map(),g=w.globe20,query='"'+id+'"';
  const get=(pid,name)=>{
   if(!pool.has(pid))pool.set(pid,{id:pid,name,years:new Set(),games:0,goals:0,minutes:0});
   return pool.get(pid);
  };
  for(const a of g.transfers||[])if(a[4]===id||a[5]===id)get(a[2],a[3]).years.add(a[0]);
  for(const r of rows)for(const pid of r.data.squad||[])get(pid,w.hall32?.names?.[pid]).years.add(r.year);
  function add(pid,name,l,school,role){
   const games=l?.years?.filter(a=>a[1]===id)||[];
   const events=l?.events?.filter(e=>e[3]===id&&['Contract','Verlenging','Jeugdcontract','Terug na huur','Contract afgelopen','Contract ontbonden','Faillissement'].includes(e[2]))||[];
   if(!games.length&&!events.length&&!role&&school?.[0]!==id&&!pool.has(pid))return;
   const p=get(pid,name);
   p.name=name;p.home=school?.[0]===id?school[1]:null;p.role=role;
   if(role&&role!=='school')p.years.add(w.year);
   for(const a of games){p.years.add(a[0]);p.games+=a[3];p.minutes+=a[4];p.goals+=a[5]}
   for(const a of events)p.years.add(a[0]);
  }
  for(const a of g.retired){
   if(!pool.has(a[0])&&!a[9]?.includes(query))continue;
   let l;try{l=JSON.parse(a[9])}catch{continue}
   add(a[0],a[1],l,l.school29);
  }
  for(const c of [...Object.values(w.teams),{roster:w.free},...Object.values(g.nations).map(n=>({roster:n.depth21}))]){
   for(const p of c.roster||[])add(p.id,p.name,p.life20,p.school29,c.id===id?'now':p.loan?.owner===id?'loan':null);
  }
  for(const p of t.intake14?.players||[])add(p.id,p.name,p.life20,p.school29,'school');
  return [...pool.values()].map(p=>({...p,years:[...p.years].sort((a,b)=>a-b)}))
   .sort((a,b)=>b.games-a.games||b.goals-a.goals||(a.name||a.id).localeCompare(b.name||b.id));
 }
 const filters=[['all','Alle spelers'],['then','Oud-spelers'],['now','Huidige selectie'],['loan','Uitgeleend'],['school','Eigen opleiding']];
 function squad({id}){
  return '<div class="haFilters"><input id="haSearch" type="search" aria-label="Zoek speler" placeholder="Zoek op naam"><select aria-label="Spelersgroep" id="haGroup">'+options(filters,'all')+'</select></div>'+
   '<div id="haPlayers"></div>'+note('Alleen officiële clubduels. De genoemde seizoenen bevatten een registratie, contract, overgang of speelbeurt. Ook opgeleide jongeren zonder profcontract staan in dit overzicht.')+btn('records26:'+esc(id),'Alle spelerrecords','tiny');
 }
 function playerRows(all,key,query,start=0){
  const norm=talent29.searchKey49,search=norm(query);
  const group=all.filter(p=>(key==='all'||(key==='then'?p.years.length&&!p.role:key==='school'?p.home:p.role===key))&&norm(p.name||p.id).includes(search));
  const part=group.slice(start,start+12);
  return '<small aria-live="polite">'+(group.length?(start+1)+'–'+(start+part.length)+' van '+group.length:'Geen spelers gevonden')+'</small>'+
   part.map(p=>{
    const route=p.role==='now'?'Selectie':p.role==='loan'?'Uitgeleend':p.role==='school'?'In opleiding':p.years.length?'Oud-speler':'Uit de opleiding';
    const details=(p.home?'Jeugd S'+p.home+' · ':'')+p.years.map(y=>'S'+y).join(', ');
    const html='<b>'+esc(p.name||p.id)+'</b><small>'+route+' · '+modUiShared.quantity(p.games,'duel')+' · '+modUiShared.quantity(p.goals,'goal')+'</small><small>'+esc(details.replace(/ · $/,''))+'</small>';
    return p.role==='school'?'<div class="haName">'+html+'</div>':btn('story20:'+esc(p.id),html,'haName');
   }).join('')+'<div class="haNext">'+(start?'<button data-ha-start="'+(start-12)+'">Vorige</button>':'')+(start+12<group.length?'<button data-ha-start="'+(start+12)+'">Volgende</button>':'')+'</div>';
 }
 const screens={home,year,return:personal,squad,coaches,ground};
 function render(w,t){
  const clubs=choices(w,t);
  t=t||clubs.at(-1);
  if(!t)return note('Na oprichting verschijnt hier je clubhistorie.');
  const context=timeline(w,t),f=t.founded21;
  return '<section id="ha42" data-ha-club="'+esc(t.id)+'">'+(clubs.length>1?'<label class="haSelect">Club<select id="haClub">'+options(clubs.map(c=>[c.id,c.name]),t.id)+'</select></label>':'')+
   '<div class="haHead" style="--ha-color:'+modUiPrestige.color(t)+'">'+crest(t)+'<div><small>'+esc([f?.place,t.country].filter(Boolean).join(' · '))+'</small><h3>'+esc(t.name)+'</h3><span>'+
   (f?'Opgericht in S'+fmt(f.year)+' · dag '+fmt(f.day):'Clubarchief')+(!context.live?' · opgeheven in S'+fmt(t.year):'')+'</span></div></div>'+
   btn('clubpage:'+esc(t.id)+':identity','Clubprofiel en erelijst')+
   '<div class="haNav">'+Object.entries(views).map(([v,s])=>'<button data-ha="'+v+'" aria-pressed="'+(v==='home')+'">'+s+'</button>').join('')+
   '</div><div id="haView">'+home(context)+'</div></section>';
 }
 function bind(w){
  const root=document.getElementById('ha42');if(!root)return;
  const find=s=>root.querySelector(s),t=club(w,root.dataset.haClub);if(!t)return;
  const context=timeline(w,t);
  let all;
  if(find('#haClub'))find('#haClub').onchange=e=>{
   root.outerHTML=render(w,club(w,e.target.value));bind(w);
  };
  function events(){
   if(find('#haMetric'))find('#haMetric').onchange=e=>{find('#haChart').innerHTML=chart(context.points,e.target.value)};
   if(find('#haYear'))find('#haYear').onchange=e=>{find('#haView').innerHTML=year(context,+e.target.value);events();find('#haYear').focus({preventScroll:true})};
   if(find('#haSearch')){
    all??=people(context);
    const input=find('#haSearch'),filter=find('#haGroup'),list=find('#haPlayers');
    const fill=(start=0)=>{list.innerHTML=playerRows(all,filter.value,input.value,start)};
    input.oninput=filter.onchange=()=>fill();
    list.onclick=e=>{
     const go=e.target.closest('[data-ha-start]');if(!go)return;
     fill(+go.dataset.haStart);filter.scrollIntoView({block:'center'});
    };
    fill();
   }
  }
  for(const b of root.querySelectorAll('[data-ha]'))b.onclick=()=>{
   for(const el of root.querySelectorAll('[data-ha]'))el.setAttribute('aria-pressed',String(el===b));
   find('#haView').innerHTML=screens[b.dataset.ha](context);events();
  };
  events();
 }
 return {render,bind,timeline,screens,people,playerRows};
})();
