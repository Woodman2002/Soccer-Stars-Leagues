// ui/licensing.js
const modUiLicensing=(()=>{
const {esc,btn,crest}=modUiShared;
const {cash}=modUiShared;
const {report11,agree11}=modWorldLicence;
const free=q=>['ok','clear','restored'].includes(q.action);
const severity=q=>free(q)||q.action==='agreement'?'calm11':['drop','bankrupt','refuse','ban','points'].includes(q.action)?'danger11':'attention11';
function stamp(q,w=q){
 const period=q.year===w.year?w:w.history?.find(h=>h.year===q.year);
 const aug16=q.aug16??period?.aug16??(q.year===w.lastAug16);
 return 'S'+q.year+' · '+modWorldCareer.dateLabel({year:q.year,aug16},q.day);
}
const precise11=n=>modUiShared.cash(n/1000);
// A coach earns a fixed annual sum. Payroll rounds the cumulative
// entitlement in whole euros. Across 52 full weeks the remainder is
// paid one euro at a time, never as the same rounded weekly amount.
function weeklySchedule49(annual){
 if(!Number.isFinite(annual)||annual<=0||!Number.isSafeInteger(Math.round(annual*1000)))return '';
 const euros=Math.round(modWorldDeals.accrual10(annual,1)*1000);
 const base=Math.floor(euros/52),extra=euros%52;
 return (52-extra)+' × '+precise11(base)+(extra?' en '+extra+' × '+precise11(base+1):'');
}
function scale11(annual,coach=false){
 if(!Number.isFinite(annual)||annual<=0||!Number.isSafeInteger(Math.round(annual*1000)))return '';
 const n=annual*1000;
 const weekly=coach?'<span>Volledig loonjaar</span><b>'+weeklySchedule49(annual)+'</b>':'<span>Per week</span><b>'+precise11(n/52)+'</b>';
 return '<div class="scale11"><div>'+weekly+'</div><div><span>Gemiddeld per maand</span><b>'+precise11(n/12)+'</b></div><div><span>Per seizoen</span><b>'+cash(annual)+'</b></div></div>';
}
function salary11(annual,label='Salaris per periode'){
 return detail(label,scale11(annual)+'<p>Voor een volledig seizoen van 52 loonweken. Het maandgemiddelde is het seizoensbedrag gedeeld door 12. De club betaalt per week en rondt af op hele euro’s.</p>');
}
function bindSalary11(el){
 if(!el)return;
 const box=document.createElement('div');
 box.className='salaryPreview11';
 box.setAttribute('aria-live','polite');
 (el.closest('label')||el).after(box);
 const update=()=>{box.innerHTML=el.validity.valid?scale11(el.valueAsNumber/1000,true):''};
 el.addEventListener('input',update);update();
}
const amount=(label,n,alert=false)=>n==null?'':'<div class="amount11"><span>'+esc(label)+'</span><b'+(alert?' class="loss11"':'')+'>'+cash(n)+'</b></div>';
const detail=(label,content,open=false)=>'<details class="fold11"'+(open?' open':'')+'><summary>'+esc(label)+'</summary>'+content+'</details>';
const micro=(label,value,alert=false)=>'<div><small>'+esc(label)+'</small><b'+(alert?' class="loss11"':'')+'>'+esc(value)+'</b></div>';
const pair=(...html)=>'<div class="pair11">'+html.join('')+'</div>';
const symbol='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v6q0 7-8 11Q4 18 4 11V5zM8 11h2l1-3 2 7 1-4h2"/></svg>';
const action=(id,label,prominent=false)=>btn(id,label,prominent?'primary':'tiny');
// A target in a recovery plan, a hearing and the annual licence decision
// are three different events. Never calculate a bankruptcy date here.
function review46(w,t){
 const d=t.deadline22;
 return !t.insolvent22&&d?.year===w.year&&d.day>=w.day&&d.day<=end16(w)?d.day:null;
}
const date46=(w,day)=>modWorldCareer.dateLabel(w,day)+' · dag '+day;
function status46(t,q,caution=false){
 if(t.insolvent22)return 'Faillissement';
 if(q.ban)return 'Transferverbod';
 // A points deduction survives restoration of the spending rights. Show
 // any current restriction alongside the separate annual decision.
 if(t.watch11?.level>=2&&['points','drop','refuse'].includes(q.action))
  return modWorldLicence.licenceText(t.watch11)||q.title;
 if(q.level>=2)return q.title;
 if(q.arrears)return 'Loon nog niet betaald';
 if(q.overdraft&&q.liquidity44?.backed)return 'Roodstand gedekt';
 if(caution||q.level===1||q.liquidity44?.shortage||q.overdraft||q.deficit)return 'Let op je betalingen';
 return 'Geen beperking';
}
function payWindow49(w,x){
 return Number.isInteger(x?.day)&&x.day>=w.day&&w.day<end16(w)?
  't/m de loonronde op '+modWorldCareer.dateLabel(w,x.day):'';
}
function shortage46(w,x){
 const period=payWindow49(w,x);
 const when=period?' '+period:x.bankEnd44!=null?' bij de jaarovergang':'';
 return (x.awaitingEntry44?'Zonder inschrijving verwacht de bank een tekort':'Tekort volgens de bank')+
  when+' · '+cash(x.shortage);
}
// The annual decision, the weekly review and the licence fee run on
// different dates. A negative budget is not a decision on admission.
function licence346(w,t){
 const l=t.licence;
 const year=l?.year===w.year+1?w.year+1:w.year;
 const state=(title,tone,detail)=>({year,title,tone,detail});
 if(t.insolvent22||t.withdrawn22===w.year)return state('Failliet','negative346','De club is dit seizoen uit de competitie genomen.');
 if(l?.year!==year||!l.action){
  return state('Geen besluit','warning346','Er is geen jaarbesluit geregistreerd voor dit seizoen. De bond beoordeelt de licentie voor het volgende seizoen bij de jaarafsluiting.');
 }
 const detail=modWorldLicence.licenceText(l);
 if(l.action==='bankrupt')return state('Failliet','negative346',detail);
 if(l.action==='refuse')return state('Hoger niveau geweigerd','negative346',detail);
 if(l.action==='drop')return state('Degradatie','negative346',detail);
 if(l.action==='points')return state(l.points?'−'+l.points+(l.points===1?' punt':' punten'):'Onder toezicht','negative346',detail);
 if(free(l))return state('In orde','positive346',detail||'Bij de jaarcontrole is geen maatregel opgelegd.');
 return state('Met voorwaarden','warning346',detail||'Bekijk het besluit van de bond in het register.');
}
// Registration is a separate check. An otherwise healthy team can miss
// the squad or facilities requirement, or enter the waiting competition.
function licenceLine347(w,t){
 const l=licence346(w,t);
 const entry=t.insolvent22||t.withdrawn22===w.year?'Teruggetrokken':
  t.founded21?.wait42===w.year?'Opbouwjaar':
  w.registered42===w.year?(t.pending22?'Niet ingeschreven':'Ingeschreven'):
  t.pending22?'Nog niet ingeschreven':'Controle volgt';
 return '<p class="licence346"><b>Licentie · S'+l.year+' · '+esc(l.title)+'</b><br>'+esc(l.detail)+
  '<br><b>Inschrijving · S'+w.year+' · '+entry+'</b></p>';
}
function decision46(w,t,q){
 const title=status46(t,q),review=review46(w,t),cap=t.watch11?.level||0;
 const sport={points:'Puntenaftrek',drop:'Verplichte degradatie',refuse:'Hogere licentie geweigerd'}[q.action];
 const amount=q.liquidity44?.shortage;
 let why=q.arrears?'De club moet nog '+cash(q.arrears)+' aan loon betalen.':
  q.overdraft&&q.liquidity44?.backed?'De komende rekeningen zijn gedekt. De club betaalt wel rente.':
  q.overdraft?'De club staat '+cash(q.overdraft)+' rood. De bank ziet nog te weinig zekerheid.':
  amount?shortage46(w,q.liquidity44)+'.':
  q.deficit?'De club komt dit seizoen naar verwachting '+cash(q.deficit)+' tekort.':'';
 let effect=q.ban?'Verkopen mag. Kopen, huren en transfervrije spelers halen mag nu niet.':
  cap>=5?'Geen nieuwe koopsom, tekengeld, extra loon of bouwproject. Eerdere afspraken blijven gelden.':
  cap===4?'Geen extra loon of nieuw bouwproject. Een betaling kan alleen binnen de vrije ruimte.':
  cap===3?(q.maxWage!=null?'Voor een betaling en extra jaarloon samen is maximaal '+cash(q.maxWage)+' beschikbaar.':'De bond beperkt de ruimte voor betalingen en extra loon.'):
  cap===2?'Dit is een waarschuwing. Er is geen extra uitgavenlimiet opgelegd.':
  q.level===1&&!q.liquidity44?.backed?'De bond volgt de betalingen. Er geldt geen extra uitgavenlimiet.':
  'De bond legt geen extra uitgavenlimiet op.';
 if(q.arrears&&!q.ban&&cap<5)effect='Zolang er loon openstaat, mag de club geen extra loon of transfersom afspreken.';
 if(cap>=3||q.ban)effect+=' Ook een eerste profcontract voor een eigen jeugdspeler moet wachten.';
 if(t.insolvent22){
  why='';
  effect=t.founded21?'De club houdt op te bestaan.':'De club kan dit seizoen niet verder. Volgend seizoen volgt een doorstart in de wachtkamer.';
 }else if(sport){
  const decision=q.action==='points'?(q.points?'De aftrek van '+q.points+' competitiepunt'+(q.points===1?'':'en')+' blijft gelden.':'De bond houdt de club extra in de gaten.'):
   q.action==='refuse'?'De club kreeg geen toestemming voor een hoger niveau of Europees voetbal.':'De bond heeft de club een niveau teruggezet.';
  effect=decision+' '+effect;
 }
 let when='';
 if(!t.insolvent22){
  if(review)when='<b>Nieuwe beoordeling · '+date46(w,review)+'</b>'+
   (review===end16(w)?'De bond beslist bij de jaarafsluiting.':'Probeer vóór die dag de achterstand te verkleinen.')+
   ' Alleen als herstel niet haalbaar blijkt, kan de club failliet gaan.';
  else if(w.finished||w.day===end16(w))when='<b>Bij de jaarafsluiting</b>De bond bekijkt of de club volgend seizoen mag meedoen en op welk niveau.';
  else if(q.restricted||q.arrears||t.watch11){
   const next=7*Math.max(1,Math.ceil((w.day+Number(w.prepared===w.day))/7));
   when=next<end16(w)?'<b>Volgende weekcontrole · '+date46(w,next)+'</b>':'<b>Jaarafsluiting · '+date46(w,end16(w))+'</b>';
   if(q.restricted||q.arrears)when+='Na betaling kijkt de bond al vóór de volgende marktronde opnieuw.';
   if(q.deadline>=w.day&&q.deadline)when+='<small>Streefdatum · '+date46(w,q.deadline)+'. De maatregel stopt niet vanzelf.</small>';
  }else when='<b>Licentie voor volgend seizoen</b>De bond controleert bij de jaarafsluiting of de club mag meedoen. Dit gaat automatisch.';
 }
 return '<div class="besluit46"><h2>'+symbol+esc(title)+'</h2>'+
   (why?'<p>'+why+'</p>':'')+'<p>'+effect+'</p>'+
   (when?'<div class="moment46">'+when+'</div>':'')+'</div>';
}
// The licence decision is public. Payment plans, forecasts, available
// collateral and exact contract headroom belong to the authorised desk.
function publicStatus49(q){
 const {ban,restricted,points,deadline}=q;
 return {ban,restricted,points,deadline,level:q.level>=2?q.level:0,
  title:q.level>=2?q.title:'Geen beperking',action:q.level>=2?q.action:'ok'};
}
function notice(w,t,shortcut=false,report=null,caution=false){
 if(w.custom||!t)return '';
 report??=report11(w,t);
 const q=modWorldDeals.controls42(w,t)?report:publicStatus49(report);
 if(shortcut&&!caution&&q.level<2&&!q.arrears&&!q.uncovered&&!q.deficit&&!q.liquidity44?.shortage)return '';
 return btn((w.club===t.id&&!w.unemployed20?'go15:Geld:Toezicht':'toezicht11:club:'+esc(t.id)),
  symbol+'<span><small>Financieel toezicht · '+esc(t.name)+'</small><b>'+esc(status46(t,q,caution))+'</b>'+
  (q.arrears?'<span>Loonachterstand · '+cash(q.arrears)+'</span>':
   q.liquidity44?.shortage?'<span>'+shortage46(w,q.liquidity44)+'</span>':
   q.deficit?'<span>Verwacht tekort aan het eind van dit seizoen · '+modUiShared.estimateCash(q.deficit)+'</span>':'')+
  (review46(w,t)?'<span>Nieuwe beoordeling · '+date46(w,review46(w,t))+'</span>':'')+'</span><i>›</i>','notice11 '+severity(q));
}
const riskPanel=(w,t)=>notice(w,t);
function collateral44(r){
 return (r.cancel44?amount('Terug bij opzegging bouw na kosten',r.cancel44)+
  amount('Extra verkoopbaar na opzegging',r.freed44)+
  '<p>De vergoeding neemt af tijdens de bouw. Na de helft vervalt het gewone opzeggingsrecht. Opzegging en verkoop zijn aparte besluiten.</p>':'')+
  (r.stalled44?'<p>De club betaalt sinds de verplichte degradatie nog steeds te laat. Een schatting van de spelerswaarde is nu onvoldoende. Een uitvoerbaar bod kan nog wel meetellen.</p>':'')+
  (r.listed44?'<p>Andere clubs tonen interesse in '+r.interest44+' van je '+r.listed44+' aangeboden spelers. Bij een lagere vraagprijs verwachten we minder opbrengst. Het verschil is '+cash(r.discount44)+'. Belangstelling is geen bod.</p>':'')+
  (r.secured44?amount('Netto uit depot bij overdracht op dag '+r.delivery44,r.secured44)+
   '<p>De koper heeft gestort. Het bedrag komt alleen vrij bij de overdracht en is nu niet beschikbaar.</p>':'');
}
function hearing43(r){
 if(!r)return '';
 return '<h3>Bij de licentiecontrole</h3>'+amount('Te weinig om nu alles te betalen',r.shortfall)+
  amount('Vorderingen en krediet',r.near+r.credit)+amount('Verkoopbare gebouwen',r.property)+
  amount('Geschatte netto spelerswaarde',r.players)+collateral44(r)+
  (r.stalled44&&r.supported44!=null&&r.eligible44!=null?amount('Daarvan meegeteld door een haalbaar bod',r.supported44):'')+
  amount(r.annual?'Ruimte na vaste lasten':'Resterende vaste ontvangsten',r.receipts)+
  amount('Mogelijke dekking',r.eligible44??(r.stalled44?r.total-r.players:r.total))+amount('Tekort na afwikkeling',r.finalShortfall)+
  '<p>De bond weegt mogelijke verkoopopbrengsten mee. Een koper, tijdige betaling en voldoende overblijvende spelers zijn onzeker. Premies voor een nog te keuren promotie tellen niet mee.</p>';
}
function estate11(x,w=x){
 const legacy=x.paid11==null;
 return detail(x.name+' · '+(x.closed?'Opgeheven':'Doorstart')+' · '+stamp(x,w),
 '<p>De oorspronkelijke aandelen zijn vervallen zonder vergoeding.'+(x.stake11?' Je bezat '+x.stake11+'% van de club.':'')+'</p>'+
 (x.stake11?amount('Verloren inleg',x.basis11,true):'')+
 amount('Roodstand en onbetaald loon',x.unpaid)+amount('Waarvan trainersloon',x.unpaidCoach)+amount('Waarvan spelersloon',x.unpaidPlayers11)+amount('Openstaand krediet',x.debt)+
 (x.players!=null?'<div class="amount11"><span>Vrijgegeven spelers</span><b>'+x.players+'</b></div>':'')+
 amount('Verkoop gebouwen dit seizoen',x.liquidation)+amount('Geïnde termijnen',x.received)+
 (legacy?'':amount('Erkende vorderingen',x.claims11)+amount('Betaald aan schuldeisers',x.paid11)+amount('Niet voldaan',x.unpaid11,x.unpaid11>0))+
 hearing43(x.review43)+(x.closed?'':amount('Herstartlening',x.loan)));
}
function affected(w){
 const clubs=new Set(Object.keys(w.owner21?.portfolio||{}));
 if(!w.unemployed20)clubs.add(w.club);
 for(const x of w.estates22||[])if(x.stake11>0)clubs.add(x.id);
 return id=>clubs.has(id);
}
function headline11(w,personal=false){
 const rows=w.decisions11;
 if(!rows?.length)return '';
 const follows=personal?affected(w):null;
 const record=rows.findLast(x=>personal?follows(x.id):x.year===w.year);
 if(!record)return '';
 return btn('toezicht11:register:'+(personal?'mine':'all'),symbol+'<span><small>Licentiecommissie · '+stamp(record,w)+'</small><b>'+esc(record.name)+' · '+esc(record.title)+'</b></span><i>›</i>','notice11 '+severity(record));
}
function ordered11(rows){
 return rows.slice().reverse().sort((a,b)=>b.year-a.year||b.day-a.day);
}
// A financial measure can end while the sporting ruling survives.
// Use the original publication order for two decisions on the same day.
// A filter can hide a later release. Always read the complete register.
const spending49=q=>['warning','plan','oversight','limit','ban','clear','agreement'].includes(q.action);
function term49(w,t,q){
 if(!spending49(q)||q.action==='agreement'||q.action==='clear')return '';
 const list=w.decisions11||[],start=list.indexOf(q);
 if(start>=0)for(let i=start+1;i<list.length;i++){
  const n=list[i];
  if(n.id!==q.id||n.action==='agreement')continue;
  if(n.action==='clear')return 'Toezicht beëindigd op '+stamp(n,w)+' · dag '+n.day+'.';
  return 'Volgende uitspraak op '+stamp(n,w)+' · dag '+n.day+' · '+esc(n.title)+'.';
 }
 if(!t||t.insolvent22)return '';
 if(q.action==='ban'?modWorldLicence.banned(t,w.year):t.watch11?.action===q.action){
  const next=review46(w,t);
  return 'Nog van kracht.'+(next!=null?' Herbeoordeling op '+date46(w,next)+'.':'');
 }
 return '';
}
function record11(w,q,showClub=true){
 const t=w.teams[q.id],term=term49(w,t,q);
 const who=showClub?'<strong>'+esc(q.name||t?.name)+'</strong>':'';
 const link=showClub&&t?action('toezicht11:club:'+esc(q.id),'Huidig rapport'):'';
 return '<article class="record11 '+severity(q)+'"><div>'+ (showClub&&t?crest(t):'')+
  '<div><small>'+stamp(q,w)+' · dag '+q.day+(showClub?' · '+esc(q.country):'')+'</small>'+who+'<b>'+esc(q.title)+'</b></div></div>'+
  '<p>'+esc(q.reason)+'</p>'+(term?'<small>'+term+'</small>':'')+(q.effective?'<small>Van kracht in seizoen '+q.effective+'</small>':'')+(q.points?'<span>−'+Math.abs(q.points)+' competitiepunt'+(Math.abs(q.points)===1?'':'en')+'</span>':'')+link+'</article>';
}
function disciplinaryList(w,country){
 if(w.custom)return '';
 const rows=ordered11((w.decisions11||[]).filter(q=>q.country===country&&q.year===w.year));
 return (rows.length?detail('Besluiten van de bond · '+rows.length,rows.slice(0,5).map(x=>record11(w,x)).join('')):'')+
  action('toezicht11:land:'+esc(country),'Licentieregister · '+esc(country));
}
function loanEntry49(q){
 const e=q.entry49;
 if(!e)return '';
 const when=e.remaining===0?'vandaag':modWorldCareer.dateLabel(e,e.day);
 const players=e.gap?e.gap+(e.gap===1?' inzetbare speler':' inzetbare spelers'):'';
 const missing=e.missing.map(k=>modWorldFacilities.buildings[k]).join(' · ');
 const timing=e.remaining===0?'De bond telt na de laatste reacties van vandaag.':
  'Nog '+e.remaining+(e.remaining===1?' dag':' dagen')+' tot de controle.';
 return '<section class="loanEntry49"><h4>Inschrijving · '+esc(when)+'</h4>'+
  '<p>'+esc(timing)+(players?' Waarschijnlijk '+esc(players)+' te weinig.':'')+
  (missing?' '+esc(missing)+(e.blocked?' niet tijdig klaar.':' nog nodig.'):'')+'</p>'+
  '<p>Raming eind S'+e.year+' na rente en aflossing, zonder nieuwe spelers</p>'+
  (e.blocked?'':amount('Met inschrijving',e.entered,e.entered<0))+
  amount('Zonder inschrijving',e.absent,e.absent<0)+'</section>';
}
function agreement11(t,p){
 return '<section class="control11 agreements11"><div class="kicker11">Overbruggingslening</div><h3>'+esc(t.name)+'</h3>'+
 pair(micro('Je leent',cash(p.amount)),micro('Aantal jaren',p.term))+
 amount('Roodstand vóór opname',p.overdraft)+amount('Loonachterstand',p.salary)+
 (p.entry49?amount('Kas na betaling',p.entry49.liquid):'')+
 amount('Eerste aflossing · S'+p.year,p.due)+amount('Leenrente · S'+p.year,p.interest)+amount('Opgebouwde roodstandsrente',p.overdraftInterest||null)+
 amount('Totale leenrente',p.totalInterest)+amount('Totaal terug te betalen',p.amount+p.totalInterest)+loanEntry49(p)+
 '<p>De bank rondt de lening naar boven af op hele duizenden euro’s en rekent 5,5% rente per seizoen. De club betaalt het openstaande loon direct. Eerder opgebouwde roodstandsrente blijft verschuldigd.</p>'+
 '<p>De lening komt ten laste van de club. Opname lost een structureel tekort niet op.</p><div class="moves11">'+action('toezicht11:sign:'+esc(t.id),'Akkoord met '+cash(p.amount),true)+action('close','Annuleren')+'</div></section>';
}
function plan11(q,w,t){
 if(q.level<3||!q.deadline&&!q.initial)return '';
 const progress=Math.min(100,Math.max(0,Math.round(q.progress||0)));
 return '<section class="progress11"><div><b>Daling van het tekort</b><strong>'+progress+'%</strong></div>'+
 '<progress aria-label="Voortgang financieel herstel" value="'+progress+'" max="100"></progress>'+
 '<small>Vanaf '+stamp({year:t.watch11?.sinceYear||w.year,day:q.started},w)+'</small>'+
 (q.deadline&&!review46(w,t)?'<p>Streefdatum · '+date46(w,q.deadline)+'. De bond kijkt naar het werkelijke herstel. Op deze datum vervalt de maatregel niet vanzelf.</p>':'')+
 (q.initial?amount('Tekort bij aanvang',q.initial)+amount('Huidig tekort',Math.max(q.shortfall,q.deficit))+
 '<p>De bond bekijkt zowel het directe tekort als het verwachte saldo aan het eind van het seizoen. Het grootste tekort telt mee voor het herstel.</p>':'')+'</section>';
}
function measures11(q){
 const items=(q.ban?'<b>Transferverbod</b>':q.maxFee!=null?amount(q.maxWage>0?'Eenmalige betaling en extra jaarloon samen':'Maximale betaling bij aankoop',q.arrears?0:q.maxFee):'')+
  (q.points?'<b>−'+Math.abs(q.points)+' competitiepunt'+(Math.abs(q.points)===1?'':'en')+'</b>':'');
 return items?'<div class="measures11">'+items+'</div>':'';
}
function shareholder49(w,t){
 const stake=w.owner21?.portfolio?.[t.id];
 const issue=modWorldDeals.issue11(w,t);
 return (stake?detail('Je belang van '+stake.pct+'%','<p>Bij faillissement vervallen je aandelen zonder vergoeding. De club kan je privérekening niet zelf aanspreken.</p>'):'')+
  (issue?'<h3>Nieuwe aandelen</h3><p>De club zoekt '+cash(issue.cost)+' bij een minderheidsinvesteerder. Jouw belang kan van '+issue.held+'% naar '+issue.pct+'%. De volledige inleg gaat naar de club.</p>'+action('toezicht11:issue:'+esc(t.id),'Uitgifte beoordelen'):'');
}
function recovery11(w,t,q){
 const own=modWorldFinance.human9(w,t);
 const coach=!w.unemployed20&&w.club===t.id&&!modWorldDeals.ownerOnly21(w);
 const arrangement=own&&q.shortfall>0&&!w.finished&&!t.insolvent22?agree11(w,t):null;
 const trouble=q.arrears||q.shortfall&&!q.liquidity44?.backed||q.deficit||q.liquidity44?.shortage||q.restricted||q.level===2;
 const controls=t.insolvent22||(!trouble&&!own)||w.finished?'':(arrangement?.ok?action('toezicht11:quote:'+esc(t.id),'Regeling bekijken',true):'')+
  (own?action('go15:Eigendom:Organisatie','Kapitaal en krediet')+action('go15:Eigendom:Beleid','Clubbudgetten'):'')+
  (coach?action('go15:Selectie:Contracten','Spelers en lonen')+action('go15:Bestuur:Accommodatie','Accommodatie'):own?action('go15:Eigendom:Spelers','Spelersmarkt'):'');
 const x=t.arrangement11;
 return '<section class="reg11">'+
  (trouble&&!t.insolvent22?'<h3>Herstelmogelijkheden</h3><p>'+
   (q.restricted?'Voor opheffing moet de club het loon betalen, uit het rood komen en de termijnen van vandaag kunnen betalen. ':'')+
   (q.arrears?'Zodra er geld beschikbaar is, betaalt de club openstaand loon automatisch. ':'')+
   (coach&&!w.finished?'Je kunt spelers aanbieden of bij verlenging een lager loon proberen af te spreken. ':'')+
   (own?'Je kunt geld storten of het budget aanpassen.':coach&&!w.finished?'Het bestuur beslist over leningen.':'')+'</p>':'')+
  (arrangement?'<p>'+(arrangement.ok?'De bank biedt een lening van '+cash(arrangement.amount)+' aan. Bekijk eerst de kosten.':esc(arrangement.reason))+'</p>':'')+
  (controls?'<div class="moves11">'+controls+'</div>':'')+
  shareholder49(w,t)+
  (x?'<p>Laatste overbruggingslening · '+stamp(x,w)+' · '+cash(x.amount)+'</p>':'')+'</section>';
}
function deadline44(w,t,includeEntry=false){
 if(w.custom||!t||t.insolvent22||t.outside42||!w.strength?.[t.country])return '';
 const list=modWorldFinance.paymentCalendar43(w,t);
 const urgent=list.find(s=>s.first),event=urgent?.first||list[0]?.events.find(x=>x.kind==='pay');
 if(!event)return '';
 const reason={pay:'loonronde',close:'afrekening',invoice:'termijnen of licentie',opening:'beginsaldo na de rekeningen van die dag'};
 const date=fullDay49(w,(urgent||list[0]).year,event.day)+' · '+reason[event.kind];
 const entry=includeEntry&&modWorldCompetitions.registrationBudget43(w,t);
 return '<p><b>'+(urgent?'Eerste minstand in de raming':'Volgende loonronde')+'</b><br>'+date+' · '+cash(event.cash)+
  (urgent?'<br>Zonder nog te innen transfertermijnen en extra kredietruimte. De bank telt wél de tijdig betaalbare termijnen mee bij de eerstvolgende loonronde. Een minstand is geen betalingsachterstand. De verwachte kaartverkoop telt pas mee bij de afrekening.':'')+'</p>'+
  (entry?'<p>Inschrijving · '+fullDay49(w,entry.year,17)+'<br>'+(entry.later?'Vast saldo vóór lonen':'Verwacht saldo aan het eind van het seizoen')+
   ' zonder deelname '+cash(entry.later?entry.absent.net:entry.absent.closing)+', met deelname '+
   cash(entry.later?entry.entered.net:entry.entered.closing)+'. De lopende contracten blijven gelden.</p>':'');
}
// Keep the bank balance, payment date and annual result separate.
function profit44(h,t){
 const b=h.club===t.id?h.finance:h.heritage42?.[t.id]?.ledger;
 const n=h.profit44?.[t.id]??b?.balance9?.profit??
  (t.ledger?.year===h.year&&!t.ledger.preEntry11?t.ledger.balance9?.profit:null);
 return Number.isFinite(n)?n:null;
}
// A signed instalment need not arrive before payroll. The bank's
// accepted total is the only amount to add. Do not assign a partial
// payment to an individual debtor unless that payment has been booked.
// The fee is posted once on the first day after the season opens.
// The calendar also needs the fee before payroll is calculated.
function licenceEvent49(w,t,salaries){
 if(w.custom||w.finished||(!salaries&&w.day>1))return null;
 const n=(salaries||modWorldFinance.shortTerm42(w,t)).licence;
 return n>0?{day:1,name:'Licentiekosten',n}:null;
}
function paymentEvents49(w,t,x){
 const F=modWorldFinance,end=end16(w);
 if(x?.day==null||w.day>=end)return null;
 const salaries=F.shortTerm42(w,t);
 const arrears=modWorldCoachFinance.arrears45(w,t);
 const due=f=>f.year===w.year?(f.day??1):f.year<w.year?w.day:null;
 const bills=(w.globe20?.bills||[]).filter(f=>(f.to===t.id||f.from===t.id&&!f.estate22)&&
  due(f)!=null&&F.billDue29(w,f)).sort((a,b)=>due(a)-due(b));
 const invoices=bills.filter(f=>f.to===t.id&&due(f)<=x.day);
 const total=invoices.reduce((sum,f)=>sum+f.amount,0);
 const postponed=modWorldCoachFinance.held45(w,t,x.day);
 const acquisitions=F.round9(x.obligations-salaries.total+postponed-total);
 const events=[];
 const add=(day,name,n,reserved=true)=>{if(n>0)events.push({day:Math.max(day,w.day),name,n,reserved})};
 add(w.day,'Loonachterstand',arrears);
 const licence=licenceEvent49(w,t,salaries);
 if(licence)add(licence.day,licence.name,licence.n,false);
 for(const f of invoices)add(due(f),'Transfertermijn',f.amount);
 add(modWorldLoans.optionDay14(w),'Verplichte overname',acquisitions);
 for(const x of t.unpaid22||[]){
  const q=x.settlement34;
  if(q?.dueYear===w.year&&q.dueDay>=w.day&&q.dueDay+1<=salaries.day)
   add(q.dueDay+1,'Vergoeding zonder akkoord',x.amount);
 }
 // shortTerm42 contains the cumulative amount up to the following
 // payday. A save taken before today's run may still owe both weeks.
 // Keep today's wages on their own date, exactly once.
 const D=modWorldDeals,totalPay=F.round9(salaries.coach+salaries.players);
 const portion=D.portion11(w),week=Math.round(52*portion);
 let current=0;
 if(week&&w.day<x.day&&D.payDay11(w,week)===w.day){
  const c=t.id===w.club&&!w.unemployed20&&w.private21?.contract?.club===t.id?w.private21.contract:t.boss20?.deal21;
  const coach=c?.club===t.id?D.dueSalary10(w,c,portion):0;
  const players=Math.max(0,F.round9(F.signedPayroll43(w,t,w.day,portion)-(t.flows?.playerCost11||0)));
  current=F.round9(coach+players);
  add(w.day,'Loonronde',current,false);
 }
 add(x.day,'Loonronde',F.round9(totalPay-current),false);
 events.sort((a,b)=>a.day-b.day);
 const first=events.filter(e=>events[0].day===e.day);
 const summary=F.round9(first.reduce((sum,e)=>sum+e.n,0));
 return {salaries,arrears,due,bills,invoices,events,first,summary};
}
function payments49(w,t,x){
 const detail49=paymentEvents49(w,t,x);
 if(!detail49)return '';
 const {salaries,arrears,due,bills,invoices,events,first,summary}=detail49;
 const F=modWorldFinance;
 const same=new Set(first.map(e=>e.name));
 const when=!first.length?'':(same.size>1?'Samen te betalen':first[0].name)+' · '+
  (first[0].day<=w.day?'nu te betalen':date46(w,first[0].day));
 const transfers=bills.filter(f=>f.from===t.id);
 const onTime=transfers.filter(f=>due(f)<=x.day).reduce((sum,f)=>sum+f.amount,0);
 const later=transfers.filter(f=>due(f)>x.day);
 const difference=F.round9(onTime-x.claims);
 const extra=(difference>0?amount('Onvoldoende gedekte vorderingen',difference,true):'')+
  (later.length?amount('Pas na de loonronde',later.reduce((sum,f)=>sum+f.amount,0)):'');
 const part=(title,n)=>n?amount(title,n):'';
 const explanation=part('Spelersloon',salaries.players)+part('Trainersloon',salaries.coach)+
  (events.length?'<p>Betalingen tot en met de loonronde</p>'+
   events.map(e=>amount(date46(w,e.day)+' · '+e.name,e.n)).join(''):'')+
  (invoices.length?'<p>De volgende transfertermijnen zijn al inbegrepen.</p>'+
    invoices.map(f=>amount(date46(w,Math.max(w.day,due(f)))+' · '+(f.estate22?'boedel':w.teams[f.from]?.name||'tegenpartij'),f.amount)).join(''):'')+
  (transfers.length?'<p>Te ontvangen volgens de afspraken. Alleen wat de afzender tijdig kan betalen telt voor de bank mee.</p>'+
    transfers.map(f=>amount(date46(w,Math.max(w.day,due(f)))+' · '+(w.teams[f.to]?.name||'tegenpartij'),f.amount)).join('')+
    extra+amount('Door de bank meegeteld',x.claims):'')+
  '<p>Een mogelijke verkoop, premie of voorwaardelijke termijn biedt nog geen dekking. Een betaling kan op dezelfde datum als de loonronde vallen.</p>';
 return '<div class="payments49">'+(summary?amount(when,summary,!!arrears):'')+
  detail('Wat moet wanneer betaald zijn?',explanation)+'</div>';
}
function liquidity44(w,t,q){
 const x=q.liquidity44;
 if(!x||t.insolvent22)return '';
 const history=(w.history||[]).slice(0,3).map(h=>{
  const result=profit44(h,t);
  return amount('Resultaat boekjaar S'+h.year,result,result<0);
 }).join('');
 const until=x.day==null||w.day>=end16(w)?'Afgesloten loonperiode':'Tot de loonronde op '+fullDay49(w,w.year,x.day);
 const status=q.arrears?'Achterstallig loon':x.shortage?'Betalingen nog niet gedekt':q.cash<0&&x.backed?'Gedekte roodstand':x.backed?'Betalingen gedekt':'Dekking controleren';
 const current=q.current44;
 return '<section class="reg11 liquidity44"><h3>'+status+'</h3>'+
  '<p>'+until+'. '+(q.arrears?'De club is al loon verschuldigd. ':x.shortage?'Een positief banksaldo kan te klein zijn voor de komende rekeningen. ':x.backed?'Er is genoeg geld voor de eerstvolgende betalingen. ':'')+
   'De bond beoordeelt het herstelvermogen van deze club. Roodstand of verlies alleen leidt niet tot faillissement.</p>'+
  (w.day<18&&x.shortage?'<p>De bank telt alleen zeker geld mee. Zolang je inschrijving niet vaststaat, telt het bestuur soms al inkomsten mee die de bank nog weglaat.</p>':'')+
  payments49(w,t,x)+amount('Bankstand nu',q.cash)+
  amount('Vaste ontvangsten',x.receipts)+amount('Termijnen die je nog kunt innen',x.claims)+
  amount('Lonen en andere verplichtingen',-x.obligations)+amount('Saldo na deze betalingen',x.secured,x.secured<0)+
  (x.shortage?amount('Nog te dekken',x.shortage,true):'')+
  detail('Rood staan',amount('Extra ruimte om te betalen',x.line)+
   (x.line?amount('Bankstand inclusief extra ruimte',x.room):'')+
   '<p>'+(x.reason?esc(x.reason)+' ':'')+'De club betaalt 4% rente op jaarbasis over de werkelijke roodstand. Er komt geen geld bij op de rekening. Een nieuw loon, andere verplichting of sanctie kan de betaalruimte beperken.</p>',!!x.line)+
  detail('Kan de club dit volhouden?',amount('Wat er per seizoen overblijft',x.structural,x.structural<0)+
   amount('Saldo aan het eind van het seizoen na reserveringen',x.yearEnd44,x.yearEnd44<0)+
   (x.bankEnd44!=null&&x.bankEnd44!==x.yearEnd44?amount('Zonder nog voorwaardelijke rechten',x.bankEnd44,x.bankEnd44<0):'')+
   history+
   '<p>We vergelijken de verwachte inkomsten en kosten zonder het geld waarmee je het seizoen begon. Een negatieve raming wijst op risico als dit zo doorgaat. Een werkelijk verlies staat in het afgesloten boekjaar. De kas kan ook door een lening of investering veranderen.</p>'+
   (current?amount('Mogelijke dekking bij tussentijdse beoordeling',current.total)+
    (current.forced44?amount('Waarvan pas na gedwongen bouwstop en verkoop',current.forced44):'')+
    '<p>Deze raming omvat ook nog onverkochte bezittingen. De opbrengst is onzeker en nog niet beschikbaar voor een aankoop.</p>':''),x.yearEnd44<0||!!current?.forced44)+'</section>';
}
function publicReport49(w,t,q,rows,estates){
 const current=publicStatus49(q);
 const history=(w.history||[]).slice(0,3).map(h=>{
  const result=profit44(h,t);
  return amount('Resultaat boekjaar S'+h.year,result,result<0);
 }).join('');
 const publication=rows.slice(0,6).map(x=>record11(w,x,false)).join('')||'<p>Er zijn geen besluiten over deze club gepubliceerd.</p>';
 return '<div class="dossier11"><section class="control11 '+severity(current)+'"><div class="mast11">'+crest(t)+
  '<div><div class="kicker11"><span>Openbaar clubrapport</span> <span>'+stamp(w)+'</span></div><strong>'+esc(t.name)+'</strong></div></div>'+
  decision46(w,t,current)+'</section><section class="reg11">'+amount('Clubkas',t.cash,t.cash<0)+
  licenceLine347(w,t)+history+'<p>De lopende begroting en betaalafspraken zijn alleen zichtbaar bij je eigen club.</p>'+
  shareholder49(w,t)+publication+estates.map(x=>estate11(x,w)).join('')+action('toezicht11:history:'+esc(t.id),'Open licentieregister')+'</section></div>';
}
function clubReport11(w,t){
 if(w.custom||!t)return '';
 const q=report11(w,t),r=ordered11((w.decisions11||[]).filter(x=>x.id===t.id)),estates=(w.estates22||[]).filter(x=>x.id===t.id);
 if(!modWorldDeals.controls42(w,t))return publicReport49(w,t,q,r,estates);
 const costs=amount('Lening',q.debt)+amount('Jaarlijkse aflossing',q.service)+amount('Rente',q.interest)+amount('Transfertermijnen t/m volgend seizoen',q.due)+
  amount('Vorderingen op andere clubs',q.claims)+amount('Boekwaarde bezittingen',q.assets)+amount('Eigen vermogen',q.equity,q.equity<0)+
  amount('Verkoopbare gebouwen',q.recovery43.property)+amount('Doorlopende, verkoopbare contracten · '+q.recovery43.contracts,q.recovery43.players)+collateral44(q.recovery43)+
  '<p>De geschatte spelerswaarde houdt rekening met afkoopsommen en doorverkooprechten. Zonder akkoord en betaling komt er geen geld binnen. Na verkoop kan de club spelers tekortkomen.</p>';
 const book=t.ledger?.year===w.year?t.ledger:t.flows;
 const payroll=amount('Vaste inkomsten ontvangen',book?.fixed11||0)+amount('Sponsorgeld ontvangen',book?.sponsor20||0)+amount('Spelersloon dit seizoen',book?.playerCost11||0)+amount('Spelersloon betaald',book?.playerPaid11||0)+amount('Spelersloon open',q.playerDue,q.playerDue>0)+
  amount('Trainersloon betaald',book?.coachPaid11||0)+amount('Trainersloon open',q.coachDue,q.coachDue>0)+
  (q.settlement45?amount('Ontslagvergoeding in overleg',q.settlement45)+'<p>Houd het hele bedrag vrij. Als er geen akkoord komt, betaalt de club de volledige vergoeding.</p>':'')+
  '<p>De club betaalt elke loonweek. Op de verkorte spelkalender passen 52 loonweken in een seizoen. Betaalde bedragen kunnen ook aflossingen van oude loonachterstanden bevatten.</p>';
 const report='<section class="control11 '+severity(q)+'"><div class="mast11">'+crest(t)+'<div><div class="kicker11"><span>Financieel toezicht</span> <span>'+stamp(w)+'</span></div><strong>'+esc(t.name)+'</strong></div></div>'+
 decision46(w,t,q)+
 pair(micro('Clubkas',cash(q.cash),q.cash<0),micro('Loonachterstand',cash(q.arrears),q.arrears>0))+'</section>';
 const closed=modWorldFinance.closed11(w,t);
 const bond=amount(closed?'Kas na openstaande lonen en vergoedingen':'Eindkas volgens de bond',q.forecast,q.forecast<0);
 const estimate=closed?null:modWorldFinance.budgetForecast(w,t).closing;
 const comparison=Number.isFinite(estimate)&&Math.abs(estimate-q.forecast)>.0009?
  amount('Eindkas volgens de begroting',estimate,estimate<0)+
  '<p>De bond rekent voorzichtiger. Opbrengsten van nog uit te voeren verkopen tellen nog niet mee. De bond kan ook geld vrijhouden voor lonen en terugbetalingen.</p>':'';
 const figures='<p>'+esc(q.reason)+'</p>'+measures11(q)+
  amount('Nodig voor openstaand loon en roodstand',q.shortfall)+
  bond+
  deadline44(w,t,true)+plan11(q,w,t);
 return '<div class="dossier11">'+report+recovery11(w,t,q)+'<section class="reg11">'+
  licenceLine347(w,t)+
  detail('Bedragen en betaaldata',figures)+'</section>'+liquidity44(w,t,q)+'<section class="reg11">'+
 detail('Loonbetalingen · S'+w.year,payroll,q.arrears>0)+
 detail('Dekking van betalingen',amount('Roodstand',q.overdraft)+amount('Vrije kas na lonen',q.available)+amount('Nodig voor loon en roodstand',q.shortfall)+amount('Inbaar op korte termijn',q.near)+amount('Kredietruimte volgens de bond',q.credit)+amount('Ongedekt tekort',q.uncovered,q.uncovered>0)+
  '<p>De bond onderzoekt termijnen, ontvangsten en krediet. Deze bedragen kunnen ook in de dekking tot de volgende loonronde zitten. Tel ze niet op. De bank beoordeelt een aanvraag apart.</p>',q.uncovered>0)+
 detail('Bezittingen en verplichtingen',costs)+
 detail('Vooruitzichten',amount('Vaste inkomsten en sponsoring',q.income)+amount('Terugkerende kosten',q.expenses)+amount('Ruimte na vaste lasten',q.recurring,q.recurring<0)+bond+comparison+
  '<p>De ruimte na vaste lasten houdt ook rekening met al verdiende wedstrijdinkomsten en aflossingen.</p>'+
  '<p>Eerdere seizoenen met financiële problemen · '+q.repeat+'</p>')+
 detail('Besluiten bij deze club · '+r.length,(t.licence?.action!=='bankrupt'?hearing43(t.licence?.review43):'')+(r.length?r.slice(0,6).map(x=>record11(w,x,false)).join(''):'<p>Voor deze club zijn geen besluiten geregistreerd.</p>')+estates.map(x=>estate11(x,w)).join('')+
  action('toezicht11:history:'+esc(t.id),'Open licentieregister'))+
 detail('Hoe beoordeelt de bond een club?','<p>Een licentie is toestemming om mee te doen. Bij de jaarafsluiting kijkt de bond naar het volgende seizoen. Je hoeft geen aanvraag te doen of naar de zitting te gaan.</p>'+
  '<p>De bond controleert de selectie en de voorzieningen apart. De jaarlijkse bijdrage geeft geen recht op deelname.</p>'+
  '<p>De bond kijkt naar betaalbaarheid, eerder herstel, inkomsten en bezittingen. De wekelijkse toets kan tot een maatregel leiden. Na betaling beoordeelt de bond de beperking opnieuw vóór de volgende marktronde. Een sportieve straf blijft geldig. Een lening die de club kan aflossen hoeft geen gevolgen te hebben.</p><p>Bij oplopende tekorten kan de bond een herstelplan eisen, uitgaven beperken of transfers verbieden. Bij de jaarafsluiting kan langdurige of herhaalde wanbetaling met een structureel tekort leiden tot puntenaftrek in het nieuwe seizoen. De bond rekent één punt per begonnen week aan ongedekte jaarlasten, maximaal zes punten. Bij verder uitblijvend herstel kan een hogere of Europese licentie vervallen en daarna kan verplichte degradatie volgen.</p>'+
  '<p>Bij faillissement verliezen aandeelhouders hun belang. Een zelf opgerichte club houdt op te bestaan.</p>'+
  '<p>Een oorspronkelijke club maakt het volgende seizoen een doorstart in de wachtkamer. Ze krijgt dan eenmalig zeven lokale semiprofs met een jaarcontract. Hun startrating ligt tussen 25 en 39, gemiddeld rond 32. De gewone loonregels gelden. Daarna regelt de club zelf verlengingen en vervangers.</p>')+'</section></div>';
}
return {status46,licence346,licenceLine347,payWindow49,shortage46,loanEntry49,licenceEvent49,paymentEvents49,spending49,publicStatus49,review46,profit44,deadline44,weeklySchedule49,scale11,salary11,bindSalary11,disciplinaryList,notice,riskPanel,clubReport11,headline11,ordered11,record11,affected,agreement11,estate11};
})();
