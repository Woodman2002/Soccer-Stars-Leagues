// The cash ledger alone cannot explain a profit. Show the same opening
// equity, owner movements and closing equity that snapshot9 uses.
function netResult346(snapshot,closed){
 const row=modUiAccounts.row;
 const title=closed?'Jaarresultaat':'Geboekt resultaat';
 if(!snapshot||!Number.isFinite(snapshot.profit))return quiet(title+' onbekend. Er is geen volledige vermogensvergelijking voor dit seizoen.');
 return '<section class="balance346"><h3>'+ico('chart')+title+'</h3>'+
  row('Eigen vermogen bij aanvang',snapshot.opening,true)+
  row(closed?'Eigen vermogen bij afsluiting':'Eigen vermogen nu',snapshot.closing,true)+
  row('Kapitaalmutaties',snapshot.funding,true,true)+
  row(title,snapshot.profit,true,true)+
  (closed?'':quiet('Dit is het resultaat tot vandaag. Onder Prognose zie je de raming voor het hele seizoen en de verwachte eindkas.'))+
  quiet('Het resultaat is de verandering van het eigen vermogen, gecorrigeerd voor kapitaalmutaties. Geld lenen verandert de kas en de schuld tegelijk.')+'</section>';
}
// Values below are booked totals, never reconstructed transactions.
function flowDetails346(index){
 const t=me(),entry=t.ledger;
 const closed=entry?.year===w.year&&!entry.preEntry11;
 const items=modUiAccounts.cashRows49(closed?entry:modUiAccounts.current49(t,w.year));
 const [label,n]=items[index]||[];
 if(!label||!Number.isFinite(n))return toast('Deze kaspost is niet meer beschikbaar.');
 const opening=closed?entry.opening:t.opening;
 const sum=items.reduce((sum,[,value])=>sum+value,0);
 const total=Number.isFinite(opening)&&items.every(([,value])=>Number.isFinite(value))&&Math.abs(opening+sum-t.cash)<.000001;
 const same=items.filter(([,a])=>Math.sign(a)===Math.sign(n)).reduce((sum,[,a])=>sum+a,0);
 const more=/[Tt]ermijn/.test(label)?['Geld','Afspraken','Openstaande termijnen']:
  /verhuur|huur|depot|Contractkosten/.test(label)?['Geld','Transfers','Transfers en contracten']:
  /premie|prijzengeld/.test(label)?['Geld','Premies','Prijzengeld']:
  /accommodatie|bouw|stadion|herstel|Onderhoud/.test(label)?['Bestuur','Accommodatie','Accommodatie']:
  /[Ll]ening|Leen|rente|licentie|loon|boete/.test(label)?['Geld','Toezicht','Betalingen en toezicht']:
  ['Geld','Verslagen','Financieel verslag'];
 const row=modUiAccounts.row;
 const part=total&&same?Math.round(1000*n/same)/10:null;
 modal('Kaspost · S'+w.year,'<section class="balance346">'+
  '<h3>'+ico('coins')+esc(label)+'</h3>'+quiet(closed?'Afgesloten boekjaar':'Geboekt t/m '+dateLabel(w))+
  row('Netto geboekt',n,true,true)+
  (part==null?'':quiet((part===0?'Minder dan 0,1':part.toLocaleString('nl-NL'))+'% van het totaal van alle '+(n<0?'negatieve':'positieve')+' kasposten dit seizoen. Per post tellen we het saldo van betalingen en ontvangsten.')+
   row('Overige kasmutaties samen',modWorldFinance.round9(sum-n),true,true)+row('Kasmutatie',modWorldFinance.round9(sum),true,true))+
  (Number.isFinite(opening)?row('Beginsaldo',opening,true):'')+
  row(closed?'Eindstand kas':'Clubkas nu',t.cash,true)+'</section><div class="actions">'+
  jump(...more)+(page15==='Boekhouding'?'':jump('Geld','Boekhouding','Boekhouding'))+btn('close','Terug')+'</div>');
}
function entry346(label,n,i){
 return btn('flow346:'+i,'<span>'+esc(label)+'</span><b class="'+(n<0?'negative346':'positive346')+'">'+
  modUiShared.changeCash49(n)+'</b>'+ico('next'),'moneyrow entry346');
}
function finance31(t,b,f,closed,plan){
 const year=closed?t.ledger:null,snap=closed?(year.balance9||{}):modWorldFinance.snapshot9(w,t);
 const q=modWorldLicence.report11(w,t),cap=modWorldFinance.credit9(w,t);
 const cashbook=modUiAccounts.cashRows49(f),flows=cashbook.map(([,n])=>n);
 const total=sign=>flows.filter(n=>Number.isFinite(n)&&n*sign>0).reduce((a,n)=>a+n*sign,0);
 const opening=closed?year.opening:t.opening;
 const incoming=total(1),outgoing=total(-1),diff=Number.isFinite(opening)?modWorldFinance.round9(t.cash-opening):null;
 const reconcile=flows.every(Number.isFinite)&&Number.isFinite(diff)&&Math.round((incoming-outgoing-diff)*100000)===0;
 const item=(act,title,n,change=false)=>btn('go15:Geld:'+act,'<small>'+title+'</small><b class="'+(n<0?'minus21':'')+'">'+
  (Number.isFinite(n)?(change?modUiShared.changeCash49(n):cash(n)):'–')+'</b>','stat31');
 const data=(t.period9?.year===w.year&&Array.isArray(t.period9.balances)?t.period9.balances:[]).filter(v=>Number.isFinite(v?.[0])&&Number.isFinite(v[1])&&v[0]>=0&&v[0]<w.day).map(x=>[x[0],x[1]]);
 if(data[0]?.[0]!==0&&w.day>0&&Number.isFinite(opening))data.unshift([0,opening]);
 data.push([w.day,t.cash]);
 const values=data.map(x=>x[1]),min=Math.min(...values),max=Math.max(...values);
 const y=n=>max===min?31:57-50*(n-min)/(max-min);
 const points=data.map(([day,n])=>[6+(day-data[0][0])*308/Math.max(1,w.day-data[0][0]),y(n)]);
 const chart=data.length>1?'<svg class="trend31" viewBox="0 0 320 66" role="img" aria-label="Clubkas van '+cash(values[0])+' naar '+cash(t.cash)+'">'+
 (min<0&&max>0?'<path stroke="#ffb57d" stroke-dasharray="4 5" d="M0 '+y(0)+'h320"/>':'')+
 '<path d="M'+points.join(' L')+' V65 H6Z" fill="#70f1ce18"/><polyline fill="none" stroke="#7cf5cd" stroke-width="2.8" points="'+points.join(' ')+'"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#c6ffeb"><title>'+dateLabel(w,data[i][0])+' · '+cash(values[i])+'</title></circle>').join('')+'</svg><div class="legend31"><small>'+dateLabel(w,data[0][0])+' · '+cash(values[0])+'</small><small>'+dateLabel(w)+' · '+cash(t.cash)+'</small></div>':'';
 // An opening balance is not a forecast and financing is not revenue.
 // The accounting snapshot is equity net of owner contributions. The
 // profit estimate adjusts the expected cash change for balance items.
 const hue=n=>!Number.isFinite(n)||n===0?'':n<0?'negative346':'positive346';
 const totalLine=(title,n,delta=false)=>'<div><span>'+esc(title)+'</span><b class="'+hue(n)+'">'+
  (Number.isFinite(n)?(delta?modUiShared.changeCash49(n):cash(n)):'Onbekend')+'</b></div>';
 const amount=(act,icon,label,n,tag)=>btn('go15:Geld:'+act,ico(icon)+'<span>'+label+'</span>'+
  '<b class="'+hue(n)+'">'+(Number.isFinite(n)?cash(n):'Onbekend')+'</b><small>'+esc(tag)+'</small>','ledgerStat346');
 const licence=modUiLicensing.licence346(w,t);
 const status=(icon,label,title,tone,note)=>btn('go15:Geld:Toezicht',ico(icon)+'<span>'+label+'</span><b class="'+tone+'">'+esc(title)+'</b><small>'+esc(note)+'</small>','ledgerStat346');
 const estimate=closed?null:modUiAccounts.resultForecast347(w,t,b,snap);
 const summary='<section class="financial346">'+
  amount('Boekhouding','chart',closed?'Jaarresultaat':'Geboekt resultaat',snap.profit,'S'+w.year+(closed?'':' · t/m '+dateLabel(w)))+
  (estimate?amount('Prognose','chart','Verwacht resultaat',estimate.profit,estimate.profit==null?'Zie prognose':'Raming · S'+w.year):'')+
  (!closed&&b?amount('Prognose','up','Verwachte eindkas',b.closing,'Zonder nieuwe kaartverkoop'):'')+
  '</section><section class="financial346 health346" aria-label="Financiële gezondheid">'+
  amount('Boekhouding','bank','Eigen vermogen',closed?snap.closing:q.equity,closed?'Bij afsluiting':'Actuele balans')+
  status('shield','Licentie',licence.title,licence.tone,'Jaarbesluit · S'+licence.year)+
  status('flag','Toezicht',modUiLicensing.status46(t,q),
   q.level>=2||q.arrears?'negative346':q.level||q.liquidity44?.shortage||q.deficit||q.overdraft&&!q.liquidity44?.backed?'warning346':'positive346',q.arrears?'Openstaand loon · '+cash(q.arrears):'Geen loonachterstand')+'</section>';
 const volume=incoming+outgoing;
 const pie=reconcile&&volume>0?'<i class="ring346" aria-hidden="true" style="--pct:'+100*incoming/volume+'%">'+ico('coins')+'</i>':'';
 const totals=reconcile?'<div class="mix346">'+pie+'<div class="money346">'+totalLine('Ontvangsten',incoming)+totalLine('Uitgaven',-outgoing)+totalLine('Kasmutatie',diff,true)+'</div></div>':
  quiet(Number.isFinite(diff)?'Niet alle kasmutaties zijn gespecificeerd.':'De beginstand ontbreekt in deze carrière.');
 const largest=cashbook.map(([label,n],index)=>({label,n,index})).filter(({n})=>Number.isFinite(n)&&n!==0)
  .sort((a,b)=>Math.abs(b.n)-Math.abs(a.n)).slice(0,4);
 const breakdown=largest.length?'<div class="money346 bigEntries346">'+largest.map(({label,n,index})=>entry346(label,n,index)).join('')+'</div>':'';
 const paid='<section class="box346 cashbook346">'+btn('go15:Geld:Boekhouding',ico('coins')+'<span>Kasstromen · S'+w.year+'</span>'+ico('next'),'section346')+
  (reconcile?'<div class="volume346"><button data-act="go15:Geld:Boekhouding" aria-label="Bekijk het kasboek" class="openVolume346"></button>'+totals+'</div>':totals)+breakdown+(volume?quiet('Netto per kaspost, inclusief financiering en aflossingen.'):'')+'</section>';
 const graph=chart?'<section class="box346 trend346"><h3>Verloop van de clubkas</h3><details><summary>'+chart+
  '<span>Meetpunten · '+data.length+'</span>'+'</summary><div class="money346">'+data.map(([d,n])=>totalLine(dateLabel(w,d),n)).join('')+'</div></details></section>':'';
 const bars=[['Ontvangsten',incoming],['Uitgaven',outgoing]].map(([k,n])=>'<div class="bar31"><span>'+k+'</span><b>'+cash(n)+'</b><i style="width:'+100*n/Math.max(1,incoming,outgoing)+'%"></i></div>').join('');
 const own=modWorldFinance.human9(w,t);
 const brief=!closed&&!w.custom&&!t.insolvent22?modUiAccounts.available49(w,t,q,plan):null;
 const exact=modUiShared.cashSum49;
 const route=(act,label,icon)=>btn('go15:Geld:'+act,ico(icon)+'<span>'+label+'</span>','accountRoute49');
 const scroll=(id,title,icon)=>'<button data-money44="'+id+'">'+ico(icon)+'<span>'+title+'</span></button>';
 const afterLabel=brief?.first.length?(brief.enough?'Vrij na betaling':'Tekort na betaling'):'Na reserveringen';
 const day=brief?.dayLabel;
 const rows=brief?'<div class="reserves49"><div><span>Gereserveerd</span><b>'+exact(brief.reserved)+'</b></div>'+
  (brief.pending?'<div><span>Uit vrije kas · '+esc(day)+'</span><b>'+exact(brief.pending)+'</b></div>':'')+
  '<div'+(brief.enough?'':' class="cashLoss49"')+'><span>'+afterLabel+'</span><b>'+exact(brief.after)+'</b></div></div>':'';
 let payment='';
 if(brief?.first.length){
  const {title,warning,status}=brief;
  payment=btn('go15:Geld:Toezicht','<span class="payCaption49">'+ico('calendar')+'Eerstvolgende betaling</span>'+
   '<span class="payDate49">'+esc(day)+'</span><span class="payLine49"><span>'+esc(title)+'</span><b>'+exact(brief.sum)+'</b></span>'+
   (brief.covered&&(brief.pending||warning)?'<span class="payShare49">Al gereserveerd <b>'+exact(brief.covered)+'</b></span>':'')+
   '<span class="payState49">'+ico(warning?'flag':'shield')+status+'</span><span class="payGoto49">Details '+ico('next')+'</span>',
   'payment49'+(warning?' cashRisk49':''));
 }
 const alarm=modUiLicensing.notice(w,t,!q.level&&!q.ban&&modUiLicensing.review46(w,t)==null);
 const tools=(own&&!closed||t.media44?.status==='held')?'<div class="payTools49">'+
  (t.media44?.status==='held'?scroll('media44','Mediabod','mail'):'')+
  (own&&!closed?(cap?scroll('loanEntry44','Lening','bank'):'')+
   (!t.insolvent22&&w.strength?.[t.country]&&modWorldDeals.controls42(w,t)?scroll('planCash42','Vooruitkijken','calendar'):'')+
   scroll('sponsors42','Sponsor','star')+scroll('commercial42','Prijzen','cash'):'')+'</div>':'';
 const line=modUiAccounts.row;
 const reserveNote=brief?'<details class="explain49"><summary>'+(brief.reserved?'Waarvoor is geld gereserveerd?':'Hoe werken reserveringen?')+'</summary>'+
  line('Clubkas',t.cash,true)+line('Transfertermijnen en verplichte overnames',-brief.invoices,true)+
  line('Openstaand loon en vergoedingen',-brief.outstanding,true)+
  line('Na reserveringen',brief.free,true)+
  (brief.first.length?'<h4>Eerstvolgende betaling</h4>'+line('Bedrag',brief.sum,true)+
   line('Al gereserveerd',-brief.covered,true)+
   line('Nog uit de vrije kas nodig',brief.pending,true)+line(afterLabel,brief.after,true):'')+
  '<p>De club houdt geld apart voor alle vastgelegde transfertermijnen, ook in latere seizoenen. Van de eerstvolgende betaling gaat alleen het deel zonder reservering nog van de vrije kas af. Latere loontermijnen zijn nog niet afgetrokken. Krediet en verwachte inkomsten tellen hier niet mee.</p></details>':'';
 return '<section class="vault31 treasury49"><div class="cashHeader346"><div class="cashHead49">'+ico('coins')+'<span>Clubkas</span><small>'+
  (closed?'Boekjaar afgesloten':dateLabel(w))+'</small></div><h2'+(t.cash<0?' class="cashLoss49"':'')+
  ' aria-label="'+esc(cash(t.cash))+'">'+exact(t.cash)+'</h2>'+
  '<button class="cashDoor346" data-act="go15:Geld:Boekhouding" aria-label="Clubkas '+esc(cash(t.cash))+' · Boekhouding">'+ico('next')+'</button></div>'+
  (rows?'<div class="balances346">'+rows+'<button data-act="reserve346" aria-label="Reserveringen en betaalruimte" class="reserveDoor346">'+ico('next')+'</button></div>':'')+'</section>'+payment+summary+alarm+
  '<section class="pulse31 payMenu49"><div class="payRoutes49">'+route('Prognose',closed?'Boekjaar':'Prognose','up')+
   route('Boekhouding','Boekhouding','list')+'</div>'+tools+'</section>'+reserveNote+
  '<div class="books346">'+paid+graph+'</div>'+
  '<section class="pulse31 cashFacts49">'+
   item('Contracten','Spelersloon per week',b?.weekly)+item('Toezicht','Openstaande lening',snap.debt)+
   item('Toezicht','Mogelijk leenbedrag',cap)+item('Afspraken','Termijnen en overnames',modWorldFinance.balance9(w,t).due)+'</section>'+
  '<nav class="financeLinks346">'+route('Afspraken','Termijnen','calendar')+
  route('Transfers','Transfers','swap')+jump('Bestuur','Accommodatie',ico('tactics')+'Accommodatie','accountRoute49')+
  route('Verslagen','Verslagen','file')+'</nav>'+
 topics('accounting',[['Inkomsten en uitgaven',panel('Inkomsten en uitgaven · S'+w.year,(reconcile?bars+quiet('Elke post telt netto mee, ook bij leningen en aflossingen.'):quiet('De posten sluiten niet volledig aan op de kasmutatie. Controleer de boekhouding.'))+
 quiet('Geld dat je leent of als eigenaar inlegt, telt niet als winst.')+
 (q.maxFee!=null||q.maxWage!=null?stats15(['Transferruimte',q.maxFee==null?'–':cash(q.maxFee)],['Extra jaarloon',q.maxWage==null?'–':cash(q.maxWage)]):'')+
 (own?jump('Eigendom','Beleid','Als eigenaar budgetten instellen'):quiet('Als trainer onderhandel je over spelers. Het bestuur beoordeelt extra ruimte en financiering.')+jump('Bestuur','Overleg','Naar bestuursoverleg'))+
 '')],
 ['Resterende begroting',closed?'':moneyDesk(w,t)]]);
}
// Read the actual fixture credits. A tariff is never a booked receipt,
// and an older file may only retain the aggregate for some matches.
function prizeReceipts49(t){
 const list=[];
 for(const f of w.fixtures||[]){
  if(!f.sc||f.type!=='cup'&&f.type!=='euro'||f.h!==t.id&&f.a!==t.id)continue;
  const away=f.a===t.id,credit=f.prizes?.[+away];
  if(!Number.isFinite(credit)||credit<=0)continue;
  const stage=f.type==='cup'?['Voorronde','Laatste 32','Achtste finale','Kwartfinale','Halve finale','Finale'][f.stage]:
   f.stage<3?'Groepsfase':f.stage===3?'Halve finale heen':f.stage===4?'Halve finale terug':'Finale';
  const cup=f.type==='cup'?'Beker':euros[+f.code];
  const opponent=name(away?f.h:f.a);
  const label=(cup||'Europa')+' · '+(stage||'Bekerronde');
  const detail=esc(dateLabel(w,f.day)+' · '+opponent+(f.forfeit14?' · reglementair':''));
  list.push([f.day,modUiAccounts.row(label,credit,true)+'<small>'+detail+'</small>']);
 }
 if(!list.length)return '';
 return '<details class="budget-sheet"><summary>Geboekt per wedstrijd</summary>'+
  quiet('Hier staan de premies die bij een uitslag bewaard zijn. Een startbedrag staat bij de eerste wedstrijd waarop het is uitbetaald.')+
  list.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'</details>';
}
function transferBreakdown49(t,book){
 const {sales,signings}=modUiDesk.transferSummary49(w,t,book);
 const parts=(title,rows)=>rows&&!rows.length?'':'<h3>'+title+'</h3>'+
  (rows?rows.map(([label,n])=>modUiAccounts.row(label,n,true,true)).join(''):
   quiet('De bewaarde transacties verklaren het totaal niet volledig. Alleen het totaal is bekend.'));
 const summary=parts('Verkoop en verhuur',sales)+parts('Aankoop en huur',signings);
 if(!summary)return '';
 return '<details class="budget-sheet transferBreakdown49"><summary>Bedragen per soort transfer</summary>'+summary+
  quiet('De koopsom telt hier volledig mee. Het depot en de betaling in termijnen staan apart.')+'</details>';
}
function loanShares49(t){
 const rows=[];
 function include(p,own){
  const l=p.loan;
  if(!l||l.end42!=null&&w.day>=l.end42)return;
  const share=own?1-(l.share??1):l.share??1;
  rows.push(modUiAccounts.row(p.name+' · '+(own?'verhuurd':'gehuurd')+' · '+(share*100).toLocaleString('nl-NL')+'%',wage(p)*share,true));
 }
 for(const p of t.roster)include(p,false);
 for(const p of modWorldLoans.onLoan22(w,t))include(p,true);
 return rows.length?'<details class="budget-sheet loanShares49"><summary>Jouw deel van het weekloon</summary>'+
  rows.join('')+quiet('Deze bedragen vallen onder spelerslonen. Ze zitten niet in de huursom.')+'</details>':'';
}
function purchases49(t){
 const L=modWorldLoans,{row}=modUiAccounts;
 const pending=t.roster.filter(p=>p.loan?.option!=null&&(p.loan.must28||p.loan.purchase42));
 return futureDeals14(t)+pending.map(p=>{
  const l=p.loan,n=l.purchase42||{},deposit=L.deposit42(l),advance=n.advance||0,due=L.due42(l),later=n.later||0;
  return '<details class="budget-sheet"><summary>'+esc(p.name)+' · '+(l.must28?'Koopplicht':'Voorwaardelijke koop')+'</summary>'+
   row('Huursom',l.fee,true)+row('Koopsom',l.option,true)+row('Tekengeld',l.agreed17?.fee,true)+
   row('In depot',deposit,true)+row('Al aan de verkoper betaald',advance)+
   row('Te betalen bij overname',modWorldFinance.round9(due-later),true)+row('Termijn op '+fullDay49(w,w.year+1,1),later,true)+
   quiet((l.must28?'De overname staat vast.':(L.triggers42[n.trigger]||'Bij het halen van de afgesproken voorwaarde')+(n.games?' · '+quantity(n.games,'duel'):'')+'.')+
    ' De huursom staat los van de koopprijs. Het depot en een voorschot zijn al van de kas af.')+'</details>';
 }).join('');
}
function finance15(){
 const t=me(),b=budgetForecast(w,t),year=t.ledger?.preEntry11?null:t.ledger;
 const closed=year?.year===w.year,f=closed?year:t.flows||{};
 const {row,report}=modUiAccounts;
 const current=modUiAccounts.current49(t,w.year);
 const downloadBtn=btn('financial14',ico('file')+' Financieel verslag','download15');
 if(page15==='Toezicht')return modUiLicensing.clubReport11(w,t)+
  '<nav class="financeLinks346">'+jump('Geld','Boekhouding',ico('list')+' Boekhouding')+
  jump('Geld','Afspraken',ico('file')+' Termijnen')+jump('Geld','Contracten',ico('team')+' Lonen')+'</nav>';
 if(page15==='Overzicht'){
  const plan=!w.custom&&!t.insolvent22&&w.strength?.[t.country]?modWorldFinance.commitment42(w,t):null;
  const detail=modUiAccounts.business9(w,t,plan);
  const own=modWorldFinance.human9(w,t);
  return finance31(t,b,closed?year:current,closed,plan)+
   (own||t.media44?.status==='held'?detail:topics('business',[['Jaarplan, sponsors en publiek',detail]]))+
   (own?jump('Eigendom','Beleid','Budgetten bepalen'):jump('Bestuur','Overleg','Overleg met het bestuur'))+
   btn('financial14','Financieel verslag','tiny');
 }
 if(page15==='Contracten')return isOwnerDesk42()?ownerContracts42(t):roster15('Contracten');
 if(page15==='Clubs'){
 const all=Object.values(w.teams),clubs=all.filter(x=>x.country===nation),red=all.filter(x=>x.cash<0);
 const standing=x=>{
  const q=modUiLicensing.publicStatus49(modWorldLicence.report11(w,x));
  const status=q.ban&&q.action!=='ban'?q.title+' · Transferverbod':q.title;
  return line15(crest(x)+esc(x.name),amount15(x.cash),esc(status)+(x.debt20?' · Lening '+cash(x.debt20):''),'clubpage:'+x.id+':money');
 };
 return panel('Clubkassen',countries15()+stats15([[nation],amount15(sum15(clubs.map(x=>x.cash)))],['In het rood',clubs.filter(x=>x.cash<0).length+' / '+clubs.length])+
 tabs15('part15',[0,1,2,3,4].map(d=>[d,d===4?'Wacht':'D'+(d+1)]),part15)+clubs.filter(x=>x.division===part15).sort((a,b)=>b.cash-a.cash).map(standing).join('')+btn('toezicht11:land:'+esc(nation),'Openbaar licentieregister · '+esc(nation))+
 quiet('Wereldwijd '+cash(sum15(all.map(x=>x.cash)))+' · '+(red.length?quantity(red.length,'club')+' met een tekort van '+(red.length===1?'':'samen ')+cash(-sum15(red.map(x=>x.cash))):'geen clubs met een tekort')+'. '+modUiAccounts.licenceHistory11(w)));
 }
 if(page15==='Verslagen'){
  const list=modUiDesk.books49(w,t),chosen=list.find(b=>b.year===year15);
  const raw=modUiDesk.reportHTML(w,t,chosen);
  const content=raw.slice(raw.indexOf('<header>'),raw.indexOf('</html>')).replace('<header>','<div class="cap16">').replace('</header>','</div>');
  const choose=list.length?tabs15('year15',[[0,'Huidig'],...list.map(h=>[h.year,'S'+h.year])],chosen?.year||0):'';
  const save=btn('export16:'+t.id+':'+(chosen?.year||0),'Verslag S'+(chosen?.year||w.year)+' opslaan','primary');
  return panel('Financieel verslag',choose+'<div class="actions">'+save+(!chosen?btn('boardroom','Contracten bekijken'):'')+'</div><div class="report16">'+content+'</div>');
 }
 if(page15==='Premies'){
  const total=closed?f.prizes:t.prize??0;
  // Empty fields in active accounts mean no award. If a legacy total
  // is incomplete, keep its unrecorded components explicitly unknown.
  const complete=total===(f.cup||0)+(f.entry||0)+(f.result||0)+(f.title||0);
  const prize=(label,value)=>row(label,value??(complete?0:null),true);
  return panel('Prijzengeld',prize('Nationale beker',f.cup)+prize('Europese start- en rondegelden',f.entry)+
   prize('Wedstrijdpremies',f.result)+prize('Europese titel',f.title)+row('Totaal',total,true)+prizeReceipts49(t)+'<h3>Europese premies</h3>'+tabs15('cup15',euros.map((n,i)=>[i,['Champions','Europa','Conference'][i]]),cup15)+
 [[4300,'Startgeld'],[550,'Per zege'],[180,'Per gelijkspel'],[5200,'Halve finale'],[6800,'Finale'],[5000,'Titelbonus']].map(([n,k])=>row(k,Math.round(n*modWorldFinance.europeanRates[cup15]),true)).join('')+quiet('De wedstrijdpremies gelden tot en met de halve finale. Bij de finale komt de titelbonus bovenop het finalegeld.')+jump('Europa','','Bekijk de toernooien'));
 }
 if(page15==='Transfers'){
  const money=(label,n)=>row(label,n||0,true,true);
  return panel('Transfers en contracten',money('Verkoop en verhuur',f.sales)+money('Aankoop en huur',-f.signings)+money('Contractkosten',-f.fees)+
   money('Gereserveerd in depot',f.depot14)+money('Termijncorrecties',f.term20)+money('Netto',modUiAccounts.transferCash346(f))+
   transferBreakdown49(t,f)+(closed?'':loanShares49(t))+purchases49(t)+jump('Transfers','Transacties','Bekijk transacties')+jump('Geld','Afspraken','Openstaande termijnen'));
 }
 if(closed&&(page15==='Prognose'||page15==='Boekhouding'))return panel('Afgesloten boekjaar · S'+w.year,netResult346(year.balance9,true)+report(year)+downloadBtn);
 if(page15==='Prognose'){
  const plan=!w.custom&&!t.insolvent22&&w.strength?.[t.country]?modWorldFinance.commitment42(w,t):null;
  const brief=modUiClubStart.money(w,t,b,modWorldLicence.report11(w,t),plan);
  const headline=brief||stats15(['Verwachte kas',amount15(b.closing)],['Verandering',modUiShared.changeCash49(b.closing-t.cash)])+
   quiet('Zonder toekomstige kaartverkoop.');
  const result=modUiAccounts.resultDetails347(modUiAccounts.resultForecast347(w,t,b));
  return panel('Jaarprognose',result+headline+modUiAccounts.ticketRisk49(b)+modUiAccounts.payrollForecast49(w,t,b)+modUiAccounts.paymentCalendar43(w,t)+jump('Geld','Toezicht','Controleer de dekking')+'<details class="budget-sheet"><summary>Alle inkomsten en uitgaven</summary>'+row('Clubkas nu',t.cash,true)+row('Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0),true)+row('Premie eindstand',b.merit)+(b.bonuses45?row('Verdiende premies voor spelers en trainer',-b.bonuses45):'')+modUiAccounts.seasonTickets45(b,false)+row('Spelerslonen nog te betalen',-b.remaining11,true)+row('Bondslicentie',-b.licence)+row('Exploitatie',-b.operations+(b.planned37||0),true)+row('Na oplevering',-b.planned37)+row('Onderhoud',-b.maintenance,true)+row('Roodstandsrente',-b.interest)+row('Restant sponsoring min personeel',b.commercial)+row('Aflossing en leenrente',b.financing)+row('Termijnen',b.instalments)+(b.purchases?row('Verplichte overnames na aanbetaling',-b.purchases):'')+modUiAccounts.transferRows49(b)+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+quiet(w.finance30From>w.year?'Voor dit lopende seizoen blijven de oude tarieven gelden. Vanaf volgend seizoen veranderen de vaste inkomsten en de kosten voor publieksdiensten en grote thuiswedstrijden.':'In de exploitatie zit '+cash(modWorldFinance.settlement(w,t).medical35)+' voor medische begeleiding en '+cash(modWorldFinance.settlement(w,t).school29)+' voor de jeugdopleiding. Ook competitie, selectie, stadioncapaciteit en scouting tellen mee. '+(modWorldFinance.settlement(w,t).services30?'In dit bedrag zit '+amount15(modWorldFinance.settlement(w,t).services30)+' voor administratie, media en supporters. ':'')+'De organisatie van thuiswedstrijden betaal je per duel. Bij grote opkomsten stijgen de kosten per bezoeker.')+quiet('De eindstand telt mee zodra die vaststaat. Nieuwe premies, licenties en divisiewissels kunnen het saldo aan het eind van het seizoen nog veranderen.')+'</details>'+downloadBtn)+modUiAccounts.debtCard10(w,t);
 }
 const entries=modUiAccounts.cashRows49(current).map(([label,n],index)=>entry346(label,n,index)).join('');
 return panel('Boekhouding · S'+w.year,stats15(['Saldo aan het begin van het seizoen',t.opening==null?'Onbekend':cash(t.opening)],['Mutatie',t.opening==null?'Onbekend':modUiShared.changeCash49(t.cash-t.opening)])+'<div class="entries346">'+empty15(entries,'Nog geen kasbewegingen.')+'</div>'+row('Clubkas nu',t.cash,true)+netResult346(modWorldFinance.snapshot9(w,t),false)+downloadBtn);
}
function transfer15(){
 const t=me();
 if(page15==='Rapporten')return reports21();
 if(page15==='Shortlist')return watchedYouth29()+transfer();
 if(page15==='Clubrelaties')return partnerPanel49();
 if(page15==='Huur'){
 const players=t.roster.filter(p=>p.loan),out=outgoingLoans(w);
 const terms=p=>(p.loan.end42?'Terug op '+dateLabel(w,p.loan.end42)+' · ':'')+Math.round((p.loan.share??1)*100)+'% loon voor de huurclub · '+(p.loan.option!=null?(p.loan.must28?'koopverplichting ':p.loan.purchase42?'voorwaardelijke koop ':'koopoptie ')+cash(p.loan.option)+' vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))+(p.loan.agreed17?' · '+modWorldDeals.roles17[p.loan.agreed17.role]+' · '+cash(p.loan.agreed17.weekly)+'/week':''):'geen koopoptie');
 const last=w.day<=26?26:end16(w);
 const deadline=w.finished?'Seizoen afgesloten':!windowOpen(w)?'Huurmarkt gesloten':w.day===last?'Laatste huurdag':'Huurmarkt open t/m '+dateLabel(w,last);
 const period='<details class="leasePeriod346"><summary>'+ico('calendar')+esc(deadline)+'</summary>'+marketClock14()+'</details>';
 const actions='<div class="leaseLinks346">'+btn('rent15',ico('search')+'Huurmarkt','primary')+jump('Transfers','Clubrelaties',ico('deal')+'Clubrelaties')+
  jump('Selectie','',ico('team')+'Verhuur via spelersprofiel')+'</div>';
 return waitingRent49()+rentRequests49()+panel('Huur en koopopties',period+actions+
  (players.length||out.length?quiet('Tik op een huurspeler voor afspraken, contact of beëindiging.'):'')+'<h3>Gehuurd</h3>'+empty15(players.map(p=>line15(esc(p.name),esc(name(p.loan.owner)),terms(p)+'<br>'+message27(t,p),'contract27:'+p.id+':'+t.id)+btn('player:'+t.roster.indexOf(p)+':Beheer',p.loan.option!=null?'Speler en koopoptie':'Spelersprofiel','tiny')).join(''),'Geen huurspelers.')+'<h3>Verhuurd</h3>'+empty15(out.map(({p,t:borrower})=>line15(esc(p.name),esc(borrower.name),terms(p)+'<br>'+message27(borrower,p),'contract27:'+p.id+':'+t.id)+btn('loanProgress12:'+p.id,'Ontwikkeling','tiny')).join(''),'Geen uitgaande huur.')+history27(t));
 }
 if(page15==='Bodarchief')return futureDeals14(me())+panel('Afgehandelde biedingen',tabs15('bid15',['','Afgerond','Vastgelegd','Afgewezen','Ander aanbod','Verlopen','Ingetrokken'].map(x=>[x,x||'Alles']),bid15)+empty15((w.bidLog||[]).filter(x=>x.club===w.club&&(!bid15||x.state===bid15)).map(x=>line15(esc(x.name),esc(x.state),'S'+x.year+' · '+dateLabel(x,x.day)+modWorldMarket.clock346.stamp(x)+' · '+(x.incoming?'Van ':'Aan ')+esc(x.other==='free'?'Vrije markt':name(x.other))+' · '+cash(x.amount)+
  (x.sellOn?' · '+esc(x.sellOn)+'% van de doorverkoopwinst':x.sellOn===0&&x.incoming&&['Afgerond','Vastgelegd'].includes(x.state)?' · Zonder winstaandeel':'')+
  (!x.incoming&&x.week17?' · '+modWorldDeals.roles17[x.role17]+' · '+cash(x.week17)+'/wk':'')+(x.reason17?' · '+esc(x.reason17):''),x.player346?'story20:'+esc(x.player346):'')).join('')));
 return transfer();
}
function summary15(ff,id){
 const games=ff.filter(f=>f.sc&&!f.withdrawn22&&!f.forfeit14&&(!id||[f.h,f.a].includes(id))),n=games.length;
 if(!n)return quiet('Nog geen wedstrijden gespeeld.');
 const scores=games.map(f=>id&&id===f.a?f.sc.slice().reverse():f.sc);
 const a=sum15(scores.map(x=>x[0])),b=sum15(scores.map(x=>x[1])),d=scores.filter(([x,y])=>x===y).length,v=scores.filter(([x,y])=>x>y).length;
 const cells=[['played','Duels',n],['goals','Goals',id?a+' – '+b:a+b],['average','Per duel',((a+b)/n).toFixed(2).replace('.',',')],
  ...(id?[['record','W – G – V',v+' – '+d+' – '+(n-d-v)],['clean','De nul',scores.filter(x=>!x[1]).length]]:
   [['draw','Gelijk',d+' ('+(100*d/n).toFixed(1).replace('.',',')+'%)'],['nil','0 – 0',scores.filter(x=>!x[0]&&!x[1]).length]])];
 return '<div class="nums15 sportStats346"'+sportSource346(games,id)+'>'+cells.map(([k,label,value])=>
  btn('sport346:'+k,'<small>'+label+'</small><b>'+value+'</b>','scoreCard346')).join('')+'</div>';
}
function honours15(kind){
 const seasons=[{year:w.year,winners:w.winners},...w.history];
 return empty15(seasons.map(h=>{
 const rows=Object.entries(h.winners||{}).filter(([title,id])=>kind==='eu'?euros.includes(title)||title==='Europese Supercup':kind==='nat'?id?.startsWith('n'):id===w.club);
 const c=h.clubs?.[w.club];
 if(kind==='club'&&c?.place===1&&c.division<4)rows.unshift([divName(c.division),w.club]);
 if(kind==='club'&&h.year===w.year&&w.finished&&me().division<4&&w.pyramid[me().country][me().division][0]===w.club)rows.unshift([divName(me().division),w.club]);
 return rows.length?'<h3>Seizoen '+h.year+'</h3>'+rows.map(([title,id])=>{
  const final=modUiTournamentPanels.final33(h,title);
  const own=modUiTournamentPanels.title33(w,h,id);
  const action=h.year===w.year?id.startsWith('n')?'focus15:'+id:'clubview:'+id:'old20:'+h.year+':'+id;
  return line15(esc(LEAGUE[title]?'Beker '+title:title),crest(byId[id])+esc(own),final?'Finale · '+final.f.sc.join('–'):'',final?.action||action);
 }).join(''):'';
 }).join(''),'Er zijn nog geen prijzen uitgereikt.');
}
