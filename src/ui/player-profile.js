// ui/player-profile.js
const modUiPlayerProfile=(()=>{
const {birthLabel}=modWorldBirthdays;
const {minuteText21}=modCoreMatchStats;
const {freeRange,W}=modCorePhysics;
const {insight,attributes,overall,powerLimit,angleIncrement,bodyMass,value,wage,effective12}=modCorePlayers;
const {cash}=modUiShared;
const {esc,flag,btn}=modUiShared;
const fields=Object.entries(attributes);
const use={
 power:'Kan over afstand een blokkade openbreken.',
 aim:'Kan een smalle schiethoek met kleine richtstappen kiezen.',
 mass:'Behoudt bij contact met een lichtere schijf makkelijker zijn positie.',
 stamina:'Kan vaker krachtig schieten voordat zijn fitheid sterk terugloopt.'
};
const fmt=(v,d=0)=>v.toLocaleString('nl-NL',{maximumFractionDigits:d});
const change=v=>v==null?'–':(v>0?'+':'')+fmt(v,1);
const delta=v=>'<b class="'+(v>0?'plus12':v<0?'minus12':'neutral12')+'">'+change(v)+'</b>';
const fold=(title,body,open=false)=>'<details class="fold12"'+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>';
const cells=(rows,cls='')=>'<div class="cells12 '+cls+'">'+rows.map(([label,v])=>'<span><small>'+label+'</small><b>'+esc(v)+'</b></span>').join('')+'</div>';
const line=(label,v)=>'<div class="line12"><span>'+label+'</span><b>'+esc(v)+'</b></div>';
const note=s=>'<p class="note12">'+esc(s)+'</p>';
const ring=n=>'<span class="ring12" style="--pct:'+Math.max(0,Math.min(100,n))+'%">'+Math.round(n)+'%</span>';
const meter=(v,base=v)=>'<span class="rail12" aria-hidden="true"><i style="width:'+Math.min(base,100)+'%"></i><i style="width:'+Math.min(v,100)+'%"></i></span>';
const clubMinutes=(w,p)=>{
 const logged=(p.life20?.years||[]).filter(row=>row[0]===w.year).reduce((sum,row)=>sum+(row[4]||0),0);
 return p.seasonStats?.year===w.year?p.seasonStats.minutes??logged:logged;
};
const current=(w,p)=>p.growth12?.year===w.year?p.growth12:{};
function baseline(w,p){
 const start=current(w,p).base,last=p.development?.at(-1);
 if(start?.length===4)return start;
 if(last?.year===w.year-1&&last.attrs?.length===4)return last.attrs;
 // Before the first observed appearance or training block there is no
 // stored vector. On day zero the current values are the measurement.
 return !w.day?fields.map(([key])=>p[key]):null;
}
function gain12(w,p){
 const start=baseline(w,p);
 return start?overall(p)-Math.round(start.reduce((a,b)=>a+b)/4):null;
}
function outlook44(w,p){
 const a=modWorldDeals.outlook44(w,w.teams[w.club],p);
 const direction=a.mid>a.now?'groei':a.mid<a.now?'terugval':'stabiel';
 return fold('Over een jaar · '+direction+' · '+a.low+'–'+a.high,
  line('Rating nu → verwacht',a.now+' → '+a.mid)+
  fields.map(([key,label],i)=>{
   const m=a.marks[i];
   return line(label,m.now+' → '+m.mid+' ('+m.low+'–'+m.high+')');
  }).join('')+note('Bij vergelijkbare inzet. Tussen haakjes staat de geschatte marge. '+a.caution));
}
function projection(w,p){
 const a=modWorldDeals.potential12(w,w.teams[w.club],p);
 return '<div class="proj12">'+line('Geschat potentieel',a.low+'–'+a.high)+
 '<div class="scale12" aria-hidden="true"><i style="left:'+a.low+'%;width:'+(a.high-a.low)+'%"></i><b style="left:'+a.estimate+'%"></b></div>'+
 '<small>'+esc(a.label)+' · scoutvertrouwen '+a.confidence+'%</small>'+
 note('De scout ziet een mogelijke piek rond '+a.estimate+'. Dit is geen plafond. De marge kan onder de huidige rating vallen doordat de scout de piek en de huidige vorm apart schat. Het vertrouwen geeft aan hoeveel informatie hij heeft.')+outlook44(w,p)+'</div>';
}
function mind24(w,p,team){
 const q=modWorldDeals.persona20(p),e=modWorldDeals.evidence24(p);
 const level=x=>x>=.8?'Zeer sterk':x>=.6?'Sterk':x>=.4?'Gemiddeld':x>=.2?'Bescheiden':'Laag';
 const mark=x=>x==null?'–':x.toFixed(1).replace('.',',');
 const features=[['Leiderschap',modWorldDeals.relations21.leadership(p)],['Professionaliteit',q.pro],['Veerkracht',q.resilience],['Wedstrijdmentaliteit',q.fight],['Aanpassing',q.adapt],['Geduld',q.patience]];
 const interests=[['Ambitie',q.ambition],['Clubbinding',q.loyal],['Speeltijd',q.minutes],['Loon',q.money],['Zekerheid',q.security],['Risicobereidheid',q.risk],['Thuisland',q.home]];
 const list=a=>a.map(([name,value])=>line(name,level(value))).join('');
 const log=p.life20?.marks24||[];
 const trend=log.length?'<div class="marks24">'+log.map(n=>'<span class="'+(n<0?'cup24':'')+'">'+mark(Math.abs(n)/10)+'</span>').join('')+'</div>':'';
 return '<div class="mind24"><h3>Karakter en ervaring</h3>'+
 cells([['Clubduels',p.life20?.gp||0],['Interlands',p.life20?.caps??p.caps15??0],['Vertrouwen in jou',Math.round(modWorldDeals.relations21.bond(team,p))+'/100']])+
 fold('Mentaliteit en leiderschap',list(features)+note('Veerkracht gaat over omgaan met tegenslag. Wedstrijdmentaliteit beschrijft de drang om te concurreren.'))+
 fold('Wat vindt hij belangrijk?',list(interests)+note('Hoe sterk weegt elk belang mee? Zijn situatie en de alternatieven kunnen de doorslag geven.'))+
 fold('Consistentie en druk',trend+note(e.n?'Laatste '+e.n+' beoordelingen, van oud naar nieuw. Een ruit markeert een knock-outduel.':'Hier verschijnen maximaal 16 nieuwe beoordelingen.')+
 line('Gemiddelde',mark(e.mean))+line('Spreiding',e.spread==null?'Vanaf 5 cijfers':mark(e.spread)+' punt')+
 line('Knock-out · '+e.cup,mark(e.knockout))+line('Overige · '+e.other,mark(e.regular))+
 note((e.diff==null?'Vergelijk na minimaal drie cijfers in beide groepen. ':'Verschil bij uitschakelingsduels · '+change(e.diff)+' punt. ')+
 'Een kleinere spreiding betekent stabielere cijfers. Tegenstand, rol en minuten verschillen. Deze cijfers veranderen geen schoten.'))+
 '</div>';
}
function ability(p){
 const now=effective12(p),full=freeRange(powerLimit(p,100)),range=freeRange(now.speed);
 const order=Object.keys(attributes).sort((a,b)=>p[b]-p[a]),best=order[0],last=order.at(-1);
 const bars='<div class="skills12"><small>Eigenschap</small><span></span><small>Basis</small><small>Nu</small>'+
 fields.map(([field,label])=>'<span>'+label+'</span>'+meter(now[field],p[field])+'<span>'+p[field]+'</span><b>'+fmt(now[field],1)+'</b>').join('')+'</div>';
 const explain=p[best]-p[last]<5?'De vier basiskwaliteiten liggen dicht bij elkaar.':use[best]+(p[best]-p[last]>=5?' Laagste score voor '+attributes[last].toLowerCase()+'.':'');
 return bars+note(explain)+
 '<div class="reach12">'+line('Vrij bereik',range+'% van het veld')+meter(range,full)+
 note('Zonder botsing bij maximale inzet.'+(p.fit<100?' Volledig fit haalt hij '+full+'%.':''))+
 line('Spelinzicht',modCorePlayers.insight(p)+'/99')+
 line('Actietijd nu','+'+fmt(now.time,2)+' s')+line('Volledig fit','+'+fmt(modCorePlayers.timeContribution({...p,fit:100}),2)+' s')+'</div>'+
 fold('Wat kan deze schijf op het veld?',
 line('Bij halve kracht',freeRange(now.speed*.5)+'% van het veld')+
 line('Maximale richtlijn',fmt(100*now.range/W,1)+'% van het veld')+
 line('Richtingen rondom',fmt(Math.round(Math.PI*2/angleIncrement(p)))+' stappen')+
 line('Gewicht t.o.v. de bal',fmt(bodyMass(p)/.68,1)+' × zo zwaar')+
 note('De rating is het afgeronde gemiddelde van de vier basiswaarden. Een zware schijf is lastiger weg te duwen, ook door een medespeler. Conditie vertraagt het verlies van fitheid.')+
 note('Meer stappen helpen nauwkeurig richten. Vermoeidheid beperkt kracht, precisie en bedenktijd. Massa blijft gelijk. De vijf spelers dragen samen bij aan de bedenktijd, afhankelijk van precisie en spelinzicht ('+insight(p)+').'));
}
function context12(w,p,a){
 return !a.cleared?a.kind||'Geblesseerd':p.suspended20>w.day?'Geschorst':modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':a.phrase;
}
function fitness(w,t,p,a){
 const h=p.med12||{},work=h.recent||[],entries=h.injuries||[];
 const stamp=x=>x.year===w.year?modWorldCareer.dateLabel(w,x.day):'S'+x.year+' · '+modWorldCareer.dateLabel({...w,year:x.year},x.day);
 const peak=Math.max(1,...work.map(x=>x.effort));
 const log=work.map(x=>'<div class="work12"><small>'+esc(stamp(x))+'</small><span>'+esc(x.type)+(x.minutes?' · '+minuteText21(x.minutes)+'′':'')+'</span><b>−'+fmt(x.effort,1)+'</b>'+meter(x.effort/peak*100)+'</div>').join('');
 const injuries=entries.map((x,i)=>'<div class="injury12">'+line(esc(x.kind),i===0&&!a.cleared?'Lopend':x.days+(x.days===1?' dag':' dagen'))+'<small>'+[stamp(x),w.teams[x.club]?.name,x.context,x.recurrence?'Terugkerende klacht':''].filter(Boolean).map(esc).join(' · ')+'</small></div>').join('');
 return '<div class="care12'+(!a.cleared||a.warning?' watch12':'')+'">'+line('Medische staf',a.cleared?'Vrijgegeven':a.phrase)+
 (a.warning?'<strong>'+esc(a.warning)+'</strong>':'')+note(a.text)+
 (p.mood17?.promise20?.kind==='recover'?note('Afgesproken bij terugkeer · maximaal 45 minuten'):'')+
 (!w.unemployed20&&p.mood17?btn('topic21:'+esc(p.id)+':health','Belasting bespreken','tiny'):'')+'</div>'+
 cells([['Conditie',p.stamina],['Fitheid',Math.round(p.fit)+'%'],['Ritme',Math.round(a.rhythm)+'%']])+
 note('Conditie bepaalt hoe lang hij inspanning volhoudt. Rust herstelt zijn fitheid. Wedstrijdritme bouwt hij op met speelminuten.')+
 fold('Blessurehistorie · '+entries.length,injuries||note('Nog geen blessures met een diagnose vastgelegd.'),!a.cleared||a.rehab)+
 fold('Recente belasting',log?note('Verbruik per inspanning in fitheidspunten, vóór herstel. De langste balk is de zwaarste inspanning hieronder.')+log:note('Nog geen inspanningen geregistreerd.'),!!log);
}
function trend(p){
 const history=p.development||[];
 if(!history.length)return '';
 const rows=history.slice(-7);
 const values=[rows[0].before,...rows.map(v=>v.after),overall(p)];
 const lo=Math.max(0,Math.min(...values)-2),hi=Math.min(100,Math.max(...values)+2);
 const dots=values.map((v,i)=>[Math.round(i*264/(values.length-1))+18,Math.round((hi-v)*58/(hi-lo))+22]);
 const line=dots.map(x=>x.join(',')).join(' ');
 const label='Rating vanaf seizoen '+rows[0].year+' tot nu · '+values.join(', ');
 return '<div class="trend12">'+
 '<svg role="img" aria-label="'+esc(label)+'" viewBox="0 0 300 108">'+
 '<path d="M18 22H282M18 51H282M18 80H282" stroke="#68859e" opacity=".27" stroke-dasharray="3 4"/>'+
 '<polygon fill="#64efc5" opacity=".09" points="18,81 '+line+' 282,81"/>'+
 '<polyline stroke="#66ecc4" fill="none" stroke-width="2.4" points="'+line+'"/>'+
 dots.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#9dffdb"/><text x="'+x+'" y="'+(y-9)+'" text-anchor="middle" fill="#edf8ff">'+values[i]+'</text>').join('')+
 '<text x="12" y="101" fill="#bed0dd">Start S'+rows[0].year+'</text><text x="288" y="101" text-anchor="end" fill="#bed0dd">Nu</text></svg></div>';
}
function employer44(w,id){
 if(w.teams[id])return w.teams[id];
 if(typeof id!=='string'||!id.startsWith('ext'))return;
 const t=w.globe20?.nations?.['n'+id.slice(3)]?.employer42;
 if(t?.id===id)return t;
}
const estimated44=n=>n>0?minuteText21(n)+'′ geschat in het buitenland':'';
function season12(w,p){
 const start=baseline(w,p),d=gain12(w,p),rows=p.development||[],s=current(w,p),t=w.teams[w.club];
 const mentor=t?.roster.find(x=>x.id===p.rel21?.mentor);
 const loan=employer44(w,s.loan)||p.loan&&(Object.values(w.teams).find(t=>t.roster.includes(p))||
  Object.values(w.globe20?.nations||{}).find(n=>n.depth21?.includes(p))?.employer42);
 const past=rows.slice().reverse().map(v=>{
  const team=employer44(w,v.loan||v.club);
  return '<div class="year12">'+line('Seizoen '+v.year,v.before+' → '+v.after)+
  '<small>'+[v.loan?'Huur'+(v.loanMinutes!=null&&!team?.outside42?' · '+minuteText21(v.loanMinutes)+'′ bij':''):'',team?.name,v.minutes!=null?minuteText21(v.minutes)+'′ club':(v.starts||0)+' deelnames',v.intl?minuteText21(v.intl)+'′ interland':'',estimated44(v.outside42)].filter(Boolean).map(esc).join(' · ')+'</small>'+
  (v.delta?'<div class="dif12">'+fields.map(([,label],i)=>'<span>'+label+' '+delta(v.delta[i])+'</span>').join('')+'</div>':'')+
  (v.reasons?.length?note(v.reasons.join(' · ')):'')+'</div>'
 }).join('');
 const track='<div class="skills12"><small>Seizoen '+w.year+'</small><span></span><small>Nu</small><small>Groei</small>'+
 fields.map(([key,label],i)=>'<span>'+label+'</span>'+meter(p[key],start?.[i])+'<span>'+p[key]+'</span>'+delta(start?p[key]-start[i]:null)).join('')+'</div>';
 return '<div class="growth12">'+line('Rating dit seizoen',overall(p)+(d==null?'':' ('+change(d)+')'))+track+
 (start?'':note('Nog geen beginmeting voor dit seizoen.'))+
 cells([['Club',minuteText21(clubMinutes(w,p))+'′'],['Interlands',s.intl!=null?minuteText21(s.intl)+'′':!w.day?'0′':'–'],['Clubduels',p.seasonStats?.year===w.year?p.seasonStats.games||0:0]])+
 (s.outside42>0?note(estimated44(s.outside42)+'. Dit zijn geen officiële clubminuten.'):'')+
 (loan?note(loan.outside42?'Op huurbasis bij '+loan.name+'.':'Bij '+loan.name+' · '+minuteText21(s.loanMinutes||0)+' minuten op huurbasis. De totalen hierboven omvatten het hele seizoen.'):'')+
 (mentor?line('Mentor',mentor.name):'')+
 (s.extra?.some(Boolean)?note((p.school29?'Extra training in sessies · ':'Extra sessies · ')+fields.map(([,label],i)=>s.extra[i]?label.toLowerCase()+' '+s.extra[i].toLocaleString('nl-NL',{maximumFractionDigits:1}):'').filter(Boolean).join(' · ')):'')+
 '</div>'+projection(w,p)+
 (past?'<h3>Ratingverloop</h3>'+trend(p)+fold('Ontwikkeling per seizoen',past):note('Na de eerste seizoensbeoordeling verschijnt hier de ratinghistorie.'));
}
function archive12(w,l){
 const rows=l.progress12?.filter(r=>r[3]?.length===4);
 if(!rows?.length)return '';
 return fold('Ontwikkeling per seizoen',rows.slice().reverse().map(([year,club,loan,attrs,diff,minutes,intl,outside])=>
  '<div class="year12">'+line('Seizoen '+year,'Rating '+Math.round(attrs.reduce((a,b)=>a+b)/4))+
  '<small>'+[loan?'Huur':'',employer44(w,loan||club)?.name,minuteText21(minutes||0)+'′ club',intl?minuteText21(intl)+'′ interland':'',estimated44(outside)].filter(Boolean).map(esc).join(' · ')+'</small>'+
  '<div class="dif12">'+fields.map(([,label],i)=>'<span>'+label+' '+attrs[i]+' '+delta(diff?.[i])+'</span>').join('')+'</div></div>').join(''));
}
function rosterRow12(w,t,p,i,mode){
 const growth=mode==='Groei',a=growth?null:modWorldTraining.health21.advice(w,t,p);
 const n=Math.round(p.fit),warn=!growth&&(!a.cleared||a.warning||n<72);
 const info=growth?modWorldDeals.potential12(w,w.teams[w.club],p):null;
 const detail=growth?'Rating '+overall(p)+' · '+p.age+' jaar · '+minuteText21(clubMinutes(w,p))+'′ club':'Conditie '+p.stamina+' · Ritme '+Math.round(a.rhythm)+'%';
 const text=growth?'Potentie '+info.low+'–'+info.high+' · '+info.label:context12(w,p,a);
 return btn('player:'+i,'<span class="rosterId12"><b>'+esc(p.name)+'</b><small>'+detail+'</small><strong>'+esc(text)+'</strong></span>'+
 (growth?'<span class="gain12">'+delta(gain12(w,p))+'<small>Groei</small></span>':ring(n))+
 (a?.warning||a?.estimate?'<small class="rosterWarn12">'+esc(a.estimate||a.warning)+'</small>':''),'roster12'+(warn?' watch12':''));
}
function career12(p){
 return modUiStatistics.careerRows21(p.life20)+Object.entries(p.measured||{}).map(([scope,r])=>fold('Gemeten '+(scope==='club'?'clubduels':'interlands')+' · '+r.games,
  [['Gekozen voor een zet',r.turns],['Zelf de bal geraakt tijdens eigen zet',r.direct],['Gemiddelde inzet per zet',r.turns?fmt(r.power/r.turns)+'%':'–'],['Toegekende doelpunten',r.goals],['Eigen doelpunten',r.ownGoals],...(r.pushed22?[['Waarvan door tegenstander weggeduwd',r.pushed22]]:[])].map(([label,v])=>line(label,v||0)).join('')+note('Alleen officiële duels die schot voor schot zijn gespeeld of gesimuleerd. Strafschoppenseries tellen apart.'))).join('');
}
// A summer commitment starts with the new season, beyond the current calendar.
function moveDate42(w,d){
 return d.summer42?'volgend seizoen':modWorldCareer.dateLabel(w,d.start);
}
function waiting45(w,o){
 return !!w.teams[o.from]?.insolvent22&&w.free.some(p=>p.id===o.id);
}
function moveText42(w,d){
 const employer=id=>w.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name;
 if(d.summer42&&waiting45(w,d))
  return 'Voorcontract getekend. Zijn vorige club is failliet. Hij sluit volgend seizoen aan bij '+(employer(d.to)||'zijn nieuwe club')+'.';
 return (d.summer42?'Voorcontract getekend. Vertrekt volgend seizoen':'Vertrekt op '+moveDate42(w,d))+
  ' naar '+(employer(d.to)||'een andere club')+'. Tot dan blijft hij speelgerechtigd bij '+(employer(d.from)||'zijn huidige club')+'.';
}
// Only the decision date is shared with the present employer. The other
// club's salary, role and signing bonus are private while offers compete.
function preDue42(w,t,p){
 let due=null;
 for(const o of w.preBids42||[])if(o.year===w.year&&o.id===p.id&&o.from===t.id)due=Math.min(due??o.due,o.due);
 return due;
}
function playerDetails(p,w,focus,manage={}){
 const team=w.teams[w.club],external=!team?.roster.includes(p);
 const requested=!p.contract&&team;
 const weekly=requested?modWorldDeals.proposal(w,team,p,undefined,3).weekly:
  external?modCorePlayers.scale11(modUiTransferTerms.guess20(w,p,'rating')[2]):wage(p);
 const estimate=external?modWorldRecruitment.report9(w,team,p):p;
 const money=cells([[external?'Geschatte marktwaarde':'Marktwaarde',cash(value(estimate))],[requested?'Looneis per week':external?'Schatting weekloon':'Weekloon',cash(weekly)],['Contract',p.contract?p.contract+(p.contract===1?' seizoen':' seizoenen'):'Vrij']],'money12')+modUiLicensing.salary11(weekly*52,requested?'Looneis bij drie seizoenen':external?'Indicatie per periode':'Salaris per periode');
 const deal=modWorldMarket.agreement14(w,p);
 const due=external?null:preDue42(w,team,p);
 const move=deal?note(moveText42(w,deal)):due!=null?'<div class="preNote42 pendingDeal14"><b>Interesse in een voorcontract</b>'+
  '<small>De speler beslist '+(due===w.day?'vandaag':'op '+modWorldCareer.dateLabel(w,due))+'. Je kunt nog een verlenging aanbieden.</small>'+
  btn('renew:'+team.roster.indexOf(p),'Verlenging bespreken','a21-film')+'</div>':'';
 const scout=modUiTransferTerms.knowledge20(w,p,focus);
 const info=flag(p.nat)+' '+p.age+' jaar · <span class="dob12">'+birthLabel(w,p)+'</span>';
 const compare='<div id="compareplayer"></div>';
 if(external)return move+scout+
  '<div class="passport"><div>'+info+'<br>'+esc(estimate.profile)+' · '+(p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':'Beschikbaar')+'</div></div>'+
  money+projection(w,p)+cells(fields.map(([k,label])=>[label,modUiTransferTerms.grade20(w,p,k)]))+
  note('Een proefschot gebruikt de inschatting van je scout. Beide spelers beginnen volledig fit.')+compare+career12(p);
 const a=modWorldTraining.health21.advice(w,team,p);
 const f=p.life20?.form||0,c=modWorldDeals.confidence12(w,p);
 const squad=!w.custom&&p.mood17;
 const head='<div class="playerTop12"><strong>'+overall(p)+'</strong><div><b>'+(squad?'#'+squad14.numbers(team)[p.id]+' · ':'')+esc(p.profile)+'</b><small>'+info+'</small><small>'+esc(context12(w,p,a))+'</small></div>'+ring(p.fit)+'</div>';
 const field=ability(p)+compare; const character31=(squad?mind24(w,p,team):"")+(w.custom?'':cells([['Vorm',!p.life20?.gp?'Onbekend':f>.3?'Goed':f<-.3?'Matig':'Stabiel'],['Zelfvertrouwen',c<40?'Kwetsbaar':c>60?'Sterk':'Stabiel']])+note('Vorm en zelfvertrouwen zijn momentopnamen. De rating toont zijn vaste kwaliteiten.'))+
 scout+modUiTransferTerms.mood17(w,p); const record31=line('Interlands',p.caps15||0)+line('Clubduels dit seizoen',p.seasonStats?.year===w.year?p.seasonStats.games:p.starts||0)+career12(p);
 const contract=(manage.contract||'')+money+modUiTransferTerms.signed20(p)+(p.sellOn?note('Bij de volgende verkoop gaat '+p.sellOn.percent+'% van de winst boven '+cash(p.sellOn.price)+' naar '+(w.teams[p.sellOn.club]?.name||'de vorige club')+'.'):'')+(manage.lineup||'');
 const panels={Speler:field,Fitheid:fitness(w,team,p,a),Groei:season12(w,p)+(manage.training||''),
  ...(squad?{Speeltijd:squad14.participation(w,team,p),Groep:squad14.social(w,team,p)}:{}),Beheer:contract,...(character31?{Karakter:character31}:{}),Historie:record31};
 const page={Contracten:'Beheer',Waarde:'Beheer',Prestaties:'Speeltijd',Kleedkamer:'Groep',Rollen:'Groep'}[manage.page]||manage.page;
 const selected=Object.hasOwn(panels,page)?page:'Speler';
 const story=w.globe20&&p.id?modUiShared.btn('story20:'+p.id,'Loopbaan · '+modUiShared.quantity(p.life20?.gp||0,'clubduel')+' en '+modUiShared.quantity(p.life20?.goals||0,'goal')+' ›','a21-film'):'';
 panels.Historie=story+panels.Historie;
 if(w.globe20&&p.id)panels.Prijzen=modUiShared.btn('case32:'+esc(p.id),'Prijzenkast bekijken','a21-film');
 const snap='<div class="identity31"><div>'+modUiShared.crest(team)+'<span><b>'+esc(team.name)+'</b><small>'+esc(squad?modWorldDeals.roles17[p.mood17.role]:'')+(squad?' · '+modWorldDeals.relations21.satisfaction(team,p)+'/100 tevreden':'')+'</small></span></div><div><span><b>'+cash(value(p))+'</b><small>'+(p.loan?.end42?'Huur tot '+modUiTransferTerms.returnDate42(w,p):p.loan?'Huur':modUiShared.quantity(p.contract,'seizoen','seizoenen'))+'</small></span></div></div>';
 const talk=squad&&!w.unemployed20&&modWorldDeals.world42(w)===w?modUiShared.btn('talk20:'+esc(p.id),p.rel21?.ask?'Reageer op gesprek':'Gesprek starten','primary talk31'):'';
 return '<div class="player12">'+head+snap+talk+move+'<div role="group" aria-label="Spelersdossier" class="tabs12'+(squad?' sqTabs':'')+'">'+Object.keys(panels).map(k=>
 '<button type="button" aria-controls="pd12-'+k+'" aria-pressed="'+(k===selected)+'" data-player12="'+k+'">'+({Speler:'Kwaliteit',Groei:'Ontwikkeling',Groep:'Groep',Beheer:'Contract',Historie:'Cijfers & carrière'}[k]||k)+'</button>').join('')+'</div>'+
 Object.entries(panels).map(([k,body])=>'<section id="pd12-'+k+'" aria-label="'+k+'"'+(k===selected?'':' hidden')+'>'+body+'</section>').join('')+'</div>';
}
function bindProfile12(){
 const root=document.querySelector('#sheet .player12');
 if(!root)return;
 const switches=root.querySelectorAll('[data-player12]');
 const chosen=[...switches].find(b=>b.getAttribute('aria-pressed')==='true');
 if(chosen){const tabs=chosen.parentNode,r=tabs.getBoundingClientRect(),b=chosen.getBoundingClientRect();if(b.right>r.right)tabs.scrollLeft+=b.right-r.right+8}
 for(const key of switches)key.onclick=()=>{
  key.scrollIntoView({block:'nearest',inline:'center'});
  for(const k of switches){
   k.setAttribute('aria-pressed',String(key===k));
   root.querySelector('#'+k.getAttribute('aria-controls')).hidden=k!==key;
  }
 };
}
function preview12(players){
 return '<div class="preview12"><small>Speler</small><small>Fit</small><small>Kracht</small><small>Precisie</small><small>Conditie</small>'+
 players.map(p=>{
  const e=effective12(p);
  return '<span>'+esc(p.name)+'</span><b>'+Math.round(p.fit)+'%</b><span>'+fmt(e.power,1)+'</span><span>'+fmt(e.aim,1)+'</span><span>'+e.stamina+'</span>';
 }).join('')+'</div>';
}
return {outlook44,waiting45,moveDate42,moveText42,preDue42,playerDetails,bindProfile12,archive12,rosterRow12,gain12,season12,preview12};
})();
