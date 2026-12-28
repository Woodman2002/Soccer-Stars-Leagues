// ui/licensing.js
const modUiLicensing=(()=>{
const {esc,btn,crest}=modUiShared;
const {cash}=modUiShared;
const {report11,agree11}=modWorldLicence;
const free=q=>['ok','clear','restored'].includes(q.action);
const severity=q=>free(q)||q.action==='agreement'?'calm11':['drop','bankrupt','refuse','ban','points'].includes(q.action)?'danger11':'attention11';
const stamp=q=>'S'+q.year+' · '+modWorldCareer.dateLabel(q,q.day);
const precise11=n=>modUiShared.cash(n/1000);
function scale11(annual){
 if(!Number.isFinite(annual)||annual<=0||!Number.isSafeInteger(Math.round(annual*1000)))return '';
 const n=annual*1000;
 return '<div class="scale11"><div><span>Per week</span><b>'+precise11(n/52)+'</b></div><div><span>Gemiddeld per maand</span><b>'+precise11(n/12)+'</b></div><div><span>Per seizoen</span><b>'+cash(annual)+'</b></div></div>';
}
function salary11(annual,label='Salaris per periode'){
 return detail(label,scale11(annual)+'<p>Voor een volledig seizoen van 52 loonweken. Het maandgemiddelde is het seizoensbedrag gedeeld door 12. De club betaalt per week en rondt af op hele euro’s.</p>');
}
function bindSalary11(el,factor=1){
 if(!el)return;
 const box=document.createElement('div');
 box.className='salaryPreview11';
 box.setAttribute('aria-live','polite');
 (el.closest('label')||el).after(box);
 const update=()=>{box.innerHTML=scale11(Number(el.value)*factor)};
 el.addEventListener('input',update);update();
}
const amount=(label,n,alert=false)=>n==null?'':'<div class="amount11"><span>'+esc(label)+'</span><b'+(alert?' class="loss11"':'')+'>'+cash(n)+'</b></div>';
const detail=(label,content,open=false)=>'<details class="fold11"'+(open?' open':'')+'><summary>'+esc(label)+'</summary>'+content+'</details>';
const micro=(label,value,alert=false)=>'<div><small>'+esc(label)+'</small><b'+(alert?' class="loss11"':'')+'>'+esc(value)+'</b></div>';
const pair=(...html)=>'<div class="pair11">'+html.join('')+'</div>';
const symbol='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v6q0 7-8 11Q4 18 4 11V5zM8 11h2l1-3 2 7 1-4h2"/></svg>';
const action=(id,label,prominent=false)=>btn(id,label,prominent?'primary':'tiny');
function notice(w,t,shortcut=false){
 if(w.custom||!t)return '';
 const q=report11(w,t);
 if(shortcut&&q.level<2&&!q.arrears&&!q.uncovered&&!q.deficit&&!q.liquidity44?.shortage)return '';
 return btn((w.club===t.id&&!w.unemployed20?'go15:Geld:Toezicht':'toezicht11:club:'+esc(t.id)),
  symbol+'<span><small>Financieel toezicht · '+esc(t.name)+'</small><b>'+(q.level===1?'Houd de betalingen in de gaten':esc(q.title))+'</b>'+
  (q.arrears?'<span>Loonachterstand · '+cash(q.arrears)+'</span>':q.liquidity44?.shortage?'<span>'+(q.liquidity44.awaitingEntry44?'Zonder inschrijving verwacht de bank een tekort':'Tekort volgens de bank')+(q.liquidity44.day?' op dag '+q.liquidity44.day:'')+' · '+cash(q.liquidity44.shortage)+'</span>':q.deadline?'<span>Hersteltermijn tot '+stamp({year:w.year+Number(!!w.finished&&q.deadline<w.day),day:q.deadline})+'</span>':q.deficit?'<span>Verwacht tekort · '+cash(q.deficit)+'</span>':'')+'</span><i>›</i>','notice11 '+severity(q));
}
const riskPanel=(w,t)=>notice(w,t);
function collateral44(r){
 return (r.cancel44?amount('Terug bij opzegging bouw na kosten',r.cancel44)+
  amount('Extra verkoopbaar na opzegging',r.freed44)+
  '<p>De vergoeding neemt af tijdens de bouw. Na de helft vervalt het gewone opzeggingsrecht. Opzegging en verkoop zijn aparte besluiten.</p>':'')+
  (r.stalled44?'<p>De wanbetaling is sinds de verplichte degradatie onafgebroken. De bond rekent de nog onverkochte spelers nu niet meer mee.</p>':'')+
  (r.listed44?'<p>Andere clubs tonen interesse in '+r.interest44+' van je '+r.listed44+' aangeboden spelers. Bij een lagere vraagprijs verwachten we minder opbrengst. Het verschil is '+cash(r.discount44)+'. Belangstelling is geen bod.</p>':'')+
  (r.secured44?amount('Netto uit depot bij overdracht op dag '+r.delivery44,r.secured44)+
   '<p>De koper heeft gestort. Het bedrag komt alleen vrij bij de overdracht en is nu niet beschikbaar.</p>':'');
}
function hearing43(r){
 if(!r)return '';
 return '<h3>Bij de licentiecontrole</h3>'+amount('Opeisbaar tekort',r.shortfall)+
  amount('Vorderingen en krediet',r.near+r.credit)+amount('Verkoopbare gebouwen',r.property)+
  amount('Geschatte netto spelerswaarde',r.players)+collateral44(r)+amount(r.annual?'Positieve exploitatieruimte':'Resterende vaste ontvangsten',r.receipts)+
  amount('Mogelijke dekking',r.stalled44?r.total-r.players:r.total)+amount('Tekort na afwikkeling',r.finalShortfall)+
  '<p>De bond weegt mogelijke verkoopopbrengsten mee. Een koper, tijdige betaling en voldoende overblijvende spelers zijn onzeker. Premies voor een nog te keuren promotie tellen niet mee.</p>';
}
function estate11(x){
 const legacy=x.paid11==null;
 return detail(x.name+' · '+(x.closed?'Opgeheven':'Doorstart')+' · '+stamp(x),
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
 return btn('toezicht11:register:'+(personal?'mine':'all'),symbol+'<span><small>Licentiecommissie · '+stamp(record)+'</small><b>'+esc(record.name)+' · '+esc(record.title)+'</b></span><i>›</i>','notice11 '+severity(record));
}
function ordered11(rows){
 return rows.slice().reverse().sort((a,b)=>b.year-a.year||b.day-a.day);
}
function record11(w,q,showClub=true){
 const t=w.teams[q.id];
 const who=showClub?'<strong>'+esc(q.name||t?.name)+'</strong>':'';
 const link=showClub&&t?action('toezicht11:club:'+esc(q.id),'Huidig rapport'):'';
 return '<article class="record11 '+severity(q)+'"><div>'+ (showClub&&t?crest(t):'')+
  '<div><small>'+stamp(q)+(showClub?' · '+esc(q.country):'')+'</small>'+who+'<b>'+esc(q.title)+'</b></div></div>'+
  '<p>'+esc(q.reason)+'</p>'+(q.effective?'<small>Van kracht in seizoen '+q.effective+'</small>':'')+(q.points?'<span>−'+Math.abs(q.points)+' competitiepunt'+(Math.abs(q.points)===1?'':'en')+'</span>':'')+link+'</article>';
}
function disciplinaryList(w,country){
 if(w.custom)return '';
 const rows=ordered11((w.decisions11||[]).filter(q=>q.country===country&&q.year===w.year));
 return (rows.length?detail('Besluiten van de bond · '+rows.length,rows.slice(0,5).map(x=>record11(w,x)).join('')):'')+
  action('toezicht11:land:'+esc(country),'Licentieregister · '+esc(country));
}
function agreement11(t,p){
 return '<section class="control11 agreements11"><div class="kicker11">Overbruggingslening</div><h3>'+esc(t.name)+'</h3>'+
 pair(micro('Hoofdsom',cash(p.amount)),micro('Jaartermijnen',p.term))+
 amount('Roodstand vóór opname',p.overdraft)+amount('Loonachterstand',p.salary)+
 amount('Eerste aflossing · S'+p.year,p.due)+amount('Leenrente · S'+p.year,p.interest)+amount('Opgebouwde roodstandsrente',p.overdraftInterest)+
 amount('Totale leenrente',p.totalInterest)+amount('Totaal terug te betalen',p.amount+p.totalInterest)+
 '<p>De bank rondt de lening naar boven af op hele duizenden euro’s en rekent 5,5% rente per seizoen. De club betaalt het openstaande loon direct. Eerder opgebouwde roodstandsrente blijft verschuldigd.</p>'+
 '<p>De lening komt ten laste van de club. Opname lost een structureel tekort niet op.</p><div class="moves11">'+action('toezicht11:sign:'+esc(t.id),'Akkoord met '+cash(p.amount),true)+action('close','Annuleren')+'</div></section>';
}
function plan11(q,w,t){
 if(q.level<3||!q.deadline&&!q.initial)return '';
 const progress=Math.min(100,Math.max(0,Math.round(q.progress||0)));
 return '<section class="progress11"><div><b>Financieel herstel</b><strong>'+progress+'%</strong></div>'+
 '<progress aria-label="Voortgang financieel herstel" value="'+progress+'" max="100"></progress>'+
 '<small>Vanaf '+stamp({year:t.watch11?.sinceYear||w.year,day:q.started})+(q.deadline?' · Tot '+stamp({year:w.year+Number(!!w.finished&&q.deadline<w.day),day:q.deadline}):'')+'</small>'+
 (q.initial?amount('Tekort bij aanvang',q.initial)+amount('Huidig tekort',Math.max(q.shortfall,q.deficit))+
 '<p>De bond bekijkt zowel het directe tekort als het verwachte saldo aan het eind van het seizoen. Het grootste tekort telt mee voor het herstel.</p>':'')+'</section>';
}
function measures11(q){
 const items=(q.ban?'<b>Transferverbod</b>':q.maxFee!=null?amount('Ruimte voor transfers',q.maxFee):'')+
  (q.maxWage!=null?amount('Extra jaarloon toegestaan',q.maxWage):'')+
  (q.points?'<b>−'+Math.abs(q.points)+' competitiepunt'+(Math.abs(q.points)===1?'':'en')+'</b>':'');
 return items?'<div class="measures11">'+items+'</div>':'';
}
function recovery11(w,t,q){
 const own=modWorldFinance.human9(w,t);
 const coach=!w.unemployed20&&w.club===t.id&&!modWorldDeals.ownerOnly21(w);
 const stake=w.owner21?.portfolio?.[t.id];
 const issue=modWorldDeals.issue11(w,t);
 const arrangement=own&&q.shortfall>0&& !t.insolvent22?agree11(w,t):null;
 const trouble=q.shortfall||q.deficit||q.liquidity44?.shortage||q.level>=2;
 const controls=t.insolvent22||!trouble&&!own?'':(arrangement?.ok?action('toezicht11:quote:'+esc(t.id),'Regeling bekijken',true):'')+
  (own?action('go15:Eigendom:Organisatie','Kapitaal en krediet')+action('go15:Eigendom:Beleid','Clubbudgetten'):'')+
  (coach?action('go15:Geld:Contracten','Spelers en lonen')+action('go15:Bestuur:Accommodatie','Accommodatie'):own?action('go15:Eigendom:Spelers','Spelersmarkt'):'');
 const x=t.arrangement11;
 return '<section class="reg11">'+
  (stake?'<p>Je bezit <b>'+stake.pct+'%</b> van deze club. Bij faillissement vervallen je aandelen zonder vergoeding. De club kan je privérekening niet zelf aanspreken.</p>':'')+
  (trouble&&!t.insolvent22?'<h3>Herstelmogelijkheden</h3><p>'+
   (q.restricted?'Voor opheffing van een bestaande maatregel moeten het vervallen loon en de roodstand zijn betaald en de opeisbare termijnen gedekt zijn. De bond controleert dat vóór de volgende marktronde. ':'')+
   (q.arrears?'Openstaand loon blijft verschuldigd. ':'')+
   (q.deficit?'Verkoop spelers, verlaag de loonlast bij aflopende contracten en stel investeringen uit. ':'')+
   (q.shortfall&&!q.deficit&&!q.liquidity44?.backed?'De verwachte inkomsten zijn nog niet beschikbaar om nu te betalen. ':'')+
   (own?'Je kunt zelf kapitaal storten.':coach?'Het bestuur beslist over financiering.':stake?'Alleen de meerderheidsaandeelhouder mag een regeling sluiten.':'')+'</p>':'')+
  (arrangement?'<p>'+(arrangement.ok?'De bank biedt '+cash(arrangement.amount)+' aan om het directe tekort op te vangen.':esc(arrangement.reason))+'</p>':'')+
  (issue?'<h3>Nieuwe aandelen</h3><p>De club zoekt '+cash(issue.cost)+' bij een minderheidsinvesteerder. Jouw belang kan van '+issue.held+'% naar '+issue.pct+'%. De volledige inleg gaat naar de club.</p>'+action('toezicht11:issue:'+esc(t.id),'Uitgifte beoordelen'):'')+
  (controls?'<div class="moves11">'+controls+'</div>':'')+
  (x?'<p>Laatste overbruggingslening · '+stamp(x)+' · '+cash(x.amount)+'</p>':'')+'</section>';
}
function deadline44(w,t,includeEntry=false){
 if(w.custom||!t||t.insolvent22||t.outside42||!w.strength?.[t.country])return '';
 const list=modWorldFinance.paymentCalendar43(w,t);
 const urgent=list.find(s=>s.first),event=urgent?.first||list[0]?.events.find(x=>x.kind==='pay');
 if(!event)return '';
 const reason={pay:'loonronde',close:'afrekening',invoice:'termijnen of licentie',opening:'openstaande verplichtingen'};
 const date='S'+(urgent||list[0]).year+' · dag '+event.day+' · '+reason[event.kind];
 const entry=includeEntry&&modWorldCompetitions.registrationBudget43(w,t);
 return '<p><b>'+(urgent?'Eerste verwachte tekort':'Volgende loonronde')+'</b><br>'+date+' · '+cash(event.cash)+
  (urgent?'<br>Dit is de ruimte na betaling. Nog onzekere recettes tellen pas mee bij de afrekening.':'')+'</p>'+
  (entry?'<p>Inschrijving S'+entry.year+' · dag 17<br>'+(entry.later?'Vast saldo vóór lonen':'Verwacht saldo aan het eind van het seizoen')+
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
function liquidity44(w,t,q){
 const x=q.liquidity44;
 if(!x||t.insolvent22)return '';
 const history=(w.history||[]).slice(0,3).map(h=>{
  const result=profit44(h,t);
  return amount('Resultaat boekjaar S'+h.year,result,result<0);
 }).join('');
 const until=x.day==null?'Afgesloten loonperiode':'Tot de loonronde op dag '+x.day;
 const status=q.arrears?'Achterstallig loon':x.shortage?'Betalingen nog niet gedekt':q.cash<0&&x.backed?'Gedekte roodstand':x.backed?'Betalingen gedekt':'Dekking controleren';
 const current=q.current44;
 return '<section class="reg11 liquidity44"><h3>'+status+'</h3>'+
  '<p>'+until+'. '+(q.arrears?'De club is al loon verschuldigd. ':x.shortage?'Een positief banksaldo kan te klein zijn voor de komende rekeningen. ':x.backed?'Er is genoeg geld voor de eerstvolgende betalingen. ':'')+
   'De bond beoordeelt het herstelvermogen van deze club. Roodstand of verlies alleen leidt niet tot faillissement.</p>'+
  (w.day<18&&x.shortage?'<p>De bank telt alleen zeker geld mee. Zolang je inschrijving niet vaststaat, telt het bestuur soms al inkomsten mee die de bank nog weglaat.</p>':'')+
  amount('Vaste ontvangsten',x.receipts)+amount('Inbare termijnen',x.claims)+
  amount('Lonen en andere verplichtingen',x.obligations)+amount('Saldo na deze betalingen',x.secured,x.secured<0)+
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
function clubReport11(w,t){
 if(w.custom||!t)return '';
 const q=report11(w,t),r=ordered11((w.decisions11||[]).filter(x=>x.id===t.id)),estates=(w.estates22||[]).filter(x=>x.id===t.id);
 const costs=amount('Lening',q.debt)+amount('Jaarlijkse aflossing',q.service)+amount('Rente',q.interest)+amount('Transfertermijnen t/m volgend seizoen',q.due)+
  amount('Vorderingen op andere clubs',q.claims)+amount('Boekwaarde bezittingen',q.assets)+amount('Eigen vermogen',q.equity,q.equity<0)+
  amount('Verkoopbare gebouwen',q.recovery43.property)+amount('Doorlopende, verkoopbare contracten · '+q.recovery43.contracts,q.recovery43.players)+collateral44(q.recovery43)+
  '<p>De geschatte spelerswaarde houdt rekening met afkoopsommen en doorverkooprechten. Zonder akkoord en betaling komt er geen geld binnen. Na verkoop kan de club spelers tekortkomen.</p>';
 const book=t.ledger?.year===w.year?t.ledger:t.flows;
 const payroll=amount('Vaste inkomsten ontvangen',book?.fixed11||0)+amount('Sponsorgeld ontvangen',book?.sponsor20||0)+amount('Spelersloon dit seizoen',book?.playerCost11||0)+amount('Spelersloon betaald',book?.playerPaid11||0)+amount('Spelersloon open',q.playerDue,q.playerDue>0)+
  amount('Trainersloon betaald',book?.coachPaid11||0)+amount('Trainersloon open',q.coachDue,q.coachDue>0)+
  (q.settlement45?amount('Ontslagvergoeding in overleg',q.settlement45)+'<p>Houd het hele bedrag vrij. Als er geen akkoord komt, betaalt de club de volledige vergoeding.</p>':'')+
  '<p>De club betaalt elke loonweek. Op de verkorte spelkalender passen 52 loonweken in een seizoen. Betaalde bedragen kunnen ook aflossingen van oude loonachterstanden bevatten.</p>';
 const report='<section class="control11 '+severity(q)+'"><div class="mast11">'+crest(t)+'<div><div class="kicker11">Financieel toezicht · '+stamp(w)+'</div><strong>'+esc(t.name)+'</strong></div></div>'+
 '<h2>'+symbol+esc(q.title)+'</h2><p>'+esc(q.reason)+'</p>'+measures11(q)+
 pair(micro('Clubkas',cash(q.cash),q.cash<0),micro('Loonachterstand',cash(q.arrears),q.arrears>0),micro('Direct tekort',cash(q.shortfall),q.shortfall>0),micro('Verwacht saldo aan het eind van het seizoen',cash(q.forecast),q.forecast<0))+
 deadline44(w,t,true)+plan11(q,w,t)+'</section>';
 return '<div class="dossier11">'+report+liquidity44(w,t,q)+recovery11(w,t,q)+'<section class="reg11">'+
 detail('Loonbetalingen · S'+w.year,payroll,q.arrears>0)+
 detail('Dekking van betalingen',amount('Roodstand',q.overdraft)+amount('Vrije kas na lonen',q.available)+amount('Opeisbaar tekort',q.shortfall)+amount('Inbaar op korte termijn',q.near)+amount('Kredietruimte volgens de bond',q.credit)+amount('Ongedekt tekort',q.uncovered,q.uncovered>0)+
  '<p>De bond onderzoekt termijnen, ontvangsten en krediet. Deze bedragen kunnen ook in de dekking tot de volgende loonronde zitten. Tel ze niet op. De bank beoordeelt een aanvraag apart.</p>',q.uncovered>0)+
 detail('Bezittingen en verplichtingen',costs)+
 detail('Vooruitzichten',amount('Vaste inkomsten en sponsoring',q.income)+amount('Terugkerende kosten',q.expenses)+amount('Ruimte na vaste lasten',q.recurring,q.recurring<0)+amount('Verwacht saldo aan het eind van het seizoen',q.forecast,q.forecast<0)+
  '<p>De ruimte na vaste lasten houdt ook rekening met al verdiende wedstrijdinkomsten en aflossingen. Voor het saldo aan het eind van het seizoen tellen we vanaf nu alleen wat er nog binnenkomt en uitgaat mee.</p>'+
  '<p>Eerdere seizoenen met financiële problemen · '+q.repeat+'</p>')+
 detail('Besluiten bij deze club · '+r.length,(t.licence?.action!=='bankrupt'?hearing43(t.licence?.review43):'')+(r.length?r.slice(0,6).map(x=>record11(w,x,false)).join(''):'<p>Voor deze club zijn geen besluiten geregistreerd.</p>')+estates.map(estate11).join('')+
  action('toezicht11:history:'+esc(t.id),'Open licentieregister'))+
 detail('Hoe beoordeelt de bond een club?','<p>De bond kijkt naar betaalbaarheid, eerder herstel, inkomsten en bezittingen. De wekelijkse toets kan tot een maatregel leiden. Na betaling beoordeelt de bond de beperking opnieuw vóór de volgende marktronde. Een sportieve straf blijft geldig. Een lening die de club kan aflossen hoeft geen gevolgen te hebben.</p><p>Bij oplopende tekorten kan de bond een herstelplan eisen, uitgaven beperken of transfers verbieden. Bij de jaarafsluiting kan langdurige of herhaalde wanbetaling met een structureel tekort leiden tot puntenaftrek in het nieuwe seizoen. De bond rekent één punt per begonnen week aan ongedekte jaarlasten, maximaal zes punten. Bij verder uitblijvend herstel kan een hogere of Europese licentie vervallen en daarna kan verplichte degradatie volgen.</p>'+
  '<p>Bij faillissement verliezen aandeelhouders hun belang. Een zelf opgerichte club houdt op te bestaan.</p>'+
  '<p>Een oorspronkelijke club maakt het volgende seizoen een doorstart in de wachtkamer. Ze krijgt dan eenmalig zeven lokale semiprofs met een jaarcontract. Hun startrating ligt tussen 25 en 39, gemiddeld rond 32. De gewone loonregels gelden. Daarna regelt de club zelf verlengingen en vervangers.</p>')+'</section></div>';
}
return {profit44,deadline44,scale11,salary11,bindSalary11,disciplinaryList,notice,riskPanel,clubReport11,headline11,ordered11,record11,affected,agreement11,estate11};
})();
