function findTenants49(t,p){
 const L=modWorldLoans,listed=L.advertised49(w,t,p);
 return listed||L.canLend29(w,t,p)?btn('loanout:'+p.id,listed?'Op huurlijst · Huurclubs zoeken':'Huurclubs zoeken'):'';
}
function rentListing49(t,p){
 const L=modWorldLoans,listed=L.advertised49(w,t,p);
 if(w.custom||w.finished||!modWorldDeals.controls42(w,t)||!listed&&
    (!windowOpen(w)||t.withdrawn22===w.year||!L.canLend29(w,t,p)||L.pendingLoan44(w,t,p)))return '';
 return '<div class="rentListing49">'+btn('advertiseRent49',listed?'Van huurlijst halen':'Aanbieden voor verhuur','tiny')+
  quiet('Op de huurlijst kunnen clubs hem vinden. Elk huurvoorstel vraagt jouw akkoord.')+'</div>';
}
const rentListings49=new WeakMap();
function bindRentListing49(t,p){
 const button=$('#sheet .rentListing49 button');
 if(!button)return;
 const base=getW(),desk=base.club===t.id&&!base.unemployed20?base:modWorldDeals.office42(base,t);
 rentListings49.set(button,{office:w,desk,t,p,year:w.year,day:w.day,listed:modWorldLoans.advertised49(w,t,p)});
}
async function changeRentListing49(button){
 const choice=rentListings49.get(button),sheet=$('#sheet');
 if(!choice||!sheet.open||!sheet.contains(button)||submitting29)return true;
 const {office,desk,t,p,year,day,listed}=choice,L=modWorldLoans;
 submitting29=true;
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!sheet.open||!sheet.contains(button)||busy)return true;
  if(w!==office||year!==w.year||day!==w.day||!desk||!modWorldDeals.validOffice49(desk)||
     desk.club!==t.id||w.teams[t.id]!==t||!t.roster.includes(p)||listed!==L.advertised49(w,t,p)||
     !L.advertise49(desk,p.id,!listed)){
   sheet.close();toast('Open de verhuurgegevens opnieuw.');return true;
  }
  await saveWorld(getW());render();
  // Keep the club and loan terms being discussed unchanged.
  if(sheet.open&&sheet.contains(button)){
   button.closest('.rentListing49').outerHTML=rentListing49(t,p);
   bindRentListing49(t,p);
   $('#sheet .rentListing49 button')?.focus({preventScroll:true});
  }
  toast(p.name+(listed?' van de huurlijst gehaald.':' op de huurlijst gezet.'));
 }finally{submitting29=false}
 return true;
}
function waitAction49(r){
 return ['waitRent49',r.buyer,r.owner,r.id,r.year,r.day].join(':');
}
function refundTerms49(deal,signed=false){
 const terms=signed?deal.pact27:deal,rule=modUiTransferTerms.refundRule49(deal,signed?w:null);
 const penalty=terms?.penalty42||0;
 const charge=penalty?'Bij eenzijdig opzeggen betaalt de opzegger '+cash(penalty)+' extra. Bij gezamenlijk stoppen geen opzegvergoeding.':
  terms&&!terms.rights?'Alleen samen beëindigen, zonder opzegvergoeding.':'Geen opzegvergoeding.';
 return line15(rule?'Afgesproken teruggave':'Teruggave huursom',esc(modWorldLoans.returns42[terms?.refund42||'legacy']),charge)+
  (rule?quiet(rule):'');
}
function waitingRent49(){
 const rows=modWorldLoans.waiting49(w).map(r=>{
  const p=w.teams[r.owner].roster.find(x=>x.id===r.id);
  return line15(esc(p.name),modUiShared.cashSum49(r.fee),esc(name(r.owner))+
   ' · verwacht antwoord op '+dateLabel(w,r.review49),waitAction49(r));
 }).join('');
 return rows?panel('Verstuurde huurvoorstellen',rows+quiet('Nog geen akkoord. Je kunt een voorstel intrekken zolang het openstaat.')):'';
}
function showWait49(action){
 const L=modWorldLoans,r=L.waiting49(w).find(q=>waitAction49(q)===action);
 if(!r){toast('Dit voorstel staat niet meer open.');return true}
 const p=w.teams[r.owner].roster.find(x=>x.id===r.id),cash=modUiShared.cashSum49;
 const purchase=r.purchase42&&modUiTransferTerms.loanPurchase49(w,p,{...r,must28:r.purchase42.trigger==='date'},true);
 modal('Huurvoorstel voor '+p.name,'<section class="reviewSale49">'+authority49()+
  quiet(esc(name(r.owner))+' beoordeelt de bezetting op '+dateLabel(w,r.review49)+'. Geldig tot en met '+dateLabel(w,r.until)+'. De speler is vrij om iets anders te kiezen.')+
  line15('Huursom',cash(r.fee),r.end42?'Terug op '+dateLabel(w,r.end42):'Tot de seizoensafsluiting')+
  line15('Weekloon voor jouw club',cash(r.weekly*r.share),Math.round(100*r.share)+'% van het loon')+
  line15('Beloofde speeltijd',r.goal?r.goal+'%':'Geen')+
  line15('Opzegrecht',esc(L.labels27[r.rights]),modUiTransferTerms.exitText49(r))+
  (purchase?'':refundTerms49(r))+
  (purchase?purchase.rows.map(([label,amount])=>line15(esc(label),cash(amount))).join(''):
   line15('Koopoptie',r.option?cash(r.option):'Geen'))+
  quiet('Bij akkoord gaat de huur direct in. Voorlopig is er niets betaald of gereserveerd.')+
  '<div class="actions">'+btn('close','Sluiten')+btn('withdrawRent49','Huurvoorstel intrekken')+'</div></section>');
 rentChoices49.set($('#sheet [data-act="withdrawRent49"]'),{office:w,request:r,day:w.day});
 return true;
}
async function withdrawRent49(button){
 const q=rentChoices49.get(button),sheet=$('#sheet');
 if(!q||!button.isConnected||!sheet.open||submitting29)return true;
 submitting29=true;
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!button.isConnected||!sheet.open||busy)return true;
  if(q.office!==w||q.day!==w.day||!modWorldLoans.withdraw49(w,q.request)){
   sheet.close();toast('Open het actuele huurvoorstel opnieuw.');return true;
  }
  await saveWorld(getW());sheet.close();render();toast('Huurvoorstel ingetrokken.');
 }finally{submitting29=false}
 return true;
}
function rentRequests49(){
 const rows=modWorldLoans.requests49(w).map(x=>{
  const p=w.teams[x.owner].roster.find(a=>a.id===x.id);
  return p?line15(esc(p.name),modUiShared.cashSum49(x.fee),(x.named49?'Te huur van '+esc(name(x.owner)):esc(name(x.buyer)))+
   ' · '+Math.round(x.share*100)+'% loon voor de huurclub · t/m '+dateLabel(w,x.until),modUiDesk.rentRoute49(x)):'';
 }).join('');
 return rows?panel('Ontvangen huurvoorstellen',rows,'accent'):'';
}
const rentChoices49=new WeakMap();
function showRentRequest49(action){
 const L=modWorldLoans,r=L.requests49(w,true).find(x=>modUiDesk.rentRoute49(x)===action);
 const team=r&&w.teams[L.recipient49(r)],p=w.teams[r?.owner]?.roster.find(x=>x.id===r?.id);
 if(!p){toast('Dit huurvoorstel staat niet meer open.');return true}
 const buyer=esc(name(r.buyer)),sum=modUiShared.cashSum49,share=Math.round(100*r.share);
 const left=team.roster.filter(x=>x!==p&&modWorldEmergency.playable(w,team,x)).length;
 const report=r.named49&&modWorldRecruitment.report9(w,team,p),review=L.offerReview49(w,r);
 // On a request must28 denotes any commitment. A signed loan only
 // becomes mandatory on the fixed date or after its condition is met.
 const fixed=r.purchase42?.trigger==='date';
 const purchase=r.purchase42&&modUiTransferTerms.loanPurchase49(w,p,{...r,must28:fixed},true);
 const option=r.option!=null?line15(purchase?fixed?'Koopverplichting':'Voorwaardelijke koop':'Koopoptie',
  sum(r.option),purchase?purchase.timing:buyer+' kan vanaf '+dateLabel(w,L.optionDay14(w))+' tot en met '+dateLabel(w,end16(w))+' kiezen.'):'';
 const period=r.end42?'Terug op '+dateLabel(w,r.end42):'Huur tot het einde van dit seizoen';
 const exit=modUiTransferTerms.exitText49(r);
 modal('Huurvoorstel','<section class="reviewSale49 rentRequest49">'+authority49(team)+
  '<h3>'+esc(p.name)+(r.named49?' te huur van '+esc(name(r.owner)):' naar '+buyer)+'</h3>'+
  quiet(period+' · reageer uiterlijk op '+dateLabel(w,r.until)+'. Zonder akkoord vervalt dit voorstel.')+
  (review?quiet(review>r.until?'De verhuurder wil pas op '+dateLabel(w,review)+' beslissen. Dan is dit voorstel al verlopen.':
   'De verhuurder wil eerst de bezetting beoordelen. Je kunt je akkoord doorgeven. Antwoord op '+dateLabel(w,review)+'. Tot die tijd betaal je niets en blijft de speler vrij om te kiezen.'):'')+
  (report?line15('Geschatte sterkte',String(modCorePlayers.overall(report)),p.age+' jaar · '+esc(report.profile)+' · vertrouwen in de raming '+report.confidence+'%'):'')+
  (r.named49?'':modUiTransferTerms.pausedPact49(w,team,p))+
  line15(r.named49?'Te betalen huursom':'Huursom voor jouw club',sum(r.fee),'Bij ondertekening')+
  line15('Weekloon voor jouw club',sum(wage(p)*(r.named49?r.share:1-r.share)),buyer+' betaalt '+share+'% van zijn weekloon.')+
  line15('Beloofde speeltijd',r.goal?r.goal+'%':'Geen',r.goal?'Van de inzetbare minuten in officiële clubduels.':'')+
  line15('Tussentijds opzeggen',r.rights?'Ja':'Nee',[r.rights&&L.labels27[r.rights],exit].filter(Boolean).join(' · '))+
  (purchase?'':refundTerms49(r))+
  (option||quiet('Geen koopoptie of koopverplichting.'))+
  (purchase?purchase.rows.map(([label,amount])=>line15(esc(label),sum(amount))).join(''):'')+
  (r.named49?quiet('Andere clubs kunnen de speler ook benaderen. Bij akkoord toetsen beide clubs en de speler de afspraken opnieuw.'):line15('Nu inzetbaar na verhuur',String(left)))+
  (!r.named49&&left<5?'<p class="warning17">Je houdt minder dan vijf inzetbare spelers over. Je riskeert reglementair verlies.</p>':'')+
  '<p role="alert" hidden></p><div class="actions">'+btn('refuseRent49','Afwijzen')+
  (review>r.until?'':btn('acceptRent49',review?'Akkoord doorgeven':r.named49?'Huur bevestigen':'Verhuur bevestigen','primary'))+'</div></section>');
 // Preserve exactly what the manager read. A new invitation may involve
 // the same clubs or a different proposal for the same player.
 const view={office:w,team,day:w.day,request:structuredClone(r)};
 for(const button of document.querySelectorAll('#sheet .rentRequest49 button'))rentChoices49.set(button,view);
 return true;
}
async function answerRentRequest49(button,accept){
 const choice=rentChoices49.get(button),sheet=$('#sheet');
 if(!choice||!button.isConnected||!sheet.open||submitting29)return true;
 submitting29=true;
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!button.isConnected||!sheet.open||busy)return true;
  const {team,request,office,day}=choice,base=getW(),D=modWorldDeals;
  if(office!==w||day!==w.day||base.teams[modWorldLoans.recipient49(request)]!==team||!D.validOffice49(w)||!D.controls42(base,team)){
   sheet.close();toast('Open het actuele huurvoorstel opnieuw.');return true;
  }
  const desk=!base.unemployed20&&base.club===team.id?base:D.office42(base,team);
  if(!desk){sheet.close();toast('Dit kantoor kan het voorstel niet beantwoorden.');return true}
  const answer=modWorldLoans.replyRequest49(desk,request,accept);
  if(!answer.ok){
   const alert=sheet.querySelector('.rentRequest49 [role="alert"]');
   alert.textContent=answer.reason;alert.hidden=false;alert.scrollIntoView({block:'nearest'});
   return true;
  }
  await saveWorld(base);sheet.close();render();toast(answer.reason);
 }finally{submitting29=false}
 return true;
}
function message27(t,p){
 const a=p.loan?.pact27;if(!a)return (p.loan?.outside42?'Buitenlandse huur':'Oud contract')+' · geen opzegrecht';
 const q=modWorldLoans.progress27(w,t,p);
 return (a.warning!=null&&a.answered!==a.warning&&p.loan.owner!==w.club?'Bericht · ':'')+
 (q.share==null?'Nog geen meetmoment':modUiShared.minuteShare49(q.share)+' gespeeld')+
 (a.goal?' · '+a.goal+'% beloofd':' · geen speelbelofte');
}
function loansPanel27(team){
 if(!team)return '';
 const rows=team.roster.filter(p=>p.loan).map(p=>[p,team,'Gehuurd van '+name(p.loan.owner)]).concat(
  modWorldLoans.onLoan22(w,team).map(p=>[p,list20().concat(modWorldAbroad.schools42(w)).find(t=>t.roster.includes(p)),'Verhuurd']));
 if(!rows.length)return '';
 return '<h3>Huurafspraken</h3>'+rows.map(([p,t,h])=>line15(esc(p.name),p.loan.outside42?'Contract ›':'Contact ›',esc(h+(team===t?'':' aan '+t.name))+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):'')+' · '+message27(t,p),'contract27:'+p.id+':'+team.id)).join('');
}
function history27(team){
 const rows=[];
 for(const a of list20())for(const id of Object.keys(a.loanLinks27||{})){
  const b=w.teams[id];if(!b||a!==team&&b!==team)continue;
  const m=modWorldLoans.memory27(w,a,b);
  rows.push({year:m.year,html:line15(esc((a===team?b:a).name),m.trust>.08?'Positief':m.trust<-.08?'Negatief':'Gemengd',
   (a===team?'Verhuurd aan':'Gehuurd van')+' · '+m.n+' '+(m.n===1?'ervaring':'ervaringen')+' · laatst in S'+m.year)});
 }
 return rows.length?'<details><summary>Ervaringen met andere clubs</summary>'+quiet('De verhuurder beoordeelt de begeleiding. Speeltijd, ontwikkeling en nagekomen afspraken wegen mee. Oudere ervaringen wegen steeds minder zwaar.')+
 rows.sort((a,b)=>b.year-a.year).map(x=>x.html).join('')+'</details>':'';
}
function find27(id,my){
 if(!modWorldLoans.controlled27(w,my))return;
 const t=list20().concat(modWorldAbroad.schools42(w)).find(c=>c.roster.some(x=>x.id===id&&x.loan));
 const p=t?.roster.find(x=>x.id===id),parent=w.teams[p?.loan?.owner]||(p?.loan?.outside42&&modWorldAbroad.employer42(w,p.loan.owner));
 if(!parent||![parent.id,t.id].includes(my))return;
 return {p,t,parent,side:my===t.id?2:1};
}
function confirmLoan42(w,owner,id){
 const t=w.teams[w.club],p=w.teams[owner]?.roster.find(x=>x.id===id);
 if(w.owner21?.active!==t.id||!p)return true;
 const terms=modWorldLoans.loanTerms(w,owner,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27());
 return !terms||modUiAccounts.confirm42(w,t,p,modWorldLoans.budget42(terms));
}
// A player and his loan can appear both in the squad and at another
// club's office. Confirm the same agreement with the same authority.
const optionChoices49=new WeakMap();
function optionReview49(t,p){
 if(!modWorldLoans.optionalPurchase49(w,p)||w.finished||
    w.day<modWorldLoans.optionDay14(w)||modWorldMarket.agreement14(w,p)||!modWorldLoans.controlled27(w,t.id))return null;
 const base=getW(),desk=t.id===w.club&&!w.unemployed20?w:
  t.id===base.club&&!base.unemployed20?base:modWorldDeals.office42(base,t);
 if(!desk)return null;
 const permit=modWorldLoans.optionPermit14(desk,t,p);
 const key=':'+p.id+':'+t.id;
 return {desk,permit,key,action:permit.ok?btn('buyloan'+key,'Koopoptie lichten…'):quiet(esc(permit.reason))};
}
function reviewPurchase49(item){
 const {p,t,parent,side}=item;
 const q=side===2&&optionReview49(t,p);
 if(!q||!q.permit.ok){toast(q?.permit.reason||'Deze koopoptie is nu niet beschikbaar.');return}
 const {desk,key}=q,l=p.loan,weekly=l.agreed17?.weekly??wage(p);
 const role=l.agreed17?.role??p.mood17?.role,progress=modWorldLoans.progress27(desk,t,p);
 const played=progress.share==null?'Nog geen inzetbare speelminuten tijdens de huur.':
  'Tijdens de huur speelde hij '+esc(modUiShared.minuteShare49(progress.share))+' van zijn inzetbare minuten.';
 modal('Koopoptie controleren','<section class="reviewSale49">'+authority49(t)+
  '<h3>'+esc(p.name)+' · van '+esc(parent.name)+'</h3>'+
  quiet('Je kunt kiezen tot en met '+dateLabel(w,end16(w))+'. Zonder aankoop keert hij na dit seizoen terug naar '+esc(parent.name)+'.')+
  line15('Koopsom nu',cash(l.option),'De huursom is al verrekend. Er komt geen tekengeld bij.')+
  line15('Clubkas na aankoop',cash(t.cash-l.option))+
  line15('Weekloon na aankoop',cash(weekly),'Nu voor jouw rekening '+cash(wage(p)*(l.share??1))+' per week tijdens de huur.')+
  line15('Contract',quantity(l.agreed17?.years??3,'seizoen','seizoenen'),'Plus het restant van dit seizoen')+
  (modWorldDeals.roles17[role]?line15('Rol na aankoop',esc(modWorldDeals.roles17[role]),
   'Richtlijn '+modUiShared.minuteShare49(modWorldDeals.target17[role])+' van de inzetbare minuten. '+played)+
   modUiTransferTerms.squadOutlook.forecast(desk,t,p,role,'next'):'')+
  modUiTransferTerms.optionPlan42(desk,t,p,true)+
  '<div class="actions">'+btn('contract27'+key,'Terug naar huurcontract')+btn('exercise49'+key,'Koop bevestigen','primary')+'</div></section>');
 optionChoices49.set($('#sheet [data-act^="exercise49:"]'),{desk,loan:l,day:w.day,office:w});
}
function contract27(item,confirm=false,mutual=false){
 const {t,parent,p,side}=item,l=p.loan,a=l.pact27,q=modWorldLoans.progress27(w,t,p),my=side===1?parent:t,other=side===1?t:parent;
 const key=':'+p.id+':'+my.id;
 const action=(act,label,css='')=>btn(act+key,label,css);
 const recall=side===1,word=mutual?'Samen beëindigen':recall?'Terughalen':'Terugsturen';
 if(l.outside42){
  modal('Huurcontract','<section class="story26"><h3>'+esc(p.name)+'</h3>'+
   line15(recall?'Verhuurd aan':'Gehuurd van',esc(other.name),'Terugkeer na de laatste wedstrijd van dit seizoen')+
   line15('Huursom',cash(l.fee),'Geen koopoptie of tussentijds opzegrecht')+
   line15('Eigen loonaandeel',cash(wage(p)*(recall?1-l.share:l.share))+'/week',Math.round(100*(recall?1-l.share:l.share))+'% van het contractloon')+
   btn('story20:'+p.id,'Loopbaan en clubs','a21-film')+'</section>');
  return;
 }
 const offer=modWorldLoans.invitation44(w,t,p,side);
 const canRefund=!offer||modWorldLoans.refundRoom44(w,p,offer.by);
 const agreement=offer?canRefund:modWorldLoans.mutual42(w,t,p,side);
 const barred=modWorldLoans.eligible27(w,t,p,side);
 const title=esc(p.name),partner=esc(other.name);
 const by=mutual&&offer?offer.by:side;
 const {refund,penalty,net}=modWorldLoans.settlement42(w,l,by,mutual);
 const purchase=(l.must28||l.purchase42)&&modUiTransferTerms.loanPurchase49(w,p,l,recall);
 const optional=l.option!=null&&!l.must28&&!purchase;
 const share=Math.round((l.share??1)*100);
 if(confirm&&(mutual?agreement:!barred)){
  const remaining=t.roster.filter(x=>x!==p&&modWorldEmergency.playable(w,t,x)).length;
  // Evaluate the registration after returning the player without changing
  // either squad. A ban, injury or international duty travels with him.
  const back={...p,loan:undefined};
  const availability=parent.pending22?'Toelating van de club nog niet bevestigd':
   parent.insolvent22||parent.withdrawn22===w.year?'Geen actieve inschrijving':
   modWorldEmergency.playable(w,parent,back)?'Speelgerechtigd bij '+parent.name:
   'Voorlopig niet inzetbaar bij '+parent.name;
  const payment=net?(net>0?parent.name+' betaalt aan '+t.name:t.name+' betaalt aan '+parent.name):'Geen betaling tussen de clubs';
  const reason=modWorldLoans.protected49(w,l)?
   by===1?'De verhuurder neemt het initiatief. De speler was nog niet inzetbaar in een officieel clubduel van de huurclub. Daarom gaat de hele huursom terug.':
    'De huurclub neemt het initiatief. Daarom geldt de afgesproken teruggave, ook vóór het eerste inzetbare duel.':
   'Volgens de huurafspraak.';
  modal(word+' bevestigen',authority49(my)+'<section class="story26"><h3>'+title+'</h3>'+
   quiet('Na bevestiging gaat hij meteen terug naar '+esc(parent.name)+'. De huur eindigt definitief.'+(l.option!=null?' De koopoptie vervalt.':''))+
   line15('Initiatief',esc(by===1?parent.name:t.name))+
   (recall&&!q.available?modUiTransferTerms.pausedPact49(w,parent,p,true):'')+
   line15('Terugbetaling aan '+esc(t.name),cash(refund),reason)+
   line15(mutual?'Opzegvergoeding':'Vergoeding door opzegger',cash(penalty),mutual?'Geen opzegvergoeding bij wederzijds akkoord.':'')+
   line15(esc(payment),cash(Math.abs(net)))+
   line15('Kas '+esc(my.name)+' na beëindiging',cash(my.cash+(recall?-net:net)))+
   line15('Weekloon bij '+esc(parent.name),cash(wage(p)),'Na terugkeer')+
   line15('Weekloon bij '+esc(t.name),cash(0),'Eerder verschuldigd loon blijft staan')+
   quiet(availability)+
   (remaining<5?'<p class="warning17">'+esc(t.name)+' houdt maar '+quantity(remaining,'inzetbare speler')+' over. Dat kan leiden tot reglementair verlies.</p>':'')+
   (w.training?.id===p.id||t.course12?.id===p.id?quiet('De individuele training bij de huurclub stopt.'):'')+
   '<div class="actions">'+action('contract27','Terug')+action(mutual?offer?'accept44':'agree27':'finish27',word+' bevestigen','primary')+'</div></section>');return;
 }
 const trust=modWorldLoans.memory27(w,parent,t);
 let html=authority49(my)+'<section class="story26"><h3>'+title+' · '+partner+'</h3>'+
  (l.end42?modUiTransferTerms.shortLoan42(w,p,recall):'')+
  stats15(['Gespeeld',modCoreMatchStats.minuteText21(q.minutes)+'′'],['Inzetbaar',modCoreMatchStats.minuteText21(q.available)+'′'],['Aandeel',q.share==null?'–':modUiShared.minuteShare49(q.share)])+
  (recall&&!q.available?modUiTransferTerms.pausedPact49(w,parent,p):'')+
  line15('Speelbelofte',a?.goal?a.goal+'%':'Geen','Officiële clubduels sinds de start van de huur')+
  line15('Opzegrecht',esc(modWorldLoans.labels27[a?.rights||0]),[modUiTransferTerms.exitText49(a),
   a?.rights?'Tussen wedstrijden, ook buiten de transferperiode':''].filter(Boolean).join(' '))+
  line15('Huursom',cash(l.fee),share+'% van het weekloon voor '+esc(t.name))+
  (l.option!=null?line15(l.must28?'Koopverplichting':purchase?'Voorwaardelijke koop':'Koopoptie',cash(l.option),
   purchase?purchase.timing:'Vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))+
    (optional?' tot en met '+dateLabel(w,end16(w)):'')):'')+
  (optional&&!recall?optionReview49(t,p)?.action||'':'')+
  (purchase?purchase.rows.map(([label,amount])=>line15(label,cash(amount))).join(''):
   refundTerms49(l,true))+
  (trust.n?line15('Eerdere ervaring',trust.trust>.08?'Positief':trust.trust<-.08?'Negatief':'Gemengd',esc(parent.name)+' over '+esc(t.name)):'');
 if(a?.pledge&&!modWorldLoans.confirmed49(a))html+=line15('Extra toezegging',a.pledge[2]+'%',q.follow==null?'Nog geen inzetbare minuten sinds het gesprek':Math.round(q.follow*100)+'% gespeeld sinds het gesprek');
 if(a){
  html+='<h3>Contact met '+partner+'</h3>';
  for(const [day,from,text] of a.log||[])html+='<div class="deal26"><small>'+dateLabel(w,day)+' · '+esc(from===side?'Jij':other.name)+'</small><div>'+esc(text)+'</div></div>';
  if(!w.finished){
   const open=a[recall?'fromParent':'fromClub']!==q.available||!recall&&a.warning!=null&&a.warning!==a.answered;
   if(open){
    const pledge=modWorldLoans.followUp49(q,a);
    const confirm=!q.available&&pledge===a.goal;
    html+='<div class="actions chat27">'+(recall?action('plan27','Vraag naar zijn rol')+
     (q.available&&q.share<1?action('request27','Vraag om meer speeltijd'):''):
     action('explain27','Licht belasting en concurrentie toe')+
     (pledge!=null?action('commit27',confirm?'Bevestig '+pledge+'% speeltijd':'Zeg vanaf nu '+pledge+'% speeltijd toe'):'')+
     action('honest27','Geef aan dat anderen voorrang hebben'))+'</div>';
   }else html+=quiet('Na nieuwe inzetbare wedstrijdminuten kun je het gesprek vervolgen.');
  }
 }else html+=quiet('Dit contract is in een eerdere testbouw gesloten. De oorspronkelijke voorwaarden blijven geldig.');
 if(!barred)html+='<div class="actions">'+action('end27',word+'…')+'</div>';
 else if(a&&!w.finished)html+=quiet(barred);
 if(offer)html+=line15('Voorstel van '+partner,'Samen beëindigen','Reageer uiterlijk '+dateLabel(w,offer.until)+'. Zonder instemming blijft de afspraak gelden.')+
  (canRefund?'':quiet('De verhuurder kan de terugbetaling nu niet voldoen naast opeisbare verplichtingen. De huur blijft doorlopen. Probeer het vóór het verstrijken van de termijn opnieuw.'))+
  '<div class="actions">'+(canRefund?action('mutual27','Verrekening bekijken…','primary'):'')+action('decline44','Voorstel afwijzen')+'</div>';
 else if(agreement)html+='<div class="actions">'+action('mutual27','Samen beëindigen…')+'</div>';
 modal('Huurcontract',html+btn('story20:'+p.id,'Loopbaan en clubs','a21-film')+'</section>');
}
async function contact27(k,id,my,button){
 const item=find27(id,my);
 if(!item){toast('Deze huur is niet meer beschikbaar.');return true}
 const {p,t,side}=item;
 if(k==='buyloan'){reviewPurchase49(item);return true}
 if(k==='contract27'||k==='end27'||k==='mutual27'){contract27(item,k!=='contract27',k==='mutual27');return true}
 if($('#sheet').dataset.lock27==='yes')return true;
 const sheet=$('#sheet');sheet.dataset.lock27='yes';
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!find27(id,my)||busy)return true;
  if(k==='exercise49'){
   const choice=optionChoices49.get(button),q=side===2&&optionReview49(t,p);
   if(!choice||!button.isConnected||!sheet.open||!q||choice.office!==w||choice.day!==w.day||
      choice.loan!==p.loan||!modWorldDeals.validOffice49(choice.desk)||choice.desk.club!==t.id){
    toast('Deze bevestiging is vervallen. Bekijk de huurafspraken opnieuw.');return true;
   }
   if(!q.permit.ok||!buyLoan(choice.desk,p.id)){
    contract27(item);toast(q.permit.reason||'De koopoptie is nu niet beschikbaar.');return true;
   }
   const result='Koopoptie gelicht · '+p.name;
   note(w,result,t.id);await saveWorld(w);sheet.close();render();toast(result);return true;
  }
  if(k==='finish27'||k==='agree27'||k==='accept44'||k==='decline44'){
   const result=k==='accept44'||k==='decline44'?modWorldLoans.answer44(w,t,p,side,k==='accept44'):modWorldLoans.end27(w,t,p,side,false,k==='agree27');
   if(!result){toast('Het contract staat dit niet toe.');return true}
   note(w,result,my);await saveWorld(w);sheet.close();render();toast(result);return true;
  }
  if(!modWorldLoans.talk27(w,t,p,side,k.slice(0,-2))){toast('Nu is er geen nieuwe reactie mogelijk.');return true}
  await saveWorld(w);render();contract27(item);
  const messages=sheet.querySelectorAll('.deal26');
  messages[messages.length-1]?.scrollIntoView({block:'center',behavior:'instant'});
 }finally{delete sheet.dataset.lock27}
 return true;
}

