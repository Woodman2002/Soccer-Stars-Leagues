// A local choice between views. All forms remain mounted, so switching
// views never commits an offer or loses input in a planning scenario.
function topics(key,items){
 const choices=items.filter(([,body])=>body);
 if(!choices.length)return '';
 const id=i=>key+'-'+i;
 return '<section class="topics" data-topics="'+key+'"><div class="topicChoices">'+choices.map(([title],i)=>
  '<button type="button" aria-controls="'+id(i)+'" aria-pressed="false">'+esc(title)+'</button>').join('')+'</div>'+
  choices.map(([title,body],i)=>'<section id="'+id(i)+'" aria-label="'+esc(title)+'" hidden>'+body+'</section>').join('')+'</section>';
}
function bindTopics(){
 for(const area of document.querySelectorAll('[data-topics]')){
  const choices=area.querySelectorAll(':scope > .topicChoices > button');
  for(const node of choices)node.onclick=()=>{
   const select=node.getAttribute('aria-pressed')!=='true';
   for(const b of choices){
    const show=b===node&&select;
    b.setAttribute('aria-pressed',String(show));
    document.getElementById(b.getAttribute('aria-controls')).hidden=!show;
   }
  };
 }
}
const planning14=(()=>{
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const mean=a=>a.length?sum(a)/a.length:null;
 const fmt=(n,d=1)=>n==null?'—':Number(n).toLocaleString('nl-NL',{maximumFractionDigits:d,minimumFractionDigits:d});
 const nfmt=n=>fmt(n,0);
 const pay=p=>modCorePlayers.wage(p)*(p.loan?.share??1);
 const players=a=>a.map(p=>esc(p.name)).join(' · ');
 const options14=(id,title,choices,key)=>'<label>'+esc(title)+'<select id="'+id+'">'+options(choices,key)+'</select></label>';
 const number14=(name,v,hint='')=>'<div><strong>'+esc(v)+'</strong><span>'+esc(name)+'</span>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>';
 const totals=(...items)=>'<div class="plStats">'+items.join('')+'</div>';
 const row=(name,text)=>'<div class="plLine"><span>'+esc(name)+'</span><b>'+esc(text)+'</b></div>';
 const warn=(n)=>n<5?'Geen geldig vijftal · '+(5-n)+' te weinig':n<7?(n-5)+' van 2 wissels mogelijk':n===7?'Twee wissels, geen extra opvang':(n-7)+' extra na twee wissels';
 const useful=(w,t)=>t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const calendar=(w,t)=>w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 // A future transfer is a projection here. Only the seller has a real
 // registration. Do not copy a scout target's internal injury dates or log.
 function estimate14(w,p,weekly,contract,terms20=null){
  return {id:p.id,name:p.name,age:p.age,profile:p.profile,fit:100,contract,terms20,week17:weekly,
   projected14:true,unfit14:p.injuredUntil>w.day,suspended20:p.suspended20,
   ...Object.fromEntries(Object.keys(attributes).map(k=>[k,modWorldMarket.guess20(w,p,k)[2]]))};
 }
 function after14(w,t){
  const deals=modWorldMarket.commitments14(w,t),depart=new Set(deals.outgoing.map(o=>o.id));
  const arrivals=deals.incoming.flatMap(o=>{
   const p=w.teams[o.from]?.roster.find(a=>a.id===o.id);
   return p?[estimate14(w,p,o.weekly,o.years+1,o.options20)]:[];
  });
  return {deals,depart,arrivals,group:t.roster.filter(p=>!depart.has(p.id)).concat(arrivals)};
 }
 function agreements14(w,t){
  const {deals:x,group}=after14(w,t);
  if(!x.incoming.length&&!x.outgoing.length)return '';
  const items=(list,buy)=>list.map(o=>'<div class="plDate"><div><b>'+esc(o.name)+'</b><small>'+esc((buy?'Van ':'Naar ')+name(buy?o.from:o.to))+'</small></div><div><b>'+esc(dateLabel(w,o.start))+'</b><small>'+esc(cash(o.fee))+' bruto</small></div></div>').join('');
  return '<div id="plAgreements">'+panel('Getekende transfers',items(x.incoming,true)+items(x.outgoing,false)+
   row('Selectie bij heropening',t.roster.length+' → '+group.length)+
   (x.incoming.length?row('Gereserveerd incl. tekengeld',cash(x.paid))+row('Nieuw weekloon vanaf aansluiting','+'+cash(x.weekly)):'')+
   (x.outgoing.length?row('Te ontvangen vóór clausules',cash(sum(x.outgoing.map(o=>o.fee)))):'')+
   quiet('Tot de overstap betaalt de huidige club het loon en kan zij de speler opstellen. Een blessure verandert de afspraak niet.'))+'</div>';
 }
 const ability=(w,p)=>modWorldMarket.guess20(w,p,'potential').slice(0,2).join('–');
 const decline=(p)=>p.age>=30&&(p.development?.at(-1)?.after??0)<(p.development?.at(-1)?.before??0);
 const basis=a=>a.length<5?null:mean(a.map(overall).sort((a,b)=>b-a).slice(0,5));
 const parts=(w,t)=>{
  const d=modWorldRecruitment.depth12(w,t);
  const items=[['Veldspelers',5],['Wisselbehoefte',d.needSubs],['Uitval en vermoeidheid',d.cover],['Herstel tussen duels',d.rest],['Risico op uitval',d.contingencies],['Personeelsverloop',d.future]];
  const detail=items.map(([k,x])=>row(k,fmt(x,2))).join('');
  return '<details><summary>Hoe schat de staf de behoefte?</summary>'+detail+row('Totale raming',fmt(d.target,2))+
   '<p>De raming gebruikt het programma, de belastbaarheid en de voorkeuren van de trainer. Onderdelen zijn afgerond en kunnen veranderen. Een bod of blessure in de toekomst staat nooit vast.</p>'+
   row('Risicobereidheid',nfmt(100*d.plan.risk)+'/100')+row('Voorkeur voor rotatie',nfmt(100*d.plan.rotation)+'/100')+row('Jeugdgerichtheid',nfmt(100*d.plan.youth)+'/100')+row('Geschatte extra loonruimte per week',cash(d.wageRoom))+'</details>'
 };
 function alert(w){
  const t=w.teams[w.club],n=useful(w,t).length;
  const count=modWorldCareer.academy14.list(w,t).length;
  const before=w.day<17||w.day===17&&w.prepared!==17;
  const risk=n<5||before&&n<7;
  const timing=before?'De bond controleert de club op '+dateLabel(w,17)+'. Minimaal 5 inzetbare spelers nodig. '+(n<5?(w.day<=15?'Bied op tijd of bekijk je jeugdspelers. ':w.day===16?'Vraag vandaag antwoord of beoordeel je eigen jeugd. ':''):'Ook daarna mogen nieuwe spelers meedoen. '):'';

  if(!risk&&!(count&&w.day<=26))return '';
  return '<div class="plAlert"><div><b>'+esc(risk?warn(n):'Nieuwe jeugdlichting')+'</b><small>'+esc((risk?timing:'')+(count?count+' jeugdcontract'+(count===1?'':'en')+' te beoordelen.':'Bekijk je opties op de markt.'))+'</small></div>'+(risk?jump('Selectie','Planning','Planning ›'):jump('Scout','Jeugd','Jeugd ›'))+'</div>';
 }
 function academy(w,t){
  const group=modWorldCareer.academy14.list(w,t);
  const hint=t.absent9?.includes('academy')?'Je hebt nog geen jeugdopleiding.':w.academy14?'Je staf bekijkt de eerste lichting op dag 1.':'Eigen spelers kunnen ook buiten de transferperiode tekenen. Tot die tijd kunnen andere clubs hen benaderen tijdens de transferperiode.';
  return panel('Jeugdopleiding · '+group.length,'<p>'+esc(hint)+'</p>'+group.map(p=>'<div class="plAcademy"><div><b>'+esc(p.name)+'</b><small>'+p.age+' jaar · '+overall(p)+' nu · indicatie '+ability(w,p)+'</small></div>'+btn('academy14:inspect:'+esc(p.id),'Bekijk','tiny')+'</div>').join('')+btn('go15:Scout:Jeugd','Naar jeugdopleiding','primary'))
 }
 function outlook(w,t){
  const {depart,arrivals}=after14(w,t);
  const rows=calendar(w,t).slice(0,6),roster=t.roster.map(p=>{
   const history=(p.med12?.recent||[]).filter(x=>x.minutes>0),mins=sum(history.map(x=>x.minutes));
   // Preserve the difference between observed use and minutes. A player
   // with zero contacts in his appearances has zero measured expenditure.
   const load=mins?sum(history.map(x=>x.effort))*90/mins:null;
   const medical=modWorldTraining.health21.interval14(t,p,w.day);
   return {p,medical,fit:p.fit,load,day:w.day};
  });
  const avg=mean(roster.filter(x=>x.load!=null).map(x=>x.load));
  for(const p of arrivals)roster.push({p,medical:{low:0,estimate:0,high:p.unfit14?Infinity:0},fit:100,load:null,day:164});
  let prev=null;
  const view=rows.map(f=>{
   const pool=[];let early=0,late=0;
   for(const a of roster){
    const p=a.p;
    if(p.projected14?f.day<164:depart.has(p.id)&&f.day>=164)continue;
    // Infer a recovery rate from observable data. No hidden injury rolls.
    const start=Math.max(a.day,w.day+a.medical.estimate);
    const otherwise=modWorldEmergency.playable({...w,day:f.day},t,{...p,injuredUntil:0});
    if(otherwise&&f.day>=w.day+a.medical.low)early++;
    if(otherwise&&f.day>=w.day+a.medical.high)late++;
    const pace=(2.12+.043*p.stamina+.055*modWorldFacilities.upgrades(t,'training')+.076*modWorldFacilities.upgrades(t,'medical'))/(1+Math.max(0,p.age-27)*.015);
    a.fit=Math.min(100,a.fit+Math.max(0,f.day-start)*pace);
    a.day=f.day;
    if(otherwise&&!p.unfit14&&f.day>=w.day+a.medical.estimate)pool.push(a);
   }
   pool.sort((a,b)=>overall(modCorePlayers.effective12({...b.p,fit:b.fit}))-overall(modCorePlayers.effective12({...a.p,fit:a.fit})));
   const ready=pool.filter(x=>x.fit>=90).length,n=pool.length;
   const gap=prev==null?null:f.day-prev;prev=f.day;
   if(n>=5)for(const a of pool.slice(0,5)){
    const cost=a.load??avg??modCorePlayers.kickCost12(.85)*(w.perHalf||20)/5*(1.34-.0066*a.p.stamina);
    a.fit=Math.max(0,a.fit-cost*a.fit/100);
   }
   return '<div class="plDate"><div><b>'+esc(name(f.h===t.id?f.a:f.h))+'</b><small>'+esc(dateLabel(w,f.day))+' · '+esc(fixtureName(f))+(gap==null?'':' · '+gap+' d later')+'</small></div><div><b class="'+(n<5?'danger':'')+'">'+(early===late?n:late+'–'+early)+' inzetbaar</b><small>'+ready+' ≥ 90% fit</small></div></div>';
  }).join('');
  const advice=t.roster.map(p=>[p,modWorldTraining.health21.advice(w,t,p)]).filter(([p,a])=>!modWorldEmergency.playable(w,t,p)||a.warning||a.rehab||p.fit<90);
  return panel('Volgende wedstrijden',view?view+'<details><summary>Uitgangspunten van de prognose</summary><p>Een bereik geeft het verschil tussen vroege en late terugkeer volgens de medische staf. Voor de fitheid gebruiken we het midden van die periode. Voor latere duels schatten we herstel en verbruik bij inzet van de vijf sterkste beschikbare spelers op dat moment. We gebruiken hun recente belasting of, zonder metingen, een teamgemiddelde of een schatting uit de speeltijd en conditie. 90% is alleen een grens voor dit overzicht. Een nieuwe speler telt pas bij aansluiting mee. We nemen een fitte start aan, behalve bij een zichtbare blessure. Dan telt hij alleen in de bovengrens mee omdat zijn hersteltijd onbekend is. Nieuwe oproepen, uitval en wissels kunnen de prognose veranderen.</p></details>':quiet('Nog geen volgende wedstrijd bekend.'))+
   panel('Medische aandacht',advice.length?advice.map(([p,a])=>'<button class="plFocus" data-act="player:'+t.roster.indexOf(p)+':Fitheid"><b>'+esc(p.name)+' · '+nfmt(p.fit)+'%</b><small>'+esc(p.suspended20>w.day?'Geschorst':awayOnDuty(w,p)?'Interlandreis':!a.cleared?a.estimate:a.warning||'Nog niet volledig hersteld')+'</small></button>').join(''):quiet('Geen actuele aandachtspunten.'));
 }
 function balance(w,t){
  const pool=useful(w,t),five=pool.slice(0,5),others=pool.slice(5);
  const payroll=modWorldFinance.playerCost11(w,t).weekly;
  const line=(key,a,b,sign='')=>{
   const high=Math.max(1,a??0,b??0);
   const one=(v,which)=>'<span class="plBar '+which+'"><i style="width:'+Math.round(100*(v??0)/high)+'%"></i></span>';
   return '<div class="plScale"><span>'+esc(key)+'</span><b>'+fmt(a)+(a==null?'':sign)+'</b><b>'+fmt(b)+(b==null?'':sign)+'</b>'+
    '<div aria-hidden="true">'+one(a,'plXI')+one(b,'plRes')+'</div></div>';
  };
  const average=(list,k)=>mean(list.map(p=>k==='fit'?p.fit:k==='time'?modCorePlayers.effective12(p).time:modCorePlayers.effective12(p)[k]));
  const measures={power:'Kracht',aim:'Precisie',mass:'Massa',stamina:'Conditie',time:'Bedenktijd',fit:'Fitheid'};
  const values=Object.entries(measures).map(([k,n])=>line(n,average(five,k),average(others,k),k==='time'?' s':k==='fit'?'%':'')).join('');
  const profiles=Array.from(new Set(t.roster.map(p=>p.profile)));
  const coverage=profiles.map(key=>{
   const list=pool.filter(p=>p.profile===key);
   return row(key,list.length===0?'Niemand inzetbaar':list.length===1?list[0].name:list.length+' inzetbaar');
  }).join('');
  const top=t.roster.slice().sort((a,b)=>pay(b)-pay(a)).slice(0,3);
  const per=payroll>0?nfmt(sum(top.map(pay))*100/payroll)+'%':'—';
  const recent=t.roster.filter(p=>p.development?.length);
  const change=recent.map(p=>p.development.at(-1)).map(x=>x.after-x.before);
  const pros=t.roster.filter(p=>p.age<=22&&modWorldMarket.guess20(w,p,'potential')[2]>overall(p));
  return '<details class="plBalance"><summary>Balans tussen basis en bank</summary>'+
   (five.length===5?'<div class="plScale plCaption"><span>Gemiddeld</span><b>Basis</b><b>Bank</b></div>'+values+
    '<small>De eerste vijf inzetbare spelers in je huidige volgorde en alle inzetbare alternatieven. Elk balkenpaar vergelijkt één eigenschap bij de huidige fitheid. Bedenktijd is de bijdrage per speler.</small>':
    quiet('Je kunt nu geen volledig vijftal opstellen.'))+
   '<h3>Beschikbare profielen</h3>'+(coverage||quiet('Je hebt nog geen spelers onder contract.'))+
   row('Aandeel drie hoogste lonen',per)+
   row('Tot en met 22 jaar met ingeschatte groeiruimte',pros.length)+
   (pros.length?'<p>'+players(pros)+'</p>':'')+
   (recent.length?row('Laatste gemeten ontwikkeling',change.filter(n=>n>0).length+' gestegen · '+change.filter(n=>n<0).length+' gedaald'):'')+
   '<small>Een profiel is geen verplichte positie. De loonverdeling telt je eigen deel van gedeelde lonen. Ontwikkeling blijft onzeker.</small></details>';
 }
 function horizon(w,t){
  const {group}=after14(w,t),returned=modWorldLoans.onLoan22(w,t);
  const next=modWorldRecruitment.squad42(w,t,1).players;
  const due=group.filter(p=>!p.loan&&p.contract===1),ends=t.roster.filter(p=>p.loan&&!p.loan.must28),away=group.filter(p=>p.mood17?.state===3||p.mood17?.request==='Transfer'||p.exit20);
  const short=[...ends,...returned].filter(p=>p.loan?.end42);
  const open=w.offers.filter(o=>o.state!=='done'),out=new Set(modWorldIncoming.all28(w).map(x=>x.id)).size;
  // Only public or staff-observable indicators. Never call the retirement draw here.
  const exitRisk=group.filter(p=>!p.loan&&(p.age>=35||p.age>=31&&(decline(p)||p.rel21?.ask==='retire'||p.rel21?.stay===w.year)));
  const info=(title,list)=>list.length?'<h3>'+title+' · '+list.length+'</h3><p>'+players(list)+'</p>':'';
  return panel('Na de transferperiode',row('Zonder verdere deals',quantity(group.length,'speler'))+row('Open biedingen op spelers',open.length)+row('Bod op eigen speler',out?'Ja':'Nee')+
   (open.length||out?quiet('Als alle open biedingen slagen · '+quantity(group.length+open.length-out,'speler')+'. Elke onderhandeling kan mislukken.'):'')+
   info('Vertrekwens of vertrekclausule',away)+
   short.map(p=>row(p.name,(p.loan.owner===t.id?'Terug op ':'Einde huur op ')+dateLabel(w,p.loan.end42))).join('')+
   '<h3>Volgend seizoen</h3>'+row('Doorlopend contract',quantity(next.length,'speler'))+row('Vast weekloon',cash(sum(next.map(wage))))+row('Per volledig seizoen',cash(52*sum(next.map(wage))))+
   info('Contract loopt af',due)+info('Einde inkomende huur',ends.filter(p=>!p.loan.end42))+info('Verhuurd, kan terugkeren',returned.filter(p=>!p.loan.must28&&!p.loan.end42))+info('Oudere spelers met recente terugval',next.filter(decline))+
   info('Loopbaaneinde bespreken',exitRisk)+(exitRisk.length?quiet('Op grond van leeftijd, recente ontwikkeling of een gesprek. Ook iemand met een doorlopend contract kan stoppen.'):'')+
   '<p>Gebaseerd op getekende afspraken en terugkeer na huur. Opties, nieuwe contracten, pensionering, divisiewissels en toekomstige jeugdinstroom blijven onzeker.</p>'+
   '<div class="actions">'+jump('Selectie','Contracten','Naar contracten')+jump('Transfers','Markt','Transfermarkt')+'</div>');
 }
 function scenario(w,t){
  const kids=modWorldCareer.academy14.list(w,t);
  const source=[...modUiMarketFilters.watchedPlayers(w).filter(x=>x.owner!==t.id&&!x.p.loan&&!modWorldMarket.agreement14(w,x.p)),...w.free.map(p=>({p,owner:'free'}))];
  const optionsById=new Map(source.map(x=>[x.p.id,x]));
  for(const p of kids)optionsById.set(p.id,{p,owner:'academie'});
  const pick=[['','Niemand'],...Array.from(optionsById.values()).sort((a,b)=>a.p.name.localeCompare(b.p.name)).map(({p,owner})=>[p.id,p.name+' · '+(owner==='academie'?'Jeugd':owner==='free'?'Vrij':name(owner))])];
  return '<div id="plTest"><p>Probeer een combinatie uit. Je selectie en je kas blijven ongewijzigd.</p>'+
   options14('plType','Scenario',[['absent','Tijdelijk afwezig'],['sell','Verkopen'],['loan','Verhuren'],['end','Volgend seizoen zonder verlenging']],'absent')+
   '<div id="plShareRow" hidden>'+options14('plShare','Loon voor rekening van huurder',[['0.5','50%'],['0.75','75%'],['1','100%']],'0.75')+'</div>'+
   '<details><summary>Spelers kiezen · <span id="plCount">0</span></summary>'+t.roster.map((p,i)=>'<label class="plTick"><input type="checkbox" data-pl-index="'+i+'">'+esc(p.name)+'</label>').join('')+'</details>'+
   options14('plAdd','Versterking uit opleiding, vrije markt of shortlist',pick,'')+
   options14('plMove','Sportief vooruitzicht',[['stay','Huidig niveau'],...(t.division>0?[['up','Promotie']]:[]),...(t.division<4?[['down','Degradatie']]:[]),['euro','Europees groepsprogramma']],'stay')+
   '<div id="plResult" aria-live="polite"></div></div>';
 }
 function calculation(w,t){
  const kind=$('#plType').value,move=$('#plMove').value,newId=$('#plAdd').value,next=kind==='end';
  const share=Number($('#plShare').value);
  $('#plShareRow').hidden=kind!=='loan';
  const matches=calendar(w,t),kids=modWorldCareer.academy14.list(w,t),mine=kids.find(p=>p.id===newId);
  let picked=[];
  for(const el of document.querySelectorAll('[data-pl-index]')){
   const p=t.roster[+el.dataset.plIndex];
   el.disabled=kind!=='absent'&&(!!p.loan||!!modWorldMarket.agreement14(w,p)||next&&p.contract!==1||
    kind==='loan'&&p.contract===1&&(!modWorldMarket.windowOpen(w)||w.day>=modWorldLoans.halfLoanEnd42(w)));
   if(el.disabled)el.checked=false;
   if(el.checked)picked.push(p);
  }
  $('#plCount').textContent=picked.length;
  const extra=mine?{p:mine,owner:'academie'}:modUiMarketFilters.watchedPlayers(w).find(x=>x.p.id===newId)||{owner:'free',p:w.free.find(p=>p.id===newId)};
  const q=extra.p&&!mine?marketQuote(w,extra.owner,extra.p,false):null;
  const additions=extra.p?[mine||estimate14(w,extra.p,q.weekly,3)]:[];
  const clubBuy=extra.p&&!mine&&extra.owner!=='free';
  const deferred=!modWorldMarket.windowOpen(w)&&(clubBuy||picked.length&&['sell','loan'].includes(kind));
  const future=next||deferred;
  const planned=future?after14(w,t).group:t.roster;
  const other=modWorldLoans.onLoan22(w,t);
  // Expiring agreements not selected in this scenario continue at today's
  // salary by assumption, never by a write to the real agreement.
  const baseline=next?[...planned.filter(p=>!p.loan),...other.filter(p=>p.contract>1)]:planned;
  const changed=baseline.filter(p=>!picked.includes(p)).concat(additions);
  const nextCheck=(epoch16({year:w.year+1})-epoch16(w))/86400000+17;
  const canPlay=p=>{
   if(!future)return !p.unfit14&&modWorldEmergency.playable(w,t,p);
   // Next-season availability is a projection. The external player's
   // medical records are not accessible to the hiring club.
   const check=next?nextCheck:164;
   if(p.suspended20>check||w.nationalCamp?.end>=check&&modWorldInternationalDuty.awayOnDuty(w,p))return false;
   if(p.projected14)return !p.unfit14;
   return w.day+modWorldTraining.health21.interval14(t,p,w.day).estimate<=check;
  };
  const fit=changed.filter(canPlay),starting=baseline.filter(canPlay);
  const outNow=additions.length&&!fit.includes(additions[0]);
  const delta=move==='up'?1:move==='down'?-1:0;
  const adjustment=p=>p.terms20?.adjust?modWorldDeals.euros17(wage(p)*(1+delta*.12)):wage(p);
  const paid=kind==='absent'?baseline.concat(additions):changed;
  const retained=kind==='loan'?sum(picked.map(p=>adjustment(p)*(1-share))):0;
  const short=kind==='loan'?picked.filter(p=>p.contract===1):[];
  const restored=sum(short.map(p=>adjustment(p)*share));
  const week=sum(paid.map(p=>adjustment(p)*(next?1:p.loan?.share??1)))+retained+(next?0:sum(other.map(p=>adjustment(p)*(1-p.loan.share))));
  const current=budgetForecast(w,t).weekly;
  const sign=q?.cost||0,proceeds=kind==='sell'?sum(picked.map(value)):kind==='loan'?sum(picked.map(p=>modWorldLoans.loanFee12(w,p,share))):0;
  const bonus=move==='up'?sum(paid.map(p=>p.terms20?.promotion||0)):0;
  const tier=t.division-delta;
  const base=modWorldFinance.marketIncome(w,t,tier,true)-modWorldFinance.marketIncome(w,t,t.division,true);
  const diff=(a,b)=>a+' → '+b;
  const estimated=next?modWorldCompetitions.leagueDays:matches.map(f=>f.day),dates=[...estimated];
  if(move==='euro')for(const d of modWorldCompetitions.euDays.slice(0,3))if((next||d>=w.day)&&!matches.some(f=>!next&&f.type==='euro'&&f.day===d))dates.push(d);
  dates.sort((a,b)=>a-b);
  const tight=dates.filter((d,i)=>i&&d-dates[i-1]<7).length;
  const names=picked.map(p=>p.name);
  const net=x=>(x>.0005?'+':'')+cash(x);
  const structure=fit.filter(p=>p.age<=22).length;
  const wageShare=week>0?100*sum(paid.map(p=>adjustment(p)*(next?1:p.loan?.share??1)).sort((a,b)=>b-a).slice(0,3))/week:0;
  $('#plResult').innerHTML=(names.length?quiet(esc(names.join(' · '))):'')+
   (next?row('Onder contract bij dit scenario',diff(baseline.length,changed.length)):'')+
   (deferred&&!next?row('Nu inzetbaar',quantity(useful(w,t).length,'speler')):'')+
   row(next?'Verwacht inzetbaar bij inschrijving':deferred?'Raming op '+dateLabel(w,164):'Inzetbaar',diff(starting.length,fit.length))+row('Beste vijf · rating',diff(fmt(basis(starting)),fmt(basis(fit))))+
   row('Minuten per speler¹',diff(starting.length>=5?nfmt(450/starting.length):'—',fit.length>=5?nfmt(450/fit.length):'—'))+
   row('Weekloon',cash(week))+(short.length?
    row('Weekloon bij terugkeer',cash(week+restored))+quiet('Terug op '+dateLabel(w,modWorldLoans.halfLoanEnd42(w))+' · '+players(short)):
    row('Loonkosten per jaar · verschil',net(52*(week-current))))+
   row('Verandering in je saldo bij deze overstap',net(proceeds-sign-bonus))+
   (kind==='loan'?quiet('Raming met de gebruikelijke huursom. Meer speelkansen en voldoende loonbesparing kunnen bij een concreet bod leiden tot huur zonder vergoeding.'):'')+
   '<details><summary>Verdeling in dit scenario</summary>'+row('Spelers tot en met 22 jaar',structure)+row('Beschikbare profielen',new Set(fit.map(p=>p.profile)).size)+row('Aandeel drie hoogste lonen',week>0?nfmt(wageShare)+'%':'—')+
   (kind==='loan'?row('Loon dat je blijft betalen',cash(retained)+' per week'):'')+
   '<small>De drie hoogste lonen van de beoogde groep als deel van alle verwachte loonkosten, inclusief het aandeel dat je voor verhuurde spelers blijft betalen.</small></details>'+
   (delta?row('Verandering basisinkomsten',cash(base)):'')+(move==='euro'?row('Tussenpozen korter dan 7 dagen',tight):'')+
   '<p class="plRisk">'+esc(warn(fit.length))+'</p>'+
   (deferred?quiet('Koop en verkoop kun je nu afspreken. De speler stapt pas op '+esc(dateLabel(w,164))+' over. De koper reserveert direct de koopsom en het tekengeld. De verkoper ontvangt de opbrengst bij de overstap. Huur kan alleen binnen de transferperiode.'):'')+
   (future&&planned.some(p=>p.unfit14)?quiet('Een vastgelegde aankoop is geblesseerd. Zolang de hersteldatum onbekend is, telt hij alleen mee voor het loon en het aantal contracten.'):'')+
   (outNow?quiet('De kandidaat is '+(extra.p.injuredUntil>w.day?'geblesseerd':extra.p.suspended20>w.day?'geschorst':'op interlandreis')+'. Het contract telt mee, de speler is buiten de inzetbare groep gelaten.'):'')+
   (q?quiet('Gerichte schatting · '+esc(q.tag||'akkoord onzeker')+'. Rating via scouting.'):mine?quiet(esc(modWorldCareer.academy14.reason(w,t,mine)||'Rekenvoorbeeld met het aangegeven loon. De speler moet nog instemmen.')):'')+
   (next?quiet('Overige aflopende contracten tegen het huidige loon verlengd. Huur eindigt. De raming gebruikt het verwachte herstel bij eigen spelers. Het herstel van een externe geblesseerde blijft onzeker.'):'')+
   (['loan','sell'].includes(kind)&&picked.length?quiet('Bruto indicatie vóór clausules. Verkoop tegen marktwaarde, verhuur tegen de berekende huursom. Voor een echte deal gelden de inschrijfregels.'):'')+
   (move==='euro'?quiet('Alleen de gepubliceerde groepsdata binnen deze kalender. Geen doorrekening van premies of een volgende ronde.'):'')+
   '<small>¹ Bij gelijke verdeling van 450 spelersminuten. In een duel kunnen hoogstens twee reserves invallen.</small>';
 }
 function view(w){
  const t=w.teams[w.club],d=modWorldRecruitment.depth12(w,t),n=useful(w,t).length;
  const next=modWorldRecruitment.squad42(w,t,1),youth=modWorldCareer.academy14.list(w,t).length;
  return '<div class="plView">'+panel('Selectieplanning',totals(number14('Inzetbaar',n+' / '+t.roster.length),number14('Wissels',Math.min(2,Math.max(0,n-5))+' / 2'),number14('Advies staf',Math.ceil(d.target)))+
   '<p class="plRisk">'+warn(n)+'. '+(next.missing?'Voor volgend seizoen kom je nog '+quantity(next.missing,'speler')+' tekort.':'Volgend seizoen zijn er al '+next.players.length+' spelers vastgelegd.')+'</p>'+
   '<div class="actions">'+jump('Selectie','Contracten','Contracten')+jump('Transfers','Markt','Spelers zoeken')+jump('Scout','Jeugd','Jeugd · '+youth)+'</div>'+coverage42(w,t))+
   agreements14(w,t)+topics('planning',[
    ['Na de transferperiode',horizon(w,t)],['Wat als…',panel('Reken je plan door',scenario(w,t))],
    ['Jeugdopleiding',academy(w,t)],['Wedstrijden en herstel',outlook(w,t)],
    ['Advies van de staf',parts(w,t)+balance(w,t)]
   ])+'</div>';
 }
 function compare(w){
  const t=w.teams[w.club],rivals=Object.values(w.teams).filter(x=>x!==t&&!x.insolvent22).sort((a,b)=>
   (a.country!==t.country)-(b.country!==t.country)||(a.division!==t.division)-(b.division!==t.division)||a.name.localeCompare(b.name,'nl'));
  const opts=t.roster.map(p=>[p.id,p.name+' · '+overall(p)]);
  const pair=t.roster.length>=2?'<div class="plPair">'+options14('plLeft','Speler 1',opts,opts[0][0])+options14('plRight','Speler 2',opts,(opts[5]||opts[1])[0])+'</div><div id="plDuel"></div>':quiet('Kies twee spelers zodra je minstens twee contracten hebt.');
  return '<div class="plView plGrid"><div>'+panel('Spelers vergelijken',pair)+'</div><div>'+panel('Selecties vergelijken',options14('plRival','Tegenstander',rivals.map(x=>[x.id,x.name+' · '+x.country]),rivals[0]?.id)+'<div id="plClubs"></div>')+'</div></div>';
 }
 function table14(titles,rows){
  return '<table class="plTable"><thead><tr><th scope="col">Kenmerk</th>'+titles.map(n=>'<th scope="col">'+esc(n)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([k,a,b,em])=>'<tr'+(em?' class="plStrong"':'')+'><th scope="row">'+esc(k)+'</th><td>'+esc(a)+'</td><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table>';
 }
 function duel(w,t){
  const pair=[$('#plLeft'),$('#plRight')].map(e=>t.roster.find(p=>p.id===e.value));
  if(!pair.every(Boolean))return;
  const items=pair.map(p=>{
   const e=modCorePlayers.effective12(p),a=modWorldTraining.health21.advice(w,t,p),m=modWorldDeals.relations21.summary(w,t,p),s=modWorldCareer.usage14.summary(w,p,w.year,t.id);
   const injury=p.med12?.injuries||[];
   const last=p.development?.at(-1);
   return {
    'Inzetbaar':modWorldEmergency.playable(w,t,p)?'Ja':'Nee','Fitheid':nfmt(p.fit)+'%','Rating nu':overall(e),'Volledig fit':overall(p),'Kracht nu':fmt(e.power),'Precisie nu':fmt(e.aim),
    'Massa':p.mass,'Conditie':p.stamina,'Bedenktijd':fmt(e.time,2)+' s','Vrij bereik':freeRange(e.speed)+'%',
    'Medisch':a.cleared?a.phrase:a.estimate,'Blessures':injury.length,'Blessuredagen¹':sum(injury.slice(a.cleared?0:1).map(x=>x.days)),
    'Profiel':p.profile,'Leeftijd':p.age,'Ontwikkeling':ability(w,p),'Laatste seizoen':last?last.before+' → '+last.after:'—',
    'Basisplaatsen':s.starts,'Invalbeurten':s.subIn,'Speeltijd':s.available?modCoreMatchStats.minuteText21(s.minutes)+' / '+modCoreMatchStats.minuteText21(s.available)+'′':'—',
    'Goals':squad14.perf(w,t,p).goals??'—','Inzet':m.actual,'Afspraak':m.contract,'Tevreden':nfmt(m.score)+'/100',
    'Waarde':cash(value(p)),'Eigen loonlast per week':cash(pay(p)),'Contract':p.loan?'Huur':quantity(p.contract,'seizoen','seizoenen')
   };
  });
  const skillKeys=[['power','Kracht'],['aim','Precisie'],['mass','Massa'],['stamina','Conditie']];
  const diff=skillKeys.map(([k,label])=>{
   const [a,b]=pair.map(p=>p[k]),delta=a-b;
   return '<div><b style="--pct:'+a+'%" class="'+(delta>0?'wins31':'')+'">'+a+'</b><span>'+label+'</span><b style="--pct:'+b+'%" class="'+(delta<0?'wins31':'')+'">'+b+'</b></div>'
  }).join('');
  $('#plDuel').innerHTML='<div class="diff31"><div><strong>'+esc(pair[0].name)+'</strong><span>100% fit</span><strong>'+esc(pair[1].name)+'</strong></div>'+diff+'</div><details><summary>Fitheid, prestaties en contract</summary>'+table14(pair.map(p=>p.name),Object.keys(items[0]).map(k=>[k,...items.map(x=>x[k]),k==='Rating nu']))+
   '<p>De rating nu gebruikt kracht en precisie bij de actuele fitheid. Massa en conditie blijven gelijk. De bedenktijd is de individuele bijdrage aan de ploeg.</p><small>¹ Som van de afgesloten blessures in dagen. Speelminuten tellen voor officiële clubduels sinds de update.</small>';
 }
 function rivals(w,t){
  const other=w.teams[$('#plRival').value];if(!other)return;
  const data=[t,other].map((club,index)=>{
   const roster=club.roster,est=(p,k)=>modWorldMarket.guess20(w,p,k)[2],list=roster.map(p=>est(p,'rating')).sort((a,b)=>b-a);
   const best=n=>list.length>=n?mean(list.slice(0,n)):null;
   const bench=mean(list.slice(5));
   const dates=calendar(w,club),cluster=dates.filter((g,i)=>i&&g.day-dates[i-1].day<7);
   const cost=sum(roster.map(p=>index?modCorePlayers.scale11(est(p,'rating')):pay(p)))+(index?0:sum(modWorldLoans.onLoan22(w,club).map(p=>wage(p)*(1-p.loan.share))));
   const worth=sum(roster.map(p=>{
    if(!index)return value(p);
    const v=est(p,'rating');
    return value({aim:v,power:v,stamina:v,mass:v,age:p.age,contract:p.contract,potential:est(p,'potential')});
   }));
   return {'Selectie':list.length,'Inzetbaar':index?'Onbekend':useful(w,t).length,'Gemiddelde':fmt(mean(list)),'Beste vijf':fmt(best(5)),'Beste zeven':fmt(best(7)),'Reserves':fmt(bench),'Verschil basis en bank':bench!=null?fmt(best(5)-bench):'—','Extra na 2 wissels':Math.max(0,list.length-7),
    'Gem. leeftijd':fmt(mean(roster.map(p=>p.age))),'Tot 23 jaar':roster.filter(p=>p.age<23).length,'23 t/m 29':roster.filter(p=>p.age>=23&&p.age<30).length,'30 en ouder':roster.filter(p=>p.age>=30).length,
    'Conditie':fmt(mean(roster.map(p=>est(p,'stamina')))),'Jong met groeiruimte':roster.filter(p=>p.age<23&&est(p,'potential')>est(p,'rating')).length,
    'Waarde':cash(worth),'Loon per week':cash(cost),'Komende duels':dates.length,'Minder dan 7 dagen ertussen':cluster.length};
  });
  $('#plClubs').innerHTML=table14([t.name,other.name+' *'],Object.keys(data[0]).map(k=>[k,...data.map(x=>x[k]),k==='Beste vijf']))+
   '<p>* Ratings, conditie en ontwikkeling bij de tegenstander volgen je scouting. Waarde en loonkosten zijn indicatief. De loonraming gebruikt het geschatte spelersniveau. Interne contractafspraken en medische gegevens blijven afgeschermd.</p><small>Reserves zijn alle spelers buiten de sterkste vijf. Een extra reserve verandert de kwaliteit van die vijf alleen als hij een van hen voorbijgaat.</small>';
 }
 function bind(w){
  const t=w.teams[w.club];
  if($('#plTest')){
   $('#plTest').onchange=()=>calculation(w,t);
   calculation(w,t);
  }
  if($('#plRival')){
   $('#plRival').onchange=()=>rivals(w,t);rivals(w,t);
   if($('#plLeft')){
    for(const [a,b] of [['#plLeft','#plRight'],['#plRight','#plLeft']]){
     $(a).onchange=()=>{
      if($(a).value===$(b).value)$(b).value=t.roster.find(p=>p.id!==$(a).value).id;
      duel(w,t);
     }
    }
    duel(w,t);
   }
  }
 }
 return {view,compare,bind,alert};
})();

