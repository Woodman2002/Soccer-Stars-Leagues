// ui/owner.js
// The owner's overview reads the club's real desk. The same offer, loan or
// contract is opened from here and from the manager screen.
const modUiOwner=(()=>{
const {btn,esc,crest}=modUiShared;
const {cash}=modUiShared,{windowOpen}=modWorldMarket;
const D=modWorldDeals;
const control=(key,page)=>'office42:'+key+':'+page;
const route=page=>'go15:Eigendom:'+page;
function registration30(w,t,dateLabel){
 const K=modWorldCompetitions,last=K.cupDays[0]-1;
 const missing=[['stand','stadion'],['training','trainingsveld'],['medical','medisch centrum']]
  .filter(([id])=>t.absent9?.includes(id)).map(([,name])=>name);
 const gap=K.registrationGap42(w,t);
 const status=missing.length?'Nog nodig op niveau 1 of hoger — '+missing.join(', ')+'. ':
  gap>0?'Nog '+gap+(gap===1?' speler':' spelers')+' nodig voor toelating. ':'De huidige selectie voldoet voor inschrijving. ';
 if(t.insolvent22)return 'Inschrijving is uitgesloten tijdens de afwikkeling van het faillissement.';
 const plan=t.founded21?.wait42===w.year?'Je hebt gekozen voor een opbouwjaar. ':
  !K.registrationPeriod30(w,t.country)?'Het speelschema ligt vast. ':'';
 if(plan)return plan+'Volgende controle in seizoen '+(w.year+1)+' op '+dateLabel({...w,year:w.year+1},last)+'. '+
  status+'Vaste lasten lopen door. Je kunt je selectie alvast opbouwen via de markt.';
 return status+'Controle op '+dateLabel(w,last)+' na de reacties van die dag. Een open bod telt nog niet mee.';
}
function decisions(w,t,desk,{dateLabel,name,checkRegistration=true}){
 const rows=[];
 const add=(day,title,sub,action,kind='answer',year=w.year)=>{
  if(day==null||year>w.year||year===w.year&&day>=w.day)rows.push({day,title,sub,action,kind,year});
 };
 if(w.finished||!desk||desk.club!==t.id||w.owner21?.active!==t.id)return rows;
 const end=end16(w);
 if(checkRegistration&&!t.insolvent22){
  const plan=modWorldRecruitment.registration43(w,t);
  if(plan.missing||!plan.venue)add(17,'Inschrijving S'+plan.year+' in gevaar',plan.available+' inzetbaar verwacht'+(!plan.venue?' · voorzieningen ontbreken':''),control('Selectie','Planning'),'check',plan.year);
 }
 for(const x of modWorldPlayerDialogue.dates49(w,t)){
  const action='termsDesk49:'+esc(t.id)+':'+esc(x.owner)+':'+esc(x.id);
  if(x.callback!=null)add(x.callback,'Zaakwaarnemer · '+x.name,'Reactie op je persoonlijke voorstel',action,'waiting');
  add(x.day,'Contract · '+x.name,'Laatste dag om de persoonlijke voorwaarden te bespreken',action);
 }
 for(const o of modWorldIncoming.all28(desk))
  add(o.until,'Bod op '+o.name,name(o.buyer)+' · '+cash(o.price),'ownerOffer49:'+esc(o.id)+':'+esc(o.buyer));
 for(const p of t.roster){
  const due=modUiPlayerProfile.preDue42(w,t,p);
  if(due!=null)add(due,'Voorcontract van elders · '+p.name,'Bespreek een verlenging zolang hij nog vrij kan kiezen',control('Transfers','Ontvangen'));
 }
 for(const o of w.preBids42||[])if(o.year===w.year&&o.to===t.id)
  add(o.due,'Voorcontract · '+o.name,'Bekijk of trek je voorstel in',control('Transfers','Verstuurd'),'waiting');
 for(const o of w.crossBids42||[])if(o.year===w.year&&o.from===t.id&&!o.authorized)
  add(o.due,'Buitenlands bod op '+(t.roster.find(p=>p.id===o.id)?.name||''),name(o.to)+' · '+cash(o.fee),control('Transfers','Internationaal'));
 // The manager's calendar deliberately filters out other offices.
 // Reuse the live invitation deadline, even when its letter is gone.
 for(const x of modWorldMarket.partners49.replies49(w))if(x.club===t.id)
  add(x.day,'Samenwerking met '+x.name,x.renewal?'Samenwerking verlengen':'Samenwerking bekijken',control('Transfers','Clubrelaties'));
 for(const o of desk.offers||[])if(o.state==='open')
  add(o.due,'Bod op '+o.name,'Je bod wordt beoordeeld',control('Transfers','Verstuurd'),'waiting');
 for(const o of desk.offers||[])if(o.state==='counter')
  add(o.expires,'Tegenbod · '+o.name,o.personal17?cash(o.personal17)+'/wk':cash(o.ask),control('Transfers','Tegenbod'));
 for(const origin of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))for(const p of talent29.list(w,origin)){
  const a=p.race29;if(!a)continue;
  const mine=a.offers.find(x=>x.club===t.id),approval=mine&&talent29.approval42(w,origin,mine);
  const contact=talent29.invitations44(a).includes(t.id)||origin===t&&a.offers.some(x=>x.notice);
  if(approval||contact&&!mine)add(Math.max(w.day,a.due-1),p.name+' · jeugd',
   approval?'Bevestig het concept van de trainer':'De speler vergelijkt voorstellen',control('Jeugd',p.id));
  else if(mine)add(a.due,p.name+' · jeugd','De speler vergelijkt voorstellen',control('Jeugd',p.id),'waiting');
 }
 for(const x of modWorldLoans.waiting49(w,true))if(x.buyer===t.id){
  const p=w.teams[x.owner].roster.find(p=>p.id===x.id);
  if(p)add(x.review49,'Huurvoorstel voor '+p.name,name(x.owner)+' beoordeelt de verhuur',control('Transfers','Huur'),'waiting');
 }
 for(const x of modWorldLoans.requests49(w,true))if(modWorldLoans.recipient49(x)===t.id){
  const p=w.teams[x.owner].roster.find(p=>p.id===x.id);
  if(p)add(x.until,'Huurvoorstel voor '+p.name,x.named49?name(x.owner)+' biedt hem te huur aan':name(x.buyer)+' wil hem huren',modUiDesk.rentRoute49(x));
 }
 for(const {p,offer} of modUiClubStart.loanReplies(w,t))
  add(offer.until,'Huur eerder beëindigen · '+p.name,'Bekijk het voorstel','contract27:'+esc(p.id)+':'+esc(t.id));
 if(w.day>=2&&t.media44?.status==='held'&&t.media44.year===w.year&&t.media44.until>=w.day&&modWorldFinance.human9(w,t))
  add(t.media44.until,'Bod op mediarechten','Vergelijk het aanbod',control('Geld','Overzicht')+':media44');
 const options=t.roster.filter(p=>modWorldLoans.optionalPurchase49(w,p));
 if(options.length)add(end,'Koopopties · '+options.length,'Vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))+' · '+options.map(p=>p.name).join(', '),control('Transfers','Huur'),w.day>=modWorldLoans.optionDay14(w)?'answer':'information');
 for(const p of [...t.roster,...modWorldLoans.onLoan22(w,t)])if(p.loan?.end42)
  add(p.loan.end42,'Einde korte huur · '+p.name,p.loan.owner===t.id?'Keert terug in zijn laatste contractjaar':'Terug naar '+name(p.loan.owner)+' zonder koopoptie',control('Transfers','Huur'),'information');
 if(t.boss20?.deal21?.until===w.year&&!t.boss20.caretaker21&&t.boss20.id!=='me')
  add(end,'Contract hoofdtrainer',t.boss20.name+' · verlengen of opvolger zoeken',route('Staf'));
 const expiring=t.roster.filter(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
 if(expiring.length)add(end,'Aflopende contracten · '+expiring.length,expiring.map(p=>p.name).join(', '),control('Selectie','Contracten'));
 for(const p of t.roster){
  const a=p.mood17?.promise20;if(!a||!D.relations21.transferable42(a,t))continue;
  const terms=D.relations21.commitment(w,t,p);
  add(terms.dueDay??end,p.name+' · clubafspraak',terms.goal+' · '+terms.deadline,route('Spelers'));
 }
 if(t.policy21?.request)add(null,'Verzoek hoofdtrainer',t.policy21.request,route('Overleg'),'request');
 const arrears=modWorldCoachFinance.arrears45(w,t),held=modWorldCoachFinance.held45(w,t);
 if(arrears)add(null,'Achterstallig loon',cash(arrears),control('Geld','Toezicht'),'arrears');
 if(held)add(null,'Ontslagvergoeding in overleg',cash(held)+' gereserveerd',control('Geld','Toezicht'),'waiting');
 return rows.sort((a,b)=>a.year-b.year||(a.day??Infinity)-(b.day??Infinity));
}
function home(w,t,ui){
 const {ico,divName,dateLabel,amount15,name,emblem}=ui;
 const own=!w.unemployed20&&t.id===w.club&&t.boss20.id==='me';
 const a=t.policy21||{},b=t.boss20,f=t.founded21;
 const next=w.fixtures.filter(x=>!x.sc&&[x.h,x.a].includes(t.id)).sort((x,y)=>x.day-y.day)[0];
 const pending=modWorldCareer.ownPending(w),here=pending&&[pending.h,pending.a].includes(t.id);
 const playerCount=t.roster.length,available=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const intake=talent29.list(w,t).length;
 const cashPlan=modWorldFinance.budgetForecast(w,t);
 const days=x=>x<=w.day?'Vandaag':x===w.day+1?'Morgen':dateLabel(w,x);
 const slot=(icon,label,action,hint='')=>btn(action,ico(icon)+'<span>'+esc(label)+'</span>'+(hint?'<small>'+esc(hint)+'</small>':''),'oaTile42');
 const unit=(heading,items)=>'<section class="oaUnit42"><h3>'+esc(heading)+'</h3><div>'+items.map(x=>slot(...x)).join('')+'</div></section>';
 const colour=n=>n<0?'negative346':n>0?'positive346':'';
 const stat=(label,value,act,amount)=>btn(act,'<small>'+esc(label)+'</small><b class="'+colour(amount)+'">'+esc(String(value))+'</b>','oaStat42');
 const page=(i,l,p,h)=>[i,l,route(p),h],jump=(i,l,k,p,h)=>[i,l,control(k,p),h];
 const title=f?.wait42===w.year?'Opbouwjaar':t.pending22?'Nog niet ingeschreven':divName(t.division);
 const shirts=f?'<div class="oaShirts42"><img alt="Thuistenue" src="'+emblem(f,'thuis')+'"><img alt="Uittenue" src="'+emblem(f,'uit')+'"></div>':'';
 const coverage=available<5?available+' van 5 inzetbaar':available+' inzetbaar · minimaal 5 nodig';
 const setup='<div class="oaStart42"><b>'+coverage+'</b><progress value="'+Math.min(5,available)+'" max="5"></progress>'+
  '<small>'+esc(registration30(w,t,dateLabel))+'</small>'+
   btn(route('Spelers'),'Spelers zoeken '+ico('next'),'oaPrimary42')+'</div>';
 // Use ordinary profile dialogs, not an office switch. Opening a club
 // must not change who is viewing the transfer market or clear a draft.
 const opponent=next&&(next.h===t.id?next.a:next.h);
 const rival=w.teams[opponent]||w.defunct22?.[opponent];
 const line=next?'<span>'+ico('calendar')+esc(days(next.day))+'</span>'+
  (rival?crest(rival):'')+'<b>'+esc(name(opponent))+'</b><small>'+(next.h===t.id?'Thuis':'Uit')+'</small>':'';
 const fixture=rival?btn('clubview:'+esc(opponent),line+ico('next'),'oaFixture42 oaRoute346'):
  next?'<div class="oaFixture42">'+line+'</div>':'';
 // This panel describes the owned club. The next actionable fixture
 // may instead be the user's employer or national team, even on the same day.
 const resuming=pending&&ui.continuing49(pending);
 const controlMatch=pending&&!here?
  btn('tab:Overzicht','Naar wedstrijddag · '+esc(name(pending.h))+' – '+esc(name(pending.a)),'oaPrimary42'):pending?
  btn('cplay',own?(resuming?'Duel hervatten':'Wedstrijd spelen'):(resuming?'Verder kijken':'Live kijken'),'oaPrimary42')+btn('csim','Simuleren','tiny'):
  btn('nextday',ui.continueText346?.()||'Verder','oaPrimary42')+(ui.timeControl346?.()||'');
 const status=own?'Eigenaar en trainer':b.caretaker21?'Interim-trainer':'Hoofdtrainer';
 const role=own?'Je bepaalt de opstelling, tactiek en training en speelt de wedstrijden zelf.':
  'De trainer kiest de spelers, leidt de training en beslist tijdens duels. Je kunt live meekijken.';
 const power=talent29.delegated42(w,t)?'Jeugdcontracten bij je trainer':'Je beslist zelf over elk contract';
 const identity=crest(t)+'<span><small>'+esc((f?.place?f.place+' · ':'')+t.country+' · '+title)+'</small><b>'+esc(t.name)+'</b>'+
  '<em>'+esc((w.owner21.portfolio[t.id]?.pct||0)+'% eigendom · '+(a.vision||'Balans'))+'</em></span>'+ico('next');
 const banner='<section class="oaBanner42">'+
  '<header><h2>'+btn('clubview:'+esc(t.id),identity,'oaIdentity346 oaRoute346')+'</h2>'+shirts+'</header>'+
  '<div class="oaStats42">'+stat('Clubkas',amount15(t.cash),control('Geld','Overzicht'),t.cash)+stat('Prognose',amount15(cashPlan.closing),control('Geld','Prognose'),cashPlan.closing)+
  stat('Inzetbaar',available+' / '+playerCount,control('Selectie','Contracten'))+'</div>'+
  '<p class="oaRoom31">Voorzichtige raming na verplichtingen <b class="'+colour(cashPlan.prudent29)+'">'+esc(cash(cashPlan.prudent29))+'</b></p>'+
  (t.pending22?setup:fixture)+(w.finished?'':'<div class="oaMove42">'+controlMatch+'</div>')+(here&&!w.finished?modUiShared.simulationHint49(resuming,!own):'')+'</section>';
 const closing=w.finished&&!w.custom;
 return (closing?ui.ownerClosing49(t):'')+'<div class="oa42">'+
  (closing?'<details class="pause49"><summary>Clubgegevens en prognose</summary>'+banner+'</details>':banner)+
  '<div class="oaGroups42">'+
  unit('Selectie en markt',[
   jump('file','Contracten','Selectie','Contracten',playerCount+(playerCount===1?' speler':' spelers')),jump('team','Jeugd','Scout','Jeugd',intake+(intake===1?' talent':' talenten')),
   jump('swap','Transfers','Transfers','Markt',windowOpen(w)?'Markt open':'Vooruit plannen'),
   jump('in','Biedingen','Transfers','Ontvangen','In en uit'),jump('search','Scouting','Scout','Zoeken','Zoekopdracht'),
   jump('calendar','Huur','Transfers','Huur','Opties en terugkeer'),
   jump('shield','Clubrelaties','Transfers','Clubrelaties','Talentontwikkeling'),
   jump('world','Buitenland','Transfers','Internationaal'),jump('out','Verkoop','Transfers','Te koop'),page('list','Delegatie','Spelers')])+
  unit('Geld en organisatie',[
   ['chart','Jaarplan',control('Geld','Overzicht')+':planCash42','Scenario’s'],page('shield','Clubbeleid','Beleid','Doel en budget'),
   jump('tactics','Bouwen','Bestuur','Accommodatie','Stadion en staf'),
   ['star','Sponsors',control('Geld','Overzicht')+':sponsors42','Commercie'],
   ['heart','Kaartprijzen',control('Geld','Overzicht')+':commercial42','Seizoen en los'],
   page('cash','Inleggen','Organisatie','Kapitaal en schuld'),
   ['bank','Aandelen','own21:show:'+t.id,'Dividend'],jump('up','Premies','Geld','Premies'),jump('file','Toezicht','Geld','Toezicht')])+
  '<section class="oaLead42"><small>'+status+'</small><h3>'+
   btn('boss20:'+esc(t.id),ico('coach')+'<span>'+esc(own?'Jij':b.name)+'</span>'+ico('next'),'oaCoach346 oaRoute346')+'</h3><p>'+esc(role)+'</p>'+
   '<p>'+esc(power)+'.</p><div>'+btn(route('Staf'),own?'Rol overdragen':'Trainer beheren','tiny')+
   (own?btn('go15:Selectie:Kleedkamer','Kleedkamer','tiny'):btn(route('Overleg'),'Overleggen','tiny'))+
   (w.unemployed20?btn('own21:self','Zelf trainen','tiny'):'')+'</div></section>'+
  unit('Club en wedstrijden',[
   page('cup','Wedstrijden','Wedstrijden'),jump('list','Stand','Competities',t.division===4?'Wachtkamer':'Competitie'),
   own?['tactics','Tactiek','go15:Tactiek:Opstelling']:page('tactics','Opstelling','Sportief'),
   jump('heart','Supporters','Bestuur','Supporters'),page('coach','Directie','Organisatie'),page('past','Historie','Clubhistorie'),
   ['file','Spelbeheer','rulesworld','Back-up en instellingen']])+
  '</div></div>';
}
return {home,decisions,registration30};
})();
