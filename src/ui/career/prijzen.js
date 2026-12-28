const cabinet32=(()=>{
 const H=hall32,years=()=>H.years(w),book=()=>H.data(w),now=()=>H.current(w);
 const pn=id=>book().names[id]||id,club=c=>w.teams[c]?.name||name(c)||c;
 const when=n=>new Date(n*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
 const mon=m=>['','januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'][m]||'';
 const label=k=>!k?'Alle competities':k==='@wereld'?'Wereldwijd':k==='@europa'?'Europa':k.startsWith('@')?'Nationaal · '+k.slice(1):k.startsWith('wait/')?'Wachtcompetitie · '+k.slice(5):modUiStatistics.compName21(k);
 const num=x=>Number(x).toLocaleString('nl-NL',{maximumFractionDigits:2}),route=(id,tab='Profiel')=>'bio32:'+encodeURIComponent(id)+':'+tab;
 const person=(id,isCoach)=>isCoach?route(id):'story20:'+id;
 const who=c=>w.teams[c]?'clubview:'+c:c?.startsWith('n')?'focus15:'+c:'';
 const prize=x=>({G:'Topscorer',C:'Teamprijs',B:'Teamprijs',D:'Degradatie',A:'Promotie',U:'Promotie',P:'Speler',Y:'Talent',T:'Trainer'})[x[1]]+('PTY'.includes(x[1])?(x[4]?' van de maand':x[0].startsWith('@')?' van het jaar':' van het seizoen'):'');
 const stat=(...a)=>'<div class="cells32">'+a.map(([n,v])=>'<div><small>'+esc(n)+'</small><b>'+esc(String(v??'–'))+'</b></div>').join('')+'</div>';
 const season=y=>'S'+y.y,foot=t=>'<p class="caption32">'+esc(t)+'</p>';
 const series=(a,k)=>[...new Set(a.map(x=>x[k]))];
 function pick(key,hint,options,selected=''){
  return '<label>'+esc(hint)+'<select data-q32="'+key+'">'+options.map(([k,n])=>'<option value="'+esc(String(k))+'"'+(String(k)===String(selected)?' selected':'')+'>'+esc(String(n))+'</option>').join('')+'</select></label>'
 }
 const filters=s=>'<div class="filters32">'+s+'</div>';
 const action=(k='',c='')=>'hall32:'+encodeURIComponent(k)+':'+encodeURIComponent(c);
 const entry=(k='',c='')=>btn(action(k,c),ico('cup')+' Prijzen, topscorers en records','a21-film');
 function prizeList(id,coach){
  const list=years().flatMap(y=>y.prizes.filter(x=>x[2]===id&&x[1]!=='D'&&coach==='TCU'.includes(x[1])).map(x=>[y,x])).reverse();
  const section=(title,types)=>{
   const a=list.filter(([,x])=>types.includes(x[1]));
   if(!a.length)return '';
   return '<details class="aw32"'+(a.length<=4?' open':'')+'><summary>'+title+' · '+a.length+'</summary>'+a.map(([y,x])=>
    line15(esc(prize(x)),esc(season(y)),esc([mon(x[4]),label(x[0]),club(x[3]),x[1]==='G'?quantity(x[5],'goal'):x[1]==='Y'?x[5]+' jaar bij de start':''].filter(Boolean).join(' · ')),action(x[0])+':Winnaars')).join('')+'</details>'
  };
  return '<div class="case32">'+stat(['Team',list.filter(([,x])=>'CB'.includes(x[1])).length],['Individueel',list.filter(([,x])=>'TPYG'.includes(x[1])).length],['Promoties',list.filter(([,x])=>'AU'.includes(x[1])).length])+
   (section('Teamprijzen','CB')+section('Individuele prijzen','TPY')+section('Topscorerstitels','G')+section('Promoties','AU')||foot('Nog geen onderscheidingen sinds de start van de registratie.'))+
   (coach?recordsFor(id):playerRecords(id))+entry()+'</div>'
 }
 const chart=(set,names)=>'<div class="grade32">'+Object.entries(names).map(([k,n])=>'<div><span>'+esc(n)+'</span><b>'+set[k]+'</b><i style="width:'+set[k]+'%"></i></div>').join('')+'</div>';
 function performance(y,id){
  const form=(y.form[id]||[]).filter(r=>r[5]!=null),x=H.assessment(y,id);
  if(!form.length)return foot('De beoordeling begint na het eerste officiële duel.');
  const track=x.trace,pts=track.map((z,i)=>[10+280*i/Math.max(1,track.length-1),105-z]);
  return '<div class="trend32"><strong>'+season(y)+' · '+x.now+'/100</strong><svg viewBox="0 0 300 102" role="img" aria-label="Beoordeling per wedstrijd"><path d="M5 45 H295" stroke="#51677e" stroke-dasharray="3 4"/><polyline fill="none" stroke="#67f2cf" stroke-width="2.5" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,z])=>'<circle r="3" cx="'+x+'" cy="'+z+'" fill="#d9fff6"/>').join('')+'</svg><small>Start op 60 · '+quantity(form.length,'officieel duel','officiële duels')+' · nieuwste rechts</small></div>'+
   (y.final?.[id]!=null?line15('Eindstand versus clubdoel',(y.final[id]>0?'+':'')+y.final[id]):'')+
   (y.grade?.[id]?line15('Rendement van aanwinsten',num(y.grade[id][0]/y.grade[id][1]),'Weegt beperkt mee in de eindevaluatie'):'')+foot('De lijn volgt de uitslag ten opzichte van de beschikbare ploegen, tegenstand, middelen en het clubdoel. De eindbeoordeling weegt ook de eindstand en beoordeelde aanwinsten mee.')+
   form.map((r,i)=>{
    const delta=track[i]-(track[i-1]??60),diff=r[6]-r[8];
    return line15(esc(club(r[9]))+' · '+r[3]+'–'+r[4],track[i]+' ('+(delta>0?'+':'')+delta+')',esc(dateLabel({year:y.y,aug16:y.aug},r[0])+' · '+label(r[2])+' · '+(diff>3?'sterkere tegenstander':diff< -3?'zwakkere tegenstander':'vergelijkbaar niveau')+' ('+r[8]+' vs '+r[6]+')'+(r[7]?' · '+r[7]+' afwezig':'')+(r[11]?' · serie '+(r[11]>0?'gewonnen':'verloren'):'')),who(r[9]))
   }).reverse().join('')
 }
 function links(id){
  const own=id==='me',owner=w.teams[w.owner21?.active]?.boss20?.id===id;
  const levels=v=>v< -20?'Conflict':v< -5?'Moeizaam':v<5?'Afstandelijk':v<15?'Waardering':'Sterke band';
  const a=Object.values(book().links[id]||{}).filter(l=>own||l.public||owner&&l.type==='o'||l.type==='t'&&l.target==='me').sort((a,b)=>b.last-a.last);
  return foot(own?'De eerste waardering is van jou. De tweede geeft aan hoe de ander de samenwerking ervaart.':'Alleen openbare gebeurtenissen en je eigen contacten zijn zichtbaar.')+
   (a.map(l=>{
    const v=H.value(w,id,l.type,l.target),rev=H.value(w,id,l.type,l.target,true),priv=own||l.type==='t'&&l.target==='me'||owner&&l.type==='o';
    const [c,chair]=l.target.split('|'),n=l.type==='b'?chair:l.type==='o'?'Eigenaar · '+club(c):l.type==='c'?club(c):pn(l.target);
    return line15(esc(n),priv?(50+v)+' / '+(50+rev):'›',esc((priv?levels(v)+' · '+when(l.start)+' · '+l.first+(l.last!==l.start?' → '+when(l.last)+' · '+l.event:''):l.public)),l.type==='p'?'story20:'+l.target:l.type==='t'?route(l.target):who(c))
   }).join('')||foot('Nog geen bijzondere contacten om te tonen.'))
 }
 function deals(id){
  const sales=new Map(years().flatMap(y=>(y.sales||[]).map(([p,c,s,n])=>[[p,c,s].join('|'),n])));
  const a=[...years().flatMap(y=>y.moves),...Object.values(book().buys)].filter(x=>x.id===id).map(r=>({...r,sale:r.sale??sales.get([r.p,r.c,r.start].join('|'))})).sort((a,b)=>b.start-a.start);
  const decided=a.filter(r=>H.outcome(r).ready);
  return stat(['Aanwinsten',a.length],['Meetbaar',decided.length],['Positief',decided.filter(r=>H.outcome(r).score>.2).length])+
   (decided.length?line15('Rendement op sportieve en financiële gronden',num(Math.round(decided.reduce((n,r)=>n+H.outcome(r).score,0)*100/decided.length)/100),'Gemiddelde van –2 tot +2 · 0 is naar verwachting'):'')+foot('De afgesproken rol, beschikbare minuten, cijfers, ontwikkeling en kosten bepalen samen de terugblik. Na vijf beschikbare duels ontstaat een eerste beeld. De evaluatie sluit na de eerste volledige periode of bij vertrek.')+
   (a.map(r=>{
    const x=H.outcome(r),tag=!x.ready?r.miss>r.n/2?'Vaak afwezig':'Te weinig duels':x.score>.2?'Rendeert':x.score<-.2?'Valt tegen':'Wisselend';
    return '<div class="deal32">'+line15(esc(pn(r.p)),tag,esc((r.loan?'Huur':'Aankoop')+' · '+club(r.c)+' · '+when(r.start)),'story20:'+r.p)+
     foot(modWorldDeals.roles17[r.role]+' · '+Math.round(x.part*100)+'% gespeeld bij beschikbaarheid (richtpunt '+Math.round(x.target*100)+'%) · '+modCoreMatchStats.minuteText21(r.m)+' min · '+r.miss+' afwezig · '+quantity(r.g,'goal')+' · '+(r.marks?num(r.sum/r.marks/10)+' gem.':'geen cijfer')+' · groei '+(x.growth>0?'+':'')+x.growth)+
     foot('Som '+cash(r.fee)+(r.signing?' · tekengeld '+cash(r.signing):'')+' · '+cash(r.wage)+'/week'+(r.sale!=null?' · netto doorverkoop '+cash(r.sale):'')+' · '+(r.end?'afgesloten':'lopend'))+'</div>'
   }).join('')||foot('Nog geen aankopen of huurcontracten geregistreerd.'))
 }
 const assistantClub=id=>Object.values(w.teams).find(t=>t.assistant40?.id===id);
 function market(id,obj){
  const desk=!obj&&assistantClub(id);
  const t=obj?.t,b=obj?.b,own=id==='me',contract=own&&!w.unemployed20?w.private21?.contract:t&&b.deal21;
  const offer=own&&w.jobOffer,confirmed=(book().offers||[]).filter(r=>r[2]===id&&(r[4]||w.owner21?.active===r[1]));
  const a=book().watch.filter(z=>z.id===id&&z.c!==offer?.id&&(!own||!w.jobContacts?.includes(z.c))&&(own?z.visible||z.stage>=2:z.stage>=3||w.owner21?.active===z.c));
  const asked=own&&w.applications?.find(x=>x.year===w.year&&x.state==='In behandeling');
  return (desk?line15(esc(desk.name),'Assistent','Terug in de technische staf',who(desk.id)):b?.caretaker21?line15(esc(t.name),'Interim',b.assistant40?'De assistent neemt tijdelijk over.':'Tijdelijke aanstelling',who(t.id)):contract?own?coachTerms21(contract):line15(esc(t.name),'t/m S'+contract.until,'Vanaf seizoen '+contract.start,who(t.id)):obj?.c?foot('Actief als bondscoach of interim-trainer.'):foot(obj?'Beschikbaar voor een nieuwe club.':'Loopbaan beëindigd.'))+
   '<h3>Belangstelling</h3>'+(offer?line15(esc(club(offer.id)),offer.signed?'Getekend':'Voorstel ›',offer.signed?'Volgend seizoen':'Tot '+dateLabel(w,offer.until),'go15:Trainer:Aanbod'):'')+
   (asked?line15(esc(club(asked.id)),'Gesprek','Reactie verwacht op '+dateLabel(w,asked.due),'go15:Trainer:Sollicitaties'):'')+
   a.map(z=>line15(esc(club(z.c)),['','Volgt','Kandidatenlijst','Serieuze interesse','Verkennend gesprek'][z.stage],esc(z.why+' · '+dateLabel(w,z.day)),who(z.c))).join('')+
   (!offer&&!asked&&!a.length?foot('Geen bevestigde belangstelling. Clubs kunnen intern meerdere kandidaten volgen.'):'')+
   confirmed.map(([y,c,id,s,ok])=>line15(esc(club(c)),ok?'Getekend':'Afgewezen','S'+y+' · contractvoorstel',who(c))).join('')+
   (own?jump('Trainer','Vacatures','Vacatures bekijken')+jump('Trainer','Contract','Contract en onderhandelingen'):'')
 }
 const recordTools=()=>({line15,stat,who,label,prize,num});
 function profile(id,tab='Profiel',opts={}){
  const h=book(),obj=H.live(w).get(id),z=h.people[id],t=obj?.t,own=id==='me';
  if(!obj&&!z)return foot('Geen trainersdossier beschikbaar.');
  const desk=!obj&&assistantClub(id);
  const b=obj?.b||desk?.assistant40||{id,name:pn(id),age:z.a,craft32:z.f,values32:z.v,style:z.s,reputation:z.r,origin22:z.o};
  const q=t?.manager??obj?.u?.rating??b.rating??z.q,style=t?.style??b.style??.5;
  const a=modWorldCoachMarket.traits22(b,style),skills=modWorldDeals.staff20({manager:q,boss20:b}),y=now(),x=H.assessment(y,id);
  const all=years(),games=all.flatMap(y=>y.form[id]||[]),stats=H.totals(games);
  const kind=style>.67?'Aanvallend':style<.35?a.direct>52?'Countervoetbal':'Defensieve organisatie':a.direct<40?'Gecontroleerde opbouw':a.stubborn<42?'Pragmatisch':'Gebalanceerd';
  const title=own&&w.private21?.first34?'Eerste voorstel':obj?.c?club(obj.c):obj?'Zonder club':desk?'Assistent bij '+desk.name:'Gestopt';
  const samples=own?modWorldCoachRecord.samples(w):null,provisional=own&&!samples.management?.qualified;
  const tabs=['Profiel','Kwaliteit','Beoordeling','Relaties','Transfers','Cijfers','Loopbaan','Prijzen','Contract'];
  const header='<div class="staff32" data-coach32="'+esc(id)+'" data-tab32="'+esc(tab)+'"><div class="hero32"><div><small>'+esc(title)+'</small><h3>'+esc(b.name)+'</h3><span>'+esc([b.age?b.age+' jaar':'',kind].filter(Boolean).join(' · '))+'</span><span class="origin34">'+modUiCoachRecord.country(b.origin22)+'</span></div><b>'+q+'<small>'+(provisional?'voorlopig':'niveau')+'</small></b></div><div class="nav32">'+tabs.map(k=>'<button data-bio32="'+k+'" aria-pressed="'+(k===tab)+'">'+k+'</button>').join('')+'</div>';
  function content(){
   if(tab==='Profiel'){
    const a=t?.roster.filter(p=>p.rel21?.boss===id)||[];
    const squad=a.length?Math.round(a.reduce((n,p)=>n+(p.life20?.trust??50),0)/a.length):null;
    const board=t?.board20&&t.roster.length&&!t.pending22?(own?boardReport(w):boardReport({...w,club:t.id,unemployed20:null,private21:{trust:t.council24?.trust||{},promises:[],extra:{}},teams:{...w.teams,[t.id]:{...t}},target:t.assignment?.place??4,history:w.history.filter(x=>x.club===t.id)})):null;
    const strong=Object.keys(skillLabel22).filter(k=>!own||samples[k]?.qualified).sort((a,b)=>skills[b]-skills[a]);
    const spell=h.spells.findLast(s=>s.id===id&&!s.end&&s.c===obj?.c);
    const contract=own&&!w.unemployed20?w.private21?.contract:t&&b.deal21;
    const tenure=spell&&(!own||!w.private21?.first34)?(spell.partial?'Bekend vanaf ':'Sinds ')+when(spell.start):'';
    const news=all.slice(-2).flatMap(y=>y.prizes.filter(x=>x[2]===id&&'TCUD'.includes(x[1])).map(x=>prize(x)+' · '+label(x[0])+' · S'+y.y)).at(-1);
    return stat(['Seizoensvorm',x.now],['Reputatie',Math.round(b.reputation??q)],['Duels',stats.games],['Bestuur',board?.trust],['Selectie',squad],['Zeges',stats.w])+
    (obj?.c?line15(esc(title),'Open ›',esc(board?.goals[0]?.label||'Huidige ploeg'),who(obj.c)):'')+
    (tenure?line15(esc(tenure),b.caretaker21?'Interim':contract?.until?'t/m S'+contract.until:obj?.c?.startsWith('n')?'Bondscoach':'',contract?.pay!=null?cash(contract.pay)+' per seizoen':'',route(id,'Contract')):'')+
    (own?btn('profile34:edit','Naam en nationaliteit','tiny'):'')+
    (strong.length>1?line15('Sterkste vak',skillLabel22[strong[0]],'Ontwikkelpunt · '+skillLabel22[strong.at(-1)],route(id,'Kwaliteit')):foot('De eerste inschatting van je kwaliteiten is voorlopig. Bekijk per eigenschap hoeveel ervaring is geregistreerd.'))+
    (news?line15('Recente prestatie','Bekijk ›',esc(news),route(id,'Loopbaan')):'')+
    (own&&(book().watch.some(v=>v.id===id&&v.visible&&!w.jobContacts?.includes(v.c)))?line15('Belangstelling','Bekijken ›','Bekijk je contacten en lopende gesprekken',route(id,'Contract')):'')+
    (own?foot('Je speelt en onderhandelt zelf. Het trainersniveau verandert de kracht of precisie van je schijven niet.'):foot('Bestuur en selectie zijn indicaties. Privégesprekken blijven afgeschermd.'))+
    (id.startsWith('ex')?btn('story20:'+id.slice(2),'Eerdere spelersloopbaan','a21-film'):'')+
    (y.form[id]?.length?'<h3>Recente vorm</h3><div class="form32">'+y.form[id].slice(-7).map(r=>'<span data-r="'+(r[10]?-1:Math.sign(r[3]-r[4]))+'">'+r[3]+'–'+r[4]+'</span>').join('')+'</div>':'')+
    (own&&w.jobOffer?line15('Contractvoorstel',esc(club(w.jobOffer.id)),'Bekijk de voorwaarden','go15:Trainer:Aanbod'):'')+
    (h.since[0]!==1||h.since[1]?' '+foot('Nieuwe cijfers vanaf S'+h.since[0]+' · dag '+h.since[1]+'. Eerdere informatie staat in het oude overzicht.'):'')
   }
   if(tab==='Kwaliteit')return (own?modUiCoachRecord.skills(w,skills,skillLabel22):chart(skills,skillLabel22))+foot('Het niveau is het gemiddelde van de acht vaardigheden. Bij een actie kijkt de AI naar aanval of verdediging, tactiek en aanpassing. Kracht, precisie en bereik volgen uit de speler en zijn fitheid. Transferkennis gaat over de keuze, de deal en het rendement daarna.')+'<h3>Persoonlijkheid</h3>'+chart({...a,flexibility:100-a.stubborn},{...traitsLabel22,flexibility:'Flexibiliteit'})+repertoire18(b);
   if(tab==='Beoordeling'){
    const available=all.filter(y=>y.form[id]?.length).reverse(),sel=available.find(y=>y.y===+opts.s)||available[0];
    return sel?filters(pick('s','Seizoen',available.map(y=>[y.y,season(y)]),sel.y))+performance(sel,id):foot('Speel een officieel duel om de beoordeling te starten.')
   }
   if(tab==='Relaties')return links(id);
   if(tab==='Transfers')return deals(id);
   if(tab==='Cijfers')return modUiCoachRecord.statistics(w,id,opts,recordTools());
   if(tab==='Loopbaan')return modUiCoachRecord.timeline(w,id,opts,recordTools())+(b.record22?.length?'<details><summary>Eerder overzicht en xG</summary>'+legacyBio32(b,q,style,b.origin22,title)+'</details>':'');
   if(tab==='Prijzen')return prizeList(id,true);
   return market(id,obj)
  }
  return header+content()+'</div>'
 }
 function scorerRows(data,k,c,m){
  const pool=new Map();
  for(const y of data)for(const [key,mo,id,team,g] of y.goals){
   if(k&&key!==k||c&&team!==c||m&&+m!==mo)continue;
   if(!pool.has(id))pool.set(id,{id,g:0,clubs:new Set()});
   const q=pool.get(id);q.g+=g;q.clubs.add(team)
  }
  return [...pool.values()].sort((a,b)=>b.g-a.g)
 }
 function playerRecords(id){
  const ranked=scorerRows(years()),i=ranked.findIndex(r=>r.id===id);
  if(i<0)return '';
  const row=ranked[i],rank=ranked.findIndex(x=>x.g===row.g)+1;
  return line15('Officiële goals',row.g,'Wereldranglijst · gedeelde standen mogelijk · #'+rank,action())
 }
 function recordRows(data,k='',c='',nation=''){
  const group={},test=(team,key)=>!(!team||c&&c!==team||k&&key!==k||nation&&w.teams[team]?.country!==nation);
  const get=id=>group[id]??={a:[],titles:0,prizes:0,up:0,awards:0,long:0};
  for(const y of data){
   for(const [id,form] of Object.entries(y.form)){
    const a=form.filter(r=>test(r[1],r[2]));if(a.length)get(id).a.push(...a)
   }
   for(const [key,type,id,team] of y.prizes){
    if(!'TCU'.includes(type)||!test(team,key))continue;
    const r=get(id);if(type==='T')r.awards++;if(type==='U')r.up++;
    if(type==='C'){r.prizes++;if(key.startsWith('league/'))r.titles++}
   }
  }
  for(const z of book().spells){
   if(!group[z.id]||!w.teams[z.c]||!test(z.c,k)||k)continue;
   group[z.id].long=Math.max(group[z.id].long,(z.end??H.stamp(w))-z.start)
  }
  const scores=Object.entries(group).map(([id,r])=>{const a=H.totals(r.a);return {id,...r,w:a.w,win:a.win,run:a.run}});
  return Object.entries({w:'Gewonnen wedstrijden',titles:'Kampioenschappen',prizes:'Teamprijzen',win:'Zeges op rij',run:'Ongeslagen reeks',long:'Langste dienstverband in dagen',up:'Promoties',awards:'Individuele prijzen'}).flatMap(([key,title])=>{
   const high=Math.max(0,...scores.map(x=>x[key]));return high?[{title,n:high,holders:scores.filter(x=>x[key]===high).map(x=>x.id)}]:[]
  })
 }
 function recordsFor(id){
  return recordRows(years()).filter(r=>r.holders.includes(id)).map(r=>line15(r.title,r.n,'Wereldrecord'+(r.holders.length>1?' · gedeeld':''))).join('')
 }
 function centre(opts={}){
  const all=years(),{view='Doelpunten',k='',c='',s='',m='',nation='',p='0',type=''}=opts;
  const data=s?all.filter(y=>y.y===+s):all;
  const prizes=view==='Winnaars',records=view==='Trainersrecords';
  const keys=new Set(w.fixtures.filter(f=>f.type!=='friendly').map(H.key));
  for(const y of all){for(const x of y.prizes)keys.add(x[0]);for(const x of y.goals)keys.add(x[0])}
  const countries=[...new Set(Object.values(w.teams).map(t=>t.country))];
  const clubs=[...new Set([...Object.keys(w.teams),...all.flatMap(y=>y.goals.map(x=>x[3]))])].sort((a,b)=>club(a).localeCompare(club(b),'nl'));
  const options=filters(
    pick('k','Competitie',[['','Alle'],...[...keys].filter(k=>prizes||!k.startsWith('@')).sort((a,b)=>label(a).localeCompare(label(b),'nl')).map(k=>[k,label(k)])],k)+
    pick('c','Ploeg',[['','Alle'],...clubs.map(c=>[c,club(c)])],c)+
    (records?pick('nation','Clubs uit',[['','Wereldwijd'],...countries.map(k=>[k,k])],nation):
     pick('s','Seizoen',[['','Hele historie'],...all.slice().reverse().map(y=>[y.y,season(y)])],s)+pick('m','Maand',[['','Alle'],...Array.from({length:12},(_,i)=>[i+1,mon(i+1)])],m))+
    (prizes?pick('type','Onderscheiding',[['','Alle'],['T','Trainer'],['Y','Talent'],['P','Speler'],['G','Topscorer'],['S','Trainer van het seizoen']],type):''));
  const buttons='<div class="nav32 wide32">'+['Doelpunten','Winnaars','Trainersrecords'].map(n=>'<button data-switch32="'+n+'" aria-pressed="'+(view===n)+'">'+n+'</button>').join('')+'</div>';
  function page(rows,fn){
   const start=Math.min(Math.max(0,rows.length-1)-Math.max(0,rows.length-1)%25,+p*25);
   return (rows.length>25?filters(pick('p','Resultaten',Array.from({length:Math.ceil(rows.length/25)},(_,i)=>[i,(i*25+1)+' – '+Math.min(rows.length,i*25+25)+' van '+rows.length]),start/25)):'')+
    (rows.slice(start,start+25).map((x,i)=>fn(x,i+start)).join('')||foot('Nog geen resultaten voor deze selectie.'))
  }
  let body='';
  if(records){
   const rows=recordRows(all,k,c,nation);
   body=rows.map(r=>line15(esc(r.title),r.n)+r.holders.slice(0,3).map(id=>line15(esc(pn(id)),'›','',route(id,'Cijfers'))).join('')+
    (r.holders.length>3?'<details><summary>Nog '+(r.holders.length-3)+' gedeelde recordhouders</summary>'+r.holders.slice(3).map(id=>line15(esc(pn(id)),'›','',route(id))).join('')+'</details>':'')).join('')||foot('Nog geen records voor deze selectie.')
  }else if(prizes){
   const rows=data.flatMap(y=>y.prizes.filter(x=>'PTYG'.includes(x[1])&&(!type||x[1]===type||type==='S'&&x[1]==='T'&&!x[4]&&!x[0].startsWith('@'))&&(!k||k===x[0])&&(!c||c===x[3])&&(!m||+m===x[4])).map(x=>[y,x])).reverse();
   const counts={};for(const [,x] of rows)counts[x[2]]=(counts[x[2]]||0)+1;
   body=(rows.length&&type?'<details><summary>Vaakste winnaars</summary>'+Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([id,n])=>line15(esc(pn(id)),n,'',person(id,['T','S'].includes(type)))).join('')+'</details>':'')+
    page(rows,([y,x])=>line15(esc(pn(x[2])),esc(season(y)),esc([prize(x),label(x[0]),mon(x[4]),club(x[3]),x[1]==='G'?quantity(x[5],'goal'):x[1]==='Y'?x[5]+' jaar':''].filter(Boolean).join(' · ')),person(x[2],x[1]==='T')))+
    foot('Talent is maximaal 20 bij de seizoensstart. Maandprijzen vragen drie wedstrijden in de competitie en twee deelnames. Nationale jaarprijzen gaan over de clubs uit dat land. Europa omvat de Europese clubs en UEFA-landenteams.')
  }else{
   const ranked=scorerRows(data,k,c,m);
   body=foot('Officiële doelpunten uit wedstrijden, inclusief verlenging. Eigen doelpunten en beslissende series tellen niet mee.')+
    page(ranked,r=>line15('#'+(ranked.findIndex(v=>v.g===r.g)+1)+' · '+esc(pn(r.id)),r.g,esc([...r.clubs].map(club).join(' · ')),'story20:'+r.id))
  }
  return '<div class="staff32" data-centre32="'+esc(view)+'">'+buttons+options+body+'</div>'
 }
 function navigate(el,tab){
  const root=el.closest('.staff32');if(!root)return;
  const opts=Object.fromEntries([...root.querySelectorAll('select[data-q32]')].map(e=>[e.dataset.q32,e.value]));
  if(el.dataset.q32!=='p')delete opts.p;
  if(root.hasAttribute('data-rank34'))root.outerHTML=modUiCoachRecord.ranking(w,opts,root.dataset.rank34);
  else if(root.dataset.coach32)root.outerHTML=profile(root.dataset.coach32,tab||root.dataset.tab32,tab?{}:opts);
  else{
   const view=tab||root.dataset.centre32;
   if(tab&&opts.k?.startsWith('@')&&view!=='Winnaars')delete opts.k;
   root.outerHTML=centre({...opts,view})
  }
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-q32]'))navigate(e.target)});
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-bio32],[data-switch32]');if(!b)return;
  navigate(b,b.dataset.bio32||b.dataset.switch32)
 });
 return {profile,prizeList,entry,centre,route}
})();
