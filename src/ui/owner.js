// ui/owner.js
// The owner's overview reads the club's real desk. The same offer, loan or
// contract is opened from here and from the manager screen.
const modUiOwner=(()=>{
const {btn,esc,crest}=modUiShared;
const {cash}=modUiShared,{windowOpen}=modWorldMarket;
const D=modWorldDeals;
const control=(key,page)=>'office42:'+key+':'+page;
const route=page=>'go15:Eigendom:'+page;
function decisions(w,t,desk,{dateLabel,name}){
 const rows=[];
 const add=(day,title,sub,action)=>rows.push({day,title,sub,action});
 if(w.finished)return rows;
 const end=end16(w);
 if(t.pending22&&!t.insolvent22&&w.registered42!==w.year&&w.day<modWorldCompetitions.cupDays[0]&&t.founded21?.wait42!==w.year)
  add(modWorldCompetitions.cupDays[0]-1,'Inschrijving afronden','Minimaal vijf inzetbare spelers en drie basisvoorzieningen',route('Beleid'));
 if(!t.insolvent22){
  const plan=modWorldRecruitment.registration43(w,t);
  if(plan.missing||!plan.venue)add(w.day,'Inschrijving S'+plan.year+' in gevaar',plan.available+' inzetbaar verwacht'+(!plan.venue?' · voorzieningen ontbreken':''),control('Selectie','Planning'));
 }
 for(const o of modWorldIncoming.all28(desk))
  add(o.until,'Bod op '+o.name,name(o.buyer)+' · '+cash(o.price),control('Transfers','Ontvangen'));
 for(const p of t.roster){
  const due=modUiPlayerProfile.preDue42(w,t,p);
  if(due!=null)add(due,'Voorcontract van elders · '+p.name,'Bespreek een verlenging zolang hij nog vrij kan kiezen',control('Transfers','Ontvangen'));
 }
 for(const o of w.preBids42||[])if(o.year===w.year&&o.to===t.id)
  add(o.due,'Voorcontract · '+o.name,'Bekijk of trek je voorstel in',control('Transfers','Verstuurd'));
 for(const o of w.crossBids42||[])if(o.from===t.id&&!o.authorized)
  add(o.due,'Buitenlands bod op '+(t.roster.find(p=>p.id===o.id)?.name||''),name(o.to)+' · '+cash(o.fee),control('Transfers','Internationaal'));
 for(const o of desk.offers||[])if(o.state==='counter')
  add(o.expires,'Tegenbod · '+o.name,o.personal17?cash(o.personal17)+'/wk':cash(o.ask),control('Transfers','Tegenbod'));
 for(const origin of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))for(const p of talent29.list(w,origin)){
  const a=p.race29;if(!a)continue;
  const mine=a.offers.find(x=>x.club===t.id),approval=mine&&talent29.approval42(w,origin,mine);
  const contact=talent29.invitations44(a).includes(t.id)||origin===t&&a.offers.some(x=>x.notice);
  if(approval||contact&&!mine)add(Math.max(w.day,a.due-1),p.name+' · jeugd',
   approval?'Bevestig het concept van de trainer':'De speler vergelijkt voorstellen',control('Jeugd',p.id));
 }
 for(const {p,offer} of modUiClubStart.loanReplies(w,t))
  add(offer.until,'Huur eerder beëindigen · '+p.name,'Bekijk het voorstel','contract27:'+esc(p.id)+':'+esc(t.id));
 if(t.media44?.status==='held'&&t.media44.year===w.year&&t.media44.until>=w.day&&modWorldFinance.human9(w,t))
  add(t.media44.until,'Bod op mediarechten','Vergelijk het aanbod',control('Geld','Overzicht'));
 const options=t.roster.filter(p=>p.loan?.option&&!p.loan.must28&&!p.loan.purchase42);
 if(options.length)add(end,'Koopopties · '+options.length,'Vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))+' · '+options.map(p=>p.name).join(', '),control('Transfers','Huur'));
 for(const p of [...t.roster,...modWorldLoans.onLoan22(w,t)])if(p.loan?.end42)
  add(p.loan.end42,'Einde korte huur · '+p.name,p.loan.owner===t.id?'Keert terug in zijn laatste contractjaar':'Terug naar '+name(p.loan.owner)+' zonder koopoptie',control('Transfers','Huur'));
 if(t.boss20?.deal21?.until===w.year&&!t.boss20.caretaker21&&t.boss20.id!=='me')
  add(end,'Contract hoofdtrainer',t.boss20.name+' · verlengen of opvolger zoeken',route('Staf'));
 const expiring=t.roster.filter(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
 if(expiring.length)add(end,'Aflopende contracten · '+expiring.length,expiring.map(p=>p.name).join(', '),control('Selectie','Contracten'));
 for(const p of t.roster){
  const a=p.mood17?.promise20;if(!a||!D.relations21.transferable42(a,t))continue;
  const terms=D.relations21.commitment(w,t,p);
  add(terms.dueDay??end,p.name+' · clubafspraak',terms.goal+' · '+terms.deadline,route('Spelers'));
 }
 if(t.policy21?.request)add(w.day,'Verzoek hoofdtrainer',t.policy21.request,route('Overleg'));
 const arrears=modWorldCoachFinance.arrears45(w,t),held=modWorldCoachFinance.held45(w,t);
 if(arrears)add(w.day,'Achterstallig loon',cash(arrears),control('Geld','Toezicht'));
 if(held)add(w.day,'Ontslagvergoeding in overleg',cash(held)+' gereserveerd',control('Geld','Toezicht'));
 return rows.sort((a,b)=>a.day-b.day);
}
function home(w,t,ui){
 const {ico,divName,dateLabel,amount15,name,emblem}=ui;
 const desk=D.office42(w,t);
 const own=!w.unemployed20&&t.id===w.club&&t.boss20.id==='me';
 const a=t.policy21||{},b=t.boss20,f=t.founded21;
 const next=w.fixtures.filter(x=>!x.sc&&[x.h,x.a].includes(t.id)).sort((x,y)=>x.day-y.day)[0];
 const pending=modWorldCareer.ownPending(w),here=pending&&[pending.h,pending.a].includes(t.id);
 const playerCount=t.roster.length,available=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const intake=talent29.list(w,t).length;
 const cashPlan=modWorldFinance.budgetForecast(w,t);
 const rows=decisions(w,t,desk,ui);
 const days=x=>x<=w.day?'Vandaag':x===w.day+1?'Morgen':dateLabel(w,x);
 const row=r=>btn(r.action,'<time>'+esc(days(r.day))+'</time><span><b>'+esc(r.title)+'</b><small>'+esc(r.sub)+'</small></span>'+ico('next'),'oaEvent42'+(r.day<=w.day+1?' near42':''));
 const slot=(icon,label,action,hint='')=>btn(action,ico(icon)+'<span>'+esc(label)+'</span>'+(hint?'<small>'+esc(hint)+'</small>':''),'oaTile42');
 const unit=(heading,items)=>'<section class="oaUnit42"><h3>'+esc(heading)+'</h3><div>'+items.map(x=>slot(...x)).join('')+'</div></section>';
 const stat=(label,value,act)=>btn(act,'<small>'+esc(label)+'</small><b>'+esc(String(value))+'</b>','oaStat42');
 const page=(i,l,p,h)=>[i,l,route(p),h],jump=(i,l,k,p,h)=>[i,l,control(k,p),h];
 const title=f?.wait42===w.year?'Opbouwjaar':t.pending22?'Nog niet ingeschreven':divName(t.division);
 const shirts=f?'<div class="oaShirts42"><img alt="Thuistenue" src="'+emblem(f,'thuis')+'"><img alt="Uittenue" src="'+emblem(f,'uit')+'"></div>':'';
 const setup='<div class="oaStart42"><b>'+available+' van 5 inzetbaar</b><progress value="'+Math.min(5,available)+'" max="5"></progress>'+
  '<small>'+esc(f?.wait42===w.year?'Je hebt gekozen voor een opbouwjaar. Inschrijving vanaf volgend seizoen.':
   w.registered42===w.year||w.day>=modWorldCompetitions.cupDays[0]?'Het speelschema ligt vast. De inschrijving opent weer bij de volgende voorbereiding.':
   'Stel je selectie samen voor de wachtcompetitie. Controle op '+dateLabel(w,17)+'.')+'</small>'+
   btn(route('Spelers'),'Spelers zoeken '+ico('next'),'oaPrimary42')+'</div>';
 const fixture=next?'<div class="oaFixture42"><span>'+ico('calendar')+esc(days(next.day))+'</span><b>'+esc(name(next.h===t.id?next.a:next.h))+'</b><small>'+(next.h===t.id?'Thuis':'Uit')+'</small></div>':'';
 const controlMatch=w.finished?btn('season','Nieuw seizoen','oaPrimary42'):pending?
  btn('cplay',here?own?'Wedstrijd spelen':'Live kijken':'Naar wedstrijddag','oaPrimary42')+btn('csim','Simuleren','tiny'):
  btn('nextday','Volgende dag','oaPrimary42')+btn('advance','Doorgaan','tiny');
 const status=own?'Eigenaar en trainer':b.caretaker21?'Interim-trainer':'Hoofdtrainer';
 const role=own?'Je bepaalt de opstelling, tactiek en training en speelt de wedstrijden zelf.':
  'De trainer kiest de spelers, leidt de training en beslist tijdens duels. Je kunt live meekijken.';
 const power=talent29.delegated42(w,t)?'Jeugdcontracten bij je trainer':'Je beslist zelf over elk contract';
 return '<div class="oa42"><section class="oaBanner42">'+
  '<header><div>'+crest(t)+'<div><small>'+esc((f?.place?f.place+' · ':'')+t.country+' · '+title)+'</small><h2>'+esc(t.name)+'</h2>'+
  '<span>'+esc((w.owner21.portfolio[t.id]?.pct||0)+'% eigendom · '+(a.vision||'Balans'))+'</span></div></div>'+shirts+'</header>'+
  '<div class="oaStats42">'+stat('Clubkas',amount15(t.cash),control('Geld','Overzicht'))+stat('Prognose',amount15(cashPlan.closing),control('Geld','Prognose'))+
  stat('Inzetbaar',available+' / '+playerCount,control('Selectie','Contracten'))+'</div>'+
  (t.pending22?setup:fixture)+'<div class="oaMove42">'+controlMatch+'</div></section>'+
  '<section class="oaQueue42"><h3>Jij bent aan zet <span>'+rows.length+'</span></h3>'+
  (rows.length?rows.slice(0,3).map(row).join('')+(rows.length>3?'<details><summary>Alle overige besluiten · '+(rows.length-3)+'</summary>'+rows.slice(3).map(row).join('')+'</details>':''):'<p>Geen openstaande besluiten.</p>')+
  '</section><div class="oaGroups42">'+
  unit('Selectie en markt',[
   jump('file','Contracten','Selectie','Contracten',playerCount+(playerCount===1?' speler':' spelers')),jump('team','Jeugd','Scout','Jeugd',intake+(intake===1?' talent':' talenten')),
   jump('swap','Transfers','Transfers','Markt',windowOpen(w)?'Markt open':'Vooruit plannen'),
   jump('in','Biedingen','Transfers','Ontvangen','In en uit'),jump('search','Scouting','Scout','Zoeken','Zoekopdracht'),
   jump('calendar','Huur','Transfers','Huur','Opties en terugkeer'),
   jump('world','Buitenland','Transfers','Internationaal'),jump('out','Verkoop','Transfers','Te koop'),page('list','Delegatie','Spelers')])+
  unit('Geld en organisatie',[
   ['chart','Jaarplan',control('Geld','Overzicht')+':planCash42','Scenario’s'],page('shield','Clubbeleid','Beleid','Doel en budget'),
   jump('tactics','Bouwen','Bestuur','Accommodatie','Stadion en staf'),
   ['star','Sponsors',control('Geld','Overzicht')+':sponsors42','Commercie'],
   ['heart','Kaartprijzen',control('Geld','Overzicht')+':commercial42','Seizoen en los'],
   page('cash','Inleggen','Organisatie','Kapitaal en schuld'),
   ['bank','Aandelen','own21:show:'+t.id,'Dividend'],jump('up','Premies','Geld','Premies'),jump('file','Toezicht','Geld','Toezicht')])+
  '<section class="oaLead42"><small>'+status+'</small><h3>'+esc(own?'Jij':b.name)+'</h3><p>'+esc(role)+'</p>'+
   '<p>'+esc(power)+'.</p><div>'+btn(route('Staf'),own?'Rol overdragen':'Trainer beheren','tiny')+
   (own?btn('go15:Selectie:Kleedkamer','Kleedkamer','tiny'):btn(route('Overleg'),'Overleggen','tiny'))+
   (w.unemployed20?btn('own21:self','Zelf trainen','tiny'):'')+'</div></section>'+
  unit('Club en wedstrijden',[
   page('cup','Wedstrijden','Wedstrijden'),jump('list','Stand','Competities',t.division===4?'Wachtkamer':'Competitie'),
   own?['tactics','Tactiek','go15:Tactiek:Opstelling']:page('tactics','Opstelling','Sportief'),
   jump('heart','Supporters','Bestuur','Supporters'),page('coach','Directie','Organisatie'),page('past','Historie','Clubhistorie')])+
  '</div></div>';
}
return {home,decisions};
})();
