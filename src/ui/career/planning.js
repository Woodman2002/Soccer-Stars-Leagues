// A local choice between views. All forms remain mounted, so switching
// views never commits an offer or loses input in a planning scenario.
function topics(key,items){
 const choices=items.filter(([,body])=>body);
 if(!choices.length)return '';
 const id=i=>key+'-'+i;
 return '<section class="topics" data-topics="'+key+'"><div class="topicChoices">'+choices.map(([title],i)=>
  '<button type="button" aria-controls="'+id(i)+'" aria-pressed="false">'+esc(title)+'</button>').join('')+'</div>'+
  choices.map(([title,body],i)=>'<section id="'+id(i)+'" aria-label="'+esc(title)+'" hidden'+(key==='planning'?' data-planning="'+body+'"':'')+'>'+(key==='planning'?'':body)+'</section>').join('')+'</section>';
}
function mountPlanning346(pane){
 const key=pane?.dataset.planning;
 if(!key)return;
 pane.innerHTML=planning14.detail(w,key);
 delete pane.dataset.planning;
 if(key==='scenario')planning14.bind(w);
}
function bindTopics(){
 for(const area of document.querySelectorAll('[data-topics]')){
  const choices=area.querySelectorAll(':scope > .topicChoices > button');
  for(const node of choices)node.onclick=()=>{
   const select=node.getAttribute('aria-pressed')!=='true';
   for(const b of choices){
    const show=b===node&&select;
    b.setAttribute('aria-pressed',String(show));
    const pane=document.getElementById(b.getAttribute('aria-controls'));
    if(show)mountPlanning346(pane);
    pane.hidden=!show;
   }
  };
 }
}
const planning14=(()=>{
 const forecast=modUiTransferTerms.squadOutlook;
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
 const warn=n=>n<5?'Geen geldig vijftal. Je mist '+quantity(5-n,'speler'):
  n===5?'Geen wisselspelers beschikbaar':n===6?'Eén wissel mogelijk':'Twee wissels mogelijk';
 const useful=(w,t)=>t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const calendar=(w,t)=>w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 // The agreed transfer is distinct from projected match-day availability.
 function after14(w,t){
  return {deals:modWorldMarket.commitments14(w,t),group:modWorldRecruitment.squad42(w,t,'window').players};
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
 const ability=(w,p)=>modUiTransferTerms.grade20(w,p,'potential');
 const decline=(p)=>p.age>=30&&(p.development?.at(-1)?.after??0)<(p.development?.at(-1)?.before??0);
 const basis=a=>a.length<5?null:mean(a.map(overall).sort((a,b)=>b-a).slice(0,5));
 const parts=(w,t)=>{
  const d=modWorldRecruitment.depth12(w,t);
  const items=[['Veldspelers',5],['Wisselbehoefte',d.needSubs],['Uitval en vermoeidheid',d.cover],['Herstel tussen duels',d.rest],['Risico op uitval',d.contingencies],['Personeelsverloop',d.future]];
  const detail=items.map(([k,x])=>row(k,fmt(x,2))).join('');
  return '<details><summary>Hoe schat de staf de behoefte?</summary>'+detail+row('Totale raming',fmt(d.target,2))+
   '<p>De staf rekent altijd op vijf starters en twee wissels, ook als de optelsom lager uitvalt. Het programma en de belasting kunnen om meer spelers vragen. De onderdelen zijn afgerond.</p>'+
   row('Risicobereidheid',nfmt(100*d.plan.risk)+'/100')+row('Voorkeur voor rotatie',nfmt(100*d.plan.rotation)+'/100')+row('Jeugdgerichtheid',nfmt(100*d.plan.youth)+'/100')+row('Geschatte extra loonruimte per week',cash(d.wageRoom))+'</details>'
 };
 function academy(w,t){
  const group=modWorldCareer.academy14.list(w,t);
  const hint=t.absent9?.includes('academy')?'Je hebt nog geen jeugdopleiding.':w.academy14?'Je staf bekijkt de eerste lichting op '+fullDay49(w,w.year,1)+'.':
   banned(t,w.year)||t.watch11?.level>=3||modWorldCoachFinance.arrears45(w,t)?'Een eerste profcontract moet wachten. Bekijk bij Financieel toezicht wat de club eerst moet regelen.':
   'Eigen spelers kunnen ook buiten de transferperiode tekenen. Tot die tijd kunnen andere clubs hen benaderen tijdens de transferperiode.';
  return panel('Jeugdopleiding · '+group.length,'<p>'+esc(hint)+'</p>'+group.map(p=>'<div class="plAcademy"><div><b>'+esc(p.name)+'</b><small>'+p.age+' jaar · '+overall(p)+' nu · indicatie '+ability(w,p)+'</small></div>'+btn('academy14:inspect:'+esc(p.id),'Bekijk','tiny')+'</div>').join('')+btn('go15:Scout:Jeugd','Naar jeugdopleiding','primary'))
 }
 function outlook(w,t){
  const loadById=new Map();
  const rows=calendar(w,t).slice(0,6),roster=t.roster.map(p=>{
   const history=(p.med12?.recent||[]).filter(x=>x.minutes>0),mins=sum(history.map(x=>x.minutes));
   // Preserve the difference between observed use and minutes. A player
   // with zero contacts in his appearances has zero measured expenditure.
   const load=mins?sum(history.map(x=>x.effort))*90/mins:null;
   return {p,fit:p.fit??100,load,day:w.day};
  });
  const avg=mean(roster.filter(x=>x.load!=null).map(x=>x.load));
  for(const a of roster)loadById.set(a.p.id,a);
  let prev=null;
  const view=rows.map(f=>{
   const snapshot=forecast.at(w,t,f.day),pool=[];
   const early=snapshot.possible.length,late=snapshot.certain.length;
   for(const p of snapshot.ready){
    let a=loadById.get(p.id);
    if(!a){
     a={p,fit:p.fit??100,load:null,day:f.day};
     loadById.set(p.id,a);
    }
    a.fit=Math.min(100,a.fit+forecast.recovery(w,t,p,a.day,f.day));
    a.day=f.day;
    pool.push(a);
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
  return panel('Volgende wedstrijden',view?view+'<details><summary>Uitgangspunten van de prognose</summary><p>Een bereik geeft het verschil tussen vroege en late terugkeer volgens de medische staf. Voor de fitheid gebruiken we het midden van die periode. Voor latere duels schatten we herstel en verbruik bij inzet van de vijf sterkste beschikbare spelers op dat moment. We gebruiken hun recente belasting of, zonder metingen, een teamgemiddelde of een schatting uit de speeltijd en conditie. 90% is alleen een grens voor dit overzicht. Alleen getekende afspraken tellen mee. Bij korte huur verhuist de speler vanaf de terugkeerdag terug naar de verhuurder. Voor een aanwinst gebruiken we de waarneming van de scout. Zijn eventuele blessure blijft onzeker tot de overdracht. Nieuwe oproepen, uitval en wissels kunnen de prognose veranderen.</p></details>':quiet('Nog geen volgende wedstrijd bekend.'))+
   panel('Medische aandacht',advice.length?advice.map(([p,a])=>'<button class="plFocus" data-act="player:'+t.roster.indexOf(p)+':Fitheid"><b>'+esc(p.name)+' · '+modUiShared.fitness49(p.fit)+'%</b><small>'+esc(p.suspended20>w.day?'Geschorst':awayOnDuty(w,p)?'Interlandreis':!a.cleared?a.estimate:a.warning||'Nog niet volledig hersteld')+'</small></button>').join(''):quiet('Geen actuele aandachtspunten.'));
 }
 function balance(w,t){
  const pool=useful(w,t),five=pool.slice(0,5),others=pool.slice(5);
  const payroll=modWorldFinance.playerCost11(w,t).weekly;
  const line=(key,a,b,sign='')=>{
   const high=Math.max(1,a??0,b??0);
   const one=(v,which)=>'<span class="plBar '+which+'"><i style="width:'+Math.round(100*(v??0)/high)+'%"></i></span>';
   const number=n=>fmt(n,sign===' s'?2:1)+(n==null?'':sign);
   return '<div class="plScale"><span>'+esc(key)+'</span><b>'+number(a)+'</b><b>'+number(b)+'</b>'+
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
  const returned=modWorldLoans.onLoan22(w,t);
  const end=modWorldRecruitment.squad42(w,t,'window');
  const snapshot=forecast.at(w,t,end.day),group=snapshot.players;
  const {plan,ending:due}=forecast.summer(w,t),next=plan.players;
  // Same signed wages as the budget. A returning loan, a takeover
  // and a summer signing do not all start on the same payroll date.
  const budget=!w.custom&&!t.insolvent22&&w.strength?.[t.country]?modWorldFinance.commitment42(w,t):null;
  const first=budget?.rows.find(x=>x.year===w.year+1&&x.cover);
  const annual=first?.payroll??52*sum(next.map(wage));
  const division=budget?.outlook.field49?.division;
  const indexed=first?.level49&&division!=null&&division!==t.division?
   quiet('De raming houdt rekening met de loonafspraak bij '+(division<t.division?'promotie':'degradatie')+'. De definitieve indeling kan nog veranderen.'):'';
  const ends=t.roster.filter(p=>p.loan&&!p.loan.must28),away=group.filter(p=>p.mood17?.state===3||p.mood17?.request==='Transfer'||p.exit20);
  const short=[...ends,...returned].filter(p=>p.loan?.end42);
  const open=[...new Set(w.offers.filter(o=>o.state!=='done').map(o=>o.id))],out=new Set(modWorldIncoming.all28(w).map(x=>x.id)).size;
  // Only public or staff-observable indicators. Never call the retirement draw here.
  const exitRisk=group.filter(p=>!p.loan&&(p.age>=35||p.age>=31&&(decline(p)||p.rel21?.ask==='retire'||p.rel21?.stay===w.year)));
  const info=(title,list)=>list.length?'<h3>'+title+' · '+list.length+'</h3><p>'+players(list)+'</p>':'';
  return panel('Na de transferperiode',row('Onder contract op '+dateLabel(w,end.day),quantity(snapshot.players.length,'speler'))+
   row('Naar verwachting inzetbaar',forecast.range(snapshot))+forecast.stage('Verwachte opstelling',forecast.lineup(w,t,snapshot))+
   row('Open biedingen op spelers',open.length)+row('Bod op eigen speler',out?'Ja':'Nee')+
   (open.length||out?quiet('Als alle open biedingen slagen · '+quantity(snapshot.players.length+open.length-out,'speler')+'. Elke onderhandeling kan mislukken.'):'')+
   info('Vertrekwens of vertrekclausule',away)+
   short.map(p=>row(p.name,(p.loan.owner===t.id?'Terug op ':'Einde huur op ')+dateLabel(w,p.loan.end42))).join('')+
   '<h3>Volgend seizoen</h3>'+row('Doorlopend contract',quantity(next.length,'speler'))+row('Vast weekloon',cash(annual/52))+row('Per volledig seizoen',cash(annual))+indexed+
   info('Contract loopt af',due)+info('Einde inkomende huur',ends.filter(p=>!p.loan.end42))+info('Verhuurd, kan terugkeren',returned.filter(p=>!p.loan.must28&&!p.loan.end42))+info('Oudere spelers met recente terugval',next.filter(decline))+
   info('Loopbaaneinde bespreken',exitRisk)+(exitRisk.length?quiet('Op grond van leeftijd, recente ontwikkeling of een gesprek. Ook iemand met een doorlopend contract kan stoppen.'):'')+
   '<p>Gebaseerd op getekende afspraken en terugkeer na huur. Opties, nieuwe contracten, pensionering, divisiewissels en toekomstige jeugdinstroom blijven onzeker.</p>'+
   '<div class="actions">'+jump('Selectie','Contracten','Naar contracten')+jump('Transfers','Markt','Transfermarkt')+'</div>');
 }
 function scenario(w,t){
  const kids=modWorldCareer.academy14.list(w,t);
  const source=[...modUiMarketFilters.watchedPlayers(w).filter(x=>x.owner!==t.id&&!x.p.loan&&!modWorldMarket.agreement14(w,x.p)),...w.free.filter(p=>!modWorldMarket.agreement14(w,p)).map(p=>({p,owner:'free'}))];
  const optionsById=new Map(source.map(x=>[x.p.id,x]));
  for(const p of kids)optionsById.set(p.id,{p,owner:'academie'});
  const pick=[['','Niemand'],...Array.from(optionsById.values()).sort((a,b)=>a.p.name.localeCompare(b.p.name)).map(({p,owner})=>[p.id,p.name+' · '+(owner==='academie'?'Jeugd':owner==='free'?'Vrij':name(owner))])];
  return '<div id="plTest"><p>Probeer een combinatie uit. Je selectie en je kas blijven ongewijzigd.</p>'+
   options14('plType','Scenario',[['absent','Tijdelijk afwezig'],['sell','Verkopen'],['loan','Verhuren'],['end','Volgend seizoen zonder verlenging']],'absent')+
   '<div id="plShareRow" hidden>'+options14('plShare','Loon voor rekening van huurder',[['0.5','50%'],['0.75','75%'],['1','100%']],'0.75')+'</div>'+
   '<details><summary>Spelers kiezen · <span id="plCount">0</span></summary>'+t.roster.map((p,i)=>'<label class="plTick"><input type="checkbox" data-pl-index="'+i+'" data-pl-id="'+esc(p.id)+'">'+esc(p.name)+'</label>').join('')+'</details>'+
   options14('plAdd','Versterking uit opleiding, vrije markt of verlanglijst',pick,'')+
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
  const intake=mine?talent29.ask(w,t,t,mine):null;
  const additions=extra.p?[mine?{...mine,week17:intake.weekly??wage(mine)}:forecast.estimate(w,t,extra.p,q.weekly)]:[];
  const clubBuy=extra.p&&!mine&&extra.owner!=='free';
  const deferred=!next&&!modWorldMarket.windowOpen(w)&&(clubBuy||picked.length&&['sell','loan'].includes(kind));
  const future=next||deferred;
  const summer=next?forecast.summer(w,t):null;
  const check=next?(epoch16({year:w.year+1})-epoch16(w))/86400000+17:deferred?164:w.day;
  const planned=next?summer.plan.players:forecast.at(w,t,check).players;
  const other=modWorldLoans.onLoan22(w,t).filter(p=>p.loan.end42==null||p.loan.end42>check);
  // Only expiring contracts without a binding transfer are assumed
  // renewed in this particular comparison. Other cases use signed rights.
  const baseline=next?[...planned,...summer.ending]:planned;
  const remove=new Set(picked.map(p=>p.id));
  const changed=baseline.filter(p=>!remove.has(p.id)).concat(additions);
  const canPlay=p=>{
   const medical=forecast.status(w,t,p,check);
   return medical&&w.day+medical.estimate<=check;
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
  const sign=q?.cost??intake?.fee??0,proceeds=kind==='sell'?sum(picked.map(value)):kind==='loan'?sum(picked.map(p=>modWorldLoans.loanFee12(w,p,share))):0;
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
  $('#plResult').innerHTML=(names.length?quiet(names.join(' · ')):'')+
   (next?row('Al vastgelegd voor S'+summer.plan.year,quantity(planned.length,'speler'))+
    row('Bij verlenging van de rest',diff(baseline.length,changed.length)):'')+
   (deferred&&!next?row('Nu inzetbaar',quantity(useful(w,t).length,'speler')):'')+
   row(next?'Verwacht inzetbaar bij inschrijving':deferred?'Raming op '+dateLabel(w,164):'Inzetbaar',diff(starting.length,fit.length))+row('Beste vijf · rating',diff(fmt(basis(starting)),fmt(basis(fit))))+
   ((picked.length||additions.length)?forecast.delta(w,t,starting,fit,additions[0]):'')+
   row('Weekloon',cash(week))+(short.length?
    row('Weekloon bij terugkeer',cash(week+restored))+quiet('Terug op '+dateLabel(w,modWorldLoans.halfLoanEnd42(w))+' · '+short.map(x=>x.name).join(' · ')):
    row('Loonkosten per jaar · verschil',net(52*(week-current))))+
   row('Verandering in je saldo bij deze overstap',net(proceeds-sign-bonus))+
   (kind==='loan'?quiet('Raming met de gebruikelijke huursom. Meer speelkansen en voldoende loonbesparing kunnen bij een concreet bod leiden tot huur zonder vergoeding.'):'')+
   '<details><summary>Verdeling in dit scenario</summary>'+row('Spelers tot en met 22 jaar',structure)+row('Beschikbare profielen',new Set(fit.map(p=>p.profile)).size)+row('Aandeel drie hoogste lonen',week>0?nfmt(wageShare)+'%':'—')+
   (kind==='loan'?row('Loon dat je blijft betalen',cash(retained)+' per week'):'')+
   '<small>De drie hoogste lonen van de beoogde groep als deel van alle verwachte loonkosten, inclusief het aandeel dat je voor verhuurde spelers blijft betalen.</small></details>'+
   (delta?row('Verandering basisinkomsten',cash(base)):'')+(move==='euro'?row('Tussenpozen korter dan 7 dagen',tight):'')+
   '<p class="plRisk">'+esc(warn(fit.length))+'</p>'+
   (deferred?quiet('Koop en verkoop kun je nu afspreken. De speler stapt pas op '+esc(dateLabel(w,164))+' over. De koper reserveert direct de koopsom en het tekengeld. De verkoper ontvangt de opbrengst bij de overstap. Huur kan alleen binnen de transferperiode.'):'')+
   (future&&planned.some(p=>p.confidence!=null&&p.injuredUntil>w.day)?quiet('Een vastgelegde aankoop is geblesseerd. De verwachte herstelduur is een schatting van de scout.'):'')+
   (outNow?quiet('De kandidaat is '+(extra.p.injuredUntil>w.day?'geblesseerd':extra.p.suspended20>w.day?'geschorst':'op interlandreis')+'. Het contract telt mee, de speler is buiten de inzetbare groep gelaten.'):'')+
   (q?quiet('Gerichte schatting · '+(q.tag||'akkoord onzeker')+'. Rating via scouting.'):mine?quiet('Eigen jeugd · '+cash(intake.weekly??wage(mine))+' per week en '+cash(intake.fee)+' tekengeld. '+
    (modWorldCareer.academy14.reason(w,t,mine)||'De speler moet nog instemmen.')):'')+
   (next?quiet('De overige aflopende eigen contracten zijn in dit voorbeeld verlengd tegen het huidige loon. Vrijblijvende koopopties zijn niet gelicht. Verplichte overnames en getekende voorcontracten tellen mee. Pensioen en herstel blijven onzeker.'):'')+
   (['loan','sell'].includes(kind)&&picked.length?quiet('Bruto indicatie vóór clausules. Verkoop tegen marktwaarde, verhuur tegen de berekende huursom. Voor een echte deal gelden de inschrijfregels.'):'')+
   (move==='euro'?quiet('Alleen de gepubliceerde groepsdata binnen deze kalender. Geen doorrekening van premies of een volgende ronde.'):'')+
   (banned(t,w.year)&&additions.length?quiet('Er geldt een transferverbod. Dit plan kun je nu niet uitvoeren.'):'');
 }
 // Build the projection only when requested. Once mounted, the controls
 // remain live when the user compares two views of the same plan.
 function detail(w,key){
  const t=w.teams[w.club];
  if(key==='horizon')return horizon(w,t);
  if(key==='scenario')return panel('Reken je plan door',scenario(w,t));
  if(key==='academy')return academy(w,t);
  if(key==='outlook')return outlook(w,t);
  return parts(w,t)+balance(w,t);
 }
 function view(w){
  const t=w.teams[w.club],d=modWorldRecruitment.depth12(w,t),n=useful(w,t).length;
  const next=modWorldRecruitment.registration43(w,t,1),youth=modWorldCareer.academy14.list(w,t).length;
  const depth=modWorldRecruitment.matchGroup42,goal=Math.ceil(d.target);
  const advice='Stafadvies · selectie van '+quantity(goal,'speler');
  const later='Volgend seizoen · '+quantity(next.players.length,'contract','contracten');
  const need=next.available<depth?'<span>'+next.available+' inzetbaar bij de inschrijving. '+
   (next.missing?'Voor deelname zijn er vijf nodig.':'Voor een volle bank zijn er zeven nodig.')+'</span>':'';
  return '<div class="plView">'+panel('Selectie van vandaag',totals(number14('Inzetbaar',n+' / '+t.roster.length),number14('Basis',Math.min(n,5)),number14('Op de bank',Math.max(0,n-5)))+
   '<p class="plRisk planLead49">'+(n<depth?'<strong>'+warn(n)+'.</strong> ':'')+advice+'<span>'+later+'</span>'+need+'</p>'+
   (banned(t,w.year)?'<p class="plRisk">Er geldt een transferverbod. Ook een eerste profcontract voor de eigen jeugd moet wachten. Bekijk het besluit bij Financieel toezicht.</p>':
    d.wageRoom<0?'<p class="plRisk">De loonlast ligt '+cash(-d.wageRoom)+' per week boven de geraamde ruimte.</p>':'')+
   '<div class="actions">'+jump('Selectie','Contracten','Contracten')+jump('Transfers','Markt','Spelers zoeken')+jump('Scout','Jeugd','Jeugd · '+youth)+'</div>'+coverage42(w,t))+
   agreements14(w,t)+topics('planning',[
    ['Na de transferperiode','horizon'],['Wat als…','scenario'],
    ['Jeugdopleiding','academy'],['Wedstrijden en herstel','outlook'],
    ['Advies van de staf','advice']
   ])+'</div>';
 }
 // A native select can shorten the end of long text. Keep the base rating
 // visible, also after changing age group. The table shows both full names.
 const compareOption346=p=>[p.id,overall(p)+' · '+p.name];
 function compare(w){
  const t=w.teams[w.club],rivals=Object.values(w.teams).filter(x=>x!==t&&!x.insolvent22).sort((a,b)=>
   (a.country!==t.country)-(b.country!==t.country)||(a.division!==t.division)-(b.division!==t.division)||a.name.localeCompare(b.name,'nl'));
  const opts=t.roster.map(compareOption346);
  const pair=t.roster.length>=2?'<div class="plPair">'+options14('plLeft','Speler 1',opts,opts[0][0])+options14('plRight','Speler 2',opts,(opts[5]||opts[1])[0])+'</div><div id="plDuel"></div>':quiet('Kies twee spelers zodra je minstens twee contracten hebt.');
  const filter=options14('plCohort','Vergelijk bij beide clubs',[['all','Hele selectie'],['young','Jonger dan 23'],['mid','23 tot en met 29 jaar'],['senior','30 jaar en ouder']],'all');
  return '<div class="plView compare346">'+filter+'<div class="plGrid"><div>'+panel('Spelers vergelijken',pair)+'</div><div>'+panel('Selecties vergelijken',options14('plRival','Tegenstander',rivals.map(x=>[x.id,x.name+' · '+x.country]),rivals[0]?.id)+'<div id="plClubs"></div>')+'</div></div></div>';
 }
 // The shared grid renders plain headings. Give just these two columns a
 // destination in this view, using ids rather than potentially identical names.
 function compareLinks346(root,actions){
  for(const row of root.querySelectorAll('.pair49 thead tr')){
   actions.forEach((action,i)=>{
    const cell=row.cells[i+1];
    cell.innerHTML=btn(action,esc(cell.textContent),'compareLink346');
   });
  }
  for(const cell of root.querySelectorAll('.pairKey49 td')){
   const rating=cell.textContent,action=actions[cell.cellIndex-1];
   const value='<span class="'+modUiShared.rating346(rating)+'">'+esc(rating)+'</span>';
   cell.innerHTML=action&&/^[0-9]/.test(rating)?btn(action.replace('clubview:','clubpage:')+(action.startsWith('clubview:')?':squad':''),value,'compareScore346'):value;
  }
 }
 function duel(w,t){
  const pair=[$('#plLeft'),$('#plRight')].map(e=>t.roster.find(p=>p.id===e.value));
  if(!pair.every(Boolean))return;
  const items=pair.map(p=>{
   const e=modCorePlayers.effective12(p),a=modWorldTraining.health21.advice(w,t,p),m=modWorldDeals.relations21.summary(w,t,p),s=modWorldCareer.usage14.summary(w,p,w.year,t.id);
   const injury=p.med12?.injuries||[];
   const last=p.development?.at(-1);
   return {
    'Inzetbaar':modWorldEmergency.playable(w,t,p)?'Ja':'Nee','Fitheid':modUiShared.fitness49(p.fit)+'%','Rating nu':overall(e),'Basisrating':overall(p),'Schotkracht nu':modUiPlayerProfile.point(e.power),'Precisie nu':modUiPlayerProfile.point(e.aim),
    'Bedenktijd nu':'+'+fmt(e.time,2)+' s','Bereik nu':freeRange(e.speed)+'%','Richtingen nu':modUiPlayerProfile.directions(p),
    'Medisch':a.cleared?a.phrase:a.estimate,'Blessures':injury.length,'Blessuredagen¹':sum(injury.slice(a.cleared?0:1).map(x=>x.days)),
    'Profiel':p.profile,'Leeftijd':p.age,'Ontwikkeling':ability(w,p),'Laatste seizoen':last?last.before+' → '+last.after:'—',
    'Basisplaatsen':s.starts,'Invalbeurten':s.subIn,'Speeltijd':s.available?modCoreMatchStats.minuteText21(s.minutes)+' / '+modCoreMatchStats.minuteText21(s.available)+'′':'—',
    'Doelpunten':squad14.perf(w,t,p).goals??'—','Inzet':m.actual,'Afspraak':m.contract,'Tevreden':nfmt(m.score)+'/100',
    'Waarde':cash(value(p)),'Eigen loonlast per week':cash(pay(p)),'Contract':p.loan?'Huur':quantity(p.contract,'seizoen','seizoenen')
   };
  });
  const row=k=>[k,...items.map(x=>x[k]),k==='Rating nu'?'key':null];
  const table=rows=>modUiAnalysis.playerGrid49(pair[0].name,pair[1].name,rows);
  const tired=pair.some(p=>p.fit<100);
  const own=['Inzetbaar','Fitheid','Rating nu',...(tired?['Basisrating']:[])].map(row);
  const profile=Object.entries(modCorePlayers.attributes).map(([field,label])=>[label,...pair.map(p=>p[field]),'bar']);
  const now=[...(tired?['Schotkracht nu','Precisie nu']:[]),'Bereik nu','Richtingen nu','Bedenktijd nu'].map(row);
  const detail=keys=>keys.map(row);
  const summary=modUiPlayerProfile.specialties49(pair);
  $('#plDuel').innerHTML=table([...own,['Bij volledige fitheid'],...profile,['Op het veld'],...now])+
   '<p class="pairNote49">'+esc(summary)+'</p>'+
   '<details class="fold29"><summary>Hoe lees ik de cijfers?</summary><p>Vermoeidheid verlaagt schotkracht en precisie. Massa en conditie blijven gelijk. De bedenktijd is de bijdrage van de speler aan elke beurt van de ploeg.</p></details>'+
   '<details class="fold29"><summary>Gezondheid en ontwikkeling</summary>'+
   table(detail(['Medisch','Blessures','Blessuredagen¹','Profiel','Leeftijd','Ontwikkeling','Laatste seizoen']))+
   '<small>¹ Alleen de dagen van afgesloten blessures.</small></details>'+
   '<details class="fold29"><summary>Speeltijd en prestaties</summary>'+
   table(detail(['Basisplaatsen','Invalbeurten','Speeltijd','Doelpunten','Inzet','Afspraak','Tevreden']))+
   '<small>Speeltijd toont gespeelde minuten en beschikbare minuten in officiële clubduels sinds de update.</small></details>'+
   '<details class="fold29"><summary>Contract en loon</summary>'+
   table(detail(['Waarde','Eigen loonlast per week','Contract']))+'</details>';
  compareLinks346($('#plDuel'),pair.map(p=>'player:'+t.roster.indexOf(p)));
 }
 function cohort(p){
  const filter=$('#plCohort').value;
  return filter==='all'||filter===(p.age<23?'young':p.age<30?'mid':'senior');
 }
 function compareGroup(w,t){
  const group=t.roster.filter(cohort),left=$('#plLeft'),right=$('#plRight');
  if(left&&right){
   const keepLeft=group.find(p=>p.id===left.value)||group[0];
   const keepRight=group.find(p=>p!==keepLeft&&p.id===right.value)||group.find(p=>p!==keepLeft);
   const names=group.map(compareOption346);
   left.innerHTML=options(names,keepLeft?.id);
   right.innerHTML=options(names,keepRight?.id);
   left.closest('.plPair').hidden=group.length<2;
   if(group.length>=2)duel(w,t);
   else $('#plDuel').innerHTML=quiet('Je hebt in deze leeftijdsgroep minder dan twee spelers. Kies een andere groep om spelers naast elkaar te zien.');
  }
  rivals(w,t);
 }
 function rivals(w,t){
  const other=w.teams[$('#plRival').value];if(!other)return;
  const data=[t,other].map((club,index)=>{
   const roster=club.roster.filter(cohort),est=(p,k)=>modWorldMarket.guess20(w,p,k)[2],list=roster.map(p=>est(p,'rating')).sort((a,b)=>b-a);
   const best=n=>list.length>=n?mean(list.slice(0,n)):null;
   const bench=mean(list.slice(5));
   const dates=calendar(w,club),cluster=dates.filter((g,i)=>i&&g.day-dates[i-1].day<7);
   const cost=index?null:sum(roster.map(p=>pay(p)))+
    sum(modWorldLoans.onLoan22(w,t).filter(cohort).map(p=>wage(p)*(1-p.loan.share)));
   const worth=index?null:sum(roster.map(p=>value(p)));
   return {'Selectie':list.length,'Inzetbaar':index?'Onbekend':useful(w,t).filter(cohort).length,'Gemiddelde':fmt(mean(list)),'Beste vijf':fmt(best(5)),'Beste zeven':fmt(best(7)),'Rating reserves':fmt(bench),'Verschil basis en bank':bench!=null?fmt(best(5)-bench):'—','Spelers na de eerste zeven':Math.max(0,list.length-7),
    'Gem. leeftijd':fmt(mean(roster.map(p=>p.age))),'Jonger dan 23':roster.filter(p=>p.age<23).length,'23 t/m 29':roster.filter(p=>p.age>=23&&p.age<30).length,'30 en ouder':roster.filter(p=>p.age>=30).length,
    'Conditie':fmt(mean(roster.map(p=>est(p,'stamina')))),'Jong met groeiruimte':roster.filter(p=>p.age<23&&est(p,'potential')>est(p,'rating')).length,
    'Waarde':index?'Onbekend':cash(worth),'Loon per week':index?'Privé':cash(cost),'Komende duels':dates.length,'Binnen 7 dagen na vorig duel':cluster.length};
  });
  const table=keys=>modUiAnalysis.playerGrid49(t.name,other.name,keys.map(k=>
   [k,...data.map(x=>x[k]),k==='Beste vijf'?'key':null]),'','Selecties vergelijken');
  $('#plClubs').innerHTML='<p class="pairNote49">De ratings van '+esc(other.name)+' zijn schattingen van je staf.</p>'+
   table(['Selectie','Inzetbaar','Gemiddelde','Beste vijf','Beste zeven','Rating reserves','Verschil basis en bank','Spelers na de eerste zeven'])+
   '<details class="fold29"><summary>Wie telt mee?</summary><p>De beste vijf en beste zeven zijn de spelers met de hoogste basisrating, ook als iemand afwezig is. De reserves zijn alle spelers buiten de beste vijf. Een streepje betekent dat er te weinig spelers zijn voor dat gemiddelde.</p></details>'+
   '<details class="fold29"><summary>Leeftijd en ontwikkeling</summary>'+
   table(['Gem. leeftijd','Jonger dan 23','23 t/m 29','30 en ouder','Jong met groeiruimte'])+
   '<small>De verwachte groei volgt uit je scouting.</small></details>'+
   '<details class="fold29"><summary>Conditie en programma</summary>'+
   table(['Conditie','Komende duels','Binnen 7 dagen na vorig duel'])+
   '<small>Je staf schat de conditie van de tegenstander. De wedstrijdkalender geldt voor alle leeftijden.</small></details>'+
   '<details class="fold29"><summary>Waarde en loon</summary>'+table(['Waarde','Loon per week'])+
   '<small>Je eigen loonlast bevat ook jouw aandeel voor uitgeleende spelers in deze leeftijdsgroep. De andere club houdt de bedragen privé.</small></details>';
  compareLinks346($('#plClubs'),[t,other].map(club=>'clubview:'+club.id));
 }
 function bind(w){
  const t=w.teams[w.club];
  if($('#plTest')){
   $('#plTest').onchange=()=>calculation(w,t);
   calculation(w,t);
  }
  if($('#plRival')){
   $('#plCohort').onchange=()=>compareGroup(w,t);
   $('#plRival').onchange=()=>rivals(w,t);rivals(w,t);
   if($('#plLeft')){
    for(const [a,b] of [['#plLeft','#plRight'],['#plRight','#plLeft']]){
     $(a).onchange=()=>{
      if($(a).value===$(b).value){
       const other=t.roster.find(p=>p.id!==$(a).value&&cohort(p));
       if(!other)return;
       $(b).value=other.id;
      }
      duel(w,t);
     }
    }
    duel(w,t);
   }
  }
 }
 return {view,compare,bind,detail};
})();

