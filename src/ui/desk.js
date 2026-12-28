// ui/desk.js
const modUiDesk=(()=>{
const {btn,esc,crest,byId}=modUiShared;
const {dateLabel}=modWorldCareer;
const {cash}=modUiShared;
const {overall,value,wage}=modCorePlayers;
const {budgetForecast}=modWorldFinance;

const name=id=>byId[id]?.name||id;
const trainerInvite=msg=>/ nodigt je uit voor een (trainersgesprek|contractverlenging)\./.test(msg);
function contractOffer(w){
 const job=w.jobOffer;
 const open=modWorldCoachTalk.active(w);
 if(open.length)return '<section class="ct34 ctInbox">'+modUiCoachTalk.compact(w,modWorldCoachTalk.offers(w)[0]||open[0])+
   (open.length>1?btn('go15:Trainer:Gesprekken','Alle trainersgesprekken ('+open.length+')','tiny'):'')+'</section>';
 if(!job||(!job.signed&&job.until<w.day))return '';
 const team=w.teams[job.id];
 return '<section class="offer14">'+crest(team)+'<div><small>'+(job.signed?'Volgende werkgever':'Trainersaanbod · t/m '+dateLabel(w,job.until))+'</small><b>'+esc(team.name)+'</b><small>'+esc(team.country)+' · '+(team.division===4?'Wachtkamer':'Divisie '+(team.division+1))+'<br>Clubkas '+cash(team.cash)+'</small></div>'+
 (!job.signed?'<div class="actions">'+btn('readjob','Voorcontract bekijken','primary')+btn('jobno','Afwijzen')+'</div>':'')+'</section>';
}
function decision21(w,n){
 if(n.year!==w.year)return null;
 const txt=n.msg,offer=w.incoming,invite=w.invitation,job=w.jobOffer;
 const clubName=id=>w.teams[id]?.name||name(id);
 if(n.loan27?.[4]){
  const [id,club,start,tenant,by]=n.loan27,t=w.teams[tenant];
  const p=t?.roster.find(x=>x.id===id&&x.loan?.start===start);
  const proposal=p&&modWorldLoans.invitation44(w,t,p,3-by);
  if(proposal&&proposal.day===n.day&&club===(by===1?t.id:p.loan.owner))
   return {type:'loan',id:by===1?p.loan.owner:t.id,until:proposal.until};
 }
 if(trainerInvite(txt)){
  const r=modWorldCoachTalk.active(w).find(x=>x.due===n.day&&
   (txt.startsWith(clubName(x.id)+' nodigt je uit')||x.id===w.club&&txt.startsWith('Het bestuur nodigt je uit')));
  if(r)return {type:'conversation',id:r.id,until:r.until}
 }
 if(invite&&invite.until>=w.day&&txt.startsWith(clubName(invite.club)+' nodigt je uit voor een oefenduel')&&txt.endsWith(dateLabel(w,invite.day)))return {id:invite.club,until:invite.until,type:'invite'};
 if(offer&&offer.until>=w.day&&n.day>=offer.until-6&&txt.startsWith(clubName(offer.buyer)+' ')&&
   (txt.includes(' biedt ')&&txt.endsWith(' voor '+offer.name)||offer.countered&&txt.includes('accepteert je tegenvoorstel')&&txt.endsWith(cash(offer.price))))return {id:offer.buyer,until:offer.until,type:'bid'};
 if(job&&!job.signed&&job.until>=w.day&&n.day>=job.until-5&&txt.startsWith(clubName(job.id)+' ')&&/biedt je een voorcontract|wil je volgend seizoen als trainer/.test(txt))return {id:job.id,until:job.until,type:'job'};
 return null;
}
function noted21(w,n){
 const d=decision21(w,n),date=dateLabel({year:n.year,aug16:n.aug16??w.aug16},n.day);
 let by='',detail='',body=n.msg;
 if(d){
  const t=w.teams[d.id]||byId[d.id];
  by=crest(t)+'<b>'+esc(t?.name||name(d.id))+'</b>';
  detail='<span class="due21">'+(d.until===w.day?'Reageer vandaag':'Reageer uiterlijk '+dateLabel(w,d.until))+'</span>';
  if(d.type==='bid')body='We hebben een bod van '+cash(w.incoming.price)+' op '+w.incoming.name+'.';
  if(d.type==='invite')body='Zullen we op '+dateLabel(w,w.invitation.day)+' een oefenwedstrijd spelen?';
 }else if(official11(n.msg))by='<b>Licentiecommissie</b>';
 else if(n.msg.startsWith('Welkom bij '))by=crest(w.teams[w.club])+'<b>Directie</b>';
 return '<div class="notice21"><div>'+by+'<time>'+(n.year===w.year?'':'S'+n.year+' · ')+date+'</time></div><p>'+esc(body)+'</p>'+detail+'</div>';
}

const official11=text=>/ · (?:S\d+ · )?(Officiële waarschuwing|Verplicht herstelplan|Verscherpt toezicht|Uitgavenbeperking|Transferverbod|Puntenaftrek|Hogere licentie geweigerd|Verplichte degradatie|Faillissement|Toezicht beëindigd|Betalingsregeling)(?: \(−\d+ pt\))?(?: · |$)/i.test(text);
function category(text){
 if(official11(text))return 'Financiën';
 if(trainerInvite(text)||/biedt je een voorcontract|wil je volgend seizoen als trainer|sollicitatie afgewezen|trainersaanbod/i.test(text))return 'Trainer';
 if(/accepteert je tegenvoorstel/.test(text))return 'Transfers';
 if(/^Welkom bij /i.test(text))return 'Bestuur';
 if(/^Bestuur|^Trainer ·/i.test(text))return 'Bestuur';
 if(/speeltijd|vraagt om een transfer|ontevreden over zijn rol|% afgesproken/i.test(text))return 'Selectie';
 if(/boarding|fanshop|rente|omzet|boekhouding|prijzengeld/i.test(text))return 'Financiën';
 if(/geblesseerd|blessure|hersteld/i.test(text))return 'Medisch';
 if(/contract/i.test(text)&&!/trainer/i.test(text))return 'Contracten';
 if(/interland|oproep|internationals|selectiewijziging/i.test(text))return 'Interlands';
 if(/oefen|[0-9]–[0-9]/i.test(text))return 'Wedstrijden';
 if(/biedt|bod|huur|scout|teken|transfer|verkoop|contract/i.test(text))return 'Transfers';
 if(/bestuur|trainer|clubkas|stadion|investeerder|licentie/i.test(text))return 'Bestuur';
 return 'Selectie';
}
const colors={'Trainer':'#f4b783','Financiën':'#7ce4bc','Medisch':'#ffb0ac','Contracten':'#9ed0ff','Interlands':'#87c6ff','Wedstrijden':'#84ecd3','Transfers':'#ffce87','Bestuur':'#c6acff','Selectie':'#ade09a'};
function mailbox(w,filter='Alles',compact=false){
 const groups=['Alles','Ongelezen','Archief','Actie nodig',...Object.keys(colors)];
 const rows=w.news.map((item,index)=>{
  const kind=category(item.msg),response=decision21(w,item);
  return {item,index,kind,until:response?.until>=w.day?response.until:null};
 }).filter(({item,kind,until})=>filter==='Actie nodig'?until!=null:filter==='Archief'?item.year!==w.year:item.year===w.year&&(filter==='Alles'||kind===filter||filter==='Ongelezen'&&!item.read));
 rows.sort((a,b)=>(a.until??Infinity)-(b.until??Infinity)||b.item.year-a.item.year||b.item.day-a.item.day||a.index-b.index);
 const unread=w.news.filter(n=>!n.read&&n.year===w.year).length;
 const tabs=groups.map(label=>btn('mailbox:'+label,label+(label==='Ongelezen'&&unread?' ('+unread+')':''),filter===label?'sel':''));
 const letters=rows.map(({item,index,kind,until})=>{
  const date=dateLabel({year:item.year,aug16:item.aug16??w.aug16},item.day);
  const origin=official11(item.msg)?'Licentiecommissie':{'Bestuur':'Directie','Medisch':'Medische staf','Financiën':'Boekhouding','Transfers':'Transfers','Contracten':'Contracten','Selectie':'Kleedkamer','Wedstrijden':'Wedstrijdzaken','Interlands':'Interlands'}[kind]||kind;
  const when=until!=null?'<em>'+(until===w.day?'Reageer vandaag':'Reageer t/m '+dateLabel(w,until))+'</em>':'';
  return btn('letter:'+index,'<span class="origin21" style="color:'+colors[kind]+'">'+(item.read?'':'<i aria-label="Ongelezen"></i>')+origin+'</span><time>'+(item.year===w.year?'':'S'+item.year+' · ')+date+'</time><b>'+esc(item.msg)+'</b>'+when,'letter14'+(item.read?' read14':'')+(when?' decision21':''));
 });
 const count=compact?3:12;
 const more=compact||letters.length<=count?'':'<details class="moreMail21"><summary>Nog '+(letters.length-count)+' berichten</summary>'+letters.slice(count).join('')+'</details>';
 const list=letters.slice(0,count).join('')||'<p class="muted">'+(filter==='Ongelezen'?'Je bent bij. Alle berichten zijn gelezen.':'Geen berichten in deze map.')+'</p>';
 const head='<div class="mailTop21">'+tabs.slice(0,3).join('')+btn("topics21",'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h8m4 0h6M3 17h3m5 0h10"/><circle cx="13" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg><span>Onderwerp</span>','topicToggle21')+'</div><div class="tabs mail16" id="topics21"'+(groups.indexOf(filter)<3?' hidden':'')+'>'+tabs.slice(3).join('')+'</div>';
 const count31=w.news.filter(n=>decision21(w,n)).length;
 return (compact?'':head+(count31&&filter!=='Actie nodig'?btn('mailbox:Actie nodig',count31+' met antwoordtermijn ›','wide tasksMail31'):'')+contractOffer(w))+'<div class="letters14">'+list+more+'</div>'+
 (compact?btn('mailbox','Naar inbox'+(unread?' · '+unread+' ongelezen':''),'wide'):(unread&&['Ongelezen','Alles'].includes(filter)?btn('readall','Alles als gelezen markeren','tiny readAll21'):''));
}
function letter(w,n){
 const current=n.year===w.year,active=decision21(w,n);
 let action='';
 if(n.career29)action=btn('story20:'+esc(n.career29),'Loopbaan bekijken','primary');
 else if(current&&n.youth29&&!w.unemployed20&&talent29.list(w,w.teams[w.club]).some(p=>p.id===n.youth29))action=btn('academy14:inspect:'+esc(n.youth29),'Bekijk jeugdspeler','primary');
 else if(current&&n.msg.includes('Scoutingrapport'))action=btn('go15:Scout:Rapporten','Bekijk rapport');
 else if(current&&n.loan27){
  const [id,club,start]=n.loan27;
  if(active?.type==='loan')action=btn('contract27:'+esc(id)+':'+esc(club),'Voorstel bekijken','primary');
  else if(!n.loan27[4]&&modWorldLoans.controlled27(w,club)&&w.teams[club]?.roster.some(p=>p.id===id&&p.loan?.start===start))
   action=btn('contract27:'+esc(id)+':'+esc(club),'Reageer op de verhuurder','primary');
  else action=btn('story20:'+esc(id),'Bekijk de loopbaan');
 }
 else if(n.player17)action=!w.unemployed20&&w.teams[w.club].roster.some(x=>x.id===n.player17)?btn('talk20:'+esc(n.player17),'Gesprek openen','primary'):btn('go15:Selectie:Rollen','Bekijk de speeltijd');
 else if(active?.type==='invite')action=btn('invite:yes','Inplannen','primary')+btn('invite:no','Afwijzen');
 else if(active?.type==='conversation')action=btn('ct34:open:'+esc(active.id),'Gesprek openen','primary');
 else if(trainerInvite(n.msg))action=btn('go15:Trainer:Gesprekken','Trainersgesprekken');
 else if(active?.type==='job')action=contractOffer(w);
 else if(active?.type==='bid')action=btn('openbids','Naar bod')+(n.offerTalk21?btn('talk20:'+esc(n.offerTalk21),'Bespreek het bod'):'');
 else if(n.msg.includes('Scoutingrapport'))action=btn('openscout','Rapport');
 else if(n.msg.startsWith('Prijzengeld'))action=btn('go15:Geld:Premies','Premies');
 else if(category(n.msg)==='Trainer')action=btn('go15:Trainer:Aanbod','Mijn aanbiedingen');
 else if(n.msg.startsWith('Welkom bij '))action=btn('go15:Selectie:Spelers','Mijn selectie','primary')+btn('go15:Kalender:Agenda','Kalender');
 else if(official11(n.msg)){
  const q=w.decisions11?.findLast(x=>x.year===n.year&&x.day===n.day&&n.msg.startsWith(x.name+' · '));
  action=(w.teams[q?.id]?btn('toezicht11:club:'+esc(q.id),'Huidig clubrapport','primary'):'')+btn('toezicht11:register:mine','Licentieregister');
 }
 else if(category(n.msg)==='Financiën')action=btn('go15:Geld:Boekhouding','Boekhouding');
 else if(category(n.msg)==='Medisch')action=btn('go15:Selectie:Fitheid','Fitheid bekijken');
 else if(category(n.msg)==='Contracten')action=btn('boardroom','Contracten');
 else if(category(n.msg)==='Transfers')action=btn('openbids','Biedingen');
 else if(category(n.msg)==='Bestuur')action=btn('office:Bestuur','Bestuurskamer');
 else if(category(n.msg)==='Interlands')action=btn('intl14','Interlandcentrum');
 else if(category(n.msg)==='Wedstrijden')action=btn('hub14:Kalender','Kalender');
 else action=btn('hub14:Selectie','Selectie');
 const highlight=n.career29?'Loopbaan':/kampioen\b|promoveert|gepromoveerd|bekerwinnaar/i.test(n.msg)?'Seizoensnieuws':/ontslag|ontslagen|gedegradeerd/i.test(n.msg)?'Clubbericht':/ondertekend|contract verlengd|overstap afgerond/i.test(n.msg)?'Contractnieuws':'';
 return (highlight?'<div class="news31">'+crest(w.teams[w.club])+'<strong>'+esc(highlight)+'</strong></div>':'')+noted21(w,n)+'<div class="actions">'+action+btn('close','Terug')+'</div>';
}
function squadTable(w,t,sort='rating',dir='down'){
 const columns={rating:'Rating',age:'Leeftijd',worth:'Waarde',salary:'Weekloon',contract:'Contract',fit:'Fitheid',games:'Duels',goals:'Goals',potential:'Prognose'};
 const internal=t.id===w.club&&!w.unemployed20;
 if(!internal)delete columns.fit;
 if(!Object.hasOwn(columns,sort))sort='rating';
 const players=t.roster.map((p,index)=>{
  const stat=p.seasonStats?.year===w.year?p.seasonStats:null;
  return {p,index,rating:internal?overall(p):modWorldMarket.guess20(w,p,'rating')[2],age:p.age,worth:value(p),salary:wage(p),contract:p.contract,fit:internal?Math.round(p.fit):null,games:stat?.games??(p.starts?null:0),goals:stat?.measured?stat.goals:null,potential:modWorldDeals.potential12(w,w.teams[w.club],p).estimate};
 });
 players.sort((a,b)=>a[sort]==null?Number(b[sort]!=null):b[sort]==null?-1:(a[sort]-b[sort])*(dir==='down'?-1:1));
 const prefix='sort14:'+t.id+':';
 const head=Object.entries(columns).map(([k,label])=>btn(prefix+k+':'+(sort===k&&dir==='down'?'up':'down'),label+(sort===k?dir==='down'?' ↓':' ↑':''),sort===k?'sel':'')).join('');
 const rows=players.map(a=>{
  const p=a.p;
  const route=t.id===w.club?'player:'+a.index:'bid:'+t.id+':'+p.id;
  const status=w.nationalCamp?.members?.[p.id]?'Interland':p.injuredUntil>w.day?'Geblesseerd':p.loan?'Huur':a.index<5?'Basis':'Bank';
  const display={rating:modUiTransferTerms.grade20(w,p,'rating'),potential:modUiTransferTerms.grade20(w,p,'potential'),worth:cash(a.worth),salary:cash(a.salary),contract:a.contract+' jr',fit:a.fit+'%',games:a.games??'–',goals:a.goals??'–'};
  return btn(route,'<span class="grade14">'+display.rating+'</span><span><b>'+esc(p.name)+'</b><small>'+status+' · '+p.age+' jr'+(a.fit!=null?' · '+a.fit+'% fit':'')+'</small></span><strong>'+(display[sort]??a[sort])+'</strong><span class="facts14">'+cash(a.worth)+' · '+a.contract+' jr contract · '+modUiShared.quantity((a.games??'–'),'duel')+' · '+modUiShared.quantity((a.goals??'–'),'goal')+'</span>','player14');
 }).join('');
 return '<div class="tabs sort14">'+head+'</div><small>'+columns[sort]+' · '+(dir==='up'?'oplopend':'aflopend')+'</small>'+rows+'<p class="muted">Officiële clubduels dit seizoen. Ook compact opgeslagen wedstrijden tellen mee. Een streepje betekent dat de meting ontbreekt.</p>';
}
function forecastRows(w,t){
 const b=budgetForecast(w,t);
 if(!b||t.ledger?.year===w.year)return [];
 return [['Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0)],...(b.licence?[['Bondslicentie',-b.licence]]:[]),['Premie eindstand',b.merit],...(b.bonuses45?[['Verdiende premies voor spelers en trainer',-b.bonuses45]]:[]),...(b.refund45?[[b.passes45?.risk45?'Verwachte terugbetaling seizoenkaarten':'Terug te betalen seizoenkaarten',-b.refund45]]:[]),...(b.purchases?[['Verplichte overnames na aanbetaling',-b.purchases]]:[]),['Spelersloon nog te betalen',-b.remaining11],['Exploitatie',-b.operations],['Onderhoud',-b.maintenance],['Roodstandsrente',-b.interest],['Restant sponsoring min personeel',b.commercial],['Aflossing en leenrente',b.financing],['Termijnen dit jaar',b.instalments],...(b.proceeds?[['Uit depot bij overstap',b.proceeds]]:[])];
}
function departmentNote35(b){
 return b.medical35==null?'':'<p>In de exploitatie zit '+cash(b.medical35)+' voor de medische staf en '+cash(b.school29)+' voor de jeugdopleiding inclusief begeleiding.</p>';
}
function moneyDesk(w,t){
 const b=budgetForecast(w,t);
 if(!b)return '';
 if(t.ledger?.year===w.year)return '<section class="wallet14"><small>Afgesloten boekjaar · S'+w.year+'</small><h2>'+cash(t.ledger.closing)+'</h2><div><span>Beginkas<b>'+cash(t.ledger.opening)+'</b></span><span>Kasmutatie<b>'+cash(t.ledger.net)+'</b></span></div></section>'+btn('financial14','Financieel verslag ›');
 const rows=forecastRows(w,t);
 const change=b.closing-t.cash;
 const sum=rows.reduce((s,[,n])=>s+Math.abs(n),0)||1;
 return '<section class="wallet14"><small>Clubkas op '+dateLabel(w)+'</small><h2>'+cash(t.cash)+'</h2><div><span>Verwacht saldo aan het eind van het seizoen<b>'+cash(b.closing)+'</b></span><span>Weekloon<b>'+cash(b.weekly)+'</b></span></div></section>'+
 '<div class="plan14"><small>Resterende begroting</small><h3>'+(change>0?'+':'')+cash(change)+'</h3>'+rows.map(([label,n])=>'<div class="line14 '+(n<0?'minus':'')+'"><span>'+label+'</span><b>'+cash(n)+'</b><i style="width:'+100*Math.abs(n)/sum+'%"></i></div>').join('')+departmentNote35(modWorldFinance.settlement(w,t))+'</div>'+
 '<div class="actions">'+btn('financial14','Financieel verslag ›')+btn('boardroom','Contracten en loonlasten')+'</div>';
}
function reportHTML(w,t){
 const rows=forecastRows(w,t);
 const table=items=>'<table>'+items.map(([a,b])=>'<tr><td>'+esc(a)+'</td><td>'+esc(cash(b))+'</td></tr>').join('')+'</table>';
 const ledger=t.ledger?.preEntry11?null:t.ledger;
 const prior=ledger?.opening==null||!Number.isFinite(ledger.closing)?'':'<section><h2>Afgesloten boekjaar · S'+ledger.year+'</h2>'+table([
  ['Saldo aan het begin van het seizoen',ledger.opening],['Vaste inkomsten',ledger.income],['Eindstand en divisiewissel',ledger.merit+ledger.transition],
  ['Premies en kaartverkoop',ledger.prizes+ledger.gate],['Verkoop en verhuur',ledger.sales||0],
  ['Transfers, huur en contractkosten',-(ledger.signings||0)-(ledger.fees||0)],['Lonen',-ledger.payroll],
  ['Onderhoud, exploitatie en rente',-ledger.maintenance-ledger.operating-ledger.interest],
  ['Opleiding, projecten en trainer',-(ledger.projects||0)-(ledger.coach||0)],
  ['Clubzaken en investeringen',(ledger.clubEvents||0)+(ledger.investor||0)],
  ['Oprichting en accommodatie',(ledger.stadium9||0)+(ledger.registration9||0)],['Bondslicentie',ledger.licence9],
  ['Winkelomzet',ledger.merch9],['Inkoop',ledger.goods9],['Wedstrijdorganisatie',ledger.event9],
  ['Afgewikkelde schulden',ledger.writeoff22],
  ['Boetes, sanering en verkoop activa',(ledger.liquidation||0)+(ledger.rescue||0)-(ledger.fine||0)],
  ['Sponsoring en personeel',(ledger.sponsor20||0)+(ledger.staff20||0)],['Hoofdtrainer en afkoopsommen',ledger.coach21||0],['Contractbonussen en termijnen',(ledger.bonus||0)+(ledger.term20||0)],
  ['Financiering en overname',(ledger.principal20||0)+(ledger.finance20||0)+(ledger.takeover20||0)],
  ['Eigen vermogen en dividend',(ledger.ownerCapital21||0)+(ledger.dividend21||0)],['Overig',ledger.other||0],['Saldo aan het eind van het seizoen',ledger.closing]
 ].filter(([label,n])=>Number.isFinite(n)))+departmentNote35(ledger)+'</section>';
 const wages=t.roster.map(p=>[p.name,wage(p)*(p.loan?.share??1)]);
 for(const p of modWorldLoans.onLoan22(w,t)){
  wages.push([p.name+' · uitgeleend',wage(p)*(1-(p.loan.share??1))]);
 }
 const d=modWorldFinance.debt10(w,t);
 const credit=d.principal||d.overdraft||d.service||d.overdraftInterest?'<section><h2>Clubkrediet</h2>'+table([['Lening nu',d.principal],['Roodstand nu',d.overdraft],['Roodstandsrente dit jaar',d.overdraftInterest],...d.schedule.map(x=>['S'+x.year+' · '+cash(x.due)+' aflossing + '+cash(x.interest)+' rente',x.due+x.interest]),['Totale leenrente bij dit schema',d.schedule.reduce((s,x)=>s+x.interest,0)]])+'<p>Raming zonder extra aflossingen. De kasprognose bevat al de rente en aflossing van dit seizoen.</p></section>':'';
 const r=w.custom?null:modWorldLicence.report11(w,t),book=ledger?.year===w.year?ledger:t.flows;
 const licence=r?'<section><h2>Financieel toezicht · '+esc(r.title)+'</h2><p>'+esc(r.reason)+'</p>'+table([['Vaste inkomsten al ontvangen',book?.fixed11||0],['Sponsorgeld ontvangen',book?.sponsor20||0],['Betaald trainersloon',book?.coachPaid11||0],['Achterstallig trainersloon',r.coachDue],...(r.settlement45?[['Ontslagvergoeding in overleg',r.settlement45]]:[]),['Betaald spelersloon',book?.playerPaid11||0],['Achterstallig spelersloon',r.playerDue],['Opeisbaar tekort',r.shortfall],['Ongedekt na vorderingen en kredietruimte',r.uncovered],['Vrije kas na lonen',r.available]])+'</section>':'';
 const html='<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Financieel verslag</title><style>body{margin:5% auto;padding:16px;max-width:740px;font:16px system-ui;color:#162338}header{background:#122938;color:#f5fff9;padding:20px;border-bottom:5px solid #21b993}h1{font-size:23px}h2{font-size:17px;margin-top:30px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td{padding:9px 3px;border-bottom:1px solid #d5e0e6}td+td{text-align:right;font-weight:650}tr:last-child{background:#dcfaf1}section{break-inside:avoid}</style><header>Seizoen '+w.year+' · '+dateLabel(w)+'<h1>'+esc(t.name)+'</h1>Huidige kas · '+cash(t.cash)+'</header>'+(rows.length?'<section><h2>Prognose tot de seizoensafsluiting</h2>'+table([['Kas nu',t.cash],...rows,['Verwacht saldo aan het eind van het seizoen',budgetForecast(w,t).closing]])+departmentNote35(modWorldFinance.settlement(w,t))+'</section>':'')+licence+credit+prior+'<h2>Transfers dit seizoen</h2>'+
 table([...w.deals||[]].filter(d=>d.year===w.year&&[d.from,d.to,d.beneficiary].includes(t.id)).map(d=>[d.name+' · '+d.type,(d.from===t.id?d.fee-(d.share||0):d.to===t.id?-d.fee:0)+(d.beneficiary===t.id?d.share:0)]).concat([['Kas nu, inclusief transacties',t.cash]]))+
 '<h2>Weekloon van de selectie</h2>'+table([...wages,['Totaal inclusief uitgeleende spelers',budgetForecast(w,t).weekly]])+'</html>';
 return html;
}
function downloadReport(w,t){
 const html=reportHTML(w,t);
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 a.download='Financien-'+t.id+'-S'+w.year+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

return {category,contractOffer,downloadReport,forecastRows,letter,mailbox,moneyDesk,reportHTML,squadTable};
})();
