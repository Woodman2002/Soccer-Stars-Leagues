const same=(q,now)=>now.ok&&['id','key','club','year','day','requested','requestLeave','share','bound','leave','start','until','linked','price'].every(k=>q[k]===now[k]);
function schedule(w,p,wait=7){
 const next=w.day+wait;
 p.dueYear=w.year+Number(next>end16(w));
 p.due=next>end16(w)?0:next;
}
function attach(w,q){
 const {id,key}=q,a=record(w,id);
 if(a.plans.some(p=>p.key===key&&(open(p)||p.state==='passed')))return no('Dit vak is al gestart of afgerond.');
 const p={...q,enrolled:stamp(w),state:'active',lessons:[],terms:[q.share,q.leave],period:end16(w)+1,done:0,attempts:0,missed:0,clubPaid:0,selfPaid:0,effort:0,reason:'Ingeschreven'};
 schedule(w,p,1);
 a.plans.push(p);
 if(a.reminders)a.reminders=a.reminders.filter(h=>h.key!==p.key);
 return yes('Ingeschreven voor '+courses[key].name+'. Je betaalt per gevolgde les.');
}
function enrol(w,q,live=null){
 if(!q?.ok||q.linked)return no('Er is geen geldig voorstel om te bevestigen.');
 const now=offer(w,q.id,q.key,q.requested,q.requestLeave,null,live);
 if(!same(q,now))return no('Het voorstel is gewijzigd. Controleer het actuele aanbod.');
 const x=context(w,q.id,live),first=round(unit(q)-shareFee(q));
 if(funds(w,x.b)<first)return no('Je hebt '+cash(first)+' nodig voor de eerste les. Wacht tot je saldo toereikend is.');
 return attach(w,now);
}
function balance(p){
 const left=Math.max(0,courses[p.key].lessons-p.done);
 const club=round(sponsorTotal(p,p.done+left)-sponsorTotal(p,p.done));
 return {own:round(left*unit(p)-club),club,left};
}
function action(w,id,key,task){
 const p=current(w,id).find(p=>p.key===key);
 if(!p||w.finished||!allowed(key))return no('Deze opleiding is niet meer actief.');
 if(task==='stop'){
  p.state='stopped';p.end=stamp(w);p.reason='Gestopt. Alleen de gevolgde lessen zijn in rekening gebracht.';
 }else if(task==='pause'&&p.state==='active'){
  p.state='paused';p.reason='Gepauzeerd. Er zijn geen leskosten tijdens de pauze.';
 }else if(task==='resume'&&p.state==='paused'){
  p.state='active';schedule(w,p,1);p.reason='Hervat vanaf de eerstvolgende beschikbare dag.';
 }else if(task==='resit'&&p.state==='resit'){
  p.state='active';schedule(w,p);p.reason='Herkansing na een extra oefenweek. De toets is inbegrepen.';
 }else if(task==='personal'&&p.state==='paused'){
  p.share=0;p.leave=false;p.state='active';schedule(w,p,1);
  p.reason='De volgende lessen zijn voor eigen rekening en in je eigen tijd.';
 }else return no('Deze keuze past niet meer bij de huidige opleiding.');
 return yes(p.reason);
}
function decline(w){
 const a=slot(w,'me');if(!a?.invitation)return false;
 delete a.invitation;return true;
}
// Preview the same queue that day() processes. A second course, including
// a free resit, occupies a different day. Pending proposals go at the end.
function dates(w,p){
 if(p.state!=='active'||p.dueYear>w.year)return [];
 const x=context(w,p.id);
 if(!x)return [];
 const list=current(w,p.id).filter(k=>k.state==='active'&&k.dueYear<=w.year);
 if(!list.includes(p))list.push(p);
 const queue=list.map(q=>({q,due:q.dueYear<w.year?0:q.due,n:q.done,stop:courses[q.key].lessons+Number(q.attempts>0)}));
 const unavailable=new Set();
 const t=p.club&&!p.enrolled?w.teams[p.club]:x.t,national=x.national;
 for(const f of w.fixtures)if(!f.withdrawn22&&!f.forfeit14&&(t&&(t.id===f.h||t.id===f.a)||national&&(national===f.h||national===f.a)))unavailable.add(f.day);
 const result=[];
 for(let day=w.day;day<=end16(w);day++){
  if(unavailable.has(day))continue;
  const slot=queue.find(s=>s.due<=day&&s.n<s.stop);
  if(!slot)continue;
  slot.due=day+7;slot.n++;
  if(slot.q===p){
   result.push({day,exam:slot.n>courses[p.key].lessons,number:slot.n});
   if(slot.n===slot.stop)break;
  }
 }
 return result;
}
function privateDebit(w,b,amount,what,club){
 if(!amount)return true;
 if(amount>funds(w,b))return false;
 if(b.id==='me')return modWorldDeals.payPrivate21(w,-amount,what,club||'');
 const a=record(w,b.id);a.spent=round(a.spent+amount);return true;
}
function clubDebit(t,amount){
 if(!amount)return;
 t.cash=round(t.cash-amount);modWorldFinance.flow(t,'projects',amount);
 t.flows.projects=round(t.flows.projects);
}
function settle(w,b,p){
 if(!p.owed)return;
 const t=w.teams[p.sponsor];
 if(!t||t.insolvent22||t.restart22&&t.restart22.year>p.enrolled[0]){
  p.waived=round((p.waived||0)+p.owed);p.owed=0;
  notify(w,b.id,'De oude club is opgeheven. De openstaande opleidingsbijdrage vervalt.');return;
 }
 const part=Math.min(p.owed,funds(w,b));
 if(!part||!privateDebit(w,b,part,'Terugbetaling opleiding · '+courses[p.key].name,t.id))return;
 clubDebit(t,-part);p.owed=round(p.owed-part);p.repaid=round((p.repaid||0)+part);
 (p.refunds??=[]).push([...stamp(w),part]);
 notify(w,b.id,cash(part)+' opleidingskosten terugbetaald aan '+t.name+(p.owed?'. Nog open '+cash(p.owed):'. De afspraak is afgewikkeld.'));
}
function repayment(w,p){
 if(!p.bound||p.detached||!p.clubPaid||!w.teams[p.club]||w.teams[p.club].insolvent22)return 0;
 const rest=p.until-w.year+1-(w.day+1)/(end16(w)+1);
 const duration=p.until-p.enrolled[0]+1-p.enrolled[1]/p.period;
 return rest>0?round(p.clubPaid*range(rest/duration)):0;
}
function leaving(w,id='me'){
 return round(history(w,id).reduce((sum,p)=>sum+repayment(w,p),0));
}
function detach(w,t,b,voluntary=false){
 if(!b||!t)return;
 for(const p of history(w,b.id)){
  if(p.club!==t.id||p.detached)continue;
  const due=voluntary?repayment(w,p):0;
  if(due){
   p.owed=due;p.sponsor=t.id;
   settle(w,b,p);
  }
  const change=p.leave||p.share;
  p.detached=stamp(w);p.leave=false;p.share=0;
  if(change&&open(p)){
   if(p.state==='active')p.state='paused';
   p.reason='Einde clubafspraak bij '+t.name+'. Volg de resterende lessen desgewenst in eigen tijd en voor eigen rekening.';
   notify(w,b.id,courses[p.key].name+' · '+p.reason+(p.owed?' Nog terug te betalen '+cash(p.owed)+'.':''));
  }
 }
}
function opening(w){
 const a=slot(w,'me'),f=a?.future;
 if(f&&f.start<=w.year){
  delete a.future;
  const c=w.private21?.contract;
  if(f.club===w.club&&!w.unemployed20&&c?.start===f.start&&c.until===f.until){
   const result=attach(w,f);notify(w,'me',result.reason);
  }else notify(w,'me','De afspraak over '+courses[f.key].name+' vervalt doordat het afgesproken dienstverband niet is begonnen. Er is niets geïnd.');
 }
}
function exam(w,b,p){
 p.attempts++;
 (p.exams??=[]).push([...stamp(w),p.leave?w.teams[p.club]?.lesson49?.name||'':'']);
 const traits=modCoreStrategy.traits22(b,b.style),level=skill(b,p.key)/100;
 const workload=p.effort/courses[p.key].lessons;
 // Separate assessment stream: practice and preparation affect the
 // opportunity to learn. A certificate itself never writes a coach rating.
 const r=random(hash([w.seed,b.id,p.key,...p.enrolled,p.attempts,'praktijkproef'].join('/')));
 const experience=(b.jobs||[]).length+(b.record22||[]).length;
 const foundation=.26*level+.21*traits.learning/100+.2*traits.discipline/100+.33*workload;
 const review=.16*(1-Math.exp(-(p.attempts-1)/2));
 const score=foundation+review+(r()-.5)*.48+.07*experience/(experience+4);
 if(score<.48){
  p.state='resit';p.reason='Gezakt. '+(workload<.55?'Door de werkdruk bleef er te weinig oefentijd over.':
   level<.5?'De basiskennis bleek in de praktijkproef onvoldoende.':'Het toepassen van de lesstof lukte nog niet voldoende.')+' Je kunt na een oefenweek kosteloos herkansen.';
 }else{
  p.state='passed';p.end=stamp(w);
  p.quality=range(.46*workload+.24*traits.learning/100+.16*(1-level)+.14*score);
  modWorldCoachRecord.study49.certify(w,b,p.key,p.quality);
  p.reason='Geslaagd. '+courses[p.key].use+' Je ontwikkeling wordt na het seizoen beoordeeld.';
 }
 notify(w,b.id,courses[p.key].name+' · '+p.reason);
}
function attend(w,x,p,others){
 const b=x.b,t=x.t;
 const delay=(message,pause=false)=>{
  if(pause)p.state='paused';else{p.missed++;schedule(w,p,1)}
  p.reason=message;notify(w,b.id,courses[p.key].name+' · '+message);
 };
 if(conflict(w,x,w.day))return delay('Verplaatst. Je wedstrijd gaat voor.');
 if(others.some(q=>q!==p&&q.last?.[0]===w.year&&q.last[1]===w.day))return delay('Verplaatst. Je volgt al een andere les vandaag.');
 const count=courses[p.key].lessons;
 if(p.done===count){
  p.last=stamp(w);
  // A resit occupies the trainer too. The exam itself is included.
  if(p.leave&&t)t.lesson49={year:w.year,day:w.day,id:b.id,...assistant(w,t,true)};
  exam(w,b,p);return;
 }
 const paid=shareFee(p),own=round(unit(p)-paid);
 if(paid){
  const limit=contribution(w,t,paid);
  if(!limit.ok)return delay('Gepauzeerd. '+limit.reason,true);
 }
 if(!privateDebit(w,b,own,'Opleiding · '+courses[p.key].name,p.detached?'':p.club))return delay('Gepauzeerd. Je hebt '+cash(own)+' nodig voor de volgende les.',true);
 clubDebit(t,paid);
 p.selfPaid=round(p.selfPaid+own);p.clubPaid=round(p.clubPaid+paid);
 p.last=stamp(w);p.done++;
 const demand=others.filter(q=>q!==p&&q.state==='active').length;
 const heavy=t||x.national;
 const cover=p.leave&&t?assistant(w,t,true):null;
 p.lessons.push([...p.last,own,paid,cover?.name||'']);
 const load=Number(!!heavy&&!cover);
 p.effort+=1/(1+.38*demand+.31*load+.06*p.missed/Math.max(1,p.done));
 if(cover)t.lesson49={year:w.year,day:w.day,id:b.id,...cover};
 p.reason='Les '+p.done+' van '+count+' gevolgd.'+(cover?' '+cover.name+' verzorgt vandaag de training.':heavy?' Je oefent naast je gewone werk.':'');
 if(p.done===count)exam(w,b,p);
 else schedule(w,p);
}
// A review is an opportunity to consider training, not a prescribed
// enrolment. Its own stream leaves match and transfer randomness intact.
function planAI(w,x,live){
 const {b,t}=x,id=b.id;
 if(!b.craft32||b.caretaker21||t?.insolvent22)return;
 const a=slot(w,id),pending=current(w,id);
 const traits=modCoreStrategy.traits22(b,b.style);
 const rnd=random(hash([w.seed,id,w.year,w.day,'bijscholing'].join('/')));
 if(id!=='me'&&pending.length){
  const next=pending.find(q=>q.state!=='active');
  if(next){
   const will=range((traits.learning+traits.discipline+traits.ambition)/300);
   if(rnd()>will&&rnd()<.3)return action(w,id,next.key,'stop');
   if(next.state==='resit')return action(w,id,next.key,'resit');
   if(funds(w,b)>=unit(next)-shareFee(next))return action(w,id,next.key,'resume');
  }
  return;
 }
 if(id==='me'&&(!t||!x.c||w.owner21?.active===t.id||a?.invitation||pending.length||w.private21?.first34))return;
 const options=available(w,id);
 if(!options.length)return;
 const drive=(traits.ambition+traits.learning+traits.discipline)/300;
 const timeLeft=range((75-(b.age??40))/50);
 const willingness=(.15+.85*drive)*(.35+.65*timeLeft);
 const budget=funds(w,b);
 const candidates=options.map(key=>{
  const room=1-skill(b,key)/100;
  const need=t&&x.c?usefulness(t,b,x.c,key):room;
  const intent=key==='youth'?traits.academy:key==='social'?traits.leadership:key==='market'?traits.thrift:traits.learning;
  const appeal=.35*need+.35*room+.15*intent/100+.15*rnd();
  return {key,appeal,need};
 }).sort((u,v)=>v.appeal-u.appeal);
 const {key,appeal,need}=candidates[0];
 const initiative=t&&x.c&&rnd()<need*t.board20.growth*t.board20.investment;
 if(!initiative&&(id==='me'||rnd()>=willingness*appeal))return;
 const requestShare=t&&x.c?(initiative||budget<cost(key)||traits.thrift>50?100:50):0;
 let q=offer(w,id,key,requestShare,!!(t&&x.c),null,live);
 if(id==='me'){
  if(q.ok&&(q.share||q.leave)){
   record(w,id).invitation={key,club:t.id,year:w.year,day:w.day};
   notify(w,id,'De directie stelt '+courses[key].name+' voor. Bespreek de bijdrage en lesdagen bij Trainer → Opleidingen.');
  }
  return;
 }
 if(requestShare&&q.leave&&q.share<100){
  const selfTime=offer(w,id,key,100,false,null,live);
  if(selfTime.ok&&selfTime.share>q.share){
   const saved=sponsorTotal(selfTime,courses[key].lessons)-sponsorTotal(q,courses[key].lessons);
   const sacrifice=courses[key].lessons*(x.c.pay||0)/(end16(w)+1);
   const priority=(traits.thrift+traits.security)/200;
   if(saved>budget||saved*priority>sacrifice*(1-priority))q=selfTime;
  }
 }
 if(!q.ok||q.bound&&rnd()>traits.loyalty/100)q=offer(w,id,key,0,false,null,live);
 if(!q.ok)return;
 const privateCost=round(cost(key)-sponsorTotal(q,courses[key].lessons));
 const risk=privateCost/(budget+privateCost||1);
 const timeCost=(q.leave ? .12 : (t||x.national) ? .22 : .07)*courses[key].lessons/7;
 if(rnd()<(appeal+willingness)/2-timeCost-risk*(.2+.65*traits.security/100))return enrol(w,q,live);
}
function closeDay(w){
 if(w.education49)for(const t of Object.values(w.teams))if(t.lesson49)delete t.lesson49;
}
function day(w){
 if(w.finished||w.custom||!w.globe20)return;
 const old=w.education49??={people:{}};
 if(old?.last?.[0]===w.year&&old.last[1]===w.day)return;
 const live=hall32.live(w);
 // Only a coach's own study records and actual wages are consulted here.
 // Settle handovers before a lesson can reach a former club's account.
 for(const [id,a] of Object.entries(old?.people||{})){
  const x=context(w,id,live);
  if(id==='me')checkReminders(w,a,x);
  for(const p of a.plans){
   if(x&&p.owed)settle(w,x.b,p);
   if(p.club&&!p.detached&&(x?.t?.id!==p.club||x.t.insolvent22||p.until<w.year)){
    if(x?.t?.id===p.club&&!x.t.insolvent22&&p.until<w.year&&!p.detached){
     const change=p.leave||p.share;
     p.detached=stamp(w);p.leave=false;p.share=0;
     if(change&&open(p)){
      p.reason='De opleidingsafspraak is afgelopen. Je kunt in eigen tijd en voor eigen rekening verder.';
      if(p.state==='active')p.state='paused';notify(w,id,p.reason);
     }
    }else detach(w,w.teams[p.club]||{id:p.club,name:w.defunct22?.[p.club]?.name||'de oude club'},x?.b||{id});
   }
   if(!x&&open(p)){p.state='stopped';p.end=stamp(w);p.reason='Gestopt bij het einde van de trainersloopbaan.'}
  }
  if(a.invitation&&(x?.t?.id!==a.invitation.club||a.invitation.year!==w.year||x?.t?.insolvent22))delete a.invitation;
  if(!x)continue;
  const list=a.plans.filter(open);
  for(const p of list)if(p.state==='active'&&(p.dueYear<w.year||p.dueYear===w.year&&p.due<=w.day))attend(w,x,p,list);
 }
 // Spread decisions over the calendar. Do not select or exclude a club
 // by its division or identity, including in an observer career.
 if(w.day>0)for(const [id] of live)if(hash(id+'/studiekeuze')%28===w.day%28)planAI(w,context(w,id,live),live);
 old.last=stamp(w);
}
