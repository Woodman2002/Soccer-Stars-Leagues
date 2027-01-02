// Use the same signed rights and allocation as recruitment. All calculations
// are transient. A player being considered never reaches the actual roster.
const squadOutlook=(()=>{
 const R=modWorldRecruitment,H=modWorldTraining.health21;
 const {overall}=modCorePlayers;
 const healthy={low:0,estimate:0,high:0};
 function status(w,t,p,day,registration=false){
  if(p.suspended20>day||!registration&&w.nationalCamp?.end>=day&&modWorldInternationalDuty.awayOnDuty(w,p))return null;
  if(!(p.injuredUntil>w.day))return healthy;
  // A new employee has only a scout's estimate. A private medical date
  // is never read for another employer or treated as a certified return.
  if(p.confidence!=null)return {low:1,estimate:p.injuredUntil-w.day,high:Infinity};
  return H.interval14(t,p,w.day);
 }
 // Keep recovery consistent with the medical model. Replace both the
 // private clearance date and recorded duration, even in an old save.
 function recovery(w,t,p,from,to){
  if(!(p.injuredUntil>w.day))return H.recovery(t,p,from,to,w);
  const until=w.day+(p.confidence!=null?p.injuredUntil-w.day:H.interval14(t,p,w.day).estimate);
  const health21=p.health21?.[0]===w.year?p.health21.slice():[w.year,w.day];
  const event=p.med12?.injuries?.[0];
  const start=event?.year===w.year?event.day:w.day;
  health21[4]=Math.max(1,until-start);
  const projected={...p,injuredUntil:until,health21,med12:{clear:until},life20:{inj:H.longHistory49(p,w.day)}};
  return H.recovery(t,projected,from,to,w);
 }
 function at(w,t,day){
  const players=day===w.day?t.roster.filter(p=>modWorldEmergency.registered(t,p)):
   R.roster42(w,t,'window',undefined,false,day).players;
  return available(w,t,day,players);
 }
 function available(w,t,day,players,registration=false){
  const ready=[],possible=[],certain=[];
  for(const p of players){
   const recovery=status(w,t,p,day,registration),gap=day-w.day;
   if(!recovery)continue;
   if(recovery.estimate<=gap)ready.push(p);
   if(recovery.low<=gap)possible.push(p);
   if(recovery.high<=gap)certain.push(p);
  }
  return {day,players,ready,possible,certain};
 }
 const range=x=>x.certain.length===x.possible.length?String(x.ready.length):x.certain.length+'–'+x.possible.length;
 function entry(w,t,plan){
  const day=(plan.year===w.year?0:(epoch16({year:plan.year})-epoch16(w))/86400000)+plan.day;
  const snapshot=available(w,t,day,plan.players,true);
  const known=new Set(snapshot.certain.map(x=>x.id));
  const pending=new Set(snapshot.possible.filter(x=>!known.has(x.id)).map(x=>x.id));
  if(plan.year===w.year)return {...modWorldCareer.entryOutlook49(w,t),pending};
  const missing=['stand','training','medical'].filter(k=>t.absent9?.includes(k)&&!(modWorldFacilities.job(t,k)?.due<=day));
  const low=snapshot.certain.length,high=snapshot.possible.length;
  return {low,high,missing,issues:low<5||missing.length>0,pending};
 }
 function registration(w,t,plan){
  const {low,high}=entry(w,t,plan);
  return low===high?String(low):low+'–'+high;
 }
 function lineup(w,t,snapshot){
  const list=ranks(w,t,snapshot.ready).map(r=>r.p);
  return {five:list.slice(0,5),bench:list.slice(5),missing:Math.max(0,5-list.length),available:list.length};
 }
 function stage(label,s,count=s.available){
  const bench=(name,players)=>players.length?'<small>'+name+' · '+esc(players.map(x=>x.name).join(' · '))+'</small>':'';
  return '<article class="plan42"><b>'+esc(label)+'</b><small>'+esc(String(count))+' inzetbaar · '+s.bench.length+' op de bank'+
   (s.missing?' · '+s.missing+' tekort':'')+'</small><ol>'+s.five.map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ol>'+
   bench('Wisselopties',s.bench.slice(0,2))+bench('Overige bank',s.bench.slice(2))+'</article>';
 }
 function windowStage(w,t){
  const day=R.squad42(w,t,'window').day;
  const snapshot=at(w,t,day);
  return stage('Transferperiode · '+modWorldCareer.dateLabel(w,day),lineup(w,t,snapshot),range(snapshot));
 }
 function summer(w,t){
  const plan=R.registration43(w,t,1);
  // A player with a binding transfer elsewhere cannot be retained
  // implicitly by the scenario "do not renew".
  const secure=new Set(plan.players.map(p=>p.id));
  const mine=t.roster.filter(p=>modWorldEmergency.registered(t,p)&&!p.loan);
  const returns=modWorldLoans.onLoan22(w,t).filter(p=>p.loan.end42!=null&&!p.loan.must28)
   .map(p=>({...p,loan:undefined}));
  const ending=mine.concat(returns).filter(p=>p.contract===1&&!secure.has(p.id)&&!modWorldMarket.agreement14(w,p));
  return {plan,ending};
 }
 function estimate(w,t,p,weekly,role){
  const report=R.report9(w,t,p);
  return {...report,contract:3,week17:weekly,projected14:true,...(role==null?{}:{mood17:{role}})};
 }
 const place=i=>i<0?'Buiten groep':i<5?'Basis':i===5?'Eerste wissel':i===6?'Tweede wissel':'Overige bank';
 const rounded=n=>Math.round(n).toLocaleString('nl-NL');
 const minutes=r=>modUiShared.minuteEstimate49(90*(r?.share||0))+'′';
 const single=(key,text)=>'<div class="plLine"><span>'+esc(key)+'</span><b>'+esc(text)+'</b></div>';
 // One neutral 90-minute match isolates the effect of the change. Use
 // the real ranking with the coach's style and competition for minutes.
 function ranks(w,t,players){
  return R.allocation42(t,players,0,R.plans14(w,t).rotation);
 }
 function delta(w,t,before,after,focus=null,context=''){
  const left=ranks(w,t,before),right=ranks(w,t,after);
  const a=new Map(left.map((x,i)=>[x.p.id,{...x,i}]));
  const b=new Map(right.map((x,i)=>[x.p.id,{...x,i}]));
  const changes=[];
  for(const id of new Set([...b.keys(),...a.keys()])){
   const old=a.get(id),now=b.get(id);
   const from=place(old?.i??-1),to=place(now?.i??-1);
   if(from===to&&minutes(old)===minutes(now))continue;
   const player=(now||old).p;
   const text=from===to?to:from+' → '+to;
   changes.push('<div class="minute42"><span>'+esc(player.name)+'<small>'+esc(text)+'</small></span><b>'+
    minutes(old)+' → '+minutes(now)+'</b></div>');
  }
  const slots=[['Vijfde',4],['Eerste wissel',5],['Tweede wissel',6],['Volgende reserve',7]];
  const level=x=>x?overall(x.p):'–';
  const levels=slots.filter(([,i])=>left[i]||right[i]||i===4).map(([name,i])=>single(name,level(left[i])+' → '+level(right[i]))).join('');
  const summary=focus?focus.name+' · '+(b.has(focus.id)?place(b.get(focus.id).i):'Niet inzetbaar'):'Basis en bank na deze wijziging';
  return '<details data-plan-part="slotPlan" class="slotPlan"><summary>'+esc(summary)+'</summary>'+
    (context?'<p>'+esc(context)+'</p>':'')+
    '<h4>Rating per plaats · nu en in het plan</h4>'+levels+
    '<h4>Andere inzet</h4>'+(changes.join('')||'<p>Geen wijziging in plaats of afgeronde minuten.</p>')+
    (right.length<5?'<p>Er zijn minder dan vijf spelers inzetbaar. De verdeling valt daarom terug naar nul.</p>':'')+
    '<small>De staf vergelijkt twee groepen bij dezelfde fitheid en zonder extra drukte. De volgorde weegt ook speelstijl en profiel mee. De minuten zijn een afgerond gemiddelde per duel van 90 minuten. Wie werkelijk speelt, beslist de trainer.</small></details>';
 }
 function transfer(w,t,p,start,end,weekly,role){
  if(!p||w.custom||t.insolvent22)return '';
  const day=Math.max(w.day,start??w.day);
  const snapshot=at(w,t,day),now=snapshot.ready;
  if(snapshot.players.some(x=>x.id===p.id)||end!=null&&end<=day)return '';
  const target=estimate(w,t,p,weekly,role),medical=status(w,t,target,day);
  const canPlay=medical&&medical.estimate<=day-w.day;
  const info='Bij een overstap op '+modWorldCareer.dateLabel(w,day)+'. De staf verwacht '+now.length+' → '+(now.length+Number(!!canPlay))+
   ' inzetbare spelers op basis van ondertekende afspraken en je scoutingrapport.'+
   (end!=null?' Terug op '+modWorldCareer.dateLabel(w,end)+'.':'')+
   (!canPlay?' De speler is dan naar verwachting niet inzetbaar.':target.injuredUntil>w.day?' De scout verwacht herstel vóór de overstap. De datum is nog onzeker.':'')+
   (snapshot.certain.length!==snapshot.possible.length?' Zonder de aanwinst zijn naar verwachting '+range(snapshot)+' spelers inzetbaar.':'');
  return delta(w,t,now,canPlay?now.concat(target):now,target,info);
 }
 // Compare a proposed role with the other promises on each shared match
 // date. Do not count the old contract in a renewal or assume a future
 // cup run. This warning never prevents the manager from making an offer.
 function roleBudget(path,role=path.role){
  const {available,minutes}=path.official49??path;
  if(!available)return 'Er is nog geen officieel duel waarin hij met een volledig vijftal kan spelen. De staf kan zijn speeltijd nog niet beoordelen.';
  const baseline=90*modWorldDeals.target17[role];
  const claim=path.claim49??baseline,aim=90*path.otherClaims+claim;
  const extra=claim>baseline+1e-8?' Voor zijn speelafspraak heeft hij gemiddeld '+rounded(claim)+' minuten nodig.':'';
  const crowded=path.overbooked?' In '+modUiShared.quantity(path.overbooked,'duel')+' vragen de rollen en afspraken samen meer dan 450 minuten.':'';
  const playing=modUiShared.minuteShare49(Math.min(1,minutes/(90*available))).replace('>','meer dan ').replace('<','minder dan ');
  return 'Volgens de staf kan hij '+(path.next?'volgend':'dit')+' seizoen '+playing+' van zijn inzetbare minuten in officiële duels spelen. '+
   'Zijn rol vraagt gemiddeld '+rounded(baseline)+' minuten per wedstrijd.'+extra+
   ' Van de 450 minuten voor het vijftal zijn er dan gemiddeld '+rounded(aim)+' toegezegd.'+crowded+
   ' Per speler telt de hoogste afspraak. Oefenduels tellen niet mee.';
 }
 function roleAdvice49(path,role=path.role){
  const label=!(path.official49??path).available?'Speeltijd nog onzeker':path.overbooked?'Te veel speeltijd beloofd':
   role===path.role?'Hoeveel kan hij spelen?':'Stafadvies · '+modWorldDeals.roles17[path.role];
  return '<summary>'+esc(label)+'</summary>'+
   (path.overbooked&&path.available?'<b>Stafadvies · '+esc(modWorldDeals.roles17[path.role])+'</b>':'')+
   '<p>'+esc(roleBudget(path,role))+'</p>';
 }
 function loanRoute49(path,goal){
  const {available}=path.official49??path;
  if(!available)return 'Er is nog geen officieel duel met vijf inzetbare spelers te ramen.';
  // The calendar counts starts in all games. With mixed ranks there is
  // no breakdown of starts by match type, so show only the known target.
  const starts=path.firstFive===path.available?available:path.official49&&path.firstFive?null:path.firstFive;
  const place=starts===null?'Oefenduels tellen niet mee voor de speelbelofte.':
   starts?'Bij een vaste rangorde start hij '+starts+' van de '+available+' keer.':
   'Bij een vaste basis begint hij steeds op de bank.';
  if(!Number.isInteger(goal)||goal<=0||goal>100)
   return place+(starts===0?' Hij heeft een wissel, roulatie of uitval nodig om te spelen.':'');
  // The promise is measured against eligible minutes, not all fixtures.
  const needed=Math.ceil(goal*90*available/100);
  const plan=' Voor '+goal+'% speeltijd in '+modUiShared.quantity(available,'duel')+
   ' heeft hij '+rounded(needed)+' hele '+(needed===1?'minuut':'minuten')+' nodig.';
  if(starts===null)return place+plan;
  if(!starts)return place+plan+' Dat lukt alleen als je wisselt, rouleert of iemand uitvalt.';
  const gap=needed-90*starts;
  return place+plan+(gap>0?' Na volledige basisduels blijven er nog '+rounded(gap)+' '+
   (gap===1?'minuut':'minuten')+' over voor invalbeurten of extra basisplaatsen.':'');
 }
 function priorWarnings49(path){
  const rows=path.warnings49;
  if(!rows?.length)return '';
  const message=x=>{
   const personal=x.kind==='minutes';
   const label=personal?'Nog '+modUiShared.minuteLabel49(x.goal)+' beloofd in '+modUiShared.quantity(x.total/90,'duel'):
    (x.kind==='follow'?'Extra huurafspraak ':'Huurdoel ')+x.goal+'% van de inzetbare minuten';
   const share=n=>modUiShared.minuteShare49(n/x.total);
   const unit=personal||share(x.prior)===share(x.after)?n=>modUiShared.minuteEstimate49(n)+'′':
    n=>n/x.total*100<x.goal&&share(n)===x.goal+'%'?'net onder '+x.goal+'%':share(n);
   const a=unit(x.prior),b=unit(x.after);
   if(a===b)return '';
   return '<p class="warning17 priorMinutes49"><b>'+esc(x.name)+'</b> · '+esc(label)+
    '. Je staf verwacht bij deze komst minder speeltijd ('+esc(a)+' → '+esc(b)+').</p>';
  };
  const lines=rows.map(message).filter(Boolean);
  if(lines.length<=1)return lines[0]||'';
  return '<details class="warning17" data-plan-part="priorMinutes49"><summary>Speeltijd in gevaar voor '+
   modUiShared.quantity(lines.length,'speler')+'</summary>'+lines.join('')+'</details>';
 }
 function earlier49(w,t,p,from=w.day,home=false){
  if(from>=164||w.finished||!t.roster.some(x=>x.loan?.pact27||x.mood17?.promise20?.kind==='minutes'))return '';
  return priorWarnings49(R.minutes42(w,t,home?p:R.report9(w,t,p),undefined,'now',undefined,undefined,0,{warnings49:true,from}));
 }
 function forecast(w,t,p,role,when,end,goal,from=w.day){
  const path=R.minutes42(w,t,R.report9(w,t,p),role,when,undefined,end,goal,{warnings49:true,from});
  const prior=priorWarnings49(path);
  if(goal==null)return prior+'<details class="rolePlan49'+(path.overbooked?' warning17':'')+'">'+roleAdvice49(path,role)+'</details>';
  if(!(path.official49??path).available)return '<p class="loanRoute49">'+esc(loanRoute49(path,goal))+'</p>';
  const detail='<p'+(path.overbooked?' class="warning17"':'')+'>'+esc(roleBudget(path,role))+'</p>';
  const heading=path.overbooked?'Let op · te veel minuten beloofd':'Minuten per speler · '+modWorldDeals.roles17[path.role];
  return prior+'<p class="loanRoute49">'+esc(loanRoute49(path,goal))+'</p>'+
   '<details'+(path.overbooked?' class="warning17"':'')+'><summary>'+esc(heading)+'</summary>'+detail+'</details>';
 }
 // Compare just this proposed signature with binding rights. The
 // registration check and payroll use different calendars. A conditional
 // offer only enters this scenario, never the active roster or wage bill.
 function contractDates(w,t,p,terms){
  const F=modWorldFinance,D=modWorldDeals;
  if(!p||w.custom||t.insolvent22||!terms.loan&&!(terms.weekly>0&&terms.weekly<=100000))return null;
  const summer=!!terms.summer42;
  const plan=R.registration43(w,t,summer?1:undefined),offset=plan.year-w.year;
  const next=(epoch16({year:w.year+1})-epoch16(w))/86400000;
  const start=summer?next:Math.max(w.day,terms.start??w.day);
  const deadline=(offset?next:0)+plan.day;
  const years=(terms.years||1)+Number(summer||!terms.renew&&start>=164);
  const valid=terms.loan?offset?terms.must28:!(terms.end42<=deadline):years>offset;
  const existing=entry(w,t,plan),before={low:existing.low,high:existing.high};
  const after={...before};
  const present=plan.players.some(q=>q.id===p.id);
  if(!present&&valid&&start<=deadline){
   const candidate=terms.renew?p:R.report9(w,t,p);
   const injury=status(w,t,candidate,deadline,true);
   if(injury?.low<=deadline-w.day)after.high++;
   if(injury?.high<=deadline-w.day)after.low++;
  }
  const pay=F.shortTerm42(w,t);
  let charge=null;
  if(pay.day!=null){
   const at=D.portion11(w,pay.day);
   const raw=F.signedPayroll43(w,t,pay.day,at,true);
   const extra=F.proposalPay43(w,p,{...terms,start},at,raw);
   charge={day:pay.day,before:pay.players,after:Math.max(0,F.round9(pay.players+extra))};
  }
  return {year:plan.year,deadline,before,after,charge,start,years,missing:existing.missing};
 }
 // D.sign17 only adds a season to new, late arrivals. Renewals replace
 // the old contract immediately. Conditional summer interest and a signed
 // pre-contract both start paying wages with the following season.
 function fixedSchedule(w,terms){
  const {weekly,years=1,fee=0,instalment=0,start=w.day}=terms;
  if(!Number.isInteger(years)||years<1||years>(terms.renew?modWorldDeals.renewalLimit49:4)||!Number.isFinite(weekly)||weekly<0||
     !Number.isFinite(fee)||fee<0||!Number.isFinite(instalment)||instalment<0)return null;
  const summer=!!terms.summer42,loan=!!terms.loan;
  const late=!terms.renew&&!summer&&!loan&&start>=164;
  const total=loan?1:years+Number(late);
  const fraction=summer?0:modWorldDeals.portion11(w,start);
  const annual=weekly*52;
  const rows=Array.from({length:total},(_,i)=>{
   const remaining=i===0&&fraction>0;
   const salary=modWorldFinance.round9(remaining?annual*(1-fraction):annual);
   const year=w.year+i+Number(summer);
   return {year,salary,remaining};
  });
  const wages=modWorldFinance.round9(rows.reduce((n,x)=>n+x.salary,0));
  return {weekly,annual:modWorldFinance.round9(annual),rows,wages,
   fixed:modWorldFinance.round9(wages+fee+instalment),fee,instalment};
 }
 function fixedTerms(w,terms){
  const q=fixedSchedule(w,terms);
  if(!q)return '';
  const row=(label,n)=>'<div><span>'+esc(label)+'</span><b>'+cash(n)+'</b></div>';
  const byYear=q.rows.map(x=>row('Loon S'+x.year+(x.remaining?' · resterend':''),x.salary)).join('');
  const options=terms.options20||{};
  const bonus=[['appearance','Per duel vanaf 20 min'],['goal28','Per doelpunt'],['promotion','Bij promotie aan speler'],
   ['extra','Bij promotie aan verkoper'],['title28','Bij divisietitel'],['europe28','Bij Europees ticket']]
   .map(([k,label])=>options[k]?row(label,options[k]):'').join('');
  const date=terms.summer42?'begin S'+(w.year+1):modWorldCareer.dateLabel(w,terms.start??w.day);
  const note=terms.renew?'Het nieuwe loon vervangt het vorige vanaf die datum.':
   !terms.summer42&&!terms.loan&&(terms.start??w.day)>=164?'Het resterende deel van dit seizoen komt boven op de looptijd.':'';
  return '<details data-plan-part="contractTotal" class="contractTotal"><summary>Vaste kosten bij gelijk loon <b>'+cash(q.fixed)+'</b></summary>'+
   '<small>Vanaf '+esc(date)+'. '+note+'</small>'+row('Per week',q.weekly)+row('Per volledig loonjaar',q.annual)+
   byYear+row('Loon hele looptijd',q.wages)+
   row(terms.loan?'Huursom':terms.renew?'Tekengeld':'Tekengeld en transfersom bij overstap',q.fee)+
   (q.instalment?row('Latere termijn',q.instalment):'')+
   (bonus||options.extend||options.adjust?'<small>Alleen onder voorwaarden, buiten het totaal</small>'+bonus+
    (options.extend?row('Extra loonjaar bij cluboptie',q.annual):'')+
    (options.adjust?'<small>Het weekloon stijgt 12% bij promotie en daalt 12% bij degradatie.</small>':''):'')+
   '</details>';
 }
 function timetable(w,t,p,terms){
  const x=contractDates(w,t,p,terms);
  if(!x)return '';
  const count=v=>v.low===v.high?v.low:v.low+'–'+v.high;
  const date=d=>modWorldCareer.dateLabel(w,d);
  const start=terms.summer42?'Begin seizoen '+(w.year+1):date(x.start);
  const end=terms.loan?terms.must28?' · overname volgens afspraak':terms.end42!=null?' · terug '+date(terms.end42):' · tot de zomer':
   ' t/m '+contract16(w,x.years);
  const q=x.charge;
  const row=(title,n)=>'<div class="bidLine42"><span>'+title+'</span><b>'+cash(n)+'</b></div>';
  const changed=q&&q.before!==q.after;
  return '<details data-plan-part="dealOutlook" class="dealOutlook'+(x.missing.length?' warning17':'')+'"><summary>'+
   '<span>'+(x.missing.length?'Voorzieningen ontbreken':'Looptijd en inschrijving')+'<small>'+esc(start+end)+'</small></span></summary>'+
   (q?'<h4>Spelersloon op '+date(q.day)+'</h4>'+
    (changed?row('Nu afgesproken',q.before)+row('Met dit contract',q.after):row('Ongewijzigd',q.after)):'')+
   '<h4>Inschrijving S'+x.year+' · '+date(x.deadline)+'</h4><small>Volgens de staf inzetbaar · '+count(x.before)+' → '+count(x.after)+'</small>'+
   (x.missing.length?'<small>Er ontbreken nog vereiste voorzieningen.</small>':'')+
   '<small>'+(terms.loan?'De huurvoorwaarden bepalen of eerder stoppen kan.':'Eerder vertrekken kan alleen met instemming van de speler.')+'</small></details>';
 }
 function roles(w,t){
  const fit=at(w,t,w.day).ready;
  let ask=0,extra=0;
  const pending=[];
  for(const p of fit){
   const x=p.mood17?.promise20;
   const pact=p.loan?.year===w.year&&p.loan.pact27;
   // A previous loan may extend beyond the next signing. Always spread
   // its remaining minutes across that player's own official calendar.
   const path=pact?.goal||pact?.pledge?R.minutes42(w,t,p,undefined,'now'):null;
   const games=path?(path.official49??path).available:0;
   const {role,loan,demand}=R.claim49(w,t,p,games);
   ask+=role;
   extra+=demand-role;
   if(x?.kind==='start'&&x.left>0&&x.total<x.goal){
    pending.push(single(p.name,'Basisplaats binnen '+modUiShared.quantity(x.left,'duel')));
   }
   if(x?.kind==='minutes'&&x.left>0){
    const left=Math.max(0,x.goal-(x.total||0));
    pending.push(single(p.name,rounded(left)+'′ in '+modUiShared.quantity(x.left,'duel')+(left>x.left*90?' · meer dan 90′ per duel':'')));
   }
   if(loan>0)pending.push(single(p.name,'Huur · nog '+rounded(loan)+'′ per duel'+(loan>90?' · meer dan 90′ per duel':'')));
  }
  const over=ask+extra-450;
  const summary=fit.length<5?'Geen volledig vijftal':over>0?'Meer speeltijd gevraagd dan beschikbaar':'Verdeling van de speeltijd';
  return '<details data-plan-part="slotPlan" class="slotPlan"><summary>'+summary+'</summary>'+
   single('Contractdoelen van de inzetbare groep',rounded(ask)+'′ per duel')+
   (pending.length?pending.join('')+single('Extra bij gelijkmatige spreiding',rounded(extra)+'′ per duel'):'')+
   '<p>'+(fit.length<5?'Zonder vijf spelers kan de ploeg niet starten.':
    over>0?'Bij deze bezetting vragen de doelen samen ongeveer '+modUiShared.quantity(Math.round(over),'minuut','minuten')+' meer dan er in één duel beschikbaar is.':
    'De doelen passen opgeteld binnen 450 minuten. Per speler kan het krap zijn.')+'</p>'+
   '<small>Contractdoelen zijn richtwaarden bij beschikbaarheid. Per speler telt de hoogste van zijn rol, huurafspraken en beloofde minuten. Een beloofde basisplaats legt geen minimumaantal minuten vast. Per wedstrijd zijn twee wissels toegestaan. De aanvoerdersband geeft geen recht op minuten.</small></details>';
 }
 return {status,recovery,at,range,entry,registration,lineup,stage,windowStage,summer,estimate,delta,transfer,roles,roleBudget,roleAdvice49,earlier49,forecast,loanRoute49,contractDates,timetable,fixedSchedule,fixedTerms};
})();
