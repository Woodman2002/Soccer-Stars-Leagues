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
  for(const key of ['mate','mentor','rival'])if(r[key]&&!t.roster.some(x=>x.id===r[key])){
   if(key==='mate')r.feel=cap(r.feel-4*persona20(p).loyal);
   delete r[key];
  }
 }
 function bidResult(w,o,state){
  const t=w.teams[o.owner],p=t?.roster.find(x=>x.id===o.id);
  if(!p?.mood17||!p.rel21||!o.buyer)return;
  const r=p.rel21,a=p.mood17.promise20,q=persona20(p);
  if(r.ask==='bid'&&!bid29(w,t,p,null,o.buyer))delete r.ask;
  if(state==='Ingetrokken'){
   if(a?.kind==='bid'&&a.buyer14===o.buyer){
    remember(w,t,p,'Het bod is niet langer uitvoerbaar. Afspraak vervallen.');
    delete p.mood17.promise20;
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
  return !!((w.forward14?.length||w.summer42?.length)&&(career29(kind)||['bid','sale','leave','loan','role','extend','promotion'].includes(kind))&&modWorldMarket.agreement14(w,p));
 }
 function forwardPromise14(w,t,p){
  const d=modWorldMarket.agreement14(w,p);
  if(!d||d.from!==t.id||!t.roster.includes(p)||!p.mood17)return false;
  const r=ensure(w,t,p),m=p.mood17,a=m.promise20;
  keptStep42(w,t,employer42(w,d.to),p);
  const buyer=employer42(w,d.to)?.name||'de nieuwe club';
  const why='Getekend bij '+buyer+(d.summer42?' · vanaf volgend seizoen':' · aansluiting op '+modWorldCareer.dateLabel(w,d.start));
  if(career29(r.ask)||['sale','leave','loan','role','extend','bid'].includes(r.ask))delete r.ask;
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
   delete m.promise20;return true;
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
 function verdict(w,t,p,kept,reason){
  const r=ensure(w,t,p),m=p.mood17,a=m.promise20;
  if(!a?.kind)return;
  const q=persona20(p),topic=['start','minutes'].includes(a.kind)?'minutes':a.kind;
  const evidence=topic==='recover'?String(p.life20.inj||0)+'/'+(a.injury14||0):String(w.year);
  const routine=kept&&r.kept24?.[topic]===evidence&&!a.request24;
  if(kept)(r.kept24??={})[topic]=evidence;
  const weight=routine?0:a.hard?1:.4;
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
  }else if(a.hard){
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
  if(a.coach){
   Object.assign(r.review,{coach:a.signatory42||a.coach,by42:a.by42,club:t.id,goal:a.goal,day:w.day,year:w.year,startDay34:a.day14});
   (p.life20.pacts34??=[]).unshift({...r.review});
   p.life20.pacts34.length=Math.min(12,p.life20.pacts34.length);
  }
  if(!kept)r.ask='review';
  notice(w,t,p,msg,!kept&&a.hard);
 }
 function can(w,t,p,kind){
  if(w.finished||!p.mood17||p.mood17.promise20||!Object.hasOwn(label,kind)||forwardBlocks14(w,p,kind))return false;
  const i=t.roster.indexOf(p);
  if(i<0)return false;
  switch(kind){
   case 'promotion':return !p.loan&&t.division>0&&!t.pending22&&w.fixtures.some(f=>!f.sc&&[f.h,f.a].includes(t.id)&&['league','playoff','wait'].includes(f.type));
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
   case 'role':return p.mood17.role<7&&!p.loan&&p.contract<4&&!w.finished;
   case 'extend':return !p.loan&&p.contract<4&&!w.finished;
   case 'loan':return p.contract>=1&&(rank17(t,p)>5||p.mood17?.request==='Verhuur'||recoverySale11(w,t))&&
    sellerOpen11(w,t,p)&&modWorldLoans.loanCalendar42(w,t,p,windows14.loan);
   case 'sale':return !w.saleListings?.[p.id]&&p.available20!==w.year&&sellerOpen11(w,t,p)&&!w.finished;
   case 'leave':return sellerOpen11(w,t,p)&&!w.finished;
  }return false;
 }
 function pact(w,t,p,kind,hard=true,agreedMinutes=null){
  if(!can(w,t,p,kind))return false;
  // A hired coach can discuss tactics and workload. Only the employer
  // can promise a new role under contract, a transfer or a financial change.
  if(t.id===w.owner21?.active&&!own(w,t)&&['sale','leave','bid','promotion','loan','extend','pay','role'].includes(kind))return false;
  const r=ensure(w,t,p),m=p.mood17;
  if(agreedMinutes!=null&&(kind!=='minutes'||minutesPlan(w,t,p)?.goal!==agreedMinutes||!Number.isInteger(agreedMinutes)||agreedMinutes<1||agreedMinutes>270))return false;
  delete r.minutes34;delete r.later34;
  const a=m.promise20={kind,hard,coach:r.boss,by42:t.boss20?.name||t.name,club:t.id,start:stamp(w),season:w.year};
  if(r.ask===kind||kind==='start'&&r.ask==='minutes')a.request24=true;
  Object.assign(a,{count14:t.roster.length,injury14:p.injuredUntil||0,cash14:t.cash,day14:w.day});
  if(kind==='start'){a.left=3;a.total=0;a.goal=1}
  else if(kind==='promotion')reviewLevel41(w,t,p);
  else if(kind==='minutes'||kind==='recover'){
   a.left=kind==='minutes'?3:1;a.total=0;a.goal=kind==='minutes'?agreedMinutes??Math.ceil(Math.min(1,Math.max(rate17(p)+.12,target17[m.role]*.9,.25))*270):45;
  }else if(kind==='guide'){a.left=3;a.total=0}
  else if(kind==='role')a.role=m.role;
  else if(kind==='bid'){const o=bid29(w,t,p);a.buyer14=o.buyer;a.until14=o.until}
  if(!controls42(w,t)&&['sale','leave'].includes(kind))p.available20=w.year;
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
   if(arg&&transferable42(a,t)&&k!=='loan')return;
   const ok=arg?k==='loan':['sale','leave'].includes(k);
   if(ok)finish(true,arg?'Uitgeleend':'Overgestapt');
   else {remember(w,t,p,'Afspraak vervallen na overstap');delete m.promise20}
   return;
  }
  if(k==='promotion'){
   if(ev==='division')finish(!!arg,arg?'Promotie bevestigd':'Geen promotie dit seizoen');
   return;
  }
  if(k==='pay'&&['salary','contract'].includes(ev))return finish(true,'Weekloon besproken');
  if(ev==='contract'&&['role','extend'].includes(k)&&(!a.role&&k==='extend'||m.role>a.role))return finish(true,k==='extend'?'Bijgetekend':roles17[m.role]);
  if(k==='sale'&&(w.saleListings?.[p.id]?.owner===t.id||p.available20===w.year))return finish(true,'Beschikbaar voor biedingen');
  if(k==='guide'&&ev==='training')return finish(true,'Trainingsblok afgerond');
  if(ev==='match'&&['guide','minutes','recover','start'].includes(k)){
   const minutes=details?.minutes??arg*90;
   if(k==='start'&&details?.started)return finish(true,'In de basis gestart');
   if(k==='recover')return finish(minutes<=45,minuteText21(minutes,45)+' minuten gespeeld');
   // A forced medical departure cannot consume a promised opportunity.
   if(details?.injured){a.interrupted14=true;return}
   a.left--;
   if(k==='start'){if(!a.left)return finish(false,'Geen basisplaats in de beschikbare duels');return}
   a.total=addMinutes21(a.total,k==='guide'?Number(!!p.rel21?.mentor&&p.rel21.absent!==stamp(w)):minutes);
   if(!a.left){
    if(k==='guide'){if(w.training?.id===p.id&&w.training?.club===t.id||t.course12?.id===p.id){a.left=1;return}return finish(a.total>=2,a.total+' duels met begeleiding')}
    return finish(a.total>=a.goal,minuteText21(a.total,a.goal)+' van '+a.goal+' min');
   }
  }
  if(ev==='review'){
   if(['guide','recover','minutes','start'].includes(k))return;
   if(k==='bid'){
    if(a.until14<w.day||w.finished)return finish(false,'De termijn voor het afgesproken bod is verstreken');
    if(!bid29(w,t,p,a.buyer14)){
     remember(w,t,p,'Het bod is niet langer uitvoerbaar. Afspraak vervallen.');delete m.promise20;
    }
    return;
   }
   if(w.finished||age>(windows14[k]??100)+(a.extra14||0))return finish(false,'De afgesproken termijn verstreek');
   if(own(w,t)&&daysLeft(w,a)===0&&a.alert14!==stamp(w)){
    a.alert14=stamp(w);notice(w,t,p,'Laatste dag om je afspraak na te komen · '+label[k],true);
   }
  }
 }
