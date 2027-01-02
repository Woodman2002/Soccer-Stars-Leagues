function squad(){
 const club=me();
 const loans=outgoingLoans(w);
 const onLoan=loans.length?panel('Verhuurd',loans.map(({p,t})=>'<div class="row">'+crest(t)+'<div class="grow">'+btn('loanProgress12:'+esc(p.id),esc(p.name),'tiny')+'<small>'+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):'')+' · '+Math.max(0,(p.starts||0)-(p.loan.startsAtLoan||0))+' officiële deelnames sinds verhuur</small></div>'+btn('clubview:'+t.id,'Club','tiny')+'</div>').join('')):'';
 // The editable list above already contains every eligible player. Keep only
 // the unavailable players, loans and links to the separate squad tools here.
 return '<div id="inline31"></div>'+modUiTeamSheet.absence14(w,club,true)+onLoan+
  '<div class="squad-tools">'+jump('Selectie','Vergelijken','Vergelijk spelers')+btn('lineups','Wedstrijdselecties')+'</div>';
}
const entryFacilities49={stand:'Stadion',training:'Trainingsveld',medical:'Medische zorg'};
function entryText49({low,high,missing}){
 const count=(low===high?low:low+'–'+high)+' inzetbaar verwacht · minimaal 5';
 const shortage=high<5?'Nog minstens '+quantity(5-high,'speler')+' nodig.':low<5?'Deelname hangt af van blessureherstel.':'';
 const facilities=missing.length?'Nog nodig voor deelname – '+missing.map(k=>entryFacilities49[k].toLowerCase()).join(', ')+'.':'';
 return [count,shortage,facilities].filter(Boolean).join(' · ');
}
// One set of dated entries for the agenda, month and day view. No state in the save.
function registrationCalendar28(t,add,other=false){
 const check=17,now=w.day,at=day=>dateLabel(w,day),title=(other?t.name+' · ':'')+'Competitie-inschrijving';
 const squad=other?'office42:Selectie:Planning':'go15:Selectie:Planning';
 const links=[[squad,other?'Spelers bekijken':'Selectie bekijken']];
 const basic='De bond controleert elke club op '+at(check)+', na de laatste reacties. Er zijn minimaal 5 inzetbare spelers, een stadion, een trainingsveld en medische zorg nodig.';
 const rule='Bij een ingeschreven club mogen spelers die later tekenen ook meedoen zodra ze speelgerechtigd zijn.';
 const reviewed=w.registered42===w.year;
 if(t.founded21?.wait42===w.year){
  add(check,'club','Opbouwjaar',title,'De club heeft gekozen voor deelname vanaf volgend seizoen.',{links});
  return;
 }
 if(now>check){
  // A later squad is not evidence of who qualified on the day itself.
  if(!other)add(check,'club','Clubcontrole',title,'De bond controleerde de clubs op spelers en voorzieningen.',{detail:basic+' '+rule});
  return;
 }
 if(reviewed&&!t.pending22){
  add(check,'ok','Ingeschreven',title,t.name+' doet mee. Je kunt nog steeds versterkingen aantrekken.',{detail:rule,links});
  return;
 }
 const estimate=modWorldCareer.entryOutlook49(w,t);
 const {low,high,injured,suspended,issues,missing:keys}=estimate;
 const required=entryFacilities49;
 const missing=keys.map(k=>required[k]);
 const forecast=low===high?String(low):low+'–'+high;
 const gap=5-high,short=gap>0,risk=low<5;
 const count=forecast+' '+(high===1?'speler verwacht':'spelers verwacht')+' · minimaal 5';
 const shortage=short?'Nog minstens '+gap+' '+(gap===1?'speler':'spelers')+' nodig.':risk?'Deelname hangt af van blessureherstel.':'';
 const facilities=missing.length?'Nog nodig voor deelname – '+missing.map(f=>f.toLowerCase()).join(', ')+'.':'';
 const why=[injured?injured+' geblesseerd':'',suspended?suspended+' geschorst':'',high-low?(high-low)+' onzeker door herstel':''].filter(Boolean).join(' · ');
 const checklist=[['Inzetbare spelers',forecast+(reviewed?' beschikbaar':' verwacht'),risk],...Object.entries(required).map(([k,label])=>{
  const absent=missing.includes(label);
  return [label,absent?'Ontbreekt':t.absent9?.includes(k)?'Gepland op '+at(modWorldFacilities.job(t,k).due):'Aanwezig',absent];
 })];
 const explanation='De bond telt op '+at(check)+' de inzetbare spelers na de overdrachten van die dag. Wie dan geblesseerd of geschorst is, telt niet mee.'+
  (issues?' Bij een tekort kan de club haar competitieplek verliezen.':low===5?' Met één extra uitvaller kom je onder het minimum.':'');
 const hub=other?'office42:':'go15:';
 if(risk)links.push([hub+'Transfers:Markt','Spelers zoeken']);
 if(missing.length)links.push([hub+'Bestuur:Accommodatie','Voorzieningen']);
 if(reviewed){
  const text='Een nieuwe inschrijving is pas volgend seizoen mogelijk.';
  add(check,'club','Geen inschrijving',title,['Deze club is nog niet toegelaten.',shortage,facilities].filter(Boolean).join(' '),
   {action:false,links,checklist,why,detail:text,rule:'Voor deelname zijn minimaal 5 inzetbare spelers en alle drie de voorzieningen nodig.'});
  return;
 }
 add(check,issues?'risk':'ok',issues?'Deelname in gevaar':'Geen actie nodig',title,count+' nodig. De bond controleert automatisch je selectie, stadion, trainingsveld en medische zorg.'+(issues?' '+[shortage,facilities].filter(Boolean).join(' '):''),
  {detail:explanation,checklist,why,rule,links});
 if(!issues||now>=check)return;
 // One pending task with one deadline. The advice of two days earlier is optional.
 const tag=other?t.name+' · ':'';
 if(risk&&now<=check-2)add(check-2,'market','Advies',tag+'Extra spelers regelen',count+' nodig. Een bod op '+at(check-2)+' krijgt normaal rond '+at(check)+' antwoord.',
  {detail:'De clubcontrole is op '+at(check)+'. Een tegenbod of uitstel kan te laat komen. Begin zo vroeg mogelijk of bekijk je eigen jeugd.',links});
 add(check-1,'club','Actie nodig',tag+'Laatste dag vóór de clubcontrole',[shortage,missing.length?facilities:'','Alleen tijdig afgeronde afspraken tellen op '+at(check)+' mee.'].filter(Boolean).join(' '),
  {action:true,links,detail:basic+(risk?' Kies bij een nieuw bod “Vandaag antwoord vragen” of kijk of je een jeugdspeler kunt contracteren. Een akkoord is niet gegarandeerd.':'')});
}
function seasonBreak49(day,compact=false){
 const nextStart=new Date(epoch16({year:w.year+1})).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 const gap=(epoch16({year:w.year+1})-epoch16(w))/86400000-day;
 const interval=gap===1?'1 dag':gap+' dagen';
 const effect='Spelers herstellen en worden ouder. Hun wedstrijdritme neemt af.';
 if(compact)return '<details class="pause49"><summary>'+esc(nextStart)+' · '+esc(interval)+' pauze</summary>'+quiet(effect)+'</details>';
 return 'De voorbereiding begint op '+nextStart+', '+interval+' na de afsluiting. '+effect;
}
function calendarEvents28(ff,trainerOnly=false){
 const entries=[],t=me(),other=!trainerOnly&&w.teams[w.owner21?.active],at=n=>dateLabel(w,n);
 const add=(day,kind,status,title,summary,options={})=>{
  if(Number.isInteger(day)&&day>=0)entries.push({day,kind,status,title,summary,...options});
 };
 if(w.custom)return entries;
 if(!trainerOnly){
  const team=!w.unemployed20&&!modWorldDeals.ownerOnly21(w)&&t;
  // A transfer between the two offices is still only one bill. Keep
  // separate instalments on the same day, including identical amounts.
  const seen=new Set(),A=modUiAccounts;
  for(const club of new Set([team,other])){
   if(!club||club.insolvent22)continue;
   const fee=modUiLicensing.licenceEvent49(w,club);
   const link=club===team?'go15:Geld:Overzicht':'office42:Geld:Overzicht';
   const links=[[link,'Bekijk de clubkas']];
   if(fee)add(fee.day,'money',(other?club.name:'Clubkas')+' → bond',fee.name+' · '+cash(fee.n),
    'De club betaalt de bond automatisch. De loonronde staat hier los van.',{links});
   const bank=A.bankPayment49(w,club);
   if(bank)add(bank.day,'money',club.name+' → bank','Bank · raming '+cash(bank.amount),
    bank.detail,{detail:bank.basis,links});
   if(!w.finished)for(const x of w.globe20?.bills||[]){
    if(x.year!==w.year||seen.has(x)||x.to!==club.id&&x.from!==club.id||!x.amount)continue;
    const {note,cancelled}=A.billLine49(w,club,x);
    if(cancelled)continue;
    const {payer,receiver}=A.billNames49(w,club,x);
    seen.add(x);
    add(x.day??1,'money',payer+' → '+receiver,'Transfertermijn · '+cash(x.amount),
     [x.name,note].filter(Boolean).join(' · '),{detail:'De betaling gaat automatisch op de afgesproken datum.',links});
   }
  }
 }
 for(const x of w.education49?.people.me?.reminders||[])if(x.year===w.year&&w.teams[x.club]){
  add(x.due,'person','Opleiding',modWorldEducation.courses[x.key].name+' · opnieuw bespreken',w.teams[x.club].name,
   {detail:x.reason,links:[[x.linked?'ct34:open:'+x.club:'go15:Trainer:Opleidingen','Aanvraag bekijken']]});
 }
 for(const p of modWorldEducation.current(w)){
  const c=modWorldEducation.courses[p.key];
  for(const slot of modWorldEducation.dates(w,p)){
   const when=slot.exam?'Herkansing':'Les '+slot.number+' van '+c.lessons;
   add(slot.day,'person','Opleiding',c.name+' · '+when,p.leave?'Je assistent verzorgt de training.':'Studie in eigen tijd.',
    {detail:slot.exam?'Deze toets is inbegrepen.':'Betaling op de lesdag. Wedstrijden gaan voor.',links:[['go15:Trainer:Opleidingen','Opleiding bekijken']]});
  }
 }
 const market=[['go15:Transfers:Markt','Transfermarkt']],board=[['go15:Bestuur:Overleg','Naar overleg']];
 for(const x of modWorldCoachTalk.active(w)){
  const waiting=waitingCoach49(x);
  add(waiting?x.due:x.until,'person',waiting?'Reactie verwacht':'Reageren',x.state+' · '+name(x.id),
   waiting?'Het bestuur beoordeelt je sollicitatie.':'Reageer uiterlijk op '+at(x.until)+'. Daarna sluit het gesprek.',
   {waiting,club:x.id,action:!waiting,links:[['ct34:open:'+x.id,'Gesprek bekijken']]});
 }
 for(const claim of modUiCoachFinance.settlements(w)){
  if(claim.s.dueYear===w.year)add(claim.s.dueDay,'money','Uiterste reactie','Afkoopsom · '+claim.t.name,'Het schikkingsvoorstel vervalt. Zonder akkoord blijft je recht op de volledige vergoeding bestaan.',
   {action:true,club:claim.t.id,links:[['go15:Trainer:Vermogen','Schikking bekijken']]});
 }
 const finals=finals16(w),last=end16(w);
 add(finals,'club','Interlands','Internationale eindrondes','De eindtoernooien voor landenteams beginnen.',{links:[['go15:Interlands:Toernooien','Toernooien']]});
 add(last,'club','Seizoen','Einde van het seizoen','De eindstand, clubfinanciën en contracten worden verwerkt.',
  {detail:'De bond beslist automatisch over de licentie. '+seasonBreak49(last)});
 if(w.unemployed20){
  if(other){
   if(w.day<=17)registrationCalendar28(other,add,true);
   const desk={club:other.id,offers:other.offers22,incoming:other.desk42?.incoming,inbox28:other.desk42?.inbox28,day:w.day};
   for(const row of modUiOwner.decisions(w,other,desk,{dateLabel,name})){
    if(row.year!==w.year||row.kind==='check')continue;
    const waiting=row.kind==='waiting';
    add(row.day??w.day,'club','Eigenaar · '+other.name,row.title,row.sub,{action:!waiting,waiting,links:[[row.action,'Naar de club']]});
   }
  }
  return entries;
 }
 registrationCalendar28(t,add);
 add(0,'club','Voorbereiding','Start van de voorbereiding','Plan oefenduels en bouw wedstrijdritme op vóór de competitie.',{links:w.day<17?[['friendly','Oefenduels plannen']]:[]});
 if(other&&other.id!==w.club&&w.day<=17)registrationCalendar28(other,add,true);
 // A review is automatic. Do not mark a target as a decision or a
 // mandatory response. Include the owner's club on its own account.
 const monitored=new Set([!w.unemployed20&&!modWorldDeals.ownerOnly21(w)&&t,other]);
 for(const club of monitored){
  if(!club||club.insolvent22||w.finished)continue;
  const review=modUiLicensing.review46(w,club),goal=club.watch11?.deadline;
  const link=club===t&&!w.unemployed20&&!modWorldDeals.ownerOnly21(w)?'go15:Geld:Toezicht':'toezicht11:club:'+club.id;
  const links=[[link,'Bekijk de situatie']];
  if(review){
   add(review,'money','Financieel toezicht',club.name+' · Nieuwe beoordeling',
    'De bond kijkt of de club haar rekeningen kan betalen en of herstel nog haalbaar is. Je hoeft geen aanvraag te doen.',{links});
   if(review>w.day)add(review-1,'money','Hersteltermijn',club.name+' · Morgen kijkt de bond opnieuw',
    'Bekijk wat je nu nog kunt doen. Bij een verkoop telt het geld pas als de club het ontvangt.',{links,action:true});
  }else if(goal>=w.day&&goal>0)add(goal,'money','Herstelplan',club.name+' · Streefdatum',
   'Dit is het doel van het herstelplan. Een maatregel loopt vandaag niet vanzelf af.',{links});
 }
 const winter=at(164);
 add(26,'market','Deadline Day','Zomermarkt sluit','Laatste dag voor directe transfers en huur. Nieuwe spelers mogen meteen meedoen.',
  {detail:'Ook een speler die op '+at(26)+' tekent, mag meteen meedoen als hij beschikbaar is. Alleen een bod uitbrengen is niet genoeg. De eerdere clubcontrole staat hier los van.',links:market});
 add(27,'market','Transfers','Zomermarkt gesloten','Nieuwe aankopen bij andere clubs sluiten vanaf '+winter+' aan. Huren kan dan weer.',
  {detail:'Je kunt blijven bieden. Clubloze spelers en eigen jeugd die hun eerste profcontract tekenen, kunnen wel direct aansluiten.',links:market});
 add(164,'market','Transfers','Transfermarkt weer open','Afgesproken transfers gaan in. Je kunt weer direct kopen en huren t/m '+at(last)+'.',{links:market});
 add(last,'market','Deadline Day','Laatste transferdag','Rond openstaande deals af vóór de seizoenswissel.',{links:market});
 for(const x of birthdays15())if(x.day<=last)add(x.day,'person','Verjaardag',x.p.name+(x.day<w.day?' is '+x.age+' jaar geworden':' wordt '+x.age+' jaar'),'De leeftijd wordt automatisch bijgewerkt.',{links:[['player:'+x.i,'Spelersprofiel']]});
 const expiring=t.roster.filter(p=>p.contract===1&&!p.loan);
 if(expiring.length&&w.day<=finals16(w)+5)add(finals16(w)+5,'person','Contracten','Aflopende contracten',expiring.length===1?expiring[0].name+' zit in zijn laatste contractjaar.':expiring.length+' spelers zitten in hun laatste contractjaar.',
  {detail:'Bekijk wie je wilt behouden. Zonder verlenging kan een speler bij de seizoenswissel vertrekken.',links:[['go15:Selectie:Contracten','Contracten bekijken']]});
 for(const o of modWorldIncoming.all28(w))add(o.until,'market','Reageren','Bod op '+o.name,name(o.buyer)+' biedt '+cash(o.price)+'. Reageer uiterlijk op '+at(o.until)+'.',
  {action:true,detail:'Zonder reactie vervalt het bod.',links:[['focus28:'+esc(o.id)+':'+esc(o.buyer),'Bod bekijken']]});
 if(!w.unemployed20&&t.boss20?.id==='me')for(const p of t.roster){
  const meeting=p.rel21?.later34;
  if(meeting?.year===w.year&&!meeting.sent&&meeting.boss===t.boss20.id)
   add(meeting.day,'person','Vervolggesprek',p.name,'Samen de situatie opnieuw bespreken.',{links:[['talk20:'+esc(p.id),'In gesprek']]});
  const a=p.mood17?.promise20;if(!a?.kind||a.kind==='bid')continue;
  const {dueDay,goal}=room21.commitment(w,t,p);
  add(dueDay,'person',a.hard?'Afspraak':'Intentie',p.name,goal,{links:[['go15:Selectie:Kleedkamer','Kleedkamer']]});
 }
 for(const x of modWorldLoans.waiting49(w,true)){
  if(trainerOnly&&x.buyer!==w.club)continue;
  const p=w.teams[x.owner].roster.find(v=>v.id===x.id);
  const route=x.buyer===w.club&&!w.unemployed20?'go15:Transfers:Huur':'office42:Transfers:Huur';
  if(p)add(x.review49,'market','Huur','Antwoord over '+p.name,
   name(x.owner)+' beoordeelt het voorstel van '+name(x.buyer)+'. Er is nog geen akkoord.',
   {links:[[route,'Huurvoorstellen bekijken']]});
 }
 for(const x of modWorldCareer.calendarReplies(w,true)){
  if(trainerOnly&&x.club!==w.club)continue;
  if(x.kind==='partner'){
   add(x.day,'market','Clubrelaties',(x.club===w.club?'':name(x.club)+' · ')+'Samenwerking met '+x.name,
    (x.renewal?'Laatste dag om te verlengen.':'Laatste dag om te reageren.')+' Zonder antwoord vervalt het voorstel.',
    {action:true,links:[[calendarReplyRoute(x),'Samenwerking bekijken']]});
   continue;
  }
  if(x.kind==='rentRequest'){
   add(x.until,'market',x.lender49?'Huur':'Verhuur',(x.club===w.club?'':name(x.club)+' · ')+'Huurvoorstel voor '+x.name,
    (x.lender49?name(x.lender49)+' biedt hem te huur aan.':name(x.buyer)+' wil hem huren.')+' Zonder akkoord vervalt het voorstel.',
    {action:true,links:[[calendarReplyRoute(x),'Huurvoorstel bekijken']]});
   continue;
  }
  if(x.kind!=='terms')continue;
  const links=[[calendarReplyRoute(x),'Naar het gesprek']],title=(x.club===w.club?'':name(x.club)+' · ')+x.name;
  if(x.callback!=null)add(x.callback,'person','Zaakwaarnemer',title,'Reactie op je persoonlijke voorstel.',{waiting:true,links});
  add(x.day,'person','Onderhandeling',title,'Laatste dag om de persoonlijke voorwaarden te bespreken.',{action:true,links});
 }
 if(!w.unemployed20&&w.private21){
  for(const row of w.private21.talks)if(row.year===w.year&&row.club===w.club&&row.due&&!row.closed)add(row.due,'club','Bestuur','Besluit over '+modWorldDeals.topics21[row.key],'Je hoort wat het bestuur heeft besloten.',{waiting:true,links:board});
  if(!w.finished&&w.owner21?.active!==w.club){
   const {offers,current}=chairOffers346(t,w.private21.talks.filter(x=>x.club===w.club));
   const terms=offers.filter(current),invite=w.private21.invite;
   if(terms.length||invite){
    const proposal=terms.length===1?'Tegenvoorstel · '+modWorldDeals.topics21[terms[0].key]:
     terms.length+' tegenvoorstellen van het bestuur';
    const title=invite?'Gesprek met de voorzitter'+(terms.length?' en '+terms.length+' tegenvoorstel'+(terms.length===1?'':'len'):''):proposal;
    const summary=[invite&&(invite.text||'De voorzitter wil met je praten.'),...terms.map(x=>modWorldDeals.topics21[x.key]+' · '+x.text)].filter(Boolean);
    add(invite?Math.max(w.day,invite.day):w.day,'club',invite?'Uitnodiging':'Bestuur',title,summary.join(' '),
     {action:true,openEnded:true,links:board});
   }
  }
  const salary=modWorldDeals.nextSalary10(w,w.private21.contract);
  if(salary)add(salary.day,'money','Clubkas → privé','Trainersloon · '+cash(salary.amount),'Je club betaalt jou automatisch als er genoeg geld is.',
   {detail:'Je club betaalt je weekloon automatisch als er genoeg geld in kas is. Bij een tekort kan een deel later komen. Je ziet het ontvangen bedrag bij Vermogen.',links:[['go15:Trainer:Vermogen','Mijn vermogen']]});
  if(w.private21.contract?.until===w.year)add(last,'person','Contract','Je trainerscontract loopt af','Bekijk je afspraken voor volgend seizoen.',{links:[['go15:Trainer:Contract','Mijn contract']]});
 }
 if(w.invitation&&w.invitation.until>=w.day){
  const inv=w.invitation,offer=modUiDesk.invitation49(w,inv);
  add(inv.until,'club','Reageren','Oefenduel tegen '+name(inv.club),offer.when+'. Reageer uiterlijk op '+at(inv.until)+'.',
   {action:true,detail:'Het duel staat pas vast als je de uitnodiging aanneemt. Zonder antwoord vervalt de uitnodiging.',links:offer.links});
 }
 for(const x of w.friendlyRequests||[]){
  const waiting=x.due!=null,day=waiting?x.due:x.until;
  add(day,'club',waiting?'In behandeling':'Tegenvoorstel','Oefenduel tegen '+name(x.club),
   (x.away?'Uit':'Thuis')+' op '+at(x.day)+' · '+(waiting?'de club reageert op ':'reageer uiterlijk op ')+at(day)+'.',
   {waiting,action:!waiting,links:[['sparOffer:'+esc(x.club),waiting?'Aanvraag bekijken':'Vergelijk het voorstel']]});
 }
 for(const b of modWorldFacilities.jobs(t))if(b.due<=end16(w))add(b.due,'club','Accommodatie',buildings[b.kind]+' gereed','De verbouwing is naar verwachting klaar.',{links:[['go15:Bestuur:Accommodatie','Accommodatie']]});
 if(!trainerOnly){
  for(const {p,offer} of modUiClubStart.loanReplies(w,t))
   add(offer.until,'market','Huur','Huur eerder beëindigen · '+p.name,'Zonder akkoord loopt de huur door.',
    {action:true,links:[['contract27:'+esc(p.id)+':'+esc(t.id),'Bekijk het voorstel']]});
  const options=t.roster.filter(p=>modWorldLoans.optionalPurchase49(w,p));
  if(options.length){
   const start=modWorldLoans.optionDay14(w),names=options.map(p=>p.name).join(', ');
   const links=[['go15:Transfers:Huur','Bekijk de huurafspraken']];
   add(start,'market','Huur','Koopopties beschikbaar',names+' · beslis uiterlijk op '+at(last)+'.',{links});
   add(last,'market','Reageren','Koopopties verlopen',names+' · zonder aankoop keren de spelers terug.',{action:w.day>=start,links});
  }
 }
 const games=ff.filter(f=>f.type==='league'&&!f.withdrawn22&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 for(const n of [4,8,12,14])if(games[n-1])add(games[n-1].day,'club','Bestuur','Beoordeling na '+n+' competitieduels','Het bestuur beoordeelt je prestaties en doelstellingen.',{links:[['go15:Bestuur:Bestuur','Bestuursvertrouwen']]});
 for(const p of t.roster)if(p.injuredUntil>w.day&&w.day<=last){
  const window=modWorldTraining.health21.interval14(t,p,w.day);
  const links=[['go15:Selectie:Fitheid','Fitheid bekijken']];
  add(w.day,'person','Blessure',p.name,window.text+'.',{links});
  const first=w.day+window.low,end=w.day+window.high;
  if(first<=last)add(first,'person','Herstel verwacht',p.name,
   'Vroegste verwachte rentree. De medische staf schat '+at(first)+' t/m '+at(end)+'. Controleer de inzetbaarheid op de wedstrijddag.',{links});
 }
 if(w.nationalCamp&&t.roster.some(p=>awayOnDuty(w,p)))add(w.nationalCamp.end,'club','Interlands','Laatste dag bij de nationale ploeg','De internationals keren na deze dag terug naar je club.');
 if(w.training)add(w.training.due,'person','Training','Trainingsrapport'+(w.training.name?' van '+w.training.name:''),'De staf beoordeelt het trainingsblok.',{links:[['go15:Selectie:Groei','Ontwikkeling']]});
 calendarYouth29(t,add);
 for(const order of talent29.orders42(w))add(order.due,'person','Scouting','Scout keert terug','De resultaten van de zoekopdracht worden bekend.',{links:[['go15:Scout:Rapporten','Scoutrapporten']]});
 const bids=(list,property)=>{
  for(const o of list)if(o.state!=='done'){
   const reply=o.state==='counter',day=reply?o.expires:o.due;
   add(day,'market',reply?'Reageren':'Transfers',(property?property.name+' · ':'')+(reply?'Tegenbod':'Reactie verwacht')+(o.name?' voor '+o.name:''),
    reply?'Reageer uiterlijk op '+at(day)+'. Daarna vervalt het tegenbod.':'Je bod wordt beoordeeld. De reactie kan later komen.',
    {action:reply,waiting:!reply,links:[[property?(reply?'office42:Transfers:Tegenbod':'office42:Transfers:Verstuurd'):reply?'openbids:counter':'openbids:sent','Biedingen bekijken']]});
  }
 };
 bids(w.offers);
 if(other&&(w.unemployed20||other.id!==w.club)){
  bids(other.offers22||[],other);
  for(const o of modWorldIncoming.both42(w))if(o.owner===other.id)add(o.until,'market','Reageren',other.name+' · Bod op '+o.name,
   name(o.buyer)+' biedt '+cash(o.price)+'. Reageer uiterlijk op '+at(o.until)+'.',
   {action:true,links:[['ownerOffer49:'+esc(o.id)+':'+esc(o.buyer),'Bod bekijken']]});
 }
 for(const t of new Set([!w.unemployed20&&w.teams[w.club],other].filter(Boolean))){
  const view=t===other&&(w.unemployed20||t.id!==w.club)?'office42:Transfers:':'go15:Transfers:';
  for(const p of t.roster){
   const due=preDue42(w,t,p);
   if(due!=null)add(due,'market','Voorcontract van elders',p.name,'Je kunt nog een verlenging bespreken.',{action:true,links:[[view+'Ontvangen','Bekijk de situatie']]});
  }
  for(const o of w.preBids42||[])if(o.year===w.year&&o.to===t.id)add(o.due,'market','Voorcontract',o.name,'De speler vergelijkt voorstellen.',{waiting:true,links:[[view+'Verstuurd','Bekijk je voorstel']]});
 }
 for(const a of w.forward14||[]){
  const involved=id=>id===other?.id||!w.unemployed20&&id===w.club;
  if(involved(a.from)||involved(a.to))add(a.start,'market','Transfer afgesproken',a.name,name(a.from)+' → '+name(a.to)+'. De overstap gaat op deze datum in.',{links:market});
 }
 return entries;
}

function calendarReplyRoute(x){
 const t=w.teams[x.club];
 switch(x.kind){
  case 'terms':
   if(w.unemployed20||x.club!==w.club)return 'termsDesk49:'+esc(x.club)+':'+esc(x.owner)+':'+esc(x.id);
   return x.owner===t.id?'renew:'+t.roster.findIndex(p=>p.id===x.id):'bid:'+esc(x.owner)+':'+esc(x.id);
  case 'settlement':return 'go15:Trainer:Vermogen';
  case 'loan':return 'contract27:'+esc(x.id)+':'+esc(x.club);
  case 'partner':return !w.unemployed20&&x.club===w.club?'clubpair49:'+esc(x.sender):'office42:Transfers:Clubrelaties';
  case 'rentRequest':return modUiDesk.rentRoute49({...x,owner:x.lender49||x.club,day:x.started});
  case 'pre':return (w.unemployed20||x.club!==w.club?'office42:Transfers:':'go15:Transfers:')+'Ontvangen';
 }
}
