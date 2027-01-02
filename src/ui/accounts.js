// ui/accounts.js
const modUiAccounts=(()=>{
const {riskPanel}=modUiLicensing;
const {cash,changeCash49}=modUiShared;
const {budgetForecast,europeanRates}=modWorldFinance;
const {euros}=modWorldCompetitions;
const {esc,metric,crest}=modUiShared;

const row=(label,n,force=false,change=false)=>!n&&!force?'':'<div class="moneyrow"><span>'+esc(label)+'</span><b class="'+(n<0?'minus':'plus')+'">'+(Number.isFinite(n)?(change?changeCash49(n):cash(n)):'Onbekend')+'</b></div>';
function transferReceipts49(b){
 const prior=b.resale49||0,refund=b.refund49||0;
 const own=modWorldFinance.round9((b.proceeds||0)-prior-refund);
 return [...(own?[[own<0?'Nog te betalen bij een overstap':'Nog te ontvangen bij een overstap',own]]:[]),
  ...(prior?[['Aandeel in de doorverkoopwinst',prior]]:[]),
  ...(refund?[['Terugbetaling als de overdracht vervalt',refund]]:[])];
}
function transferRows49(b){return transferReceipts49(b).map(([label,n])=>row(label,n)).join('')}
const changeRow49=(k,n,force=false)=>row(k,n,force,true);
const sheet=(heading,body,open=false,id='',part='')=>'<details class="budget-sheet"'+(part?' data-plan-part="'+esc(part)+'"':'')+(id?' id="'+esc(id)+'"':'')+(open?' open':'')+'><summary>'+esc(heading)+'</summary>'+body+'</details>';
function europe(b){
 const earned=(b.entry||0)+(b.result||0)+(b.title||0);
 return sheet('Europees voetbal · '+cash(earned),row('Start- en rondegelden',b.entry,true)+row('Wedstrijdpremies',b.result,true)+row('Titelpremie',b.title,true)+
  '<p>De bonus per wedstrijd gaat tot en met de halve finale naar de winnaar van dat duel. Bij een gelijkspel delen beide clubs in de opbrengst. De finale kent een aparte titelbonus.</p>'+
  euros.map((name,i)=>{
   const fee=x=>cash(Math.round(x*europeanRates[i]));
   return '<h4>'+esc(name)+'</h4>'+row('Startgeld',Math.round(4300*europeanRates[i]),true)+
    '<small>Winst '+fee(550)+' · gelijk '+fee(180)+'<br>Halve finale '+fee(5200)+' · finale '+fee(6800)+'<br>Titel '+fee(5000)+'</small>';
  }).join(''));
}
const count9=n=>Math.round(n||0).toLocaleString('nl-NL');
const label9=(l,v)=>'<div class="moneyrow"><span>'+esc(l)+'</span><b>'+esc(String(v))+'</b></div>';
// Keep booked cash separate from the bank's assessment of future
// receipts. A transfer invoice or salary arrears may already be part
// of the very first payment. Never reserve it a second time.
function available49(w,t,q,plan){
 const F=modWorldFinance;
 const payments=modUiLicensing.paymentEvents49(w,t,q.liquidity44);
 const invoices=plan?.reserved??F.reserved44(w,t);
 const outstanding=F.round9((t.playerDue11||0)+(t.salaryDue22||0));
 const reserved=F.round9(invoices+outstanding);
 // A legacy balance can contain cents. This view does not rebook it.
 const free=t.cash-reserved,first=payments?.first||[];
 const pending=F.round9(first.reduce((sum,e)=>sum+(e.reserved?0:e.n),0));
 const sum=payments?.summary||0,covered=F.round9(sum-pending);
 // The booked balance already has all receipts through today. Only
 // the part of the next payment outside existing reservations still
 // needs cash. The same calculation also works for a mixed deadline.
 const after=F.euroValue(free-pending)/1000;
 // The opening preview, decision desk and accounts refer to the
 // same first payment, even if several bills fall on one day.
 const enough=after>=0,shortNow=first.length?Math.max(0,F.euroValue(sum-t.cash)/1000):0;
 const dayLabel=!first.length?'':first[0].day<=w.day?'Vandaag':modWorldCareer.dateLabel(w,first[0].day);
 const title=!first.length?'':first.every(e=>e.name===first[0].name)?first[0].name:'Meerdere betalingen';
 const warning=!!first.length&&!!(shortNow||!enough||q.arrears);
 const status=!first.length?'':q.arrears?'Achterstand':shortNow?'Kas nu onvoldoende':!enough?'Raakt andere reservering':
  covered===sum?'Volledig gereserveerd':'Gedekt uit kas';
 return {invoices,outstanding,reserved,free,first,sum,pending,covered,after,enough,shortNow,dayLabel,title,warning,status};
}
// A reservation is not an expense. The forecast starts with the
// booked balance and counts each invoice in its own season. A transfer
// from escrow and a returned advance have different counterparties.
function payrollForecast49(w,t,b){
 const F=modWorldFinance;
 const wages=t.flows?.playerCost11||0,late=t.playerDue11||0;
 const bills=(w.globe20?.bills||[]).filter(x=>x.year===w.year&&(x.to===t.id||x.from===t.id)&&F.billDue29(w,x));
 const incoming=bills.reduce((n,x)=>n+(x.from===t.id?x.amount:0),0);
 const outgoing=bills.reduce((n,x)=>n+(x.to===t.id?x.amount:0),0);
 const repay=b.repay45||0,refund=F.round9(b.instalments-incoming+outgoing+repay);
 return sheet('Hoe tellen lonen en termijnen mee?',
  '<p>De prognose begint bij de geboekte clubkas. Een reservering zet geld apart. Alleen de betaling komt in de berekening.</p>'+
  '<h4>Spelersloon</h4>'+row('Loon over het hele seizoen',b.payroll,true)+
  row('Al als loonkosten geboekt',-wages,true)+row('Daarvan nog onbetaald',late,true)+
  row('Nog te betalen',b.remaining11,true)+
  '<p>Dit restant gaat nog van de clubkas af. Het jaarloon houdt rekening met de startdatum en het loonaandeel bij huur. Wie halverwege het seizoen tekent, krijgt alleen de resterende weken betaald.</p>'+
  '<h4>Transfertermijnen in S'+w.year+'</h4>'+changeRow49('Te ontvangen',incoming,true)+changeRow49('Te betalen',-outgoing,true)+
  changeRow49('Terug te krijgen voorschot',refund)+changeRow49('Terug te betalen voorschot',-repay)+
  changeRow49('Per saldo',b.instalments,true)+
  '<p>Latere seizoenen tellen hier niet mee. Verplichte overnames en bedragen uit depot staan apart. Een ontvangst telt pas als beschikbare kas wanneer de betaler heeft betaald.</p>');
}
// Estimate profit from the same cash scenario as the budget. The season
// accounts measure net assets, not receipts. Clear only balances that this
// scenario settles. No offer, credit, ledger or season rule reads this view.
function resultForecast347(w,t,b=budgetForecast(w,t),v=modWorldFinance.snapshot9(w,t)){
 const F=modWorldFinance,L=modWorldLoans,G=modWorldFacilities;
 const missing=note=>({profit:null,rows:[],note});
 if(!Number.isFinite(v?.profit))return missing('De openingsbalans ontbreekt.');
 if(!Number.isFinite(b?.closing)||t.insolvent22||t.withdrawn22===w.year||F.closed11(w,t)||w.custom)
  return missing('Er is geen lopende jaarbegroting.');
 // Instalments due in a later year remain on the balance sheet. A mandatory
 // purchase may also create a new unpaid instalment at registration.
 let later=0;
 for(const x of w.globe20?.bills||[])if(x.year>w.year&&F.billDue29(w,x)){
  if(x.to===t.id)later-=x.amount;
  if(x.from===t.id&&!x.estate22)later+=x.amount;
 }
 for(const [players,side] of [[t.roster,-1],[L.onLoan22(w,t),1]])for(const p of players){
  const l=p.loan,x=l?.purchase42;
  if(!x)continue;
  if(!l.must28&&(x.deposit||x.advance))
   return missing('Een voorwaardelijke overname met een depot of voorschot staat nog open.');
  if(l.must28&&x.later&&!L.blockedPurchase49(w,p))later+=side*x.later;
 }
 // Renovation and repair leave work in progress when delivered. An
 // expansion or upgrade keeps its capital value. Use the actual finish date.
 let repairs=0;
 for(const job of G.jobs(t)){
  if(job.add||job.type==='upgrade'||job.finish>G.stamp(w)+end16(w)-w.day)continue;
  repairs+=job.cost;
 }
 const changes=[
  ['Geboekt resultaat',v.profit],['Resterende kasmutatie',F.round9(b.closing-v.cash)],
  ['Aflossing van de lening',F.charges10(w,t).due],
  ['Eerder geboekte lonen en vergoedingen',F.round9(v.playerDue+v.salaryDue)],
  ['Vooruitontvangen seizoenkaarten',v.deferred],
  ['Eerder ontvangen mediageld',t.media44?.year+1===w.year?v.mediaAdvance44:0],
  ['Wijziging transfertermijnen',F.round9(later-v.claim+v.due)],
  ['Vrijval van het transferdepot',-v.depot14],['Oplevering van herstelwerk',-repairs]
 ];
 if(!changes.every(([,n])=>Number.isFinite(n)))return missing('Er ontbreken gegevens op de balans.');
 const profit=F.round9(changes.reduce((sum,[,n])=>sum+n,0));
 return {profit,rows:changes.filter(([,n],i)=>i<2||n!==0),note:
  'We rekenen met dezelfde eindkas als de begroting, zonder nieuwe kaartverkoop of nieuwe afspraken. Aflossingen verlagen de schuld. Betalingen van al geboekte kosten tellen niet opnieuw als verlies. De eindstand en nieuwe besluiten kunnen de raming veranderen.'};
}
function resultDetails347(q){
 if(q.profit==null)return '<p>Geen resultaatraming. '+esc(q.note)+'</p>';
 return sheet('Verwacht resultaat · '+cash(q.profit),q.rows.map(([label,n])=>changeRow49(label,n,true)).join('')+
  changeRow49('Verwacht resultaat',q.profit,true)+'<p>'+esc(q.note)+'</p>',false,'resultForecast347');
}
function balance49(v){
 const rows=[
  ['Bank',Math.max(0,v.cash),true],['Accommodatie en bouw',v.buildings,true],['Te ontvangen termijnen',v.claim],['Transferdepot',v.depot14],
  ['Totaal bezittingen',v.assets,true],['Roodstand',-Math.max(0,-v.cash)],['Lening',-v.debt],['Te betalen termijnen',-v.due],
  ['Vooruitontvangen kaarten',-v.deferred],['Vooruitontvangen mediarechten',-v.mediaAdvance44],['Te betalen trainersvergoeding',-v.salaryDue],
  ['Te betalen spelersloon',-v.playerDue],['Eigen vermogen',v.equity,true],
  ['Eigen vermogen bij opening',v.opening,true],['Kapitaal en dividend',v.funding,false,true],['Geboekt resultaat',v.profit,true,true]
 ];
 return rows.filter(([,n,force])=>force||!!n);
}
const balanceRows9=v=>balance49(v).map(r=>row(...r)).join('')+
 (v.profit==null?'<p>De openingsbalans ontbreekt in deze oudere carrière.</p>':'');
function debtSchedule10(w,d){
 if(!d.schedule.length)return '';
 const seasons=d.schedule,last=seasons.at(-1),principal=d.principal??d.amount;
 return '<details class="bankCalendar10"><summary>Betalen in '+seasons.length+(seasons.length===1?' termijn':' termijnen')+'</summary>'+
 '<p>Zonder extra aflossingen of rente op roodstand. Je laatste betaling valt op '+contract16(w,last.year-w.year+1)+'.</p>'+
 seasons.map(x=>'<div class="bankRow10"><div><b>'+contract16(w,x.year-w.year+1)+'</b><strong>'+cash(x.due+x.interest)+'</strong><span>Restschuld <em>'+cash(x.closing)+'</em></span></div>'+
 '<div class="biz9-bar"><i style="width:'+(principal?100*x.closing/principal:0)+'%"></i></div>'+
 '<small>'+cash(x.due)+' aflossing · '+cash(x.interest)+' rente</small></div>').join('')+'</details>';
}
// A trainer can request a budget review only at the current employer.
// Never send a shareholder to the board of an unrelated club.
function trainer31(w,t){
 return !w.custom&&!w.finished&&!w.unemployed20&&!t.insolvent22&&w.club===t.id&&
  w.private21?.contract?.club===t.id&&w.owner21?.active!==t.id&&modWorldDeals.controls42(w,t);
}
function debtCard10(w,t,manage=false,advice=null){
 if(w.custom||!t)return '';
 const d=modWorldFinance.debt10(w,t),cap=manage&&modWorldFinance.human9(w,t)&&d.limit;
 const due=d.service+d.overdraftInterest;
 const x=t.insolvent22||t.outside42||!w.strength?.[t.country]?null:modWorldFinance.bridgeLine44(w,t);
 const year=d.schedule[0]?.year??(t.bank10?.year===w.year&&t.bank10.closed?w.year+1:w.year);
 const overdue=modWorldCoachFinance.arrears45(w,t),held=modWorldCoachFinance.held45(w,t);
 return '<section class="bank10"><div class="privateHead10"><span>CLUBKREDIET</span><strong>'+esc(t.name)+'</strong></div>'+
  '<div class="privateSplit10"><div><small>Lening</small><b>'+cash(d.principal)+'</b></div><div><small>Roodstand</small><b'+(d.overdraft?' class="over10"':'')+'>'+cash(d.overdraft)+'</b></div></div>'+
  (x&&(d.overdraft||overdue||x.shortage||x.line)?
   '<details class="line44"'+(x.shortage||d.overdraft?' open':'')+'><summary>Rood staan · '+
    (overdue?'loon open':x.shortage?'tekort verwacht':x.backed?'betalingen gedekt':'controleer de dekking')+'</summary>'+
    label9('Saldo na betalingen'+(x.day!=null?' op '+modWorldCareer.dateLabel(w,x.day):''),cash(x.secured))+
    label9('Toegestane roodstand',cash(x.line))+
    '<p>'+(x.reason?esc(x.reason)+' ':'')+'Dit is de ruimte om rood te staan. Bij elke nieuwe uitgave kijkt de bank opnieuw. Bij Toezicht zie je wat je wanneer moet betalen.</p></details>':'')+
  (due?'<div class="privateTotal10"><span>Te betalen op '+contract16(w,year-w.year+1)+'</span><b>'+cash(due)+'</b></div><small>Rente en aflossing zijn al van het verwachte saldo afgetrokken.</small>':'')+
  (held?'<p>Over de ontslagvergoeding loopt nog overleg. Houd '+cash(held)+' vrij tot er een besluit is.</p>':'')+
  (overdue?'<p class="unpaid10">'+cash(overdue)+' aan lonen staat nog open naast deze schuld.</p>':'')+
  (d.principal||d.overdraft||due?'<details><summary>Rente en aflossing · '+contract16(w,year-w.year+1)+'</summary>'+
    label9('Aflossing',cash(d.due))+label9('Leenrente',cash(d.interest))+label9('Roodstandsrente',cash(d.overdraftInterest))+
    '<p>Hiervan is '+cash(d.accrued+d.overdraftAccrued)+' rente opgebouwd. We rekenen vanaf vandaag met dezelfde lening en roodstand.</p></details>':'')+
  debtSchedule10(w,d)+
  (trainer31(w,t)?'<p>Het bestuur beslist over lenen. Als trainer kun je de lening bekijken.</p>':'')+
  '<details'+(manage?' id="loanEntry44"':'')+'><summary>'+(d.limit?'Voorlopige limiet · '+cash(d.limit):'Geen nieuwe lening')+'</summary>'+
  (d.reason?'<p>'+esc(d.reason)+'</p>':'')+
  (cap?'<p>De rente is 5,5% per seizoen. Je betaalt de eerste termijn op '+contract16(w,1)+'.</p>'+
   (advice?'<p>Je bestuur adviseert '+cash(advice.amount)+' voor de komende betalingen. Je kiest zelf.</p><button data-money44="suggest" data-amount="'+advice.amount+'">Vul adviesbedrag in · '+cash(advice.amount)+'</button>':'')+
   '<label>Leenbedrag in euro’s<input id="biz9loan" type="number" inputmode="numeric" min="1000" step="1000" max="'+(1000*cap)+'" placeholder="Vanaf 1000" aria-describedby="loanStep49"></label><p id="loanStep49">Kies een veelvoud van € 1.000. De bank beoordeelt het gekozen bedrag opnieuw.</p>'+
   '<button data-act="fund9">Lening bekijken</button>':'')+
  '<details><summary>Hoe rekent de bank?</summary>'+
  '<p>De rente telt per dag. Je betaalt 5,5% per seizoen over de lening en 4% als je rood staat. Elk seizoen betaal je 24% van de resterende lening terug, afgerond op € 1.000, plus € 1.000. De laatste keer betaal je alleen wat je nog schuldig bent.</p>'+
  '<p>De bank controleert of je alle rekeningen, aflossingen en vervangers kunt betalen. Van sponsorgeld telt alleen het vaste bedrag mee. Zolang de lening loopt kun je geen nieuwe afsluiten of winst uitkeren.</p>'+
  '<p>Als je leent, stijgen je saldo en je schuld evenveel. Als je terugbetaalt, dalen beide. Alleen de rente verlaagt je winst.</p>'+
  '</details></details></section>';
}
// Render the very same offer the owner signs. Its cash figure already
// includes immediate wage payments. Opening this sheet makes no posting.
function previewLoan10(w,t,n,q){
 if(!t||!modWorldFinance.human9(w,t)||!Number.isSafeInteger(n)||n<1)return '';
 q??=modWorldFinance.loanQuote44(w,t,n);
 if(n>q.limit||q.ok&&n!==q.amount)return '';
 if(!q.serviceable){
  const r=q.refusal;
  return '<div id="loanRefused44" class="bank10 loanDesk49"><b>De bank weigert '+cash(n)+'</b>'+
   (r?'<p>De bank verwacht dat de club op '+fullDay49(w,r.year,r.day)+' niet alles kan betalen.</p>'+
    label9('Verwacht tekort',cash(-r.cash))+
    (q.entry49?.blocked?'<p>De basisvoorzieningen zijn niet op tijd klaar voor de inschrijving.</p>':''):
    '<p>'+esc(q.reason)+'</p>')+
   '<p>Je hebt niets geleend. Je kunt het bedrag aanpassen en opnieuw laten controleren.</p></div>';
 }
 const date=contract16(w,1),interest=modWorldFinance.round9(q.totalInterest-q.accrued49);
 const paid=modWorldFinance.round9(t.cash+n-q.afterDraw49);
 return '<div class="bank10 loanDesk49">'+
  '<div class="loanMain49">'+label9('Je leent',cash(n))+
  label9('Kas na opname',cash(q.afterDraw49))+'</div>'+
  (paid>0?'<p>De club betaalt meteen '+cash(paid)+' aan achterstallig loon.</p>':'')+
  label9('Eerste betaling · '+date,cash(q.due+q.interest))+
  label9('Rente op deze lening',cash(interest))+
  label9('Totaal terug te betalen',cash(n+q.totalInterest))+
  (q.accrued49?'<p>De eerste betaling en het totaal bevatten ook '+cash(q.accrued49)+' rente over een eerdere lening.</p>':'')+
  modUiLicensing.loanEntry49(q)+
  (q.peak44>0?'<p class="unpaid10" id="loanPeak44"><b>De club verwacht op '+fullDay49(w,w.year,q.peakDay44)+' nog '+cash(q.peak44)+' tekort.</b> Je kunt pas opnieuw lenen als deze lening is afgelost.</p>':'')+
  '<p>De rente is 5,5% per seizoen. Zolang de lening loopt, mag je geen winst uitkeren.</p>'+
  debtSchedule10(w,q)+
  '<details class="loanMath44"><summary>Hoe rekent de bank?</summary>'+
  label9('Aflossing · '+date,cash(q.due))+label9('Rente · '+date,cash(q.interest))+
  label9('Laagste verwachte eindsaldo',cash(q.bankLow))+
  '<p>De rente loopt vanaf vandaag. Rood staan kost extra. De bank rekent met een normale kaartverkoop.</p>'+
  (w.day<18&&w.registered42!==w.year&&!(t.site37?.desk42?.year===w.year&&t.site37.desk42.confirmed)?
   '<p>De club rekent bij de loonbetaling al op inkomsten uit deelname. De bank telt die voor roodstand pas mee na inschrijving.</p>':'')+
  '</details></div>';
}
function payText44(q,w){
 if(!q)return '';
 const when=day=>fullDay49(w,w.year,day);
 return (q.first<q.day?'Al op '+when(q.first)+' kan de club door deze keuze geld tekortkomen. ':'')+
  'Op '+when(q.day)+' komt de club naar verwachting '+cash(q.peak)+' tekort. '+
  (q.without?'Deze keuze vergroot dat tekort met '+cash(q.extra)+'.':'Zonder deze keuze kan de club die betaling wel doen.')+
  (q.reserved||q.reservedPay?' Ook je andere biedingen zijn meegerekend.':'');
}
function confirm42(w,t,p,terms){
 if(w.owner21?.active!==t.id||terms.delegated)return true;
 const plan=modWorldFinance.commitment42(w,t,p,terms);
 if(plan.hard&&!terms.dependent)return false;
 const date=payText44(modWorldFinance.payPressure44(w,t,p,terms),w);
 if(!plan.warning&&!plan.hard&&!date)return true;
 const low=Math.min(...plan.rows.map(r=>r.downside-r.conditional));
 const facts=[date,plan.hard||plan.warning,'Saldo direct na betaling '+cash(plan.today)+'.'];
 if(low<0)facts.push('Bij tegenvallers kan je saldo dalen tot '+cash(low)+'.');
 if(plan.rows.some(r=>r.cash<0))
  facts.push('Pas als je niet meer kunt betalen en herstel onhaalbaar is, dreigt faillissement.');
 if(date)facts.push('Je kunt extra geld regelen of het voorstel aanpassen.');
 return window.confirm(facts.filter(Boolean).join('\n')+'\nToch akkoord gaan?');
}
function indexedPay49(w,t,plan,r){
 if(!r.level49||w.reseated42===w.year)return '';
 const {count,change}=r.level49;
 const note=(title,body)=>'<p><strong>'+esc(title)+'</strong><br>'+esc(body)+'</p>';
 const next=plan.outlook.field49?.division;
 const clause=count===1?'1 niveauclausule':count+' niveauclausules';
 if(next==null)return r.year===w.year+1?
  note(clause,'Niveau nog open · huidig loon gebruikt'):'';
 if(next===t.division)return r.year===w.year+1?note(clause,'Zelfde klasse · loon gelijk'):'';
 const suffix=next<t.division?' bij promotie':' bij degradatie';
 if(!change)return note(clause+suffix,'Loon gelijk na afronding');
 return note(clause+suffix,cash(Math.abs(change))+(change<0?' minder':' meer')+' loon');
}
function projectedLeague49(w,o,detailed=false){
 const f=o.field49;
 if(!f)return '';
 const name=modWorldCompetitions.divName(f.division);
 const source=w.reseated42===w.year?'De licentiebesluiten zijn verwerkt.':
  'Gebaseerd op de sportieve uitslag. De licentiebesluiten kunnen de indeling nog wijzigen.';
 return '<p><b>Raming S'+(w.year+1)+' · '+esc(name)+'</b><br>'+source+'</p>'+
  (detailed?row('Verwachte tv-rechten',f.rights,true)+row('Nieuwe sponsor, schatting',f.sponsor,true)+
   row((f.home===1?'Eén thuisduel':f.home+' thuisduels')+' in dit schema',f.gates,true)+
   row('Geschat plaatsingsgeld',f.merit,true):'');
}
function scenario42(w,t,plan,next,terms,p){
 const o=plan.outlook,source=t.outlook42,previous=t.ledger?.outlook42;
 const basis=modWorldRecruitment.squad42(w,t);
 const summer=modWorldRecruitment.squad42(w,t,1);
 const departing=basis.players.filter(x=>!x.loan&&x.contract===1&&!(terms.renew&&x.id===p?.id)&&
   !modWorldMarket.agreement14(w,x));
 const keep=departing.reduce((n,x)=>n+52*modCorePlayers.wage(x),0);
 const core=summer.players.length+Number(!!p&&plan.years>0&&!summer.players.some(x=>x.id===p.id));
 const staffing=n=>Math.min(5,n)+' basis · '+Math.max(0,n-5)+' bank';
 return sheet('Verwachtingen en keuzeruimte',
  label9('Geschatte eindpositie',t.division===4?'Wachtkamer':String(o.place).replace('.',','))+
  row('Europa ontvangen dit jaar',o.received)+row('Europa ingeroosterd, nog te ontvangen',o.entry)+
  row('Resultaatpremies open duels tot',o.prize)+row('Bekerwinst open duels tot',o.cup)+
  (w.nextEntries41?
   (o.known?row('Startgeld Europa volgend seizoen',o.known):label9('Volgend seizoen','Geen Europees ticket'))+
   row('Europa in latere jaren, schatting',o.repeat)+
   '<p>Voor volgend seizoen telt alleen het startgeld van je ticket. Zonder ticket rekenen we op € 0 uit Europa.</p>':
   row('Europa volgend seizoen, schatting',o.repeat)+
   '<p>De plaatsen zijn nog niet verdeeld. Dit bedrag kan ook op € 0 uitkomen.</p>')+
  projectedLeague49(w,o,true)+
  row('Jaaropbrengst voorzichtig',o.cautious,true)+row('Jaaropbrengst verwacht',o.normal,true)+
  row('Jaaropbrengst optimistisch',o.ambitious,true)+row('Waarmee de club rekent',o.estimated,true)+
  row('Verschil rechten bij promotie',o.advance)+row('Verschil rechten bij degradatie',-o.setback)+
  (source?.year===w.year?row('Begrote omzet bij seizoensstart',source.income)+row('Begrote loonlast bij seizoensstart',-source.wages):'')+
  (previous?changeRow49('Omzet versus vorige begroting',previous.error):'')+
  (next&&departing.length?'<h3>Kern behouden of afbouwen</h3><p>'+esc(departing.map(x=>x.name).join(', '))+
   ' kan vertrekken. Vergelijk bij gelijk loon en zonder tekengeld, onder voorbehoud van akkoord.</p>'+
   label9('Zonder verlenging',staffing(core))+row('Loon komend jaar',-next.payroll)+row('Kas zonder verlenging',next.cash,true)+
   label9('Allemaal behouden',staffing(core+departing.length))+row('Loon bij verlengen',-next.payroll-keep)+
   row('Kas bij verlengen',next.cash-keep,true):''),false,'','scenario');
}
function paymentCalendar43(w,t,p=null,terms={},preview=null){
 const seasons=modWorldFinance.paymentCalendar43(w,t,p,terms,preview);
 if(!seasons.length)return '';
 const urgent=seasons.find(s=>s.first);
 const date=(year,e)=>(e.kind==='close'?'afrekening · ':'')+fullDay49(w,year,e.day);
 const heading=urgent?'Eerste minstand · '+date(urgent.year,urgent.first)+' · '+cash(urgent.first.cash):'Geen minstand verwacht';
 return sheet('Betaaldagen · '+heading,
  '<p>Verwacht saldo na rekeningen en lonen, zonder extra krediet of nog te innen transfertermijnen. Kaartverkoop en premies tellen pas mee bij de afrekening. Voor latere seizoenen gaan we uit van dezelfde divisie.</p>'+
  seasons.map(({year,first,deepest,recovery,events})=>{
   const end=events.at(-1),pay=events.find(e=>e.kind==='pay');
   return '<h4>Seizoen '+year+'</h4>'+
    (pay?row('Loonronde · '+date(year,pay),pay.cash,true):'')+
    (first&&first!==deepest?row('Eerste minstand · '+date(year,first),first.cash,true):'')+
    row('Laagste saldo · '+date(year,deepest),deepest.cash,true)+
    (p?row('Zonder dit voorstel op dat moment',deepest.without,true):'')+
    (first?label9('Weer op nul of hoger',recovery?date(year,recovery):'Dit seizoen nog niet'):'')+
    (p?row('Eindsaldo zonder voorstel',end.without,true)+row('Eindsaldo met voorstel',end.cash,true)+
       changeRow49('Totaal verschil t/m seizoen '+year,end.delta,true):row('Bij afrekening',end.cash,true));
  }).join('')+
  '<small>Verwachte verkoop telt niet als beschikbaar geld. Vergelijk bij een tekort ook een korter contract of minder tekengeld. Controleer de kas opnieuw na ieder akkoord.</small>',false,'','payments');
}
function ticketRisk49(b){
 const {risk45:n,atRisk45:atRisk}=b.passes45||{};
 if(!n||!b.refund45)return '';
 return '<p class="warning17">'+(n===1?'1 thuisduel in gevaar':' '+n+' thuisduels in gevaar')+
  ' door spelerstekort. Kun je toch spelen, dan betaal je '+cash(atRisk)+' minder terug voor seizoenkaarten.</p>';
}
function seasonTickets45(b,withWarning=true){
 if(!b.refund45)return '';
 return row(b.passes45?.risk45?'Verwachte terugbetaling seizoenkaarten':'Terug te betalen seizoenkaarten',-b.refund45)+
  (withWarning?ticketRisk49(b):'');
}
function homeSaving45(h){
 if(!h?.dates||!(h.refund>0))return '';
 return '<p class="warning17">Met deze speler kun je mogelijk '+h.dates+(h.dates===1?' extra thuisduel':' extra thuisduels')+
  ' spelen. Dan betaal je '+cash(h.refund)+' minder terug voor seizoenkaarten. Het contract kost dit seizoen '+cash(h.cost)+
  '. Er komt nu geen geld bij.'+
  (h.appearances?' Reken ook op maximaal '+cash(h.appearances)+' aan wedstrijdpremies voor de huidige selectie bij de geplande extra duels.':'')+
  (h.loss?' De organisatie kost naar schatting '+cash(h.loss)+' meer dan de losse kaartverkoop oplevert.':'')+'</p>';
}
function allowance31(w,t,transfer){
 const key=transfer?'reserve':'wages',chair=t.board20.name;
 const granted=w.private21?.extra?.[key],label=transfer?'Ruimte voor aankopen':'Ruimte voor loon';
 const prior=w.private21?.talks?.find(r=>r.key===key&&r.year===w.year&&r.club===t.id);
 const message=granted?.year===w.year&&granted.club===t.id?'Het bestuur heeft de extra ruimte voor dit seizoen al meegerekend.':
  prior?.due!=null&&!prior.closed?'Het bestuur behandelt je verzoek op '+fullDay49(w,prior.year,prior.due)+'.':
  prior?'Bekijk het antwoord van '+prior.chair+' in het overleg. Bespreek het opnieuw als de omstandigheden veranderen.':
  'Je kunt voorzitter '+chair+' om herziening vragen bij ‘'+label+'’. Het bestuur beoordeelt je verzoek binnen de bestaande clubkas.';
 return '<aside class="ask31"><p>'+esc(message)+'</p>'+
  '<button type="button" class="primary" data-act="go15:Bestuur:Overleg">Naar overleg zonder te tekenen</button></aside>';
}
function commitment42(w,t,p=null,terms={},preview=null,bid=null){
 if(!t||w.custom||t.insolvent22||!w.strength?.[t.country]||
    (p&&!(terms.weekly>0)&&!terms.loan)||!Number.isFinite(terms.fee??0))return '';
 // Let the same desk decide the wage cap, licence and priority as it
 // would at signature. A denied mandate still permits a cost preview.
 const review={},consent=p&&terms.renew?modWorldDeals.renewPermit11(w,t,p,terms.fee??0,terms.weekly,terms,review):null;
 const plan=review.plan??preview??modWorldFinance.commitment42(w,t,p,terms),next=plan.rows.find(a=>a.cover);
 const loan=terms.loan&&terms.must28?modWorldLoans.due42(terms):0;
 const free=plan.free-(terms.instalment||0)-loan;
 const booked=Math.max(0,-(t.flows?.depot14||0));
 const warning=next?.cover.openings.length>=2?'<p class="warning17">'+next.cover.openings.length+
  ' basisplaatsen komen deze zomer vrij. '+(next.cover.missing?'Nog '+modUiShared.quantity(next.cover.missing,'plek','plekken')+' zonder opvolger.':'De eigen reserves en aanwinsten kunnen doorschuiven.')+'</p>':'';
 let replacement=0;
 const report=plan.rows.map(r=>{
  const c=r.cover;
  replacement=modWorldFinance.round9(replacement+(r.annual||0));
  const detail=(r.dayOne44!=null?row('Kas op '+fullDay49(w,r.year,1)+' na licentie en termijnen',r.dayOne44,true):'')+row('Gewone inkomsten',r.income,true)+row('Vaste lasten buiten spelersloon',-r.fixed,true)+
   row('Contractloon inclusief huuraandelen',-r.payroll,true)+indexedPay49(w,t,plan,r)+
   row('Vaste termijnen',-r.instalments)+
   row('Verwachte kas zonder nieuwe deals',r.cash,true)+row('Kas bij tegenvallers',r.downside,true)+row('Kas bij meevallers',r.upside,true)+
   row('Apart bij lichten clubopties',-r.option)+row('Voorwaardelijke bedragen',-r.conditional)+
   (c?label9('Vrijgekomen basisplaatsen',c.openings.length)+label9('Zonder opvolger',c.missing)+
    c.openings.map(x=>{
     const player=t.roster.find(a=>a.id===x.id)??(x.id===p?.id?p:null);
     const heir=t.roster.find(a=>a.id===x.successor)||modWorldLoans.onLoan22(w,t).find(a=>a.id===x.successor)||
      (p?.id===x.successor?p:null);
     return '<p>'+esc(player?.name||'Basisplaats')+' → '+esc(heir?.name||(x.successor?'Aanwinst':'Nog open'))+
       '<br>Vergelijkbaar jaarloon '+cash(x.annual)+'</p>';
    }).join('')+row('Open basisplaatsen',-c.starters)+row('Kwaliteitsverschil bij doorschuiven',-c.upgrade)+
    row('Herstel van de bank',-c.rotation)+row('Vervangingsraming per jaar',-r.annual,true)+
    (replacement?row('Kas met vervanging tot en met S'+r.year,r.cash-replacement,true):''):'');
  return sheet('S'+r.year+(r.remaining?' · resterend':'')+' · '+cash(r.fixed+r.payroll+r.instalments)+' lasten',detail,false,'','year-'+r.year);
 }).join('');
 const headline=p?'Na betaling en reserveringen':'Meerjarenbegroting';
 const coach=p&&trainer31(w,t);
 const ban=p&&!terms.renew&&!p.loan?.must28&&modWorldLicence.banned(t,w.year);
 const rejected=bid&&!bid.ok;
 const caution=ban?'De bond heeft een transferverbod opgelegd. Ook de voorzitter kan geen nieuwe huur- of vrije contracten toestaan.':
  plan.hard?'Directe betaling onmogelijk. '+plan.hard+(coach?' De voorzitter kan de betaalplicht niet opzijzetten.':''):
  rejected?bid.reason:
  consent&&!consent.ok&&!review.plan?(review.cap?'De eigenaar bepaalt de loongrens. ':'Licentievoorwaarden. ')+consent.reason+
   (coach?' Het bestuur kan hier geen uitzondering op maken.':''):
  p&&!plan.ok?'Het bestuur geeft geen toestemming. '+plan.reason:
  plan.warning?plan.warning+(p&&plan.owner?' Jij beslist als eigenaar.':''):'';
 const discuss=coach&&!ban&&!rejected&&!plan.hard&&!plan.ok&&(!consent||review.plan)&&!terms.delegated;
 const advice=discuss?allowance31(w,t,bid?.price>0):'';
 const date=p&&!plan.hard?payText44(modWorldFinance.payPressure44(w,t,p,terms),w):'';
 return (date?'<p class="warning17">'+esc(date)+'</p>':'')+(caution?'<p class="warning17">'+esc(caution)+'</p>':'')+advice+(p?homeSaving45(plan.rows[0]?.home45):'')+warning+sheet(headline+' · '+(free<0?cash(-free)+' te dekken':cash(free)+' vrij in kas'),
  row('Kas nu',t.cash,true)+row('Directe uitgave en nieuw depot',-plan.upfront)+row('Bestaande termijnen',-plan.reserved)+row('Nieuwe vaste termijn',-terms.instalment)+row('Verplichte overname na depot en voorschot',-loan)+
  row('Openstaande salarissen',-modWorldCoachFinance.arrears45(w,t))+
  (modWorldCoachFinance.held45(w,t)?row('Ontslagvergoeding in overleg',-modWorldCoachFinance.held45(w,t)):'')+row('Vrij na reserveringen',free,true)+
  projectedLeague49(w,plan.outlook)+row('Loonruimte vóór spelersloon per jaar',plan.recurring,true)+
  paymentCalendar43(w,t,p,terms,plan)+
  (booked?'<p>'+cash(booked)+' staat al in depot en is van de kas af.</p>':'')+
  scenario42(w,t,plan,next,terms,p)+
  '<p>Raming op basis van resultaten, selectie, contracten, publiek, sponsor en inschatting van het bestuur. De verwachting wordt niet uitbetaald. Vaste lasten omvatten staf, onderhoud, geplande opleveringen, rente en aflossing. De lage raming laat onzekere inkomsten weg.</p>'+
  report+'<p>Opties, voorwaardelijke betalingen en vervanging staan apart. De vervangingsraming vergelijkt jaarlonen per open plek na intern doorschuiven. De kas met vervanging trekt die lonen ook voor alle eerdere begrotingsjaren af. Daar komen eventuele transferkosten en tekengeld bij. Premies per goal of wedstrijd hangen af van het spelverloop.</p>',false,'','outlook');
}
// The existing four-week observations already carry cumulative result.
// Subtract only consecutive observations. Lost periods in older careers
// are unknown, even when today's bank balance is known.
function months49(w,t){
 const records=t.period9?.year===w.year?t.period9.balances||[]:[];
 const diff=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?modWorldFinance.round9(a-b):null;
 return records.flatMap((v,i)=>{
  if(!v||!Number.isInteger(v[0])||v[0]>w.day)return [];
  const [day,bank,equity,result]=v,prior=records[i-1];
  const period=day>0&&prior?.[0]===day-28;
  return [{day,bank,label:'Dag '+day+' · '+modWorldCareer.dateLabel(w,day),rows:[
   ['Clubkas',bank,true],['Eigen vermogen',equity,true],
   ...(day===0?[]:[
    ['Kasverandering in vier weken',period?diff(bank,prior[1]):null,true,true],
    ['Resultaat in vier weken',period?diff(result,prior[3]):null,true,true]
   ])
  ]}];
 });
}
function clubBalance9(w,t,plan){
 const v=modWorldFinance.snapshot9(w,t),b=budgetForecast(w,t);
 const months=months49(w,t);
 const wages=plan?.rows.reduce((s,r)=>s+(r.remaining?0:r.payroll),0)??0;
 const peak=Math.max(1,...months.map(a=>Number.isFinite(a.bank)?Math.abs(a.bank):0));
 return sheet('Balans en kasstroom',balanceRows9(v)+row('Saldo aan het begin van het seizoen',t.opening,true)+changeRow49('Verandering in saldo',Number.isFinite(t.opening)?modWorldFinance.round9(t.cash-t.opening):null,true)+
  '<p>Accommodaties en lopende bouw staan tegen bouwkosten op de balans. Herstel komt bij oplevering ten laste van het resultaat. Dit is geen verkoopwaarde. Bij een toekomstige transfer blijft het depot een bezitting. Kosten en opbrengsten tellen bij de overstap. Het resultaat is de verandering van het eigen vermogen zonder kapitaalstortingen of dividend. Loonkosten tellen per loonweek mee. Openstaande bedragen zijn verplichtingen van de club.</p>'+
  (months.length?sheet('Kas en vermogen per vier weken','<p>Iedere 28 speeldagen vergelijken we de kas en het resultaat met de vorige meting. Inleg en dividend veranderen de kas en tellen niet mee als winst.</p>'+
   months.map(({day,bank,label,rows})=>sheet(label+' · '+(Number.isFinite(bank)?cash(bank):'Onbekend'),
    rows.map(r=>row(...r)).join(''))+(Number.isFinite(bank)?'<div class="biz9-bar"><i style="width:'+Math.abs(100*bank/peak)+'%;background:'+(bank<0?'#ec967e':'#64e1c0')+'"></i></div>':'')).join('')):'')+
  (t.projects9?.length?sheet('Investeringen',t.projects9.slice().reverse().map(([year,day,k,level,value,,type])=>row('S'+year+' · dag '+day+' · '+modWorldFacilities.buildings[k]+' '+level+(type?' · '+modWorldFacilities.works[type]:''),-value)).join('')):''))+
 sheet('Vaste lasten en verplichtingen',row('Spelerslonen nog te betalen',-b.remaining11,true)+(b.committed14?label9('Toegezegd aan aanwinsten per week',cash(b.committed14)):'')+row('Lonen na dit seizoen¹',-modWorldFinance.round9(wages))+row('Onderhoud',-b.maintenance,true)+
  transferRows49(b)+row('Voorwaardelijke transfers',-v.optional)+row('Lening',-v.debt)+row('Aflossing en leenrente',b.financing)+row('Roodstandsrente',-b.interest)+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+
  (b.closing<0?'<p class="biz9-alert">Verwacht tekort van '+cash(-b.closing)+'. De raming telt toekomstige thuisduels en onbevestigde verkoopopbrengsten nog niet mee.</p>':'')+
  '<p>Jaarlijkse bondslicentie '+cash(2)+' · '+(t.licenceYear9===w.year?'betaald. Volgende betaling op '+fullDay49(w,w.year+1,1):'nog te betalen op '+(w.day>1?'de jaarafrekening':fullDay49(w,w.year,1)))+'.</p>'+
  (wages?'<p>¹ Contracten na dit seizoen, inclusief terugkerende huurlingen, koopverplichtingen en getekende transfers. Niet-gelichte opties tellen niet mee.</p>':''));
}
// These are three alternatives for this season. Never reveal what a
// sponsor would accept before the owner actually makes a counteroffer.
function sponsorCard(x,club=null,choice=null){
 const title='<small>'+esc(x.channel)+'</small><h4>'+esc(x.name)+'</h4>';
 if(x.reply==null)return '<article class="offerGone">'+title+'<p>Teruggetrokken na je tegenbod van +'+x.asked+'%.</p></article>';
 const publicDeal=x.partner==='publiek';
 const bonus=publicDeal?'Bij een vol stadion tot '+cash(modWorldFinance.round9(.62*x.deal))+' extra. Minder publiek betekent minder bonus.':
  x.variable?cash(x.variable)+' extra per uitverkocht Europees thuisduel. Bij halfvolle tribunes krijg je de helft.':'Het bedrag blijft gelijk, ook bij minder publiek.';
 const changed=x.asked!=null;
 const chosen=choice===x.id;
 const details=title+'<div class="offerSum"><b>'+cash(x.guarantee)+'</b><small>vast bij inschrijving</small></div>'+
  '<p>'+bonus+'</p>'+
  '<div class="offerTotal">Verwacht tot seizoenseinde <b>'+cash(x.expected)+'</b></div>';
 if(club)return '<article'+(chosen?' class="advised49"':'')+'>'+details+
  (changed?'<p>Er is al onderhandeld.</p>':'<button data-act="advies49:'+esc(club)+':'+(chosen?'uit':x.id)+'">'+
   (chosen?'Advies intrekken':'Adviseer dit bod te behouden')+'</button>')+'</article>';
 return '<article>'+details+
  (changed?'<p class="sponsorReply">Jij vroeg +'+x.asked+'%. '+esc(x.name)+' biedt +'+x.reply+'%.</p>':'')+
  '<button class="primary" data-act="sponsor42:sign:'+x.id+'">Tekenen voor '+cash(x.guarantee)+' vast</button>'+
  (changed?'':'<div class="sponsorBid"><label>Extra vragen (%)<input type="number" min="1" max="100" inputmode="numeric" id="askSponsor42-'+x.id+'" value="5" data-base="'+x.price+'" data-share="'+(publicDeal?.54:1)+'" aria-describedby="askValue-'+x.id+'"></label>'+
   '<button data-act="sponsor42:ask:'+x.id+'">Onderhandelen</button><output id="askValue-'+x.id+'"></output></div>')+'</article>';
}
function showSponsorRequest(input){
 const amount=input.valueAsNumber;
 const output=input.closest('.sponsorBid').querySelector('output');
 const button=input.closest('.sponsorBid').querySelector('button');
 button.disabled=!input.validity.valid||!Number.isInteger(amount);
 if(button.disabled){output.textContent='Kies een heel percentage van 1 tot 100.';return}
 const request=modWorldFinance.sponsorAmount42(Number(input.dataset.base)*(1+amount/100));
 output.textContent='Je vraagt '+cash(modWorldFinance.round9(request*Number(input.dataset.share)))+' vast.';
}
function sponsorDesk42(w,t,s,active){
 const owner=modWorldFinance.human9(w,t);
 const desk=t.sponsor42?.year===w.year?t.sponsor42:null;
 const escrow=modWorldFinance.guaranteedSponsor11(w,t);
 const paid=modWorldFinance.paidSponsor11(w,t);
 const signed=desk?.signed;
 const delegated=owner&&t.policy21?.sponsorMandate===true;
 const later=active||signed||t.pending22||t.pricing9?.partner&&t.pricing9.activity==null&&!desk?.open;
 const control=owner&&t.policy21&&!t.insolvent22?
  '<aside class="sponsorRole"><b>'+(delegated?'Het bestuur kiest':'Je kiest zelf')+(later?' vanaf volgend seizoen.':'.')+'</b>'+
  '<p>Met jouw toestemming mag het bestuur op '+modWorldCareer.dateLabel(w,18)+' onderhandelen en één jaarcontract tekenen, met of zonder bonus. Een tegenbod kan mislukken.</p>'+
  '<p>Alleen voor de hoofdsponsor. Geldig tot je dit intrekt of je meerderheid verliest. Biedingen en contracten blijven gelden.</p>'+
  '<button data-act="sponsor42:'+(delegated?'revoke':'delegate')+':'+esc(t.id)+'">'+
  (delegated?'Hoofdsponsor weer zelf kiezen':'Hoofdsponsor aan bestuur overlaten')+'</button></aside>':'';
 const head='<section class="biz9 sponsors42" id="sponsors42"><small>HOOFDSPONSOR · S'+w.year+'</small>';
 const end=control+'</section>';
 if(!owner&&w.day<18&&modWorldFinance.sponsorTrainer49(w,t)){
  const offers=modWorldFinance.sponsors42(w,t),choice=desk?.advice49,selected=offers.find(x=>x.id===choice);
  if(offers.length)return head+'<h3>Het bestuur tekent</h3>'+
   '<p>Tot '+modWorldCareer.dateLabel(w,18)+' kun je als trainer adviseren over één contract voor dit seizoen.</p>'+
   '<p>Vraag om één bod te behouden zonder het met een tegenbod te riskeren. Het bestuur weegt de vaste bijdrage en de verwachte inkomsten. Het mag een andere sponsor kiezen.</p>'+
   (selected?'<p><b>Jouw advies</b> · '+esc(selected.name)+'</p>':'')+
   '<div class="sponsorOffers">'+offers.map(x=>sponsorCard(x,t.id,choice)).join('')+'</div>'+end;
 }
 if(active||signed||!owner)return head+'<h3>'+esc(s.brand42||signed?.name||(active&&s.deal?'Lopend contract':'Geen getekend contract'))+'</h3>'+
  row('Vastgelegd',escrow,true)+row('Ontvangen',paid,true)+
  row('Verwacht restant',modWorldFinance.round9(modWorldFinance.sponsor9(w,t)-paid),true)+
  (s.perMatch42?row('Per uitverkocht Europees thuisduel',s.perMatch42)+row('Europese bonus verdiend',s.earned42,true):'')+
  (s.partner==='publiek'?'<small>54% van de basis ligt vast. De eindafrekening is afhankelijk van de bezette plaatsen.</small>':'')+
  '<p>De sponsor betaalt bij inschrijving via de loonweken vanaf de kaartverkoop. Zonder toelating vervalt de sponsoring. Variabele inkomsten volgen bij de afrekening.</p>'+end;
 if(delegated)return head+'<p>'+(t.pending22?'Zonder inschrijving ontvangt de club geen sponsorgeld.':
  later?'De eerdere keuze voor dit seizoen blijft gelden.':'Tot de beslissing kun je de taak terugnemen en zelf onderhandelen. Zonder inschrijving ontvangt de club geen sponsorgeld.')+'</p>'+end;
 if(!desk?.open)return head+'<h3>Vind een sponsor</h3><p>Vergelijk een vaste bijdrage met inkomsten uit stadionbezetting of Europese thuisduels. Zonder handtekening vóór '+modWorldCareer.dateLabel(w,18)+' ontvang je geen sponsorgeld.</p>'+
  '<button class="primary" data-act="sponsor42:search">Laat voorstellen ophalen</button>'+end;
 const offers=modWorldFinance.sponsors42(w,t);
 return head+'<h3>Kies je hoofdsponsor</h3><small>Eén contract voor dit seizoen. Reageer vóór '+modWorldCareer.dateLabel(w,18)+'. Je kunt per sponsor één keer meer vragen. De sponsor kan dan afhaken.</small>'+
  (offers.length?'<div class="sponsorOffers">'+offers.map(x=>sponsorCard(x)).join('')+'</div>':
   '<p>Nog geen voorstel. Het bereik en het aantal supporters bepalen de belangstelling.</p>')+end;
}
function policies9(w,t,s,active){
 const input=(key,label,min=0,lock=false)=>'<label>'+label+'<input type="number" inputmode="numeric" id="biz9'+key+'" value="'+s[key]+'" min="'+min+'" '+(lock?'disabled':'')+'></label>';
 const owner=modWorldFinance.human9(w,t);
 const premium=owner?'<label>Topduels<select id="biz9premium">'+[0,15,30].map(n=>'<option value="'+n+'" '+(n===(s.premium||0)?'selected':'')+'>'+(n?'+'+n+'%':'Normaal')+'</option>').join('')+'</select></label>':'';
 const risk=t.fiscal42?.year===w.year?t.fiscal42.risk:t.board20.risk;
 return sheet(owner?'Prijzen en sponsorcontract':'Prijsbeleid en sponsorcontract',
 (owner?'<div class="biz9-form">'+input('ticket','Los ticket · €')+input('pass','Seizoenkaart · €',0,active)+input('shirt','Shirt · €',23)+input('scarf','Sjaal · €',6)+premium+'</div>':
 label9('Los / seizoen',cash(s.ticket/1000)+' / '+cash(s.pass/1000))+label9('Topduels','+'+(s.premium||0)+'%')+label9('Shirt / sjaal',cash(s.shirt/1000)+' / '+cash(s.scarf/1000)))+
 '<p>De toeslag geldt alleen voor losse kaarten bij rivaliteit, Europese en knock-outduels. </p><p>'+(t.absent9?.includes('commerce')?'De clubwinkel opent pas bij commercie op niveau 1. ':'')+'Inkoop per verkocht shirt € 23 en per sjaal € 6. Hogere prijzen kunnen de vraag verlagen.</p>'+
 (owner?'<div class="biz9-form"><label>Activiteit bij thuisduels<select id="activity42">'+Object.entries(modWorldFinance.sales42).map(([k,v])=>'<option value="'+k+'" '+((s.activity||'normal')===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
  '<label>Financieel risico (%)<input type="number" id="fiscal42" inputmode="numeric" min="0" max="100" value="'+Math.round(100*risk)+'"></label></div>'+
  '<small>Hoger risico laat de club voor dit seizoen rekenen op meer onzekere inkomsten en een groter deel van de reserves. Dit verandert geen uitslag of betaling.</small>'+
  '<div class="commercial42" data-commercial42="'+t.id+'"></div>'+
  '<p>'+(active?'Contract en seizoenkaarten liggen vast. Losse prijzen gelden voor volgende thuisduels.':'De verkoop van abonnementen begint op '+modWorldCareer.dateLabel(w,18)+'. Sponsoring regel je apart.')+'</p>'+
  '<button class="primary" data-act="business9">Bewaar prijzen en beleid</button>':trainer31(w,t)?
   '<p>De verkoopprijzen en het financiële risico vallen onder het bestuur. Als trainer kun je hierover geen tegenbod doen.</p>':
   '<p>Het bestuur bepaalt de prijzen en contracten.</p>'),false,'commercial42');
}
function readPrices42(t){
 const val=id=>document.getElementById(id)?.value;
 const number=id=>val(id)?.trim()?Number(val(id)):NaN;
 return {premium:number('biz9premium'),partner:t.pricing9?.partner||'geen',ask:0,
  pass:number('biz9pass'),scarf:number('biz9scarf'),shirt:number('biz9shirt'),ticket:number('biz9ticket'),
  activity:val('activity42'),risk42:number('fiscal42')};
}
function applyBusiness9(w,k){
 const t=w.teams[w.owner21?.active],val=id=>document.getElementById('biz9'+id)?.value;
 const number=id=>val(id)?.trim()?Number(val(id)):NaN;
 if(k==='fund9')return modWorldFinance.borrow9(w,t,number('loan')/1000);
 return modWorldFinance.prices9(w,t,readPrices42(t));
}
// A promotion clause always refers to the buyer. After the division
// change it can remain in the register until the contractual payment day.
function billLine49(w,t,x){
 const buyer=x.to===t.id,future=x.year>w.year;
 const due=modWorldFinance.billDue29(w,x);
 const cancelled=!future&&!due;
 const note=!x.conditional?'':future?(buyer?'Bij promotie':'Bij promotie van de koper'):
  cancelled?'Vervallen · geen promotie':buyer?'Promotie behaald':'Koper gepromoveerd';
 const estate=x.estate22&&w.estates22?.[x.estate22-1];
 const recipient=x.estate22?(estate?.name?'Boedel van '+estate.name:'Faillissementsboedel'):'';
 return {buyer,note,cancelled,recipient,amount:cancelled?0:buyer?-x.amount:x.amount};
}
// Bills use "to" for the buying club. The former club may since
// have disappeared. In that case the estate alone receives the money.
function billNames49(w,t,x){
 const {recipient}=billLine49(w,t,x);
 return {payer:w.teams[x.to]?.name||'Koper',receiver:recipient||w.teams[x.from]?.name||'Verkoper'};
}
function bankPayment49(w,t){
 if(w.custom||w.finished||t.insolvent22||t.bank10?.year===w.year&&t.bank10.closed)return null;
 const {due,interest,overdraftInterest}=modWorldFinance.charges10(w,t);
 const amount=modWorldFinance.round9(due+interest+overdraftInterest);
 if(!amount)return null;
 const detail=[[due,'aflossing'],[interest,'leenrente'],[overdraftInterest,'rente op roodstand']]
  .filter(([n])=>n>0).map(([n,label])=>cash(n)+' '+label).join(' · ');
 return {year:w.year,day:end16(w),amount,detail,
  basis:'Dit bedrag geldt als de lening en de roodstand tot het seizoenseinde gelijk blijven.'};
}
function bankLine49(w,t){
 const bank=bankPayment49(w,t);
 if(!bank)return null;
 return {year:bank.year,day:bank.day,name:'Bank · raming',amount:-bank.amount,
  note:t.name+' → bank · '+bank.detail+'. '+bank.basis};
}
function paymentDate49(w,{year,day}){
 day??=1;
 // Only use a historical date when its calendar is known.
 if(year<w.year){
  const h=w.history?.find(h=>h.year===year);
  if(h?.aug16==null&&!w.lastAug16)return 'Seizoen '+year+' · dag '+day;
  return fullDay49({year,aug16:h?.aug16??(year<=w.lastAug16)},year,day);
 }
 return fullDay49(w,year,day);
}
// Payments from a signed loan become ordinary bills after purchase.
// Before that, keep the undated purchase separate from the dated instalment.
function instalments49(w,t,bank=null,loansOnly=false){
 const list=bank?[bank]:[],pending=[],clauses=[],L=modWorldLoans;
 // The dated commitments come first. An unmet clause has no payment
 // day yet. Never make one up by using the earliest transfer date.
 function add(year,day,name,amount,note='',showZero=false){
  if(amount||showZero)(day==null?pending:list).push({year,day,name,amount,note});
 }
 if(!loansOnly)for(const x of w.globe20?.bills||[])if(x.to===t.id||x.from===t.id){
  const {amount,note,cancelled}=billLine49(w,t,x);
  if(cancelled)continue;
  const {payer,receiver}=billNames49(w,t,x);
  add(x.year,x.day??1,x.name||'Termijn',amount,(note||'Transfertermijn')+' · '+payer+' → '+receiver);
 }
 function payment(p,selling){
  const l=p.loan;
  if(!l?.purchase42&&!l?.must28)return;
  const advance=l.purchase42?.advance||0,later=l.purchase42?.later||0;
  if(L.blockedPurchase49(w,p)){
   add(null,null,p.name,selling?-advance:advance+L.deposit42(l),'Terugbetaling als de koop vervalt');
   return;
  }
  const {date,net,condition}=modUiTransferTerms.loanPurchase49(w,p,l,selling);
  const title=selling?'Netto bij verkoop':'Bij overname';
  if(!l.must28){
   // One condition applies to both amounts. Keep them together, even
   // when the second payment has a fixed date and the first does not.
   clauses.push('<section class="payClause49"><strong>'+esc(p.name)+'</strong><small>'+esc(condition)+'</small>'+
    row(title,net,true)+row('Restant op '+fullDay49(w,w.year+1,1),selling?later:-later)+'</section>');
   return;
  }
  add(w.year,date,p.name,net,title,true);
  add(w.year+1,1,p.name,selling?later:-later,'Latere termijn');
 }
 for(const p of t.roster)payment(p,false);
 for(const p of L.onLoan22(w,t))payment(p,true);
 // The previous club sees its own binding claim, never the other terms.
 for(const p of L.resaleLoans49(w,t)||[]){
  const l=p.loan;
  if(!l?.must28||p.sellOn?.club!==t.id||!w.teams[l.owner]||L.blockedPurchase49(w,p))continue;
  const share=modWorldDeals.resaleShare(p,l.owner,l.option),date=L.optionDay14(w);
  add(w.year,w.day<=date?date:null,p.name,share,'Aandeel in de doorverkoopwinst');
 }
 return list.sort((a,b)=>a.year-b.year||a.day-b.day).concat(pending).map(x=>{
  const date=x.day==null?'':'<time>'+esc(paymentDate49(w,x))+'</time>';
  const note=x.note?'<small>'+esc(x.note)+'</small>':'';
  return '<div class="moneyrow payItem49"><span>'+esc(x.name)+date+note+'</span>'+
   '<b class="'+(x.amount<0?'minus':'plus')+'">'+cash(x.amount)+'</b></div>';
 }).join('')+clauses.join('');
}

// A what-if sheet never reserves money or signs a contract. The first
// full-year row already contains guaranteed returning players and bills.
function cashLab42(w,t,plan){
 if(!plan||w.finished||!modWorldDeals.controls42(w,t))return '';
 const next=plan.rows.find(r=>r.cover);
 if(!next)return '';
 const open=t.roster.filter(p=>!p.loan&&p.contract===1&&!modWorldMarket.agreement14(w,p));
 const owned=modWorldRecruitment.squad42(w,t,1).players.length;
 const o=plan.outlook;
 const delta=plan.rows[0].cash-next.fixed-next.payroll-next.instalments;
 const incomes=[['Voorzichtig',o.cautious],['Verwacht',o.normal],['Optimistisch',o.ambitious]];
 const available=plan.today-plan.due-(t.playerDue11||0)-(t.salaryDue22||0);
 const payments=instalments49(w,t,bankLine49(w,t));
 const placement=(name,value)=>'<option value="'+modWorldFinance.round9(value)+'">'+name+'</option>';
 return '<section class="biz9 cashLab42" id="planCash42" data-lab42 data-core="'+owned+'" data-start="'+delta+'" data-wages="'+next.payroll+'">'+
  '<header><div><small>CLUBKAS · S'+w.year+'</small><h3>'+cash(t.cash)+'</h3></div><div><small>Direct beschikbaar</small><strong'+(available<0?' class="loss44"':'')+'>'+cash(available)+'</strong></div></header>'+
  '<div class="schedule42">'+row('Wat je nu moet betalen',available-t.cash,true)+
  row('Nog te betalen spelersloon',-(plan.rows[0].payroll-(t.playerDue11||0)),true)+
  row('Bestuursverwachting voor het einde van dit seizoen',plan.rows[0].cash,true)+'</div><small>Hier telt het bestuur ook de verwachte kaartverkoop mee. Het schat zelf hoeveel sponsor- en prijzengeld nog haalbaar is.</small>'+
  (payments?sheet('Betaalkalender',payments):'')+
  '<h3>Reken vooruit naar S'+next.year+'</h3>'+projectedLeague49(w,o)+'<div class="scenarios42">'+
  incomes.map(([name,value],i)=>'<div data-movement="'+o.movement[i]+'" data-income="'+value+'"><span>'+name+'</span><i><em></em></i><b>'+cash(delta+value)+'</b></div>').join('')+'</div>'+
  '<small>Verwacht saldo aan het eind van het seizoen bij elk scenario. Dit rekenblad verandert je contracten en budgetten niet.</small>'+
  (o.field49?'<small>Met de keuzelijst pas je alleen de tv-rechten aan. De andere posten blijven gelijk.</small>':'')+
  '<div class="labInputs42"><label>Rechten volgend jaar<select data-change42>'+
   '<option value="">Laat het bestuur inschatten</option>'+placement('Zelfde divisie',0)+(t.division>0?placement('Promotie',o.advance):'')+
   (t.division<4?placement('Degradatie',-o.setback):'')+'</select></label>'+
   '<label>Extra uitgaven (€)<input data-spend42 type="number" inputmode="numeric" min="0" value="0"></label></div>'+
  (open.length?sheet('Wie wil je behouden?',open.map(x=>'<label class="renew42"><input type="checkbox" data-keep42="'+(52*modCorePlayers.wage(x))+'"><span>'+
   esc(x.name)+'</span><b>'+cash(52*modCorePlayers.wage(x))+'/jr</b></label>').join('')+
   '<small>Bij gelijk loon, vóór tekengeld. Iedere verlenging vraagt afzonderlijk akkoord.</small>'):'')+
  '<output aria-live="polite"></output>'+
  '<small>Bij een divisiekeuze vervangt het verschil in uitzendrechten de kansraming. Extra uitgaven gelden eenmalig. Geen onzekere verkoopinkomsten of vervangingskosten geboekt.</small></section>';
}
function bindCash42(w){
 for(const field of document.querySelectorAll('#sponsors42 .sponsorBid input')){
  field.oninput=()=>showSponsorRequest(field);showSponsorRequest(field);
 }
 const loan=document.getElementById('biz9loan');
 if(loan)loan.oninput=()=>{
  const n=loan.valueAsNumber/1000,button=document.querySelector('[data-act="fund9"]');
  if(button)button.textContent=loan.validity.valid&&Number.isSafeInteger(n)?'Bekijk lening van '+cash(n):'Lening bekijken';
 };
 for(const button of document.querySelectorAll('[data-money44]')){
  button.onclick=()=>{
   const ref=button.dataset.money44;
   const el=document.getElementById(ref==='suggest'?'loanEntry44':ref);
   if(!el)return;
   if(el.tagName==='DETAILS')el.open=true;
   if(ref==='suggest'&&loan){
    loan.value=String(Number(button.dataset.amount)*1000);
    loan.oninput();
   }
   el.scrollIntoView({block:'start'});
  };
 }
 for(const preview of document.querySelectorAll('[data-commercial42]')){
  const t=w.teams[preview.dataset.commercial42];
  if(!t)continue;
  const update=()=>{
   const q=readPrices42(t);
   if(!['shirt','scarf','ticket','pass'].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0&&q[k]<=100000)||
    q.shirt<23||q.scarf<6){preview.textContent='Controleer de prijzen en inkoopkosten.';return}
   const options=modWorldFinance.commercial42(w,t,q),choice=options.find(x=>x.activity===q.activity);
   if(!choice)return;
   const notice=!choice.dates?'Er staat geen thuisduel op het abonnement. Je verkoopt geen seizoenkaarten.':
    choice.discontent>.4?'Veel supporters vinden dit te duur. Je riskeert protest en lege plaatsen.':
    choice.discontent?'De prijs kan supporters kosten. Niet alle losse kaarten gaan weg.':
    'Bij deze opkomst verwachten we geen klachten over de losse prijs.';
   preview.innerHTML='<small>RAMING · '+(choice.dates?'GEWOON THUISDUEL':'ALS JE THUIS SPEELT')+'</small>'+
    '<p class="priceNotice" role="status">'+notice+'</p>'+
    label9('Los bij topduel',cash(choice.premiumPrice/1000))+
    label9('Bezoekers',count9(choice.attendance))+label9('Seizoenkaarten',count9(choice.members))+
    row('Abonnementen per seizoen',choice.turnover,true)+row('Losse verkoop',choice.gate,true)+
    row('Winkelmarge',choice.retail,true)+row('Horecamarge',choice.hospitality,true)+row('Organisatie',-choice.expense,true)+
    row('Saldo zonder abonnementen',choice.net,true)+row('Verschil met reguliere verkoop',modWorldFinance.round9(choice.net-options[0].net),true)+
    '<small>Extra verkooppersoneel kost geld, ook bij lage opkomst. Het saldo hangt af van tegenstander, capaciteit en werkelijk bezoek.</small>';
  };
  const group=preview.closest('details');group.oninput=group.onchange=update;update();
 }
 for(const lab of document.querySelectorAll('[data-lab42]')){
  function update(){
   const selected=[...lab.querySelectorAll('[data-keep42]:checked')];
   const wages=selected.reduce((sum,x)=>sum+Number(x.dataset.keep42),0);
   const spend=lab.querySelector('[data-spend42]').valueAsNumber;
   const division=lab.querySelector('[data-change42]').value;
   const core=Number(lab.dataset.core)+selected.length;
   const output=lab.querySelector('output');
   if(!Number.isSafeInteger(spend)||spend<0){output.textContent='Vul een uitgave in hele euro’s in.';return}
   const settle=Number(lab.dataset.start)-wages-spend/1000;
   const cases=[...lab.querySelectorAll('[data-income]')],values=cases.map(x=>settle+Number(x.dataset.income)+(division===''?0:Number(division)-Number(x.dataset.movement)));
   const range=Math.max(1,...values.map(Math.abs));
   for(const [i,x] of cases.entries()){
    x.querySelector('b').textContent=cash(values[i]);
    x.querySelector('em').style.width=100*Math.abs(values[i])/range+'%';
    x.classList.toggle('loss42',values[i]<0);
   }
   output.innerHTML='<span>'+Math.min(5,core)+' basis · '+Math.max(0,core-5)+' bank</span><strong>'+cash(Number(lab.dataset.wages)+wages)+' loon/jaar</strong>'+
    (values[0]<0?'<span class="loss42">Tekort in het voorzichtige scenario</span>':'');
  }
  lab.oninput=lab.onchange=update;update();
 }
}
function mediaPanel44(w,t,decision){
 const a=t.media44,F=modWorldFinance;
 if(!a)return '';
 const offered=a.status==='held',deal=a.status==='signed',end=a.status==='settled'||a.status==='lost';
 const status=offered?'Aanbod':deal?'Afgesproken':end?'Afgerekend':a.status==='refused'?'Afgewezen':'Verlopen';
 const own=offered&&F.human9(w,t)&&w.day>=2&&w.day<=a.until;
 const key=F.mediaKey44(a),q=offered?decision:a.judge;
 const account=end?row('Werkelijk afgestaan',-a.proceeds,true)+
   row('Ontvangen min afgestaan',F.round9(a.advance-a.proceeds),true):
   deal&&a.year+1===w.year?row('Dit seizoen al van je rechten af',-F.settlement(w,t).ceded44,true):'';
 const missing=F.round9(Math.max(q?.peak44||0,q?.imminent||0)-a.advance);
 const advice=q?.riskChoice==='lenen'?'Een lening van '+cash(q.funding.amount)+' past beter bij de betalingen.':
  q?.why==='Geen ongedekte behoefte'?'Je kunt de geplande uitgaven al betalen.':
  q?.why==='Ruimte voor opvolging'?'Zo komt er geld vrij voor vervangers.':
  q?.why==='Eerstvolgende betalingen'?'Het geld helpt om de komende rekeningen te betalen.':esc(q?.why||'')+'.';
 return '<section class="biz9" id="media44"><small>MEDIARECHTEN · S'+(a.year+1)+'</small><h3>'+status+' · fonds uit '+esc(a.country)+'</h3>'+
  '<p>'+(offered?'Je staat bij akkoord ':deal||end?'Je hebt ': 'Het bod ging over ')+a.pct+'% van je vaste tv-geld in S'+(a.year+1)+(offered?' af':deal||end?' verkocht':'')+'. Je houdt alle aandelen.</p>'+
  row(deal||end?'Ontvangen in S'+a.year:offered?'Je krijgt nu':'Bod',a.advance,true)+account+
  (!end?row('Bij gelijk niveau',-a.base,true)+
   (a.higher!==a.base?row('Bij promotie',-a.higher,true):'')+
   (a.lower!==a.base?row('Bij degradatie',-a.lower,true):'')+
   '<small>Dit zijn schattingen. Ook de Europese resultaten van je land tellen mee. Zonder tv-geld betaal je niets.</small>':'')+
  (offered&&q?'<p><b>Bestuursadvies · '+(q.sign?'aannemen':'afwijzen')+'</b><br>'+advice+'</p>'+
   (missing>0?'<p class="warn44">Ook met dit bod kom je'+(q.peakDay44!=null?' op '+modWorldCareer.dateLabel(w,q.peakDay44):'')+' nog '+cash(missing)+' tekort.'+(w.day<18&&w.registered42!==w.year&&!(t.site37?.desk42?.year===w.year&&t.site37.desk42.confirmed)?' Je bestuur rekent al op deelname.':'')+'</p>':''):'')+
  (offered?'<small>'+(F.human9(w,t)?(w.day===a.until?'Laatste dag. Zonder akkoord vervalt het bod.':w.day>a.until?'De termijn is voorbij.':'Beslis van dag 2 tot en met dag '+a.until+'. Zonder akkoord vervalt het bod.'):'Het bestuur beslist van dag 2 tot en met dag '+a.until+'.'+(trainer31(w,t)?' Je kunt als trainer geen tegenbod doen voor de mediarechten.':''))+'</small>':'')+
  (own?'<div class="actions"><button data-act="media44:yes:'+key+'">Teken voor '+cash(a.advance)+'</button><button data-act="media44:no:'+key+'">Afwijzen</button></div>':'')+
  '<details id="compare44" class="budget-sheet"><summary>'+(offered?'Vergelijk met lenen':'Afspraak en berekening')+'</summary>'+
  '<p>Alleen de vaste landelijke mediarechten tellen mee. Bekers, bezoekers en plaatsgeld blijven bij de club. Na een bestuurswissel blijft een getekende afspraak gelden.</p>'+
  (end?row('Destijds geschat bij gelijk niveau',-a.base,true)+
   (a.lower!==a.base?row('Eén divisie lager',-a.lower,true):'')+
   (a.higher!==a.base?row('Eén divisie hoger',-a.higher,true):''):'')+
  (q?(!offered?'<p>Advies bij de beslissing · '+(q.sign?'aannemen':'afwijzen')+'. '+advice+'</p>':'')+
   (q.projected!=null?'<p>Het bestuur schat ook hoeveel de club nog aan kaarten en prijzengeld kan verdienen.</p>'+row('Saldo eind dit seizoen zonder voorschot',q.projected,true)+label9('Bij eerstvolgende betaling tekort',cash(q.imminent))+
    (q.peak44>q.imminent?label9('Grootste tekort vóór kaartverkoop op '+modWorldCareer.dateLabel(w,q.peakDay44),cash(q.peak44)):'')+
    label9('Verwachte kosten voor vervangers',cash(q.replacement))+
    row('Saldo eind volgend seizoen zonder voorschot',q.cashNext,true):'')+
   row('Saldo eind volgend seizoen met voorschot',q.future,true)+row('Maximaal aan te vragen bij de bank',q.credit,true)+
   (q.bank?.ok?row('Lening voor hetzelfde bedrag',q.bank.amount,true)+
    row('Eerste aflossing en rente',F.round9(q.bank.due+q.bank.interest),true)+
    row('Rente hele looptijd',q.bank.totalInterest,true)+row('Saldo eind volgend seizoen met lening',q.bank.next,true)+
    '<small>De bank rondt af op hele duizenden euro’s. Als je volgens plan terugbetaalt, duurt deze lening '+modUiShared.quantity(q.bank.term,'seizoen','seizoenen')+'. De rente over de looptijd geldt voor de nieuwe lening. De bank telt de getekende contracten mee en schat de kosten van vervangers. '+
    (q.bank.serviceable?'De verwachte kas dekt de termijnen.':'Bank weigert. '+esc(q.bank.reason||'Onvoldoende dekking.'))+' De aflossing blijft verplicht bij degradatie.</small>':
    q.bank?'<small>De bank biedt onvoldoende krediet voor een gelijkwaardig bedrag.</small>':'')+
   (q.imminent&&q.funding&&q.funding.amount!==q.bank?.amount?
    q.funding.ok?row(q.funding.amount>Math.ceil(q.imminent)?'Lening inclusief latere betaalpiek':'Lening voor het directe tekort',q.funding.amount,true)+
    row('Rente voor dit tekort tot aflossing',q.funding.totalInterest,true)+
    '<small>'+(q.funding.serviceable?'Deze termijnen passen in de raming.':'Bank weigert. '+esc(q.funding.reason||'Onvoldoende dekking.'))+'</small>':
    '<small>Het directe tekort past niet binnen de huidige kredietruimte.</small>':''):'')+
  (own&&q?.credit?'<button data-money44="loanEntry44">Bekijk zelf een lening</button>':'')+
  '</details></section>';
}
function fixedDetails42(w,t){
 if(w.finished||t.insolvent22)return '';
 const s=modWorldFinance.settlement(w,t);
 // Committed transfers change this season's projected eligible payroll.
 const aid=t.site37?.desk42?.payLimit?budgetForecast(w,t)?.wageAid42??s.wageAid42:0;
 const field=modWorldFinance.fieldUse44(w,t);
 const earned=modWorldFinance.fieldUse44(w,t,modWorldDeals.portion11(w));
 const room=modWorldFinance.round9(s.venue42-s.fieldNet44);
 const change=modWorldFinance.tvValue44(w,t);
 const television='<div id="televisie44"><h4>Vast tv-geld</h4>'+
  row('Vóór afdracht aan een belegger',s.grossRights44,true)+
  row('Hierin verrekend voor Europese prestaties',change,true)+
  (s.ceded44?row('Voor de belegger',-s.ceded44,true)+row('Voor de club',s.rights,true):'')+
  '<small>'+(t.pending22?'Zonder inschrijving ontvangt de club geen tv-geld. ':
   w.registered42!==w.year&&w.day<=17?'Dit bedrag geldt bij inschrijving. ':'Het bedrag ligt dit seizoen vast. ')+
  'Europese duels van clubs uit jouw land tegen buitenlandse clubs tellen vanaf volgend seizoen vijf jaar mee. Winst verhoogt het landelijke deel, verlies verlaagt het. De uitslagen van vandaag veranderen je lopende contract niet. Europees prijzengeld staat apart.</small>'+
  '<details><summary>Hoe verandert het bedrag?</summary><p>Je eigen publiek en de sterkte van de divisie bepalen de basis. Alleen het vaste landelijke deel kan door Europese resultaten tot 6,5% stijgen of dalen. Voor winst tellen 20 punten in de Champions League, 12 in de Europa League en 7 in de Conference League. Bij verlies trekken we evenveel punten af. Een gelijkspel telt voor nul. Alleen gespeelde wedstrijden tellen.</p>'+
  '<p>We delen de jaarsom door 20 keer het aantal duels. Bij minder dan negen rekenen we met negen, zodat één wedstrijd weinig verschil maakt. Elk seizoen telt voor een vijfde. Na vijf jaar vervalt de oudste jaarsom. In een begroting tellen alleen al afgesloten seizoenen mee.</p></details></div>';
 const parts=television+(field?'<div id="veldhuur44"><h4>Gemeente · schoolsport</h4>'+
  label9('Vrije velduren / vraag',field.capacity+' / '+field.demand)+
  label9('Geboekt / geleverd',field.hours+' / '+earned.used)+
  (field.hours?row('Veldhuur · € '+field.rate+' per uur',field.gross,true)+
   row('Toezicht en gebruik · € '+field.cost+' per uur',-field.outlay,true)+
   row('Netto voor dit seizoen',field.net,true)+row('Waarvan verdiend',earned.net,true)+
   '<small>Inbegrepen in de vaste inkomsten. Alleen geleverde uren tellen mee. Bij verkoop of werkzaamheden op het trainingsveld vervallen de resterende uren. De gemeente beslist elk jaar opnieuw.</small>':
   '<small>Geen overeenkomst. De gemeente huurt alleen een beschikbaar trainingsveld binnen haar uurbudget en bij voldoende vraag.</small>')+'</div>':'')+
  (room?row('Verhuur stadionruimtes',room)+
  '<small>De zaalhuur zit in de vaste inkomsten. '+(t.site37?.letting42?.independent44?'De overeenkomst loopt ook zonder competitieduels door. ':'')+'Bij verkoop telt de huur tot de verhuizing mee.</small>':'')+
  (aid?row('Loondekking dit seizoen',aid)+
   '<small>Na de kostendeling gebruikt de bond het restant van de ingehouden nationale rechten van de club en de licentiegelden. De bijdrage dekt hooguit de helft van de verschuldigde lonen naar rato van de ontbrekende speeldagen. Het maximum staat bij inschrijving vast. De raming telt mee in de jaarinkomsten van dit seizoen en vervalt bij promotie.</small>':'')+
  (s.groundCare46?row('Stadiononderhoud via de bond',s.groundCare46,true)+
   '<small>Al afgetrokken van het onderhoud. Bij een kort programma koopt de bond vanaf inschrijving basisonderhoud in met het ongebruikte deel van de ingehouden rechten. Er komt geen geld in kas. Na verkoop van het stadion stopt deze dienst.</small>':'')+
  (s.relief42?row('Gezamenlijke bondsdiensten',s.relief42)+
   '<small>Bij een korte wachtcompetitie betaalt de bond een deel van de administratie en exploitatie uit licentiegelden en het ingehouden deel van de landelijke rechten. De raming is al van de kosten afgetrokken en vervalt zonder inschrijving.</small>':'');
 return parts?sheet('Al verrekend in de begroting · S'+w.year,parts):'';
}
function business9(w,t,preview=null){
 if(w.custom||!t)return '';
 const plan=!t.insolvent22&&w.strength?.[t.country]?preview??modWorldFinance.commitment42(w,t):null;
 const s=modWorldFinance.preview9(w,t),active=s.year===w.year;
 const games=w.fixtures.filter(f=>f.h===t.id&&f.sales9);
 const pct=s.seats?Math.round(s.total*100/s.seats):0,holders=active?s.members:0;
 const spot=(label,n)=>'<div><small>'+label+'</small><b>'+n+'</b></div>';
 const past=(t.crowds9||[]).slice().reverse();
 const history=past.length?sheet('Publiek per seizoen',past.map(([year,m,n,seats,games,passes,singles,fans,shop,cost,event])=>{
  const fill=seats?Math.round(100*n/seats):0;
  return sheet('S'+year+' · '+fill+'% bezet · '+count9(fans)+' fans','<meter value="'+fill+'" max="100"></meter>'+label9('Seizoenkaarten',count9(m))+label9('Publiek / thuisduel',count9(n/Math.max(1,games)))+row('Abonnementen',passes,true)+row('Losse verkoop',singles,true)+row('Marge artikelen',shop-cost,true)+row('Organisatie',-event,true))
 }).join('')):'';
 const offer=t.media44?.status==='held'?modWorldFinance.mediaJudgment44(w,t):null;
 const advice=modWorldFinance.human9(w,t)?modWorldFinance.workingAdvice44(w,t,offer):null;
 return mediaPanel44(w,t,offer)+cashLab42(w,t,plan)+fixedDetails42(w,t)+sponsorDesk42(w,t,s,active)+debtCard10(w,t,true,advice)+'<section class="biz9"><div class="biz9-head"><div class="biz9-ring" style="--pct:'+pct+'%"><strong>'+(s.seats?pct+'%':'—')+'</strong></div><div><small>STADIONBEZETTING · S'+w.year+'</small><h3>'+count9(s.capacity)+' plaatsen</h3><span>'+count9(modWorldFinance.fans9(t))+' supporters</span></div></div>'+
 '<div class="biz9-stats">'+spot('Seizoenkaarten',count9(holders))+spot('Vrij per duel',count9(s.capacity-holders))+spot('Gem. bezoek',s.count?count9(s.total/s.count):'—')+'</div>'+
 policies9(w,t,s,active)+sheet('Verkoop en bezoekers',label9('Thuisduels in abonnement',s.n)+
 (active?row('Seizoenkaarten ontvangen',s.money,true)+row('Nog niet verdiend',s.deferred)+row('Terugbetaald',-s.refund):
 label9('Verwachte abonnementen',count9(s.members))+row('Verwachte opbrengst',s.money,true))+
 row('Losse verkoop',s.loose,true)+row('Shirts en sjaals',s.shop,true)+row('Horeca en hospitality',s.hospitality)+label9('Stuks verkocht',count9(s.shirts)+' / '+count9(s.scarves))+row('Inkoop',-s.cost)+row('Organisatie',-s.organisation,true)+
 '<p>Seizoenkaarten gelden voor de reguliere thuiscompetitie. Gereserveerde stoelen blijven vrij bij afwezigheid. Voor afgelaste duels wordt het ongebruikte deel bij de jaarafrekening terugbetaald.</p>'+
 games.slice().reverse().map(f=>{const x=f.sales9;return sheet(fullDay49(w,w.year,f.day)+' · '+(w.teams[f.a]?.name||f.a)+' · '+count9(f.attendance)+' bezoekers',label9('Opkomst abonnementen',count9(x.served)+' / '+count9(x.holders))+label9('Los verkocht',count9(x.single)+' × '+cash(x.price/1000))+modUiShared.crowdReport(f)+row('Losse verkoop',x.net,true)+row('Verdiend uit abonnementen',x.released)+row('Winkelmarge',x.revenue-x.cost)+row('Organisatie',-x.organisation)+row('Verdiende sponsorbonus',x.sponsor42))}).join(''))+
 history+commitment42(w,t,null,{},plan)+clubBalance9(w,t,plan)+'</section>';
}
// A deposit moves cash even though the club still owns the asset.
// Use exactly the same net movement on the shares and transfer pages.
function transferCash346(b){
 return (b.sales||0)-(b.signings||0)-(b.fees||0)+(b.depot14||0)+(b.term20||0);
}
// Older investors and advances on TV rights share one ledger key. The
// compact seven-value archive alone cannot distinguish the two.
const mediaLabel346='Verkoop toekomstige mediarechten';
function mediaReceipt346(a,year,n,id=a?.club){
 return !!a&&Number.isInteger(year)&&a.year===year&&a.club===id&&a.advance===n&&n>0&&['signed','settled','lost'].includes(a.status);
}
function historicFunding346(w,h,id,n){
 const t=w.teams[id]||w.defunct22?.[id];
 const books=[h.club===id&&h.finance,h.heritage42?.[id]?.ledger,t?.ledger]
  .filter(b=>b&&b.year===h.year&&!b.preEntry11&&b.investor===n);
 if(books.some(b=>mediaReceipt346(b.media44,h.year,n,id))||mediaReceipt346(t?.media44,h.year,n,id))return mediaLabel346;
 return books.length?'Investeerder':'Investeerder of mediarechten';
}
function movements(b,emit=changeRow49){
 const media=mediaReceipt346(b.media44,b.year??b.media44?.year,b.investor);
 return (!b.year?emit('Vaste inkomsten ontvangen',b.fixed11)+emit('Spelersloon betaald',-b.playerPaid11):'')+emit('Noodverkoop accommodatie',b.liquidation)+emit('Afkoop stadionservice',-b.serviceExit44)+emit('Dagelijkse clubzaken',(b.clubEvents||0)+(b.serviceExit44||0))+emit('Verkoop en verhuur',b.sales)+emit('Aankoop en huur',-b.signings)+emit('Contractkosten',-b.fees)+emit('Gereserveerd in depot',b.depot14)+
  emit('Opleiding, training en bouw',-b.projects)+emit('Nieuwe trainer',-b.coach)+emit('Losse verkoop en seizoenkaarten',b.gate)+emit('Winkelomzet',b.merch9)+emit('Horeca en hospitality',b.catering37)+emit('Incidenteel herstel',b.repairs37)+emit('Inkoop',b.goods9)+emit('Wedstrijdorganisatie',b.event9)+emit('Oprichting',b.registration9)+emit('Startaccommodatie',b.stadium9)+emit('Bondslicentie',b.licence9)+emit('Afwikkeling schulden',b.writeoff22)+
  emit('Bekerpremies',b.cup)+emit('Europese premies',b.europe)+emit('Overig prijzengeld',b.prizes-(b.europe||0)-(b.cup||0))+
  emit('Sponsoring',b.sponsor20)+emit('Personeel',b.staff20)+emit('Hoofdtrainer en afkoopsommen',b.coach21)+emit('Spelersbonussen',b.bonus)+emit('Termijncorrecties',b.term20)+emit('Leningen en aflossingen',b.principal20)+emit('Lening uit eerder boekjaar',b.loan20)+emit('Leenrente',b.finance20)+emit('Overname',b.takeover20)+emit('Inleg van eigenaren',b.ownerCapital21)+emit('Dividend',b.dividend21)+emit(media?mediaLabel346:'Investeerder',b.investor)+emit('Schuldafwikkeling en doorstart',b.rescue);
}
// One list for the dashboard, bookkeeping, selected year and standalone
// exports. A closed ledger already includes interim accruals in its totals.
function cashRows49(b){
 const rows=[];
 movements(b,(name,n)=>{if(n)rows.push([name,n]);return ''});
 if(b.year)rows.push(...[
  ['Vaste inkomsten',b.income,true],['Eindstand',b.merit],['Divisiewissel',b.transition],
  ['Spelersloon betaald',-b.payroll,true],['Exploitatie',-b.operating],['Onderhoud',-b.maintenance],
  ['Roodstandsrente',-b.interest],['Licentieboete',-b.fine],['Overig',b.other]
 ].filter(([,n,force])=>force||!!n));
 return rows;
}
function yearRows49(b){
 return [['Saldo aan het begin van het seizoen',b.opening,true],
  ...cashRows49(b).map(([k,n,force])=>[k,n,force,true]),
  ['Verandering in saldo',b.net,true,true],['Saldo aan het eind van het seizoen',b.closing,true]];
}
function report(b){
 return yearRows49(b).map(a=>row(...a)).join('')+
  (b.balance9?sheet('Balans en resultaat',balanceRows9(b.balance9)):'');
}
function current49(t,year=t.bank10?.year){
 const b=t.flows||{};
 const media44=mediaReceipt346(t.media44,year,b.investor,t.id)?t.media44:null;
 return {...b,media44,prizes:t.prize||0,gate:t.gateIncome||0,europe:(b.entry||0)+(b.result||0)+(b.title||0)};
}
function accounts(w,t){
 const b=budgetForecast(w,t);
 if(!b)return '';
 const live=current49(t,w.year);
 const old=w.history.filter(h=>h.club===t.id&&h.finance&&h.year!==t.ledger?.year);
 if(t.ledger?.year===w.year)return riskPanel(w,t)+debtCard10(w,t)+sheet('Afgesloten boekjaar · S'+w.year,report(t.ledger))+europe(t.ledger)+old.map(h=>sheet('Seizoen '+h.year,report(h.finance))).join('');
 return riskPanel(w,t)+debtCard10(w,t)+commitment42(w,t)+
  sheet('Begroting bij huidige selectie',row('Clubkas nu',t.cash,true)+row('Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0),true)+row('Premie eindstand',b.merit)+(b.bonuses45?row('Verdiende premies voor spelers en trainer',-b.bonuses45):'')+seasonTickets45(b)+row('Spelerslonen nog te betalen',-b.remaining11,true)+row('Bondslicentie',-b.licence)+row('Exploitatie',-b.operations+(b.planned37||0))+row('Na oplevering',-b.planned37)+row('Onderhoud',-b.maintenance)+row('Roodstandsrente',-b.interest)+row('Restant sponsoring min personeel',b.commercial)+row('Aflossing en leenrente',b.financing)+row('Termijnen',b.instalments)+row('Verplichte overnames na aanbetaling',-b.purchases)+transferRows49(b)+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+
   '<p>Inclusief loonverdeling bij huur. De exploitatie hangt af van competitieniveau, capaciteit en selectieomvang. De eindstand telt mee zodra de ranglijst vaststaat. Nieuwe premies, transfers en een eventuele divisiewissel kunnen de raming veranderen.</p>')+
  sheet('Ontvangsten en uitgaven · S'+w.year,(t.opening!=null?row('Saldo aan het begin van het seizoen',t.opening,true):'')+movements(live)+row('Clubkas nu',t.cash,true))+
  europe(live)+(t.ledger&&!t.ledger.preEntry11?sheet('Afgelopen boekjaar',report(t.ledger)):'')+
  (old.length?sheet('Eerdere boekjaren bij deze club',old.map(h=>sheet('Seizoen '+h.year+' · '+cash(h.finance.closing),report(h.finance))).join('')):'');
}
function financesOf(w,team){
 const money=h=>h.clubs?.[team.id]?.money??h.unrankedMoney22?.[team.id];
 const years=w.history.filter(money);
 const internal=w.custom||modWorldDeals.controls42(w,team);
 const detail=internal?accounts(w,team):'<p>De clubkas en afgesloten jaarcijfers zijn openbaar. De lopende begroting en verplichtingen zie je alleen bij je eigen club.</p>'+modUiShared.btn('toezicht11:club:'+esc(team.id),'Openbaar clubrapport');
 const last=years[0],result=last&&modUiLicensing.profit44(last,team);
 return '<div class="metrics">'+metric('Clubkas',Number.isFinite(team.cash)?cash(team.cash):'–')+
  (result!=null?metric('Jaarresultaat S'+last.year,modUiShared.changeCash49(result)):'')+'</div>'+detail+
  (years.length?'<h3>Club door de jaren</h3>'+years.map(h=>{
   const [balance,wages,eu,income,fees,rescue,investment]=money(h);
   const result=modUiLicensing.profit44(h,team);
   const note=h.clubs?.[team.id]?.money?'':' · geen inschrijving';
   return sheet('Seizoen '+h.year+note+' · '+cash(balance),(result!=null?changeRow49('Jaarresultaat',result,true):'')+row('Lonen',-wages,true)+row('Europees voetbal',eu,true)+row('Verkoop en verhuur',income)+row('Aankoop en huur',-fees)+row('Sanering',rescue)+row(historicFunding346(w,h,team.id,investment),investment));
  }).join(''):'');
}

// Count bankruptcies when the estate opened, even without registration.
// Older saves can have a licence decision but no estate record.
function licenceHistory11(w){
 const last=w.history.slice(0,10),years=new Set(last.map(h=>h.year));
 if(!last.length)return '';
 const cases=new Set();
 for(const e of w.estates22||[])if(years.has(e.year))cases.add(e.year+'/'+e.id);
 let drops=0;
 for(const h of last)for(const [id,r] of Object.entries(h.clubs||{})){
  const q=r.licence;
  if(q?.action==='drop')drops++;
  if(q?.action==='bankrupt'&&(q.year==null||q.year===h.year+1))cases.add(h.year+'/'+id);
 }
 return 'Laatste '+last.length+(last.length===1?' seizoen':' seizoenen')+' · gedwongen degradaties '+drops+' · faillissementen '+cases.size+'.';
}

// Compare like-for-like: cash at the same instant, throughout the pyramid.
// Licences count decisions, not ordinary sporting relegations.
function worldAccounts(w){
 if(w.custom)return '';
 const teams=Object.values(w.teams);
 const sum=rows=>rows.reduce((s,t)=>s+t.cash,0);
 const history=licenceHistory11(w);
 const league=Object.keys(w.strength).map(country=>{
  const clubs=teams.filter(t=>t.country===country),red=clubs.filter(t=>t.cash<0);
  return sheet(country+' · '+cash(sum(clubs)),
   '<p>'+red.length+' van '+clubs.length+' clubs in het rood</p>'+
   clubs.slice().sort((a,b)=>a.cash-b.cash).map(t=>'<button class="cash-rank" data-act="clubpage:'+esc(t.id)+':money">'+crest(t)+'<span>'+esc(t.name)+'</span><b class="'+(t.cash<0?'minus':'plus')+'">'+cash(t.cash)+'</b></button>').join(''));
 }).join('');
 const red=teams.filter(t=>t.cash<0);
 return sheet('Financiën per land en club',row('Alle clubkassen samen',sum(teams),true)+
  '<p>'+red.length+' van '+teams.length+' clubs staan in het rood. Hun gezamenlijke roodstand is '+cash(-sum(red)||0)+'.</p>'+
  (history?'<p>'+history+' Sportieve degradatie telt hier niet mee.</p>':'')+
  '<p>Kies een land en daarna een club voor de begroting en de licentiestatus.</p>'+league);
}

return {resultForecast347,resultDetails347,transferCash346,historicFunding346,transferReceipts49,instalments49,billLine49,bankLine49,bankPayment49,billNames49,paymentDate49,transferRows49,available49,payrollForecast49,months49,current49,cashRows49,yearRows49,balance49,ticketRisk49,seasonTickets45,payText44,bindCash42,confirm42,commitment42,paymentCalendar43,licenceHistory11,debtCard10,previewLoan10,business9,applyBusiness9,accounts,financesOf,worldAccounts,row,movements,report};
})();
