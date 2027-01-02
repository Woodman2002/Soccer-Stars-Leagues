// The answer is a quote. Changing an offer, leaving a screen or asking
// for another share never starts training and never charges either party.
function assistant(w,t,teaching=false,terms=null){
 // During hiring, the interim coach can be the very assistant who
 // will return to the staff. Do not invent a second deputy in a quote.
 const returning=!teaching&&terms?.id!==t.boss20?.id&&t.boss20?.assistant40;
 const year=Math.max(w.year,terms?.start||w.year);
 const a=returning?t.boss20:modWorldJobs.deputy49(w,t,year,0);
 if(teaching)t.assistant40??=a;
 const profile=a.craft32||craft32.scores(a.id,a.rating??t.manager);
 return {name:a.name,youth:profile.youth,social:profile.social};
}
function contract(w,id,t,r){
 if(!r)return id==='me'?w.private21?.contract:t?.boss20?.deal21;
 if(id!=='me'||!t||modWorldCoachTalk.current(w,t.id)!==r||r.until<w.day||
   !['Onderhandeling','Aanbod','Tegenvoorstel','Akkoord'].includes(r.state))return null;
 return r.terms?.club===t.id?r.terms:null;
}
function contribution(w,t,price){
 if(!price)return yes();
 if(!t||t.insolvent22)return no('De club kan geen kosten meer dragen.');
 if(t.cash<price)return no('De clubkas is te klein voor deze bijdrage.');
 return modWorldLicence.permit11(w,t,'project',price,0);
}
function usefulness(t,b,c,key){
 const board=t.board20,needs=t.objective45?.type||c.target;
 const strategy=key==='youth'?(board.youth+board.growth+Number(['youth','build'].includes(needs)||c.plan==='jeugd'))/3:
  key==='tactics'?(board.ambition+board.immediate+Number(['rank','up','europe','cup'].includes(needs)))/3:
  key==='social'?(board.patience+board.tradition+Number(t.roster.some(p=>p.mood17?.state>=2)))/3:
  (board.finance+board.business+Number(['paycut','balance'].includes(needs)||t.roster.some(p=>p.contract===1)))/3;
 const gap=range(1-skill(b,key)/100);
 const need=.65*strategy+.35*gap;
 return need;
}
function profile(w,t,b,c,key,employer){
 const board=t.board20;
 const record=b.id==='me'?w.private21:t.council24?.manager===b.id?t.council24:null;
 const prior=record?.trust?.[t.id]||0;
 // Results in charge, including the first partial season. Do not assign a
 // predecessor's match to a new coach or count reputation as a second result.
 const priorJob=!employer&&w.hall32?.spells.findLast(s=>s.id===b.id&&s.end&&w.teams[s.c]);
 const source=employer?.id||priorJob?.c;
 const since=employer?modWorldBoard.started45(w,employer):priorJob?priorJob.start-hall32.stamp(w,0):0;
 let games=0,points=0;
 if(source)for(const f of w.fixtures){
  if(!f.sc||!(f.type==='league'||f.type==='wait'&&f.pool21)||f.withdrawn22||f.day<since||
     modWorldBoard.trainer45(f,source)!==b.id||f.human22===source&&b.id!=='me')continue;
  games++;
  points+=modWorldCompetitions.points44(f,Number(f.a===source));
 }
 const performance=(points+6)/(3*games+12);
 const trust=range(.5+prior/24);
 const remaining=Math.max(0,c.until-Math.max(w.year,c.start)+1-(c.start<=w.year?w.day/(end16(w)+1):0));
 const horizon=remaining/(remaining+1);
 const need=usefulness(t,b,c,key);
 const cover=assistant(w,t,false,{id:b.id,start:c.start});
 const support=(cover.youth+cover.social)/200;
 const workload=Number(w.fixtures.some(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&f.day<=w.day+4&&(f.h===t.id||f.a===t.id)));
 const value=.3*need+.17*trust+.2*performance+.19*horizon+.14*board.growth;
 return {value,trust,performance,remaining,need,cover,support,workload,horizon};
}
function offer(w,id,key,requested=0,leave=false,r=null,live=null){
 if(!allowed(key)||!Number.isInteger(requested)||requested<0||requested>100||typeof leave!=='boolean'||w.custom)return no('Kies een geldige opleiding en verdeling.');
 const x=context(w,id,live);
 if(!x||!x.b||!w.globe20)return no('De trainer is niet beschikbaar.');
 if((w.finished||w.private21?.first34&&id==='me')&&!r)return no('Rond eerst de seizoenswissel of je eerste contract af.');
 if(slot(w,id)?.future?.key===key||current(w,id).some(p=>p.key===key)||diplomas(w,id).includes(key))return no('Dit vak volg je al of heb je afgerond.');
 const {b}=x,t=r?w.teams[r.id]:x.t,c=contract(w,id,t,r);
 if(r&&!c)return no('Er is geen geldig contractvoorstel meer.');
 const funded=requested>0||leave;
 if(funded&&(!t||!c||c.club!==t.id||c.released||c.until<w.year||t.insolvent22))return no('Zonder geldige clubafspraak kun je buiten werktijd zelf betalen.');
 const base={ok:true,id,key,requested,requestLeave:leave,share:requested,leave,club:t?.id||'',until:c?.until??w.year,
  start:c?.start??w.year,day:w.day,year:w.year,price:cost(key),bound:false,linked:!!r};
 if(!funded)return {...base,answer:'Eigen rekening',reason:t?'Je betaalt per gevolgde avondles. Er is geen verlof nodig.':'Je betaalt per gevolgde les en deelt zelf je tijd in.'};
 const owner=id==='me'&&w.owner21?.active===t.id;
 const permit=contribution(w,t,round(base.price*requested/100));
 if(owner)return permit.ok?{...base,answer:'Eigen besluit',reason:'Als eigenaar bepaal je de bijdrage. De club betaalt uit de kas.'}:permit;
 const a=profile(w,t,b,c,key,x.t),board=t.board20;
 const budget=modWorldFinance.budgetForecast(w,t);
 const liquid=Math.max(0,Math.min(t.cash,budget?.prudent29??t.cash));
 const grant=range((a.value-.21)*1.95+.13*(board.investment-board.finance));
 const room=liquid*grant;
 // Time and tuition belong to the same negotiation. If the trainer
 // keeps teaching, the club does not give up those contracted days.
 // Value that time at the actual salary for these dates. It is an
 // alternative use of a budget, never extra income or a free cash entry.
 const time=leave&&a.value+.18*a.support>=.46+.085*a.workload+.09*board.immediate;
 const personal=!time&&requested>0;
 const kept=personal?courses[key].lessons*(c.pay||0)/(end16(w)+1):0;
 const extra=kept*a.need*a.horizon*grant;
 const max=Math.min(100,Math.floor(room*100/base.price),Math.round((base.price*grant+extra)*100/base.price));
 let share=Math.min(requested,max);
 // A rejection of the full fee may still permit partial support. Only
 // consider a smaller positive amount if the normal safeguards allow it.
 if(share&&!permit.ok){
  let low=0,high=share;
  while(low<high){
   const test=Math.ceil((low+high)/2);
   if(contribution(w,t,sponsorTotal({key,share:test},courses[key].lessons)).ok)low=test;
   else high=test-1;
  }
  share=low;
 }
 let message;
 if(!permit.ok)message=share?'De volledige bijdrage past niet in de kas. De club kan een kleiner deel betalen.':permit.reason;
 else if(requested&&room<base.price*requested/100)message='Het bestuur wil geld vrijhouden voor bestaande verplichtingen.';
 else if(a.performance<.39)message='De recente resultaten maken de directie terughoudend.';
 else if(a.trust<.4)message='De directie wil eerst zien dat eerdere afspraken worden nagekomen.';
 else if(a.remaining<1)message='Er blijft weinig contracttijd over om de nieuwe kennis hier toe te passen.';
 else if(a.need>.5)message='Dit vak past bij de doelen en bezetting van de club.';
 else message='De club weegt de bruikbaarheid voor deze selectie en je resterende contract af.';
 if(leave&&!time)message+=' De staf kan de trainingsdagen nu niet vrijmaken.';
 if(extra&&share>Math.round(grant*100))message+=' Doordat je zelf de training blijft geven, kan de club meer lesgeld overnemen.';
 if(!share&&!time){
  const defer=(permit.ok&&a.value>.37&&!leave||a.workload&&leave||t.salaryDue22>0)&&w.day+7<=Math.min(end16(w),r?.until??Infinity);
  return {...base,ok:false,answer:defer?'Uitgesteld':'Geweigerd',retry:defer?w.day+7:null,share:0,leave:false,reason:message};
 }
 // An early voluntary exit can trigger repayment of the unearned share.
 // Dismissal, bankruptcy, expiration and an imposed transfer are exempt.
 const bound=share>0&&(a.remaining<1.6||board.finance>a.horizon)&&!owner;
 const changed=share!==requested||time!==leave||bound;
 return {...base,share,leave:time,bound,answer:changed?'Tegenvoorstel':'Akkoord',reason:message};
}
function summary(p){
 const club=sponsorTotal(p,courses[p.key].lessons),own=round(cost(p.key)-club);
 return courses[p.key].name+' · '+(p.leave?'onder werktijd':'eigen tijd')+' · privé '+cash(own)+' · club '+cash(club)+
  (p.bound?' · bij vrijwillig vertrek vóór het einde van seizoen '+p.until+' betaal je de club naar rato terug.':'');
}
function proposal(w,r){
 const quoted=r?.study49,c=r?.terms;
 if(!quoted||!c||current(w).some(q=>q.key===quoted.key)||diplomas(w).includes(quoted.key)||slot(w,'me')?.future?.key===quoted.key||!allowed(quoted.key)||quoted.club!==r.id||quoted.id!=='me'||!quoted.linked||
    c.start!==quoted.start||c.until!==quoted.until||r.until<w.day||w.year!==quoted.year)return null;
 return quoted;
}
function clause(w,r){
 const p=proposal(w,r);
 if(!p&&r?.study49&&!available(w).includes(r.study49.key))return 'Je volgt dit vak al of hebt het al afgesproken of afgerond. Verwijder de afspraak of kies een ander vak.';
 return p?summary(p):r?.study49?'Het contract is gewijzigd. Bespreek de opleiding opnieuw voordat je tekent.':'';
}
function request(w,r,q){
 if(!q){delete r.study49;return yes('Opleidingsafspraak uit het voorstel gehaald.')}
 if(!q.linked||!q.ok||q.id!=='me'||q.club!==r.id)return no('Geen geldig voorstel.');
 const now=offer(w,'me',q.key,q.requested,q.requestLeave,r);
 if(!same(q,now))return no('De voorwaarden zijn gewijzigd. Vraag een nieuw voorstel.');
 r.study49={...q};return yes('Toegevoegd aan het contractvoorstel. Er is nog niets betaald.');
}
function agree(w,r){
 const p=proposal(w,r);
 if(!p)return false;
 const a=record(w,'me');
 if(p.start>w.year)a.future={...p};
 else attach(w,p);
 return true;
}

// Remember a request for the proposed review date, never sign a course on
// the trainer's behalf. A new board, vacancy or new budget may change it.
function remind(w,q,r=null){
 if(!q||q.id!=='me'||q.linked!==!!r||!q.retry||q.year!==w.year||q.day!==w.day)return no('Het verzoek is niet meer actueel.');
 const now=offer(w,'me',q.key,q.requested,q.requestLeave,r);
 if(now.retry!==q.retry||now.club!==q.club)return no('Vraag de actuele voorwaarden op.');
 const a=record(w,'me');
 const pending=a.reminders??=[];
 const item={club:q.club,key:q.key,year:w.year,due:q.retry,requested:q.requested,leave:q.requestLeave,linked:!!r,reason:q.reason};
 const old=pending.findIndex(x=>x.key===q.key&&x.club===q.club&&x.linked===!!r);
 if(old<0)pending.push(item);else pending[old]=item;
 return yes('De herinnering staat in je kalender. Je hebt nog niets toegezegd.');
}
function checkReminders(w,a,x){
 if(!a.reminders)return;
 a.reminders=a.reminders.filter(q=>{
  if(q.year!==w.year||diplomas(w).includes(q.key)||current(w).some(p=>p.key===q.key)||a.future?.key===q.key)return false;
  const t=w.teams[q.club];
  if(!t||t.insolvent22||(q.linked?!modWorldCoachTalk.current(w,q.club):x?.t!==t)){
   notify(w,'me','De afspraak over '+courses[q.key].name+' is vervallen. Er is niets betaald.');
   return false;
  }
  if(q.due>w.day)return true;
  notify(w,'me',t.name+' kan je verzoek over '+courses[q.key].name+' opnieuw bekijken. Ga naar '+(q.linked?'het contractgesprek.':'Trainer → Opleidingen.'));
  return false;
 });
 if(!a.reminders.length)delete a.reminders;
}
