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
// Temporary ratings summarise the four qualities only. Never feed an
// average back into launch speed, legal angles, energy or the turn limit.
const directions=p=>Math.round(2*Math.PI/angleIncrement(p));
const onePlace=new Intl.NumberFormat('nl-NL',{maximumFractionDigits:1});
const point=n=>onePlace.format(n);
const seconds=n=>n.toFixed(2).replace('.',',')+' s';
function field49(group,m){
 const players=group.filter(p=>p&&!p.out21);
 const avg=fn=>players.length?point(players.reduce((s,p)=>s+fn(p),0)/players.length):'–';
 const ticks=modCoreClock.fieldTicks(players,m?.relaxedAim);
 const clock=m?.series?'Strafschoppen':m?.practice&&!m.decider?'Vrij':players.length?seconds(ticks/modCorePhysics.HZ):'–';
 return {fixed:avg(overall),actual:avg(p=>overall(effective12(p))),fit:avg(p=>p.fit??100),clock};
}
function fieldLine49(group,m){
 if(!group.some(p=>p&&!p.out21))return 'Geen actieve veldspelers.';
 const f=field49(group,m);
 return 'Gemiddelde rating bij volledige fitheid '+f.fixed+' · nu '+f.actual+' · '+f.fit+'% fit · ploegklok '+f.clock+(m?.relaxedAim&&!(m.practice&&!m.decider)&&!m.series?' (× 1,5)':'');
}
function specialties49(pair){
 const [a,b]=pair;
 const long=freeRange(powerLimit(a))-freeRange(powerLimit(b)),fine=directions(a)-directions(b);
 const first=p=>p.name.split(' ')[0];
 const who=n=>{const p=n>0?a:b;return first(a)!==first(b)?first(p):p.name};
 const count=Math.abs(fine);
 return (long?who(long)+' heeft bij volle kracht '+Math.abs(long)+' procentpunt meer bereik. ':'Het afgeronde bereik is gelijk. ')+
  (fine?who(fine)+' heeft '+count+(count===1?' richting':' richtingen')+' meer om te mikken.':'Beiden hebben evenveel richtingen.')+
  ' Het bereik geldt zonder botsing. 100% is één veldlengte.';
}
const change=v=>v==null?'–':(v>0?'+':'')+fmt(v,1);
const delta=v=>'<b class="'+(v>0?'plus12':v<0?'minus12':'neutral12')+'">'+change(v)+'</b>';
const fold=(title,body,open=false)=>'<details class="fold12"'+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>';
const cells=(rows,cls='')=>'<div class="cells12 '+cls+'">'+rows.map(([label,v])=>'<span><small>'+label+'</small><b>'+esc(v)+'</b></span>').join('')+'</div>';
const line=(label,v)=>'<div class="line12"><span>'+label+'</span><b>'+esc(v)+'</b></div>';
const note=s=>'<p class="note12">'+esc(s)+'</p>';
const ring=n=>'<span class="ring12" style="--pct:'+Math.max(0,Math.min(100,n))+'%">'+esc(modUiShared.fitness49(n))+'%</span>';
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
  line('Bij volledige fitheid',a.now)+line('Verwacht over een jaar',a.mid)+
  fields.map(([key,label],i)=>{
   const m=a.marks[i];
   return line(label,m.now+' → '+m.mid+' ('+m.low+'–'+m.high+')');
  }).join('')+note('Bij vergelijkbare inzet. Tussen haakjes staat de geschatte marge. '+a.caution)+
  note('Aanleg verschilt per vaardigheid en beïnvloedt wat hij kan leren. Training van één vaardigheid en wedstrijdminuten geven leerkansen. Leeftijd en uitval kunnen de winst tenietdoen. De scout ziet die aanleg niet rechtstreeks. Nieuwe waarnemingen, minuten en voor eigen spelers ook eerdere groei kunnen de raming bijstellen.'));
}
function projection(w,p){
 const a=modWorldDeals.potential12(w,w.teams[w.club],p);
 const own=!w.unemployed20&&w.teams[w.club]?.roster.includes(p);
 return '<div class="proj12">'+line(own?'Potentie volgens je staf':'Geschat potentieel',own?a.estimate:a.low+'–'+a.high)+
 (own?'':'<div class="scale12" aria-hidden="true"><i style="left:'+a.low+'%;width:'+(a.high-a.low)+'%"></i></div>')+
 '<small>'+esc(a.label)+' · vertrouwen in de raming '+a.confidence+'%</small>'+
 (own?note('Je staf schat zijn mogelijke piek met de gegevens van nu.')+
  fold('Hoe zeker is deze schatting?',line('Geschatte marge',a.low+'–'+a.high)+
   note('Training, speeltijd en herstel kunnen de raming veranderen. Zijn uiteindelijke rating kan ook buiten deze marge liggen.')):
  note('De scout schat de huidige rating en de mogelijke piek apart. De speler kan ook buiten de marge uitkomen.'))+outlook44(w,p)+'</div>';
}
function mind24(w,p,team){
 const q=modWorldDeals.persona20(p,w.day),e=modWorldDeals.evidence24(p);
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
// Dezelfde schaal voor alle spelers. De lichte markering is één veldlengte.
const reachScale49=Math.max(100,freeRange(powerLimit({power:99,fit:100})));
function playingRange49(p,now,tired){
 const reach=(label,n)=>'<div><span>'+label+'</span><b>'+n+'%</b>'+
  '<i aria-hidden="true" style="--run:'+100*n/reachScale49+'%"></i></div>';
 const full=freeRange(powerLimit(p,100));
 return '<div class="reach12"><h4>Hoe ver glijdt zijn schijf?</h4>'+
  '<div class="rangePair49" style="--field:'+10000/reachScale49+'%">'+
  reach('Volle kracht',freeRange(now.speed))+reach('Halve kracht',freeRange(now.speed*.5))+'</div>'+
  note('Afstand tot de schijf stopt als hij niets raakt. Het witte streepje is één veldlengte (100%).'+(tired?' Volledig fit haalt hij '+full+'% bij volle kracht.':''))+
  '<div class="turnShare49">'+line('Bedenktijd per beurt','+'+seconds(now.time))+
  (tired?line('Volledig fit','+'+seconds(modCorePlayers.timeContribution({...p,fit:100}))):'')+
  note('Zijn bijdrage telt mee zolang hij op het veld staat.')+'</div></div>';
}
// include player-profile/presentatie.js
function ability(p,stats){
 const now=effective12(p);
 const order=Object.keys(attributes).sort((a,b)=>p[b]-p[a]),best=order[0],last=order.at(-1);
 const tired=p.fit<100;
 const bars='<div class="skills12 abilityGrid49'+(tired?'':' rested49')+'"><small>Eigenschap</small><span></span>'+
  (tired?'<small>Volledig fit</small><small>Nu</small>':'<small>Volledig fit</small>')+
  fields.map(([field,label])=>'<span>'+glyph344(field)+label+'</span>'+meter(now[field],p[field])+
   (tired?'<span>'+p[field]+'</span>':'')+'<b>'+fmt(now[field],1)+'</b>').join('')+'</div>';
 const styles={Afmaker:'schotkracht',Regisseur:'precisie',Loper:'conditie',Anker:'massa'};
 const trait=styles[p.profile];
 const profile=trait?'Bij het profiel '+p.profile+' staat '+trait+' centraal.':
  p.profile==='Allrounder'?'Een allrounder heeft een gelijkmatige verdeling van kwaliteiten.':'Een veelzijdige speler combineert meerdere kwaliteiten.';
 const explain=p[best]-p[last]<5?'De vier basiskwaliteiten liggen dicht bij elkaar.':use[best]+' Zijn laagste score is '+attributes[last].toLowerCase()+'.';
 const sum=fields.reduce((n,[k])=>n+p[k],0);
 const fit=p.fit>=100?'Hij is volledig fit.':overall(now)===overall(p)?
  'Door vermoeidheid nemen zijn schotkracht en precisie af. Zijn afgeronde rating blijft gelijk.':
  'Vermoeidheid verlaagt zijn schotkracht en precisie.';
 return '<div class="values344">'+bars+'</div>'+stats+(tired?'<div class="fitnessImpact49">'+line('Rating bij volledige fitheid',overall(p))+line('Huidige rating',overall(now))+note(fit)+'</div>':'')+
 fold('Hoe lees ik deze cijfers?',
   (tired?'':line('Rating bij volledige fitheid',overall(p))+note('Hij is volledig fit. Zijn huidige rating is gelijk aan zijn basisrating.'))+note(profile+' Je kiest zelf zijn plek op het veld.')+note(explain)+
 note('De vier eigenschappen tellen even zwaar. Zijn rating bij volledige fitheid is '+sum+' ÷ 4 = '+fmt(sum/4,2)+(sum%4?', afgerond '+overall(p):'')+'.')+
 note('Vermoeidheid verlaagt schotkracht en precisie. Massa en conditie blijven gelijk. De rating zelf geeft geen extra schotkracht.')+
 fold('Invloed van fitheid',note('Hij gebruikt nu '+fmt(modCorePlayers.capacity12(p.fit)*100,1)+'% van zijn schotkracht en precisie. Dat percentage volgt uit de wortel van zijn fitheid. Bij 64% fitheid houdt hij bijvoorbeeld 80% over.')+
 note('De huidige rating gebruikt de waarden vóór afronding. Bij uitputting kan een eigenschap onder 1 komen. Ook met dezelfde huidige schotkracht kan het bereik verschillen. De startsnelheid hangt af van zowel de oorspronkelijke kracht als de fitheid.')))+
 playingRange49(p,now,tired)+
 fold('Mikken en botsen',
 line('Hoek per richtstap',fmt(360/directions(p),2)+'°')+
 line('Mogelijke richtingen',fmt(directions(p)))+
 (tired?line('Richtingen als hij fit is',fmt(directions({...p,fit:100}))):'')+
 line('Lengte van de richtlijn',fmt(100*now.range/W,1)+'%')+
 note('Hoe kleiner de stap, hoe nauwkeuriger je kunt mikken. De lengte van de richtlijn is een deel van de veldlengte. De schijf kan verder uitrollen.')+
 line('Gewicht vergeleken met de bal',fmt(bodyMass(p)/.68,1)+' ×')+
 note('Een zware schijf is lastiger weg te duwen, ook door een medespeler. Een goede conditie helpt om langer fit te blijven.'))+
 fold('Hoe telt zijn bedenktijd mee?',
 line('Precisie als hij fit is',p.aim)+line('Spelinzicht',insight(p)+'/99')+
 note('Precisie telt voor 60% mee en spelinzicht voor 40%. De ploegklok telt de bijdragen van de spelers op het veld bij elkaar op. Een wissel telt vanaf je volgende beurt.')+
 note('Volledig fit krijgt hij 1,02 s plus 0,0125 s per punt van de gewogen score ('+fmt(.6*p.aim+.4*insight(p),1)+'). De bijdrage wordt vermenigvuldigd met de vierde machtswortel van het fitte deel. We ronden zijn tijd af op 0,01 s en de som op 1/120 s.'));
}
function context12(w,p,a){
 return !a.cleared?a.kind||'Geblesseerd':p.suspended20>w.day?'Geschorst':modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':a.phrase;
}
function availability49(w,t,p){
 const day=modWorldRecruitment.nextFixtureDay(w,t,w.day);
 if(!Number.isFinite(day))return note('Er staat nog geen volgend clubduel op de kalender.');
 const interval=modWorldTraining.health21.interval14(t,p,w.day);
 const move=modWorldMarket.agreement14(w,p);
 const reason=p.loan?.end42<=day?'Huur afgelopen':
  move&&!move.summer42&&move.start<=day?'Vertrokken vóór de aftrap':
  p.suspended20>day?'Geschorst':
  modWorldInternationalDuty.awayOnDuty(w,p)&&w.nationalCamp.end>=day?'Op interlandreis':
  interval.low>day-w.day?'Waarschijnlijk nog geblesseerd':
  interval.high>day-w.day?'Terugkeer onzeker':
  !interval.high&&day===w.day?'Inzetbaar':'Naar verwachting inzetbaar';
 const date=d=>modWorldCareer.dateLabel(w,d);
 const hint=interval.high?'De medische staf verwacht een rentree tussen '+date(w.day+interval.low)+' en '+date(w.day+interval.high)+'. Controleer dit bij de aftrap.':'';
 return '<div class="nextFit49">'+line('Volgend clubduel · '+date(day),reason)+(hint?note(hint):'')+'</div>';
}
function fitness(w,t,p,a){
 const h=p.med12||{},work=h.recent||[],entries=h.injuries||[];
 const stamp=x=>x.year===w.year?modWorldCareer.dateLabel(w,x.day):'S'+x.year+' · '+modWorldCareer.dateLabel({...w,year:x.year},x.day);
 const peak=Math.max(1,...work.map(x=>x.effort));
 const log=work.map(x=>'<div class="work12"><small>'+esc(stamp(x))+'</small><span>'+esc(x.type)+(x.minutes?' · '+minuteText21(x.minutes)+'′':'')+'</span><b>−'+fmt(x.effort,1)+'</b>'+meter(x.effort/peak*100)+'</div>').join('');
 const injuries=entries.map((x,i)=>'<div class="injury12">'+line(esc(x.kind),i===0&&!a.cleared?'Lopend':x.days+(x.days===1?' dag':' dagen'))+'<small>'+[stamp(x),w.teams[x.club]?.name,x.context,x.recurrence?'Terugkerende klacht':''].filter(Boolean).map(esc).join(' · ')+'</small></div>').join('');
 return '<div class="care12'+(!a.cleared||a.warning?' watch12':'')+'">'+line('Medische staf',a.cleared?'Vrijgegeven':a.phrase)+
 (a.warning?'<strong>'+esc(a.warning)+'</strong>':'')+note(a.text)+availability49(w,t,p)+
 (p.mood17?.promise20?.kind==='recover'?note('Afgesproken bij terugkeer · maximaal 45 minuten'):'')+
 (!w.unemployed20&&modWorldDeals.world42(w)===w&&p.mood17?btn('topic21:'+esc(p.id)+':health','Belasting bespreken','tiny'):'')+'</div>'+
 cells([['Conditie',p.stamina],['Fitheid',modUiShared.fitness49(p.fit)+'%'],['Ritme',Math.round(a.rhythm)+'%']])+
 note('Conditie bepaalt hoe lang hij inspanning volhoudt. Rust herstelt zijn fitheid. Wedstrijdritme bouwt hij op met speelminuten.')+
 (p.fit<95?note('Een fitte invaller houdt zijn eigen volle kracht, precisie en bedenktijd. Vergelijk ook zijn richtlijn bij Kwaliteit.'):'')+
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
 (loan?note(loan.outside42?'Op huurbasis bij '+loan.name+'.':'Bij '+loan.name+' · '+modUiShared.minuteLabel49(s.loanMinutes||0)+' op huurbasis. De totalen hierboven omvatten het hele seizoen.'):'')+
 (mentor?line('Mentor',mentor.name):'')+
 (s.work42?note('Over '+s.work42[0]+' bijgehouden dagen kwam zijn oefentijd overeen met '+fmt(s.work42[2],1)+' volledige trainingsdagen. Uitval en interlandreizen tellen niet mee.'):'')+
 (s.extra?.some(Boolean)?note((p.school29?'Gerichte oefenbelasting · ':'Extra sessies · ')+fields.map(([,label],i)=>s.extra[i]?label.toLowerCase()+' '+s.extra[i].toLocaleString('nl-NL',{maximumFractionDigits:1}):'').filter(Boolean).join(' · ')):'')+
 (s.replaced49?.length?note('Daarvan vervangen door gerichte training · '+s.replaced49.map(([i,,a])=>fields[i][1].toLowerCase()+' '+fmt(a,1)+(a===1?' dag':' dagen')).join(' · ')+'.'):'')+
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
 const detail=growth?'Rating '+overall(p)+' · '+p.age+' jaar · '+minuteText21(clubMinutes(w,p))+'′ club':'Conditie '+p.stamina+' · Ritme '+Math.round(a.rhythm)+'%';
 const text=growth?'Potentie volgens je staf · '+modUiTransferTerms.grade20(w,p,'potential'):context12(w,p,a);
 return btn('player:'+i,'<span class="rosterId12"><b>'+esc(p.name)+'</b><small>'+detail+'</small><strong>'+esc(text)+'</strong></span>'+
 (growth?'<span class="gain12">'+delta(gain12(w,p))+'<small>Groei</small></span>':ring(p.fit))+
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
// A free registration and availability to sign are distinct. A player
// released from the estate can already be bound to a new employer.
function unattached49(w,p,fallback='Transfervrij'){
 const deal=modWorldMarket.agreement14(w,p);
 return deal?.summer42?'Voorcontract getekend':deal?'Overstap vastgelegd':fallback;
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
 const estimate=external?modWorldRecruitment.report9(w,team,p):p;
 const length=p.contract?modUiShared.quantity(p.contract,'seizoen','seizoenen'):unattached49(w,p,'Vrij');
 const money=external?line('Contract',length):cells([['Marktwaarde',cash(value(p))],['Weekloon',cash(wage(p))],['Contract',length]],'money12')+
  modUiLicensing.salary11(wage(p)*52,'Salaris per periode');
 const deal=modWorldMarket.agreement14(w,p);
 const due=external?null:preDue42(w,team,p);
 const move=deal?note(moveText42(w,deal)):!external&&modWorldDeals.signedToday49(w,team,p)?note('Vandaag getekend'):due!=null&&modWorldPlayerDialogue.canDiscuss49(w,p)?'<div class="preNote42 pendingDeal14"><b>Interesse in een voorcontract</b>'+
  '<small>De speler beslist '+(due===w.day?'vandaag':'op '+modWorldCareer.dateLabel(w,due))+'. Je kunt nog een verlenging aanbieden.</small>'+
  btn('renew:'+team.roster.indexOf(p),'Verlenging bespreken','a21-film')+'</div>':'';
 const scout=modUiTransferTerms.knowledge20(w,p,focus);
 const info=flag(p.nat)+' '+p.age+' jaar · <span class="dob12">'+birthLabel(w,p)+'</span>';
 const compare='<div id="compareplayer"></div>';
 const employer=external?(Object.values(w.teams).find(t=>t.roster.includes(p))||
  Object.values(w.globe20?.nations||{}).find(n=>n.depth21?.includes(p))?.employer42):team;
 const owner=p.loan&&employer44(w,p.loan.owner);
 const job=(external||p.loan)&&employer?note('Speelt bij '+employer.name+(owner?' · Onder contract bij '+owner.name:'')):'';
 if(external){
  const passport=
  '<div class="passport"><div>'+info+'<br>'+esc(estimate.profile)+' · '+(p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':deal?'Geen gemelde uitval':'Beschikbaar')+'</div></div>';
  const quality=projection(w,p)+cells(fields.map(([k,label])=>[label,modUiTransferTerms.grade20(w,p,k)]));
  const trial=note('Een proefschot gebruikt de inschatting van je scout. Beide spelers beginnen volledig fit.');
  if(manage.sections)return {move,job,passport,money,quality,trial,compare,scout};
  return move+job+scout+passport+money+quality+trial+compare+career12(p);
 }
 const a=modWorldTraining.health21.advice(w,team,p);
 const f=p.life20?.form||0,c=modWorldDeals.confidence12(w,p,team);
 const squad=!w.custom&&p.mood17;
 const head=identity49(w,p,team,{own:true,number:squad?squad14.numbers(team)[p.id]:null,role:p.profile});
 const field=ability(p,season344(w,team,p))+compare; const character31=(squad?mind24(w,p,team):"")+(w.custom?'':cells([['Vorm',!p.life20?.gp?'Onbekend':f>.3?'Goed':f<-.3?'Matig':'Stabiel'],['Zelfvertrouwen',c<40?'Kwetsbaar':c>60?'Sterk':'Stabiel']])+note('Vorm en zelfvertrouwen zijn momentopnamen. Gesprekken en vertrouwen kunnen zijn keuzes beïnvloeden. Vorm, vertrouwen en aanvoerderschap geven geen verborgen schotbonus.'))+
 scout+modUiTransferTerms.mood17(w,p); const record31=line('Interlands',p.caps15||0)+line('Clubduels dit seizoen',p.seasonStats?.year===w.year?p.seasonStats.games:p.starts||0)+career12(p);
 const contract=(manage.contract||'')+money+modUiTransferTerms.signed20(p)+(p.sellOn?note('Bij de volgende verkoop gaat '+p.sellOn.percent+'% van de winst boven '+cash(p.sellOn.price)+' naar '+(w.teams[p.sellOn.club]?.name||'de vorige club')+'.'):'')+(manage.lineup||'');
 const links=w.globe20&&p.id?'<div class="gameLinks49 quick344">'+btn('story20:'+esc(p.id)+':stats',glyph344('games')+'Statistieken')+btn('story20:'+esc(p.id)+':clubs',glyph344('grade')+'Loopbaan')+'</div>':'';
 const panels={Speler:links+field,Fitheid:fitness(w,team,p,a),Groei:season12(w,p)+(manage.training||''),
  ...(squad?{Speeltijd:squad14.participation(w,team,p),Groep:squad14.social(w,team,p)}:{}),Beheer:contract,...(character31?{Karakter:character31}:{}),Historie:record31};
 const page={Contracten:'Beheer',Waarde:'Beheer',Prestaties:'Speeltijd',Kleedkamer:'Groep',Rollen:'Groep'}[manage.page]||manage.page;
 const selected=Object.hasOwn(panels,page)?page:'Speler';
 const story=w.globe20&&p.id?modUiShared.btn('story20:'+p.id,'Loopbaan · '+modUiShared.quantity(p.life20?.gp||0,'clubduel')+' en '+modUiShared.quantity(p.life20?.goals||0,'goal')+' ›','a21-film'):'';
 panels.Historie=story+panels.Historie;
 if(w.globe20&&p.id)panels.Prijzen=modUiShared.btn('case32:'+esc(p.id),'Prijzenkast bekijken','a21-film');
 const talk=squad&&!w.unemployed20&&modWorldDeals.world42(w)===w?modUiShared.btn('talk20:'+esc(p.id),p.rel21?.ask?'Reageren':'Gesprek',p.rel21?.ask?'primary talk31':'talk31'):'';
 const status=[squad?modWorldDeals.roles17[p.mood17.role]:'',p.loan?.end42?'Huur tot '+modUiTransferTerms.returnDate42(w,p):p.loan?'Huur':''].filter(Boolean).join(' · ');
 const snap='<div class="playerClub49"><div class="energy49">'+ring(p.fit)+'<div><b>'+esc(context12(w,p,a))+'</b><small>'+esc(status)+'</small></div></div>'+talk+'</div>';
 panels.Beheer=line('Geboortedatum',birthLabel(w,p))+panels.Beheer;
 const heading=k=>({Speler:'Overzicht',Beheer:'Contract',Historie:'Loopbaan'}[k]||k);
 const tab=k=>'<button type="button" aria-controls="pd12-'+k+'" aria-pressed="'+(k===selected)+'" data-player12="'+k+'">'+heading(k)+'</button>';
 const keys=Object.keys(panels);
 const more='<button type="button" class="morePlayer49" aria-label="Alle onderdelen van het spelersdossier" aria-controls="moreDossier49" aria-expanded="false"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/></svg></button>';
 return '<div class="player12">'+head+snap+job+move+'<div role="group" aria-label="Spelersdossier" class="tabs12">'+keys.slice(0,3).map(tab).join('')+more+
  '<div id="moreDossier49" hidden>'+keys.slice(3).map(tab).join('')+'</div></div>'+
  '<h3 class="sectionName49" hidden></h3>'+
  Object.entries(panels).map(([k,body])=>'<section id="pd12-'+k+'" aria-label="'+k+'"'+(k===selected?'':' hidden')+'>'+body+'</section>').join('')+'</div>';
}
function bindProfile12(){
 const root=document.querySelector('#sheet .player12');
 if(!root)return;
 bindSeason344(root);
 const switches=root.querySelectorAll('[data-player12]'),extra=root.querySelector('#moreDossier49');
 const button=root.querySelector('.morePlayer49'),heading=root.querySelector('.sectionName49');
 const chosen=[...switches].find(b=>b.getAttribute('aria-pressed')==='true');
 function expand(open){
  extra.hidden=!open;
  button.setAttribute('aria-expanded',String(open));
 }
 function title(key){
  const nested=extra.contains(key);
  button.classList.toggle('selected49',nested);
  heading.hidden=!nested;
  heading.textContent=nested?key.textContent:'';
 }
 if(chosen)title(chosen);
 button.onclick=()=>expand(extra.hidden);
 root.querySelector('.tabs12').onkeydown=e=>{
  if(e.key==='Escape'&&!extra.hidden){e.preventDefault();e.stopPropagation();expand(false);button.focus()}
 };
 for(const key of switches)key.onclick=()=>{
  if(extra.contains(key))button.focus({preventScroll:true});
  for(const k of switches){
   k.setAttribute('aria-pressed',String(key===k));
   root.querySelector('#'+k.getAttribute('aria-controls')).hidden=k!==key;
  }
  title(key);expand(false);
  root.querySelector('.tabs12').scrollIntoView({block:'nearest'});
 };
}
function preview12(players){
 return '<div class="preview12"><small>Speler</small><small>Fit</small><small>Kracht</small><small>Precisie</small><small>Conditie</small>'+
 players.map(p=>{
  const e=effective12(p);
  return '<span>'+esc(p.name)+'</span><b>'+modUiShared.fitness49(p.fit)+'%</b><span>'+point(e.power)+'</span><span>'+point(e.aim)+'</span><span>'+e.stamina+'</span>';
 }).join('')+'</div>'+fold('Bereik, richting en bijdrage per speler',players.map(p=>{
  const e=effective12(p);
  return '<div class="five49"><b>'+esc(p.name)+'</b><span>Rating bij volledige fitheid '+overall(p)+' · nu '+overall(e)+' · massa '+e.mass+'</span><small>Bereik '+freeRange(e.speed)+'% · '+directions(p)+' richtingen · +'+seconds(e.time)+'</small></div>';
 }).join(''));
}
return {portrait49,identity49,observed344,season344,bindSeason344,ability,point,seconds,directions,specialties49,field49,fieldLine49,outlook44,waiting45,unattached49,moveDate42,moveText42,preDue42,playerDetails,bindProfile12,archive12,rosterRow12,gain12,season12,preview12};
})();
