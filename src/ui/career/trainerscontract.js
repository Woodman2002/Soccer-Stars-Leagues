const actHC21=(k,v,label,cls='tiny')=>btn('career21:'+k+':'+v,label,cls);
const teamHC21=id=>esc(w.teams[id]?.name||name(id));
const dateHC21=(r)=>'S'+r.year+' · '+dateLabel({year:r.year},r.day);
const moneyHC21=n=>cash(n||0);
function coachTerms21(c){return modUiCoachTalk.summary(w,c)}
function endContract21(){
 const a=w.private21,c=a?.contract;
 if(!c||a.next||c.until>w.year||w.unemployed20)return '';
 const renewed=c.extend&&boardReport(w).trust>=35-Math.round(me().board20.patience*6);
 return '<div class="hcNote21">'+quiet(renewed?'De directie licht de optie voor één seizoen als je blijft.':'Je contract loopt af. Zonder nieuwe overeenkomst begin je straks zonder club.')+jump('Trainer','Contract','Mijn contract')+'</div>'
}
function contractRoom21(){
 const a=modWorldDeals.syncCareer21(w),c=a.contract,t=c&&w.teams[c.club];
 const guide=t&&modWorldDeals.salaryGuide10(w,t),next=t&&modWorldDeals.nextSalary10(w,c);
 return panel('Mijn contract',coachTerms21(c)+
  (t?modUiLicensing.scale11(c.pay)+line15('Salaris ontvangen',cash(modWorldDeals.receivedSalary10(w,t)),'Dit seizoen van '+esc(t.name)+' · inclusief betaalde achterstanden')+
   (next?line15('Volgende termijn',cash(next.amount),'Gepland voor '+dateLabel(w,next.day)+' als de clubkas het toelaat'):'')+
   quiet('De club betaalt wekelijks. Een seizoen telt 52 loonweken op de verkorte spelkalender. De termijn is je jaarsalaris gedeeld door 52, afgerond op hele euro’s. Premies volgen bij de seizoensafsluiting.')+
   '<details class="salaryGuide10"><summary>Hoe ontstaat een nieuw loonvoorstel?</summary>'+line15('Indicatie nieuw jaarsalaris',cash(guide.pay),'Huidig clubniveau en trainerprofiel')+
   line15('Referentieloon speler',cash(guide.reference),'Schatting per seizoen voor deze club en competitie')+
   (guide.affordability<1?line15('Draagkracht van de club',Math.floor(100*guide.affordability)+'%','Financiële ruimte beperkt het loonvoorstel'):'')+
   quiet('De club weegt ook de kwaliteit en reputatie van de trainer en de eigen financiële ruimte mee. Dit is geen bod. Je huidige contract blijft gelden.')+'</details>':'')+
  (a.next?'<h3>Volgend seizoen</h3>'+coachTerms21(a.next):'')+
  (c&&!a.next?'<div class="actions">'+(modWorldDeals.canTalk21(w,me())?btn('ct34:invite:'+w.club,'Verlenging bespreken','primary'):'')+
    (!w.jobOffer?.signed&&w.owner21?.active!==w.club?
     actHC21('exit',w.club,w.finished?'Vertrek bevestigen':a.resign?'Vertrek herroepen':'Opzeggen per seizoenseinde')+(!w.finished?btn('ct34:resign:'+w.club,'Direct opstappen','tiny'):''):'')+'</div>':'')+
  (a.resign?quiet('Je vertrekt aan het einde van dit seizoen. Je krijgt geen ontslagvergoeding.'):'')+
  '<div class="actions">'+jump('Trainer','Vermogen','Persoonlijke rekening')+jump('Trainer','Vacatures','Vacatures')+'</div>')+
  panel('Contracthistorie',slice20(a.contracts,c=>line15(teamHC21(c.club),cash(c.pay),(c.ended<c.start?'Vóór ingang S'+c.start:'S'+(c.adjusted34||c.start)+' – S'+(c.ended||c.until))+' · '+esc(c.reason))))
}
function privateRoom21(){
 const a=modWorldDeals.syncCareer21(w),c=a.contract,hold=modWorldDeals.netOwner21?.(w)||{value:0,dividends:0,result:0};
 const pnl=modWorldDeals.equityResult21(w,hold);
 const net=a.cash+hold.value,points=[...a.years,[w.year,a.cash,hold.value,net]];
 const top=Math.max(1,...points.map(x=>x[3])),path=i=>points.map((row,k)=>(k?'L':'M')+(k*300/Math.max(1,points.length-1)).toFixed(2)+','+(88-80*row[i]/top).toFixed(2)).join(' ');
 const graph='<svg class="hcGraph21" role="img" aria-label="Ontwikkeling van je vermogen sinds de start van je loopbaan" viewBox="-3 0 306 95"><path stroke="#486580" d="M0 8H300M0 48H300M0 88H300"/><path d="'+path(2)+'" fill="none" stroke="#88acfa" stroke-width="2"/><path d="'+path(3)+'" fill="none" stroke="#78eac9" stroke-width="3"/><circle cx="300" cy="'+(88-80*net/top)+'" r="3" fill="#78eac9"/></svg>';
 return panel('Privévermogen','<div class="private10"><div class="privateHead10"><span>PRIVÉREKENING</span><strong>Seizoen '+w.year+'</strong></div><b>'+cash(a.cash)+'</b><small>Direct beschikbaar</small><div class="privateSplit10"><div><small>Clubbelangen</small><b>'+cash(hold.value)+'</b></div><div><small>Totaal geschat</small><b>'+cash(net)+'</b></div></div></div>'+
  modUiCoachFinance.render(w,'money')+salaryCard10(a)+savingsCard10(a)+
  '<div class="actions">'+jump('Trainer','Contract','Contract')+jump('Trainer','Investeringen','Mijn investeringen')+jump('Eigendom','Belangen','Clubeigendom')+'</div>'+
  '<details class="salaryGuide10"><summary>Vermogen en rendement</summary>'+graph+'<div class="hcLegend21"><b>Vermogen</b><span>Clubbelangen</span><small>S'+w.year+'</small></div>'+
  line15('Waarde belangen',cash(hold.value),'Schatting, niet vrij opneembaar')+line15('Ontvangen dividend',cash(hold.dividends))+
  line15('Gerealiseerd',cash(pnl.realised),'Verkoopresultaat en afgeschreven belangen')+line15('Ongerealiseerd',cash(pnl.unrealised),'Resterende kostprijs '+cash(pnl.basis))+line15('Totaal resultaat',cash(hold.result),'Inclusief dividend')+
  (c?line15('Kas '+teamHC21(c.club),cash(me().cash),'Van de club. Buiten je eigen vermogen.','go15:Geld:Overzicht'):'')+'</details>'+
  '<details class="salaryGuide10"><summary>Loopbaaninkomsten · '+cash(a.earned)+'</summary>'+quiet('Bijgeschreven door je werkgevers sinds de start van je carrière.')+
  Object.entries(a.balance).map(([k,v])=>line15(esc(k),cash(v))).join('')+'</details>')+
 unpaidView22()+annualPrivate22(a)+panel('Rekeningoverzicht',slice20(a.entries,([year,day,label,amount,balance,club])=>line15(esc(label)+(club?' · '+teamHC21(club):''),(amount>0?'+':'')+cash(amount),dateHC21({year,day})+' · saldo '+cash(balance))))
}
function chairRoom21(){
 if(w.unemployed20)return panel('Bestuur',quiet('Je hebt nog geen club.'));
 const a=modWorldDeals.syncCareer21(w),t=me(),r=boardReport(w),e=modWorldDeals.careerSupport21(w,t),finance=budgetForecast(w,t);
 const own=w.owner21?.active===w.club;
 const pending=a.promises.filter(p=>p.club===w.club),past=a.talks.filter(x=>x.club===w.club),due=a.invite;
 const group24=brief=>Object.entries(modWorldDeals.topics21).filter(([k])=>Object.hasOwn(modWorldDeals.brief24,k)===brief).map(([k,label])=>actHC21('ask',k,label,'hcAsk21')).join('');
 const links=group24(true)+jump('Trainer','Contract','Eigen contract','hcAsk21')+'</div><h3>Verzoeken en afspraken</h3><div class="hcTopics21">'+group24(false);
 const invite=due?'<div class="hcNote21"><h3>'+esc(t.board20.name)+'</h3>'+quiet(due.text)+'<div class="actions">'+
  (due.topic==='future'?jump('Trainer','Contract','Bespreek verlenging'):'')+
  (due.topic==='deficit'?'':actHC21('answer','project','Jeugd kansen geven'))+actHC21('answer','solvency','Kas bewaken')+(due.topic==='deficit'?'':actHC21('answer','mandate','Mandaat aanvragen'))+actHC21('answer','hold','Geen toezegging')+'</div></div>':'';
 return panel('Overleg met de voorzitter','<div class="hcHero21"><small>'+teamHC21(w.club)+'</small><h3>'+esc(t.board20.name)+'</h3>'+esc(modWorldDeals.vision20(t.board20))+'</div>'+
 stats15(['Vertrouwen',r.trust+'/100'],['Prognose',amount15(finance.closing)],['Kasdekking',Math.round(100*e.room)+'%'])+
 quiet('Bij een nieuwe aankoop mag dit deel van de resterende kas toekomstige lonen dekken.')+
 (own?'':quiet(modWorldDeals.cashPledge45))+
 (own?quiet('Je bezit de meerderheid. Laat een onafhankelijk bestuur over je eigen beloning beslissen.'):w.finished?jump('Trainer','Contract','Contract en toekomst'):invite+'<h3>Wat wil je bespreken?</h3><details class="boardChoice31" open><summary>Advies en beoordeling</summary><div class="hcTopics21">'+group24(true)+jump('Trainer','Contract','Eigen contract','hcAsk21')+'</div></details><details class="boardChoice31"><summary>Verzoeken en afspraken</summary><div class="hcTopics21">'+group24(false)+'</div></details>'))+
 panel('Afspraken',empty15(pending.slice(0,8).map(x=>line15(esc(x.terms),esc(x.result||'Lopend'),'Tot en met S'+x.until+(x.closing45?' · Eindsaldo '+cash(x.closing45.cash)+' · Openstaand loon '+cash(x.closing45.due)+' · Over '+cash(x.closing45.net):''))).join(''),'Geen open afspraken.'))+
 panel('Gespreksverslag',slice20(past,x=>line15(esc(modWorldDeals.topics21[x.key]||x.chair),esc(x.answer),dateHC21(x)+' · '+esc(x.text))+
 (x.answer==='Tegenvoorstel'&&x.year===w.year&&!w.finished&&past.find(v=>v.key===x.key)===x?actHC21('approve',x.key,'Voorwaarde accepteren'):'')+
 (x.key==='retain'&&x.answer==='Akkoord'&&x.year===w.year?jump('Geld','Contracten','Naar contracten'):'')))
}
async function careerClick21(k,v){
 const d=$('#sheet'),a=modWorldDeals.syncCareer21(w),t=w.teams[v],q=modWorldDeals;
 const persist=async()=>{await saveWorld(w);d.close();render()};
 if(k==='exit'&&!a.next&&!w.jobOffer?.signed){
  if(w.finished)return careerAction('quit20');
  a.resign=!a.resign;await persist();return true
 }
 if(k==='ask'){
  const caption=q.topics21[v],build=modWorldFacilities.buildingProposal(w,me(),v),players=me().roster.filter(p=>p.contract===1&&!p.loan);
  if(!caption)return true;
  const details={reserve:'Een groter deel van de kas mag toekomstige loonkosten dekken na een aankoop.',wages:'Vraag extra ruimte om een hoger spelersloon te kunnen dragen.',assistant:'Huur een assistent in tot de zomer. Kost '+cash(Math.max(1,Math.round(budgetForecast(w,me()).income*.009)))+'.',retain:'Vraag extra loonruimte voor een speler met een aflopend contract.',solvency:'Reserveer meer kasgeld. '+q.cashPledge45,goal:'Vraag om een lichter primair doel bij blessures of financiële problemen.',project:'Beloof in twee seizoenen zes officiële speelbeurten voor de jeugd.',mandate:'Vraag ruimte voor eigen aankopen in ruil voor het halen van het hoofddoel.',policy:'Laat de voorzitter weten dat je een andere koers wilt.'};
  modal(caption,'<div class="thread31">'+bubble31(me().board20.name,'Wat wil je voorstellen?')+'</div>'+quiet(build?(build.reason||'Investering '+cash(build.cost)+' · bouwtijd '+quantity(build.days,'dag','dagen')+'. Bij akkoord start de bouw direct.'):q.brief24[v]||details[v])+
   (v==='retain'?empty15(players.map(p=>actHC21('keep',p.id,esc(p.name))).join(''),'Er loopt geen eigen contract af.'):build?.reason?'':actHC21('discuss',v,'Aan de voorzitter voorleggen','primary')));return true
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
  await persist();modal(me().board20.name,'<div class="thread31">'+bubble31('Jij',k==='answer'&&v==='hold'?'Ik wil nu niets toezeggen.':q.topics21[k==='keep'?'retain':v]||'Ons overleg',true)+bubble31(r.answer,r.text)+'</div>'+(v==='futurePlan'?jump('Trainer','Contract','Contract bekijken'):v==='squadPlan'?jump('Selectie','Rollen','Speeltijd bekijken'):'')+(r.answer==='Tegenvoorstel'?actHC21('approve',v,'Voorwaarde accepteren','primary'):'')+actHC21('close','','Terug naar overleg'));return true
 }
 if(k==='close'){d.close();go15('Bestuur','Overleg');return true}
 return true
}

function trainer15(){
 if(['Aanbod','Sollicitaties','Gesprekken','Vacatures'].includes(page15))return modUiCoachTalk.list(w,page15);
 if(page15==='Ranglijst')return modUiCoachRecord.ranking(w);
 if(page15==='Investeringen')return modUiCoachFinance.render(w,'shares');
 if(page15==='Loopbaan')return panel('Loopbaan',cabinet32.profile('me','Loopbaan')+(w.jobHistory||[]).map(x=>line15(esc(x.from?name(x.from):'Zonder club')+' → '+esc(x.to?name(x.to):'Zonder club'),'S'+x.year,esc(x.detail||x.reason))).join(''));
 return panel('Trainersprofiel',cabinet32.profile('me')+contractOffer(w)+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen','tiny'));
}
function closing15(){
 const t=me(),r=boardReport(w),b=budgetForecast(w,t);
 const rank31=w.pyramid[t.country][t.division].indexOf(t.id)+1;
 const big31=r.move.up?'Sportieve promotie':r.move.down?'Sportieve degradatie':rank31===1&&t.division===0?'Landskampioen':Object.values(w.winners).includes(t.id)?'Prijs gewonnen':r.move.europe?'Europees ticket':'';
 return (big31?moment31(t,'Seizoen '+w.year,big31):'')+panel('Seizoen '+w.year+' afgerond',stats15([divName(t.division),'#'+(w.pyramid[t.country][t.division].indexOf(t.id)+1)],['Vertrouwen',r.trust],['Prognose',amount15(b.closing-(t.opening??t.cash))])+
 '<h3>'+(r.move.up?'Sportieve promotie':r.move.down?'Sportieve degradatie':'Plaats behouden')+(r.move.europe?' · Europees ticket':'')+'</h3>'+
 endContract21()+quiet('Na de licentiecontrole begint de voorbereiding. De seizoenspauze telt voor 28 dagen herstel.')+
 me().roster.filter(p=>p.injuredUntil>w.day).map(p=>line15(esc(p.name),'Revalidatie',esc(modWorldTraining.health21.advice(w,me(),p).estimate))).join('')+
 Object.entries(w.winners).filter(([title,id])=>id===w.club||id===w.coach).map(([k])=>line15(ico('cup')+esc(LEAGUE[k]?'Nationale beker':k),'Winnaar')).join('')+
 (dismissal(w)?quiet(dismissal(w)):'')+'<div class="actions">'+btn('season',dismissal(w)&&!w.jobOffer?.signed?'Verder na ontslag':'Start voorbereiding','primary')+jump('Trainer','Vacatures','Vacatures')+jump('Bestuur','','Beoordeling')+jump('Geld','','Financiën')+(w.jobOffer?.signed||w.private21?.next?'':btn('quit20','Verder zonder club','tiny'))+'</div>','accent');
}
