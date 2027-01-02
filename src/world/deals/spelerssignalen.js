 function update(w,t,p,fraction,details){
  const r=ensure(w,t,p),m=p.mood17,q=persona20(p);
  mark49(w,m,'seen21');r.met++;r.settled=cap(r.settled+(.6+q.adapt*3+(r.mate?1:0))*(1-r.settled/115));
  if(r.due&&since49(w,r,'due')>0){delete r.due;delete r.dueDate49}
  if(r.mentor){
   const a=t.roster.find(x=>x.id===r.mentor);
   if(!a||a.mood17?.state>=2)delete r.mentor;
   else if(!modWorldEmergency.playable(w,t,a)){r.absent=stamp(w)}
   else {
    // Older long seasons share a stamp after day 179. A previous
    // absence must not cancel the mentoring delivered in this match.
    delete r.absent;
    // Guidance delivered before a transfer still counts at year end.
    // Keep an aggregate, with the old carryover as the initial weight.
    const c=cycle12(w,p),prior=Math.min(12,r.learning||0),quality=leadership(a);
    const record=c.mentor49??=[prior,prior*quality,a.id];
    record[0]++;record[1]+=quality;
    if(record[2]!==a.id)record[2]='';
    r.learning=Math.min(16,(r.learning||0)+1);r.settled=cap(r.settled+2);
   }
  }
  if((r.ask==='minutes'||r.ask==='loan'||r.ask==='sale')&&m.state===0&&!m.request)delete r.ask;
  if(r.ask==='bid'&&!bid29(w,t,p))delete r.ask;
  if(r.ask==='recover'&&p.fit>=85)delete r.ask;
  if(r.ask==='role'&&!m.raise)delete r.ask;
  check(w,t,p,'match',fraction,details);
 }
 function request(w,t,p,key){
  const r=ensure(w,t,p),m=p.mood17;
  if(!key||!issues[key]||forwardBlocks14(w,p,key)||r.ask||m.promise20||r.spoke!=null&&since49(w,r,'spoke')<21)return;
  if(r.lastKey===key&&r.lastYear===w.year)return;
  r.ask=key;r.lastKey=key;r.lastYear=w.year;
  if(own(w,t)&&!['happy','guide'].includes(key)&&!w.news.slice(0,6).some(n=>n.year===w.year&&n.day===w.day&&n.player17===p.id))notice(w,t,p,issues[key],key==='sale'||key==='leave');
 }
 const career29=key=>key==='results29'||key==='drop29'||key==='missed29';
 function outlook29(w,t,p){
  if(p.loan||modWorldMarket.agreement14(w,p))return;
  const r=p.rel21,q=persona20(p),rec=t.boss20?.record22?.at(-1);
  const demands=q.ambition+.3*q.fight-.55*q.loyal-.25*q.patience+(50-bond(t,p))/100;
  const previous=w.history?.[0]?.clubs?.[t.id];
  const drop=previous&&previous.next>previous.division&&(p.joined17??0)<w.year;
  const played=p.mood17?.year===w.year?p.mood17.eligible||0:0;
  if((r.interest14||0)<0&&demands-r.interest14/8>1)return 'missed29';
  if(drop&&demands+q.ambition/(1+played*.35)>1)return 'drop29';
  if(!rec||rec.club!==t.id||rec.year!==w.year||rec.w>=rec.l)return;
  const games=rec.w+rec.d+rec.l;
  const expected=Math.tanh((rec.base-rec.opposition)/(games*14));
  const shortfall=(rec.l-rec.w+games*expected)/(games+6);
  if(shortfall>0&&demands*shortfall>q.patience*.35+.23)return 'results29';
 }
 function priority(w,t,p,capId,problems){
  const m=p.mood17,r=p.rel21,q=persona20(p),l=p.life20;
  if(bid29(w,t,p))return 'bid';
  if(r.rival&&q.fight>.64)return 'conflict';
  if(p.id===capId&&problems>=2&&leadership(p)>.6)return 'group';
  if(m.state>=3||m.request)return m.request==='Verhuur'?'loan':'sale';
  if(p.injuredUntil>w.day+6&&q.security>.56)return 'recover';
  if(m.state>=1&&m.run>1+q.patience*3&&q.minutes+.35*q.ambition>.48)return m.state>=2&&prefersLoan29(p)?'loan':'minutes';
  if(m.raise)return 'role';
  if(m.recent.length>=6&&rate17(p)>.66&&q.money>.67&&wage(p)<wageAsk11(w,p)*.88)return 'pay';
  if(p.age>=35&&m.eligible>=5&&q.security>.62)return 'retire';
  if(p.contract===1&&w.day>110&&q.security>.56&&!p.loan)return 'extend';
  const ambition=outlook29(w,t,p);
  if(ambition)return ambition;
  if(w.day>100&&q.ambition>.86&&overall(p)>t.prestige+5&&q.loyal<.48)return 'leave';
  const block=l.block24;
  if(block?.club===t.id&&block.year===w.year&&block.day>=w.day-21&&block.trained&&block.after===block.before&&q.ambition>q.patience&&r.facts24?.training!==block.year+'/'+block.day)return 'training';
  if(l.trust<35&&q.security>q.risk)return 'trust';
  if(l.last21?.ko&&l.last21.year===w.year&&l.last21.day===w.day&&evidence24(p).diff<-.35&&q.pro>.5)return 'pressure';
  if(p.age<=21&&!r.mentor&&r.met>=5&&q.pro>.68&&l.form<.35)return 'guide';
  if(r.met>=7&&l.form>=1&&q.loyal>.72&&satisfaction(t,p)>73)return 'happy';
 }
 function after(w,f,played){
  if(!w.globe20||f.type==='intl')return;
  for(const [side,id] of [f.h,f.a].entries()){
   const t=w.teams[id];if(!t?.boss20)continue;
   const diff=f.sc[side]-f.sc[1-side],capId=captain(t)?.id;
   // An acting captain never displaces a recovering appointee. Reassess
   // leadership on a coaching change, departure or a visible loss of trust.
   if(!own(w,t)&&t.roster.length){
    const incumbent=t.roster.find(p=>p.id===t.captain21);
    if(!incumbent||incumbent.mood17?.state===3||t.leadBoss14!==t.boss20.id){
     const choice=t.roster.slice().sort((a,b)=>(influence(t,b)-influence(t,a))+10*(leadership(b)-leadership(a))-5*((b.mood17?.state||0)-(a.mood17?.state||0)));
     if(incumbent!==choice[0])appoint(w,t,choice[0],1);
     t.leadBoss14=t.boss20.id;
    }
    if(!t.roster.some(p=>p.id===t.vice14&&p.id!==t.captain21)){
     delete t.vice14;
     const deputy=captain(t,t.roster.filter(p=>p.id!==t.captain21));if(deputy)appoint(w,t,deputy,2);
    }
   }
   if(played?.speech21?.[side])for(const x of played.speech21[side])speak(w,t,x.id,x.delta,x.key);
   if(!own(w,t)&&f.type!=='friendly'&&(f.ko||Math.abs(diff)>=3)){
    const wisdom=staff20(t).social;
    speak(w,t,diff>0?'praise':diff<0?(wisdom>60?'support':'critical'):wisdom>65?'calm':'demand',diff,'wedstrijd/'+w.year+'/'+f.id);
   }
   const problems=t.roster.filter(p=>p.mood17?.state>=2).length;
   const used=p=>p.mood17?.recent.at(-1)>0&&since49(w,p.mood17,'seen21')===0;
   for(const p of t.roster){
    const m=p.mood17;if(!m)continue;
    const r=ensure(w,t,p),q=persona20(p);
    if(f.type!=='friendly'){
     refresh14(w,t,p,r);
     const changed=p.injuredUntil>w.day&&r.medical!==p.injuredUntil;
     const playedNow=used(p);
     if(playedNow&&r.met>=3){
      const friend=t.roster.find(x=>x!==p&&used(x)&&x.id!==r.rival&&(x.nat===p.nat||Math.abs(x.age-p.age)<=3)&&Math.abs(trait17(x,'beroep')-q.pro)<.36);
      if(friend&&(!r.mate||!t.roster.some(x=>x.id===r.mate)))r.mate=friend.id;
     }
     if(m.state>=2&&q.fight>.61&&q.patience<.55){
      const other=t.roster.find(x=>x!==p&&used(x)&&x.profile===p.profile&&x.id!==r.mate);
      if(other)r.rival=other.id;
     }else if(r.rival&&(m.state===0||!peer11(t,p,r.rival)))endConflict11(r);
     const event=playedNow?diff*(2+3*q.fight)+(p.life20.form||0)*2:m.state?-3:0;
     const medical=changed?-(13-6*q.resilience):0;
     if(changed)r.medical=p.injuredUntil;
     r.feel=cap(56+(r.feel-56)*(.82-.24*q.resilience)+event+medical+(r.mate&&playedNow?1:0));
     if(playedNow&&diff>0)r.link=Math.min(18,r.link+.4*q.loyal);
     if(r.ask==='conflict'&&!r.rival||r.ask==='trust'&&p.life20.trust>=50||r.ask==='training'&&p.life20.block24?.year!==w.year)delete r.ask;
     if(career29(r.ask)&&outlook29(w,t,p)!==r.ask)delete r.ask;
     if(!r.ask)request(w,t,p,priority(w,t,p,capId,problems));
     if(!own(w,t)&&r.ask)auto(w,t,p);
    }
   }
  }
 }
