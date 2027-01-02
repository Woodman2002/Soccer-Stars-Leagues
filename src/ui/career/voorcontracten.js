function preDesk42(){
 const t=me(),pending=(w.preBids42||[]).filter(o=>o.year===w.year),signed=modWorldMarket.summers42(w,t);
 const incoming=pending.filter(o=>o.to===t.id),outgoing=t.roster.filter(p=>modUiPlayerProfile.preDue42(w,t,p)!=null);
 if(!incoming.length&&!outgoing.length&&!signed.incoming.length&&!signed.outgoing.length)return '';
 const sent=incoming.map(o=>'<article class="bid17"><b>'+esc(o.name)+' · voorstel</b>'+
  '<small>'+esc(name(o.from))+' · besluit '+preWhen42(o.due)+'</small>'+preSummary42(o)+
  '<div class="actions">'+btn('pre42:'+o.from+':'+o.id,'Bekijk bod','tiny')+btn('dropPre42:'+o.id,'Intrekken','tiny')+'</div></article>').join('');
 const asked=outgoing.map(p=>'<article class="bid17"><b>'+esc(p.name)+' · interesse van elders</b>'+
  '<small>De speler beslist '+preWhen42(modUiPlayerProfile.preDue42(w,t,p))+'. Je kunt hem nog proberen te behouden.</small>'+
  btn('renew:'+t.roster.indexOf(p),'Verlenging bespreken','a21-film')+'</article>').join('');
 const confirmed=[...signed.incoming,...signed.outgoing.filter(o=>!modUiPlayerProfile.waiting45(w,o))].map(o=>{
  const arrival=o.to===t.id,waiting=arrival&&modUiPlayerProfile.waiting45(w,o);
  return '<article class="bid17"><b>'+esc(o.name)+' · getekend</b><small>'+(waiting?'Vorige club failliet · ':arrival?'Komt van ':'Vertrekt naar ')+esc(name(arrival?o.from:o.to))+'</small>'+
   (arrival?preSummary42(o):'Blijft dit seizoen speelgerechtigd.')+
   btn(arrival?'bid:'+(waiting?'free':o.from)+':'+o.id:'player:'+t.roster.findIndex(p=>p.id===o.id),'Spelersdossier','tiny')+'</article>';
 }).join('');
 return panel('Voorcontracten',quiet('Aansluiting en nieuw loon vanaf volgend seizoen. Geen transfersom.')+asked+sent+confirmed);
}
// A cached form can outlive a role change or a new transfer window.
// A loan proposal may also originate from the separate owner's shortlist.
function signedHere31(origin,t,send,byOwner=false){
 if(w===origin&&send.isConnected&&$('#sheet').open&&w.teams[t.id]===t&&
    (byOwner?modWorldDeals.controls42(w,t):me()===t&&modWorldMarket.marketDesk49(w)))return true;
 toast('Dit formulier is niet meer geldig. Open het vanuit het juiste kantoor.');return false;
}
function preForm42(owner,id){
 const origin31=w;
 const M=modWorldMarket,t=me(),seller=w.teams[owner]||modWorldAbroad.employer42(w,owner);
 const p=seller?.roster.find(x=>x.id===id);
 if(!p||seller===t||w.unemployed20||!M.preOpen42(w,p)||M.agreement14(w,p)){toast('Deze speler kan geen voorcontract meer tekenen.');return true}
 const pending=w.preBids42?.find(o=>o.year===w.year&&o.id===id&&o.to===t.id);
 const intro='<div class="employer42"><b>'+esc(p.name)+' · '+esc(seller.name)+'</b>'+
  '<span>Hij komt volgend seizoen transfervrij over.</span></div>';
 const back=btn('bid:'+owner+':'+id,'Terug naar profiel','a21-film');
 const old=pending?'<article class="bid17"><b>Besluit '+preWhen42(pending.due)+'</b>'+preSummary42(pending)+
  btn('dropPre42:'+p.id,'Voorstel intrekken','tiny')+'</article>':w.expiring42?.some(o=>o.id===id&&o.to===t.id)?
  quiet('Dit voorstel vervangt je eerdere belangstelling onder voorbehoud.'):'';
 const B=modWorldAbroad,q=B.contract42(w,t,null,p,pending?.years||3,pending?.role,pending?.sign);
 const {amountText42,readAmount42}=modUiShared;
 const input=(key,n,step)=>'<span class="euros42"><span aria-hidden="true">€</span><input id="'+key+'" inputmode="numeric" autocomplete="off" required aria-describedby="stepsPre42" data-euros="'+step+'" data-min="'+(step===1?1:0)+'" type="text" value="'+amountText42(n||0)+'"></span>';
 const choose=(key,items,val)=>'<select id="'+key+'">'+options(items,val)+'</select>';
 const fields='<div class="terms29">'+label('Weekloon vanaf volgend seizoen',input('prePay42',pending?.weekly??q?.weekly,1))+
  label('Tekengeld bij ondertekening',input('preSign42',pending?.sign??q?.fee,1000))+
  '<div class="role42">'+label('Looptijd',choose('preYears42',[1,2,3,4].map(y=>[y,y+' jaar']),pending?.years||3))+
  label('Selectierol',choose('preRole42',modWorldDeals.roles17.map((title,i)=>[i,title]),pending?.role??q?.role??4))+'</div>'+
  '<small id="stepsPre42">Weekloon per hele euro. Tekengeld in stappen van € 1.000.</small>'+
  modUiPlayerDialogue.promise49(w,t,p,true,pending?.pact49)+'</div>';
 modal('Voorcontract','<div id="preForm42" class="border42">'+authority49(t)+intro+old+fields+
  '<div id="preQuote42" aria-live="polite"></div>'+modUiTransferTerms.shortTerm42(w,t)+
  '<details class="explain49"><summary>Wanneer is de afspraak bindend?</summary>'+
  '<p>Je kunt je bod intrekken tot hij tekent. Daarna blijft het tekengeld bij de speler, ook als de overstap vervalt.</p>'+
  '<p>Stopt hij, gaat je club failliet of ontstaat een belangenconflict? Dan kan de afspraak vervallen. Een faillissement van zijn huidige club heeft geen invloed.</p></details>'+
  '<button id="submitPre42" type="button" class="primary">'+(pending?'Voorstel wijzigen':'Voorcontract aanbieden')+'</button>'+back+'</div>');
 const send=$('#submitPre42'),quote=$('#preQuote42');
 const read=()=>{
  const o={weekly:readAmount42($('#prePay42').value,1),sign:readAmount42($('#preSign42').value,1000),years:+$('#preYears42').value,role:+$('#preRole42').value};
  const kind=$('#pact49')?.value;
  if(kind)o.pact49=kind;
  return o;
 };
 const row=(title,n,cls='')=>'<div class="bidLine42 '+cls+'"><span>'+title+'</span><b>'+cash(n)+'</b></div>';
 const warning=e=>'<p class="warning17" role="status">'+esc(e.reason)+(e.salary?' De speler vraagt '+cash(e.salary)+' per week.':'')+'</p>';
 function update(){
  const o=read(),wageOK=Number.isFinite(o.weekly)&&o.weekly>0,feeOK=Number.isFinite(o.sign);
  const info=$('#pactInfo49');
  if(info)info.textContent=o.pact49?modWorldPlayerDialogue.pactText49(o.pact49,o.role)+
   ' vanaf volgend seizoen. '+(w.owner21?.active===t.id?
    'Je belooft dit als eigenaar. De trainer beslist over de uitvoering, ook na een trainerswissel. ':
    'Je beslist zelf over de uitvoering. Bij een trainerswissel vervalt je belofte. ')+
   'Als het niet lukt, kan zijn vertrouwen dalen.':'';
  $('#prePay42').setAttribute('aria-invalid',String(!wageOK));$('#preSign42').setAttribute('aria-invalid',String(!feeOK));
  if(!wageOK||!feeOK){
   quote.innerHTML=warning({reason:wageOK?'Kies tekengeld vanaf nul in stappen van € 1.000.':'Kies een positief weekloon in hele euro’s.'});
   send.disabled=true;return;
  }
  const ask=B.contract42(w,t,null,p,o.years,o.role,o.sign),check=M.preCheck42(w,t,seller,p,o);
  const last=M.preReply44(w,t,seller,p,o,ask?.weekly);
  const reminder=last?quiet('Hij tekende '+preWhen42(last.day)+' niet voor '+cash(last.weekly)+' per week en '+
   cash(last.sign)+' tekengeld. '+esc(last.reason)+' Je staf verwacht volgend seizoen '+modUiShared.quantity(last.current,'minuut','minuten')+
   ' speeltijd. '+(last.improved?'Je voorstel is veranderd.':'Dit lijkt op je eerdere bod.')):'';
  quote.innerHTML=reminder+'<div class="breakdown42"><div><h3>Bij ondertekening</h3>'+row('Clubkas nu',t.cash)+
   row('Transfersom',0)+row('Tekengeld voor de speler',-o.sign)+
   row('Over na tekengeld',t.cash-o.sign,t.cash<o.sign?'loss42':'left42')+'</div>'+
   '<div><h3>Vanaf volgend seizoen</h3>'+(ask?.weekly?row('Speler vraagt per week',ask.weekly):'')+
    row('Jouw bod per week',o.weekly)+row('Per seizoen van 52 weken',52*o.weekly,'sum42')+
    row('Loon over '+o.years+' jaar',52*o.weekly*o.years)+
    row('Totaal inclusief tekengeld',52*o.weekly*o.years+o.sign,'sum42')+'</div></div>'+
   (ask?.reason?.includes('Champions League')||check.reason?.includes('Champions League')?
    quiet(modUiTransferTerms.ticketNote(w,t,seller,'expiry')):'')+
   modUiTransferTerms.squadOutlook.forecast(w,t,p,o.role,'next')+
   modUiTransferTerms.squadOutlook.timetable(w,t,p,{...o,summer42:true})+
   modUiAccounts.commitment42(w,t,p,{years:o.years,weekly:o.weekly,fee:o.sign,start:end16(w),summer42:true})+
   (check.reason?warning(check):'');
  send.disabled=!!check.reason||!check.deal;
 }
 for(const field of document.querySelectorAll('#preForm42 input,#preForm42 select')){
  field.oninput=update;
  if(field.dataset.euros){
   field.onfocus=()=>field.select();
   field.onblur=()=>{const v=readAmount42(field.value,+field.dataset.euros);if(Number.isFinite(v))field.value=amountText42(v)};
  }
 }
 send.onclick=async()=>{
  if(!signedHere31(origin31,t,send))return;
  if(submitting29||send.disabled)return;
  submitting29=true;send.disabled=true;
  try{
   const o=read();
   if(!modUiAccounts.confirm42(w,t,p,{fee:o.sign,weekly:o.weekly,years:o.years,start:end16(w),summer42:true})){send.disabled=false;return}
   const result=M.preBid42(w,t,seller,p,o);
   if(result.reason){quote.innerHTML=warning(result);send.disabled=false;return}
   await saveWorld(w);$('#sheet').close();render();window.scrollTo(0,0);
   toast('Voorcontract aangeboden · besluit '+preWhen42(result.due));
  }finally{submitting29=false}
 };
 update();return true;
}
function stepWarning42(p,buyer){
 if(p?.terms20?.step42!==true||p.loan||!buyer||!modWorldPrices.stepUp42(w,me(),buyer))return '';
 return '<p class="warning17">Deze club geldt als stap hoger. Je hebt medewerking beloofd bij een serieus, passend bod. Breek je die afspraak, dan schaadt dat het vertrouwen van de speler.</p>';
}
function foreignLoanButton44(t,p){
 return w.day<=26&&p.contract>=2?btn('lease44:'+t.id+':'+p.id,'Buitenlandse huurclub zoeken'):'';
}
function lease44(t,p){
 const origin31=w;
 const B=modWorldAbroad;
 if(!p||!modWorldDeals.controls42(w,t)||w.day>26||p.contract<2){toast('Verhuur is niet meer mogelijk.');return true}
 modal('Buitenlandse verhuur','<section class="story26"><h3>'+esc(p.name)+'</h3>'+
  quiet('De buitenlandse werkgever schat de inzet in zijn eigen competitie. Er komen geen officiële clubminuten bij. De speler keert na dit seizoen terug. Er is geen koopoptie of tussentijds opzegrecht.')+
  label('Loonaandeel voor de huurclub','<select id="share44">'+options([[1,'100%'],[.75,'75%'],[.5,'50%'],[0,'0%']],1)+'</select>')+
  label('Geïnteresseerde werkgevers','<select id="dest44"></select>')+
  '<div id="leaseTerms44" aria-live="polite"></div><button id="submitLease44" class="primary">Voorstel goedkeuren</button></section>');
 const select=$('#dest44'),share=$('#share44'),send=$('#submitLease44');
 let offers=[];
 function show(){
  const o=offers.find(x=>x.t.id===select.value);
  send.disabled=!o;
  $('#leaseTerms44').innerHTML=o?line15('Huursom bij akkoord',cash(o.fee),esc(o.t.country))+
   line15('Eigen loonaandeel',cash(wage(p)*(1-o.bid.share))+'/week','De speler kiest bij de afhandeling van de biedingen.'):
   quiet('Er is nu geen passend voorstel met deze loonverdeling.');
 }
 function refresh(){
  const previous=select.value;
  offers=B.contacts44(w,t,p,+share.value);
  select.innerHTML=options(offers.map(o=>[o.t.id,o.t.country]),previous);
  show();
 }
 send.onclick=async()=>{
  if(!signedHere31(origin31,t,send,true))return;
  if(send.disabled||submitting29)return;
  if(!B.lend44(w,t,p,+share.value,select.value)){refresh();toast('Het voorstel is gewijzigd.');return}
  submitting29=true;send.disabled=true;
  try{await saveWorld(w);$('#sheet').close();render();toast('Voorstel goedgekeurd. De speler beslist.')}
  finally{submitting29=false}
 };
 select.onchange=show;share.onchange=refresh;refresh();return true;
}
function borderDesk42(){
 const deals=[...(w.crossBids42||[]),...(w.expiring42||[])].filter(o=>[o.to,o.from].includes(w.club));
 if(!deals.length)return '';
 return panel('Internationale voorstellen',deals.map(o=>{
  const incoming=o.from===w.club;
  const p=talent29.sourceOf(w,o.id).p;
  return '<article class="bid17"><b>'+esc(p?.name||'Speler')+' · '+cash(o.fee)+'</b><small>'+esc(name(incoming?o.to:o.from))+
   ' · '+(o.expiry?'Bij contracteinde · onder voorbehoud':(o.loan?'Huur':'Transfer')+' · beslissing '+dateLabel(w,o.due))+'</small>'+
   (incoming&&!o.loan&&!o.expiry&&p?.terms20?.step42===true?stepWarning42(p,modWorldAbroad.employer42(w,o.to)):'')+
   (incoming&&o.loan?quiet('Tot het seizoenseinde · '+Math.round(100*o.share)+'% loon voor de huurclub · geen koopoptie of opzegrecht'):'')+
   (incoming?(o.authorized?quiet('Toestemming verleend. De speler beslist.'):btn('allow42:'+o.id+':'+o.to,o.loan?'Verhuur goedkeuren':'Verkoop goedkeuren','primary tiny')):
    quiet(cash(o.weekly)+'/wk'+(o.loan?' · '+Math.round(100*o.share)+'% loon':' · '+o.years+' jaar · '+cash(o.sign)+' tekengeld')))+
   btn((o.expiry?'dropExpiry42:':'withdraw42:')+o.id+':'+o.to,incoming?'Weigeren':'Bod intrekken','tiny')+'</article>';
 }).join(''));
}
// Show the public club context, without exposing a rival's wage offer,
// transfer limit, private balance or an unconfirmed contract decision.
function employerBook(t,p,quote,agreement){
 const settled=w.abroadClosed42===w.year;
 const year=t.years42?.at(-1),cost=modWorldAbroad.tuition(t,settled);
 const charges=t.schoolFrom==null&&!settled?quiet('De eerste opleidingsrekening volgt bij de volgende lichting.'):
  statRow29('Jaarbudget opleiding',cash(cost));
 const ledger=year?'<b>Afgesloten seizoen '+esc(year.year)+'</b>'+
  statRow29('Ontvangsten',cash(year.receipts))+
  (year.teaching!=null?statRow29('Betaald voor opleiding',cash(year.teaching)):'')+
  statRow29('Saldo koop en verhuur',cash(year.proceeds)):'';
 const c=year?.contracts;
 const decisions=c?statRow29('Verlengd bij afloop',c.renewed)+
  statRow29('Vrij door geldgebrek',c.funds)+statRow29('Geen plek in de plannen',c.notNeeded)+
  statRow29('Speler zoekt hoger niveau',c.perspective)+statRow29('Geen akkoord',c.noDeal):'';
 const motive=p.loan?'Het hoofdcontract loopt door. De huurclub heeft geen kooprecht.':
  agreement?'Er ligt al een getekende overeenkomst.':
  quote.listed?'De club staat open voor verkoop. Zijn vertrek kan de loonkosten verlagen.':
  p.contract===1?'Een verkoop kan nu nog geld opleveren. Na zijn laatste contractjaar kan hij vrij vertrekken.':
  quote.reason?'De club weegt het bod af tegen de kosten om hem te vervangen.':
  'De club weegt zijn inzet en groei af tegen het loon dat ze bij verkoop bespaart.';
 return '<details class="foreignBook"><summary>Clubbeleid · '+esc(t.country)+'</summary>'+quiet(motive)+
  quiet('Bij afloop tellen beschikbare plaatsen, ontwikkeling en geld voor de nieuwe looptijd. Ook de speler moet willen tekenen.')+
  '<b>Raming seizoen '+(w.year+Number(settled))+'</b>'+statRow29('Verwachte ontvangsten',cash(t.receipts42))+charges+ledger+decisions+'</details>';
}
// A first registration is not evidence that the player trained there.
// The active association can differ from either the employer or first passport.
function passportRows49(p,employer,caps){
 const country=code=>modDataNations.byCode[code]?.n||'Onbekend';
 const workplace=t=>t?.outside42?country(t.code):t?.country;
 const source=p.origin42,school=p.school29?.[0];
 const education=school?workplace(w.teams[school]||modWorldAbroad.employer42(w,school))||
  w.defunct22?.[school]?.country||(source?.employer===school?country(source.code):null):null;
 const dual=p.dual49,team=country(modWorldInternational.nation49(p));
 const games=caps==null?'':(' · '+caps+(caps===1?' interland':' interlands'));
 const status=dual?(caps>0?' · gebonden':caps===0?' · voorlopig':''):'';
 const rows=[[dual?'Paspoorten':'Paspoort',country(p.nat)+(dual?' en '+country(dual.also):'')],
  ['Nationale ploeg',team+games+status]];
 if(employer)rows.push(['Werkland',workplace(employer)||'Onbekend']);
 rows.push(['Opleiding',education||'Onbekend']);
 if(source?.code&&source.employer!==school)rows.push(['Eerste registratie',country(source.code)]);
 return rows;
}
function foreign42(owner,id,loan=false,expiry=false){
 const origin31=w;
 const B=modWorldAbroad,t=me(),s=B.employer42(w,owner),p=s?.roster.find(a=>a.id===id);
 if(!p){toast('De speler is inmiddels van club veranderd.');return true}
 if(!modWorldMarket.marketDesk49(w)||!modWorldDeals.controls42(w,t))return true;
 const report=modWorldRecruitment.report9(w,t,p);
 const agreement=modWorldMarket.agreement14(w,p);
 const closing=p.contract===1&&w.day>26&&!w.finished&&!agreement;
 expiry=closing&&(expiry||!windowOpen(w)&&!loan);
 const action=expiry?'expiry42':loan?'rent42':'bid';
 const previous=$('#sheet[open] .foreignBid49'),same=previous?.dataset.player===id&&previous.dataset.source===owner;
 // Reopen the current draft from the profile without resetting the amounts.
 // Other routes have different fields and use their own live club quote.
 if(same&&previous.dataset.mode===action&&previous.querySelector('.bidSteps49')){
  previous.querySelector('.bidSteps49 [data-bid-step="club"]').click();
  return true;
 }
 // The three forms have different fields. Keep drafts only while this
 // player is open, and separate them from any offer already submitted.
 const drafts=same?previous.drafts344:{};
 if(same&&previous.querySelector('.bidSteps49')){
  drafts[previous.dataset.mode]=Array.from(previous.querySelectorAll('.terms29 :is(input,select)[id]'),el=>[el.id,el.value]);
 }
 const old=(expiry?w.expiring42:w.crossBids42)?.find(o=>o.to===t.id&&o.id===id&&!!o.loan===loan);
 const q=loan||p.loan?null:B.contract42(w,t,expiry?null:s,p,old?.years||3,old?.role);
 const a=B.quote42(w,s,p,t,loan,old?.share??1);
 const {amountText42,readAmount42}=modUiShared;
 const input=(key,n,step=1000)=>'<span class="euros42"><span aria-hidden="true">€</span><input id="'+key+'" inputmode="numeric" autocomplete="off" spellcheck="false" required aria-describedby="'+(key==='outerCost'?'outerStep49 outerClubError':'steps42 outerTermsError')+'" data-euros="'+step+'" data-min="'+(step===1?1:0)+'" type="text" value="'+amountText42(n||0)+'"></span>';
 const select=(key,items,val)=>'<select id="'+key+'">'+options(items,val)+'</select>';
 const info=Object.entries(attributes).map(([k,v])=>'<span>'+esc(v)+'<b>'+range20(p,k)+'</b></span>').join('');
 const passport=passportRows49(p,s,p.life20?.caps??p.caps15??0);
 const employer='<b>Club in '+esc(s.country)+'</b><span>Contract · '+modUiShared.quantity(p.contract,'seizoen','seizoenen')+'</span>'+
  '<details class="origin49"><summary>Clubniveau</summary><p>Je staf schat het niveau op '+Math.round(s.market42)+'. De club speelt buiten de speelbare competities.</p></details>';
 const status=p.loan?'<div class="employer42"><b>Speelt bij '+esc(s.name)+'</b><span>Onder contract bij '+esc(name(p.loan.owner))+
  ' · '+p.contract+' seizoen'+(p.contract===1?'':'en')+'</span><span>Verhuurd tot de seizoensafsluiting. Je kunt hem volgen en scouten.</span></div>':
  '<div class="employer42">'+employer+'<span>'+(a.listed?'Bespreekbaar':'Vraag de club naar de voorwaarden')+'</span></div>';
 const unavailable=!!(p.loan||agreement);
 const problem=unavailable||expiry?'':!windowOpen(w)?nextWindow14():a.reason&&(!Number.isFinite(a.release)||loan)?a.reason:'';
 const buyQuote=loan?B.quote42(w,s,p,t,false):a,loanQuote=loan?a:B.quote42(w,s,p,t,true);
 const choice=(key,title,icon,ok)=>ok?btn(key+':'+owner+':'+id,ico(icon)+'<span>'+title+'</span>',key===action?'primary':''):'';
 const actions=quick344(owner,p,unavailable?'':(
  (windowOpen(w)?choice('bid','Koopbod','swap',!buyQuote.reason||Number.isFinite(buyQuote.release))+
    choice('rent42','Huurbod','calendar',!loanQuote.reason):'')+
  (closing?choice('expiry42','Bij afloop onder voorbehoud','file',true):'')));
 const book=modUiPlayerProfile;
 const condition=p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':'';
 const loanNotice=!unavailable&&!problem&&!loan&&windowOpen(w)&&loanQuote.reason;
 const terms='<div class="contract344">'+line15('Contract',modUiShared.quantity(p.contract,'seizoen','seizoenen'))+
  line15('Werkland',esc(s.country))+'</div>';
 const profile=bidPage49('profile','<div class="identity42">'+book.identity49(w,p,s,{role:report.profile,condition})+'</div>'+
  terms+actions+(problem?quiet(problem):'')+(agreement&&!agreement.summer42?quiet(book.moveText42(w,agreement)):'')+
  (loanNotice?'<div class="loanNotice344">Geen huur · '+esc(loanNotice)+'</div>':'')+
  profileTabs344(p,true)+book.observed344(w,p)+book.season344(w,s,p)+
  '<div class="tools344">'+bidLink49('quality','Kwaliteiten','star')+compareToggle49(p)+'</div>'+status+
  '<div class="hub29">'+observation49(p)+'</div>'+
  preEntry42(owner,p)+
  '<details class="employer42 origin49"><summary>Nationaliteit en opleiding</summary>'+passport.map(([label,val])=>'<span>'+esc(label+' · '+val)+'</span>').join('')+'</details>'+
  employerBook(s,p,a,agreement));
 const quality=bidPage49('quality','<h3>Kwaliteiten volgens je scout</h3><div class="abilities16">'+info+'</div>'+
  statRow29('Mogelijke piek',range20(p,'potential'))+modUiPlayerProfile.outlook44(w,p));
 function open(editor=''){
  modal(p.name,'<div class="border42 bidPages49 foreignBid49" data-player="'+esc(id)+'" data-source="'+esc(owner)+'" data-mode="'+action+'">'+
   '<div class="bidBack49" hidden>'+bidLink49('profile','Spelersprofiel','back')+'</div>'+profile+quality+editor+'</div>');
  const root=$('#sheet .foreignBid49');
  root.drafts344=drafts;
  for(const [key,value] of drafts[action]||[]){
   const el=root.querySelector('#'+key);
   if(el)el.value=value;
  }
  bindBidPages49(root);
  if(same&&editor)root.querySelector('.bidSteps49 [data-bid-step="club"]').click();
 }
 if(unavailable||problem){open();return true}
 const controls=loan?label('Jouw deel van het loon',select('outerShare',[[1,'100%'],[.75,'75%'],[.5,'50%'],[0,'0%']],old?.share??1)):
  label('Weekloon dat je biedt',input('outerPay',old?.weekly||q?.weekly,1))+label('Tekengeld voor de speler',input('outerSign',old?.sign??q?.fee))+
  '<div class="role42">'+label('Looptijd',select('outerYears',[1,2,3,4].map(y=>[y,y+' jaar']),old?.years||3))+
  label('Selectierol',select('outerRole',modWorldDeals.roles17.map((title,i)=>[i,title]),old?.role??q?.role??4))+'</div>';
 const note=expiry?'Tekengeld gaat per € 1.000 en weekloon per hele euro.':loan?'Vul de huursom in stappen van € 1.000 in.':'Bied per € 1.000 voor de transfersom en het tekengeld. Het weekloon gaat per hele euro.';
 const prepared=!loan&&!expiry&&!old?modUiAnalysis.comparisonTerms49(w,s,p,report):null;
 const nav='<div class="bidSteps49" role="group" aria-label="Stappen van je voorstel" hidden>'+
  [['club','Bod'],['contract','Voorwaarden'],['review','Controle']].map(([key,title],i)=>bidLink49(key,'<small>'+(i+1)+'</small>'+title)).join('')+'</div>';
 const plan=expiry?'Voorstel bij contracteinde':loan?'Huurbod':'Transferbod';
 const timing=expiry?'Je stelt een contract voor zonder transfersom. De speler kan verlengen of vertrekken. Komt hij vrij, dan doet je club bij de seizoensstart mee met dit bod. Er wordt nu niets afgeschreven.':
  'Beslissing op '+dateLabel(w,B.answerDate(w,s,p,loan))+'. Je betaalt pas bij de overstap.';
 const offer=bidPage49('club','<h3>'+plan+' · '+esc(s.country)+'</h3>'+authority49()+
  (old?quiet('Je hebt al een voorstel gedaan. Pas na versturen vervangt dit je vorige bod.'):'')+
  (expiry?line15('Transfersom',cash(0)):'<div id="outerClubAsk"></div>'+
   '<div class="terms29">'+label(loan?'Huursom voor de club':'Transfersom voor de club',input('outerCost',old?.fee??a.ask))+
   '<small id="outerStep49">Vul een veelvoud van € 1.000 in.</small></div>')+
  '<p class="warning17" id="outerClubError" role="alert" hidden></p>'+
  modUiTransferTerms.staffButton49(prepared,q&&Number.isFinite(a.ask)?a:null)+quiet(timing)+
  bidLink49('contract','Naar de voorwaarden','next','','primary bidGo49'));
 const detail=bidPage49('contract','<h3>Concept voor '+esc(p.name)+'</h3>'+
  '<div id="outerAsk"></div><div class="terms29">'+controls+'<small id="steps42">'+note+'</small></div>'+
  '<p class="warning17" id="outerTermsError" role="alert" hidden></p>'+
  quiet(loan?'De huur loopt tot het einde van dit seizoen. Je hebt geen koopoptie of opzegrecht.':
   'Je kunt de voorwaarden nog aanpassen. Pas na versturen reageert de speler.')+
  bidLink49('review','Controleer het voorstel','next','','primary bidGo49'));
 const check=bidPage49('review','<h3>'+plan+' controleren</h3>'+authority49()+quiet(timing)+
  modUiTransferTerms.shortTerm42(w,t)+'<div id="outerProposal"></div>');
 open(nav+offer+detail+check);
 const readField=el=>readAmount42(el.value,+el.dataset.euros);
 function read(){
  return {fee:expiry?0:readField($('#outerCost')),loan,expiry,...(loan?{share:+$('#outerShare').value}:
   {weekly:readField($('#outerPay')),years:+$('#outerYears').value,sign:readField($('#outerSign')),role:+$('#outerRole').value})};
 }
 const row=(name,n,cls='')=>'<div class="bidLine42 '+cls+'"><span>'+name+'</span><b>'+cash(n)+'</b></div>';
 const fields=Array.from(document.querySelectorAll('#sheet .border42 [data-euros]'));
 function quote(){
  let clubError='',termsError='';
  for(const field of fields){
   const value=readField(field),salary=field.id==='outerPay';
   const message=!Number.isFinite(value)||salary&&value<=0?(salary?'Vul een positief weekloon in hele euro’s in.':
    (field.id==='outerSign'?'Tekengeld':loan?'Huursom':'Transfersom')+' kan vanaf € 0 en alleen per € 1.000.'):'';
   field.setCustomValidity(message);field.setAttribute('aria-invalid',String(!!message));
   if(field.id==='outerCost')clubError=message;
   else termsError||=message;
  }
  for(const [target,error] of [['#outerClubError',clubError],['#outerTermsError',termsError]]){
   const el=$(target);
   el.hidden=!error;el.textContent=error;
  }
  const o=read(),now=B.quote42(w,s,p,t,loan,o.share);
  if(!expiry)$('#outerClubAsk').innerHTML=line15(loan?'Gevraagde huursom':'Vraagprijs',cash(now.ask),loan?'Je betaalt '+Math.round(o.share*100)+'% van het loon.':'');
  if(clubError||termsError){
   $('#outerAsk').textContent='';
   $('#outerProposal').innerHTML='<p class="warning17" role="status">'+(clubError?'Bod · '+clubError:'Voorwaarden · '+termsError)+'</p>';return
  }
  const c=loan?null:B.contract42(w,t,expiry?null:s,p,o.years,o.role,o.sign);
  const weekly=loan?wage(p)*o.share:o.weekly;
  $('#outerAsk').innerHTML=loan?line15('Jouw deel per week',cash(weekly))+line15('Gevraagde huursom',cash(now.ask)):
   c?line15('Gevraagd weekloon',cash(c.weekly),'Bij deze looptijd, rol en dit tekengeld.'):'';
  const fee=o.fee+(o.sign||0);
  const start=expiry?end16(w):B.answerDate(w,s,p,loan);
  const terms={...o,weekly,loan,fee,summer42:expiry,start};
  const fixed=modUiTransferTerms.squadOutlook.fixedSchedule(w,terms);
  const permitted=modWorldMarket.permitBid11(w,t,o.fee,o.sign,weekly);
  const reason=!permitted.ok?permitted.reason:(!loan&&!c?.willing?c?.reason||'Controleer de voorwaarden.':'');
  const asking=loan?'De club vraagt als huursom':'De club vraagt voor de transfer';
  const diff=(bid,ask)=>!Number.isFinite(ask)?'':Math.abs(bid-ask)<0.000005?'Je biedt precies dit bedrag.':
   'Je biedt '+cash(Math.abs(bid-ask))+(bid<ask?' minder.':' meer.');
  $('#outerProposal').innerHTML=(loan?line15('Loonbijdrage',Math.round(o.share*100)+'%','Huur tot de seizoensafsluiting.'):
   line15('Looptijd en rol',o.years+' jaar',esc(modWorldDeals.roles17[o.role])))+
   '<div class="breakdown42" aria-live="polite">'+
   '<div><h3>Wat vragen ze?</h3>'+(expiry?row('Bij afloop naar de club',0):row(asking,now.ask)+'<small>'+diff(o.fee,now.ask)+'</small>')+
   (!loan&&c?row('De speler vraagt per week',c.weekly)+'<small>'+diff(weekly,c.weekly)+'</small>':'')+'</div>'+
   '<div><h3>Eenmalig bij de overstap</h3>'+row('Je clubkas nu',t.cash)+row(loan?'Huursom':'Transfersom',-o.fee)+
   (loan?'':row('Tekengeld',-o.sign))+row(expiry?'Bij ondertekening':'Je betaalt direct',fee,'sum42')+
   row(expiry?'Saldo bij gelijkblijvende kas':'Over in de clubkas',t.cash-fee,t.cash<fee?'loss42':'left42')+'<small>Pas bij de overstap gaat het geld van je rekening. Het loon betaal je daarna.</small></div>'+
   '<div><h3>Loon dat jouw club betaalt</h3>'+row(loan?'Jouw deel per week':'Per week',weekly)+
   row(loan?'Tot de speler terugkeert':'Per seizoen van 52 weken',loan?fixed?.wages:weekly*52,'sum42')+
   (loan?'<small>De huur eindigt na dit seizoen. Je hebt geen koopoptie of opzegrecht.</small>':'<small>Het vaste loon staat los van de transfersom en het tekengeld.</small>')+
   '</div></div>'+
   modUiTransferTerms.squadOutlook.fixedTerms(w,terms)+
   modUiTransferTerms.squadOutlook.forecast(w,t,p,o.role,expiry?'next':loan?'now':undefined,undefined,undefined,start)+
   modUiTransferTerms.squadOutlook.timetable(w,t,p,terms)+
   (reason?quiet(reason):modUiAccounts.commitment42(w,t,p,terms)+
    '<div id="answer42" role="status"></div><button id="submitBorder42" type="button" class="primary">'+(old?'Bod wijzigen':'Bod uitbrengen')+'</button>');
  const send=$('#submitBorder42');
  if(send)send.onclick=async()=>{
   if(send.disabled||send.closest('[data-bid-page]').hidden||!signedHere31(origin31,t,send))return;
   if(Array.from(document.querySelectorAll('.border42 input')).some(input=>!input.reportValidity())){toast('Controleer de bedragen.');return}
   send.disabled=true;
   const reply=B.submit42(w,t,s,p,read());
   if(reply.reason){
    $('#answer42').textContent=reply.reason+(reply.counter?' Tegenbod '+cash(reply.counter):reply.salary?' De speler vraagt nu '+cash(reply.salary)+' per week.':'');
    send.disabled=false;return;
   }
   await saveWorld(w);$('#sheet').close();render();toast(reply.expiry?'Voorstel opgeslagen voor het contracteinde.':'Bod ontvangen · besluit '+dateLabel(w,reply.due));
  };
 }
 for(const field of fields){
  field.onfocus=()=>field.select();
  field.onblur=()=>{const n=readField(field);if(Number.isFinite(n))field.value=amountText42(n)};
 }
 const fill=$('#staffDraft49'),restore=$('#restoreQuote49');
 function fillDraft49(plan){
  $('#outerYears').value=String(plan.years);
  $('#outerCost').value=amountText42(plan.transfer);
  $('#outerSign').value=amountText42(plan.sign);
  $('#outerPay').value=amountText42(plan.weekly);
  modUiShared.showEuros42($('#sheet'));
  quote();
  $('#outerCost').closest('label').scrollIntoView({block:'center'});
 }
 if(fill)fill.onclick=()=>fillDraft49(prepared);
 if(restore)restore.onclick=()=>{
  // The quoted terms depend on the chosen role. Re-read the current
  // request so a role change never restores the old salary by mistake.
  const ask=B.contract42(w,t,s,p,3,+$('#outerRole').value);
  if(ask)fillDraft49({years:3,transfer:a.ask,weekly:ask.weekly,sign:ask.fee});
 };
 for(const el of document.querySelectorAll('#sheet .border42 .terms29 :is(input,select)'))el.oninput=quote;
 quote();return true;
}
