 // A negotiated playing-time plan is a draft until the coach explicitly
 // commits. Use the same three eligible matches and verdict as other pacts.
 function minutesPlan(w,t,p){
  const r=p.rel21,a=r?.minutes34;
  if(!a||!Number.isInteger(a.goal)||a.goal<1||a.goal>270||a.year!==w.year||a.day!==w.day||a.boss!==t.boss20?.id||a.met!==r.met||!can(w,t,p,'minutes'))return;
  return a;
 }
 // One season, one squad and the remaining dates the player could
 // actually play. A forecast does not reopen a deal or replace a pact.
 function roleTalk11(w,t,p){
  const m=p.mood17;
  if(!own(w,t)||w.custom||w.finished||!t.roster.includes(p)||!m||m.club!==t.id)return null;
  const route=modWorldRecruitment.minutes42(w,t,p,m.role,'now');
  if(!route.available)return null;
  const plan=m.plan14??route.role,role=roles17[plan].toLowerCase();
  const perGame=Math.max(0,Math.min(90,route.minutes/route.available));
  const rounded=Math.round(perGame);
  const minutes=perGame>0&&perGame<1?'minder dan een minuut':rounded+(rounded===1?' minuut':' minuten');
  const signed=modWorldMarket.agreement14(w,p),draft=minutesPlan(w,t,p),promise=m.promise20;
  const term=signed?.from===t.id?'tot je overstap':p.loan?'voor de rest van je huur':'dit seizoen';
  const line='Ik zie je '+term+' als '+role+'. De staf schat je speeltijd op gemiddeld '+minutes+
   ' per beschikbaar duel. Hoe kijk je daarnaar?';
  let reply;
  if(plan<m.role&&perGame>=90*target17[m.role])
   reply='Mijn contract noemt me '+roles17[m.role].toLowerCase()+'. Je ziet een kleinere rol voor me, terwijl de staf nog vaak op me rekent. Waar sta ik nu?';
  else if(plan<m.role||perGame<90*target17[m.role])
   reply='Met mijn contract als '+roles17[m.role].toLowerCase()+' rekende ik op meer. Hoe kan ik vaker spelen?';
  else if(plan>m.role&&perGame<90*target17[plan])
   reply='Als '+role+' verwacht ik vaker te spelen dan de staf nu inschat. Hoe wil je dat aanpakken?';
  else if(m.state||m.recent.length&&rate17(p)<target17[m.role])
   reply='Dan wil ik dat ook op het veld terugzien. Ik blijf mijn minuten in de gaten houden.';
  else reply='Dat past bij mijn verwachtingen. Ik blijf mijn plek verdienen.';
  if(promise?.kind==='minutes'||promise?.kind==='start'){
   const goal=promise.kind==='start'?'een basisplaats':promise.goal+' minuten';
   reply+=promise.hard===false?' Je wilde '+goal+' proberen te regelen.':
    ' Onze afspraak over '+goal+' blijft voor mij staan.';
  }else if(draft)reply+=' Ons voorstel van '+draft.goal+' minuten is nog niet bevestigd.';
  const loan=p.loan?.pact27;
  if(loan?.pledge)reply+=' Aan mijn verhuurder is sinds ons overleg '+loan.pledge[2]+'% speeltijd toegezegd.';
  else if(loan?.goal)reply+=' Mijn huurclub en verhuurder spraken '+loan.goal+'% speeltijd af.';
  return {line,reply,route,plan};
 }
 function discuss34(w,t,p,action){
  const m=p.mood17,r=ensure(w,t,p),u=persona20(p);
  if(!own(w,t)||w.finished||!m)return null;
  const bid=bid29(w,t,p),buyer=w.teams[bid?.buyer];
  if(action==='interest34'&&bid&&buyer){
   const terms=bid.deal17,appeal=terms?target17[terms.role]-target17[m.role]:0;
   const difference=(buyer.prestige-t.prestige)*u.ambition/12+appeal*u.minutes+(m.state||0)/4-u.loyal;
   const termsMsg=terms?'We hebben besproken hoe vaak ik kan spelen en wat ik per week zou verdienen. ':'';
   return termsMsg+(difference>0?'Ik wil met '+buyer.name+' verder. Wil je het bod aanvaarden?':
    m.state?'Ik wil liever duidelijkheid over mijn kansen hier. Kunnen we een speelplan maken?':'Ik hoef niet weg. Wat is jullie plan als ik blijf?');
  }
  if(action==='return34'){
   const event=p.life20.events.findLast(e=>(e[2]==='Terug na huur'||e[2]==='Einde huur')&&e[3]===t.id&&e[0]>=w.year-1);
   if(!event||p.loan||forwardBlocks14(w,p,'return34'))return null;
   if(r.ask==='return34'){
    delete r.ask;mark49(w,r,'spoke');
    if(r.later34?.ask==='return34')delete r.later34;
    remember(w,t,p,'Terugkeer na verhuur besproken');
   }
   const [target,minutes,available]=Array.isArray(event[6])?event[6]:[];
   const share=available>0&&Number.isFinite(minutes)?100*minutes/available:null;
   const percentage=share==null?'':share<target&&Math.round(share)>=target?'net geen '+target:Math.round(share);
   const msg=share==null?event[2]==='Einde huur'&&employer42(w,event[5])?.outside42?
    'Mijn inzet in het buitenland is alleen geschat. Hoe zien jullie mijn speelritme?':'Ik heb geen goed beeld van mijn speelritme.':
    'Bij '+(w.teams[event[5]]?.name||'de huurclub')+' speelde ik '+percentage+'% van de beschikbare minuten ('+minuteText21(minutes)+' van '+minuteText21(available)+' min).'+(target&&share<target?' Dat was minder dan de afgesproken '+target+'%.':'');
   return msg+' '+(fitRole(t,p)>=m.role?'Kan ik die ervaring hier gebruiken? Spreek concrete minuten met me af.':'Er is hier veel concurrentie. Wil je me houden of opnieuw verhuren?');
  }
  if(action==='reviewLater34'){
   if(m.promise20||r.later34?.year===w.year||w.day>=end16(w))return null;
   const day=Math.min(end16(w),w.day+7,bid?.until??Infinity);
   if(day<=w.day)return 'Het bod loopt vandaag af. Ik wil het er nu over hebben.';
   r.later34={day,year:w.year,boss:r.boss,ask:r.ask||'minutes',buyer:buyer?.id};
   remember(w,t,p,'Vervolggesprek gepland · '+modWorldCareer.dateLabel(w,day));
   return 'Laten we op '+modWorldCareer.dateLabel(w,day)+' verder praten. Daarmee verandert mijn rol nog niet.';
  }
  if(!can(w,t,p,'minutes'))return null;
  let a=minutesPlan(w,t,p);
  if(action==='minutes34'){
   if(r.review&&!r.review.kept)return 'Ik wil eerst bespreken waarom de vorige afspraak niet is gehaald.';
   if(!a){
    const baseline=Math.max(.15,target17[m.role],rate17(p));
    const requested=Math.min(1,baseline+(m.state?u.minutes*.15:.05));
    a=r.minutes34={day:w.day,year:w.year,boss:r.boss,met:r.met,goal:Math.ceil(270*requested)};
   }
   const need=m.request?'Met genoeg minuten wil ik mijn vertrekwens opnieuw bekijken. ':'';
   return need+'Ik denk aan '+a.goal+' minuten in de volgende drie duels waarin ik beschikbaar ben. Kun je dat toezeggen?';
  }
  if(!a)return null;
  if(action==='counter34'&&!a.countered){
   a.countered=true;
   const competing=t.roster.filter(x=>x!==p&&x.mood17?.promise20?.kind==='minutes').length;
   const trust=bond(t,p)/100+(t.boss20?.words14||0)*.02;
   if(u.minutes+u.security*.35+m.state*.15+competing*.12>trust+u.patience*.7)
    return 'Ik houd het bij '+a.goal+' minuten. Voor minder wil ik liever andere opties bekijken.';
   a.goal=Math.max(1,a.goal-30);
   return 'Dan kunnen we uitkomen op '+a.goal+' minuten. Wel graag een duidelijke toezegging.';
  }
  if(action==='confirm34'&&pact(w,t,p,'minutes',true,a.goal)){
   if(['minutes','loan','sale','leave','return34'].includes(r.ask))delete r.ask;
   delete r.minutes34;delete r.later34;
   return 'Afgesproken. Na drie beschikbare duels bespreken we hoe het is gegaan.';
  }
  return null;
 }
 function social49(w,t){
  return modWorldCoachRecord.study49.cover(w,t)?.social??staff20(t).social
 }
 function answer(w,t,p,action){
  if(typeof action!=='string'||!t.roster.includes(p)||!p.mood17)return null;
  if(action==='outlook11'){
   const result=roleTalk11(w,t,p);
   if(!result)return null;
   const r=ensure(w,t,p),text='Rolverwachting besproken · '+result.line+' · '+result.reply;
   if(!r.notes?.some(([y,d,s])=>y===w.year&&d===w.day&&s===text))remember(w,t,p,text);
   return result.reply;
  }
  const r=ensure(w,t,p),m=p.mood17,l=p.life20,u=persona20(p),kind=action.split('-')[1];

  if(action.endsWith('34'))return discuss34(w,t,p,action);
  const recent=r.spoke!=null&&since49(w,r,'spoke')<7;
  const current=r.ask,starter=rank17(t,p)<=5,peer24=r.rival,review24=r.review?.end;

  let score=0,reply='',event='';
  const next=()=>u.minutes>.6&&!starter?'Kan ik minuten maken op huurbasis?':u.ambition>.7?'Welke rol heb je voor mij in gedachten?':'Kunnen we dit over een paar wedstrijden opnieuw bekijken?';
  if(action==='future42'){
   const d=m.departure42;if(!d||d.status==='closed')return null;
   reviewLevel41(w,t,p);
   return d.status==='closed'?d.reason:d.status==='paused'?'Ik wacht de afgesproken promotie af.':d.noRenew?'Mijn verzoek blijft staan. Ik teken voorlopig niet bij.':'Ik luister naar een nieuw voorstel, maar mijn verzoek staat nog open.';
  }else if(action==='renegotiate'){
   const a=m.promise20,cause=reviewCause(w,t,p,a);if(!cause)return null;
   const accepted=(l.trust/100+u.patience+u.resilience*.4)>.55+u.security*.35;
   a.revised14=true;
   if(accepted){
    if(a.left!=null)a.left++;
    else {
     a.extra14=Math.min(14,Math.max(0,end16(w)-w.day-daysLeft(w,a)));
     // A reminder for the old deadline cannot stand for the revised one.
     if(a.extra14&&w.long16)delete a.alert14;
    }
   }
   const change=accepted?(a.left!=null?'Eén extra beschikbaar duel':a.extra14?a.extra14+' extra dagen':'De seizoensgrens blijft gelden'):'Termijn ongewijzigd';
   event=cause+' · '+change;
   reply=accepted?'Ik begrijp het. '+change+'.':'Ik wil onze oorspronkelijke afspraak houden.';
    }else if(action==='training'){
   const b=l.block24;if(!b||b.club!==t.id)return null;
   const attr=modCorePlayers.attributes[b.attr].toLowerCase();
   event='Training · '+attr+' · '+modWorldTraining.sessionCount49(b.sessions)+' · '+b.before+' → '+b.after;
   if(!b.trained)reply='Ik kon het blok niet normaal afronden. Kunnen we mijn belasting eerst bekijken?';
   else if(b.after>b.before){
    reply=u.ambition>u.patience?'Ik merk vooruitgang. Krijg ik ook de kans om dat te laten zien?':'Het extra werk aan '+attr+' helpt. Ik wil daarop voortbouwen.';
    score=u.pro+u.ambition-.5;
   }else if(u.patience+u.pro>1){
    reply='Ik zie nog geen verschil, maar ik wil het langer proberen. Kun je me daarbij begeleiden?';
   }else{
    reply='Ik had meer van dit blok verwacht. Ik wil een andere aanpak bespreken.';
    score=u.ambition>.55?-1:0;
   }
  }else if(action==='trust'){
   event='Vertrouwen in de trainer';
   if(r.review&&!r.review.kept)reply='Onze afspraak over '+label[r.review.kind].toLowerCase()+' zit me nog dwars. Laten we die eerst bespreken.';
   else if(m.promise20)reply='Voor mij telt wat er van onze afspraak terechtkomt. Ik wacht dat af.';
   else if(l.trust<40||(r.group14||0)<-3)reply='Ik wil eerst zien dat je doet wat je zegt. Alleen een gesprek is voor mij te weinig.';
   else if(m.state||satisfaction(t,p)<48)reply=l.trust>=55?'Ik vertrouw je, maar ik ben nog niet tevreden met mijn situatie.':'Ik mis duidelijkheid. '+next();
   else if(l.trust>=65)reply=u.loyal>u.ambition?'Ik voel me hier thuis en weet wat ik aan je heb.':'Ik kan open met je praten. Wat wordt mijn volgende stap?';
   else reply=experience24(p)>40?'Ik heb al met verschillende situaties te maken gehad. Ik kijk vooral hoe je met de groep omgaat.':'Ik leer je nog kennen. Leg me uit wat je van me verwacht.';
  }else if(action==='pressure'){
   const e=evidence24(p);
   event='Presteren in knock-outduels';
   reply=e.diff==null?'Er zijn nog te weinig cijfers om mijn spel in knock-outduels te vergelijken.':
    e.diff<-.35?(u.resilience>u.security?'Ik bleef onder mijn niveau. Laten we de beslissende acties terugkijken.':'De cijfers vallen tegen. Ik zou graag vooraf mijn taak duidelijker afspreken.'):
    e.diff>.35?(u.fight>.5?'Ik speel dit soort duels graag. Ik wil verantwoordelijkheid nemen.':'Ik heb het goed gedaan, maar de tegenstander en mijn rol verschillen per wedstrijd.'):
    'Mijn cijfers liggen dicht bij elkaar. De ene beslissende wedstrijd is de andere niet.';
  }else if(action==='consistency'){
   const e=evidence24(p);event='Regelmaat in prestaties';
   reply=e.spread==null?'Laten we dit na een paar beoordeelde wedstrijden opnieuw bekijken.':
    e.spread>=.8?(u.pro>.5?'Mijn niveau wisselt. Ik wil mijn beste en minste wedstrijd terugkijken.':'Mijn cijfers lopen uiteen. Ik wil weten welke taak ik vaker krijg.'):
    e.mean>=6.5?'Ik houd mijn niveau vast. Welke stap zie je nog voor me?':'Mijn niveau wisselt weinig, maar ik kan nog beter. '+next();
  }else if(action==='lead'){
   event='Leidersrol besproken';
   reply=t.captain21===p.id?'Ik wil ook de ploeggenoten die weinig spelen bij de groep houden.':
    leadership(p)>.6&&u.fight>u.patience?'Ik had de band graag gedragen. Ik wil weten waar je keuze op gebaseerd is.':
    experience24(p)>35?'Ik kan ook zonder band jongere spelers helpen.':'Laat me eerst mijn plek in de groep vinden.';
  }else if(action==='salary'){
   const market=wageAsk11(w,p),ratio=wage(p)/Math.max(.001,market);
   reply=ratio<.9&&u.money>.4?'Ik vind dat mijn loon achterblijft. Ik wil een nieuw voorstel.':'Ik kijk ook naar mijn rol en zekerheid. Wat kun je me bieden?';
   event='Weekloon besproken';check(w,t,p,'salary');
  }else if(action==='ambition'||action==='stay'&&m.sport41){
   const europe=europe41(w,t,p,t),league=league41(w,t,p,t,u);
   const ready=(t.facilities?.training||0)>1||w.entries?.some(g=>g.includes(t.id))||t.support20>60;
   const concern=europe.reason||league.hard||m.sport41||career29(current)&&u.ambition>u.patience+l.trust/100;
   score=ready&&!concern?u.ambition:-u.ambition;
   event='Ambities besproken';
   reply=europe.hard?'Ik wil Champions League spelen. Alleen dan teken ik bij.':
    europe.reason?'Ik wacht tot het Champions League-ticket voor volgend seizoen vaststaat.':
    league.hard?'Ik wil op een hoger competitieniveau spelen. Een beter salaris verandert dat niet.':
    concern?'Ik wil eerst verbetering zien. Anders wil ik de mogelijkheid van een overstap bespreken.':
    ready?'De club biedt perspectief. Ik wil daar een rol in spelen.':'Ik wil eerst zien hoe we die stap gaan zetten.';
  }else if(action==='conduct'){
   score=r.rival?u.pro+u.resilience-u.fight:-2;
   event='Gedrag besproken';reply=r.rival?'Ik werk aan mijn houding, maar wil dat je ook de ander spreekt.':'Ik herken dat beeld van mijn gedrag niet.';
  }else if(action==='refuse'){
   const needed=t.roster.filter(x=>x!==p&&!(x.injuredUntil>w.day||x.suspended20>w.day)).length<7;
   score=u.loyal+(needed?u.pro:0)-u.ambition-u.minutes-m.state*.5;
   r.interest14=Math.min(0,score*2);
   event='Vertrekwens afgewezen';reply=score>=0?'Ik begrijp dat jullie me nodig hebben.':'Ik ben teleurgesteld. Ik wil weten wanneer ik wel mag gaan.';
  }else if(action.startsWith('yes-')||action.startsWith('try-')){
   const hard=action.startsWith('yes-');
   if(!pact(w,t,p,kind,hard))return null;
   reply=hard?(l.trust+(r.group14||0)+(t.boss20?.words14||0)>=46?'Goed, ik reken erop.':'Ik houd je eraan. Ik wil het eerst zien.'):(u.security>.55?'Ik had liever zekerheid gehad. Ik weet dat je niets garandeert.':'Dank je. Dan wachten we de mogelijkheden af.');
   score=!hard&&u.security>.72?-1:0;
  }else if(action==='praise'||action==='criticism'){
   const measured=l.last21?.year===w.year&&w.day-l.last21.day<=14&&Number.isFinite(l.last21.grade);
   if(!measured)return 'Laten we een recent beoordeeld duel afwachten. Dan kunnen we het over mijn spel hebben.';
   const compliment=action==='praise',good=l.last21.grade>=70||l.last21.motm,bad=l.last21.grade<55;
   const justified=compliment?good:bad;
   score=justified?(compliment?2+u.fight*2:(u.pro+u.resilience)*3-3):compliment?-1:-5;
   reply=compliment?good?'Fijn dat je ziet wat ik bijdraag.':'Ik heb volgens mij nog geen reden om tevreden te zijn.':!bad?'Waarop baseer je dat? Mijn recente prestaties geven een ander beeld.':score>=0?'Daar kan ik iets mee. Ik wil gericht aan een zwak punt werken.':'Ik weet dat het beter moet. Geef me ook de kans om het te laten zien.';
   if(good&&compliment&&m.state>=2)reply='Dank je, maar één goede wedstrijd verandert mijn vraag om meer kansen niet.';
   else if(good&&compliment&&l.trust<40)reply='Fijn dat je het ziet. Ik weet nog niet waar ik bij jou aan toe ben.';
   else if(good&&compliment&&u.ambition>.75)reply='Dank je. Ik wil dit vaker laten zien. Hoe zie jij mijn rol?';
   event=(compliment?'Compliment':'Kritiek')+' · '+(l.last21.grade/10).toFixed(1).replace('.',',');
  }else if(action==='mentor'){
   const a=mentor(t,p);if(!a||r.mentor===a.id)return null;
   const accepts=u.adapt+.5*u.pro+l.trust/100>.82;
   if(accepts)r.mentor=a.id;
   score=accepts?1:-1;event=accepts?'Begeleiding door '+a.name:'Begeleiding afgewezen';
   reply=accepts?'Ik ga na de training met '+a.name+' zitten.':'Ik werk liever zelfstandig. Kunnen we een individueel programma afspreken?';
  }else if(action==='captain'){
   if(t.captain21===p.id)return null;
   if(!appoint(w,t,p,1))return null;
   score=leadership(p)>.56?3:0;reply=score?'Ik zorg dat iedereen aan bod komt, ook de jongens op de bank.':'Ik zal het proberen. Ik kan wel advies van een ervaren ploeggenoot gebruiken.';
  }else if(action==='mediate'){
   const peer=t.roster.find(a=>a.id===r.rival);if(!peer)return null;
   const accepted=u.pro+persona20(peer).pro+l.trust/100>1.36;
   if(accepted){endConflict11(r);if(peer.rel21?.rival===p.id)endConflict11(peer.rel21)}
   score=accepted?2:-1;reply=accepted?'Ik spreek het uit. We hoeven geen vrienden te zijn om samen te werken.':'Ik wil eerst duidelijkheid over onze rollen.';event=accepted?'Conflict besproken':'Conflict blijft spelen';
  }else if(action==='stay'){
   score=u.loyal*3+l.trust/30-u.ambition*2-m.state;
   reply=score>1?'Ik voel me hier thuis. Ik wil weten hoe je verder met me wilt.':'Ik waardeer de interesse. '+next();event='Toekomst besproken';
  }else if(action==='retire'&&p.age>=32){
   const wants=l.trust*.01+u.fight+.45*u.loyal-(l.inj||0)*.16+rate17(p)*.4;
   if(wants>1.42)r.stay=w.year;
   reply=r.stay===w.year?'Ik overweeg nog een jaar. Dat hangt ook van mijn lichaam af.':'Ik wil aan het einde van het seizoen bekijken wat nog haalbaar is.';event='Pensioen besproken';
  }else if(action==='milestone'){
   const recentPrize=l.award21?.year>=w.year-1,worthy=recentPrize||l.gp===1||l.gp>0&&l.gp%25===0||p.icon20===t.id||l.caps===1;
   const honour=recentPrize?'prijs'+l.award21.year:l.caps===1?'interland':p.icon20===t.id?'icoon':l.gp;
   if(!worthy||r.celebrated===honour)return null;
   r.celebrated=honour;score=3;reply=recentPrize?'Een prijs voor mij, en ook iets van de hele ploeg. Bedankt.':'Dank je. Mooi dat we daar even bij stilstaan.';event=recentPrize?'Gefeliciteerd met '+l.award21.title:'Mijlpaal gevierd';
  }else if(action==='explain'){
   const other=t.roster.find(a=>a!==p&&a.mood17?.recent.at(-1)>.48&&(a.life20?.form||0)>l.form);
   score=other?2*u.pro+.5*u.resilience-u.fight:-3;
   reply=other?'Ik snap dat '+other.name+' in vorm is. '+next():'Wie dan? Mijn vorm is minstens zo goed als die van de vaste spelers.';event='Concurrentie besproken';
  }else if(action==='plain'){
   mark49(w,r,'due',7);score=1-u.minutes*3;
   reply=score<0?'Dat valt me tegen. '+next():'Duidelijk. Ik blijf me inzetten als ik mijn kans krijg.';event='Geen basisplaats gegarandeerd';
  }else if(action==='circumstances'){
   const evidence=p.injuredUntil>w.day||p.fit<72||w.nationalCamp?.members?.[p.id]||p.suspended20>w.day||r.medical&&Math.abs(w.day-r.medical)<16;
   score=evidence?u.pro+u.resilience:-2;
   reply=evidence?'Mijn beschikbaarheid speelde inderdaad mee. Hoe wil je me straks inzetten?':'Ik was gewoon beschikbaar. Zeg me liever waar ik aan moet werken.';event='Beschikbaarheid besproken';
  }else if(action==='tactics'){
   const tasks={aim:'de laatste pass',mass:'de dekking voor ons doel',power:'de afronding',stamina:'het verplaatsen tussen de linies'};
   const best=Object.keys(tasks).sort((a,b)=>p[b]-p[a])[0];
   score=u.pro+l.trust/100-.82;
   reply=score>0?'Ik neem '+tasks[best]+' op me. Dat past bij mijn kwaliteiten.':'Ik kan '+tasks[best]+' verzorgen, maar ik wil weten hoeveel ik ga spelen.';event='Besproken taak · '+tasks[best];
  }else if(action==='care'){
   const hurt=p.injuredUntil>w.day||p.fit<75;
   score=hurt?u.security*3:0;reply=hurt?'Ik wil herstellen zonder direct een hele wedstrijd te moeten spelen.':'Ik ben beschikbaar. Wat verwacht je bij de volgende wedstrijd?';event='Belasting besproken';
  }else if(action==='focus'){
   const attr=Object.keys(modCorePlayers.attributes).sort((a,b)=>p[a]-p[b])[0];
   score=2*u.pro-u.fight;
   reply='Dan neem ik '+modCorePlayers.attributes[attr].toLowerCase()+' als aandachtspunt. Wil je daar een training voor plannen?';event='Ontwikkeling besproken';
  }else if(action==='review'){
   if(!r.review)return null;
   score=r.review.kept?1:u.patience+u.resilience-1;
   reply=r.review.kept?'Ik waardeer dat je je woord hebt gehouden.':score>=0?'Ik begrijp dat de situatie kon veranderen. Wat spreken we nu af?':'Ik had meer van je verwacht. Aan nieuwe beloften heb ik nu weinig.';event='Afspraak geëvalueerd';delete r.review;
  }else if(action==='listen'&&captain(t)===p&&current==='group'){
   const others=t.roster.filter(x=>x!==p&&satisfaction(t,x)<48);
   reply=others.length?'Begin eens bij '+others.map(x=>x.name).join(' en ')+'. Ze willen weten waar ze aan toe zijn.':'Nu ik de groep hoor, lijkt het alweer rustiger.';event='Signaal van de aanvoerder';
  }else if(action==='listen'){
   score=current&&l.trust>40?1:0;
   reply=current?(current==='happy'?'Het gaat goed. Ik wil me hier verder ontwikkelen.':issues[current]+' '+next()):satisfaction(t,p)<52?next():'Ik ben tevreden met mijn situatie en wil blijven bijdragen.';event='Situatie besproken';
  }else return null;
  // Feedback belongs to evidence, not to the passing of a week. Opposite
  // judgements of the same performance are one conversation.
  const mark=l.last21,block=l.block24;
  const keys={
   praise:['game',mark&&mark.year+'/'+mark.day],criticism:['game',mark&&mark.year+'/'+mark.day],
   training:['training',block&&block.year+'/'+block.day],care:['care',p.injuredUntil||l.inj||0],
   circumstances:['absence',p.injuredUntil||p.suspended20||l.inj||0],
   explain:['competition',r.met],conduct:['conduct',r.rival],mediate:['mediate',peer24],
   mentor:['mentor',r.mentor],milestone:['honour',r.celebrated],
   captain:['band',w.year],listen:['listen',current&&r.lastYear+'/'+current],
   review:['review',review24],refuse:['refusal',bid29(w,t,p)?.buyer||w.year]
  };
  const [subject,fact]=keys[action]||[action,w.year];
  const duplicate=fact!=null&&r.facts24?.[subject]===fact;
  // Reflections and fulfilment reviews do not award the verdict twice.
  if(duplicate||action==='review'||action==='listen'||action==='refuse'||
     action==='mediate'&&!r.rival&&peer24==null)score=0;
  if(score>0&&(recent||fact==null||r.positive14?.[action]===r.met))score=0;
  if(score>0)(r.positive14??={})[action]=r.met;
  const relevant={
   return34:['stay','plain','explain','yes-start','try-start','yes-minutes','try-minutes','yes-loan','try-loan'],
   minutes:['plain','explain','circumstances','yes-start','try-start','yes-minutes','try-minutes','yes-loan','try-loan'],
   role:['plain','yes-role','try-role'],pay:['salary','yes-pay','try-pay'],guide:['focus','mentor','training','yes-guide','try-guide'],
   band:['captain','explain','lead'],conflict:['mediate','conduct'],recover:['care','try-recover','yes-recover'],
   sale:['refuse','try-sale','yes-sale','yes-leave','try-leave','yes-promotion','try-promotion'],leave:['stay','refuse','try-sale','yes-sale','yes-leave','try-leave','yes-promotion','try-promotion'],
   loan:['refuse','try-loan','yes-loan','plain'],bid:['refuse','try-bid','yes-bid'],happy:['listen','praise'],
   group:['listen'],extend:['stay','plain','yes-extend','try-extend'],retire:['retire'],review:['review'],
   training:['training','focus'],trust:['trust','review'],pressure:['pressure','consistency']
  };
  const answered=current&&(career29(current)?[...relevant.leave,'ambition','yes-loan','try-loan'].includes(action):relevant[current]?.includes(action));
  if(answered&&r.ask===current){
   delete r.ask;
   if(r.later34?.ask===current)delete r.later34;
  }
  if(!duplicate||answered||action==='review'){
   if(fact!=null)(r.facts24??={})[subject]=fact;
   if(score){
    const history=hall32.value(w,t.boss20?.id,'p',p.id,true);
    if(history< -10&&action==='stay'){score-=1;reply='Ik wil eerst zien dat onze afspraken iets veranderen.'}
    // A manager who addresses the actual issue can get more of a good
    // response across. Promises remain subject to the original verdict.
    if(answered&&score>0&&!action.startsWith('yes-')&&!action.startsWith('try-')){
     const open=(u.patience+u.resilience)/2;
     score*=1+open*(social49(w,t)-50)/100
    }
    r.feel=cap(r.feel+2*score);l.trust=cap(l.trust+score);hall32.contact(w,t,p,score,event||reply)
   }
   if(score||answered||action==='review'||action.startsWith('yes-')||action.startsWith('try-'))mark49(w,r,'spoke');
   if(event)remember(w,t,p,event+' · '+reply);
  }
  return duplicate&&['praise','criticism','training'].includes(action)?'Dat hebben we al besproken. Laten we eerst kijken hoe het verder gaat.':reply;

 }
 function auto(w,t,p){
  const r=p.rel21,key=r.ask,skill=social49(w,t);
  let action='listen';
  if(key==='minutes'){
   const u=persona20(p),q=skill/100,boss=modCoreStrategy.traits22(t.boss20||t,t.style);
   const available=modWorldRecruitment.minutes42(w,t,p,p.mood17.role).share;
   const intent=target17[p.mood17.role];
   const recent=rate17(p),needed=Math.min(1,Math.max(recent+.12,intent*.9,.25));
   const estimate=.76*available+.24*recent;
   // Confidence in the projected opening versus short-term pressure to reassure.
   const pressure=u.minutes*.18+u.fight*.08+p.mood17.state*.05;
   const bias=(trait17(p,'gesprek/'+r.boss)-.5)*.51;
   const confidence=(t.boss20?.words14||0)*.009;
   const recentCompetition=t.roster.filter(x=>x!==p&&x.mood17?.promise20?.kind==='minutes').length;
   const margin=estimate-needed+(1-q)*(pressure+bias)+.10*(t.board20?.risk-.5||0)+confidence-.045*q*recentCompetition;
   // A tactful intention is easier to offer when a coach dislikes direct
   // refusals. Any coach can still judge the opportunity incorrectly.
   const flexibility=(100-boss.direct)*.0011+boss.risk*.0006+u.patience*.035;
   action=margin>=0?'yes-minutes':margin>-flexibility?'try-minutes':'plain';
  }

  if(career29(key)){
   const d=retention20(w,t,p);
   action=!d.retain&&can(w,t,p,'sale')?'try-sale':d.starter&&skill/100>persona20(p).patience?'stay':'ambition';
  }
  if(key==='sale'||key==='leave')action=retention20(w,t,p).retain?'refuse':'try-sale';
  if((key==='drop29'||key==='sale'&&p.mood17.sport41)&&can(w,t,p,'promotion')){
   const b=t.board20,other=w.strength[t.country][t.division];
   const prospect=Math.tanh((modCorePlayers.quality(t)-other)/12)+b.ambition+b.risk-b.finance;
   if(prospect>1&&t.cash>=due20(w,t))action=prospect>1.5?'yes-promotion':'try-promotion';
  }
  if(key==='band')action='lead';
  if(['trust','pressure','training'].includes(key))action=key;
  if(key==='conflict')action='mediate';
  if(key==='guide')action=mentor(t,p)?'mentor':'focus';
  if(key==='review')action='review';
  if(key==='recover')action='care';
  if(['role','extend','pay'].includes(key)){
   const wants=retention20(w,t,p).retain;
   action=wants&&p.contract===1&&can(w,t,p,'extend')?'try-extend':wants?'stay':'plain';
  }
  if(key==='pay'&&skill>55&&p.contract>1)action='salary';
  if(key==='loan')action=can(w,t,p,'loan')?'try-loan':'plain';
  if(key==='retire')action='retire';
  if(key==='happy')action='praise';
  if(!answer(w,t,p,action))answer(w,t,p,'listen');
  if(r.ask===key)delete r.ask;
 }
 function speak(w,t,id,diff,key){
  if(!Object.hasOwn(tones,id)||t.meeting21?.key===key)return null;
  const reactions={positive:[],neutral:[],negative:[]};
  const repeated=t.meeting21&&since49(w,t.meeting21,'at')<4;
  for(const p of t.roster){
   const r=ensure(w,t,p),q=persona20(p),young=p.age<23,tense=diff<0||r.feel<42;
   const res=({support:(tense?1:.1)+(young?.4:0)-q.fight*.5,calm:.55+q.resilience*.48-(diff<0?q.fight:0),demand:q.fight+q.pro-1.08+(diff<=0?.25:-.3),praise:diff>0?1.1:diff<0?-1.35:-.2,critical:diff>=0?-1.5:q.pro+q.resilience-1.15-(young?.33:0),honest:.85+q.pro-.95*q.ambition-.35*q.fight})[id];
   const outcome=res*(repeated?.24:1);
   r.feel=cap(r.feel+outcome*4);p.life20.trust=cap(p.life20.trust+outcome*1.35);
   reactions[outcome>.33?'positive':outcome<-.2?'negative':'neutral'].push(p.name);
  }
  t.meeting21={at:0,key,id};mark49(w,t.meeting21,'at');return reactions;
 }
 // A returning player can ask about his prospects once. A normal
 // end-of-season return takes place after the last daily meeting.
 function returnQuestion49(w,t,p){
  const m=p.mood17,r=p.rel21;
  if(!m||m.promise20||p.loan||r?.ask||r?.lastKey==='return34'&&r.lastYear===w.year)return;
  const e=p.life20?.events?.findLast(a=>a[2]==='Terug na huur'||a[2]==='Einde huur');
  if(!e||e[3]!==t.id)return;
  const fresh=e[0]===w.year?w.day>=e[1]&&w.day-e[1]<=1:e[0]===w.year-1&&w.day<=1&&e[1]>=end16(w);
  if(!fresh)return;
  const [goal,played,available]=Array.isArray(e[6])?e[6]:[],q=persona20(p);
  const short=available>0&&100*played<goal*available;
  if(short||fitRole(t,p)<m.role&&q.minutes+q.ambition>q.patience+q.loyal)
   request(w,t,p,'return34');
 }
 function day(w){
  if(!w.globe20)return;
  const teams=Object.values(w.teams);
  for(const t of teams){
   // Old saves may still link a player to a former team-mate.
   for(const p of t.roster)checkPeers11(t,p);
   if(t.playerTalk34||t.agentReply49)modWorldPlayerDialogue.day(w,t);
   if(own(w,t))for(const p of t.roster){
    returnQuestion49(w,t,p);
    const r=p.rel21,a=r?.later34;
    if(!a||a.sent||a.boss!==t.boss20.id||a.year!==w.year||a.day>w.day)continue;
    a.sent=true;
    if(p.mood17?.promise20)continue;
    const formerBid=a.buyer&&!bid29(w,t,p,a.buyer);
    if(!r.ask)r.ask=formerBid?'missed29':a.ask;
    notice(w,t,p,formerBid?'Het bod is van tafel. Ik wil mijn toekomst bij deze club bespreken.':'We zouden vandaag verder praten. '+(issues[r.ask]||''),true);
   }
   for(const p of t.roster){
    const pact=p.mood17?.promise20;
    if(pact?.kind)check(w,t,p,'review');
    // A coach can propose a mentor, using the same conversation and
    // player response. Do not repeat a refusal every morning.
    if(pact?.kind==='guide'&&pact.priority49!=null&&!own(w,t)&&!w.finished&&
       pact===p.mood17.promise20&&!pact.offered49&&!p.rel21?.mentor&&mentor(t,p)&&
       t.boss20?.id===pact.coach&&t.board20?.youth+staff20(t).social/100>t.board20?.risk){
     pact.offered49=true;answer(w,t,p,'mentor');
    }
    const d=p.mood17?.departure42;
    if(t.playerDue11>0&&w.day%7===0||d&&d.status!=='closed'&&(w.year>d.review||w.year===d.review&&w.day>=d.reviewDay))
     reviewLevel41(w,t,p);
   }
  }
 }
 function exit(w,t,p,loan,release){
  for(const x of t.roster)if(x!==p)checkPeers11(t,x,p.id);
  // Becoming a free agent is no transfer. A real listing can still
  // have been published before the next review. A loan return can
  // restore the parent promise without a current dressing-room record.
  if(release&&p.mood17?.club===t.id&&p.mood17.promise20){
   if(p.mood17.promise20.kind==='sale')check(w,t,p,'listing');
   cancelPact49(w,t,p,release);
  }
  if(!p.rel21||p.rel21.club!==t.id)return;
  if(p.mood17?.club===t.id){
   if(!release)check(w,t,p,'move',loan);
   if(loan&&(!p.loan||p.loan.owner===t.id))pauseTalk49(p.mood17,p.rel21);
   if(!loan||p.mood17.request==='Verhuur')resolveDeparture42(w,t,p,loan?'Uitgeleend':'Vertrokken bij de club');
  }
  archive(p,w);delete p.rel21;p.life20.trust=50;
 }
