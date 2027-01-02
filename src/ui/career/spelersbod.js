// One set of inputs per dossier. Changing panels must never send an offer,
// reset a counteroffer, consume a scouting slot or advance the day.
function bidPage49(key,content){
 return '<section data-bid-page="'+key+'"'+(key==='profile'?'':' hidden')+'>'+content+'</section>';
}
function bidLink49(key,text,icon='',id='',style=''){
 return '<button type="button" class="'+style+'" data-bid-step="'+key+'"'+(id?' id="'+id+'"':'')+'>'+
  (icon?ico(icon):'')+'<span>'+text+'</span></button>';
}
function watch344(v,p){
 const active=!!w.watchlist?.some(x=>x.id===p.id);
 return '<button type="button" class="wish344" data-act="watch:'+esc(v)+':'+esc(p.id)+'" aria-pressed="'+active+'">'+
  ico('star')+'<span>'+(active?'Ontvolgen':'Verlanglijst')+'</span></button>';
}
function quick344(v,p,options){
 const report=scoutLine49(p,ico('scout')+'<span>Scouten</span>');
 return '<div class="bidActions49 quick344">'+options+report+watch344(v,p)+'</div>';
}
function profileTabs344(p,external=false){
 if(!w.globe20)return '';
 const link=(key,label)=>btn('story20:'+esc(p.id)+key,label);
 return '<div class="bidLinks49 dossierTabs344"><b>Overzicht</b>'+link(':stats','Statistieken')+link(external?'':':clubs','Loopbaan')+'</div>';
}
function bindBidPages49(root){
 modUiPlayerProfile.bindSeason344(root);
 const pages=[...root.querySelectorAll('[data-bid-page]')],steps=[...root.querySelectorAll('[data-bid-step]')];
 const bar=root.querySelector('.bidSteps49'),back=root.querySelector('.bidBack49');
 const targets=new Set(Array.from(bar?.children||[],b=>b.dataset.bidStep));
 function show(key){
  const amount=root.querySelector('#amount[data-euros]');
  if(amount&&!amount.validity.valid&&['contract','talk','review'].includes(key)){
   show('club');
   amount.focus();
   return;
  }
  const page=pages.find(el=>el.dataset.bidPage===key);
  if(!page)return;
  for(const el of pages)el.hidden=el!==page;
  back.hidden=key==='profile';
  if(bar){
   bar.hidden=!targets.has(key);
   for(const el of bar.children)el.setAttribute('aria-pressed',String(el.dataset.bidStep===key));
  }
  const action=root.querySelector('[data-act^="makebid:"]');
  if(key==='review'&&action){
   const invalid=page.querySelector('#costpreview').classList.contains('warning17');
   page.querySelector('.beforeBid49').hidden=invalid||!action.hidden;
   page.querySelector('.fixBid49').hidden=!invalid;
   page.querySelector('.invalidBid49').hidden=action.hidden||!action.disabled||!!page.querySelector('#costpreview .warning17');
  }
  const target=page.querySelector('#amount:not([type=hidden]),#deallength');
  const focus=target?.closest('label')||page.querySelector('#costpreview')||page;
  focus.tabIndex=-1;
  focus.focus({preventScroll:true});
  root.closest('.sheetbody').scrollTop=0;
  root.closest('dialog').scrollTop=0;
  // Reveal the field when the headline and quote occupy a small landscape viewport.
  if(target&&focus.getBoundingClientRect().bottom>Math.min(innerHeight,root.closest('dialog').getBoundingClientRect().bottom,root.closest('.sheetbody').getBoundingClientRect().bottom)-8)
   focus.scrollIntoView({block:'center',behavior:'instant'});
 }
 for(const button of steps)button.onclick=()=>show(button.dataset.bidStep);
}
function transferSteps49(v,p,source){
 const ui=modUiTransferTerms,t=me(),club=!!source;
 const q=modUiAnalysis.comparisonTerms49(w,source,p,modWorldRecruitment.report9(w,t,p));
 const price=source?modWorldPrices.openingAsk49(w,t,source,p):null;
 const stages=(club?[['club','Bod']]:[]).concat([['contract','Voorwaarden','focusPay'],['talk','Gesprek','talkJump'],['review','Controle']]);
 const nav='<div class="bidSteps49" role="group" aria-label="Stappen van je voorstel" hidden>'+
  stages.map(([key,title,id],i)=>bidLink49(key,'<small>'+(i+1)+'</small>'+title,'',id)).join('')+'</div>';
 const ask=price!=null?line15('Vraagprijs van '+esc(source.name),cash(price)):quiet('De club heeft geen openbare vraagprijs genoemd.');
 const offer=club?bidPage49('club','<h3>Bod aan '+esc(source.name)+'</h3>'+futureOffer14(v)+ask+
  label('Jouw bod (€)','<input type="text" required id="amount" aria-describedby="feeStep49" data-euros="1000" inputmode="numeric" value="'+q.transfer*1000+'">')+
  '<div class="feeHelp49"><small id="feeStep49">In stappen van € 1.000</small><button type="button" class="tiny" id="useAsk49" hidden></button></div>'+
  label('Aandeel in de doorverkoopwinst',clauseOptions)+
  '<small>Bij doorverkoop deel je de winst boven je aankoopsom. Een aandeel kan de vraagprijs verlagen.</small>'+
  ui.staffButton49(q)+bidLink49('contract','Naar de voorwaarden','next','','primary bidGo49')):'';
 const {contract,figures,budget,talk,existing}=ui.terms17(w,p,v,true);
 const detail=bidPage49('contract','<h3>Voorstel voor '+esc(p.name)+'</h3>'+
  (club?'':'<input id="amount" type="hidden" value="0"><small>Transfervrij · Je betaalt geen transfersom.</small>'+ui.staffButton49(q))+
  '<div class="offerDesk"><div id="agentQuote"></div></div><small>Je bespreekt dit voorstel hierna met de speler.</small>'+
  contractControls+contract+(w.day>=164?'<small>Hij sluit direct aan. De looptijd telt vanaf de volgende voorbereiding.</small>':'')+
  '<details><summary>Kosten van het voorstel</summary>'+figures+'</details>'+
  bidLink49('talk','Voorstel bespreken','next','','primary bidGo49'));
 const discuss=bidPage49('talk','<h3>Gesprek met de speler</h3>'+talk);
 const check=bidPage49('review','<h3>Controleer je voorstel</h3>'+authority49()+
  '<div id="personalBid49"></div><div id="costpreview"></div>'+bidDates14()+
  bidLink49('contract','Voorwaarden aanpassen','back','','wide fixBid49')+
  '<div class="beforeBid49">'+quiet('Bespreek eerst het contract met de speler. Na zijn akkoord kun je hier je voorstel versturen.')+
  bidLink49('talk','Naar het gesprek','mail','','wide')+'</div>'+
  '<p class="warning17 invalidBid49" hidden>Controleer je bedragen en de reactie van de speler.</p>'+
  btn('makebid:'+v+':'+p.id,'Bod uitbrengen','primary')+existing+'<div id="contractPlan42"></div>');
 return nav+offer+detail+discuss+check;
}
function playerBid49(v,p){
 const source=w.teams[v],id=p.id,ui=modUiTransferTerms,t=me(),d=$('#sheet');
 const parts=playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null,{sections:true});
 const running=w.offers.find(o=>o.id===id),signed=modWorldMarket.agreement14(w,p);
 const status=p.loan?'Verhuurd door '+name(p.loan.owner)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):' tot het einde van het seizoen')+'.':
  signed?'De overstap ligt al vast.':banned(t,w.year)?'Er geldt een transferverbod. Je kunt deze speler wel volgen.':w.finished?'Het seizoen is afgelopen.':
  running?'Er loopt een bod tot en met '+dateLabel(w,running.expires)+'.':!modWorldMarket.canBuy14(w,v)?nextWindow14():
  availablePlaces(w,t)<=0?'Alle selectieplaatsen zijn bezet.':'';
 const closed=!status&&source&&!modWorldDeals.sellerOpen11(w,source,p,t);
 const buy=!status&&!closed;
 const waiting=modWorldLoans.waiting49(w).find(r=>r.id===id);
 const optional=waiting||status||!source||p.contract===1?null:loanTerms(w,v,id);
 const rental=optional||(!waiting&&!status&&source&&loanTerms(w,v,id,1,false));
 const price=source&&!p.loan&&!signed?modWorldPrices.openingAsk49(w,t,source,p):null;
 const listed=source&&!signed&&modWorldPrices.position(w,source,p)?.listed;
 const motive=listed?(p.available20===w.year?'De club zoekt een koper vóór zijn contract afloopt.':p.mood17?.state===3?'Hij heeft om een vertrek gevraagd.':'Zijn club luistert naar biedingen.'):'';
 const book=modUiPlayerProfile;
 const report=modWorldRecruitment.report9(w,t,p);
 const condition=p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':'';
 const card='<div class="bidCard49">'+book.identity49(w,p,source,{role:report.profile,condition})+
  '<div class="contract344">'+parts.money+(price!=null?line15('Vraagprijs',cash(price)):source&&!signed&&!p.loan?'<span>Geen openbare vraagprijs</span>':'')+'</div></div>';
 const options='<div class="tools344">'+bidLink49('quality','Kwaliteiten','star')+
  bidLink49('scouting','Scoutadvies','scout')+bidLink49('compare','Vergelijken','team')+'</div>';
 const actions=quick344(v,p,(waiting?btn(waitAction49(waiting),'Open huurvoorstel'):'')+
  (buy?bidLink49(source?'club':'contract',source?'Koopbod':'Contract voorstellen','swap','skip17','primary'):'')+
  (rental?bidLink49('loan','Huurbod','calendar'):''));
 const warning=status||closed&&'Zijn club wil hem nu niet definitief verkopen.';
 const rentReply=!waiting&&!status&&source&&!rental?
  '<div class="loanNotice344">'+(windowOpen(w)?'Huren is nu niet mogelijk.':'Het huurvenster is dicht.')+'</div>':'';
 const profile=bidPage49('profile',card+actions+
  (warning?quiet(esc(warning)):'')+rentReply+(running?btn('openbids:sent','Naar het bod'):'')+
  (!buy&&!w.finished&&!windowOpen(w,v)?btn('freeMarket14','Bekijk vrije spelers','tiny'):'')+
  profileTabs344(p)+book.observed344(w,p)+book.season344(w,source,p)+options+
  parts.move+(!signed?preEntry42(v,p):'')+ui.bidClause42(w,source,t,p)+(motive?quiet(motive):'')+
  (source?'':modUiClubStart.freeCard(p,name,w)));
 const compare=bidPage49('compare','<h3>Vergelijken</h3>'+parts.compare+
  (t.roster.length>=5?btn('trial:'+v+':'+id,'Vergelijk proefschot ›','wide')+parts.trial:quiet('Een proefschot kan vanaf vijf spelers.')));
 const scouting=bidPage49('scouting','<h3>Scouting</h3>'+parts.scout+bid29(p));
 const quality=bidPage49('quality','<h3>Kwaliteiten</h3>'+parts.passport+parts.quality+bidLink49('scouting','Naar het scoutadvies','scout','','wide'));
 const loan=rental?bidPage49('loan','<h3>Huren van '+esc(source.name)+'</h3>'+authority49()+
  (p.contract===1?'':quiet('Tot de seizoensafsluiting'))+ui.loanChoice42(w,p,false,optional,true)+loanControls+ui.inputs27(w)+
  quiet('Bij akkoord begint de huur direct. De club kan eerst de bezetting afwachten.')+
  btn('borrow:'+v+':'+id,'Huurvoorstel doen','primary')):'';
 modal(p.name,'<div class="bidPages49"><div class="bidBack49" hidden>'+bidLink49('profile','Spelersprofiel','back')+'</div>'+
  profile+quality+scouting+compare+loan+(buy?transferSteps49(v,p,source):'')+'</div>');
 if(buy)showCost(d,w,v,p);
 else if(rental)ui.showLoan46(d,w,v,p);
 playerComparator(p,t.roster,w);
 const comparison=d.querySelector('#compareplayer details');
 if(comparison)comparison.open=true;
 else d.querySelector('#compareplayer').textContent='Er zijn nog geen spelers om mee te vergelijken.';
 bindBidPages49(d.querySelector('.bidPages49'));
}
