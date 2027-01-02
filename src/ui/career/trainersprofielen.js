function degrees49(id){
 const school=modWorldEducation;
 return school.diplomas(w,id).map(k=>school.courses[k]?.name).filter(Boolean);
}
function coachStudy49(id){
 const school=modWorldEducation,degrees=degrees49(id);
 const pending=school.current(w,id).map(c=>school.courses[c.key].name+
  (c.state==='paused'?' (gepauzeerd)':c.state==='resit'?' (herkansing)':''));
 return (degrees.length?line15(degrees.length===1?'Diploma':'Diploma’s',degrees.length,esc(degrees.join(' · '))):'')+
  (pending.length?line15('In opleiding',pending.length,esc(pending.join(' · '))):'');
}
function coachBio22(b,rating,style=.5,country='',club=''){
 if(!w.globe20||!w.hall32?.people?.[b?.id])return legacyBio32(b,rating,style,country,club);
 return cabinet32.profile(b.id)
}
function legacyBio32(b,rating,style=.5,country='',club=''){
 const x=modWorldCoachMarket.summary22(b),a=modWorldCoachMarket.traits22(b,style),skills=modWorldDeals.staff20({manager:rating,boss20:b});
 const origin=b.origin22||'Nationaliteit onbekend';
 const chart=(set,names)=>'<div class="cmSkills22">'+Object.entries(names).map(([k,n])=>'<div><span>'+n+'</span><b>'+set[k]+'</b><i style="width:'+set[k]+'%"></i></div>').join('')+'</div>';
 const r=(b.record22||[]).slice().reverse();
 const history=r.map(v=>{
  const count=v.w+v.d+v.l,up=v.next<v.tier,down=v.next>v.tier;
  const context=[v.place?'Nr. '+v.place:'',v.goal?(typeof v.goal==='number'?'Verwachte plek '+v.goal:v.goal):'',v.ownerGoal45?'Eigenaarsdoel · '+v.ownerGoal45:'',up?'Promotie':down?'Degradatie':'',...(v.titles||[])].filter(Boolean).join(' · ');
  const info=[v.shared?'Resultaat van de club, gedeeld seizoen':'',context,v.form+' · '+modWorldCoachMarket.styleName(v.style),'Reputatie '+v.rep+(v.repEnd?' → '+v.repEnd:''),v.skillEnd25!=null?'Trainersniveau '+v.skillStart25+' → '+v.skillEnd25:'',count?'Sterkte '+Math.round(v.base/count)+' tegen '+Math.round(v.opposition/count):'',v.pay?'Jaarloon '+cash(v.pay)+(v.until?' t/m S'+v.until:''):'',v.young?v.young+' jonge spelers doorgebroken':'',v.owner?v.owner+' zelf gespeeld door eigenaar':''].filter(Boolean).join(' · ');
  return line15('S'+v.year+' · '+esc(v.name),v.w+'–'+v.d+'–'+v.l,esc(info));
 }).join('');
 const tendency=a.direct>60?'zoekt snel de diepte':a.direct<40?'bouwt geduldig op':'wisselt opbouw en directe acties af';
 return '<div class="cmBio22"><div class="coachHead18"><b class="'+modUiShared.rating346(rating)+'">'+rating+'</b><div><h3>'+esc(b.name)+'</h3><small>'+esc([origin,b.age+' jaar',club,club&&b.year?'sinds S'+b.year:''].filter(Boolean).join(' · '))+'</small></div></div>'+
 '<p>'+esc(modWorldCoachMarket.styleName(style))+' · '+tendency+'</p>'+
 (String(b.id).startsWith('ex')&&w.globe20.retired.some(row=>row[0]===b.id.slice(2))?btn('story20:'+b.id.slice(2),'Eerdere spelerscarrière','a21-film'):'')+
 stats15(['Reputatie',Math.round(b.reputation??rating)],['Seizoenen',x.years],['Duels',x.games])+
 coachStudy49(b.id)+chart(skills,skillLabel22)+repertoire18(b)+'<details><summary>Persoonlijkheid</summary>'+chart(a,traitsLabel22)+'</details>'+
 '<details><summary>Loopbaan en resultaten</summary>'+stats15(['W / G / V',x.w+' / '+x.d+' / '+x.l],['Punten / duel · alle duels',fixedCoach22(x.ppg)],['Goals',x.gf+'–'+x.ga])+
 (x.measured?line15('xG voor en tegen',fixedCoach22(x.xgf)+' / '+fixedCoach22(x.xga),'Gemeten over '+quantity(x.measured,'duel')):'')+
 line15('Europese duels',x.euro)+line15('Prijzen',b.cups||0)+
 quiet('Vanaf de eerste registratie. Punten op basis van de uitslag vóór strafschoppen.'+(x.owned?' '+x.owned+' door de eigenaar gespeelde duels zijn buiten beschouwing gelaten.':''))+
 (history||quiet('Geen geregistreerde seizoenen.'))+(b.jobs?.length?quiet(esc('Eerder bij '+b.jobs.map(id=>w.teams[id]?.name||id).join(', '))):'')+'</details></div>';
}
function coachDiscussion22(t){
 const info=modWorldCoachMarket.coachForecast22(w,t);
 return panel('Wedstrijdbespreking','<div class="ownWrap21 cmTalk22">'+
 '<small>Vooruitblik · '+esc(t.boss20.name)+'</small><p>'+esc(info.preview)+'</p>'+
 (info.prev?'<details><summary>Analyse van het vorige duel</summary><p>'+esc(info.report)+'</p></details>':'')+'</div>');
}
function coachPool22(t){
 // Ending a discussion closes the offer, not the trainer's profile.
 // Keep the shortlist and comparison usable for the remainder of the year.
 const p=t.policy21,open=modWorldDeals.ownerCandidates21(w,t);
 const employed=Object.values(w.teams).filter(other=>other.id!==t.id&&!other.insolvent22&&other.boss20&&other.boss20.id!=='me').map(other=>{
  const b=other.boss20,style=other.style??.5;
  return {id:b.id,name:b.name,person:b,style,rating:other.manager,club:other.name,from:other.id,origin:other.country,pay:b.deal21?.pay??0,skills:modWorldDeals.staff20(other),personality:modWorldCoachMarket.traits22(b,style),fit:Math.round(100*(1-Math.abs(style-p.style)))};
 });
 return [...open,...employed].map(c=>({...c,closed:p.closed?.[c.id]===w.year,history:modWorldCoachMarket.summary22(c.person)}));
}
const coachBtn22=(key,text,active=false)=>btn('coach22:'+key,text,active?'tiny primary':'tiny');
function coachCompare22(items){
 const row=(label,fn)=>'<div><small>'+label+'</small>'+items.map(x=>'<b>'+esc(String(fn(x)))+'</b>').join('')+'</div>';
 return '<div class="cmCompare22">'+row('Profielen',c=>c.name)+row('Club',c=>c.club||'Vrij')+row('Jaarloon',c=>cash(c.pay)+(c.club?' nu':' gevraagd'))+
  (items.some(c=>degrees49(c.id).length)?row('Diploma’s',c=>degrees49(c.id).join(' · ')||'Geen registratie'):'')+
  row('Huidig contract',c=>c.club?(c.person.deal21?.until?'t/m S'+c.person.deal21.until:'Interim'):'Vrij')+
  row('Gewenst mandaat',c=>c.freedom==null?'Vraag na':c.freedom===2?'Ruim':c.freedom===1?'Normaal':'Beperkt')+
  row('Gewenst budget',c=>c.budget==null?'Vraag na':cash(c.budget))+
  row('Tekengeld',c=>c.sign==null?'Vraag na':cash(c.sign))+
  row('Seizoenen',c=>c.history.years??'Onbekend')+row('Stijl',c=>modWorldCoachMarket.styleName(c.style))+row('Aansluiting',c=>c.fit+'%')+row('Punten / duel · alle duels',c=>fixedCoach22(c.history.ppg))+row('Duels',c=>c.history.games)+row('Rating',c=>c.rating)+Object.entries(skillLabel22).map(([k,n])=>row(n,c=>c.skills[k])).join('')+Object.entries(traitsLabel22).map(([k,n])=>row(n,c=>c.personality[k])).join('')+'</div>';
}
// A draft is local to this candidate and day. Reopening an interview
// question must not silently restore the candidate's opening salary.
function bindCoachOffer49(){
 const box=$('#coachOffer49');
 if(!box)return;
 const t=w.teams[w.owner21?.active],view=coachView22,c=view.quote49;
 const input=$('#ownSalary21'),duration=$('#ownDuration21'),freedom=$('#ownFreedom21');
 const hire=!!freedom,period=hire?'Aanstellen':'Verlengen';
 const key=[w.id,w.year,w.day,t.id,t.boss20.id,c.id,period].join('/');
 const button=$('[data-act="own21:'+(hire?'hire':'extend')+'"]');
 const former=view.draft49;
 if(former?.key===key){
  input.value=former.salary;duration.value=former.years;
  if(freedom)freedom.value=former.freedom
 }
 function show(){
  view.draft49={key,salary:input.value,years:duration.value,freedom:freedom?.value};
  const pay=input.valueAsNumber/1000,years=Number(duration.value);
  const valid=input.validity.valid&&Number.isSafeInteger(input.valueAsNumber)&&Number.isSafeInteger(pay)&&pay>0;
  if(button)button.disabled=!valid;
  if(!valid){box.textContent='Vul het jaarloon in stappen van € 1.000 in.';return}
  const roles=['Beperkt','Normaal','Ruim'];
  const role=hire?+freedom.value:c.freedom;
  const changes=[];
  if(pay!==c.pay)changes.push('Jaarloon van '+cash(c.pay)+' naar '+cash(pay));
  if(role!==c.freedom)changes.push('Mandaat van '+roles[c.freedom]+' naar '+roles[role]);
  const mandate=roles[role]||'Volgens contract';
  const span=quantity(years,'seizoen','seizoenen')+(hire?'':' erbij');
  const label=hire?'Je bod voor '+c.name:'Verlenging voor '+c.name;
  let html='<h3>'+esc(label)+'</h3>'+line15(span,cash(pay)+' per jaar','Sportieve vrijheid · '+mandate);
  if(changes.length)html+=quiet(changes.join('. ')+'.');
  if(hire){
   const q=modWorldCoachFinance.hire49(w,t,c,pay,years);
   html+=line15('Bij akkoord',cash(q.cost),'Vandaag · '+esc(dateLabel(w))+' · uit de clubkas')+
    quiet('Tekengeld '+cash(q.sign)+', afkoop bij de andere club '+cash(c.buyout)+', ontslagvergoeding '+cash(q.exit)+' en nog af te rekenen loon '+cash(q.due)+'.')+
    (q.sign!==c.sign?quiet('Bij het vraagloon voor twee seizoenen was het tekengeld '+cash(c.sign)+'.'):'')+
    (!q.sign&&Math.round(pay*.04)>0?quiet('Terugkeer binnen de eerdere looptijd. Geen nieuw tekengeld.'):'')+
    line15('Resterend vast loon',cash(q.remaining),'Vanaf vandaag t/m '+contract16(w,years)+' · exclusief premies')+
    quiet('Bij later ontslag van de nieuwe trainer · '+cash(q.nextExit)+'.')+(q.issue?quiet(q.issue):'')
  }else{
   const deal=t.boss20.deal21,held=deal.until-w.year,total=held+years;
   const start=new Date(epoch16({year:w.year+1})).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
   html+=line15('Einddatum',contract16(w,total+1),'Nu t/m '+contract16(w,held+1))+
    line15('Nieuw vast loon',cash(pay*total),'Vanaf seizoen '+(w.year+1)+' t/m '+(w.year+total)+' · exclusief premies')+
    quiet('Geen tekengeld. Tot de zomer blijft je huidige afspraak gelden. Vanaf '+start+' is de ontslagvergoeding '+cash(Math.ceil(pay*.25))+'.')
  }
  box.innerHTML=html
 }
 for(const field of [input,freedom,duration])if(field)field.addEventListener('input',show);
 show()
}
function coachCentre22(t,owner){
 if(t.insolvent22)return panel('Staf',quiet('Tijdens de faillissementsafwikkeling zijn personeelsbeslissingen geblokkeerd.'));
 const p=t.policy21,b=t.boss20,deal=b.deal21||{},list=p.list22||[],compare=p.compare22||[];
 const severance=modWorldCoachFinance.severance(w,b.deal21);
 if(coachView22.club!==t.id||coachView22.id!==w.id){ownerStaff21='';coachView22={club:t.id,id:w.id}}
 const view=coachView22,filter=view.filter||{},pool=coachPool22(t);
 const wrap=(h,body)=>panel(h,'<div class="ownWrap21 cmWrap22" style="'+modUiPrestige.palette346(t)+'">'+body+'</div>');
 const box=body=>'<div class="actions">'+body+'</div>';
 const years=extra=>label(extra?'Verlenging':'Looptijd','<select id="ownDuration21">'+
  options((extra||[1,2,3,4]).map(n=>[String(n),quantity(n,'seizoen','seizoenen')+(extra?' erbij':'')]),extra?.length===1?'1':'2')+'</select>');
 const salary=pay=>ownerMoney49('Salary','Jaarloon',pay,1000);
 const buttons=c=>box(coachBtn22('star:'+c.id,list.includes(c.id)?'Op shortlist':'Shortlist',list.includes(c.id))+coachBtn22('compare:'+c.id,compare.includes(c.id)?'Gekozen':'Vergelijk',compare.includes(c.id)));
 const selected=pool.find(x=>x.id===ownerStaff21);
 const terms=selected?.from&&modWorldDeals.ownerCandidates21(w,t,selected.from).find(x=>x.id===selected.id);
 view.move=terms?{from:terms.from,buyout:terms.buyout}:null;
 const c=terms?{...selected,...terms}:selected;
 view.quote49=c||{id:b.id,name:b.name,pay:deal.pay,freedom:deal.freedom};
 const preview='<div id="coachOffer49" role="status" aria-live="polite"></div>';
 if(c){
  const u=c.personality,freedom=c.freedom===2?'Ruim':'Normaal';
  const intro=ownBtn21('invite','Terug naar de markt')+coachBio22(c.person,c.rating,c.style,c.person.origin22||c.origin||t.country,c.club)+buttons(c);
  if(c.closed||c.club&&!terms)return wrap('Trainersprofiel',intro+quiet(c.closed?'De trainer heeft de gesprekken voor dit seizoen beëindigd.':'Deze trainer is nu niet beschikbaar voor een overstap. Je kunt hem volgen op de shortlist.'));
  const buy=terms?line15('Afkoopsom aan '+esc(c.club),cash(c.buyout),'Contract t/m seizoen '+c.person.deal21.until)+quiet('De trainer kan ook bij zijn club blijven. Alleen bij akkoord betaal je de afkoopsom en stapt hij direct over.'):'';
  const mandates=[['1','Normaal'],['2','Ruim']];
  if(terms)mandates.unshift(['0','Beperkt']);
  const replies={
   plan:'Ik wil '+modWorldCoachMarket.styleName(c.style)+' spelen. '+(u.direct>50?'Ik kies voor een directe doelpoging zodra de baan vrij is.':'Ik geef de voorkeur aan een extra opbouwactie als een schot te riskant is.')+' Mijn eerste prioriteit is '+modCorePlayers.attributes[c.profile].toLowerCase()+'.',
   youth:'De selectie telt '+quantity(t.roster.filter(x=>x.age<=22).length,'speler')+' van 22 jaar of jonger. '+(c.youth?'Ik wil talenten laten doorstromen wanneer ze de concurrentie aankunnen.':'Ik selecteer voor het resultaat van de eerstvolgende wedstrijd.')+' Ik wil '+cash(c.budget)+' om de selectie te versterken.',
   project:c.reason||('Het doel is '+p.goal.toLowerCase()+'. '+(u.ambition>60?'Ik wil op termijn op een hoger niveau werken.':'Een stabiel project weegt voor mij zwaar.')+' '+(c.freedom>1?'Ik wil de opstelling en de speelwijze zelf kunnen bepalen.':'Ik sta open voor overleg over de speelwijze.')),
   salary:view.ask==='salary'&&!w.finished&&modWorldCoachMarket.retiring25(w,c.person,c.person.age+1)?
    'Ik wil na dit seizoen met pensioen. Ik praat alleen over een contract tot het einde van dit seizoen.':
    'Ik denk aan '+cash(c.pay)+' per jaar. Bij twee seizoenen is het tekengeld '+cash(c.sign)+'. '+(u.security>55?'Voor één seizoen verwacht ik een hoger salaris.':'Ik sta ook open voor een kort contract.')
  };
  return wrap('Kennismaking',intro)+wrap('Sollicitatiegesprek',box([['plan','Wedstrijdplan'],['youth','Selectie'],['project','Ambities'],['salary','Contract']].map(([key,title])=>coachBtn22('ask:'+key,title,view.ask===key)).join(''))+'<blockquote role="status">'+esc(replies[view.ask]||replies.project)+'</blockquote>')+
  wrap('Contract aanbieden',buy+line15('Gewenst jaarloon',cash(c.pay),'Gewenst mandaat · '+freedom)+line15('Transferwens',cash(c.budget),'Gewenst budget voor versterkingen')+line15('Clubkas',cash(t.cash),owner?'Ontslagvergoeding huidige trainer · '+cash(severance):'Vrijwillige overdracht zonder privébetaling')+
   (!w.jobOffer?.signed&&!w.private21?.next&&!w.finished?salary(c.pay)+'<div class="cmFields22">'+years()+label('Sportieve vrijheid','<select id="ownFreedom21">'+options(mandates,String(c.freedom))+'</select>')+'</div>'+preview+quiet('De trainer mag hiermee geen contracten tekenen. Bij akkoord eindigt het huidige dienstverband meteen. Bij een te laag bod kan de trainer afhaken.')+box(ownBtn21('hire','Bieden en bij akkoord aanstellen',true)+ownBtn21('invite','Terug')):quiet(w.finished?'Aanstellen kan weer bij de start van het nieuwe seizoen.':'Er is al een volgende aanstelling vastgelegd.')));
 }
 const extra=owner&&!b.caretaker21&&!deal.renew22&&deal.until>=w.year&&!w.finished?modWorldCoachFinance.extraYears49(w,deal):[];
 const renew=extra.length?'<details><summary>'+(deal.until===w.year?'Contract loopt af · verlengen':'Contract verlengen')+'</summary><div class="cmFields22">'+salary(deal.pay)+years(extra)+'</div>'+preview+ownBtn21('extend','Verlenging aanbieden')+'</details>':'';
 const current=wrap('Hoofdtrainer','<div class="cmHead22"><div><b>'+esc(b.name)+'</b><small>'+esc(t.name)+' · '+esc(modWorldCoachMarket.styleName(t.style))+(b.caretaker21?' · interim':'')+'</small></div><b class="'+modUiShared.rating346(t.manager)+'">'+t.manager+'</b>'+(owner?jump('Eigendom','Overleg','Overleg'):'')+'</div>'+
  '<details><summary>Profiel en contract</summary>'+coach20(t)+line15('Jaarloon',cash(owner?deal.pay||0:w.private21?.contract?.pay||0),owner&&deal.until?'Tot en met seizoen '+(deal.renew22?deal.renew22.start-1:deal.until):'')+
  (deal.renew22?line15('Vanaf seizoen '+deal.renew22.start,cash(deal.renew22.pay),'Per seizoen t/m '+contract16(w,deal.until-w.year+1)+' · ontslagvergoeding '+cash(Math.ceil(deal.renew22.pay*.25))):'')+
  (owner?line15('Werkrelatie',p.relation+'/100')+box((!b.caretaker21?coachBtn22('dismiss','Ontslaan · '+cash(severance)):'')+(w.unemployed20?ownBtn21('self','Zelf trainer worden'):'')):quiet('Stel een andere hoofdtrainer aan om je trainersrol over te dragen. Je blijft zelf eigenaar.'))+'</details>'+renew);
 const query=(key,title,values)=>label(title,'<select id="cm_'+key+'">'+options(values,filter[key]||'')+'</select>');
 const criteria={age:'Max. leeftijd',pay:'Max. jaarloon (€)',rating:'Min. rating',rep:'Min. reputatie',years:'Min. seizoenen',ppg:'Min. punten / duel',risk:'Min. risico',fit:'Min. aansluiting (%)',...Object.fromEntries(Object.entries(skillLabel22).map(([k,n])=>[k,'Min. '+n.toLowerCase()]))};
 const fields=Object.entries(criteria).map(([k,n])=>label(n,'<input id="cm_'+k+'" type="number" min="0" '+(k==='pay'?'data-euros49 step="1" inputmode="numeric"':'step="any" inputmode="decimal"')+' value="'+esc(filter[k]||'')+'">')).join('');
 const controls='<details class="cmSearch22"><summary>Zoeken en filteren</summary>'+label('Naam','<input id="cm_name" type="search" value="'+esc(filter.name||'')+'">')+
  '<div class="cmFields22">'+query('state','Contract',[['','Vrij'],['keen','Geïnteresseerd'],['cheap','Binnen clubkas'],['contract','In dienst'],['end','Loopt af'],['all','Alle trainers']])+query('style','Speelstijl',[['','Alle'],...['aanvallend','behoudend','gebalanceerd'].map(x=>[x,x])])+fields+'</div>'+quiet('Aansluiting vergelijkt de speelstijl met je clubbeleid. Historische cijfers tellen alleen geregistreerde duels.')+box(coachBtn22('filter','Toepassen',true)+coachBtn22('reset','Wissen'))+'</details>';
 const shown=pool.filter(x=>{
  if(view.stars)return list.includes(x.id);
  if((filter.name&&!talent29.searchKey49(x.name).includes(talent29.searchKey49(filter.name.trim())))||(filter.style&&filter.style!==modWorldCoachMarket.styleName(x.style)))return false;
  if(filter.state==='end'){if(!x.club||x.person.deal21?.until!==w.year)return false}
  else if(filter.state!=='all'&&Boolean(x.club)!==(filter.state==='contract'))return false;
  if(filter.state==='keen'&&(x.closed||x.reason)||filter.state==='cheap'&&(x.closed||x.pay+x.sign+severance>t.cash))return false;
  const vals={age:x.person.age,pay:x.pay*1000,rating:x.rating,rep:x.person.reputation??x.rating,years:x.history.years,ppg:x.history.ppg,risk:x.personality.risk,fit:x.fit,...x.skills};
  return Object.keys(vals).every(k=>!filter[k]||vals[k]!=null&&(['age','pay'].includes(k)?vals[k]<=Number(filter[k]):vals[k]>=Number(filter[k])));
 }).sort((a,b)=>Number(a.closed)-Number(b.closed)||Number(!!a.reason)-Number(!!b.reason)||b.fit-a.fit||b.rating-a.rating);
 const pages=Math.max(1,Math.ceil(shown.length/6)),page=Math.min(pages-1,Math.max(0,view.page||0));
 const chosen=compare.map(id=>pool.find(x=>x.id===id)).filter(Boolean);
 const cards=shown.slice(6*page,6*page+6).map(x=>'<article class="coachCandidate346">'+line15((x.from?crest(w.teams[x.from]):'')+esc(x.name),'<span class="'+modUiShared.rating346(x.rating)+'">'+x.rating+'</span>',esc((x.club||'Vrij')+' · '+x.person.age+' jaar · '+modWorldCoachMarket.styleName(x.style)),'own21:invite:'+x.id)+
  '<div class="cmFacts22"><span>'+cash(x.pay)+'/jr</span><span>'+x.fit+'% passend</span><span>'+(x.closed?'Gesloten':x.club?'Contract':x.reason?'Twijfelt':'Interesse')+'</span></div>'+buttons(x)+'</article>').join('');
 const nav=box((page?coachBtn22('page:'+(page-1),'Vorige'):'')+(pages>1?'<small>'+(page+1)+' / '+pages+'</small>':'')+(page+1<pages?coachBtn22('page:'+(page+1),'Volgende'):''));
 return current+wrap('Trainersmarkt',box(coachBtn22('all','Markt',!view.stars)+coachBtn22('stars','Shortlist · '+pool.filter(x=>list.includes(x.id)).length,view.stars))+(view.stars?'':controls)+
 (chosen.length?'<section class="cmPick22">'+(chosen.length===2?coachCompare22(chosen):quiet(esc(chosen[0].name)+' · Kies nog één trainer.'))+coachBtn22('clear','Vergelijking wissen')+'</section>':'')+
 '<h3>'+shown.length+(shown.length===1?' profiel':' profielen')+'</h3><div class="cmGrid22">'+(cards||quiet('Geen kandidaten gevonden.'))+'</div>'+nav);
}
async function coachAction22(key,id){
 if(key==='free'){
  const b=w.globe20.coaches.find(x=>x.id===id)||Object.values(w.globe20.nations).map(x=>x.coach).find(x=>x?.id===id);
  if(b)modal('Trainersprofiel',coachBio22(b,b.rating,b.style));
  return true;
 }
 const t=w.teams[w.owner21?.active],p=t?.policy21,v=coachView22;
 if(!p)return true;
 if(key==='dismiss'){
  modal('Trainer ontslaan',quiet('Het contract van '+esc(t.boss20.name)+' eindigt direct. De club betaalt '+cash(modWorldCoachFinance.severance(w,t.boss20.deal21))+' en het nog verschuldigde loon.')+'<div class="actions">'+ownBtn21('dismiss','Ontslag bevestigen',true)+btn('close','Annuleren')+'</div>');return true;
 }
 if(key==='ask'){v.ask=id;document.querySelector('.cmSearch22')?.removeAttribute('open')}
 if(key==='filter'||key==='reset'){
  if(key==='filter'&&!$('#cm_pay').reportValidity())return true;
  v.filter=key==='reset'?{}:Object.fromEntries([...document.querySelectorAll('.cmSearch22 [id^="cm_"]')].map(e=>[e.id.slice(3),e.value]));v.page=0;
 }
 if(key==='stars'||key==='all'){v.stars=key==='stars';v.page=0}
 if(key==='page')v.page=Number(id);
 if(['star','compare','clear'].includes(key)){
  const list=key==='star'?(p.list22??=[]):(p.compare22??=[]);
  if(key==='clear')list.length=0;
  else if(list.includes(id))list.splice(list.indexOf(id),1);
  else if(coachPool22(t).some(x=>x.id===id)){if(key==='compare'&&list.length>=2)list.shift();list.push(id)}
  await saveWorld(w);
 }
 const top=scrollY,keep=['star','ask'].includes(key);
 render();
 if(keep)scrollTo(0,top);
 else if(key==='compare'&&document.querySelector('.cmPick22'))document.querySelector('.cmPick22').scrollIntoView({block:'start'});
 else if(['filter','reset','clear','stars','all','page'].includes(key)){
  const grid=$('.cmGrid22');
  if(key==='page'||$('.cmPick22 .cmCompare22')){
   grid?.querySelector('button')?.focus({preventScroll:true});
   grid?.scrollIntoView({block:'start',behavior:'instant'});
  }else grid?.closest('.cmWrap22')?.scrollIntoView({block:'start'});
 }
 else scrollTo(0,0);
 return true;
}

function careerCapital22(){
 const a=w.private21,h=modWorldDeals.netOwner21(w);
 const earned=a.entries.filter(x=>x[5]&&x[3]>0&&x[2]==='Salaris').reduce((s,x)=>s+x[3],0);
 return '<div class="capital22"><small>PRIVÉ · SEIZOEN '+w.year+'</small><b>'+cash(a.cash)+'</b><span>Vrij op je bankrekening</span><div>'+line15('Salaris ontvangen',cash(earned),'Sinds de start van je loopbaan')+line15('Overige trainersinkomsten',cash(a.earned-earned))+line15('Ontvangen dividend',cash(h.dividends))+line15('Waarde van je belangen',cash(h.value),'Schatting, geen vrij saldo')+line15('Totaal vermogen',cash(a.cash+h.value))+'</div></div>';
}
function risk22(t){
 return modUiLicensing.riskPanel(w,t)+(t.pending22?quiet('Zonder toelating ontvang je geen competitie- of wedstrijdinkomsten. Je vaste lasten lopen door.'):'');
}
function unpaidView22(){
 const claims=Object.values(w.teams).flatMap(t=>(t.unpaid22||[]).filter(x=>x.user&&!x.settlement34).map(x=>line15(esc(t.name),cash(x.amount),esc(x.text)+' · S'+x.year+' · '+dateLabel(x,x.day))));
 return claims.length?panel('Te ontvangen van clubs',quiet('Deze bedragen zijn nog niet op je rekening gestort.')+claims.join('')):'';
}
function estatesView22(){
 const estates=(w.estates22||[]).filter(x=>x.stake11>0||x.stake11==null&&w.owner21?.book.some(b=>b.id===x.id)).slice().reverse();
 return estates.length?panel('Faillissementsafwikkeling',estates.map(x=>modUiLicensing.estate11(x)).join('')):'';
}
function bidView22(t,v,counter){
 if(counter?.qty>v.max)counter=null;
 const qty=counter?.qty||1,price=counter?.price||modWorldDeals.shareQuote22(w,t,qty).ask;
 return '<h3>Een belang kopen</h3>'+quiet('Bied op 1 tot '+v.max+'%. Met meer dan 50% bepaal je het beleid en stel je de trainer aan. Het geld gaat naar de verkoper. De clubkas verandert niet.')+
  '<div class="stakeControls22"><input aria-label="Extra aandeel in procenten" type="range" min="1" max="'+v.max+'" value="'+qty+'" id="stakeRange22"><div class="ownGrid21">'+label('Extra aandeel (%)','<input type="number" inputmode="numeric" id="ownQty21" min="1" max="'+v.max+'" value="'+qty+'">')+label('Jouw bod (€)','<input type="number" inputmode="numeric" id="ownBid21" min="1000" step="1000" value="'+(price*1000)+'">')+'</div><div class="actions">'+[1,10,25,50,51,100].filter(i=>i>v.held&&i<=v.max+v.held).map(i=>'<button class="tiny" type="button" data-stake="'+(i-v.held)+'">'+(i===100?'Overname':i+'% totaal')+'</button>').join('')+'</div><div id="stakePreview22" aria-live="polite"></div></div>'+
  '<div class="actions">'+ownBtn21('bidreview','Bod controleren',true)+btn('save10:stake','Als spaardoel','tiny')+jump('Eigendom','Mijn clubs','Mijn clubs')+'</div>';
}
