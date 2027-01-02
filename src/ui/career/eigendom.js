let ownerSelected21='',ownerCountry21='',ownerNote21='',ownerStaff21='';
// A founding number is local to one career. Archived films use the
// short club record, whereas a live match still carries the full club.
const localClubs49=new Set();
function ownerMoney49(id,title,amount,min=0){
 return label(title+' (€)','<input id="own'+id+'21" data-euros49 type="number" step="1000" min="'+min+'" required inputmode="numeric" value="'+(amount*1000)+'">');
}
function ownerLogos21(){
 for(const id of localClubs49)delete byId[id];
 localClubs49.clear();
 for(const id of [...(w.owner21?.foundings||[]),...(w.applicants11||[])]){
  const t=w.teams[id]||w.defunct22?.[id];if(!t?.founded21&&!t?.applicant11)continue;
  const n=Number(id.slice(1));
  const logo=emblem22(t.founded21||{short:t.short,colour:['#1459ac','#862c50','#176650','#552491','#b3411b'][n%5],trim:n%2?'#ffffff':'#ffdf95',shape:['Schild','Rond','Ruit'][n%3],mark:['Bal','Ster','Kroon','Ruit'][n%4],pattern:['Banen','Dwars','Helften','Diagonaal'][n%4]});
  const card={id,name:t.name,country:t.country,logo};
  if(t.founded21){
   const {colour,trim,away,awayTrim42,pattern,awayPattern42}=t.founded21;
   card.founded21={colour,trim,away,awayTrim42,pattern,awayPattern42};
  }
  byId[id]=card;localClubs49.add(id);t.logo=logo;
 }
}
const ownBtn21=(k,text,primary=false)=>btn('own21:'+k,text,primary?'primary':'tiny');
function closingTerms44(){
 return quiet('Bij een tekort na de laatste betaling mag het bestuur bouwprojecten stoppen of voorzieningen verkopen. Ook het stadion kan worden verkocht. De club verhuist dan naar een gehuurd sportpark.')+
  quiet('Je privégeld blijft buiten bereik. De toestemming geldt alleen voor de afsluiting van seizoen '+w.year+'. De bond beoordeelt daarna de licentie.');
}
function checkClosing44(action,choice,id){
 const t=w.teams[w.owner21?.active],G=modWorldFacilities;
 if(!G.closingOwner44(w,t))return !choice;
 const sheet=$('#sheet'),off=t.policy21.recovery44!==w.year;
 if(choice){
  if(!['permit44','decline44'].includes(choice)||!sheet.open||!$('#sheet .closing44')||
     id!==t.id||sheet.dataset.closing44!==JSON.stringify([w.id,w.year,t.id,action,off]))return false;
  if(!G.closingMandate44(w,t,choice==='permit44'))return false;
  sheet.close();
  return true;
 }
 const forecast=modWorldFinance.budgetForecast(w,t);
 if(forecast?.prudent29>=0&&t.cash>=(t.playerDue11||0)+(t.salaryDue22||0))return true;
 modal('Mogelijk tekort bij de jaarafrekening','<section class="closing44">'+line15(esc(t.name),cash(t.cash),'Huidige clubkas')+
  (forecast?line15('Voorzichtige raming',cash(forecast.prudent29),'Na de laatste betalingen'):'')+
  quiet(off?'Je hebt nog geen toestemming gegeven.':'Je gaf eerder toestemming. Je kunt die nog intrekken.')+
  closingTerms44()+'<div class="actions">'+btn(action+':permit44:'+t.id,'Toestaan en seizoen afsluiten')+
  btn(action+':decline44:'+t.id,'Zonder toestemming afsluiten')+btn('close','Terug')+'</div></section>');
 sheet.dataset.closing44=JSON.stringify([w.id,w.year,t.id,action,off]);
 return false;
}
function ownerClosing49(t){
 // The owner may be registered under a different former employer.
 const result=modUiCompetitionGuide.closing49(w,t,modWorldBoard.projected(w,t));
 const destination=w.jobOffer?.signed&&w.teams[w.jobOffer.id];
 const next=modWorldDeals.ownerOnly21(w)?
  (destination?quiet('Je hebt als trainer getekend bij '+destination.name+'.'):'')+
  '<div class="endActions49">'+btn('season',destination?'Begin bij nieuwe club':'Start voorbereiding','primary')+'</div>':
  jump('Overzicht','','Naar de seizoensafsluiting','primary');
 return closingMoment49(t,result)+panel('Naar seizoen '+(w.year+1),seasonBreak49(w.day,true)+next,'endNext49')+
  panel('Seizoen '+w.year+' in cijfers',closingCash49(t)+
   (result.detail&&!result.ticket?quiet(result.detail):'')+
   '<div class="endLinks49">'+btn('office42:Geld:Overzicht','Financiën')+jump('Eigendom','Beleid','Clubbeleid')+'</div>','endReview49');
}
function ownerView21(page){
 const q=modWorldDeals,z=q.owner21(w),a=w.teams[z.active],p=a?.policy21,profile=q.netOwner21(w);
 const held=Object.entries(z.portfolio);
 const list=(id,title,items,sel='')=>label(title,'<select id="own'+id+'21">'+options(items.map(x=>Array.isArray(x)?x:[x,x]),String(sel))+'</select>');
 const field=(id,title,n,min=0)=>label(title,'<input id="own'+id+'21" type="number" inputmode="numeric" min="'+min+'" value="'+n+'">');
 const wrap=(h,body)=>panel(h,'<div class="ownWrap21">'+body+'</div>');
 const msg=ownerNote21;ownerNote21='';
 const note=msg?'<p role="status" class="ownNote21">'+esc(msg)+'</p>':'';
 const go=(dest,text=dest)=>jump('Eigendom',dest,text);
 const box=body=>'<div class="actions">'+body+'</div>';
 const names={power:'Kracht',aim:'Precisie',mass:'Massa',stamina:'Conditie'};
 const noClub=()=>note+wrap('Wie beslist?',quiet('Met meer dan 50% kun je het beleid bepalen en trainers aanstellen.')+box(go('Aandelen')+go('Oprichten')));
 const money=()=>stats15(['Privé',amount15(q.private21(w).cash)],['Belangen',amount15(profile.value)],['Rendement',amount15(profile.result)]);
 const clubHead=t=>'<button data-act="clubview:'+esc(t.id)+'" class="ownClub21" style="'+modUiPrestige.palette346(t)+'">'+crest(t)+'<span><b>'+esc(t.name)+'</b><small>'+esc(t.founded21?.place||t.country)+' · '+divName(t.division)+' · '+q.ownerValue21(w,t).held+'%</small></span>'+ico('next')+'</button>';
 if(page==='Mijn club'&&a)return note+modUiOwner.home(w,a,{continueText346,timeControl346,ico,divName,dateLabel,amount15,name,emblem:emblem22,continuing49,ownerClosing49});
 if(page==='Clubhistorie')return note+modUiHeritage42.render(w,a||null);
 if(page==='Sportief'&&a){
  const b=a.boss20;
  return note+wrap('Sportieve keuzes',clubHead(a)+quiet(b.name+' kiest de opstelling, de speelwijze en de wissels. Je kunt je voorkeuren bespreken.')+
    modUiSubstitutions.miniature21(teamForm(a))+line15(esc(a.shapeName22||modCoreFormations.label21(teamForm(a))),esc(modWorldCoachMarket.styleName(a.style)))+
    box(go('Overleg','Speelwijze bespreken')+go('Staf','Trainer beheren')+go('Wedstrijden')))+
    panel('Selectie van de trainer',a.roster.length?squad14.owner(w,a):quiet('De eerste speler moet nog tekenen.'));
 }
 if(page==='Mijn clubs')return note+followed22();
 if(page==='Belangen')return note+wrap('Mijn belangen',careerCapital22()+box(go('Mijn clubs','Mijn clubs volgen'))+(held.length?quiet('Je rendement telt ook mee wat je aandelen nu meer of minder waard zijn.'):'')+
  (held.length?held.map(([id,item])=>line15(esc(w.teams[id].name),item.pct+'%',(item.pct>50?'Meerderheid':'Investeerder')+' · '+amount15(q.ownerValue21(w,w.teams[id]).value*item.pct/100),'own21:show:'+id)).join(''):quiet('Je hebt nog geen aandelen. Bekijk welke clubs een investeerder zoeken.'))+
  box(go('Aandelen','Clubs verkennen')+go('Oprichten','Eigen club')+jump('Trainer','Vermogen','Privérekening'))+
  (a?box(go('Beleid')+go('Staf')+go('Wedstrijden')):'')+quiet('Je kunt een club oprichten terwijl je elders trainer bent. Onderlinge transfers zijn dan uitgesloten. Bij een onderling duel kun je kijken of simuleren.'));
 if(page==='Boekingen')return note+estatesView22()+wrap('Privé en club',money()+line15('Ontvangen dividend',cash(profile.dividends))+
  empty15(z.book.map(x=>line15(esc(x.what),cash(x.amount),'S'+x.year+' · '+dateLabel({year:x.year},x.day)+' · '+esc(name(x.id)))).join(''),'Nog geen transacties.'));
 if(page==='Oprichten')return note+foundView22(a);
 if(page==='Spelers')return a?note+ownerLinks42(a)+marketOwner22(a):noClub();
 if(page==='Aandelen'){
  const country=ownerCountry21||a?.country||me().country,clubs=list20().filter(t=>t.country===country).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const t=clubs.find(x=>x.id===ownerSelected21)||clubs.find(x=>x.id===(a?.id||w.club))||clubs[0];ownerSelected21=t.id;
  const v=q.ownerValue21(w,t),offer=z.offers[t.id],div=q.ownerDividend21(w,t),cur=offer?.year===w.year;
  const buyer=modWorldCoachFinance.investors(w,t,v),control=q.takeover42(w,t);
  return note+wrap('Aandelen',money()+list('Country','Land',Object.keys(modWorldCompetitions.initialCo),country)+
   list('Club','Club',clubs.map(x=>{const d=q.ownerValue21(w,x);return [x.id,x.name+' · '+(d.max?'tot +'+d.max+'%':d.held?d.held+'% in bezit':'gesloten')]}),t.id)+clubHead(t)+
   stakeGuide49(t,v)+stats15(['Geschat',amount15(v.value)],['Kas',amount15(t.cash)],['Verplicht',amount15(v.due)])+
   stakePanel22(t)+'<details class="ownValue49"><summary>Hoe is '+cash(v.value)+' berekend?</summary>'+
   line15('Spelerscontracten',cash(v.details49.players),'De transfersom en gespeelde minuten bepalen hoeveel van de marktwaarde meetelt. Ook transfervrije spelers bouwen waarde op.')+
   (v.unproven?quiet('Buiten de schatting blijft circa '+cash(v.unproven)+' aan nog onbewezen spelerswaarde.'):'')+
   line15('Accommodatie',cash(v.details49.ground))+
   line15('Vorderingen en depots',cash(v.details49.claims))+
   line15('Naam en verdienvermogen',cash(v.details49.goodwill),t.pending22?'Nog geen reguliere inkomsten.':'Gebaseerd op een geschat inkomen van '+cash(v.income)+', de aanhang en de reputatie van de club.')+
   line15('Totale bezittingen',cash(v.details49.assets),'Exclusief de clubkas.')+
   line15('Clubkas',cash(t.cash))+
   line15('Verplichtingen',cash(-v.due),'Inclusief schulden, achterstallige lonen en vooruitontvangen bedragen.')+
   line15('Verwacht tekort',cash(-v.shortfall),'Voor zover vaste kosten, rente en lonen de gewone inkomsten in de komende twaalf maanden overstijgen.')+
   line15('Sportief vooruitzicht',cash(v.outlook),'Sterkte en resultaten wegen mee in de verwachting van toekomstige competitie-inkomsten.')+
   line15('Geschatte clubwaarde',cash(v.value),t.insolvent22?'De aandelen zijn waardeloos bij faillissement.':'Afgerond op duizend euro, met nul als ondergrens. De vraagprijs kan hoger liggen, vooral als de zeggenschap overgaat.')+'</details>'+
   (v.association?'':line15(esc(buyer.name),v.local+'%','Verkopers van de beschikbare lokale aandelen.')+
    (v.fund?line15('Beleggingsfonds',v.fund+'%',v.locked?'Dit pakket is één seizoen geblokkeerd.':'Dit pakket is ook te koop. De lokale aandelen gaan eerst.'):'')+
    line15('Privégeld lokale kopers',cash(buyer.cash),'Eerdere aandelenverkopen en ontvangen dividend. Dit is geen clubgeld.')+
    line15('Beschikbaar in het fonds',cash(z.market42||0),'Voor belangen, overnames en mediarechten. Dit bedrag is geen bod.'))+
   (v.pressure>.8?quiet('Hoge financiële druk. De schulden blijven bij de club. Je belang kan bij faillissement waardeloos worden.'):'')+
   (v.max?bidView22(t,v,cur?offer:null):''))+
   (v.held?wrap('Opbrengst',line15('Uitkeerbaar dividend',cash(div*v.held/100),'Na reservering voor lonen, onderhoud en schulden')+(div?(v.held>50?label('Totale uitkering (€)','<input type="number" inputmode="numeric" id="ownPayout21" min="1000" step="1000" max="'+(div*1000)+'" value="'+(div*1000)+'">')+quiet('Kies een veelvoud van € 1.000. Zonder bevestiging blijft de winst in de club.') : quiet('Je kunt alleen de uitkering van het bestuur aanvaarden.'))+box(ownBtn21('payout','Uitkering bekijken')):quiet('Uitkeren kan eenmaal per seizoen uit afgesloten winst. Bij schulden, achterstand of te weinig vrije kas blijft het geld in de club.'))+
    (control?line15('Overname van je volledige belang',control.sale?cash(control.sale):'Geen bod','De investeringsgroep weegt de markt, inkomsten, bezittingen en schulden. Bij verkoop ontvang jij de koopsom en vervalt je zeggenschap.')+
     (control.sale?box(ownBtn21('takeover','Overname bekijken')):''):'')+
    (buyer.max?line15('Bod per procentpunt',cash(buyer.per),esc(buyer.name)+' biedt nu op maximaal '+buyer.max+'%. De koper kijkt naar reputatie, inkomsten en schulden. Een klein pakket is beter verhandelbaar als de club veel verdient ten opzichte van de prijs.')+
     field('Sale','Aandeel verkopen (%)',buyer.max,1)+box(ownBtn21('sellreview','Verkoop bekijken')):quiet(!buyer.unlocked?'Verkopen kan een vol seizoen na je laatste aankoop.':'Er is nu geen uitvoerbaar bod voor je aandelen.'))):'');
 }
 if(!a)return noClub();
 const b=modWorldFinance.budgetForecast(w,a),owner=q.ownerOnly21(w);
 if(page==='Beleid'){
  const goals=['Opbouwen',...(a.division<4?['Tophelft','Handhaving']:[]),a.division?'Promotie':'Europa'];
  const available=a.cash-q.ownerValue21(w,a).due;
  const cap=Math.max(0,Math.floor(available));
  return note+rosterPanel22(a)+wrap('Koers en budget',clubHead(a)+stats15(['Kas',amount15(a.cash)],['Lening',amount15(a.debt20||0)],['Verwacht',amount15(b.closing)])+
   (p.review?line15('Vorig doel · '+esc(p.review.goal),p.review.ok?'Behaald':'Gemist',
     p.review.change==null?'':(p.review.owner?'Door jou beheerd.':p.review.shared?'Gedeeld seizoen.':
      'Werkrelatie door het doel '+(p.review.change>0?'+':'')+p.review.change+'.')+
      (p.review.player?' Na jouw verkoop van '+esc(p.review.player)+' was de basisgroep in '+p.review.affected+' van '+quantity(p.review.matches,'competitieduel')+' zwakker.':'')):'')+
   (p.loss31?quiet('Na jouw verkoop van '+esc(p.loss31.player)+' was de basisgroep in '+quantity(p.loss31.affected,'competitieduel')+' zwakker. We houden daar bij de seizoensbeoordeling rekening mee.'):'')+
   quiet('Bij Opbouwen beheer je zelf het doel om met een niet-negatieve clubkas te eindigen. De trainer wordt daarvoor niet beoordeeld.')+quiet('De koers beïnvloedt jeugdbeleid, risico en investeringen geleidelijk. Je kunt één keer per seizoen bijsturen.')+
   box(['Jeugd','Resultaat','Balans','Herstel'].map(k=>ownBtn21('vision:'+k,k,p.vision===k)).join(''))+
   '<div class="ownGrid21">'+list('Goal','Doel dit seizoen',goals,p.goal)+list('Style','Speelwijze',[['0.22','Verdedigend'],['0.5','Balans'],['0.78','Aanvallend']],p.style<.33?.22:p.style>.66?.78:.5)+
   list('Focus','Werving',[['','Vrije keuze'],...Object.entries(names)],p.focus)+ownerMoney49('Transfer','Transferbudget',p.transfer??Math.floor(cap*.38))+
   ownerMoney49('Pay','Max. jaarlonen',p.cap??Math.ceil(b.payroll))+'</div>'+quiet('Kies bedragen in stappen van € 1.000. '+(available<0?'Tekort na verplichtingen ':'Beschikbare kas na verplichtingen ')+cash(Math.abs(available))+'. Bestaande jaarlast '+cash(b.payroll)+'. De kaders beperken jouw eigen beslissingen niet. Voor een gedelegeerd jeugdcontract gelden ze wel.')+box(ownBtn21('policy','Kaders bewaren',true)+go('Organisatie','Stadion en financiering')));
 }
 if(page==='Organisatie'){
  const sale=modWorldFinance.human9(w,a)&&modWorldFacilities.saleTerms11(w,a,'stand');
  return note+wrap('Kapitaal en aflossing',line15('Privé beschikbaar',cash(q.private21(w).cash),'Hieruit betaal je een kapitaalstorting')+line15('Clubkas',cash(a.cash),a.debt20?'Hieruit betaalt de club een extra aflossing':'')+
   field('Funds','Bedrag in euro’s','',1)+quiet('Stort een heel eurobedrag naar de club. Je krijgt geen extra aandelen.'+(a.debt20?' Aflossen gaat per € 1.000 uit de clubkas. Maximaal '+cash(q.repaymentRoom49(w,a))+'.':''))+box(ownBtn21('inject','Kapitaal storten')+(a.debt20?ownBtn21('debt','Extra aflossen'):'')))+
   (modWorldFacilities.closingOwner44(w,a)?wrap('Noodverkoop bij de jaarafrekening',closingTerms44()+
    box(p.recovery44===w.year?ownBtn21('rescue44:off','Toestemming intrekken'):ownBtn21('rescue44:on','Toestemming geven'))):'')+
   (sale?wrap('Stadion bij geldnood',line15('Noodverkoop hele stadion',cash(sale.sale),'De club verhuist direct naar een sportpark op niveau 1. Bij de eerste uitbreiding of comfortverbetering koop je de bouwrechten terug voor de verkoopprijs.')+
    box(btn('site37:view:stand','Stadion en gevolgen bekijken'))):'')+
   wrap('Geld en organisatie',box(btn('office42:Geld:Overzicht:planCash42','Jaarplan')+
    btn('office42:Geld:Overzicht:sponsors42','Sponsors')+btn('office42:Geld:Overzicht:commercial42','Kaartprijzen')+
    btn('office42:Bestuur:Accommodatie','Accommodatie en personeel')))+
   modUiLicensing.riskPanel(w,a)+wrap('Directie',line15(esc(a.board20.name),'S'+a.board20.year,esc(q.vision20(a.board20)))+quiet('Een nieuwe voorzitter brengt een eigen aanpak mee. Lopende afspraken blijven staan.')+(p.chair===w.year?'':box(ownBtn21('board','Nieuwe voorzitter benoemen'))));
 }
 if(page==='Staf')return note+coachCentre22(a,a.boss20.id!=='me');
 if(page==='Overleg'){
  const kit=squad14.numbers({...a});
  const roster=a.roster.map(x=>{
   const role=q.roles17[x.mood17?.role],mood=x.mood17?.state;
   return [x.id,[x.name+' · nr. '+kit[x.id],role,mood>=2&&q.states17[mood]].filter(Boolean).join(' · ')];
  });
  return note+(a.boss20.id!=='me'?coachDiscussion22(a):'')+wrap('Trainer en eigenaar',clubHead(a)+(a.boss20.id!=='me'?line15(esc(a.boss20.name),p.relation+'/100')+(p.request?quiet(p.request):'')+
  list('Topic','Bespreek',Object.entries(q.topicsOwner21),p.ask)+list('Player','Bij een spelersvraag',roster)+box(ownBtn21('talk','Gesprek voeren',true)):quiet('Je bent zelf de trainer. Je kunt met spelers in gesprek via de kleedkamer.')))+
  wrap('Gespreksgeschiedenis',empty15(z.talks.filter(x=>x.club===a.id).slice(0,12).map(x=>'<article><small>S'+x.year+' · '+dateLabel({year:x.year},x.day)+' · '+esc(x.name)+'</small><h3>'+esc(q.topicsOwner21[x.key])+' · '+esc(x.reply)+'</h3><p>'+esc(x.msg)+'</p></article>').join('')));
 }
 const games=w.fixtures.filter(f=>[f.h,f.a].includes(a.id)).sort((x,y)=>x.day-y.day),next=games.find(f=>!f.sc),f=ownPending(w);
 return note+(a.pending22?rosterPanel22(a):'')+wrap('Wedstrijden',clubHead(a)+(next?fixtureRow(next):quiet('Geen resterende clubduels.'))+
 (w.finished?jump('Overzicht','','Naar de seizoensafsluiting'):owner?box(f?btn('cplay',playLabel49(f,q.ownerMatch21(w,f)?'Wedstrijd bekijken':'Interland spelen'),'primary')+btn('csim','Simuleren')+(f.type==='intl'&&!continuing49(f)?btn('prep','Kies je vijf'):'')+btn('opposition','Analysecentrum')+simulationNote49(f):btn('nextday',continueText346(),'primary')+timeControl346())+quiet('De hoofdtrainer kiest de spelers, tactiek en wissels.'):jump('Overzicht','','Naar de wedstrijddag'))+
 (p.request?box(go('Overleg',esc(p.request))):'')+box(go('Belangen')+go('Staf')+go('Beleid')+go('Overleg')+btn('rulesworld','Spelbeheer','tiny')))+
 wrap('Uitslagen',empty15(games.filter(f=>f.sc).reverse().map(fixtureRow).join('')));
}
async function ownerAction21(key,id){
 const q=modWorldDeals,z=q.owner21(w),a=w.teams[z.active],t=w.teams[ownerSelected21],get=id=>$('#own'+id+'21')?.value,num=id=>Number(get(id))/(['Bid','Payout','Funds','Salary','Transfer','Pay'].includes(id)?1000:1);
 let text='';
 if(['self','selfok','hire','dismiss','sell','bid','talk','takeover','transferControl','payout','dividend'].includes(key)&&await read('match/'+w.id)){ownerNote21='Rond eerst de lopende wedstrijd af.';render();return true}
 if(key==='show'){ownerSelected21=id;ownerCountry21=w.teams[id].country;goDetail347('Eigendom','Aandelen');return true}
 if(key==='invite'){ownerStaff21=id||'';coachView22.ask='';render();scrollTo(0,0);return true}
 if(key==='review22'){
  proposed22=null;
  const er=founderData22(),{cost,running}=q.openingOwner21(w,er.country);
  const {field,error}=q.checkFounder346(w,er);
  if(error){
   const input=$('#own'+field+'21'),step=input.closest('[id^="step30-"]');
   $('.steps30 [aria-controls="'+step.id+'"]').click();
   const note=$('#foundError346');
   input.closest('label').after(note);
   note.textContent=error;note.hidden=false;
   input.setAttribute('aria-invalid','true');
   input.setAttribute('aria-describedby',note.id);
   input.focus({preventScroll:true});
   input.scrollIntoView({block:'center',behavior:'instant'});
   return true;
  }
  if(!Number.isSafeInteger(er.capital)||er.capital<cost||er.capital>w.private21.cash){
   $('#ownCapital21').focus();return true;
  }
  proposed22=er;
  const design=modUiPrestige.palette346({founded21:er});
  modal('Bevestig de oprichting','<div class="foundCheck346" style="'+esc(design)+'">'+preview22(er)+line15('Land',esc(er.country))+line15('Clubvisie',esc(er.vision))+
   line15('Inschrijving',er.wait42?'Volgend seizoen':'Zodra mogelijk')+
   line15('Van privé naar club',cash(er.capital))+line15('Privé na inleg',cash(w.private21.cash-er.capital))+
   line15('Oprichtingskosten',cash(cost),'De club betaalt de drie voorzieningen en de eerste bondslicentie.')+
   line15('In de clubkas',cash(er.capital-cost))+
   line15('Na de vaste lasten',foundingCash346(er.capital-cost-running),'Raming tot seizoenseinde, zonder spelers en extra inkomsten.')+
   quiet('Je bezit 100% en draagt het risico van je inleg. Je werft alle spelers zelf.')+'<div class="actions">'+btn('close','Terug')+
   ownBtn21('found','Club oprichten en '+cash(er.capital)+' betalen',true)+'</div></div>');
  $('#sheet').style.cssText+=';'+design;
  return true;
 }
 if(key==='found'){
  if(!proposed22||!$('#sheet').open)return true;
  text=q.foundOwner21(w,proposed22);proposed22=null;$('#sheet').close();
  if(!text.startsWith('Club opgericht')){toast(text);return true}
  // The initial save precedes the first render of the new club.
  ownerLogos21();
 }
 if(key==='bidreview'||key==='sellreview'){
  const sell=key==='sellreview',qty=num(sell?'Sale':'Qty'),held=z.portfolio[t.id]?.pct||0;
  if(!Number.isSafeInteger(qty)||qty<1||qty>(sell?held:100-held)){toast('Controleer het percentage.');return true}
  const amount=sell?q.shareQuote22(w,t,qty).sale:num('Bid');
  if(sell&&!amount){toast('Er is geen bod voor dit percentage.');return true}
  if((sell?!Number.isSafeInteger(Math.round(amount*1000)):!Number.isSafeInteger(amount))||amount<=0||!sell&&amount>w.private21.cash){toast('Controleer het bedrag en je privérekening.');return true}
  const pct=held+(sell?-qty:qty),v=q.ownerValue21(w,t);
  if(!sell&&qty>v.max){toast('Het belang is niet meer beschikbaar.');return true}
  modal(sell?'Belang verkopen':pct===100?'Volledige overname':'Bod bevestigen',line15(esc(t.name),held+'% → '+pct+'%',stakeRights49(pct))+parties49(t,v,qty,amount,sell)+line15(sell?'Ontvangst bij verkoop':'Bod uit eigen vermogen',cash(amount))+line15('Privé bij akkoord',cash(w.private21.cash+(sell?amount:-amount)))+
   (sell?'':line15('Geschatte waarde van de aankoop',cash(q.ownerValue21(w,t).value*qty/100),'De prijs van de verkoper kan boven de geschatte waarde liggen.'))+
   quiet(pct>50?'De schulden blijven bij de club.':held>50?'Je draagt de zeggenschap direct over. Eerdere contracten blijven gelden.':'De waarde van je belang kan dalen.')+
   '<div class="actions">'+ownBtn21(sell?'sell':'bid',sell?'Verkoop bevestigen':'Bod uitbrengen',true)+btn('close','Terug')+'</div>');
  $('#sheet').dataset.ownerQuote34=JSON.stringify([t.id,w.year,w.day,held,sell,qty,amount,z.book.length,w.private21.cash,q.ownerValue21(w,t),t.owner20]);
  return true
 }
 if(['bid','sell'].includes(key)){
  const sheet=$('#sheet'),sell=key==='sell',qty=num(sell?'Sale':'Qty');
  if(!sheet.open||!t)return true;
  const amount=sell?q.shareQuote22(w,t,qty).sale:num('Bid');
  const held=z.portfolio[t.id]?.pct||0,approved=sheet.dataset.ownerQuote34;
  delete sheet.dataset.ownerQuote34;
  sheet.close();
  if(approved!==JSON.stringify([t.id,w.year,w.day,held,sell,qty,amount,z.book.length,w.private21.cash,q.ownerValue21(w,t),t.owner20])){
   toast('Het voorstel is gewijzigd. Controleer het opnieuw.');return true
  }
 }
 if(key==='bid'&&num('Qty')>0)text=q.tradeOwner21(w,t,num('Qty'),num('Bid'));
 if(key==='sell'&&num('Sale')>0)text=q.tradeOwner21(w,t,-num('Sale'),0);
 if(['dividend','payout','transferControl','takeover'].includes(key)){
  const sheet=$('#sheet'),stake=z.portfolio[t?.id];
  const sale=['transferControl','takeover'].includes(key),limit=t&&q.ownerDividend21(w,t);
  const sum=sale?q.takeover42(w,t)?.sale:stake?.pct>50?num('Payout'):limit;
  const amount=sale?sum:modWorldFinance.round9(sum*stake?.pct/100);
  if(!stake||!sum||sum<0||!sale&&(!Number.isSafeInteger(sum)||sum>limit)){toast('Controleer het bedrag en de beschikbare winst.');return true}
  const fingerprint=JSON.stringify([t.id,sale,stake.pct,sum,w.year,w.day,z.book.length,t.cash]);
  if(key==='payout'||key==='takeover'){
   modal(sale?'Club overdragen':'Winst verdelen',line15(esc(t.name),cash(sum),sale?'Je verkoopt je volledige belang van '+stake.pct+'%. De clubkas en lopende contracten blijven bij de club.':'Eenmalige uitkering dit seizoen')+
    line15('Naar privé',cash(amount),'Nieuw saldo '+cash(q.private21(w).cash+amount))+
    (!sale&&stake.pct<100?line15('Andere aandeelhouders',cash(sum-amount)):'')+
    line15('Clubkas daarna',cash(t.cash-(sale?0:sum)))+
    (sale?quiet('De nieuwe eigenaar beslist voortaan over clubbeleid, transfers en contracten.'):quiet('Investeringen en betalingen moeten daarna uit een kleinere kas komen.'))+
    '<div class="actions">'+ownBtn21(sale?'transferControl':'dividend',sale?'Club verkopen':'Uitkeren',true)+btn('close','Terug')+'</div>');
   sheet.dataset.operation42=fingerprint;return true;
  }
  if(!sheet.open||sheet.dataset.operation42!==fingerprint){toast('Controleer het gewijzigde voorstel opnieuw.');return true}
  delete sheet.dataset.operation42;sheet.close();
  text=sale?q.sellControl42(w,t,sum):q.ownerFund21(w,t,'dividend',sum);
 }
 if(a){
  if(key==='rescue44'){
   if(!['on','off'].includes(id))return true;
   const allow=id==='on';
   if(allow&&!window.confirm('Mag '+a.name+' bij een tekort na de laatste betaling van seizoen '+w.year+' bouwprojecten stoppen en voorzieningen verkopen, ook het stadion?'))return true;
   if(!modWorldFacilities.closingMandate44(w,a,allow))return true;
   text=allow?'Toestemming voor deze jaarafrekening gegeven.':'Toestemming ingetrokken.';
  }
  const fundsKey=(amount,loan)=>JSON.stringify([a.id,loan,amount,w.year,w.day,z.book.length,w.private21.cash,a.cash,a.debt20,a.salaryDue22,a.playerDue11]);
  if(key==='inject'||key==='debt'){
   const n=num('Funds'),loan=key==='debt',limit=loan?q.repaymentRoom49(w,a):w.private21.cash;
   if(n<=0||n>limit||(loan?!Number.isSafeInteger(n):modWorldCoachFinance.balance44(0,n)==null)){
    toast(loan?'Kies een veelvoud van € 1.000 binnen de aflosruimte.':'Kies een heel eurobedrag binnen je privégeld.');return true
   }
   modal(loan?'Extra aflossen':'Kapitaal storten',line15(esc(a.name),cash(n),loan?'Uit de clubkas':'Van je privérekening naar de clubkas')+
    (loan?line15('Resterende lening',cash(a.debt20-n))+line15('Clubkas na aflossing',cash(a.cash-n))+
     quiet('Opgebouwde rente blijft verschuldigd. Er wordt niets van je privérekening afgeschreven.'):
     line15('Privé na storting',cash(w.private21.cash-n))+line15('Clubkas na storting',cash(a.cash+n),'Vóór betaling van eventuele achterstallige salarissen')+quiet('Je krijgt geen extra aandelen. Je kunt je inleg verliezen.'))+
    '<div class="actions">'+ownBtn21(key+'ok10:'+n,loan?'Aflossen':'Storten',true)+btn('close','Terug')+'</div>');
   $('#sheet').dataset.funds49=fundsKey(n,loan);
   return true
  }
  if(key==='injectok10'||key==='debtok10'){
   const sheet=$('#sheet');
   if(!sheet.open)return true;
   const loan=key==='debtok10',prior=sheet.dataset.funds49;
   delete sheet.dataset.funds49;sheet.close();
   if(+id!==num('Funds')||prior!==fundsKey(+id,loan)){toast('Controleer de gewijzigde bedragen opnieuw.');return true}
   text=q.ownerFund21(w,a,loan?'debt':'inject',+id)
  }
  if(key==='vision')text=q.directionOwner21(w,a,id);
  const checks=key==='policy'?['Transfer','Pay']:['hire','extend'].includes(key)?['Salary']:[];
  for(const field of checks){
   const el=$('#own'+field+'21');
   if(!el?.validity.valid||!Number.isSafeInteger(el.valueAsNumber)||!Number.isSafeInteger(num(field))){
    el?.focus();toast('Vul een bedrag in stappen van € 1.000 in.');return true
   }
  }
  if(key==='policy')text=q.ownerStrategy21(w,a,{goal:get('Goal'),focus:get('Focus'),style:num('Style'),transfer:num('Transfer'),cap:num('Pay')});
  if(key==='board'&&a.policy21.chair!==w.year){q.board20(w,a,'Aanstelling door eigenaar');a.policy21.chair=w.year;text='Voorzitter aangesteld · '+a.board20.name}
  if(key==='dismiss'){const d=$('#sheet');if(d.open)d.close();text=q.ownerDismiss21(w,a)}
  if(key==='self'||key==='selfok'){
   const sheet=$('#sheet'),terms=q.ownerSelf21(w,a,true);
   if(key==='selfok'){
    if(!sheet.open)return true;
    sheet.close();
    text=sheet.dataset.contract34===JSON.stringify(terms)?q.ownerSelf21(w,a):'De voorwaarden zijn gewijzigd. Controleer je contract opnieuw.';
    delete sheet.dataset.contract34;
   }else if(typeof terms==='string')text=terms;
   else{
    modal('Zelf trainer worden',modUiCoachTalk.summary(w,{...terms.proposal,startDay34:w.day})+
     line15('Afrekening met '+esc(a.boss20.name),cash(terms.exit+terms.due),'Door de club te betalen, inclusief eventuele ontslagvergoeding')+
     quiet('Met je handtekening neem je het direct over. Overige sollicitaties vervallen.')+
     '<div class="actions">'+ownBtn21('selfok','Contract ondertekenen',true)+btn('close','Terug')+'</div>');
    sheet.dataset.contract34=JSON.stringify(terms);
    return true
   }
  }
  if(['hire','extend'].includes(key)&&num('Salary')>a.cash&&
    !confirm('Het jaarloon van '+cash(num('Salary'))+' is hoger dan de huidige clubkas van '+cash(a.cash)+'. Toekomstige inkomsten zijn onzeker. Wil je dit risico nemen?'))return true;
  if(key==='hire'){
   text=q.offerOwner21(w,a,ownerStaff21,num('Salary'),num('Freedom'),num('Duration'),coachView22.move);
   if(a.boss20.id===ownerStaff21)ownerStaff21='';
  }
  if(key==='extend')text=q.extendCoach22(w,a,num('Salary'),num('Duration'));
  if(key==='talk'){
   const topic=get('Topic'),person=get('Player');
   text=q.talkOwner21(w,a,topic,person);
   if(text)modal(a.boss20.name,'<div class="thread31">'+bubble31('Jij',q.topicsOwner21[topic],true)+bubble31(a.boss20.name,text)+'</div>'+btn('close','Verder praten','primary'));
  }
 }
 const created=key==='found'&&text.startsWith('Club opgericht');
 ownerNote21=text||'Controleer de invoer.';
 try{await saveWorld(w)}
 catch(error){
  if(created){
   // The rescue download uses the new in-memory world. Don't keep showing
   // the pre-payment form and balance underneath the recovery dialog.
   ownerNote21='Je club is in dit venster opgericht, maar nog niet bewaard. Maak een back-up voordat je dit venster sluit.';
   go15('Eigendom','Mijn club');
  }
  throw error;
 }
 if(created){
  // Only release the local copy after the first successful career write.
  modUiSaves.change(w.id,{founder30:null});
  foundingEdits346.delete(getW());foundingSteps346.delete(getW());
  const club=w.teams[w.owner21.active];
  ownerNote21='';
  go15('Eigendom','Mijn club');
  modal('Je club is opgericht','<div class="foundCheck346 welcomeClub346">'+moment31(club,'Een nieuw begin',text)+
   line15('Stadion',esc(club.founded21.stadium))+line15('Clubkas',foundingCash346(club.cash))+
   btn('close','Naar mijn club','primary')+'</div>');
 }else render();
 scrollTo(0,0);return true;
}

