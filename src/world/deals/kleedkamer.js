 const own=(w,t)=>!w.unemployed20&&t.id===w.club&&t.boss20?.id==='me';
 const cap=n=>Math.round(bound20(n,0,100)),stamp=w=>w.year*180+Math.min(w.day,179);
 // Historical promises keep their original stamps. Only transient dressing
 // room events on an extended calendar also need an exact UTC day. This
 // preserves their real age when the next, shorter season starts in July.
 const dates49={spoke:'spokeDate49',due:'dueDate49',seen21:'seenDate49',at:'date49'};
 const today49=w=>epoch16(w)/86400000+w.day;
 function mark49(w,data,key,extra=0){
  data[key]=stamp(w)+extra;
  const field=dates49[key];
  if(w.long16)data[field]=today49(w)+extra;
  else if(data[field]!=null)delete data[field];
 }
 function since49(w,data,key){
  const date=data[dates49[key]];
  if(Number.isSafeInteger(date)&&date>0){
   const days=today49(w)-date;
   if(days>=(key==='due'?-7:0))return days;
  }
  // An old clipped record proves only the lower date bound, day 179.
  return (w.long16?w.year*180+w.day:stamp(w))-data[key];
 }
 const label={bid:'Lopend bod accepteren',start:'Basisplaats',pay:'Salarisbespreking',minutes:'Meer minuten',role:'Grotere rol',extend:'Contract verlengen',loan:'Verhuur',sale:'Op de transferlijst',leave:'Vertrek',guide:'Begeleiding',recover:'Rustig terugkeren',promotion:'Promotie dit seizoen'};
 const issues={return34:'Nu ik terug ben van mijn verhuur, welke rol zie je hier voor me?',results29:'De resultaten vallen tegen. Hoe kunnen we hier onze ambities waarmaken?',drop29:'Na de degradatie twijfel ik over mijn toekomst. Wat is het plan?',missed29:'Die overstap ging niet door. Hoe zie jij mijn toekomst bij deze club?',training:'Kunnen we de uitkomst van mijn trainingsblok bespreken?',trust:'Ik twijfel of je me nog ziet zitten. Hoe staan we ervoor?',pressure:'Ik bleef in de knock-outduels onder mijn niveau. Kunnen we dat bespreken?',band:'Waarom ben ik geen aanvoerder meer?',minutes:'Ik wil vaker spelen. Waar sta ik?',role:'Mijn bijdrage is gegroeid. Past mijn rol daar nog bij?',extend:'Zullen we mijn contract bespreken?',loan:'Kan ik ergens anders minuten maken?',sale:'Ik wil met andere clubs kunnen praten.',leave:'Ik zoek een volgende stap.',guide:'Hoe kan ik de volgende stap zetten?',recover:'Wat is het plan voor mijn terugkeer?',group:'Een paar jongens willen weten waar ze aan toe zijn.',retire:'Is er volgend seizoen nog plek voor me?',bid:'Wat gaan we met dat bod doen?',happy:'Ik voel me thuis bij deze ploeg.',review:'Laten we op onze afspraak terugkomen.',pay:'Mijn salaris past volgens mij niet meer bij mijn bijdrage.',conflict:'Het loopt stroef met een ploeggenoot.'};
 const tones={support:'Ik sta achter jullie. Durf verantwoordelijkheid te nemen.',calm:'Blijf rustig. Laat elkaar vrijlopen en houd overzicht.',demand:'Ik wil meer initiatief zien van iedereen.',praise:'Dit is wat we samen kunnen. Houd dit vast.',critical:'We laten te veel liggen. Kijk ook naar je eigen aandeel.',honest:'We kennen onze grenzen. Denk per actie en help elkaar.'};
 function remember(w,t,p,code){
  const r=p.rel21;if(!r||!own(w,t))return;
  (r.notes??=[]).unshift([w.year,w.day,code]);r.notes.length=Math.min(20,r.notes.length);
 }
 function notice(w,t,p,msg,urgent=false){
  if(!own(w,t))return;
  modWorldMarket.note(w,p.name+' · '+msg);w.news[0].player17=p.id;if(urgent)w.alert16=true;
 }
 function archive(p,w){
  const r=p.rel21,l=p.life20;
  if(!r||!l)return;
  const old=(l.coach21||[]).filter(a=>a[0]!==r.boss);
  // Keep the five most recent coaches, whoever managed the team. Older
  // saves put the user first. Restore year order on the next handover,
  // preserving the stored order of records from the same season.
  old.sort((a,b)=>b[2]-a[2]);
  old.unshift([r.boss,Math.round(l.trust),w.year,r.club]);
  l.coach21=old.slice(0,5);
 }
 function bond(t,p){
  const k=t.boss20?.id;
  if(!k)return 50;
  if(p.rel21?.boss===k)return p.life20?.trust??50;
  return p.life20?.coach21?.find(a=>a[0]===k)?.[1]??50;
 }
 function transferable42(a,t){
  return a?.hard&&a.club===t.id&&(a.owner49===true||['sale','leave','promotion','bid','loan','extend'].includes(a.kind));
 }
 // The dressing room is the registered squad, including injured and
 // suspended team-mates. A loan changes squads at its actual start/end.
 function peer11(t,p,id){
  return !!id&&id!==p.id&&t.roster.some(x=>x.id===id);
 }
 function endConflict11(r){
  delete r.rival;
  if(r.ask==='conflict')delete r.ask;
  if(r.later34?.ask==='conflict')delete r.later34;
 }
 function checkPeers11(t,p,departed){
  const r=p.rel21;
  if(!r||r.club!==t.id)return;
  // A transfer can be committed either side of the roster splice.
  // Leave earned mentoring credit and historical conversations intact.
  for(const key of ['mate','mentor','rival']){
   const id=r[key];
   if(!id||(departed?id!==departed:peer11(t,p,id)))continue;
   // The existing one-time loss of morale on a friend's departure
   // used to occur only after the next official game.
   if(key==='mate')r.feel=cap((r.feel??56)-4*persona20(p).loyal);
   if(key==='rival')endConflict11(r);
   else delete r[key];
  }
 }
 // Carry only the parent's actual conversation evidence. No second
 // promise, trust value, match report or history of the borrower's staff.
 const clubTalk49=['kept24','paidTalk14','talkWage14'];
 const coachTalk49=['met','positive14','facts24','spoke','spokeDate49','lastKey','lastYear','celebrated'];
 const pendingTalk49=['later34','minutes34','due','dueDate49','mentor'];
 function pauseTalk49(m,r){
  const copy={};
  for(const key of [...clubTalk49,...coachTalk49,...pendingTalk49]){
   if(r[key]!=null&&(key!=='met'||r.met))copy[key]=r[key];
  }
  if(Object.keys(copy).length)m.talkLoan49={boss:r.boss,...copy};
 }
 function resumeTalk49(w,t,p,r){
  const m=p.mood17,s=m?.talkLoan49;
  if(!s||m.club!==t.id)return;
  delete m.talkLoan49;
  for(const key of clubTalk49)if(s[key]!=null)r[key]=s[key];
  if(s.boss!==r.boss)return;
  for(const key of coachTalk49)if(s[key]!=null)r[key]=s[key];
  if(s.due!=null&&since49(w,s,'due')<=0){
   r.due=s.due;
   if(s.dueDate49!=null)r.dueDate49=s.dueDate49;
  }
  if(s.later34?.year===w.year)r.later34=s.later34;
  if(s.minutes34?.year===w.year&&s.minutes34.day===w.day)r.minutes34=s.minutes34;
  if(s.mentor&&peer11(t,p,s.mentor))r.mentor=s.mentor;
 }
 function ensure(w,t,p){
  // init20 also runs on old careers before the first screen. A projected
  // roster or a line-up with unavailable players removed is not a transfer.
  if(p.rel21?.club===t.id&&w.teams?.[t.id]===t&&t.roster.includes(p))checkPeers11(t,p);
  const l=life20(p,t,w),boss=t.boss20?.id||t.id;
  let r=p.rel21;
  const pact=p.mood17?.promise20;
  // A loan temporarily removes the relation record. A binding promise
  // still belongs to the parent club if a different manager is waiting.
  if(pact?.coach&&pact.coach!==boss&&transferable42(pact,t)){
   pact.signatory42??=pact.coach;pact.coach=boss;
  }else if(pact?.coach&&pact.coach!==boss){
   remember(w,t,p,'Afspraak vervallen na trainerswissel · '+label[pact.kind]);
   cancelPact49(w,t,p,'Trainerswissel');
  }
  if(!r||r.club!==t.id||r.boss!==boss){
   if(r){
    archive(p,w);
    l.trust=cap(50+.82*(bond(t,p)-50));
    if(p.mood17)delete p.mood17.plan14;
   }
   if(!r&&l.coach21?.some(a=>a[0]===boss))l.trust=cap(50+.82*(bond(t,p)-50));
   if(!r||r.club!==t.id){
    const fresh=p.joined17===w.year||!!p.loan,local=p.nat===modDataNations.LEAGUE[t.country];
    r=p.rel21={club:t.id,boss,feel:56,settled:fresh?cap(36+41*trait17(p,'taal')+(local?18:0)):82,link:0,met:0};
   }else{
    r.boss=boss;delete r.minutes34;delete r.later34;delete r.facts24;delete r.positive14;delete r.ask;delete r.spoke;delete r.review;delete r.due;
    delete r.spokeDate49;delete r.dueDate49;
   }
  }
  resumeTalk49(w,t,p,r);
  return r;
 }
 function leadership(p){
  return .68*trait17(p,'leiden')+.20*persona20(p).pro+.12*experience24(p)/(experience24(p)+40);
 }
  // Included in relations21 by the bundler. This layer only observes match results.
 const rankFields=['','captain21','vice14','third14'];
 const rankNames=['','Aanvoerder','Viceaanvoerder','Derde aanvoerder'];
 const clamps=val=>bound20(val,-1,1);
 function influence(t,p){
  const m=p.mood17,r=p.rel21;
  const esteem=t.roster.reduce((s,x)=>s+Number(x.rel21?.mate===p.id||x.rel21?.mentor===p.id),0);
  const tenured=Math.min(1,(r?.met||0)/45);
  return cap(55*leadership(p)+13*tenured+12*Math.min(1,esteem/3)+
   10*(m?.recent.length?rate17(p):target17[m?.role]||0)+6*(m?.role||0)/7+4*(p.id===t.captain21));
 }
 function naturalLeader(t,players){
  let best=null,high=-Infinity;
  for(const p of players){
   const value=influence(t,p)+8*leadership(p)-4*(p.mood17?.state||0);
   if(value>high){best=p;high=value}
  }
  return best;
 }
 function captain(t,players=t.roster){
  // If the captain slot is empty, the club chooses a senior player first.
  // An absent appointed leader is always replaced in the agreed order.
  const first=t.roster.find(p=>p.id===t.captain21)||
    naturalLeader(t,t.roster.filter(p=>p.id!==t.vice14&&p.id!==t.third14));
  for(const id of [first?.id,t.vice14,t.third14]){
   const active=players.find(p=>p.id===id);if(active)return active;
  }
  return naturalLeader(t,players);
 }
 function appoint(w,t,p,rank){
  if(!t.roster.includes(p)||!Number.isInteger(rank)||rank<0||rank>3)return false;
  const former=captain(t),old=rankFields.findIndex(k=>k&&t[k]===p.id),key=rankFields[rank];
  if(old===rank||(!rank&&old<1))return false;
  if(old>0){
   if(rank&&t[key])t[rankFields[old]]=t[key];
   else delete t[rankFields[old]];
  }
  if(rank)t[key]=p.id;
  const next=captain(t);
  if(former&&former!==next){
   const q=persona20(former),r=ensure(w,t,former);
   const loss=(q.fight+q.ambition)*(1-q.resilience*.65)*(1+(former.age>=28?.4:0));
   r.feel=cap(r.feel-6*loss);
   if(loss>.85){
    former.life20.trust=cap(former.life20.trust-4*loss);
    request(w,t,former,'band');
   }
   remember(w,t,former,'Aanvoerdersband overgedragen');
  }
  ensure(w,t,p);remember(w,t,p,rankNames[rank]||'Plaats in volgorde vrijgegeven');
  return true;
 }
 function plan(w,t,p,role){
  if(!t.roster.includes(p)||!p.mood17||role!==null&&(!Number.isInteger(role)||!roles17[role]))return false;
  ensure(w,t,p);
  if(role===null)delete p.mood17.plan14;else p.mood17.plan14=role;
  return true;
 }
 const windows14={role:35,extend:35,sale:15,leave:100,loan:100,pay:21};
 function elapsed14(w,a){
  return a.season===w.year&&a.day14!=null?w.day-a.day14:stamp(w)-a.start;
 }
 function daysLeft(w,a){
  return Math.max(0,Math.min(end16(w)-w.day,(windows14[a.kind]||0)+(a.extra14||0)-elapsed14(w,a)));
 }
 function reviewCause(w,t,p,a){
  if(!a?.kind||a.revised14||a.season==null||['bid','recover','promotion'].includes(a.kind))return '';
  if(p.injuredUntil>w.day&&p.injuredUntil!==(a.injury14||0))return 'Blessure';
  if(a.interrupted14)return 'Uitval tijdens een duel';
  if(a.count14!=null&&a.count14!==t.roster.length)return 'Gewijzigde selectie';
  if(a.cash14!=null&&a.cash14>=0&&t.cash<0)return 'Kastekort';
  return '';
 }
 function commitment(w,t,p){
  const a=p.mood17?.promise20;if(!a)return {goal:'',deadline:'',progress:'',canReview:false};
  const goal=label[a.kind]||'Meer speeltijd';
  if(a.kind==='promotion')return {goal,dueDay:end16(w),deadline:'Na de licentiebeslissing',progress:modWorldPrices.promotionResult49(w,t)===0?
   'Sportief zit promotie er niet meer in. De definitieve indeling volgt na de licentiebeslissing.':
   'Volgend seizoen een divisie hoger spelen',canReview:false};
  const deadline=a.kind==='bid'?'Uiterlijk dag '+a.until14:a.left!=null?'Nog '+a.left+' beschikbare duel'+(a.left===1?'':'s'):'Nog '+daysLeft(w,a)+' dagen';
  const progress=({minutes:minuteText21(a.total,a.goal)+' van '+a.goal+' minuten'+
   (a.available49==null?' · beschikbare tijd niet bijgehouden':' · '+minuteText21(a.available49)+' min beschikbaar'),start:'Eenmaal in de basis',recover:'Maximaal 45 min bij terugkeer',
   guide:a.total+' van 2 duels begeleid of een trainingsblok',role:'Boven '+roles17[a.role],pay:'Loon bespreken, geen verhoging beloofd',
   bid:'Bod van '+(w.teams[a.buyer14]?.name||'de koper')+' aanvaarden',sale:'Plaats op de transferlijst',leave:'Definitieve overgang',loan:'Een huurclub vinden',extend:'Contract tekenen'})[a.kind]||'';
  const dueDay=a.kind==='bid'?a.until14:windows14[a.kind]&&Number.isFinite(a.start)?w.day+daysLeft(w,a):null;
  return {goal,dueDay,progress:progress+(a.interrupted14?' · onderbroken duel buiten beoordeling':''),deadline,canReview:!!reviewCause(w,t,p,a)};
 }
 // Compare against a nearby peer rather than the club-wide average salary.
 // These factors describe the player's own view; they never change a rating.
 function factors(t,p){
  const m=p.mood17,r=p.rel21||{},l=p.life20||{},q=persona20(p);
  const out=[],add=(v,lo,hi)=>{if(Number.isFinite(v)&&Math.abs(v)>.25)out.push([v,v<0?lo:hi])};
  if(!m)return out;
  const rate=m.recent.length?rate17(p):target17[m.role];
  const startRate=(m.chances14||0)>0?m.starts14/m.chances14:rate;
  const expectation=target17[m.role];
  add((rate-expectation)*(16+18*q.minutes)*Math.min(1,m.recent.length/4),'Speelt minder dan afgesproken','Krijgt ruim speeltijd');
  add((startRate-expectation)*6*q.fight*Math.min(1,(m.chances14||0)/4),'Weinig basisplaatsen','Regelmatig in de basis');
  add(((m.previous14??rate)-rate)*-6*q.minutes,'Minder minuten dan vorig seizoen','Meer minuten dan vorig seizoen');
  add((bond(t,p)-50)*.24,'Vertrouwen in trainer gedaald','Vertrouwen in trainer');
  add(((r.settled??70)-70)*.13,'Moet nog wennen','Voelt zich thuis');
  add(peer11(t,p,r.mate)?2.5:0,'','Goede band met ploeggenoot');
  add(peer11(t,p,r.rival)?-4-q.fight*3:0,'Spanning met ploeggenoot','');
  add(m.raise?-4:0,'Wil grotere rol','');
  add((r.link||0)*.35,'Afstand tot de club','Clubbinding');
  add(((r.feel??56)-56)*.15,'Recente teleurstelling','Goed teamgevoel');
  add((l.form||0)*q.pro,'Zoekt zijn vorm','Tevreden over eigen spel');
  add(r.group14||0,'Onvrede over behandeling ploeggenoot','Waardeert nagekomen afspraken');
  add(r.review&&!r.review.routine?(r.review.kept?3:-5)*(r.review.impact49??1):0,'Afspraak niet gehaald','Afspraak nagekomen');
  if(t.playerDue11>0)add(-(q.security+q.money)*4,'Achterstallig spelersloon','');
  add((r.interest14||0),'Transferverzoek afgewezen','Voelt zich gewild');
  add((r.ambition14||0)*q.ambition,'Sportieve vooruitzichten','Sportieve vooruitzichten');
  if(p.age<25)add(q.ambition*((t.facilities?.training||0)/3+Number(peer11(t,p,r.mentor))+rate-.85),'Mist ontwikkelkansen','Ruimte om te groeien');
  if(!p.loan&&p.contract===1)add(-q.security*3,'Aflopend contract','');
  const ow=wage(p),rating=overall(p);
  let group=0,count=0;
  for(const x of t.roster)if(x!==p&&Math.abs(overall(x)-rating)<=3&&x.week17>0){group+=wage(x);count++}
  if(count&&ow>0)add(q.money*8*clamps(Math.log(ow*count/group)),'Loon onder dat van concurrenten','Gunstig loon in de groep');
  return out;
 }
 function satisfaction(t,p){
  if(!p.mood17)return 50;
  return cap(64+factors(t,p).reduce((s,a)=>s+a[0],0)-5*p.mood17.state);
 }
 function summary(w,t,p){
  const m=p.mood17||{},r=p.rel21||{},n=m.recent?.length||0;
  const share=n?rate17(p):null,actual=share==null?'Nog geen duels':share===0?'Niet ingezet':share<.15?'Back-up':share<.3?'Reserve':share<.5?'Rotatiespeler':share<.7?'Regelmatige basis':share<.85?'Vaste basis':'Vaste waarde';
  const score=satisfaction(t,p),weight=influence(t,p),status=weight>=72?'Boegbeeld':weight>=55?'Invloedrijk':weight>=38?'Groepslid':'Weinig invloed';
  const reasons=factors(t,p);
  if(m.state)reasons.push([-5*m.state,m.sport41?'Wil hogerop spelen':states17[m.state]]);
  const labels=reasons.filter(([v])=>Math.abs(v)>=1).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).map(([v,name])=>(v<0?'− ':'+ ')+name);
  if(!labels.length)labels.push('Geen uitgesproken signalen');
  const designated=rankFields.findIndex(k=>k&&t[k]===p.id);
  const rank=designated>0?designated:captain(t)===p?1:0;
  return {contract:roles17[m.role]||'Geen afspraak',plan:roles17[m.plan14??modWorldRecruitment.minutes42(w,t,p).role],actual,standing:status,influence:weight,
   score,reasons:labels,trend:score-(r.before14??score),captain:rankNames[rank],rank,...commitment(w,t,p)};
 }
