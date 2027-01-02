// world/player-dialogue.js
// Personal negotiations end at a provisional agreement. Only the existing
// renewal and transfer paths may sign, reserve money or register a player.
const modWorldPlayerDialogue=(()=>{
const D=modWorldDeals;
const preference49='Mijn cliënt geeft nu de voorkeur aan het andere aanbod. Met dit voorstel komen we er niet uit.';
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
const extras={appearance:'per duel vanaf 20 min',goal28:'per doelpunt',promotion:'bij promotie',title28:'bij de divisietitel',europe28:'bij een Europees ticket'};
const clauses={adjust:'Loon ±12% bij klassewissel',release:'Vertrek bij degradatie',extend:'Cluboptie +1 seizoen',step42:'Meewerken aan een stap hoger'};
const money=n=>Number.isSafeInteger(n)&&n>=0&&Number.isSafeInteger(n*1000);
const validPay=n=>Number.isFinite(n)&&n>0&&n<=100000&&Math.round(n*1000)/1000===n;
const actor=t=>t.boss20?.id||t.id;
// A personal undertaking uses the existing dressing-room record. A role
// describes the full contract. A pact is limited to the first three games
// in which the player is available and is only recorded on signing.
const pactKinds49=['start','minutes','guide'];
const goal49=role=>Math.ceil(270*D.target17[role]);
function pactText49(kind,role){
 return kind==='start'?'Minstens één basisplaats in drie beschikbare duels':
  kind==='minutes'?goal49(role)+' minuten in drie beschikbare duels':
  kind==='guide'?'Een trainingsblok of twee duels met begeleiding binnen drie beschikbare duels':'Geen extra belofte';
}
// A pre-contract starts after the summer. Assess a new training year
// and the colleagues already under contract then, not this week's block.
function summerPlan49(w,t,p){
 const age=modWorldBirthdays.openingAge49(w,p);
 const others=[];
 for(const x of modWorldMarket.summers42(w,t).incoming){
  if(x.pact49&&!ended49(t,x))others.push({kind:x.pact49,left:3,total:0,goal:1});
 }
 if(age>24)return {age,others,guide:false};
 const next={...w,year:w.year+1,day:0,training:null};
 const offset=(epoch16(next)-epoch16(w))/86400000;
 const player={...p,age,injuredUntil:Math.max(0,(p.injuredUntil||0)-offset)};
 const roster=modWorldRecruitment.roster42(w,t,1).players.concat(player);
 const desk={...t,roster,course12:null};
 const mentor=!!D.relations21.mentor(desk,player);
 return {age,others,mentor,guide:mentor||modWorldTraining.guidance42(next,desk,player)};
}
const ended49=(t,x)=>!!x?.pactFrom49&&!x.pactFrom49.owner&&
 (x.pactFrom49.ended===true||x.by32!==t.boss20?.id);
function pactChoices49(w,t,p,summer){
 if(!t?.boss20||!p||p.loan||t.outside42||w.custom||p.coverSlot!=null||p.young42||
    p.mood17?.club===t.id&&p.mood17.promise20)return [];
 const choices=['start','minutes'];
 if(summer){
  if(summer.guide)choices.push('guide');
 }else if(p.age<=24){
  const desk=t.roster.includes(p)?t:{...t,roster:t.roster.concat(p)};
  if(D.relations21.mentor(t,p)||modWorldTraining.guidance42(w,desk,p))choices.push('guide');
 }
 return choices;
}
function judge49(t,p,d,kind){
 const u=D.persona20(p),bond=D.relations21.bond(t,p);
 const share=d.share42??d.access42??D.target17[d.role];
 const history=p.life20?.pacts34?.filter(a=>!a.cancelled&&!a.routine&&(a.club===t.id||a.coach===actor(t)))||[];
 const related=history.filter(a=>a.kind===kind||kind!=='guide'&&['minutes','start'].includes(a.kind));
 const record=related.reduce((n,a,i)=>n+(a.kept?1:-1)*(a.impact49??1)/(i+1),0);
 const standing=(t.rep20?.sport??t.prestige??50)/100;
 const memory=(bond-50)/50+(t.boss20?.words14||0)/10+Math.tanh(record);
 const reliable=(1+Math.tanh(memory+(standing-.5)*u.ambition))/2;
 const funds=t.cash??0,burden=(d.fee||0)+52*(d.weekly||0);
 const stable=!(t.salaryDue22>0||t.playerDue11>0||t.insolvent22);
 const backing=stable?1/(1+Math.max(0,burden-funds)/(1+burden+Math.max(0,funds))):0;
 const future=d.summerPlan49;
 const others=future?.others??t.roster.filter(a=>a!==p&&a.mood17?.promise20?.left>0).map(a=>a.mood17.promise20);
 const guide=kind==='guide',mentor=guide&&(future?future.mentor:D.relations21.mentor(t,p));
 // The calendar already includes other players' remaining minutes.
 // A promised start is different. Spare minutes as a substitute cannot
 // honour that request. Legacy proposals may lack a calendar estimate.
 const demand=guide?others.filter(a=>a.kind==='guide').length:others.reduce((sum,a)=>
  sum+(a.kind==='start'&&a.total<a.goal?1/a.left:
   a.kind==='minutes'&&d.credibility42==null?Math.max(0,a.goal-(a.total||0))/(90*a.left):0),0)/5;
 const target=kind==='minutes'?goal49(d.role)/270:1/3;
 const fit=guide?(mentor?1:Math.min(1,(t.facilities?.training||0)/10)*D.staff20(t).youth/100):
  Math.min(1,share/target)*(d.credibility42??1);
 const credibility=fit*backing*reliable/(1+demand);
 // Only a possible improvement over the expected role is relevant. The
 // agreement can also hurt a package if the player distrusts its maker.
 const opportunity=guide?(1-share)*u.pro*Math.max(0,(25-(future?.age??p.age))/10):
  Math.max(0,target-share)*u.minutes;
 const concern=(1-credibility)*(1-u.patience);
 const value=opportunity*(credibility-concern)/(1+u.money+Math.max(1,d.years));
 const reason=!stable?'Er is nog betalingsachterstand of financiële onzekerheid.':
  memory<-.15?'Eerdere ervaringen maken hem terughoudend.':
  demand>.5?'Ook andere spelers wachten op een beloofde kans.':
  fit<.5?guide?'Hij twijfelt of er tijd is voor begeleiding.':'Hij verwacht te veel concurrentie voor deze afspraak.':
  !opportunity?'Dit past al bij de rol die hij verwacht.':
  credibility>concern?'Hij ziet mogelijkheden, maar kijkt ook naar het loon en de concurrentie.':'Hij wil eerst zien of die kans er echt komt.';
 return {value,credibility,reason};
}
function aiPact49(w,t,p,q,report=p,summer=false){
 if(!q?.willing||w.finished||!t.board20||t.outside42||!t.boss20||p.loan||t.insolvent22||
    t.salaryDue22>0||t.playerDue11>0)return;
 const b=t.board20,role=D.target17[q.role];
 // The desk uses its own report, commitments and priorities. It does
 // not know whether the player will value or accept the proposal.
 const priority=p.rel21?.club===t.id?p.rel21.ask:null;
 const choice=priority==='guide'||report.age<=22&&b.youth>b.ambition?'guide':
  priority==='minutes'||role<=1/3?'minutes':'start';
 const aim=choice==='start'?1/3:role;
 const room=q.share42??0,interest=choice==='guide'?b.youth:b.ambition;
 const future=summer?summerPlan49(w,t,p):null;
 const busy=future?.others.length??t.roster.filter(x=>x.mood17?.promise20?.left>0).length;
 const scope=interest*(b.risk+b.patience)/(1+busy);
 if(!priority&&!(scope>b.finance&&room>=aim*(1-b.risk)&&room<=aim*(1+b.risk)))return;
 if(priority&&priority!==choice||!pactChoices49(w,t,p,future).includes(choice))return;
 return choice;
}
const cash=n=>modWorldMarket.cash(n);
const fmt=(n,one,many)=>n+' '+(n===1?one:many);
// Price a new suggestion against the published demand before negotiating
// a wage concession. Fixed, manually entered amounts never pass this way.
function amounts(weekly){
 const price=k=>modCorePlayers.weeklyOffer49(weekly*k);
 return {appearance:price(.38),goal28:price(.65),promotion:price(6),title28:price(5),europe28:price(3)};
}
function premium49(value){
 if(typeof value!=='number')return false;
 const euros=Math.round(value*1000);
 return value>=0&&Number.isSafeInteger(euros)&&value===euros/1000;
}
// An old outstanding offer may still have the original checkbox instead
// of the agreed amount. Resolve it by the former rule, without changing
// the stored offer, a live wage, or any of the player's signed clauses.
function pending49(p,flags){
 if(!flags||!Object.keys(extras).some(k=>flags[k]===true))return flags;
 const restored={...flags},weekly=modCorePlayers.wage(p);
 for(const [key,factor] of Object.entries({appearance:.38,goal28:.65,promotion:6,title28:5,europe28:3})){
  if(flags[key]===true)restored[key]=Math.max(1,Math.round(weekly*factor));
 }
 return restored;
}
function validOffer(x,legacy=false,renew=false){
 const f=x?.flags;
 return !!f&&typeof f==='object'&&!Array.isArray(f)&&Number.isInteger(x.years)&&x.years>=1&&x.years<=(renew?D.renewalLimit49:4)&&
  Number.isInteger(x.role)&&!!D.roles17[x.role]&&validPay(x.weekly)&&money(f.sign28)&&
  Object.keys(f).every(k=>Object.hasOwn(extras,k)?premium49(f[k])&&f[k]>0:
    k==='pact49'?pactKinds49.includes(f[k]):
    k==='releasePrice28'||k==='dropPrice42'?money(f[k])&&f[k]>0:
    k==='sign28'||(Object.hasOwn(clauses,k)||k==='buyout')&&f[k]===true)&&!!f.buyout===(f.releasePrice28>0)&&
  (legacy&&f.dropPrice42==null||!!f.release===(f.dropPrice42>0));
}
function validFollow49(r){
 const plan=r?.minutes34,follow=r?.later34;
 return (!plan||money(plan.day)&&money(plan.year)&&typeof plan.boss==='string'&&money(plan.goal)&&plan.goal>0&&plan.goal<=270)&&
  (!follow||money(follow.day)&&money(follow.year)&&typeof follow.boss==='string'&&typeof follow.ask==='string');
}
function validRecord(p){
 const past=p.life20?.pacts34;
 const timing=a=>!a||(a.owner49===undefined||a.owner49===true&&a.priority49!=null&&a.signatory42==='me')&&
  ['priority49','impact49'].every(k=>a[k]==null||pactKinds49.includes(a.kind)&&
   Number.isFinite(a[k])&&a[k]>=0&&a[k]<=1)&&
  ['total49','available49'].every(k=>a[k]==null||Number.isFinite(a[k])&&a[k]>=0)&&
  ['games49','term49'].every(k=>a[k]==null||money(a[k])&&a[k]<=4);
 const paused=p.loan?.paused17,talk=paused?.talkLoan49;
 if(talk!=null){
  if(paused.club!==p.loan.owner||typeof talk!=='object'||Array.isArray(talk)||
     talk.boss!=null&&typeof talk.boss!=='string'||
     ['met','paidTalk14','spoke','spokeDate49','due','dueDate49','lastYear'].some(k=>talk[k]!=null&&!money(talk[k]))||
     talk.talkWage14!=null&&!Number.isFinite(talk.talkWage14)||
     ['kept24','positive14','facts24'].some(k=>talk[k]!=null&&(typeof talk[k]!=='object'||Array.isArray(talk[k])||
      Object.values(talk[k]).some(v=>typeof v!=='string'&&!Number.isFinite(v)))))return false;
  if(!validFollow49(talk))return false;
 }
 return timing(paused?.promise20)&&timing(p.mood17?.promise20)&&validFollow49(p.rel21)&&
  (past==null||Array.isArray(past)&&past.length<=12&&past.every(a=>a&&typeof a.coach==='string'&&typeof a.club==='string'&&
   money(a.day)&&money(a.year)&&typeof a.reason==='string'&&timing(a)&&Object.hasOwn(D.relations21.label,a.kind)));
}
function validate(w){
 if(!w.free.every(validRecord)||Object.values(w.teams).some(t=>!t.roster.every(validRecord)))return false;
 // An AI callback is a diary entry, never a quote or a binding offer.
 if(!Object.values(w.teams).every(t=>t.agentReply49==null||Array.isArray(t.agentReply49)&&
  t.agentReply49.every(a=>a&&typeof a.id==='string'&&typeof a.boss==='string'&&typeof a.owner==='string'&&
   money(a.year)&&money(a.next)&&['wait','closed'].includes(a.phase))))return false;
 return Object.values(w.teams).every(t=>t.playerTalk34==null||Array.isArray(t.playerTalk34)&&
  t.playerTalk34.every(a=>a&&typeof a.id==='string'&&typeof a.boss==='string'&&typeof a.owner==='string'&&
   Object.hasOwn(labels,a.phase)&&money(a.year)&&money(a.until)&&money(a.round)&&money(a.disputes)&&
   [a.next,a.retry,a.day].every(v=>v==null||money(v))&&typeof a.reply==='string'&&
   Array.isArray(a.used)&&a.used.every(k=>Object.hasOwn(topics,k))&&
   Array.isArray(a.log)&&a.log.length<=6&&a.log.every(x=>Array.isArray(x)&&money(x[0])&&typeof x[1]==='string'&&typeof x[2]==='string')&&
   validOffer(a.offer,true,a.owner===t.id)&&[a.offer,a.previous,a.counter,a.final].every(x=>!x||validOffer(x,true,a.owner===t.id)&&(!x.flags.step42||a.owner===t.id))));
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
 if(o.pact49)flags.pact49=o.pact49;
 for(const k of Object.keys({...extras,...clauses}))if(o[k])flags[k]=o[k];
 if(o.release)flags.dropPrice42=o.dropPrice42;
 if(o.buyout){flags.buyout=true;flags.releasePrice28=o.buyout}
 const x={years:q.years,role:q.role,weekly,flags};
 return validOffer(x,false,q.renew)?x:null;
}
function parts(x){
 const f=x.flags;
 return [D.roles17[x.role],fmt(x.years,'seizoen','seizoenen'),cash(x.weekly)+' per week',cash(f.sign28)+' tekengeld',
  ...Object.keys(extras).filter(k=>f[k]).map(k=>cash(f[k])+' '+extras[k]),
  ...Object.keys(clauses).filter(k=>f[k]).map(k=>k==='release'?clauses[k]+' voor '+(f.dropPrice42?cash(f.dropPrice42):'75% van de marktwaarde'):clauses[k]),
  ...(f.pact49?['Belofte · '+pactText49(f.pact49,x.role)]:[]),
  ...(f.buyout?[cash(f.releasePrice28)+' afkoopsom']:[])];
}
function changes(a,b){
 if(!a||!b)return [];
 const changed=[];
 if(a.flags.pact49!==b.flags.pact49||a.role!==b.role&&b.flags.pact49==='minutes')
  changed.push(pactText49(a.flags.pact49,a.role)+' → '+pactText49(b.flags.pact49,b.role));
 if(a.role!==b.role)changed.push(D.roles17[a.role]+' → '+D.roles17[b.role]);
 if(a.years!==b.years)changed.push(a.years+' → '+b.years+' seizoenen');
 if(a.weekly!==b.weekly)changed.push(cash(a.weekly)+' → '+cash(b.weekly)+' per week');
 for(const [k,name] of Object.entries({sign28:'tekengeld',...extras,releasePrice28:'afkoopsom',dropPrice42:'bij degradatie'})){
  if(a.flags[k]!==b.flags[k])changed.push(cash(a.flags[k]||0)+' → '+cash(b.flags[k]||0)+' '+name);
 }
 for(const [k,name] of Object.entries(clauses))if(a.flags[k]!==b.flags[k])changed.push((b.flags[k]?'Met ':'Zonder ')+name.toLowerCase());
 return changed;
}
function find(w,t,p,owner){
 if(!modWorldMarket.marketDesk49(w)||t!==w.teams[w.club])return;
 return t.playerTalk34?.find(a=>a.year===w.year&&a.id===p.id&&a.owner===owner&&a.boss===actor(t));
}
// A draft is not yet a binding bid. Submit it before the morning review.
// A counter received on decision day can still be answered that day.
function limit42(w,owner,id,offers=w.offers){
 const o=offers.find(x=>x.id===id&&x.owner===owner&&x.personal17);
 const due=modWorldMarket.decision42(w,owner,id);
 return Math.min(o?.expires??end16(w),due==null?end16(w):Math.max(w.day,due-1));
}
// Read both offices on their own terms without opening a new proxy or
// storing duplicate calendar data. A later bid can bring the date forward.
function dates49(view,t){
 const w=D.world42(view);
 if(!t?.playerTalk34||!D.controls42(view,t)||t.insolvent22||w.finished||w.custom)return [];
 const offers=!w.unemployed20&&t.id===w.club?w.offers:t.offers22||[];
 const list=[];
 for(const a of t.playerTalk34){
  if(a.boss!==actor(t)||!['agreed','counter','wait'].includes(stage(w,a)))continue;
  const p=modWorldMarket.registeredPlayer(w,a.owner,a.id);
  if(!p||p.loan||modWorldMarket.agreement14(w,p)||a.owner===t.id&&!canDiscuss49(w,p,t)||
    offers.some(x=>x.id===p.id&&x.state!=='done'))continue;
  const day=Math.min(a.until,limit42(w,a.owner,p.id,offers));
  const row={kind:'terms',club:t.id,id:p.id,name:p.name,owner:a.owner,day};
  if(a.phase==='wait'&&a.next>w.day&&a.next<=day)row.callback=a.next;
  list.push(row);
 }
 return list;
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
function canDiscuss49(w,p,t=w.teams[w.club]){
 return !!p&&!p.loan&&p.contract>0&&p.contract<D.renewalLimit49&&!p.young42&&p.coverSlot==null&&
  !w.finished&&!D.signedToday49(w,t,p)&&!modWorldMarket.agreement14(w,p);
}
function available(w,t,p,owner){
 const source=w.teams[owner],pending=w.offers.find(o=>o.id===p.id);
 return modWorldMarket.marketDesk49(w)&&!w.custom&&!w.finished&&!t.insolvent22&&!p.loan&&!modWorldMarket.agreement14(w,p)&&
  t===w.teams[w.club]&&(source?.roster||(owner==='free'?w.free:[])).includes(p)&&
  (t!==source?!pending||pending.state==='counter'&&pending.owner===owner&&pending.personal17&&w.day<=pending.expires:canDiscuss49(w,p));
}
function reply(w,a,from,text){
 a.reply=text;a.day=w.day;
 a.log.unshift([w.day,from,text]);a.log.length=Math.min(6,a.log.length);
 return a;
}
// A quote is read-only. Save only a real negotiation's promised call
// or cooling-off period. The player reconsiders today's actual offer on
// return. No future price or competitor's terms are handed to the buyer.
function remember49(t,a){
 if(!a)return;
 const list=t.agentReply49??=[];
 const i=list.findIndex(x=>x.id===a.id);
 if(i<0)list.push(a);else list[i]=a;
}
function contact49(w,t,p,owner){
 return t.agentReply49?.find(a=>a.year===w.year&&a.id===p.id&&a.owner===owner&&a.boss===actor(t)&&a.next>=w.day);
}
function calls49(w,t,call){
 if(!t.agentReply49||D.controls42(w,t)||t.insolvent22)return;
 for(const a of t.agentReply49){
  if(a.phase!=='wait'||a.next!==w.day||a.year!==w.year||a.boss!==actor(t))continue;
  const p=modWorldMarket.registeredPlayer(w,a.owner,a.id);
  if(p&&!p.loan&&!modWorldMarket.agreement14(w,p)&&!w.tenders28?.some(x=>x.id===p.id&&x.buyer===t.id))
   call(t.id,p,false);
 }
}
function consult42(w,t,p,owner,q,weekly,argument,returning=false){
 const input=snapshot(q,weekly);
 if(input)return respond(w,t,p,owner,'offer',input,argument,q,returning);
}
function respond(w,t,p,owner,move,input,argument='package',draft=null,returning=false){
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
 if(!['','agreed','counter'].includes(state)||!Object.hasOwn(topics,argument)||!validOffer(input,false,renew)||input.flags.step42&&!renew||renew&&input.years<=p.contract)return;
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
 const answer=text=>reply(w,a,line,text+(x.flags.pact49&&!q.reason?' '+judge49(t,p,{...q,weekly:x.weekly},x.flags.pact49).reason:''));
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
  if(!a.counter&&q.weighing49){
   // A previous callback or today's deadline calls for a decision.
   // Sending an unchanged package cannot restart the same comparison.
   if(a.next!=null||returning||w.day>=Math.min(a.until,limit))return answer(preference49);
   a.next=pause(1);a.phase='wait';
   return answer('Mijn cliënt vergelijkt ook een ander bod. We komen hier op '+date(a.next)+' op terug.');
  }
  return answer([reason,wageOK?'Het vaste loon is bespreekbaar.':'',q.reason,a.counter?'Met deze rol kunnen we verder.':''].filter(Boolean).join(' '));
 }
 const benefit=prior&&!same&&x.weekly>prior.weekly?.12:0;
 const room=Math.min(1,Math.max(0,.52+confidence+support+benefit-leverage));
 // A rival may have triggered a new wage counter after the clubs agreed.
 // Exchange player terms while keeping that fee and deadline unchanged.
 const former=pending&&quote(w,t,p,owner,{role:pending.role17,years:pending.years,flags:{...pending.flags,sign28:pending.signing}});
 const lead=former?.weekly?Math.max(1,pending.personal17/former.weekly):1;
 const demand=terms=>modCorePlayers.weeklyOffer49(terms.weekly*lead-room*(terms.weekly-terms.minimum),
  terms.minimum,D.euros17(terms.weekly*lead));
 const measured=demand(q);
 const ask=matching?q.minimum:measured;
 if(wageOK&&x.weekly>=ask){
  a.phase='agreed';
  return answer([reason,renew?'We zijn akkoord. Je kunt nu tekenen.':'Mijn cliënt is akkoord. De transfer is nog niet rond.'].filter(Boolean).join(' '));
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
  next.flags.appearance=amounts(x.weekly).appearance;objection='Kunnen we een premie afspreken voor wedstrijden waarin hij minstens twintig minuten speelt?';
 }else if(x.flags.extend&&u.ambition>u.loyal){
  delete next.flags.extend;objection='Hij wil zelf over een volgend seizoen kunnen beslissen.';
 }else if(x.flags.sign28===0&&q.fee===0&&u.money>u.security){
  const first=D.proposal(w,t,p,w.teams[owner],x.years,x.role);
  if(first.fee){next.flags.sign28=first.fee;objection='Wat als we een deel meteen bij ondertekening vastleggen als tekengeld?'}
 }
 const revised=quote(w,t,p,owner,next);
 const chosen=revised?.willing?revised:q;
 const wage=Math.max(x.weekly,demand(chosen));
 a.counter=snapshot(chosen,wage);
 if(!revised?.willing)objection='Het vaste loon is voor ons nog te laag.';
 if(!returning&&competitors&&w.day<Math.min(a.until,limit)&&!a.next&&agent.patience+u.ambition>1.15){
  a.phase='wait';a.next=pause(1);
  return answer('Mijn cliënt vergelijkt ook een ander bod. We komen hier op '+date(a.next)+' op terug.');
 }
 return answer([reason,objection].filter(Boolean).join(' '));
}
function day(w,t){
 // Recruitment has already handled this morning's callbacks.
 if(t.agentReply49){
  t.agentReply49=t.agentReply49.filter(a=>{
   if(a.year!==w.year||a.boss!==actor(t)||a.next<=w.day||t.insolvent22||D.controls42(w,t))return false;
   const p=modWorldMarket.registeredPlayer(w,a.owner,a.id);
   return p&&!p.loan&&!modWorldMarket.agreement14(w,p);
  });
  if(!t.agentReply49.length)delete t.agentReply49;
 }
 if(!t.playerTalk34)return;
 if(!D.controls42(w,t)||t.insolvent22){delete t.playerTalk34;return}
 t.playerTalk34=t.playerTalk34.filter(a=>{
  const p=modWorldMarket.registeredPlayer(w,a.owner,a.id);
  if(!p||a.boss!==actor(t)||a.year!==w.year||p.loan||modWorldMarket.agreement14(w,p))return false;
  if(a.phase==='wait'&&a.next<=w.day&&w.day<=a.until){
   a.phase='counter';
   const live=D.agent28(w,t,p).offers;
   const q=live&&quote(w,t,p,a.owner,a.counter||a.offer);
   if(!q?.willing||a.counter&&a.counter.weekly<q.minimum)delete a.counter;
   reply(w,a,'Na beraad',!live?'Het andere bod is vervallen. We kunnen je laatste voorstel opnieuw bespreken.':
    a.counter?'We hebben de andere optie gewogen. Met dit pakket willen we verder praten.':
    q?.weighing49?preference49:q?.reason||'We willen je voorstel opnieuw bespreken.');
   const prefix=!w.unemployed20&&t.id===w.club?'':t.name+' · ';
   modWorldMarket.note(w,prefix+p.name+' · De zaakwaarnemer wil het gesprek hervatten.',t.id);w.alert16=true;
  }
  return true;
 });
 if(!t.playerTalk34.length)delete t.playerTalk34;
}
// The coach's personal promises lapse when that coach leaves. Signed
// transfers, loan agreements and formal clauses stay with the employer.
function handover(w,t,initial=false){
 // A successor cannot reopen the previous coach's private discussion.
 for(const p of modWorldLoans.onLoan22(w,t)){
  D.relations21.closePaused49(w,t,p,true);
  const m=p.loan?.paused17;
  if(m?.roomLoan49&&m.roomLoan49.boss!==actor(t))delete m.roomLoan49;
  // A second switch back to the same manager cannot reopen a conversation.
  if(m?.talkLoan49?.boss&&m.talkLoan49.boss!==actor(t))delete m.talkLoan49.boss;
 }
 delete t.agentReply49;
 delete t.playerTalk34;
 // A former coach cannot persuade a player on behalf of the successor.
 // Even if that coach returns, keep the lapse on a signed agreement.
 for(const row of w.preBids42||[])if(row.to===t.id&&ended49(t,row)){
  delete row.pact49;delete row.pactFrom49;delete row.by32;
 }
 for(const list of [w.summer42,w.forward14])for(const row of list||[]){
  if(row.to===t.id&&ended49(t,row))row.pactFrom49.ended=true;
 }
 if(t.policy21?.youth42&&t.policy21.youth42.coach!==actor(t))talent29.delegate42(w,t,false);
 for(const p of t.roster){
  // The unsigned starter was never this player's manager. Keep team
  // chemistry but attribute the untouched starting relation to the interim.
  if(initial&&p.rel21?.boss==='me')p.rel21.boss=actor(t);
  // The same handover is used on dismissal and on a loan return.
  if(p.rel21||p.mood17?.promise20)D.relations21.ensure(w,t,p);
 }
}
function complete(t,p){
 if(t.agentReply49){
  t.agentReply49=t.agentReply49.filter(a=>a.id!==p.id);
  if(!t.agentReply49.length)delete t.agentReply49;
 }
 if(!t.playerTalk34)return;
 t.playerTalk34=t.playerTalk34.filter(a=>a.id!==p.id);
 if(!t.playerTalk34.length)delete t.playerTalk34;
}
return {pactKinds49,pactChoices49,pactText49,goal49,judge49,aiPact49,summerPlan49,ended49,canDiscuss49,remember49,contact49,calls49,dates49,consult42,topics,labels,extras,amounts,premium49,pending49,validate,find,limit42,ready,respond,day,complete,handover,stage,snapshot,changes,parts};
})();
