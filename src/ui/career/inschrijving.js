function rosterPanel22(t){
 const ok=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const status=t.pending22?(t.founded21?.wait42===w.year?'Vrijwillig opbouwjaar':w.registered42===w.year||w.day>=modWorldCompetitions.cupDays[0]?'Volgend seizoen inschrijven':'In voorbereiding'):divName(t.division);
 return panel('Mijn club','<div class="ownerTop22">'+crest(t)+'<div><small>'+esc(status)+'</small><h3>'+esc(t.name)+'</h3><span>'+esc(t.founded21?.stadium||t.country)+'</span></div></div>'+
 risk22(t)+stats15(['Inzetbaar',ok+' / '+t.roster.length],['Clubkas',amount15(t.cash)],['Bondslicentie',t.licenceYear9===w.year?'Betaald':'Open'])+
 (t.pending22?'<progress max="5" value="'+Math.min(ok,5)+'"></progress>'+quiet(esc(modUiOwner.registration30(w,t,dateLabel))+
 (modWorldRecruitment.mandate14(w,t)&&t.boss20?.id!=='me'?' Jij beslist over elk spelerscontract.':t.boss20?.caretaker21?' De interim-trainer sluit geen contracten. Werf zelf spelers.':'')+
 ' Stadion, training en medisch centrum moeten minimaal niveau 1 zijn. Op de wedstrijddag tellen alleen de dan beschikbare spelers.'):'')+
 '<div class="actions">'+jump('Eigendom','Spelers','Selectie samenstellen','primary')+jump('Eigendom','Staf','Trainer')+jump('Eigendom','Wedstrijden','Wedstrijden')+'</div>');
}
let deskFilter22='free',deskPage22=0,search22='';
// An owner's club can differ from their employer. The estimate belongs to
// the club's own coach. A summer estimate is never today's availability.
function registrationPlan43(w,t,plan=modWorldRecruitment.registration43(w,t)){
 if(w.custom||t.insolvent22)return '';
 const R=modWorldRecruitment;
 const estimate=modWorldCompetitions.registrationBudget43(w,t);
 const avg=group=>group.length?(group.reduce((sum,p)=>sum+modCorePlayers.overall(p),0)/group.length).toLocaleString('nl-NL',{maximumFractionDigits:1}):'–';
 const unit=(name,n)=>'<div><small>'+esc(name)+'</small><strong>'+esc(String(n))+'</strong></div>';
 const future=plan.year===w.year?R.registration43(w,t,1):null;
 // A departing player and a retained one may have the same name.
 // The shirt register must agree with the squad, without changing a save.
 const people=new Map(),twins=new Set();
 for(const {p} of plan.rows.concat(future?.rows||[])){
  if(people.has(p.name)&&people.get(p.name)!==p.id)twins.add(p.name);
  people.set(p.name,p.id);
 }
 const kit=twins.size?squad14.numbers({...t}):null;
 const identify=p=>!twins.has(p.name)?p.name:p.name+(kit[p.id]?' · nr. '+kit[p.id]:'')+
  (p.age?' · '+p.age+' jaar':'');
 const names=group=>group.map(identify).join(', ');
 const outlook=modUiTransferTerms.squadOutlook.entry(w,t,plan);
 const missing=outlook.missing.length;
 const uncertain=outlook.low!==outlook.high;
 const count=uncertain?outlook.low+'–'+outlook.high:plan.available;
 const entryLabel=group=>'Inschrijving · S'+group.year+' · '+dateLabel(group.year===w.year?w:{year:group.year},group.day);
 const status=uncertain&&outlook.low<5&&outlook.high>=5?'Herstel onzeker':
  plan.missing?'Nog '+(uncertain?5-outlook.high:plan.missing)+' nodig':missing?'Voorziening ontbreekt':plan.available===5?'Geen reserve':'Minimaal 5 nodig';
 const note=outlook.issues||uncertain?entryText49(outlook)+(uncertain?' De staf rekent hieronder met '+plan.available+' inzetbare spelers.':''):
  plan.missing?'Bekijk aflopende contracten en terugkeerders. Een open bod telt pas mee na ondertekening.':
  plan.available===5?'Eén uitvaller brengt de inschrijving in gevaar.':plan.available===6?'Eén wissel beschikbaar.':'Ook met twee uitvallers blijven er minimaal vijf spelers over.';
 const row=(name,a,b)=>'<div class="pair43"><span>'+esc(name)+'</span><b>'+cash(a)+'</b><b>'+cash(b)+'</b></div>';
 const a=estimate?.entered,b=estimate?.absent;
 const budget=estimate?'<details class="entryCash43"><summary>Met en zonder deelname</summary>'+
  '<p>'+(estimate.later?'Jaarbedragen bij dezelfde divisie en tarieven. Vergelijk alleen de vaste exploitatie. De nieuwe loting, loonbijdrage, sponsordeals en kaartverkoop staan nog niet vast.':
  'Raming bij dezelfde contracten en overige deelnemers. Zonder inschrijving vervallen ook de gewone sponsors en thuisduels. De licentiekosten en lopende lonen blijven verschuldigd.')+'</p>'+
  '<div class="pair43"><span>S'+estimate.year+'</span><strong>Met</strong><strong>Zonder</strong></div>'+
  row('Rechten',a.rights,b.rights)+row('Verhuur',a.venue42,b.venue42)+
  row('Exploitatie na steun',-a.operating,-b.operating)+row('Onderhoud',-a.maintenance,-b.maintenance)+
  row('Staf',-a.staff,-b.staff)+row('Licentie nog te betalen',-a.licence,-b.licence)+
  (estimate.later?row('Vast saldo vóór lonen',a.net,b.net):
   row('Bijdrage loon',a.wageAid42,b.wageAid42)+row('Sponsoring',a.sponsor,b.sponsor)+row('Thuisduels netto',a.gate,b.gate)+
   row('Resterend spelersloon',-a.payroll,-b.payroll)+row('Verwacht saldo aan het eind van het seizoen',a.closing,b.closing))+
  '<p>Verschil bij deelname <b>'+cash(estimate.difference)+'</b>. '+
  (a.groundCare46?'Bij deelname betaalt de bond naar schatting '+cash(a.groundCare46)+' van het stadiononderhoud. Dit is al verrekend. ':'')+
  (a.relief42?'In de exploitatie is '+cash(a.relief42)+' aan bondsdiensten verrekend. ':'')+
  (estimate.later?'Zie het jaarplan voor de getekende lonen en termijnen.':'Voor het saldo aan het eind van het seizoen tellen ook je huidige saldo, de trainer, rente en bestaande afspraken mee. Het aantal thuisduels volgt de huidige kalender. ')+
  'Een extra contract moet je nog betalen. Deze vergelijking garandeert geen toelating of inkomsten.</p></details>':'';
 // A request alone never settles a transfer. Show it as a decision
 // beside the current right, including players with more than a year left.
 const requests=new Map(t.roster.filter(p=>!p.loan&&p.mood17?.departure42?.status==='open'&&
  !modWorldMarket.agreement14(w,p)).map(p=>[p.id,p.mood17.request==='Verhuur'?'wil verhuurd worden':'vertrekwens']));
 function playersAtDate(group,estimate){
  const options=new Set(group.options.map(p=>p.id));
  const rows=group.rows.map(({p,eligible,reason})=>{
   const note=estimate.pending.has(p.id)?'herstel onzeker':
    eligible?options.has(p.id)?'voorlopig meegerekend':'beschikbaar':'';
   const request=requests.get(p.id);
   if(request&&!reason.includes('vertrekwens'))reason+=' · '+request;
   const place=!eligible?'Buiten raming':group.five.includes(p)?'Basis':group.bench.indexOf(p)<2?'Wissel':'Bank';
   return '<div data-registration="'+esc(p.id)+'"><span>'+esc(identify(p))+'<small>'+
    esc(reason)+(note?' · '+note:'')+'</small></span><b>'+place+'</b></div>';
  });
  return '<div class="players43" data-entry-year="'+group.year+'">'+rows.join('')+'</div>';
 }
 function following(group){
  const estimate=modUiTransferTerms.squadOutlook.entry(w,t,group);
  const number=estimate.low===estimate.high?estimate.low:estimate.low+'–'+estimate.high;
  const warning=estimate.low<7?'<p class="entryWarning43">S'+group.year+' · '+number+' verwacht na de zomer. '+
   (group.departures.length?'Niet meegerekend · '+esc(names(group.departures))+'.':'')+'</p>':'';
  return warning+'<details><summary><span>'+entryLabel(group)+'</span><strong>'+number+' inzetbaar</strong></summary>'+
   '<p>Na de zomer tellen doorlopende contracten, getekende transfers en terugkerende huurlingen mee. Een open optie, nieuwe blessure of pensionering kan dit veranderen.</p>'+
   playersAtDate(group,estimate)+'</details>';
 }
 const next=future?following(future):'';
 const owner=w.owner21?.active===t.id&&(w.unemployed20||t.id!==w.club);
 const action=owner?'office42:':'go15:';
 const closed=t.pending22&&w.registered42===w.year&&t.founded21?.wait42!==w.year?
   'De inschrijving voor S'+w.year+' is gesloten. Nieuwe contracten leveren dit seizoen geen plaats meer op.':'';
 let timing='';
 if(!w.finished&&outlook.high<5&&!missing){
  const expiring=plan.year>w.year&&t.roster.some(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
  if(expiring)timing=(w.day===end16(w)?'Vandaag is de laatste contractronde.':
   'Je kunt tot en met '+dateLabel(w,end16(w))+' over aflopende contracten onderhandelen.')+
   ' Alleen een akkoord telt mee. De speler kan weigeren.';
  else if(plan.year===w.year&&w.day===17)
   timing=modWorldLicence.banned(t,w.year)?
    'Laatste dag. Door het transferverbod kun je geen spelers kopen, huren of transfervrij aantrekken. Ook een eerste profcontract voor de eigen jeugd moet wachten. Kijk bij Financieel toezicht wat er nog nodig is.':
    'Laatste dag. Kies bij een bod ‘Vandaag antwoord vragen’. De speler mag andere biedingen afwachten. Alleen een getekend contract telt mee.';
 }
 const task=missing?'Regel de ontbrekende voorzieningen.':outlook.high<5?'Zorg voor voldoende inzetbare spelers.':
  outlook.low<5?'Controleer het herstel van je spelers.':'Je hoeft zelf geen formulier in te vullen.';
 return '<section class="entry43"><details><summary><span>'+entryLabel(plan)+'</span><strong>'+count+' inzetbaar · '+status+'</strong>'+
  '<small class="entryTask49">De bond controleert automatisch of je mee mag doen. '+task+'</small></summary>'+
  '<p>'+esc(note)+' De bond telt de spelers na de laatste reacties op de inschrijfdatum. Je hebt ook een stadion, een trainingsveld en medische zorg nodig.</p>'+
  (closed||timing?'<p class="entryWarning43">'+esc([closed,timing].filter(Boolean).join(' '))+'</p>':'')+
  (missing?btn(action+'Bestuur:Accommodatie','Bekijk de voorzieningen','tiny'):'')+
  modUiLicensing.notice(w,t,true)+modUiLicensing.deadline44(w,t)+'<div class="figures43">'+unit('Nu in eigendom',plan.owned.length)+unit('Op inschrijfdatum',plan.players.length)+unit('Uitval verwacht',plan.unavailable.length)+'</div>'+
  '<h4>Verwachte sterkte</h4><div class="figures43">'+unit('Basis',plan.missing?'Onvolledig':avg(plan.five))+unit('Eerste wissels',avg(plan.bench.slice(0,2)))+unit('Overige bank',avg(plan.bench.slice(2)))+'</div>'+
  '<p>Gemiddelde rating per groep. De trainer gebruikt bekende kwaliteiten en de herstelverwachting. Een optie kan de bezetting nog veranderen.</p>'+
  playersAtDate(plan,outlook)+
  next+budget+modUiTransferTerms.groupOffers44(w,t)+'<div class="actions">'+btn(action+'Selectie:Contracten','Contracten')+btn(action+'Transfers:Markt','Spelers zoeken')+btn(action+'Geld:Overzicht:'+(owner?'planCash42':'business'),'Jaarplan')+'</div></details></section>';
}
function coverage42(w,t){
 const recruitment=modWorldRecruitment;
 const current=recruitment.squad42(w,t),plan=recruitment.registration43(w,t);
 const next=plan.year===w.year?recruitment.registration43(w,t,1):plan;
 const retained=new Set(next.players.map(p=>p.id));
 const holes=current.five.filter(p=>!retained.has(p.id));
 const forecast=modUiTransferTerms.squadOutlook,row=forecast.stage;
 const registered=plan.year===w.year;
 const upcoming=registered?row('Inschrijving · '+dateLabel(w,17),plan,forecast.registration(w,t,plan)):
  forecast.windowStage(w,t);
 const summer=row('Inschrijving · S'+next.year,next,forecast.registration(w,t,next));
 const players=t.roster.map(p=>({p,plan:recruitment.minutes42(w,t,p,p.mood17?.role,'now')})).sort((a,b)=>b.plan.minutes-a.plan.minutes);
 const games=players[0]?.plan.games||0;
 return registrationPlan43(w,t,plan)+'<details class="cover42"><summary>Basis, bank en verwachte minuten</summary>'+
  '<p>Je kunt per wedstrijd maximaal twee keer wisselen. De overige spelers op de bank blijven beschikbaar als alternatief.</p>'+
  (holes.length>=2?'<p class="plRisk">'+holes.length+' basisplaatsen komen tegelijk vrij zonder nieuwe afspraken. '+esc(holes.map(x=>x.name).join(', '))+'.</p>':'')+
  '<div class="stages42">'+row('Vandaag',current)+upcoming+summer+'</div>'+
  quiet('Staframing op basis van de huidige kwaliteiten en het verwachte herstel. Je opstelling verandert niet. Alleen getekende transfers en verplichte overnames tellen mee.')+
  (games?'<h3>Speeltijd over '+quantity(games,'duel','duels')+'</h3>'+players.map(({p,plan})=>
   '<div class="minute42"><span>'+esc(p.name)+'<small>'+esc(modWorldDeals.roles17[p.mood17?.role]||'Geen afspraak')+' · '+(plan.credibility>=.8?'haalbaar':plan.credibility>=.55?'onzeker':'weinig ruimte')+'</small></span><b>'+
   modUiShared.minuteEstimate49(plan.minutes)+'′ · '+modUiShared.minuteShare49(plan.share)+'</b></div>').join('')+
   quiet('Elk volledig duel verdeelt 450 minuten. Bij minder dan vijf inzetbare spelers vervalt de speeltijd. De schatting per speler is afgerond.'):
   quiet('Er staan geen duels vast. Een plek in de selectie garandeert geen speeltijd.'))+'</details>'+forecast.roles(w,t);
}
function ownerPlan14(t){
 if(w.owner21?.active!==t.id||(!w.unemployed20&&t.id===w.club))return '';
 const d=modWorldRecruitment.depth12(w,t),policy=t.policy21||{};
 const roster=t.roster.filter(p=>p.contract>0&&!Number.isInteger(p.coverSlot)&&p.loan?.owner!==t.id);
 const available=roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const agreed=modWorldMarket.commitments14(w,t);
 const own=roster.filter(p=>!p.loan&&!modWorldMarket.agreement14(w,p)),ending=own.filter(p=>p.contract===1);
 const borrowed=roster.filter(p=>p.loan),lent=modWorldLoans.onLoan22(w,t);
 const carried=modWorldRecruitment.squad42(w,t,1).players.length;
 const group=modWorldCareer.academy14.list(w,t);
 const next=w.finished||!w.custom&&w.day>=164;
 const risk=w.finished?null:modWorldRecruitment.exposure14(w,t,d);
 // Show the actual requests here. The entry panel above already gives the
 // dated forecast. Risk for an earlier friendly is not an entry count.
 const requests=own.filter(p=>p.mood17?.departure42?.status==='open');
 const note=(s,warn=false)=>'<small class="sqNote'+(warn?' sqAlert':'')+'">'+esc(s)+'</small>';
 const fact=(title,text)=>'<span><small>'+esc(title)+'</small><b>'+esc(text)+'</b></span>';
 const row=(title,value,names='')=>'<div class="ownLine14"><span>'+esc(title)+'</span><b>'+esc(value)+'</b>'+(names?note(names):'')+'</div>';
 const list=(title,players)=>row(title,players.length,players.map(p=>p.name+(p.loan?.end42?' ('+dateLabel(w,p.loan.end42)+')':p.loan?.option!=null?' (koopoptie)':'')).join(' · '));
 const place=available<5?'Vandaag komt de club '+(available===4?'één speler':(5-available)+' spelers')+' tekort voor een geldig vijftal.':
  available===5?'Vandaag is er geen wissel beschikbaar.':available===6?'Vandaag is er één wissel beschikbaar.':'';
 const budget=policy.transfer==null?null:policy.transfer-(t.flows?.signings||0)-agreed.fees;
 const limit=modWorldLicence.banned(t,w.year)?'Er geldt een transferverbod.':d.wageRoom<=0?'Er is naar verwachting geen geld voor extra loon.':
  (d.spendable44??t.cash)<=0?'De club heeft geen ruimte voor directe betalingen.':budget!=null&&budget<=0?'Het transferbudget is opgebruikt.':'';
 const pressure=risk?.margin>0?' De trainer ziet weinig ruimte voor extra uitval.':'';
 const reviews=(Array.isArray(t.reviews14)?t.reviews14:[]).filter(r=>r&&[r.year,r.day,r.target,r.n,r.available].every(Number.isFinite)&&
   (r.year<w.year||r.year===w.year&&r.day<=w.day)&&r.action&&r.coach).slice(0,5);
 const log=reviews.map(r=>'<article>'+note('Seizoen '+r.year+' · dag '+r.day+' · '+r.coach)+'<b>'+esc(r.action)+'</b>'+
   note(r.available+' van '+r.n+(r.day>=164?' naar schatting inzetbaar in de voorbereiding':' inzetbaar bij beoordeling')+' · advies '+Math.ceil(r.target))+'</article>').join('');
 return '<section class="sqRoom ownPlan14"><div class="sqLead"><h2>Planning · '+esc(t.boss20?.name||'Interim-trainer')+'</h2>'+
  '<div class="sqFacts">'+fact('Inzetbaar',available+' / '+roster.length)+fact('Stafadvies',Math.ceil(d.target))+fact('Doorlopend',carried)+'</div>'+
  (place?note(place,true):'')+coverage42(w,t)+
  note('De staf wil '+(next?'volgend':'dit')+' seizoen '+Math.ceil(d.target)+' spelers. Vijf starters en twee wissels vormen de basis. Extra spelers vangen uitval en drukke weken op.'+pressure)+
  (limit?note(limit,true):'')+
  '<details class="sqExpand"><summary>Contracten en financiële ruimte</summary><div class="ownGrid14"><div>'+
  (requests.length?row('Verzoeken om te vertrekken',requests.length,
    requests.map(p=>p.name+(p.mood17.request==='Verhuur'?' (huur)':'')).join(' · ')+'. Pas na een akkoord verandert de bezetting.'):'')+
  row('Vastgelegd voor volgend seizoen',carried,'Inclusief afgesproken transfers en spelers die na verhuur terugkeren. Verlengingen en koopopties kunnen dit veranderen.')+
  list('Aflopende eigen contracten',ending)+list('Einde huur bij deze club',borrowed)+list('Terug na verhuur',lent)+
  list('Jeugd zonder profcontract',group)+'</div><div>'+
  row('Huidig spelersloon per week',cash(d.payroll-agreed.weekly))+
  (agreed.weekly?row('Toegezegd aan aanwinsten per week',cash(agreed.weekly)):'')+
  row(d.wageRoom<0?'Boven geschatte loonruimte per week':'Geschatte loonruimte per week',cash(Math.abs(d.wageRoom)))+
  (policy.cap==null?'':row('Jaarlijks loonplafond',amount15(policy.cap)))+
  (budget==null?'':row(budget<0?'Boven transferbudget':'Resterend transferbudget',amount15(Math.abs(budget))))+
  note('Ook de clubkas en het financiële toezicht bepalen of een versterking haalbaar is.')+'</div></div></details>'+
  (log?'<details class="sqExpand ownLog14"><summary>Afwegingen van de trainer · '+reviews.length+'</summary>'+log+'</details>':'')+
  '</div></section>';
}
function marketOwner22(t){
 const q=modWorldDeals,offers=t.id===w.club&&!w.unemployed20?w.offers:t.offers22||[];
 const desk=q.office42(w,t),bn=(a,n,cl='tiny')=>btn('desk22:'+a,n,cl);
 const mode=deskFilter22,active=mode==='team',tabs=[['free','Vrij'],['buy','Koop'],['loan','Huur'],['team','Selectie']];
 const filter='<div class="actions desk22">'+tabs.map(([k,n])=>bn('filter:'+k,n+(k==='team'?' · '+t.roster.length:''),mode===k?'primary':'tiny')).join('')+'</div>';
 const loansClosed=mode==='loan'&&(!windowOpen(w)||!modWorldLoans.hasLoanFixtures14(w,t));
 const catalogue=loansClosed?[]:active?t.roster.map(p=>({p,owner:t.id})):mode==='free'?w.free.filter(p=>!modWorldMarket.agreement14(w,p)).map(p=>({p,owner:'free'})):modWorldRecruitment.withViews14(desk,()=>
  Object.values(w.teams).filter(x=>x!==t&&x.roster.length&&!x.insolvent22&&!q.linked21(w,t.id,x.id)).flatMap(x=>
   x.roster.flatMap(p=>{
    if(mode==='loan'){
     const rent=marketQuote(desk,x.id,p,true,false);
     return rent?[{p,owner:x.id,rent}]:[];
    }
    return modWorldRecruitment.known42(desk,t,p,x)&&!modWorldMarket.agreement14(w,p)&&
     (modWorldMarket.preOpen42(desk,p)||q.sellerOpen11(desk,x,p,t))?[{p,owner:x.id}]:[];
   })));
 const list=catalogue.map(x=>({...x,profile:active?x.p.profile:modWorldRecruitment.observation42(desk,t,x.p).profile}))
  .filter(({p,profile,owner})=>(p.name+' '+profile+' '+name(owner)).toLowerCase().includes(search22.toLowerCase())).map(x=>({...x,est:modWorldMarket.guess20(desk,x.p,'rating')}));
 if(!active)list.sort((a,b)=>Math.abs(a.est[2]-quality(t))-Math.abs(b.est[2]-quality(t))||a.p.age-b.p.age);
 deskPage22=Math.min(deskPage22,Math.max(0,Math.ceil(list.length/12)-1));
 const logs=t.id===w.club&&!w.unemployed20?w.bidLog:t.bidLog22;
 const pct=modWorldFinance.budgetForecast(w,t);
 return panel('Spelers · '+t.name,stats15(['Clubkas',amount15(t.cash)],['Jaarloon',amount15(pct.payroll)],['Spelers',t.roster.length])+
  ownerPlan14(t)+futureDeals14(t)+loansPanel27(t)+history27(t)+(active?'<details open><summary>Selectie van de trainer</summary>'+squad14.owner(w,t)+'</details>':'')+
  (offers.length?'<h3>Biedingen</h3>'+offers.map(o=>line15(esc(o.name),o.owner==='free'?'Transfervrij':cash(o.ask??o.bid),
   (o.state==='counter'?'Tegenbod · reageren t/m '+dateLabel(w,o.expires):(o.at346!=null?'In behandeling · kies Verder':(o.wait20?o.wait20+' · ':'')+'Reactie rond '+dateLabel(w,modWorldMarket.offerDate49(o)))+' · bod geldig t/m '+dateLabel(w,o.expires))+
   (modWorldMarket.deferred14(w,o.owner)?'<br>'+pendingTerms14(o):'')+
   '<br>'+cash(o.personal17??o.week17)+' per week · '+cash(o.signing||0)+' tekengeld'+
   modUiPlayerDialogue.pendingPact49(w,t,o))+modUiTransferTerms.counterPlan42(desk,t,o)+'<div class="actions">'+(o.state==='counter'?acceptPrice49(desk,o,true)+(o.personal17&&!o.payReply29||!o.personal17&&!o.revised&&o.ask-o.bid>1?bn('edit:'+o.id,'Tegenvoorstel'):''):'')+bn('no:'+o.id,'Intrekken')+'</div>').join(''):'')+
  (logs?.length?'<details><summary>Recente onderhandelingen</summary>'+logs.slice(0,10).map(o=>line15(esc(o.name),esc(o.state),esc('S'+o.year+' · '+dateLabel(o,o.day)+modWorldMarket.clock346.stamp(o)+(o.reason17?' · '+o.reason17:'')),o.player346?'story20:'+esc(o.player346):'')).join('')+'</details>':'')+
  '<div class="actions">'+marketStep14()+jump('Eigendom','Beleid','Clubbeleid')+'</div>')+
  panel('Transfermarkt',marketClock14()+filter+(loansClosed?quiet(!windowOpen(w)?nextWindow14():'Er zijn dit seizoen geen wedstrijden meer voor een nieuwe huurling. Bestaande koopopties blijven geldig.'):
  '<div class="deskSearch22"><input id="search22" placeholder="Speler, profiel of club" value="'+esc(search22)+'">'+bn('search','Zoek')+'</div>'+
  (list.slice(deskPage22*12,deskPage22*12+12).map(({p,owner,est,profile,rent})=>{
   const range=est[0]===est[1]?est[0]:est[0]+'–'+est[1];
   const agreement=modWorldMarket.agreement14(w,p);
   const s=w.teams[owner],terms=active?null:mode==='loan'?rent:q.proposal(desk,t,p,s,3);
   const fee=active?'Salaris':mode==='loan'?rent.fee!=null?cash(rent.fee):'Huur navragen':s?'Waarde '+cash(q.feeEstimate(modWorldRecruitment.report9(desk,t,p),owner)):cash(terms?.fee||0)+' tekengeld';
   return line15(esc(p.name)+' · '+range,active?cash(wage(p))+'/wk':fee,esc(profile)+' · '+p.age+' jr · '+esc(s?.name||'Transfervrij')+(active?agreement?' · Vertrekt '+moveDate42(w,agreement)+' naar '+esc(name(agreement.to)):p.loan?.end42?' · terug op '+dateLabel(w,p.loan.end42):' · '+p.contract+(p.contract===1?' seizoen':' seizoenen'):mode==='loan'?(p.contract===1?' · korte huur tot '+dateLabel(desk,modWorldLoans.halfLoanEnd42(desk)):''):modWorldMarket.preOpen42(desk,p)?' · voorcontract mogelijk':(modWorldMarket.deferred14(w,owner)?' · Vanaf '+dateLabel(w,164):'')+(terms?.willing?' · '+cash(terms.weekly)+'/wk':' · twijfelt')),active?p.loan||agreement?'':'desk22:release:'+p.id:'desk22:open:'+owner+','+p.id);
  }).join('')||quiet('Geen spelers gevonden.'))+
  '<div class="actions">'+(deskPage22?bn('prev','Vorige'):'')+'<small>'+quantity(list.length,'speler')+' · '+(deskPage22+1)+' / '+Math.max(1,Math.ceil(list.length/12))+'</small>'+(list.length>(deskPage22+1)*12?bn('next','Volgende'):'')+'</div>'));
}
async function ownerMarketAction22(key,ref,full=0,button=null){
 const t=w.teams[w.owner21?.active],d=$('#sheet'),q=modWorldDeals;
 if(!t)return true;
 if(key==='filter'){deskFilter22=ref;deskPage22=0;search22=''}
 if(key==='next')deskPage22++;if(key==='prev')deskPage22=Math.max(0,deskPage22-1);
 if(key==='search'){deskPage22=0;search22=$('#search22').value.trim()}
 let msg='';
 if(['release','advertise','withdraw','lend'].includes(key)){
  const [id,buyer]=ref.split(','),p=t.roster.find(x=>x.id===id);
  if(!p||p.loan||w.finished||modWorldMarket.agreement14(w,p)){toast('Speler niet beschikbaar.');return true}
  const playing=t.id===w.club&&!w.unemployed20,listed=modWorldListings.listing49(w,t,p),ready=q.canRelease11(w,t,p);
  if(key==='release'){
   const loans=windowOpen(w)&&ready&&modWorldLoans.canLend29(w,t,p);
   const state=listed?line15(listed.target49?'Alleen bij '+esc(name(listed.target49)):'Op de transferlijst',
    listed.ask==null?'Zonder vraagprijs':modUiShared.cashSum49(listed.ask),
    Number.isInteger(listed.day)?'Sinds '+dateLabel(w,listed.day):''):'';
   const sale=playing?btn('listplayer:'+id,'Vraagprijs beheren'):state+
    (listed?btn('desk22:withdraw:'+id,listed.target49?'Aanbod intrekken':'Van de lijst halen'):
     ready?btn('desk22:advertise:'+id,'Aanbieden zonder vraagprijs','primary'):'')+
    (ready?btn('office42:Transfers:Te koop','Naar de transferlijst'):'');
   modal(p.name,line15('Weekloon',cash(wage(p)),esc(t.name))+marketClock14()+futureOffer14(t.id,true)+
    (ready?line15('Marktwaarde',cash(modCorePlayers.value(p)),saleTerms14(t.id,p.id))+(!playing?quiet('Je mag biedingen ontvangen en houdt zelf het laatste woord. Een geldige vertrekclausule blijft bindend.'):''):quiet('De club kan deze speler nog niet afstaan. '+saleTerms14(t.id,p.id)))+
    sale+rentListing49(t,p)+(loans?'<h3>Verhuren</h3>'+loanControls.replace('voor jouw club','voor de huurclub')+
     modUiTransferTerms.loanChoice42(w,p,true)+
     label('Huurclub','<select id="borrower11"></select>')+modUiTransferTerms.inputs27(w)+btn('desk22:lend:'+id,'Verhuur bevestigen')+foreignLoanButton44(t,p):'')+btn('close','Sluiten'));
   bindRentListing49(t,p);
   if(loans){
    const select=$('#borrower11'),mode=$('#saleoption'),share=$('#loanshare');
    const update=()=>{
     const clubs=q.ownerDesk22(w,t,b=>modWorldLoans.loanDestinations(b,id,+share.value,mode.value!=='no'))||[];
     const chosen=select.value;
     select.innerHTML=options(clubs.map(x=>[x.t.id,x.t.name+' · plaats '+x.place]),chosen);
     const deal=clubs.find(x=>x.t.id===select.value)||clubs[0];if(deal)select.value=deal.t.id;
     modUiTransferTerms.bind27(w,t,deal?.t,p,+share.value,mode.value!=='no',1,d.querySelector('[data-act^="desk22:lend:"]'),false,deal);
     if(!deal)$('#loanpreview').textContent='Geen passende huurclub beschikbaar.';
    };
    select.onchange=mode.onchange=share.onchange=update;update();
   }return true
  }
  if(key==='lend'){
   const club=$('#borrower11')?.value;
   if(!club||!q.ownerDesk22(w,t,b=>modWorldLoans.lend(b,id,club,+$('#loanshare').value,$('#saleoption').value!=='no',modUiTransferTerms.read27()))){toast('De huur is niet meer mogelijk.');return true}
   msg='Verhuur bevestigd'
  }else if(!playing&&listed&&key==='withdraw'&&modWorldListings.withdraw49(q.office42(w,t),id)){
   msg='Verkoopaanbod ingetrokken'
  }else if(!playing&&ready&&!listed&&key==='advertise'&&modWorldListings.invite49(q.office42(w,t),id)){
   msg='Aangeboden zonder vraagprijs'
  }else{toast(saleTerms14(t.id,p.id));return true}
  if(d.open)await saveOffer347(d,button,'Opslaan…');
  else await saveWorld(w);
 }
 if(key==='edit'||key==='edited'){
  const o=(t.id===w.club&&!w.unemployed20?w.offers:t.offers22||[]).find(x=>x.id===ref&&x.state==='counter');
  if(!o)return true;
  if(key==='edit'){
   modal('Tegenvoorstel voor '+o.name,'<p>Jouw aanbod '+cash(o.personal17?o.week17:o.bid)+' · gevraagd '+cash(o.personal17||o.ask)+'</p>'+
    label(o.personal17?'Nieuw weekloon (€)':'Nieuw bod (€)','<input id="edit29" type="text" required data-min="1" inputmode="numeric" data-euros="'+(o.personal17?1:1000)+'">')+
    '<div id="contractPlan42"></div>'+btn('desk22:edited:'+ref,'Versturen','primary'));
   const input=$('#edit29');
   input.oninput=()=>{
    const value=readEuros49(input)/1000;
    modUiTransferTerms.showPlan49($('#contractPlan42'),modUiTransferTerms.counterPlan42(q.office42(w,t),t,o,o.personal17?{weekly:value}:{price:value}));
   };
   return true;
  }
  const desk=q.office42(w,t),amount=readEuros49($('#edit29'))/1000;
  if(!confirmReply42(desk,o,o.personal17?o.ask:amount,o.personal17?amount:o.week17))return true;
  const ok=q.ownerDesk22(w,t,b=>{
   if(o.personal17)return modWorldMarket.improve29(b,ref,readEuros49($('#edit29')));
   const done=modWorldMarket.revisedBid(b,ref,readEuros49($('#edit29'))/1000);
   if(done)modWorldMarket.clock346.send(b,o);
   return done;
  });
  if(!ok){toast('Controleer bedrag, deadline en budget.');return true}
  msg=o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':o.state==='done'?'Voorstel beoordeeld':'Tegenvoorstel verstuurd');
  await saveOffer347(d,button);
 }
 if(['yes','no','open','send','loan'].includes(key)){
  const [owner,id]=ref.split(','),s=w.teams[owner],p=modWorldMarket.registeredPlayer(w,owner,id);
  if(w.finished){toast('Rond het seizoen eerst af.');return true}
  if(key==='open'){
   if(!p||q.linked21(w,t.id,owner))return true;
   const move=modWorldMarket.agreement14(w,p);
   if(move){toast(modUiPlayerProfile.moveText42(w,move));return true}
   const desk=q.office42(w,t);
   const waiting=deskFilter22==='loan'&&modWorldLoans.waiting49(desk).find(r=>r.id===id);
   if(waiting){toast('Open je voorstel bij Transfers › Huur. Antwoord op '+dateLabel(w,waiting.review49)+'.');return true}
   const loan=deskFilter22==='loan',terms=loan?loanTerms(desk,owner,id,1,false):q.proposal(desk,t,p,s,3);
   const price=loan?terms?.fee:q.feeEstimate(modWorldRecruitment.report9(desk,t,p),owner);
   const consent=terms&&(loan?modWorldLoans.loanPermit11(desk,t,p,terms):modWorldMarket.permitBid11(desk,t,price,terms.fee,terms.weekly));
   const running=desk.offers.find(o=>o.id===id);
   const blocked=modWorldLicence.banned(t,w.year)?'Er geldt een transferverbod.':!(loan?windowOpen(w):modWorldMarket.canBuy14(w,owner))?nextWindow14():
    running?'Er loopt al een bod tot en met '+dateLabel(w,running.expires)+'.':availablePlaces(w,t)<=0?'Alle selectieplaatsen zijn bezet.':
    (loan?!terms:s&&!q.sellerOpen11(desk,s,p,t))?'De club of de speler wil nu niet meewerken.':'';
   const optional=loan&&p.contract>1&&loanTerms(desk,owner,id,1,true);
   const loanForm=loan?quiet('Bij akkoord begint de huur direct. De club kan eerst de bezetting afwachten.')+modUiTransferTerms.loanChoice42(desk,p,false,optional)+
    loanControls+modUiTransferTerms.inputs27(desk)+modUiTransferTerms.shortTerm42(desk,t):'';
   const offerForm=loan?'':(s?label('Bod (€)','<input type="text" required data-euros="1000" inputmode="numeric" id="amount" value="'+price*1000+'">')+
     label('Doorverkoopwinst',clauseOptions):'<input id="amount" type="hidden" value="0">')+
     contractControls+modUiTransferTerms.terms17(desk,p,owner)+'<div id="costpreview"></div>'+bidDates14();
   const pre=s&&modWorldMarket.preOpen42(desk,p)&&!modWorldMarket.agreement14(desk,p)?btn('ownerPre42:'+owner+':'+id,'Voorcontract aanbieden','a21-film'):'';
   modal(p.name,pre+line15(esc(modWorldRecruitment.observation42(desk,t,p).profile),p.age+' jaar',esc(s?.name||'Transfervrij'))+line15('Clubkas',cash(t.cash),esc(t.name))+
    (loan?'':modUiTransferTerms.bidClause42(desk,s,t,p))+(blocked?quiet(blocked):loan?loanForm:futureOffer14(owner)+offerForm)+
    '<div class="actions">'+(!blocked?btn('desk22:'+(loan?'loan':'send')+':'+ref,loan?'Huren':'Bod doen','primary'):'')+btn('close','Sluiten')+'</div>');
   if(blocked)return true;
   if(loan){
    const share=$('#loanshare'),mode=$('#buyoption');
    const update=()=>{
     const quote=loanTerms(desk,owner,id,+share.value,mode.value!=='no');
     modUiTransferTerms.bind27(desk,s,t,p,+share.value,mode.value!=='no',2,d.querySelector('[data-act^="desk22:loan:"]'),!quote,quote);
    };
    share.onchange=mode.onchange=update;update();
   }else showCost(d,desk,owner,p);
   return true
  }
  let restriction='';
  const desk=q.office42(w,t),pending=desk.offers.find(x=>x.id===ref);
  if(key==='loan'&&!confirmLoan42(desk,owner,id))return true;
  if(key==='yes'&&pending&&!confirmReply42(desk,pending))return true;
  if(key==='send'&&!confirmOffer42(desk,p,owner,readEuros49($('#amount'))/1000,+$('#deallength').value,+$('#role17').value,readEuros49($('#weekly17'))/1000,modUiTransferTerms.flags20()))return true;
  const ok=q.ownerDesk22(w,t,b=>{
   if(key==='no'){const item=b.offers.find(o=>o.id===ref);if(!item)return false;
    modWorldMarket.logBid(b,item,'Ingetrokken');b.offers=b.offers.filter(o=>o.id!==ref);return true}
   if(key==='yes'){
    const o=b.offers.find(x=>x.id===ref);
    if(o)restriction=modWorldMarket.permitBid11(b,t,o.ask,o.signing,o.personal17??o.week17,false,false,modWorldMarket.counterPayment49(b,o).instalment).reason;
    return acceptCounter(b,ref,full)
   }
   if(!p||q.linked21(w,t.id,owner))return false;
   if(key==='loan')return borrow(b,owner,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27());
   const price=readEuros49($('#amount'))/1000,years=+$('#deallength').value,weekly=readEuros49($('#weekly17'))/1000;
   const flags={...modUiTransferTerms.flags20(),...modUiTransferTerms.request14(d)};
   const ok=offer(b,owner,id,price,years,owner==='free'?0:Number(d.querySelector('#resale')?.value||0),+$('#role17').value,weekly,flags);
   const o=b.offers.find(x=>x.id===id);
   if(ok&&o.due===b.day){
    modWorldMarket.clock346.send(b,o);msg='Bod verstuurd om '+clockText346();
   }
   return ok;
  });
  if(!ok){toast(restriction||'Geen akkoord. Controleer het budget, de selectieruimte en lopende biedingen.');return true}
  const hold=key==='loan'&&modWorldLoans.waiting49(desk).find(r=>r.id===id);
  if(hold)msg='Voorstel verstuurd · verwacht antwoord op '+dateLabel(w,hold.review49);
  msg=msg||({no:'Bod ingetrokken',yes:'Tegenbod aanvaard',loan:'Huurcontract ondertekend',send:'Bod uitgebracht'})[key];
  if(d.open)await saveOffer347(d,button);
  else await saveWorld(w);
 }
 render();
 if(key==='next'||key==='prev'){
  const first=$('.deskSearch22 + .item15');
  if(first){
   if(!first.matches('button'))first.tabIndex=-1;
   first.focus({preventScroll:true});
   first.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 if(msg)toast(msg);
 return true;
}
function annualPrivate22(a){
 const period=new Map(),num=x=>Math.round(x*1000)/1000;
 const calendar=year=>year===w.year?w:boardCalendar49({year});
 for(const [year,day,title,change,bal,club] of a.entries.slice().reverse()){
  if(!period.has(year))period.set(year,{months:{},income:new Map(),revenue:0,out:0,back:0,start:num(bal-change),end:0});
  const item=period.get(year),month=Math.max(1,Math.ceil(12*modWorldDeals.portion11(calendar(year),day)-1e-8));
  const bucket=change<0?'out':club||title.startsWith('Dividend')?'revenue':'back';
  if(club&&change>0){
   const byClub=item.income.get(club)||new Map();
   byClub.set(title,num((byClub.get(title)||0)+change));item.income.set(club,byClub);
  }
  item[bucket]+=Math.abs(change);item.end=bal;
  const m=item.months[month]??={revenue:0,out:0,back:0};m[bucket]+=Math.abs(change);
 }
 const cycle=(year,m)=>{
  const cal=calendar(year);
  const last=n=>{
   let day=Math.max(0,Math.floor(end16(cal)*n/12)-2);
   while(day<end16(cal)&&modWorldDeals.portion11(cal,day+1)<=n/12+1e-8)day++;
   return day;
  };
  return 'Loonmaand '+m+' · '+dateLabel(cal,+m===1?0:last(+m-1)+1)+' – '+dateLabel(cal,last(+m));
 };
 return panel('Inkomsten en kasstroom',quiet('Alleen geboekte bedragen. Op de verkorte spelkalender verdelen we 52 loonweken over twaalf loonmaanden. Daardoor vallen er vier of vijf betaaldagen in een loonmaand. Maanden zonder boekingen zijn weggelaten.')+
  ([...period].reverse().map(([year,r])=>'<details class="year22" '+(year===w.year?'open':'')+'><summary>Seizoen '+year+' · '+cash(r.end-r.start)+'</summary>'+line15('Beginsaldo',cash(r.start))+line15('Inkomsten',cash(r.revenue),'Salaris, premies en dividend')+line15('Uitgaven en inleg',cash(r.out))+line15('Verkopen en overige ontvangsten',cash(r.back))+line15('Eindsaldo',cash(r.end))+
   (r.income.size?'<details><summary>Ontvangen per werkgever</summary>'+[...r.income].map(([id,a])=>'<h3>'+teamHC21(id)+'</h3>'+[...a].map(([kind,amount])=>line15(esc(kind),cash(amount))).join('')).join('')+'</details>':'')+
   Object.entries(r.months).map(([m,v])=>line15(esc(cycle(year,m)),cash(v.revenue+v.back-v.out),'Inkomsten '+cash(v.revenue)+' · uit '+cash(v.out)+' · overig '+cash(v.back))).join('')+'</details>').join('')||quiet('Je hebt nog geen betalingen ontvangen.')));
}

// The planner works on projections only. The only write operation is the
// separately confirmed first professional contract in action().
