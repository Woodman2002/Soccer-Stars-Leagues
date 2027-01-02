const actHC21=(k,v,label,cls='tiny')=>btn('career21:'+k+':'+v,label,cls);
const teamHC21=id=>esc(w.teams[id]?.name||name(id));
const boardCalendar49=r=>({year:r.year,aug16:r.aug16??(r.year===w.year?w.aug16:w.history.find(h=>h.year===r.year)?.aug16)});
const dateHC21=r=>'S'+r.year+' · '+dateLabel(boardCalendar49(r),r.day);
function reasons49(row){
 if(!Array.isArray(row.considerations49))return '';
 const issue={reserve:'ruimte voor investeringen',wages:'risico bij hogere lonen',assistant:'groei van de staf',
  training:'trainingsfaciliteiten',scouting:'scouting',academy:'opleiding',medical:'medische zorg',
  stand:'uitbreiding van het stadion',commerce:'commerciële groei',retain:'behoud van de kern',
  solvency:'kasbeheer',goal:'geduld bij tegenslag',project:'jeugdkansen',mandate:'speelruimte voor de trainer',policy:'een andere koers'}[row.key]||'dit verzoek';
 const text={koers:'De koers rond '+issue,trainer:'Vertrouwen, ervaring en eerdere afspraken',
  ruimte:'De financiële ruimte na dit besluit',project:'De opbrengst en het nut van het project'};
 const parts=row.considerations49.filter(x=>Array.isArray(x)&&Object.hasOwn(text,x[1])&&[-1,0,1].includes(x[0])).map(([sign,reason])=>
  '<li><b>'+(sign>0?'Voor':sign<0?'Tegen':'Weinig gewicht')+'</b> · '+esc(text[reason])+'</li>');
 return parts.length?'<div class="chairReasons49"><b>Afweging van de voorzitter</b><ul>'+parts.join('')+'</ul></div>':'';
}
function subject49(row){
 const id=row.subject49||row.player;
 if(id){
  const i=me().roster.findIndex(p=>p.id===id);
  if(i>=0)return btn('player:'+i,'Bekijk '+esc(me().roster[i].name),'tiny');
  if(w.globe20?.records?.[id])return btn('story20:'+esc(id),'Bekijk loopbaan','tiny');
 }
 const key=row.key||row.topic;
 if(['goal','results','expectations','review'].includes(key))return jump('Bestuur','Bestuur','Bekijk doelen');
 if(['deficit','wages','reserve','solvency'].includes(key))return jump('Geld','','Bekijk begroting');
 if(['cooperation','project','mandate'].includes(key)&&w.private21.promises.some(x=>x.club===w.club))
  return btn('career21:agreements:','Naar afspraken','tiny');
 return '';
}
const moneyHC21=n=>cash(n||0);
function coachTerms21(c){return modUiCoachTalk.summary(w,c)}
function endContract21(choice,link=true){
 const a=w.private21,c=a?.contract;
 if(!c||!choice)return '';
 const move=choice.signed&&w.teams[w.jobOffer.id];
 const status=move?'Je hebt getekend bij '+move.name+'.':
  choice.resigned?'Je hebt opgezegd. Je vertrekt zonder ontslagvergoeding.':
  choice.expires?'Je contract loopt af. Je hebt nog geen nieuw contract.':
  choice.option?'Als je blijft, verlengt de club je contract met één seizoen.':
  !choice.reason&&a.next?.club===w.club?'Je hebt bijgetekend tot en met seizoen '+a.next.until+'.':'';
 const deal=a.next?.club===w.club?a.next:c;
 const amount=choice.reason&&modWorldCoachFinance.severance(w,deal);
 return (choice.reason?quiet(choice.reason)+(amount?'<div class="endStats49"><div><span>Contractuele vergoeding</span><b>'+modUiShared.cashSum49(amount)+'</b></div></div>':''):'')+
  (status?quiet(status):'')+(link&&(choice.expires||choice.option)?jump('Trainer','Contract','Mijn contract'):'')
}
function contractRoom21(){
 const a=modWorldDeals.syncCareer21(w),c=a.contract,t=c&&w.teams[c.club];
 const choice=w.finished?modWorldJobs.closingChoice49(w):null;
 const guide=t&&modWorldDeals.salaryGuide10(w,t),next=t&&modWorldDeals.nextSalary10(w,c);
 return coachPanel346('Mijn contract',coachTerms21(c)+
  (t?modUiLicensing.scale11(c.pay,true)+line15('Salaris ontvangen',cash(modWorldDeals.receivedSalary10(w,t)),'Dit seizoen van '+esc(t.name)+' · inclusief betaalde achterstanden')+
   (next?line15('Volgende termijn',cash(next.amount),'Gepland voor '+dateLabel(w,next.day)+' als de clubkas het toelaat'):'')+
   quiet('De club betaalt wekelijks. Een seizoen telt 52 loonweken op de verkorte spelkalender. De club rondt het opgebouwde loon elke week af op hele euro’s en trekt eerdere termijnen af. Bij een latere start telt alleen je tijd in dienst. Premies volgen bij de seizoensafsluiting.')+
   '<details class="salaryGuide10"><summary>Hoe ontstaat een nieuw loonvoorstel?</summary>'+line15('Indicatie nieuw jaarsalaris',cash(guide.pay),'Huidig clubniveau en trainerprofiel')+
   line15('Referentieloon speler',cash(guide.reference),'Schatting per seizoen voor deze club en competitie')+
   (guide.affordability<1?line15('Draagkracht van de club',Math.floor(100*guide.affordability)+'%','Financiële ruimte beperkt het loonvoorstel'):'')+
   quiet('De club weegt ook de kwaliteit en reputatie van de trainer en de eigen financiële ruimte mee. Dit is geen bod. Je huidige contract blijft gelden.')+'</details>':'')+
  (a.next?'<h3>Volgend seizoen</h3>'+coachTerms21(a.next):'')+
  endContract21(choice,false)+
  (c&&!a.next&&!choice?.reason?'<div class="actions">'+(modWorldDeals.canTalk21(w,me())?btn('ct34:invite:'+w.club,'Verlenging bespreken','primary'):'')+
    (!w.jobOffer?.signed&&(choice?choice.canQuit:w.owner21?.active!==w.club)?
     actHC21('exit',w.club,w.finished?'Zelf vertrekken':a.resign?'Vertrek herroepen':'Opzeggen per seizoenseinde')+(!w.finished?btn('ct34:resign:'+w.club,'Direct opstappen','tiny'):''):'')+'</div>':'')+
  (!choice&&a.resign?quiet('Je vertrekt aan het einde van dit seizoen. Je krijgt geen ontslagvergoeding.'):'')+
  '<div class="actions">'+jump('Trainer','Opleidingen','Opleiding bespreken')+jump('Trainer','Vermogen','Persoonlijke rekening')+jump('Trainer','Vacatures','Vacatures')+'</div>')+
  panel('Contracthistorie',slice20(a.contracts,c=>line15(teamHC21(c.club),cash(c.pay),(c.ended<c.start?'Vóór ingang S'+c.start:'S'+(c.adjusted34||c.start)+' – S'+(c.ended||c.until))+' · '+esc(c.reason))))
}
function privateRoom21(){
 const a=modWorldDeals.syncCareer21(w),c=a.contract,hold=modWorldDeals.netOwner21?.(w)||{value:0,dividends:0,result:0};
 const pnl=modWorldDeals.equityResult21(w,hold);
 const net=a.cash+hold.value,points=[...a.years,[w.year,a.cash,hold.value,net]];
 const top=Math.max(1,...points.map(x=>x[3])),path=i=>points.map((row,k)=>(k?'L':'M')+(k*300/Math.max(1,points.length-1)).toFixed(2)+','+(88-80*row[i]/top).toFixed(2)).join(' ');
 const graph='<svg class="hcGraph21" role="img" aria-label="Ontwikkeling van je vermogen sinds de start van je loopbaan" viewBox="-3 0 306 95"><path stroke="#486580" d="M0 8H300M0 48H300M0 88H300"/><path d="'+path(2)+'" fill="none" stroke="#88acfa" stroke-width="2"/><path d="'+path(3)+'" fill="none" stroke="#78eac9" stroke-width="3"/><circle cx="300" cy="'+(88-80*net/top)+'" r="3" fill="#78eac9"/></svg>';
 return coachPanel346('Privévermogen','<div class="private10"><div class="privateHead10"><span>PRIVÉREKENING</span><strong>Seizoen '+w.year+'</strong></div><b>'+cash(a.cash)+'</b><small>Direct beschikbaar</small><div class="privateSplit10"><div><small>Clubbelangen</small><b>'+cash(hold.value)+'</b></div><div><small>Totaal geschat</small><b>'+cash(net)+'</b></div></div></div>'+
  modUiCoachFinance.render(w,'money')+salaryCard10(a)+
  '<div class="actions compare49">'+btn('save10:compare','Wat kan ik betalen?','primary')+'</div>'+savingsCard10(a)+
  '<div class="actions">'+jump('Trainer','Contract','Contract')+jump('Trainer','Investeringen','Mijn investeringen')+jump('Eigendom','Belangen','Clubeigendom')+'</div>'+
  '<details class="salaryGuide10 cf34"><summary>Vermogen en rendement</summary>'+graph+'<div class="hcLegend21"><b>Vermogen</b><span>Clubbelangen</span><small>S'+w.year+'</small></div>'+
  line15('Privéschuld','Geen','Je kunt privé geen geld lenen. Een clubtekort wordt niet van je rekening afgeschreven.')+
  line15('Waarde belangen',cash(hold.value),'Schatting, niet vrij opneembaar')+line15('Ontvangen dividend',cash(hold.dividends))+
  modUiCoachFinance.resultLine('Gerealiseerd',pnl.realised,'Verkoopresultaat en afgeschreven belangen')+modUiCoachFinance.resultLine('Ongerealiseerd',pnl.unrealised,'Resterende kostprijs '+cash(pnl.basis))+modUiCoachFinance.resultLine('Totaal resultaat',hold.result,'Inclusief dividend')+
  (c?line15('Kas '+teamHC21(c.club),cash(w.teams[c.club].cash),'Van de club. Buiten je eigen vermogen.','go15:Geld:Overzicht'):'')+'</details>'+
  '<details class="salaryGuide10"><summary>Loopbaaninkomsten · '+cash(a.earned)+'</summary>'+quiet('Bijgeschreven door je werkgevers sinds de start van je carrière.')+
  Object.entries(a.balance).map(([k,v])=>line15(esc(k),cash(v))).join('')+'</details>')+
 unpaidView22()+annualPrivate22(a)+panel('Rekeningoverzicht',slice20(a.entries,([year,day,label,amount,balance,club])=>line15(esc(label)+(club?' · '+teamHC21(club):''),(amount>0?'+':'')+cash(amount),dateHC21({year,day})+' · saldo '+cash(balance))))
}
function youthTerms49(){
 const {terms,existing}=modWorldDeals.youthPledge49(w),played=me().assignment?.count||0;
 return (existing?'De eerdere afspraak blijft gelden. ':'')+terms+'. Twee jonge spelers in één duel tellen twee keer.'+
  (played?' Ook de eerdere speelbeurten van dit seizoen tellen mee.':'');
}
function chairTopics(){
 const {topics21,brief24}=modWorldDeals;
 const ask=(k,label=topics21[k])=>actHC21('ask',k,label,'hcAsk21');
 const category=(label,items)=>'<h3>'+label+'</h3><div class="hcTopics21">'+items.join('')+'</div>';
 const explain=Object.keys(brief24).map(k=>ask(k));
 explain.push(jump('Trainer','Contract','Eigen contract','hcAsk21'));
 const names={reserve:'Ruimte voor aankopen',wages:'Ruimte voor loon',mandate:'Zelf spelers kiezen',project:'Jeugd kansen geven',solvency:'De kas bewaken'};
 const buildings=Object.keys(modWorldFacilities.buildings);
 const requests=Object.keys(topics21).filter(k=>!Object.hasOwn(brief24,k)&&!buildings.includes(k));
 return '<div class="chairTopics">'+category('Vraag de voorzitter',explain)+
  category('Doe een voorstel',requests.map(k=>ask(k,names[k])))+
  category('Vraag een investering',buildings.filter(k=>Object.hasOwn(topics21,k)).map(k=>ask(k)))+'</div>';
}
// Talks are newest first. An accepted or superseded offer is history.
// Keep terms of a former chair in Overleg for renegotiation only.
function chairOffers346(t,past){
 const current=x=>x.chair===t.board20.name&&(x.chairYear49==null||
  x.chairYear49===t.board20.year&&x.chairDay49===t.board20.day);
 const offers=past.filter(x=>x.answer==='Tegenvoorstel'&&x.year===w.year&&!w.finished&&
  past.find(v=>v.year===w.year&&v.key===x.key)===x);
 return {offers,current};
}
function chairRoom21(){
 if(w.unemployed20)return panel('Bestuur',quiet('Je hebt nog geen club.'));
 const a=modWorldDeals.syncCareer21(w),t=me(),r=boardReport(w),e=modWorldDeals.careerSupport21(w,t),finance=budgetForecast(w,t);
 const own=w.owner21?.active===w.club;
 const pending=a.promises.filter(p=>p.club===w.club),past=a.talks.filter(x=>x.club===w.club),due=a.invite;
 const pendingReply=x=>x.due!=null&&x.year===w.year&&!x.closed;
 const {offers,current}=chairOffers346(t,past);
 const waiting=past.filter(pendingReply).map(x=>'<article class="chairAnswer"><small>'+esc(modWorldDeals.topics21[x.key])+' · '+esc(x.chair)+'</small><p>'+
  esc(x.request37?.type&&x.text?x.text.replace('Op dag '+x.due+' hoor je ons besluit.','Op '+dateLabel(w,x.due)+' hoor je ons besluit.'):
   'Op '+dateLabel(w,x.due)+' bespreekt het bestuur je verzoek van '+dateLabel(w,x.day)+'.')+'</p>'+reasons49(x)+subject49(x)+'</article>').join('');
 const ready=offers.map(x=>'<article class="chairAnswer"><small>'+esc(modWorldDeals.topics21[x.key])+' · Tegenvoorstel van '+esc(x.chair)+' · '+dateLabel(w,x.day)+'</small><p>'+
  esc((x.key==='project'&&!x.text?.includes('speelbeurt')?youthTerms49()+' ':'')+x.text)+'</p>'+reasons49(x)+subject49(x)+
   (current(x)?actHC21('approve',x.key,'Ik accepteer de voorwaarde','primary'):
    quiet('De voorzitter is gewisseld. Bespreek het voorstel opnieuw.')+actHC21('ask',x.key,'Opnieuw bespreken'))+'</article>').join('');
 const respond=(key,label,terms)=>actHC21('answer',key,'<b>'+label+'</b><small>'+terms+'</small>','chairChoice');
 const invite=due?'<article class="chairAnswer"><small>De voorzitter vraagt</small><p>'+esc(due.text)+'</p>'+subject49(due)+
  (due.topic==='future'?jump('Trainer','Contract','Bespreek verlenging'):'')+
  (due.topic==='deficit'?'':respond('project','Ik geef de jeugd een kans',esc(youthTerms49())))+
  respond('solvency','Ik bewaak de kas','Na de jaarafrekening en achterstallige lonen blijft minstens € 0 over')+
  (due.topic==='deficit'?'':respond('mandate','Ik wil zelf spelers kiezen','Bij akkoord beloof je het hoofddoel te halen'))+
  actHC21('answer','hold','Ik wil nu niets toezeggen','chairChoice')+'</article>':'';
 const details='<div class="chairIdentity">'+crest(t)+'<div><b>'+esc(t.board20.name)+'</b><small>'+teamHC21(w.club)+' · '+esc(modWorldDeals.vision20(t.board20))+'</small></div></div>'+
  '<div class="chairFacts"><div>Vertrouwen<b>'+r.trust+'/100</b></div><div>Kas einde seizoen<b>'+modUiShared.shortEstimate(finance.closing)+'</b></div></div>';
 const archived=own||w.finished?past:past.filter(x=>!pendingReply(x)&&!offers.includes(x));
 const history=archived.length&&slice20(archived,x=>'<article class="chairHistory"><small>'+dateHC21(x)+' · '+esc(x.chair)+'</small><h3>'+esc(modWorldDeals.topics21[x.key]||'Overleg')+'</h3>'+
  '<b>'+esc(x.answer)+'</b><p>'+esc(x.text)+'</p>'+reasons49(x)+subject49(x)+
  (x.key==='retain'&&x.answer==='Akkoord'&&x.year===w.year?jump('Geld','Contracten','Naar contracten'):'')+'</article>');
 const promises=pending.map(x=>{
  if(x.key==='project'){
   const progress=(x.carried||0)+r.plan.count;
   return line15('Jeugdafspraak',esc(x.result||(Number.isInteger(x.value)?progress+' van '+x.value:'Lopend')),esc(modWorldDeals.youthPledge49(w,x).terms)+'.'+
    (x.result?'':' De leeftijd op de wedstrijddag telt. Twee jonge spelers in één duel tellen twee keer.'));
  }
  return line15(esc(x.terms),esc(x.result||'Lopend'),'Tot en met seizoen '+esc(x.until)+
   (x.closing45?' · Eindsaldo '+cash(x.closing45.cash)+' · Openstaand loon '+cash(x.closing45.due)+' · Over '+cash(x.closing45.net):''));
 }).join('');
 return panel('Overleg met de voorzitter',details+
  (own?quiet('Je bezit de meerderheid. Laat een onafhankelijk bestuur over je eigen beloning beslissen.'):w.finished?jump('Trainer','Contract','Contract en toekomst'):ready+invite+waiting)+
  (promises?'<h3 id="chairPledges49" tabindex="-1">Afspraken</h3>'+promises:'')+
  (!w.finished?'<h3>Trainersopleiding</h3>'+
   quiet(own?'Bepaal zelf wat je club bijdraagt aan de kosten en wie de training overneemt.':
    w.education49?.people.me?.invitation?.club===t.id?'De directie heeft een opleiding voorgesteld.':'Bespreek lesgeld en vrije lesdagen met het bestuur.')+
   jump('Trainer','Opleidingen','Bekijk opleidingen'):'')+
  (!own&&!w.finished?chairTopics():'')+
  quiet('Bij aankopen mag '+Math.round(100*e.room)+'% van de kas die overblijft meetellen voor toekomstige lonen.'))+
  (history?panel('Gespreksverslag',history):'');
}
function chairRequest(key,caption,build,players){
 const t=me(),q=modWorldDeals,question=q.brief24[key];
 const paid=key==='assistant'&&q.careerSupport21(w,t).scout;
 const cost=key==='assistant'?Math.max(1,Math.round(budgetForecast(w,t).income*.009)):build?.cost;
 const request={reserve:'Mogen we meer van de kas gebruiken voor aankopen?',wages:'Kunnen we meer ruimte maken voor spelerslonen?',assistant:'Kunnen we tot de zomer een extra scout inschakelen?',retain:'Kunnen we meer loon bieden om een speler te houden?',solvency:'Ik wil geld opzijzetten voor de jaarafrekening.',goal:'Kunnen we het hoofddoel van dit seizoen aanpassen?',project:'Ik wil jonge spelers vaker laten meedoen.',mandate:'Kan ik meer zelf beslissen over aankopen?',policy:'Ik wil graag een andere koers bespreken.'};
 const terms={reserve:'De clubkas blijft gelijk. De club mag een groter deel gebruiken om toekomstige lonen te dekken.',wages:'Je vraagt om meer ruimte binnen de bestaande clubkas.',assistant:'De club betaalt bij akkoord. De assistent versnelt nieuwe opdrachten tot de zomer. Lopende reizen houden hun prijs en datum.',retain:'Bij akkoord beloof je het contract te verlengen en de speler bij de club te houden.',solvency:q.cashPledge45,goal:'Je vraagt om een lichter doel vanwege blessures of financiële problemen.',project:key==='project'?youthTerms49():'',mandate:'In ruil beloof je het hoofddoel te halen. Bij een tegenvoorstel lees je eerst de nieuwe voorwaarde.'};
 if(paid){
  const amount=t.scoutStaff49?.amount;
  modal(caption,'<p>'+(amount?'De club heeft '+cash(amount)+' betaald. ':'De club heeft al betaald. ')+'De assistent werkt hier tot de zomer, ook na een trainerswissel. Lopende reizen houden hun prijs en datum.</p>'+btn('close','Sluiten'));
  return
 }
 const comparison=key==='assistant'?'<p>Een nieuw individueel rapport duurt nu '+quantity(talent29.route49(t,null,true,false).days,'dag','dagen')+' en met hulp '+quantity(talent29.route49(t,null,true,true).days,'dag','dagen')+'. Het aantal gelijktijdige opdrachten blijft '+talent29.capacity42(t)+'.</p>':'';
 const amount=w.private21.contract?.bonus||0;
 const kind=question?'Vraag zonder verplichtingen':key==='policy'?'Koers bespreken':
  ['project','solvency','retain','mandate'].includes(key)?'Belofte bij akkoord':'Verzoek aan de voorzitter';
 if(key==='goal'){
  const target=boardReport(w).goals[0].label;
  terms.goal+=' Je huidige doel is ‘'+target+'’. Bij akkoord verandert ook de voorwaarde voor '+
   (amount?'je doelpremie van '+cash(amount)+'. Het bedrag blijft gelijk.':'de bestuursbeoordeling. Je hebt geen aparte doelpremie.');
 }
 const detail=build?(build.reason||'Bouwtijd '+quantity(build.days,'dag','dagen')+'. Bij akkoord begint het werk direct.'):terms[key];
 const proposal=question||request[key]||'Kunnen we investeren in '+caption.toLowerCase()+'?';
 const costLine=cost&&!build?.reason?'<div class="chairCost"><small>Eenmalig uit de clubkas</small><b>'+cash(cost)+'</b></div>':'';
 const choose=key==='retain'?empty15(players.map(p=>actHC21('keep',p.id,esc(p.name),'chairChoice')).join(''),'Er loopt geen eigen contract af.'):
  build?.reason?'':actHC21('discuss',key,question?'Stel deze vraag':'Leg dit voorstel voor','primary');
 modal(caption,'<section class="chairRequest"><div class="chairIdentity">'+crest(t)+'<div><b>'+esc(t.board20.name)+'</b><small>Voorzitter · '+teamHC21(t.id)+'</small></div></div>'+
  '<h3>'+kind+'</h3><div class="thread31">'+bubble31('Jij',proposal,true)+'</div>'+costLine+(detail?'<p>'+esc(detail)+'</p>':'')+comparison+choose+btn('close','Ik denk er nog over na')+'</section>');
}
async function careerClick21(k,v){
 const d=$('#sheet'),a=modWorldDeals.syncCareer21(w),t=w.teams[v],q=modWorldDeals;
 const persist=async()=>{await saveWorld(w);d.close();render()};
 if(k==='exit'){
  if(v!==w.club||a.contract?.club!==v||a.next||w.jobOffer?.signed||!w.finished&&w.owner21?.active===v||w.unemployed20)return true;
  if(w.finished)return careerAction('quit20');
  a.resign=!a.resign;await persist();return true
 }
 if(k==='agreements'){
  if(d.open)d.close();
  const heading=$('#chairPledges49');heading?.focus();heading?.scrollIntoView({block:'center'});
  return true;
 }
 if(k==='ask'){
  const caption=q.topics21[v],build=modWorldFacilities.buildingProposal(w,me(),v),players=me().roster.filter(p=>p.contract===1&&!p.loan);
  if(!caption)return true;
  chairRequest(v,caption,build,players);return true
 }
 if(['discuss','keep','approve','answer'].includes(k)){
  if(k==='answer'&&!a.invite)return true;
  let r;
  if(k==='answer'&&v==='hold'){r=q.roomMsg21(w,a.invite.topic,'Geen extra verplichting aangegaan.','Besproken');delete a.invite}
  else{
   r=q.askChair21(w,k==='keep'?'retain':v,k==='keep'?v:'',k==='approve');
   if(k==='answer'&&a.invite&&r.answer==='Tegenvoorstel')a.invite.proposal24=v;
   if((k==='answer'||k==='approve'&&a.invite?.proposal24===v)&&a.invite&&!r.error&&r.answer==='Akkoord'){q.roomMsg21(w,a.invite.topic,a.invite.text,'Besproken');delete a.invite}
  }
  if(r.error){modal('Overleg',quiet(r.error));return true}
  await persist();modal(me().board20.name,'<div class="thread31">'+bubble31('Jij',k==='answer'&&v==='hold'?'Ik wil nu niets toezeggen.':k==='discuss'&&q.brief24[v]||q.topics21[k==='keep'?'retain':v]||'Ons overleg',true)+bubble31(r.answer,r.text)+'</div>'+reasons49(r)+subject49(r)+(v==='futurePlan'?jump('Trainer','Contract','Contract bekijken'):v==='squadPlan'?jump('Selectie','Rollen','Speeltijd bekijken'):'')+(r.answer==='Tegenvoorstel'?actHC21('approve',v,'Voorwaarde accepteren','primary'):'')+actHC21('close','','Terug naar overleg'));return true
 }
 if(k==='close'){d.close();go15('Bestuur','Overleg');return true}
 return true
}

// The subpages share one compact club-tinted masthead. The coach profile
// keeps its own identity banner, including when opened from a different club.
function coachPanel346(title,body,cls='',art=12){
 return '<section class="panel coachPage346 '+cls+'"><h2><span>'+esc(title)+'</span>'+picture346(art)+'</h2>'+body+'</section>';
}
function trainer15(){
 if(['Aanbod','Sollicitaties','Gesprekken','Vacatures'].includes(page15))return modUiCoachTalk.list(w,page15,coachPanel346);
 if(page15==='Ranglijst')return coachPanel346('Trainersranglijst',modUiCoachRecord.ranking(w),'',14);
 if(page15==='Investeringen')return modUiCoachFinance.render(w,'shares');
 if(page15==='Loopbaan')return panel('Loopbaan',cabinet32.profile('me','Loopbaan')+(w.jobHistory||[]).map(x=>line15(esc(x.from?name(x.from):'Zonder club')+' → '+esc(x.to?name(x.to):'Zonder club'),'S'+x.year,esc(x.detail||x.reason))).join(''));
 return panel('Trainersprofiel',cabinet32.profile('me')+contractOffer(w)+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen','tiny'));
}
function closingMoment49(t,result){
 const rank=result.place?(result.contested?'Plaats '+result.place:'Zonder tegenstander'):'Geen eindplaats';
 const icons={title:'cup',cup:'cup',up:'up',down:'up'};
 const awards=result.moments.map(({kind,text})=>{
  if(kind==='europe'){
   const check=new Date(epoch16({year:w.year+1})+(modWorldCompetitions.cupDays[0]-1)*86400000)
    .toLocaleDateString('nl-NL',{day:'numeric',month:'long',timeZone:'UTC'});
   return jump('Competities','Coëfficiënten',ico('world')+'<span><b>'+esc(text)+'</b>'+
    '<span>Inschrijving op '+esc(check)+' vereist</span></span>'+ico('next'),'end-europe');
  }
  return '<p class="end-'+kind+'">'+ico(icons[kind])+
   '<span>'+esc(text).replace(/\bDivisie (\d+)\b/g,'Divisie&nbsp;$1').replace('Landskampioen','Lands<wbr>kampioen')+'</span></p>';
 }).join('');
 return '<section class="moment31 finish49" style="--colour49:'+modUiPrestige.color(t)+'">'+
  '<header>'+crest(t)+'<div><small>Seizoen '+w.year+' afgerond</small><h2>'+esc(t.name)+'</h2>'+
  '<div class="rank49">'+esc(divName(t.division))+' · '+rank+'</div></div></header>'+awards+'</section>';
}
function closingCash49(t,trust){
 const book=t.ledger?.year===w.year?t.ledger:null;
 const opening=book?book.opening:t.opening;
 const difference=Number.isFinite(opening)&&Number.isFinite(t.cash)?modWorldFinance.round9(t.cash-opening):null;
 const row=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
 // The last match precedes the settlement. Use the same recorded balances
 // as Geld. An older career can lack the opening balance altogether.
 return '<div class="endStats49">'+(trust==null?'':row('Vertrouwen bestuur',trust+'/100'))+
  row('Clubkas nu',modUiShared.cashSum49(t.cash))+
  (difference==null?'':row('Sinds de seizoensstart',modUiShared.cashSum49(difference,true)))+'</div>'+
  (book?'':quiet('De jaarafrekening volgt als je doorgaat.'));
}
function closing15(){
 const t=me(),r=boardReport(w),result=modUiCompetitionGuide.closing49(w,t,r.move);
 const review=closingCash49(t,r.trust);
 const europe=!result.ticket&&result.detail?'<div class="endEurope49">'+quiet(result.detail)+jump('Competities','Coëfficiënten','Bekijk Europese plaatsen')+'</div>':'';
 const choice=modWorldJobs.closingChoice49(w,r);
 const jobs=jump('Trainer','Vacatures','Vacatures')+(choice.canQuit?btn('quit20','Zelf vertrekken','tiny'):'');
 const injured=t.roster.filter(p=>p.injuredUntil>w.day);
 const national=Object.entries(w.winners).filter(([,id])=>w.coach&&id===w.coach&&id!==w.club).map(([k])=>line15(ico('cup')+esc(k),'Winnaar')).join('');
 const next=choice.signed?'Begin bij nieuwe club':choice.reason?'Verder na ontslag':
  choice.expires||choice.resigned?'Verder zonder club':'Start voorbereiding';
 return closingMoment49(t,result)+panel('Naar seizoen '+(w.year+1),
  seasonBreak49(w.day,true)+endContract21(choice)+
  '<div class="endActions49">'+btn('season',next,'primary')+jobs+'</div>','endNext49')+
  panel('Seizoen '+w.year+' in cijfers',review+'<div class="endLinks49">'+jump('Bestuur','','Beoordeling')+jump('Geld','','Financiën')+'</div>'+europe+national,'endReview49')+
  (injured.length?panel('Revalidatie',injured.map(p=>line15(esc(p.name),'',esc(modWorldTraining.health21.advice(w,t,p).estimate))).join('')):'');
}
