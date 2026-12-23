// ui/accounts.js
const modUiAccounts=(()=>{
const {riskPanel}=modUiLicensing;
const {cash}=modWorldMarket;
const {budgetForecast,europeanRates}=modWorldFinance;
const {euros}=modWorldCompetitions;
const {esc,metric,crest}=modUiShared;

const row=(label,n,force=false)=>!n&&!force?'':'<div class="moneyrow"><span>'+esc(label)+'</span><b class="'+(n<0?'minus':'plus')+'">'+cash(n||0)+'</b></div>';
const sheet=(heading,body,open=false)=>'<details class="budget-sheet"'+(open?' open':'')+'><summary>'+esc(heading)+'</summary>'+body+'</details>';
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
 row('Totaal bezittingen',v.assets,true)+row('Roodstand',-Math.max(0,-v.cash))+row('Lening',-v.debt)+row('Te betalen termijnen',-v.due)+row('Vooruitontvangen kaarten',-v.deferred)+row('Te betalen trainersvergoeding',-v.salaryDue)+row('Te betalen spelersloon',-v.playerDue)+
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
function debtCard10(w,t,manage=false){
 if(w.custom||!t)return '';
 const d=modWorldFinance.debt10(w,t),cap=manage&&modWorldFinance.human9(w,t)&&d.limit;
 const due=d.service+d.overdraftInterest;
 const year=d.schedule[0]?.year??(t.bank10?.year===w.year&&t.bank10.closed?w.year+1:w.year);
 const overdue=(t.salaryDue22||0)+(t.playerDue11||0);
 return '<section class="bank10"><div class="privateHead10"><span>CLUBKREDIET</span><strong>'+esc(t.name)+'</strong></div>'+
  '<div class="privateSplit10"><div><small>Lening</small><b>'+cash(d.principal)+'</b></div><div><small>Roodstand</small><b'+(d.overdraft?' class="over10"':'')+'>'+cash(d.overdraft)+'</b></div></div>'+
  (due?'<div class="privateTotal10"><span>Raming eind S'+year+'</span><b>'+cash(due)+'</b></div><small>Rente en aflossing · al verwerkt in de kasprognose</small>':'')+
  (overdue?'<p class="unpaid10">'+cash(overdue)+' aan lonen staat nog open naast deze schuld.</p>':'')+
  (d.principal||d.overdraft||due?'<details><summary>Rente en aflossing · S'+year+'</summary>'+
    label9('Aflossing',cash(d.due))+label9('Leenrente',cash(d.interest))+label9('Roodstandsrente',cash(d.overdraftInterest))+
    '<p>Hiervan is '+cash(d.accrued+d.overdraftAccrued)+' rente opgebouwd. We rekenen vanaf vandaag met dezelfde lening en roodstand.</p></details>':'')+
  debtSchedule10(d)+
  '<details><summary>'+(d.limit?'Kredietruimte · '+cash(d.limit):'Geen nieuw krediet')+'</summary>'+
  (d.reason?'<p>'+esc(d.reason)+'</p>':'')+
  '<p>De club betaalt per seizoen 5,5% rente op de lening en 4% op de roodstand. Beide tellen per dag. De club lost jaarlijks 24% van de restschuld af, afgerond op € 1.000, plus € 1.000. De laatste aflossing is maximaal het openstaande bedrag.</p>'+
  '<p>Een lening verhoogt de kas en de schuld. Aflossing verlaagt beide. Alleen rente telt als kosten.</p>'+
  (cap?'<label>Leenbedrag (× € 1.000)<input id="biz9loan" type="number" inputmode="numeric" min="1" step="1" max="'+cap+'" placeholder="1 – '+cap+'"></label><button data-act="fund9">Lening bekijken</button>':'')+
  '</details></section>';
}
// Only the club balance, bank exposure and cash-flow register change on borrowing.
// Quote against copies so cancelling a review never creates a ledger entry.
function previewLoan10(w,t,n){
 if(!t||!modWorldFinance.human9(w,t)||!Number.isSafeInteger(n)||n<1||n>modWorldFinance.credit9(w,t))return '';
 const copy={...t,flows:{...t.flows},bank10:t.bank10&&{...t.bank10}};
 modWorldFinance.borrow9(w,copy,n);
 const d=modWorldFinance.debt10(w,copy),interest=d.schedule.reduce((s,x)=>s+x.interest,0);
 return '<div class="bank10"><div class="privateHead10"><span>LENING</span><strong>'+esc(t.name)+'</strong></div>'+
  label9('Naar de clubkas',cash(n))+label9('Kas na opname',cash(copy.cash))+
  label9('Aflossing eind S'+w.year,cash(d.due))+label9('Leenrente eind S'+w.year,cash(d.interest))+
  label9('Leenrente hele looptijd',cash(interest))+
  (d.accrued?'<p>Inclusief '+cash(d.accrued)+' eerder opgebouwde leenrente dit seizoen.</p>':'')+
  '<p>De eerste betaling volgt aan het einde van dit seizoen. Leenrente van 5,5% per seizoen telt vanaf de opname. Eventuele roodstandsrente komt daar nog bij.</p>'+
  debtSchedule10(d)+'</div>';
}
function commitment42(w,t,p=null,terms={},preview=null){
 if(!t||w.custom||t.insolvent22||!w.strength?.[t.country]||
    (p&&!(terms.weekly>0)&&!terms.loan)||!Number.isFinite(terms.fee??0))return '';
 const plan=preview??modWorldFinance.commitment42(w,t,p,terms),next=plan.rows.find(a=>a.cover);
 const free=plan.free-(terms.instalment||0);
 const booked=Math.max(0,-(t.flows?.depot14||0));
 const warning=next?.cover.openings.length>=2?'<p class="warning17">'+next.cover.openings.length+
  ' basisplaatsen komen deze zomer vrij. '+(next.cover.missing?'Nog '+next.cover.missing+' plekken zonder opvolger.':'De eigen reserves en aanwinsten kunnen doorschuiven.')+'</p>':'';
 const report=plan.rows.map(r=>{
  const c=r.cover;
  const detail=row('Gewone inkomsten',r.income,true)+row('Vaste lasten buiten spelersloon',-r.fixed,true)+
   row('Contractloon inclusief huuraandelen',-r.payroll,true)+row('Vaste termijnen',-r.instalments)+
   row('Verwachte kas zonder nieuwe deals',r.cash,true)+row('Kas bij tegenvallers',r.downside,true)+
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
 const headline=p?'Na ondertekening':'Meerjarenbegroting';
 return warning+sheet(headline+' · '+(free<0?cash(-free)+' te dekken':cash(free)+' vrij in kas'),
  row('Kas nu',t.cash,true)+row('Directe uitgave en nieuw depot',-plan.upfront)+row('Bestaande termijnen',-plan.reserved)+row('Nieuwe vaste termijn',-terms.instalment)+
  row('Openstaande salarissen',-(t.playerDue11||0)-(t.salaryDue22||0))+row('Vrij na reserveringen',free,true)+
  row('Loonruimte vóór spelersloon per jaar',plan.recurring,true)+
  (booked?'<p>'+cash(booked)+' staat al in depot en is van de kas af.</p>':'')+
  '<p>Bij gelijkblijvende divisie en lonen, zonder promotie, nieuwe verkopen of beker- en Europese premies. Vaste lasten omvatten ook staf, onderhoud, geplande opleveringen, rente en aflossing. Bij tegenvallers rekenen we ook zonder nieuwe thuisinkomsten, plaatsgeld of ongetekende sponsoring.</p>'+
  report+'<p>Opties, voorwaardelijke betalingen en vervanging staan apart. De vervangingsraming vergelijkt jaarlonen per open plek na intern doorschuiven. Daar komen eventuele transferkosten en tekengeld bij. Premies per goal of wedstrijd hangen af van het spelverloop.</p>');
}
function clubBalance9(w,t,plan){
 const v=modWorldFinance.snapshot9(w,t),b=budgetForecast(w,t);
 const months=t.period9?.year===w.year?t.period9.balances.filter(Boolean):[];
 const wages=plan?.rows.reduce((s,r)=>s+(r.remaining?0:r.payroll),0)??0;
 const peak=Math.max(1,...months.map(a=>Math.abs(a[1])));
 return sheet('Balans en kasstroom',balanceRows9(v)+row('Beginkas',t.opening,true)+row('Kasmutatie',modWorldFinance.round9(t.cash-(t.opening??t.cash)),true)+
  '<p>Accommodaties en lopende bouw staan tegen bouwkosten op de balans. Herstel komt bij oplevering ten laste van het resultaat. Dit is geen verkoopwaarde. Bij een toekomstige transfer blijft het depot een bezitting. Kosten en opbrengsten tellen bij de overstap. Het resultaat is de verandering van het eigen vermogen zonder kapitaalstortingen of dividend. Loonkosten tellen per loonweek mee. Openstaande bedragen zijn verplichtingen van de club.</p>'+
  (months.length?sheet('Kas en vermogen per vier weken','<p>Clubkas per vier weken. De bedragen tonen de bankstand en het eigen vermogen op dezelfde dag.</p>'+months.map(([day,c,e])=>label9('Dag '+day,cash(c)+' / '+cash(e))+'<div class="biz9-bar"><i style="width:'+Math.abs(100*c/peak)+'%;background:'+(c<0?'#ec967e':'#64e1c0')+'"></i></div>').join('')):'')+
  (t.projects9?.length?sheet('Investeringen',t.projects9.slice().reverse().map(([year,day,k,level,value,,type])=>row('S'+year+' · dag '+day+' · '+modWorldFacilities.buildings[k]+' '+level+(type?' · '+modWorldFacilities.works[type]:''),-value)).join('')):''))+
 sheet('Vaste lasten en verplichtingen',row('Spelerslonen nog te betalen',-b.remaining11,true)+(b.committed14?label9('Toegezegd aan aanwinsten per week',cash(b.committed14)):'')+row('Lonen na dit seizoen¹',-Math.round(wages))+row('Onderhoud',-b.maintenance,true)+
  (b.proceeds?row('Uit depot bij overstap',b.proceeds):'')+row('Voorwaardelijke transfers',-v.optional)+row('Lening',-v.debt)+row('Aflossing en leenrente',b.financing)+row('Roodstandsrente',-b.interest)+row('Geraamde eindkas',b.closing,true)+
  (b.closing<0?'<p class="biz9-alert">Verwacht tekort van '+cash(-b.closing)+'. De raming telt toekomstige thuisduels en onbevestigde verkoopopbrengsten nog niet mee.</p>':'')+
  '<p>Jaarlijkse bondslicentie '+cash(2)+' · '+(t.licenceYear9===w.year?'betaald, volgende betaling op dag 1 van seizoen '+(w.year+1):'nog te betalen op '+(w.day>1?'de jaarafrekening':'dag 1'))+'.</p>'+
  (wages?'<p>¹ Contracten na dit seizoen, inclusief terugkerende huurlingen, koopverplichtingen en getekende transfers. Niet-gelichte opties tellen niet mee.</p>':''));
}
function policies9(w,t,s,active){
 const input=(key,label,min=0,lock=false)=>'<label>'+label+'<input type="number" inputmode="numeric" id="biz9'+key+'" value="'+s[key]+'" min="'+min+'" '+(lock?'disabled':'')+'></label>';
 const owner=modWorldFinance.human9(w,t),partner={vast:'Vast bedrag',publiek:'Bezettingsbonus',geen:'Geen partner'};
 const premium=owner?'<label>Topduels<select id="biz9premium">'+[0,15,30].map(n=>'<option value="'+n+'" '+(n===(s.premium||0)?'selected':'')+'>'+(n?'+'+n+'%':'Normaal')+'</option>').join('')+'</select></label>':'';
 const forecast=modWorldFinance.sponsor9(w,t),paid=modWorldFinance.paidSponsor11(w,t),guaranteed=modWorldFinance.guaranteedSponsor11(w,t);
 return sheet(owner?'Prijzen en sponsorcontract':'Prijsbeleid en sponsorcontract',
 (owner?'<div class="biz9-form">'+input('ticket','Los ticket · €')+input('pass','Seizoenkaart · €',0,active)+input('shirt','Shirt · €',23)+input('scarf','Sjaal · €',6)+premium+'</div>':
 label9('Los / seizoen','€ '+s.ticket+' / € '+s.pass)+label9('Topduels','+'+(s.premium||0)+'%')+label9('Shirt / sjaal','€ '+s.shirt+' / € '+s.scarf))+
 '<p>De toeslag geldt alleen voor losse kaarten bij rivaliteit, Europese en knock-outduels. </p><p>'+(t.absent9?.includes('commerce')?'De clubwinkel opent pas bij commercie op niveau 1. ':'')+'Inkoop per verkocht shirt € 23 en per sjaal € 6. Hogere prijzen kunnen de vraag verlagen.</p>'+
 row('Sponsorvoorstel',s.offer,true)+
 (owner?'<div class="biz9-form"><label>Contract<select id="biz9partner" '+(active?'disabled':'')+'>'+Object.entries(partner).map(([v,k])=>'<option value="'+v+'" '+(s.partner===v?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+input('ask','Extra vragen · %',0,active)+'</div>':label9('Contract',partner[s.partner]))+
 '<p>'+(s.offer===0?'Geen aanbod bij het huidige publieksbereik. ':s.partner==='geen'?'De club ziet af van sponsoring. ':s.ask>s.ceiling?'De sponsor wijst dit tegenbod af. ':'')+
 'Na ondertekening betaalt de sponsor het vaste deel elke loonweek. De eerste betaling omvat ook de verstreken weken. Bij de bezettingsbonus staat 54% vast. Naar rato van de werkelijke bezetting volgt bij de jaarafrekening maximaal 62% extra.</p>'+
 (active?row('Gegarandeerd dit seizoen',guaranteed,true)+row('Sponsorgeld ontvangen',paid,true)+row('Nog verwacht',modWorldFinance.round9(forecast-paid),true):row('Raming bij akkoord',forecast,true))+
 (owner?'<p>'+(active?'Contract en seizoenkaarten liggen vast. Prijzen gelden voor volgende thuisduels.':'Verkoop en contract sluiten op dag 18. Bij een afgewezen tegenbod vervalt de deal.')+'</p><button class="primary" data-act="business9">Beleid opslaan</button>':'<p>Het bestuur bepaalt de prijzen en contracten.</p>'));
}
function applyBusiness9(w,k){
 const t=w.teams[w.owner21?.active],val=id=>document.getElementById('biz9'+id)?.value;
 const number=id=>val(id)?.trim()?Number(val(id)):NaN;
 if(k==='fund9')return modWorldFinance.borrow9(w,t,number('loan'));
 return modWorldFinance.prices9(w,t,{premium:number('premium'),partner:val('partner'),ask:number('ask'),pass:number('pass'),scarf:number('scarf'),shirt:number('shirt'),ticket:number('ticket')});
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
 return debtCard10(w,t,true)+'<section class="biz9"><div class="biz9-head"><div class="biz9-ring" style="--pct:'+pct+'%"><strong>'+(s.seats?pct+'%':'—')+'</strong></div><div><small>STADIONBEZETTING · S'+w.year+'</small><h3>'+count9(s.capacity)+' plaatsen</h3><span>'+count9(modWorldFinance.fans9(t))+' supporters</span></div></div>'+
 '<div class="biz9-stats">'+spot('Seizoenkaarten',count9(holders))+spot('Vrij per duel',count9(s.capacity-holders))+spot('Gem. bezoek',s.count?count9(s.total/s.count):'—')+'</div>'+
 policies9(w,t,s,active)+sheet('Verkoop en bezoekers',label9('Thuisduels in abonnement',s.n)+
 (active?row('Seizoenkaarten ontvangen',s.money,true)+row('Nog niet verdiend',s.deferred)+row('Terugbetaald',-s.refund):
 label9('Verwachte abonnementen',count9(s.members))+row('Verwachte opbrengst',s.money,true))+
 row('Losse verkoop',s.loose,true)+row('Shirts en sjaals',s.shop,true)+row('Horeca en hospitality',s.hospitality)+label9('Stuks verkocht',count9(s.shirts)+' / '+count9(s.scarves))+row('Inkoop',-s.cost)+row('Organisatie',-s.organisation,true)+
 '<p>Seizoenkaarten gelden voor de reguliere thuiscompetitie. Gereserveerde stoelen blijven vrij bij afwezigheid. Voor afgelaste duels wordt het ongebruikte deel bij de jaarafrekening terugbetaald.</p>'+
 games.slice().reverse().map(f=>{const x=f.sales9;return sheet('Dag '+f.day+' · '+(w.teams[f.a]?.name||f.a)+' · '+count9(f.attendance),label9('Opkomst abonnementen',count9(x.served)+' / '+count9(x.holders))+label9('Los verkocht',count9(x.single)+' × € '+x.price)+row('Losse verkoop',x.net,true)+row('Verdiend uit abonnementen',x.released)+row('Winkelmarge',x.revenue-x.cost)+row('Organisatie',-x.organisation))}).join(''))+
 history+commitment42(w,t,null,{},plan)+clubBalance9(w,t,plan)+'</section>';
}
function movements(b,emit=row){
 return (!b.year?emit('Vaste inkomsten ontvangen',b.fixed11)+emit('Spelersloon betaald',-b.playerPaid11):'')+emit('Noodverkoop accommodatie',b.liquidation)+emit('Dagelijkse clubzaken',b.clubEvents)+emit('Verkoop en verhuur',b.sales)+emit('Aankoop en huur',-b.signings)+emit('Contractkosten',-b.fees)+emit('Gereserveerd in depot',b.depot14)+
  emit('Opleiding, training en bouw',-b.projects)+emit('Nieuwe trainer',-b.coach)+emit('Losse verkoop en seizoenkaarten',b.gate)+emit('Winkelomzet',b.merch9)+emit('Horeca en hospitality',b.catering37)+emit('Incidenteel herstel',b.repairs37)+emit('Inkoop',b.goods9)+emit('Wedstrijdorganisatie',b.event9)+emit('Oprichting',b.registration9)+emit('Startaccommodatie',b.stadium9)+emit('Bondslicentie',b.licence9)+emit('Afwikkeling schulden',b.writeoff22)+
  emit('Bekerpremies',b.cup)+emit('Europese premies',b.europe)+emit('Overig prijzengeld',b.prizes-(b.europe||0)-(b.cup||0))+
  emit('Sponsoring',b.sponsor20)+emit('Personeel',b.staff20)+emit('Hoofdtrainer en afkoopsommen',b.coach21)+emit('Spelersbonussen',b.bonus)+emit('Termijncorrecties',b.term20)+emit('Leningen en aflossingen',b.principal20)+emit('Leenrente',b.finance20)+emit('Overname',b.takeover20)+emit('Inleg van eigenaren',b.ownerCapital21)+emit('Dividend',b.dividend21)+emit('Investeerder',b.investor)+emit('Schuldafwikkeling en doorstart',b.rescue);
}
function report(b){
 return (b.opening!=null?row('Beginkas',b.opening,true):'')+movements(b)+row('Vaste inkomsten',b.income,true)+row('Eindstand',b.merit)+row('Divisiewissel',b.transition)+
  row('Spelersloon betaald',-b.payroll,true)+row('Exploitatie',-b.operating)+row('Onderhoud',-b.maintenance)+row('Roodstandsrente',-b.interest)+row('Licentieboete',-b.fine)+row('Overig',b.other)+
  (b.net!=null?row('Kasmutatie',b.net,true):'')+(b.closing!=null?row('Eindkas',b.closing,true):'')+(b.balance9?sheet('Balans en resultaat',balanceRows9(b.balance9)):'');
}
function accounts(w,t){
 const b=budgetForecast(w,t);
 if(!b)return '';
 const live={...t.flows,prizes:t.prize||0,gate:t.gateIncome||0};
 live.europe=(live.entry||0)+(live.result||0)+(live.title||0);
 const old=w.history.filter(h=>h.club===t.id&&h.finance&&h.year!==t.ledger?.year);
 if(t.ledger?.year===w.year)return riskPanel(w,t)+debtCard10(w,t)+sheet('Afgesloten boekjaar · S'+w.year,report(t.ledger))+europe(t.ledger)+old.map(h=>sheet('Seizoen '+h.year,report(h.finance))).join('');
 return riskPanel(w,t)+debtCard10(w,t)+commitment42(w,t)+
  sheet('Begroting bij huidige selectie',row('Clubkas nu',t.cash,true)+row('Vaste inkomsten te ontvangen',b.income-(b.fixed11||0),true)+row('Eindstand',b.merit)+row('Spelerslonen nog te betalen',-b.remaining11,true)+row('Bondslicentie',-b.licence)+row('Exploitatie',-b.operations+(b.planned37||0))+row('Na oplevering',-b.planned37)+row('Onderhoud',-b.maintenance)+row('Roodstandsrente',-b.interest)+row('Restant sponsoring min personeel',b.commercial)+row('Aflossing en leenrente',b.financing)+row('Termijnen',b.instalments)+(b.proceeds?row('Uit depot bij overstap',b.proceeds):'')+row('Verwachte eindkas',b.closing,true)+
   '<p>Inclusief loonverdeling bij huur. De exploitatie hangt af van competitieniveau, capaciteit en selectieomvang. De eindstand telt mee zodra de ranglijst vaststaat. Nieuwe premies, transfers en een eventuele divisiewissel kunnen de raming veranderen.</p>')+
  sheet('Ontvangsten en uitgaven · S'+w.year,(t.opening!=null?row('Beginkas',t.opening,true):'')+movements(live)+row('Clubkas nu',t.cash,true))+
  europe(live)+(t.ledger&&!t.ledger.preEntry11?sheet('Afgelopen boekjaar',report(t.ledger)):'')+
  (old.length?sheet('Eerdere boekjaren bij deze club',old.map(h=>sheet('Seizoen '+h.year+' · '+cash(h.finance.closing),report(h.finance))).join('')):'');
}
function financesOf(w,team){
 const money=h=>h.clubs?.[team.id]?.money??h.unrankedMoney22?.[team.id];
 const years=w.history.filter(money);
 return '<div class="metrics">'+metric('Clubkas',cash(team.cash))+metric('Spelreputatie',Math.round(team.prestige))+'</div>'+accounts(w,team)+
  (years.length?'<h3>Club door de jaren</h3>'+years.map(h=>{
   const [balance,wages,eu,income,fees,rescue,investment]=money(h);
   const note=h.clubs?.[team.id]?.money?'':' · geen inschrijving';
   return sheet('Seizoen '+h.year+note+' · '+cash(balance),row('Lonen',-wages,true)+row('Europees voetbal',eu,true)+row('Verkoop en verhuur',income)+row('Aankoop en huur',-fees)+row('Sanering',rescue)+row('Investeerder',investment));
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
  '<p>'+red.length+' van '+teams.length+' clubs staan in het rood. Hun gezamenlijke tekort is '+cash(-sum(red)||0)+'.</p>'+
  (history?'<p>'+history+' Sportieve degradatie telt hier niet mee.</p>':'')+
  '<p>Kies een land en daarna een club voor de begroting en de licentiestatus.</p>'+league);
}

return {commitment42,licenceHistory11,debtCard10,previewLoan10,business9,applyBusiness9,accounts,financesOf,worldAccounts,row,movements,report};
})();
