let submitting29=false;
// Keep the offer editor on screen until IndexedDB confirms the write.
// Showing the next screen earlier exposes a Verder button while the app
// is still locked. Never replay a tap that might advance the clock twice.
async function saveOffer347(dialog,button,progress='Bod opslaan…'){
 const block=event=>event.preventDefault();
 const controls=Array.from(dialog.querySelectorAll('button:enabled,input:enabled,select:enabled,textarea:enabled'));
 const label=button?.textContent;
 submitting29=true;
 dialog.addEventListener('cancel',block);
 for(const field of controls)field.disabled=true;
 if(button)button.textContent=progress;
 try{
  await saveWorld(w);
  dialog.close();
 }finally{
  dialog.removeEventListener('cancel',block);
  if(button)button.textContent=label;
  for(const field of controls)field.disabled=false;
  submitting29=false;
 }
}
function confirmOffer42(desk,p,owner,price,years,role,weekly,flags){
 if(!p)return false;
 const team=desk.teams[desk.club];
 const q=modWorldDeals.negotiate20(desk,team,p,modWorldDeals.proposal(desk,team,p,desk.teams[owner],years,role),flags,price);
 if(!q)return false;
 const instalment=flags?.split?Math.floor(price/2):0;
 return modUiAccounts.confirm42(desk,team,p,{...q,weekly,instalment,fee:q.fee+price-instalment,dependent:!!flags?.dependent,start:modWorldMarket.deferred14(desk,owner)?164:desk.day});
}
function confirmReply42(desk,o,price=o.ask,weekly=o.personal17??o.week17){
 const p=modWorldMarket.registeredPlayer(desk,o.owner,o.id);
 return confirmOffer42(desk,p,o.owner,price,o.years,o.role17,weekly,{...modWorldMarket.counterPayment49(desk,o,price).flags,sign28:o.signing});
}
// A renewal from the roster replaces the player dialog. Keep the roster
// callback, but rebuild the player from the current save after a response.
// Detached player controls could otherwise show stale terms or a stale slot.
function renewalBack346(d,button,p){
 const plan=d.querySelector('.sheetbody > .return345');
 if(plan?.refreshPlan347){
  const back=modUiShared.return345(null,()=>{
   if(!d.querySelector('#dialogue34')?.inert)plan.refreshPlan347();
  },'Terug naar de opstelling');
  back.refreshPlan347=plan.refreshPlan347;
  return;
 }
 const parent=d.querySelector('.sheetbody > [data-roster345]');
 if(!parent||!button?.closest?.('.player12')||!d.contains(button))return;
 const world=getW(),club=w.club,pid=p.id,top=d.scrollTop,y=d.querySelector('.sheetbody').scrollTop;
 const part=d.querySelector('[data-player12][aria-pressed=true]')?.dataset.player12||'Beheer';
 modUiShared.return345(null,async()=>{
  if(d.querySelector('#dialogue34')?.inert)return;
  const index=getW()===world&&w.club===club&&modWorldMarket.marketDesk49(w)?
   me().roster.findIndex(q=>q.id===pid):-1;
  if(index<0){d.close();return}
  await careerAction('player:'+index+':'+part);
  const body=d.querySelector('.sheetbody');
  if(!d.open||!body?.querySelector('.player12'))return;
  body.prepend(parent);
  d.scrollTop=top;body.scrollTop=y;
  (body.querySelector('[data-act="renew:'+index+'"]')||body.querySelector('.morePlayer49'))?.focus({preventScroll:true});
 },'Spelersprofiel');
}
async function careerAction(action,confirmed21=false,button=null){
 if(action==='players23'||action==='archive23'){
  const players=action==='players23',restore=linkBack26();
  if(restore)modUiShared.return345(button,restore,players?'Terug naar ploegen':'Analysecentrum');
  if(players)modUiShared.modal('Vergelijk spelers',modUiStatistics.players23(w));
  else modUiShared.modal('Wedstrijdanalyse',(!w.custom?modUiShared.btn('players23','Vergelijk spelers','a21-film'):'')+modUiStatistics.archive23(w));
  return true;
 }
 if(!w||busy||submitting29)return false;
 const [k,v,id]=action.split(':'),d=$('#sheet');
 const backAfter=['train','reorder','signrenew'].includes(k)&&d.open&&d.querySelector('.sheetbody > [data-roster345]');
 const plan=d.open&&d.querySelector('.sheetbody > .return345');
 // These workflows can replace the roster or open another office. Ask
 // before leaving a live draft, just like navigation outside the editor.
 if(plan?.dirtyPlan347?.()&&['proposeExit','loanout','listplayer','contract27','talk20','topic21'].includes(k)
    &&!confirm('Je verlaat de opstellingseditor. Je wijzigingen in de opstelling zijn nog niet opgeslagen. Toch doorgaan?'))return true;
 if(isOwnerDesk42()&&!modWorldDeals.validOffice49(w)){
  d.close();switchDesk42(false);tab='Eigendom';page15='Mijn club';render();
  toast('Je hebt geen zeggenschap meer over deze club.');return true;
 }
 // Other offers can disappear during a reply. Never reuse their row
 // number, or carry a detached confirmation over to a new buyer.
 if(button&&!button.isConnected&&['declineincoming','counterincoming','askincoming','cancel','revise','finalbid','accept'].includes(k))return true;
 if(k==='clock346'){clockDialog346();return true}
 if(k==='wait346'){
  const clock=modWorldMarket.clock346,until=Number(v);
  if(!d.open||!d.querySelector('.wait346')||!Number.isInteger(until)||until<=clock.now(w)||until>=clock.midnight||w.custom||w.finished||ownPending(w))return true;
  d.close();
  if(isOwnerDesk42()){switchDesk42(false);tab='Eigendom';page15='Spelers'}
  await run('advance',{until:w.day,minute346:until});
  selectedDay=w.day;render();return true
 }
 if(k==='tryGuide'){guideStep=null;render();modUiFirstSteps.open();return true}
 if(k==='book346'&&tab==='Geld'&&page15==='Afspraken'){
  if(modUiDesk.books49(w,me()).some(book=>book.year===Number(v))){
   push49();year15=Number(v);go15('Geld','Verslagen');
  }else toast('Dit verslag is niet beschikbaar.');
  return true;
 }
 if(k==='flow346'&&tab==='Geld'&&['Boekhouding','Overzicht'].includes(page15)){
  flowDetails346(+v);return true;
 }
 if(k==='reserve346'&&tab==='Geld'&&page15==='Overzicht'){
  const detail=$('.explain49');
  if(detail){
   detail.open=true;detail.querySelector('summary').focus({preventScroll:true});
   detail.scrollIntoView({block:'start'});
  }
  return true;
 }
 if(k==='boardFocus346'&&tab==='Bestuur'&&page15==='Bestuur'){
  const target=$(v==='target'?'.measure21':'.trust14');
  if(target){target.setAttribute('tabindex','-1');target.scrollIntoView({block:'center'});target.focus({preventScroll:true})}
  return true;
 }
 if(k==='ownLeague346'&&!w.unemployed20&&!w.custom){
  nation=me().country;div=me().division;
  go15('Competities',div===4?'Wachtkamer':'Competitie');return true;
 }
 if(k==='seeMatch'){
  const target=$('.upcoming21 .actions button,.oaMove42 button,[data-act="cplay"]');
  target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true});return true;
 }
 if(['guideSkip','guideNext','guideAgain'].includes(k)){
  guideStep=k==='guideAgain'?0:k==='guideNext'&&guideStep!=null&&guideStep<4?guideStep+1:null;
  if(k==='guideAgain')go15('Overzicht');else render();
  if($('.careerGuide'))$('.careerGuide').scrollIntoView({block:'nearest'});
  else if(tab==='Overzicht'){
   window.scrollTo(0,0);
   $('.turnDesk>.tasks31 button,.turnDesk>details>summary,.upcoming21 .dayChoices button')?.focus({preventScroll:true});
  }
  return true;
 }
 if(k==='delegate42'){
  const t=w.teams[w.owner21?.active];
  if(talent29.delegate42(w,t,v==='allow')){
   await saveWorld(w);render();toast(v==='allow'?'Alleen eigen jeugdcontracten gedelegeerd':'Je beslist weer zelf over elk jeugdcontract');
  }
  return true;
 }
 if(k==='office42'||k==='ownerOffer49'){
  const base=getW(),owner=base.teams[base.owner21?.active];
  if(!owner)return true;
  if(k==='ownerOffer49'){
   const desk=modWorldDeals.office42(base,owner);
   if(!modWorldIncoming.focus28(desk,v,id)){toast('Dit bod is vervallen.');return true}
   await saveWorld(base);d.close();switchDesk42(true);go15('Transfers','Ontvangen');return true;
  }
  d.close();switchDesk42(true);
  if(v==='Jeugd'){go15('Scout','Jeugd');return academyAction29('inspect',id)}
  if(v==='Transfers'&&id==='Internationaal'){marketFilter='international';marketPage=0;go15('Transfers','Markt');return true}
  if(v==='Competities'){nation=me().country;div=me().division}
  go15(v,id);
  if(action==='office42:Scout:Rapporten'&&button?.dataset.study346)focusStudy346(button.dataset.study346);
  const target=action.split(':')[3];
  if(target){
   const el=document.getElementById(target)||(target==='commercial42'?$('#biz9ticket'):null);
   if(el){
    for(let n=el;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
    el.scrollIntoView({block:'center'});
   }
  }
  return true;
 }
 if(isOwnerDesk42()){
  if(['reorder','train','talk20','topic21','reply21','speech21','staff21','tactics','lineups','uselineup','storelineup','suggest14','squad14','prep','readygroup','readyfive','cplay','ownplay22','csim'].includes(k)){
   toast('Dit is een sportieve keuze van de aangestelde trainer.');return true;
  }
  if(['advance','continue16','arrive','nextday','season','freeDay20'].includes(k)){
   switchDesk42(false);tab='Eigendom';page15='Spelers';render();
  }
 }
 if(k==='playerTalk34'){
  const box=d.querySelector('#dialogue34');
  if(d.open&&box?.move34?.(v)){
   box.inert=true;
   // An agent's intermediate reply updates the dialogue in place. The
   // parent editor still owns its unsaved five, positions and undo stack.
   try{await saveWorld(w);if(!plan?.refreshPlan347)render()}finally{box.inert=false}
  }
  return true;
 }
 if(k==='studyTalk49'||k==='study49')return studyRoom49.act(action);
 if(k==='waitRent49')return showWait49(action);
 if(k==='withdrawRent49')return withdrawRent49(button);
 if(k==='rentRequest49')return showRentRequest49(action);
 if(k==='advertiseRent49')return changeRentListing49(button);
 if(k==='acceptRent49'||k==='refuseRent49')return answerRentRequest49(button,k==='acceptRent49');
 if(k==='ct34'){
  if(['sign','leave'].includes(v)&&(await read('match/'+w.id))){toast('Rond je lopende wedstrijd eerst af.');return true}
  return modUiCoachTalk.act(w,v,id,saveWorld,go15,(world,view)=>openCareer(world,view,world===w&&guideStep===0&&world.day===0))
 }
 if(k.startsWith('cf34-')&&button){modUiCoachFinance.act(w,button);await saveWorld(w);render();return true}
 if(['contract27','buyloan','exercise49','plan27','request27','explain27','commit27','honest27','end27','finish27','mutual27','agree27','accept44','decline44'].includes(k))return contact27(k,v,id,button);
 if(k==='squad14')return squad14.action(w,render,action);
 if(k==='academy14')return academyAction29(v,id);
 if(k==='watchYouth29'||k==='unwatch29')return followYouth29(v,k==='unwatch29');
 if(k==='compare29'){
  compare29=compare29.filter(x=>comparisonSource29(x).p);
  const old=compare29.includes(v);
  if(old)compare29=compare29.filter(x=>x!==v);
  else if(compare29.length>=2){d.close();goDetail347('Scout','Vergelijken');toast('Wis eerst één van de twee spelers.');return true}
  else if(comparisonSource29(v).p)compare29.push(v);
  d.close();
  if(compare29.length===2){$('#toast').hidden=true;goDetail347('Scout','Vergelijken')}
  else if(page15==='Vergelijken'&&tab==='Scout')render();
  else toast(old?'Uit vergelijking verwijderd.':'Toegevoegd. Kies een tweede speler.');return true
 }
 if(k==='opp29'){opponent29=$('#opp29').value;render();return true}
 if(k==='suggest14'){modUiTeamSheet.suggest14(w,me(),()=>{d.close();render()});return true}
 if(['prep','readygroup','readyfive','cplay','ownplay22'].includes(k)){
  const f=ownPending(w),missing=f&&modWorldCareer.shortage14(w,f);
  if(missing){
   const old=await read('match/'+w.id);
   if(!(old?.fid===f.id&&old.year===w.year)){
    modal('Onvoldoende spelers',shortText14(f,missing)+'<div class="actions">'+btn('close','Terug')+btn('csim','Reglement toepassen','primary')+'</div>');
    return true
   }
  }
 }
 if(k==='toezicht11')return toezichtAction11(v,id);
 if(k==='save10')return savingsAction10(v);
 if(k==='fund9'){
  const input=$('#biz9loan'),n=Number(input?.value)/1000,t=w.teams[w.owner21?.active];
  const q=t&&modWorldFinance.loanQuote44(w,t,n);
  const fingerprint=JSON.stringify([t?.id,w.year,w.day,n,t?.cash,t?.debt20,t?.salaryDue22,t?.playerDue11,q]);
  if(v!=='confirm'){
   const review=modUiAccounts.previewLoan10(w,t,n,q);
   if(!review){toast('Kies een veelvoud van € 1.000 binnen de kredietruimte.');return true}
   modal('Lening controleren',authority49(t)+review+'<div class="actions">'+(q.serviceable?btn('fund9:confirm:'+n,'Lening afsluiten','primary'):'')+btn('close','Terug')+'</div>');
   d.dataset.loan49=fingerprint;
   return true
  }
  if(!d.open)return true;
  const approved=d.dataset.loan49;
  delete d.dataset.loan49;d.close();
  if(+id!==n||approved!==fingerprint||!q?.serviceable||!modWorldFinance.human9(w,t)){
   toast('De club of de leenvoorwaarden zijn gewijzigd. Bekijk de lening opnieuw.');return true
  }
 }
 if(k==='media44'){
  const t=w.teams[w.owner21?.active],a=t?.media44,yes=v==='yes';
  if(!t||!a||a.status!=='held'||(!yes&&v!=='no')||!modWorldFinance.human9(w,t)||id!==modWorldFinance.mediaKey44(a))return true;
  const question=yes?'Bindend akkoord met het fonds uit '+a.country+'? Je ontvangt nu '+cash(a.advance)+' en staat '+a.pct+'% van het vaste tv-geld in S'+(a.year+1)+' af. Bij dezelfde prijzen is dat '+cash(a.base)+'.'+(a.higher>a.base?' Bij promotie kan dit oplopen tot ongeveer '+cash(a.higher)+'.':''):'Het bod uit '+a.country+' afwijzen? De reservering vervalt.';
  if(!window.confirm(question))return true;
  if(!modWorldFinance.decideMedia44(w,t,yes,id)){toast('De aanbieding is niet meer geldig.');return true}
  await saveWorld(w);render();toast(yes?'Verkoop van mediarechten bevestigd.':'Bod afgewezen.');
  $('#media44')?.scrollIntoView({block:'start'});return true;
 }
 if(k==='advies49'){
  const t=w.teams[v];
  if(!modWorldFinance.sponsorTrainer49(w,t))return true;
  const msg=modWorldFinance.sponsorAdvice49(w,t,id==='uit'?null:+id);
  await saveWorld(w);render();toast(msg);
  $('[data-topics="business"] button[aria-pressed=false]')?.click();
  $('#sponsors42')?.scrollIntoView({block:'start'});return true;
 }
 if(k==='sponsor42'){
  const t=w.teams[w.owner21?.active],offer=t&&modWorldFinance.sponsors42(w,t).find(x=>x.id===+id);
  if(v==='delegate'||v==='revoke'){
   if(!t||t.id!==id||!modWorldFinance.human9(w,t))return true;
   const msg=modWorldFinance.sponsorAction42(w,t,v,id);
   await saveWorld(w);render();toast(msg);
   $('#sponsors42')?.scrollIntoView({block:'start'});return true;
  }
  if(!t||!modWorldFinance.human9(w,t)||v!=='search'&&!offer)return true;
  if(v==='sign'&&!window.confirm(offer.name+' tekenen voor dit seizoen? Vast '+cash(offer.guarantee)+'. Andere voorstellen vervallen.'))return true;
  const amount=v==='ask'?$('#askSponsor42-'+id)?.valueAsNumber:0;
  const msg=modWorldFinance.sponsorAction42(w,t,v,+id,amount);
  await saveWorld(w);render();toast(msg);
  $('#sponsors42')?.scrollIntoView({block:'start'});return true;
 }
 if(k==='business9'||k==='fund9'){
  const msg=modUiAccounts.applyBusiness9(w,k);await saveWorld(w);render();toast(msg);return true
 }
 if(k==='profile34'&&!w.custom){
  if(v==='edit'){modal('Trainersgegevens',modUiCoachRecord.editor(w));return true}
  if(v==='save'&&d.open&&d.querySelector('#nameCoach34')){
   if(!modWorldCoachRecord.personalise(w,$('#nameCoach34').value,$('#natCoach34').value)){
    toast('Vul een naam in met letters en kies een land.');return true
   }
   await saveWorld(w);d.close();render();toast('Trainersgegevens opgeslagen.');
  }
  return true
 }
 if(k==='coach22')return coachAction22(v,id);
 if(k==='desk22'){
  if(v==='yes'&&button&&!button.isConnected)return true;
  return ownerMarketAction22(v,id,Number(action.split(':')[3]||0),button);
 }
 if(k==='own21')return ownerAction21(v,id);
 if(k==='orderScout49'&&$('#sortScout49')){
  if(!await applySearch49({key:$('#sortScout49').value,up:$('#direction49').value==='up'}))return true;
  page20=0;render();($('.sortMenu49 summary')||$('[data-find20="text"]'))?.focus({preventScroll:true});return true;
 }
 if(k==='list20'||k==='filter20'||k==='year20'||k==='query20'||k==='find20'||k==='applyFind49'||k==='wipe20'){
  const query=['find20','applyFind49','list20'].includes(k)?await applySearch49():{changed:false};
  if(!query)return true;
  page20=k==='list20'&&!query.changed?+v:0;
  if(k==='filter20')filter20=v;if(k==='year20')pick20=+v;
  if(k==='query20')query20=v==='clear'?'':$('#query20').value.trim();
  if(k==='wipe20')await rememberFind49({},null);
  render();
  if(k==='list20')scrollTo(0,0);
  if(k==='query20'&&v==='clear')$('#query20')?.focus();
  return true
 }
 if(k==='career21')return await careerClick21(v,id);
 if(k==='boss20'||k==='bio32'||k==='hall32'||k==='case32'){
  const back=linkBack26();
  const body=k==='case32'?cabinet32.prizeList(v,false):k==='hall32'?cabinet32.centre({k:decodeURIComponent(v||''),c:decodeURIComponent(id||''),view:action.split(':')[3]||'Doelpunten'}):k==='bio32'?cabinet32.profile(decodeURIComponent(v),id||'Profiel'):coach20(w.teams[v]);
  modal(k==='hall32'?'Erelijst':k==='case32'?'Prijzen · '+(w.hall32.names[v]||'Speler'):'Trainersprofiel',(back?'<button class="back26 tiny">‹ Terug</button>':'')+body);
  if(back)$('#sheet .back26').onclick=back;
  return true
 }
 if(k==='old20'){
  if(tab==='Historie'&&page15!=='Seizoenen')push49();
  archiveYear=+v;
  if(id)archiveClub=id;
  go15('Historie','Seizoenen');return true
 }
 if(k==='story20'){recordView20(v,id==='clubs'||id==='stats'?id:'');return true}
 if(k==='records26'){records26(v||'');return true}
 if(k==='focus21'&&!w.unemployed20&&Object.hasOwn(attributes,v)){
  d.close();await rememberFind49({...filters49(me()),attr:v,min:String(limit21(v))});go15('Scout','Zoeken');return true
 }
 if(k==='termsDesk49'){
  const base=getW(),owner=base.teams[v],pid=action.split(':')[3];
  if(v!==base.owner21?.active||!modWorldPlayerDialogue.dates49(base,owner).some(x=>x.owner===id&&x.id===pid)){
   toast('Dit gesprek is niet meer beschikbaar.');return true;
  }
  d.close();switchDesk42(true);go15('Transfers','Markt');
  return careerAction(id===v?'renew:'+owner.roster.findIndex(p=>p.id===pid):'bid:'+id+':'+pid);
 }
 if(k==='ownerPre42'){
  if(!w.owner21?.active)return true;
  switchDesk42(true);go15('Transfers','Markt');
  return preForm42(v,id);
 }
 if(k==='pre42')return preForm42(v,id);
 if(k==='dropPre42'){
  if(!modWorldMarket.marketDesk49(w)||!modWorldMarket.preDrop42(w,me(),v)){toast('Dit voorstel is niet meer open.');return true}
  submitting29=true;
  try{await saveWorld(w);d.close();render();toast('Voorstel voor een voorcontract ingetrokken.')}finally{submitting29=false}
  return true;
 }
 if(['bid','rent42','expiry42'].includes(k)&&v?.startsWith('ext'))return foreign42(v,id,k==='rent42',k==='expiry42');
 if(k==='lease44')return lease44(w.teams[v],w.teams[v]?.roster.find(a=>a.id===id));
 if(k==='allow42'||k==='withdraw42'||k==='dropExpiry42'){
  if(modWorldAbroad.decide42(w,v,id,k==='dropExpiry42'?'expiry':k==='allow42')){await saveWorld(w);render()}
  else toast('Het voorstel is verlopen.');
  return true;
 }
 if(k==='visitScout49')return assignment29('',v);
 if(['queueScout49','firstScout49','dropScout49','reviewScout49'].includes(k)){
  if(button&&!button.isConnected)return true;
  return manageScout49(k,v);
 }
 if(k==='cancelStudy42'){
  if(button&&!button.isConnected)return true;
  const order=talent29.orders42(w)[+v];
  if(!order||!window.confirm('Opdracht stoppen? Je krijgt geen rapport.'+
   (order.price29>0?' Je krijgt de betaalde '+cash(order.price29)+' niet terug.':order.price29==null?' Betaalde reiskosten krijg je niet terug.':'')))return true;
  if(await saveStudy49(()=>talent29.cancel42(w,+v))){render();toast('Opdracht gestopt. Reiskosten blijven betaald.')}
  return true;
 }
 if(k==='observe20')return assignment29(v);
 if(['talk20','topic21','reply21','speech21','staff21'].includes(k))return socialAction21(k,v,id,action.split(':')[3]);
 if(k==='extend20'){
  const p=me().roster.find(x=>x.id===v),result={};
  if(!p||w.unemployed20){toast('Deze cluboptie is niet meer beschikbaar.');return true}
  if(!modUiAccounts.confirm42(w,me(),p,modWorldMarket.optionTerms42(p)))return true;
  if(!modWorldMarket.extendOption(w,me(),p,result)){toast(result.reason);return true}
  note(w,p.name+' blijft een extra seizoen.');
  if(plan?.refreshPlan347){await saveWorld(w);plan.refreshPlan347();return true}
  d.close();await saveWorld(w);render();return true
 }
 if(w.finished&&(k==='season'||k==='quit20')){
  const quit=k==='quit20',confirm=quit&&v==='confirm49';
  if(quit){
   if(!modWorldJobs.closingChoice49(w).canQuit)return true;
   const key=JSON.stringify([w.id,w.year,w.club]);
   if(!v){
    modal('Zelf vertrekken?', '<section class="quit49">'+quiet('Je stopt na dit seizoen als trainer van '+me().name+'. Je krijgt geen ontslagvergoeding.')+
     (w.owner21?.active===w.club?quiet('Je houdt je aandelen. De club krijgt een andere trainer.'):'')+
     '<div class="actions">'+btn('close','Terug')+btn('quit20:confirm49:'+w.club,'Vertrek bevestigen','primary')+'</div></section>');
    d.dataset.quit49=key;return true
   }
   if(!d.open||d.dataset.quit49!==key)return true;
   if(confirm){
    if(id!==w.club||!$('#sheet .quit49'))return true;
    d.close()
   }
  }
  if(!checkClosing44(k,confirm?undefined:v,confirm?undefined:id))return true;
  delete d.dataset.quit49;
  await run('season',{quit});await openCareer(w);return true;
 }
 if(w.unemployed20&&['player','bid','renew','proposeExit','checkExit','approveExit','prep','makebid','listplayer','friendly','tactics','scout','buy','borrow','lend','train','office'].includes(k)&&
    !((k==='prep'||k==='tactics'&&v==='prep')&&ownPending(w)?.type==='intl')){toast('Je hebt nog geen club.');return true}
 if(k==='go15'||k==='tab'){d.close();
  if(v==='Transfers'&&id==='Internationaal'){marketFilter='international';marketPage=0;go15('Transfers','Markt');return true}
  if(v==='Competities'&&(!id||id==='Wachtkamer'&&tab==='Overzicht')){nation=me().country;div=Math.min(3,me().division)}
  const detail=k==='go15'&&button&&!button.closest('.rail15')&&!!button.closest('.pages15,#sheet');
  go15(v,id,false,k==='tab',detail);
  if(action==='go15:Scout:Rapporten'&&button?.dataset.study346)focusStudy346(button.dataset.study346);
  if(action==='go15:Geld:Overzicht:media44')$('#media44')?.scrollIntoView({block:'start'});
  if(action==='go15:Geld:Overzicht:business'){
   const open=$('[data-topics="business"] button[aria-pressed=false]');
   if(open)open.click();
   ($('#planCash42')||$('#business-0')||$('.fixed42'))?.scrollIntoView({block:'start'});
  }
  return true}
 if(k==='back15'){
  const dest=trail.pop();
  if(dest)go15(dest.tab,dest.page,dest);else go15('Overzicht','',true);
  return true;
 }

 if(k==='sort15'){asc=sort15===v?!asc:v==='Einde';sort15=v;render();return true}
 if(k==='filter15'){filter15=v;render();return true}
 if(k==='rent15'||k==='freeMarket14'){
  if(d.open)d.close();
  // Bewaar de zoekopdracht voordat de snelkoppeling de marktfilters vervangt.
  if(tab==='Transfers'&&page15!=='Markt')push49();
  marketFilter=k==='rent15'?'loan':'free';marketText=marketCountry=marketNeed=marketWage=marketFee='';
  marketMinima={};marketDetail={};marketPage=0;go15('Transfers','Markt');return true
 }
 if(k==='bid15'){bid15=v;render();return true}
 if(k==='birthday15'&&+v>end16(w)){
  toast('Valt in de seizoenspauze. De leeftijd wordt automatisch bijgewerkt.');return true;
 }
 if(k==='calendarOffer346'){
  const card=document.getElementById('offer346-'+v);
  if(card){card.scrollIntoView({block:'center'});card.focus({preventScroll:true})}
  return true;
 }
 if(k==='country'){nation=v;round=null;render();return true}
 if(k==='tier15'){div=+v;round=null;render();return true}
 if(k==='part15'){part15=+v;render();return true}
 if(k==='cup15'){cup15=+v;render();return true}
 if(k==='tour15'){tour15=+v;group15=0;render();return true}
 if(k==='year15'){year15=+v;render();return true}
 if(k==='group15'){group15=+v;render();return true}
 if(k==='region15'){region15=v;rankingPage=0;render();return true}
 if(k==='rank15'){rankingPage=+v;render();return true}
 if(k==='sport346'){sportDetail346(v,button);return true}
 if((k==='division346'||k==='contribution346')&&$('#app .coef44')){
  const country=Object.keys(LEAGUE).find(c=>LEAGUE[c]===v);
  if(!country)return true;
  if(k==='division346'){
   const old=location49();nation=country;div=0;deskOrigin49=old;
   goDetail347('Competities','Competitie');
  }else{
   const line=$('[data-contribution346="'+v+'"]');
   if(line){
    line.closest('details').open=true;line.tabIndex=-1;
    line.focus({preventScroll:true});line.scrollIntoView({block:'center'});
   }
  }
  return true;
 }
 if(k==='focus15'){d.close();
  if(tab==='Interlands'&&(page15!=='Selecties'||v!==internationalFocus))push49();
  internationalFocus=v;go15('Interlands','Selecties');return true}
 if(k==='boardroom'){d.close();if(tab==='Geld')push49();go15('Geld','Contracten');return true}
 if(k==='office'){d.close();goDetail347(v==='Financiën'?'Geld':'Bestuur',v==='Financiën'?'Overzicht':v);return true}
 if(k==='topics21'){const pane=$('#topics21');pane.hidden=!pane.hidden;$('.topicToggle21').setAttribute('aria-expanded',String(!pane.hidden));return true}
 if(k==='mailbox'){
  d.close();mail15=v||'Alles';
  if(tab==='Inbox'){
   render();
   const selected=$('.mailTop21 .sel');
   selected?.focus({preventScroll:true});
   selected?.scrollIntoView({block:'nearest'});
  }else go15('Inbox');
  return true;
 }
 if(k==='intl14'){d.close();go15('Interlands');return true}
 if(k==='openscout'){d.close();goDetail347('Transfers','Scouting');return true}
 if(k==='ownerBids14'){if(d.open)d.close();go15('Eigendom','Spelers');return true}
 if(k==='focus28'){
  if(modWorldIncoming.focus28(w,v,id)){await saveWorld(w);d.close();go15('Transfers','Ontvangen')}else toast('Dit bod is vervallen.');
  return true;
 }
 if(k==='openbids'){d.close();goDetail347('Transfers',v==='counter'?'Tegenbod':v!=='sent'&&(w.incoming||modWorldLoans.requests49(w).length)?'Ontvangen':'Verstuurd');return true}
 if(k==='clubarchive'){
  if(tab==='Historie'&&page15!=='Seizoenen')push49();
  archiveClub=v;archiveYear=Number(id);d.close();go15('Historie');return true
 }
 if(k==='dealview'){page15='Markt';marketFilter=v;marketText=$('#markettext')?.value.trim()??marketText;marketPage=0;render();return true}
 const invite=k==='confirmlist'&&$('#saleScope49')?.value==='invite';
 const moneyField={makebid:'amount',confirmlist:invite?null:'listask',askincoming:'askprice',finalbid:'revised'}[k];
 if(moneyField){
  const field=$('#'+moneyField);
  const euros=readEuros49(field);
  if(!field.value||!Number.isSafeInteger(euros)||euros<0||euros%1000){
   toast('Gebruik een bedrag in hele duizenden euro’s, bijvoorbeeld € 800.000.');
   field.focus();return true;
  }
 }
 if(k==='hub14'){d.close();return careerAction('tab:'+v)}
 if(k==='readall'){
  for(const item of w.news)if(item.year===w.year)item.read=true;
  await saveWorld(w);render();return true;
 }
 if(k==='letter'){
  const item=w.news[+v];if(!item)return true;
  item.read=true;await saveWorld(w);render();modal(modUiDesk.category(item.msg,item),letter(w,item));return true;
 }
 if(k==='readjob'||k==='signjob'||k==='jobno'){
  d.close();goDetail347('Trainer','Gesprekken');return true
 }
 if(k==='financial14'){d.close();if(tab==='Geld')push49();year15=0;go15('Geld','Verslagen');return true}
 if(k==='export16'){
  const t=me(),selected=modUiDesk.books49(w,t).find(b=>b.year===Number(id));
  if(tab!=='Geld'||page15!=='Verslagen'||t.id!==v||Number(id)&&!selected)return true;
  downloadReport(w,t,selected);return true
 }
 if(k==='sort14'){
  const team=w.teams[v];if(!team)return true;
  const dir=action.split(':')[3];
  modal(team.name,squadTable(w,team,id,dir)+btn('clubpage:'+v+':squad','Clubprofiel'));return true;
 }
 if(k==='day'||k==='month28'||k==='prepday49'||k==='birthday15'){
  const fromPrep=k==='prepday49';
  const n=fromPrep?upcoming49().find(g=>String(g.id)===v)?.day:Number(v);
  if(!Number.isInteger(n)||n<0){
   if(fromPrep)toast('Deze wedstrijd staat niet meer op het programma.');
   return true;
  }
  const inGrid=page15==='Maand';
  if(tab==='Kalender'&&!inGrid)push49();
  selectedDay=n;
  if(fromPrep)go15('Kalender','Maand');
  else{if(tab==='Kalender')page15='Maand';render()}
  if(tab==='Kalender'){
   const detail=$('#agenda346');
   if(k==='month28'){
    const arrows=$('.month-top');
    arrows?.scrollIntoView({block:'nearest'});
    const enabled=Array.from(arrows?.querySelectorAll('button:not(:disabled)')||[]);
    (enabled.find(a=>a.ariaLabel===button?.ariaLabel)||enabled[0])?.focus({preventScroll:true});
   }
   else if(detail){
    if(!inGrid)window.scrollTo(0,0);
    const top=detail.getBoundingClientRect().top;
    if(top<0||top>innerHeight*.60)detail.scrollIntoView({block:'start'});
    detail.focus({preventScroll:true});
   }
  }
  return true
 }
 if(k==='report'||k==='oldreport'||k==='archscore'){
  const season=k==='report'?w:w.history.find(h=>String(h.year)===v);
  const score=k==='archscore'&&season?.scores?.[Number(id)];
  const f=k==='report'?w.fixtures.find(x=>String(x.id)===v):
   k==='oldreport'?season?.reports?.[Number(id)]:score&&scoreRecord(score);
  if(f){
   const restore=linkBack26();
   if(restore)modUiShared.return345(button,restore,d.querySelector('#sheetTitle49')?.textContent||'Terug');
   fixtureReport({...f,aug16:f.aug16??season.aug16},season.year,season);
  }
  return true;
 }
 if(k==='expire21'){
  d.close();return careerAction(v==='arrive'?'arrive:'+id:v,true)
 }
 // A calendar jump may skip today's non-urgent post. In that case
 // show expiring decisions *before* starting the job, not after midnight.
 if(!confirmed21&&['advance','arrive','nextday','freeDay20'].includes(k)&&!w.finished&&!ownPending(w)&&(k==='arrive'||modWorldMarket.clock346.next(w)==null)){
 if(!w.custom){
  const job=modWorldCoachTalk.active(w).filter(r=>!waitingCoach49(r)&&r.until===w.day);
  const invite=w.invitation?.until===w.day?modUiDesk.invitation49(w,w.invitation):null;
  const expiring=modWorldCareer.calendarReplies(w);
  const sparDue=(w.friendlyRequests||[]).filter(x=>x.until===w.day);
  const received29=modWorldIncoming.all28(w).filter(x=>x.until===w.day).length;
  const replies29=w.offers.filter(o=>o.state==='counter'&&o.expires===w.day).length;
  const foreign=(w.crossBids42||[]).filter(o=>o.year===w.year&&!o.authorized&&o.due===w.day&&
   modWorldDeals.controls42(w,o.from)&&w.teams[o.from]?.roster.some(p=>p.id===o.id));
  const n=received29+replies29;
  const property=w.teams[w.owner21?.active];
  const other=property&&(property.id!==w.club||w.unemployed20);
  const counters=other?(property.offers22||[]).filter(o=>o.state==='counter'&&o.expires===w.day).length:0;
  const received=other?modWorldIncoming.both42(w).filter(o=>o.owner===property.id&&o.until===w.day).length:0;
  const ownerDue=counters+received;
  const youth=(w.youthReply42||[]).map(([,id])=>{
   const p=talent29.locate(w,id).p;
   const clubs=talent29.invitations44(p?.race29).filter(club=>modWorldDeals.controls42(w,club));
   return {p,clubs};
  }).filter(x=>x.clubs.length);
  // Warn at the point of advancing, without altering the match or transfer simulation.
  const concerns=[];
  // Arriving on day 17 still leaves that day's decisions open.
  const reachesCheck=w.day===17||w.day===16&&(k==='advance'||k==='freeDay20'||k==='arrive'&&Number(v)>17);
  if(w.registered42!==w.year&&reachesCheck){
   const check=(team,other)=>registrationCalendar28(team,(day,kind,status,title,summary,options)=>{
    if(day===17&&kind==='risk'&&!team.insolvent22)concerns.push('<p><b>'+esc(team.name)+'</b><br>'+esc(summary)+'</p>'+
      btn(other?'office42:Selectie:Planning':'go15:Selectie:Planning','Bekijk planning · '+(other?'eigenaar':'trainer'),'primary'))
   },other);
   if(!w.unemployed20)check(me(),false);
   if(property&&(w.unemployed20||property.id!==w.club))check(property,true);
  }
  if(job.length||invite||sparDue.length||expiring.length||foreign.length||n||ownerDue||concerns.length||youth.length){
   const count=job.length+Number(!!invite)+sparDue.length+expiring.length+foreign.length+n+ownerDue+youth.reduce((sum,x)=>sum+x.clubs.length,0);
   modal(concerns.length?'Deelname in gevaar':'Laatste dag om te reageren',
    (concerns.length?concerns.join('')+'<p>Als je doorgaat, kun je de controle op '+dateLabel(w,17)+' passeren. Bij een tekort kan je club haar competitieplek verliezen.</p>'+(tab==='Kalender'?btn('go15:Kalender:Agenda','Terug naar de agenda','tiny'):btn('close','Annuleren','tiny')):'')+
    job.map(r=>modUiCoachTalk.compact(w,r)).join('')+
    youth.map(({p,clubs})=>'<p>'+esc(p.name)+' beslist bij doorgaan over zijn eerste profcontract.</p><div class="actions">'+
     clubs.map(club=>btn((club===property?.id?'office42:Jeugd:':'academy14:inspect:')+p.id,'Voorstel bekijken · '+esc(name(club)),'primary')).join('')+'</div>').join('')+
    (invite?'<p>Oefenduel tegen '+esc(name(w.invitation.club))+'<br>'+esc(invite.when)+'</p><div class="actions">'+invite.buttons()+'</div>':'')+
    expiring.map(x=>{
     const title={partner:'Samenwerking bekijken',terms:'Contract bespreken',pre:'Voorcontract bekijken',loan:'Huurvoorstel bekijken',rentRequest:(x.lender49?'Huur van '+esc(name(x.lender49)):'Verhuur aan '+esc(name(x.buyer)))+' bekijken',settlement:'Schikking beoordelen'}[x.kind];
     return '<p>'+esc(name(x.club))+(x.name?' · '+esc(x.name):'')+'</p>'+btn(calendarReplyRoute(x),title);
    }).join('')+
    sparDue.map(x=>btn('sparOffer:'+esc(x.club),'Tegenvoorstel van '+esc(name(x.club))+' bekijken')).join('')+
    foreign.map(o=>btn((w.unemployed20||o.from!==w.club?'office42:Transfers:':'go15:Transfers:')+'Internationaal',
     'Buitenlands bod op '+esc(w.teams[o.from].roster.find(p=>p.id===o.id).name)+' bekijken')).join('')+
    (n?'<p>'+(n===1?'Een bod vervalt vandaag.':n+' biedingen vervallen vandaag.')+'</p>'+'<div class="actions">'+
      (received29?btn('openbids','Ontvangen · '+received29,'primary'):'')+
      (replies29?btn('openbids:counter','Tegenbod · '+replies29,'primary'):'')+'</div>':'')+
    (ownerDue?'<p>'+esc(property.name)+' · '+(ownerDue===1?'Een bod vervalt vandaag.':ownerDue+' biedingen vervallen vandaag.')+'</p><div class="actions">'+
     (received?btn('office42:Transfers:Ontvangen','Ontvangen · '+received,'primary'):'')+
     (counters?btn('office42:Transfers:Tegenbod','Tegenbod · '+counters,'primary'):'')+'</div>':'')+
    '<div class="actions">'+btn('expire21:'+action,concerns.length?(count?'Laten verlopen en doorgaan':'Toch doorgaan'):count===2?'Beide laten verlopen':count>2?'Alle '+count+' laten verlopen':'Laten verlopen','tiny')+'</div>');
   return true
  }
 }
  }
 if(k==='freeDay20'){
  const last=Math.min(w.day+7,end16(w));
  await run('advance',{until:last,arrive:last===end16(w)?undefined:last,stop:true});
  render();return true
 }
 if(k==='nextday'){
  if(w.finished||ownPending(w))return true;
  const last=!w.custom&&w.day>=end16(w),target=w.day+1;
  await run('advance',last?{until:w.day}:{until:target,arrive:target,single:true});
  if(w.finished)tab='Overzicht';
  selectedDay=w.day;render();return true;
 }
 if(k==='arrive'){
  const target=Number(v);if(!Number.isInteger(target)||target<=w.day||target>end16(w)||w.finished||ownPending(w))return true;
  const question=$('#agenda346 .jump346');
  if(!question||!question.querySelector('[data-act="arrive:'+target+'"]'))return true;
  const stops346=w.custom?undefined:Object.fromEntries(Array.from(question.querySelectorAll('input:checked'),el=>[el.name,true]));
  const paused=await run('advance',{until:target,arrive:target,stops346});selectedDay=w.day;
  const reached=w.day===target;
  if(!reached){tab='Overzicht';page15=''}
  render();scrollTo(0,0);
  if(!paused){
   const when=dateLabel(w,w.day)+(w.custom?'':' · '+clockText346());
   const now=modWorldMarket.clock346.now(w);
   const recent=w.news.filter(n=>n.year===w.year&&n.day===w.day&&n.minute346===now);
   const item=stops346?.birthdays&&recent.find(n=>n.birthday346)||recent[0];
   const reason=ownPending(w)?'Wedstrijddag':modWorldMarket.clock346.deadline(w)&&now===modWorldMarket.clock346.evening?
    'Deadline Day · sluit om 00:00':item?.msg||'Kalender gepauzeerd';
   toast(reached?'Datum bereikt · '+when:when+' · '+reason);
  }
  return true;
 }
 if(k==='lineups'){
  const t=me();modal('Wedstrijdselecties',lineupNames.map((title,i)=>{
   const stored=t.lineups?.[i],names=stored?.players.map(id=>t.roster.find(p=>p.id===id)?.name||'Vertrokken');
   return '<section><h3>'+esc(title)+'</h3><p>'+(names?names.map(esc).join(' · '):'Vrije selectieplaats')+'</p><div class="actions">'+(stored?btn('uselineup:'+i,'Opstellen','primary'):'')+btn('storelineup:'+i,stored?'Huidige basis overnemen':'Huidige basis bewaren')+'</div></section>';
  }).join(''));return true;
 }
 if(k==='storelineup'){if(saveLineup(me(),+v)){await saveWorld(w);toast('Spelers en formatie bewaard')}return careerAction('lineups')}
 if(k==='uselineup'){
  return modUiTeamSheet.useGroup(w,me(),+v,()=>careerAction('lineups'),()=>{
   d.close();render();toast('Wedstrijdselectie opgesteld');
  });
 }
 if(k==='publish32'){
  if(!modUiNews.publish32(w,v,Number(id)))return true;
  await saveWorld(w);render();return true;
 }
 if(k==='openPins49'){
  const list=$('#pins49');if(list){list.open=true;list.querySelector('summary').focus()}
  return true;
 }
 if(k==='pin49'||k==='unpin49'||k==='openLeague49'){
  handlePin49(k,k==='openLeague49'?'league':v,k==='openLeague49'?v:id,button);
  return true;
 }
 if(k==='followClub'&&w.teams[v]){
  modUiNews.toggle(w,v);refreshPins49();
  if(button)button.outerHTML=modUiNews.followButton(w,v);
  d.querySelector('.newsFollow')?.focus({preventScroll:true});
  document.getElementById('worldNews')?.refreshNews();
  return true;
 }
 if(k==='clubpair49'){partnerCard49(v);return true}
 if(k==='pairact49'){await partnerDecision49(v,id,button);return true}
 if(k==='clubview'||k==='clubpage'){
  const t=w.teams[v]||w.defunct22?.[v];
  if(t){
   const same=d.querySelector('.dossier345')?.dataset.club===t.id;
   const returnTo=!same&&d.open?linkBack26():null;
   clubDossier(w,t,id||'identity',fixtureRow,returnTo?{returnTo}:null);
  }
  return true;
 }
 if(k==='clubplayer345'){
  const {p,t}=byPlayer20(v);
  if(!p||!modWorldMarket.marketDesk49(w)){recordView20(v);return true}
  const route=t?.id===w.club?'player:'+t.roster.indexOf(p):'bid:'+(t?.id||'free')+':'+p.id;
  const restore=linkBack26();
  if(restore)modUiShared.return345(button,restore,d.querySelector('.ssl-report')?'Wedstrijduitslag':'Transfers');
  return await careerAction(route,false,button);
 }
 if(k==='rankpage'){rankingPage=Number(v);render();$('#international-focus')?.closest('section')?.querySelector('details:last-child')?.setAttribute('open','');return true}
 if(k==='focusnation'){internationalFocus=v;render();return true}
 if(k==='roundtab'){roundMode=v;round=null;render();return true}
 if(k==='round'){round=+v;render();return true}
 if(k==='prioritise'){
  const selected=$('#marketneed [aria-pressed=true]'),next=$('#marketneed [data-act="'+action+'"]');
  selected?.setAttribute('aria-pressed','false');
  if(next!==selected)next.setAttribute('aria-pressed','true');
  $('#marketsort').value='fit';
  return true;
 }
 if(k==='filterpane'){
  for(const x of document.querySelectorAll('#more-filters .search16,#more-filters .budget16'))x.hidden=v!=='main';
  $('.extra16').hidden=v!=='extra';$('.stats8').hidden=v!=='stats';
  document.querySelectorAll('[data-act^="filterpane:"]').forEach(x=>x.classList.toggle('sel',x.dataset.act===action));return true}
 if(k==='showfilters'){const x=$('#more-filters');x.hidden=!x.hidden;
  $('[data-act="showfilters"]').setAttribute('aria-expanded',String(!x.hidden));
  if(!x.hidden&&x.getBoundingClientRect().bottom>innerHeight-65)$('.marketTools8').scrollIntoView({block:'start'});
  return true}
 if(k==='clearfilters'){page15='Markt';marketSort='fit';marketText=marketCountry=marketNeed=marketWage=marketFee='';marketMinima={};marketDetail={};marketPage=0;marketFilter='all';render();return true}
 if(k==='findmarket'||k==='applyfilters'){
  const cap8=id=>$('#'+id).value===''?'':readEuros49($('#'+id))/1000;
  const min8=$('[data-market="minAge"]').value,max8=$('[data-market="maxAge"]').value;
  const wrong=[...document.querySelectorAll('#more-filters input')].find(x=>!x.validity.valid);
  if(wrong||min8&&max8&&Number(min8)>Number(max8)){
   $('#more-filters').hidden=false;$('[data-act="showfilters"]').setAttribute('aria-expanded','true');
   const target=wrong||$('[data-market="maxAge"]');
   await careerAction('filterpane:'+(target.closest('.stats8')?'stats':target.closest('.extra16')?'extra':'main'));
   $('#warn8').textContent=wrong?'Controleer dit getal. Vul een heel getal in binnen de toegestane grenzen.':'De minimumleeftijd is hoger dan de maximumleeftijd.';
   target.focus();return true;
  }
  marketCountry=$('#marketcountry').value;marketSort=$('#marketsort').value;marketMinima=readMinima($('#app'));marketDetail=readDetail($('#app'));marketText=$('#markettext').value.trim();
  marketNeed=marketSort==='fit'?$('#marketneed [aria-pressed=true]')?.dataset.act.split(':')[1]||'':'';
  marketFee=cap8('marketfee');marketWage=cap8('marketwage');marketPage=0;render();return true}
 if(k==='transfersection'){transferSection=v;render();return true}
 if(k==='marketStats'){
  modUiSaves.change(w.id,{skills:!modUiSaves.preferences(w.id).skills});render();
  $('.viewMarket')?.focus({preventScroll:true});return true
 }
 if(k==='marketpage'){marketPage=+v;render();window.scrollTo(0,0);return true}
 if(k==='invite'){
  const invitation=w.invitation;d.close();
  if(answerFriendly(w,v==='yes')){
   if(v==='yes'&&tab==='Kalender'&&page15==='Maand')selectedDay=invitation.day;
   await saveWorld(w);render();toast(v==='yes'?'Oefenduel tegen '+name(invitation.club)+' ingepland op '+dateLabel(w,invitation.day)+'.':'Uitnodiging afgewezen.');
  }else toast('Deze datum is niet meer beschikbaar');
  return true
 }
 if(k==='site37'){
  const team=tab==='Eigendom'?w.teams[w.owner21?.active]:!w.unemployed20&&me();
  await modUiGround.handle(w,team,action,button,async msg=>{
   d.close();await saveWorld(w);render();if(msg)toast(msg);
  });
  return true;
 }
 if(k==='support35'||k==='choose35'){
  const team=tab==='Eigendom'?w.teams[w.owner21?.active]:!w.unemployed20&&me();
  if(w.custom||!team||!['academy','medical'].includes(v)||team.absent9?.includes(v))return true;
  if(k==='support35')modal(modUiGround.label35(v),modUiGround.supportSheet(w,team,v));
  else if(modWorldFacilities.setSupport(w,team,v,Number(id))){
   d.close();await saveWorld(w);render();toast(modUiGround.label35(v)+' aangepast');
  }
  return true;
 }
 if(k==='agenda'){
  calendarMode=v;render();const focus=$('.tabs28 [data-act^="agenda:"][aria-pressed=true]');
  focus?.focus({preventScroll:true});focus?.scrollIntoView({block:'nearest'});return true
 }
 if(k==='ctab'){roundMode='Stand';round=null;compTab=v;render();return true}
 if(k==='advance')return careerAction('continue16');
 if(k==='continue16'){
 d.close();const paused=await run('advance',{until:end16(w)});selectedDay=w.day;tab='Overzicht';render();scrollTo(0,0);
 if(!paused&&!w.finished&&!ownPending(w)&&!dismissalToday())toast(modWorldCareer.calendarReplies(w).length||w.invitation?.until===w.day||w.friendlyRequests?.some(x=>x.until===w.day)?'Laatste reactiedag · bekijk je acties in de agenda.':!w.custom&&w.day===26?'Laatste dag voor directe clubtransfers en huur · '+dateLabel(w,26):w.news.find(n=>n.year===w.year&&n.day===w.day)?.msg||'Er staat een beslissing open.');
 return true}
 if(k==='jobs'){d.close();goDetail347('Trainer','Vacatures');return true}
 if(k==='cplay'||k==='csim'){
  const f=ownPending(w);
  if(f&&modUiTeamSheet.lateAbsence(w,f).length&&!modWorldDeals.ownerMatch21(w,f)){
   const old=await read('match/'+w.id);
   if(old?.fid!==f.id||old.year!==w.year)return careerAction('prep');
  }
 }
 if(k==='prep'||k==='readygroup'||k==='readyfive'){
  if(modWorldDeals.ownerMatch21(w,ownPending(w)))return true;
  const f=ownPending(w);if(!f)return true;
  const old=await read('match/'+w.id),resumed=old?.fid===f.id&&old.year===w.year;
  const side=f.h===w.club||f.h===w.coach?0:1;
  if(!resumed&&k!=='prep'&&[f.h,f.a].includes(w.club)){
   const t=me();
   if(k==='readygroup'){
    const show=()=>teamSheet(w,f,matchFor(w,f),side,false);
    return modUiTeamSheet.useGroup(w,t,+$('#readygroup').value,show,show,f);
   }else{
    const five=Array.from(d.querySelectorAll('[data-slot]'),el=>t.roster.find(p=>p.id===el.value&&modWorldEmergency.playable(w,t,p)));
    if(five.length!==5||five.includes(undefined)||new Set(five).size!==5){toast('Kies vijf inzetbare spelers');return true}
    const previous={order:t.roster,ids:f.start17?.ids,rest:t.rest14};
    if(f.start17?.club===t.id)f.start17.ids=five.map(p=>p.id);
    else t.roster=five.concat(t.roster.filter(p=>!five.includes(p)));
    t.rest14={year:w.year,fixture:f.id,players:Array.from(d.querySelectorAll('[data-rest14]:checked'),el=>el.dataset.rest14)};
    try{await saveWorld(w)}catch(e){
     t.roster=previous.order;t.rest14=previous.rest;
     if(previous.ids)f.start17.ids=previous.ids;
     toast('Opslaan mislukt. De vorige vijf blijven staan.');return true;
    }
   }
  }
  teamSheet(w,f,resumed?old.m:matchFor(w,f),side,resumed);return true;
 }
 if(k==='csim'){
  const id=ownPending(w)?.id;
  if(!id)return true;
  if(d.open)d.close();await run('fixture');fixtureReport(w.fixtures.find(f=>f.id===id),w.year);return true;
 }
 if(k==='opposition'||k==='compare37'){
  const pending=ownPending(w),chosen=k==='compare37'?$('#opp29').value:null;
  const upcoming=upcoming49();
  let f=pending||upcoming[0];
  if(k==='opposition'&&v)f=upcoming.find(g=>String(g.id)===v);
  if(chosen)f=upcoming.find(g=>[g.h,g.a].includes(chosen)&&[g.h,g.a].includes(w.club))||{h:w.club,a:chosen};
  if(!f){toast('Er is nog geen tegenstander bekend.');return true}
  const us=modWorldDeals.ownerMatch21(w,f)?w.owner21.active:[f.h,f.a].includes(w.coach)?w.coach:w.club;
  const saved=pending===f&&await read('match/'+w.id);
  if(saved?.fid===f.id&&saved?.year===w.year&&saved.m){opponentReport(saved.m);return true}
  const prep=pending===f&&!modWorldDeals.ownerMatch21(w,f)?btn('prep',modWorldCareer.shortage14(w,f)?'Bekijk spelerstekort':'Kies je vijf','primary'):'';
  modUiOpposition.showCareer346(w,f,f.h===us?f.a:f.h,prep+btn('archive23','Alle seizoenen'),reportLinks346());
  return true;
 }
 if(k==='cplay'||k==='ownplay22'){
   const f=ownPending(w);if(!f)return true;
   const old=await read('match/'+w.id);
   const s=old&&old.fid===f.id&&old.year===w.year?old:{m:matchFor(w,f),controls:modWorldDeals.ownerMatch21(w,f)?[]:[f.h===w.club||f.h===w.coach?0:1],worldId:w.id,fid:f.id,year:w.year};
   if(d.open)d.close();await resumeWorldMatch(s);return true;
 }
 if(k==='rulesworld'||k==='manage49'){
  const base=getW(),club=contextClub346();
  const ledger=club?.ledger?.preEntry11?null:club?.ledger;
  const figures=club?'<h3>'+esc(club.name)+'</h3><div class="metrics">'+metric('Kas',cash(club.cash))+metric('Spelreputatie',Math.round(club.prestige))+'</div>':'';
  const review=ledger?'<p>Vorig seizoen · inkomsten '+cash(ledger.income)+' · lonen '+cash(ledger.payroll)+' · prijzen '+cash(ledger.prizes)+'</p>':'';
  const notice=base.custom?'':'<section class="notice49"><h3>Meldingen</h3>'+
   label('Teller bij Inbox','<select id="inboxCount49">'+options([['all','Ongelezen dit seizoen'],['actions','Actie nodig']],
     modUiSaves.preferences(base.id).inboxActions===true?'actions':'all')+'</select>')+
   '<small>Actie nodig telt elke open beslissing één keer, ook na lezen. Alle berichten, waarschuwingen en deadlines blijven zichtbaar. De keuze geldt direct voor deze carrière op dit apparaat.</small></section>';
  modal('Spelbeheer',modUiSaves.panel(base)+notice+figures+review+
   '<details id="manual49" class="fold12"><summary>Spelregels en uitleg · versie '+modUiLanding.version+'</summary>'+
   modUiDeviceSettings.handbook()+'</details>'+
   '<details id="controls49" class="fold12"><summary>Geluid en bediening</summary>'+
   modUiDeviceSettings.panel()+'</details><h3>Deze carrière</h3>'+
   label('Speelduur van nieuwe wedstrijden','<select id="careerlength">'+options([['6','1 minuut'],['10','2 minuten'],['16','3 minuten'],['20','4 minuten · 2 × 2'],['25','5 minuten · 2 × 2½']],String(base.perHalf||20))+'</select>')+
   label('Wedstrijdverslagen','<select id="exact">'+options([['fast','Compact'],['league','Eigen competitie uitgebreid'],['exact','Alles uitgebreid']],base.exact?'exact':base.followLeague?'league':'fast')+'</select>')+
   '<details class="fold12"><summary>Wat verandert er per keuze?</summary><p>Je kunt bij elke keuze de cijfers en acties van alle gespeelde duels van dit seizoen bekijken. Alleen van je eigen wedstrijden krijg je ook een herhaling.</p>'+
   '<div class="plan14"><b>Compact</b><small>Markeer je eigen duels, knock-outs, tweeluiken en beslissende wedstrijden voor een uitgebreid verslag.</small>'+
   '<b>Eigen competitie uitgebreid</b><small>Markeer ook alle wedstrijden in je eigen divisie.</small>'+
   '<b>Alles uitgebreid</b><small>Markeer alle duels. Ook uitgebreide verslagen worden nu compact bewaard. De keuze verandert de uitslagen niet.</small></div></details>'+
   '<div class="actions">'+btn('setworld','Bewaren','primary')+'</div>');
  modUiDeviceSettings.bindHandbook();modUiSaves.attach(base);
  const inbox=$('#inboxCount49');
  if(inbox)inbox.onchange=()=>{
   modUiSaves.change(base.id,{inboxActions:inbox.value==='actions'});
   const badge=inboxBadge49(base);
   document.querySelectorAll('#app [data-mail-count]').forEach(n=>n.outerHTML=badge);
  };
  return true
 }
 if(k==='setworld'){
  const base=getW(),oldLength=base.perHalf;
  base.perHalf=+$('#careerlength').value;base.exact=$('#exact').value==='exact';base.followLeague=$('#exact').value==='league';
  d.close();
  // De teller is al bijgewerkt. Houd zoektermen, open lijsten en concepten
  // intact. Alleen de belasting in de planning hangt af van de speelduur.
  const plan=oldLength!==base.perHalf&&$('[data-topics="planning"]')?location49():null;
  await saveWorld(w);
  if(plan){render();resume49(plan);window.scrollTo(0,plan.scroll)}
  return true;
 }
 else if(k==='exportworld'||k==='backupNow'){await modUiSaves.exportCareer(getW());return true}
 else if(k==='backupLater'){modUiSaves.dismiss(getW());return true}
 else if(k==='nationals'){if(w.coach)nationalSquad(w,ownPending(w));return true}
 else if(k==='savenationals'){
  const ids=Array.from(d.querySelectorAll('[data-national-slot]'),el=>el.value);
  if(!chooseNationals(w,w.coach,ids)){toast('Kies verschillende beschikbare spelers');return true}
  d.close();toast('Interlandselectie opgeslagen');
 }
 else if(k==='landRecords49'){nationalRecords49(v);return true}
 else if(k==='intlDates49'){if(w.coach)practiceDialog49(+v);return true}
 else if(k==='bookIntl49'){
  const f=modWorldInternational.bookPractice49(w,+v,$('#intlOpponent49')?.value,$('#intlVenue49')?.value==='away');
  if(!f){toast('Deze oefeninterland is niet meer mogelijk.');return true}
  d.close();toast(name(f.h)+' – '+name(f.a)+' staat in de kalender.');
 }
 else if(k==='cancelIntl49'){
  if(!modWorldInternational.cancelPractice49(w,v)){toast('Deze afspraak staat al vast.');return true}
  d.close();toast('Oefeninterland afgezegd.');
 }
 else if(k==='nationaljob'){
  const active=w.coach?'Je bent bondscoach van '+name(w.coach)+'.':'Je bent nu geen bondscoach.';
  const office=w.unemployed20?'Je blijft zonder club.':'Je blijft trainer van '+name(w.club)+'.';
  const choices=nations.map(n=>['n'+n.c,n.n]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
  modal('Bondscoachfunctie',quiet(esc(active+' '+office))+
   label('Nationaal team','<select id="coach">'+options([['','Geen bondscoach'],...choices],w.coach||'')+'</select>')+
   quiet('Je keuze gaat direct in. Als je een land verlaat, neemt een andere trainer het over. De wedstrijden en al vertrokken selecties blijven staan.')+
   btn('setcoach','Bevestigen','primary')+btn('close','Annuleren','tiny'));
  return true;
 }
 else if(k==='setcoach'){
  const picked=$('#coach')?.value;
  if(picked!==''&&!nations.some(n=>'n'+n.c===picked))return true;
  w.coach=picked||null;internationalFocus=picked;hall32.sync(w);d.close();
 }
 else if(k==='friendly'||k==='addfriendly'||k.startsWith('spar'))return friendlyAction(k,v);
 else if(k==='tactics'){await sheetTactics(v==='prep');return true}
 else if(k==='loanProgress12'){
  const item=outgoingLoans(w).find(({p})=>p.id===v);
  if(item)modal(item.p.name,btn('contract27:'+item.p.id+':'+w.club,'Huurafspraken en contact','a21-film')+btn('story20:'+item.p.id,'Loopbaan','tiny')+modUiPlayerProfile.season12(w,item.p)+(item.t.outside42?(item.p.growth12?.outside42?'':quiet('De buitenlandse werkgever schat de inzet. Die telt niet als officiële minuten.')):btn('clubview:'+item.t.id,'Naar '+esc(item.t.name),'tiny')));
  return true;
 }
 else if(k==='training49'){
  const t=me();
  if(w.custom||w.unemployed20||isOwnerDesk42()||t.boss20?.id!=='me')return true;
  const block=w.training;
  const players=t.roster.map((p,i)=>({p,i})).filter(({p})=>!block||block.id===p.id);
  const title=block?'Lopend trainingsblok':'Extra training';
  const text=block?block.name+' · '+attributes[block.attr]+' · rapport op '+dateLabel(w,block.due):
   'Iedereen traint mee. Kies één speler voor vier weken extra begeleiding.';
  modal(title,quiet(esc(text))+empty15(players.map(({p,i})=>line15(esc(p.name),block?'Schema ›':'Bekijk ›',
   p.injuredUntil>w.day?'Geblesseerd':esc(p.profile)+' · '+p.age+' jaar','trainPage49:'+i)).join(''),'Geen spelers beschikbaar.'));
  return true;
 }
 else if(k==='trainPage49'){
  const t=me(),p=t.roster[+v];
  if(!p||w.custom||w.unemployed20||isOwnerDesk42()||t.boss20?.id!=='me')return true;
  modal('Training · '+p.name,btn('training49','‹ Spelers','tiny')+course49(t,p,v));
  bindCourse49(d);
  return true;
 }
 else if(k==='player'){
  const team=me(),p=team.roster[+v];
  if(!p)return true;
  const section=(title,body)=>'<section class="manage15"><h3>'+esc(title)+'</h3>'+body+'</section>';
  const places=team.roster.map((q,i)=>[String(i),(i<5?'Basis ':'Bank ')+(i+1)+' · '+q.name]);
  const lineup=label('Selectieplaats','<select id="pos">'+options(places,v)+'</select>')+
   btn('reorder:'+v,'Positie toewijzen','primary');
  const optionPermit=p.loan?optionReview49(team,p):null;
  const contract=modWorldMarket.agreement14(w,p)?quiet('Een nieuw contract, verkoop of verhuur is niet meer mogelijk.'):p.loan?'<p>Gehuurd van '+esc(name(p.loan.owner))+
   (p.loan.option!=null?(p.loan.must28?' · verplichte koop ':p.loan.purchase42?' · voorwaardelijke koop ':' · optie ')+cash(p.loan.option)+' vanaf '+dateLabel(w,modWorldLoans.optionDay14(w)):' · zonder koopoptie')+'</p>'+
   (p.loan.end42?modUiTransferTerms.shortLoan42(w,p):'')+(optionPermit?.action||''):
   (modWorldPlayerDialogue.canDiscuss49(w,p)?btn('renew:'+v,'Contract verlengen'):'')+
   (p.terms20?.extend&&p.contract<modWorldDeals.renewalLimit49&&!w.finished&&!w.unemployed20?btn('extend20:'+p.id,'Cluboptie lichten (+1 jaar)'):'')+
   findTenants49(team,p)+
   btn('listplayer:'+p.id,modWorldListings.listing49(w,me(),p)?'Verkoopaanbod wijzigen':'Op transferlijst')+
   (!w.custom&&!w.finished&&modWorldDeals.canRelease11(w,team,p)?btn('proposeExit:'+p.id,'Ontbinding bespreken'):'');
  modal(p.name,(p.loan?btn('contract27:'+p.id+':'+w.club,'Huurafspraken en contact','a21-film'):'')+playerDetails(p,w,null,{page:id||page15,
   contract:section('Contract en transfer',modUiTransferTerms.optionPlan42(w,team,p)+'<div class="actions">'+contract+'</div>'),
   lineup:isOwnerDesk42()?'':section('Plaats in het team',lineup),training:w.custom||isOwnerDesk42()?'':section('Extra training',course49(team,p,v))}));
  if(button?.dataset?.person345===p.id)d.querySelector('.sheetbody > .return345')?.setAttribute('data-roster345','');
  modUiPlayerProfile.bindProfile12();bindCourse49(d);playerComparator(p,team.roster,w);return true;
 }
 else if(k==='train'){
  const p=me().roster[+v],request=requestCourse49(d,p);
  if(!p||!request)return true;
  if(id==='dose'){
   if(!modWorldTraining.changeTraining49(w,p,request)){toast('Het schema is niet veranderd.');return true}
   toast('Resterende sessies aangepast.');
  }else{
   if(!request.includes('+')){toast('Zonder extra sessies is geen boeking nodig.');return true}
   if(!modUiAccounts.confirm42(w,me(),null,{fee:trainingFee(p)}))return true;
   if(!scheduleTraining(w,p.id,$('#trainattr')?.value,request)){toast('Geen toestemming voor dit trainingsblok. Controleer het budget en de financiële beperkingen.');return true}
  }
  if(plan?.refreshPlan347){
   await saveWorld(w);plan.refreshPlan347();return true;
  }
  if(!backAfter)d.close()}
 else if(k==='reorder'){
  const i=+$('#pos').value,j=+v,r=me().roster;
  if(plan?.refreshPlan347&&i===j){plan.click();return true}
  if(plan?.dirtyPlan347?.()&&!confirm('Deze selectieplaats verandert de basisopstelling. Je wijzigingen in de opstellingseditor gaan verloren. Toch toewijzen?'))return true;
  [r[j],r[i]]=[r[i],r[j]];if(!backAfter)d.close()
 }
 else if(k==='proposeExit'){proposeExit(v);return true}
 else if(k==='checkExit'||k==='approveExit'){
  const seen=signedExits.get(button);
  if(!seen||seen.t!==me()||!d.open||!d.contains(button)||!seen.t.roster.includes(seen.p)){
   toast('Open het actuele contract opnieuw.');return true
  }
  const {t,p,offer}=seen;
  if(k==='checkExit'){
   if(!offer.ok||readEuros49($('#exitPayment'))!==Math.round(offer.fee*1000)){proposeExit(p.id);return true}
   modal('Ontbinding controleren',exitReview(t,p,offer));
   signedExits.set($('#sheet [data-act="approveExit"]'),seen);
   return true
  }
  submitting29=true;
  try{
   if(await read('match/'+w.id)){toast('Rond je lopende wedstrijd eerst af.');return true}
   if(!d.open||!d.contains(button)||t!==me()||!modWorldMarket.separation.accept(w,offer)){
    toast('De situatie is gewijzigd. Bespreek de voorwaarden opnieuw.');return true
   }
   d.close();await saveWorld(w);render();toast(p.name+' is nu transfervrij.');return true
  }finally{submitting29=false}
 }
 else if(k==='renew'){
  const p=me().roster[+v];
  if(!modWorldPlayerDialogue.canDiscuss49(w,p)){
   toast(p&&modWorldMarket.agreement14(w,p)?'De speler heeft al een overstap afgesproken.':'Je kunt dit contract nu niet wijzigen.');return true
  }
  renewalBack346(d,button,p);
  modal('Contract van '+p.name,'<div class="renew15">'+modUiTransferTerms.offerStart(w,p,w.club,authority49())+renewalListing49(p)+
  modUiTransferTerms.termChoice49(w,p)+modUiTransferTerms.terms17(w,p,w.club)+'<div id="renewquote"></div><p id="reply17" role="status"></p>'+btn('signrenew:'+p.id,'Contract aanbieden','primary wide')+'</div>');
  if(button?.closest?.('.player12'))d.querySelector('.sheetbody > .return345')?.setAttribute('data-roster345','');
  const years=$('#renewlength');
  const update=modUiTransferTerms.listen17(d,w,p,w.club,years,(q,pay,reason)=>{
   const delta=pay-wage(p);
   $('#renewquote').innerHTML=line15('Verschil per week',(delta>0?'+ ':'')+cash(delta))+line15('Verschil per loonjaar',(delta>0?'+ ':'')+cash(delta*52))+(modWorldDeals.due20(w,me())>0?line15('Vaste transfertermijnen',cash(modWorldDeals.due20(w,me()))):'');
   const consent=modWorldDeals.renewPermit11(w,me(),p,q.fee,pay,q);
   $('#reply17').textContent=!consent.ok?consent.reason:pay<=0||pay>100000?'Vul een geldig weekloon in.':delta>0&&52*delta>me().cash?'Let op, dit kost '+cash(52*delta)+' extra per volledig seizoen.':'';
   d.querySelector('[data-act^="signrenew:"]').disabled=!!reason||!consent.ok||pay<=0||pay>100000;
  });
  for(const el of d.querySelectorAll('[data-term]'))el.onclick=()=>{years.value=el.dataset.term;update($('#ask17')?.getAttribute('aria-pressed')==='true'&&!modWorldPlayerDialogue.find(w,me(),p,w.club))};
  return true;
 }
 else if(k==='signrenew'){
  const y=+$('#renewlength').value,role=+$('#role17').value,pay=readEuros49($('#weekly17'))/1000;
  const current=renewalTerms(w,v,y,role,pay,modUiTransferTerms.flags20());
  if(current?.affordable&&!modUiAccounts.confirm42(w,me(),me().roster.find(x=>x.id===v),{...current,weekly:pay,renew:true}))return true;
  if(!renew(w,v,y,role,pay,modUiTransferTerms.flags20())){
   const q=renewalTerms(w,v,y,role,pay,modUiTransferTerms.flags20());
   $('#reply17').textContent=q?.reason||(!q?.affordable?'Controleer je budget.':'Hij wijst je loonbod af en vraagt '+cash(q.weekly)+' per week.');return true;
  }
  const withdrawn=$('#withdrawOnRenew49')?.checked&&modWorldListings.withdraw49(w,v);
  const notice='Contract verlengd t/m '+contract16(w,y)+(withdrawn?' · Verkoopaanbod ingetrokken':'');
  if(plan?.refreshPlan347){
   await saveWorld(w);plan.refreshPlan347();toast(notice);return true;
  }
  if(!backAfter)d.close();
  toast(notice);
 }
 else if(k==='listplayer'){
  if(modWorldMarket.agreement14(w,me().roster.find(x=>x.id===v))){toast('De overstap ligt al vast.');return true}
  const p=me().roster.find(x=>x.id===v);if(!p||p.loan)return true;
  const listing=saleListings(w).find(x=>x.player.id===v)?.listing;
  if(!modWorldDeals.canRelease11(w,me(),p)){
   modal(p.name+' aanbieden','<p>'+saleTerms14(w.club,p.id)+'</p>'+(listing?btn('unlist:'+v,'Van lijst halen'):btn('close','Sluiten')));return true
  }
  introduce49(p,listing);return true;
 }
 else if(k==='confirmlist'){
  const direct=$('#saleScope49')?.value==='direct',target=direct?$('#saleClub49')?.value:'';
  if(invite?!modWorldListings.invite49(w,v):direct&&!target||!putOnMarket(w,v,readEuros49($('#listask'))/1000,target)){
   toast('Controleer de speler, de vraagprijs en de gekozen club.');return true
  }
  d.close();toast(direct?'Besloten aanbod bewaard':'Speler op de transferlijst');
 }
 else if(k==='unlist'){
  if(!modWorldListings.withdraw49(w,v)){toast('Dit aanbod is niet meer beschikbaar.');return true}
  d.close();toast('Aanbod ingetrokken');
 }
 else if(k==='scout'){
  const query=await applySearch49();
  if(!query)return true;
  if(query.changed){page20=0;render()}
  return assignment29()
 }
 else if(k==='sendscout')return sendScout29()
 else if(k==='bid'||k==='trial'){
  const p=(v==='free'?w.free:w.teams[v]?.roster)?.find(p=>p.id===id);
  if(!p||w.unemployed20||v===w.club)return true;
  if(k==='trial')trial(w,p,v,$('#comparewith')?.value,linkBack26());
  else playerBid49(v,p);
  return true;
 }
 else if(k==='counterincoming'){
  const o=w.incoming;
  if(!o)return true;
  const p=me().roster.find(a=>a.id===o.id);
  if(!p)return true;
  const prior=modWorldPrices.publicAsk42(w,me(),p,w.teams[o.buyer]);
  const release=modWorldPrices.clause28(p),split=!!o.deal17?.options20?.split;
  const price=Math.min(release,prior>o.price?prior:o.price+1);
  modal('Tegenprijs voor '+o.name,authority49()+futureOffer14(w.club,true)+
   line15('Bod van '+esc(name(o.buyer)),cash(o.price),o.sellOn?o.sellOn+'% van de doorverkoopwinst':'Zonder doorverkooppercentage')+
   label('Jouw prijs (€)','<input id="askprice" data-euros="1000" inputmode="numeric" data-min="'+(o.price+1)*1000+'" type="text" required value="'+price*1000+'">')+
   '<p id="counterPay49" aria-live="polite"></p>'+
   quiet((Number.isFinite(release)?'Afkoopsom '+cash(release)+(split?' ineens. ':'. '):'')+'De koper kan zich terugtrekken.')+
   btn('askincoming','Tegenprijs versturen','primary'));
  const input=$('#askprice'),send=d.querySelector('[data-act="askincoming"]');
  const preview=()=>{
   const value=readEuros49(input)/1000,full=split&&value===release;
   const valid=Number.isSafeInteger(value)&&value>o.price&&value<=release;
   $('#counterPay49').textContent=valid?incomingAmount14(value,full):'Kies een hoger bedrag in hele duizenden euro’s'+(Number.isFinite(release)?', tot en met '+cash(release):'')+'.';
   send.dataset.full=full?String(value):'0';
   send.textContent=full?'Hele afkoopsom ineens vragen':'Tegenprijs versturen';
  };
  input.oninput=preview;preview();
  return true;
 }
 else if(k==='askincoming'){
  const price=readEuros49($('#askprice'))/1000;
  if(!counterInterest(w,price,Number(button?.dataset.full||0))){toast('Kies een hoger bedrag vóór de deadline');return true}
  d.close();toast(w.news[0]?.msg||'Tegenvoorstel verwerkt')
 }
 else if(k==='acceptincoming'){reviewSale49();return true}
 else if(k==='approveSale49'){
  const approved=sales49.get(button),received=w.incoming;
  if(!approved||!d.open||!d.contains(button)||approved.offer!==received||approved.owner!==me()||
     !acceptInterest(w,approved.percent,approved.quote)){
   toast('Het gecontroleerde bod is niet meer geldig. Open de bieding opnieuw.');return true;
  }
  sales49.delete(button);d.close();
  toast(received.name+' · '+(modWorldMarket.deferred14(w,w.club)?'Vertrek vastgelegd':'Verkocht aan '+name(received.buyer)));
 }
 else if(k==='declineincoming'){
  const low=v==='low';
  if(!modWorldIncoming.decline42(w,low)){toast(low?'Deze reactie is niet meer mogelijk.':'Dit bod staat niet meer open.');return true}
  note(w,(low?'Bod als onredelijk afgewezen · ':'Bod afgewezen · ')+w.incoming.name);w.incoming=null;modWorldIncoming.reviewInterest(w)
 }
 else if(k==='watch'){
  if(!modWorldMarket.marketDesk49(w)||!modWorldDeals.controls42(w,me()))return true;
  const z=talent29.sourceOf(w,id),list=w.watchlist||[],active=list.some(x=>x.id===id);
  if(!active&&(!z.p||z.t===me())){toast('Je kunt deze speler niet meer volgen.');return true}
  w.watchlist=active?list.filter(x=>x.id!==id):[...list,{...talent29.longWatch(w,me(),z.p,z.t),aug16:!!w.aug16}];
  const wish=d.open&&button?.closest('.wish344');
  if(wish){
   try{await saveWorld(w)}catch(e){w.watchlist=list;throw e}
   wish.setAttribute('aria-pressed',String(!active));
   wish.querySelector('span').textContent=active?'Verlanglijst':'Ontvolgen';
   if(!refreshReportStars346(v,id))render();
   toast(active?'Van je verlanglijst gehaald.':'Bewaard in Transfers · Verlanglijst.');
   return true;
  }
  d.close();
 }
 else if(k==='loanout'){
  const p=me().roster.find(x=>x.id===v);if(!p||modWorldMarket.agreement14(w,p))return true;
  const listing=rentListing49(me(),p);
  if(w.finished||!windowOpen(w)||!modWorldLoans.canLend29(w,me(),p)){
   modal('Verhuur · '+p.name,authority49()+listing+quiet(w.finished||!windowOpen(w)?nextWindow14():'Nu niet beschikbaar voor verhuur.')+btn('close','Sluiten'));
   bindRentListing49(me(),p);return true;
  }
  modal('Verhuur · '+p.name,authority49()+marketClock14()+listing+loanControls+modUiTransferTerms.loanChoice42(w,p,true)+
   label('Geïnteresseerde clubs','<select id="loanclub"></select>')+modUiTransferTerms.inputs27(w)+btn('confirmloanout:'+v,'Verhuur bevestigen','primary')+foreignLoanButton44(me(),p));
  bindRentListing49(me(),p);
  const update=()=>{
   const clubs=loanDestinations(w,v,+$('#loanshare').value,$('#saleoption').value!=='no');
   const select=$('#loanclub'),previous=select.value||id;
   select.innerHTML=options(clubs.map(x=>[x.t.id,x.t.name+' · verwachte plaats '+x.place]),previous);
   // Never silently switch to a different club when a named partner
   // cannot make the offer. Choosing a different destination is explicit.
   if(id&&previous&&!clubs.some(x=>x.t.id===previous)){
    select.prepend(new Option(name(previous)+' · geen interesse op deze voorwaarden','',true,true));
   }
   const deal=clubs.find(x=>x.t.id===select.value);modUiTransferTerms.bind27(w,me(),deal?.t,p,deal?.share,$('#saleoption').value!=='no',1,d.querySelector('[data-act^="confirmloanout"]'),false,deal);
   if(!deal){
    $('#loanpreview').textContent=clubs.length?'Kies een andere huurclub of wijzig de voorwaarden.':'Geen passende huurclub beschikbaar.';
    d.querySelector('[data-act^="confirmloanout:"]').disabled=true;
   }
  };
  $('#loanshare').onchange=$('#saleoption').onchange=$('#loanclub').onchange=update;update();
  d.querySelector('label').firstChild.textContent='Aandeel weekloon voor de huurclub';return true;
 }
 else if(k==='confirmloanout'){
  const dest=$('#loanclub').value,p=me().roster.find(x=>x.id===v);
  if(!p||!lend(w,v,dest,+$('#loanshare').value,$('#saleoption').value!=='no',modUiTransferTerms.read27())){toast('De huurvoorwaarden zijn gewijzigd');return true}
  note(w,p.name+' verhuurd aan '+name(dest)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):' tot einde seizoen'));d.close();
 }
 else if(k==='borrow'){if(!confirmLoan42(w,v,id))return true;if(!borrow(w,v,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27())){
   const terms=loanTerms(w,v,id,+$('#loanshare').value,$('#buyoption').value!=='no');
   toast(terms?modWorldLoans.loanPermit11(w,me(),w.teams[v].roster.find(x=>x.id===id),terms).reason||'Geen akkoord over de huur.':'De huurvoorwaarden zijn gewijzigd.');return true
  }
  const pending=modWorldLoans.waiting49(w).find(r=>r.id===id);
  if(pending)toast('Voorstel verstuurd · verwacht antwoord op '+dateLabel(w,pending.review49));
  else{
   const hired=me().roster.find(x=>x.id===id);
   note(w,'Gehuurd · '+hired.name+' van '+name(v)+(hired.loan.end42?' · terug op '+dateLabel(w,hired.loan.end42):''));
  }
  d.close()}
 else if(k==='makebid'){
  if(!confirmOffer42(w,modWorldMarket.registeredPlayer(w,v,id),v,readEuros49($('#amount'))/1000,+$('#deallength').value,+$('#role17').value,readEuros49($('#weekly17'))/1000,modUiTransferTerms.flags20()))return true;
  if(!offer(w,v,id,readEuros49($('#amount'))/1000,+$('#deallength').value,v==='free'?0:Number(d.querySelector('#resale')?.value||0),+$('#role17').value,readEuros49($('#weekly17'))/1000,{...modUiTransferTerms.flags20(),...modUiTransferTerms.request14(d)})){
   toast(!modWorldMarket.canBuy14(w,v)?nextWindow14():'Controleer het budget, de selectieruimte en lopende biedingen.');return true
  }
  const o=w.offers.find(o=>o.id===id);
  const today=o.due===w.day;
  if(today)modWorldMarket.clock346.send(w,o);
  await saveOffer347(d,button);
  if(today){
   goDetail347('Transfers','Verstuurd');
   toast(o.name+' · bod verstuurd om '+clockText346());
  }else{
   render();
   toast('Bod verstuurd · geldig t/m '+dateLabel(w,o.expires));
  }
  return true;
 }
 // A live counter from the agent may be answered with an entirely new
 // personal package. Interclub terms and the original deadline stand.
 else if(k==='package34'||k==='sendpackage34'){
  const o=w.offers.find(x=>x.id===v&&x.state==='counter'&&x.personal17&&w.day<=x.expires);
  const p=o&&modWorldMarket.registeredPlayer(w,o.owner,v);
  if(!p||w.unemployed20||p.loan||w.finished||modWorldMarket.agreement14(w,p)){
   toast('Het tegenvoorstel is niet meer beschikbaar.');return true;
  }
  if(k==='sendpackage34'){
   const deal={flags:modUiTransferTerms.flags20(),years:+$('#deallength').value,role:+$('#role17').value};
   if(!confirmOffer42(w,p,o.owner,o.ask,deal.years,deal.role,readEuros49($('#weekly17'))/1000,deal.flags))return true;
   if(!modWorldMarket.improve29(w,v,readEuros49($('#weekly17')),deal)){
    toast('Controleer de gemaakte afspraken, je budget en de termijn.');return true;
   }
   await saveOffer347(d,button);render();feedback29(o);return true;
  }
  modal('Tegenvoorstel · '+p.name,authority49()+
   quiet('Zijn zaakwaarnemer vraagt '+cash(o.personal17)+'/wk. De clubs houden de transfersom op '+cash(o.ask)+'. Reageer uiterlijk op '+dateLabel(w,o.expires)+'.')+
   contractControls+modUiTransferTerms.terms17(w,p,o.owner)+'<div id="costpreview"></div>'+btn('sendpackage34:'+p.id,'Wijziging bevestigen','primary wide'));
  // A saved conversation replaces the offer card behind the dialog.
  // Keep the new "Gesprek hervatten" button reachable after closing it.
  if(button)d.addEventListener('close',()=>{
   if(d.open||button.isConnected||!w?.offers?.includes(o))return;
   if(document.activeElement!==document.body&&!d.contains(document.activeElement))return;
   const current=Array.from(document.querySelectorAll('.offerReply49 button')).find(el=>el.dataset.act===action);
   current?.focus({preventScroll:true});
   current?.scrollIntoView({block:'nearest'});
  },{once:true});
  const term=$('#deallength');
  for(const field of d.querySelectorAll('[data-clause20]')){
   const key=field.dataset.clause20;
   if(['split','extra','dependent'].includes(key)){
    field.checked=!!o.flags?.[key];field.closest('label').classList.add('locked34');
    if(key==='extra'){
     const price=d.querySelector('#sellerBonus42');
     price.readOnly=true;
     if(Number.isSafeInteger(o.flags?.extra))price.value=o.flags.extra*1000;
    }
   }
  }
  const update=modUiTransferTerms.listen17(d,w,p,o.owner,term,(q,weekly,reason)=>{
   const check=modWorldMarket.permitBid11(w,me(),o.ask,q.fee,weekly,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0);
   modUiTransferTerms.showPlan49($('#contractPlan42'),modUiTransferTerms.counterPlan42(w,me(),o,{...q,weekly}));
   $('#costpreview').textContent=check.ok?'Transfersom en tekengeld · '+cash(o.ask+q.fee)+' · volledig loonjaar '+cash(weekly*52)+'. De speler weegt eventuele andere biedingen opnieuw af.':check.reason;
   d.querySelector('[data-act^="sendpackage34:"]').disabled=!!reason||!check.ok;
  });
  if(!modWorldPlayerDialogue.find(w,me(),p,o.owner)){
   const old=modWorldDeals.negotiate20(w,me(),p,modWorldDeals.proposal(w,me(),p,w.teams[o.owner],o.years,o.role17),{...o.flags,sign28:o.signing});
   modUiPlayerDialogue.fill(d,modWorldPlayerDialogue.snapshot(old,o.personal17),term);
   update(false);
  }
  return true;
 }
 else if(k==='payreply29'){
  const o=w.offers.find(x=>x.id===v&&x.state==='counter'&&x.personal17);
  if(!o)return true;
  modal('Tegenvoorstel aan '+o.name,authority49()+'<p>Jouw aanbod '+cash(o.week17)+' per week. Zijn zaakwaarnemer vraagt '+cash(o.personal17)+'. De andere voorwaarden blijven gelijk.</p>'+
    label('Nieuw weekloon (€)','<input id="pay29" type="text" required data-euros="1" inputmode="numeric" aria-describedby="cost29" data-min="'+(Math.round(o.week17*1000)+1)+'" value="'+Math.round(o.personal17*1000)+'">')+
    '<div id="contractPlan42"></div><p role="status" id="cost29"></p>'+btn('sendpay29:'+v,'Voorstel laten beoordelen','primary'));
  const input=$('#pay29');input.oninput=()=>{
   const pay=readEuros49(input),ok=Number.isSafeInteger(pay)&&pay>Math.round(o.week17*1000)&&pay<=100000000;
   const check=ok&&modWorldMarket.permitBid11(w,me(),o.ask,o.signing,pay/1000,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0);
   modUiTransferTerms.showPlan49($('#contractPlan42'),ok?modUiTransferTerms.counterPlan42(w,me(),o,{weekly:pay/1000}):'');
   $('#cost29').textContent=!ok?'Vul een weekloon in hele euro’s in, hoger dan '+cash(o.week17)+' en maximaal '+cash(100000)+'.':!check.ok?check.reason:
     cash(52*pay/1000)+' per volledig seizoen. De speler kan dit laatste voorstel afwijzen.';
   d.querySelector('[data-act^="sendpay29:"]').disabled=!check?.ok;
  };input.oninput();return true
 }
 else if(k==='sendpay29'){
  const o=w.offers.find(x=>x.id===v);
  if(o&&!confirmReply42(w,o,o.ask,readEuros49($('#pay29'))/1000))return true;
  if(!o||!modWorldMarket.improve29(w,v,readEuros49($('#pay29')))){toast('Controleer je loonruimte en de reactietermijn.');return true}
  d.close();toast(o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':me().roster.some(x=>x.id===v)?'Contract getekend':'Voorstel beoordeeld'))
 }
 else if(k==='revise'){const o=w.offers.find(x=>x.id===v);if(!o||o.state!=='counter')return true;modal('Laatste tegenvoorstel',authority49()+futureOffer14(o.owner)+'<p>Jouw bod '+cash(o.bid)+' · vraagprijs '+cash(o.ask)+'</p>'+label('Nieuw bod (€)','<input type="text" required id="revised" data-euros="1000" inputmode="numeric" value="'+Math.round((o.ask+o.bid)/2)*1000+'">')+'<div id="contractPlan42"></div>'+btn('finalbid:'+o.id,'Laatste bod versturen','primary'));
  const input=$('#revised');
  input.oninput=()=>{modUiTransferTerms.showPlan49($('#contractPlan42'),modUiTransferTerms.counterPlan42(w,me(),o,{price:readEuros49(input)/1000}))};
  input.oninput();return true}
 else if(k==='finalbid'){
  const counter=w.offers.find(x=>x.id===v),price=readEuros49($('#revised'))/1000;
  if(counter&&!confirmReply42(w,counter,price))return true;
  if(!revisedBid(w,v,price)){toast('Bied in hele duizenden tussen je bod en de vraagprijs. Controleer ook budget en deadline.');return true}
  const offer29=w.offers.find(o=>o.id===v);
  modWorldMarket.clock346.send(w,offer29);
  await saveOffer347(d,button);
  if(offer29.at346){
   goDetail347('Transfers','Verstuurd');
   toast('Tegenvoorstel verstuurd om '+clockText346());
  }else{render();feedback29(offer29)}
  return true;
 }
 else if(k==='accept'){const o=w.offers.find(x=>x.id===v);if(o&&!confirmReply42(w,o))return true;if(!o||!acceptCounter(w,o.id,Number(id||0))){toast(o?.reason17||'Controleer de deadline, selectieruimte en clubkas');if(o?.state!=='done')return true}else feedback29(o)}
 else if(k==='cancel'){
  const index=w.offers.findIndex(x=>x.id===v);
  if(index<0)return true;
  const offer=w.offers[index];
  modWorldMarket.logBid(w,offer,'Ingetrokken');w.offers.splice(index,1);
  toast(offer.name?'Bod op '+offer.name+' ingetrokken.':'Bod ingetrokken.');
 }
 else return false;
 const changed29=['accept','cancel','approveSale49','declineincoming','askincoming'].includes(k);
 if(changed29)submitting29=true;
 try{
  await saveWorld(w);render();
  if(backAfter?.isConnected&&d.open)backAfter.click();
  return true;
 }finally{if(changed29)submitting29=false}
}

