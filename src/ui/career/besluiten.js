// One temporary list per render. Calendar events, the owner's actual desk
// and private negotiations remain the sources of truth. No save state.
const waitingCoach49=x=>['Interesse','In behandeling'].includes(x.state);
function decisionsToday(t,pending,invite='',ownerPage=false,dashboard=null){
 if(w.finished||w.custom)return '';
 const owner=w.teams[w.owner21?.active],items=[],waiting=[],information=[];
 const put=(html,day,priority,list=items,match=false,direct='')=>{if(html)list.push({html,day,priority,match,direct})};
 const when=(day,year)=>day==null?'':year!==w.year?'S'+year+' · dag '+day:day===w.day?'Vandaag':day===w.day+1?'Morgen':dateLabel(w,day);
 const role=club=>club===owner?club.id===w.club&&!w.unemployed20?'Eigenaar en trainer':'Eigenaar':'Trainer';
 function add(club,act,title,day=null,description='',kind='answer',year=w.year){
  const date=when(day,year),today=day===w.day&&year===w.year;
  const prefix=kind==='waiting'?'Verwacht':kind==='check'?'Controle':kind==='answer'?'Uiterlijk':'';
  const dateText=date?(prefix?prefix+' · ':'')+date:kind==='request'?'Geen vaste einddatum':'';
  const context=typeof club==='string'?club:role(club)+' · '+club.name;
  const showRole=!t||owner||context!=='Trainer · '+t.name;
  const info=[dateText,description].filter(Boolean).map(x=>'<small>'+esc(x)+'</small>').join('');
  const urgent=today&&!['waiting','information','match'].includes(kind)||
   kind==='check'&&year===w.year&&day===w.day+1;
  const html=btn(act,'<span>'+(showRole?'<small>'+esc(context)+'</small>':'')+'<b>'+esc(title)+'</b>'+info+'</span>'+ico('next'),'task31'+(urgent?' now31':''));
  const list=kind==='waiting'?waiting:kind==='information'||year!==w.year?information:items;
  // A single optional action can go straight to its destination. Keep
  // deadlines, other roles and waiting decisions in their full context.
  const youth=act==='go15:Scout:Jeugd';
  const conversation=kind==='request'&&(act.startsWith('talk20:')||act==='go15:Selectie:Kleedkamer');
  const shortcut=!showRole&&!date&&(conversation||youth);
  const direct=shortcut?btn(act,'<span>'+esc(title)+(youth?'<small>'+esc(description)+'</small>':'')+'</span>'+ico('next'),'directTask49'):'';
  put(html,day,urgent?0:kind==='match'?2:kind==='answer'?3:kind==='request'?4:5,list,kind==='match',direct);
 }
 function financial(club){
  const q=modWorldLicence.report11(w,club),brief=modUiAccounts.available49(w,club,q);
  const immediate=brief.warning||q.liquidity44?.today44<0;
  const watch=notice(w,club,true,q,immediate);
  if(!watch)return;
  const risk=immediate||q.arrears||q.liquidity44?.shortage||q.uncovered;
  const alert=modUiClubStart.pressure(w,club,q,brief,true);
  const link=club===t?jump('Geld','Overzicht','Bekijk de clubkas'):btn('office42:Geld:Overzicht','Bekijk de clubkas','tiny');
  const card='<div class="turnMoney">'+(t&&!owner?'':'<small>'+esc(role(club))+'</small>')+watch+(alert?'<p>'+esc(alert)+'</p>':'')+link+'</div>';
  // Keep immediate payment issues and any regulatory measure in the queue.
  // An end-of-year estimate can sit next to the fixture instead.
  if(dashboard&&club===t&&!owner&&!risk&&q.level<2)dashboard.notice=card;
  else put(card,modUiLicensing.review46(w,club),risk?1:5);
  return true;
 }
 function registration(club){
  if(club.insolvent22)return;
  const route=club===t?'go15:Selectie:Planning':'office42:Selectie:Planning';
  // The full roster, minutes and loan tables belong on the Planning
  // screen. Today needs only the public medical and facility forecast.
  const R=modWorldRecruitment,offset=R.entryDay43(w,club);
  const now=offset===0?modWorldCareer.entryOutlook49(w,club):null;
  const next=now?null:R.registration43(w,club,offset);
  const critical=now?now.issues:next.missing||!next.venue;
  if(critical||(now?now.low:next.available)<7){
   const year=w.year+offset;
   const detail=now?entryText49(now):next.available+' inzetbaar verwacht · minimaal 5'+(!next.venue?' · controleer voorzieningen':'');
   add(club,route,'Inschrijving S'+year+(critical?' in gevaar':' · weinig reserves'),17,
    detail,critical?'check':'information',year);
  }
 }
 if(pending&&!ownerPage){
  const watch=modWorldDeals.ownerMatch21(w,pending);
  const club=watch?owner:pending.type==='intl'?'Bondscoach · '+name(w.coach):t;
  if(club)add(club,'seeMatch',name(pending.h)+' – '+name(pending.a),w.day,watch?'Live kijken of simuleren':'Kies je aanpak','match');
 }
 if(t){
  const watched=financial(t);registration(t);
  for(const item of calendarEvents28(w.fixtures,true)){
   if(!(item.action||item.waiting)||item.day<w.day||!item.links?.length)continue;
   const route=item.links[0][0];
   if(route==='invite:yes'){put(invite,item.day,item.day===w.day?0:3);continue}
   if(route==='go15:Geld:Toezicht'&&watched||
      route==='go15:Selectie:Planning'&&item.day===16)continue;
   const title=item.status==='Voorcontract van elders'||item.status==='Onderhandeling'?item.status+' · '+item.title:
    item.status==='Jeugdcontract'?item.title.replace(' · reageer vandaag',''):item.title;
   const detail=route.startsWith('focus28:')?item.summary.split('. Reageer uiterlijk')[0]:item.links[0][1];
   add(item.club?'Trainer · '+name(item.club):t,route,title,item.openEnded?null:item.day,detail,
    item.waiting?'waiting':item.openEnded?'request':'answer');
  }
  for(const o of w.crossBids42||[])if(o.from===t.id&&!o.authorized&&o.year===w.year&&o.due>=w.day){
   const p=t.roster.find(p=>p.id===o.id);
   if(p)add(t,'go15:Transfers:Internationaal','Buitenlands bod op '+p.name,o.due,cash(o.fee));
  }
  for(const {p,offer} of modUiClubStart.loanReplies(w,t))
   add(t,'contract27:'+esc(p.id)+':'+esc(t.id),'Huur eerder beëindigen · '+p.name,offer.until,'Bekijk het voorstel');
  if(w.day>=modWorldLoans.optionDay14(w)&&windowOpen(w)){
   const options=t.roster.filter(p=>modWorldLoans.optionalPurchase49(w,p));
   if(options.length)add(t,'go15:Transfers:Huur','Koopopties · '+options.map(p=>p.name).join(', '),end16(w),'Bekijk de voorwaarden');
  }
  if(w.day>=2&&t.media44?.status==='held'&&t.media44.year===w.year&&t.media44.until>=w.day&&modWorldFinance.human9(w,t))
   add(t,'go15:Geld:Overzicht:media44','Bod op mediarechten',t.media44.until,'Vergelijk het aanbod');
  const due=w.day<=26?26:end16(w);
  if(windowOpen(w)&&due-w.day<=3)add(t,'go15:Transfers:Markt','Transferdeadline',due,'Naar de markt');
  const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length,hurt=t.roster.filter(p=>p.injuredUntil>w.day);
  if(fit<7||hurt.length)add(t,'go15:Selectie:Fitheid',fit+' inzetbaar',null,hurt.length?'Geblesseerd · '+hurt.map(p=>p.name).join(', '):'Vijf spelers nodig voor een wedstrijd',fit<5?'request':'information');
  const asks=t.roster.filter(p=>p.rel21?.ask);
  if(asks.length)add(t,asks.length===1?'talk20:'+esc(asks[0].id):'go15:Selectie:Kleedkamer',asks.length===1?asks[0].name+' wil je spreken':asks.length+' gespreksverzoeken',null,'In gesprek','request');
  const exp=t.roster.filter(p=>!p.loan&&p.contract===1&&!modWorldMarket.agreement14(w,p));
  if(exp.length&&end16(w)-w.day<=16)add(t,'go15:Selectie:Contracten',quantity(exp.length,'aflopend contract','aflopende contracten'),end16(w));
  const youth=modWorldCareer.academy14.list(w,t).length;
  if(youth&&w.day<=26)add(t,'go15:Scout:Jeugd','Nieuwe jeugdlichting',null,quantity(youth,'jeugdspeler')+' bekijken','information');
 }else if(!ownerPage){
  for(const r of modWorldCoachTalk.active(w)){
   const wait=waitingCoach49(r);
   if(wait)add('Vrije trainer · '+name(r.id),'ct34:open:'+esc(r.id),r.state,r.due,'Bekijk sollicitatie','waiting');
   else put(modUiCoachTalk.compact(w,r),r.until,r.until===w.day?0:3);
  }
  for(const {t:club,s} of modUiCoachFinance.settlements(w))
   add('Trainer · '+club.name,'go15:Trainer:Vermogen','Schikkingsvoorstel beoordelen',s.dueDay,cash(s.offer),'answer',s.dueYear);
 }
 if(!ownerPage&&w.jobOffer&&!modWorldCoachTalk.active(w).length)
  put(contractOffer(w),w.jobOffer.signed?null:w.jobOffer.until,3,w.jobOffer.signed?information:items);
 if(owner){
  if(owner!==t){financial(owner);registration(owner)}
  // Reading another club's desk must not create an empty inbox or bid log.
  const desk=owner.id===w.club&&!w.unemployed20?w:{club:owner.id,offers:owner.offers22,incoming:owner.desk42?.incoming,inbox28:owner.desk42?.inbox28,day:w.day};
  for(const r of modUiOwner.decisions(w,owner,desk,{dateLabel,name,checkRegistration:false})){
   if(r.kind==='check'||r.kind==='arrears'||owner===t&&!r.action.startsWith('go15:Eigendom:'))continue;
   add(owner,r.action,r.title,r.day,r.sub,r.kind,r.year);
  }
 }
 const sort=list=>list.sort((a,b)=>a.priority-b.priority||(a.day??Infinity)-(b.day??Infinity));
 const list=rows=>'<ol class="tasks31">'+rows.map(x=>'<li>'+x.html+'</li>').join('')+'</ol>';
 const group=(title,rows,actions=false)=>{
  if(!rows.length)return '';
  if(rows.length===1&&rows[0].direct)return rows[0].direct;
  sort(rows);
  const due=actions&&rows.find(r=>r.priority===3&&Number.isInteger(r.day)&&r.day>=w.day);
  const date=due?'<small class="deadline49">Eerstvolgende termijn · '+esc(dateLabel(w,due.day))+'</small>':'';
  return '<details><summary><span>'+title+' · '+rows.length+date+'</span></summary>'+list(rows)+'</details>';
 };
 sort(items);
 // The match card immediately follows this list on the trainer's home
 // screen. A jump to it remains useful when there are competing decisions.
 const home=t&&!ownerPage;
 if(home&&!owner&&pending&&pending.type!=='intl'&&items.length===1&&items[0].match&&!waiting.length&&!information.length)return '';
 if(home&&!items.length&&!waiting.length&&!information.length)return '';
 const heading=home&&!items.length?'Lopende zaken':'Jij bent aan zet';
 // A financial warning must not hide the next decision in the owner's
 // office. Keep urgent items and the first actionable deadline in view.
 const next=ownerPage?items.findIndex(x=>x.priority===3):-1;
 const visible=Math.max(1,next+1,items.filter(x=>x.priority<=2).length,items[1]?.priority===5?2:0);
 return '<section class="turnDesk'+(owner?' oaQueue42':'')+'" aria-label="'+heading+'"><h2>'+heading+'</h2>'+
  (items.length?list(items.slice(0,visible))+group('Alle overige acties',items.slice(visible),true):home?'':'<p>Geen openstaande besluiten. Je kunt verder naar de volgende dag.</p>')+
  group('Wachten op antwoord',waiting)+group('Ook in beeld',information)+'</section>';
}
