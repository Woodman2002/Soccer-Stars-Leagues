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
  const arrival=o.to===t.id;
  return '<article class="bid17"><b>'+esc(o.name)+' · getekend</b><small>'+(arrival?'Komt van ':'Vertrekt naar ')+esc(name(arrival?o.from:o.to))+'</small>'+
   (arrival?preSummary42(o):'Blijft dit seizoen speelgerechtigd.')+
   btn(arrival?'bid:'+(modUiPlayerProfile.waiting45(w,o)?'free':o.from)+':'+o.id:'player:'+t.roster.findIndex(p=>p.id===o.id),'Spelersdossier','tiny')+'</article>';
 }).join('');
 return panel('Voorcontracten',quiet('Aansluiting en nieuw loon vanaf volgend seizoen. Geen transfersom.')+asked+sent+confirmed);
}
function preForm42(owner,id){
 const M=modWorldMarket,t=me(),seller=w.teams[owner]||modWorldAbroad.employer42(w,owner);
 const p=seller?.roster.find(x=>x.id===id);
 if(!p||seller===t||w.unemployed20||!M.preOpen42(w,p)||M.agreement14(w,p)){toast('Deze speler kan geen voorcontract meer tekenen.');return true}
 const pending=w.preBids42?.find(o=>o.year===w.year&&o.id===id&&o.to===t.id);
 const intro='<div class="employer42"><b>'+esc(p.name)+' · '+esc(seller.name)+'</b>'+
  '<span>Hij speelt dit seizoen uit bij zijn huidige club. Bij ondertekening betaal je direct het tekengeld. Zijn loon gaat volgend seizoen in.</span></div>';
 const back=btn('bid:'+owner+':'+id,'Terug naar profiel','a21-film');
 const old=pending?'<article class="bid17"><b>Besluit '+preWhen42(pending.due)+'</b>'+preSummary42(pending)+
  btn('dropPre42:'+p.id,'Voorstel intrekken','tiny')+'</article>':w.expiring42?.some(o=>o.id===id&&o.to===t.id)?
  quiet('Dit voorstel vervangt je eerdere belangstelling onder voorbehoud.'):'';
 const B=modWorldAbroad,q=B.contract42(w,t,null,p,pending?.years||3,pending?.role,pending?.sign);
 const {amountText42,readAmount42}=modUiShared;
 const input=(key,n,step)=>'<span class="euros42"><span aria-hidden="true">€</span><input id="'+key+'" inputmode="decimal" autocomplete="off" required aria-describedby="stepsPre42" data-euros="'+step+'" type="text" value="'+amountText42(n||0)+'"></span>';
 const choose=(key,items,val)=>'<select id="'+key+'">'+options(items,val)+'</select>';
 const fields='<div class="terms29">'+label('Weekloon vanaf volgend seizoen',input('prePay42',pending?.weekly??q?.weekly,1))+
  label('Tekengeld bij ondertekening',input('preSign42',pending?.sign??q?.fee,1000))+
  '<div class="role42">'+label('Looptijd',choose('preYears42',[1,2,3,4].map(y=>[y,y+' jaar']),pending?.years||3))+
  label('Selectierol',choose('preRole42',modWorldDeals.roles17.map((title,i)=>[i,title]),pending?.role??q?.role??4))+'</div>'+
  '<small id="stepsPre42">Weekloon per hele euro. Tekengeld in stappen van € 1.000.</small></div>';
 modal('Voorcontract','<div id="preForm42" class="border42">'+intro+old+fields+
  '<div id="preQuote42" aria-live="polite"></div>'+modUiTransferTerms.shortTerm42(w,t)+
  '<small>Je kunt intrekken tot de speler tekent. Het akkoord is bindend. Het blijft geldig als zijn huidige club failliet gaat. Het kan vervallen als jouw club failliet gaat, als de speler stopt of bij een belangenconflict. Het tekengeld blijft bij de speler.</small>'+
  '<button id="submitPre42" type="button" class="primary">'+(pending?'Voorstel wijzigen':'Voorcontract aanbieden')+'</button>'+back+'</div>');
 const send=$('#submitPre42'),quote=$('#preQuote42');
 const read=()=>({weekly:readAmount42($('#prePay42').value,1),sign:readAmount42($('#preSign42').value,1000),years:+$('#preYears42').value,role:+$('#preRole42').value});
 const row=(title,n,cls='')=>'<div class="bidLine42 '+cls+'"><span>'+title+'</span><b>'+cash(n)+'</b></div>';
 const warning=e=>'<p class="warning17" role="status">'+esc(e.reason)+(e.salary?' De speler vraagt '+cash(e.salary)+' per week.':'')+'</p>';
 function update(){
  const o=read(),wageOK=Number.isFinite(o.weekly)&&o.weekly>0,feeOK=Number.isFinite(o.sign);
  $('#prePay42').setAttribute('aria-invalid',String(!wageOK));$('#preSign42').setAttribute('aria-invalid',String(!feeOK));
  if(!wageOK||!feeOK){
   quote.innerHTML=warning({reason:wageOK?'Kies tekengeld vanaf nul in stappen van € 1.000.':'Kies een positief weekloon in hele euro’s.'});
   send.disabled=true;return;
  }
  const ask=B.contract42(w,t,null,p,o.years,o.role,o.sign),check=M.preCheck42(w,t,seller,p,o);
  const last=M.preReply44(w,t,seller,p,o,ask?.weekly);
  const reminder=last?quiet('Hij tekende '+preWhen42(last.day)+' niet voor '+cash(last.weekly)+' per week en '+
   cash(last.sign)+' tekengeld. '+esc(last.reason)+' Je staf verwacht volgend seizoen '+Math.round(last.current)+
   ' minuten speeltijd. '+(last.improved?'Je voorstel is veranderd.':'Dit lijkt op je eerdere bod.')):'';
  quote.innerHTML=reminder+'<div class="breakdown42"><div><h3>Bij ondertekening</h3>'+row('Clubkas nu',t.cash)+
   row('Transfersom',0)+row('Tekengeld voor de speler',-o.sign)+
   row('Over na tekengeld',t.cash-o.sign,t.cash<o.sign?'loss42':'left42')+'</div>'+
   '<div><h3>Vanaf volgend seizoen</h3>'+(ask?.weekly?row('Speler vraagt per week',ask.weekly):'')+
    row('Jouw bod per week',o.weekly)+row('Per seizoen van 52 weken',52*o.weekly,'sum42')+
    row('Loon over '+o.years+' jaar',52*o.weekly*o.years)+
    row('Totaal inclusief tekengeld',52*o.weekly*o.years+o.sign,'sum42')+'</div></div>'+(check.reason?warning(check):'');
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
function foreign42(owner,id,loan=false,expiry=false){
 const B=modWorldAbroad,t=me(),s=B.employer42(w,owner),p=s?.roster.find(a=>a.id===id);
 if(!p){toast('De speler is inmiddels van club veranderd.');return true}
 const watched=w.watchlist?.some(x=>x.id===p.id);
 const report=modWorldRecruitment.report9(w,t,p);
 const agreement=modWorldMarket.agreement14(w,p);
 const closing=p.contract===1&&w.day>26&&!w.finished&&!agreement;
 expiry=closing&&(expiry||!windowOpen(w)&&!loan);
 const old=(expiry?w.expiring42:w.crossBids42)?.find(o=>o.to===t.id&&o.id===id&&!!o.loan===loan);
 const q=loan?null:B.contract42(w,t,expiry?null:s,p,old?.years||3,old?.role);
 const a=B.quote42(w,s,p,t,loan,old?.share??1);
 const {amountText42,readAmount42}=modUiShared;
 const input=(key,n,step=1000)=>'<span class="euros42"><span aria-hidden="true">€</span><input id="'+key+'" inputmode="decimal" autocomplete="off" spellcheck="false" required aria-describedby="steps42" data-euros="'+step+'" type="text" value="'+amountText42(n||0)+'"></span>';
 const select=(key,items,val)=>'<select id="'+key+'">'+options(items,val)+'</select>';
 const info=Object.entries(attributes).map(([k,v])=>'<span>'+esc(v)+'<b>'+range20(p,k)+'</b></span>').join('');
 const education=p.origin42?.code||modDataNations.LEAGUE[w.teams[p.school29?.[0]]?.country];
 const employer='<b>'+esc(s.name)+'</b><span>Niveau ca. '+Math.round(s.market42)+' · '+p.contract+' seizoen'+(p.contract===1?'':'en')+' contract</span>';
 const status='<div class="employer42">'+employer+'<span>'+(a.listed?'Bespreekbaar':'Vraag de club naar de voorwaarden')+'</span></div>';
 const inside='<div class="border42"><div class="identity42"><strong>'+range20(p,'rating')+'</strong><div><b>'+flag(p.nat)+esc(modDataNations.byCode[p.nat]?.n||p.nat)+' · '+p.age+' jr</b><small>'+esc(report.profile)+' · rapport '+report.confidence+'%</small></div></div>'+
  '<div class="abilities16">'+info+'</div>'+statRow29('Mogelijke piek',range20(p,'potential'))+
  modUiPlayerProfile.outlook44(w,p)+status+
  quiet('Opleiding · '+(modDataNations.byCode[education]?.n||'Onbekend')+' · '+(p.life20?.caps||p.caps15||0)+' interlands'+(modWorldInternationalDuty.awayOnDuty(w,p)?' · op interlandreis':''))+
  '<div class="actions">'+btn('watch:'+owner+':'+id,watched?'Ontvolgen':'Volgen','tiny')+btn('observe20:'+id,'Scout sturen','tiny')+btn('compare29:'+id,'Vergelijken','tiny')+'</div>'+
  preEntry42(owner,p)+
  (agreement?'':'<div class="actions">'+btn('bid:'+owner+':'+id,'Kopen',loan||expiry?'':'primary')+btn('rent42:'+owner+':'+id,'Huren',loan?'primary':'')+
   (closing?btn('expiry42:'+owner+':'+id,'Bij afloop onder voorbehoud',expiry?'primary':''):'')+'</div>')+
  (expiry?quiet('Je stelt een contract voor zonder transfersom. De speler kan verlengen of vertrekken. Komt hij vrij, dan doet je club bij de seizoensstart mee met dit bod. Er wordt nu niets afgeschreven.'):'');
 if(agreement){modal(p.name,inside+'</div>');return true}
 const problem=expiry?'':!windowOpen(w)?nextWindow14():a.reason&&(!Number.isFinite(a.release)||loan)?a.reason:'';
 const controls=loan?label('Jouw deel van het loon',select('outerShare',[[1,'100%'],[.75,'75%'],[.5,'50%'],[0,'0%']],old?.share??1)):
  label('Weekloon dat je biedt',input('outerPay',old?.weekly||q?.weekly,1))+label('Tekengeld voor de speler',input('outerSign',old?.sign??q?.fee))+
  '<div class="role42">'+label('Looptijd',select('outerYears',[1,2,3,4].map(y=>[y,y+' jaar']),old?.years||3))+
  label('Selectierol',select('outerRole',modWorldDeals.roles17.map((title,i)=>[i,title]),old?.role??q?.role??4))+'</div>';
 const note=expiry?'Tekengeld gaat per € 1.000 en weekloon per hele euro.':loan?'Vul de huursom in stappen van € 1.000 in.':'Bied per € 1.000 voor de transfersom en het tekengeld. Het weekloon gaat per hele euro.';
 const editor='<div class="terms29">'+(expiry?'':label(loan?'Huursom voor de club':'Transfersom voor de club',input('outerCost',old?.fee??a.ask)))+controls+
  '<small id="steps42">'+note+'</small></div>'+modUiTransferTerms.shortTerm42(w,t)+'<div id="outerProposal"></div>';
 modal(p.name,inside+(problem?quiet(problem):editor)+'</div>');
 if(problem)return true;
 const readField=el=>readAmount42(el.value,+el.dataset.euros);
 function read(){
  return {fee:expiry?0:readField($('#outerCost')),loan,expiry,...(loan?{share:+$('#outerShare').value}:
   {weekly:readField($('#outerPay')),years:+$('#outerYears').value,sign:readField($('#outerSign')),role:+$('#outerRole').value})};
 }
 const row=(name,n,cls='')=>'<div class="bidLine42 '+cls+'"><span>'+name+'</span><b>'+cash(n)+'</b></div>';
 const fields=Array.from(document.querySelectorAll('#sheet .border42 [data-euros]'));
 function quote(){
  let warning='';
  for(const field of fields){
   const value=readField(field),salary=field.id==='outerPay';
   const message=!Number.isFinite(value)||salary&&value<=0?(salary?'Vul een positief weekloon in hele euro’s in.':
    (field.id==='outerSign'?'Tekengeld':loan?'Huursom':'Transfersom')+' kan vanaf € 0 en alleen per € 1.000.'):'';
   field.setCustomValidity(message);field.setAttribute('aria-invalid',String(!!message));
   warning||=message;
  }
  if(warning){$('#outerProposal').innerHTML='<p class="warning17" role="status">'+warning+'</p>';return}
  const o=read(),now=B.quote42(w,s,p,t,loan,o.share);
  const c=loan?null:B.contract42(w,t,expiry?null:s,p,o.years,o.role,o.sign);
  const weekly=loan?wage(p)*o.share:o.weekly;
  const fee=o.fee+(o.sign||0);
  const permitted=modWorldMarket.permitBid11(w,t,o.fee,o.sign,weekly);
  const reason=!permitted.ok?permitted.reason:(!loan&&!c?.willing?c?.reason||'Controleer de voorwaarden.':'');
  const asking=loan?'De club vraagt als huursom':'De club vraagt voor de transfer';
  const diff=(bid,ask)=>!Number.isFinite(ask)?'':Math.abs(bid-ask)<0.000005?'Je biedt precies dit bedrag.':
   'Je biedt '+cash(Math.abs(bid-ask))+(bid<ask?' minder.':' meer.');
  $('#outerProposal').innerHTML='<div class="breakdown42" aria-live="polite">'+
   '<div><h3>Wat vragen ze?</h3>'+(expiry?row('Bij afloop naar de club',0):row(asking,now.ask)+'<small>'+diff(o.fee,now.ask)+'</small>')+
   (!loan&&c?row('De speler vraagt per week',c.weekly)+'<small>'+diff(weekly,c.weekly)+'</small>':'')+'</div>'+
   '<div><h3>Eenmalig bij de overstap</h3>'+row('Je clubkas nu',t.cash)+row(loan?'Huursom':'Transfersom',-o.fee)+
   (loan?'':row('Tekengeld',-o.sign))+row(expiry?'Bij ondertekening':'Je betaalt direct',fee,'sum42')+
   row(expiry?'Saldo bij gelijkblijvende kas':'Over in de clubkas',t.cash-fee,t.cash<fee?'loss42':'left42')+'<small>Pas bij de overstap gaat het geld van je rekening. Het loon betaal je daarna.</small></div>'+
   '<div><h3>Loon dat jouw club betaalt</h3>'+row(loan?'Jouw deel per week':'Per week',weekly)+
   row(loan?'Tot de speler terugkeert':'Per seizoen van 52 weken',weekly*52*(loan?1-modWorldDeals.portion11(w):1),'sum42')+
   (loan?'<small>De huur eindigt na dit seizoen. Je hebt geen koopoptie.</small>':'<small>Het vaste loon staat los van de transfersom en het tekengeld.</small>')+
   '</div></div>'+
   (reason?quiet(reason):modUiAccounts.commitment42(w,t,p,{years:o.years||1,weekly,fee,loan,share:o.share,...(expiry?{start:end16(w)}:{})})+
    '<div id="answer42" role="status"></div><button id="submitBorder42" type="button" class="primary">'+(old?'Bod wijzigen':'Bod uitbrengen')+'</button>');
  const send=$('#submitBorder42');
  if(send)send.onclick=async()=>{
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
 for(const el of document.querySelectorAll('#sheet .border42 input,#sheet .border42 select'))el.oninput=quote;
 quote();return true;
}
