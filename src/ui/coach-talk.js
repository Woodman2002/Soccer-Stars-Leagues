// ui/coach-talk.js
const modUiCoachTalk=(()=>{
const {btn,esc,crest,modal,$,options,toast}=modUiShared;
const {dateLabel}=modWorldCareer;
const {cash}=modUiShared;
const T=modWorldCoachTalk,q=modWorldDeals;
const labels={pay:'Jaarsalaris',sign:'Tekengeld',bonus:'Primair doel',title:'Competitietitel',promote:'Promotie',stay34:'Handhaving',cup34:'Bekerwinst',europe:'Europees ticket',buy:'Afkoop andere club',exit:'Ontslagvergoeding',raise34:'Promotie (%)',cut34:'Degradatie (%)',fullExit:'Restloon bij ontslag',extend:'Jaaroptie',years:'Seizoenen',freedom:'Mandaat',style:'Speelwijze',plan:'Selectie',horizon:'Tijdpad',policy:'Financieel beleid',target:'Sportief doel',start:'Startseizoen'};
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
 const option=35-Math.round(t.board20.patience*6);
 return '<div class="ct34"><div class="ctHeading">'+crest(t)+'<div><small>HOOFDTRAINER  ·  S'+c.start+' – S'+c.until+'</small><strong>'+esc(t.name)+'</strong><span>'+when(w,c.start,c.startDay34??(c.start===w.year&&!c.signed34&&details?w.day:0))+' – '+when(w,c.until,c.until===w.year?end16(w):172)+'</span></div></div>'+
  '<div class="ctMoney"><div><small>Vast per seizoen</small><b>'+cash(c.pay)+'</b></div><div><small>Tekengeld</small><b>'+cash(c.sign)+'</b></div></div>'+
  row('Opdracht',goal||(c.target==='stap hoger'?'Een stap boven het bestuursplan':'Primair bestuursdoel per seizoen'))+row('Wat jij mag beslissen',roles[c.freedom])+
  row('Ontslag',c.fullExit?'Resterend vast loon':cash(c.exit))+row('Afkoop door nieuwe club',cash(c.buy))+
  (c.policy==='kas bewaken'?note(q.cashPledge45):'')+
  '<details><summary>Premies en afspraken</summary>'+
  bonusKeys.filter(k=>c[k]>0).map(k=>row(labels[k],cash(c[k]))).join('')+
  note('De club betaalt de verdiende premies samen bij de jaarafsluiting. Je moet dan nog in dienst zijn. Stap je later in, dan tellen alleen prestaties in competities waarin je de ploeg hebt geleid. Handhaving geldt bij behoud van dezelfde divisie (1–4). Voor de beker telt winst van de nationale beker. Voor Europa telt het definitieve ticket. Het primaire doel staat in de bestuurskamer.')+
  row('Loon bij promotie','+'+(c.raise34||0)+'%')+row('Loon bij degradatie','−'+(c.cut34||0)+'%')+
  note('Loonaanpassingen gelden vanaf volgend seizoen bij een doorlopend contract. Bij zelf opstappen ontvang je geen ontslagvergoeding.')+
  row('Verlenging',c.extend?'Eén keer een jaar':'Geen optie')+
  (c.extend?note('Als je blijft, licht de club de optie bij minimaal '+option+'/100 vertrouwen met dit bestuur. De grens hangt af van het geduld van het bestuur bij afloop.'):'')+
  Object.keys(q.questions21).map(k=>row(labels[k],c[k])).join('')+'</details></div>'
}
function diff(r){
 if(!r.sent||!r.terms||['Onderhandeling','Afgewezen'].includes(r.state))return '';
 const changes=Object.keys(labels).filter(k=>r.sent[k]!==r.terms[k]);
 const previous=r.previous||{},changed=Object.keys(labels).filter(k=>previous[k]!=null&&previous[k]!==r.terms[k]);
 const rows=(list,from)=>list.map(k=>row(labels[k],format(k,from[k])+' → '+format(k,r.terms[k]))).join('');
 return (changes.length?'<h3>Bezwaren en tegenvoorstel</h3>'+rows(changes,r.sent):note('De club neemt je voorstel over.'))+
  (changed.length?'<details><summary>Wijzigingen sinds de vorige ronde</summary>'+rows(changed,previous)+'</details>':'')+
  '<details><summary>Overeenstemming per onderdeel</summary>'+Object.keys(labels).filter(k=>!changes.includes(k)).map(k=>row(labels[k],format(k,r.terms[k]))).join('')+'</details>'
}
function conversation(w,r){
 const t=w.teams[r.id],first=!!w.private21.first34;
 const closed=!T.active(w).includes(r);
 const doIt=(k,l,css)=>action(k,t.id,l,css);
 const status=r.state==='Onderhandeling'?'Concept':r.state;
 const deadline=first?'Eerste contract':closed?'S'+r.year:w.finished?'Vóór de seizoenswissel':'t/m '+dateLabel(w,r.until);
 const lines=r.lines||[],last=lines.at(-1);
 const speech=l=>'<div class="ctSpeech'+(l.by==='Jij'?' ctMine':'')+'"><small>'+esc(l.by==='Jij'?l.by:t.board20.name)+' · '+dateLabel({year:r.year},l.day)+'</small><p>'+esc(l.text)+'</p></div>';
 const actions=closed?'':r.state==='Pauze'?doIt('resume','Gesprek hervatten','primary'):
  r.state==='Uitnodiging'?doIt('bargain','In gesprek','primary'):
  r.state==='Interesse'?doIt('apply','Solliciteren','primary'):
  r.state==='In behandeling'?note('Reactie verwacht op '+dateLabel(w,r.due)+'.'):
  (r.state==='Akkoord'||first&&r.state==='Aanbod'?doIt('sign','Contract ondertekenen','primary'):
   ['Aanbod','Tegenvoorstel'].includes(r.state)?doIt('accept','Voorlopig akkoord','primary'):'')+
   doIt('edit',r.state==='Onderhandeling'?'Voorstel maken':'Aanpassen',r.state==='Onderhandeling'?'primary':'');
 return '<div class="ct34"><div class="ctStatus"><strong>'+esc(status)+'</strong><span>'+esc(deadline)+'</span></div>'+
  (lines.length>1?'<details><summary>Eerdere berichten ('+(lines.length-1)+')</summary>'+lines.slice(0,-1).map(speech).join('')+'</details>':'')+
  (last?speech(last):note(r.why||''))+(r.terms?summary(w,r.terms,true)+diff(r):'')+
  (r.buyout?row('Vergoeding aan je huidige club',cash(r.buyout)):'')+
  (closed?'':(r.terms?note('Alleen met ‘Contract ondertekenen’ leg je de afspraken vast. Andere lopende gesprekken sluiten dan.'):'')+
   '<div class="ctButtons">'+actions+
   (first?doIt('decline','Afwijzen en vrij blijven'):
     (!w.finished&&!r.asked?doIt('time','Bedenktijd vragen'):'')+
     (r.terms&&r.state!=='Pauze'?doIt('pause','Pauzeren'):'')+doIt(r.terms?'decline':'stop',r.terms?'Afwijzen':'Gesprek afbreken'))+'</div>')+'</div>'
}
function form(w,t,r){
 const app=!r||r.state==='Interesse',first=!!w.private21.first34;
 const c=r?.terms||q.draftCoach21(w,t,w.year+1,q.applicant10(w));
 const pick=(k,rows,val=c[k],label=labels[k])=>'<label>'+esc(label)+'<select id="ct-'+k+'">'+options(rows.map(([i,l])=>[String(i),l]),String(val))+'</select></label>';
 const number=k=>'<label>'+esc(labels[k])+'<input id="ct-'+k+'" type="number" step="1" inputmode="numeric" min="'+Number(k==='pay')+'" max="'+(moneyKeys.includes(k)?1000000:30)+'" value="'+(c[k]||0)+'" required></label>';
 const bool=(k)=>pick(k,[[0,'Nee'],[1,'Ja']],Number(!!c[k]));
 const grid=html=>'<div class="hcFields21">'+html+'</div>';
 const now=r?.now&&!w.finished&&!first;
 const policy=grid(pick('freedom',roles.map((x,i)=>[i,x]))+Object.entries(q.questions21).map(([k,a])=>pick(k,a.map(v=>[v,v]))).join(''))+note(q.cashPledge45);
 const html='<div class="ct34"><div class="ctSpeech"><small>'+esc(t.board20.name)+' · voorzitter</small><p>'+esc(q.vision20(t.board20))+'</p></div>'+
  (app?'<h3>Jouw visie</h3>'+policy:note('Bedragen in duizenden euro’s. Het vaste loon geldt per seizoen. De club betaalt tekengeld bij aanvang.')+
   grid((now?pick('start',[[w.year,'Direct'],[w.year+1,'Volgend seizoen']]):'')+pick('years',[1,2,3,4].map(n=>[n,n+(n===1?' seizoen':' seizoenen')]))+number('pay')+number('sign')+bool('extend'))+
   '<details><summary>Premies en salarisaanpassing</summary>'+grid([...bonusKeys,'raise34','cut34'].map(number).join(''))+'</details>'+
   '<details><summary>Ontslag en overstap</summary>'+grid(bool('fullExit')+number('exit')+number('buy'))+note('Bij restloon vervalt de vaste ontslagvergoeding. De afkoop bij overstap is voor de nieuwe club.')+'</details>'+
   '<details><summary>Bevoegdheden en clubbeleid</summary>'+policy+'</details>'+
   grid(pick('argument',Object.entries(T.arguments34),'none','Je argument'))+
   note('Met ‘Ik toon een ander aanbod’ deel je een concreet voorstel. ‘Ik heb andere opties’ en ‘Dit is mijn uiterste bod’ zijn uitspraken op eigen gezag.'))+
   '<div class="ctButtons">'+action(app?'send':'propose',t.id,app?'Sollicitatie versturen':'Voorstel bespreken','primary')+'</div></div>';
 modal(t.name,html)
}
function compact(w,r){
 const t=w.teams[r.id];
 return '<button class="ctCompact" data-act="ct34:open:'+esc(t.id)+'">'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(r.state)+' · '+(w.finished?'Seizoensslot':'t/m '+dateLabel(w,r.until))+'</small></span><strong>'+(r.terms?cash(r.terms.pay):'Bekijk')+' ›</strong></button>'
}
function list(w,page){
 const live=T.active(w),all=w.applications||[],records=all.filter(x=>!live.includes(x));
 if(page==='Aanbod'||page==='Gesprekken'||page==='Sollicitaties'){
  const selection=page==='Aanbod'?T.offers(w):live;
  return panel(page==='Aanbod'?'Aanbiedingen':'Lopende gesprekken',(w.private21.next?'<h3>Ondertekend</h3>'+summary(w,w.private21.next):'')+
   (selection.map(r=>compact(w,r)).join('')||note('Er staan geen reacties open.'))+
   '<div class="ctButtons">'+btn('go15:Trainer:Vacatures','Bekijk vacatures')+'</div>')+
   (records.length?panel('Afgeronde gesprekken',records.map((r,i)=>'<details><summary>'+esc(w.teams[r.id]?.name||w.defunct22?.[r.id]?.name||r.id)+' · S'+r.year+' · '+esc(r.state)+'</summary>'+note(r.message||r.why||r.state)+'</details>').join('')):'')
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
   for(const el of d.querySelectorAll('.ct34 input'))if(!el.reportValidity())return true;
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
