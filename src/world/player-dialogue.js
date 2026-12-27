// world/player-dialogue.js
// Personal negotiations end at a provisional agreement. Only the existing
// renewal and transfer paths may sign, reserve money or register a player.
const modWorldPlayerDialogue=(()=>{
const D=modWorldDeals;
const topics={
 package:'Dit is ons voorstel.',
 role:'Je krijgt hier ruimte om te spelen.',
 develop:'Onze opleiding kan je verder helpen.',
 security:'Kijk naar de zekerheid over de hele looptijd.',
 bonus:'De premies geven je ruimte om meer te verdienen.',
 ambition:'Je kunt hier sportief een stap zetten.',
 alternative:'We praten ook met andere spelers. (bluf mogelijk)',
 final:'Dit is ons uiterste voorstel. (bluf mogelijk)'
};
const labels={agreed:'Persoonlijk akkoord',counter:'Tegenvoorstel',pause:'Onderbroken',closed:'Afgebroken',wait:'Zaakwaarnemer beraadt zich',expired:'Voorstel verlopen'};
const extras={appearance:'per duel vanaf 20 min',goal28:'per goal',promotion:'bij promotie',title28:'bij de divisietitel',europe28:'bij een Europees ticket'};
const clauses={adjust:'Loon ±12% bij klassewissel',release:'Vertrek bij degradatie',extend:'Cluboptie +1 seizoen',step42:'Meewerken aan een stap hoger'};
const money=n=>Number.isSafeInteger(n)&&n>=0&&Number.isSafeInteger(n*1000);
const validPay=n=>Number.isFinite(n)&&n>0&&n<=100000&&Math.round(n*1000)/1000===n;
const actor=t=>t.boss20?.id||t.id;
const cash=n=>modWorldMarket.cash(n);
const fmt=(n,one,many)=>n+' '+(n===1?one:many);
function amounts(p){
 const round=k=>Math.max(1,Math.round(modCorePlayers.wage(p)*k));
 return {appearance:round(.38),goal28:round(.65),promotion:round(6),title28:round(5),europe28:round(3)};
}
function validOffer(x,legacy=false){
 const f=x?.flags;
 return !!f&&typeof f==='object'&&!Array.isArray(f)&&[1,2,3,4].includes(x.years)&&
  Number.isInteger(x.role)&&!!D.roles17[x.role]&&validPay(x.weekly)&&money(f.sign28)&&
  Object.keys(f).every(k=>Object.hasOwn(extras,k)||k==='releasePrice28'||k==='dropPrice42'?money(f[k])&&f[k]>0:
    k==='sign28'||(Object.hasOwn(clauses,k)||k==='buyout')&&f[k]===true)&&!!f.buyout===(f.releasePrice28>0)&&
  (legacy&&f.dropPrice42==null||!!f.release===(f.dropPrice42>0));
}
function validRecord(p){
 const plan=p.rel21?.minutes34,follow=p.rel21?.later34,past=p.life20?.pacts34;
 return (!plan||money(plan.day)&&money(plan.year)&&typeof plan.boss==='string'&&money(plan.goal)&&plan.goal>0&&plan.goal<=270)&&
  (!follow||money(follow.day)&&money(follow.year)&&typeof follow.boss==='string'&&typeof follow.ask==='string')&&
  (past==null||Array.isArray(past)&&past.length<=12&&past.every(a=>a&&typeof a.coach==='string'&&typeof a.club==='string'&&
   money(a.day)&&money(a.year)&&typeof a.reason==='string'&&Object.hasOwn(D.relations21.label,a.kind)));
}
function validate(w){
 if(!w.free.every(validRecord)||Object.values(w.teams).some(t=>!t.roster.every(validRecord)))return false;
 return Object.values(w.teams).every(t=>t.playerTalk34==null||Array.isArray(t.playerTalk34)&&
  t.playerTalk34.every(a=>a&&typeof a.id==='string'&&typeof a.boss==='string'&&typeof a.owner==='string'&&
   Object.hasOwn(labels,a.phase)&&money(a.year)&&money(a.until)&&money(a.round)&&money(a.disputes)&&
   [a.next,a.retry,a.day].every(v=>v==null||money(v))&&typeof a.reply==='string'&&
   Array.isArray(a.used)&&a.used.every(k=>Object.hasOwn(topics,k))&&
   Array.isArray(a.log)&&a.log.length<=6&&a.log.every(x=>Array.isArray(x)&&money(x[0])&&typeof x[1]==='string'&&typeof x[2]==='string')&&
   validOffer(a.offer,true)&&[a.offer,a.previous,a.counter,a.final].every(x=>!x||validOffer(x,true)&&(!x.flags.step42||a.owner===t.id))));
}
function quote(w,t,p,owner,x){
 const q=D.proposal(w,t,p,w.teams[owner],x.years,x.role);
 return D.negotiate20(w,t,p,q,x.flags);
}
// Freeze monetary terms explicitly. The clubs can still change their fee,
// resale or instalment terms without modifying the player's agreement.
function snapshot(q,weekly){
 const o=q?.options20;
 if(!o||!validPay(weekly))return null;
 const flags={sign28:q.fee};
 for(const k of Object.keys({...extras,...clauses}))if(o[k])flags[k]=o[k];
 if(o.release)flags.dropPrice42=o.dropPrice42;
 if(o.buyout){flags.buyout=true;flags.releasePrice28=o.buyout}
 const x={years:q.years,role:q.role,weekly,flags};
 return validOffer(x)?x:null;
}
function parts(x){
 const f=x.flags;
 return [D.roles17[x.role],fmt(x.years,'seizoen','seizoenen'),cash(x.weekly)+'/wk',cash(f.sign28)+' tekengeld',
  ...Object.keys(extras).filter(k=>f[k]).map(k=>cash(f[k])+' '+extras[k]),
  ...Object.keys(clauses).filter(k=>f[k]).map(k=>k==='release'?clauses[k]+' voor '+(f.dropPrice42?cash(f.dropPrice42):'75% van de marktwaarde'):clauses[k]),
  ...(f.buyout?[cash(f.releasePrice28)+' afkoopsom']:[])];
}
function changes(a,b){
 if(!a||!b)return [];
 const changed=[];
 if(a.role!==b.role)changed.push(D.roles17[a.role]+' → '+D.roles17[b.role]);
 if(a.years!==b.years)changed.push(a.years+' → '+b.years+' seizoenen');
 if(a.weekly!==b.weekly)changed.push(cash(a.weekly)+' → '+cash(b.weekly)+'/wk');
 for(const [k,name] of Object.entries({sign28:'tekengeld',...extras,releasePrice28:'afkoopsom',dropPrice42:'bij degradatie'})){
  if(a.flags[k]!==b.flags[k])changed.push(cash(a.flags[k]||0)+' → '+cash(b.flags[k]||0)+' '+name);
 }
 for(const [k,name] of Object.entries(clauses))if(a.flags[k]!==b.flags[k])changed.push((b.flags[k]?'Met ':'Zonder ')+name.toLowerCase());
 return changed;
}
function find(w,t,p,owner){
 return t.playerTalk34?.find(a=>a.year===w.year&&a.id===p.id&&a.owner===owner&&a.boss===actor(t));
}
// A draft is not yet a binding bid. Submit it before the morning review.
// A counter received on decision day can still be answered that day.
function limit42(w,owner,id){
 const o=w.offers.find(x=>x.id===id&&x.owner===owner&&x.personal17);
 const due=modWorldMarket.decision42(w,owner,id);
 return Math.min(o?.expires??end16(w),due==null?end16(w):Math.max(w.day,due-1));
}
function stage(w,a){
 if(!a)return '';
 if(w.finished||a.year!==w.year||w.day>a.until&&a.phase!=='closed')return 'expired';
 if(a.phase==='wait'&&w.day>=a.next)return 'counter';
 return a.phase;
}
function ready(w,t,p,owner,x){
 const a=find(w,t,p,owner);
 return !!x&&stage(w,a)==='agreed'&&!changes(a.offer,x).length;
}
function available(w,t,p,owner){
 const source=w.teams[owner],pending=w.offers.find(o=>o.id===p.id);
 return !w.custom&&!w.finished&&!t.insolvent22&&!w.unemployed20&&!p.loan&&!modWorldMarket.agreement14(w,p)&&
  t===w.teams[w.club]&&(source?.roster||(owner==='free'?w.free:[])).includes(p)&&
  (t!==source?!pending||pending.state==='counter'&&pending.owner===owner&&pending.personal17&&w.day<=pending.expires:p.contract<4);
}
function reply(w,a,from,text){
 a.reply=text;a.day=w.day;
 a.log.unshift([w.day,from,text]);a.log.length=Math.min(6,a.log.length);
 return a;
}
// The agent answers a club's proposed opening before it submits the
// actual binding bid. Evaluating a candidate does not create a live talk.
function consult42(w,t,p,owner,q,weekly,argument){
 const input=snapshot(q,weekly);
 if(input)return respond(w,t,p,owner,'offer',input,argument,q);
}
function respond(w,t,p,owner,move,input,argument='package',draft=null){
 if(!draft&&!available(w,t,p,owner))return;
 let a=draft?null:find(w,t,p,owner);
 const state=stage(w,a),agent=D.agent28(w,t,p),u=D.persona20(p),renew=owner===t.id;
 const date=d=>modWorldCareer.dateLabel(w,d);
 const trust=D.relations21.bond(t,p);
 const pending=!draft&&w.offers.find(o=>o.id===p.id&&o.personal17);
 const limit=draft?Math.min(end16(w),modWorldMarket.decision42(w,owner,p.id)??end16(w)):limit42(w,owner,p.id);
 const pause=days=>Math.min(limit,w.day+days);
 if(move!=='offer'){
  if(!a)return;
  if(move==='resume'&&(['pause','expired'].includes(state)||state==='closed'&&a.retry<=w.day)){
   // Pausing cannot extend a live deadline. A closed negotiation
   // may start again on its stated retry date. Keep the log, lost
   // trust and arguments, but discard the expired ultimatum.
   if(state==='closed'){
    a.disputes=0;delete a.retry;delete a.final;
   }
   if(state!=='pause'){delete a.next;delete a.asked}
   a.until=state==='pause'?Math.min(limit,a.until):pause(5);
   a.phase='counter';delete a.counter;
   return reply(w,a,'Contact hervat','Ik luister opnieuw. We beoordelen de voorwaarden en de concurrentie van vandaag.');
  }
  if(!['agreed','counter','wait'].includes(state))return;
  if(move==='pause'){
   a.phase='pause';delete a.counter;
   return reply(w,a,'Gesprek beëindigd','Dan vervalt dit voorstel. We kunnen later opnieuw om tafel.');
  }
  if(move==='time'&&!a.asked&&state!=='wait'&&a.until<limit){
   a.asked=true;
   if(agent.offers&&agent.firm+u.ambition>agent.patience+u.loyal)
    return reply(w,a,'Bedenktijd gevraagd','Er ligt al een ander voorstel. We houden de oorspronkelijke termijn aan.');
   a.until=Math.min(limit,a.until+1+Math.round(3*agent.patience));
   return reply(w,a,'Bedenktijd gevraagd','Je hebt tot en met '+date(a.until)+'. Andere clubs kunnen in de tussentijd bieden.');
  }
  return;
 }
 if(!['','agreed','counter'].includes(state)||!Object.hasOwn(topics,argument)||!validOffer(input)||input.flags.step42&&!renew||renew&&input.years<=p.contract)return;
 const q=draft||quote(w,t,p,owner,input),x=snapshot(q,input.weekly);
 if(!x)return;
 if(!a){
  a={owner,id:p.id,boss:actor(t),year:w.year,round:0,log:[],used:[],disputes:0,until:pause(5+Math.round(3*agent.patience))};
  if(!draft)(t.playerTalk34??=[]).unshift(a);
 }
 const prior=a.offer,delta=changes(prior,x);
 const same=prior&&!delta.length,repeated=a.used.includes(argument);
 const matching=a.counter&&!changes(a.counter,x).length;
 if(same&&repeated&&a.day===w.day&&!matching&&a.log[0]?.[1].startsWith(topics[argument])&&state==='counter')return a;
 const last=a.final,contradiction=last&&changes(last,x).length>0;
 if(contradiction){
  a.disputes++;delete a.final;
  if(renew&&p.rel21?.boss===a.boss){
   p.life20.trust=Math.max(0,p.life20.trust-2);
   hall32.contact(w,t,p,-2,'Gewijzigd eindbod');
  }
 }
 if(!repeated)a.used.push(argument);
 a.round++;a.previous=prior;a.offer=x;a.phase='counter';delete a.counter;
 const line=topics[argument]+' '+parts(x).join(' · ');
 const answer=text=>reply(w,a,line,text);
 const end=text=>{
  a.phase='closed';a.retry=w.day+Math.ceil(3+8*agent.firm+3*a.disputes);
  return answer(text+' We stoppen hier. '+(a.retry<=end16(w)?'Neem op zijn vroegst op '+date(a.retry)+' weer contact op.':'We spreken dit seizoen niet verder.'));
 };
 // A salary or a different role cannot resolve a hard sporting condition.
 // Pending qualification is uncertainty, not a broken negotiation.
 if(q.sporting41==='refused')return end(q.reason+' Een hoger loon verandert daar niets aan.');
 if(q.sporting41==='pending')return answer(q.reason);
 if(argument==='final')a.final=x;
 const role=modWorldRecruitment.minutes42(w,t,p).role,credited=renew&&p.rel21?.review?.kept===false;
 const realistic=x.role<=role+1&&x.role>=role-1&&q.credibility42>=.55;
 const wageOK=x.weekly>=q.minimum;
 const tooFar=(q.minimum-x.weekly)/q.minimum>.24+.32*agent.patience-.12*agent.firm;
 const competitors=agent.offers>0;
 if(tooFar||a.disputes>=2)return end(tooFar?'Dit weekloon staat te ver af van de waarde van mijn cliënt.':'Je noemt steeds een ander eindbod. Ik vertrouw deze toezegging niet meer.');
 const confidence=(trust-50)/100-(credited?.28:0)-(a.disputes*.22);
 const leverage=agent.firm*.45+u.ambition*(competitors?.46:0)+Math.min(.18,agent.interest.length*.06);
 let support=0,reason='';
 if(contradiction)reason='Je vorige bod zou het laatste zijn. Dat maakt nieuwe toezeggingen minder overtuigend.';
 else if(repeated&&argument!=='package')reason='Dat argument hebben we al besproken.';
 else if(argument==='role'){
  const history=renew&&p.mood17?.recent.length>=4&&D.rate17(p)<D.target17[x.role]*.7;
  support=realistic&&!history&&!credited?u.minutes*.4:-.12;
  reason=credited?'Eerst wil hij de gemiste afspraak over '+D.relations21.label[p.rel21.review.kind]?.toLowerCase()+' bespreken.':
   history?'Zijn recente minuten stroken niet met dat perspectief.':realistic?'De concurrentie maakt die rol aannemelijk.':'De bezetting maakt die rol weinig overtuigend.';
 }else if(argument==='develop'){
  const room=p.age<=25&&!t.absent9?.includes('training')&&(t.facilities?.training||0)>0&&x.role>=Math.min(3,role);
  support=room?.26*u.ambition:0;
  reason=room?'Training en minuten geven hem hier groeikansen.':'Hij wil vooral weten wanneer hij zelf aan spelen toekomt.';
 }else if(argument==='security'){
  support=(x.years-2)*.21*u.security-(x.flags.extend?.12:0);
  reason=support>0?'Meerdere vaste seizoenen geven hem zekerheid.':x.flags.extend?'Een eenzijdige cluboptie geeft hem zelf geen zekerheid.':'De looptijd geeft hem weinig zekerheid.';
 }else if(argument==='bonus'){
  const premium=modWorldRecruitment.extras29(t,p,{...q,fee:0});
  support=Math.min(.35,premium/Math.max(.001,q.weekly))*u.risk-.1*u.security;
  reason=support>0?'Hij is bereid een deel met prestaties te verdienen.':'Hij geeft de voorkeur aan vast loon boven onzekere premies.';
 }else if(argument==='ambition'){
  support=(q.elite||q.diff<0?1:-.5)*u.ambition*.26;
  reason=q.elite?'De Europese wedstrijden tellen voor hem mee.':q.diff<0?'De sportieve uitdaging spreekt hem aan.':'Hij ziet nog onvoldoende sportief perspectief.';
 }else if(argument==='alternative'||argument==='final'){
  // A claim is not evidence. Only the agent's own offers and the history
  // with this manager are known. Repeating an ultimatum earns no concession.
  support=.28*(u.security+confidence-u.risk-leverage);
  if(!wageOK&&support<-.08||argument==='final'&&(!q.willing||!wageOK)&&agent.firm>agent.patience)
   return end(argument==='alternative'?'Dan gaan jullie maar met die andere speler verder.':'Als je niet verder kunt, komen we er niet uit.');
  reason=support>0?'We willen deze kans niet laten lopen.':'De tijdsdruk verandert voor ons niets.';
 }
 if(q.reason){
  // Offer a credible alternative only if the player actually accepts that role.
  const roles=[role,p.mood17?.role,role+1,role-1].filter(n=>Number.isInteger(n)&&n>=0&&n<8);
  for(const candidate of roles){
   const proposal=quote(w,t,p,owner,{...x,role:candidate});
   if(!proposal?.willing)continue;
   a.counter=snapshot(proposal,proposal.weekly);break;
  }
  if(renew&&!a.counter&&q.stepReview42&&!x.flags.step42){
   const bridge=quote(w,t,p,owner,{...x,flags:{...x.flags,step42:true}});
   if(bridge?.willing){
    a.counter=snapshot(bridge,bridge.weekly);
    if(a.counter)return answer('Hij wil dat de club meewerkt als er een serieus bod komt dat hem sportief verder brengt. Er is geen vaste prijs aan die afspraak verbonden.');
   }
  }
  if(!a.counter&&q.reason.includes('andere aanbod')&&w.day<Math.min(a.until,limit)){a.next=pause(1);a.phase='wait'}
  return answer([reason,wageOK?'Het vaste loon is bespreekbaar.':'',q.reason,a.counter?'Met deze rol kunnen we verder.':''].filter(Boolean).join(' '));
 }
 const benefit=prior&&!same&&x.weekly>prior.weekly?.12:0;
 const room=Math.min(1,Math.max(0,.52+confidence+support+benefit-leverage));
 // A rival may have triggered a new wage counter after the clubs agreed.
 // Exchange player terms while keeping that fee and deadline unchanged.
 const former=pending&&quote(w,t,p,owner,{role:pending.role17,years:pending.years,flags:{...pending.flags,sign28:pending.signing}});
 const lead=former?.weekly?Math.max(1,pending.personal17/former.weekly):1;
 const demand=terms=>D.euros17(terms.weekly*lead-room*(terms.weekly-terms.minimum));
 const measured=demand(q);
 const ask=matching?q.minimum:measured;
 if(wageOK&&x.weekly>=ask){
  a.phase='agreed';
  return answer([reason,'Mijn cliënt kan hier persoonlijk mee instemmen.',renew?'De verlenging geldt pas na ondertekening.':'De transfer moet nog worden afgerond.'].filter(Boolean).join(' '));
 }
 // Agent offers to trade certainty, playing time or a performance payment for wages.
 const next={...x,flags:{...x.flags}};
 let objection='De rol en looptijd zijn bespreekbaar. Het vaste loon ligt te laag.';
 // The agent may trade some guaranteed pay for a more attainable exit.
 // An explicit counter is visible to the club, never a silent change.
 const first=x.flags.buyout||x.flags.release?D.proposal(w,t,p,w.teams[owner],x.years,x.role):null;
 const alternative=first&&D.clauseAmounts42(w,t,p,first);
 if(x.flags.buyout&&x.flags.releasePrice28>alternative?.buyout&&u.ambition>u.money){
  next.flags.releasePrice28=alternative.buyout;
  objection='Kunnen we de afkoopsom verlagen? Dan is het vaste loon bespreekbaar.';
 }else if(x.flags.release&&x.flags.dropPrice42>alternative?.dropPrice42&&u.risk>u.money&&
   (!x.flags.buyout||alternative.dropPrice42<x.flags.releasePrice28)){
  next.flags.dropPrice42=alternative.dropPrice42;
  objection='Mijn cliënt wil bij degradatie voor een lager bedrag kunnen vertrekken.';
 }else if(!same&&x.years<3&&u.security>u.money){
  next.years=3;objection='Hij wil meer zekerheid. Kunnen we drie seizoenen vastleggen?';
 }else if(x.role<role&&u.minutes>u.security&&!credited){
  next.role=role;objection='Hij wil een grotere rol. Meer perspectief maakt minder vast loon bespreekbaar.';
 }else if(!x.flags.appearance&&u.risk>u.security&&x.role>=3){
  next.flags.appearance=amounts(p).appearance;objection='Kunnen we een premie afspreken voor wedstrijden waarin hij minstens twintig minuten speelt?';
 }else if(x.flags.extend&&u.ambition>u.loyal){
  delete next.flags.extend;objection='Hij wil zelf over een volgend seizoen kunnen beslissen.';
 }else if(x.flags.sign28===0&&q.fee===0&&u.money>u.security){
  const first=D.proposal(w,t,p,w.teams[owner],x.years,x.role);
  if(first.fee){next.flags.sign28=first.fee;objection='Wat als we een deel meteen bij ondertekening vastleggen als tekengeld?'}
 }
 const revised=quote(w,t,p,owner,next);
 const chosen=revised?.willing?revised:q;
 const wage=D.euros17(Math.max(x.weekly,demand(chosen)));
 a.counter=snapshot(chosen,wage);
 if(!revised?.willing)objection='Het vaste loon is voor ons nog te laag.';
 if(competitors&&w.day<Math.min(a.until,limit)&&!a.next&&agent.patience+u.ambition>1.15){
  a.phase='wait';a.next=pause(1);
  return answer('Mijn cliënt vergelijkt ook een ander bod. We komen hier op '+date(a.next)+' op terug.');
 }
 return answer([reason,objection].filter(Boolean).join(' '));
}
function day(w,t){
 if(!t.playerTalk34)return;
 t.playerTalk34=t.playerTalk34.filter(a=>{
  const p=(w.teams[a.owner]?.roster||w.free).find(p=>p.id===a.id);
  if(!p||a.boss!==actor(t)||a.year!==w.year||p.loan||modWorldMarket.agreement14(w,p))return false;
  if(a.phase==='wait'&&a.next<=w.day&&w.day<=a.until){
   a.phase='counter';
   reply(w,a,'Na beraad',a.counter?'We hebben de andere optie gewogen. Met dit pakket willen we verder praten.':'We willen het nieuwe voorstel naast de andere mogelijkheid leggen.');
   if(t.id===w.club&&!w.unemployed20){modWorldMarket.note(w,p.name+' · De zaakwaarnemer wil het gesprek hervatten.');w.alert16=true}
  }
  return true;
 });
 if(!t.playerTalk34.length)delete t.playerTalk34;
}
// The coach's personal promises lapse when that coach leaves. Signed
// transfers, loan agreements and formal clauses stay with the employer.
function handover(w,t,initial=false){
 delete t.playerTalk34;
 if(t.policy21?.youth42&&t.policy21.youth42.coach!==actor(t))talent29.delegate42(w,t,false);
 for(const p of t.roster){
  // The unsigned starter was never this player's manager. Keep team
  // chemistry but attribute the untouched starting relation to the interim.
  if(initial&&p.rel21?.boss==='me')p.rel21.boss=actor(t);
  const m=p.mood17,a=m?.promise20;
  if(a?.coach&&a.coach!==actor(t)&&!D.relations21.transferable42(a,t)){
   if(a.coach){
    const history=D.life20(p,t,w).pacts34??=[];
    history.unshift({coach:a.coach,by42:a.by42,club:t.id,goal:a.goal,kind:a.kind,hard:a.hard,from:a.start,season:a.season,startDay34:a.day14,
     day:w.day,year:w.year,reason:'Trainerswissel',cancelled:true});
    history.length=Math.min(12,history.length);
   }
   delete m.promise20;
  }
  if(p.rel21||a)D.relations21.ensure(w,t,p);
 }
}
function complete(t,p){
 if(!t.playerTalk34)return;
 t.playerTalk34=t.playerTalk34.filter(a=>a.id!==p.id);
 if(!t.playerTalk34.length)delete t.playerTalk34;
}
return {consult42,topics,labels,extras,amounts,validate,find,limit42,ready,respond,day,complete,handover,stage,snapshot,changes,parts};
})();
