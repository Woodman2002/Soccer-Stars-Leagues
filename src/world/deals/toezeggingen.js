 // One player's experience changes how those who know him receive subsequent
 // assurances. No effect on match physics or player attributes.
 function confidenceEvent(w,t,p,kept,weight){
  const visibility=influence(t,p)/100;
  for(const peer of t.roster)if(peer!==p&&peer.rel21&&peer.life20){
   const r=peer.rel21,q=persona20(peer);
   const connection=Number(r.mate===p.id||r.mentor===p.id);
   const change=(kept?1:-2.7)*weight*(visibility+connection)*(.3+q.loyal*.7);
   r.group14=+bound20((r.group14||0)+change,-10,5).toFixed(2);
  }
  const boss=t.boss20;
  if(boss)boss.words14=+bound20((boss.words14||0)*.9+weight*(kept?1:-1),-10,10).toFixed(2);
 }
 function bid29(w,t,p,buyer=null,except=null){
  if(!controls42(w,t))return;
  const match=o=>o&&o.owner===t.id&&o.id===p.id&&o.until>=w.day&&(!buyer||o.buyer===buyer)&&o.buyer!==except;
  return modWorldIncoming.both42(w).find(match);
 }
 function refresh14(w,t,p,r){
  const prev=w.history?.[0]?.clubs?.[t.id];
  const move=prev&&Number.isFinite(prev.next)&&(p.joined17??0)<w.year?Math.sign(prev.division-prev.next):0;
  const continental=w.entries?.some(g=>g.includes(t.id));
  const recent=p.mood17?.year===w.year?p.mood17.eligible||0:0;
  r.ambition14=(continental?2:0)+4*move*Math.max(0,1-recent/10);
  if(r.group14)r.group14*=.84;
  if(bid29(w,t,p))r.interest14=r.interest14<0?r.interest14:2;
  else if(r.interest14)r.interest14*=.8;
 }
 function bidResult(w,o,state){
  const t=w.teams[o.owner],p=t?.roster.find(x=>x.id===o.id);
  if(!p?.mood17||!p.rel21||!o.buyer)return;
  const r=p.rel21,a=p.mood17.promise20,q=persona20(p);
  if(r.ask==='bid'&&!bid29(w,t,p,null,o.buyer))delete r.ask;
  if(state==='Ingetrokken'){
   if(a?.kind==='bid'&&a.buyer14===o.buyer){
    remember(w,t,p,'Het bod is niet langer uitvoerbaar. Afspraak vervallen.');
    cancelPact49(w,t,p,'Bod ingetrokken');
   }
   return;
  }
  const accepted=state==='Afgerond'||state==='Vastgelegd';
  if(!accepted){
   const upgrade=((w.teams[o.buyer]?.prestige??t.prestige)-t.prestige)/10;
   const interest=clamps(upgrade*q.ambition+.4*p.mood17.state-q.loyal);
   r.interest14=Math.min(0,-interest*6);
  }
  if(a?.kind==='bid'&&a.buyer14===o.buyer&&a.coach===t.boss20?.id){
   verdict(w,t,p,accepted,accepted?'Bod aanvaard':state==='Verlopen'?'Bod verlopen':'Bod afgewezen of verloren na tegenvoorstel');
  }
 }
 // A signed deferred purchase is a commitment, not a second registration.
 // The player can still be selected and paid under the present contract.
 function forwardBlocks14(w,p,kind){
  return !!((w.forward14?.length||w.summer42?.length)&&(career29(kind)||['return34','bid','sale','leave','loan','role','extend','promotion'].includes(kind))&&modWorldMarket.agreement14(w,p));
 }
 function forwardPromise14(w,t,p){
  const d=modWorldMarket.agreement14(w,p);
  if(!d||d.from!==t.id||!t.roster.includes(p)||!p.mood17)return false;
  const r=ensure(w,t,p),m=p.mood17,a=m.promise20;
  keptStep42(w,t,employer42(w,d.to),p);
  const buyer=employer42(w,d.to)?.name||'de nieuwe club';
  const why='Getekend bij '+buyer+(d.summer42?' · vanaf volgend seizoen':' · aansluiting op '+modWorldCareer.dateLabel(w,d.start));
  if(career29(r.ask)||['return34','sale','leave','loan','role','extend','bid'].includes(r.ask))delete r.ask;
  // Do not change any agreed wage, role, minutes or training plan. A
  // request to leave can be resolved without imposing a mood correction.
  resolveDeparture42(w,t,p,why);
  if(m.request==='Transfer'||m.request==='Verhuur')delete m.request;
  if(r.interest14<0)delete r.interest14;
  if(!a?.kind||a.coach!==t.boss20?.id)return false;
  if(['sale','leave'].includes(a.kind)||a.kind==='bid'&&a.buyer14===d.to){
   verdict(w,t,p,true,why);return true;
  }
  if(['loan','role','extend','bid','promotion'].includes(a.kind)){
   // Both parties agreed to a different solution. A purchase never
   // counts as a successful loan or extension, nor as a broken one.
   const message=label[a.kind]+' vervalt na gezamenlijk akkoord · '+why;
   remember(w,t,p,message);notice(w,t,p,message);
   cancelPact49(w,t,p,why);return true;
  }
  return false;
 }

 function mentor(t,p){
  if(p.age>24)return null;
  let best=null,score=.56;
  for(const a of t.roster)if(a.age>=27&&a.age>=p.age+6&&a.mood17?.state<2&&a.id!==p.rel21?.rival&&persona20(a).pro>.51){
   const value=leadership(a)+(a.nat===p.nat?.06:0)+(a.profile===p.profile?.08:0);
   if(value>score){best=a;score=value}
  }
  return best;
 }
 // One outcome in the existing player history, including a handover
 // without a verdict. A private promise is not a clause in a contract.
 function filePact49(w,t,p,a,outcome){
  if(!a?.coach||!Object.hasOwn(label,a.kind))return;
  Object.assign(outcome,{coach:a.signatory42||a.coach,by42:a.by42,club:a.club||t.id,goal:a.goal,
   day:w.day,year:w.year,startDay34:a.day14});
  if(transferable42(a,t))outcome.binding49=true;
  if(a.kind==='minutes'){
   outcome.total49=a.total;
   if(a.available49!=null)outcome.available49=a.available49;
   if(a.games49!=null){outcome.games49=a.games49;outcome.term49=a.games49+a.left}
   if(a.interrupted14)outcome.interrupted14=true;
  }
  const history=life20(p,t,w).pacts34??=[];
  // The transfer log keeps each move. Repeating an unevaluated
  // placement must not evict a broken promise from this short history.
  if(a.kind==='loan'&&outcome.kept&&outcome.routine){
   const old=history.findIndex(x=>x.kind==='loan'&&x.kept&&x.routine&&
    x.year===w.year&&x.club===outcome.club&&x.coach===outcome.coach);
   if(old>=0)history.splice(old,1);
  }
  history.unshift({...outcome});
  history.length=Math.min(12,history.length);
 }
 // A completed purchase ends the parent contract, not the relationship
 // with the club where the player is already training and playing. Resolve
 // the parent commitment through the same move verdict as a direct sale.
 function parentPurchase49(w,t,p){
  const m=p.loan?.paused17;
  if(m?.club!==t.id||!m.promise20?.kind)return;
  const life=life20(p,t,w),trust=life.trust;
  const previous={...p,loan:null,mood17:m,rel21:null};
  try{
   // The career log is shared. Only the active coach's trust is temporary.
   life.trust=50;
   ensure(w,t,previous);
   check(w,t,previous,'move',false);
   archive(previous,w);
  }finally{life.trust=trust}
 }
 function cancelPact49(w,t,p,reason){
  const a=p.mood17?.promise20;if(!a)return;
  filePact49(w,t,p,a,{kind:a.kind,hard:a.hard,from:a.start,season:a.season,end:stamp(w),reason,cancelled:true});
  delete p.mood17.promise20;
 }
 // Keep an unfinished match count with the parent, in the same record as
 // before the loan. The borrower cannot fulfil a promise by another club.
 const matchPact49=a=>['guide','recover','minutes','start'].includes(a?.kind);
 // A short round trip does not constitute a change of workplace for
 // an unfinished conversation. Binding club obligations already survive.
 const pendingMove49=(a,t)=>!!a?.kind&&a.kind!=='loan'&&(!transferable42(a,t)||a.owner49);
 function closePaused49(w,t,p,handover=false){
  const m=p.loan?.paused17,a=m?.promise20;
  if(!pendingMove49(a,t)||m.club!==t.id)return;
  if(handover&&(a.coach===t.boss20?.id||transferable42(a,t)))return;
  cancelPact49(w,t,{...p,life20:life20(p,t,w),mood17:m},handover?'Trainerswissel':'Uitgeleend');
 }
 // The promise is to find a club, not to pick its team. Record the
 // signature immediately. Give credit at the first eligible fixture,
 // even from the bench, or on definitive placement. A recall before
 // that point cannot generate trust. Old loans have no pending credit.
 function placement49(w,t,p,opportunity,end){
  if(opportunity)closePaused49(w,t,p);
  const l=p.loan,m=l?.paused17,boss=m?.pendingLoan49;
  if(opportunity&&m?.roomLoan49)delete m.roomLoan49;
  if(opportunity&&m?.talkLoan49)for(const key of pendingTalk49)delete m.talkLoan49[key];
  if(!boss)return;
  delete m.pendingLoan49;
  const row=p.life20?.pacts34?.find(x=>x.kind==='loan'&&x.club===t.id&&x.year===l.year&&x.day===l.start);
  if(!row?.kept||!row.routine||row.cancelled||m.placed49===l.year||l.owner!==t.id)return;
  if(!opportunity){
   row.reason=end==='recall'?'Teruggehaald vóór de eerste speelkans':
    end==='return'?'De huurclub stuurde hem vóór de eerste speelkans terug':
    'De huur eindigde vóór de eerste speelkans';
   return;
  }
  m.placed49=l.year;
  row.routine=false;
  // Update the archived relationship, never the active borrower's
  // trust. A new coach at the parent did not arrange this placement.
  const link=p.life20.coach21?.find(x=>x[0]===boss&&x[3]===t.id);
  const old={...p,mood17:m,rel21:null},weight=row.hard?1:.4;
  if(link)link[1]=cap(link[1]+weight*(6+4*persona20(old).loyal));
  if(t.boss20?.id===boss){
   confidenceEvent(w,t,old,true,weight);
   hall32.contact(w,t,old,5*weight,(row.hard?'Afspraak':'Intentie')+' nagekomen · Verhuur');
  }
 }
 function verdict(w,t,p,kept,reason){
  const r=ensure(w,t,p),m=p.mood17,a=m.promise20;
  if(!a?.kind)return;
  const q=persona20(p),topic=['start','minutes'].includes(a.kind)?'minutes':a.kind;
  const evidence=topic==='recover'?String(p.life20.inj||0)+'/'+(a.injury14||0):String(w.year);
  // A loan temporarily discards rel21. Keep the one-per-season guard
  // with the parent contract, including credit from an older career.
  const placement=kept&&a.kind==='loan';
  if(placement&&m.placed49!==w.year){
   if(p.life20.pacts34?.some(x=>x.kind==='loan'&&x.club===t.id&&x.year===w.year&&x.kept&&!x.routine))m.placed49=w.year;
   else m.pendingLoan49=r.boss;
  }
  const routine=placement||kept&&r.kept24?.[topic]===evidence&&!a.request24;
  if(kept)(r.kept24??={})[topic]=evidence;
  // A near miss after an interrupted run carries less weight than a
  // complete exclusion. The usual one-per-topic protection still applies.
  const negotiated=a.priority49!=null;
  const misses=a.kind==='minutes'?1-a.total/a.goal:a.kind==='guide'?1-a.total/2:1;
  const impact=negotiated?(.5+.5*a.priority49)*(kept?1:bound20(misses)/(1+Number(!!a.interrupted14))):1;
  const weight=routine?0:(a.hard?1:.4)*impact;
  // Discussing a missed promotion cannot itself restore credibility.
  if(a.kind==='promotion'){
   if(kept){delete r.failedPromotion41;delete m.failedPromotion42}
   else{
    const old=m.failedPromotion42||r.failedPromotion41;
    m.failedPromotion42=r.failedPromotion41={year:w.year,weight:weight+(old?old.weight/(1+w.year-old.year):0)};
   }
  }
  if(weight)p.life20.trust=cap(p.life20.trust+weight*(kept?6+4*q.loyal:-8-12*(1-q.patience)));
  if(weight)r.feel=cap(r.feel+(kept?7:-11)*weight);
  r.link=bound20(r.link+(kept?3:-5)*weight,-18,18);
  if(kept){
   if(!routine&&(a.kind==='minutes'||a.kind==='role'&&rate17(p)>=target17[m.role])){
    m.run=Math.max(0,m.run-5);m.state=Math.max(0,m.state-2);if(m.state<2&&!m.departure42)delete m.request;
   }
  }else if(a.hard&&(!negotiated||weight>q.patience)){
   m.run=Math.min(12,m.run+2);
   if(m.state>=2&&q.patience<.4&&p.life20.trust<38&&!modWorldMarket.agreement14(w,p)){m.state=3;m.request=prefersLoan29(p)?'Verhuur':'Transfer'}
   else if(m.state<2)m.state++;
  }
  const msg=(a.hard?'Afspraak':'Intentie')+(kept?' nagekomen':' niet gelukt')+' · '+label[a.kind]+' · '+reason;
  if(weight){confidenceEvent(w,t,p,kept,weight);hall32.contact(w,t,p,(kept?5:-7)*weight,msg)}
  if(controls42(w,t)&&['bid','leave','loan'].includes(a.kind)&&kept)log20(w,p,'Afspraak nagekomen',t.id,0,label[a.kind]);
  remember(w,t,p,msg);delete m.promise20;
  if(!kept&&a.hard&&['leave','sale','bid','promotion'].includes(a.kind)){
   const cause='Gemiste afspraak · '+label[a.kind];
   const d=departure42(w,t,p,cause,a.kind==='promotion');
   if(d){
    // A missed commitment can aggravate an existing request. The old
    // reason and review date cannot make this new objection disappear.
    if(d.cause!==cause){
     log20(w,p,'Afspraak gemist',t.id,0,cause);
     d.cause=cause;d.review=w.year;d.reviewDay=Math.min(end16(w),w.day+35);
     d.eligible=m.eligible;d.division=t.division;d.share=rate17(p);
    }
    d.status='open';d.last=reason;d.noRenew=true;m.request=d.request='Transfer';
   }
  }
  r.review={kind:a.kind,kept,routine,reason,from:a.start,season:a.season,end:stamp(w),hard:a.hard};
  if(negotiated)r.review.impact49=impact;
  filePact49(w,t,p,a,r.review);
  if(!kept)r.ask='review';
  notice(w,t,p,msg,!kept&&a.hard);
 }
 function can(w,t,p,kind){
  if(w.finished||!p.mood17||p.mood17.promise20||!Object.hasOwn(label,kind)||forwardBlocks14(w,p,kind))return false;
  const i=t.roster.indexOf(p);
  if(i<0)return false;
  switch(kind){
   case 'promotion':return !p.loan&&modWorldPrices.promotionResult49(w,t)===null&&
    w.fixtures.some(f=>!f.sc&&!f.withdrawn22&&[f.h,f.a].includes(t.id)&&['league','playoff','wait'].includes(f.type));
   case 'start':return !w.finished;
   case 'pay':return !w.finished&&!p.loan&&!(p.rel21?.paidTalk14===w.year&&p.rel21?.talkWage14===wage(p));
   case 'bid':{
    const o=bid29(w,t,p);
    if(!own(w,t)||!o)return false;
    const desk=o===w.incoming?w:{...w,incoming:o,inbox28:modWorldIncoming.all28(w).filter(x=>x!==o)};
    return !!modWorldMarket.saleQuote(desk,p.id,0);
   }
   case 'minutes':return rate17(p)<.98;
   case 'guide':return !!mentor(t,p)||!!(p.rel21?.mentor&&t.roster.some(a=>a.id===p.rel21.mentor&&a.mood17?.state<2))||
    modWorldTraining.guidance42(w,t,p);
   case 'recover':return p.injuredUntil>w.day||p.fit<75;
   case 'role':return p.mood17.role<7&&!p.loan&&p.contract<renewalLimit49&&!w.finished;
   case 'extend':return !p.loan&&p.contract<renewalLimit49&&!w.finished;
   case 'loan':return p.contract>=1&&(rank17(t,p)>5||p.mood17?.request==='Verhuur'||recoverySale11(w,t))&&
    canRelease11(w,t,p)&&modWorldLoans.loanCalendar42(w,t,p,windows14.loan);
   case 'sale':return modWorldPrices.publicAsk42(w,t,p)==null&&p.available20!==w.year&&sellerOpen11(w,t,p)&&!w.finished;
   case 'leave':return sellerOpen11(w,t,p)&&!w.finished;
  }return false;
 }
 function pact(w,t,p,kind,hard=true,agreedMinutes=null,offer=null){
  // New signings can be spliced into the squad just after sign17. Check
  // the actual signature instead of temporarily adding them twice.
  if(offer){
   if(offer.options20?.pact49!==kind||!modWorldPlayerDialogue.pactKinds49.includes(kind)||
      !signedToday49(w,t,p)||p.mood17?.club!==t.id||p.mood17.promise20||p.loan||t.outside42)return false;
  }else if(!can(w,t,p,kind))return false;
  // A hired coach can discuss tactics and workload. Only the employer
  // can promise a new role under contract, a transfer or a financial change.
  if(t.id===w.owner21?.active&&!own(w,t)&&['sale','leave','bid','promotion','loan','extend','pay','role'].includes(kind))return false;
  const r=ensure(w,t,p),m=p.mood17;
  if(agreedMinutes!=null&&(kind!=='minutes'||minutesPlan(w,t,p)?.goal!==agreedMinutes||!Number.isInteger(agreedMinutes)||agreedMinutes<1||agreedMinutes>270))return false;
  delete r.minutes34;delete r.later34;
  const a=m.promise20={kind,hard,coach:r.boss,by42:t.boss20?.name||t.name,club:t.id,start:stamp(w),season:w.year};
  if(r.ask===kind||kind==='start'&&r.ask==='minutes')a.request24=true;
  Object.assign(a,{count14:t.roster.length,injury14:p.injuredUntil||0,cash14:t.cash,day14:w.day});
  if(offer){
   if(!t.roster.includes(p))a.count14++;
   if(offer.pactFrom49?.owner??(w.owner21?.active===t.id)){
    a.owner49=true;a.signatory42='me';a.by42='Eigenaar';
   }
   a.priority49=kind==='guide'?persona20(p).pro:persona20(p).minutes;
   if(kind==='minutes')agreedMinutes=modWorldPlayerDialogue.goal49(offer.role);
  }
  if(kind==='start'){a.left=3;a.total=0;a.goal=1}
  else if(kind==='promotion')reviewLevel41(w,t,p);
  else if(kind==='minutes'||kind==='recover'){
   if(kind==='minutes'){a.available49=0;a.games49=0}
   a.left=kind==='minutes'?3:1;a.total=0;a.goal=kind==='minutes'?agreedMinutes??Math.ceil(Math.min(1,Math.max(rate17(p)+.12,target17[m.role]*.9,.25))*270):45;
  }else if(kind==='guide'){a.left=3;a.total=0}
  else if(kind==='role')a.role=m.role;
  else if(kind==='bid'){const o=bid29(w,t,p);a.buyer14=o.buyer;a.until14=o.until}
  // A trainer's personal undertaking ends on handover, including a
  // handover between a signed winter transfer and registration. The
  // contract, wage and role still apply as agreed by both clubs.
  if(offer?.pactFrom49&&!a.owner49&&(offer.by32!==r.boss||offer.pactFrom49.ended)){
   a.coach=offer.by32;a.by42=offer.pactFrom49.name;
   a.day14=offer.day;a.season=offer.year;a.start=stamp({year:offer.year,day:offer.day});
   cancelPact49(w,t,p,'Trainerswissel vóór aansluiting');
   return false;
  }
  if(!controls42(w,t)&&['sale','leave'].includes(kind))advertise43(w,t,p);
  const terms=commitment(w,t,p);
  remember(w,t,p,(hard?'Beloofd':'Voornemen')+' · '+label[kind]+' · '+terms.progress+' · '+terms.deadline);
  return true;
 }
 function check(w,t,p,ev,arg,details){
  const m=p.mood17,a=m?.promise20;
  if(a?.coach!==t.boss20?.id&&transferable42(a,t))ensure(w,t,p);
  if(ev==='extension'){
   if(p.rel21?.ask==='extend')delete p.rel21.ask;
   if(a?.kind==='extend'&&a.coach===t.boss20?.id)verdict(w,t,p,true,'Cluboptie gelicht');
   return;
  }
  if((ev==='salary'||ev==='contract'&&a?.kind==='pay')&&p.rel21){p.rel21.paidTalk14=w.year;p.rel21.talkWage14=wage(p)}
  if(ev==='contract'&&['role','extend','pay'].includes(p.rel21?.ask))delete p.rel21.ask;
  if(!a?.kind)return;
  if(a.coach!==t.boss20?.id&&ev!=='move')return;
  const k=a.kind,age=elapsed14(w,a);
  const finish=(ok,why)=>verdict(w,t,p,ok,why);
  if(ev==='move'){
   if(arg&&(!p.loan||p.loan.owner===t.id)&&pendingMove49(a,t))return;
   if(arg&&transferable42(a,t)&&k!=='loan'&&!a.owner49)return;
   const ok=arg?k==='loan':['sale','leave'].includes(k);
   if(ok)finish(true,arg?'Uitgeleend':'Overgestapt');
   else {
    remember(w,t,p,'Afspraak vervallen na overstap');
    cancelPact49(w,t,p,arg?'Uitgeleend':'Vertrek bij de club');
   }
   return;
  }
  if(k==='promotion'){
   // Only the division actually played is evidence that an old promise
   // could never have been met. A missed promotion from a lower division
   // is still reviewed, even if a different manager has taken over.
   if(ev==='division'&&details?.from===0){
    const reason='Promotie was onmogelijk vanuit de hoogste divisie. De afspraak vervalt zonder verwijt.';
    remember(w,t,p,reason);notice(w,t,p,reason);
    return cancelPact49(w,t,p,reason);
   }
   if(ev==='division')finish(!!arg,arg?'Promotie bevestigd':'Geen promotie dit seizoen');
   return;
  }
  if(k==='pay'&&['salary','contract'].includes(ev))return finish(true,'Weekloon besproken');
  if(ev==='contract'&&['role','extend'].includes(k)&&(!a.role&&k==='extend'||m.role>a.role))return finish(true,k==='extend'?'Bijgetekend':roles17[m.role]);
  if(k==='sale'&&(modWorldPrices.publicAsk42(w,t,p)!=null||p.available20===w.year))return finish(true,'Beschikbaar voor biedingen');
  if(k==='guide'&&ev==='training')return finish(true,'Trainingsblok afgerond');
  if(ev==='match'&&matchPact49(a)){
   const minutes=details?.minutes??arg*90;
   if(k==='start'&&details?.started)return finish(true,'In de basis gestart');
   if(k==='recover')return finish(minutes<=45,minuteText21(minutes,45)+' minuten gespeeld');
   // A forced medical departure cannot consume a promised opportunity.
   if(details?.injured){a.interrupted14=true;return}
   a.left--;
   if(k==='minutes'){
    if(a.games49!=null)a.games49++;
    if(Number.isFinite(details?.available)&&a.available49!=null)a.available49=addMinutes21(a.available49,details.available);
    else delete a.available49;
   }
   if(k==='start'){if(!a.left)return finish(false,'Geen basisplaats in de beschikbare duels');return}
   a.total=addMinutes21(a.total,k==='guide'?Number(!!p.rel21?.mentor&&p.rel21.absent!==stamp(w)):minutes);
   if(!a.left){
    if(k==='guide'){if(w.training?.id===p.id&&w.training?.club===t.id||t.course12?.id===p.id){a.left=1;return}return finish(a.total>=2,a.total+' duels met begeleiding')}
    return finish(a.total>=a.goal,minuteText21(a.total,a.goal)+' van '+a.goal+' min');
   }
  }
  if(ev==='review'){
   if(matchPact49(a))return;
   if(k==='bid'){
    if(a.until14<w.day||w.finished)return finish(false,'De termijn voor het afgesproken bod is verstreken');
    if(!bid29(w,t,p,a.buyer14)){
     remember(w,t,p,'Het bod is niet langer uitvoerbaar. Afspraak vervallen.');cancelPact49(w,t,p,'Bod vervallen');
    }
    return;
   }
   if(w.finished||age>(windows14[k]??100)+(a.extra14||0))return finish(false,'De afgesproken termijn verstreek');
   if(own(w,t)&&daysLeft(w,a)===0&&a.alert14!==stamp(w)){
    a.alert14=stamp(w);notice(w,t,p,'Laatste dag om je afspraak na te komen · '+label[k],true);
   }
  }
 }
