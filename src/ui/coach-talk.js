// ui/coach-talk.js
const modUiCoachTalk=(()=>{
const {btn,esc,crest,modal,$,options,toast}=modUiShared;
const {dateLabel}=modWorldCareer;
const {cash}=modUiShared;
const T=modWorldCoachTalk,q=modWorldDeals;
const labels={pay:'Jaarsalaris',sign:'Tekengeld',bonus:'Doelpremie',title:'Titelpremie',promote:'Bij promotie',stay34:'Bij handhaving',cup34:'Bij bekerwinst',europe:'Europees ticket',buy:'Afkoop andere club',exit:'Ontslagvergoeding',raise34:'Promotie (%)',cut34:'Degradatie (%)',fullExit:'Restloon bij ontslag',extend:'Jaaroptie voor de club',years:'Looptijd',freedom:'Mandaat',style:'Speelwijze',plan:'Selectie',horizon:'Tijdpad',policy:'Financieel beleid',target:'Sportief doel',start:'Startseizoen'};
const roles=['Bestuur beslist mee','Gedeeld mandaat','Ruim mandaat'];
const bonusKeys=['bonus','title','promote','stay34','cup34','europe'];
const moneyKeys=['pay','sign','buy','exit',...bonusKeys];
const palette346=t=>t?' style="'+modUiPrestige.palette346(t)+'"':'';
const action=(k,id,label,cls='')=>btn('ct34:'+k+':'+esc(id),label,cls);
const note=s=>'<p class="ctNote">'+esc(s)+'</p>';
const row=(k,v)=>'<div class="ctRow"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
const panel=(title,body)=>'<section class="panel ct34"><h2>'+esc(title)+'</h2>'+body+'</section>';
const format=(k,v)=>moneyKeys.includes(k)?cash(v):k==='freedom'?roles[v]:typeof v==='boolean'?v?'Ja':'Nee':v;
function when(w,y,day){
 return new Date(epoch16(y===w.year?w:{year:y})+86400000*day).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
function switchCost49(w,t,c,buy){
 if(!buy)return '';
 const from=w.teams[w.private21.contract?.club];
 const when=c.start>w.year?' bij de jaarafsluiting, tenzij je wordt ontslagen':' bij de overstap';
 return note(t.name+' betaalt '+cash(buy)+' aan '+(from?.name||'je huidige club')+when+'.')
}
const youthClause49='Zit er bij je start minstens één speler van 21 jaar of jonger in de selectie? Dan beloof je spelers van 22 jaar of jonger samen minstens vijf officiële speelbeurten in het eerste seizoen van dit contract. Een lopende jeugdafspraak gaat voor.';
function summary(w,c,details=false){
 if(!c)return note('Je hebt geen lopend clubcontract.');
 const t=w.teams[c.club],goal=c.start<=w.year&&c.until>=w.year?
  modWorldBoard.currentGoal45(w,t)?.label:null;
 const youth=c.plan==='jeugd'&&w.private21?.promises.find(x=>x.key==='project'&&x.club===c.club&&!x.result);
 return '<div class="ct34"'+palette346(t)+'><div class="ctHeading">'+crest(t)+'<div><small>Hoofdtrainer · '+(c.start===c.until?'Seizoen '+c.start:'S'+c.start+' – S'+c.until)+'</small><strong>'+esc(t.name)+'</strong><span>'+when(w,c.start,c.startDay34??(c.start===w.year&&!c.signed34&&details?w.day:0))+' – '+when(w,c.until,c.until===w.year?end16(w):172)+'</span></div></div>'+
  '<div class="ctMoney"><div><small>Vast per seizoen</small><b>'+cash(c.pay)+'</b></div><div><small>Tekengeld bij start</small><b>'+cash(c.sign)+'</b></div></div>'+
  (w.private21?.next===c?switchCost49(w,t,c,modWorldCoachFinance.handover49(w,t,c).buy):'')+
  row('Opdracht',goal||(c.target==='stap hoger'?'Een stap boven het bestuursplan':'Primair bestuursdoel per seizoen'))+row('Wat jij mag beslissen',roles[c.freedom])+
  row('Ontslag',c.fullExit?'Resterend vast loon':cash(c.exit))+row('Afkoop bij later vertrek',cash(c.buy))+
  (c.policy==='kas bewaken'?note(q.cashPledge45):'')+
  (c.plan==='jeugd'&&(c.start>w.year||details)?note(youthClause49):youth?note(q.youthPledge49(w,youth).terms+'.'):'')+
  agreements(t,c)+'</div>'
}
function agreements(t,c){
 const option=35-Math.round(t.board20.patience*6);
 return '<details><summary>Premies en afspraken</summary>'+
  bonusKeys.filter(k=>c[k]>0).map(k=>row(labels[k],cash(c[k]))).join('')+
  note('De club betaalt de verdiende premies samen bij de jaarafsluiting. Je moet dan nog in dienst zijn. Stap je later in, dan tellen alleen prestaties in competities waarin je de ploeg hebt geleid. Handhaving geldt bij behoud van dezelfde divisie (1–4). Voor de beker telt winst van de nationale beker. Voor Europa telt het definitieve ticket. Het primaire doel staat in de bestuurskamer.')+
  row('Loon bij promotie','+'+(c.raise34||0)+'%')+row('Loon bij degradatie','−'+(c.cut34||0)+'%')+
  note('Loonaanpassingen gelden vanaf volgend seizoen bij een doorlopend contract. Bij zelf opstappen ontvang je geen ontslagvergoeding.')+
  row('Verlenging',c.extend?'Eén keer een jaar':'Geen optie')+
  (c.extend?note('Als je blijft, licht de club de optie bij minimaal '+option+'/100 vertrouwen met dit bestuur. De grens hangt af van het geduld van het bestuur bij afloop.'):'')+
  Object.keys(q.questions21).map(k=>row(labels[k],valueOf(c,k))).join('')+'</details>'
}
const duration=n=>n+(n===1?' seizoen':' seizoenen');
const questions={freedom:'Hoeveel zeggenschap wil je?',policy:'Hoe ga je met ons geld om?',style:'Hoe wil je spelen?',plan:'Op wie bouw je de ploeg?',horizon:'Wanneer verwacht je resultaat?',target:'Welke ambitie spreek je uit?'};
const answers={evenwicht:'In evenwicht houden','kas bewaken':'De kas bewaken',investeren:'Investeren',
 flexibel:'Flexibel spelen',aanvallen:'Aanvallend spelen',controle:'Controle houden',balans:'Een mix van spelers',jeugd:'De jeugd',
 'ervaren kern':'De ervaren kern','gerichte aankoop':'Gerichte versterking',ontwikkeling:'Eerst ontwikkelen','direct resultaat':'Direct resultaat',
 'volgens plan':'Het bestuursdoel','stap hoger':'Een stap hoger'};
const policyKeys=Object.keys(questions);
const termsKeys=Object.keys(labels);
const detail=(title,body)=>'<details><summary>'+esc(title)+'</summary>'+body+'</details>';
function valueOf(c,k){
 const v=c[k];
 if(k==='exit'&&c.fullExit)return 'Restloon';
 if(v==null)return '—';
 if(k==='years')return duration(v);
 if(k==='start')return 'Seizoen '+v;
 if(Object.hasOwn(q.questions21,k)&&Object.hasOwn(answers,v))return answers[v];
 if(k==='raise34'||k==='cut34')return (k==='raise34'?'+':'−')+v+'%';
 return format(k,v)
}
// Compare the terms exchanged by the two parties. The board's internal
// score, its financial ceiling and the other candidates stay private.
function comparison(a,b,left,right,keys=termsKeys){
 const changed=keys.filter(k=>valueOf(a,k)!==valueOf(b,k));
 if(!changed.length)return '';
 return '<div class="coachPairs"><div><strong>'+esc(left)+'</strong><strong>'+esc(right)+'</strong></div>'+
  changed.map(k=>'<div><small>'+esc(labels[k])+'</small><span>'+esc(valueOf(a,k))+'</span><b>'+esc(valueOf(b,k))+'</b></div>').join('')+'</div>'
}
function speech(t,l,year,archived=false){
 const mine=l.by==='Jij',who=mine?'Jij':l.chair||'Bestuur';
 return '<div class="ctSpeech coachVoice'+(mine?' ctMine':'')+'"><small>'+esc(who)+'<time>'+dateLabel({year},l.day)+'</time></small><p>'+esc(l.text)+'</p></div>'
}
function thread(t,r,archived=false){
 const lines=r.lines||[];
 if(!lines.length)return note(r.message||r.why||r.state);
 const render=l=>speech(t,l,r.year,archived);
 if(archived)return lines.map(render).join('');
 // A first proposal may receive both a reason and a fresh invitation.
 const showPair=lines.at(-2)?.by==='Jij'||r.state==='Onderhandeling'&&r.sent;
 const cut=Math.max(0,lines.length-(showPair?2:1));
 return lines.slice(cut).map(render).join('')+
  (cut?detail('Eerdere berichten ('+cut+')',lines.slice(0,cut).map(render).join('')):'')
}
function application(r){
 if(!r.vision21)return '';
 const result=r.review49;
 const explain=key=>{
  if(key==='target')return 'Het sportieve doel bespreek je tijdens de contractonderhandeling.';
  const verdict=result[key];
  if(!verdict)return 'Dit geeft bij de selectie geen voordeel of nadeel.';
  const broad=r.vision21.freedom===2;
  const response={
   policy:['Het bestuur houdt liever een andere balans tussen sparen en uitgeven.','Je uitgavenplan sluit aan bij de financiële koers.'],
   style:['Dit wijkt verder af van de clubstijl dan je gebruikelijke aanpak.','Dit ligt dichter bij de clubstijl dan je gebruikelijke aanpak.'],
   freedom:[broad?'De directie beslist graag mee.':'De directie wil je meer ruimte geven.',broad?'De directie geeft je graag die ruimte.':'De directie beslist graag mee.'],
   plan:['Het bestuur legt de nadruk op een andere selectieopbouw.','Zo wil de club haar selectie opbouwen.'],
   horizon:['De directie geeft groei meer tijd.','De directie wil snel resultaat zien.']
  };
  return response[key][Number(verdict>0)]
 };
 const rows=policyKeys.map(k=>{
  const answer=row(labels[k],valueOf(r.vision21,k));
  if(!result)return answer;
  const grade=result[k]>0?'Overtuigt':result[k]<0?'Botst':'Neutraal';
  return answer+note(grade+' · '+explain(k))
 }).join('');
 const title=result?'Reactie op mijn sollicitatie':'Mijn sollicitatie';
 return detail(title,rows+(result?note('Dit was de beoordeling op het moment van je sollicitatie. Ervaring, andere kandidaten en betaalbaarheid tellen ook mee.'):''));
}
function extra49(info,years){
 const extra=years-info.held;
 return !extra?'Zelfde einddatum':extra>0?duration(extra)+' erbij':'Kortere looptijd';
}
function dates49(w,info,c,form=false){
 const end=y=>when(w,y,y===w.year?end16(w):172);
 const until=c.start+c.years-1,start=when(w,c.start,c.start===w.year?w.day:0);
 const pay=c.sign?'Nieuw loon vanaf '+start+'. Tekengeld eenmalig bij aanvang.':
  'Nieuw loon vanaf '+start+'.'+(until===info.until?' Zonder extra seizoen is er geen tekengeld.':'');
 return row('Nu t/m',end(info.until))+
  (form?row('Voorstel t/m',end(until)):row('Verlenging',extra49(info,c.years)))+
  note(pay)
}
function deal(w,r){
 const c=r.terms,t=w.teams[r.id],current=w.private21.contract;
 const draft=r.state==='Onderhandeling'||r.state==='Pauze'&&r.resume==='Onderhandeling';
 const from=c.start===w.year?w.day:0;
 const start=when(w,c.start,from),end=when(w,c.until,c.until===w.year?end16(w):172);
 const goal=c.start===w.year?modWorldBoard.currentGoal45(w,t)?.label:null;
 const pay=c.pay,extra=[['Tekengeld',c.sign],...bonusKeys.filter(k=>c[k]>0).map(k=>[labels[k],c[k]])];
 const sent=draft?null:r.sent;
 const changed=sent&&comparison(sent,c,'Mijn vraag','Bestuur');
 const previous=!draft&&r.previous&&comparison(r.previous,c,'Eerder','Nu');
 const compare=current&&comparison(current,c,'Nu in dienst','Voorstel',termsKeys.filter(k=>current[k]!=null));
 const same=sent&&termsKeys.filter(k=>valueOf(sent,k)===valueOf(c,k));
 const total=modWorldCoachFinance.remaining(w,c);
 const heading=draft?'Uitgangspunt':r.state==='Akkoord'?'Voorlopig akkoord':'Voorstel van het bestuur';
 const period=c.start>w.year?'Vanaf volgend seizoen':from?'Start op '+start:heading;
 const money='<div class="coachOffer"><div class="coachLead">'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(period)+'</small></span></div>'+
  '<div class="coachRate"><div><strong>'+duration(c.years)+'</strong><small>t/m '+end+'</small></div><div><strong>'+cash(pay)+'</strong><small>per seizoen</small></div></div>'+
  '<div class="coachExtras">'+extra.map(([key,v])=>'<span><small>'+esc(key)+'</small><b>'+cash(v)+'</b></span>').join('')+'</div></div>';
 const extension=T.extension49(w,t),check=T.checkStart49(w,t,c);
 const detailBody=row('In dienst',start+' – '+end)+row('Volledig loonjaar',modUiLicensing.weeklySchedule49(pay))+
  row('Vast loon over de looptijd',cash(total))+note('Bij dit salaris zolang je in dienst blijft, zonder jaaroptie of premies. Een seizoen telt 52 loonweken.'+(from?' Dit seizoen telt vanaf je aanstelling.':''))+
  row('Opdracht',c.target==='stap hoger'?'Een stap boven het bestuursplan':goal||'Primair bestuursdoel per seizoen')+
  row('Wat jij mag beslissen',roles[c.freedom])+row('Bij ontslag',c.fullExit?'Resterend vast loon':cash(c.exit))+row('Afkoop bij later vertrek',cash(c.buy))+agreements(t,c);
 return (changed?'<h3>Dit wil de club anders</h3>'+changed:sent?note('De club neemt je voorstel over.'):'')+money+
  (extension?dates49(w,extension,c):'')+
  (c.policy==='kas bewaken'?note(q.cashPledge45):'')+
  (c.plan==='jeugd'?note(youthClause49):'')+
  switchCost49(w,t,c,check.buy)+
  (check.issue&&!draft?note(check.issue):'')+
  detail('Alle voorwaarden',detailBody)+
  (same?.length?detail('Overeenstemming per onderdeel',same.map(k=>row(labels[k],valueOf(c,k))).join('')):'')+
  (previous?detail('Wijzigingen sinds de vorige ronde',previous):'')+
  (compare?detail('Vergelijk met mijn contract',compare):'')
}
function history(w,r){
 const t=w.teams[r.id],signed=r.state==='Getekend',c=r.terms;
 const name=t?.name||w.defunct22?.[r.id]?.name||r.id;
 const date=r.closed!=null?when(w,r.year,r.closed):'Seizoen '+r.year;
 // Only the stored transcript belongs to a past board. Do not invent a
 // speaker, endorsement or terms when an older year no longer has them.
 const details=c&&(signed||r.sent)?detail(signed?'Ondertekende afspraken':'Mijn laatste voorstel',
  termsKeys.map(k=>row(labels[k],valueOf(signed?c:r.sent,k))).join('')):'';
 return detail(name+' · '+r.state+' · '+date,thread(t,r,true)+application(r)+details)
}
function studyExit(w){
 const cost=modWorldEducation.leaving(w);
 return cost?note('Bij vrijwillig vertrek vandaag betaal je '+cash(cost)+' van de opleidingsbijdrage terug. Een eventueel restant gaat van je latere saldo af.'):'';
}
// A local illustration after a successful first signing. No handwriting
// is collected and no extra data enters the contract or its history.
function signed49(w,t,c){
 const mark=(role,name,path)=>'<div><small>'+role+'</small><svg aria-hidden="true" viewBox="0 0 145 48"><path d="'+path+'"/></svg><b>'+esc(name)+'</b></div>';
 const marks=mark('Hoofdtrainer',t.boss20.name,'M8 35 Q64 -12 47 16 C32 39 15 48 22 32 S77 9 56 24 Q43 37 62 26 T75 24 T88 23 Q91 30 134 14 M15 42 Q81 29 120 30')+
  mark('Voorzitter',t.board20.name,'M5 22 Q50 -1 36 15 T28 35 Q56 2 59 9 T40 29 Q65 21 68 27 T80 22 T86 26 Q112 14 109 22 T139 13 M12 38 Q85 28 116 36');
 modal('Contract ondertekend','<section class="coachSigned49"><div class="coachLead">'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+when(w,w.year,w.day)+'</small></span></div>'+
  row('Looptijd',duration(c.years))+row('Per seizoen',cash(c.pay))+
  '<div class="coachMarks49">'+marks+'</div>'+btn('close','Naar mijn club','primary')+'</section>');
}
function conversation(w,r){
 const t=w.teams[r.id],first=!!w.private21.first34;
 const closed=!T.active(w).includes(r);
 const doIt=(k,l,css)=>action(k,t.id,l,css);
 const status=r.state==='Onderhandeling'?'Concept':r.state;
 const deadline=first?'':closed?'Seizoen '+r.year:w.finished?'Vóór de seizoenswissel':
  T.waiting49(r)?'Reactie verwacht op '+dateLabel(w,r.due):'Reageer t/m '+dateLabel(w,r.until);
 const c=r.terms;
 const education=c&&!closed?modWorldEducation.clause(w,r):'';
 const stale=!!(education&&r.study49&&!modWorldEducation.proposal(w,r));
 const discuss=c&&!closed&&r.state!=='Pauze'&&(education||modWorldEducation.available(w).length);
 const study=discuss?btn('studyTalk49:'+esc(t.id),
  stale?'Opleidingsafspraak herstellen':education?'Opleidingsafspraak bekijken':'Opleiding bespreken',stale?'primary':''):'';
 const proposal=(key,title)=>doIt(key,title+'<small>'+duration(c.years)+' · '+cash(c.pay)+' per seizoen</small>','primary');
 const autograph=first&&!closed&&!stale&&['Akkoord','Aanbod'].includes(r.state)?
  '<label class="coachAutograph49"><input type="checkbox" id="showMarks49">Na tekenen de handtekeningen bekijken</label>':'';
 const actions=closed?'':r.state==='Pauze'?doIt('resume','Laten we verder praten','primary'):
  r.state==='Uitnodiging'?doIt('bargain','Graag, wat hebben jullie in gedachten?','primary'):
  r.state==='Interesse'?doIt('apply','Ik wil solliciteren','primary'):
  r.state==='In behandeling'?note('Reactie verwacht op '+dateLabel(w,r.due)+'.'):
  (stale?study:r.state==='Akkoord'||first&&r.state==='Aanbod'?proposal('sign',c.start>w.year?'Ik teken voor volgend seizoen':'Ja, ik teken')+autograph:
   ['Aanbod','Tegenvoorstel'].includes(r.state)?proposal('accept','Ik ga voorlopig akkoord'):'')+
   doIt('edit',r.state==='Onderhandeling'?'Ik wil een voorstel doen':'Ik wil iets aanpassen',r.state==='Onderhandeling'&&!stale?'primary':'');
 return '<div class="ct34 coachDialogue"'+palette346(t)+'>'+(first&&status==='Aanbod'?'':'<div class="ctStatus"><strong>'+esc(status)+'</strong><span>'+esc(deadline)+'</span></div>')+
  thread(t,r,closed)+application(r)+(c&&!closed?deal(w,r):'')+(education?note(education):'')+
  (!closed&&c?.start===w.year&&r.id!==w.club?studyExit(w):'')+
  (closed?'':'<div class="ctButtons">'+actions+(stale?'':study)+
   (first?doIt('decline','Nee, ik blijf beschikbaar'):
     (!w.finished&&!r.asked?doIt('time','Mag ik meer bedenktijd?'):'')+
     (c&&r.state!=='Pauze'?doIt('pause','Ik pauzeer dit gesprek<small>De termijn loopt door</small>'):'')+
     doIt(c?'decline':'stop',c?'Ik wijs dit voorstel af':'Ik stop dit gesprek'))+'</div>'+
   (c?note('Pas als je tekent, liggen de afspraken vast en sluiten je andere gesprekken.'):''))
   +'</div>'
}
// The contract ledger stores whole thousands. Parse euro input once per
// read, without rounding invalid values or treating grouping as decimals.
function readMoney49(field){
 const amount=modUiShared.readAmount42(field.value,1000);
 const error=!Number.isFinite(amount)?'Gebruik stappen van € 1.000.':
  amount>1000000?'Maximaal € 1.000.000.000.':field.id==='ct-pay'&&!amount?'Minimaal € 1.000 per seizoen.':'';
 field.setCustomValidity(error);
 return amount;
}
function form(w,t,r){
 const app=!r||r.state==='Interesse',first=!!w.private21.first34;
 const c=app?{freedom:1,policy:'evenwicht',style:'flexibel',plan:'balans',horizon:'ontwikkeling',target:'volgens plan'}:r.terms;
 const pick=(k,rows,val=c[k],label=labels[k])=>'<label>'+esc(label)+'<select id="ct-'+k+'">'+options(rows.map(([i,l])=>[String(i),l]),String(val))+'</select></label>';
 const number=k=>{
  if(moneyKeys.includes(k)){
   return '<label>'+esc(labels[k])+' (€)<span class="coachInput coachEuros49">'+
    '<input id="ct-'+k+'" type="text" inputmode="numeric" autocomplete="off" required value="'+Math.round((c[k]||0)*1000)+'" aria-describedby="ct-amounts49">'+
    '<output for="ct-'+k+'"></output></span></label>';
  }
  return '<label>'+esc(labels[k])+'<span class="coachInput"><input id="ct-'+k+'" type="number" step="1" inputmode="numeric" min="0" max="30" value="'+(c[k]||0)+'" required>'+
   '<output for="ct-'+k+'"></output></span></label>'
 };
 const bool=k=>pick(k,[[0,'Nee'],[1,'Ja']],Number(!!c[k]));
 const grid=html=>'<div class="hcFields21">'+html+'</div>';
 const now=r?.now&&!w.finished&&!first;
 const extension=!app&&T.extension49(w,t);
 // Keep a valid earlier offer visible in an imported conversation.
 const periods=extension&&extension.periods.slice();
 if(extension&&c.years>periods.at(-1)&&c.years<=4)periods.push(c.years);
 const period=extension?pick('years',periods.map(n=>[n,extra49(extension,n)]),c.years,'Verlenging'):
  pick('years',[1,2,3,4].map(n=>[n,duration(n)]));
 const policy=grid(pick('freedom',roles.map((x,i)=>[i,x]),c.freedom,questions.freedom)+
  Object.entries(q.questions21).map(([k,a])=>pick(k,a.map(v=>[v,answers[v]||v]),c[k],questions[k])).join(''))+
  '<div class="coachPledge">'+note(q.cashPledge45)+'</div><div class="coachYouth49">'+note(youthClause49)+'</div>';
 const cv=app?modWorldEducation.diplomas(w,'me').map(k=>modWorldEducation.courses[k].name):[];
 const degree=!app&&!first?modWorldJobs.diploma49(w,t,hall32.me(w)):null;
 const education=!app?modWorldEducation.clause(w,r):'';
 const argumentsShort={results:'Mijn resultaten',budget:'Beschikbare middelen',role:'Verantwoordelijkheid',proof:'Ander aanbod tonen',last:'Mijn uiterste bod'};
 const html='<div class="ct34 coachDraft"'+palette346(t)+'>'+(app?'<div class="coachOpening49">'+crest(t)+'<span><b>Sollicitatie · hoofdtrainer</b><small>'+esc(t.country)+' · '+(t.division===4?'Wachtkamer':'Divisie '+(1+t.division))+'</small></span></div>':'')+
  '<div class="coachLead">'+(app?'':crest(t))+'<span><b>'+esc(t.board20.name)+' · voorzitter</b><small>'+esc(q.vision20(t.board20))+'</small></span></div>'+
  (app?'<h3>Hoe wil jij hier werken?</h3>'+note('Je legt je plan voor. De club licht haar keuze toe. Geen enkel diploma is verplicht. Een passend diploma helpt vooral als je nog weinig ervaring hebt.')+
   (cv.length?row(cv.length===1?'Diploma op je cv':'Diploma’s op je cv',cv.join(' · ')):'')+policy:
   '<div class="coachOrigin"><small>Op tafel · '+duration(c.years)+'</small><b>'+cash(c.pay)+' per seizoen</b></div>'+
   '<h3>Mijn voorstel</h3><p class="ctNote" id="ct-amounts49">Kies bedragen in stappen van € 1.000.</p>'+grid((now?pick('start',[[w.year,'Direct'],[w.year+1,'Volgend seizoen']]):'')+period+number('pay')+number('sign')+bool('extend'))+
   '<div id="coachDates49" aria-live="polite"></div>'+
   detail('Premies en salarisaanpassing',grid([...bonusKeys,'raise34','cut34'].map(number).join('')))+
   detail('Ontslag en overstap',grid(bool('fullExit')+number('exit')+number('buy'))+note('Bij restloon vervalt de vaste ontslagvergoeding. De afkoop bij overstap is voor de nieuwe club.'))+
   detail('Bevoegdheden en clubbeleid',policy)+
   (education?note('Op tafel · '+education):'')+
   (degree?note(degree.weight?'Je diploma '+degree.name+' telt al mee bij de afweging over loon en mandaat. Je kunt daarnaast een ander argument gebruiken.':
    'Je diploma '+degree.name+' heeft hier geen invloed op loon of mandaat.'):'')+
   grid(pick('argument',Object.entries(T.arguments34).map(([k,v])=>[k,argumentsShort[k]||v]),'none','Je argument'))+
   note('Met ‘Ik toon een ander aanbod’ deel je een concreet voorstel. ‘Ik heb andere opties’ en ‘Dit is mijn uiterste bod’ zijn uitspraken op eigen gezag.')+
   '<div class="coachReview"></div>')+
   '<div class="ctButtons">'+action(app?'send':'propose',t.id,app?'Ik verstuur mijn sollicitatie':'Dit stel ik voor','primary')+'</div></div>';
 modal(t.name,html);
 const choice=$('#ct-policy'),plan=$('#ct-plan'),showRule=()=>{
  $('.coachDraft .coachPledge').hidden=choice.value!=='kas bewaken';
  $('.coachDraft .coachYouth49').hidden=plan.value!=='jeugd';
 };
 choice.addEventListener('change',showRule);plan.addEventListener('change',showRule);showRule();
 if(app)return;
 const box=$('#sheet .coachDraft'),review=box.querySelector('.coachReview');
 // On touch, the salary field can fire change between pressing the
 // summary and the click. Keep the actual target in the document.
 const offerLabel=document.createElement('small');
 box.querySelector('button.primary').append(offerLabel);
 // The form is local until the user actually proposes. Use the same
 // units, input validity rules and full-euro formatter as the contract.
 function suspend(field,blocked){
  if(field.disabled===blocked)return;
  if(blocked){field.dataset.draft=field.value;field.value='0'}
  else field.value=field.dataset.draft;
  field.disabled=blocked;
 }
 function preview(){
  const proposal={...c};
  const fee=box.querySelector('#ct-sign');
  const start=extension?w.year+1:Number(box.querySelector('#ct-start')?.value??c.start);
  const end=start+Number(box.querySelector('#ct-years').value)-1;
  const blocked=T.signReason49(w,t,end);
  suspend(fee,!!blocked);
  suspend(box.querySelector('#ct-exit'),box.querySelector('#ct-fullExit').value==='1');
  proposal.start=start;
  let valid=true;
  for(const field of box.querySelectorAll('input,select')){
   const k=field.id.slice(3);
   if(k==='argument')continue;
   if(moneyKeys.includes(k)){
    const amount=readMoney49(field);
    valid&&=field.validity.valid;
    field.nextElementSibling.textContent=field.validity.valid?cash(amount):field.validationMessage;
    proposal[k]=amount;
    continue;
   }
   if(field.type==='number'){
    valid&&=field.validity.valid;
    field.nextElementSibling.textContent=field.validity.valid?valueOf({[k]:field.valueAsNumber},k):'Controleer';
   }
   proposal[k]=k==='extend'||k==='fullExit'?field.value==='1':Object.hasOwn(q.questions21,k)?field.value:Number(field.value);
  }
  const timing=box.querySelector('#coachDates49');
  timing.innerHTML=extension?dates49(w,extension,proposal,true):note(blocked||'Het vaste loon geldt per seizoen. Tekengeld is eenmalig bij aanvang.');
  if(extension&&blocked&&end>extension.until)timing.innerHTML+=note(blocked);
  if(proposal.fullExit)box.querySelector('output[for=ct-exit]').textContent='Vervalt';
  const changes=comparison(c,proposal,'Op tafel','Mijn voorstel');
  const argument=$('#ct-argument').value;
  review.innerHTML=(valid?changes?'<h3>Mijn wijzigingen</h3>'+changes:note('Je neemt alle voorwaarden over.'):note('Controleer de gemarkeerde bedragen of percentages.'))+
   (argument==='none'?'':'<div class="ctSpeech coachVoice ctMine"><small>Jij</small><p>'+esc(T.arguments34[argument])+'</p></div>');
  const label=valid?(extension?extra49(extension,proposal.years):duration(proposal.years))+' · '+cash(proposal.pay)+' per seizoen':'';
  offerLabel.hidden=!valid;
  if(offerLabel.textContent!==label)offerLabel.textContent=label;
 }
 box.addEventListener('input',preview);box.addEventListener('change',preview);preview()
}
function compact(w,r){
 const t=w.teams[r.id];
 const due=w.finished?'Seizoensslot':T.waiting49(r)?'Antwoord '+dateLabel(w,r.due):'t/m '+dateLabel(w,r.until);
 return '<button class="ctCompact"'+palette346(t)+' data-act="ct34:open:'+esc(t.id)+'">'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(r.state)+' · '+due+'</small></span><strong>'+(r.terms?cash(r.terms.pay):'Bekijk')+' ›</strong></button>'
}
function list(w,page,frame=panel){
 const offers=page==='Aanbod';
 const live=T.active(w),all=w.applications||[],records=all.filter(x=>!live.includes(x));
 if(page==='Aanbod'||page==='Gesprekken'||page==='Sollicitaties'){
  const selection=page==='Aanbod'?T.offers(w):live;
  const waiting=selection.filter(T.waiting49);
  const decisions=selection.filter(r=>!waiting.includes(r));
  const group=(title,list)=>list.length?'<h3>'+title+'</h3>'+list.map(r=>compact(w,r)).join(''):'';
  return frame(offers?'Aanbiedingen':'Lopende gesprekken',(w.private21.next?'<h3>Ondertekend</h3>'+summary(w,w.private21.next):'')+
   (selection.length?group('Jij bent aan zet',decisions)+group('Wachten op antwoord',waiting):'<div class="replyState346"><strong>'+(offers?'Geen aanbod om te beoordelen':'Geen lopende gesprekken')+'</strong>'+
    note(offers?'Zodra een club een contract voorlegt, kun je hier de voorwaarden bekijken.':'Bij de vacatures kun je solliciteren of eerst je interesse tonen.')+'</div>')+
   '<div class="ctButtons">'+btn('go15:Trainer:Vacatures','Bekijk vacatures','primary')+'</div>','ct34',offers?12:3)+
   (records.length?panel('Afgeronde gesprekken',records.map(r=>history(w,r)).join('')):'')
 }
 const a=w.private21,watch=w.hall32.watch.filter(x=>x.id==='me'&&!T.current(w,x.c)&&x.stage<=2);
 const rows=modWorldJobs.openings15(w).filter(x=>!T.current(w,x.t.id));
 const vacancy=({t,place,reason,now})=>{
  const wait=a.refusals[t.id],cool=wait?.year===w.year&&wait.until>=w.day;
  const fired=cool&&w.jobHistory?.some(x=>x.from===t.id&&x.year===w.year&&x.reason==='Ontslag');
  return '<details class="coachVacancy49"'+palette346(t)+'><summary>'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(t.country)+' · '+(cool?'Gesloten voor jou':now?'Direct':'Volgend seizoen')+'</small></span></summary>'+
   note((t.division===4?'Wachtkamer':'Divisie '+(1+t.division))+(w.globe20.clubs[t.id]?.w+w.globe20.clubs[t.id]?.d+w.globe20.clubs[t.id]?.l>0&&place?' · plek '+place:'')+' · '+reason+'. '+q.vision20(t.board20))+
   btn('clubview:'+t.id,'Club bekijken','viewEmployer346')+
   (cool?note((fired?'Na je ontslag kun je hier pas volgend seizoen weer aan de slag. ':'')+'Opnieuw contact na '+dateLabel(w,wait.until)+'.'):'<div class="ctButtons">'+action('apply',t.id,'Solliciteren','primary')+action('interest',t.id,'Interesse tonen')+'</div>')+'</details>'
 };
 return frame('Beschikbaarheid',note(a.available34?w.unemployed20?'Je staat openbaar beschikbaar als hoofdtrainer.':'Je staat open voor werk. Je huidige bestuur kan deze openbare keuze zien.':'Je sollicitaties blijven vertrouwelijk. Je kunt je beschikbaarheid ook openbaar maken.')+
  (!a.next?action('available',w.club,a.available34?'Beschikbaarheid intrekken':'Openbaar beschikbaar stellen'):'')+
  watch.map(x=>row(w.teams[x.c].name,x.stage===1?'Volgt je':'Informele interesse')).join(''),'ct34')+
  (live.length?panel('Lopende gesprekken',live.map(r=>compact(w,r)).join('')):'')+
  panel('Vacatures en verkenningen',a.next?note('Je hebt al een contract voor volgend seizoen.'):rows.length?
   note('Andere kandidaten en de zittende trainer kunnen in beeld blijven. Tenzij anders vermeld begint de functie volgend seizoen.')+rows.map(vacancy).join(''):
   !w.unemployed20&&w.owner21?.active===w.club?
    note('Je bent eigenaar en trainer van dezelfde club. Stel eerst een andere hoofdtrainer aan voordat je elders solliciteert.')+
    btn('go15:Eigendom:Staf','Bekijk de trainersmarkt','viewEmployer346'):
   note('Er zijn nu geen andere vacatures voor jou. Bekijk de markt later opnieuw.'))
}
async function act(w,k,id,save,go,reset){
 if(k==='review'){
  const [club,year,day]=id.split('/');
  const r=T.response49(w,club,+year,+day);
  if(!r){toast('Dit gesprek staat niet meer in het archief.');return true}
  modal(w.teams[club]?.name||w.defunct22?.[club]?.name||'Sollicitatie','<div class="ct34 coachDialogue">'+history(w,r)+'</div>');
  const pane=$('#sheet .coachDialogue details');if(pane)pane.open=true;
  return true
 }
 const a=w.private21,t=w.teams[id],d=$('#sheet');
 if(!t)return true;
 let r=T.current(w,id),msg='';
 if(k==='open'&&r){modal(t.name,conversation(w,r));return true}
 if(k==='apply'||k==='edit'&&r){form(w,t,r);return true}
 if(k==='resign'){
  modal('Direct opstappen',studyExit(w)+note('Je krijgt alleen het nog verschuldigde loon. Openstaande bedragen en beleggingen blijven van jou. Overige seizoenspremies vervallen. Een interim-trainer neemt de ploeg over.')+
   '<div class="ctButtons">'+action('leave',id,'Nu opstappen','danger')+btn('close','Blijven')+'</div>');return true
 }
 if(k==='available'){
  a.available34=!a.available34;
  if(a.available34&&!w.unemployed20&&a.published34!==w.year){
   a.published34=w.year;
   const loyalty=Math.round(1+t.board20.tradition*3);
   a.trust[t.id]=Math.max(-12,(a.trust[t.id]||0)-loyalty);
   hall32.link(w,'me','b',t.id+'|'+t.board20.name,-1,'Openbaar beschikbaar voor ander werk',false,-loyalty);
   q.roomMsg21(w,'future','Je hebt je beschikbaarheid bekendgemaakt. We willen weten of we op je kunnen blijven rekenen.','Besproken')
  }
 }else if(k==='invite'){
  r=T.invite(w,t);
  if(!r){toast('Het bestuur wil nu niet verder praten.');return true}
 }else if(k==='interest'||k==='send'||k==='propose'){
  const value=key=>$('#ct-'+key)?.value;
  let c;
  if(k!=='interest'){
   c=k==='send'?{}:{...r.terms};
   for(const key of Object.keys(q.questions21))c[key]=value(key);
   c.freedom=+value('freedom');
  }
  if(k==='propose'){
   for(const key of moneyKeys)c[key]=readMoney49($('#ct-'+key));
   for(const el of d.querySelectorAll('.coachDraft input'))if(!el.validity.valid){
    const detail=el.closest('details');if(detail)detail.open=true;
    el.reportValidity();return true
   }
   for(const key of ['raise34','cut34','years'])c[key]=+value(key);
   for(const key of ['extend','fullExit'])c[key]=value(key)==='1';
   c.start=T.extension49(w,t)?w.year+1:+(value('start')||c.start);
   msg=T.propose(w,r,c,value('argument'))
  }else{
   if(r?.state==='Interesse'){r.state='In behandeling';r.vision21=c}
   else if(!T.apply(w,id,c,k==='interest'))msg='Deze procedure is niet meer open.';
   r=w.applications?.find(x=>x.id===id)
  }
 }else if(k==='bargain'){T.bargain(w,r)}
 else if(k==='sign'){
  const marks=a.first34===t.id&&$('#showMarks49')?.checked;
  msg=T.sign(w,r);
  if(!msg){
   await save(w);d.close();await reset(w);
   if(marks)signed49(w,t,a.contract);
   else toast(a.next?'Voorcontract ondertekend':'Contract ondertekend');
   return true
  }
 }else if(k==='leave'){
  if(T.leave(w)){await save(w);d.close();await reset(w);return true}
  msg='Op dit moment kun je niet opstappen.'
 }else if(!T.respond(w,r,k))msg='Deze reactie is niet meer mogelijk.';
 if(msg){toast(msg);return true}
 await save(w);d.close();
 if(a.first34){await reset(w);return true}
 if(k==='decline'||k==='stop'){await reset(w);return true}
 go('Trainer',k==='available'?'Vacatures':'Gesprekken',false,false,k==='invite');
 if(r&&k!=='available')modal(t.name,conversation(w,r));
 return true
}
return {summary,conversation,list,act,compact}
})();
