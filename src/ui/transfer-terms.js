// ui/transfer-terms.js
const modUiTransferTerms=(()=>{
const {budgetForecast}=modWorldFinance;
const {options,esc,readEuros49}=modUiShared;
const {contractQuote}=modWorldDeals;
const {cash}=modUiShared;
const {availablePlaces,loanTerms}=modWorldLoans;
const {wage}=modCorePlayers;
const {roles17,target17,states17,rate17}=modWorldDeals;
const {scouting20,guess20,survey21}=modWorldMarket;
// include transfer-terms/speeltijd.js
function returnDate42(w,p){
 return p.loan?.end42!=null?modWorldCareer.dateLabel(w,p.loan.end42):'';
}
function shortLoan42(w,p,lend=false){
 const date=returnDate42(w,p)||modWorldCareer.dateLabel(w,modWorldLoans.halfLoanEnd42(w));
 return '<div class="preNote42 pendingDeal14"><b>Korte huur · terug op '+date+'</b>'+
  '<small>Laatste contractjaar. Geen koopoptie of koopverplichting. '+
  (lend?'Na terugkeer kun je verlengen. Zonder verlengoptie kunnen andere clubs dan een voorcontract aanbieden.':
   'Heeft de verhuurder geen verlengoptie? Dan kun je na terugkeer net als andere clubs een voorcontract aanbieden. De speler kiest zelf.')+'</small></div>';
}
function loanChoice42(w,p,lend,optional=true,preferOption=false){
 const id=lend?'saleoption':'buyoption';
 if(p.contract===1)return shortLoan42(w,p,lend)+'<input type="hidden" id="'+id+'" value="no">';
 const items=[['no',lend?'Terug naar je club':'Zonder koopoptie']];
 if(optional)items.push(['yes',lend?'Huurclub mag kopen':'Met koopoptie'],['must',lend?'Huurclub moet kopen':'Met koopverplichting']);
 return '<label>'+(lend?'Koopafspraak':'Huurafspraak')+'<select id="'+id+'">'+options(items,optional&&preferOption?'yes':'no')+'</select></label>';
}
function grade20(w,p,k){
 const [a,b,estimate]=guess20(w,p,k);
 if(k==='potential'&&!w.unemployed20&&w.teams[w.club]?.roster.includes(p))return estimate;
 return a===b?a:a+'–'+b
}
function knowledgeBasis49(t,n){
 const {network,staff,total}=modWorldMarket.scoutingBase49(t);
 const extra=n==null?0:Math.round(n)-Math.round(total);
 return 'Je staf begint bij elke onbekende speler met '+Math.round(total)+'% kennis ('+Math.round(network)+' punten uit het netwerk en '+staff+' van de staf). '+
  (extra>0?'Rapporten en volgen voegen hier '+extra+' '+(extra===1?'punt':'punten')+' toe. ':'Volgen en scouten geven meer informatie. ')+
  'Buiten je selectie is het maximum 97%.';
}
function advice21(w,p,n,focus){
 const t=w.teams[w.club],need=modWorldRecruitment.recruitmentNeed(t);
 const report=modWorldRecruitment.report9(w,t,p),impact=modWorldRecruitment.impact42(w,t,report);
 const {latest,gain,full}=survey21(w,p);
 const measurements=(p.life20?.detail21||[]).filter(row=>row[0]===w.year),sum=i=>measurements.reduce((v,row)=>v+row[i],0);
 const games=sum(3),minutes=modCoreMatchStats.addMinutes21(0,sum(5)/10);
 const graded=games-measurements.reduce((v,row)=>v+(row[24]||0),0);
 const form=graded>0?
  (graded===1?'Dit seizoen kreeg hij voor 1 beoordeeld duel een ':'Dit seizoen haalde hij in '+modUiShared.quantity(graded,'beoordeeld duel','beoordeelde duels')+' gemiddeld een ')+
  (sum(19)/graded/10).toFixed(1).replace('.',',')+'. Totale speeltijd dit seizoen · '+modUiShared.minuteLabel49(minutes,270)+'. '+
  (minutes<270?'Te weinig minuten voor een oordeel over zijn vorm.':''):
  'Dit seizoen zijn er nog geen beoordelingen. Of hij dit niveau vasthoudt, weet ik nog niet.';
 const health=w.nationalCamp?.members?.[p.id]?'Hij is op interlandreis.':p.injuredUntil>w.day?'Nog geen medische vrijgave.':'';
 const source=!latest?talent29.prior(w,t,p)?'Ouder onderzoek. De details zijn niet bewaard.':'Eerste indruk, nog geen opdracht afgerond.':!gain?'Ons oude rapport is verlopen.':latest.year<w.year?'Ons laatste rapport uit seizoen '+latest.year+' is verouderd.':full?'Dit seizoen persoonlijk gevolgd.':latest.rival49?'Bekeken tijdens een clubbezoek.':'Gevonden via een brede zoekopdracht.';
 const orders=talent29.orders42(w);
 const next=orders.some(o=>o.target20===p.id)?'Ik volg hem nu.':orders.length>=talent29.capacity42(t)?'Alle scouts zijn al op pad.':full||n>=97||w.finished||w.day>=end16(w)?'':'Gericht volgen geeft een preciezere schatting.';
 const question=(label,answer)=>'<details><summary>'+label+'</summary><small>'+esc(answer)+'</small></details>';
 const attr=focus||latest?.attr21||need.attr,[lo,hi]=guess20(w,p,attr,n);
 const trait={power:'schotkracht',aim:'precisie',mass:'massa',stamina:'conditie'}[attr];
 const call=impact.vacancy?'Hij kan een open basisplaats invullen.':
  impact.displaced?'Hij kan de basis halen. '+impact.displaced.name+' zou dan naar de bank gaan.':
  impact.successor>0||impact.nextVacancy?'Vooral een kandidaat voor een plek die na dit seizoen vrijkomt.':
  impact.rank<7&&impact.bench>0?'Ik zie een rol als invaller of in de rotatie.':'Hij krijgt stevige concurrentie voor zijn plek.';
 const club=Object.values(w.teams).find(c=>c.roster.includes(p))||modWorldAbroad.schools42(w).find(c=>c.roster.includes(p));
 const estimated=talent29.inspect(w,t,club,p);
 const rental=p.loan?.end42!=null?'Hij is verhuurd tot '+returnDate42(w,p)+'. Bekijk dan of hij een voorcontract wil bespreken.':'Hij is verhuurd. Bekijk zijn situatie na het seizoen opnieuw.';
 const feasible=modWorldMarket.agreement14(w,p)?'Zijn overstap ligt al vast.':p.loan?rental:estimated?.interest==='Laag'?'Ik schat zijn interesse laag in.':(estimated?.interest==='Hoog'?'Hij lijkt open te staan voor een overstap.':'Er lijkt ruimte voor een gesprek.')+(club&&modCorePlayers.value(report)>t.cash?' Zijn geschatte waarde ligt boven onze kas.':!club?' Ook zonder transfersom moet je rekening houden met tekengeld.':' Een akkoord met zijn club is nog onzeker.');
 const evidence=call+' Geschatte '+trait+' '+lo+'–'+hi+'.';
 return '<div class="advice21">'+question('Past hij in onze basis?',evidence+' '+health)+question('Hoe zeker ben je?',source+' '+knowledgeBasis49(t,n)+' '+next)+question('Hoe speelt hij?',form)+question('Is hij haalbaar?',feasible)+'</div>'
}
function ticketNote(w,t,source,purpose){
 const year=modWorldDeals.offerSeason49(w,t,source,purpose);
 const next=year!==w.year,entries=next?w.nextEntries41:w.entries;
 const title='Champions League · S'+year+' · ';
 if(!entries)return title+(next?'tickets nog niet verdeeld.':'geen deelnemerslijst.');
 if(!entries[0]?.includes(t.id))return title+'geen Champions League-ticket.';
 if(!next&&(w.registered42===year||w.day>17))return title+'toegelaten na de inschrijvingscontrole.';
 return title+'ticket onder voorbehoud van inschrijving op '+fullDay49(w,year,17)+'.';
}
function knowledge20(w,p,focus){
 const n=scouting20(w,p),own=w.teams[w.club].roster.includes(p),m=p.mood17;
 if(!w.globe20||!p.id)return '';
 const t=w.teams[w.club],source=own?t:w.teams[p.mood17?.club];
 const europe=modWorldDeals.europe41(w,t,p,source,!!source&&!own&&modWorldMarket.deferred14(w,source.id));
 const level=modWorldDeals.league41(w,t,p,source);
 const wishes=[level,europe].map(x=>x.reason||((own||n>=48)?x.label:'')).filter(Boolean);
 const personality=n>=48?modWorldDeals.character20(p,w.day):'Persoonlijkheid nog onbekend';
 const forecast=modWorldRecruitment.minutes42(w,t,own?p:modWorldRecruitment.report9(w,t,p),own?m?.role:undefined);
 const role=modWorldDeals.roles17[forecast.role];
 const minutes=forecast.games?'Minutenraming '+modUiShared.minuteShare49(forecast.share)+' · '+modUiShared.minuteEstimate49(forecast.minutes)+' min in '+modUiShared.quantity(forecast.games,'duel'):'Geen verwachte speelminuten in het programma';
 return '<div class="report20"><strong>'+(own?'Spelersdossier':'Scoutingsrapport · '+Math.round(n)+'% informatie')+'</strong><small>'+personality+'</small>'+
 (w.unemployed20?'':wishes.map(label=>'<small>'+esc(label)+'</small>').join(''))+
 (own?'':'<small>Verwachte rol · '+role+'<br>Geschatte rating '+grade20(w,p,'rating')+' · potentieel '+grade20(w,p,'potential')+'</small>')+
 (w.unemployed20?'':'<small>'+minutes+'</small>')+
 (own||w.unemployed20?'':advice21(w,p,n,focus))+(own&&m?.request?'<small>Verzoek · '+m.request+'</small>':'')+
 (own&&m?.raise?'<small>Wil bij verlenging een grotere rol.</small>':'')+
 (own&&m?.promise20?'<small>'+esc(modWorldDeals.relations21.label[m.promise20.kind]||'Speeltijd')+(m.promise20.left?' · nog '+modUiShared.quantity(m.promise20.left,'duel'):'')+'</small>':'')+
 '<div class="actions">'+(own?'':modUiShared.btn('story20:'+p.id,'Loopbaan','tiny'))+
 (!own&&!w.finished&&!w.unemployed20&&w.day<end16(w)&&!talent29.orders42(w).some(o=>o.target20===p.id)&&!survey21(w,p).full?modUiShared.btn('observe20:'+p.id,survey21(w,p).latest?'Opnieuw bekijken':'Laat scouten','tiny'):'')+
 (w.teams[w.club].roster.some(x=>x.id===p.id)&&!w.unemployed20&&modWorldDeals.world42(w)===w?modUiShared.btn('talk20:'+esc(p.id),'Gesprek','primary'):'')+'</div></div>'
}

function flags20(){
 const sheet=document.querySelector('#sheet');
 const f=Object.fromEntries([...sheet.querySelectorAll('[data-clause20]')].map(e=>[e.dataset.clause20,e.checked]));
 if(!f.step42)delete f.step42;
 const pact=sheet.querySelector('#pact49')?.value;
 if(pact)f.pact49=pact;
 const signing=sheet.querySelector('#sign28');
 if(signing?.value||signing?.validity.badInput)f.sign28=signing.validity.valid?readEuros49(signing)/1000:NaN;
 for(const field of sheet.querySelectorAll('[data-price42]')){
  const key=field.dataset.price42;
  if(f[key]&&(field.value!==''||field.validity.badInput)){
   f[key==='extra'?'extra':field.id]=field.validity.valid&&readEuros49(field)>0?readEuros49(field)/1000:NaN;
  }
 }
 for(const field of sheet.querySelectorAll('[data-bonus34]')){
  const key=field.dataset.bonus34;
  if(f[key]&&(field.value!==''||field.validity.badInput))f[key]=field.validity.valid&&readEuros49(field)>0?readEuros49(field)/1000:NaN;
 }
 return f;
}
const stepRule42='De koper speelt in een hogere divisie in hetzelfde land of komt uit in de Champions League terwijl de huidige club ontbreekt. Een club met meer prestige komt ook in aanmerking als ze een sterker team heeft of in een sterkere competitie speelt.';
const stepLabel42='Meewerken aan een stap hoger';
const stepDetail42='<details><summary>Wat telt als stap hoger?</summary><p>'+stepRule42+'</p></details>';
function stepOffer42(p){
 const old=p.terms20?.step42===true;
 return '<div class="clauses20" id="stepOffer42">'+
  '<label><input type="checkbox" data-clause20="step42" aria-controls="stepDetails42"'+(old?' checked':'')+'><span><b>'+stepLabel42+'</b><small>Je belooft mee te werken bij een serieus, passend bod. De speler kan weigeren.</small></span></label>'+
  '<div id="stepDetails42"'+(old?'':' hidden')+'><small>Je kunt een bod afwijzen. Breek je daarmee je woord, dan schaadt dat het vertrouwen van de speler. Een eventuele afkoopsom staat hier los van.</small>'+stepDetail42+'</div></div>';
}
function bidClause42(w,seller,buyer,p){
 if(!seller||!buyer||p.loan||modWorldMarket.agreement14(w,p))return '';
 const price=modWorldPrices.clause28(p,w,seller,buyer);
 const release=Number.isFinite(price)?'<p class="muted">Geldige vertrekclausule · '+cash(price)+' ineens. De speler moet zelf instemmen.</p>':'';
 if(p.terms20?.step42!==true)return release;
 const note=modWorldPrices.stepUp42(w,seller,buyer)?
  'Jouw club geldt als stap hoger. De verkoper heeft medewerking beloofd bij een serieus, passend bod. Dat geeft geen automatisch akkoord. De speler beslist zelf.':
  'De afspraak over een stap hoger geldt niet voor deze overstap. Je kunt een gewoon bod doen.';
 return '<div class="clauses20" id="stepBid42"><p><b>'+stepLabel42+'</b><small>'+note+'</small></p></div>'+release;
}
function clauses20(w,t,p,owner){
 const transfer=owner!==t.id&&owner!=='free',immediate=transfer&&modWorldMarket.windowOpen(w,owner),promote=t.division>0;
 const suggestion=key=>'<span data-premium49="'+key+'"></span>';
 const rows=[
  ['goal28','Doelpuntenpremie',suggestion('goal28')+' per doelpunt in clubduels'],
  ['title28','Divisietitel',suggestion('title28')],['europe28','Europese kwalificatie',suggestion('europe28')],
  ['appearance','Vanaf 20 minuten',suggestion('appearance')+' per duel'],promote&&['promotion','Promotiepremie',suggestion('promotion')],
  ['adjust','Salaris bij klassewissel','+12% omhoog, −12% omlaag'],
  ['release','Bij degradatie','Afkoop na degradatie bij een doorlopend contract','dropPrice42'],
  ['extend','Cluboptie','Eén extra seizoen'],['buyout','Afkoopsom','Voor alle clubs','releasePrice28'],
  immediate&&['split','In termijnen','50% nu, rest volgend seizoen'],
  transfer&&promote&&['extra','Bij promotie aan verkoper','Alleen verschuldigd bij promotie','sellerBonus42'],
  immediate&&['dependent','Eerst verkopen','Wacht bij kastekort tot het bod vervalt']
 ];
 function row([key,title,note,id]){
  const attr=id?'id="'+id+'" data-price42="'+key+'"':Object.hasOwn(modWorldPlayerDialogue.extras,key)?'data-bonus34="'+key+'"':'';
  return '<label><input type="checkbox" data-clause20="'+key+'"><span>'+title+'<small>'+note+'</small></span></label>'+
   (attr?'<label class="price28" hidden>'+title+' (€)<input '+attr+' type="text" data-euros="'+(id?1000:1)+'" data-min="'+(id?1000:1)+'" inputmode="numeric" placeholder="Voorstel"></label>':'');
 }
 return (owner===t.id&&!p.loan&&!w.custom?stepOffer42(p):'')+
  '<details class="clauses20 terms28"><summary>Bonussen en clausules</summary>'+
  '<small>Vink een premie aan voor het voorstel bij deze rol en looptijd. Vul een eigen spelerspremie in hele euro’s in of laat de premie uit.</small>'+
  rows.filter(Boolean).map(row).join('')+
  '<small>Premies per duel en doelpunt gelden ook tijdens verhuur en komen voor rekening van de werkgever.</small></details>';

}
function signed20(p){
 const x=p.terms20;if(!x||p.loan)return '';
 const parts=[x.goal28&&cash(x.goal28)+' per doelpunt',x.title28&&cash(x.title28)+' bij divisietitel',x.europe28&&cash(x.europe28)+' bij Europees ticket',x.appearance&&cash(x.appearance)+' vanaf 20 min',x.promotion&&cash(x.promotion)+' bij promotie',x.release&&'Degradatieclausule '+(p.exit20?cash(p.exit20)+' actief':x.dropPrice42?cash(x.dropPrice42):'75% van de marktwaarde bij degradatie'),x.adjust&&'Loon ±12% bij klassewissel',x.buyout&&'Afkoop '+cash(x.buyout),x.extend&&'Cluboptie +1 jaar'].filter(Boolean);
 const promise=x.stepBroken42===true?
  'De club heeft deze afspraak al eens geschonden. De speler rekent nog steeds op medewerking bij een serieus, passend bod.':
  'De club heeft medewerking beloofd bij een serieus, passend bod. Een gebroken belofte schaadt het vertrouwen.';
 const record=p.role42;
 const source=record?.club===p.mood17?.club&&record?.by?
  '<small>'+esc('Namens de club · '+record.by+' · S'+record.year+' · '+modUiShared.quantity(record.years,'seizoen','seizoenen')+
   (record.stepCause49?' · '+record.stepCause49:''))+'</small>':'';
 const step=x.step42===true?'<div class="clauses20" id="signedStep42"><p><b>'+stepLabel42+'</b><small>'+promise+' De speler kan zelf weigeren. De afspraak bindt de club voor de duur van dit contract, ook na een trainerswissel.</small>'+source+'</p>'+stepDetail42+'</div>':'';
 return step+(parts.length?'<p class="muted">'+parts.join(' · ')+'</p>':'')
}

// An unanswered bid remains a scenario. Show only this club's own
// written terms. A pending counter, loan or linked sale needs a new offer.
function groupOffers44(w,t){
 if(w.finished||w.custom||w.registered42===w.year||w.day>=modWorldCompetitions.cupDays[0])return '';
 const list=t.id===w.club&&!w.unemployed20?w.offers:t.id===w.owner21?.active?t.offers22:null;
 const offers=[];
 for(const o of list||[]){
  if(o.state!=='open'||o.expires<w.day||o.flags?.dependent)continue;
  const seller=w.teams[o.owner],p=modWorldMarket.registeredPlayer(w,o.owner,o.id);
  if(!p)continue;
  offers.push({seller,p,fee:o.bid,deal:{willing:true,options20:modWorldDeals.options20(w,t,p,modWorldPlayerDialogue.pending49(p,o.flags)),weekly:o.week17,fee:o.signing||0,years:o.years??3},
    due:modWorldMarket.offerDate49(o)});
 }
 if(!offers.length||modWorldRecruitment.entryGap44(w,t)===0)return '';
 const q=modWorldRecruitment.package44(w,t,offers);
 const date=day=>Number.isInteger(day)?modWorldCareer.dateLabel(w,day):'Datum onbekend';
 const sum=modUiShared.cashSum49;
 const line=(label,n)=>'<div><dt>'+esc(label)+'</dt><dd>'+sum(n)+'</dd></div>';
 const names=offers.slice().sort((a,b)=>a.due-b.due).map(x=>'<li><span>'+esc(x.p.name)+'</span><b>'+date(x.due)+'</b></li>').join('');
 const notice=q.reason||q.warning;
 const headline=offers.length===1?'Bij akkoord':'Als iedereen tekent';
 const detail=q.ids?'<div class="offerTotals49"><div><span>Bij ondertekening</span>'+sum(q.fee)+'</div>'+
   '<div><span>Extra weekloon</span>'+sum(q.weekly)+'</div></div>'+
   '<h5>Betaaldag · '+date(q.day)+'</h5><dl>'+line('Extra loon op die dag',q.firstPay)+
   line('Ruimte na betaling',q.room)+'</dl>':'';
 const schedule=q.ids?'<h5>Bij ondertekening</h5><dl>'+q.payments.map(x=>line(date(x.day),x.fee)).join('')+
   (q.instalment?line('Termijn volgend seizoen',q.instalment):'')+
   (q.promotion?line('Extra bij promotie',q.promotion):'')+'</dl><p>De bedragen op de tekendagen zijn inclusief tekengeld.</p>'+
   '<h5>Verwacht saldo aan het einde van het seizoen</h5><dl>'+line('Volgens het jaarplan',q.cash)+
   line('Zonder deelname en bij tegenvallers',q.withoutEntry)+'</dl>':'';
 return '<details class="entryCash43 offerGroup49"><summary>'+modUiShared.quantity(offers.length,'open bod','open biedingen')+'</summary>'+
  '<div class="groupCard49"><h4>'+headline+'</h4>'+
  (notice?'<p class="entryWarning43">'+esc(notice)+'</p>':'')+detail+
  '<h5>Verwachte reactie</h5><ul>'+names+'</ul>'+
  '<p>Een open bod beperkt wat je nog kunt bieden. Je betaalt pas bij akkoord.</p>'+
  '<details><summary>'+(q.ids?'Betalingen en eindsaldo':'Welke biedingen tellen mee?')+'</summary>'+schedule+
  '<p>Deze berekening gaat over vrije spelers en spelers van clubs in de speelbare competities. Huur, tegenbiedingen en aankopen die van een verkoop afhangen, tellen niet mee.</p></details></div></details>';
}
// Fixed for the open bid sheet. No proposed wage, fee or projected receipt
// belongs in the club's existing short-term obligations.
function shortTerm42(w,t){
 if(w.custom)return '';
 const q=modWorldFinance.shortTerm42(w,t);
 if(q.day==null&&!q.total)return '';
 const day=q.day==null?'':modWorldCareer.dateLabel(w,q.day);
 const row=(name,n)=>'<div class="bidLine42"><span>'+name+'</span><b>'+cash(n)+'</b></div>';
 const share=q.weeks.toLocaleString('nl-NL',{style:'percent',maximumFractionDigits:1});
 return '<details class="cover42"><summary>Bestaande lasten · '+cash(q.total)+
  '<small>'+(day?'Volgende betaaldag '+day+' · ':'')+'Exclusief dit bod</small></summary>'+
  '<div class="border42"><div class="breakdown42"><div>'+
  (day?'<small>Nog te boeken loon t/m '+day+'</small>'+row('Spelers',q.players)+row('Trainer',q.coach):'')+
  row('Loonachterstand',q.arrears)+row('Licentie',q.licence)+
  (day&&q.weeks>0?'<small>Gaat een nieuw contract vandaag in, dan komt op '+day+' nog '+share+' van het nieuwe weekloon erbij.</small>':'')+
  '<small>Tel deze lasten niet dubbel in je begroting. Dit is geen kasprognose. Transfertermijnen, rente, commerciële kosten en inkomsten vallen buiten dit totaal.</small></div></div></div></details>';
}

// A published price is different from the scout's estimate or a private
// reservation price. Only the public figure belongs in the bid header.
function offerStart(w,p,owner,authority=''){
 const club=w.teams[owner],renew=owner===w.club;
 const price=club&&!renew?modWorldPrices.openingAsk49(w,w.teams[w.club],club,p):null;
 const source=renew?modWorldDeals.roles17[p.mood17?.role]||'Vrij':club?club.name:'Transfervrij · '+p.age+' jaar';
 const detail=renew?source+' · '+cash(wage(p))+' per week':
  !club?'Geen transfersom':price!=null?'Vraagprijs club':'Geen vraagprijs opgegeven';
 const jump=(id,text)=>'<button type="button" id="'+id+'">'+text+'</button>';
 return '<section class="offerDesk"><div class="offerPerson">'+(club?modUiShared.crest(club):'')+
  '<div>'+(renew&&authority?authority:'<b>'+esc(source)+'</b>')+'<small>'+esc(detail)+(price!=null?' <strong class="directAsk49">'+cash(price)+'</strong>':'')+'</small></div>'+
  (renew?'<span class="renewRating49 '+modUiShared.rating346(modCorePlayers.overall(p))+'"><small>Rating</small><b>'+modCorePlayers.overall(p)+'</b></span>':'')+'</div>'+
  '<div id="agentQuote"></div><div class="offerChoices">'+
  (renew?'':jump('skip17',club?'Naar bod':'Naar contract'))+
  jump('focusPay','Loon')+jump('talkJump','Bespreken')+'</div></section>';
}
function resaleLine49(percent){
 return percent?'<div><span>Bij doorverkoop</span><b>'+percent+'% van de winst</b></div>':'';
}
function contractFigures(sheet,club,offer,weekly,price,split,renew){
 const bill=sheet.querySelector('#fixedTerms');
 const amount=sheet.querySelector('#amount');
 if(!offer||!weekly||weekly>100000||weekly<0||!Number.isSafeInteger(price)||price<0||
   amount&&amount.type!=='hidden'&&(!amount.validity.valid||!amount.value)){
  bill.innerHTML='<small>Vul eerst geldige bedragen in om de kosten te zien.</small>';return;
 }
 const next=split?Math.floor(price/2):0;
 const payment=price-next+offer.fee,remaining=club.cash-payment;
 const row=(text,n,style='')=>'<div class="'+style+'"><span>'+text+'</span><b>'+cash(n)+'</b></div>';
 bill.innerHTML='<b>Bij akkoord</b>'+row('Clubkas',club.cash)+
  (next?row('Hele transfersom',price):'')+
  (!renew&&amount?.type!=='hidden'?row('Transfersom nu',price-next):'')+
  row('Tekengeld',offer.fee)+row('Direct te betalen',payment,'payTotal')+
  row('Kas na betaling',remaining,remaining<0?'belowZero':'')+
  (next?row('Later te betalen',next):'')+resaleLine49(Number(sheet.querySelector('#resale')?.value))+
  row('Loon per volledig seizoen',weekly*52)+
  '<small>Exclusief premies en andere lopende kosten.</small>';
}
function terms17(w,p,owner,sections=false){
 const t=w.teams[w.club],role=t.id===owner&&p.mood17?p.mood17.role:modWorldRecruitment.minutes42(w,t,modWorldRecruitment.report9(w,t,p),undefined,t.id!==owner&&modWorldMarket.deferred14(w,owner)?'next':undefined).role;
 const opts=roles17.map((name,i)=>[String(i),name+' · '+Math.round(100*target17[i])+'%']).filter(([i])=>+i>1||p.age<=22||+i===role);
 const steps=[0,5,10,15].map(n=>'<button type="button" '+(!n?'id="ask17" ':'')+'data-pay-less="'+n+'">'+(n?'−'+n+'%':'Eis')+'</button>').join('');
 const contract='<div class="terms17"><label class="pledge8">Rol en speeltijd<span class="pick8"><span aria-hidden="true"><b id="chosen8"></b><small id="share8"></small></span><select id="role17">'+options(opts,String(role))+'</select></span></label>'+
  '<details id="roleRoom17" class="rolePlan49"></details>'+modUiPlayerDialogue.promise49(w,t,p)+
  '<small id="agent17" aria-live="polite"></small>'+
  '<label>Geboden weekloon (€)<input type="text" required data-euros="1" data-min="1" inputmode="numeric" id="weekly17"></label>'+
  '<div class="paySteps" role="group" aria-label="Weekloon invullen vanaf de looneis">'+steps+'</div>'+
  '<label>Tekengeld (€)<input id="sign28" type="text" data-euros="1000" inputmode="numeric" placeholder="Voorstel zaakwaarnemer"></label>'+
  '<small>Per € 1.000. Laat leeg voor het voorstel van de speler.</small>'+
  '<details class="wageScale"><summary>Loon per maand en seizoen</summary><div id="salaryRange11" aria-live="polite"></div></details></div>'+
  clauses20(w,t,p,owner)+'<small id="clauseRisk45" class="warning17" aria-live="polite" hidden></small>';
 const figures='<div class="fixedTerms" id="fixedTerms"></div>',budget='<div id="contractPlan42"></div>';
 const talk=modUiPlayerDialogue.panel(),existing=owner===t.id?'':shortTerm42(w,t);
 return sections?{contract,figures,budget,talk,existing}:contract+figures+budget+talk+existing;
}
function termChoice49(w,p){
 const periods=modWorldDeals.renewalYears49(p).filter(y=>y>p.contract);
 return '<div class="termChoice49"><div class="termHead49"><b id="termLabel49">Verlengen met</b><span>Nu t/m '+contract16(w,p.contract)+'</span></div>'+
  '<div class="pills15" role="group" aria-labelledby="termLabel49">'+periods.map(y=>
   '<button type="button" data-term="'+y+'" aria-label="'+(y-p.contract)+' jaar erbij, tot en met '+contract16(w,y)+'">'+(y-p.contract)+' jaar</button>').join('')+
  '</div><input type="hidden" id="renewlength" value="'+periods[0]+'">'+
  '<div id="endDate49" role="status"></div></div>';
}
function showTerm49(sheet,w,p,y){
 const hint=sheet.querySelector('#endDate49');
 if(!hint)return;
 for(const el of sheet.querySelectorAll('[data-term]')){
  const chosen=+el.dataset.term===y;
  el.classList.toggle('sel',chosen);
  el.setAttribute('aria-pressed',String(chosen));
 }
 hint.innerHTML='<span>Nieuwe einddatum</span><b>'+contract16(w,y)+'</b>';
}
// A new quote changes the amounts, not the sections the user was reading.
// Keys include the financial year. Keep the choices only for this modal,
// including while a temporarily empty field makes calculation impossible.
const planViews49=new WeakMap();
function showPlan49(box,html){
 if(!box)return;
 let state=planViews49.get(box);
 if(!state){
  state={open:new Set(),html:null};
  planViews49.set(box,state);
 }
 if(html===state.html)return;
 const sections=()=>box.querySelectorAll('details[data-plan-part]');
 for(const el of sections()){
  const key=el.dataset.planPart;
  if(el.open)state.open.add(key);else state.open.delete(key);
 }
 box.innerHTML=html;state.html=html;
 for(const el of sections())if(state.open.has(el.dataset.planPart))el.open=true;
}
function listen17(sheet,w,p,owner,years,refresh){
 const role=sheet.querySelector('#role17'),pay=sheet.querySelector('#weekly17'),msg=sheet.querySelector('#agent17'),room=sheet.querySelector('#roleRoom17');
 // Carry ongoing player entitlements into the draft. A transfer fee,
 // signing payment or promotion payment to a seller is never renewed.
 if(owner===w.club&&p.terms20){
  for(const field of sheet.querySelectorAll('.terms28 [data-clause20]')){
   const key=field.dataset.clause20,value=p.terms20[key];
   if(!value)continue;
   field.checked=true;
   const input=sheet.querySelector('[data-bonus34="'+key+'"],[data-price42="'+key+'"]');
   const n=key==='release'?p.terms20.dropPrice42:value;
   if(input&&Number.isFinite(n))input.value=Math.round(n*1000);
  }
 }
 const talk=modUiPlayerDialogue.bind(sheet,w,p,owner,years,update);
 const input=sheet.querySelector('#amount'),risk=sheet.querySelector('#clauseRisk45');
 const counter=w.offers.find(o=>o.id===p.id&&o.personal17&&o.owner===owner);
 const transfer=owner!==w.club&&owner!=='free';
 const quote=sheet.querySelector('#agentQuote'),steps=sheet.querySelectorAll('[data-pay-less]');
 if(quote){
  for(const [button,target] of [['focusPay','.terms17'],['talkJump','#dialogue34']]){
   sheet.querySelector('#'+button).onclick=()=>{
    const el=sheet.querySelector(target);
    el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
   };
  }
 }
 function update(reset){
  modUiShared.showEuros42(sheet);
  if(owner===w.club)showTerm49(sheet,w,p,+years.value);
  sheet.querySelector('#chosen8').textContent=roles17[+role.value];
  sheet.querySelector('#share8').textContent=Math.round(100*target17[+role.value])+'% van de speeltijd';
  // Use the entire offer, even when only half is due today. A restored
  // or explicitly entered release amount stays fixed as the bid changes.
  const fee=transfer?(input?readEuros49(input)/1000:counter?.ask):0;
  const amount=Number.isSafeInteger(fee)&&fee>0?fee:0;
  const t=w.teams[w.club],f=flags20(),base=modWorldDeals.proposal(w,t,p,w.teams[owner],+years.value,+role.value);
  const q=modWorldDeals.negotiate20(w,t,p,base,f,amount);
  const x=q?.options20,loss=amount+(q?.fee||0)-(x?.buyout||0),drop=amount+(q?.fee||0)-(x?.dropPrice42||0);
  const warnings=[];
  if(x?.buyout&&loss>0)warnings.push('Bij afkoop voor '+cash(x.buyout)+' ontvang je '+cash(loss)+' minder dan je betaalt aan transfersom en tekengeld.');
  if(x?.dropPrice42&&drop>0&&(!x.buyout||drop>loss))warnings.push('Bij degradatie kan hij voor '+cash(x.dropPrice42)+' weg. Dat is '+cash(drop)+' minder dan transfersom en tekengeld samen.');
  if(warnings.length&&q?.willing){
   // Compare the demand actually quoted to this club for the same role,
   // term and bonuses without either exit right. Never show a private floor.
   const plain={...f};
   for(const k of ['buyout','releasePrice28','release','dropPrice42'])delete plain[k];
   const other=modWorldDeals.negotiate20(w,t,p,base,plain,amount);
   if(other?.willing)warnings.push('Gevraagd weekloon met deze afkoopafspraak '+cash(q.weekly)+
    ', zonder afkoopafspraak '+cash(other.weekly)+'. De speler beslist zelf over een overstap.');
  }
  risk.textContent=warnings.join(' ');risk.hidden=!warnings.length;
  for(const field of sheet.querySelectorAll('[data-price42]')){
   const key=field.dataset.price42;
   field.closest('label').hidden=!sheet.querySelector('[data-clause20="'+key+'"]').checked;
   const amount=q?.options20?.[key==='release'?'dropPrice42':key];
   if(amount&&field.value==='')field.placeholder=cash(amount);
  }
  const step=sheet.querySelector('#stepDetails42');
  if(step)step.hidden=f.step42==null;
  const suggestions=modWorldPlayerDialogue.amounts(base.weekly);
  for(const field of sheet.querySelectorAll('[data-bonus34]')){
   const key=field.dataset.bonus34,proposed=cash(suggestions[key]);
   const selected=sheet.querySelector('[data-clause20="'+key+'"]').checked;
   field.closest('label').hidden=!selected;
   field.placeholder=proposed;
   sheet.querySelector('[data-premium49="'+key+'"]').textContent=selected&&field.value!==''?
    (field.validity.valid?cash(readEuros49(field)/1000):'Ongeldig bedrag'):proposed;
  }
  const submit=sheet.querySelector('[data-act^="makebid:"],[data-act^="signrenew:"],[data-act^="sendpackage34:"],[data-act^="desk22:send:"]');
  const planning=sheet.querySelector('#contractPlan42');
  if(!q){
   showPlan49(planning,'');
   room.textContent='';
   const prior=sheet.querySelector('#priorMinutes49');
   if(prior)prior.hidden=true;
   const wrong=selector=>[...sheet.querySelectorAll(selector)].some(el=>!el.closest('label').hidden&&!el.validity.valid);
   msg.textContent=wrong('[data-price42]')?'Vul de afkoopsom of clubpremie in hele duizenden euro’s in.':
    wrong('[data-bonus34]')?'Vul de spelerspremie in hele euro’s in.':
    wrong('#sign28')?'Vul het tekengeld in hele duizenden euro’s in.':
    f.step42?'Een nieuwe afspraak over een stap hoger kan alleen bij verlenging.':'Controleer de bedragen en voorwaarden.';
   if(quote)quote.textContent='Controleer je invoer';
   for(const action of steps)action.disabled=true;
   for(const key of ['#salaryRange11','#renewquote','#reply17','#costpreview']){
    const el=sheet.querySelector(key);
    if(!el)continue;
    if(key==='#costpreview'){
     el.className='warning17';
     el.textContent=msg.textContent;
    }else el.textContent='';
   }
   contractFigures(sheet,t,null);
   msg.className='warning17';submit.disabled=true;talk.draw(null,0);return
  }
  if(reset){
   pay.value=Math.round(q.weekly*1000);
   modUiShared.showEuros42(sheet,'#weekly17');
  }
  const seller=w.teams[owner];
  const closed=owner!==w.club&&seller&&!modWorldDeals.sellerOpen11(w,seller,p,t);
  const cover=owner!==w.club&&seller&&!closed&&!modWorldDeals.controls42(w,seller)&&modWorldPrices.terms28(w,seller,p,0,t).replace;
  const reason=closed?'Zijn club wil hem nu niet laten gaan zonder vervanger.':q.reason;
  const agent=modWorldDeals.agent28(w,t,p);
  sheet.querySelector('#sign28').placeholder=cash(base.fee);
  if(quote)quote.innerHTML=reason?'<small>Zaakwaarnemer</small><b>'+esc(reason)+'</b>':
   '<span><small>Looneis per week</small><strong>'+cash(q.weekly)+'</strong></span>'+
   '<span><small>'+(f.sign28!=null?'Jouw tekengeld':'Tekengeld')+'</small><b>'+cash(q.fee)+'</b></span>';
  // Only surface the shorter draft when the same player will discuss it
  // with this club, in this role and with the chosen clauses. No offer is sent.
  if(quote&&reason&&!closed&&years.id==='deallength'&&+years.value>1&&
   !w.finished&&w.day<164&&!modWorldMarket.deferred14(w,owner)){
   const short=modWorldDeals.proposal(w,t,p,seller,1,+role.value);
   const alternative=short&&modWorldDeals.negotiate20(w,t,p,short,f,amount);
   if(alternative?.willing&&!alternative.reason){
    const button=document.createElement('button');
    button.type='button';
    button.id='shortDraft49';
    button.textContent='Bekijk voorstel t/m '+contract16(w,1);
    button.onclick=()=>{
     years.value='1';
     years.dispatchEvent(new Event('change',{bubbles:true}));
     quote.tabIndex=-1;
     quote.focus({preventScroll:true});
    };
    quote.append(button);
   }
  }
  for(const action of steps){
   const less=+action.dataset.payLess;
   const euros=Math.round(Math.round(q.weekly*1000)*(100-less)/100);
   action.disabled=!(euros>0);
   action.setAttribute('aria-label',(less?less+'% lager':reason?'Voorstel overnemen':'Eis overnemen')+' · '+cash(euros/1000)+' per week');
   action.setAttribute('aria-pressed',String(readEuros49(pay)===euros));
   if(!less)action.textContent=reason?'Basis':'Eis';
   action.onclick=()=>{pay.value=euros;update(false)};
  }
  const target=agent.offers?'Er ligt ook een ander voorstel. ':agent.interest.length?'Ook gevolgd door '+agent.interest.slice(0,3).map(id=>w.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||id).join(', ')+'. ':'';
  const title=(cover?'De verkoper zoekt eerst een vervanger. Bieden kan al. ':'')+'Hij hecht vooral aan '+agent.priority+'. '+target;
  const intro=q.renew?'':q.settled?'Hij zit goed en wil er financieel op vooruitgaan. ':q.need?'Hij staat open voor een nieuwe kans. ':'';
  // The wage or refusal is already above the controls on the contract
  // desk. Compact counteroffer dialogs have no header and still need it.
  msg.textContent=(title+(reason?(quote?'':reason):intro+(quote?'':'Hij vraagt '+cash(q.weekly)+' per week.'))).trim();
  const country=t.code||modDataNations.LEAGUE[t.country];
  if(q.family49&&q.family49===country)
   msg.textContent+=' Zijn familie woont in '+modDataNations.byCode[country].n+'. Dat maakt dit aanbod aantrekkelijker.';
  else if(q.preference49&&q.preference49===country)
   msg.textContent+=' Hij speelde eerder in '+modDataNations.byCode[country].n+' en voelt zich daar thuis.';
  if(q.self49>0&&q.diff>0)
   msg.textContent+=' Hij vergelijkt dit aanbod ook met het niveau dat hij eerder haalde.';
  if(agent.priority.includes('Champions League')||q.reason?.includes('Champions League'))
   msg.textContent+=' '+ticketNote(w,t,seller);
  const estimate=modWorldRecruitment.minutes42(w,t,t.id===owner?p:modWorldRecruitment.report9(w,t,p),q.role,t.id!==owner&&modWorldMarket.deferred14(w,owner)?'next':undefined);
  const advice=squadOutlook.roleAdvice49(estimate,q.role);
  if(room.innerHTML!==advice)room.innerHTML=advice;
  room.className='rolePlan49'+(estimate.overbooked?' warning17':'');
  if(reason&&step&&q.stepReview42)msg.textContent+=step.hidden?' Je kunt beloven mee te werken aan een stap hoger.':' Deze toezegging alleen is onvoldoende om hem te overtuigen.';
  msg.className=reason?'warning17':'';
  const weekly=pay.validity.valid?readEuros49(pay)/1000:0;
  sheet.querySelector('#salaryRange11').innerHTML=modUiLicensing.scale11(weekly*52);
  if(planning&&t.id===owner){
   const terms={...q,weekly,renew:true};
   showPlan49(planning,squadOutlook.fixedTerms(w,terms)+squadOutlook.timetable(w,t,p,terms)+modUiAccounts.commitment42(w,t,p,terms));
  }
  contractFigures(sheet,t,q,weekly,fee,f.split,owner===t.id);
  refresh(q,weekly,reason);
  talk.draw(q,weekly);
 }
 for(const el of sheet.querySelectorAll('[data-clause20],#pact49'))el.onchange=()=>update(false);
 role.onchange=years.onchange=()=>update(false);
 for(const el of sheet.querySelectorAll('#sign28,[data-price42],[data-bonus34]'))el.oninput=()=>update(false);
 pay.oninput=()=>update(false);update(!talk.restore);return update;
}
function mood17(w,p){
 const m=p.mood17;if(!m)return '';
 const rate=Math.round(rate17(p)*100),target=Math.round(100*target17[m.role]),n=m.recent.length;
 return '<div class="promise17 state17-'+m.state+'"><div><b>'+roles17[m.role]+'</b><strong>'+(n?states17[m.state]:'Nog geen duels')+'</strong></div>'+
 '<div class="track17"><span style="width:'+rate+'%"></span><i style="left:'+target+'%"></i></div><div><small>'+(n?rate+'% in '+n+(n===1?' duel':' duels'):'Nog geen meting')+'</small><small>Doel '+target+'%</small></div><small>'+modCoreMatchStats.minuteText21(m.year===w.year?m.minutes:0)+' min dit seizoen bij deze club'+(p.loan?' · gehuurd':'')+'</small></div>';
}
const contractControls='<label>Contractduur<select id="deallength">'+options([1,2,3,4].map(n=>[String(n),n+(n===1?' seizoen':' seizoenen')]),'3')+'</select></label>';
// One description for both desks, the invitation and the signed agreement.
function exitLabels49(goal){
 return {any:'Geen',minutes:'Te weinig speeltijd',injuries:'Eigen blessures',
  poor:goal?'Terugval of te weinig speeltijd':'Terugval'};
}
// Only the lender sees their own unfinished promise. Counts belong to
// the parent club and cannot be inferred from time at the borrowing club.
function pausedPact49(w,parent,p,returning=false){
 const m=p.loan?.paused17??p.mood17,R=modWorldDeals.relations21;
 if(!parent||m?.club!==parent.id||!R.pendingMove49(m.promise20,parent))return '';
 const {goal,progress,deadline}=R.commitment(w,parent,{...p,mood17:m});
 return '<p class="muted"><b>'+esc(goal)+'</b> · '+esc(progress)+' · '+esc(deadline)+'. '+
  (returning?'Bij terugkeer gaat je afspraak verder.':
   (R.matchPact49(m.promise20)?'Je afspraak pauzeert.':'De termijn loopt door.')+
   ' De afspraak vervalt zodra de speler bij de huurclub inzetbaar is in een officieel duel of definitief vertrekt.')+'</p>';
}
function exitText49(a){
 const {rights=0,cause42,goal}=a||{};
 const label=exitLabels49(goal)[cause42];
 if(!label||cause42==='any')return '';
 const back=cause42!=='poor';
 if(!(rights&(back?1:2)))return '';
 const limited=(back?'De verhuurder mag alleen terughalen':'De huurclub mag alleen terugsturen')+' bij '+label.toLowerCase()+'.';
 return limited+(rights===3?(back?' De huurclub mag zonder extra voorwaarde terugsturen.':' De verhuurder mag zonder extra voorwaarde terughalen.'):'');
}
// A draft or open proposal becomes a new agreement. Only the engine can
// tell whether the exception still applies to an existing signed loan.
function refundRule49(deal,w=null){
 if(!(deal?.fee>0)||deal.must28||deal.purchase42)return '';
 if(w&&!modWorldLoans.protected49(w,deal))return deal.pact27?.firstChance49===true?
  'De speler was al inzetbaar in een officieel clubduel. Ook een plek op de bank telt. De afgesproken teruggave geldt.':'';
 return 'Neemt de verhuurder het initiatief om te stoppen? Dan betaalt hij de hele huursom terug, ook bij gezamenlijk stoppen. Dit geldt tot het eerste officiële duel waarin de speler inzetbaar is. Op de bank blijven telt mee.';
}
function exitFields49(q){
 const cause=document.querySelector('#cause42'),penalty=document.querySelector('#penalty42');
 const choices=Object.entries(exitLabels49(q.goal)).filter(([cause42])=>
  !modWorldLoans.exitProblem49({...q,cause42,penalty42:0}));
 const valid=choices.some(([key])=>key===q.cause42);
 // A former choice may become impossible. Preserve it until the user
 // explicitly chooses a replacement or restores the previous terms.
 const pending=valid?'':q.cause42;
 cause.dataset.pending=pending;
 const html=(valid?'':'<option value="" selected disabled>Kies opnieuw</option>')+options(choices,q.cause42);
 if(cause.dataset.choices!==html){cause.innerHTML=html;cause.dataset.choices=html}
 cause.closest('label').hidden=valid&&choices.length===1;
 penalty.closest('label').hidden=!q.rights&&q.penalty42===0;
 const hint=document.querySelector('#causeHint49'),issue=modWorldLoans.exitProblem49(q);
 hint.classList.toggle('warning17',!!issue);
 hint.textContent=issue?(issue+(valid?' Vul € 0 in of herstel het opzegrecht.':' Pas de voorwaarde of afspraak aan.')):
  exitText49(q)||(!q.rights?'Alleen samen beëindigen.':
   !q.goal&&(q.rights&1)?'Voor terughalen bij te weinig speeltijd is een speelbelofte nodig.':'');
 hint.hidden=!hint.textContent;
}
function inputs27(w){
 return '<fieldset class="pact27"><legend>Huurafspraken</legend>'+
 '<label>Wie mag tussentijds stoppen?<select id="right27">'+options(modWorldLoans.labels27.map((label,i)=>[String(i),label]),'0')+'</select></label>'+
 '<label>Speelbelofte in officiële duels (% van de inzetbare minuten)<input type="number" inputmode="numeric" min="0" max="100" step="1" id="goal27"></label>'+
 '<small>Vul 0 in voor huur zonder speelbelofte. Blessures, schorsingen en interlandverplichtingen tellen niet mee.</small>'+
 '<div id="buyTerms42" hidden><label>Wanneer verplicht overnemen?<select id="trigger42">'+options(Object.entries(modWorldLoans.triggers42),'date')+'</select></label>'+
 '<label hidden>Officiële deelnames<input id="games42" type="number" min="1" value="1" inputmode="numeric"></label>'+
 '<label>Zekerheid voor de verkoper<select id="security42">'+options(Object.entries(modWorldLoans.security42),'none')+'</select></label>'+
 '<label>Restant<select id="split42">'+options([['no','Bij overname'],['yes','Helft op '+fullDay49(w,w.year+1,1)]],'no')+'</select></label></div>'+
 '<div id="exitTerms42"><label>Afgesproken teruggave huursom<select id="refund42" aria-describedby="refundHint49">'+options(Object.entries(modWorldLoans.returns42),'legacy')+'</select></label>'+
 '<small id="refundHint49" hidden></small>'+
 '<label>Vergoeding door opzegger (€)<input type="text" required id="penalty42" data-euros="1000" inputmode="numeric" value="0"></label>'+
  '<label>Extra voorwaarde<select id="cause42" aria-describedby="causeHint49"></select></label>'+
  '<small id="causeHint49" aria-live="polite"></small></div>'+
 '<div id="rentPlan42"></div><p id="quote27" aria-live="polite"></p><small>Bij eenzijdige opzegging betaalt de opzegger de afgesproken vergoeding. Een vrijblijvende koopoptie vervalt. In onderling overleg kan de huur zonder opzegvergoeding stoppen.</small></fieldset>';
}
function read27(){
 const el=document.querySelector('#right27'),field=document.querySelector('#goal27');
 if(!el||!field)return null;
 const mode=document.querySelector('#buyoption,#saleoption')?.value;
 const q={rights:+el.value,goal:field.valueAsNumber};
 if(mode){
  q.must28=mode==='must';
  const read=id=>document.querySelector('#'+id);
  if(q.must28)Object.assign(q,{trigger42:read('trigger42').value,games42:read('games42').valueAsNumber,
   security42:read('security42').value,split42:read('split42').value==='yes'});
  else Object.assign(q,{refund42:read('refund42').value,penalty42:readEuros49(read('penalty42'))/1000,
   cause42:read('cause42').value||read('cause42').dataset.pending});
  for(const k of ['fee28','price28']){
   const input=document.querySelector('#'+k);
   if(input&&!input.disabled&&input.value!=='')q[k]=readEuros49(input)/1000;
  }
 }
 return q;
}
// Same amounts on the proposal and signed loan. Escrow has already
// left the buyer's account. It reaches the seller only on transfer.
// A seller's own resale clause is not part of the buyer's quotation.
function loanPurchase49(w,p,l,selling){
 const L=modWorldLoans,x=l.purchase42||{},advance=x.advance||0,later=x.later||0,deposit=L.deposit42(l);
 const first=L.optionDay14(w),day=fullDay49(w,w.year,first);
 const condition=x.trigger==='games'?'Na '+modUiShared.quantity(x.games,'officieel duel','officiële duels'):
  selling&&x.trigger==='promotion'?'Bij promotie van de huurclub':
  selling&&x.trigger==='title'?'Als de huurclub kampioen wordt':
  selling&&x.trigger==='europe'?'Als de huurclub Europees voetbal haalt':
  L.triggers42[x.trigger]||'Bij voorwaardelijke koop';
 // A games clause can already be binding before the first transfer day.
 // A deal that is still pending after that day has no fixed payment date.
 const date=l.must28&&w.day<=first?first:null;
 const timing=l.must28?(date==null?'Bij overname':'Op '+day):
  x.trigger==='games'?condition+(w.day<first?' · vanaf '+day:''):condition+' · bij de jaarovergang';
 const share=selling&&w.teams[p.sellOn?.club]?modWorldDeals.resaleShare(p,l.owner,l.option):0;
 const receipt=modWorldFinance.round9(l.option-advance-later-share);
 const rows=[];
 if(advance)rows.push(['Voorschot aan de verkoper',advance]);
 if(deposit)rows.push(['In depot',deposit]);
 if(share)rows.push(['Voor de vorige club bij overname',share]);
 if(selling)rows.push([receipt<0?'Netto te betalen bij overname':'Netto te ontvangen bij overname',Math.abs(receipt)]);
 else rows.push(['Te betalen bij overname',modWorldFinance.round9(L.due42(l)-later)]);
 if(later)rows.push(['Termijn op '+fullDay49(w,w.year+1,1),later]);
 return {timing,rows,date,condition,net:selling?receipt:modWorldFinance.round9(later-L.due42(l))};
}
function bind27(w,parent,t,p,share,option,side,submit,blocked=false,quote=null){
 const el=document.querySelector('#right27'),field=document.querySelector('#goal27'),output=document.querySelector('#quote27');
 if(!el||!field||!submit)return;
 const planning=document.querySelector('#rentPlan42');
 const refundHint=document.querySelector('#refundHint49');
 refundHint.hidden=true;
 el.closest('fieldset').disabled=!parent||!t;
 if(!parent||!t){
  showPlan49(planning,'');
  el.onchange=field.oninput=null;output.textContent='Geen huurvoorstel beschikbaar.';submit.disabled=true;return;
 }
 const propose=custom=>modWorldLoans.offer27(w,parent,t,p,share,option,custom,side);
 const initial=propose(null);
 const mode=document.querySelector('#buyoption,#saleoption')?.value;
 const pair=parent.id+'/'+t.id;
 const must=mode==='must';
 if(mode&&!document.querySelector('#fee28')){
  output.insertAdjacentHTML('beforebegin','<label class="price28">Huursom (€)<input id="fee28" type="text" data-euros="1000" inputmode="numeric"></label><label class="price28">Koopsom (€)<input id="price28" type="text" data-euros="1000" data-min="1000" inputmode="numeric"></label><small>Bedragen in hele duizenden. Laat leeg voor de voorgestelde prijs.</small>');
 }
 if(el.dataset.pair!==pair){
  const draft=initial.proposed,cause=document.querySelector('#cause42');
  el.dataset.pair=pair;el.disabled=false;el.value=String(draft.rights);field.value=String(draft.goal);
  document.querySelector('#refund42').value=draft.refund42;
  document.querySelector('#penalty42').value=String(draft.penalty42*1000);
  cause.replaceChildren();delete cause.dataset.choices;cause.dataset.pending=draft.cause42;
 }
 const update=()=>{
  const custom=read27(),q=propose(custom);
  refundHint.textContent=quote?refundRule49({fee:custom.fee28??quote.fee,must28:must}):'';
  refundHint.hidden=!refundHint.textContent;
  if(mode&&!must)exitFields49(custom);
  document.querySelector('#buyTerms42').hidden=!must;
  document.querySelector('#games42').parentElement.hidden=custom.trigger42!=='games';
  document.querySelector('#exitTerms42').hidden=must;
  const summary=document.querySelector('#loanpreview');
  if(summary)summary.textContent='';
  let plan='';
  const info=output.nextElementSibling;
  if(mode&&info?.tagName==='SMALL')info.hidden=must;
  if(mode&&quote&&q.ok){
   const agreed17=quote.agreed17||(option?modWorldLoans.optionDeal14(w,t,p,parent):null);
   const deal=modWorldLoans.priced28(w,t,p,{...quote,agreed17,owner:parent.id},custom,side);
   const purchase=deal&&must?loanPurchase49(w,p,deal,side===1):null;
   const consent=deal&&modWorldLoans.loanPermit11(w,t,p,deal);
   const total=deal?modWorldLoans.upfront42(deal):0;
   if(planning&&deal){
    const end=deal.end42??(p.contract===1?modWorldLoans.halfLoanEnd42(w):null);
    const weeks=52*(deal.must28?modWorldDeals.portion11(w,modWorldLoans.optionDay14(w))-modWorldDeals.portion11(w):modWorldLoans.remaining42(w,p));
    const totalWage=weeks*wage(p)*(side===2?share:1-share);
    const gap=end!=null?'Vanaf '+modWorldCareer.dateLabel(w,end)+' betaalt de verhuurder weer het hele loon.':
     purchase?purchase.timing+'.':(side===2?'Nog inzetbaar bij de huurclub na terugkeer · '+modUiShared.quantity(modWorldRecruitment.squad42(w,t,1).available,'speler')+'.':'De speler komt bij de jaarovergang terug.')+(option?' Bij lichten van de optie wordt de overstap definitief.':'');
    const entry=modWorldCompetitions.entryDates(w,t,p);
    const games=entry.filter(d=>end==null||d<end).length;
    const outlook=entry.length?'Bij toelating met deze speler verwacht de staf '+
      modUiShared.quantity(games,'duel')+' tijdens de huur. De bond controleert de inschrijving nog. ':
      t.pending22?'De huurclub is nog niet ingeschreven. Deelname is onzeker. ':'';
    let next='';
    if(side===2&&end!=null){
     // Count only signed cover for the first known match after return.
     const day=modWorldRecruitment.nextFixtureDay(w,t,end,entry);
     if(Number.isFinite(day)){
      const players=modWorldRecruitment.coverAt(w,t,day);
      next=' Met de huidige contracten verwacht de staf op '+modWorldCareer.dateLabel(w,day)+' '+players+
       (players===1?' inzetbare speler.':' inzetbare spelers.')+(players<5?' Voor dat duel zijn er minstens vijf nodig.':'');
     }
    }
    const decision=side===2&&q.blocked?'Minder uitzicht op minuten voor '+esc(q.blocked)+'.':side===1&&q.standby>0?'Bij uitval verlies je een beschikbare vervanger.':'';
    plan='<div class="loanDecision42"><b>'+(q.goalChance49==null?modUiShared.minuteShare49(q.chance)+' speeltijd bij roulatie':
     'Staf verwacht '+modUiShared.minuteShare49(q.goalChance49)+' van de inzetbare minuten in officiële duels')+'</b><small>Eigen loonlast tot teruggave of overname '+cash(totalWage)+
      '. '+outlook+gap+next+' '+decision+'</small></div>'+
      (side===1?pausedPact49(w,parent,p):'')+
      (side===2?squadOutlook.forecast(w,t,p,undefined,'now',end,q.goal)+squadOutlook.transfer(w,t,p,w.day,end,wage(p)*share)+squadOutlook.timetable(w,t,p,modWorldLoans.budget42(deal))+modUiAccounts.commitment42(w,t,p,modWorldLoans.budget42(deal)):'');
   }
   if(!deal||!consent?.ok){
    q.ok=false;q.reason=consent?.reason||(!deal?'Geen akkoord over prijs of zekerheid. Controleer de prestatie, afronding en het depot.':'Er is onvoldoende geld voor de verplichtingen.');
   }else{
    if(summary){
     const weekly=wage(p)* (side===2?share:1-share);
     summary.className='muted';
     summary.textContent=(deal.fee?'Huursom '+cash(deal.fee):'Zonder huursom')+
      ' · jouw loonlast '+cash(weekly)+'/week'+(option?' · '+(deal.must28?'verplichte koop ':purchase?'voorwaardelijke koop ':'koopoptie ')+cash(deal.option):p.contract===1?'':' · terugkeer bij seizoenswisseling');
    }
    q.detail='In de clubkas na betaling '+cash(side===2?t.cash-total:parent.cash+deal.fee+(deal.purchase42?.advance||0))+'. '+
     (purchase?purchase.rows.map(([label,amount])=>label+' '+cash(amount)).join(' · ')+'. Geen opzegrecht. '+
       (!deal.must28&&(deal.purchase42.advance||deal.purchase42.deposit)?'Zonder overname krijgt de huurclub '+(deal.purchase42.advance?'het voorschot':'het depot')+' terug. ':''):
      option?'Koop mogelijk vanaf '+modWorldCareer.dateLabel(w,modWorldLoans.optionDay14(w))+' tot en met '+modWorldCareer.dateLabel(w,end16(w))+' voor '+cash(deal.option)+'. ':'')+
     (side===2&&option&&agreed17?'Bij koop zonder extra tekengeld · '+modUiShared.quantity(agreed17.years,'seizoen','seizoenen')+' als '+roles17[agreed17.role]+' voor '+cash(agreed17.weekly)+'/wk.':'');
   }
  }
  showPlan49(planning,plan);
  const history=initial.count?'Eerdere huurervaring van '+parent.name+' met '+t.name+' · '+(initial.trust>.08?'positief':initial.trust<-.08?'negatief':'gemengd')+' ('+initial.count+'). ':'';
  output.textContent=history+(q.ok?(q.detail||'De andere club kan met deze afspraken instemmen.'):q.reason);
  output.classList.toggle('warning17',!q.ok);submit.disabled=blocked||!q.ok;
 };
 if(mode&&quote){
  const fee=document.querySelector('#fee28'),price=document.querySelector('#price28');
  if(fee.dataset.pair!==pair){fee.dataset.pair=pair;price.value=fee.value=''}
  const agreed17=quote.agreed17||(option?modWorldLoans.optionDeal14(w,t,p,parent):null);
  const base=must?modWorldLoans.priced28(w,t,p,{...quote,agreed17,owner:parent.id},{rights:0,goal:initial.goal,must28:true},side):quote;
  fee.placeholder=cash(base?.fee??quote.fee);price.placeholder=cash(base?.option??quote.option??0);
  modUiShared.showEuros42(output.parentElement);
  fee.oninput=price.oninput=update;price.disabled=price.closest('label').hidden=!option;
  if(must){if(!el.disabled)el.dataset.was=el.value;el.value='0'}
  else if(el.disabled)el.value=el.dataset.was||'0';
  el.disabled=must;
  for(const entry of document.querySelectorAll('#exitTerms42 select,#buyTerms42 select'))entry.onchange=update;
  for(const entry of document.querySelectorAll('#games42,#penalty42'))entry.oninput=update;
 }
 el.onchange=field.oninput=update;update();
}

const loanControls='<label>Aandeel weekloon voor de huurclub<select id="loanshare">'+options([['1','100%'],['0.75','75%'],['0.5','50%'],['0','0%']],'1')+'</select></label><p id="loanpreview"></p>';
// An earlier response is a request. It is not a contract clause and
// must not reset a manually edited wage or change the player's demands.
function request14(sheet){
 return sheet.querySelector('#today14')?.checked?{today14:true}:{};
}
function response14(sheet,w,owner,dependent,id){
 const today=request14(sheet).today14;
 const {due,expires}=modWorldMarket.bidDates14(w,owner,today,id);
 const date=d=>modWorldCareer.dateLabel(w,d);
 const message=due>w.day?
  'Eerste reactie uiterlijk '+date(due)+' · bod maximaal geldig t/m '+date(expires)+'. De speler kan eerder beslissen.':
  'Versturen om '+modWorldMarket.clock346.show(modWorldMarket.clock346.now(w))+' · kies Verder om te wachten. Geldig t/m '+date(expires)+
   (modWorldMarket.clock346.now(w)>=1200?(expires===w.day?'. Na 00:00 is een akkoord te laat':'. Het antwoord kan morgen komen'):'');
 const line=sheet.querySelector('.bidDates14');
 if(line)line.textContent=message+(due===w.day?'. Een afwijzing, tegenbod of uitstel blijft mogelijk.'+(dependent?' Bij een kastekort wacht de club op een verkoop.':''):'');
 return modWorldMarket.deferred14(w,owner)?Math.max(due,164):due;
}
function timingCost14(sheet,w,owner,price,signing,start,id){
 const open=modWorldCareer.dateLabel(w,164);
 const due=modWorldMarket.bidDates14(w,owner,request14(sheet).today14,id).due;
 const text=due>=164?'Bij akkoord vanaf '+open+' sluit hij direct aan. Tekengeld '+cash(signing)+'.':
  'Bij akkoord vóór '+open+' gaat '+cash(price+signing)+' in depot, waarvan '+cash(signing)+' tekengeld.';
 return text+' Verwachte start loon · '+modWorldCareer.dateLabel(w,start)+'. ';
}
function projectedCash14(w,club){
 const budget=budgetForecast(w,club);
 return (outlay,weekly,start,plan)=>{
  if(!budget)return '';
  const rem=club.cash-outlay,weeks=52*(1-modWorldDeals.portion11(w,start));
  const interest=modWorldFinance.charges10(w,{...club,cash:rem}).overdraftInterest;
  const current=plan?.rows[0];
  const amount=current?.home45?current.cash:budget.closing-outlay-weekly*weeks+budget.interest-interest;
  return ' · verwacht saldo aan het eind van het seizoen '+cash(amount)+(amount<0?' (tekort)':'');
 };
}
// Until both parties sign, a counter-offer is only a scenario. Read
// the current roster and bank again on every change to price or salary.
// One calculation for the manager, the owner's second office and the
// confirmation button. No conditional payment is part of today's total.
function bidPayment49(w,o){
 const price=o.state==='counter'?o.ask:o.bid;
 const {instalment,full}=modWorldMarket.counterPayment49(w,o,price);
 const signing=o.signing||0,now=price-instalment;
 const depot=modWorldMarket.deferred14(w,o.owner)&&(o.state==='counter'||modWorldMarket.offerDate49(o)<164);
 return {now,signing,total:now+signing,instalment,full,depot};
}
function paymentLines49(w,t,o){
 const {now,signing,total,instalment,full,depot}=bidPayment49(w,o);
 const player=o.flags?.extra===true&&modWorldMarket.registeredPlayer(w,o.owner,o.id);
 const premium=o.flags?.extra===true?(player?modWorldDeals.promotionOffer42(t,player):0):o.flags?.extra;
 const line=(label,n,kind='')=>'<div class="'+kind+'"><span>'+label+'</span><b>'+modUiShared.cashSum49(n)+'</b></div>';
 const feeLabel=full?'Afkoopsom ineens':instalment?'Eerste termijn':'Transfersom';
 return '<div class="cash29">'+
  (instalment?line('Transfersom',now+instalment):'')+
  (o.owner!=='free'?line(feeLabel,now):'')+
  (signing?line('Tekengeld',signing):'')+
  line(depot?'Bij akkoord in depot':'Bij akkoord',total,'dueNow49')+
  (t.cash<total?line('Tekort',total-t.cash,'short49'):line('Kas na betaling',t.cash-total))+
  (instalment?line('Tweede termijn volgend seizoen',instalment):'')+
  (premium?line('Alleen bij promotie',premium):'')+
  resaleLine49(o.sellOn)+'</div>';
}
function counterPlan42(w,t,o,changes={}){
 if(o.state!=='counter')return '';
 const p=modWorldMarket.registeredPlayer(w,o.owner,o.id);
 const price=changes.price??o.ask,weekly=changes.weekly??o.personal17??o.week17;
 if(!p||weekly<=0||weekly>100000||!Number.isSafeInteger(price)||price<0)return '';
 const reply=modWorldMarket.counterPayment49(w,o);
 const {instalment,full}=price===o.ask?reply:modWorldMarket.counterPayment49(w,o,price);
 const prior=modWorldDeals.options20(w,t,p,modWorldPlayerDialogue.pending49(p,o.flags));
 const options20=changes.options20??(full?{...prior,split:false}:prior);
 const terms={years:changes.years??o.years,weekly,options20,instalment,
  fee:price-instalment+(changes.fee??o.signing??0),start:modWorldMarket.deferred14(w,o.owner)?164:w.day};
 const mine=o.week17,asked=o.personal17??mine;
 const original={role:o.role17,years:o.years,weekly:mine,flags:{...prior,sign28:o.signing||0}};
 const offered=reply.full?{...original.flags,split:false}:original.flags;
 const comparison=modUiPlayerDialogue.compareOffers(original,{...original,weekly:asked,flags:offered},o);
 const edited=[];
 if(price!==o.ask)edited.push('Transfersom '+cash(o.ask)+' → '+cash(price));
 if(reply.full&&price<o.ask)edited.push(cash(instalment)+' volgend seizoen');
 if(weekly!==asked)edited.push('Weekloon '+cash(asked)+' → '+cash(weekly));
 if(changes.fee!=null&&changes.fee!==(o.signing||0))edited.push('Tekengeld '+cash(o.signing||0)+' → '+cash(changes.fee));
 if(changes.years!=null&&changes.years!==o.years)edited.push('Looptijd '+o.years+' → '+modUiShared.quantity(changes.years,'seizoen','seizoenen'));
 if(changes.role!=null&&changes.role!==o.role17)edited.push('Rol '+roles17[o.role17]+' → '+roles17[changes.role]);
 // A club may ask for the full buyout in a single payment. A personal
 // counter can be answered with a new package. Compare the written clauses
 // against those received, including bonuses removed from the draft.
 if(changes.options20){
  const A=modWorldPlayerDialogue;
  const before=A.snapshot({years:o.years,role:o.role17,fee:o.signing||0,options20:prior},asked);
  const after=A.snapshot({years:o.years,role:o.role17,fee:o.signing||0,options20},asked);
  edited.push(...A.changes(before,after));
 }
 const revision=edited.length?'<small class="revisedTerms"><b>Wijzigingen tegenover het tegenbod</b> '+esc(edited.join(' · '))+'</small>':'';
 const payment=Object.keys(changes).length?'':paymentLines49(w,t,o);
 return payment+comparison+revision+squadOutlook.earlier49(w,t,p,terms.start)+squadOutlook.fixedTerms(w,terms)+squadOutlook.timetable(w,t,p,terms)+modUiAccounts.commitment42(w,t,p,terms);
}
function optionPlan42(w,t,p,review=false){
 if(w.finished||modWorldMarket.agreement14(w,p))return '';
 const l=p.loan;
 if(l){
  if(l.option==null||l.must28||l.purchase42||w.day<modWorldLoans.optionDay14(w))return '';
  const terms={years:3,weekly:wage(p),...l.agreed17,fee:l.option,relief:52*wage(p)*(l.share??1)};
  return (review?squadOutlook.fixedTerms(w,terms)+squadOutlook.timetable(w,t,p,terms):'')+
   modUiAccounts.commitment42(w,t,p,terms);
 }
 if(!p.terms20?.extend||p.contract>=modWorldDeals.renewalLimit49)return '';
 return modUiAccounts.commitment42(w,t,p,{renew:true,years:p.contract+1,weekly:wage(p),
  options20:{...p.terms20,extend:false,extra:0}});
}
// A draft is actionable. It never submits, overrides a live offer or
// purports to reveal the private minimum of the player or his club.
function staffButton49(q,request){
 if(!q||q.offered||q.locked||q.playing||![q.weekly,q.transfer,q.sign,q.total].every(Number.isFinite))return '';
 const above=Number.isFinite(request?.ask)&&q.transfer>request.ask;
 const row=(k,n)=>'<span>'+k+'<b>'+cash(n)+'</b></span>';
 return '<details class="offerDraft49"><summary>Voorstel van je staf</summary><div class="staffDraft49">'+
  (q.transfer?row('Voor de club',q.transfer):'')+row('Tekengeld',q.sign)+row('Weekloon',q.weekly)+row('Totaal voor drie jaar',q.total)+
  (above?'<small class="higherDraft49">De club vraagt '+cash(request.ask)+'. Met dit voorstel bied je '+cash(q.transfer-request.ask)+' meer.</small>':'')+
  '<button type="button" id="staffDraft49">'+(above?'Vul het hogere bod in':'Vul dit voorstel in')+'</button>'+
  (request?'<button type="button" id="restoreQuote49">Vul de gevraagde bedragen in</button>':'')+
  '<small>Je kunt de bedragen nog aanpassen. Extra afspraken komen erbij.</small></div></details>';
}
function showCost(sheet,w,owner,p){
 const club=w.teams[w.club],bid=sheet.querySelector('#amount'),years=sheet.querySelector('#deallength');
 const before=document.createElement('div');
 before.id='priorMinutes49';
 before.hidden=true;
 sheet.querySelector('#costpreview').before(before);
 const update=listen17(sheet,w,p,owner,years,(q,weekly,reason)=>{
  const amount=readEuros49(bid)/1000;
  if((bid.type!=='hidden'&&(!bid.value||!bid.validity.valid))||!Number.isSafeInteger(amount)||!weekly||weekly>100000){
   before.hidden=true;
   const el=sheet.querySelector('#costpreview');
   el.textContent=!weekly||weekly>100000?'Vul een geldig weekloon in hele euro’s in.':'Vul het bod aan de club in hele duizenden euro’s in.';
   el.className='warning17';
   showPlan49(sheet.querySelector('#contractPlan42'),'');
   sheet.querySelector('[data-act^="makebid:"],[data-act^="desk22:send:"]').disabled=true;
   return;
  }
  const f=flags20(),now=f.split?Math.ceil(amount/2):amount,remaining=club.cash-now-q.fee;
  const due=modWorldDeals.due20(w,club),reserved=due+amount-now;
  const start=response14(sheet,w,owner,f.dependent,p.id);
  const terms={...q,weekly,fee:now+q.fee,instalment:amount-now,start};
  const planning=!w.custom&&w.strength?.[club.country]&&Number.isSafeInteger(amount)&&amount>=0&&Number.isFinite(terms.fee)&&weekly>0&&weekly<=100000?
   modWorldFinance.commitment42(w,club,p,terms):null;
  const explain=planning?.reason||'De resterende seizoenslasten en eerdere termijnen zijn na deze uitgave niet gedekt.';
  const consent=modWorldMarket.permitBid11(w,club,amount,q.fee,weekly,f.dependent,false,amount-now);
  const release=modWorldPrices.clause28(p,w,w.teams[owner],club);
  const mandate=!consent.ok?(now+q.fee?'Deze betaling is niet toegestaan. ':'')+consent.reason+' De voorzitter mag hiervan niet afwijken.':
   !modWorldDeals.withinOwner21(club,amount,weekly,w)?'Dit bod overschrijdt het budget van de eigenaar. De voorzitter kan die grenzen niet verhogen.':'';
  const warn=!Number.isSafeInteger(amount)?'Bied in hele duizenden euro’s.':owner!=='free'&&amount>=release&&f.split?'Een afkoopsom wordt ineens betaald.':weekly<=0||weekly>100000||amount<0?'Controleer je bod.':mandate?mandate:f.dependent?'':!modWorldFinance.sustainableSigning(w,club,{...p,week17:weekly},now+q.fee+due,0,modWorldMarket.deferred14(w,owner)?164:w.day,undefined,{...q,weekly,instalment:amount-now})?explain:'';
  const submit=sheet.querySelector('[data-act^="makebid:"],[data-act^="desk22:send:"]');submit.disabled=!!(reason||warn);
  const el=sheet.querySelector('#costpreview');
  const scheduled=modWorldMarket.deferred14(w,owner);
  const fast=sheet.querySelector('#today14');
  if(fast&&modWorldMarket.bidDates14(w,owner,false,p.id).due===w.day)fast.closest('.clauses20').hidden=true;
  // The balance is the cash today less what this bid would commit up
  // front. Future instalments and contingent bonuses are separate. The
  // forecast for each remaining season lives in the contract plan below.
  const alert=[warn,club.pending22?'Zonder toelating ontbreken de competitie-inkomsten.':'',
   f.dependent?'Dit bod geldt alleen als er genoeg geld vrijkomt.':'',
   remaining<0&&!warn&&!f.dependent?'De club komt rood te staan en betaalt rente.':''].filter(Boolean).join(' ');
  const row=(name,n,type='')=>'<div class="'+type+'"><span>'+name+'</span><b>'+cash(n)+'</b></div>';
  const inEscrow=scheduled&&modWorldMarket.bidDates14(w,owner,request14(sheet).today14,p.id).due<164;
  const payment=now+q.fee;
  el.className='fixedTerms payment49';
  el.innerHTML=(alert?'<strong class="warning17">'+esc(alert)+'</strong>':'')+
   '<b>Bij akkoord</b>'+(amount>now?row('Hele transfersom',amount):'')+
   (owner!=='free'?row(amount>now?'Eerste termijn':'Voor de club',now):'')+row('Tekengeld',q.fee)+
   (amount||inEscrow?row(inEscrow?'In depot':'Direct te betalen',payment,'payTotal'):'')+
   row('Kas na betaling',remaining,remaining<0?'belowZero':'')+
   (inEscrow?'<small>De speler sluit op '+modWorldCareer.dateLabel(w,164)+' aan.</small>':'')+
   (amount>now?row('Termijn op '+fullDay49(w,w.year+1,1),amount-now):'')+
   (due?row('Alle openstaande termijnen',reserved):'')+
   resaleLine49(Number(sheet.querySelector('#resale')?.value))+
   (q.options20?.extra?row('Bij promotie aan de verkoper',q.options20.extra):'')+
   row('Loon per week',weekly)+row('Loon per volledig seizoen',weekly*52);
  const earlier=squadOutlook.earlier49(w,club,p,start);
  before.hidden=!earlier;
  showPlan49(before,earlier);
  const planBox=sheet.querySelector('#contractPlan42');
  showPlan49(planBox,planning?squadOutlook.fixedTerms(w,terms)+squadOutlook.transfer(w,club,p,start,null,weekly,q.role)+squadOutlook.timetable(w,club,p,terms)+
   modUiAccounts.commitment42(w,club,p,terms,planning,{price:amount,ok:!mandate,reason:mandate}):'');
 });
 const use=sheet.querySelector('#useAsk49');
 if(use){
  const ask=modWorldPrices.openingAsk49(w,club,w.teams[owner],p);
  use.hidden=ask==null;
  if(ask!=null){
   use.textContent='Vul vraagprijs in';
   use.setAttribute('aria-label','Vul de vraagprijs van '+cash(ask)+' in als bod');
   use.onclick=()=>{bid.value=String(ask*1000);update(false)};
  }
 }
 const fill=sheet.querySelector('#staffDraft49');
 if(fill)fill.onclick=()=>{
  const plan=modUiAnalysis.comparisonTerms49(w,w.teams[owner],p,modWorldRecruitment.report9(w,club,p));
  if(plan.offered||plan.locked||!Number.isFinite(plan.total))return;
  years.value=String(plan.years);
  bid.value=String(plan.transfer*1000);
  sheet.querySelector('#sign28').value=String(plan.sign*1000);
  sheet.querySelector('#weekly17').value=String(Math.round(plan.weekly*1000));
  update(false);
  sheet.querySelector('#fixedTerms')?.scrollIntoView({block:'nearest'});
 };
 bid.oninput=()=>update(false);
 const resale=sheet.querySelector('#resale');
 if(resale)resale.onchange=()=>update(false);
 const timing=sheet.querySelector('#today14');
 if(timing)timing.onchange=()=>update(false);
 showLoan46(sheet,w,owner,p);
}
function showLoan46(sheet,w,owner,p){
 const club=w.teams[w.club],select=sheet.querySelector('#loanshare');
 if(select){
  const option=sheet.querySelector('#buyoption');const update=()=>{const t=loanTerms(w,owner,p.id,+select.value,option.value!=='no');
   if(!t){
    bind27(w,null,null,p,+select.value,option.value!=='no',2,sheet.querySelector('[data-act^="borrow:"]'),true);
    sheet.querySelector('#loanpreview').textContent='Geen huurakkoord tegen deze voorwaarden.';
    return;
   }
   bind27(w,w.teams[owner],club,p,t.share,option.value!=='no',2,sheet.querySelector('[data-act^="borrow:"]'),false,t);
  };select.onchange=option.onchange=update;update();
 }
}

return {pausedPact49,exitText49,refundRule49,loanPurchase49,showPlan49,bidPayment49,paymentLines49,termChoice49,staffButton49,ticketNote,squadOutlook,offerStart,showLoan46,groupOffers44,loanChoice42,shortLoan42,returnDate42,bidClause42,shortTerm42,counterPlan42,optionPlan42,inputs27,bind27,read27,grade20,guess20,scouting20,knowledgeBasis49,knowledge20,flags20,signed20,contractControls,loanControls,showCost,terms17,listen17,mood17,request14,response14,projectedCash14,timingCost14};
})();
