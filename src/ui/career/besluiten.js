// Invitations retain both buttons. Nothing becomes binding through the list.
// The calendar supplies the actual dates, rights and routes for ongoing talks.
function decisionsToday(t,pending,invite,fit,hurt){
 const items=[];
 const put=(html,day,priority)=>{if(html)items.push({html,day,priority})};
 function add(act,title,day=null,description='',priority=2){
  const when=day===null?'':day===w.day?'Vandaag':day===w.day+1?'Morgen':'t/m '+dateLabel(w,day);
  const info=[when,description].filter(Boolean).join(' · ');
  put(btn(act,'<span><b>'+esc(title)+'</b>'+(info?'<small>'+esc(info)+'</small>':'')+'</span>'+ico('next'),'task31'+(day===w.day?' now31':'')),day,priority);
 }
 if(pending)add('seeMatch','Wedstrijddag',w.day,'Kies je aanpak',1);
 const q=modWorldLicence.report11(w,t);
 const risk=q.arrears||q.liquidity44?.shortage||q.uncovered;
 const watch=notice(w,t,true);
 if(watch){
  const alert=modUiClubStart.pressure(w,t,q);
  put('<div class="turnMoney">'+watch+'<p>'+esc(alert)+'</p>'+jump('Geld','Overzicht','Uitleg bij de begroting')+'</div>',risk?w.day:null,risk?0:4);
 }
 if(!t.insolvent22){
  const next=modWorldRecruitment.registration43(w,t);
  if(next.available<7||!next.venue){
   const critical=next.missing>0||!next.venue;
   add('go15:Selectie:Planning','Inschrijving S'+next.year,critical&&next.year===w.year?w.day:null,
    next.available+' inzetbaar verwacht'+(!next.venue?' · controleer voorzieningen':''),critical?0:3);
  }
 }
 for(const item of calendarEvents28(w.fixtures)){
  if(!item.action||item.day<w.day||!item.links?.length)continue;
  const route=item.links[0][0];
  if(route==='invite:yes'){put(invite,item.day,2);continue}
  if(route==='go15:Geld:Toezicht'&&watch)continue;
  const title=item.status==='Voorcontract van elders'||item.status==='Onderhandeling'?item.status+' · '+item.title:
   item.status==='Jeugdcontract'?item.title.replace(' · reageer vandaag',''):item.title;
  const detail=route.startsWith('focus28:')?item.summary.split('. Reageer uiterlijk')[0]:item.links[0][1];
  add(route,title,item.day,detail);
 }
 // Also retain offers without a current conversation (old saves and signed jobs).
 if(w.jobOffer&&!modWorldCoachTalk.active(w).length)put(contractOffer(w),w.jobOffer.signed?null:w.jobOffer.until,2);
 for(const o of w.crossBids42||[])if(o.from===t.id&&!o.authorized&&o.year===w.year&&o.due>=w.day){
  const p=t.roster.find(p=>p.id===o.id);
  if(p)add('go15:Transfers:Internationaal','Buitenlands bod op '+p.name,o.due,cash(o.fee));
 }
 for(const {p,offer} of modUiClubStart.loanReplies(w,t)){
  add('contract27:'+esc(p.id)+':'+esc(t.id),'Huur eerder beëindigen · '+p.name,offer.until,'Bekijk het voorstel');
 }
 if(w.day>=modWorldLoans.optionDay14(w)&&windowOpen(w)){
  const options=t.roster.filter(p=>Number.isFinite(p.loan?.option)&&p.loan.option>=0&&p.loan.year===w.year&&!p.loan.must28&&!p.loan.purchase42&&!p.loan.end42&&w.teams[p.loan.owner]);
  if(options.length)add('go15:Transfers:Huur','Koopopties · '+options.map(p=>p.name).join(', '),end16(w),'Bekijk de voorwaarden');
 }
 if(t.media44?.status==='held'&&t.media44.year===w.year&&t.media44.until>=w.day&&modWorldFinance.human9(w,t))
  add('go15:Geld:Overzicht','Bod op mediarechten',t.media44.until,'Vergelijk het aanbod');
 const due=w.day<=26?26:end16(w);
 if(windowOpen(w)&&due-w.day<=3)add('go15:Transfers:Markt','Transferdeadline',due,'Naar de markt',3);
 if(fit<7||hurt.length)add('go15:Selectie:Fitheid',fit+' inzetbaar',fit<5?w.day:null,hurt.length?'Geblesseerd · '+hurt.map(p=>p.name).join(', '):'Bekijk fitheid',fit<5?1:3);
 const asks=t.roster.filter(p=>p.rel21?.ask);
 if(asks.length)add(asks.length===1?'talk20:'+esc(asks[0].id):'go15:Selectie:Kleedkamer',asks.length===1?asks[0].name+' wil je spreken':asks.length+' gespreksverzoeken');
 const exp=t.roster.filter(p=>!p.loan&&p.contract===1&&!modWorldMarket.agreement14(w,p));
 if(exp.length&&end16(w)-w.day<=16)add('go15:Selectie:Contracten',quantity(exp.length,'aflopend contract','aflopende contracten'));
 put(planning14.alert(w),null,3);
 items.sort((a,b)=>(a.day??Infinity)-(b.day??Infinity)||a.priority-b.priority);
 const visible=Math.max(3,items.filter(x=>x.day===w.day).length);
 const rows=items.map(x=>'<li>'+x.html+'</li>');
 return '<section class="turnDesk" aria-label="Jij bent aan zet"><h2>Jij bent aan zet</h2>'+
  (rows.length?'<ol class="tasks31">'+rows.slice(0,visible).join('')+'</ol>'+
   (rows.length>visible?'<details><summary>Alle overige acties · '+(rows.length-visible)+'</summary><ol class="tasks31" start="'+(visible+1)+'">'+rows.slice(visible).join('')+'</ol></details>':''):
   '<p>Geen openstaande besluiten. Je kunt verder naar de volgende dag.</p>')+'</section>';
}
