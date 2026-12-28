let submitting29=false;
function confirmOffer42(desk,p,owner,price,years,role,weekly,flags){
 if(!p)return false;
 const team=desk.teams[desk.club];
 const q=modWorldDeals.negotiate20(desk,team,p,modWorldDeals.proposal(desk,team,p,desk.teams[owner],years,role),flags,price);
 if(!q)return false;
 const instalment=flags?.split?Math.floor(price/2):0;
 return modUiAccounts.confirm42(desk,team,p,{...q,weekly,instalment,fee:q.fee+price-instalment,dependent:!!flags?.dependent,start:modWorldMarket.deferred14(desk,owner)?164:desk.day});
}
function confirmReply42(desk,o,price=o.ask,weekly=o.personal17??o.week17){
 const p=(desk.teams[o.owner]?.roster||desk.free).find(p=>p.id===o.id);
 return confirmOffer42(desk,p,o.owner,price,o.years,o.role17,weekly,{...o.flags,sign28:o.signing});
}
async function careerAction(action,confirmed21=false,button=null){
 if(action==='players23'){modUiShared.modal('Vergelijk spelers',modUiShared.btn('archive23','‹ Terug naar ploegen','a21-film')+modUiStatistics.players23(w));return true}
 if(action==='archive23'){modUiShared.modal('Wedstrijdanalyse',(!w.custom?modUiShared.btn('players23','Vergelijk spelers','a21-film'):'')+modUiStatistics.archive23(w));return true}
 if(!w||busy||submitting29)return false;
 const [k,v,id]=action.split(':'),d=$('#sheet');
 if(['guideSkip','guideNext','guideAgain'].includes(k)){
  guideStep=k==='guideAgain'?0:k==='guideNext'&&guideStep!=null&&guideStep<4?guideStep+1:null;
  if(k==='guideAgain')go15('Overzicht');else render();
  if($('.careerGuide'))$('.careerGuide').scrollIntoView({block:'nearest'});
  return true;
 }
 if(k==='delegate42'){
  const t=w.teams[w.owner21?.active];
  if(talent29.delegate42(w,t,v==='allow')){
   await saveWorld(w);render();toast(v==='allow'?'Alleen eigen jeugdcontracten gedelegeerd':'Je beslist weer zelf over elk jeugdcontract');
  }
  return true;
 }
 if(k==='office42'){
  d.close();switchDesk42(true);
  if(!w.owner21?.active)return true;
  if(v==='Jeugd'){go15('Scout','Jeugd');return academyAction29('inspect',id)}
  if(v==='Transfers'&&id==='Internationaal'){marketFilter='international';marketPage=0;go15('Transfers','Markt');return true}
  if(v==='Competities'){nation=me().country;div=me().division}
  go15(v,id);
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
   try{await saveWorld(w);render()}finally{box.inert=false}
  }
  return true;
 }
 if(k==='ct34'){
  if(['sign','leave'].includes(v)&&(await read('match/'+w.id))){toast('Rond je lopende wedstrijd eerst af.');return true}
  return modUiCoachTalk.act(w,v,id,saveWorld,go15,(world,view)=>openCareer(world,view,world===w&&guideStep===0&&world.day===0))
 }
 if(k.startsWith('cf34-')&&button){modUiCoachFinance.act(w,button);await saveWorld(w);render();return true}
 if(['contract27','plan27','request27','explain27','commit27','honest27','end27','finish27','mutual27','agree27','accept44','decline44'].includes(k))return contact27(k,v,id);
 if(k==='squad14')return squad14.action(w,render,action);
 if(k==='academy14')return academyAction29(v,id);
 if(k==='watchYouth29'||k==='unwatch29')return followYouth29(v,k==='unwatch29');
 if(k==='compare29'){
  compare29=compare29.filter(x=>comparisonSource29(x).p);
  const old=compare29.includes(v);
  if(old)compare29=compare29.filter(x=>x!==v);
  else if(compare29.length>=2){d.close();go15('Scout','Vergelijken');toast('Wis eerst één van de twee spelers.');return true}
  else if(comparisonSource29(v).p)compare29.push(v);
  d.close();
  if(compare29.length===2)go15('Scout','Vergelijken');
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
  const input=$('#biz9loan'),n=Number(input?.value),t=w.teams[w.owner21?.active];
  if(v!=='confirm'){
   const q=t&&modWorldFinance.loanQuote44(w,t,n);
   const review=modUiAccounts.previewLoan10(w,t,n,q);
   if(!review){toast('Kies een heel bedrag binnen de kredietruimte.');return true}
   modal('Lening controleren',review+'<div class="actions">'+(q.serviceable?btn('fund9:confirm:'+n,'Lening afsluiten','primary'):'')+btn('close','Terug')+'</div>');
   return true
  }
  if(!d.open||+id!==n)return true;
  d.close()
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
 if(k==='desk22')return ownerMarketAction22(v,id);
 if(k==='own21')return ownerAction21(v,id);
 if(k==='list20'||k==='filter20'||k==='year20'||k==='query20'||k==='find20'||k==='wipe20'){
  page20=0;if(k==='list20')page20=+v;if(k==='filter20')filter20=v;if(k==='year20')pick20=+v;
  if(k==='query20')query20=$('#query20').value.trim();
  if(k==='find20'){
   const fields=[...document.querySelectorAll('[data-find20]')];
   if(fields.some(e=>!e.checkValidity())){toast('Vul alleen hele, positieve getallen in.');return true}
   scout20=Object.fromEntries(fields.map(e=>[e.dataset.find20,e.value]));
  }
  if(k==='wipe20')scout20={};
  render();if(k==='list20')scrollTo(0,0);return true
 }
 if(k==='career21')return await careerClick21(v,id);
 if(k==='boss20'||k==='bio32'||k==='hall32'||k==='case32'){
  const back=linkBack26();
  const body=k==='case32'?cabinet32.prizeList(v,false):k==='hall32'?cabinet32.centre({k:decodeURIComponent(v||''),c:decodeURIComponent(id||''),view:action.split(':')[3]||'Doelpunten'}):k==='bio32'?cabinet32.profile(decodeURIComponent(v),id||'Profiel'):coach20(w.teams[v]);
  modal(k==='hall32'?'Erelijst':k==='case32'?'Prijzen · '+(w.hall32.names[v]||'Speler'):'Trainersprofiel',(back?'<button class="back26 tiny">‹ Terug</button>':'')+body);
  if(back)$('#sheet .back26').onclick=back;
  return true
 }
 if(k==='old20'){archiveYear=+v;go15('Historie','Seizoenen');return true}
 if(k==='story20'){recordView20(v);return true}
 if(k==='records26'){records26(v||'');return true}
 if(k==='focus21'&&!w.unemployed20&&Object.hasOwn(attributes,v)){
  d.close();scout20={...scout20,attr:v,min:String(limit21(v))};go15('Scout','Zoeken');return true
 }
 if(k==='ownerPre42'){
  if(!w.owner21?.active)return true;
  switchDesk42(true);go15('Transfers','Markt');
  return preForm42(v,id);
 }
 if(k==='pre42')return preForm42(v,id);
 if(k==='dropPre42'){
  if(!modWorldMarket.preDrop42(w,me(),v)){toast('Dit voorstel is niet meer open.');return true}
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
 if(k==='cancelStudy42'){
  if(talent29.cancel42(w,+v)){await saveWorld(w);render();toast('Opdracht gestopt. Reiskosten blijven betaald.')}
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
  d.close();await saveWorld(w);render();return true
 }
 if(w.finished&&(k==='season'||k==='quit20'&&!w.jobOffer?.signed&&!w.private21?.next)){
  if(!checkClosing44(k,v,id))return true;
  if(k==='quit20')w.quit20=true;
  await run('season');await openCareer(w);return true;
 }
 if(w.unemployed20&&['player','bid','renew','prep','makebid','listplayer','friendly','tactics','scout','buy','borrow','lend','train','office'].includes(k)&&
    !((k==='prep'||k==='tactics'&&v==='prep')&&ownPending(w)?.type==='intl')){toast('Je hebt nog geen club.');return true}
 if(k==='go15'||k==='tab'){d.close();if(k==='tab'&&v==='Transfers'){go15('Transfers','Markt');return true}if(v==='Competities'&&!id){nation=me().country;div=Math.min(3,me().division)}go15(v,id,false,k==='tab');
  if(action==='go15:Geld:Overzicht:business'){
   const open=$('[data-topics="business"] button[aria-pressed=false]');
   if(open)open.click();
   ($('#planCash42')||$('#business-0')||$('.fixed42'))?.scrollIntoView({block:'start'});
  }
  return true}
 if(k==='back15'){const [dest,p,y]=trail.pop()||['Overzicht','',0];go15(dest,p,true);scrollTo(0,y);return true}

 if(k==='sort15'){asc=sort15===v?!asc:v==='Einde';sort15=v;render();return true}
 if(k==='filter15'){filter15=v;render();return true}
 if(k==='rent15'||k==='freeMarket14'){
  if(d.open)d.close();
  marketFilter=k==='rent15'?'loan':'free';marketText=marketCountry=marketNeed=marketWage=marketFee='';
  marketMinima={};marketDetail={};marketPage=0;go15('Transfers','Markt');return true
 }
 if(k==='bid15'){bid15=v;render();return true}
 if(k==='birthday15'){if(+v>end16(w)){toast('Valt in de seizoenspauze. De leeftijd wordt automatisch bijgewerkt.');return true}trail.push([tab,page15,scrollY]);go15('Kalender','Maand');selectedDay=Number(v);render();return true}
 if(k==='country'){nation=v;round=null;render();return true}
 if(k==='tier15'){div=+v;round=null;render();return true}
 if(k==='part15'){part15=+v;render();return true}
 if(k==='cup15'){cup15=+v;render();return true}
 if(k==='tour15'){tour15=+v;group15=0;render();return true}
 if(k==='year15'){year15=+v;render();return true}
 if(k==='group15'){group15=+v;render();return true}
 if(k==='region15'){region15=v;rankingPage=0;render();return true}
 if(k==='rank15'){rankingPage=+v;render();return true}
 if(k==='focus15'){internationalFocus=v;if(tab==='Interlands'&&page15!=='Selecties')trail.push([tab,page15,scrollY]);go15('Interlands','Selecties');return true}
 if(k==='boardroom'){d.close();if(tab==='Geld')trail.push([tab,page15,scrollY]);go15('Geld','Contracten');return true}
 if(k==='office'){d.close();go15(v==='Financiën'?'Geld':'Bestuur',v==='Financiën'?'Overzicht':v);return true}
 if(k==='topics21'){const pane=$('#topics21');pane.hidden=!pane.hidden;$('.topicToggle21').setAttribute('aria-expanded',String(!pane.hidden));return true}
 if(k==='mailbox'){d.close();mail15=v||'Alles';if(tab==='Inbox')render();else go15('Inbox');return true}
 if(k==='intl14'){d.close();go15('Interlands');return true}
 if(k==='openscout'){d.close();go15('Transfers','Scouting');return true}
 if(k==='ownerBids14'){if(d.open)d.close();go15('Eigendom','Spelers');return true}
 if(k==='focus28'){
  if(modWorldIncoming.focus28(w,v,id)){await saveWorld(w);d.close();go15('Transfers','Ontvangen')}else toast('Dit bod is vervallen.');
  return true;
 }
 if(k==='openbids'){d.close();go15('Transfers',v==='counter'?'Tegenbod':v!=='sent'&&w.incoming?'Ontvangen':'Verstuurd');return true}
 if(k==='clubarchive'){archiveClub=v;archiveYear=Number(id);d.close();go15('Historie');return true}
 if(k==='dealview'){page15='Markt';marketFilter=v;marketText=$('#markettext')?.value.trim()??marketText;marketPage=0;render();return true}
 const moneyField={makebid:'amount',confirmlist:'listask',askincoming:'askprice',finalbid:'revised'}[k];
 if(moneyField){
  const field=$('#'+moneyField);
  const euros=Number(field.value);
  if(!field.value||!Number.isSafeInteger(euros)||euros<0||euros%1000){
   toast('Gebruik een bedrag in hele duizenden euro’s, bijvoorbeeld 800000.');
   field.focus();return true;
  }
 }
 if(k==='hub14'){d.close();return careerAction('tab:'+v)}
 if(k==='readall'){
  w.news.forEach(item=>item.read=true);
  await saveWorld(w);render();return true;
 }
 if(k==='letter'){
  const item=w.news[+v];if(!item)return true;
  item.read=true;await saveWorld(w);render();modal(modUiDesk.category(item.msg),letter(w,item));return true;
 }
 if(k==='readjob'||k==='signjob'||k==='jobno'){
  d.close();go15('Trainer','Gesprekken');return true
 }
 if(k==='financial14'){d.close();if(tab==='Geld')trail.push([tab,page15,scrollY]);go15('Geld','Verslagen');return true}
 if(k==='export16'){downloadReport(w,me());return true}
 if(k==='sort14'){
  const team=w.teams[v];if(!team)return true;
  const dir=action.split(':')[3];
  modal(team.name,squadTable(w,team,id,dir)+btn('clubpage:'+v+':squad','Clubprofiel'));return true;
 }
 if(k==='day'||k==='month28'){
  const n=Number(v);if(!Number.isInteger(n)||n<0)return true;
  const inGrid=page15==='Maand';
  selectedDay=n;if(tab==='Kalender')page15='Maand';render();
  if(tab==='Kalender'){
   const detail=$('#day28');
   if(k==='month28')$('.month-top')?.scrollIntoView({block:'nearest'});
   else if(detail){
    if(!inGrid)window.scrollTo(0,0);
    const top=detail.getBoundingClientRect().top;
    if(top<0||top>innerHeight*.60)detail.scrollIntoView({block:'center'});
    detail.focus({preventScroll:true});
   }
  }
  return true
 }
 if(k==='report'||k==='oldreport'){
  const f=k==='report'?w.fixtures.find(x=>String(x.id)===v):w.history.find(h=>String(h.year)===v)?.reports?.[Number(id)];
  if(f)fixtureReport(f,k==='report'?w.year:Number(v));

  return true;
 }
 if(k==='expire21'){
  d.close();return careerAction(v==='arrive'?'arrive:'+id:v,true)
 }
 if(!confirmed21&&['advance','arrive','nextday','freeDay20'].includes(k)&&!w.finished&&!ownPending(w)){
 if(!w.custom){
  const job=modWorldCoachTalk.active(w).filter(r=>r.until===w.day);
  const invite=w.invitation?.until===w.day;
  const received29=modWorldIncoming.all28(w).filter(x=>x.until===w.day).length;
  const replies29=w.offers.filter(o=>o.state==='counter'&&o.expires===w.day).length;
  const n=received29+replies29;
  const property=w.teams[w.owner21?.active];
  const ownerDue=property&&(property.id!==w.club||w.unemployed20)?(property.offers22||[]).filter(o=>o.state==='counter'&&o.expires===w.day).length+
   modWorldIncoming.both42(w).filter(o=>o.owner===property.id&&o.until===w.day).length:0;
  const youth=(w.youthReply42||[]).map(([,id])=>{
   const p=talent29.locate(w,id).p;
   const clubs=talent29.invitations44(p?.race29).filter(club=>modWorldDeals.controls42(w,club));
   return {p,clubs};
  }).filter(x=>x.clubs.length);
  // Warn at the point of advancing, without altering the match or transfer simulation.
  const concerns=[];
  if(tab==='Kalender'&&w.day<17&&(k==='advance'||(k==='arrive'?Number(v)>=17:w.day===16))){
   const check=(team,other)=>registrationCalendar28(team,(day,kind,status,title,summary,options)=>{
    if(day===17&&kind==='risk')concerns.push('<p><b>'+esc(team.name)+'</b><br>'+esc(summary)+'</p>')
   },other);
   check(me(),false);
   if(property&&property.id!==w.club)check(property,true);
  }
  if(job.length||invite||n||ownerDue||concerns.length||youth.length){
   const count=job.length+Number(!!invite)+n+ownerDue+youth.reduce((sum,x)=>sum+x.clubs.length,0);
   modal(concerns.length?'Deelname in gevaar':'Laatste dag om te reageren',
    (concerns.length?concerns.join('')+'<p>Als je doorgaat, kun je de controle op '+dateLabel(w,17)+' passeren. Bij een tekort kan je club haar competitieplek verliezen.</p>'+btn('go15:Kalender:Agenda','Terug naar de agenda','primary'):'')+
    job.map(r=>modUiCoachTalk.compact(w,r)).join('')+
    youth.map(({p,clubs})=>'<p>'+esc(p.name)+' beslist bij doorgaan over zijn eerste profcontract.</p><div class="actions">'+
     clubs.map(club=>btn((club===property?.id?'office42:Jeugd:':'academy14:inspect:')+p.id,'Voorstel bekijken · '+esc(name(club)),'primary')).join('')+'</div>').join('')+
    (invite?'<p>Oefenduel tegen '+esc(name(w.invitation.club))+' op '+dateLabel(w,w.invitation.day)+'</p><div class="actions">'+btn('invite:yes','Inplannen','primary')+btn('invite:no','Afwijzen')+'</div>':'')+
    (n?'<p>'+(n===1?'Een bod vervalt vandaag.':n+' biedingen vervallen vandaag.')+'</p>'+'<div class="actions">'+
      (received29?btn('openbids','Ontvangen · '+received29,'primary'):'')+
      (replies29?btn('openbids:counter','Tegenbod · '+replies29,'primary'):'')+'</div>':'')+
    (ownerDue?'<p>'+esc(property.name)+' · '+(ownerDue===1?'Een bod vervalt vandaag.':ownerDue+' tegenbiedingen vervallen vandaag.')+'</p>'+btn('ownerBids14','Bekijk als eigenaar','primary'):'')+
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
  // Keep the full calendar shortcut in Overzicht and Kalender. A day
  // selected on either transfer desk must never skip the next deadline.
  const atMarket=tab==='Transfers'||tab==='Eigendom'&&page15==='Spelers';
  const fast=!w.custom&&w.day>=break15()&&(!atMarket||w.day>=end16(w));
  const target=fast?end16(w):w.day+1;
  await run('advance',fast?{until:target}:{until:target,arrive:target,single:true});if(fast)tab='Overzicht';selectedDay=w.day;render();return true;
 }
 if(k==='arrive'){
  const target=Number(v);if(!Number.isInteger(target)||target<=w.day||target>end16(w)||w.finished)return true;
  const paused=await run('advance',{until:target,arrive:target});selectedDay=w.day;
  if(w.day<target)tab='Overzicht';
  render();if(!paused)toast((w.day===target?'Datum bereikt · ':'Kalender gepauzeerd · ')+dateLabel(w,w.day));return true;
 }
 if(k==='lineups'){
  const t=me();modal('Wedstrijdselecties',lineupNames.map((title,i)=>{
   const stored=t.lineups?.[i],names=stored?.players.map(id=>t.roster.find(p=>p.id===id)?.name||'Vertrokken');
   return '<section><h3>'+esc(title)+'</h3><p>'+(names?names.map(esc).join(' · '):'Vrije selectieplaats')+'</p><div class="actions">'+(stored?btn('uselineup:'+i,'Opstellen','primary'):'')+btn('storelineup:'+i,stored?'Huidige basis overnemen':'Huidige basis bewaren')+'</div></section>';
  }).join(''));return true;
 }
 if(k==='storelineup'){if(saveLineup(me(),+v)){await saveWorld(w);toast('Spelers en formatie bewaard')}return careerAction('lineups')}
 if(k==='uselineup'){
  const result=useLineup(me(),+v,w.day,w.nationalCamp?.members);if(!result){toast('Er zijn vijf inzetbare spelers nodig');return true}
  await saveWorld(w);d.close();render();toast(result.replaced?'Opgesteld · '+quantity(result.replaced,'invaller')+' voor '+(result.replaced===1?'een afwezige speler':'afwezige spelers'):'Wedstrijdselectie opgesteld');return true;
 }
 if(k==='clubview'||k==='clubpage'){
  const t=w.teams[v];if(t)clubDossier(w,t,id||(w.custom?'squad':'identity'),fixtureRow);return true;
 }
 if(k==='rankpage'){rankingPage=Number(v);render();$('#international-focus')?.closest('section')?.querySelector('details:last-child')?.setAttribute('open','');return true}
 if(k==='focusnation'){internationalFocus=v;render();return true}
 if(k==='archscore'){const h=w.history.find(x=>x.year===Number(v)),r=h?.scores?.[Number(id)];if(r)fixtureReport(scoreRecord(r),h.year);return true}
 if(k==='roundtab'){roundMode=v;round=null;render();return true}
 if(k==='round'){round=+v;render();return true}
 if(k==='prioritise'){
  marketNeed=v===marketNeed?'':v;marketSort='fit';marketText=$('#markettext').value.trim();marketPage=0;render();return true;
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
  const cap8=id=>$('#'+id).value===''?'':Number($('#'+id).value)/1000;
  const min8=$('[data-market="minAge"]').value,max8=$('[data-market="maxAge"]').value;
  const wrong=[...document.querySelectorAll('#more-filters input')].find(x=>!x.validity.valid);
  if(wrong||min8&&max8&&Number(min8)>Number(max8)){
   $('#more-filters').hidden=false;$('[data-act="showfilters"]').setAttribute('aria-expanded','true');
   const target=wrong||$('[data-market="maxAge"]');
   await careerAction('filterpane:'+(target.closest('.stats8')?'stats':target.closest('.extra16')?'extra':'main'));
   $('#warn8').textContent=wrong?'Controleer dit getal. Vul een heel getal in binnen de toegestane grenzen.':'De minimumleeftijd is hoger dan de maximumleeftijd.';
   target.focus();return true;
  }
  marketCountry=$('#marketcountry').value;marketSort=$('#marketsort').value;marketMinima=readMinima($('#app'));marketDetail=readDetail($('#app'));marketText=$('#markettext').value.trim();marketNeed=marketSort==='fit'?$('#marketneed').value:'';marketFee=cap8('marketfee');marketWage=cap8('marketwage');marketPage=0;render();return true}
 if(k==='transfersection'){transferSection=v;render();return true}
 if(k==='marketStats'){
  modUiSaves.change(w.id,{skills:!modUiSaves.preferences(w.id).skills});render();
  $('.viewMarket')?.focus({preventScroll:true});return true
 }
 if(k==='marketpage'){marketPage=+v;render();window.scrollTo(0,0);return true}
 if(k==='invite'){
  const invitation=w.invitation;d.close();
  if(answerFriendly(w,v==='yes')){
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
  calendarMode=v;render();const focus=$('.tabs28 [aria-pressed=true]');
  focus?.focus({preventScroll:true});focus?.scrollIntoView({block:'nearest'});return true
 }
 if(k==='ctab'){roundMode='Stand';round=null;compTab=v;render();return true}
 if(k==='advance')return careerAction('continue16');
 if(k==='continue16'){
 d.close();const paused=await run('advance',{until:end16(w)});selectedDay=w.day;tab='Overzicht';render();scrollTo(0,0);
 if(!paused&&!w.finished&&!ownPending(w)&&!dismissalToday())toast(w.day===26?'Laatste dag voor directe clubtransfers en huur · '+dateLabel(w,26):w.news.find(n=>n.year===w.year&&n.day===w.day)?.msg||'Er staat een beslissing open.');
 return true}
 if(k==='jobs'){d.close();go15('Trainer','Vacatures');return true}
 if(k==='prep'||k==='readygroup'||k==='readyfive'){
  if(modWorldDeals.ownerMatch21(w,ownPending(w)))return true;
  const f=ownPending(w);if(!f)return true;
  const old=await read('match/'+w.id),resumed=old?.fid===f.id&&old.year===w.year;
  const side=f.h===w.club||f.h===w.coach?0:1;
  if(!resumed&&k!=='prep'&&[f.h,f.a].includes(w.club)){
   const t=me();
   if(k==='readygroup'){
    if(!useLineup(t,+$('#readygroup').value,w.day,w.nationalCamp?.members)){toast('Deze ploeg is niet beschikbaar');return true}
    delete f.start17;
   }else{
    const five=Array.from(d.querySelectorAll('[data-slot]'),el=>t.roster.find(p=>p.id===el.value&&modWorldEmergency.playable(w,t,p)));
    if(five.length!==5||five.includes(undefined)||new Set(five).size!==5){toast('Kies vijf inzetbare spelers');return true}
    if(f.start17?.club===t.id)f.start17.ids=five.map(p=>p.id);
    else t.roster=five.concat(t.roster.filter(p=>!five.includes(p)));
    t.rest14={year:w.year,fixture:f.id,players:Array.from(d.querySelectorAll('[data-rest14]:checked'),el=>el.dataset.rest14)};
   }
   await saveWorld(w);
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
  const upcoming=w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&owned(f)).sort((a,b)=>a.day-b.day);
  const f=chosen?upcoming.find(g=>[g.h,g.a].includes(chosen)&&[g.h,g.a].includes(w.club))||{h:w.club,a:chosen}:pending||upcoming[0];
  if(!f){toast('Er is nog geen tegenstander bekend.');return true}
  const us=modWorldDeals.ownerMatch21(w,f)?w.owner21.active:[f.h,f.a].includes(w.coach)?w.coach:w.club;
  const saved=pending===f&&await read('match/'+w.id);
  if(saved?.fid===f.id&&saved?.year===w.year&&saved.m){opponentReport(saved.m);return true}
  const prep=pending===f&&!modWorldDeals.ownerMatch21(w,f)?btn('prep','Kies je vijf','primary'):'';
  modUiOpposition.show(w,f,f.h===us?f.a:f.h,prep+btn('archive23','Alle seizoenen'));
  return true;
 }
 if(k==='cplay'||k==='ownplay22'){
   const f=ownPending(w);if(!f)return true;
   const old=await read('match/'+w.id);
   const s=old&&old.fid===f.id&&old.year===w.year?old:{m:matchFor(w,f),controls:modWorldDeals.ownerMatch21(w,f)?[]:[f.h===w.club||f.h===w.coach?0:1],worldId:w.id,fid:f.id,year:w.year};
   if(d.open)d.close();await resumeWorldMatch(s);return true;
 }
 if(k==='rulesworld'){
  const base=getW(),club=base.unemployed20?base.teams[base.owner21?.active]:me();
  const ledger=club?.ledger?.preEntry11?null:club?.ledger;
  const figures=club?'<div class="metrics">'+metric('Kas',cash(club.cash))+metric('Spelreputatie',Math.round(club.prestige))+'</div>':'';
  const review=ledger?'<p>Vorig seizoen · inkomsten '+cash(ledger.income)+' · lonen '+cash(ledger.payroll)+' · prijzen '+cash(ledger.prizes)+'</p>':'';
  modal('Spelbeheer',modUiSaves.panel(base)+figures+review+
   label('Afspeelduur wedstrijden','<select id="careerlength">'+options([['6','1 minuut'],['10','2 minuten'],['16','3 minuten'],['20','4 minuten · 2 × 2'],['25','5 minuten · 2 × 2½']],String(base.perHalf||20))+'</select>')+
   label('Wedstrijdverslagen','<select id="exact">'+options([['fast','Compact'],['league','Eigen competitie uitgebreid'],['exact','Alles uitgebreid']],base.exact?'exact':base.followLeague?'league':'fast')+'</select>')+
   '<details class="fold12"><summary>Wat verandert er per keuze?</summary><p>Je kunt bij elke keuze de cijfers en acties van alle gespeelde duels van dit seizoen bekijken. Alleen van je eigen wedstrijden krijg je ook een herhaling.</p>'+
   '<div class="plan14"><b>Compact</b><small>Markeer je eigen duels, knock-outs, tweeluiken en beslissende wedstrijden voor een uitgebreid verslag.</small>'+
   '<b>Eigen competitie uitgebreid</b><small>Markeer ook alle wedstrijden in je eigen divisie.</small>'+
   '<b>Alles uitgebreid</b><small>Markeer alle duels. Ook uitgebreide verslagen worden nu compact bewaard. De keuze verandert de uitslagen niet.</small></div></details>'+
   '<div class="actions">'+btn('setworld','Bewaren','primary')+'</div>');
  modUiSaves.attach(base);return true
 }
 if(k==='setworld'){
  const base=getW();
  base.perHalf=+$('#careerlength').value;base.exact=$('#exact').value==='exact';base.followLeague=$('#exact').value==='league';
  d.close()
 }
 else if(k==='exportworld'||k==='backupNow'){await modUiSaves.exportCareer(getW());return true}
 else if(k==='backupLater'){modUiSaves.dismiss(getW());return true}
 else if(k==='nationals'){if(w.coach)nationalSquad(w,ownPending(w));return true}
 else if(k==='savenationals'){
  const ids=Array.from(d.querySelectorAll('[data-national-slot]'),el=>el.value);
  if(!chooseNationals(w,w.coach,ids)){toast('Kies verschillende beschikbare spelers');return true}
  d.close();toast('Interlandselectie opgeslagen');
 }
 else if(k==='nationaljob'){modal('Bondscoachfunctie',label('Nationaal team','<select id="coach">'+options([['','Alleen club'],...nations.map(n=>['n'+n.c,n.n])],w.coach||'')+'</select>')+btn('setcoach','Bevestigen','primary'));return true}
 else if(k==='setcoach'){w.coach=$('#coach').value||null;hall32.sync(w);d.close()}
 else if(k==='friendly'){
 const dates=Array.from({length:Math.max(0,156-w.day)},(_,i)=>i+w.day+1).filter(day=>friendlyDateOpen(w,day));
 if(!dates.length){toast('Geen geschikte speeldatum meer dit seizoen');return true}
 const initial=dates.includes(+v)?+v:dates[0];
 modal('Oefenwedstrijd',label('Speeldatum','<select id="friendlyday">'+options(dates.map(n=>[String(n),dateLabel(w,n)]),String(initial))+'</select>')+label('Beschikbare tegenstanders','<select id="opp"></select>')+'<p class="muted" id="friendinfo"></p>'+btn('addfriendly','Wedstrijd inplannen','primary'));
 const update=()=>{
  const day=+$('#friendlyday').value,previous=$('#opp').value,own=quality(me());
  const clubs=Object.values(w.teams).filter(t=>canPlanFriendly(w,t.id,day)).map(t=>({t,q:quality(t)})).sort((a,b)=>Math.abs(a.q-own)-Math.abs(b.q-own)||a.t.name.localeCompare(b.t.name));
  $('#opp').innerHTML=options(clubs.map(({t,q})=>[t.id,t.name+' · '+(t.roster.length>=5?q.toFixed(1).replace('.',','):'onvolledig')]),previous);
  $('#friendinfo').textContent=clubs.length?'Jouw basisrating '+(me().roster.length>=5?own.toFixed(1).replace('.',','):'onvolledig')+(day>17?' · maximaal vier oefenduels na de voorbereiding, met minstens twee weken tussenruimte.':' · maximaal drie oefenduels in de voorbereiding.'):'Beide clubs hebben twee rustdagen nodig.';
  d.querySelector('[data-act="addfriendly"]').disabled=!clubs.length;
 };
 $('#friendlyday').onchange=update;update();return true
 }
 else if(k==='addfriendly'){if(!planFriendly(w,$('#opp').value,+$('#friendlyday').value)){toast('Kies een andere club of een vrije datum met twee rustdagen');return true}d.close()}
 else if(k==='tactics'){await sheetTactics(v==='prep');return true}
 else if(k==='loanProgress12'){
  const item=outgoingLoans(w).find(({p})=>p.id===v);
  if(item)modal(item.p.name,btn('contract27:'+item.p.id+':'+w.club,'Huurafspraken en contact','a21-film')+btn('story20:'+item.p.id,'Loopbaan','tiny')+modUiPlayerProfile.season12(w,item.p)+(item.t.outside42?(item.p.growth12?.outside42?'':quiet('De buitenlandse werkgever schat de inzet. Die telt niet als officiële minuten.')):btn('clubview:'+item.t.id,'Naar '+esc(item.t.name),'tiny')));
  return true;
 }
 else if(k==='player'){
  const team=me(),p=team.roster[+v];
  if(!p)return true;
  const section=(title,body)=>'<section class="manage15"><h3>'+esc(title)+'</h3>'+body+'</section>';
  const trainable=Object.entries(attributes).filter(([attr])=>p[attr]<99);
  const reason=team.absent9?.includes('training')?'Bouw eerst een trainingsveld.':p.injuredUntil>w.day?'Tijdens revalidatie is geen extra training mogelijk.':team.course12?'De staf begeleidt al een trainingsblok.':w.finished||w.day>end16(w)-28?'Dit seizoen is er geen ruimte meer voor vier weken training.':p.trainingYear===w.year&&p.blocks>=2?'Beide trainingsblokken voor dit seizoen zijn besteed.':!trainable.length?'Alle eigenschappen zijn volledig ontwikkeld.':team.cash<trainingFee(p)?'Onvoldoende clubgeld voor deze training.':!modWorldLicence.permit11(w,team,'project',trainingFee(p),0).ok?'De club mag dit trainingsblok financieel niet aangaan.':'';
  const pressure=!w.training&&!reason&&!w.custom&&!isOwnerDesk42()&&
   modWorldFinance.payPressure44(w,team,null,{fee:trainingFee(p)});
  const training=w.training?'<p>'+esc(w.training.name)+' · '+esc(attributes[w.training.attr])+' · rapport '+dateLabel(w,w.training.due)+'</p>'+
   (w.training.trained21!=null?quiet('Tot nu toe · '+w.training.trained21+' sessies · '+w.training.rest21+' rustmomenten'):''):reason?quiet(reason):
   label('Train vier weken','<select id="trainattr">'+options(trainable,'aim')+'</select>')+
   (pressure?'<p class="warning17">'+esc(modUiAccounts.payText44(pressure))+' Je kunt de training uitstellen.</p>':'')+
   btn('train:'+v,'Training boeken · '+cash(trainingFee(p)))+
   quiet('Zeven mogelijke sessies. Elke uitgevoerde oefening telt direct en vervangt die dag de gewone oefening van deze vaardigheid. Bij overbelasting, een interland of blessure gaat herstel voor. Vooruitgang is onzeker.');
  const places=team.roster.map((q,i)=>[String(i),(i<5?'Basis ':'Bank ')+(i+1)+' · '+q.name]);
  const lineup=label('Selectieplaats','<select id="pos">'+options(places,v)+'</select>')+
   btn('reorder:'+v,'Positie toewijzen','primary');
  const optionPermit=p.loan?.option&&!p.loan.must28&&!p.loan.purchase42&&w.day>=modWorldLoans.optionDay14(w)?modWorldLoans.optionPermit14(w,team,p):null;
  const contract=modWorldMarket.agreement14(w,p)?quiet('Een nieuw contract, verkoop of verhuur is niet meer mogelijk.'):p.loan?'<p>Gehuurd van '+esc(name(p.loan.owner))+
   (p.loan.option?(p.loan.must28?' · verplichte koop ':p.loan.purchase42?' · voorwaardelijke koop ':' · optie ')+cash(p.loan.option)+' vanaf '+dateLabel(w,modWorldLoans.optionDay14(w)):' · zonder koopoptie')+'</p>'+
   (p.loan.end42?modUiTransferTerms.shortLoan42(w,p):'')+btn('contract27:'+p.id+':'+w.club,'Huurafspraken en contact','a21-film')+(optionPermit?optionPermit.ok?btn('buyloan:'+p.id,'Koopoptie lichten'):quiet(esc(optionPermit.reason)):''):
   (p.contract<4?btn('renew:'+v,'Contract verlengen'):'')+
   (p.terms20?.extend&&p.contract<4&&!w.finished&&!w.unemployed20?btn('extend20:'+p.id,'Cluboptie lichten (+1 jaar)'):'')+
   (modWorldDeals.canRelease11(w,me(),p)&&modWorldLoans.canLend29(w,me(),p)?btn('loanout:'+p.id,'Huurclubs zoeken'):'')+
   btn('listplayer:'+p.id,w.saleListings?.[p.id]?'Vraagprijs wijzigen':'Op transferlijst');
  modal(p.name,(p.loan?btn('contract27:'+p.id+':'+w.club,'Huurafspraken en contact','a21-film'):'')+playerDetails(p,w,null,{page:id||page15,
   contract:section('Contract en transfer',modUiTransferTerms.optionPlan42(w,team,p)+'<div class="actions">'+contract+'</div>'),
   lineup:isOwnerDesk42()?'':section('Plaats in het team',lineup),training:w.custom||isOwnerDesk42()?'':section('Extra training',training)}));
  modUiPlayerProfile.bindProfile12();playerComparator(p,team.roster,w);return true;
 }
 else if(k==='train'){
  const p=me().roster[+v];
  if(!p||!modUiAccounts.confirm42(w,me(),null,{fee:trainingFee(p)}))return true;
  if(!scheduleTraining(w,p.id,$('#trainattr').value)){toast('Geen toestemming voor dit trainingsblok. Controleer het budget en de financiële beperkingen.');return true}d.close()}
 else if(k==='reorder'){const i=+$('#pos').value,j=+v,r=me().roster;[r[j],r[i]]=[r[i],r[j]];d.close()}
 else if(k==='renew'){
  if(modWorldMarket.agreement14(w,me().roster[+v])){toast('De speler heeft al een overstap afgesproken.');return true}
  const p=me().roster[+v],lengths=[1,2,3,4].filter(y=>y>p.contract);
  if(!lengths.length||p.loan||w.finished){toast('Er is geen verlenging beschikbaar');return true}
  modal('Contract van '+p.name,'<div class="renew15">'+stats15(['Rating',overall(p)],['Weekloon',cash(wage(p))],['Huidige rol',modWorldDeals.roles17[p.mood17?.role]||'Vrij'])+
  '<h3>Nieuwe looptijd</h3><div class="pills15">'+lengths.map(y=>'<button data-term="'+y+'">'+quantity(y,'seizoen','seizoenen')+'</button>').join('')+'</div><input type="hidden" id="renewlength" value="'+lengths[0]+'">'+modUiTransferTerms.terms17(w,p,w.club)+'<div id="renewquote"></div><p id="reply17" role="status"></p>'+btn('signrenew:'+p.id,'Contract aanbieden','primary wide')+'</div>');
  const years=$('#renewlength');
  const update=modUiTransferTerms.listen17(d,w,p,w.club,years,(q,pay,reason)=>{
   for(const el of d.querySelectorAll('[data-term]')){
    const chosen=+el.dataset.term===q.years;
    el.classList.toggle('sel',chosen);
    el.setAttribute('aria-pressed',String(chosen));
   }
   const delta=pay-wage(p);
   $('#renewquote').innerHTML=line15('Verschil per week',(delta>0?'+ ':'')+cash(delta))+line15('Verschil per loonjaar',(delta>0?'+ ':'')+cash(delta*52))+line15('Einddatum',contract16(w,q.years))+line15('Tekengeld',cash(q.fee))+line15('Kas na tekengeld',cash(me().cash-q.fee))+(modWorldDeals.due20(w,me())>0?line15('Vaste transfertermijnen',cash(modWorldDeals.due20(w,me()))):'');
   const consent=modWorldDeals.renewPermit11(w,me(),p,q.fee,pay,q);
   $('#reply17').textContent=!consent.ok?consent.reason:pay<=0||pay>100000?'Vul een geldig weekloon in.':delta>0&&52*delta>me().cash?'Let op, dit kost '+cash(52*delta)+' extra per volledig seizoen.':'';
   d.querySelector('[data-act^="signrenew:"]').disabled=!!reason||!consent.ok||pay<=0||pay>100000;
  });
  for(const el of d.querySelectorAll('[data-term]'))el.onclick=()=>{years.value=el.dataset.term;update(false)};
  return true;
 }
 else if(k==='signrenew'){
  const y=+$('#renewlength').value,role=+$('#role17').value,pay=Math.round(+$('#weekly17').value)/1000;
  const current=renewalTerms(w,v,y,role,pay,modUiTransferTerms.flags20());
  if(current?.affordable&&!modUiAccounts.confirm42(w,me(),me().roster.find(x=>x.id===v),{...current,weekly:pay,renew:true}))return true;
  if(!renew(w,v,y,role,pay,modUiTransferTerms.flags20())){
   const q=renewalTerms(w,v,y,role,pay,modUiTransferTerms.flags20());
   $('#reply17').textContent=q?.reason||(!q?.affordable?'Controleer je budget.':'Hij wijst je loonbod af en vraagt '+cash(q.weekly)+' per week.');return true;
  }
  d.close();toast('Contract verlengd');
 }
 else if(k==='listplayer'){
  if(modWorldMarket.agreement14(w,me().roster.find(x=>x.id===v))){toast('De overstap ligt al vast.');return true}
  const p=me().roster.find(x=>x.id===v);if(!p||p.loan)return true;
  const listing=saleListings(w).find(x=>x.player.id===v)?.listing;
  if(!modWorldDeals.canRelease11(w,me(),p)){
   modal(p.name+' aanbieden','<p>'+saleTerms14(w.club,p.id)+'</p>'+(listing?btn('unlist:'+v,'Van lijst halen'):btn('close','Sluiten')));return true
  }
  modal(p.name+' aanbieden',marketClock14()+futureOffer14(w.club,true)+'<p>Vul 0 in voor vertrek zonder transfersom. Je beslist zelf of je een bod aanneemt. '+saleTerms14(w.club,p.id)+'</p>'+label('Vraagprijs (€)','<input id="listask" step="1000" inputmode="numeric" type="number" min="0" value="'+(listing?.ask??value(p))*1000+'">')+btn('confirmlist:'+v,listing?'Vraagprijs bewaren':'Op transferlijst zetten','primary')+(listing?btn('unlist:'+v,'Van lijst halen'):''));return true;
 }
 else if(k==='confirmlist'){
  if(!putOnMarket(w,v,Math.round(Number($('#listask').value)/1000))){toast('Controleer de vraagprijs en de selectiegrootte');return true}
  d.close();toast('Speler aangeboden');
 }
 else if(k==='unlist'){if(w.saleListings)delete w.saleListings[v];d.close();toast('Speler van de transferlijst gehaald')}
 else if(k==='scout')return assignment29()
 else if(k==='sendscout')return sendScout29()
 else if(k==='bid'||k==='trial'){const p=(v==='free'?w.free:w.teams[v].roster).find(p=>p.id===id);if(!p)return true;
  if(k==='trial'){trial(w,p,v,$('#comparewith')?.value);return true}
  const source=w.teams[v],terms20=source?modWorldPrices.position(w,source,p):null;
  const lastJob=!source&&p.prior20,exit={
   replacement:'Zijn vorige club koos voor een andere speler.',surplus:'Zijn vorige club zag te weinig ruimte voor hem.',
   perspective:'Hij zocht een ander sportief perspectief.',wait:'Hij hield zijn opties open bij een verlengingsvoorstel.',
   terms:'Er kwam geen haalbare verlenging.',notNeeded:'Zijn vorige club gaf voorrang aan andere spelers.',
   noDeal:'Zijn contract liep af zonder nieuw akkoord.',refusedRole:'Hij wilde onder die omstandigheden niet verder.',
   releasedUser:'De overeenkomst liep af.',funds:'De club kon de verlenging niet betalen.',
   payPolicy:'Zijn vorige club vond een hoger loon te riskant.',insolvent:'Zijn werkgever ging failliet.'
  }[lastJob?.exit42];
  const background=lastJob?(lastJob.year?'Vrij sinds het einde van seizoen '+lastJob.year:'Vrij bij de start · geschatte voorgeschiedenis')+
   ' · laatste club '+name(lastJob.club)+(!lastJob.year&&lastJob.wage>0?' · destijds '+cash(lastJob.wage)+' per week':'')+
   '.'+(exit?' '+exit:''):!source&&p.school29&&!p.school29[4]?'Hij zoekt zijn eerste profcontract.':'';
  const motive=modWorldMarket.agreement14(w,p)?'':terms20?.listed?(p.available20===w.year?'De club zoekt een koper vóór zijn contract afloopt.':p.mood17?.state===3?'Hij heeft om een vertrek gevraagd.':'Zijn club luistert naar biedingen.'):background;
  const tryout=(!modWorldMarket.agreement14(w,p)?preEntry42(v,p):'')+bid29(p)+modUiTransferTerms.bidClause42(w,source,me(),p)+(motive?quiet(motive):'')+(me().roster.length>=5?btn('trial:'+v+':'+id,'Vergelijk proefschot ›','wide'):quiet('Vanaf vijf spelers kun je proefschoten met je eigen selectie vergelijken.'));
  if(p.loan){modal(p.name,tryout+playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null)+'<p>Verhuurd door '+esc(name(p.loan.owner))+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):' tot het einde van het seizoen')+'.</p>');playerComparator(p,me().roster,w);return true}
  const onList=(w.watchlist||[]).some(e=>e.id===id);
  const watch=btn('watch:'+v+':'+id,onList?'Ontvolgen':'Volg speler');
  const running=w.offers.find(o=>o.id===id);
  const signed=modWorldMarket.agreement14(w,p);
  const status=signed?'De overstap ligt al vast.':banned(me(),w.year)?'Er geldt een transferverbod. Je kunt deze speler wel volgen.':w.finished?'Het seizoen is afgelopen.':
   running?'Er loopt een bod op deze speler tot en met '+dateLabel(w,running.expires)+'.':!modWorldMarket.canBuy14(w,v)?nextWindow14():
   availablePlaces(w,me())<=0?'Alle selectieplaatsen zijn bezet.':
   v!=='free'&&!modWorldDeals.sellerOpen11(w,w.teams[v],p,me())?'De verkoper wil of kan deze speler momenteel niet missen.':'';
  if(status){
   modal(p.name,quiet(status)+(!w.finished&&!windowOpen(w,v)?btn('freeMarket14','Bekijk vrije spelers','tiny'):'')+tryout+
    playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null)+watch+(running?btn('openbids:sent','Naar het bod'):''));
   playerComparator(p,me().roster,w);return true;
  }
  const optional=v==='free'||p.contract===1?null:loanTerms(w,v,id);
  const terms=optional||(v==='free'?null:loanTerms(w,v,id,1,false));
  modal(p.name,tryout+'<div class="head17">'+(v==='free'?'Vrije speler':esc(name(v))+' · '+'waarde '+cash(value(modWorldRecruitment.report9(w,me(),p))))+'<button type="button" class="tiny" id="skip17">'+(v==='free'?'Naar contract':'Naar bod')+'</button></div>'+playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null)+(terms?(p.contract===1?'':'<h3>Huren tot de seizoensafsluiting</h3>')+modUiTransferTerms.loanChoice42(w,p,false,optional,true)+loanControls+modUiTransferTerms.inputs27()+btn('borrow:'+v+':'+id,'Huurovereenkomst sluiten'):'')+(v==='free'?'<h3>Transfervrij contract</h3>':'<h3>Definitieve transfer</h3>'+futureOffer14(v))+(v==='free'?'<input id="amount" step="1000" inputmode="numeric" type="hidden" value="0"><p>Spelers zonder club kun je het hele seizoen vastleggen. Je betaalt loon en eventueel tekengeld.</p>':'<p>'+esc(position(w,w.teams[v],p).listed?'Deze club zoekt een koper.':position(w,w.teams[v],p).talent?'Groot talent. De club kan ver boven de marktwaarde vragen.':'De marktwaarde is een indicatie.')+'</p>'+label('Bod (€)','<input type="number" id="amount" step="1000" inputmode="numeric" min="0" value="'+feeEstimate(modWorldRecruitment.report9(w,me(),p),v)*1000+'">')+label('Doorverkoop aan de vorige club',clauseOptions)+'<small>Een percentage kan de vraagprijs verlagen. Bij de volgende verkoop deel je de winst boven je aankoopsom.</small>')+contractControls+modUiTransferTerms.terms17(w,p,v)+(w.day>=164?'<small>Hij sluit direct aan. De looptijd telt vanaf de volgende voorbereiding.</small>':'')+'<p id="costpreview"></p>'+bidDates14()+btn('makebid:'+v+':'+id,'Bod uitbrengen','primary')+watch);
  showCost(d,w,v,p);
  $('#skip17').onclick=()=>{
   // Focus the label first so a tap does not open a keyboard or a select menu.
   const start=$(v==='free'?'#deallength':'#amount').closest('label');
   start.tabIndex=-1;
   start.focus({preventScroll:true});
   start.scrollIntoView({block:'center'});
  };
  playerComparator(p,me().roster,w);return true}
 else if(k==='counterincoming'){if(!w.incoming)return true;modal('Tegenprijs voor '+w.incoming.name,futureOffer14(w.club,true)+label('Jouw prijs (€)','<input id="askprice" step="1000" inputmode="numeric" type="number" value="'+(w.saleListings?.[w.incoming.id]?.ask>w.incoming.price?w.saleListings[w.incoming.id].ask:w.incoming.price+1)*1000+'">')+'<p>De koper kan akkoord gaan of zich terugtrekken.</p>'+btn('askincoming','Tegenprijs versturen','primary'));return true}
 else if(k==='askincoming'){if(!counterInterest(w,Math.round(Number($('#askprice').value)/1000))){toast('Kies een hoger bedrag vóór de deadline');return true}d.close();toast(w.news[0]?.msg||'Tegenvoorstel verwerkt')}
 else if(k==='acceptincoming'){const received=w.incoming;if(!acceptInterest(w,Number($('#resale')?.value||0))){toast('De koper of speler is niet meer beschikbaar');return true}
  toast(received.name+' · '+(modWorldMarket.deferred14(w,w.club)?'Vertrek vastgelegd':'Verkocht aan '+name(received.buyer)))}
 else if(k==='declineincoming'){if(w.incoming){modWorldIncoming.decline42(w);note(w,'Bod afgewezen · '+w.incoming.name)}w.incoming=null;modWorldIncoming.reviewInterest(w)}
 else if(k==='watch'){w.watchlist??=[];const z=talent29.sourceOf(w,id);if(w.watchlist.some(x=>x.id===id))w.watchlist=w.watchlist.filter(x=>x.id!==id);else if(z.p&&z.t!==me())w.watchlist.push({...talent29.longWatch(w,me(),z.p,z.t),aug16:!!w.aug16});d.close()}
 else if(k==='loanout'){
  const p=me().roster.find(x=>x.id===v);if(!p||modWorldMarket.agreement14(w,p))return true;
  if(w.finished||!windowOpen(w)){modal('Verhuur · '+p.name,quiet(nextWindow14())+btn('close','Sluiten'));return true}
  modal('Verhuur · '+p.name,marketClock14()+loanControls+modUiTransferTerms.loanChoice42(w,p,true)+
   label('Geïnteresseerde clubs','<select id="loanclub"></select>')+modUiTransferTerms.inputs27()+btn('confirmloanout:'+v,'Verhuur bevestigen','primary')+foreignLoanButton44(me(),p));
  const update=()=>{
   const clubs=loanDestinations(w,v,+$('#loanshare').value,$('#saleoption').value!=='no');
   const select=$('#loanclub'),previous=select.value;
   select.innerHTML=options(clubs.map(x=>[x.t.id,x.t.name+' · verwachte plaats '+x.place]),previous);
   const deal=clubs.find(x=>x.t.id===select.value)||clubs[0];modUiTransferTerms.bind27(w,me(),deal?.t,p,deal?.share,$('#saleoption').value!=='no',1,d.querySelector('[data-act^="confirmloanout"]'),false,deal);
   if(!deal)$('#loanpreview').textContent='Geen passende huurclub beschikbaar.';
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
  }const hired=me().roster.at(-1);note(w,'Gehuurd · '+hired.name+' van '+name(v)+(hired.loan.end42?' · terug op '+dateLabel(w,hired.loan.end42):''));d.close()}
 else if(k==='buyloan'){if(!buyLoan(w,v)){toast(modWorldLoans.optionPermit14(w,me(),me().roster.find(x=>x.id===v)).reason||'Koopoptie nu niet beschikbaar');return true}note(w,'Koopoptie gelicht · '+me().roster.find(p=>p.id===v).name);d.close()}
 else if(k==='makebid'){
  if(!confirmOffer42(w,(w.teams[v]?.roster||w.free).find(p=>p.id===id),v,+$('#amount').value/1000,+$('#deallength').value,+$('#role17').value,+$('#weekly17').value/1000,modUiTransferTerms.flags20()))return true;
  if(!offer(w,v,id,Number($('#amount').value)/1000,+$('#deallength').value,v==='free'?0:Number(d.querySelector('#resale')?.value||0),+$('#role17').value,+$('#weekly17').value/1000,{...modUiTransferTerms.flags20(),...modUiTransferTerms.request14(d)})){
   toast(!modWorldMarket.canBuy14(w,v)?nextWindow14():'Controleer het budget, de selectieruimte en lopende biedingen.');return true
  }
  d.close();
  const o=w.offers.find(o=>o.id===id);
  if(o.due===w.day){
   modWorldMarket.settleOffers(w);
   feedback29(o);
   go15('Transfers',o.state==='counter'?'Tegenbod':'Verstuurd')
  }else toast('Bod verstuurd · geldig t/m '+dateLabel(w,o.expires));
 }
 // A live counter from the agent may be answered with an entirely new
 // personal package. Interclub terms and the original deadline stand.
 else if(k==='package34'||k==='sendpackage34'){
  const o=w.offers.find(x=>x.id===v&&x.state==='counter'&&x.personal17&&w.day<=x.expires);
  const p=o&&(w.teams[o.owner]?.roster||w.free).find(p=>p.id===v);
  if(!p||w.unemployed20||p.loan||w.finished||modWorldMarket.agreement14(w,p)){
   toast('Het tegenvoorstel is niet meer beschikbaar.');return true;
  }
  if(k==='sendpackage34'){
   const deal={flags:modUiTransferTerms.flags20(),years:+$('#deallength').value,role:+$('#role17').value};
   if(!confirmOffer42(w,p,o.owner,o.ask,deal.years,deal.role,+$('#weekly17').value/1000,deal.flags))return true;
   if(!modWorldMarket.improve29(w,v,$('#weekly17').valueAsNumber,deal)){
    toast('Controleer de gemaakte afspraken, je budget en de termijn.');return true;
   }
   d.close();feedback29(o);await saveWorld(w);render();return true;
  }
  modal('Tegenvoorstel · '+p.name,
   quiet('Zijn zaakwaarnemer vraagt '+cash(o.personal17)+'/wk. De clubs houden de transfersom op '+cash(o.ask)+'. Reageer uiterlijk op '+dateLabel(w,o.expires)+'.')+
   contractControls+modUiTransferTerms.terms17(w,p,o.owner)+'<p id="costpreview"></p>'+btn('sendpackage34:'+p.id,'Wijziging bevestigen','primary wide'));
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
   $('#contractPlan42').innerHTML=modUiTransferTerms.counterPlan42(w,me(),o,{...q,weekly});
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
  modal('Tegenvoorstel aan '+o.name,'<p>Jouw aanbod '+cash(o.week17)+' per week. Zijn zaakwaarnemer vraagt '+cash(o.personal17)+'. De andere voorwaarden blijven gelijk.</p>'+
    label('Nieuw weekloon (€)','<input id="pay29" type="number" step="1" inputmode="numeric" min="'+(Math.round(o.week17*1000)+1)+'" value="'+Math.round(o.personal17*1000)+'">')+
    '<div id="contractPlan42"></div><p role="status" id="cost29"></p>'+btn('sendpay29:'+v,'Voorstel laten beoordelen','primary'));
  const input=$('#pay29');input.oninput=()=>{
   const pay=input.valueAsNumber,ok=Number.isSafeInteger(pay)&&pay>Math.round(o.week17*1000)&&pay<=100000000;
   const check=ok&&modWorldMarket.permitBid11(w,me(),o.ask,o.signing,pay/1000,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0);
   $('#contractPlan42').innerHTML=ok?modUiTransferTerms.counterPlan42(w,me(),o,{weekly:pay/1000}):'';
   $('#cost29').textContent=!ok?'Bied meer dan je vorige weekloon in hele euro’s.':!check.ok?check.reason:
     cash(52*pay/1000)+' per volledig seizoen. De speler kan dit laatste voorstel afwijzen.';
   d.querySelector('[data-act^="sendpay29:"]').disabled=!check?.ok;
  };input.oninput();return true
 }
 else if(k==='sendpay29'){
  const o=w.offers.find(x=>x.id===v);
  if(o&&!confirmReply42(w,o,o.ask,+$('#pay29').value/1000))return true;
  if(!o||!modWorldMarket.improve29(w,v,$('#pay29').valueAsNumber)){toast('Controleer je loonruimte en de reactietermijn.');return true}
  d.close();toast(o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':me().roster.some(x=>x.id===v)?'Contract getekend':'Voorstel beoordeeld'))
 }
 else if(k==='revise'){const o=w.offers[+v];if(!o||o.state!=='counter')return true;modal('Laatste tegenvoorstel',futureOffer14(o.owner)+'<p>Jouw bod '+cash(o.bid)+' · vraagprijs '+cash(o.ask)+'</p>'+label('Nieuw bod (€)','<input type="number" id="revised" step="1000" inputmode="numeric" value="'+Math.round((o.ask+o.bid)/2)*1000+'">')+'<div id="contractPlan42"></div>'+btn('finalbid:'+o.id,'Laatste bod versturen','primary'));
  const input=$('#revised');
  input.oninput=()=>{$('#contractPlan42').innerHTML=modUiTransferTerms.counterPlan42(w,me(),o,{price:input.valueAsNumber/1000})};
  input.oninput();return true}
 else if(k==='finalbid'){const counter=w.offers.find(x=>x.id===v);if(counter&&!confirmReply42(w,counter,+$('#revised').value/1000))return true;if(!revisedBid(w,v,Math.round(Number($('#revised').value)/1000))){toast('Kies een bedrag tussen je vorige bod en de vraagprijs, binnen je budget en de deadline');return true}d.close();const offer29=w.offers.find(o=>o.id===v);if(offer29.due===w.day)modWorldMarket.settleOffers(w);feedback29(offer29)}
 else if(k==='accept'){const o=w.offers[+v];if(o&&!confirmReply42(w,o))return true;if(!o||!acceptCounter(w,o.id)){toast(o?.reason17||'Controleer de deadline, selectieruimte en clubkas');if(o?.state!=='done')return true}else feedback29(o)}
 else if(k==='cancel'){if(w.offers[+v])modWorldMarket.logBid(w,w.offers[+v],'Ingetrokken');w.offers.splice(+v,1)}
 else return false;
 const changed29=['accept','cancel','acceptincoming','declineincoming','askincoming','makebid','finalbid'].includes(k);
 if(changed29)submitting29=true;
 try{await saveWorld(w);render();return true}finally{if(changed29)submitting29=false}
}

