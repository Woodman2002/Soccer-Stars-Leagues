function transfer(){
 const incoming=w.incoming;
 const bidCard=incoming?panel('Bod op jouw speler'+(modWorldIncoming.all28(w).length>1?' · '+modWorldIncoming.all28(w).length+' open':''),'<b>'+esc(incoming.name)+'</b><p>'+esc(name(incoming.buyer))+' biedt '+cash(incoming.price)+(incoming.deal17?'</p><p>'+modWorldDeals.roles17[incoming.deal17.role]+' · '+quantity(incoming.deal17.years,'seizoen','seizoenen')+' · '+cash(incoming.deal17.weekly)+'/wk':'')+' · geldig t/m '+dateLabel(w,incoming.until)+'</p>'+stepWarning42(me().roster.find(p=>p.id===incoming.id),w.teams[incoming.buyer])+futureOffer14(w.club,true)+'<div class="actions">'+label('Doorverkoopwinst',clauseOptions)+'<small id="netBid14">'+esc(incomingAmount14(incoming.price))+'</small>'+btn('acceptincoming','Bod aannemen','primary')+(!incoming.countered?btn('counterincoming','Tegenprijs vragen'):'')+btn('declineincoming','Afwijzen')+'</div>','accent'):'';
 const o=w.offers.map((o,i)=>{
  const counter=o.state==='counter',personal=o.personal17;
  const ongoing=personal&&modWorldPlayerDialogue.find(w,me(),o,o.owner);
  const amount29=counter?o.ask:o.bid,instalment=o.flags?.split?Math.floor(amount29/2):0;
  const required29=amount29-instalment+(o.signing||0);
  const financial29='<small class="cash29">'+(modWorldMarket.deferred14(w,o.owner)&&o.due<164?'Depot bij akkoord ':'Direct bij akkoord ')+cash(required29)+
    (o.signing?' incl. '+cash(o.signing)+' tekengeld':'')+
    (instalment?' · '+cash(instalment)+' volgend seizoen':'')+
    (me().cash<required29?' · tekort '+cash(required29-me().cash):' · kas daarna '+cash(me().cash-required29))+'</small>';
  const rival28=w.tenders28?.find(x=>x.id===o.id&&x.buyer===o.rival?.id&&x.until>=w.day&&x.year===w.year);
  if(page15==='Tegenbod'&&!counter)return '';
  return '<article class="bid17"><b>'+esc(o.name||'Speler')+'</b><small>'+(o.owner==='free'?'Transfervrij':esc(name(o.owner))+' · bod '+cash(o.bid))+(o.sellOn?' · '+o.sellOn+'% van de doorverkoopwinst':'')+'</small><small>'+modWorldDeals.roles17[o.role17]+' · '+cash(o.week17)+'/wk · '+o.years+(o.years===1?' seizoen':' seizoenen')+'</small>'+
   (counter?'<strong>'+(personal?'Speler vraagt '+cash(personal)+'/week':'Club vraagt '+cash(o.ask))+'</strong><small>Reageer t/m '+dateLabel(w,o.expires)+(rival28?' · '+esc(name(rival28.buyer))+' heeft ook geboden':'')+'</small>':'<small>'+(o.wait20?o.wait20+' · ':'')+'Antwoord rond '+dateLabel(w,o.due)+' · geldig t/m '+dateLabel(w,o.expires)+'</small>')+
   financial29+modUiTransferTerms.counterPlan42(w,me(),o)+(modWorldMarket.deferred14(w,o.owner)?'<small>'+pendingTerms14(o)+'</small>':'')+
   '<div class="actions">'+(counter?(ongoing?'':btn('accept:'+i,personal?'Loon accepteren':'Som accepteren','primary tiny'))+
    (personal&&!o.payReply29?btn('package34:'+o.id,ongoing?'Gesprek hervatten':'Pakket wijzigen','tiny'):'')+
    (personal&&!ongoing&&!o.payReply29?btn('payreply29:'+o.id,'Loon verbeteren','tiny'):'')+(!personal&&!o.revised&&w.day<=o.expires&&o.ask-o.bid>1?btn('revise:'+i,'Tegenvoorstel','tiny'):''):'')+btn('cancel:'+i,'Intrekken','tiny')+'</div></article>';
 }).join('');
 const verbose=modUiSaves.preferences(w.id).skills===true;
 const lastYear=marketFilter==='last'&&transferSection==='Markt';
 const rental=marketFilter==='loan'&&transferSection==='Markt';
 const rows=items=>items.map(({p,owner,quote})=>{
  const action=owner===w.club?'player:'+me().roster.indexOf(p):(rental&&owner.startsWith('ext')?'rent42:':'bid:')+esc(owner)+':'+esc(p.id);

  const listed=owner!=='free'&&w.teams[owner]&&position(w,w.teams[owner],p).listed;
  const later=owner!==w.club&&!owner.startsWith('ext')&&modWorldMarket.deferred14(w,owner),signed=modWorldMarket.agreement14(w,p);
  const pre=w.preBids42?.some(o=>o.year===w.year&&o.id===p.id&&o.to===w.club);
  const marker=p.loan&&owner!==w.club?'<em>Verhuurd'+(p.loan.end42?' tot '+dateLabel(w,p.loan.end42):'')+'</em>':signed?'<em>Vastgelegd · '+moveDate42(w,signed)+'</em>':
   pre?'<em>Voorstel loopt</em>':owner!=='free'&&owner!==w.club&&modWorldMarket.preOpen42(w,p)?'<em>'+(p.terms20?.extend?'Cluboptie':'Voorcontract')+'</em>':(w.offers.some(o=>o.id===p.id)||w.crossBids42?.some(o=>o.id===p.id&&o.to===w.club))?'<em>Bod loopt</em>':later?'<em>Vanaf '+dateLabel(w,164)+'</em>':'';
  const ask31=w.offers.find(o=>o.id===p.id&&o.owner===owner&&o.state==='counter'&&!o.personal17&&o.expires>=w.day)?.ask;
  const price=owner==='free'?'Transfervrij'+(p.prior20?.club?.startsWith('ext')?' · voorheen '+(modWorldAbroad.employer42(w,p.prior20.club)?.country||'buitenland'):''):(rental?'Huur ':'Waarde ')+modUiShared.estimateCash(quote?.fee??feeEstimate(owner===w.club?p:modWorldRecruitment.report9(w,me(),p),owner));
  const weekly=quote?.weekly??(owner===w.club?wage(p):modWorldDeals.proposal(w,me(),p,w.teams[owner],3).weekly);
  return btn(action,'<span class="offerhead16"><b>'+range20(p,'rating')+'</b><span><strong>'+esc(p.name)+'</strong><small>'+flag(p.nat)+esc(owner===w.club?p.profile:modWorldRecruitment.observation42(w,me(),p).profile)+' · '+p.age+' jaar</small></span><span class="money16">'+price+'<small>'+'Loon '+(owner===w.club||rental?cash(weekly):modUiShared.estimateCash(weekly))+'/wk</small>'+(Number.isFinite(ask31)?'<small>Vraagprijs '+cash(ask31)+'</small>':'')+'</span></span>'+
   '<span class="tags16">'+(owner==='free'?'':(owner.startsWith('ext')?flag(owner.slice(3)):crest(byId[owner]))+esc(name(owner)))+marker+(!signed&&listed?'<em>Te koop</em>':'')+(!signed&&(!p.loan||owner===w.club)&&quote?.tag?'<em>'+quote.tag+'</em>':'')+(!signed&&quote?.safe===false&&!['Club weigert','Geen akkoord','Zoekt vervanger','Buiten kaders'].includes(quote.tag)?'<em>Boven budget</em>':'')+'<span>'+(p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':awayOnDuty(w,p)?'Interland':'Beschikbaar')+(p.contract?' · '+p.contract+' jr':'')+'</span></span>'+
   (owner==='free'?'<small class="freeReason">'+(p.prior20?.year===0?'Geschatte voorgeschiedenis · ':'')+esc(modUiClubStart.freeReason(p))+'</small>':'')+
   (verbose?'<span class="abilities16">'+[['Piek¹',range20(p,'potential')],['Kracht',range20(p,'power')],['Precisie',range20(p,'aim')],['Massa',range20(p,'mass')],['Conditie',range20(p,'stamina')]].map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')+'</span>'+(owner!==w.club?'<small>Scouting · '+Math.round(modWorldMarket.scouting20(w,p))+'% informatie</small>':''):'')+followNote(w,owner,p),'offer16')+
   (marketFilter==='watch'&&(p.loan||owner===w.club)?btn('watch:'+owner+':'+p.id,'Van volglijst halen','tiny'):'');
 }).join('');
 const international=preDesk42()+borderDesk42();
 const nav=international+modUiPlayerDialogue.list(w)+(banned(me(),w.year)?notice(w,me()):'')+marketPanel28()+futureDeals14(me(),['Biedingen','Transacties'].includes(transferSection));
 if(transferSection==='Markt'){
 return modWorldRecruitment.withViews14(w,()=>{
 const quick='<div class="deal-quick">'+[['all','Alles'],['buy','Kopen'],['loan','Huren'],['free','Vrij'],['international','Internationaal']].map(([key,title])=>btn('dealview:'+key,title,key===marketFilter?'active':'')).join('')+'</div>';
 if(rental&&windowOpen(w)&&!modWorldLoans.hasLoanFixtures14(w,me())){
  return nav+panel('Huurmarkt',marketClock14()+quick+quiet('Er staat geen wedstrijd meer op het programma waarvoor je een speler kunt huren. Bestaande koopopties blijven geldig.')+jump('Transfers','Huur','Huur en koopopties'));
 }
 if(rental&&(!windowOpen(w)||w.finished)){
  return nav+panel('Huurmarkt',marketClock14()+quick+
   (w.finished?'':quiet('Je kunt nu al kopen voor de volgende periode. Voor directe versterking kun je terecht bij vrije spelers en je eigen jeugd.')+
   '<div class="actions">'+btn('freeMarket14','Vrije spelers','primary')+jump('Scout','Jeugd','Eigen jeugd')+'</div>'));
 }
 const free=()=>w.free.filter(p=>!modWorldMarket.agreement14(w,p)).map(p=>({p,owner:'free'}));
 const external=()=>modWorldAbroad.schools42(w).flatMap(t=>t.roster.filter(p=>!p.young42).map(p=>({p,owner:t.id})));
 const pool=marketFilter==='watch'?watchedPlayers(w):marketFilter==='free'?free():marketFilter==='international'?[...external(),...free().filter(({p})=>p.prior20?.club?.startsWith('ext')||p.origin42)]:
  [...Object.values(w.teams).filter(t=>t!==me()).flatMap(t=>t.roster.map(p=>({p,owner:t.id}))),...external(),...free()];
 const candidates=[];
 modWorldFinance.withBridge44(w,me(),()=>{
 for(const item of pool){
  const {p,owner}=item;
  if(marketFilter==='buy'&&owner==='free'||lastYear&&(owner==='free'||p.contract!==1||p.loan||p.coverSlot!=null))continue;
  if(marketFilter==='listed'&&(owner==='free'||!(w.teams[owner]?position(w,w.teams[owner],p).listed:modWorldAbroad.quote42(w,modWorldAbroad.employer42(w,owner),p,me()).listed)))continue;
  if(marketFilter==='exit17'&&p.mood17?.state!==3&&p.mood17?.request!=='Transfer'||marketFilter==='bench17'&&(!(p.mood17?.recent.length>=5)||modWorldDeals.rate17(p)>=.29))continue;
  if(!['watch','all','international','loan','budget','buy','last','listed','bench17','exit17'].includes(marketFilter)&&!(marketFilter==='free'?owner==='free':marketFilter==='young'?p.age<=23:modWorldRecruitment.observation42(w,me(),p).profile===marketFilter))continue;
  if(!matchesDetail(w,p,owner,marketDetail)||!matchesMinima(p,marketMinima,w)||marketCountry&&(owner==='free'?(w.teams[p.prior20?.club]||modWorldAbroad.employer42(w,p.prior20?.club))?.country!==marketCountry:(w.teams[owner]||modWorldAbroad.employer42(w,owner))?.country!==marketCountry))continue;
  if(marketText&&!(p.name+' '+name(owner)+' '+(modDataNations.byCode[p.nat]?.n||'')+' '+(owner==='free'&&p.prior20?.club?name(p.prior20.club):'')).toLocaleLowerCase('nl').includes(marketText.toLocaleLowerCase('nl')))continue;
  const estimate=lastYear?modWorldRecruitment.report9(w,me(),p):null;
  const quote=lastYear?{fee:value(estimate),cost:modWorldDeals.contractQuote(estimate,3).fee,weekly:modCorePlayers.scale11(modWorldMarket.guess20(w,p,'rating')[2])}:marketFilter==='watch'&&owner===w.club?
   {fee:value(p),cost:0,weekly:wage(p),tag:p.loan?'Gehuurd':'Eigen speler'}:marketQuote(w,owner,p,rental);
  if(!quote||marketFilter==='budget'&&(quote.safe===false||quote.safe==null&&quote.cost>modWorldFinance.bridgeRoom44(w,me(),quote.weekly,quote.cost))||marketFee!==''&&quote.fee>Number(marketFee)||marketWage!==''&&quote.weekly>Number(marketWage))continue;
  candidates.push({p,owner,quote});
 }
 const need42=modWorldRecruitment.recruitmentNeed(me(),{...modWorldRecruitment.view14(w,me()),spendable44:modWorldFinance.bridgeRoom44(w,me())});
 // Rank the candidates on the scout's report, using exactly the same observations as the filters.
 for(const row of candidates){
  const {p,quote}=row,guess=k=>modUiTransferTerms.guess20(w,p,k)[2];
  if(marketSort==='fit'){
   const estimate=modWorldRecruitment.report9(w,me(),p);
   row.fit=-modWorldRecruitment.recruitScore(me(),estimate,quote.cost,need42,rental)+(quote.cost>need42.depth.spendable44||quote.safe===false?24:0);
   if(marketNeed)row.need=needsScore({age:p.age,power:guess('power'),aim:guess('aim'),mass:guess('mass'),stamina:guess('stamina'),potential:guess('potential')},marketNeed);
  }else if(marketSort==='value')row.worth=value(modWorldRecruitment.report9(w,me(),p));
  else if(['rating','potential',...Object.keys(attributes)].includes(marketSort))row.grade=guess(marketSort);
 }
 });
 const rank=(a,b)=>marketSort==='weekly'?a.quote.weekly-b.quote.weekly:marketSort==='value'?a.worth-b.worth:marketSort==='contract'?a.p.contract-b.p.contract:marketSort==='price'?a.quote.cost-b.quote.cost:marketSort==='age'?a.p.age-b.p.age:marketSort==='fit'?a.fit-b.fit:b.grade-a.grade;
 candidates.sort((a,b)=>(marketNeed&&marketSort==='fit'?b.need-a.need:0)||rank(a,b));
 const pageSize=6,pages=Math.max(1,Math.ceil(candidates.length/pageSize));marketPage=Math.min(marketPage,pages-1);
 const search='<div class="market-search"><input id="markettext" aria-label="Speler of club" placeholder="Speler of club" value="'+esc(marketText)+'">'+btn('findmarket','Zoek')+'</div>';const finder=label('Werkland','<select id="marketcountry">'+options([['','Alle landen'],...nations.map(x=>[x.n,x.n]).sort((a,b)=>a[1].localeCompare(b[1]))],marketCountry)+'</select>')+label('Sorteren','<select id="marketsort">'+options([['fit','Past bij je team'],['rating','Rating'],['price',rental?'Huursom ↑':'Waarde + tekengeld ↑'],['age','Jongste eerst'],['potential','Potentieel'],['weekly','Loon ↑'],['value','Waarde ↑'],['contract','Looptijd ↑'],...Object.entries(attributes)],marketSort)+'</select>');
 const needs='<div class="budget16">'+label('Gewenst spelersprofiel','<select id="marketneed">'+options([['','Geen voorkeur'],['anchor','Zwaar en fit anker'],['creator','Precieze spelverdeler'],['shooter','Krachtige afmaker'],['talent','Groeipotentieel']],marketNeed)+'</select>')+label((rental?'Max. huursom':'Max. indicatie¹')+' (€)','<input id="marketfee" inputmode="numeric" placeholder="Onbeperkt" type="number" min="0" value="'+esc(marketFee!==''?Math.round(marketFee*1000):'')+'">')+label('Max. loon p/w (€)','<input id="marketwage" inputmode="numeric" placeholder="Onbeperkt" type="number" step="1" min="0" value="'+esc(marketWage!==''?Math.round(marketWage*1000):'')+'">')+'</div><div class="extra16" hidden>'+detailedFilters(w,marketDetail)+'</div><div class="stats8" hidden>'+minimaForm(marketMinima)+'</div>';
 const count8=Object.keys(marketDetail).length+[marketCountry,marketNeed,marketFee,marketWage,marketSort==='fit'?'':marketSort].filter(v=>v!=='').length+Object.values(marketMinima).filter(Boolean).length;
 const filters=search+'<div class="league-choice marketTools8">'+('<select id="marketfilter" aria-label="Kandidaten">'+options([['all','Alle kandidaten'],['international','Internationaal'],['buy','Onder contract'],['last','Laatste contractjaar'],['listed','Op transferlijst'],['exit17','Wil vertrekken'],['bench17','Weinig speeltijd'],['watch','Mijn volglijst'],['young','23 jaar en jonger'],['loan','Te huur'],['free','Vrije spelers'],['budget','Binnen budget'],...['Afmaker','Regisseur','Anker','Loper','Allrounder'].map(x=>[x,x])],marketFilter)+'</select>')+btn('showfilters','<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h4m6 0h8M3 18h8m6 0h4M10 3v6m4 6v6"/></svg>Filters'+(count8?' · '+count8:''),'marketToggle8'+(count8?' sel':'')).replace('<button ','<button aria-controls="more-filters" aria-expanded="false" ')+'</div><div id="more-filters" hidden><div class="pills15">'+btn('filterpane:main','Budget','sel')+btn('filterpane:extra','Speler')+btn('filterpane:stats','Kwaliteit')+'</div><div class="search16">'+finder+'</div>'+needs+'<small id="warn8" role="alert"></small><div class="actions">'+btn('applyfilters','Toon spelers','primary')+btn('clearfilters','Wissen')+'</div></div>';
 const outlook=budgetForecast(w,me());
 const clock31=w.finished?'Seizoen afgesloten':lastYear?'Voorcontract · aansluiting volgend seizoen':windowOpen(w)?(w.day===26||w.day===end16(w)?'Deadline vandaag':'Nog '+quantity((w.day<=26?26:end16(w))-w.day,'dag','dagen')+' · '+dateLabel(w,w.day<=26?26:end16(w))):'Aansluiting vanaf '+dateLabel(w,164);
 const more31=nav&&!international&&!modWorldIncoming.all28(w).length&&!w.offers.some(o=>o.state==='counter')&&!banned(me(),w.year)&&w.day!==26&&w.day!==end16(w)?'<details class="hub31"><summary>Interesse en transferzaken</summary>'+nav+'</details>':nav;
 const compact=more31.startsWith('<details class="hub31">');
 const toggle='<button type="button" class="viewMarket" data-act="marketStats" aria-pressed="'+verbose+'">'+(verbose?'Compacte lijst':'Toon kwaliteiten')+'</button>';
 return (compact?'':more31)+panel('Transfermarkt','<div class="market-summary"><b>'+cash(me().cash)+'</b><small>'+quantity(candidates.length,'kandidaat','kandidaten')+'</small></div><details class="clock31"><summary>'+clock31+'</summary>'+marketClock14()+'<div class="market-outlook">'+quantity(me().roster.length,'speler')+' · Verwacht saldo aan het eind van het seizoen '+modUiShared.estimateCash(outlook?.closing??me().cash)+'</div>'+(rental?'':marketFilter==='free'?'<small>Geen transfersom. Loon en tekengeld zijn schattingen voor drie jaar. Vraag de speler om zijn voorwaarden.</small>':'<small>¹ Het prijsfilter gebruikt de marktwaarde. De verkoper bepaalt zijn vraagprijs. Loon en tekengeld zijn schattingen voor drie jaar. Open een dossier om de persoonlijke voorwaarden te bespreken.</small>')+'</details>'+(w.offers.length||!w.finished&&(w.day===26||w.day>=break15())?'<div class="actions">'+(w.offers.length?jump('Transfers','Verstuurd','Lopende biedingen · '+w.offers.length):'')+marketStep14()+'</div>':'')+quick+
  (lastYear?'<div class="pendingDeal14"><b>Laatste contractjaar</b><span>'+(!w.finished&&w.day>=Math.ceil(end16(w)/2)?'Open een dossier om een voorcontract voor volgend seizoen te bespreken.':'Voorcontracten zijn mogelijk vanaf '+dateLabel(w,Math.ceil(end16(w)/2))+'.')+' Geen transfersom. De waarde is een schatting voor een gewone koop.</span></div>':!w.finished&&w.day>=Math.ceil(end16(w)/2)?btn('dealview:last','Voorcontracten · zoek laatste contractjaar','a21-film'):'')+filters+'<div class="sort31"><select id="sort31" aria-label="Direct sorteren"></select><details><summary>Spelersprofiel</summary>'+quickNeeds(marketNeed)+'</details>'+toggle+'</div>'+(count8?'<div class="applied8"><small id="applied8"></small>'+btn('clearfilters','Wis alles','tiny')+'</div>':'')+(rental?'<small>Huur tot de zomer bij 100% loonbijdrage.</small>':'') +(verbose?'<p class="peakNote">¹ Piek is de schatting van een scout. De foutmarge kan onder de huidige rating vallen. Dat voorspelt geen achteruitgang.</p>':'')+'<div class="list">'+(rows(candidates.slice(marketPage*pageSize,(marketPage+1)*pageSize))||'<div class="none8"><b>Geen spelers gevonden</b><small>Filters gebruiken geschatte kwaliteiten. Vrije spelers hebben geen werkland. Zoek jeugd via Scouting. Wis de filters om opnieuw te beginnen.</small>'+(count8?'':btn('clearfilters','Toon iedereen','tiny'))+'</div>')+'<div class="actions">'+(marketPage?btn('marketpage:'+(marketPage-1),'‹ Vorige','tiny'):'')+'<small>'+quantity(candidates.length,'kandidaat','kandidaten')+' · '+(marketPage+1)+'/'+pages+'</small>'+(marketPage+1<pages?btn('marketpage:'+(marketPage+1),'Volgende ›','tiny'):'')+'</div>'+'</div>','marketList')+(compact?more31:'');
 });
 }
 if(transferSection==='Transacties'){
  const recent=w.deals||[],list=items=>items.slice(0,80).map(d=>'<div class="row"><div class="grow"><b>'+esc(d.name)+'</b><small>S'+d.year+' · '+dateLabel({year:d.year,aug16:w.aug16||d.year<=w.lastAug16},d.day)+' · '+esc(d.type)+' · '+esc(d.from==='free'?'Vrije markt':name(d.from))+' → '+esc(name(d.to))+(d.share?' · '+cash(d.share)+' naar '+esc(name(d.beneficiary)):'')+'</small></div><b>'+cash(d.fee)+'</b></div>').join('')||'<p>Nog geen afgeronde deals.</p>';
  return nav+panel('Jouw transacties',list(recent.filter(d=>d.from===w.club||d.to===w.club||d.beneficiary===w.club)))+panel('Wereldmarkt',list(recent.filter(d=>d.from!==w.club&&d.to!==w.club&&d.beneficiary!==w.club)));
 }
 if(transferSection==='Biedingen'){
  const listed=saleListings(w);
  if(page15==='Ontvangen')return nav+(bidCard||panel('Ontvangen biedingen',quiet('Er zijn geen openstaande koopbiedingen op jouw spelers.')+jump('Transfers','Te koop','Transferlijst')))+queue28();
  if(page15!=='Te koop')return nav+panel(page15==='Tegenbod'?'Actie nodig · tegenbiedingen':'Verstuurde biedingen',(o||(w.offers.length?quiet('Je wacht nog op een reactie.')+jump('Transfers','Verstuurd','Bekijk je biedingen'):quiet('Geen lopende koopbiedingen.')+jump('Transfers','Bodarchief','Afgehandelde biedingen')))+'<div class="actions">'+marketStep14()+'</div>');
  return nav+panel('Op de transferlijst',marketClock14()+(listed.length?listed.map(({listing,player})=>'<div class="row"><span class="grow">'+esc(player.name)+'<small>Vraagprijs '+cash(listing.ask)+'</small></span>'+btn('listplayer:'+player.id,'Wijzigen','tiny')+'</div>').join(''):'<p>Je kunt een speler vanuit zijn profiel aanbieden.</p>'));
 }
 if(transferSection==='Scouting')return nav+panel('Scoutingcentrum','<div class="actions">'+jump('Scout','Zoeken','Zoeken','primary')+jump('Scout','Jeugd','Jeugdopleiding')+jump('Scout','Vergelijken','Vergelijken')+jump('Scout','Tegenstander','Tegenstander')+'</div>')+reports21();

}
