function fixtureRow(f){
 return '<div class="row">'+crest(byId[f.h])+'<div class="grow"><b>'+esc(name(f.h))+' – '+esc(name(f.a))+'</b><small>'+esc(dateLabel(w,f.day))+' · '+esc([modUiRivalry.label(w,f),fixtureName(f)].filter(Boolean).join(' · '))+(f.type==='euro'?' · '+(f.stage<3?'Poule '+String.fromCharCode(65+f.group):f.stage===5?'Finale':'Halve finale'):'')+(f.forfeit14?' · reglementair':'')+(f.postponedFor?' · verplaatst wegens interlands':'')+(f.resolution&&!f.forfeit14?' · '+esc(f.resolution)+(f.winner?' · '+esc(name(f.winner)):''):'')+'</small></div><b>'+(f.sc?f.sc.join('–')+(f.aggregate?' · totaal '+f.aggregate.join('–'):'')+(f.pens?' · '+f.pens.join('–')+' ns':'')+(f.ko&&f.winner?' ✓':''):'–')+'</b>'+(f.sc?btn('report:'+f.id,f.stats?'Cijfers':'Uitslag','tiny'):'')+'</div>';
}
let guideStep=null;
async function openCareer(world,view='Overzicht',firstGuide=false){
 guideStep=firstGuide?0:null;
 places31.clear();migrate16(world);modWorldFacilities.migrate(world);modWorldPrestige.start(world);modWorldDeals.init17(world,true);modWorldDeals.init20(world);modWorldAbroad.migrate42(world);hall32.sync(world);modWorldCoachTalk.migrate(world);w=world;deskFilter22='free';deskPage22=0;search22='';proposed22=null;ownerSelected21='';ownerCountry21='';ownerStaff21='';coachView22={};trail=[];location20=level20=filter20=query20='';page20=pick20=0;scout20={};compare29=[];opponent29='';draft29=null;page15=routes(view)[0]?.[0]||'';tour15=cup15=group15=part15=year15=0;mail15='Alles';sort15=filter15=region15=bid15='';if(!w.custom)modWorldBoard.clubObjective(w);office='Bestuur';roundMode='Stand';round=null;marketFilter='all';marketSort='fit';transferSection='Markt';calendarMode='upcoming';internationalFocus='';rankingPage=0;archiveYear=null;archiveClub=w.club;marketMinima={};marketDetail={};selectedDay=null;marketNeed='';marketWage='';marketFee='';marketPage=0;marketText='';marketCountry='';tab=view;nation=me().country;div=Math.min(3,me().division);compTab='Stand';render();
}
function placementLedger11(nation,tier=null){
 if(!nation||w.custom)return '';
 const places=(w.placements11||[]).filter(q=>q.country===nation&&(tier==null||q.from===tier||q.to===tier));
 const exits=(w.withdrawals22||[]).filter(x=>x.year===w.year&&(tier==null||x.division===tier)&&w.teams[x.club]?.country===nation);
 const dates=[...new Set(places.map(q=>q.year))].sort((a,b)=>b-a);
 const list=year=>places.filter(q=>q.year===year).map(q=>
  '<li><b>'+esc(name(q.id))+'</b><span>'+esc(q.reason)+(q.source&&q.source!==q.id&&w.teams[q.source]?' · '+esc(name(q.source)):'')+'</span></li>').join('');
 const archive=dates.slice(1).map(y=>'<details><summary>Seizoen '+y+'</summary><ul>'+list(y)+'</ul></details>').join('');
 const removed=exits.map(e=>'<li><b>'+esc(name(e.club))+' · dag '+e.day+'</b><span>Uit de competitie. De gespeelde wedstrijden blijven in het archief en tellen niet mee voor deze stand.</span></li>').join('');
 return '<details class="placements11"'+(exits.length?' open':'')+'><summary>Licenties en indeling · '+(exits.length+places.length)+'</summary>'+
  '<p>De stand telt behaalde punten min de aftrek van dit seizoen. Bij aanhoudende wanbetaling volgt na toetsing maximaal zes punten aftrek. In de wachtkamer kan de hogere licentie vervallen. Een financiële degradatie of een faillissement neemt eerst de gewone degradatieplaats in. De kampioen en de winnaar van de play-off behouden hun recht bij een geldige licentie. Extra plaatsen gaan op volgorde van de eindstand naar gerechtigden één niveau lager. Zijn die er niet, dan spelen minder clubs uit en thuis. Inschrijving vereist vijf inzetbare spelers, stadion, trainingsveld en medische zorg vóór dag 18.</p>'+
  (removed?'<ul>'+removed+'</ul>':'')+(dates.length?'<h4>Seizoen '+dates[0]+'</h4><ul>'+list(dates[0])+'</ul>'+archive:'')+'</details>';
}
function formGuide31(rows,fixtures){
 const games=fixtures.filter(f=>f.sc).sort((a,b)=>a.day-b.day);
 if(!games.length)return '';
 return '<details class="guide31"><summary>Vorm per club · laatste vijf</summary><small>Nieuwste rechts · winst, gelijk of verlies</small>'+rows.map(r=>{
  const games5=games.filter(f=>f.h===r.id||f.a===r.id).slice(-5);
  return btn('clubview:'+esc(r.id),crest(byId[r.id])+'<span>'+esc(name(r.id))+'</span>'+games5.map(f=>{
   const i=f.h===r.id?0:1,d=f.sc[i]-f.sc[1-i],key=f.forfeit14?.double||d<0?'V':d>0?'W':'G';
   return '<b class="g'+key+'" aria-label="'+esc(name(f.h)+' '+f.sc.join('–')+' '+name(f.a))+'">'+key+'</b>';
  }).join(''),'formrow31');
 }).join('')+'</details>';
}
function standingsHtml(rows,tier=null){
 const marks=new Map(),club=w.teams[rows[0]?.id],nation=club?.country;
 const hasRelegation=tier<3||tier===3&&nation&&division(w,nation,4).length>=2;
 const K=modWorldCompetitions,rank=tier!=null&&!w.custom?ranking(w).findIndex(x=>x.country===nation):-1;
 let tickets=[];
 if(rank>=0){
  // The cup may be won below the top flight. Before the final tables,
  // always project from division one, not from the table being viewed.
  if(Object.keys(K.initialCo).every(c=>w.pyramid?.[c]))tickets=K.qualifying28(w);
  else{
   const first=tier===0?rows:standings(w,nation,0);
   const field=K.europeanCandidates44(w,nation,first.map(r=>r.id),w.winners?.[nation]);
   tickets=K.tickets(field.order,rank,field.cup);
  }
 }
 const legend={title:'Kampioen',up:'Direct omhoog',play:'Promotieplay-off',drop:'Degradatieplay-off',down:'Direct omlaag',cl:'Champions League',el:'Europa League',co:'Conference League'};
 const body=rows.map((r,i)=>{
  const cs=[];
  if(tier!=null&&!w.custom){
   if(!i){cs.push('title');if(tier>0)cs.push('up')}
   if(i===1&&tier>0)cs.push('play');
   if(hasRelegation&&i===6)cs.push('drop');
   if(hasRelegation&&i===7)cs.push('down');
   const e=tickets.findIndex(ids=>ids.includes(r.id));if(e>=0)cs.push(['cl','el','co'][e]);
  }
  for(const key of cs)marks.set(key,legend[key]);
  const own=r.id===w.owner21?.active||!w.unemployed20&&r.id===w.club;
  const desc=cs.map(k=>legend[k]).join(' · ');
  return '<tr class="'+(own?'my22':'')+'"><td aria-label="'+(i+1)+' '+esc(desc)+'"><span class="rank22">'+cs.map(k=>'<i class="pos22 '+k+'"></i>').join('')+(i+1)+'</span></td><td>'+btn('clubview:'+esc(r.id),crest(byId[r.id])+'<span>'+esc(name(r.id))+'</span>'+(r.decided21?' ✓':''),'tableclub')+'</td><td>'+r.gp+'</td><td>'+r.gf+'–'+r.ga+'</td><td><strong>'+r.pts+'</strong>'+(r.deduction?'<small class="loss11" aria-label="Puntenaftrek '+r.deduction+'">−'+r.deduction+'</small>':'')+'</td></tr>';
 }).join('');
 return '<table class="stand22"><thead><tr><th>#</th><th>Club</th><th>G</th><th>V–T</th><th>Pt</th></tr></thead><tbody>'+body+'</tbody></table><div class="legend22">'+[...marks].map(([key,title])=>'<span><i class="pos22 '+key+'"></i>'+title+'</span>').join('')+'</div>'+
 (rows.some(r=>r.shared21!=null)?quiet('Volledig gelijkstaande clubs staan voorlopig in deze volgorde.'):'')+
 (tier!=null&&!w.custom?rows.filter(r=>r.deduction).map(r=>'<button class="deduct11" data-act="toezicht11:club:'+r.id+'"><span>'+esc(name(r.id))+' · '+(r.pts+r.deduction)+' − '+r.deduction+' = '+String(r.pts).replace('-', '−')+' pt</span><strong>Besluit ›</strong></button>').join('')+placementLedger11(nation,tier):'');
}
function break15(){return 7+Math.max(161,...w.fixtures.filter(f=>!['intl','friendly'].includes(f.type)).map(f=>f.day))}
function matchCard21(f,pending,derby){
 const club=id=>w.teams[id]||byId[id];
 const h=club(f.h),a=club(f.a);
 const league=!w.custom&&f.type==='league'&&h&&a&&h.division===a.division&&h.country===a.country&&h.division<4;
 const rows=league?standings(w,h.country,h.division):[];
 const team=id=>{
  const t=club(id),i=rows.findIndex(r=>r.id===id),r=rows[i];
  const info=r?.gp?'<span class="league21">'+(r.shared21!=null?'Gedeeld '+r.shared21+'e':(i+1)+'e')+' · '+r.pts+' pt</span>':'';
  const face=crest(t||byId[id],'ticket-crest')+'<b>'+esc(name(id))+'</b>'+info;
  return !w.custom&&w.teams[id]?.roster?btn('clubview:'+id,face,'look21'):'<div>'+face+'</div>';
 };
 const place=f.h===w.club?'Thuis':f.a===w.club?'Uit':'Duel';
 const date=pending?'Vandaag':f.day===w.day+1?'Morgen':dateLabel(w,f.day);
 return '<div class="fixture-ticket"><div class="ticket-date"><span>'+esc(derby||fixtureName(f))+'</span><b>'+date+'</b></div><div class="fixture-pair">'+team(f.h)+'<small class="ground21">'+place+'</small>'+team(f.a)+'</div></div>';
}

function shortText14(f,a){
 return '<p class="danger">'+esc(name(f.h))+' · '+a.available[0]+' inzetbaar<br>'+esc(name(f.a))+' · '+a.available[1]+' inzetbaar</p><p>'+esc(a.reason)+'</p>'
}
function moment31(t,label,line){
 return '<div class="moment31">'+crest(t)+'<small>'+esc(label)+'</small><h2>'+esc(t?.name)+'</h2><p>'+esc(line)+'</p></div>';
}
function dashboard31(next){
 const t=me(),rank=t.division<4?standings(w,t.country,t.division):[],index=rank.findIndex(x=>x.id===t.id),entry=rank[index];
 const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length,hurt=t.roster.filter(p=>p.injuredUntil>w.day);
 const b=boardReport(w),offers=modWorldIncoming.all28(w),out=w.offers.filter(o=>o.state==='counter');
 const asks=t.roster.filter(p=>p.rel21?.ask),due=w.day<=26?26:end16(w);
 const items=[];
 const add=(act,text,urg=false)=>items.push(btn(act,'<span>'+esc(text)+'</span> ›','task31'+(urg?' now31':'')));
 if(w.private21?.invite)add('go15:Bestuur:Overleg','De voorzitter wil je spreken',true);
 if(modUiCoachFinance.settlements(w).length)add('go15:Trainer:Vermogen','Schikkingsvoorstel beoordelen',true);
 if(windowOpen(w)&&due-w.day<=3)add('go15:Transfers:Markt',w.day===due?'Transferdeadline vandaag':'Transferdeadline op '+dateLabel(w,due),w.day===due);
 if(out.length)add('go15:Transfers:Tegenbod',out.length+' tegenbod(en) · t/m '+dateLabel(w,Math.min(...out.map(o=>o.expires))),out.some(o=>o.expires===w.day));
 const pre=t.roster.filter(p=>preDue42(w,t,p)!=null);
 if(pre.length)add('go15:Transfers:Ontvangen','Voorcontract van elders · '+pre.map(p=>p.name).join(', '),true);
 if(offers.length>1)add('go15:Transfers:Ontvangen',offers.length+' biedingen ontvangen',offers.some(o=>o.until===w.day));
 if(fit<7||hurt.length)add('go15:Selectie:Fitheid',fit+' inzetbaar'+(hurt.length?' · geblesseerd: '+hurt.map(p=>p.name).join(', '):''),fit<5);
 if(!w.custom&&!t.insolvent22){
  const next=modWorldRecruitment.registration43(w,t);
  if(next.available<7||!next.venue)add('go15:Selectie:Planning','Inschrijving S'+next.year+' · '+next.available+' inzetbaar verwacht'+(!next.venue?' · controleer voorzieningen':''),next.missing>0||!next.venue);
 }
 if(asks.length)add(asks.length===1?'talk20:'+esc(asks[0].id):'go15:Selectie:Kleedkamer',asks.length===1?asks[0].name+' wil je spreken':asks.length+' gespreksverzoeken');
 const exp=t.roster.filter(p=>!p.loan&&p.contract===1&&!modWorldMarket.agreement14(w,p));
 if(exp.length&&end16(w)-w.day<=16)add('go15:Geld:Contracten',exp.length+' aflopende contracten');
 const alerts=items.length?'<div class="tasks31">'+items.join('')+'</div>':'';
 const stat=(act,label,value)=>btn(act,'<small>'+label+'</small><b>'+esc(value)+'</b>','stat31');
 const stats='<section class="pulse31">'+stat('go15:Competities:'+(t.division===4?'Wachtkamer':''),'Stand',entry?.gp?(entry.shared21||index+1)+'e · '+entry.pts+' pt':t.division===4?'Wachtkamer':'–')+
 stat('go15:Selectie:Fitheid','Inzetbaar',fit+' / '+t.roster.length)+stat('go15:Bestuur:Bestuur','Vertrouwen',b.trust+' / 100')+stat('go15:Geld:Overzicht','Clubkas',cash(t.cash))+
 '<div>'+jump('Tactiek','Opstelling',ico('tactics')+' Tactiek')+jump('Selectie','Kleedkamer',ico('team')+' Kleedkamer')+'</div></section>';
 return {alerts,stats};
}
function careerGuide(){
 const step=guideStep;
 if(!Number.isInteger(step)||step<0||step>4||w.custom||w.unemployed20||isOwnerDesk42())return '';
 const [heading,text,route]=[
  ['Je eerste schot','Trek een eigen schijf terug en laat los. Verder trekken geeft meer kracht. Schuif terug naar het begin om te annuleren. De lijn toont je richting.',''],
  ['Je opstelling','Kies vijf spelers. Sleep ze op het veld en bevestig als je tevreden bent.',['Tactiek','Opstelling','Opstelling bekijken']],
  ['Je eerste duel','Kijk in je agenda wanneer je speelt. Bij de aftrap kies je zelf spelen of simuleren.',['Kalender','Agenda','Agenda bekijken']],
  ['Je selectie','Controleer de inschrijving en wie er vertrekt. Je hebt minstens vijf inzetbare spelers nodig.',['Selectie','Planning','Planning bekijken']],
  ['Je geld','De kas is wat je nu hebt. Het verwachte saldo kan nog veranderen. Als trainer bespreek je geld met het bestuur.',['Geld','Overzicht','Financiën bekijken']]
 ][step];
 return '<aside class="careerGuide" aria-label="Korte uitleg"><small>Wegwijs · '+(step+1)+' van 5</small><h3>'+heading+'</h3><p>'+text+'</p><div class="actions">'+
  (route?jump(...route):'')+btn('guideNext',step===4?'Klaar':'Volgende tip','primary')+(step<4?btn('guideSkip','Overslaan','tiny'):'')+'</div></aside>';
}
function overview(){
 const next=w.fixtures.filter(f=>!f.sc&&owned(f)).sort((a,b)=>a.day-b.day)[0],pending=ownPending(w);
 const shortage=pending&&modWorldCareer.shortage14(w,pending);
 const action=shortage?shortText14(pending,shortage)+btn('csim','Reglement toepassen','primary'):pending?btn('cplay','Zelf spelen','primary')+btn('csim','Simuleren')+btn('prep','Kies je vijf')+btn('opposition','Analysecentrum'):!w.finished?btn('advance',next?'Naar wedstrijd  ›':'Doorgaan  ›','primary')+btn('nextday',w.day>=end16(w)?'Seizoen afronden':!w.custom&&w.day>=break15()?'Naar seizoenseinde':'Eén dag verder')+(next?btn('opposition','Analysecentrum'):''):w.custom?'':btn('season','Nieuw seizoen →','primary')+btn('jobs','Trainersmarkt');
 const title=w.finished?'Seizoen afgerond':next?.ko&&next?.stage===5&&['cup','euro'].includes(next.type)?'Finale · '+fixtureName(next):next?.type==='playoff'?'Promotieduel':next?.tie21?'Beslissingsduel':pending?'Wedstrijddag':next?'Volgende wedstrijd':w.day>=157?'Interlands en clubzaken':'Kalender';
 const results=w.fixtures.filter(f=>f.sc&&f.type==='league'&&[f.h,f.a].includes(w.club)).sort((a,b)=>a.day-b.day).slice(-5);
 const form=results.length?'<div class="recent-form"><span>Competitievorm</span>'+results.map(f=>{
  const side=f.h===w.club?0:1,delta=f.sc[side]-f.sc[1-side],mark=delta>0?'W':delta<0||f.forfeit14?.double?'V':'G';
  return '<b class="form-'+mark+'" title="'+esc(name(f.h)+' '+f.sc.join('–')+' '+name(f.a))+'">'+mark+'</b>';
 }).join('')+'</div>':'';
 const story=fixtureStories(w,next)[0];
 const focusSide=next?.h===w.club?0:1;
 const stakeText=next&&(fixtureStakes(w,next)?.[focusSide]?.label||modWorldStakes.matchContext(w,next)?.[focusSide]?.label);
 const nextStake=next?.type==='league'&&stakeText?stakeText.replace(/^Nr[.] [0-9]+ tegen nr[.] [0-9]+(?: · )?/,'').replace(/^./,x=>x.toUpperCase()):stakeText;
 const derby=modUiRivalry.label(w,next);
 const subtitle=next?matchCard21(next,pending,derby):'<p class="muted">'+(w.finished?'De eindstand is beschikbaar.':'De volgende tegenstander volgt na de loting.')+'</p>';

 const invite=w.invitation?panel(w.invitation.until===w.day?'Vandaag reageren · oefenduel':'Uitnodiging voor een oefenduel','<div class="row">'+crest(byId[w.invitation.club])+'<div class="grow"><b>'+esc(name(w.invitation.club))+'</b><small>'+dateLabel(w,w.invitation.day)+' · reageren t/m '+dateLabel(w,w.invitation.until)+'</small></div></div><div class="actions">'+btn('invite:yes','Inplannen','primary')+btn('invite:no','Afwijzen')+'</div>'):'';
 const recap=w.finished?'':quiet(w.custom?'Stopt bij je volgende duel.':w.day>=157?'Eindrondes vanaf '+dateLabel(w,finals16(w))+' · afsluiting op '+dateLabel(w,end16(w))+'.':pending?'':'Je stopt onderweg bij belangrijk nieuws.');
 const desk=w.custom?{alerts:'',stats:''}:dashboard31(next);
 return (w.invitation?.until===w.day?invite:'')+desk.alerts+notice(w,me(),true)+(w.custom?'':planning14.alert(w))+contractOffer(w)+careerGuide()+(w.incoming?panel('Transferbod',esc(name(w.incoming.buyer))+' biedt '+cash(w.incoming.price)+' voor '+esc(w.incoming.name)+'<div class="actions">'+btn('openbids','Bekijk bod','primary')+'</div>','accent'):'')+'<div class="grid">'+panel(title,subtitle+(story?'<p class="match-story"><b>'+esc(story.label)+'</b> '+esc(story.text)+'</p>':'')+(nextStake?'<p class="match-stake">'+esc(nextStake)+'</p>':'')+form+'<div class="actions">'+action+'</div>'+recap,'accent upcoming21')+desk.stats+(w.invitation?.until===w.day?'':invite)+panel(w.custom?'Competitie':'Clubhuis','<div class="metrics">'+metric('Beste vijf',me().roster.length<5?'–':quality(me()).toFixed(1).replace('.',','))+metric('Trainer',me().manager)+(w.custom?'':metric('Selectie',me().roster.length))+'</div><p class="muted">'+(w.custom?w.custom.length+' deelnemers · heen en terug':'Bestuursdoel · '+esc(modWorldBoard.clubObjective(w).goals[0].label))+'</p><div class="actions">'+(w.custom?'':jump('Scout','Jeugd','Jeugd')+jump('Wereld','Nieuws','Wereldnieuws'))+btn('rulesworld','Spelbeheer','tiny')+'</div>')+'</div>'+(!w.custom?panel('Inbox',mailbox(w,'Alles',true)):'');
}
