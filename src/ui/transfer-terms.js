// ui/transfer-terms.js
const modUiTransferTerms=(()=>{
const {budgetForecast}=modWorldFinance;
const {options,esc}=modUiShared;
const {contractQuote}=modWorldDeals;
const {cash}=modUiShared;
const {availablePlaces,loanTerms}=modWorldLoans;
const {wage}=modCorePlayers;
const {roles17,target17,states17,rate17}=modWorldDeals;
const {scouting20,guess20,survey21}=modWorldMarket;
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
 const [a,b]=guess20(w,p,k);
 return a===b?a:a+'–'+b
}
function advice21(w,p,n,focus){
 const t=w.teams[w.club],need=modWorldRecruitment.recruitmentNeed(t);
 const report=modWorldRecruitment.report9(w,t,p),impact=modWorldRecruitment.impact42(w,t,report);
 const {latest,gain,full}=survey21(w,p);
 const measurements=(p.life20?.detail21||[]).filter(row=>row[0]===w.year),sum=i=>measurements.reduce((v,row)=>v+row[i],0);
 const games=sum(3),minutes=modCoreMatchStats.addMinutes21(0,sum(5)/10);
 const graded=games-measurements.reduce((v,row)=>v+(row[24]||0),0),form=graded?'In '+graded+' gemeten duels dit seizoen haalde hij gemiddeld '+(sum(19)/graded/10).toFixed(1).replace('.',',')+' in '+modCoreMatchStats.minuteText21(minutes,270)+' minuten. '+(minutes<270?'Te weinig minuten voor een oordeel over zijn vorm.':''):'Dit seizoen zijn er nog geen beoordelingen. Of hij dit niveau vasthoudt, weet ik nog niet.';
 const health=w.nationalCamp?.members?.[p.id]?'Hij is op interlandreis.':p.injuredUntil>w.day?'Nog geen medische vrijgave.':'';
 const source=!latest?'Eerste indruk, nog geen opdracht afgerond.':!gain?'Ons oude rapport is verlopen.':latest.year<w.year?'Ons laatste rapport uit seizoen '+latest.year+' is verouderd.':full?'Dit seizoen persoonlijk gevolgd.':'Gevonden via een brede zoekopdracht.';
 const orders=talent29.orders42(w);
 const next=orders.some(o=>o.target20===p.id)?'Ik volg hem nu.':orders.length>=talent29.capacity42(t)?'Alle scouts zijn al op pad.':full||n>=97||w.finished||w.day>=end16(w)?'':'Gericht volgen geeft een preciezere schatting.';
 const question=(label,answer)=>'<details><summary>'+label+'</summary><small>'+esc(answer)+'</small></details>';
 const attr=focus||latest?.attr21||need.attr,[lo,hi]=guess20(w,p,attr,n);
 const trait={power:'schotkracht',aim:'precisie',mass:'massa',stamina:'conditie'}[attr];
 const call=impact.vacancy?'Hij kan een open basisplaats invullen.':
  impact.displaced?'Hij kan de basis halen. '+impact.displaced.name+' zou dan naar de bank gaan.':
  impact.successor>0||impact.nextVacancy?'Vooral een kandidaat voor een plek die na dit seizoen vrijkomt.':
  impact.bench>0?'Ik zie een rol als invaller of in de rotatie.':'Hij krijgt stevige concurrentie voor zijn plek.';
 const club=Object.values(w.teams).find(c=>c.roster.includes(p))||modWorldAbroad.schools42(w).find(c=>c.roster.includes(p));
 const terms=modWorldDeals.proposal(w,t,p,club);
 const rental=p.loan?.end42!=null?'Hij is verhuurd tot '+returnDate42(w,p)+'. Bekijk dan of hij een voorcontract wil bespreken.':'Hij is verhuurd. Bekijk zijn situatie na het seizoen opnieuw.';
 const feasible=modWorldMarket.agreement14(w,p)?'Zijn overstap ligt al vast.':p.loan?rental:!terms?.willing?'Ik schat zijn interesse laag in. '+(terms?.reason||''):club&&!club.outside42&&!modWorldDeals.sellerOpen11(w,club,p,t)?'Zijn club kan hem nu niet missen.':(terms.need?'Hij lijkt open te staan voor een overstap.':'Er lijkt ruimte voor een gesprek.')+(club&&modCorePlayers.value(report)>t.cash?' Zijn geschatte waarde ligt boven onze kas.':!club?' Ook zonder transfersom moet je rekening houden met tekengeld.':' Een akkoord met zijn club is nog onzeker.');
 const evidence=call+' Geschatte '+trait+' '+lo+'–'+hi+'.';
 return '<div class="advice21">'+question('Past hij in onze basis?',evidence+' '+health)+question('Hoe zeker ben je?',source+' Groei hangt ook af van minuten, training en herstel. '+next)+question('Hoe speelt hij?',form)+question('Is hij haalbaar?',feasible)+'</div>'
}
function knowledge20(w,p,focus){
 const n=scouting20(w,p),own=w.teams[w.club].roster.includes(p),m=p.mood17;
 if(!w.globe20||!p.id)return '';
 const t=w.teams[w.club],source=own?t:w.teams[p.mood17?.club];
 const europe=modWorldDeals.europe41(w,t,p,source,!!source&&!own&&modWorldMarket.deferred14(w,source.id));
 const level=modWorldDeals.league41(w,t,p,source);
 const wishes=[level,europe].map(x=>x.reason||((own||n>=48)?x.label:'')).filter(Boolean);
 const personality=n>=48?modWorldDeals.character20(p):'Persoonlijkheid nog onbekend';
 const forecast=modWorldRecruitment.minutes42(w,t,own?p:modWorldRecruitment.report9(w,t,p),own?m?.role:undefined);
 const role=modWorldDeals.roles17[forecast.role];
 const minutes=forecast.games?'Minutenraming '+Math.round(100*forecast.share)+'% · '+Math.round(forecast.minutes)+' min in '+forecast.games+' duels':'Geen verwachte speelminuten in het programma';
 return '<div class="report20"><strong>'+(own?'Spelersdossier':'Scoutingsrapport · '+Math.round(n)+'%')+'</strong><small>'+personality+'</small>'+
 (w.unemployed20?'':wishes.map(label=>'<small>'+esc(label)+'</small>').join(''))+
 (own?'':'<small>Verwachte rol · '+role+'<br>Geschatte rating '+grade20(w,p,'rating')+' · potentieel '+grade20(w,p,'potential')+'</small>')+
 (w.unemployed20?'':'<small>'+minutes+'</small>')+
 (own||w.unemployed20?'':advice21(w,p,n,focus))+(own&&m?.request?'<small>Verzoek · '+m.request+'</small>':'')+
 (own&&m?.raise?'<small>Wil bij verlenging een grotere rol.</small>':'')+
 (own&&m?.promise20?'<small>'+esc(modWorldDeals.relations21.label[m.promise20.kind]||'Speeltijd')+(m.promise20.left?' · nog '+modUiShared.quantity(m.promise20.left,'duel'):'')+'</small>':'')+
 '<div class="actions">'+(own?'':modUiShared.btn('story20:'+p.id,'Loopbaan','tiny'))+
 (!own&&!w.finished&&!w.unemployed20&&w.day<end16(w)&&talent29.orders42(w).length<talent29.capacity42(w.teams[w.club])&&!talent29.orders42(w).some(o=>o.target20===p.id)&&n<97&&!survey21(w,p).full?modUiShared.btn('observe20:'+p.id,survey21(w,p).latest?'Opnieuw bekijken':'Laat scouten','tiny'):'')+
 (w.teams[w.club].roster.some(x=>x.id===p.id)&&!w.unemployed20&&modWorldDeals.world42(w)===w?modUiShared.btn('talk20:'+esc(p.id),'Gesprek','primary'):'')+'</div></div>'
}

function flags20(){
 const sheet=document.querySelector('#sheet');
 const f=Object.fromEntries([...sheet.querySelectorAll('[data-clause20]')].map(e=>[e.dataset.clause20,e.checked]));
 if(!f.step42)delete f.step42;
 const signing=sheet.querySelector('#sign28');
 if(signing?.value)f.sign28=signing.valueAsNumber/1000;
 for(const field of sheet.querySelectorAll('[data-price42]')){
  const key=field.dataset.price42;
  if(f[key]&&(field.value!==''||field.validity.badInput)){
   f[key==='extra'?'extra':field.id]=field.validity.valid&&field.valueAsNumber>0?field.valueAsNumber/1000:NaN;
  }
 }
 for(const field of sheet.querySelectorAll('[data-bonus34]')){
  const key=field.dataset.bonus34;
  if(f[key]&&field.value!=='')f[key]=field.valueAsNumber>0?field.valueAsNumber/1000:NaN;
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
 const x=modWorldDeals.options20(w,t,p,{appearance:true,promotion:true,goal28:true,title28:true,europe28:true});
 const rows=[
  ['goal28','Doelpuntenpremie',cash(x.goal28)+' per doelpunt in clubduels'],
  ['title28','Divisietitel',cash(x.title28)],['europe28','Europese kwalificatie',cash(x.europe28)],
  ['appearance','Vanaf 20 minuten',cash(x.appearance)+' per duel'],promote&&['promotion','Promotiepremie',cash(x.promotion)],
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
   (attr?'<label class="price28" hidden>'+title+' (€)<input '+attr+' type="number" step="1000" min="1000" inputmode="numeric" placeholder="'+(id?'Voorstel':cash(x[key]))+'"></label>':'');
 }
 return (owner===t.id&&!p.loan&&!w.custom?stepOffer42(p):'')+
  '<details class="clauses20 terms28"><summary>Bonussen en clausules</summary>'+
  rows.filter(Boolean).map(row).join('')+
  '<small>Premies per duel en goal gelden ook tijdens verhuur en komen voor rekening van de werkgever.</small></details>';

}
function signed20(p){
 const x=p.terms20;if(!x||p.loan)return '';
 const parts=[x.goal28&&cash(x.goal28)+' per goal',x.title28&&cash(x.title28)+' bij divisietitel',x.europe28&&cash(x.europe28)+' bij Europees ticket',x.appearance&&cash(x.appearance)+' vanaf 20 min',x.promotion&&cash(x.promotion)+' bij promotie',x.release&&'Degradatieclausule '+(p.exit20?cash(p.exit20)+' actief':x.dropPrice42?cash(x.dropPrice42):'75% van de marktwaarde bij degradatie'),x.adjust&&'Loon ±12% bij klassewissel',x.buyout&&'Afkoop '+cash(x.buyout),x.extend&&'Cluboptie +1 jaar'].filter(Boolean);
 const promise=x.stepBroken42===true?
  'De club heeft deze afspraak al eens geschonden. De speler rekent nog steeds op medewerking bij een serieus, passend bod.':
  'De club heeft medewerking beloofd bij een serieus, passend bod. Een gebroken belofte schaadt het vertrouwen.';
 const step=x.step42===true?'<div class="clauses20" id="signedStep42"><p><b>'+stepLabel42+'</b><small>'+promise+' De speler kan zelf weigeren.</small></p>'+stepDetail42+'</div>':'';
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
  const seller=w.teams[o.owner],p=(seller?.roster||w.free).find(p=>p.id===o.id);
  if(!p)continue;
  offers.push({seller,p,fee:o.bid,deal:{willing:true,options20:modWorldDeals.options20(w,t,p,o.flags),weekly:o.week17,fee:o.signing||0,years:o.years},
    due:o.freeUntil42??o.transferUntil42??o.due});
 }
 if(!offers.length||modWorldRecruitment.entryGap44(w,t)===0)return '';
 const q=modWorldRecruitment.package44(w,t,offers);
 const names=offers.map(x=>esc(x.p.name)+' · dag '+x.due).join(', ');
 const detail=q.ids?'<p>Bij ondertekening inclusief tekengeld · '+q.payments.map(x=>'dag '+x.day+' '+cash(x.fee)).join(', ')+
   '. Volgend seizoen '+cash(q.instalment)+(q.promotion?' en bij promotie '+cash(q.promotion)+' aan de verkopers':'')+
   '.</p><p>Extra loon '+cash(q.weekly)+' per week. Op de eerste betaaldag '+cash(q.firstPay)+
   '.</p><p>Ruimte na de eerste betaling op dag '+q.day+' <b>'+cash(q.room)+'</b>. '+
   'Verwacht saldo aan het eind van het seizoen '+cash(q.cash)+'. Zonder deelname en bij tegenvallers '+cash(q.withoutEntry)+'.</p>':'';
 return '<details class="entryCash43"><summary>'+ (offers.length===1?'Als het open bod slaagt':'Als alle '+offers.length+' open biedingen slagen')+'</summary>'+
  '<p>'+names+'.</p>'+detail+'<p>'+esc(q.reason||q.warning||'De gezamenlijke raming past binnen de huidige ruimte.')+
  ' Alleen onvoorwaardelijke biedingen op de binnenlandse markt en vrije spelers. Geen akkoord of reservering. Bij een weigering kan deelname vervallen.</p></details>';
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
function offerStart(w,p,owner){
 const club=w.teams[owner],renew=owner===w.club;
 const price=club&&!renew?modWorldPrices.publicAsk42(w,club,p):null;
 const source=renew?modWorldDeals.roles17[p.mood17?.role]||'Vrij':club?club.name:'Transfervrij';
 const detail=renew?'Nu '+cash(wage(p))+' per week · rating '+modCorePlayers.overall(p):
  !club?'Geen transfersom':price!=null?'Vraagprijs club '+cash(price):'Geen openbare vraagprijs';
 const jump=(id,text)=>'<button type="button" id="'+id+'">'+text+'</button>';
 return '<section class="offerDesk"><div class="offerPerson">'+(club?modUiShared.crest(club):'')+
  '<span><b>'+esc(source)+'</b><small>'+detail+'</small></span></div>'+
  '<div id="agentQuote"></div><div class="offerChoices">'+
  (renew?'':jump('skip17',club?'Naar bod':'Naar contract'))+
  jump('focusPay','Loon')+jump('talkJump','Bespreken')+'</div></section>';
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
  (!renew&&amount?.type!=='hidden'?row('Transfersom nu',price-next):'')+
  row('Tekengeld',offer.fee)+row('Direct te betalen',payment,'payTotal')+
  row('Kas na betaling',remaining,remaining<0?'belowZero':'')+
  (next?row('Later te betalen',next):'')+row('Loon per volledig seizoen',weekly*52)+
  '<small>Exclusief premies en andere lopende kosten.</small>';
}
function terms17(w,p,owner){
 const t=w.teams[w.club],role=t.id===owner&&p.mood17?p.mood17.role:modWorldRecruitment.minutes42(w,t,modWorldRecruitment.report9(w,t,p),undefined,t.id!==owner&&modWorldMarket.deferred14(w,owner)?'next':undefined).role;
 const opts=roles17.map((name,i)=>[String(i),name+' · '+Math.round(100*target17[i])+'%']).filter(([i])=>+i>1||p.age<=22||+i===role);
 const steps=[0,5,10,15].map(n=>'<button type="button" '+(!n?'id="ask17" ':'')+'data-pay-less="'+n+'">'+(n?'−'+n+'%':'Eis')+'</button>').join('');
 return '<div class="terms17"><label class="pledge8">Rol en speeltijd<span class="pick8"><span aria-hidden="true"><b id="chosen8"></b><small id="share8"></small></span><select id="role17">'+options(opts,String(role))+'</select></span></label>'+
  '<small id="agent17" aria-live="polite"></small>'+
  '<label>Jouw weekloon (€)<input type="number" step="1" min="1" inputmode="numeric" id="weekly17"></label>'+
  '<div class="paySteps" role="group" aria-label="Weekloon invullen vanaf de looneis">'+steps+'</div>'+
  '<label>Tekengeld (€)<input id="sign28" type="number" step="1000" min="0" inputmode="numeric" placeholder="Voorstel zaakwaarnemer"></label>'+
  '<small>In stappen van € 1.000. Leeg laten neemt het voorstel over.</small>'+
  '<details class="wageScale"><summary>Loon per maand en seizoen</summary><div id="salaryRange11" aria-live="polite"></div></details></div>'+
  clauses20(w,t,p,owner)+'<small id="clauseRisk45" class="warning17" aria-live="polite" hidden></small>'+
  '<div class="fixedTerms" id="fixedTerms"></div><div id="contractPlan42"></div>'+modUiPlayerDialogue.panel()+(owner===t.id?'':shortTerm42(w,t));
}
function listen17(sheet,w,p,owner,years,refresh){
 const role=sheet.querySelector('#role17'),pay=sheet.querySelector('#weekly17'),msg=sheet.querySelector('#agent17');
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
  sheet.querySelector('#chosen8').textContent=roles17[+role.value];
  sheet.querySelector('#share8').textContent=Math.round(100*target17[+role.value])+'% van de speeltijd';
  // Use the entire offer, even when only half is due today. A restored
  // or explicitly entered release amount stays fixed as the bid changes.
  const fee=transfer?(input?Number(input.value)/1000:counter?.ask):0;
  const amount=Number.isSafeInteger(fee)&&fee>0?fee:0;
  const t=w.teams[w.club],f=flags20(),base=modWorldDeals.proposal(w,t,p,w.teams[owner],+years.value,+role.value);
  const q=modWorldDeals.negotiate20(w,t,p,base,f,amount);
  const x=q?.options20,loss=amount+(q?.fee||0)-(x?.buyout||0),drop=amount+(q?.fee||0)-(x?.dropPrice42||0);
  const warnings=[];
  if(amount&&x?.buyout&&loss>0)warnings.push('Bij afkoop voor '+cash(x.buyout)+' ontvang je '+cash(loss)+' minder dan je betaalt aan transfersom en tekengeld.');
  if(amount&&x?.dropPrice42&&drop>0&&(!x.buyout||drop>loss))warnings.push('Bij degradatie kan hij voor '+cash(x.dropPrice42)+' weg. Dat is '+cash(drop)+' minder dan transfersom en tekengeld samen.');
  risk.textContent=warnings.join(' ');risk.hidden=!warnings.length;
  for(const field of sheet.querySelectorAll('[data-price42]')){
   const key=field.dataset.price42;
   field.closest('label').hidden=!sheet.querySelector('[data-clause20="'+key+'"]').checked;
   const amount=q?.options20?.[key==='release'?'dropPrice42':key];
   if(amount&&field.value==='')field.placeholder=cash(amount);
  }
  const step=sheet.querySelector('#stepDetails42');
  if(step)step.hidden=f.step42==null;
  for(const field of sheet.querySelectorAll('[data-bonus34]')){
   field.closest('label').hidden=!sheet.querySelector('[data-clause20="'+field.dataset.bonus34+'"]').checked;
  }
  const submit=sheet.querySelector('[data-act^="makebid:"],[data-act^="signrenew:"],[data-act^="sendpackage34:"],[data-act^="desk22:send:"]');
  const planning=sheet.querySelector('#contractPlan42');
  if(planning)planning.textContent='';
  if(!q){
   msg.textContent='Controleer de premies, het tekengeld en de afkoopsom. Gebruik hele duizenden euro’s.';
   if(quote)quote.textContent='Controleer je invoer';
   for(const action of steps)action.disabled=true;
   for(const key of ['#salaryRange11','#renewquote','#reply17','#costpreview']){
    const el=sheet.querySelector(key);if(el)el.textContent='';
   }
   contractFigures(sheet,t,null);
   msg.className='warning17';submit.disabled=true;talk.draw(null,0);return
  }
  if(reset)pay.value=Math.round(q.weekly*1000);
  modUiShared.showEuros42(sheet);
  const seller=w.teams[owner];
  const closed=owner!==w.club&&seller&&!modWorldDeals.sellerOpen11(w,seller,p,t);
  const cover=owner!==w.club&&seller&&!closed&&modWorldPrices.terms28(w,seller,p,0,t).replace;
  const reason=closed?'Zijn club wil hem nu niet laten gaan zonder vervanger.':q.reason;
  const agent=modWorldDeals.agent28(w,t,p);
  sheet.querySelector('#sign28').placeholder=cash(base.fee);
  if(quote)quote.innerHTML=reason?'<small>Zaakwaarnemer</small><b>'+esc(reason)+'</b>':
   '<span><small>Looneis per week</small><strong>'+cash(q.weekly)+'</strong></span>'+
   '<span><small>'+(f.sign28!=null?'Jouw tekengeld':'Tekengeld')+'</small><b>'+cash(q.fee)+'</b></span>';
  for(const action of steps){
   const less=+action.dataset.payLess;
   const euros=Math.round(Math.round(q.weekly*1000)*(100-less)/100);
   action.disabled=!(euros>0);
   action.setAttribute('aria-label',(less?less+'% lager':reason?'Voorstel overnemen':'Eis overnemen')+' · '+cash(euros/1000)+' per week');
   action.setAttribute('aria-pressed',String(pay.valueAsNumber===euros));
   if(!less)action.textContent=reason?'Basis':'Eis';
   action.onclick=()=>{pay.value=euros;update(false)};
  }
  const target=agent.offers?'Er ligt ook een ander voorstel. ':agent.interest.length?'Ook gevolgd door '+agent.interest.slice(0,3).map(id=>w.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||id).join(', ')+'. ':'';
  const title=(cover?'De verkoper wil eerst een vervanger. Je kunt alvast bieden. ':'')+'Zaakwaarnemer · Hij hecht vooral aan '+agent.priority+'. '+target;
  const intro=q.renew?'':q.settled?'Hij zit goed en wil er financieel op vooruitgaan. ':q.need?'Hij staat open voor een nieuwe kans. ':'';
  msg.textContent=title+(reason||intro+'Hij vraagt '+cash(q.weekly)+' per week. Met deze rol verwacht hij gemiddeld '+Math.round(target17[q.role]*90)+' minuten per duel.');
  const estimate=modWorldRecruitment.minutes42(w,t,t.id===owner?p:modWorldRecruitment.report9(w,t,p),q.role,t.id!==owner&&modWorldMarket.deferred14(w,owner)?'next':undefined);
  msg.textContent+=' Staframing '+Math.round(100*estimate.share)+'% van de speeltijd.';
  if(reason&&step&&q.stepReview42)msg.textContent+=step.hidden?' Je kunt beloven mee te werken aan een stap hoger.':' Deze toezegging alleen is onvoldoende om hem te overtuigen.';
  msg.className=reason?'warning17':'';
  const weekly=pay.validity.valid?Math.round(Number(pay.value))/1000:0;
  sheet.querySelector('#salaryRange11').innerHTML=modUiLicensing.scale11(weekly*52);
  if(planning&&t.id===owner)planning.innerHTML=modUiAccounts.commitment42(w,t,p,{...q,weekly,renew:true});
  contractFigures(sheet,t,q,weekly,fee,f.split,owner===t.id);
  refresh(q,weekly,reason);
  talk.draw(q,weekly);
 }
 for(const el of sheet.querySelectorAll('[data-clause20]'))el.onchange=()=>update(false);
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
function inputs27(){
 return '<fieldset class="pact27"><legend>Huurafspraken</legend>'+
 '<label>Wie mag tussentijds stoppen?<select id="right27">'+options(modWorldLoans.labels27.map((label,i)=>[String(i),label]),'0')+'</select></label>'+
 '<label>Speelbelofte (% inzetbare minuten)<input type="number" inputmode="numeric" min="0" max="100" step="1" id="goal27"></label>'+
 '<small>0 betekent geen belofte. Blessures, schorsingen en interlandverplichtingen tellen niet mee.</small>'+
 '<div id="buyTerms42" hidden><label>Wanneer verplicht overnemen?<select id="trigger42">'+options(Object.entries(modWorldLoans.triggers42),'date')+'</select></label>'+
 '<label hidden>Officiële deelnames<input id="games42" type="number" min="1" value="1" inputmode="numeric"></label>'+
 '<label>Zekerheid voor de verkoper<select id="security42">'+options(Object.entries(modWorldLoans.security42),'none')+'</select></label>'+
 '<label>Restant<select id="split42">'+options([['no','Bij overname'],['yes','50% koop · 50% dag 1 erna']],'no')+'</select></label></div>'+
 '<div id="exitTerms42"><label>Terugbetaling huursom<select id="refund42">'+options(Object.entries(modWorldLoans.returns42),'legacy')+'</select></label>'+
 '<label>Vergoeding door opzegger (€)<input type="number" id="penalty42" min="0" step="1000" inputmode="numeric" value="0"></label>'+
 '<label>Extra voorwaarde<select id="cause42">'+options([['any','Geen'],['minutes','Terughalen bij te weinig speeltijd'],['injuries','Terughalen bij eigen blessures'],['poor','Terugsturen bij terugval of te weinig minuten']],'any')+'</select></label></div>'+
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
  else Object.assign(q,{refund42:read('refund42').value,penalty42:read('penalty42').valueAsNumber/1000,cause42:read('cause42').value});
  for(const k of ['fee28','price28']){
   const input=document.querySelector('#'+k);
   if(input&&!input.disabled&&input.value!=='')q[k]=input.valueAsNumber/1000;
  }
 }
 return q;
}
function bind27(w,parent,t,p,share,option,side,submit,blocked=false,quote=null){
 const el=document.querySelector('#right27'),field=document.querySelector('#goal27'),output=document.querySelector('#quote27');
 if(!el||!field||!submit)return;
 const planning=document.querySelector('#rentPlan42');
 if(planning)planning.textContent='';
 if(!parent||!t){
  el.onchange=field.oninput=null;output.textContent='Geen huurvoorstel beschikbaar.';submit.disabled=true;return;
 }
 const propose=custom=>modWorldLoans.offer27(w,parent,t,p,share,option,custom,side);
 const initial=propose(null);
 const mode=document.querySelector('#buyoption,#saleoption')?.value;
 const pair=parent.id+'/'+t.id;
 const must=mode==='must';
 if(mode&&!document.querySelector('#fee28')){
  output.insertAdjacentHTML('beforebegin','<label class="price28">Huursom (€)<input id="fee28" type="number" step="1000" min="0" inputmode="numeric"></label><label class="price28">Koopsom (€)<input id="price28" type="number" step="1000" min="1000" inputmode="numeric"></label><small>Bedragen in hele duizenden. Laat leeg voor de voorgestelde prijs.</small>');
 }
 if(el.dataset.pair!==pair){
  el.dataset.pair=pair;el.value=String(initial.rights);field.value=String(initial.goal);
 }
 const update=()=>{
  const custom=read27(),q=propose(custom);
  document.querySelector('#buyTerms42').hidden=!must;
  document.querySelector('#games42').parentElement.hidden=custom.trigger42!=='games';
  document.querySelector('#exitTerms42').hidden=must;
  const summary=document.querySelector('#loanpreview');
  if(summary)summary.textContent='';
  if(planning)planning.textContent='';
  const info=output.nextElementSibling;
  if(mode&&info?.tagName==='SMALL')info.hidden=must;
  if(mode&&quote&&q.ok){
   const agreed17=quote.agreed17||(option?modWorldLoans.optionDeal14(w,t,p,parent):null);
   const deal=modWorldLoans.priced28(w,t,p,{...quote,agreed17,owner:parent.id},custom,side);
   const consent=deal&&modWorldLoans.loanPermit11(w,t,p,deal);
   const total=deal?modWorldLoans.upfront42(deal):0;
   if(planning&&deal){
    const end=deal.end42??(p.contract===1?modWorldLoans.halfLoanEnd42(w):null);
    const weeks=52*(deal.must28?modWorldDeals.portion11(w,modWorldLoans.optionDay14(w))-modWorldDeals.portion11(w):modWorldLoans.remaining42(w,p));
    const totalWage=weeks*wage(p)*(side===2?share:1-share);
    const gap=end!=null?'Vanaf '+modWorldCareer.dateLabel(w,end)+' betaalt de verhuurder weer het hele loon.':
     must?modWorldLoans.triggers42[deal.purchase42.trigger]+(deal.purchase42.games?' ('+deal.purchase42.games+')':'')+'.':(side===2?'Na terugkeer blijven bij de huurclub '+modWorldRecruitment.squad42(w,t,1).available+' spelers inzetbaar.':'De speler komt bij de jaarovergang terug.')+(option?' Bij lichten van de optie wordt de overstap definitief.':'');
    const decision=side===2&&q.blocked?'Minder uitzicht op minuten voor '+esc(q.blocked)+'.':side===1&&q.standby>0?'Bij uitval verlies je een beschikbare vervanger.':'';
    planning.innerHTML='<div class="loanDecision42"><b>'+Math.round(100*q.chance)+'% van de minuten verwacht</b><small>Eigen loonlast tot teruggave of overname '+cash(totalWage)+
      '. '+gap+' '+decision+'</small></div>'+
      (side===2?modUiAccounts.commitment42(w,t,p,modWorldLoans.budget42(deal)):'');
   }
   if(!deal||!consent?.ok){
    q.ok=false;q.reason=consent?.reason||(!deal?'Geen akkoord over prijs of zekerheid. Controleer de prestatie, afronding en het depot.':'Er is onvoldoende geld voor de verplichtingen.');
   }else{
    if(summary){
     const weekly=wage(p)* (side===2?share:1-share);
     summary.className='muted';
     summary.textContent=(deal.fee?'Huursom '+cash(deal.fee):'Zonder huursom')+
      ' · jouw loonlast '+cash(weekly)+'/week'+(option?' · '+(must?'verplichte koop ':'koopoptie ')+cash(deal.option):p.contract===1?'':' · terugkeer bij seizoenswisseling');
    }
    q.detail='In de clubkas na betaling '+cash(side===2?t.cash-total:parent.cash+deal.fee+(deal.purchase42?.advance||0))+'. '+
     (must?'Vooruit '+cash(deal.purchase42.advance)+' · depot '+cash(deal.purchase42.deposit)+' · bij koop '+cash(modWorldLoans.due42(deal)-deal.purchase42.later)+
      ' · op dag 1 van het nieuwe seizoen '+cash(deal.purchase42.later)+'. Als de voorwaarde uitblijft komt het voorschot en depot vrij. Geen opzegrecht. ':'')+
     (option&&agreed17?(must?'Overname':'Koop mogelijk')+' vanaf '+modWorldCareer.dateLabel(w,modWorldLoans.optionDay14(w))+
      ' voor '+cash(deal.option)+' zonder extra tekengeld. Contract voor '+modUiShared.quantity(agreed17.years,'seizoen','seizoenen')+' als '+roles17[agreed17.role]+' voor '+cash(agreed17.weekly)+'/wk.':'');
   }
  }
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
  fee.oninput=price.oninput=update;price.disabled=price.parentElement.hidden=!option;
  if(must){if(!el.disabled)el.dataset.was=el.value;el.value='0'}
  else if(el.disabled)el.value=el.dataset.was||'0';
  el.disabled=must;
  for(const entry of document.querySelectorAll('#exitTerms42 select,#buyTerms42 select,#games42,#penalty42'))entry.onchange=entry.oninput=update;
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
 const message=owner==='free'&&due>w.day?
  'Eerste reactie uiterlijk '+date(due)+' · bod maximaal geldig t/m '+date(expires)+'. De speler kan eerder beslissen.':
  (due===w.day?'Directe beoordeling na versturen':'Reactie rond '+date(due))+' · bod geldig t/m '+date(expires);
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
function counterPlan42(w,t,o,changes={}){
 if(o.state!=='counter')return '';
 const p=(w.teams[o.owner]?.roster||w.free).find(x=>x.id===o.id);
 const price=changes.price??o.ask,weekly=changes.weekly??o.personal17??o.week17;
 if(!p||weekly<=0||weekly>100000||!Number.isSafeInteger(price)||price<0)return '';
 const instalment=o.flags?.split?Math.floor(price/2):0;
 const options20=changes.options20??modWorldDeals.options20(w,t,p,o.flags);
 return modUiAccounts.commitment42(w,t,p,{years:changes.years??o.years,weekly,options20,instalment,
  fee:price-instalment+(changes.fee??o.signing??0),start:modWorldMarket.deferred14(w,o.owner)?164:w.day});
}
function optionPlan42(w,t,p){
 if(w.finished||modWorldMarket.agreement14(w,p))return '';
 const l=p.loan;
 if(l){
  if(l.option==null||l.must28||l.purchase42||w.day<modWorldLoans.optionDay14(w))return '';
  return modUiAccounts.commitment42(w,t,p,{years:3,weekly:wage(p),...l.agreed17,fee:l.option,relief:52*wage(p)*(l.share??1)});
 }
 if(!p.terms20?.extend||p.contract>=4)return '';
 return modUiAccounts.commitment42(w,t,p,{renew:true,years:p.contract+1,weekly:wage(p),
  options20:{...p.terms20,extend:false,extra:0}});
}
function showCost(sheet,w,owner,p){
 const club=w.teams[w.club],bid=sheet.querySelector('#amount'),years=sheet.querySelector('#deallength');
 const closing=projectedCash14(w,club);
 const update=listen17(sheet,w,p,owner,years,(q,weekly,reason)=>{
  const amount=Number(bid.value)/1000;
  if((bid.type!=='hidden'&&(!bid.value||!bid.validity.valid))||!Number.isSafeInteger(amount)||!weekly||weekly>100000){
   const el=sheet.querySelector('#costpreview');
   el.textContent=!weekly||weekly>100000?'Vul een geldig weekloon in hele euro’s in.':'Vul het bod aan de club in hele duizenden euro’s in.';
   el.className='warning17';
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
  const warn=!Number.isSafeInteger(amount)?'Bied in hele duizenden euro’s.':owner!=='free'&&amount>=release&&f.split?'Een afkoopsom wordt ineens betaald.':weekly<=0||weekly>100000||amount<0?'Controleer je bod.':!consent.ok?consent.reason:!modWorldDeals.withinOwner21(club,amount,weekly,w)?'Dit bod overschrijdt het bestuursbudget.':f.dependent?'':!modWorldFinance.sustainableSigning(w,club,{...p,week17:weekly},now+q.fee+due,0,modWorldMarket.deferred14(w,owner)?164:w.day,undefined,{...q,weekly,instalment:amount-now})?explain:'';
  const submit=sheet.querySelector('[data-act^="makebid:"],[data-act^="desk22:send:"]');submit.disabled=!!(reason||warn);
  const el=sheet.querySelector('#costpreview');
  const scheduled=modWorldMarket.deferred14(w,owner);
  const fast=sheet.querySelector('#today14');
  if(fast&&modWorldMarket.bidDates14(w,owner,false,p.id).due===w.day)fast.closest('.clauses20').hidden=true;
  el.textContent=(club.pending22?'De loonruimte gaat uit van toekomstige toelating. Tot die tijd ontbreken competitie-inkomsten. ':'')+(f.split?'Op dag 1 van het volgende seizoen volgt '+cash(amount-now)+'. Inclusief eerdere termijnen is '+cash(reserved)+' verschuldigd. ':'')+(f.dependent?'Onder voorbehoud van dekking · ':'')+((remaining<0&&!warn&&!f.dependent)?'De club komt rood te staan en betaalt daar rente over. ':'')+(warn?warn+' ':'')+(scheduled?timingCost14(sheet,w,owner,now,q.fee,start,p.id):'Tekengeld '+cash(q.fee)+' · ')+'Je betaalt bij akkoord '+cash(now+q.fee)+'. Daarna staat er in de clubkas '+cash(remaining)+closing(club.cash-remaining,weekly,start,planning);
  const planBox=sheet.querySelector('#contractPlan42');
  if(planBox)planBox.innerHTML=planning?modUiAccounts.commitment42(w,club,p,terms,planning):'';
  const fullYears=q.years+(start>=164?1:0);
  const weeks=52*(fullYears-modWorldDeals.portion11(w,start));
  el.textContent+=' · Je biedt '+cash(weekly)+' per week en betaalt '+cash(52*weekly)+' per volledig seizoen. Transfersom, tekengeld en vast loon samen voor de hele looptijd '+cash(amount+q.fee+weekly*weeks)+' bij gelijk loon, exclusief variabele premies.';
  if(q.options20?.extra)el.textContent+=' Bij promotie betaal je daarnaast '+cash(q.options20.extra)+' aan de verkoper.';
  el.className=warn?'warning17':'muted';
 });
 bid.oninput=()=>update(false);
 const timing=sheet.querySelector('#today14');
 if(timing)timing.onchange=()=>update(false);
 const select=sheet.querySelector('#loanshare');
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

return {offerStart,groupOffers44,loanChoice42,shortLoan42,returnDate42,bidClause42,shortTerm42,counterPlan42,optionPlan42,inputs27,bind27,read27,grade20,guess20,scouting20,knowledge20,flags20,signed20,contractControls,loanControls,showCost,terms17,listen17,mood17,request14,response14,projectedCash14,timingCost14};
})();
