// ui/coach-talk.js
const modUiCoachTalk=(()=>{
const {btn,esc,crest,modal,$,options,toast}=modUiShared;
const {dateLabel}=modWorldCareer;
const {cash}=modUiShared;
const T=modWorldCoachTalk,q=modWorldDeals;
const labels={pay:'Jaarsalaris',sign:'Tekengeld',bonus:'Primair doel',title:'Competitietitel',promote:'Promotie',stay34:'Handhaving',cup34:'Bekerwinst',europe:'Europees ticket',buy:'Afkoop andere club',exit:'Ontslagvergoeding',raise34:'Promotie (%)',cut34:'Degradatie (%)',fullExit:'Restloon bij ontslag',extend:'Jaaroptie voor de club',years:'Looptijd',freedom:'Mandaat',style:'Speelwijze',plan:'Selectie',horizon:'Tijdpad',policy:'Financieel beleid',target:'Sportief doel',start:'Startseizoen'};
const roles=['Bestuur beslist mee','Gedeeld mandaat','Ruim mandaat'];
const bonusKeys=['bonus','title','promote','stay34','cup34','europe'];
const moneyKeys=['pay','sign','buy','exit',...bonusKeys];
const action=(k,id,label,cls='')=>btn('ct34:'+k+':'+esc(id),label,cls);
const note=s=>'<p class="ctNote">'+esc(s)+'</p>';
const row=(k,v)=>'<div class="ctRow"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
const panel=(title,body)=>'<section class="panel ct34"><h2>'+esc(title)+'</h2>'+body+'</section>';
const format=(k,v)=>moneyKeys.includes(k)?cash(v):k==='freedom'?roles[v]:typeof v==='boolean'?v?'Ja':'Nee':v;
function when(w,y,day){
 return new Date(epoch16(y===w.year?w:{year:y})+86400000*day).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
function summary(w,c,details=false){
 if(!c)return note('Je hebt geen lopend clubcontract.');
 const t=w.teams[c.club],goal=c.start<=w.year&&c.until>=w.year?
  modWorldBoard.currentGoal45(w,t)?.label:null;
 return '<div class="ct34"><div class="ctHeading">'+crest(t)+'<div><small>HOOFDTRAINER  ·  S'+c.start+' – S'+c.until+'</small><strong>'+esc(t.name)+'</strong><span>'+when(w,c.start,c.startDay34??(c.start===w.year&&!c.signed34&&details?w.day:0))+' – '+when(w,c.until,c.until===w.year?end16(w):172)+'</span></div></div>'+
  '<div class="ctMoney"><div><small>Vast per seizoen</small><b>'+cash(c.pay)+'</b></div><div><small>Tekengeld</small><b>'+cash(c.sign)+'</b></div></div>'+
  row('Opdracht',goal||(c.target==='stap hoger'?'Een stap boven het bestuursplan':'Primair bestuursdoel per seizoen'))+row('Wat jij mag beslissen',roles[c.freedom])+
  row('Ontslag',c.fullExit?'Resterend vast loon':cash(c.exit))+row('Afkoop door nieuwe club',cash(c.buy))+
  (c.policy==='kas bewaken'?note(q.cashPledge45):'')+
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
const weekly=pay=>cash(q.accrual10(pay,1/52));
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
 const mine=l.by==='Jij',who=mine?'Jij':archived?'Bestuur':t.board20.name;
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
 return r.vision21?detail('Mijn sollicitatie',policyKeys.map(k=>row(labels[k],valueOf(r.vision21,k))).join('')):''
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
 const detailBody=row('In dienst',start+' – '+end)+row('Gemiddeld per loonweek',weekly(pay))+
  row('Vast loon over de looptijd',cash(total))+note('Bij dit salaris zolang je in dienst blijft, zonder jaaroptie of premies. Een seizoen telt 52 loonweken.'+(from?' Dit seizoen telt vanaf je aanstelling.':''))+
  row('Opdracht',c.target==='stap hoger'?'Een stap boven het bestuursplan':goal||'Primair bestuursdoel per seizoen')+
  row('Wat jij mag beslissen',roles[c.freedom])+row('Bij ontslag',c.fullExit?'Resterend vast loon':cash(c.exit))+row('Afkoop door nieuwe club',cash(c.buy))+agreements(t,c);
 return (changed?'<h3>Dit wil de club anders</h3>'+changed:sent?note('De club neemt je voorstel over.'):'')+money+
  (c.policy==='kas bewaken'?note(q.cashPledge45):'')+
  (r.buyout?row('Vergoeding aan je huidige club',cash(r.buyout)):'')+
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
function conversation(w,r){
 const t=w.teams[r.id],first=!!w.private21.first34;
 const closed=!T.active(w).includes(r);
 const doIt=(k,l,css)=>action(k,t.id,l,css);
 const status=r.state==='Onderhandeling'?'Concept':r.state;
 const deadline=first?'Eerste contract':closed?'Seizoen '+r.year:w.finished?'Vóór de seizoenswissel':'t/m '+dateLabel(w,r.until);
 const c=r.terms;
 const proposal=(key,title)=>doIt(key,title+'<small>'+duration(c.years)+' · '+cash(c.pay)+' per seizoen</small>','primary');
 const actions=closed?'':r.state==='Pauze'?doIt('resume','Laten we verder praten','primary'):
  r.state==='Uitnodiging'?doIt('bargain','Graag, wat hebben jullie in gedachten?','primary'):
  r.state==='Interesse'?doIt('apply','Ik wil solliciteren','primary'):
  r.state==='In behandeling'?note('Reactie verwacht op '+dateLabel(w,r.due)+'.'):
  (r.state==='Akkoord'||first&&r.state==='Aanbod'?proposal('sign',c.start>w.year?'Ik teken voor volgend seizoen':'Ja, ik teken'):
   ['Aanbod','Tegenvoorstel'].includes(r.state)?proposal('accept','Ik ga voorlopig akkoord'):'')+
   doIt('edit',r.state==='Onderhandeling'?'Ik wil een voorstel doen':'Ik wil iets aanpassen',r.state==='Onderhandeling'?'primary':'');
 return '<div class="ct34 coachDialogue"><div class="ctStatus"><strong>'+esc(status)+'</strong><span>'+esc(deadline)+'</span></div>'+
  thread(t,r,closed)+application(r)+(c&&!closed?deal(w,r):'')+
  (closed?'':'<div class="ctButtons">'+actions+
   (first?doIt('decline','Nee, ik blijf beschikbaar'):
     (!w.finished&&!r.asked?doIt('time','Mag ik meer bedenktijd?'):'')+
     (c&&r.state!=='Pauze'?doIt('pause','Ik pauzeer dit gesprek<small>De termijn loopt door</small>'):'')+
     doIt(c?'decline':'stop',c?'Ik wijs dit voorstel af':'Ik stop dit gesprek'))+'</div>'+
   (c?note('Pas als je tekent, liggen de afspraken vast en sluiten je andere gesprekken.'):''))
   +'</div>'
}
function form(w,t,r){
 const app=!r||r.state==='Interesse',first=!!w.private21.first34;
 const c=r?.terms||q.draftCoach21(w,t,w.year+1,q.applicant10(w));
 const pick=(k,rows,val=c[k],label=labels[k])=>'<label>'+esc(label)+'<select id="ct-'+k+'">'+options(rows.map(([i,l])=>[String(i),l]),String(val))+'</select></label>';
 const number=k=>{
  const money=moneyKeys.includes(k);
  return '<label>'+esc(labels[k])+(money?' · × € 1.000':'')+'<span class="coachInput"><input id="ct-'+k+'" type="number" step="1" inputmode="numeric" min="'+Number(k==='pay')+'" max="'+(money?1000000:30)+'" value="'+(c[k]||0)+'" required>'+
   '<output for="ct-'+k+'"></output></span></label>'
 };
 const bool=k=>pick(k,[[0,'Nee'],[1,'Ja']],Number(!!c[k]));
 const grid=html=>'<div class="hcFields21">'+html+'</div>';
 const now=r?.now&&!w.finished&&!first;
 const policy=grid(pick('freedom',roles.map((x,i)=>[i,x]),c.freedom,questions.freedom)+
  Object.entries(q.questions21).map(([k,a])=>pick(k,a.map(v=>[v,answers[v]||v]),c[k],questions[k])).join(''))+
  '<div class="coachPledge">'+note(q.cashPledge45)+'</div>';
 const argumentsShort={results:'Mijn resultaten',budget:'Beschikbare middelen',role:'Verantwoordelijkheid',proof:'Ander aanbod tonen',last:'Mijn uiterste bod'};
 const html='<div class="ct34 coachDraft"><div class="coachLead">'+crest(t)+'<span><b>'+esc(t.board20.name)+' · voorzitter</b><small>'+esc(q.vision20(t.board20))+'</small></span></div>'+
  (app?'<h3>Hoe wil jij hier werken?</h3>'+policy:
   '<div class="coachOrigin"><small>Op tafel · '+duration(c.years)+'</small><b>'+cash(c.pay)+' per seizoen</b></div>'+
   '<h3>Mijn voorstel</h3>'+grid((now?pick('start',[[w.year,'Direct'],[w.year+1,'Volgend seizoen']]):'')+pick('years',[1,2,3,4].map(n=>[n,duration(n)]))+number('pay')+number('sign')+bool('extend'))+
   note('Het vaste loon geldt per seizoen. Tekengeld is eenmalig bij aanvang.')+
   detail('Premies en salarisaanpassing',grid([...bonusKeys,'raise34','cut34'].map(number).join('')))+
   detail('Ontslag en overstap',grid(bool('fullExit')+number('exit')+number('buy'))+note('Bij restloon vervalt de vaste ontslagvergoeding. De afkoop bij overstap is voor de nieuwe club.'))+
   detail('Bevoegdheden en clubbeleid',policy)+
   grid(pick('argument',Object.entries(T.arguments34).map(([k,v])=>[k,argumentsShort[k]||v]),'none','Je argument'))+
   note('Met ‘Ik toon een ander aanbod’ deel je een concreet voorstel. ‘Ik heb andere opties’ en ‘Dit is mijn uiterste bod’ zijn uitspraken op eigen gezag.')+
   '<div class="coachReview"></div>')+
   '<div class="ctButtons">'+action(app?'send':'propose',t.id,app?'Ik verstuur mijn sollicitatie':'Dit stel ik voor','primary')+'</div></div>';
 modal(t.name,html);
 const choice=$('#ct-policy'),showRule=()=>{$('.coachDraft .coachPledge').hidden=choice.value!=='kas bewaken'};
 choice.addEventListener('change',showRule);showRule();
 if(app)return;
 const box=$('#sheet .coachDraft'),review=box.querySelector('.coachReview');
 // The form is local until the user actually proposes. Use the same
 // units, input validity rules and full-euro formatter as the contract.
 function preview(){
  const proposal={...c};
  let valid=true;
  for(const field of box.querySelectorAll('input,select')){
   const k=field.id.slice(3);
   if(k==='argument')continue;
   if(field.type==='number'){
    valid&&=field.validity.valid;
    field.nextElementSibling.textContent=field.validity.valid?valueOf({[k]:field.valueAsNumber},k):'Controleer';
   }
   proposal[k]=k==='extend'||k==='fullExit'?field.value==='1':Object.hasOwn(q.questions21,k)?field.value:Number(field.value);
  }
  if(proposal.fullExit)box.querySelector('output[for=ct-exit]').textContent='Vervalt';
  const changes=comparison(c,proposal,'Op tafel','Mijn voorstel');
  const argument=$('#ct-argument').value;
  review.innerHTML=(valid?changes?'<h3>Mijn wijzigingen</h3>'+changes:note('Je neemt alle voorwaarden over.'):note('Controleer de gemarkeerde bedragen of percentages.'))+
   (argument==='none'?'':'<div class="ctSpeech coachVoice ctMine"><small>Jij</small><p>'+esc(T.arguments34[argument])+'</p></div>');
  box.querySelector('button.primary').innerHTML='Dit stel ik voor'+(valid?'<small>'+duration(proposal.years)+' · '+cash(proposal.pay)+' per seizoen</small>':'')
 }
 box.addEventListener('input',preview);box.addEventListener('change',preview);preview()
}
function compact(w,r){
 const t=w.teams[r.id];
 return '<button class="ctCompact" data-act="ct34:open:'+esc(t.id)+'">'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(r.state)+' · '+(w.finished?'Seizoensslot':'t/m '+dateLabel(w,r.until))+'</small></span><strong>'+(r.terms?cash(r.terms.pay):'Bekijk')+' ›</strong></button>'
}
function list(w,page){
 const live=T.active(w),all=w.applications||[],records=all.filter(x=>!live.includes(x));
 if(page==='Aanbod'||page==='Gesprekken'||page==='Sollicitaties'){
  const selection=page==='Aanbod'?T.offers(w):live;
  const waiting=selection.filter(r=>r.state==='In behandeling');
  const decisions=selection.filter(r=>!waiting.includes(r));
  const group=(title,list)=>list.length?'<h3>'+title+'</h3>'+list.map(r=>compact(w,r)).join(''):'';
  return panel(page==='Aanbod'?'Aanbiedingen':'Lopende gesprekken',(w.private21.next?'<h3>Ondertekend</h3>'+summary(w,w.private21.next):'')+
   (selection.length?group('Jij bent aan zet',decisions)+group('Wachten op antwoord',waiting):note('Er staan geen reacties open.'))+
   '<div class="ctButtons">'+btn('go15:Trainer:Vacatures','Bekijk vacatures')+'</div>')+
   (records.length?panel('Afgeronde gesprekken',records.map(r=>history(w,r)).join('')):'')
 }
 const a=w.private21,watch=w.hall32.watch.filter(x=>x.id==='me'&&!T.current(w,x.c)&&x.stage<=2);
 const rows=modWorldJobs.openings15(w).filter(x=>!T.current(w,x.t.id));
 const vacancy=({t,place,reason,now})=>{
  const wait=a.refusals[t.id],cool=wait?.year===w.year&&wait.until>=w.day;
  const fired=cool&&w.jobHistory?.some(x=>x.from===t.id&&x.year===w.year&&x.reason==='Ontslag');
  return '<details><summary>'+esc(t.name)+' · '+esc(t.country)+(cool?' · Gesloten voor jou':now?' · Direct':'')+'</summary>'+
   note((t.division===4?'Wachtkamer':'Divisie '+(1+t.division))+(w.globe20.clubs[t.id]?.w+w.globe20.clubs[t.id]?.d+w.globe20.clubs[t.id]?.l>0&&place?' · plek '+place:'')+' · '+reason+'. '+q.vision20(t.board20))+
   (cool?note((fired?'Na je ontslag kun je hier pas volgend seizoen weer aan de slag. ':'')+'Opnieuw contact na '+dateLabel(w,wait.until)+'.'):'<div class="ctButtons">'+action('apply',t.id,'Solliciteren','primary')+action('interest',t.id,'Interesse tonen')+'</div>')+'</details>'
 };
 return panel('Beschikbaarheid',note(a.available34?w.unemployed20?'Je staat openbaar beschikbaar als hoofdtrainer.':'Je staat open voor werk. Je huidige bestuur kan deze openbare keuze zien.':'Je sollicitaties blijven vertrouwelijk. Je kunt je beschikbaarheid ook openbaar maken.')+
  (!a.next?action('available',w.club,a.available34?'Beschikbaarheid intrekken':'Openbaar beschikbaar stellen'):'')+
  watch.map(x=>row(w.teams[x.c].name,x.stage===1?'Volgt je':'Informele interesse')).join(''))+
  (live.length?panel('Lopende gesprekken',live.map(r=>compact(w,r)).join('')):'')+
  panel('Vacatures en verkenningen',a.next?note('Je hebt al een contract voor volgend seizoen.'):rows.length?
   note('Andere kandidaten en de zittende trainer kunnen in beeld blijven. Tenzij anders vermeld begint de functie volgend seizoen.')+rows.map(vacancy).join(''):
   note('Momenteel heeft geen club een open procedure. Bekijk de markt later opnieuw.'))
}
async function act(w,k,id,save,go,reset){
 const a=w.private21,t=w.teams[id],d=$('#sheet');
 if(!t)return true;
 let r=T.current(w,id),msg='';
 if(k==='open'&&r){modal(t.name,conversation(w,r));return true}
 if(k==='apply'||k==='edit'&&r){form(w,t,r);return true}
 if(k==='resign'){
  modal('Direct opstappen',note('Je krijgt alleen het nog verschuldigde loon. Openstaande bedragen en beleggingen blijven van jou. Overige seizoenspremies vervallen. Een interim-trainer neemt de ploeg over.')+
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
   c={...(r?.terms||q.draftCoach21(w,t,w.year+1,q.applicant10(w)))};
   for(const key of Object.keys(q.questions21))c[key]=value(key);
   c.freedom=+value('freedom');
  }
  if(k==='propose'){
   for(const el of d.querySelectorAll('.coachDraft input'))if(!el.validity.valid){
    const detail=el.closest('details');if(detail)detail.open=true;
    el.reportValidity();return true
   }
   for(const key of [...moneyKeys,'raise34','cut34','years'])c[key]=+value(key);
   for(const key of ['extend','fullExit'])c[key]=value(key)==='1';
   c.start=+(value('start')||c.start);
   msg=T.propose(w,r,c,value('argument'))
  }else{
   if(r?.state==='Interesse'){r.state='In behandeling';r.vision21=c}
   else if(!T.apply(w,id,c,k==='interest'))msg='Deze procedure is niet meer open.';
   r=w.applications?.find(x=>x.id===id)
  }
 }else if(k==='bargain'){T.bargain(w,r)}
 else if(k==='sign'){
  msg=T.sign(w,r);
  if(!msg){await save(w);d.close();await reset(w);toast(a.next?'Voorcontract ondertekend':'Contract ondertekend');return true}
 }else if(k==='leave'){
  if(T.leave(w)){await save(w);d.close();await reset(w);return true}
  msg='Op dit moment kun je niet opstappen.'
 }else if(!T.respond(w,r,k))msg='Deze reactie is niet meer mogelijk.';
 if(msg){toast(msg);return true}
 await save(w);d.close();
 if(a.first34){await reset(w);return true}
 if(k==='decline'||k==='stop'){await reset(w);return true}
 go('Trainer',k==='available'?'Vacatures':'Gesprekken');
 if(r&&k!=='available')modal(t.name,conversation(w,r));
 return true
}
return {summary,conversation,list,act,compact}
})();
