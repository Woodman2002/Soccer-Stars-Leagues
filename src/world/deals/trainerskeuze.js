function ownerCandidates21(w,t,from=null){
 const q=modCorePlayers.quality(t),income=modWorldFinance.marketIncome(w,t);
 const p=t.policy21;
 if(!p||t.insolvent22)return [];
 // Only price the occupied post the owner actually opened. Recheck the
 // identity, employer and compensation before a binding offer.
 let pool;
 if(from!=null){
  const src=w.teams[from];
  if(!src||src===t||w.finished||w.jobOffer?.signed||w.private21?.next||p.closed?.[src.boss20?.id]===w.year||
    linked21(w,t.id,from)||!modWorldCoachMarket.canApproach(w,src,true)||modWorldCoachMarket.recentlyLeft(w,t,src.boss20))return [];
  pool=[{...src.boss20,rating:src.manager,style:src.style}];
 }else{
  const occupied=new Set([...Object.values(w.teams).map(a=>a.boss20?.id),...Object.values(w.globe20.nations).map(n=>n.coach?.id)]);
  pool=w.globe20.coaches.filter(x=>x.id!=='me'&&!occupied.has(x.id)&&Number.isFinite(x.rating)&&!modWorldCoachMarket.recentlyLeft(w,t,x)).sort((a,b)=>Math.abs(a.rating-(q??t.manager))-Math.abs(b.rating-(q??t.manager)));
  for(let i=0;i<4;i++){
   const x=modWorldCoachMarket.local25(w,t,i);
   if(!w.hall32?.people[x.id]&&!occupied.has(x.id)&&!pool.some(a=>a.id===x.id))pool.push(x);
  }
 }
 const need=t.roster.length?modWorldRecruitment.recruitmentNeed(t):{attr:p.focus||'aim'};
 const strain=modWorldFinance.strain44(w,t);
 return pool.map(x=>{
  const style=x.style??.5,skills=staff20({manager:x.rating,boss20:x,formSeed:x.id});
  const personality=modWorldCoachMarket.traits22(x,style);
  const standing=modWorldJobs.prospectsLevel(w,t,q);
  const terms=modWorldJobs.expectations(w,t,x);
  const gap=terms.level-standing;
  const budget=Math.floor(income*(.07+.10*bound20(gap/12)+.12*roll20(w,x.id+'eis')));
  const pay=from?wageBase21(w,t,x):Math.max(1,Math.round(salaryGuide10(w,t,x).request*(1+bound20(gap/14,-.34,1.3))));
  const youth=skills.youth>skills.management,freedom=(skills.management>76||gap>4)?2:1,sign=modWorldCoachFinance.signing49(w,t,x,pay,w.year+1);
  const room=p.transfer??Math.max(0,t.cash*.4),goals=['Promotie','Europa'].includes(p.goal);
  const project=(t.facilities?.training||0)*.35+(t.academy||0)*skills.youth/230+(p.vision==='Jeugd'&&youth?1.5:0);
  const financial=Math.max(strain*(4+personality.discipline/25),t.debt20>income?2:0);
  const wageInterest=modWorldJobs.wageInterest(x.id,personality,pay,terms.pay);
  const interest=12+wageInterest+project+hall32.affinity(w,x.id,t.id)+hall32.value(w,x.id,'o',t.id)*.06-financial-gap*(.78+personality.ambition/190)-13*Math.abs(style-p.style)-5*Number(room<budget)-3*Number(goals&&(q==null||q<w.strength[t.country][t.division]))-Number(p.vision==='Resultaat'&&youth)*2+2*t.support20/100;
  const reason=interest<0?(financial>3?'Ik wil zekerheid over de betalingen.':wageInterest< -5?'Ik zoek betere loonvoorwaarden.':gap>7?'Ik zoek een hoger niveau.':room<budget?'Ik kan de selectie zo niet versterken.':'De speelwijze en doelstelling passen niet bij mij.'):null;
  return {id:x.id,name:x.name,person:x,style,skills,youth,budget,pay,freedom,reason,sign,from,buyout:from?x.deal21.buy:0,profile:need.attr,rating:x.rating,personality,interest,fit:Math.round(100*(1-Math.abs(style-p.style)))};
 })
}
// Settle the outgoing post exactly once. Immediate successors do not
// create an extra caretaker with an invented one-day employment record.
function releaseOwnerCoach(w,t){
 const old=t.boss20,c=old.deal21,price=modWorldCoachFinance.severance(w,c);
 if(t.cash-modWorldFinance.dueNow42(w,t)<price)return 'De afkoopsom past niet in de clubkas.';
 if(c){
  const due=dueSalary10(w,c,portion11(w));
  if(t.cash-modWorldFinance.dueNow42(w,t)<price+due)return 'Er is onvoldoende ruimte voor de eindafrekening.';
  payroll21(w,portion11(w),t);
  modWorldCoachFinance.exit(w,t,c,false)
 }
 const row=old.record22?.at(-1);
 if(row?.year===w.year&&row.club===t.id){row.shared=true;row.end34=w.day}
 if(old.caretaker21)modWorldJobs.standDown(w,t);
 else{
  w.globe20.coaches.push({...old,rating:t.manager,style:t.style,jobs:[...(old.jobs||[]),t.id],lastPay41:c?.pay,deal21:null});
  support49(w,t,Math.max(0,t.support20-(old.cups?6:2)),'coach',old.name);
 }
 delete t.hire21;t.policy21.relation=50;delete t.policy21.request;delete t.policy21.loss31;
 hall32.leave(w,old,old.caretaker21?'Einde interim':'Ontslag door eigenaar');
 delete t.boss20;
}
function ownerDismiss21(w,t){
 if(!t||t!==w.teams[t.id]||t.insolvent22||w.owner21?.active!==t.id||!t.policy21||w.finished||t.boss20.id==='me'||t.boss20.caretaker21)return 'Geen trainer om te ontslaan.';
 const old=t.boss20,error=releaseOwnerCoach(w,t);
 if(error)return error;
 modWorldJobs.cover(w,t);
 news20(w,'Trainers',old.name+' vertrekt bij '+t.name+'. De assistent neemt het over.',t.id);
 hall32.sync(w);return 'Contract beëindigd. De assistent neemt voorlopig over.';
}
function offerOwner21(w,t,id,pay,freedom,years=2,move=null){
 if(![1,2,3,4].includes(years)||!Number.isSafeInteger(pay*1000))return 'Kies een geldige looptijd en een heel jaarloon.';
 if(!t||t!==w.teams[t.id]||t.insolvent22||w.owner21?.active!==t.id||!t.policy21||w.finished||w.private21?.next||!Number.isSafeInteger(pay)||pay<1||![0,1,2].includes(freedom))return 'Controleer je aanbod.';
 const p=t.policy21,o=ownerCandidates21(w,t,move?.from).find(a=>a.id===id);
 if(!o||p.closed?.[id]===w.year)return 'De kandidaat is niet meer beschikbaar.';
 if(move&&(!o.from||move.buyout!==o.buyout))return 'De afkoopsom is gewijzigd. Bekijk het contract opnieuw.';
 const src=w.teams[o.from],previous=t.manager;
 const decline=text=>{(p.closed??={})[id]=w.year;return text};
 // Do not close the file. The owner may still propose a final season.
 if(years>1&&modWorldCoachMarket.retiring25(w,o.person,o.person.age+1))
  return 'Ik wil na dit seizoen met pensioen. Ik wil alleen over dit seizoen praten.';
 if(!src){
  if(o.reason){
   const expected=modWorldJobs.expectations(w,t,o.person).pay;
   const difference=modWorldJobs.wageInterest(o.id,o.personality,pay,expected)-modWorldJobs.wageInterest(o.id,o.personality,o.pay,expected);
   if(o.interest+difference+(years-2)*o.personality.security/50<0)return decline(o.reason);
  }
  if(years===1&&o.personality.security>55&&pay<Math.ceil(o.pay*1.12))return 'Voor één seizoen wil ik '+modWorldMarket.cash(Math.ceil(o.pay*1.12))+' per jaar, of bied me twee seizoenen aan.';
  if(pay<.78*o.pay)return decline('Het jaarloon ligt te ver onder mijn vraag. Ik zie ervan af.');
  if(freedom<o.freedom)return decline('Ik krijg te weinig ruimte voor mijn sportieve keuzes. Ik zie ervan af.');
  if(pay<o.pay)return 'Ik wil minimaal '+modWorldMarket.cash(o.pay)+' per jaar.';
 }
 const replacing=t.boss20.id==='me',agreement=w.private21?.contract;
 if(replacing&&w.jobOffer?.signed)return 'Er is al een volgende aanstelling vastgelegd.';
 const quote=modWorldCoachFinance.hire49(w,t,o,pay,years);
 const consent=coachPermit11(w,t,quote.upfront,pay);
 if(!consent.ok)return consent.reason;
 if(quote.issue)return quote.issue;
 if(src){
  const info={};
  if(!modWorldCoachMarket.acceptsMove(w,t,src,{pay,freedom,years},info))
   return decline('Ik blijf liever bij '+src.name+'. '+info.reason);
 }
 if(replacing){
  // A voluntary handover has no recruiting club. The inter-club
  // buyout is not a personal early departure penalty.
  if(agreement)payroll21(w,portion11(w),t);
  const recent=t.boss20.record22?.at(-1);
  if(recent?.year===w.year&&recent.club===t.id){recent.shared=true;recent.end34=w.day}
  const reason='Overdracht aan hoofdtrainer';
  if(agreement)w.private21.contracts.unshift({...agreement,ended:w.year,endDay34:w.day,reason});
  for(const a of w.private21.promises)if(!a.result&&a.club===t.id)a.result='Einde dienstverband';
  hall32.leave(w,t.boss20,reason);
  for(const x of w.private21.talks)if(x.club===t.id&&x.due!=null)x.closed=true;
  (t.boss20.jobs??=[]).push(t.id);
  w.unemployed20={year:w.year,day:w.day,rep:modWorldJobs.reputation17(w),rating:t.manager,boss:t.boss20};
  (w.jobHistory??=[]).push({year:w.year,day:w.day,from:t.id,to:null,rating:t.manager,reason});
  t.desk42=Object.fromEntries(deskKeys42.filter(k=>w[k]!=null).map(k=>[k,w[k]]));
  t.offers22=w.offers;t.bidLog22=w.bidLog||[];w.offers=[];w.bidLog=[];
  for(const k of deskKeys42)delete w[k];
  const listings=w.saleListings,leads=w.follow28;
  modWorldJobs.clearDesk(w);w.saleListings=listings;if(leads)w.follow28=leads;
 }else{
  const error=releaseOwnerCoach(w,t);if(error)return error;
 }
 const person=src?modWorldCoachMarket.takeCoach(w,t,src,true):o.person;
 w.globe20.coaches=w.globe20.coaches.filter(x=>x.id!==id);
 t.boss20={...person,year:w.year,jobs:person.jobs||[]};t.style=o.style;t.manager=o.rating;
 const preferred=o.style<.33?(o.personality.direct>50?'Schuine as':'Dubbel anker'):o.style>.66?(o.personality.direct>50?'Pressie':'Breed'):(o.youth?'Breed':'Ruit');
 const choices=modCoreFormations.layouts18(t.boss20);
 const familiar=choices.slice().sort((a,b)=>b.uses-a.uses)[0];
 t.formation=structuredClone(familiar?.points||modCoreFormations.forms[preferred]);
 delete t.shapeName22;delete p.start18;
 t.boss20.deal21={...draftCoach21(w,t),until:quote.until,years,pay,freedom,sign:quote.sign,exit:quote.nextExit};
 modWorldCoachFinance.start(w,t,t.boss20.deal21);
 modWorldPlayerDialogue.handover(w,t);
 t.hire21={id,budget:o.budget,style:p.style,goal:p.goal,freedom,year:w.year,pay};
 p.relation=55;p.focus=o.profile;
 for(const k of ['request','young','rest','wanted'])delete p[k];
 if(p.compare22)p.compare22=p.compare22.filter(x=>x!==id);
 if(p.list22)p.list22=p.list22.filter(x=>x!==id);
 const entry={year:w.year,day:w.day,name:o.name,previous,rating:o.rating,style:o.style,fee:quote.sign,reason:'Aangesteld door eigenaar'};
 if(src)Object.assign(entry,{id,from:o.from,buyout:o.buyout});
 t.coachAppointment=entry;(t.coachingHistory??=[]).unshift(entry);
 news20(w,'Trainers',o.name+' gaat aan de slag bij '+t.name+'.',t.id);syncCareer21(w);
 hall32.sync(w);return 'Aangesteld tot en met seizoen '+t.boss20.deal21.until+' · '+o.name+'.';
}
function extendCoach22(w,t,pay,years){
 const c=t?.boss20?.deal21,p=t?.policy21;
 if(!c||t!==w.teams[t.id]||c.club!==t.id||c.released||c.start>w.year||c.until<w.year||!p||
    t.insolvent22||t.boss20.caretaker21||t.id!==w.owner21?.active||t.boss20.id==='me'||w.finished||
    !Number.isSafeInteger(pay)||!Number.isSafeInteger(pay*1000)||pay<1)return 'Geen geldige verlenging mogelijk.';
 if(c.renew22)return 'Er is al een verlenging vastgelegd.';
 if(!modWorldCoachFinance.extraYears49(w,c).includes(years))return 'Kies een geldige verlenging.';
 const total=c.until-w.year+years;
 const a=modWorldCoachMarket.traits22(t.boss20,t.style);
 if(modWorldCoachMarket.retiring25(w,t.boss20,t.boss20.age+1)||p.relation<30||p.relation<45&&a.loyalty<35)return 'Ik wil na dit seizoen vertrekken.';
 const min=Math.max(1,Math.ceil(c.pay*(.88+.20*a.ambition/100+.23*(50-p.relation)/100+.12*(total===1))));
 if(pay<min)return 'Ik wil minstens '+modWorldMarket.cash(min)+' per jaar.';
 if(modWorldJobs.declinesRenewal(w,t,{start:w.year+1,pay,years:total,freedom:c.freedom}))return 'Het sportieve perspectief en de voorwaarden overtuigen me nog niet.';
 const consent=coachPermit11(w,t,0,pay);
 if(!consent.ok)return consent.reason;
 c.renew22={start:w.year+1,years:total,pay};c.until=w.year+total;
 return 'Verlengd tot en met seizoen '+c.until+'. Het nieuwe loon geldt vanaf volgend seizoen.';
}
function ownerSelf21(w,t,review=false){
 if(!t||t!==w.teams[t.id]||t.insolvent22||w.owner21?.active!==t.id||!w.unemployed20||w.finished||w.jobOffer?.signed||w.private21?.next)return 'Rond eerst je contract elders af.';
 // Check the exact replacement contract before dismissing anyone.
 const previous=t.boss20.deal21,exit=modWorldCoachFinance.severance(w,previous);
 const future={...t,manager:w.unemployed20.rating,boss20:w.unemployed20.boss};
 const due=previous?dueSalary10(w,previous,portion11(w)):0;
 future.cash-=exit+due;
 const proposal={...draftCoach21(w,future),signed34:[w.year,w.day]};
 const consent=coachPermit11(w,t,exit,proposal.pay);
 if(!consent.ok)return consent.reason;
 if(t.cash-modWorldFinance.dueNow42(w,t)<exit+due)return 'Er is onvoldoende ruimte voor de eindafrekening.';
 if(review)return {proposal,exit,due,boss:t.boss20.id};
 const error=releaseOwnerCoach(w,t);if(error)return error;
 const listings=w.saleListings,leads=w.follow28;
 modWorldJobs.changeEmployer(w,t.id,false,true);
 w.saleListings=listings;if(leads)w.follow28=leads;
 t.coachAppointment.reason=w.jobHistory.at(-1).reason='Eigenaar en trainer';
 for(const r of modWorldCoachTalk.active(w)){r.state='Teruggetrokken';r.closed=w.day}
 delete w.jobOffer;delete w.private21.available34;
 w.offers=t.offers22||[];t.offers22=[];w.bidLog=t.bidLog22||[];delete t.bidLog22;
 Object.assign(w,t.desk42);delete t.desk42;
 w.private21.contract=proposal;
 modWorldBoard.clubObjective(w);w.target=t.assignment.place;
 modWorldCoachFinance.start(w,t,proposal);
 w.private21.contracts.unshift({...proposal,reason:'Eigenaar en trainer'});
 hall32.sync(w);return 'Je traint nu ook je eigen club.';
}
const topicsOwner21={preview:'Plan voor het volgende duel',report:'Laatste wedstrijd analyseren',credit:'Trainer complimenteren',question:'Aanpak kritisch bespreken',attack:'Aanvallender spelen',defend:'Lager verdedigen',shape:'Formatie bespreken',youth:'Jongeren meer minuten',rest:'Herstel en wissels',profile:'Profiel voor versterking',sale:'Speler laten gaan',team:'Sfeer en contracten',result:'Resultaten en doel',player:'Speler evalueren',future:'Toekomst en verlenging',budget:'Budget en afspraken'};
// A discussion is advice, not a sale. Keep a direct link to the player,
// manager and season, so neither a namesake nor a successor inherits it.
function saleAdvice31(w,t,id){
 if(!t?.policy21||t.id!==w.owner21?.active||t.boss20?.id==='me')return null;
 return w.owner21.talks?.find(x=>x.key==='sale'&&x.player31===id&&x.club===t.id&&
   x.boss===t.boss20?.id&&x.year===w.year&&x.sold31==null)||null;
}
function saleDecision31(w,t,player){
 const b=t.boss20,p=t.policy21,advice=saleAdvice31(w,t,player.id);
 if(!advice)return;
 advice.sold31=w.day;
 if(advice.reply!=='afwijzing')return;
 // Observe real loss of quality in the five best available roster spots.
 // A satisfactory replacement eliminates the conflict. Normal transfers
 // still apply their usual sporting, wage, role and relationship effects.
 const after=modCorePlayers.quality(t)||0;
 const before=Math.min(advice.quality31,modCorePlayers.quality({roster:[...t.roster,player]}));
 if(!Number.isFinite(before)||after>=before)return;
 const need=t.roster.length?modWorldRecruitment.recruitmentNeed(t).attr:p.focus||'aim';
 const msg=player.name+' is verkocht. Ik wil het verlies opvangen. Ik zoek vooral '+modCorePlayers.attributes[need].toLowerCase()+'. Jij beslist over een vervanger.';
 const change=-3; // Existing disagreement cost now attaches to the actual decision.
 p.relation=bound20(p.relation+change,0,100);
 hall32.link(w,b.id,'o',t.id,change*2,msg,false,change);
 p.wanted=need;
 // Count each game at most once, even after several sales in one window.
 const active=p.loss31?.boss===b.id&&p.loss31.year===w.year?p.loss31:null;
 p.loss31={boss:b.id,year:w.year,player:player.name,before:Math.max(before,active?.before||0),
   after,affected:active?.affected||0};
 if(!p.request){p.ask='profile';p.at=w.day;p.request=b.name+' wil een vervanger voor '+player.name+'.'}
 const log=w.owner21.talks;
 log.unshift({year:w.year,day:w.day,club:t.id,boss:b.id,key:'profile',name:b.name,reply:'na verkoop',msg});
 log.length=Math.min(150,log.length);
 modWorldMarket.note(w,'Trainer · '+b.name+' · '+msg,t.id);
}
// A manager describes the player as of this conversation. The season
// record follows the player, whereas the recent role is at this club.
function playerReview31(w,t,player){
 const progress=player.seasonStats?.year===w.year?player.seasonStats:null;
 const games=progress?.games||0,goals=progress?.goals;
 const scored=games&&progress.measured===games&&Number.isInteger(goals)?
  ' en '+goals+(goals===1?' doelpunt.':' doelpunten.'):'. De telling van zijn doelpunten is onvolledig.';
 const history=games?games+(games===1?' clubduel':' clubduels')+scored:'nog geen officieel clubduel.';
 const notes=[player.name+' · dit seizoen '+history];
 const mood=player.mood17?.club===t.id?player.mood17:null;
 const role=roles17[mood?.role],n=mood?.recent?.length;
 if(role){
  notes.push('Afgesproken rol · '+role.toLowerCase()+'.');
  if(n){
   notes.push('In '+(n===1?'het laatste beschikbare duel':'de laatste '+n+' beschikbare duels')+' speelde hij gemiddeld '+
    Math.round(100*rate17(player))+'% van de tijd. Het richtpunt is '+Math.round(100*target17[mood.role])+'%.');
   if(states17[mood.state])notes.push(['Hij is tevreden.','Hij twijfelt.','Hij is ontevreden.','Hij wil vertrekken.'][mood.state]);
  }
  if(mood.request==='Transfer'||mood.request==='Verhuur')
   notes.push(mood.request==='Transfer'?'Hij vraagt om een transfer.':'Hij wil verhuurd worden.');
 }
 const plan=modWorldRecruitment.minutes42(w,t,player,undefined,'now');
 if(player.fit<76)notes.push('Eerst herstellen.');
 if(roles17[plan.role]&&plan.available){
  notes.push('Ik zie hem als '+roles17[plan.role].toLowerCase()+'.');
  if(role&&mood.role>plan.role)notes.push('De beloofde rol ligt hoger.');
 }
 notes.push('Ik bepaal de opstelling en de wissels.');
 if(player.loan)notes.push('De huurafspraken blijven gelden.');
 else if(modWorldMarket.agreement14(w,player))notes.push('De getekende overstap blijft gelden.');
 else notes.push('Jij beslist of je een nieuw contract aanbiedt.');
 return notes.join(' ');
}
function talkOwner21(w,t,key,id){
 if(!t||t.insolvent22||w.owner21?.active!==t.id||!t.policy21||w.finished||t.boss20.id==='me'||!Object.hasOwn(topicsOwner21,key))return 'Geen gesprek beschikbaar.';
 const p=t.policy21,b=t.boss20,person=staff20(t),z=owner21(w),need=t.roster.length?modWorldRecruitment.recruitmentNeed(t):{attr:p.focus||'aim'},q=modCorePlayers.quality(t);
 const recent=z.talks.find(a=>a.club===t.id&&a.boss===b.id&&a.key===key&&(key!=='sale'||a.player31===id));
 if(!['preview','report','credit','question','player'].includes(key)&&recent&&recent.year===w.year&&recent.day+7>w.day)return 'Geef de trainer eerst tijd om iets met het overleg te doen.';
 const five=t.roster.slice(0,5),player=t.roster.find(a=>a.id===id),angry=t.roster.filter(a=>a.mood17?.state>=2);
 const form=w.fixtures.filter(f=>f.sc&&!f.withdrawn22&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(-5);
 const pts=form.reduce((v,f)=>v+modWorldCompetitions.points44(f,Number(f.a===t.id)),0);
 const wish=key==='attack'?.82:key==='defend'?.18:p.style;
 const fit=key==='youth'?person.youth/100:key==='rest'?1-Math.min(100,...five.map(x=>x.fit))/100+.42:key==='sale'&&player?bound20(.5+(q-overall(player))/12+(player.mood17?.state||0)*.10):key==='profile'?Number(!p.focus||need.attr===p.focus):1-Math.abs(t.style-wish);
 const character=modWorldCoachMarket.traits22(b,t.style);
 const trust=p.relation*.006+person.adapt*.003+fit*.49+(.5-character.stubborn/100)*.18+(key==='sale'||key==='youth'?(character.leadership-50)*.001:0)-(t.hire21?.freedom===2?.14:0);
 let msg='',change=0,reply=trust>.76?'akkoord':trust>.58?'proef':'afwijzing',yes=reply!=='afwijzing',scale=reply==='proef'?.25:.57;
 if(['preview','report','credit','question'].includes(key)){
  const info=modWorldCoachMarket.coachForecast22(w,t);
  if(key==='preview'||key==='report'){msg=info[key];reply='toelichting'}
  else{
   const f=info.prev;
   if(!f||modWorldBoard.trainer45(f,t.id)!==b.id||f.human22===t.id||f.type==='friendly')return 'Ik beoordeel alleen officiële duels onder leiding van deze trainer zonder eigen besturing.';
   if(p.review22===w.year+'/'+f.id)return 'Dit duel is al beoordeeld.';
   p.review22=w.year+'/'+f.id;
   const i=Number(f.a===t.id),v=modWorldCompetitions.result44(f,i),praise=key==='credit',target=w.teams[i?f.h:f.a],gap=q-(target?modCorePlayers.quality(target):q);
   const fair=praise?v>0||v===0&&gap<0:v<0||v===0&&gap>0;
   change=fair?(praise?1:character.pressure>=50?0:-1):praise?0:-2;
   reply=fair?'besproken':'kanttekening';
   msg=info.report+' '+(praise?(fair?'Dank je, ik houd vast aan onze sterke punten.':'Dank je, maar ik ben zelf nog niet tevreden.'):(fair?'Ik begrijp je kritiek en bespreek dit met mijn staf.':'Ik kijk anders naar het resultaat gezien de krachtverhoudingen.'));
  }
 }else if(['attack','defend','shape'].includes(key)){
  const name=wish>.65?'Pressie':wish<.35?'Dubbel anker':'Ruit';
  if(yes){t.style+=scale*(wish-t.style);if(modCoreFormations.forms[name]&&reply==='akkoord'){t.formation=structuredClone(modCoreFormations.forms[name]);p.start18={coach:b.id,points:structuredClone(t.formation)};delete t.shapeName22}}
  msg=yes?(reply==='proef'?'Ik test een kleine aanpassing.':'Ik kies '+name+' als uitgangspunt.')+' Tijdens de wedstrijd pas ik me aan de stand aan.':'Dat past niet bij mijn speelwijze. Ik wil mijn huidige afstanden behouden.';
 }else if(key==='youth'){
  if(yes)p.young=scale*6;
  msg=!t.roster.some(x=>x.age<=22)?'Er is nu niemand van 22 jaar of jonger. Ik zoek versterking in die leeftijdsgroep.':yes?'Ik geef talenten bij vergelijkbaar niveau vaker een kans.':'De basis staat onder druk. Ik kies voorlopig voor ervaring.';
 }else if(key==='rest'){
  if(yes)p.rest=scale*.20;msg=!five.length?'Eerst een selectie samenstellen. Ik zal letten op de belastbaarheid.':yes?'Bij vermoeidheid krijgen frisse spelers eerder de voorkeur, ook bij wissels.':'Mijn sterkste vijf zijn nog fit genoeg. Ik wil de wissels bewaren.';
 }else if(key==='profile'){
  if(yes)p.wanted=p.focus||need.attr;
  msg='Mijn voorkeur is '+({aim:'precisie',mass:'massa',stamina:'conditie',power:'schotkracht'})[need.attr]+'. '+(yes?'Ik neem je voorstel mee in de zoektocht.':'Ik wil eerst dat tekort oplossen.');
 }else if(key==='sale'){
  if(!player||player.loan)return 'Kies een eigen speler.';
  if(!canRelease11(w,t,player))return 'Deze speler kan contractueel niet worden verkocht.';
  msg=player.name+(yes?' kan volgens mij weg bij een goed bod. Jij beslist over de transferlijst.':' blijft belangrijk. Ik wil eerst een vervanger.');
 }else if(key==='team'){
  msg=angry.length?'Ik maak me zorgen over '+angry.map(a=>a.name).join(', ')+'. Laten we de rollen herzien.':'De sfeer is rustig. Er zijn '+t.roster.filter(a=>a.contract===1).length+' aflopende contracten.';
 }else if(key==='future'){
  const contract=b.deal21;
  msg=b.caretaker21?'Ik neem tijdelijk waar. Benader op de trainersmarkt een vaste opvolger.':
   !contract?'Ik heb nog geen contract ontvangen.':contract.until>w.year?'Ik lig vast tot en met seizoen '+contract.until+'. '+(character.ambition>65?'Ik wil onze ambities tegen het licht houden.':'Ik wil het elftal geleidelijk verder ontwikkelen.'):
   modWorldCoachMarket.retiring25(w,b,b.age+1)?'Ik wil aan het einde van dit seizoen met pensioen.':
   p.relation<30||p.relation<45&&character.loyalty<35?'Ik zoek na dit seizoen een andere uitdaging.':
   'Mijn contract loopt dit seizoen af. Ik sta open voor verlenging. '+(character.security>55?'Ik heb liever zekerheid voor meerdere jaren.':'Een korter contract is bespreekbaar.');
 }else if(key==='result'){
  msg=form.length?pts+(pts===1?' punt':' punten')+(form.length===1?' uit het laatste duel. ':' uit de laatste '+form.length+' duels. ')+(['Promotie','Europa'].includes(p.goal)&&q<w.strength[t.country][t.division]?'De ambitie ligt hoog voor deze selectie.':'Ik werk verder aan '+p.goal.toLowerCase()+'.'):'Ik heb nog geen resultaten om te beoordelen.';
 }else if(key==='player'){
  if(!player)return 'Kies een speler.';
  msg=playerReview31(w,t,player);
 }else{
  msg=t.hire21&&p.transfer<t.hire21.budget?'Mijn beloofde budget ontbreekt. Dit schaadt ons vertrouwen.':talent29.delegated42(w,t)?'Ik kan onze eigen jeugd een eerste profcontract bieden binnen de afgesproken kaders. Voor alle andere contracten beslis jij.':'Ik adviseer je over de selectie. Jij beslist over alle contracten.';
 }
 if(['team','player','budget','result','future'].includes(key))reply='toelichting';
 else if(!['preview','report','credit','question','sale'].includes(key))change=yes?1:-3;
 if(p.request&&p.ask===key){p.request=null;change+=2}
 p.relation=bound20(p.relation+change,0,100);if(change)hall32.link(w,b.id,'o',t.id,change*2,msg,false,change);
 z.talks.unshift({year:w.year,day:w.day,club:t.id,boss:b.id,key,name:b.name,reply,msg,...(key==='sale'?{player31:player.id,quality31:q}:key==='player'?{player31:player.id}:{})});z.talks.length=Math.min(150,z.talks.length);
 return msg;
}
function ownerDay21(w){
 const t=w.teams[w.owner21?.active],p=t?.policy21;if(!p||t.insolvent22||t.boss20.id==='me')return;
 if([8,87,135].includes(w.day)&&!p.request){
  const angry=t.roster.some(a=>a.mood17?.state>=2);
  const low=t.cash<0||p.transfer!=null&&p.transfer<(t.hire21?.budget||0);
  p.ask=w.day===135&&t.boss20.deal21?.until===w.year&&!t.boss20.caretaker21?'future':angry?'team':low?'budget':w.day===135?'result':t.roster.some(a=>a.age<=22)?'youth':'profile';
  p.request=t.boss20.name+' wil overleggen · '+topicsOwner21[p.ask];p.at=w.day;
 }
}
function ownerYear21(w,t,pos){
 const z=w.owner21;
 if(t.licence?.action==='bankrupt'&&z?.fund49&&w.teams[t.id]===t)delete z.fund49[t.id];
 if(t.licence?.action==='bankrupt'&&z?.investors34&&w.teams[t.id]===t){
  // Equity was lost. Uncommitted private funds do not belong to the estate.
  if(!z.investors34[t.id]||modWorldCoachFinance.allot42(w,t,z.investors34[t.id]))delete z.investors34[t.id];
 }
 if(!z||!z.portfolio[t.id])return;
 if(t.licence?.action==='bankrupt'){
  z.portfolio[t.id].pct=0;chair21(w,t);delete t.hire21;
  const text='Faillissement · '+t.name+(t.founded21?' houdt op te bestaan. Je aandelen vervallen.':' maakt een doorstart zonder jouw aandelen.');
  ownerEntry21(w,t,0,'Aandelen vervallen');news20(w,'Bestuur',text,t.id);
  if(t.id===w.club&&!w.unemployed20){
   w.unemployed20={year:w.year+1,rating:t.manager,boss:t.boss20,rep:t.manager};
   t.boss20={id:'R'+w.year+t.id,age:45,year:w.year+1,...modWorldCoachRecord.person(w,t,'R'+w.year+t.id),jobs:[]};t.manager=modWorldCoachMarket.entrant25(w,t.boss20.id);
  }
  return;
 }
 const p=t.policy21;if(!p)return;
 const ok=p.goal==='Promotie'?t.division<pos.division:p.goal==='Handhaving'?pos.division>=t.division:p.goal==='Tophelft'?pos.place<=4:p.goal==='Europa'?w.entries?.some(g=>g.includes(t.id)):t.cash>=0;
 const record=t.boss20.record22?.at(-1),shared=record?.year===w.year&&record?.club===t.id&&record.shared;
 // The owner sets financial limits and decides every sale. Do not assign
 // a cash deficit or a shortfall caused by their own decisions to the coach.
 const loss=p.loss31?.boss===t.boss20.id&&p.loss31.year===w.year?p.loss31:null;
 const matches=loss?w.fixtures.filter(f=>f.sc&&!f.withdrawn22&&!f.forfeit14&&
  ['league','wait'].includes(f.type)&&[f.h,f.a].includes(t.id)).length:0;
 const affected=Math.min(matches,loss?.affected||0);
 const owner=p.goal==='Opbouwen'||t.boss20.id==='me';
 const change=shared||owner?0:ok?4:Math.round(6*(matches?affected/matches:0))-6;
 p.relation=bound20(p.relation+change-(p.request?3:0),0,100);
 p.review={year:w.year,goal:p.goal,ok:!!ok,change,owner,shared:!!shared,
   ...(loss?{player:loss.player,matches,affected}:{})};
 delete p.loss31;
 p.transfer=null;p.cap=null;p.request=null;
 if(pos.next!==pos.division)p.goal='Opbouwen';
 if(t.boss20.id==='me')return;
 const retiring=modWorldCoachMarket.retiring25(w,t.boss20);
 // A fixed-term contract still binds the coach. With an expiring contract
 // the manager can reject a renewal for sporting or personal reasons.
 if(retiring||!t.boss20.caretaker21&&t.boss20.deal21?.until<=w.year){
  const boss=t.boss20;
  if(!retiring)w.globe20.coaches.push({...boss,rating:t.manager,style:t.style,jobs:[...(boss.jobs||[]),t.id],lastPay41:boss.deal21?.pay,deal21:null});
  hall32.leave(w,boss,retiring?'Pensioen':'Einde contract');
  modWorldJobs.cover(w,t,w.year+1);p.relation=50;
  delete t.hire21;news20(w,'Trainers',boss.name+' vertrekt bij '+t.name+'. De assistent neemt tijdelijk over.',t.id);
 }
}

