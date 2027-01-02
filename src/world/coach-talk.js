// world/coach-talk.js
// Applications are the conversation records. jobOffer remains the calendar's
// pointer to the most urgent offer, or to the one signed future appointment.
const modWorldCoachTalk=(()=>{
const q=modWorldDeals,jobs=modWorldJobs,finance=modWorldCoachFinance;
const {hash}=modCoreRandom;
const live=['Interesse','In behandeling','Uitnodiging','Onderhandeling','Tegenvoorstel','Aanbod','Akkoord','Pauze'];
// New managers start from the same provisional observations, whether they
// first view a club's proposal or go straight to the job market.
const beginner=()=>({id:'me',name:'Jij',age:32,year:1,jobs:[],reputation:50,style:.5,craft32:craft32.scores('me',55)});
const binding=['Aanbod','Akkoord','Tegenvoorstel'];
const arguments34={
 none:'Geen extra argument',results:'Beoordeel mijn resultaten',budget:'Kijk naar de middelen die ik had',
 role:'Ik draag meer verantwoordelijkheid',project:'Ik bied continuïteit',proof:'Ik toon een ander aanbod',
 options:'Ik heb andere opties',last:'Dit is mijn uiterste bod',trade:'Ik doe een concessie'
};
const current=(w,id)=>w.applications?.find(r=>r.id===id&&r.year===w.year&&live.includes(r.state));
const waiting49=r=>['Interesse','In behandeling'].includes(r.state);
// Read order only. The order of the stored transcript and the review order stay intact.
const active=w=>(w.applications||[]).filter(r=>r.year===w.year&&live.includes(r.state)&&r.until>=w.day)
 .sort((a,b)=>Number(waiting49(a))-Number(waiting49(b))||(waiting49(a)?a.due-b.due:a.until-b.until));
const response49=(w,id,year,day)=>{
 const rows=w.applications?.filter(r=>r.id===id&&r.year===year&&r.review49?.day===day);
 return rows?.length===1?rows[0]:null
};
const validReview49=r=>r.review49==null||Number.isInteger(r.review49.day)&&r.review49.day>=0&&r.review49.day<=320&&
 r.vision21&&['freedom',...Object.keys(q.questions21)].every(k=>[-1,0,1].includes(r.review49[k]));
const offers=w=>active(w).filter(r=>binding.includes(r.state)).sort((a,b)=>a.until-b.until);
const own=(w,t)=>!w.unemployed20&&t.id===w.club;
const proposed=(w,t,start=w.year+1)=>q.draftCoach21(w,t,start,q.applicant10(w));
const validExtras=c=>['stay34','cup34','raise34','cut34'].every(k=>c[k]==null||Number.isSafeInteger(c[k])&&c[k]>=0&&c[k]<=(k.endsWith('34')&&['raise34','cut34'].includes(k)?30:1000000))&&
 (c.fullExit==null||typeof c.fullExit==='boolean');
// For an incumbent, the replacement terms begin next season. The years
// already under contract still count towards the total. New appointments
// retain their one-to-four-season menu.
function extension49(w,t){
 const c=w.private21?.contract;
 if(!t||!own(w,t)||w.private21.first34||c?.club!==t.id)return null;
 const held=Math.max(0,c.until-w.year);
 const extra=finance.extraYears49(w,c);
 const periods=held?[held,...extra.map(n=>held+n)]:extra;
 return {held,periods,until:c.until}
}
function signReason49(w,t,until){
 const current=extension49(w,t);
 if(current&&until<=current.until)return 'Vraag alleen tekengeld als je minimaal één nieuw seizoen vastlegt.';
 for(const prev of w.private21.contracts){
  if(prev?.club!==t.id||prev.ended==null||prev.start>prev.ended)continue;
  if(prev.start===w.year&&prev.ended===w.year)
   return 'Bij terugkeer in hetzelfde seizoen biedt de club geen tweede tekengeld. Zet dit bedrag op nul.';
  // A resignation or severance ends the job. Returning to finish the
  // same previously agreed period is possible without a fresh premium.
  if(prev.until>=until)return 'Bij deze club had je al getekend tot en met seizoen '+prev.until+'. Alleen een latere einddatum geeft ruimte voor nieuw tekengeld.';
 }
 return ''
}
function termError49(w,t,c){
 const continuing=extension49(w,t);
 if(![w.year,w.year+1].includes(c.start)||w.private21.first34&&c.start!==w.year||
    continuing&&c.start!==w.year+1)return 'Controleer het startseizoen. Het nieuwe loon geldt pas bij aanvang van de overeenkomst.';
 if(continuing){
  if(c.until<continuing.until)return 'Een verlenging kan je lopende contract niet verkorten.';
  if(c.years>4&&!continuing.periods.includes(c.years))return 'Kies een geldige verlenging bij je huidige werkgever.';
 }else if(c.years>4)return 'Bij aanstelling kun je één tot vier seizoenen afspreken.';
 return c.sign?signReason49(w,t,c.until):''
}
function validate(w){
 const a=w.private21;if(!a)return true;
 if(!Array.isArray(w.applications??[])||w.applications?.some(r=>!r||typeof r!=='object'))return false;
 if(a.first34&&(a.first34!==w.club||w.day||w.year!==1||a.contract||!current(w,w.club)))return false;
 if([a.contract,a.next].some(c=>c&&!validExtras(c)))return false;
 return (w.applications||[]).every(r=>r&&(!r.dialogue34||(
  (w.teams[r.id]||w.defunct22?.[r.id]&&!live.includes(r.state))&&typeof r.state==='string'&&Number.isSafeInteger(r.year)&&r.year>0&&r.year<=w.year&&Number.isInteger(r.until)&&r.until>=0&&r.until<=320&&
  Array.isArray(r.lines)&&r.lines.length<=10&&r.lines.every(l=>l&&typeof l.text==='string'&&(l.chair==null||typeof l.chair==='string')&&Number.isInteger(l.day))&&r.used&&typeof r.used==='object'&&Number.isFinite(r.cred)&&validReview49(r)&&
  [r.terms,r.previous,r.sent].every(c=>!c||q.validateTerms21(c,c.start===r.year+1)&&validExtras(c)&&c.club===r.id&&Number.isInteger(c.start)&&c.until===c.start+c.years-1))))
}
function line(w,r,text,by='Voorzitter'){
 // A later board must never be shown as the author of an earlier verdict.
 const chair=by==='Voorzitter'&&w.teams[r.id]?.board20?.name;
 (r.lines??=[]).push({day:w.day,text,by,...(chair?{chair}:{})});
 if(r.lines.length>10)r.lines.shift();
 r.message=text;
}
function make(w,t,state,why,now=false){
 const r={id:t.id,year:w.year,due:w.day,until:Math.min(end16(w),w.day+7),state,why,now,dialogue34:true,
  boss:t.boss20.id,lines:[],used:{},cred:0};
 (w.applications??=[]).unshift(r);
 return r
}
function refresh(w){
 if(w.jobOffer?.signed)return;
 const r=offers(w)[0];
 if(r)w.jobOffer={id:r.id,until:r.until,signed:false};
 else delete w.jobOffer
}
function migrate(w){
 if(w.custom||!w.private21)return;
 const next=w.private21.next;
 if(next&&next.start===w.year+1&&(next.club!==w.club||w.unemployed20)&&w.teams[next.club]&&!w.jobOffer?.signed)
  w.jobOffer={id:next.club,until:end16(w),signed:true,terms21:next};
 const o=w.jobOffer;
 if(o?.signed){
  if(!w.private21.next&&o.terms21)w.private21.next={...o.terms21};
  return
 }
 if(o&&o.until>=w.day&&!current(w,o.id)&&w.teams[o.id]){
  const r=make(w,w.teams[o.id],'Aanbod','Eerder aanbod');
  r.until=o.until;r.terms=o.terms21||proposed(w,w.teams[o.id])
 }
 for(const r of w.applications||[]){
  if(r.dialogue34||r.year!==w.year||!live.includes(r.state)||!w.teams[r.id])continue;
  const t=w.teams[r.id];
  Object.assign(r,{dialogue34:true,lines:[],used:{},cred:0,boss:t.boss20.id,until:r.id===o?.id?o.until:Math.min(end16(w),(r.due??w.day)+5)});
  if(r.state==='Aanbod')r.terms=r.id===o?.id&&o.terms21||proposed(w,t)
 }
 refresh(w)
}
function first(w){
 const a=w.private21;
 if(!a||a.first34||w.day||w.year!==1||w.applications?.length||a.entries.length||!a.contract)return false;
 const t=w.teams[w.club],r=make(w,t,'Aanbod','Eerste aanstelling',true);
 r.terms={...a.contract};
 a.first34=t.id;a.contract=null;a.contracts=[];
 line(w,r,'We willen je aanstellen als hoofdtrainer. Ons eerste doel is ‘'+t.assignment.goals[0].label+'’. Welke afspraken heb je daarvoor nodig?');
 refresh(w);return true
}
function finish(w,r,state,message){
 r.state=state;r.closed=w.day;
 // A signed study plan now belongs to the coach. Neither a rejected
 // quote nor a closed conversation can bind a future board.
 delete r.study49;
 if(message)line(w,r,message);
 if(['Afgewezen','Geweigerd','Afgebroken','Verlopen'].includes(state)&&r.year===w.year&&!w.finished){
  w.private21.refusals[r.id]={year:w.year,until:Math.min(end16(w)-1,w.day+(['Afgebroken','Verlopen'].includes(state)?4:12))}
 }
 refresh(w)
}
function apply(w,id,vision=null,informal=false){
 const t=w.teams[id],x=jobs.vacancy(w,t),ref=w.private21.refusals[id];
 if(!x||current(w,id)||ref?.year===w.year&&ref.until>=w.day)return false;
 const r=make(w,t,informal?'Interesse':'In behandeling',x.reason,x.now);
 r.due=Math.min(end16(w),w.day+2+hash(t.id+w.year+'selectie')%3);
 r.vision21=vision;
 line(w,r,informal?'Ik verken graag de mogelijkheden.':'Graag licht ik mijn sollicitatie toe.','Jij');
 if(w.finished||r.due===w.day)review(w,r);
 return true
}
// Save what this board actually weighed in the existing transcript.
// Reopening a conversation must not consult later boards or later diplomas.
function diplomaLine49(d,decisive=''){
 if(!d)return ' Er is geen diploma meegewogen.';
 const name=' Je diploma '+d.name;
 if(!d.weight)return name+' speelde geen rol bij deze opdracht.';
 if(decisive)return name+' gaf de doorslag voor '+decisive+'.';
 return name+' telde mee voor '+d.project+'.'+(d.uncertainty<.5?' Je werk in de praktijk geeft ons al veel houvast.':'')
}
function review(w,r){
 const t=w.teams[r.id],b=t.board20,x=jobs.vacancy(w,t);
 if(!x||r.boss!==t.boss20.id)return finish(w,r,'Ingetrokken','De vacature is inmiddels gesloten.');
 const c=r.vision21||{},person=hall32.me(w),style=c.style==='aanvallen'?.75:c.style==='controle'?.25:person.style;
 const plan=c.plan==='jeugd'?(b.youth-.5)*5:c.plan==='ervaren kern'?(b.immediate-b.youth)*2:
  c.plan==='gerichte aankoop'?(b.investment-.5)*4:0;
 const policy=c.policy==='kas bewaken'?(b.finance-.5)*4:c.policy==='investeren'?(b.risk+b.investment-b.finance-.5)*3:0;
 const horizon=Number(c.horizon==='direct resultaat')*(b.immediate-.5)*4,freedom=((c.freedom??1)-1)*(b.risk-.5)*4;
 const assessment={};
 const suitability=jobs.suitability(w,t,person,style,assessment);
 const fit=suitability+(r.fit21||0)+plan+policy+horizon+freedom;
 // Compare the declared style to the same application without changing the
 // coach's usual style. Never recompute historical feedback from a new board.
 if(r.vision21)r.review49={day:w.day,style:Math.sign(suitability-jobs.suitability(w,t,person)),
  freedom:Math.sign(freedom),plan:Math.sign(plan),policy:Math.sign(policy),horizon:Math.sign(horizon),target:0};
 const available=new Set(w.globe20.coaches.map(z=>z.id));
 const rivals=w.hall32.watch.filter(z=>z.c===t.id&&z.id!=='me'&&(available.has(z.id)||w.teams[z.at]?.boss20?.id===z.id));
 const stronger=value=>rivals.find(z=>z.stage>=3&&z.score>value+4);
 const competitor=stronger(fit);
 // Immediate starts still require a buyout in the final contract year.
 // If only the next season fits, keep that option open.
 const now=x.now&&canStart49(w,t,proposed(w,t,w.year));
 const broke=!now&&!canStart49(w,t,proposed(w,t));
 const minimum=-5-b.patience*3,no=broke||competitor||fit<minimum;
 const without=fit-(assessment.diploma?.weight||0);
 const decisive=!no&&(without<minimum||stronger(without));
 const study=broke?' Een diploma verandert de betaalbaarheid niet.':
  diplomaLine49(assessment.diploma,decisive?'de uitnodiging':'');
 r.now=now;r.until=Math.min(end16(w),w.day+6);
 if(no){
  finish(w,r,'Afgewezen',(broke?'De aanstelling past niet binnen onze financiële ruimte.':competitor?'We gaan verder met een andere kandidaat uit onze gesprekken.':'We zoeken meer passende ervaring met deze opdracht en speelwijze.')+study);
 }else{
  r.state='Uitnodiging';
  line(w,r,(x.now&&!now?'Direct beginnen past niet in de begroting. Voor volgend seizoen zien we wel ruimte. ':'')+'We willen met je praten over '+(b.youth>b.immediate?'de doorstroming van jonge spelers':'resultaat op korte termijn')+'. '+x.reason+'.'+study)
 }
}
function invite(w,t,initiative=false){
 if(w.private21.next||w.jobOffer?.signed||!own(w,t)||w.owner21?.active===t.id||w.private21.first34)return;
 const prev=current(w,t.id);if(prev)return prev;
 const a=w.private21,ref=a.refusals[t.id];
 if(ref?.year===w.year&&ref.until>=w.day)return;
 const earlier=w.applications?.find(x=>x.year===w.year&&x.id===t.id);
 if(earlier?.state==='Uitgesteld'&&!w.finished&&modWorldBoard.boardReport(w).played<6)return earlier;
 const r=make(w,t,'Uitnodiging',initiative?'Uitnodiging bestuur':'Verlenging'),report=modWorldBoard.boardReport(w);
 if(report.trust<33||jobs.dismissal(w)){
  finish(w,r,'Afgewezen','Het vertrouwen ontbreekt. Ook met een lager salaris willen we nu niet verlengen. Een diploma verandert dat niet.');
 }else if(!w.finished&&report.played<6&&a.contract.until>w.year){
  finish(w,r,'Uitgesteld','Je hebt nog een doorlopend contract. Na zes competitieduels bespreken we de resultaten opnieuw.')
 }else{
  line(w,r,(initiative?'We willen je graag langer binden. ':'Laten we de verlenging bespreken. ')+(report.trust<45?'We bieden voorlopig één jaar.':'Onze beoordeling hangt ook af van eerdere afspraken.'));
 }
 return r
}
function checkStart49(w,t,c){
 const {buy,exit}=finance.handover49(w,t,c);
 const first=!!w.private21.first34;
 const permit=q.coachPermit11(w,t,c.sign+buy+exit,c.pay,c.start===w.year&&!first);
 const issue=!first&&(!permit.ok||c.sign+buy>t.cash)?
  permit.reason||'Er is onvoldoende geld voor de directe kosten van je aanstelling.':'';
 return {buy,issue}
}
function canStart49(w,t,c){
 return !checkStart49(w,t,c).issue
}
function contacts(w,watch,old){
 let message;
 for(const x of watch){
  if(x.id!=='me'||x.stage<3||old.some(z=>z.c===x.c&&z.id==='me'&&z.stage>=3)||current(w,x.c)||w.private21.next)continue;
  const t=w.teams[x.c],v=jobs.vacancy(w,t);
  const ref=w.private21.refusals[x.c];
  if(!v||ref?.year===w.year&&ref.until>=w.day)continue;
  const r=make(w,t,'Uitnodiging',x.why,v.now);
  // A sustained first choice on the actual shortlist may get a concrete offer.
  // Keep the normal dialogue if the club has not yet settled on affordable terms.
  const first=watch.find(v=>v.c===t.id)===x&&old.some(v=>v.c===t.id&&v.id==='me'&&v.stage>=2);
  if(first){
   const proposal=proposed(w,t,w.year+Number(!v.now));
   const quote=q.coachDeal21(w,t.id,proposal);
   const deal=quote.terms||quote.counter;
   if(deal&&canStart49(w,t,deal)){
    r.state='Aanbod';r.terms=deal;r.buyout=quote.buyout||0;refresh(w)
   }
  }
  const study=diplomaLine49(jobs.diploma49(w,t,hall32.me(w)));
  line(w,r,(r.terms?'Je bent onze eerste keuze. We bieden je '+modWorldMarket.cash(r.terms.pay)+' per seizoen. Je kunt ons voorstel bespreken of afwijzen.':'We hebben je gevolgd. Hoe zou je hier te werk gaan?')+study);
  const msg=t.name+' nodigt je uit voor een trainersgesprek. '+(r.terms?'Er ligt een voorstel van '+modWorldMarket.cash(r.terms.pay)+' per seizoen.':'Bekijk de trainersmarkt.');
  if(message)modWorldMarket.note(w,msg,null);else message=msg
 }
 return message
}
function daily(w,prospects,duty){
 if(w.custom)return;
 migrate(w);
 let news;
 for(const r of w.applications||[]){
  if(!live.includes(r.state))continue;
  const t=w.teams[r.id];
  if(r.year!==w.year||w.day>r.until)finish(w,r,'Verlopen','De reactietermijn is voorbij.');
  else if(!t||t.insolvent22||t.pending22||r.boss!==t.boss20.id||!own(w,t)&&!jobs.allowed(w,t))finish(w,r,'Ingetrokken','De functie is niet meer beschikbaar.');
  else if(['Interesse','In behandeling'].includes(r.state)&&w.day>=r.due){
   review(w,r);
   if(r.review49){
    const msg=t.name+' · Sollicitatie '+r.state.toLowerCase()+' · '+r.message;
    if(duty)duty.push({msg,application49:t.id});
    else modWorldMarket.note(w,msg,null).application49=t.id
   }else news=t.name+' · '+r.message;
  }else if(w.day===r.until)news=t.name+' · Laatste dag voor een reactie op het trainersgesprek.'
 }
 const a=w.private21;
 if(a.contract?.until===w.year&&!a.next&&!a.resign&&w.day>=100&&a.approach34!==w.year&&!current(w,w.club)){
  a.approach34=w.year;
  const report=modWorldBoard.boardReport(w);
  if(report.trust>=45){
   const r=invite(w,w.teams[w.club],true);if(r)news='Het bestuur nodigt je uit voor een contractverlenging.'
  }
 }
 modWorldCoachMarket.interimSearch(w);
 if(w.day%7===0){
  const msg=hall32.scout(w,prospects,jobs.reputation17(w));
  if(news&&msg)modWorldMarket.note(w,msg,null);else news??=msg
 }
 refresh(w);return news
}
function expire(w){
 if(!w.custom)for(const r of w.applications||[])if(live.includes(r.state)&&r.until<w.day)finish(w,r,'Verlopen','De reactietermijn is voorbij.')
}
function closeSeason(w){
 for(const r of w.applications||[])if(live.includes(r.state))finish(w,r,'Verlopen','Het seizoen is afgesloten.');
 if(w.applications)for(const r of w.applications)if(r.year<w.year){
  for(const k of ['previous','sent','terms','vision21','review49','lines','used','dialogue34'])delete r[k]
 }
}
function available(w,r){
 const t=w.teams[r?.id];
 return r&&t&&current(w,r.id)===r&&w.day<=r.until&&q.canTalk21(w,t)&&r.boss===t.boss20.id
}
function bargain(w,r){
 if(!available(w,r)||r.state!=='Uitnodiging')return false;
 const t=w.teams[r.id],same=own(w,t);
 const c=proposed(w,t,w.year+Number(!r.now||w.finished));
 if(r.vision21){
  const v=r.vision21;
  for(const [k,choices] of Object.entries(q.questions21))if(choices.includes(v[k]))c[k]=v[k];
  if([0,1,2].includes(v.freedom))c.freedom=v.freedom;
 }
 if(same){
  const report=modWorldBoard.boardReport(w);
  if(report.trust<33||jobs.dismissal(w)){finish(w,r,'Afgewezen','Het bestuur wil de samenwerking niet voortzetten. Een diploma verandert dat niet.');return false}
  c.years=Math.max(report.trust<45?1:c.years,w.private21.contract.until-w.year);
  c.until=c.start+c.years-1
 }
 r.state='Onderhandeling';r.terms=c;
 line(w,r,(r.vision21?'Je plan voor '+c.plan+' is het uitgangspunt. ':'')+'Wij denken aan '+modWorldMarket.cash(c.pay)+' per jaar. '+(t.board20.finance>.6?'We willen de vaste lasten beheersen.':'Vertel ons welk mandaat je nodig hebt.'));
 refresh(w);return true
}
function argument(w,r,c,key){
 const t=w.teams[r.id],b=t.board20,previous=r.sent||r.terms;
 // Older drafts could retain a fixed amount even when rest salary replaced it.
 const prior=previous.fullExit?{...previous,exit:0}:previous;
 const track=modWorldCoachRecord.track(w,'me'),hasOffer=offers(w).find(x=>x.id!==r.id&&!own(w,w.teams[x.id]));
 const last=hall32.me(w).record22?.at(-1);
 const repeated=!!r.used[key],conceded=c.pay<prior.pay||c.sign<prior.sign||c.years<prior.years||(!c.fullExit&&c.exit<prior.exit);
 const response=(points,text,walk=false)=>({points,text,walk});
 if(r.used.last&&r.sent&&[...q.moneyTerms21,'years','freedom','extend','fullExit','raise34','cut34','stay34','cup34'].some(k=>prior[k]!==c[k])){
  r.cred-=2;delete r.used.last;
  return response(-3,'Je noemde het vorige voorstel al je uiterste bod. Hoe serieus moeten we dit nemen?',r.cred< -4)
 }
 if(key==='none')return response(0,'');
 if(repeated){r.cred--;return response(-1,'Dat argument hebben we al besproken. We willen een concrete wijziging.',r.cred< -3)}
 r.used[key]=true;
 if(key==='proof')return hasOffer?response(3+b.ambition*2,'De andere aanbieding is concreet. We nemen die mee.'):response(-2,'We hebben geen ander voorstel gezien.');
 if(key==='options'||key==='last'){
  // A claim is assessed on reputation in the room, urgency and competition.
  // Never look at the player's other offers unless they chose to show one.
  const competition=w.hall32.watch.some(z=>z.c===t.id&&z.id!=='me'&&z.stage>=3);
  const confidence=r.cred+b.ambition*2+(r.now?1:0)+(track-50)*.07-2*b.negotiation-(competition?2:0);
  if(confidence< -1.5)return response(0,key==='options'?'Dan begrijpen we dat je voor de andere mogelijkheid kiest.':'Dan komen we er niet uit.',true);
  return confidence>.7?response(3,'We kunnen iets verder gaan om je nu vast te leggen.'):response(0,'Dat risico nemen we. We houden vast aan onze ruimte.')
 }
 if(key==='results'){
  // Suitability already prices the record. Evidence can dispel part
  // of a negative first impression, never add the same wins again.
  if(track<=50)return response(0,'We zien nog geen resultaten boven de verwachtingen.');
  const doubt=Math.max(0,-jobs.impression49(w,t,'me'));
  const known=1-modWorldCoachRecord.unfamiliarity49(w,hall32.me(w));
  const correction=doubt*known;
  return response(correction,correction?'Je resultaten nemen een deel van onze twijfel weg.':'Die goede resultaten hebben we al meegewogen.');
 }
 if(key==='budget'){
  const limited=last&&last.w+last.d+last.l>=5&&last.opposition>last.base&&track>50;
  return limited?response(4,'Je hield stand tegen sterkere selecties. Dat waarderen we.'):response(0,'We zien onvoldoende resultaten met een aantoonbaar zwakkere selectie.')
 }
 if(key==='trade')return conceded?response(2,'We zien je concessie en kijken opnieuw naar het totaal.'):response(0,'Op loon, looptijd of vertrekvoorwaarden zien we nog geen concessie.');
 if(key==='project')return c.years>1&&c.plan==='jeugd'?response(4*b.youth,'Jeugd voor meerdere seizoenen past bij onze plannen.'):response(0,'Hoe vertaal je continuïteit naar de looptijd en de selectie?');
 return c.freedom===2&&b.risk>b.finance?response(3,'Bij een ruim mandaat past ook een grotere beloning.'):response(0,'We willen de verantwoordelijkheid delen.')
}
function propose(w,r,terms,key='none'){
 if(!available(w,r)||!['Onderhandeling','Aanbod','Tegenvoorstel','Akkoord'].includes(r.state)||!Object.hasOwn(arguments34,key))return 'Dit gesprek is niet meer beschikbaar.';
 const t=w.teams[r.id];
 if(!q.validateTerms21(terms,!!extension49(w,t))||!validExtras(terms)||terms.club!==r.id)return 'Controleer de bedragen, looptijd en afspraken.';
 const c={...terms,until:terms.start+terms.years-1};
 if(c.fullExit)c.exit=0;
 const dateError=termError49(w,t,c);if(dateError)return dateError;
 if(c.start===w.year&&!w.private21.first34&&(!r.now||w.finished||!jobs.vacancy(w,t)?.now))return 'Directe aanstelling is niet meer mogelijk. Kies volgend seizoen.';
 const test={...r,used:{...r.used}},arg=argument(w,test,c,key);
 const result=q.coachDeal21(w,t.id,c,arg.points+test.cred);
 if(result.error)return result.error;
 r.cred=test.cred;r.used=test.used;
 const next=result.counter||result.terms;
 if(key!=='none')line(w,r,arguments34[key]+'.','Jij');
 const previous=r.terms;
 r.sent=c;r.previous=previous;r.round=(r.round||0)+1;
 const refused=arg.walk||result.refused;
 const study=arg.walk?' Een diploma verandert dat niet.':w.private21.first34?'':diplomaLine49(jobs.diploma49(w,t,hall32.me(w)),result.decisive49?'dit akkoord':'');
 line(w,r,[arg.text,arg.walk?'':result.message].filter(Boolean).join(' ')+study);
 if(refused){
  if(w.private21.first34){
   r.state='Onderhandeling';r.terms=proposed(w,t,w.year);
   line(w,r,'We wijzen dit pakket af. Je kunt ons basisvoorstel aanpassen of beschikbaar blijven.')
  }else{
   if(r.cred<0)hall32.link(w,'me','b',t.id+'|'+t.board20.name,-3,'Tegenstrijdige contractclaims',false,-5);
   finish(w,r,'Afgewezen')
  }
 }else{
  r.state=result.counter?'Tegenvoorstel':'Aanbod';
  r.terms=next;r.buyout=result.buyout||0;
 }
 refresh(w);return ''
}
function respond(w,r,action){
 if(!available(w,r))return false;
 const t=w.teams[r.id];
 if(action==='accept'&&r.study49&&!modWorldEducation.proposal(w,r))return false;
 if(action==='accept'&&['Tegenvoorstel','Aanbod'].includes(r.state)){
  r.state='Akkoord';line(w,r,'De voorwaarden liggen klaar. Pas na ondertekening ontstaat een contract.')
 }else if(action==='pause'&&r.state!=='Pauze'&&!w.private21.first34){
  r.resume=r.state;r.state='Pauze';line(w,r,'Het gesprek ligt stil. De oorspronkelijke reactietermijn loopt door.')
 }else if(action==='resume'&&r.state==='Pauze'){
  r.state=r.resume;line(w,r,'We gaan verder vanaf de laatste afspraken.')
 }else if(action==='time'&&!r.asked&&!w.finished&&!w.private21.first34){
  r.asked=true;
  const rival=w.hall32.watch.some(z=>z.c===r.id&&z.id!=='me'&&z.stage>=3);
  const extra=rival&&t.board20.patience<.4?0:Math.ceil(t.board20.patience*5);
  r.until=Math.min(end16(w),r.until+extra);
  line(w,r,extra?'Neem de tijd tot en met '+modWorldCareer.dateLabel(w,r.until)+'.':'Met andere gesprekken in de agenda houden we de deadline aan.')
 }else if(action==='stop'||action==='decline'){
  finish(w,r,action==='stop'?'Afgebroken':'Geweigerd','Je hebt het gesprek beëindigd.');
  if(w.private21.first34)leave(w,true)
 }else return false;
 refresh(w);return true
}
function closeJob(w,reason){
 const a=w.private21,c=a.contract,t=w.teams[w.club],b=t.boss20;
 q.payroll21(w,q.portion11(w),t);
 // Settle against the outgoing contract while its holder is still in office.
 modWorldEducation.detach(w,t,b,reason==='Vrijwillig vertrek'||reason==='Overstap');
 if(reason==='Ontslag')finance.exit(w,t,c);
 a.contracts.unshift({...c,ended:w.year,endDay34:w.day,reason});
 a.contract=null;
 const last=b.record22?.at(-1);
 if(last?.year===w.year&&last.club===t.id){last.end34=w.day;last.shared=true}
 for(const p of a.promises)if(p.club===t.id&&!p.result)p.result='Einde dienstverband';
 for(const x of a.talks)if(x.club===t.id&&x.due!=null)x.closed=true;
 hall32.leave(w,b,reason);
 q.news20(w,'Trainers',b.name+' vertrekt bij '+t.name+' · '+reason+'.',t.id)
}
function leave(w,initial=false){return depart(w,initial)}
function dismissNow(w,reason){
 const a=w.private21,c=a?.contract,t=w.teams[w.club];
 if(!reason||w.custom||w.quit20||a?.resign||t?.boss20?.id!=='me'||!c||c.club!==w.club||c.released||c.start>w.year||c.until<w.year)return false;
 return depart(w,false,reason)
}
function depart(w,initial,detail){
 const a=w.private21,t=w.teams[w.club];
 if(!a||!!a.first34!==initial||a.next||!own(w,t)||w.finished||w.jobOffer?.signed||!initial&&(w.owner21?.active===t.id||!a.contract))return false;
 const b=t.boss20,reason=detail?'Ontslag':'Vrijwillig vertrek';
 const r=current(w,t.id);if(r)finish(w,r,detail?'Ingetrokken':'Afgebroken');
 if(initial){
  delete a.first34;
  b.style=.5;
  w.hall32.spells=w.hall32.spells.filter(x=>x.id!=='me'||x.national);
  w.news=w.news.filter(n=>!n.msg.startsWith('Welkom bij ')&&!n.msg.includes('oefenduel'));
 }else{
  // After dismissal, reopen talks here only once all vacancies are for next season.
  a.refusals[t.id]={year:w.year,until:detail?finals16(w)-1:Math.min(end16(w)-1,w.day+12)};
  closeJob(w,reason);(b.jobs??=[]).push(t.id);
  (w.jobHistory??=[]).push({year:w.year,day:w.day,from:t.id,to:null,rating:t.manager,reason,detail});
 }
 w.unemployed20={year:w.year,day:w.day,rep:jobs.reputation17(w),rating:t.manager,boss:b};
 if(detail)w.alert16=true;
 jobs.cover(w,t,w.year,initial);jobs.clearDesk(w);a.available34=true;
 hall32.sync(w);refresh(w);return true
}
function sign(w,r){
 if(!available(w,r)||!['Akkoord','Aanbod','Tegenvoorstel'].includes(r.state)||!r.terms)return 'Er is geen geldig voorstel om te tekenen.';
 const a=w.private21,first=!!a.first34,t=w.teams[r.id],same=own(w,t),c={...r.terms},today=c.start===w.year;
 if(!q.validateTerms21(c,!!extension49(w,t))||!validExtras(c)||c.club!==t.id||c.until!==c.start+c.years-1||!today&&c.start!==w.year+1)return 'Controleer de contractsdata.';
 // Recheck the actual contract on the table. Older unsigned offers
 // may predate the correction to the board's shortened counter.
 const dateError=termError49(w,t,c);if(dateError)return dateError;
 if(!first&&same&&(today||jobs.dismissal(w)||modWorldBoard.boardReport(w).trust<33))return 'De directie wil de samenwerking niet verlengen.';
 if(today&&!first&&(!r.now||w.finished||!jobs.vacancy(w,t)?.now))return 'Direct beginnen kan niet meer. Bespreek de startdatum opnieuw.';
 const from=w.teams[w.club],{buy,issue}=checkStart49(w,t,c);
 if(issue)return issue;
 if(r.study49&&!modWorldEducation.proposal(w,r))return modWorldEducation.clause(w,r);
 c.signed34=[w.year,w.day];c.buyout=buy;
 if(today){
  if(!first){
   if(!w.unemployed20){
    a.refusals[from.id]={year:w.year,until:Math.min(end16(w)-1,w.day+12)};
    closeJob(w,'Overstap')
   }
   q.payroll21(w,q.portion11(w),t);finance.exit(w,t,t.boss20.deal21,false);
   if(buy){q.post20(t,'coach21',-buy);q.post20(from,'coach21',buy)}
   jobs.changeEmployer(w,t.id,false,true)
  }
  delete a.first34;
  a.contract=c;finance.start(w,t,c);
  a.contracts.unshift({...c,reason:'Ondertekend'});
  if(c.style!=='flexibel')t.style=c.style==='controle'?.29:.74;
  modWorldBoard.clubObjective(w);w.target=t.assignment.place;
  q.mandate21(w,true);hall32.sync(w);
 }else{
  a.next=c;
  if(!same)w.jobOffer={id:t.id,until:end16(w),signed:true,terms21:c}
 }
 if(r.study49){
  const education=modWorldEducation.clause(w,r);
  if(modWorldEducation.agree(w,r))line(w,r,'Opleiding bij dit contract · '+education);
 }
 delete a.resign;delete a.invite;delete a.available34;
 for(const z of active(w))finish(w,z,z===r?'Getekend':'Teruggetrokken');
 hall32.link(w,'me','b',t.id+'|'+t.board20.name,1,'Contract ondertekend',true,1);
 modWorldMarket.note(w,'Trainer · getekend bij '+t.name+' tot en met S'+c.until+'.');
 return ''
}
return {checkStart49,extension49,signReason49,termError49,waiting49,response49,beginner,expire,first,active,offers,apply,invite,daily,contacts,migrate,current,closeSeason,validExtras,validate,bargain,propose,respond,sign,leave,dismissNow,arguments34};
})();
