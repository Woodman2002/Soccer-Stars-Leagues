// ui/accounts.js
const modUiAccounts=(()=>{
const {riskPanel}=modUiLicensing;
const {cash}=modUiShared;
const {budgetForecast,europeanRates}=modWorldFinance;
const {euros}=modWorldCompetitions;
const {esc,metric,crest}=modUiShared;

const row=(label,n,force=false)=>!n&&!force?'':'<div class="moneyrow"><span>'+esc(label)+'</span><b class="'+(n<0?'minus':'plus')+'">'+cash(n||0)+'</b></div>';
const sheet=(heading,body,open=false,id='')=>'<details class="budget-sheet"'+(id?' id="'+esc(id)+'"':'')+(open?' open':'')+'><summary>'+esc(heading)+'</summary>'+body+'</details>';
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
const balanceRows9=v=>row('Bank',Math.max(0,v.cash),true)+row('Accommodatie en bouw',v.buildings,true)+row('Te ontvangen termijnen',v.claim)+row('Transferdepot',v.depot14)+
 row('Totaal bezittingen',v.assets,true)+row('Roodstand',-Math.max(0,-v.cash))+row('Lening',-v.debt)+row('Te betalen termijnen',-v.due)+row('Vooruitontvangen kaarten',-v.deferred)+(v.mediaAdvance44?row('Vooruitontvangen mediarechten',-v.mediaAdvance44):'')+row('Te betalen trainersvergoeding',-v.salaryDue)+row('Te betalen spelersloon',-v.playerDue)+
 row('Eigen vermogen',v.equity,true)+(v.profit!=null?row('Eigen vermogen bij opening',v.opening,true)+row('Kapitaal en dividend',v.funding)+row('Geboekt resultaat',v.profit,true):'<p>De openingsbalans ontbreekt in deze oudere carrière.</p>');
function debtSchedule10(d){
 if(!d.schedule.length)return '';
 const seasons=d.schedule;
 return '<details class="bankCalendar10"><summary>Aflossingsschema · t/m S'+seasons[seasons.length-1].year+'</summary>'+
 '<p>Bij gelijkblijvende afspraken, zonder extra aflossingen. De bedragen zijn exclusief roodstand.</p>'+
 seasons.map(x=>'<div class="bankRow10"><div><b>S'+x.year+'</b><strong>'+cash(x.due+x.interest)+'</strong><span>Rest '+cash(x.closing)+'</span></div>'+
 '<div class="biz9-bar"><i style="width:'+(d.principal?100*x.closing/d.principal:0)+'%"></i></div>'+
 '<small>'+cash(x.due)+' aflossing · '+cash(x.interest)+' rente</small></div>').join('')+'</details>';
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
    label9('Saldo na betalingen'+(x.day!=null?' · dag '+x.day:''),cash(x.secured))+
    label9('Toegestane roodstand',cash(x.line))+
    '<p>'+(x.reason?esc(x.reason)+' ':'')+'Dit is de ruimte om rood te staan. Bij elke nieuwe uitgave kijkt de bank opnieuw. Bij Toezicht zie je wat je wanneer moet betalen.</p></details>':'')+
  (due?'<div class="privateTotal10"><span>Te betalen eind S'+year+'</span><b>'+cash(due)+'</b></div><small>Rente en aflossing zijn al van het verwachte saldo afgetrokken.</small>':'')+
  (held?'<p>Over de ontslagvergoeding loopt nog overleg. Houd '+cash(held)+' vrij tot er een besluit is.</p>':'')+
  (overdue?'<p class="unpaid10">'+cash(overdue)+' aan lonen staat nog open naast deze schuld.</p>':'')+
  (d.principal||d.overdraft||due?'<details><summary>Rente en aflossing · S'+year+'</summary>'+
    label9('Aflossing',cash(d.due))+label9('Leenrente',cash(d.interest))+label9('Roodstandsrente',cash(d.overdraftInterest))+
    '<p>Hiervan is '+cash(d.accrued+d.overdraftAccrued)+' rente opgebouwd. We rekenen vanaf vandaag met dezelfde lening en roodstand.</p></details>':'')+
  debtSchedule10(d)+
  '<details'+(manage?' id="loanEntry44"':'')+'><summary>'+(d.limit?'Voorlopige limiet · '+cash(d.limit):'Geen nieuwe lening')+'</summary>'+
  (d.reason?'<p>'+esc(d.reason)+'</p>':'')+
  (cap?'<p>Je betaalt 5,5% rente per seizoen. De eerste betaling is aan het eind van dit seizoen.</p>'+
   (advice?'<p>Je bestuur adviseert '+cash(advice.amount)+' voor de komende betalingen. Je kiest zelf.</p><button data-money44="suggest" data-amount="'+advice.amount+'">Vul adviesbedrag in · '+cash(advice.amount)+'</button>':'')+
   '<label>Leenbedrag (× € 1.000)<input id="biz9loan" type="number" inputmode="numeric" min="1" step="1" max="'+cap+'" placeholder="1 – '+cap+'"></label>'+
   '<button data-act="fund9">Lening bekijken</button>':'')+
  '<details><summary>Hoe rekent de bank?</summary>'+
  '<p>De rente telt per dag. Je betaalt 5,5% per seizoen over de lening en 4% als je rood staat. Elk seizoen betaal je 24% van de resterende lening terug, afgerond op € 1.000, plus € 1.000. De laatste keer betaal je alleen wat je nog schuldig bent.</p>'+
  '<p>De bank controleert of je alle rekeningen, aflossingen en vervangers kunt betalen. Van sponsorgeld telt alleen het vaste bedrag mee. Zolang de lening loopt kun je geen nieuwe afsluiten of winst uitkeren.</p>'+
  '<p>Als je leent, stijgen je saldo en je schuld evenveel. Als je terugbetaalt, dalen beide. Alleen de rente verlaagt je winst.</p>'+
  '</details></details></section>';
}
// Only the club balance, bank exposure and cash-flow register change on borrowing.
// Quote against copies so cancelling a review never creates a ledger entry.
function previewLoan10(w,t,n,q){
 if(!t||!modWorldFinance.human9(w,t)||!Number.isSafeInteger(n)||n<1||n>modWorldFinance.credit9(w,t))return '';
 q??=modWorldFinance.loanQuote44(w,t,n);
 if(!q.serviceable)return '<div id="loanRefused44" class="bank10"><b>De bank weigert '+cash(n)+'</b><p>'+esc(q.reason)+'</p><p>De bank toetst de hele looptijd. Een andere som, een betaalde factuur of een getekende garantie kan de beoordeling veranderen.</p></div>';
 const copy={...t,flows:{...t.flows},bank10:t.bank10&&{...t.bank10}};
 modWorldFinance.borrow9(w,copy,n);
 const d=modWorldFinance.debt10(w,copy),interest=d.schedule.reduce((s,x)=>s+x.interest,0);
 return '<div class="bank10"><div class="privateHead10"><span>LENING</span><strong>'+esc(t.name)+'</strong></div>'+
  label9('Naar de clubkas',cash(n))+
  label9('Eerste betaling eind S'+w.year,cash(d.due+d.interest))+
  label9('Leenrente hele looptijd',cash(interest))+
  label9('Totaal terug te betalen',cash(n+interest))+
  (q.peak44>0?'<p class="unpaid10" id="loanPeak44"><b>Ook met deze lening kom je op dag '+q.peakDay44+' nog '+cash(q.peak44)+' tekort.</b> Je kunt pas opnieuw lenen als deze lening is afgelost.</p>':'')+
  (d.accrued?'<p>Inclusief '+cash(d.accrued)+' eerder opgebouwde rente.</p>':'')+
  '<p>5,5% rente per seizoen, ook bij degradatie. Rood staan kost extra. Je kunt geen winst uitkeren zolang de lening loopt.</p>'+
  '<details class="loanMath44"><summary>Hoe is dit berekend?</summary>'+
  label9('Saldo na opname',cash(copy.cash))+
  label9('Aflossing eind S'+w.year,cash(d.due))+label9('Leenrente eind S'+w.year,cash(d.interest))+
  label9('Laagste verwachte saldo bij een seizoenseinde',cash(q.bankLow))+
  '<p>'+(w.day<18&&w.registered42!==w.year&&!(t.site37?.desk42?.year===w.year&&t.site37.desk42.confirmed)?'Voor de loonbetalingen rekent het bestuur al op deelname. De bank telt die inkomsten voor roodstand pas mee na inschrijving. ':'')+'De rente telt vanaf de dag dat je leent. De bank verwacht een normale kaartverkoop. Minder publiek of duurdere vervangers kunnen je in de problemen brengen. Tot de kaartverkoop kijkt de club ook naar de lonen en rekeningen per betaaldag.</p></details>'+
  debtSchedule10(d)+'</div>';
}
function payText44(q){
 if(!q)return '';
 return (q.reserved||q.reservedPay?'Ook je andere biedingen zijn meegerekend. ':'')+
  (q.first!==q.day?'Vanaf dag '+q.first+' neemt het risico toe. ':'')+
  'Op dag '+q.day+' kom je naar verwachting '+cash(q.peak)+' tekort'+
  (q.without?', waarvan '+cash(q.extra)+' door deze keuze.':'. Zonder deze uitgave is die betaling gedekt.');
}
function confirm42(w,t,p,terms){
 if(w.owner21?.active!==t.id||terms.delegated)return true;
 const plan=modWorldFinance.commitment42(w,t,p,terms);
 if(plan.hard&&!terms.dependent)return false;
 const date=payText44(modWorldFinance.payPressure44(w,t,p,terms));
 if(!plan.warning&&!plan.hard&&!date)return true;
 const low=Math.min(...plan.rows.map(r=>r.downside-r.conditional));
 const facts=[date,plan.hard||plan.warning,'Saldo direct na betaling '+cash(plan.today)+'.'];
 if(low<0)facts.push('Bij tegenvallers kan je saldo dalen tot '+cash(low)+'.');
 if(plan.rows.some(r=>r.cash<0))
  facts.push('Pas als je niet meer kunt betalen en herstel onhaalbaar is, dreigt faillissement.');
 if(date)facts.push('Je kunt extra geld regelen of het voorstel aanpassen.');
 return window.confirm(facts.filter(Boolean).join('\n')+'\nToch akkoord gaan?');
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
  row('Jaaropbrengst voorzichtig',o.cautious,true)+row('Jaaropbrengst verwacht',o.normal,true)+
  row('Jaaropbrengst optimistisch',o.ambitious,true)+row('Waarmee de club rekent',o.estimated,true)+
  row('Verschil rechten bij promotie',o.advance)+row('Verschil rechten bij degradatie',-o.setback)+
  (source?.year===w.year?row('Begrote omzet bij seizoensstart',source.income)+row('Begrote loonlast bij seizoensstart',-source.wages):'')+
  (previous?row('Omzet versus vorige begroting',previous.error):'')+
  (next&&departing.length?'<h3>Kern behouden of afbouwen</h3><p>'+esc(departing.map(x=>x.name).join(', '))+
   ' kan vertrekken. Vergelijk bij gelijk loon en zonder tekengeld, onder voorbehoud van akkoord.</p>'+
   label9('Zonder verlenging',staffing(core))+row('Loon komend jaar',-next.payroll)+row('Kas zonder verlenging',next.cash,true)+
   label9('Allemaal behouden',staffing(core+departing.length))+row('Loon bij verlengen',-next.payroll-keep)+
   row('Kas bij verlengen',next.cash-keep,true):''));
}
function paymentCalendar43(w,t,p=null,terms={},preview=null){
 const seasons=modWorldFinance.paymentCalendar43(w,t,p,terms,preview);
 if(!seasons.length)return '';
 const urgent=seasons.find(s=>s.first);
 const date=e=>(e.kind==='close'?'afrekening · ':'')+'dag '+e.day;
 const heading=urgent?'Eerste minstand · S'+urgent.year+' · '+date(urgent.first):'Geen minstand verwacht';
 return sheet('Betaaldagen · '+heading,
  '<p>Zo staat de club ervoor na de rekeningen en lonen. Nog te innen transfertermijnen en extra kredietruimte tellen hier niet mee. Een minstand hoeft dus geen betalingsprobleem te zijn. We tellen onzekere kaartverkoop en premies pas mee bij de schatting voor het hele seizoen. Daarna nemen we dezelfde divisie aan.</p>'+
  seasons.map(({year,first,deepest,recovery,events})=>{
   const end=events.at(-1),pay=events.find(e=>e.kind==='pay');
   return '<h4>S'+year+'</h4>'+
    (pay?row('Loonronde · '+date(pay),pay.cash,true):'')+
    (first&&first!==deepest?row('Eerste minstand · '+date(first),first.cash,true):'')+
    row('Laagste ruimte · '+date(deepest),deepest.cash,true)+
    (p?row('Zonder dit voorstel op dat moment',deepest.without,true):'')+
    (first?label9('Weer op nul of hoger',recovery?date(recovery):'Dit seizoen nog niet'):'')+
    (p?row('Saldo aan het eind van het seizoen zonder dit voorstel',end.without,true)+row('Saldo aan het eind van het seizoen met dit voorstel',end.cash,true)+
       row('Verschil opgeteld t/m S'+year,end.delta,true):row('Bij afrekening',end.cash,true));
  }).join('')+
  '<small>Verwachte verkoop telt niet als beschikbaar geld. Vergelijk bij een tekort ook een korter contract of minder tekengeld. Controleer de kas opnieuw na ieder akkoord.</small>');
}
function seasonTickets45(b){
 if(!b.refund45)return '';
 const {risk45:n,atRisk45:atRisk}=b.passes45||{};
 return row(n?'Verwachte terugbetaling seizoenkaarten':'Terug te betalen seizoenkaarten',-b.refund45)+
  (n?'<p class="warning17">Met de huidige selectie '+(n===1?'loopt 1 thuisduel':'lopen '+n+' thuisduels')+
   ' gevaar. Speel je '+(n===1?'dit duel':'deze duels')+' toch, dan hoef je naar schatting '+cash(atRisk)+' minder terug te betalen.</p>':'');
}
function homeSaving45(h){
 if(!h?.dates||!(h.refund>0))return '';
 return '<p class="warning17">Met deze speler kun je mogelijk '+h.dates+(h.dates===1?' extra thuisduel':' extra thuisduels')+
  ' spelen. Het contract kost dit seizoen '+cash(h.cost)+'. Je hoeft dan naar schatting '+cash(h.refund)+
  ' minder terug te betalen voor seizoenkaarten. Er komt nu geen geld bij.'+
  (h.appearances?' Reken ook op maximaal '+cash(h.appearances)+' aan wedstrijdpremies voor de huidige selectie bij de geplande extra duels.':'')+
  (h.loss?' De organisatie kost naar schatting '+cash(h.loss)+' meer dan de losse kaartverkoop oplevert.':'')+'</p>';
}
function commitment42(w,t,p=null,terms={},preview=null){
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
  ' basisplaatsen komen deze zomer vrij. '+(next.cover.missing?'Nog '+next.cover.missing+' plekken zonder opvolger.':'De eigen reserves en aanwinsten kunnen doorschuiven.')+'</p>':'';
 const report=plan.rows.map(r=>{
  const c=r.cover;
  const detail=(r.dayOne44!=null?row('Kas dag 1 na licentie en termijnen',r.dayOne44,true):'')+row('Gewone inkomsten',r.income,true)+row('Vaste lasten buiten spelersloon',-r.fixed,true)+
   row('Contractloon inclusief huuraandelen',-r.payroll,true)+row('Vaste termijnen',-r.instalments)+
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
    row('Herstel van de bank',-c.rotation)+row('Vervangingsraming per jaar',-r.annual,true):'');
  return sheet('S'+r.year+(r.remaining?' · resterend':'')+' · '+cash(r.fixed+r.payroll+r.instalments)+' lasten',detail);
 }).join('');
 const headline=p?'Na betaling en reserveringen':'Meerjarenbegroting';
 const caution=plan.hard?'Directe betaling onmogelijk. '+plan.hard:
  consent&&!consent.ok&&!review.plan?(review.cap?'Mandaat. ':'Licentievoorwaarden. ')+consent.reason:
  p&&!plan.ok?'Het bestuur geeft geen toestemming. '+plan.reason:
  plan.warning?plan.warning+(p&&plan.owner?' Jij beslist als eigenaar.':''):'';
 const date=p&&!plan.hard?payText44(modWorldFinance.payPressure44(w,t,p,terms)):'';
 return (date?'<p class="warning17">'+esc(date)+'</p>':'')+(caution?'<p class="warning17">'+esc(caution)+'</p>':'')+(p?homeSaving45(plan.rows[0]?.home45):'')+warning+sheet(headline+' · '+(free<0?cash(-free)+' te dekken':cash(free)+' vrij in kas'),
  row('Kas nu',t.cash,true)+row('Directe uitgave en nieuw depot',-plan.upfront)+row('Bestaande termijnen',-plan.reserved)+row('Nieuwe vaste termijn',-terms.instalment)+row('Verplichte overname na depot en voorschot',-loan)+
  row('Openstaande salarissen',-modWorldCoachFinance.arrears45(w,t))+
  (modWorldCoachFinance.held45(w,t)?row('Ontslagvergoeding in overleg',-modWorldCoachFinance.held45(w,t)):'')+row('Vrij na reserveringen',free,true)+
  row('Loonruimte vóór spelersloon per jaar',plan.recurring,true)+
  paymentCalendar43(w,t,p,terms,plan)+
  (booked?'<p>'+cash(booked)+' staat al in depot en is van de kas af.</p>':'')+
  scenario42(w,t,plan,next,terms,p)+
  '<p>Raming op basis van resultaten, selectie, contracten, publiek, sponsor en inschatting van het bestuur. De verwachting wordt niet uitbetaald. Vaste lasten omvatten staf, onderhoud, geplande opleveringen, rente en aflossing. De lage raming laat onzekere inkomsten weg.</p>'+
  report+'<p>Opties, voorwaardelijke betalingen en vervanging staan apart. De vervangingsraming vergelijkt jaarlonen per open plek na intern doorschuiven. Daar komen eventuele transferkosten en tekengeld bij. Premies per goal of wedstrijd hangen af van het spelverloop.</p>');
}
function clubBalance9(w,t,plan){
 const v=modWorldFinance.snapshot9(w,t),b=budgetForecast(w,t);
 const months=t.period9?.year===w.year?t.period9.balances.filter(Boolean):[];
 const wages=plan?.rows.reduce((s,r)=>s+(r.remaining?0:r.payroll),0)??0;
 const peak=Math.max(1,...months.map(a=>Math.abs(a[1])));
 return sheet('Balans en kasstroom',balanceRows9(v)+row('Saldo aan het begin van het seizoen',t.opening,true)+row('Verandering in saldo',modWorldFinance.round9(t.cash-(t.opening??t.cash)),true)+
  '<p>Accommodaties en lopende bouw staan tegen bouwkosten op de balans. Herstel komt bij oplevering ten laste van het resultaat. Dit is geen verkoopwaarde. Bij een toekomstige transfer blijft het depot een bezitting. Kosten en opbrengsten tellen bij de overstap. Het resultaat is de verandering van het eigen vermogen zonder kapitaalstortingen of dividend. Loonkosten tellen per loonweek mee. Openstaande bedragen zijn verplichtingen van de club.</p>'+
  (months.length?sheet('Kas en vermogen per vier weken','<p>Clubkas per vier weken. De bedragen tonen de bankstand en het eigen vermogen op dezelfde dag.</p>'+months.map(([day,c,e])=>label9('Dag '+day,cash(c)+' / '+cash(e))+'<div class="biz9-bar"><i style="width:'+Math.abs(100*c/peak)+'%;background:'+(c<0?'#ec967e':'#64e1c0')+'"></i></div>').join('')):'')+
  (t.projects9?.length?sheet('Investeringen',t.projects9.slice().reverse().map(([year,day,k,level,value,,type])=>row('S'+year+' · dag '+day+' · '+modWorldFacilities.buildings[k]+' '+level+(type?' · '+modWorldFacilities.works[type]:''),-value)).join('')):''))+
 sheet('Vaste lasten en verplichtingen',row('Spelerslonen nog te betalen',-b.remaining11,true)+(b.committed14?label9('Toegezegd aan aanwinsten per week',cash(b.committed14)):'')+row('Lonen na dit seizoen¹',-Math.round(wages))+row('Onderhoud',-b.maintenance,true)+
  (b.proceeds?row('Uit depot bij overstap',b.proceeds):'')+row('Voorwaardelijke transfers',-v.optional)+row('Lening',-v.debt)+row('Aflossing en leenrente',b.financing)+row('Roodstandsrente',-b.interest)+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+
  (b.closing<0?'<p class="biz9-alert">Verwacht tekort van '+cash(-b.closing)+'. De raming telt toekomstige thuisduels en onbevestigde verkoopopbrengsten nog niet mee.</p>':'')+
  '<p>Jaarlijkse bondslicentie '+cash(2)+' · '+(t.licenceYear9===w.year?'betaald, volgende betaling op dag 1 van seizoen '+(w.year+1):'nog te betalen op '+(w.day>1?'de jaarafrekening':'dag 1'))+'.</p>'+
  (wages?'<p>¹ Contracten na dit seizoen, inclusief terugkerende huurlingen, koopverplichtingen en getekende transfers. Niet-gelichte opties tellen niet mee.</p>':''));
}
// These are three alternatives for this season. Never reveal what a
// sponsor would accept before the owner actually makes a counteroffer.
function sponsorCard(x){
 const title='<small>'+esc(x.channel)+'</small><h4>'+esc(x.name)+'</h4>';
 if(x.reply==null)return '<article class="offerGone">'+title+'<p>Teruggetrokken na je tegenbod van +'+x.asked+'%.</p></article>';
 const publicDeal=x.partner==='publiek';
 const bonus=publicDeal?'Bij een vol stadion tot '+cash(modWorldFinance.round9(.62*x.deal))+' extra. Minder publiek betekent minder bonus.':
  x.variable?cash(x.variable)+' extra per uitverkocht Europees thuisduel. Bij halfvolle tribunes krijg je de helft.':'Het bedrag blijft gelijk, ook bij minder publiek.';
 const changed=x.asked!=null;
 return '<article>'+title+'<div class="offerSum"><b>'+cash(x.guarantee)+'</b><small>vast bij inschrijving</small></div>'+
  '<p>'+bonus+'</p>'+
  (publicDeal||x.variable?'<div class="offerTotal">Verwacht totaal <b>'+modUiShared.shortEstimate(x.expected)+'</b></div>':'')+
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
  (offers.length?'<div class="sponsorOffers">'+offers.map(sponsorCard).join('')+'</div>':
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
  '<button class="primary" data-act="business9">Bewaar prijzen en beleid</button>':'<p>Het bestuur bepaalt de prijzen en contracten.</p>'),false,'commercial42');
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
 if(k==='fund9')return modWorldFinance.borrow9(w,t,number('loan'));
 return modWorldFinance.prices9(w,t,readPrices42(t));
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
 const owed=t.roster.filter(x=>x.loan?.purchase42||x.loan?.must28);
 const payments=(w.globe20?.bills||[]).filter(x=>x.to===t.id||x.from===t.id);
 const placement=(name,value)=>'<option value="'+modWorldFinance.round9(value)+'">'+name+'</option>';
 return '<section class="biz9 cashLab42" id="planCash42" data-lab42 data-core="'+owned+'" data-start="'+delta+'" data-wages="'+next.payroll+'">'+
  '<header><div><small>CLUBKAS · S'+w.year+'</small><h3>'+cash(t.cash)+'</h3></div><div><small>Direct beschikbaar</small><strong'+(available<0?' class="loss44"':'')+'>'+cash(available)+'</strong></div></header>'+
  '<div class="schedule42">'+row('Wat je nu moet betalen',available-t.cash,true)+
  row('Nog te betalen spelersloon',-(plan.rows[0].payroll-(t.playerDue11||0)),true)+
  row('Bestuursverwachting voor het einde van dit seizoen',plan.rows[0].cash,true)+'</div><small>Hier telt het bestuur ook de verwachte kaartverkoop mee. Het schat zelf hoeveel sponsor- en prijzengeld nog haalbaar is.</small>'+
  (payments.length||owed.length?sheet('Betaalkalender',payments.map(x=>row((x.name||'Termijn')+' · S'+x.year+' dag '+(x.day||1)+(x.conditional?' · voorwaardelijk':''),x.amount*(x.to===t.id?-1:1))).join('')+
    owed.map(({name,loan:l})=>row(name+(l.must28?' · overname':' · bij prestatie'),-(modWorldLoans.due42(l)-(l.purchase42?.later||0)),true)+row(name+' · dag 1 daarna',-l.purchase42?.later)).join('')):'')+
  '<h3>Reken vooruit naar S'+next.year+'</h3><div class="scenarios42">'+
  incomes.map(([name,value],i)=>'<div data-movement="'+o.movement[i]+'" data-income="'+value+'"><span>'+name+'</span><i><em></em></i><b>'+cash(delta+value)+'</b></div>').join('')+'</div>'+
  '<small>Verwacht saldo aan het eind van het seizoen bij elk scenario. Dit rekenblad verandert je contracten en budgetten niet.</small>'+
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
  const n=loan.valueAsNumber,button=document.querySelector('[data-act="fund9"]');
  if(button)button.textContent=loan.validity.valid&&Number.isSafeInteger(n)?'Bekijk lening van '+cash(n):'Lening bekijken';
 };
 for(const button of document.querySelectorAll('[data-money44]')){
  button.onclick=()=>{
   const ref=button.dataset.money44;
   const el=document.getElementById(ref==='suggest'?'loanEntry44':ref);
   if(!el)return;
   if(el.tagName==='DETAILS')el.open=true;
   if(ref==='suggest'&&loan){
    loan.value=button.dataset.amount;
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
   preview.innerHTML='<small>RAMING · GEWOON THUISDUEL</small>'+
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
   (missing>0?'<p class="warn44">Ook met dit bod kom je'+(q.peakDay44?' op dag '+q.peakDay44:'')+' nog '+cash(missing)+' tekort.'+(w.day<18&&w.registered42!==w.year&&!(t.site37?.desk42?.year===w.year&&t.site37.desk42.confirmed)?' Je bestuur rekent al op deelname.':'')+'</p>':''):'')+
  (offered?'<small>'+(F.human9(w,t)?(w.day===a.until?'Laatste dag. Zonder akkoord vervalt het bod.':w.day>a.until?'De termijn is voorbij.':'Beslis van dag 2 tot en met dag '+a.until+'. Zonder akkoord vervalt het bod.'):'Het bestuur beslist van dag 2 tot en met dag '+a.until+'.')+'</small>':'')+
  (own?'<div class="actions"><button data-act="media44:yes:'+key+'">Teken voor '+cash(a.advance)+'</button><button data-act="media44:no:'+key+'">Afwijzen</button></div>':'')+
  '<details id="compare44" class="budget-sheet"><summary>'+(offered?'Vergelijk met lenen':'Afspraak en berekening')+'</summary>'+
  '<p>Alleen de vaste landelijke mediarechten tellen mee. Bekers, bezoekers en plaatsgeld blijven bij de club. Na een bestuurswissel blijft een getekende afspraak gelden.</p>'+
  (end?row('Destijds geschat bij gelijk niveau',-a.base,true)+
   (a.lower!==a.base?row('Eén divisie lager',-a.lower,true):'')+
   (a.higher!==a.base?row('Eén divisie hoger',-a.higher,true):''):'')+
  (q?(!offered?'<p>Advies bij de beslissing · '+(q.sign?'aannemen':'afwijzen')+'. '+advice+'</p>':'')+
   (q.projected!=null?'<p>Het bestuur schat ook hoeveel de club nog aan kaarten en prijzengeld kan verdienen.</p>'+row('Saldo eind dit seizoen zonder voorschot',q.projected,true)+label9('Bij eerstvolgende betaling tekort',cash(q.imminent))+
    (q.peak44>q.imminent?label9('Grootste tekort vóór kaartverkoop op dag '+q.peakDay44,cash(q.peak44)):'')+
    label9('Verwachte kosten voor vervangers',cash(q.replacement))+
    row('Saldo eind volgend seizoen zonder voorschot',q.cashNext,true):'')+
   row('Saldo eind volgend seizoen met voorschot',q.future,true)+row('Maximaal aan te vragen bij de bank',q.credit,true)+
   (q.bank?.ok?row('Lening voor hetzelfde bedrag',q.bank.amount,true)+
    row('Eerste aflossing en rente',F.round9(q.bank.due+q.bank.interest),true)+
    row('Rente hele looptijd',q.bank.totalInterest,true)+row('Saldo eind volgend seizoen met lening',q.bank.next,true)+
    '<small>De bank rondt af op hele duizenden euro’s. Als je volgens plan terugbetaalt, duurt deze lening '+q.bank.term+' seizoen(en). De rente over de looptijd betreft de nieuwe lening. De bank telt de getekende contracten mee en schat de kosten van vervangers. '+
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
  (s.relief42?row('Gezamenlijke bondsdiensten',s.relief42)+
   '<small>Bij een korte wachtcompetitie betaalt de bond een deel van de administratie en exploitatie uit licentiegelden en het ingehouden deel van de landelijke rechten. De raming is al van de kosten afgetrokken en vervalt zonder inschrijving.</small>':'');
 return parts?sheet('Al verrekend in de begroting · S'+w.year,parts):'';
}
function business9(w,t){
 if(w.custom||!t)return '';
 const plan=!t.insolvent22&&w.strength?.[t.country]?modWorldFinance.commitment42(w,t):null;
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
 games.slice().reverse().map(f=>{const x=f.sales9;return sheet('Dag '+f.day+' · '+(w.teams[f.a]?.name||f.a)+' · '+count9(f.attendance),label9('Opkomst abonnementen',count9(x.served)+' / '+count9(x.holders))+label9('Los verkocht',count9(x.single)+' × '+cash(x.price/1000))+row('Losse verkoop',x.net,true)+row('Verdiend uit abonnementen',x.released)+row('Winkelmarge',x.revenue-x.cost)+row('Organisatie',-x.organisation)+row('Verdiende sponsorbonus',x.sponsor42))}).join(''))+
 history+commitment42(w,t,null,{},plan)+clubBalance9(w,t,plan)+'</section>';
}
function movements(b,emit=row){
 return (!b.year?emit('Vaste inkomsten ontvangen',b.fixed11)+emit('Spelersloon betaald',-b.playerPaid11):'')+emit('Noodverkoop accommodatie',b.liquidation)+emit('Afkoop stadionservice',-b.serviceExit44)+emit('Dagelijkse clubzaken',(b.clubEvents||0)+(b.serviceExit44||0))+emit('Verkoop en verhuur',b.sales)+emit('Aankoop en huur',-b.signings)+emit('Contractkosten',-b.fees)+emit('Gereserveerd in depot',b.depot14)+
  emit('Opleiding, training en bouw',-b.projects)+emit('Nieuwe trainer',-b.coach)+emit('Losse verkoop en seizoenkaarten',b.gate)+emit('Winkelomzet',b.merch9)+emit('Horeca en hospitality',b.catering37)+emit('Incidenteel herstel',b.repairs37)+emit('Inkoop',b.goods9)+emit('Wedstrijdorganisatie',b.event9)+emit('Oprichting',b.registration9)+emit('Startaccommodatie',b.stadium9)+emit('Bondslicentie',b.licence9)+emit('Afwikkeling schulden',b.writeoff22)+
  emit('Bekerpremies',b.cup)+emit('Europese premies',b.europe)+emit('Overig prijzengeld',b.prizes-(b.europe||0)-(b.cup||0))+
  emit('Sponsoring',b.sponsor20)+emit('Personeel',b.staff20)+emit('Hoofdtrainer en afkoopsommen',b.coach21)+emit('Spelersbonussen',b.bonus)+emit('Termijncorrecties',b.term20)+emit('Leningen en aflossingen',b.principal20)+emit('Leenrente',b.finance20)+emit('Overname',b.takeover20)+emit('Inleg van eigenaren',b.ownerCapital21)+emit('Dividend',b.dividend21)+emit(b.media44?'Verkoop toekomstige mediarechten':'Investeerder',b.investor)+emit('Schuldafwikkeling en doorstart',b.rescue);
}
function report(b){
 return (b.opening!=null?row('Saldo aan het begin van het seizoen',b.opening,true):'')+movements(b)+row('Vaste inkomsten',b.income,true)+row('Eindstand',b.merit)+row('Divisiewissel',b.transition)+
  row('Spelersloon betaald',-b.payroll,true)+row('Exploitatie',-b.operating)+row('Onderhoud',-b.maintenance)+row('Roodstandsrente',-b.interest)+row('Licentieboete',-b.fine)+row('Overig',b.other)+
  (b.net!=null?row('Verandering in saldo',b.net,true):'')+(b.closing!=null?row('Saldo aan het eind van het seizoen',b.closing,true):'')+(b.balance9?sheet('Balans en resultaat',balanceRows9(b.balance9)):'');
}
function accounts(w,t){
 const b=budgetForecast(w,t);
 if(!b)return '';
 const live={...t.flows,prizes:t.prize||0,gate:t.gateIncome||0};
 live.europe=(live.entry||0)+(live.result||0)+(live.title||0);
 const old=w.history.filter(h=>h.club===t.id&&h.finance&&h.year!==t.ledger?.year);
 if(t.ledger?.year===w.year)return riskPanel(w,t)+debtCard10(w,t)+sheet('Afgesloten boekjaar · S'+w.year,report(t.ledger))+europe(t.ledger)+old.map(h=>sheet('Seizoen '+h.year,report(h.finance))).join('');
 return riskPanel(w,t)+debtCard10(w,t)+commitment42(w,t)+
  sheet('Begroting bij huidige selectie',row('Clubkas nu',t.cash,true)+row('Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0),true)+row('Premie eindstand',b.merit)+(b.bonuses45?row('Verdiende premies voor spelers en trainer',-b.bonuses45):'')+seasonTickets45(b)+row('Spelerslonen nog te betalen',-b.remaining11,true)+row('Bondslicentie',-b.licence)+row('Exploitatie',-b.operations+(b.planned37||0))+row('Na oplevering',-b.planned37)+row('Onderhoud',-b.maintenance)+row('Roodstandsrente',-b.interest)+row('Restant sponsoring min personeel',b.commercial)+row('Aflossing en leenrente',b.financing)+row('Termijnen',b.instalments)+row('Verplichte overnames na aanbetaling',-b.purchases)+(b.proceeds?row('Uit depot bij overstap',b.proceeds):'')+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+
   '<p>Inclusief loonverdeling bij huur. De exploitatie hangt af van competitieniveau, capaciteit en selectieomvang. De eindstand telt mee zodra de ranglijst vaststaat. Nieuwe premies, transfers en een eventuele divisiewissel kunnen de raming veranderen.</p>')+
  sheet('Ontvangsten en uitgaven · S'+w.year,(t.opening!=null?row('Saldo aan het begin van het seizoen',t.opening,true):'')+movements(live)+row('Clubkas nu',t.cash,true))+
  europe(live)+(t.ledger&&!t.ledger.preEntry11?sheet('Afgelopen boekjaar',report(t.ledger)):'')+
  (old.length?sheet('Eerdere boekjaren bij deze club',old.map(h=>sheet('Seizoen '+h.year+' · '+cash(h.finance.closing),report(h.finance))).join('')):'');
}
function financesOf(w,team){
 const money=h=>h.clubs?.[team.id]?.money??h.unrankedMoney22?.[team.id];
 const years=w.history.filter(money);
 return '<div class="metrics">'+metric('Clubkas',cash(team.cash))+metric('Spelreputatie',Math.round(team.prestige))+'</div>'+accounts(w,team)+
  (years.length?'<h3>Club door de jaren</h3>'+years.map(h=>{
   const [balance,wages,eu,income,fees,rescue,investment]=money(h);
   const result=modUiLicensing.profit44(h,team);
   const note=h.clubs?.[team.id]?.money?'':' · geen inschrijving';
   return sheet('Seizoen '+h.year+note+' · '+cash(balance),(result!=null?row('Jaarresultaat',result,true):'')+row('Lonen',-wages,true)+row('Europees voetbal',eu,true)+row('Verkoop en verhuur',income)+row('Aankoop en huur',-fees)+row('Sanering',rescue)+row('Investeerder',investment));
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

return {seasonTickets45,payText44,bindCash42,confirm42,commitment42,paymentCalendar43,licenceHistory11,debtCard10,previewLoan10,business9,applyBusiness9,accounts,financesOf,worldAccounts,row,movements,report};
})();
