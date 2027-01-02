function authority49(t=me()){
 const base=getW(),owner=t.id===base.owner21?.active;
 const role=owner?(base.club===t.id&&!base.unemployed20?'Eigenaar en trainer':'Eigenaar'):'Trainer';
 return '<p class="authority49">'+esc(role+' · '+t.name)+'</p>';
}
function releasedWage49(t,p){
 if(!p||w.finished||!modWorldDeals.canRelease11(w,t,p))return '';
 const day=modWorldMarket.deferred14(w,t.id)?164:w.day;
 const annual=52*modCorePlayers.wage(p);
 const remaining=modWorldFinance.round9(annual*(1-modWorldDeals.portion11(w,day)));
 const level=p.contract>1&&p.terms20?.adjust&&!w.custom&&w.strength?.[t.country]?
  modWorldFinance.wagePlan10(w,t).outlook.field49?.division:null;
 const next=52*modWorldDeals.saleWeek49(w,t,p,level);
 const change=level!=null&&level!==t.division?(level<t.division?'Bij promotie telt het hogere loon mee. ':'Bij degradatie telt het lagere loon mee. '):'';
 return '<div class="releasedWage49">'+
  line15('Minder vast loon in S'+w.year,cash(remaining),'Als hij vertrekt op '+dateLabel(w,day)+'. Eerder verdiend loon blijft verschuldigd.')+
  line15('Minder vast loon in S'+(w.year+1),cash(next),next?change+'De kosten van een opvolger zijn nog niet meegerekend.':'Zijn huidige contract eindigt dit seizoen.')+
  '</div>';
}
function saleWindow49(){
 const deferred=modWorldMarket.deferred14(w,w.club);
 const last=w.day<=26?26:end16(w);
 if(w.finished)return 'De transfermarkt opent volgend seizoen.';
 return deferred?'Vertrek vanaf '+dateLabel(w,164):
  'Directe transfers t/m '+dateLabel(w,last);
}
function offeredPlayer49({listing,player}){
 const t=me(),index=t.roster.indexOf(player),id=player.id;
 const open=modWorldIncoming.all28(w).filter(o=>o.id===id).sort((a,b)=>a.until-b.until);
 const scope=listing.target49?'Alleen '+name(listing.target49):'Openbaar';
 const since=Number.isInteger(listing.day)?' · '+dateLabel(w,listing.day):'';
 const delivered=listing.target49?(listing.answered49==null?'Nog niet bezorgd':'Ontvangen op '+dateLabel(w,listing.answered49)):'';
 const bid=open[0],reply=bid?btn('focus28:'+id+':'+bid.buyer,
  'Bod van '+esc(name(bid.buyer))+' · t/m '+esc(dateLabel(w,bid.until)),'primary'):'';
 const renewal=modWorldPlayerDialogue.canDiscuss49(w,player)?btn('renew:'+index,'Verlengen'):'';
 return '<article class="listed49"><header>'+btn('player:'+index+':Beheer',esc(player.name)+ico('next'),'listingName')+
  (listing.ask==null?'<small>Zonder vraagprijs</small>':'<span><small>Vraagprijs</small>'+modUiShared.cashSum49(listing.ask)+'</span>')+'</header>'+
  '<p>'+esc(scope+since)+(delivered?'<br>'+esc(delivered):'')+'</p>'+
  '<div class="listingState">'+(open.length?esc(quantity(open.length,'open bod','open biedingen')):'Geen open koopbod')+
  '<span>Contract t/m '+esc(contract16(w,player.contract))+'</span></div>'+reply+
  '<div class="listingActions">'+btn('listplayer:'+id,'Wijzigen')+renewal+'</div></article>';
}
function renewalListing49(p){
 const listing=modWorldListings.listing49(w,me(),p);
 if(!listing)return '';
 const direct=listing.target49;
 return '<div class="renewListing49"><p><span>'+esc(direct?'Aangeboden bij '+name(direct):'Op de transferlijst')+'</span>'+
  (listing.ask==null?'Zonder vraagprijs':modUiShared.cashSum49(listing.ask))+'</p><label><input id="withdrawOnRenew49" type="checkbox">'+
  '<span>'+(direct?'Aanbod intrekken bij verlenging':'Bij verlenging van de lijst halen')+'</span></label></div>';
}
// An introduction shares the price with one club. It is not a request
// to accept any bid automatically, even if it matches the asking price.
function introduce49(p,listing){
 const original=listing?.target49||'';
 const targets=Object.values(w.teams).concat(modWorldAbroad.schools42(w))
  .filter(t=>modWorldListings.recipient49(w,me(),t.id))
  .map(t=>[t.id,t.name+(t.outside42?' · externe werkgever':'')]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
 const unavailable=original&&!targets.some(([id])=>id===original);
 if(unavailable)targets.unshift([original,name(original)+' · nu niet beschikbaar']);
 const visibility=label('Aanbieden aan','<select id="saleScope49">'+options([['public','Alle clubs'],['direct','Eén club'],['invite','Alle clubs zonder vraagprijs']],original?'direct':listing?.ask===null?'invite':'public')+'</select>');
 const target='<div id="saleTarget49">'+label('Zoek een club','<input id="saleFilter49" type="search" autocomplete="off" placeholder="Typ een clubnaam">')+
  label('Aanbieden bij','<select id="saleClub49"></select>')+'</div>';
 const risk=modWorldDeals.releaseRisk42(w,me(),p);
 const warning=risk?.short||risk?.next45;
 const terms='<p>'+esc(saleTerms14(w.club,p.id))+'</p>';
 modal(p.name+' aanbieden','<div class="introduce49"><header>'+crest(me())+'<div>'+authority49()+
  '<small>'+esc(saleWindow49())+'</small></div></header>'+
  visibility+target+'<div id="asking49">'+label('Vraagprijs (€)','<input id="listask" data-euros="1000" inputmode="numeric" type="text" required aria-describedby="priceTip49" value="'+(listing?.ask??value(p))*1000+'">')+
  '<small id="priceTip49">In stappen van € 1.000. Vul 0 in voor een gratis vertrek.</small></div>'+
  '<p role="status" id="saleMessage49"></p>'+
  (warning?'<div class="saleAlert49">'+terms+'</div>':'')+
  '<details><summary>Loon en bezetting na verkoop</summary>'+
  (modWorldMarket.deferred14(w,w.club)?quiet('Je betaalt zijn loon tot de overstap. Dan ontvangt de club de transfersom.'):'')+
  (warning?'':terms)+releasedWage49(me(),p)+'</details>'+
  btn('confirmlist:'+p.id,'Bewaren','primary')+
  (listing?btn('unlist:'+p.id,original?'Aanbod intrekken':'Van lijst halen'):'')+'</div>');
 const scope=$('#saleScope49'),filter=$('#saleFilter49'),select=$('#saleClub49'),price=$('#listask');
 const confirm=$('#sheet').querySelector('[data-act^="confirmlist:"]');
 function update(){
  const direct=scope.value==='direct',invite=scope.value==='invite',id=select.value;
  $('#saleTarget49').hidden=!direct;
  $('#asking49').hidden=invite;
  price.disabled=invite;
  if(invite){
   confirm.disabled=false;
   confirm.textContent=listing?'Zonder vraagprijs bewaren':'Biedingen uitnodigen';
   $('#saleMessage49').textContent='Clubs zien dat hij te koop is en mogen zelf een bedrag bieden.'+
    (listing?.ask!=null?' Je vorige vraagprijs vervalt.':'')+' Je beslist zelf over elk bod.';
   return;
  }
  const same=direct&&original===id&&listing?.answered49!=null&&readEuros49(price)===listing.ask*1000;
  const invalid=!Number.isSafeInteger(readEuros49(price))||!price.validity.valid;
  confirm.disabled=invalid||direct&&(!id||!modWorldListings.recipient49(w,me(),id));
  confirm.textContent=direct?same?'Bewaren':'Aanbieden bij deze club':listing&&!original?'Vraagprijs bewaren':'Op transferlijst zetten';
  $('#saleMessage49').textContent=invalid?'Vul 0 of een veelvoud van € 1.000 in.':direct?
   (confirm.disabled?'Kies een beschikbare club.':same?name(id)+' heeft het aanbod op '+dateLabel(w,listing.answered49)+' ontvangen. Bij dezelfde prijs sturen we het niet opnieuw.':
    'Alleen '+name(id)+' ziet je prijs'+(modWorldMarket.windowOpen(w)?' bij de volgende marktronde.':' vanaf '+dateLabel(w,164)+'.')+
    (listing?' Dit vervangt je vorige aanbod.':'')+' Je beslist zelf over een bod.')
   :original?'De prijs wordt openbaar. Je eerdere aanbod vervalt.':'Clubs mogen een ander bedrag bieden. Jij beslist.';
 }
 const plain=talent29.searchKey49;
 function search(id){
  const words=plain(filter.value.trim()).split(/\s+/);
  const rows=targets.filter(([,text])=>words.every(word=>plain(text).includes(word)));
  select.innerHTML=options([['',rows.length?'Kies een club':'Geen clubs gevonden'],...rows],id);
  update();
 }
 filter.oninput=()=>search(select.value);
 price.oninput=scope.onchange=select.onchange=update;
 search(original);
}
// Keep the exact quote on the confirmation button. Closing the sheet drops
// the quote. A stale button cannot authorize another club or another offer.
const sales49=new WeakMap();
function reviewSale49(){
 const t=me(),o=w.incoming,percent=Number($('#incomingShare49')?.value??o?.sellOn??0);
 const p=o&&t.roster.find(a=>a.id===o.id);
 const quote=p&&modWorldMarket.saleQuote(w,p.id,percent);
 if(!quote){toast('Verkoop nu niet mogelijk. De club moet het bod kunnen betalen en de afspraken moeten nog kloppen.');return}
 const {later,price,share,extra}=quote;
 const split=quote.split?Math.floor(price/2):0;
 const immediate=later?0:price-split-share;
 const effect=modWorldDeals.releaseRisk42(w,t,p);
 const live=t.roster.filter(a=>a!==p&&modWorldEmergency.playable(w,t,a)).length;
 const count=later||effect?.next45?'':line15('Nu inzetbaar na verkoop',String(live));
 const forecast=modUiTransferTerms.squadOutlook,when=later?164:w.day;
 const before=effect.next45?modWorldRecruitment.entryGroup43(w,t,1):forecast.at(w,t,when).ready;
 const after=before.filter(x=>x.id!==p.id);
 const advice=modWorldDeals.saleAdvice31(w,t,p.id);
 modal('Verkoop controleren','<section class="reviewSale49">'+authority49(t)+
   '<h3>'+esc(p.name)+' naar '+esc(name(o.buyer))+'</h3>'+
   quiet('Bod geldig tot en met '+dateLabel(w,o.until)+'. Na bevestiging ligt de verkoop vast.')+
   (advice?line15('Advies van '+esc(advice.name),dateLabel(w,advice.day),esc(advice.msg)):'')+
   (later||split||share?line15('Transfersom',cash(price)):'')+
   (share?line15('Naar '+esc(name(quote.beneficiary)),cash(share),'Eerdere doorverkoopafspraak'):'')+
   line15('Direct te ontvangen',cash(immediate))+
   (later?line15('Bij de overstap',cash(price-share),dateLabel(w,when)):'')+
   (split?line15('Volgend seizoen',cash(split),'Tweede termijn'):'')+
   (extra?line15('Bij promotie van '+esc(name(o.buyer)),cash(extra),'Alleen bij promotie'):'')+
   line15('Clubkas na akkoord',cash(t.cash+immediate))+releasedWage49(t,p)+
   line15('Bij latere doorverkoop',percent?percent+'% van de winst':'Geen aandeel')+count+
   (effect?.short||effect?.next45||later||live<5?'<p class="'+(effect?.short||live<5?'warning17':'muted')+'">'+esc(saleTerms14(w.club,p.id))+'</p>':'')+
   forecast.delta(w,t,before,after,null,effect.next45?'Bezetting bij de volgende inschrijving.':'Verwachte opstelling en inzet bij overdracht op '+dateLabel(w,when)+'.')+
   '<div class="actions">'+btn('close','Annuleren')+btn('approveSale49','Verkoop bevestigen','primary')+'</div></section>');
 sales49.set($('#sheet [data-act="approveSale49"]'),{offer:o,quote,percent,owner:t});
}
// Market, scouting and academy share the same portrait and the same
// visible grade. Do not query hidden aptitude or the contract salary here.
function portrait346(p,t,youth=false){
 const colour=t?modUiPrestige.color(t):'#177a91',trim=t?modUiPrestige.trim49(t):'#dbe7f0';
 const kit=youth?'<svg class="junior346" viewBox="0 0 42 39" aria-hidden="true"><path d="M14 2Q21 9 28 2L35 4 41 13 34 17 32 14V37H10V14L8 17 1 13 7 4Z"/><path d="M17 6h8v31h-8z"/><path d="M12 3Q21 13 30 3M5 10 10 13M37 10 32 13"/></svg>':modUiPlayerProfile.portrait49(p);
 return '<span class="face346" style="--kit:'+colour+';--trim:'+trim+'">'+kit+'</span>';
}
function ratingChip346(value){
 return '<b class="grade346 '+modUiShared.rating346(value)+'">'+esc(value)+'</b>';
}
function links346(routes){
 return '<nav class="links346" aria-label="Snel naar">'+routes.map(([k,page,symbol,title])=>
  jump(k,page,ico(symbol)+'<span>'+esc(title)+'</span>','link346')).join('')+'</nav>';
}
const marketViews346=new WeakMap();
function marketView346(){
 const source=modWorldDeals.world42(w);
 if(!marketViews346.has(source))marketViews346.set(source,new Map());
 const views=marketViews346.get(source),key=w.club+'/'+(marketFilter==='watch'?'list':'market');
 if(!views.has(key))views.set(key,{pair:['rating','potential']});
 return views.get(key);
}
// Season totals are public, and use the same coverage logic as the
// player page. A current employer must not inherit another club's goals.
function marketPerformance346(p,t){
 if(!t||!w.teams[t.id])return {};
 const u=modWorldCareer.usage14.report49(w,p,w.year,t.id),a=squad14.perf(w,t,p);
 return {games:u.games,goals:modUiClubSquad.goals345(p,t.id,w.year,u.games,a),grade:a.grade};
}
const marketFields346={
 rating:['Rating','Rating'],potential:['Mogelijke piek','Piek'],age:['Leeftijd','Leeft.'],info:['Informatie','Info'],
 power:['Schotkracht','Kracht'],aim:['Precisie','Prec.'],mass:['Massa','Massa'],stamina:['Conditie','Cond.'],
 games:['Duels bij deze club','Duels'],goals:['Goals bij deze club','Goals'],grade:['Gemiddeld cijfer bij deze club','Gem.'],
 contract:['Contractduur in seizoenen','Seiz.']
};
function marketCodes346(pair){
 return '<div class="codes346"><span>Speler</span>'+pair.map((key,i)=>
  '<label><span>'+marketFields346[key][1]+'</span>'+ico('next')+
  '<select data-market-col346="'+i+'" aria-label="'+(i?'Tweede':'Eerste')+' statistiek">'+
   options(Object.entries(marketFields346).map(([k,[label]])=>[k,label]),key)+'</select></label>'
 ).join('')+ico('star')+'</div>';
}
function marketStat346(key,p,t){
 if(key==='age')return p.age;
 if(key==='potential'&&t===me())return '≈ '+range20(p,key);
 if(key==='contract')return t&&Number.isInteger(p.contract)&&p.contract>0?p.contract:'–';
 if(key==='info')return Math.round(modWorldMarket.scouting20(w,p))+'%';
 if(['games','goals','grade'].includes(key)){
  const x=marketPerformance346(p,t)[key];
  return x==null?'–':key==='grade'?x.toFixed(2).replace('.',','):x;
 }
 return range20(p,key);
}
function marketNumbers346(pair,p,t){
 return pair.map(key=>{
  const value=marketStat346(key,p,t),label=marketFields346[key][0];
  const metric=key==='rating'?ratingChip346(value):'<span>'+esc(value)+'</span>';
  return '<span class="num346" data-measure346="'+key+'" aria-label="'+esc(label+(value==='–'?' onbekend':' '+value))+'">'+metric+'</span>';
 }).join('');
}
function star346(owner,p){
 const active=!!w.watchlist?.some(x=>x.id===p.id);
 if(!modWorldMarket.marketDesk49(w)||!modWorldDeals.controls42(w,me())||owner===w.club&&!active)return '';
 const label=active?'Van verlanglijst halen':'Op verlanglijst zetten';
 return '<button type="button" class="star346" data-act="watch:'+esc(owner)+':'+esc(p.id)+'" aria-label="'+esc(p.name)+' · '+label+'" aria-pressed="'+active+'">'+ico('star')+'</button>';
}
function bindMarket346(){
 const root=$('#app .marketList');
 if(!root)return;
 const view=marketView346();
 for(const picker of root.querySelectorAll('[data-market-col346]')){
  picker.onchange=()=>{
   const index=Number(picker.dataset.marketCol346),other=1-index;
   if(view.pair[other]===picker.value)view.pair[other]=view.pair[index];
   view.pair[index]=picker.value;
   // Refresh only the visible rows. Changing a comparison must not
   // discard an unsubmitted search, close a filter, or reprice the world.
   for(const select of root.querySelectorAll('[data-market-col346]')){
    const key=view.pair[+select.dataset.marketCol346];
    select.value=key;
    select.parentNode.querySelector('span').textContent=marketFields346[key][1];
   }
   for(const row of root.querySelectorAll('.compact346 .offer16')){
    const [action,owner,id]=row.dataset.act.split(':');
    const t=w.teams[owner]||modWorldAbroad.employer42(w,owner);
    const p=action==='player'?me().roster[+owner]:(t?.roster||w.free).find(p=>p.id===id);
    if(!p)continue;
    row.querySelector('.numbers346').innerHTML=marketNumbers346(view.pair,p,action==='player'?me():t);
   }
  };
 }
}
function transfer(){
 const incoming=w.incoming;
 const more=modWorldIncoming.all28(w).length-1;
 const bidCard=incoming?panel('Bod op '+esc(incoming.name),authority49()+
  '<div class="buyer49">'+crest(w.teams[incoming.buyer])+'<div><b>'+esc(name(incoming.buyer))+'</b>'+
  '<small>Geldig t/m '+dateLabel(w,incoming.until)+'</small></div><strong>'+cash(incoming.price)+'</strong></div>'+
  (incoming.dependent49?'<p>Bod onder voorbehoud. De koper wil eerst verkopen. Je mag ook een ander bod kiezen.</p>':'')+
  (incoming.sellOn?'<p class="profit49">Plus '+incoming.sellOn+'% van de doorverkoopwinst</p>':'')+
  stepWarning42(me().roster.find(p=>p.id===incoming.id),w.teams[incoming.buyer])+futureOffer14(w.club,true)+
  label('Jouw keuze bij doorverkoop',resaleOptions49('incomingShare49',incoming.sellOn??0))+
  '<small id="netBid14" aria-live="polite">'+esc(incomingAmount14(incoming.price))+'</small><div class="actions">'+
  btn('acceptincoming','Verkoop controleren','primary')+(!incoming.countered?btn('counterincoming','Tegenprijs vragen'):'')+btn('declineincoming','Afwijzen')+'</div>'+
  (modWorldIncoming.unreasonable49(w)?'<details><summary>Onredelijk bod?</summary>'+
   quiet('Je bestuur vindt het openingsbod uitzonderlijk laag. Als je dit zo laat weten, verslechtert de relatie met '+esc(name(incoming.buyer))+'. Je kunt ook gewoon afwijzen.')+
   btn('declineincoming:low','Afwijzen als onredelijk')+'</details>':'')+
  (more>0?quiet(quantity(more,'ander bod','andere biedingen')+' open'):''),'accent offerReceived49'):'';
 const o=w.offers.map(o=>{
  const counter=o.state==='counter',personal=o.personal17;
  const ongoing=personal&&modWorldPlayerDialogue.find(w,me(),o,o.owner);
  const financial29=counter?'':modUiTransferTerms.paymentLines49(w,me(),o);
  const rival28=w.tenders28?.find(x=>x.id===o.id&&x.buyer===o.rival?.id&&x.until>=w.day&&x.year===w.year);
  if(page15==='Tegenbod'&&!counter)return '';
  const seller=w.teams[o.owner],source=o.owner==='free'?'Transfervrij':name(o.owner);
  const title=counter?(personal?'Loonwens · '+source:'Tegenbod van '+source):source;
  const time=counter?'Reageer uiterlijk '+dateLabel(w,o.expires):
   (o.at346!=null?'In behandeling · kies Verder':(o.wait20?o.wait20+' · ':'')+'Antwoord rond '+dateLabel(w,modWorldMarket.offerDate49(o)))+' · geldig t/m '+dateLabel(w,o.expires);
  return '<article class="bid17 offerReply49"><div class="replyHeader49">'+(seller?modUiShared.crest(seller):'')+
   '<div><b>'+esc(o.name||'Speler')+'</b><small>'+esc(title)+'</small></div></div>'+
   '<small class="replyDeadline49">'+esc(time)+(counter&&rival28?' · '+esc(name(rival28.buyer))+' heeft ook geboden':'')+'</small>'+
   '<small>'+esc(modWorldDeals.roles17[o.role17])+'</small><small class="replyPay49"><span>'+modUiShared.quantity(o.years??3,'seizoen','seizoenen')+
   '</span><span class="replyWage49">'+modUiShared.cashSum49(personal||o.week17)+' per week</span></small>'+
   modUiPlayerDialogue.pendingPact49(w,me(),o)+
   financial29+modUiTransferTerms.counterPlan42(w,me(),o)+(modWorldMarket.deferred14(w,o.owner)?'<small>'+pendingTerms14(o)+'</small>':'')+
   '<div class="actions">'+(counter?(ongoing?'':acceptPrice49(w,o))+
    (personal&&!o.payReply29?btn('package34:'+o.id,ongoing?'Gesprek hervatten':'Pakket wijzigen','tiny'):'')+
    (personal&&!ongoing&&!o.payReply29?btn('payreply29:'+o.id,'Loon verbeteren','tiny'):'')+(!personal&&!o.revised&&w.day<=o.expires&&o.ask-o.bid>1?btn('revise:'+esc(o.id),'Nieuw bod','tiny'):''):'')+btn('cancel:'+esc(o.id),'Intrekken','tiny')+'</div></article>';
 }).join('');
 const verbose=modUiSaves.preferences(w.id).skills===true;
 const columns=marketView346().pair;
 const lastYear=marketFilter==='last'&&transferSection==='Markt';
 const rental=marketFilter==='loan'&&transferSection==='Markt';
 const rows=items=>items.map(({p,owner,quote})=>{
  const action=owner===w.club?'player:'+me().roster.indexOf(p):(rental&&owner.startsWith('ext')?'rent42:':'bid:')+esc(owner)+':'+esc(p.id);

  const seller=w.teams[owner],ours=owner===w.club,running=w.offers.some(o=>o.id===p.id);
  const later=owner!==w.club&&!owner.startsWith('ext')&&modWorldMarket.deferred14(w,owner),signed=modWorldMarket.agreement14(w,p);
  // Only mirror the visible profile's permission to enter a bid, after
  // pagination. This says nothing about an acceptable fee or a loan.
  const closed=seller&&!ours&&!rental&&!p.loan&&!signed&&!running&&!banned(me(),w.year)&&
   modWorldMarket.canBuy14(w,owner)&&availablePlaces(w,me())>0&&!modWorldDeals.sellerOpen11(w,seller,p,me());
  const listed=!closed&&seller&&position(w,seller,p).listed;
  const pre=w.preBids42?.some(o=>o.year===w.year&&o.id===p.id&&o.to===w.club);
  const marker=p.loan&&owner!==w.club?'<em>Verhuurd'+(p.loan.end42?' tot '+dateLabel(w,p.loan.end42):'')+'</em>':signed?'<em>Vastgelegd · '+moveDate42(w,signed)+'</em>':
   pre?'<em>Voorstel loopt</em>':owner!=='free'&&owner!==w.club&&modWorldMarket.preOpen42(w,p)?'<em>'+(p.terms20?.extend?'Cluboptie':'Voorcontract')+'</em>':(running||w.crossBids42?.some(o=>o.id===p.id&&o.to===w.club))?'<em>Bod loopt</em>':later?'<em>Vanaf '+dateLabel(w,164)+'</em>':'';
  const ask31=w.offers.find(o=>o.id===p.id&&o.owner===owner&&o.state==='counter'&&!o.personal17&&o.expires>=w.day)?.ask;
  const price=owner==='free'&&signed?'Zonder club':owner==='free'?'Transfervrij'+(p.prior20?.club?.startsWith('ext')?' · voorheen '+(modWorldAbroad.employer42(w,p.prior20.club)?.country||'buitenland'):''):
   rental?quote.fee==null?'Huur navragen':'Huursom '+cash(quote.fee):ours?'Marktwaarde '+cash(value(p)):
   quote?.published!=null?'Vraagprijs '+cash(quote.published):Number.isFinite(ask31)?'Tegenbod '+cash(ask31):
   p.loan?'Verhuurd':signed?'Overstap vastgelegd':'Geen openbare vraagprijs';
  const showDraft=!ours&&!rental&&!p.loan&&!signed&&quote?.signing!=null;
  const packageCost=showDraft&&(marketSort==='price'||marketFee!=='')?
   '<small>Bod van de staf '+cash(quote.fee)+'</small><small>Incl. tekengeld '+cash(quote.cost)+'</small>':'';
  const wages=ours||rental&&quote.weekly!=null?'<small>Weekloon '+cash(ours?wage(p):quote.weekly)+'</small>':
   showDraft&&(marketSort==='weekly'||marketWage!=='')?'<small>Stafvoorstel '+cash(quote.weekly)+' per week</small>':'';
  const available=p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':awayOnDuty(w,p)?'Interland':'';
  const employer=owner==='free'?'':owner.startsWith('ext')?esc(modWorldAbroad.employer42(w,owner)?.country||name(owner)):esc(name(owner));
  const tag=(!signed&&(!p.loan||ours)&&quote?.tag&&quote.tag!=='Internationaal'?quote.tag:'');
  const flags=marker+(closed?'<em>Club wil nu geen koopbod</em>':!signed&&listed?'<em>Te koop</em>':'')+[tag,available].filter(Boolean).map(x=>'<em>'+esc(x)+'</em>').join('');
  const profile=owner===w.club?p.profile:modWorldRecruitment.observation42(w,me(),p).profile;
  const bio=p.age+' jaar · '+esc(profile)+(employer?' · '+employer:'');
  const more=verbose||marketFilter==='free',team=seller||modWorldAbroad.employer42(w,owner);
  const identity=portrait346(p,team)+'<span class="profile346"><span class="findName49"><strong>'+esc(p.name)+'</strong></span>'+
   '<span class="findBio49">'+flag(p.nat)+bio+'</span></span>';
  const terms=verbose||price!=='Geen openbare vraagprijs'?'<span>'+price+'</span>':'';
  const contract=p.contract&&owner!=='free'&&(verbose||marketSort==='contract'||lastYear)?'<small>'+quantity(p.contract,'seizoen','seizoenen')+'</small>':'';
  const summary=terms+contract+packageCost+wages;
  const heading='<span class="offerhead16 marketName49">'+identity+(verbose?ratingChip346(range20(p,'rating')):
   '<span class="numbers346">'+marketNumbers346(columns,p,team)+'</span>')+'</span>';
  return '<article class="prospect346 '+(verbose?'full346':'compact346')+'">'+btn(action,heading+
   (summary?'<span class="marketPrice49">'+summary+'</span>':'')+
   (flags?'<span class="tags16">'+flags+'</span>':'')+
   (more&&owner==='free'?'<small class="freeReason">'+(p.prior20?.year===0?'Geschatte voorgeschiedenis · ':'')+esc(modUiClubStart.freeReason(p))+'</small>':'')+
   (verbose?'<span class="abilities16">'+[['Piek',marketStat346('potential',p,team)],['Kracht',range20(p,'power')],['Precisie',range20(p,'aim')],['Massa',range20(p,'mass')],['Conditie',range20(p,'stamina')]].map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')+'</span>'+(owner!==w.club?'<small>Scouting · '+Math.round(modWorldMarket.scouting20(w,p))+'% informatie</small>':''):'')+followNote(w,owner,p),'offer16')+
   star346(owner,p)+'</article>';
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
  if(marketText&&!talent29.playerSearch49(w,p,w.teams[owner]||modWorldAbroad.employer42(w,owner),marketText))continue;
  const quote=marketFilter==='watch'&&owner===w.club?
   {fee:value(p),cost:0,weekly:wage(p),tag:p.loan?'Gehuurd':'Eigen speler'}:marketQuote(w,owner,p,rental);
  if(!quote||marketFilter==='budget'&&(quote.safe===false||quote.safe==null&&quote.cost>modWorldFinance.bridgeRoom44(w,me(),quote.weekly,quote.cost))||marketFee!==''&&(!Number.isFinite(quote.fee)||quote.fee>Number(marketFee))||
    marketWage!==''&&(!Number.isFinite(quote.weekly)||Math.round(quote.weekly*100000)>Math.round(Number(marketWage)*100000)))continue;
  candidates.push({p,owner,quote});
 }
 const need42=modWorldRecruitment.recruitmentNeed(me(),{...modWorldRecruitment.view14(w,me()),spendable44:modWorldFinance.bridgeRoom44(w,me())});
 // Rank the candidates on the scout's report, using exactly the same observations as the filters.
 for(const row of candidates){
  const {p,quote}=row,guess=k=>modUiTransferTerms.guess20(w,p,k)[2];
  if(marketSort==='fit'){
   const estimate=modWorldRecruitment.report9(w,me(),p);
   row.fit=quote.cost==null?Infinity:-modWorldRecruitment.recruitScore(me(),estimate,quote.cost,need42,rental)+(quote.cost>need42.depth.spendable44||quote.safe===false?24:0);
   if(marketNeed)row.need=needsScore({age:p.age,power:guess('power'),aim:guess('aim'),mass:guess('mass'),stamina:guess('stamina'),potential:guess('potential')},marketNeed);
  }else if(marketSort==='value')row.worth=value(modWorldRecruitment.report9(w,me(),p));
  else if(['games','goals','grade'].includes(marketSort))row.grade=marketPerformance346(p,w.teams[row.owner])[marketSort];
  else if(marketSort==='info')row.grade=modWorldMarket.scouting20(w,p);
  else if(['rating','potential',...Object.keys(attributes)].includes(marketSort))row.grade=guess(marketSort);
 }
 });
 const rank=(a,b)=>marketSort==='weekly'?a.quote.weekly-b.quote.weekly:marketSort==='value'?a.worth-b.worth:marketSort==='contract'?a.p.contract-b.p.contract:marketSort==='price'?a.quote.cost-b.quote.cost:marketSort==='age'?a.p.age-b.p.age:marketSort==='fit'?a.fit-b.fit:b.grade-a.grade;
 const withoutTerms=x=>['fit','weekly','price'].includes(marketSort)?x.quote.cost==null:
  ['games','goals','grade'].includes(marketSort)?x.grade==null:marketSort==='contract'?x.owner==='free'||!x.p.contract:false;
 candidates.sort((a,b)=>withoutTerms(a)-withoutTerms(b)||(marketNeed&&marketSort==='fit'?b.need-a.need:0)||rank(a,b));
 const pageSize=6,pages=Math.max(1,Math.ceil(candidates.length/pageSize));marketPage=Math.min(marketPage,pages-1);
 const search='<div class="queryFind49"><input type="search" enterkeyhint="search" id="markettext" aria-label="Speler of club" placeholder="Zoek speler of club" value="'+esc(marketText)+'"><button aria-label="Zoeken" data-act="findmarket">'+ico('search')+'</button></div>';
 const sortOptions=[['fit','Stafadvies voor je team'],['rating','Rating ↓'],['price',rental?'Huursom ↑':'Koopsom + tekengeld ↑'],
  ['age','Jongste eerst'],['potential','Potentie ↓'],['weekly',rental?'Weekloon ↑':'Loon in stafvoorstel ↑'],['value','Waarde volgens staf ↑'],
  ['contract','Looptijd ↑'],['info','Informatie ↓'],...Object.entries(attributes).map(([key,title])=>[key,title+' ↓']),
  ['games','Duels ↓'],['goals','Goals ↓'],['grade','Gem. cijfer ↓']];
 const finder=label('Werkland','<select id="marketcountry">'+options([['','Alle landen'],...nations.map(x=>[x.n,x.n]).sort((a,b)=>a[1].localeCompare(b[1]))],marketCountry)+'</select>')+
  label('Sorteren op','<select id="marketsort">'+options(sortOptions,marketSort)+'</select>');
 const needs='<div class="budget16">'+label((rental?'Max. huursom':'Max. koopsom¹')+' (€)','<input id="marketfee" inputmode="numeric" placeholder="Onbeperkt" type="text" data-euros="1" value="'+esc(marketFee!==''?Math.round(marketFee*1000):'')+'">')+label(rental?'Max. weekloon (€)':'Max. weekloon¹ (€)','<input id="marketwage" inputmode="numeric" placeholder="Onbeperkt" type="text" data-euros="1" value="'+esc(marketWage!==''?Math.round(marketWage*1000):'')+'">')+(rental?'':'<small class="marketLimits49">¹ Berekend met het voorstel van je staf.</small>')+'</div><div class="extra16" hidden>'+detailedFilters(w,marketDetail)+'</div><div class="stats8" hidden>'+minimaForm(marketMinima)+'</div>';
 const count8=Object.keys(marketDetail).length+[marketCountry,marketNeed,marketFee,marketWage,marketSort==='fit'?'':marketSort].filter(v=>v!=='').length+Object.values(marketMinima).filter(Boolean).length;
 const filters='<div class="marketFind49">'+search+'<div class="marketTools8">'+('<select id="marketfilter" aria-label="Kandidaten">'+options([['all','Alle kandidaten'],['international','Internationaal'],['buy','Onder contract'],['last','Laatste contractjaar'],['listed','Op transferlijst'],['exit17','Wil vertrekken'],['bench17','Weinig speeltijd'],['watch','Mijn verlanglijst'],['young','23 jaar en jonger'],['loan','Huren'],['free','Vrije spelers'],['budget','Binnen budget'],...['Afmaker','Regisseur','Anker','Loper','Allrounder'].map(x=>[x,x])],marketFilter)+'</select>')+btn('showfilters','<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h4m6 0h8M3 18h8m6 0h4M10 3v6m4 6v6"/></svg>Filters'+(count8?' · '+count8:''),'marketToggle8'+(count8?' sel':'')).replace('<button ','<button aria-controls="more-filters" aria-expanded="false" ')+'</div></div><div id="more-filters" hidden><div class="pills15">'+btn('filterpane:main','Budget','sel')+btn('filterpane:extra','Speler')+btn('filterpane:stats','Kwaliteit')+'</div><div class="search16">'+finder+quickNeeds(marketNeed)+'</div>'+needs+'<small id="warn8" role="alert"></small><div class="actions">'+btn('applyfilters','Toon spelers','primary')+btn('clearfilters','Wissen')+'</div></div>';
 const outlook=budgetForecast(w,me());
 const clock31=w.finished?'Seizoen afgesloten':lastYear?'Voorcontract · aansluiting volgend seizoen':windowOpen(w)?(w.day===26||w.day===end16(w)?'Laatste dag':'Open t/m '+dateLabel(w,w.day<=26?26:end16(w))):'Aansluiting vanaf '+dateLabel(w,164);
 const more31=nav&&!international&&!modWorldIncoming.all28(w).length&&!modWorldLoans.requests49(w).length&&!w.offers.some(o=>o.state==='counter')&&!banned(me(),w.year)&&w.day!==26&&w.day!==end16(w)?'<details class="hub31"><summary>Interesse en transferzaken</summary>'+nav+'</details>':nav;
 const compact=more31.startsWith('<details class="hub31">');
 const routes=links346([['Scout','Zoeken','scout','Scouting'],['Transfers','Clubrelaties','deal','Clubrelaties'],['Transfers','Shortlist','star','Verlanglijst'],['Transfers','Huur','swap','Huur en opties']].filter(([,target])=>target!==page15));
 const watchOnly=marketFilter==='watch'&&!count8&&!marketText&&!(w.watchlist||[]).length;
 const pager=pages>1?'<div class="actions">'+(marketPage?btn('marketpage:'+(marketPage-1),'‹ Vorige','tiny'):'')+
  '<small>Pagina '+(marketPage+1)+' van '+pages+'</small>'+(marketPage+1<pages?btn('marketpage:'+(marketPage+1),'Volgende ›','tiny'):'')+'</div>':'';
 const toggle='<button type="button" class="viewMarket" data-act="marketStats" aria-pressed="'+verbose+'" aria-label="'+(verbose?'Compacte lijst':'Toon kwaliteiten')+'">'+ico(verbose?'list':'chart')+(verbose?'Compact':'Kaarten')+'</button>';
 return (compact?'':more31)+panel('Transfermarkt','<details class="clock31"><summary><b class="'+(me().cash<0?'negative346':'')+'">'+ico('coins')+'Clubkas '+modUiShared.cashSum49(me().cash)+'</b><span>'+ico('calendar')+clock31+'</span></summary>'+marketClock14()+'<div class="market-outlook">'+quantity(me().roster.length,'speler')+' · Verwacht saldo aan het eind van het seizoen '+modUiShared.estimateCash(outlook?.closing??me().cash)+'</div>'+(rental?'':marketFilter==='free'?'<small>Geen transfersom. Open de speler voor zijn voorwaarden. Het loonfilter gebruikt het voorstel van je staf.</small>':'<small>¹ Je staf zet een bod voor drie jaar klaar. De prijs- en loonfilters gebruiken dit voorstel. Open het dossier voor de voorwaarden van de speler. Jij beslist wat je biedt.</small>')+'</details>'+(w.offers.length||!w.finished&&(w.day===26||w.day>=break15())?'<div class="actions">'+(w.offers.length?jump('Transfers','Verstuurd','Lopende biedingen · '+w.offers.length):'')+marketStep14()+'</div>':'')+quick+
  (lastYear?'<div class="pendingDeal14"><b>Laatste contractjaar</b><span>'+(!w.finished&&w.day>=Math.ceil(end16(w)/2)?'Open een dossier om een voorcontract voor volgend seizoen te bespreken.':'Voorcontracten zijn mogelijk vanaf '+dateLabel(w,Math.ceil(end16(w)/2))+'.')+' Bij een voorcontract betaal je geen transfersom. De prijs en budgetfilters hieronder gelden voor gewone koop.</span></div>':!w.finished&&w.day>=Math.ceil(end16(w)/2)?btn('dealview:last','Voorcontracten · zoek laatste contractjaar','a21-film'):'')+filters+'<div class="market-summary"><small>'+quantity(candidates.length,'kandidaat','kandidaten')+'</small><label class="sort31">'+ico('sort')+'<span></span><select id="sort31" aria-label="Direct sorteren"></select></label>'+toggle+'</div>'+(count8?'<div class="applied8"><small id="applied8"></small>'+btn('clearfilters','Wis alles','tiny')+'</div>':'')+(rental?'<small>Bedragen bij 100% loon. '+(marketFee!==''||marketWage!==''?'Het budgetfilter toont alleen bekende bedragen.':'Bij ‘Huur navragen’ open je eerst het profiel.')+'</small>':'') +
  (verbose?'<details class="fold29 peakNote"><summary>Scouting · '+Math.round(modWorldMarket.scoutingBase49(me()).total)+'% basiskennis</summary>'+
   quiet(modUiTransferTerms.knowledgeBasis49(me()))+quiet('De scout schat de huidige rating en de mogelijke piek apart. Een lage schatting voorspelt geen achteruitgang.')+'</details>':'')+(!verbose&&candidates.length?marketCodes346(columns):'')+'<div class="list">'+(rows(candidates.slice(marketPage*pageSize,(marketPage+1)*pageSize))||'<div class="none8"><b>Geen spelers gevonden</b><small>'+(watchOnly?'Tik op de ster bij een speler om hem hier te bewaren.':rental?'Je ziet aangeboden spelers en spelers die je club al kent. Volg een speler via zijn profiel om hem terug te vinden.':marketCountry?'Bij vrije spelers telt het land van de laatste club. Wis het land om iedereen te zien.':'Probeer minder filters of zoek jeugdspelers via Scouting.')+'</small>'+(watchOnly?jump('Transfers','Markt','Naar de markt'):rental&&marketText?btn('dealview:all','Zoek bij alle spelers','tiny'):count8?'':btn('clearfilters','Toon iedereen','tiny'))+'</div>')+pager+'</div>','marketList market346')+(compact?more31:'')+routes;
 });
 }
 if(transferSection==='Transacties'){
  const recent=w.deals||[],own=recent.filter(d=>d.from===w.club||d.to===w.club||d.beneficiary===w.club).slice(0,80);
  const links=modUiDesk.transferLines49(w,me(),own);
  const list=items=>items.slice(0,80).map(d=>{
   const parts=links.get(d)?.parts,prior=d.share&&d.beneficiary===w.club;
   const day=dateLabel({year:d.year,aug16:w.aug16||d.year<=w.lastAug16},d.day);
   const from=d.from==='free'?'Vrije markt':name(d.from);
   const line='S'+d.year+' · '+day+' · '+esc(d.type)+' · '+esc(from)+' → '+esc(name(d.to));
   // An ordinary entry already shows the full fee. Show the gross amount
   // separately if only the net fee or the prior club's share is ours.
   const showFee=!parts||d.share&&d.to!==w.club;
   const head=showFee?'<div class="moneyrow"><span><strong>'+esc(d.name)+'</strong></span><b>'+cash(d.fee)+'</b></div>':'<b>'+esc(d.name)+'</b>';
   const outgoing=d.share&&d.from===w.club&&!prior?
    '<div class="moneyrow"><span>Winstdeel voor '+esc(name(d.beneficiary))+'</span><b>'+cash(d.share)+'</b></div>':'';
   const entries=(parts||[]).map(([label,n])=>{
    if(label==='Verkoop en verhuur'&&prior&&d.from!==w.club)label='Aandeel in de winst';
    else if(label==='Verkoop en verhuur'&&outgoing)label='Netto-opbrengst';
    else if(label==='Aankoop en huur'||label==='Verkoop en verhuur')
     label=d.type==='Huur'||d.type==='Verhuur'?'Huursom':'Transfersom';
    return modUiAccounts.row(label,n,true,true);
   }).join('');
   return '<div class="row"><div class="grow">'+head+'<small>'+line+'</small>'+outgoing+entries+'</div></div>';
  }).join('')||'<p>Nog geen afgeronde transfers.</p>';
  return nav+panel('Jouw transacties',list(own)+(own.length?quiet('De bedragen horen bij de transferposten in het kasboek. Uitgestelde termijnen, depot en contractkosten staan apart.')+jump('Geld','Transfers','Naar de boekingen'):''))+panel('Wereldmarkt',list(recent.filter(d=>d.from!==w.club&&d.to!==w.club&&d.beneficiary!==w.club)));
 }
 if(transferSection==='Biedingen'){
  const listed=saleListings(w);
  if(page15==='Ontvangen')return nav+rentRequests49()+(bidCard||panel('Ontvangen biedingen',quiet('Er zijn geen openstaande koopbiedingen op jouw spelers.')+jump('Transfers','Te koop','Transferlijst')))+queue28();
  if(page15!=='Te koop'){
   const heading=page15==='Tegenbod'?(o?'Actie nodig · tegenbiedingen':'Tegenbiedingen'):'Verstuurde biedingen';
   const offers=o||(w.offers.length?quiet('Je wacht nog op een reactie.')+jump('Transfers','Verstuurd','Bekijk je biedingen'):
    quiet('Geen lopende koopbiedingen.')+jump('Transfers','Bodarchief','Afgehandelde biedingen'));
   return nav+(page15==='Verstuurd'?waitingRent49():'')+panel(heading,offers+'<div class="actions">'+marketStep14()+'</div>');
  }
  return nav+panel(listed.some(x=>x.listing.target49)?'Aangeboden spelers':'Op de transferlijst',
   '<p class="saleWindow49">'+ico('calendar')+esc(saleWindow49())+'</p>'+
   (listed.length?listed.map(offeredPlayer49).join(''):quiet('Open een speler en kies ‘Op transferlijst’ bij Beheer.')+jump('Selectie','Contracten','Naar de selectie')));
 }
 if(transferSection==='Scouting')return nav+reports21()+links346([['Scout','Vergelijken','team','Vergelijken'],['Scout','Tegenstander','tactics','Tegenstander']]);

}
