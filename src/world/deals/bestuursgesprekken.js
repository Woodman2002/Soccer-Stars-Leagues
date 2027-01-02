// Sporting ambition determines how much *existing* free cash a board
// will risk on recurring contracts. No assumed revenue for winning back
// a place. A mandate may change spending authority but never move cash.
function careerSupport21(w,t){
 const human=t.boss20?.id==='me'||w.private21?.contract?.club===t.id&&!w.unemployed20;
 const a=human?w.private21:t.council24?.manager===t.boss20?.id?t.council24:null,c=human?a?.contract:t.boss20?.deal21,b=t.board20||{};
 const risk=t.fiscal42?.year===w.year?t.fiscal42.risk:b.risk??.5,finance=b.finance??.5,ambition=b.ambition??.5;
 const horizon=b.immediate??.5;
 const ordinary=.12+.52*risk+.12*ambition-.10*finance*(1-risk);
 const returnBid=t.change20===-1?(1-ordinary)*risk*ambition*horizon:0;
 const manager=!!c&&(!human||!w.unemployed20)&&c.club===t.id;
 const authority=manager?(c.freedom??1)-1+(a?.extra?.mandate?.year===w.year&&a.extra.mandate.club===t.id?1:0):0;
 const extra=key=>manager&&a?.extra?.[key]?.year===w.year&&a.extra[key].club===t.id?a.extra[key].value:0;
 const share=bound20(ordinary+returnBid+.072*authority+extra('reserve')+extra('wages')-.1*extra('solvency'));
 const scout=t.scoutStaff49?.year===w.year?1:extra('assistant');
 return {room:share,buffer:extra('reserve'),wages:extra('wages'),scout,risk,returnBid};
}
const brief24={
 results:'Hoe beoordelen jullie de resultaten en de vorm van de ploeg?',
 expectations:'Wat verwachten jullie dit seizoen en op langere termijn?',
 squadPlan:'Welke keuzes in de selectie vragen nu aandacht?',
 cooperation:'Hoe staat het met het vertrouwen en onze samenwerking?',
 futurePlan:'Hoe zien jullie mijn toekomst bij deze club?'
};
// A five-appearance mandate in the coach's contract and a later
// request share one ledger. Never overwrite its original target or term.
function youthPledge49(w,record){
 const old=record||w.private21?.promises.find(p=>p.club===w.club&&p.key==='project'&&!p.result);
 const {year,until,value}=old||{year:w.year,until:w.year+1,value:6};
 if(old&&![year,until,value].every(Number.isInteger))return {terms:old.terms||'Jeugdafspraak',existing:true};
 const term='seizoen '+year+(until===year?'':(until===year+1?' en ':' tot en met ')+until);
 const count=value===5?'vijf':value===6?'zes':value===1?'één':value;
 const terms='Geef spelers van 22 jaar of jonger in '+term+' samen minstens '+count+' officiële speelbeurt'+(value===1?'':'en');
 return {terms,existing:!!old,value,years:until-year+1};
}
function briefReply24(w,t,a,key,r,f){
 const b=t.board20,goal=r.goals[0],open=a.promises.filter(x=>x.club===t.id&&!x.result);
 const unhappy=t.roster.filter(p=>p.mood17?.state>=2);
 const due=t.roster.filter(p=>p.contract===1&&!p.loan);
 const long=r.goals.find(x=>x.until>w.year);
 const place=r.played?'Na '+r.played+(r.played===1?' competitieduel':' competitieduels')+' staan we op plek '+r.rank+'. ':'De competitie is nog niet begonnen. ';
 const pressure=modWorldFinance.strain44(w,t)>0;
 const judgement=pressure?'De kas vraagt nu voorrang.':r.trust<43?'We willen eerst sportief herstel zien.':r.trust>=65?'Je hebt onze steun.':'We houden vast aan de afspraken.';
 switch(key){
  case 'results':return place+(r.played?(r.form<0?'De recente resultaten blijven achter. ':r.form>0?'De laatste resultaten helpen ons. ':'De laatste resultaten passen bij de verwachtingen. '):'')+'Hoofddoel · '+goal.label+'.';
  case 'expectations':return goal.label+'. '+(long?'Verder kijken we naar seizoen '+long.until+' · '+long.label+'.':'Onze koers · '+vision20(b)+'.')+(pressure?' Bewaak ook de begroting.':'');
  case 'squadPlan':return unhappy.length?unhappy[0].name+' is ontevreden. Bespreek de rol en de speeltijd voordat de onrust toeneemt.':due.length?(due.length===1?'Het contract van '+due[0].name+' loopt af. Bespreek zijn toekomst.':due.length+' aflopende contracten. Bespreek de toekomst van '+due[0].name+'.'):t.roster.length<8?'De bank is krap bij uitval. Kijk naar betaalbare versterkingen.':b.youth>b.immediate?'Geef jonge spelers kansen als ze er klaar voor zijn.':'Bewaak de balans tussen de basis en de bank.';
  case 'cooperation':return 'Vertrouwen · '+r.trust+'/100. '+judgement+(open.length?' Onze afspraak geldt nog. '+(open[0].key==='project'?youthPledge49(w,open[0]).terms:open[0].terms)+'.':r.agreements<0?' Eerdere afspraken wegen nog mee.':'');
  case 'futurePlan':return a.next?'Je volgende contract is al ondertekend.':a.resign?'We houden rekening met je vertrek.':a.contract?'Je contract loopt tot en met seizoen '+a.contract.until+'. '+judgement+(a.contract.until===w.year?' Bespreek de voorwaarden bij je contract.':''):'Er staat geen lopend contract geregistreerd.';
 }
}
// AI directors and managers use the same evaluator, limits, deadlines and
// financial forecasts. Keep their mandates separate from the human ledger.
function boardScope24(w,t){
 const id=t.boss20.id;
 let a=t.council24;
 if(!a||a.manager!==id)a=t.council24={manager:id,trust:{},talks:[],promises:[],extra:{}};
 // The manager's live contract belongs to the employer. The local
 // conversation reads it, while the board keeps only its own records.
 // A JSON backup cannot preserve shared object identity.
 const private21={...a,contract:t.boss20.deal21};
 return {...w,club:t.id,unemployed20:null,private21,target:t.assignment?.place??4,history:w.history.filter(x=>x.club===t.id)};
}
function councilDay24(w,t){
 // Discard the unused second copy left by earlier careers. Leave the
 // employer's contract, pay history, trust and agreements untouched.
 if(t.council24?.contract)delete t.council24.contract;
 if(!t.boss20?.deal21||t.boss20.id==='me'||t.insolvent22||t.pending22||t.id===w.owner21?.active||!t.board20||!t.roster.length)return;
 const prev=t.council24,delayed=prev?.manager===t.boss20.id&&prev.talks.find(x=>x.year===w.year&&x.due===w.day&&!x.closed);
 if(!delayed&&w.day!==12&&w.day!==84&&w.day!==164)return;
 let key;
 if(!delayed){
  const concern=t.roster.find(p=>p.mood17?.state>=2);
  const thin=t.roster.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day)).length<7;
  const exits=t.roster.filter(p=>p.contract===1&&!p.loan);
  if(modWorldFinance.strain44(w,t)>0)key='solvency';
  else if(w.day===84){
   if(t.support20<40&&t.roster.filter(p=>p.injuredUntil>w.day+8).length>=2)key='goal';
   else if(concern)key='squadPlan';
   else if(t.support20<40)key='results';
  }else if(thin)key='reserve';
  else if(exits.length&&exits.some(p=>overall(p)>=modCorePlayers.quality(t)))key='wages';
  else if(t.board20.youth>t.board20.immediate&&t.roster.some(p=>p.age<=21)&&w.day===12)key='project';
  if(!key||prev?.manager===t.boss20.id&&prev.talks.some(x=>x.year===w.year&&x.key===key))return;
 }
 const local=boardScope24(w,t),a=local.private21;
 if(delayed){key=delayed.key;delayed.closed=true}
 const row=askChair21(local,key,'',false,!!delayed);
 if(row.answer==='Tegenvoorstel'&&modWorldFinance.budgetForecast(w,t).closing>=0&&!modWorldFinance.strain44(w,t))askChair21(local,key,'',true);
 if(key==='squadPlan'){
  const p=t.roster.find(p=>p.mood17?.state>=2);
  if(p&&!p.rel21?.ask&&!p.mood17.promise20)relations21.request(w,t,p,'minutes');
 }
 a.talks.length=Math.min(10,a.talks.length);
}
const cashPledge45='Bij ‘Kas bewaken’ moet na de jaarafrekening minstens € 0 overblijven. We trekken het loon af dat de club al had moeten betalen aan spelers en trainers.';
const treasury45=p=>p.key==='solvency'||p.key==='reserve'||p.key==='wages';
// The decision to appoint or release a coach precedes the final cash
// settlement. Keep that meeting separate from the promise made to the
// outgoing board. These callbacks only live inside newSeason.
function councilScore45(w,t,a,user,points,weight,pending,closing){
 const id=t.id,manager=t.boss20.id,chair=t.board20.name,year=w.year;
 const base=(a.trust[id]||0)*.62;
 let done=false;
 function finish(){
  if(done)return;
  done=true;
  for(const p of pending){
   // Liquidation may already have retired the manager's contract and
   // promises. Never reward a funding injection into its successor.
   if(p.result)continue;
   if(t.insolvent22||t.withdrawn22===year||t.licence?.action==='bankrupt'&&t.licence.year===year+1){
    p.result='Vervallen bij faillissement';continue;
   }
   const b=t.ledger;
   if(b?.year!==year||!Number.isFinite(b.closing))throw Error('Ontbrekende jaarafrekening bij kasafspraak');
   // The book already includes all cash payments. Count only the
   // unpaid, matured remainder, not pending settlement proposals.
   const due=modWorldCoachFinance.arrears45(w,t);
   const cash=modWorldFinance.round9(b.closing),net=modWorldFinance.round9(cash-due),ok=net>=p.value;
   p.result=ok?'Nagekomen':'Gemist';points+=ok?2:-3;
   p.closing45={cash,due,net};
   if(user){
    const money=modWorldMarket.cash;
    modWorldMarket.note(w,t.name+' · Kasafspraak '+(ok?'nagekomen':'gemist')+'. Eindsaldo '+money(cash)+
     (due?', openstaand loon '+money(due)+', over '+money(net):'')+'.');
   }
  }
  if(user&&points)hall32.link(w,manager,'b',id+'|'+chair,Math.sign(points)*3,points>0?'Bestuursafspraken nagekomen':'Bestuursafspraken gemist',false,points);
  a.trust[id]=bound20(Math.round(user?base+points+weight:base+(points+weight)),-12,10);
 }
 if(pending.length)closing.push(finish);else finish();
}
function closeCouncil24(w,t,closing=[]){
 const a=t.council24;
 if(!a)return;
 if(a.manager!==t.boss20?.id){
  for(const p of a.promises||[])if(!p.result&&treasury45(p))p.result='Einde dienstverband';
  return;
 }
 if(t.boss20.id==='me'||!t.board20||t.insolvent22)return;
 const active=a.promises.filter(p=>!p.result),pending=[];
 let points=0,weight=0;
 if(t.pending22||!t.roster.length){
  // A missing fixture list supplies no sporting score, but this club
  // still closes its books and owes its current staff their pay.
  for(const p of active)if(treasury45(p)&&p.until<=w.year)pending.push(p);
  if(!pending.length)return;
 }else if(active.length){
  const r=modWorldBoard.boardReport(boardScope24(w,t));
  for(const p of active){
   if(p.until>w.year){if(p.key==='project')p.carried=(p.carried||0)+r.plan.count;continue}
   if(treasury45(p)){pending.push(p);continue}
   const ok=p.key==='project'?r.plan.count+(p.carried||0)>=p.value:r.goals[0].met;
   p.result=ok?'Nagekomen':'Gemist';points+=ok?2:-3;
  }
  weight=(r.trust-50)*.07;
 }
 councilScore45(w,t,a,false,points,weight,pending,closing);
 a.extra={};a.promises=a.promises.filter(p=>!p.result||p.until===w.year);
}
const topics21={results:"Resultaten",expectations:"Seizoensdoelen",squadPlan:"Selectiebeleid",cooperation:"Samenwerking",futurePlan:"Mijn toekomst",reserve:'Transferbudget',wages:'Salarisruimte',assistant:'Scoutingassistent',training:'Trainingsveld',scouting:'Scoutingcentrum',academy:'Jeugdopleiding',medical:'Medische post',stand:'Stadion',commerce:'Commerciële ruimte',retain:'Sleutelspeler houden',solvency:'Financieel herstel',goal:'Doel bijstellen',project:'Jeugdproject',mandate:'Meer zeggenschap',policy:'Beleid ter discussie'};
function roomMsg21(w,key,text,answer,more={}){
 const a=private21(w),t=w.teams[w.club],row={year:w.year,day:w.day,aug16:!!w.aug16,club:w.club,chair:t.board20.name,chairDay49:t.board20.day,chairYear49:t.board20.year,key,text,answer,...more};
 if(t.boss20?.id&&['Akkoord','Tegenvoorstel'].includes(answer))hall32.link(w,t.boss20.id,'b',t.id+'|'+t.board20.name,answer==='Akkoord'?3:1,topics21[key]||text,false,answer==='Akkoord'?2:1);
 a.talks.unshift(row);
 if(a.talks.length>180)a.talks.length=180;
 return row
}
function promise21(w,key,terms,value,years=1){
 const a=private21(w);
 if(a.promises.some(x=>x.key===key&&x.club===w.club&&!x.result))return;
 a.promises.unshift({year:w.year,until:w.year+years-1,club:w.club,key,terms,value});
}
function mandate21(w,source){
 const a=private21(w),c=a.contract;
 if(!c||c.club!==w.club||w.unemployed20||!source)return;
 const t=w.teams[w.club],r=modWorldBoard.boardReport(w);
 if(c.policy==='kas bewaken')promise21(w,'solvency','Houd bij de jaarafrekening minstens € 0 over na aftrek van opeisbaar, onbetaald loon',0);
 if(c.plan==='jeugd'&&t.roster.some(p=>p.age<=21))promise21(w,'project',youthPledge49(w,{year:w.year,until:w.year,value:5}).terms,5);
 const rank=c.target==='stap hoger'&&modWorldBoard.higherRank45(w,t);
 if(rank)promise21(w,'goal',rank===1?'Word kampioen':'Eindig bij de beste '+rank,rank);
 if(c.plan==='gerichte aankoop'&&modWorldLoans.availablePlaces(w,t)>0&&t.cash>0)promise21(w,'new','Trek een versterking aan',t.roster.map(x=>x.id));
 if(c.horizon==='direct resultaat')promise21(w,'target','Haal het primaire bestuursdoel',1);
 if(c.policy==='investeren'&&t.cash>0&&modWorldFinance.budgetForecast(w,t).closing>0){
  a.extra??={};a.extra.reserve={year:w.year,club:t.id,value:.065}
 }
}
function settlementCareer21(w,reason,destination,closing=[]){
 const a=syncCareer21(w),old=w.teams[w.club],c=a.contract;
 if(a.settled===w.year)return;
 a.settled=w.year;
 payroll21(w);
 const claims=[];
 for(const t of Object.values(w.teams)){
  const user=t===old&&!w.unemployed20,o=user?c:t.boss20?.deal21;
  if(!o||o.club!==t.id||o.start>w.year||o.until<w.year)continue;
  const order=w.pyramid[t.country][t.division],place=order.indexOf(t.id)+1;
  if(!place||t.pending22||t.insolvent22||o.released)continue;
  // A legacy career already on its closing screen may have no recorded
  // mandate. Retain its old calculation only for this one settlement.
  const target=modWorldBoard.earnedGoal45(w,t,place)??(user?modWorldBoard.boardReport(w).goals[0]:
   {type:'rank',met:place<=order.slice().sort((x,y)=>modCorePlayers.quality(w.teams[y])-modCorePlayers.quality(w.teams[x])).indexOf(t.id)+1});
  claims.push({club:t.id,c:o,boss:t.boss20,user,target});
 }
 if(c){
  const report=modWorldBoard.boardReport(w),club=w.club,until=c.until,option=modWorldJobs.option49(w,report);
  if(destination&&destination!==club||reason||w.quit20)modWorldEducation.detach(w,old,old.boss20,!reason&&!!(destination||w.quit20));
  const pending=[];
  let points=0;
  for(const p of a.promises){
   if(p.result||p.club!==club)continue;
   if(p.until>w.year&&!destination&&!w.quit20&&!reason&&(until>w.year||a.next?.club===club||option)){
    if(p.key==='project')p.carried=(p.carried||0)+report.plan.count;
    continue
   }
   if(treasury45(p)&&p.until<=w.year){pending.push(p);continue}
   const met=p.key==='project'?report.plan.count+(p.carried||0)>=p.value:p.key==='retain'?old.roster.some(x=>x.id===p.value&&x.contract>1):
    p.key==='goal'?report.rank<=p.value:p.key==='new'?old.roster.some(x=>!p.value.includes(x.id)):report.goals[0].met;
   const early=p.until>w.year;p.result=early?'Overgedragen':met?'Nagekomen':'Gemist';
   points+=early?0:met?2:-3
  }
  councilScore45(w,old,a,true,points,(report.trust-50)*.07,pending,closing);
  if(reason&&a.next?.club===club){
   modWorldCoachFinance.exit(w,old,a.next);
   a.contracts.unshift({...a.next,ended:w.year,reason:'Ontslag vóór verlenging'});
   delete a.next;
  }else if(reason&&until>w.year)modWorldCoachFinance.exit(w,old,c);
  if(destination&&destination!==club&&until>w.year&&!reason&&c.buy){
   post20(w.teams[destination],'coach21',-c.buy);post20(old,'coach21',c.buy)
  }
  if(!destination&&!w.quit20&&!reason&&!a.next&&until<=w.year){
   if(option){
    c.until++;c.extend=false;c.years++;a.contracts.unshift({...c,reason:'Verlengingsoptie'})
   }else w.quit20=true
  }
  if(destination||w.quit20||reason){
   const tenure=w.year-old.boss20.year+1;
   const status=reason?'Ontslag':destination?'Overstap':until<=w.year?'Einde contract':'Vertrek';
   const farewell=tenure>=6&&(old.boss20.cups||0)>1?'Een clubicoon neemt afscheid.':report.trust<38?'Het vertrouwen was weg.':tenure<=1?'Het blijft bij één seizoen.':'De club bedankt je voor de samenwerking.';
   roomMsg21(w,'departure',farewell,status);
   news20(w,'Trainers',old.name+' · '+status+'. '+farewell,club);
   a.contracts.unshift({...c,ended:w.year,reason:status})
  }
 }
 if(destination&&(w.unemployed20||w.teams[destination]!==old)){
  managerExit21(w,w.teams[destination],true);
  if(a.next?.club!==destination)a.next=draftCoach21(w,w.teams[destination],w.year+1,applicant10(w))
 }
 a.extra={};delete a.invite;
 return claims;
}
function startCareer21(w){
 // Do not infer a debt from a past appointment fee. Older careers
 // already paid those charges before the closing ledger was sealed.
 for(const club of Object.values(w.teams)){
  const c=club.boss20?.deal21;
  if(c?.arrival49&&c.start===w.year&&!club.insolvent22&&
     modWorldCoachFinance.start(w,club,c))delete c.arrival49;
 }
 const a=private21(w),t=w.teams[w.club],signed=a.next;
 if(signed&&signed.club===w.club&&signed.start===w.year&&!w.unemployed20){
  a.contract={...signed};a.contracts.unshift({...signed,reason:'Ondertekend'});
  modWorldCoachFinance.start(w,t,a.contract);
  if(signed.style!=='flexibel')t.style=signed.style==='controle'?.29:.74;
  modWorldMarket.note(w,'Trainer · je contract bij '+t.name+' loopt tot en met seizoen '+signed.until+'.');
 }
 delete a.next;delete a.resign;syncCareer21(w);
 if(a.contract?.start===w.year)mandate21(w,true);
}
// Judge the use of a facility independently of how the manager presents it.
// A long payback can still suit a patient board. No projected profit is
// assumed for training, rehabilitation or youth development.
function projectReview37(w,t,p,argument){
 const G=modWorldFacilities,b=t.board20,k=p.kind,health=G.state(t,k);
 const q=G.estimate(w,t,p),cost=p.cost+q.lost;
 const young=t.roster.filter(x=>x.age<=22).length;
 const hurt=t.roster.filter(x=>x.injuredUntil>w.day).length;
 const repairs=!p.add&&p.type!=='upgrade',commercial=q.income!=null&&!repairs;
 const term=G.horizon37(t,p);
 const cover=commercial?q.net*term/Math.max(1,cost):0;
 const need=health<82&&p.goal>health&&!p.add;
 const room=cost+2*Math.max(0,q.annual);
 const money=modWorldMarket.cash;
 const number=x=>Math.round(x).toLocaleString('nl-NL');
 let score=0,reason='';
 if(commercial){
  const crowd=G.attendance(t);
  const reach=q.extraFans>=1?number(q.extraFans)+' extra bezoekers per duel':'nauwelijks extra publiek';
  const base=q.sample?'Bij het huidige bezoek':'Volgens onze eerste marktschatting';
  const margin=q.net<0?'komen we jaarlijks '+money(-q.net)+' tekort':q.net>0?'houden we jaarlijks '+money(q.net)+' over':'spelen we quitte';
  reason=p.add?base+' verwachten we '+reach+' voor '+number(p.add)+' nieuwe plaatsen.':
   base+' '+margin+' op deze investering.';
  // A speculative expansion ties up capital and incurs expenses even if
  // the building itself is affordable. A full house alone proves no margin.
  score=bound20((cover-1)*(7+5*b.finance-3*b.risk),-15,10);
  if(p.add){
   const reliance=q.sample?q.constrained/q.sample:0;
   score-=(1-b.risk)*(5*bound20(1-q.extraFans/p.add,0,1)+3*(1-reliance));
   if(q.sample&&!q.constrained&&!q.extraFans)
    reason='Gemiddeld is '+number(crowd.fill*100)+'% bezet. Met alle '+number(G.seats(t))+' plaatsen beschikbaar verwachten we geen tekort.';
  }
  if(k==='stand'&&!p.add){
   const voice=G.comfortReview(t);
   const request=Math.min(1,voice.pressure);
   score+=request*(3+5*b.tradition);
   if(argument==='fans'){
    score+=request*6;
    reason=(request?'Supporters vragen om meer comfort. ':voice.known?'Het huidige comfort voldoet voor onze fans. ':'We hebben nog te weinig thuisduels om de vraag te beoordelen. ')+reason;
   }
  }
  if(argument==='return')score+=bound20((cover-.6)*6,-4,6);
  if(argument==='squad')score+=b.ambition*4-2;
 }else{
  if(argument==='youth')score=bound20(young*2+b.youth*7-4,-4,12);
  if(argument==='squad')score=b.ambition*7+Math.min(6,hurt*2)-2;
  const school=t.intake14?.year===w.year?t.intake14.players?.length||0:0;
  if(k==='academy'&&school)reason=school===1?'We begeleiden nu één speler in de opleiding.':'We begeleiden nu '+school+' spelers in de opleiding.';
  else if(k==='medical'&&hurt)reason=hurt===1?'Eén speler is nu geblesseerd.':'Er zijn nu '+hurt+' geblesseerden in de selectie.';
  else if(k==='scouting'&&argument!=='youth'){
   const due=t.roster.filter(x=>x.contract===1&&!x.loan).length;
   reason=due?'Met '+(due===1?'één aflopend contract':due+' aflopende contracten')+' willen we vervangers op tijd in beeld hebben.':'We hebben nu geen aflopende spelerscontracten.';
  }else if(argument==='youth'||k==='academy'||k==='training')reason=young===1?'Eén selectiespeler is 22 jaar of jonger.':young?'De selectie telt '+young+' spelers van 22 jaar of jonger.':'Alle selectiespelers zijn ouder dan 22.';
  else reason='Ons medisch centrum staat op niveau '+p.level+'. Ook preventie telt voor ons mee.';
 }
 if(repairs||argument==='state'&&need){
  reason='De technische staat is '+number(health)+'%. '+(need?'We kunnen die naar circa '+number(p.goal)+'% brengen.':'De voorziening werkt nog op volle sterkte.');
  if(argument==='state')score+=bound20((78-health)*.48,-7,14);
  if(repairs&&!need)score-=bound20((health-82)*1.1,0,16)*(1-b.risk*.5);
 }
 return {score,reason,room,cover,commercial};
}
// Persist only the explanation of a decision, not a second balance sheet.
// Bands describe terms of the actual decision after the chair has spoken.
function considerations49(pressure,focus,trust,credit,finance,review,solvency){
 const terms=[
  [(focus-.5)*27,'koers'],
  [(trust-50)*.63+credit,'trainer'],
  [pressure*9-(finance-.5)*4+solvency,'ruimte']
 ];
 if(review)terms.push([review.score,'project']);
 return terms.filter(x=>Number.isFinite(x[0])).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))
  .map(([value,label])=>[Math.abs(value)<1?0:Math.sign(value),label]);
}
function askChair21(w,key,player='',accept=false,scheduled=false,request37=null){
 const a=private21(w),t=w.teams[w.club],b=t.board20;
 if(w.custom||w.unemployed20||w.finished||!Object.hasOwn(topics21,key)||w.owner21?.active===w.club)return {error:'Geen gesprek mogelijk.'};
 const prior=a.talks.find(r=>r.key===key&&r.year===w.year&&r.club===w.club);
 const injuries=key==='goal'?t.roster.filter(p=>p.injuredUntil>w.day+8).length:0;
 const newAbsences=injuries>=2&&injuries>(prior?.injuries??0)&&prior?.answer==='Afgewezen';
 const sameChair=prior&&prior.chair===b.name&&(prior.chairYear49==null||
  prior.chairYear49===b.year&&prior.chairDay49===b.day);
 const repeat=!newAbsences&&sameChair&&prior.player===player&&w.day-prior.day<10;
 const r=modWorldBoard.boardReport(w),f=modWorldFinance.budgetForecast(w,t),q=modCorePlayers.quality(t),income=f.income;
 const playerObj=t.roster.find(p=>p.id===player&&!p.loan);
 if(accept&&(!prior||prior.answer!=='Tegenvoorstel'))return {error:'Dit voorstel geldt niet meer.'};
 if(prior?.due!=null&&!prior.closed&&!scheduled)return {error:'Het bestuur bespreekt dit op '+modWorldCareer.dateLabel(w,prior.due)+'.'};
 if(accept&&(!sameChair||prior.player!==player))return {error:'Laat de huidige voorzitter het voorstel opnieuw beoordelen.'};
 if(!scheduled&&!accept&&repeat&&(Object.hasOwn(brief24,key)||Math.abs(t.cash-prior.cash)<Math.max(1,income*.1)))return {error:'We hebben dit op '+modWorldCareer.dateLabel(w,prior.day)+' al besproken. Probeer het later opnieuw.'};
 let decision;
 const record=(answer,text,fields={})=>roomMsg21(w,key,text,answer,{player,cash:t.cash,...(decision?{considerations49:decision}:{}),...(key==='goal'?{injuries}:{}),...fields});
 if(Object.hasOwn(brief24,key)){
  const issue=key==='squadPlan'&&(t.roster.find(p=>p.mood17?.state>=2)||t.roster.find(p=>p.contract===1&&!p.loan));
  return record('Besproken',briefReply24(w,t,a,key,r,f),issue?{subject49:issue.id}:{});
 }
 const outcome=msg=>record('Afgewezen',msg);
 const youth=key==='project'?youthPledge49(w):null;
 const extra=a.extra??={};
 if(extra[key]?.year===w.year&&extra[key]?.club===t.id)return outcome(youth?.existing?'We hebben al een jeugdafspraak. '+youth.terms+'.':Object.hasOwn(modWorldFacilities.buildings,key)?'We hebben dit seizoen al een investering voor deze afdeling goedgekeurd.':'De afgesproken ruimte is al beschikbaar.');
 const project=accept?prior.alternative37:scheduled?prior?.request37:request37;
 const kind=project?.type||'upgrade',argument=project?.argument;
 let review;
 const ask=modWorldFacilities.buildingProposal(w,t,key,kind),cost=ask?.cost||(key==='assistant'?Math.max(1,Math.round(income*.009)):0);
 const money=modWorldMarket.cash;
 if(Object.hasOwn(modWorldFacilities.buildings,key)){
  const G=modWorldFacilities;
  if(!ask||ask.reason||accept&&!project)return outcome(ask?.reason||'Dit ontwerp is vervallen.');
  if((scheduled||accept)&&project?.cost!=null&&(project.cost!==cost||
    project.target!=null&&project.target!==ask.target||project.add!=null&&project.add!==ask.add))
   return outcome('Het plan of de raming is veranderd. Vraag een nieuwe offerte aan.');
  const books=modWorldLicence.report11(w,t);
  const spend=Math.min(books.forecast,t.cash-books.reserve)-books.expenses*(.2+.22*b.finance-.15*b.risk);
  review=projectReview37(w,t,ask,argument);
  const tight=review.room>spend;
  if(accept&&ask.add&&review.cover<=0)return outcome(review.reason+' Het kleinere vak dekt nu ook de extra lasten niet meer.');
  if(!accept&&(tight||kind==='tier'&&review.cover<1)){
   const altType=kind==='tier'?'section':kind==='renew'?'part':'repair';
   const alt=G.buildingProposal(w,t,key,altType);
   if(alt&&!alt.reason&&alt.cost<cost&&(alt.add||G.state(t,key)<78)){
    const plan=projectReview37(w,t,alt,argument);
    if(plan.room<=spend&&alt.cost<=f.closing&&(!alt.add||plan.cover>0&&(tight||plan.cover>review.cover))){
     const what=alt.add?alt.add.toLocaleString('nl-NL')+' extra plaatsen':G.works[altType].toLowerCase();
     return record('Tegenvoorstel',(tight?'We houden geld vrij voor de selectie.':review.reason)+
      ' We stellen '+what+' voor. Dat kost '+money(alt.cost)+' en duurt '+alt.days+' dagen. We vragen je de kas te bewaken. '+cashPledge45,
      {alternative37:{type:altType,cost:alt.cost,target:alt.target,add:alt.add,argument}});
    }
   }
  }
  if(tight)return outcome('Na reservering voor lonen en termijnen hebben we '+money(Math.max(0,spend))+
   ' ruimte. Met de bouw en de extra lasten willen we '+money(review.room)+' kunnen opvangen.');
 }
 if(key==='assistant'){
  if(t.scoutStaff49?.year===w.year)return outcome('De club heeft voor dit seizoen al een scoutingassistent betaald.');
  if(scheduled&&project?.cost!=null&&project.cost!==cost)return outcome('De prijs is veranderd. Vraag een nieuwe offerte aan.');
  if(w.day+talent29.route49(t,null,true,true).days>end16(w))return outcome('Er is geen tijd meer om voor de zomer een nieuw rapport af te ronden.');
  const consent=modWorldLicence.permit11(w,t,'project',cost,0);
  if(!consent.ok)return outcome(consent.reason)
 }
 if(cost&&(cost>t.cash||f.closing-cost<0))return outcome('De verwachte kas dekt dit project niet.');
 if(key==='retain'&&(!playerObj||playerObj.contract!==1))return outcome('Alleen een aflopend eigen contract komt in aanmerking.');
 if(key==='goal'&&(r.goals[0].met||t.division===4))return outcome('Dit doel kan nu niet worden aangepast.');
 const pressure=bound20((f.closing-cost)/Math.max(1,income),-1,1);
 const focus={reserve:b.investment,wages:b.risk,assistant:b.growth,training:b.investment,scouting:b.growth,academy:b.youth,medical:b.skill,stand:b.business,commerce:b.business,retain:b.tradition,solvency:b.finance,goal:b.patience,project:b.youth,mandate:1-b.immediate,policy:b.patience}[key];
 const reputation=t.boss20?.id==='me'?modWorldJobs.reputation17(w,r):t.boss20?.reputation??t.manager;
 // Past commitments already enter the report. Only carry the part not yet reflected there.
 const credit=hall32.affinity(w,t.boss20?.id,t.id)*.4+(a.trust[w.club]||0)-r.agreements*.63+bound20(reputation-q,-10,10)*.6;
 const recovery=key==='solvency'&&pressure<.1?16:0;
 const score=(review?.score??0)+(r.trust-50)*.63+credit+(focus-.5)*27+pressure*9-(b.finance-.5)*4+recovery;
 decision=considerations49(pressure,focus,r.trust,credit,b.finance,review,recovery);
 if(['wages','reserve','mandate'].includes(key)&&(pressure<=0||modWorldFinance.strain44(w,t)>0))return outcome('Eerst moeten de betalingen gedekt zijn en de prognose voldoende ruimte bieden.');
 if(review&&!accept){
  if(score< -6||score<0&&(scheduled||w.day>=end16(w)-6))
   return outcome(review.reason+' '+(r.trust<43?'We willen eerst betere resultaten zien.':focus<.35?'Dit past minder goed bij onze koers.':'We houden die '+money(cost)+' liever beschikbaar voor de selectie.'));
  if(score<0)return record('Uitgesteld',review.reason+' We wegen de kosten nog af tegen de ruimte voor de selectie. Op '+modWorldCareer.dateLabel(w,w.day+5)+' hoor je ons besluit.',
   {due:w.day+5,request37:{type:kind,cost,argument,target:ask.target,add:ask.add}});
 }else if(!review){
  if(score< -6)return outcome(r.trust<43?'We willen eerst betere resultaten zien.':focus<.35?'Dit past niet bij onze huidige koers.':'De financiële ruimte is onvoldoende.');
  if(score<0&&!scheduled&&!accept&&w.day<end16(w)-6)return record('Uitgesteld','De directie bespreekt dit opnieuw op '+modWorldCareer.dateLabel(w,w.day+5)+'.',{due:w.day+5,...(key==='assistant'?{request37:{cost}}:{})});
 }
 if(score<7&&!accept&&['wages','reserve','mandate','project'].includes(key))return record('Tegenvoorstel',
  (youth?(youth.existing?'De jeugdafspraak blijft gelden. ':'')+youth.terms+'. Daarnaast vragen we om een kasafspraak. ':'We willen dit doen als je de kas bewaakt. ')+cashPledge45);
 if(key==='project'&&w.fixtures.filter(f=>!f.sc&&f.type!=='friendly'&&[f.h,f.a].includes(t.id)).length<6)return outcome('Een jeugdproject kan pas starten als er dit seizoen nog minstens zes officiële clubduels op het programma staan.');
 if(key==='project'&&!t.roster.some(p=>p.age<=21))return outcome('Voor de start vragen we minstens één speler van 21 jaar of jonger in de selectie. Daarna tellen ook speelbeurten van 22-jarigen mee.');
 if(key==='goal'){
  const g=t.assignment.goals[0],victims=injuries,before=g.target,original=g.label;
  if(victims<2&&modCorePlayers.quality(t)>=r.plan.q-3&&!modWorldFinance.strain44(w,t))return outcome('De selectie en de financiën zijn voldoende voor het afgesproken doel.');
  if(g.type==='rank'&&g.target<6){g.target++;w.target=g.target;g.label='Eindig in de top '+g.target}
  else if(g.type==='points'&&g.target>10){g.target-=2;g.label='Haal '+g.target+' competitiepunten'}
  else return outcome('Er is geen verdedigbaar alternatief voor dit doel.');
  // Only an accepted revision by the board replaces the annual mandate.
  const reason=victims>=2?victims+' langer geblesseerde spelers':modCorePlayers.quality(t)<r.plan.q-3?'een zwakkere selectie':'betalingen onder druk';
  const bonus=a.contract?.club===t.id?a.contract.bonus||0:0;
  g.revision49={before,original,year:w.year,day:w.day,aug16:!!w.aug16,chair:b.name,reason,bonus};
  t.objective45={year:w.year,type:g.type,target:g.target,revision49:g.revision49};
 }
 if(ask&&!modWorldFacilities.buildFacility(w,t,key,kind))return outcome('Project inmiddels niet meer uitvoerbaar.');
 if(key==='assistant'){
  post20(t,'staff20',-cost);
  t.scoutStaff49={year:w.year,amount:cost,day:w.day};
 }
 if(key==='retain')promise21(w,key,'Verleng met '+playerObj?.name+' en houd hem bij de club',player);
 if(youth&&!youth.existing)promise21(w,key,youth.terms,youth.value,youth.years);
 if(key==='solvency'||accept)promise21(w,'solvency','Houd bij de jaarafrekening minstens € 0 over na aftrek van opeisbaar, onbetaald loon',0);
 if(key==='mandate'&&!accept)promise21(w,'target','Haal het primaire bestuursdoel',1);
 if(key==='policy'&&!a.invite)a.invite={year:w.year,day:w.day,topic:'policy',text:'Welke koers wil je met ons inslaan?'};
 if(key!=='assistant')extra[key]={year:w.year,club:t.id,value:key==='wages'?.09:key==='reserve'?.13:key==='retain'?player:1};
 if(ask){
  const basis=accept?'De afspraak over de kas geldt ook voor dit voorstel.':review.commercial&&review.cover<1?'We willen vooruitlopen op groei.':'';
  const plan=ask.add?'voor '+ask.add.toLocaleString('nl-NL')+' extra plaatsen':kind==='upgrade'?'voor niveau '+ask.target:'voor het herstel';
  return record('Akkoord',review.reason+(basis?' '+basis:'')+' We reserveren '+money(cost)+' '+plan+'. Het werk begint vandaag.');
 }
 if(key==='goal'){
  const g=t.assignment.goals[0],x=g.revision49;
  return record('Akkoord','Van ‘'+x.original+'’ naar ‘'+g.label+'’ wegens '+x.reason+'. '+
   (x.bonus?'Bij de eindafrekening geldt het nieuwe doel ook voor de doelpremie van '+money(x.bonus)+'.':'Er is geen afzonderlijke doelpremie.'));
 }
 return record('Akkoord',{
 reserve:'Er mag meer uit de kas naar aanwinsten. De kas zelf verandert niet.',wages:'Een groter deel van de reserve mag toekomstige lonen dekken.',assistant:'De club betaalt eenmalig '+money(cost)+'. De assistent helpt tot de zomer bij nieuwe opdrachten. Lopende reizen houden hun prijs en datum.',retain:'We reserveren extra loonruimte voor '+playerObj?.name+'. Doe zelf een verlengingsvoorstel.',mandate:'Je krijgt dit jaar meer ruimte voor aanwinsten.',project:youth?(youth.existing?'Onze eerdere jeugdafspraak blijft gelden. ':'')+youth.terms+'.'+(accept?' Ook de afspraak over de kas geldt.':''):'',solvency:'We reserveren meer kasgeld. Je kasafspraak staat bij het overleg.',policy:'Leg ons een alternatieve koers voor.'
 }[key]||'Opgenomen in de afspraken.')
}
function checkChair21(w,report){
 const a=private21(w);
 if(w.unemployed20||w.owner21?.active===w.club||!a.contract||a.invite)return;
 const team=w.teams[w.club],trouble=report.trust<42;
 const finance=modWorldFinance.strain44(w,team)>0;
 const phase=report.played;
 const key=finance&&!a.talks.some(x=>x.club===w.club&&x.year===w.year&&x.key==='deficit')?'deficit':!a.next&&a.contract.until===w.year&&phase>=8?'future':trouble?'review':phase>=8&&w.teams[w.club].roster.some(x=>x.mood17?.state>=2)?'squad':'';
 if(!key||a.talks.some(x=>x.year===w.year&&x.club===w.club&&x.key===key))return;
 const issue=key==='squad'&&team.roster.find(p=>p.mood17?.state>=2);
 a.invite={year:w.year,day:w.day,aug16:!!w.aug16,topic:key,...(issue?{subject49:issue.id}:{}),text:key==='deficit'?'De verwachte betalingen staan onder druk. Kunnen we een herstelafspraak maken?':key==='future'?'Het contract loopt af. Wil je over verlenging praten?':key==='review'?'Het resultaat baart ons zorgen. Wat is je herstelplan?':'De spelers vragen duidelijkheid. Welke afspraak kunnen we vastleggen?'};
 w.alert16=true;modWorldMarket.note(w,'Bestuur · '+a.invite.text+' Bekijk Bestuur › Overleg.')
}
function stockMark22(w,id){
 const a=w.owner21?.portfolio[id],t=w.teams[id];if(!a||!t)return;
 const marks=a.prices22??=[],last=marks.at(-1);
 if(last&&last[0]===w.year&&last[1]===w.day)return;
 marks.push([w.year,w.day,ownerValue21(w,t).value]);
}
function careerDay21(w){
 if(w.custom)return;
 modWorldCoachFinance.tick(w);
 if(!w.private21)initCareer21(w);
 const week=Math.round(52*w.day/end16(w));
 if(week>0&&week<=52&&payDay11(w,week)===w.day){
  modWorldFinance.month11(w,week/52);
  payroll21(w,week/52);
  if(week%13===0&&week<52)for(const id of Object.keys(w.owner21?.portfolio||{}))stockMark22(w,id);
 }
 const a=private21(w);
 for(const request of a.talks.filter(x=>x.due!=null&&x.due<=w.day&&x.year===w.year&&x.club===w.club&&!x.closed)){
  request.closed=true;
  const r=askChair21(w,request.key,request.player,false,true);
  if(!r.error){modWorldMarket.note(w,'Bestuur · '+topics21[request.key]+' · '+r.answer+'. '+r.text);w.alert16=true}
 }
}
