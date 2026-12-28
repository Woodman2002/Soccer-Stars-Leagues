function squad(){
 const club=me();
 const players=(group,offset)=>group.map((p,i)=>'<button class="player-tile" data-act="player:'+(offset+i)+'"><span class="player-grade">'+overall(p)+'</span><span><b>'+(offset===0?i+1+' · ':'')+esc(p.name)+'</b><small>'+flag(p.nat)+' '+esc(p.profile)+' · '+p.age+' jaar</small><small>Bereik '+freeRange(powerLimit(p))+'% · +'+timeContribution(p).toFixed(2).replace('.',',')+' s</small></span><span class="condition"><b>'+Math.round(p.fit)+'%</b><small>'+(awayOnDuty(w,p)?'Interlandreis':p.injuredUntil>w.day?'Geblesseerd':'Fitheid')+'</small></span></button>').join('');
 const formation=teamForm(club);
 const lineup='<div id="inline31"></div>';
 const loans=outgoingLoans(w);
 const onLoan=loans.length?panel('Verhuurd',loans.map(({p,t})=>'<div class="row">'+crest(t)+'<div class="grow"><b>'+esc(p.name)+'</b><small>'+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):'')+' · '+Math.max(0,(p.starts||0)-(p.loan.startsAtLoan||0))+' officiële deelnames sinds verhuur</small></div>'+btn('clubview:'+t.id,'Club','tiny')+'</div>').join('')):'';
 return lineup+panel('Actieve basis','<div class="time-total">Bedenktijd per beurt <b>'+club.roster.slice(0,5).reduce((n,p)=>n+timeContribution(p),0).toFixed(2).replace('.',',')+' s</b></div><div class="squad-tools">'+jump('Selectie','Vergelijken','Vergelijk spelers')+btn('lineups','Wedstrijdselecties')+'</div>'+players(club.roster.slice(0,5),0))+panel('Wisselbank',players(club.roster.slice(5),5))+onLoan;

}
// One set of dated entries for the agenda, month and day view. No state in the save.
function registrationCalendar28(t,add,other=false){
 const check=17,now=w.day,at=day=>dateLabel(w,day),title=(other?t.name+' · ':'')+'Competitie-inschrijving';
 const squad=other?'ownerBids14':'go15:Selectie:Planning';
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
 // Use only the medical staff's published recovery interval, never the hidden return date.
 let low=0,high=0,injured=0,suspended=0;
 const remaining=check-now;
 for(const p of t.roster){
  if(!(p.contract>0)||p.loan?.owner===t.id)continue;
  if(p.suspended20>check){suspended++;continue}
  const recovery=modWorldTraining.health21.interval14(t,p,now);
  if(recovery.low<=remaining)high++;else injured++;
  if(recovery.high<=remaining)low++;
 }
 const required={stand:'Stadion',training:'Trainingsveld',medical:'Medische zorg'};
 const missing=Object.keys(required).filter(k=>t.absent9?.includes(k)&&!(modWorldFacilities.job(t,k)?.due<=check)).map(k=>required[k]);
 const forecast=low===high?String(low):low+'–'+high;
 const gap=5-high,short=gap>0,risk=low<5,issues=risk||missing.length>0;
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
 if(risk&&!other)links.push(['go15:Transfers:Markt','Spelers zoeken']);
 if(missing.length&&!other)links.push(['go15:Bestuur:Accommodatie','Voorzieningen']);
 if(reviewed){
  const text='Een nieuwe inschrijving is pas volgend seizoen mogelijk.';
  add(check,'club','Geen inschrijving',title,['Deze club is nog niet toegelaten.',shortage,facilities].filter(Boolean).join(' '),
   {action:false,links,checklist,why,detail:text,rule:'Voor deelname zijn minimaal 5 inzetbare spelers en alle drie de voorzieningen nodig.'});
  return;
 }
 add(check,issues?'risk':'ok',issues?'Deelname in gevaar':'Geen actie nodig',title,count+' nodig.'+(issues?' '+[shortage,facilities].filter(Boolean).join(' '):''),
  {detail:explanation,checklist,why,rule,links});
 if(!issues||now>=check)return;
 // One pending task with one deadline. The advice of two days earlier is optional.
 const tag=other?t.name+' · ':'';
 if(risk&&now<=check-2)add(check-2,'market','Advies',tag+'Extra spelers regelen',count+' nodig. Een bod op '+at(check-2)+' krijgt normaal rond '+at(check)+' antwoord.',
  {detail:'De clubcontrole is op '+at(check)+'. Een tegenbod of uitstel kan te laat komen. Begin zo vroeg mogelijk of bekijk je eigen jeugd.',links});
 add(check-1,'club','Actie nodig',tag+'Laatste dag vóór de clubcontrole',[shortage,missing.length?facilities:'','Alleen tijdig afgeronde afspraken tellen op '+at(check)+' mee.'].filter(Boolean).join(' '),
  {action:true,links,detail:basic+(risk?' Kies bij een nieuw bod “Vandaag antwoord vragen” of kijk of je een jeugdspeler kunt contracteren. Een akkoord is niet gegarandeerd.':'')});
}
function calendarEvents28(ff){
 const entries=[],t=me(),other=w.teams[w.owner21?.active],at=n=>dateLabel(w,n);
 const add=(day,kind,status,title,summary,options={})=>{
  if(Number.isInteger(day)&&day>=0)entries.push({day,kind,status,title,summary,...options});
 };
 if(w.custom)return entries;
 const market=[['go15:Transfers:Markt','Transfermarkt']],board=[['go15:Bestuur:Overleg','Naar overleg']];
 registrationCalendar28(t,add);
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
 const last=end16(w),winter=at(164);
 add(26,'market','Deadline Day','Zomermarkt sluit','Laatste dag voor directe transfers en huur. Nieuwe spelers mogen meteen meedoen.',
  {detail:'Ook een speler die op '+at(26)+' tekent, mag meteen meedoen als hij beschikbaar is. Alleen een bod uitbrengen is niet genoeg. De eerdere clubcontrole staat hier los van.',links:market});
 add(27,'market','Transfers','Zomermarkt gesloten','Nieuwe aankopen bij andere clubs sluiten vanaf '+winter+' aan. Huren kan dan weer.',
  {detail:'Je kunt blijven bieden. Clubloze spelers en eigen jeugd die hun eerste profcontract tekenen, kunnen wel direct aansluiten.',links:market});
 add(164,'market','Transfers','Transfermarkt weer open','Afgesproken transfers gaan in. Je kunt weer direct kopen en huren t/m '+at(last)+'.',{links:market});
 add(last,'market','Deadline Day','Laatste transferdag','Rond openstaande deals af vóór de seizoenswissel.',{links:market});
 add(last,'club','Seizoen','Einde van het seizoen','De eindstand, clubfinanciën en contracten worden verwerkt.',
  {detail:'De bond beslist automatisch over de licentie. Die bepaalt of en op welk niveau de club volgend seizoen mag meedoen.'});
 add(finals16(w),'club','Interlands','Internationale eindrondes','De eindtoernooien voor landenteams beginnen.',{links:[['go15:Interlands:Toernooien','Toernooien']]});
 for(const x of birthdays15())if(x.day<=last)add(x.day,'person','Verjaardag',x.p.name+' wordt '+x.age,'De leeftijd wordt automatisch bijgewerkt.',{links:[['player:'+x.i,'Spelersprofiel']]});
 const expiring=t.roster.filter(p=>p.contract===1&&!p.loan);
 if(expiring.length&&w.day<=finals16(w)+5)add(finals16(w)+5,'person','Contracten','Aflopende contracten',expiring.length===1?expiring[0].name+' zit in zijn laatste contractjaar.':expiring.length+' spelers zitten in hun laatste contractjaar.',
  {detail:'Bekijk wie je wilt behouden. Zonder verlenging kan een speler bij de seizoenswissel vertrekken.',links:[['go15:Selectie:Contracten','Contracten bekijken']]});
 for(const x of modWorldCoachTalk.active(w))add(x.until,'person','Reageren',x.state+' · '+name(x.id),'Reageer uiterlijk op '+at(x.until)+'. Daarna sluit het gesprek.',{action:true,links:[['ct34:open:'+x.id,'Gesprek bekijken']]});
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
 if(!w.unemployed20)for(const a of t.playerTalk34||[]){
  const p=(w.teams[a.owner]?.roster||w.free).find(p=>p.id===a.id);
  if(!p||a.boss!==t.boss20?.id||p.loan||modWorldMarket.agreement14(w,p)||!['agreed','counter','wait'].includes(modWorldPlayerDialogue.stage(w,a)))continue;
  const route=w.offers.some(o=>o.id===p.id)?'go15:Transfers:Tegenbod':'go15:Selectie:Contracten';
  add(a.until,'person','Onderhandeling',p.name,'Laatste dag om de persoonlijke voorwaarden te bespreken.',{action:true,links:[[route,'Naar de gesprekken']]});
 }
 for(const claim of modUiCoachFinance.settlements(w)){
  if(claim.s.dueYear===w.year)add(claim.s.dueDay,'money','Uiterste reactie','Afkoopsom · '+claim.t.name,'Het schikkingsvoorstel vervalt. Zonder akkoord blijft je recht op de volledige vergoeding bestaan.',
   {action:true,links:[['go15:Trainer:Vermogen','Schikking bekijken']]});
 }
 if(!w.unemployed20&&w.private21){
  for(const row of w.private21.talks)if(row.year===w.year&&row.club===w.club&&row.due&&!row.closed)add(row.due,'club','Bestuur','Besluit over '+modWorldDeals.topics21[row.key],'Je hoort wat het bestuur heeft besloten.',{links:board});
  if(w.private21.invite)add(Math.max(w.day,w.private21.invite.day),'club','Uitnodiging','Gesprek met de voorzitter',w.private21.invite.text||'De voorzitter wil met je praten.',{action:true,links:board});
  const salary=modWorldDeals.nextSalary10(w,w.private21.contract);
  if(salary)add(salary.day,'money','Automatisch','Trainersloon · '+cash(salary.amount),'Geplande betaling op je privérekening.',
   {detail:'Je club betaalt je weekloon automatisch als er genoeg geld in kas is. Bij een tekort kan een deel later komen. Je ziet het ontvangen bedrag bij Vermogen.',links:[['go15:Trainer:Vermogen','Mijn vermogen']]});
  if(w.private21.contract?.until===w.year)add(last,'person','Contract','Je trainerscontract loopt af','Bekijk je afspraken voor volgend seizoen.',{links:[['go15:Trainer:Contract','Mijn contract']]});
 }
 if(w.invitation&&w.invitation.until>=w.day){
  const inv=w.invitation;
  add(inv.until,'club','Reageren','Oefenduel tegen '+name(inv.club),'Voorstel voor '+at(inv.day)+'. Reageer uiterlijk op '+at(inv.until)+'.',
   {action:true,detail:'Het duel staat pas vast als je de uitnodiging aanneemt. Zonder antwoord vervalt de uitnodiging.',links:[['invite:yes','Accepteren'],['invite:no','Afwijzen']]});
 }
 for(const b of modWorldFacilities.jobs(t))if(b.due<=end16(w))add(b.due,'club','Accommodatie',buildings[b.kind]+' gereed','De verbouwing is naar verwachting klaar.',{links:[['go15:Bestuur:Accommodatie','Accommodatie']]});
 const games=ff.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id));
 for(const n of [4,8,12,14])if(games[n-1])add(games[n-1].day,'club','Bestuur','Beoordeling na '+n+' competitieduels','Het bestuur beoordeelt je prestaties en doelstellingen.',{links:[['go15:Bestuur:Bestuur','Bestuursvertrouwen']]});
 for(const p of t.roster)if(p.injuredUntil>w.day&&w.day<=last)add(w.day,'person','Blessure',p.name,modWorldTraining.health21.advice(w,t,p).estimate+'.',{links:[['go15:Selectie:Fitheid','Fitheid bekijken']]});
 if(w.nationalCamp&&t.roster.some(p=>awayOnDuty(w,p)))add(w.nationalCamp.end,'club','Interlands','Laatste dag bij de nationale ploeg','De internationals keren na deze dag terug naar je club.');
 if(w.training)add(w.training.due,'person','Training','Trainingsrapport'+(w.training.name?' van '+w.training.name:''),'De staf beoordeelt het trainingsblok.',{links:[['go15:Selectie:Groei','Ontwikkeling']]});
 calendarYouth29(t,add);
 for(const order of talent29.orders42(w))add(order.due,'person','Scouting','Scout keert terug','De resultaten van de zoekopdracht worden bekend.',{links:[['go15:Scout:Rapporten','Scoutrapporten']]});
 const bids=(list,property)=>{
  for(const o of list)if(o.state!=='done'){
   const reply=o.state==='counter',day=reply?o.expires:o.due;
   add(day,'market',reply?'Reageren':'Transfers',(property?property.name+' · ':'')+(reply?'Tegenbod':'Reactie verwacht')+(o.name?' voor '+o.name:''),
    reply?'Reageer uiterlijk op '+at(day)+'. Daarna vervalt het tegenbod.':'Je bod wordt beoordeeld. De reactie kan later komen.',
    {action:reply,links:[[property?'ownerBids14':reply?'openbids:counter':'openbids:sent','Biedingen bekijken']]});
  }
 };
 bids(w.offers);
 if(other&&(w.unemployed20||other.id!==w.club))bids(other.offers22||[],other);
 for(const t of new Set([!w.unemployed20&&w.teams[w.club],other].filter(Boolean))){
  const view=t===other&&(w.unemployed20||t.id!==w.club)?'office42:Transfers:':'go15:Transfers:';
  for(const p of t.roster){
   const due=preDue42(w,t,p);
   if(due!=null)add(due,'market','Voorcontract van elders',p.name,'Je kunt nog een verlenging bespreken.',{action:true,links:[[view+'Ontvangen','Bekijk de situatie']]});
  }
  for(const o of w.preBids42||[])if(o.year===w.year&&o.to===t.id)add(o.due,'market','Voorcontract',o.name,'De speler vergelijkt voorstellen.',{links:[[view+'Verstuurd','Bekijk je voorstel']]});
 }
 for(const a of w.forward14||[]){
  const involved=id=>id===other?.id||!w.unemployed20&&id===w.club;
  if(involved(a.from)||involved(a.to))add(a.start,'market','Transfer afgesproken',a.name,name(a.from)+' → '+name(a.to)+'. De overstap gaat op deze datum in.',{links:market});
 }
 return entries;
}
