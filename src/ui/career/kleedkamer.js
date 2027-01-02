const room21=modWorldDeals.relations21;
const topics21={time:'Speeltijd',trust:'Vertrouwen',progress:'Ontwikkeling',contract:'Contract & rol',plans:'Toekomst',health:'Herstel',group:'Groep en leiderschap',results:'Prestaties',agreement:'Afspraken',training:'Training'};
const describe21=n=>n>=78?'Sterk':n>=62?'Goed':n>=46?'Redelijk':n>=33?'Kwetsbaar':'Laag';
function agreement21(p,t=me()){
 const a=p.mood17?.promise20;if(!a)return '';
 const terms=room21.commitment(w,t,p);
 const date=a.season!=null&&a.day14!=null?' · S'+a.season+' · '+dateLabel({year:a.season,aug16:w.aug16},a.day14):'';
 return '<div class="pact21"><small>'+(a.hard===false?'Intentie':room21.transferable42(a,t)?'Clubafspraak':'Persoonlijk')+esc(date)+(a.by42?' · '+esc(a.by42):'')+'</small><b>'+esc(terms.goal)+'</b><small>'+esc([terms.progress,terms.deadline].filter(Boolean).join(' · '))+'</small></div>';
}
function dressing21(){
 const t=me();
 if(w.custom||w.unemployed20||!t.boss20)return quiet('Beschikbaar bij een club in je carrière.');
 const people=t.roster.filter(p=>p.mood17),leader=room21.captain(t);
 const rank=p=>!!p.rel21?.ask*6+!!p.mood17.promise20*3+p.mood17.state;
 const cards=people.sort((a,b)=>rank(b)-rank(a)).map(p=>{
  const r=room21.ensure(w,t,p),ok=room21.satisfaction(t,p),request=r.ask&&room21.issues[r.ask];
  return btn('talk20:'+esc(p.id),'<span class="person21"><span><b>'+esc(p.name)+'</b><small>'+esc(p===leader?'Aanvoerder · ':'')+esc(modWorldDeals.roles17[p.mood17.role])+'</small></span><i class="'+(ok<44?'low21':'')+'">'+esc(describe21(ok))+'</i></span>'+
   (request?'<span class="need21">'+esc(request)+'</span>':'')+agreement21(p),'contact21');
 }).join('');
 const a=people.filter(p=>p.rel21?.ask).length,b=people.filter(p=>p.mood17.promise20).length;
 return panel('Kleedkamer','<div class="room21">'+stats15(['Verzoeken',a],['Afspraken',b],['Moraal',describe21(sum15(people.map(p=>p.rel21.feel))/Math.max(people.length,1))])+
  '<div class="speechActions21">'+btn('speech21','Teamtoespraak','primary')+btn('staff21','Staf raadplegen')+'</div></div>')+
  panel('Tevredenheid', '<p class="direct21">'+(a?(a===1?'Eén speler wil je spreken.':a+' spelers willen je spreken.'):'Tik op een speler om met hem te praten.')+'</p><div class="contacts21">'+cards+'</div>');
}
function roomSpeech21(choice){
 const t=me(),matches=w.fixtures.filter(f=>f.sc&&[f.h,f.a].includes(t.id)).sort((a,b)=>b.day-a.day),pending=ownPending(w),last=matches[0];
 const diff=last?last.h===t.id?last.sc[0]-last.sc[1]:last.sc[1]-last.sc[0]:0;
 const key=[w.year,'groep',last?.id||'start'].join('/');
 const result=choice?room21.speak(w,t,choice,diff,key):null;
 const lastSeason=w.history[0]?.club===t.id?w.history[0]:null;
 const changed=lastSeason&&lastSeason.nextDivision!==lastSeason.division;
 const context=w.day<6&&changed?(lastSeason.nextDivision<lastSeason.division?'Na promotie':'Na degradatie'):last?.ko&&last.stage===5&&last.winner===t.id?'Prijs gewonnen':'';
 const target=pending?'Voor '+fixtureName(pending)+' tegen '+name(pending.h===t.id?pending.a:pending.h):w.finished?'Seizoensafsluiting':last?'Na '+name(last.h)+' – '+name(last.a)+'  '+last.sc.join('–'):'Start van het seizoen';
 const actions=Object.entries(room21.tones).map(([id,line])=>btn('speech21:'+id,esc(line))).join('');
 modal('Teamtoespraak','<div class="room21"><b>'+esc(context?context+' · '+target:target)+'</b>'+quiet('Resultaten · '+(matches.slice(0,5).map(f=>f.winner===t.id?'W':f.winner?'V':'G').join('  ')||'Nog geen wedstrijden'))+
 (result?Object.entries({positive:'Gesterkt',neutral:'Afwachtend',negative:'Teleurgesteld'}).map(([k,label])=>result[k].length?'<div class="voice21"><b>'+label+'</b><small>'+esc(result[k].join(', '))+'</small></div>':'').join(''):
 t.meeting21?.key===key?quiet('De groep heeft je al gehoord. Laat de boodschap even landen.'):actions)+'</div>');
 return !!result;
}
function staffRoom21(){
 const t=me(),c=room21.captain(t),scout=t.facilities?.scouting||0;
 if(!c){modal('Stafkamer',quiet('Je hebt nog geen spelers om te bespreken.'));return}
 const issues=t.roster.filter(p=>room21.satisfaction(t,p)<46);
 const lowest=Math.min(...t.roster.map(p=>p.fit)),wear=t.roster.find(p=>p.fit===lowest);
 const hurt=t.roster.filter(p=>p.injuredUntil>w.day);
 const growth=t.roster.filter(p=>p.age<=25).sort((a,b)=>modUiTransferTerms.guess20(w,b,'potential')[2]-overall(b)-(modUiTransferTerms.guess20(w,a,'potential')[2]-overall(a)))[0];
 const need=['power','aim','stamina','mass'].sort((a,b)=>sum15(t.roster.map(p=>p[a]-p[b])))[0];
 const item=(title,s,act='')=>'<section class="voice21"><b>'+esc(title)+'</b><small>'+esc(s)+'</small>'+act+'</section>';
 modal('Stafkamer','<div class="room21">'+item('Aanvoerder · '+c.name,issues.length?(room21.leadership(c)>.62?'Praat eens met '+issues.map(p=>p.name).join(' en ')+'.':'Ik merk wat spanning rond de basisplaatsen.'):'Ik hoor weinig klachten in de groep.',btn('talk20:'+esc(c.id),'Ga in gesprek'))+
 item('Medische staf',hurt.length?hurt.map(p=>p.name+' · '+modWorldTraining.health21.advice(w,t,p).estimate).join(' / '):lowest<83?wear.name+' is '+Math.round(lowest)+'% fit. Overweeg minder minuten.':'Geen bijzonderheden. Iedereen traint mee.',jump('Selectie','Fitheid','Belasting bekijken'))+
 item('Trainingsveld',growth?growth.name+' heeft '+(modWorldDeals.staff20(t).youth>66?'ruimte om te groeien in '+attributes[Object.keys(attributes).sort((a,b)=>growth[a]-growth[b])[0]].toLowerCase():'ontwikkelruimte')+'. '+(growth.injuredUntil>w.day||growth.fit<72?'Wacht op herstel.':'Kijk naar een trainingsblok.'):'Er is vooral ervaring. Kijk ook naar jongere spelers.',growth?btn('player:'+t.roster.indexOf(growth)+':Groei','Open trainingsplan'):'')+
 item('Scouting','Over de hele selectie is '+attributes[need].toLowerCase()+' onze laagste gemiddelde waarde. '+(scout>=3?'Gericht volgen helpt bij de vergelijking.':'Onze inschattingen zijn nog ruim.'),btn('focus21:'+need,'Zoek op '+attributes[need].toLowerCase(),'tiny'))+
 item('Directie',modWorldDeals.vision20(t.board20),jump('Bestuur','Bestuur','Doelstellingen')+(modWorldDeals.askChair21?jump('Bestuur','Overleg','Bestuursgesprek'):''))+'</div>');
}
function responseType(key,text){
 if(key.startsWith('yes-')||key==='confirm34')return 'Belofte';
 if(key.startsWith('try-'))return 'Intentie';
 if(key==='counter34'||key==='renegotiate')return 'Tegenvoorstel';
 if(['reviewLater34','captain','mentor','mediate'].includes(key))return 'Actie';
 if(key==='review')return 'Evaluatie';
 return text.endsWith('?')?'Vraag':'Uitspraak';
}
function spokenLine(button){
 return button.querySelector('.replyWords')?.textContent||button.textContent;
}
function personal21(p,topic,reply='',prior=null){
 const t=me(),i=t.roster.indexOf(p),id=esc(p.id),r=room21.ensure(w,t,p),a=p.mood17,l=p.life20,pc=modWorldDeals.persona20(p,w.day);
 const link=k=>t.roster.find(x=>x.id===r[k])?.name,request=r.ask&&room21.issues[r.ask];
 const info=room21.summary(w,t,p),forward=modWorldMarket.agreement14(w,p);
 const history=$('#sheet').open&&$('#thread31')?.dataset.person===p.id?$('#thread31').lines31||[]:[];
 const who=esc(p.name);
 const situation=esc(modWorldDeals.roles17[a.role])+' · '+esc(modWorldDeals.character20(p,w.day));
 const act=(name,text,cls='')=>name==='plain'&&a.promise20?.kind==='start'?'':btn('reply21:'+id+':'+name+':'+topic,
  '<small>'+responseType(name,text)+'</small><span class="replyWords">'+esc(text)+'</span>',('spokenReply '+cls).trim());
 const playPlan=room21.minutesPlan(w,t,p),meeting=r.later34;
 const d=a.departure42,outlook=topic==='time'&&room21.roleTalk11(w,t,p),route=outlook?.route;
 const status=d?.status==='paused'?'Uitgesteld':d?.status==='closed'?'Afgerond':'Open';
 const future=d?quiet([status+' · '+d.cause,d.reason||d.last,d.status==='open'?(d.noRenew?'Wil nu niet verlengen. ':'')+
  'Herbeoordeling uiterlijk S'+d.review+' · '+dateLabel({year:d.review,aug16:w.aug16},d.reviewDay)+'.':''].filter(Boolean).join(' · ')):'';
 const missed=a.failedPromotion42?quiet('Promotiebelofte uit seizoen '+a.failedPromotion42.year+' gemist. Dit speelt nog mee in zijn keuze.'):'';
 const estimate=route?quiet('Staframing voor de rest van dit seizoen · '+(route.minutes>0&&route.minutes<1?'minder dan een minuut':quantity(Math.round(route.minutes),'minuut','minuten'))+
  ' in '+(route.available<route.games?route.available+' van '+quantity(route.games,'duel'):quantity(route.available,'duel','duels'))+
  ' ('+modUiShared.minuteShare49(route.minutes/(90*route.available))+' van je inzetbare tijd). Je contract en eerdere afspraken blijven gelden.'+
  (route.credibility<.65?' De staf twijfelt of er ruimte is voor een extra toezegging.':''))+
  act('outlook11',outlook.line):quiet('De staf ziet voor dit seizoen geen resterend duel waarin je inzetbaar bent. Je contract en eerdere afspraken blijven gelden.');

 const minutes34=playPlan?'<section class="choice34"><b>Concept · '+playPlan.goal+' minuten</b><small>Drie beschikbare duels. Bij een gedwongen uitval vervalt die meting. Daarna volgt de evaluatie.</small>'+
  (playPlan.countered?'':act('counter34','Is '+(playPlan.goal-30)+' minuten ook bespreekbaar?'))+
  act('confirm34','Ik beloof het · '+playPlan.goal+' minuten','primary')+'</section>':
  room21.can(w,t,p,'minutes')?(r.review&&!r.review.kept?act('review','Bespreek eerst de gemiste afspraak'):act('minutes34','Hoeveel minuten wil je concreet afspreken?')):'';
 const later34=meeting?.year===w.year&&!meeting.sent?quiet('Vervolggesprek op '+dateLabel(w,meeting.day)+'.'):
  !w.finished&&!a.promise20&&meeting?.year!==w.year&&w.day<end16(w)&&!forward?act('reviewLater34','Laten we hier later op terugkomen.'):'';
 const returned34=!p.loan&&l.events?.some(e=>(e[2]==='Terug na huur'||e[2]==='Einde huur')&&e[3]===t.id&&e[0]>=w.year-1);
 const previous34=priorPacts34(l);
 const issue24={return34:'plans',minutes:'time',role:'contract',group:'group',band:'group',conflict:'group',pay:'contract',extend:'contract',loan:'plans',sale:'plans',bid:'plans',leave:'plans',results29:'plans',drop29:'plans',missed29:'plans',retire:'plans',guide:'progress',review:'agreement',recover:'health',happy:'results',training:'training',pressure:'results',trust:'trust'}[r.ask];
 const pick=k=>btn('topic21:'+id+':'+k,esc(topics21[k])+' <span>›</span>',k===issue24?'priority31':'');
 const groups=[['Mijn rol',['time','results','trust','group']],['Ontwikkeling en fitheid',['progress','training','health']],['Toekomst en afspraken',['contract','plans','agreement']]];
 const fav=issue24||(a.promise20||r.review?'agreement':p.injuredUntil>w.day?'health':'time');
 const menu=(issue24?'<small>Verzoek van '+who+'</small>':a.promise20?'<small>Lopende afspraak</small>':'')+pick(fav)+groups.map(([name,keys])=>'<details name="topics31"><summary>'+name+'</summary>'+keys.filter(k=>k!==fav).map(pick).join('')+'</details>').join('');
 const pact=(kind,text)=>{
  if(forward&&['loan','role','sale','extend','bid','leave'].includes(kind)||!room21.can(w,t,p,kind))return '';
  return '<details class="offer31" name="pacts31"><summary>'+esc(room21.label[kind])+' afspreken</summary><p>'+esc(text)+'</p><div>'+act('try-'+kind,'Ik probeer het')+act('yes-'+kind,'Ik beloof het','primary')+'</div></details>';
 };
 const recentPrize=l.award21?.year>=w.year-1;
 const honour=recentPrize?'prijs'+l.award21.year:l.caps===1?'interland':p.icon20===t.id?'icoon':l.gp;
 const milestone=recentPrize||l.gp===1||l.gp>0&&l.gp%25===0||p.icon20===t.id||l.caps===1;
 let title=topics21[topic],body='';
 if(!title){
  body=(d&&d.status!=='closed'?future:'')+(meeting?.year===w.year&&!meeting.sent?later34:'')+'<div class="topics31">'+menu+'</div>'+
   (info.canReview?act('renegotiate','Bespreek de veranderde omstandigheden'):'')+
   (r.ask?act('listen','Vertel, wat speelt er?'):'')+
   (r.review?act('review','Bespreek onze laatste afspraak'):'')+
   '<details class="situation14"><summary>Waarom deze tevredenheid? · '+info.score+'/100</summary>'+
    info.reasons.map(x=>'<p class="pastRoom21">'+esc(x)+'</p>').join('')+'</details>'+
   (r.notes?.length?'<details><summary>Eerdere gesprekken</summary>'+r.notes.map(([year,day,event])=>'<p class="pastRoom21">S'+year+' · '+esc(dateLabel({year,aug16:w.aug16},day))+' · '+esc(event)+'</p>').join('')+'</details>':'');
 }else{
  switch(topic){
   case 'trust':body=quiet('Vertrouwen in jou · '+Math.round(l.trust)+'/100 · Tevredenheid · '+info.score+'/100')+
    act('trust','Hoe kijk je naar onze samenwerking?')+act('listen','Waar zit je op dit moment mee?')+
    (r.review||a.promise20?btn('topic21:'+id+':agreement','Terugkomen op onze afspraak'):'');break;
   case 'training':{
    const b=l.block24,plan=[w.training,t.course12].find(x=>x?.id===p.id&&x.club===t.id);
    body=(plan?quiet('Lopend · '+attributes[plan.attr]+' · '+quantity(plan.trained21??0,'sessie')):'')+
     (b&&b.club===t.id?quiet('S'+b.year+' · '+dateLabel({...w,year:b.year},b.day)+' · '+attributes[b.attr]+' · '+quantity(b.sessions,'sessie')+' · '+(b.rest??0)+' overgeslagen · '+(b.trained?b.before+' → '+b.after:'blok onderbroken'))+act('training','Wat vond je van je laatste trainingsblok?'):quiet('Er is bij deze club nog geen nieuw trainingsrapport.'))+
     act('focus','Aan welke eigenschap wil je werken?')+btn('player:'+i+':Groei','Individuele training');break}
   case 'time':body=quiet(modCoreMatchStats.minuteText21(a.year===w.year?a.minutes:0)+' min dit seizoen bij deze club · '+(a.recent.length?Math.round(modWorldDeals.rate17(p)*100)+'% in '+quantity(a.recent.length,'beschikbaar duel','beschikbare duels')+'. ':'Nog geen beschikbare duels. ')+'Richtpunt voor deze rol is '+Math.round(modWorldDeals.target17[a.role]*100)+'%.')+
    estimate+minutes34+act('plain','Ik kan geen basisplaats garanderen.')+later34+act('focus','Waar kun je jezelf nog verbeteren?')+
    (a.recent.length||l.gp?act('explain','Een concurrent presteert nu beter.'):'')+
    (p.injuredUntil>w.day||p.fit<72||l.inj||p.suspended20>w.day||r.medical!=null||w.nationalCamp?.members?.[p.id]?act('circumstances','Je was niet altijd beschikbaar.'):'')+
    pact('start','Minstens één basisplaats in de volgende drie beschikbare duels')+
    pact('minutes','Minstens '+Math.ceil(Math.min(1,Math.max(modWorldDeals.rate17(p)+.12,modWorldDeals.target17[a.role]*.9,.25))*270)+' minuten in de volgende drie beschikbare duels. Verlenging telt mee. Duels met gedwongen uitval tellen niet mee.')+
    pact('loan','Een huurclub vinden · binnen 100 dagen of voor de seizoenswissel');break;
   case 'plans':if(forward){body=quiet(moveText42(w,forward));break}body=quiet('Ambitie · '+describe21(pc.ambition*100)+' · Clubbinding · '+describe21(pc.loyal*100))+
    future+missed+(d&&d.status!=='closed'?act('future42','Hoe staat het met je verzoek?'):'')+
    modWorldIncoming.all28(w).filter(o=>o.id===p.id).map(o=>btn('focus28:'+id+':'+esc(o.buyer),'Bod van '+esc(name(o.buyer))+' · '+cash(o.price))).join('')+
    (room21.bid29(w,t,p)?act('interest34','Wat vind je zelf van dit aanbod?'):'')+
    (returned34?act('return34','Hoe zie je je rol na je verhuur?'):'')+
    (p.loan?btn('contract27:'+id+':'+t.id,'Bespreek de huurafspraken'):'')+
    (a.state>=1||a.request||returned34||room21.bid29(w,t,p)?minutes34:'')+
    act('ambition','Hoe kijk je naar onze sportieve ambities?')+later34+
    pact('promotion','Dit seizoen promoveren. De definitieve indeling na de licentiebeslissing telt.')+
    act('stay','Ik wil graag dat je blijft.')+
    (room21.bid29(w,t,p)||['results29','drop29','missed29','sale','leave','loan'].includes(r.ask)||a.state>=2?act('refuse','Ik wil je houden omdat ik je nodig heb. Dit gesprek wijst een bod niet af.'):'')+
    pact('bid','Het bod van '+(room21.bid29(w,t,p)?name(room21.bid29(w,t,p).buyer):'de koper')+' aanvaarden vóór de deadline. Een tegenbod kan de afspraak in gevaar brengen.')+(p.age>=32?act('retire','Overweeg je nog een seizoen?'):'')+
    pact('sale','Op de transferlijst binnen 15 dagen of voor de seizoenswissel')+pact('leave','Een definitieve overstap binnen 100 dagen of voor de seizoenswissel')+
    (!p.loan&&!modWorldMarket.agreement14(w,p)?btn('listplayer:'+id,'Vraagprijs instellen')+findTenants49(me(),p):'');break;
   case 'contract':if(forward){body=quiet(moveText42(w,forward));break}body=quiet(cash(wage(p))+' per week · nog '+quantity(p.contract,'seizoen','seizoenen')+(modWorldDeals.signedToday49(w,t,p)?' · Vandaag getekend':'')+(a.raise?' · wil een grotere rol':''))+
    (modWorldPlayerDialogue.canDiscuss49(w,p)?btn('renew:'+i,'Contract aanbieden'):'')+
    act('plain','Ik kan je plek in de basis niet beloven.')+act('stay','Ik zie een toekomst voor je bij de club.')+
    act('salary','Laten we je huidige salaris bespreken.')+later34+
    pact('pay','Binnen 21 dagen of voor de seizoenswissel het weekloon bespreken, zonder garantie op verhoging')+
    pact('role','Een grotere contractrol binnen 35 dagen of voor de seizoenswissel')+pact('extend','Contract verlengen binnen 35 dagen of voor de seizoenswissel');break;
   case 'group':body=quiet(['Aanvoerder · '+room21.captain(t).name,link('mate')?'Goede band met '+link('mate'):'',link('rival')?'Frictie met '+link('rival'):'','Gewenning · '+describe21(r.settled)].filter(Boolean).join(' / '))+
    act('lead','Hoe zie jij je rol als leider?')+act('listen','Wat speelt er in de groep?')+act('conduct','Ik wil je aanspreken op je gedrag.')+(link('rival')?act('mediate','Bespreek de onderlinge spanning.'):'')+(t.captain21!==p.id?act('captain','Ik geef jou de aanvoerdersband.'):'');break;
   case 'progress':{
    const mentor=room21.mentor(t,p);
    body=quiet(p.profile+' · rating '+overall(p)+' · geschat potentieel '+range20(p,'potential')+' · professionaliteit '+describe21(pc.pro*100))+
     act('tactics','Welke taak past bij jou op het veld?')+act('focus','Waar kunnen we gericht op trainen?')+pact('guide','Twee van drie beschikbare duels met een mentor of tijdig een trainingsblok afronden')+
     (mentor&&mentor.id!==r.mentor?act('mentor','Werk samen met '+mentor.name+'.'):quiet(link('mentor')?'Mentor · '+link('mentor'):'Geen passende mentor beschikbaar.'))+btn('player:'+i+':Groei','Individuele training');break}
   case 'results':body=quiet(quantity(l.gp,'clubduel')+' · '+quantity(l.goals,'geregistreerde goal')+' · '+quantity(l.caps,'interland')+' · vorm '+(l.form>.3?'goed':l.form<-.3?'matig':'stabiel'))+
    (l.last21?.year===w.year&&Number.isFinite(l.last21.grade)?quiet('Laatste gemeten duel · '+dateLabel(w,l.last21.day)+' · cijfer '+(l.last21.grade/10).toFixed(1).replace('.',',')+(l.last21.motm?' · speler van de wedstrijd':'')):'')+
    (l.last21?.year===w.year&&w.day-l.last21.day<=14&&Number.isFinite(l.last21.grade)?act('praise','Je recente prestaties verdienen een compliment.')+act('criticism','Je hebt te weinig gebracht.'):quiet('Geef feedback binnen veertien dagen na een beoordeeld duel.'))+
    act('consistency','Wat valt je op aan je recente cijfers?')+act('pressure','Hoe gaat het in knock-outduels?')+(milestone&&r.celebrated!==honour?act('milestone',recentPrize?'Gefeliciteerd met je prijs · '+l.award21.title:'Gefeliciteerd met je mijlpaal.'):'');break;
   case 'health':body=quiet(p.injuredUntil>w.day?modWorldTraining.health21.advice(w,me(),p).estimate:'Fitheid '+modUiShared.fitness49(p.fit)+'%')+
    act('care','Ik wil je belasting bespreken.')+pact('recover','Maximaal 45 minuten in je eerste beschikbare duel')+btn('staff21','Medisch advies');break;
   case 'agreement':body=previous34+(r.review?quiet((r.review.kept?'Nagekomen':'Niet gehaald')+' · '+room21.label[r.review.kind]+' · '+r.review.reason)+act('review','Laten we de afspraak evalueren.'):!a.promise20?quiet('Er staat geen afspraak open. Kies een onderwerp om iets af te spreken.'):'')+
    (info.canReview?act('renegotiate','Vraag uitstel vanwege veranderde omstandigheden'):'')+
    (a.promise20?'':btn('topic21:'+id+':time','Speeltijd bespreken'));break;
  }
 }
 const thread=history.slice(-6);
 const openings={
  time:a.promise20?.kind==='start'?'We hadden het over een basisplaats. Hoe wil je dat invullen?':p.injuredUntil>w.day?'Wat wordt mijn rol als ik terug ben?':!a.recent.length?'Hoeveel speeltijd heb je voor mij in gedachten?':modWorldDeals.rate17(p)<modWorldDeals.target17[a.role]?'Ik had op meer minuten gerekend. Waar sta ik in de ploeg?':'Blijf je op me rekenen voor de komende wedstrijden?',
  trust:'Wat wil je weten over onze samenwerking?',progress:pc.ambition>.6?'Ik wil een stap zetten. Waar kan ik nog beter worden?':'Laten we kijken wat bij mijn spel past.',
  contract:p.loan?'Mijn huurperiode loopt nog. Hoe zie je mijn rol?':p.contract===1?'Dit is mijn laatste contractjaar. Hoe wil je verder?':'Wil je het over mijn rol of over mijn contract hebben?',
  plans:forward?'Mijn overstap staat vast. Hoe vullen we de tijd tot mijn vertrek in?':room21.bid29(w,t,p)?'Heb je al nagedacht over het bod op mij?':'Wat zijn je plannen met mij?',
  health:p.injuredUntil>w.day?'Hoe pakken we mijn terugkeer aan?':'Wat verwacht je de komende wedstrijden van me?',
  group:'Hoe zie je mijn plek in de groep?',results:l.gp?'Wat is je opgevallen aan mijn spel?':'Waar wil je op letten als ik aan spelen toekom?',
  agreement:a.promise20?'Hoe staan we ervoor met onze afspraak?':r.review?'Laten we terugkomen op onze afspraak.':'We hebben nog niets afgesproken.',
  training:l.block24?.club===t.id?'Zullen we mijn laatste trainingsblok bespreken?':'Waar gaan we aan werken?'
 };
 const header='<div class="partner31">'+crest(t)+'<div><b>'+esc(title||'Persoonlijk gesprek')+'</b><small>'+situation+'</small></div>'+btn('player:'+i,'Profiel','tiny')+'</div>';
 const intro=request&&(!topic||issue24===topic)?request:openings[topic]||(a.promise20?openings.agreement:'Waar wil je het over hebben?');
 const older=thread.length>2?'<details><summary>Eerder in dit gesprek</summary>'+thread.slice(0,-2).join('')+'</details>':'';
 let line=reply?older+thread.slice(-2).join(''):bubble31(p.name,intro);
 if(!reply&&thread.length)line='<details><summary>Vorige antwoorden</summary>'+thread.join('')+'</details>'+line;
 const end=btn('close','Afronden','tiny');
 const changed=prior!=null&&info.score!==prior;
 const mood='<div class="talkMood"><span>Tevredenheid <b>'+(changed?prior+' → ':'')+info.score+'/100</b></span>'+
  '<span>Vertrouwen <b>'+describe21(l.trust)+'</b></span></div>';
 const feedback=changed?'<small class="talkFeedback" role="status">Tevredenheid '+(info.score>prior?'gestegen':'gedaald')+
  ' van '+prior+' naar '+info.score+'.</small>':'';
 modal(p.name,'<div class="thread31" id="thread31" data-person="'+id+'">'+header+mood+'<div role="log" aria-live="polite">'+line+feedback+'</div>'+agreement21(p)+
 '<div id="options31">'+body+'</div><div class="exit31">'+(title?btn('talk20:'+id,'‹ Onderwerpen','tiny'):'')+end+'</div>'+
 '<details><summary>Hoe voelt hij zich?</summary>'+stats15(['Moraal',describe21(r.feel)],['Tevreden',describe21(room21.satisfaction(t,p))],['Vertrouwen',describe21(l.trust)])+'</details></div>');
 const box=$('#thread31'),options=$('#options31');
 box.lines31=thread;
 if(title){
  const moves=[...options.children].filter(x=>x.matches('button,details'));
  if(reply&&box.lines31.length){
   const last=box.lines31.at(-2);
   for(const b of moves)if(b.matches('button')&&last===bubble31('Jij',spokenLine(b),true))b.remove();
  }
  const main=moves.filter(b=>b.isConnected);
  if(main.length>4){
   const group=document.createElement('details');group.innerHTML='<summary>Meer mogelijkheden</summary>';
   for(const b of main.slice(3))group.append(b);
   options.append(group);
  }
  if(reply&&topic!=='agreement'&&a.promise20){
   const kind=a.promise20.kind;
   const step=['start','minutes','recover'].includes(kind)?jump('Tactiek','Opstelling','Opstelling bekijken'):['pay','extend','role'].includes(kind)?btn('player:'+i+':Beheer','Contract bekijken'):kind==='guide'?btn('player:'+i+':Groei','Training bekijken'):jump('Transfers','Ontvangen','Transferzaken');
   if(box.lines31.at(-2)?.includes('Ik beloof het')||box.lines31.at(-2)?.includes('Ik probeer het'))options.innerHTML=step+pick('agreement');
   else options.insertAdjacentHTML('afterbegin',pick('agreement'));
  }
 }
 box.onclick=e=>{
  const b=e.target.closest('button[data-act^="reply21:"]');if(!b)return;
  const terms=b.closest('.offer31')?.querySelector('p')?.textContent;
  box.say31=spokenLine(b)+(terms?' · '+terms:'');
 };
}
function bubble31(name,line,mine=false){
 return '<div class="turn31 '+(mine?'mine31':'')+'"><small>'+esc(name)+'</small>'+esc(line)+'</div>';
}
async function socialAction21(k,v,id,topic){
 if(w.custom||w.unemployed20||!me().boss20){toast('Er is nu geen gesprek mogelijk.');return true}
 if(k==='staff21'){staffRoom21();return true}
 if(k==='speech21'){
  if(roomSpeech21(v)){await saveWorld(w);render()}return true
 }
 const p=me().roster.find(a=>a.id===v);
 if(!p?.mood17){toast('Deze speler zit niet meer in je selectie.');return true}
 if(k==='reply21'){
  const box=$('#thread31'),answer=box?.say31;
  if(!box||!answer||box.dataset.person!==p.id)return true;
  if(id==='outlook11'&&(topic!=='time'||room21.roleTalk11(w,me(),p)?.line!==answer)){
   toast('De inschatting is veranderd. Bekijk de actuele speeltijd.');
   personal21(p,'time');
   return true
  }
  const before=room21.satisfaction(me(),p);
  const reply=room21.answer(w,me(),p,id);
  if(!reply){
   const warn=document.createElement('p');warn.setAttribute('role','alert');warn.textContent='Deze keuze is niet meer beschikbaar. Bekijk je afspraken of kies een ander antwoord.';
   $('#options31').prepend(warn);warn.scrollIntoView({block:'nearest'});return true
  }
  box.lines31.push(bubble31('Jij',answer,true),bubble31(p.name,reply));
  personal21(p,topic,reply,before);
  const next=$('#options31');next.inert=true;
  const status=document.createElement('small');status.setAttribute('role','status');status.textContent='Opslaan…';next.before(status);
  // Reply options stay inert during the write. Remember dismissal of
  // this conversation only. A replacement dialog can be a rescue prompt.
  const sheet=next.closest('dialog');
  let leave=false;
  const dismiss=event=>{
   if(!next.isConnected||event.type==='click'&&!event.target.closest('[data-act="close"]'))return;
   event.preventDefault();event.stopPropagation();
   leave=true;status.textContent='Het gesprek sluit zodra je antwoord is opgeslagen.';
  };
  sheet.addEventListener('cancel',dismiss);
  sheet.addEventListener('click',dismiss);
  try{
   await saveWorld(w);
   status.remove();render();
   if(leave&&sheet.contains(next))sheet.close();
  }catch(error){
   status.textContent='Opslaan mislukt. Houd de carrière open en controleer je opslagruimte.';
   status.scrollIntoView({block:'nearest'});
  }finally{
   sheet.removeEventListener('cancel',dismiss);
   sheet.removeEventListener('click',dismiss);
   next.inert=false;
  }
 }else personal21(p,id);
 return true;
}

