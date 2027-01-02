function stakeRights49(pct){
 return pct>50?'Jij beslist over beleid, personeel en transfers.':pct===50?'Gelijke stemmen. Je hebt geen doorslaggevende stem.':
  pct?'Je deelt naar rato in uitkeringen. Het bestuur beslist.':'Je hebt geen aandelen meer.';
}
function stakeGuide49(t,v){
 const available=v.held+v.max;
 const why=v.association?'Deze ledenvereniging verkoopt geen aandelen. Overname is uitgesloten.':
  t.insolvent22?'De club is failliet. Je kunt geen aandelen kopen.':
  v.held===100?'Je bent volledig eigenaar.':
  v.suspended?'De onderhandelingen zijn dit seizoen gesloten.':
  !v.value?'Bij een geschatte clubwaarde van nul zijn er geen aandelen te koop.':
  v.locked?'Het beleggingsfonds houdt zijn pakket nog vast. '+(v.max?'Er is nog '+v.max+'% te koop.':'Er zijn nu geen aandelen beschikbaar.'):
  w.owner21?.active&&w.owner21.active!==t.id?'Je hebt al de meerderheid bij een andere club. Hier kun je tot 50% bezitten.':
  w.jobOffer?.signed&&w.jobOffer.id===t.id||w.private21?.next?.club===t.id?'Rond je aanstelling bij deze club af voordat je de meerderheid koopt.':
  t.licence?.action==='bankrupt'?'Wacht voor een overname op de afronding van de doorstart.':
  available===100?'Alle resterende aandelen zijn te koop. Kies Overname om een bod voor 100% eigendom voor te bereiden.':
  v.max?'Je kunt nu tot '+available+'% bezitten.':'Er zijn nu geen aandelen beschikbaar.';
 return '<div class="stakeGuide49">'+quiet(why)+
  '<details><summary>Wat leveren aandelen op?</summary>'+
  quiet('Bij een dividend van '+cash(10)+' ontvang je met 1% van de aandelen '+cash(.1)+'. De club moet winst en voldoende geld overhouden. Na een aankoop kun je vanaf het volgende seizoen dividend ontvangen.')+
  quiet('Na een vol seizoen kun je verkopen als er een koper is. Je kunt winst maken of je inleg verliezen.')+
  quiet('Met meer dan 50% bepaal je het beleid. Met 100% ben je de enige eigenaar. Een overname kan een premie kosten. De schulden blijven bij de club.')+'</details></div>';
}
function parties49(t,v,qty,amount,sell){
 const name=modWorldCoachFinance.investors(w,t,v).name;
 if(sell)return line15('Koper',esc(name),'De koper betaalt je rechtstreeks. De clubkas verandert niet.');
 const parts=modWorldDeals.sellers49(v,qty,amount);
 return (parts.local?line15(esc(name)+' · '+parts.local+'%',cash(parts.toLocal)):'')+
  (parts.fund?line15('Beleggingsfonds · '+parts.fund+'%',cash(parts.toFund)):'')+
  quiet('Je betaalt de verkopende aandeelhouders. De clubkas verandert niet.');
}
function bindShares22(){
 const field=$('#ownQty21');if(!field)return;
 const t=w.teams[ownerSelected21],v=modWorldDeals.ownerValue21(w,t),slider=$('#stakeRange22'),bid=$('#ownBid21');
 const sync=(reset=true)=>{
  const qty=+field.value,valid=Number.isSafeInteger(qty)&&qty>0&&qty<=v.max;
  const price=valid?modWorldDeals.shareQuote22(w,t,qty).ask:null;
  if(valid){slider.value=qty;if(reset)bid.value=price*1000}
  const amount=bid.valueAsNumber/1000,stake=v.held+qty,diff=w.private21.cash-amount;
  const payable=Number.isSafeInteger(amount)&&amount>0&&Number.isSafeInteger(bid.valueAsNumber);
  const conflict=stake>50&&w.owner21?.active&&w.owner21.active!==t.id;
  const preview=!valid?quiet('Kies een heel percentage tot '+v.max+'%.'):
   line15('Belang bij akkoord',v.held+'% → '+stake+'%',stakeRights49(stake))+
   line15('Bij '+cash(10)+' dividend',cash(stake/10),'Rekenvoorbeeld voor je totale belang. Een uitkering is onzeker.')+
   line15('Richtprijs verkoper',cash(price),stake>50&&v.held<=50?'Inclusief eenmalige overnamepremie':'Voor '+qty+'% extra')+
   line15('Geschatte pakketwaarde',cash(v.value*qty/100),'De vraagprijs kan hoger liggen.')+
   (payable?line15('Privé bij akkoord',cash(diff))+parties49(t,v,qty,amount,false):
    '<p class="warning22">Bied in stappen van € 1.000.</p>')+
   (conflict?'<p class="warning22">Je kunt maar bij één club de meerderheid hebben.</p>':payable&&diff<0?'<p class="warning22">Je hebt nog '+cash(-diff)+' vrij vermogen nodig.</p>':'');
  $('#stakePreview22').innerHTML=preview;
  $('[data-act="save10:stake"]').disabled=!valid||!!conflict;
  $('[data-act="own21:bidreview"]').disabled=!valid||!!conflict||diff<0||!payable;
 };
 field.oninput=()=>sync();slider.oninput=()=>{field.value=slider.value;sync()};bid.oninput=()=>sync(false);
 for(const b of document.querySelectorAll('[data-stake]'))b.onclick=()=>{field.value=b.dataset.stake;sync()};
 sync(false);
}
function stakePanel22(t){
 const h=modWorldDeals.stake22(w,t),b=t.ledger?.preEntry11?null:t.ledger;
 if(!h.pct)return '';
 const result=modUiShared.changeCash49(h.result);
 return '<div class="stake22 '+(h.result<0?'negative22':h.result>0?'positive22':'')+'">'+line15('Jouw belang · '+h.pct+'%',cash(h.value)+' geschat',stakeRights49(h.pct))+line15('Resterende kostprijs',cash(h.basis),'De geschatte waarde is geen verkoopbod.')+line15('Resultaat sinds aankoop',result,'Inclusief verkopen en dividend')+
 '<details><summary>Waar komt het resultaat vandaan?</summary>'+line15('Waardeverandering',cash(h.unrealised))+line15('Gerealiseerd op verkopen en verlies',cash(h.realised))+line15('Dividend',cash(h.dividends))+
 (b?'<h3>Clubcijfers · S'+b.year+'</h3>'+line15('Transferkasstroom',modUiShared.changeCash49(modUiAccounts.transferCash346(b)))+
  line15('Kaartverkoop',cash(b.gate||0))+line15('Prijzengeld',cash(b.prizes||0))+
  (b.balance9?.profit!=null?line15('Clubresultaat',modUiShared.changeCash49(b.balance9.profit)):''):'')+
 quiet('Transferopbrengsten, tickets en premies komen eerst bij de club terecht. Lonen en andere kosten verlagen de winst. Van een uitkering ontvang je '+h.pct+'%. Een lagere clubwaarde kan je winst tenietdoen.')+'</details></div>';
}
function followed22(){
 const stakes=Object.entries(w.owner21.portfolio);
 const cards=stakes.map(([id,item])=>{
  const t=w.teams[id],rank=t.division===4?modWorldCompetitions.waitOrder21(w,t.country).indexOf(id)+1:standings(w,t.country,t.division).findIndex(r=>r.id===id)+1;
  const games=w.fixtures.filter(f=>f.h===id||f.a===id).sort((a,b)=>a.day-b.day),next=games.find(f=>!f.sc),recent=games.filter(f=>f.sc).slice(-5).reverse();
  const tx=(w.globe20?.transfers||[]).filter(x=>x[4]===id||x[5]===id).slice(0,5);
  const items=(w.globe20?.news||[]).filter(n=>n[4]===id).slice(0,4);
  const form=recent.map(f=>{const side=Number(f.a===id),delta=modWorldCompetitions.result44(f,side),letter=delta>0?'W':delta<0?'V':'G';return '<i class="form'+letter+'">'+letter+'</i>'}).join('');
  const dividend=modWorldDeals.ownerDividend21(w,t)*item.pct/100;
  const h=item.pct;
  return panel(t.name,'<div class="follow22">'+crest(t)+'<div><b>'+esc(t.country)+' · '+(t.pending22?'In voorbereiding':divName(t.division)+(rank?' · #'+rank+(recent.length?'':' voorlopig'):''))+'</b><small>'+h+'% in bezit · '+esc(t.boss20.name)+'</small></div></div>'+
   (form?'<div class="form22">'+form+'<small>Recentste eerst</small></div>':'')+
   (next?line15('Volgende wedstrijd',dateLabel(w,next.day),esc(name(next.h))+' – '+esc(name(next.a))):quiet('Nog geen volgend duel bekend.'))+
   (recent.length?'<details><summary>Laatste uitslagen</summary>'+recent.map(fixtureRow).join('')+'</details>':'')+
   modUiLicensing.riskPanel(w,t)+stakePanel22(t)+quoteHistory22(t)+(dividend?line15('Mogelijk dividend',cash(dividend),'Open je belang om de uitkering te bekijken.','own21:show:'+id):'')+
   '<details><summary>Transfers en nieuws</summary>'+empty15(tx.map(x=>line15(esc(x[3]),cash(x[6]),'S'+x[0]+' · '+(x[5]===id?'In':'Uit')+' · '+esc(x[7]==='Koopoptie'?'Koop na huur':x[7]))).join('')+items.map(x=>line15(esc(x[3]),'S'+x[0],esc(x[2]))).join(''),'Nog geen recente berichten.')+'</details>'+
   '<div class="actions">'+ownBtn21('show:'+id,'Mijn belang',true)+btn('clubview:'+id,'Clubprofiel','tiny')+(h>50?jump('Eigendom','Beleid','Beleid'):'')+'</div>');
 }).join('');
 return modUiLicensing.headline11(w,true)+(cards||panel('Mijn clubs',quiet('Zodra je aandelen koopt of een club opricht, volg je hier de club, wedstrijden en je rendement.')))+
 '<div class="actions">'+jump('Eigendom','Aandelen','Aandelenmarkt','primary')+jump('Eigendom','Oprichten','Eigen club')+'</div>'+estatesView22();
}
// Track club value per percentage point so that buying more shares cannot
// be mistaken for a gain. Only display observed marks, no backfilled quotes.
function quoteHistory22(t){
 const stake=w.owner21.portfolio[t.id];
 if(!stake)return '';
 const series=(stake.prices22||[]).filter(x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite));
 const value=modWorldDeals.ownerValue21(w,t).value,current=[w.year,w.day,value],last=series.at(-1);
 if(!last||last[0]!==current[0]||last[1]!==current[1]||last[2]!==value)series.push(current);
 const vals=series.map(a=>a[2]),low=Math.min(...vals),high=Math.max(...vals);
 const axis=(v,i)=>[3+274*i/Math.max(1,vals.length-1),28-43*(v-(low+high)/2)/Math.max(1,high-low,high*.05)];
 const points=vals.map((v,i)=>axis(v,i).join(',')).join(' '),[x,y]=axis(value,vals.length-1);
 const trend=value<vals[0]?'#ffa695':'#82edca';
 const chart=series.length>1?'<svg viewBox="0 0 280 60" width="280" height="60" role="img" aria-label="Geschatte clubwaarde per procentpunt"><path d="M3 7H277M3 28H277M3 50H277" stroke="#294455" fill="none"/><polyline points="'+points+'" stroke="'+trend+'" stroke-width="2" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="2.8" fill="'+trend+'"/></svg>':'';
 return '<details class="quotes22"><summary>Waarde van 1% · '+cash(value/100)+'</summary>'+chart+quiet('Bij instap, elk kwartaal en nu. De prijs per procentpunt laat de clubontwikkeling zien, ook als je zelf bijkoopt. Een bod kan hiervan afwijken.')+'<div class="quoteList22">'+series.reverse().map(([y,d,v])=>line15('S'+y+' · '+dateLabel({year:y},d),cash(v/100))).join('')+'</div></details>';
}
function investorNews22(){
 const keys=Object.keys(w.owner21?.portfolio||{}).filter(id=>id!==w.owner21.active&&id!==w.club);
 if(!keys.length)return '';
 const followed=new Set(keys);
 const latest=w.fixtures.filter(f=>f.sc&&(followed.has(f.h)||followed.has(f.a))).sort((a,b)=>b.day-a.day)[0];
 if(!latest)return '';
 const f=latest;
 return jump('Eigendom','Mijn clubs',crest(w.teams[f.h]||byId[f.h])+'<span>'+esc(name(f.h))+'</span><b>'+f.sc.join(' – ')+'</b><span>'+esc(name(f.a))+'</span>'+crest(w.teams[f.a]||byId[f.a]),'followResult22');
}

// A savings target is an annotation on the private account. Only bank entries
// move cash. Share targets follow the quote for the remaining percentage.
function savingGoal10(a){
 const g=a.goal10,q=modWorldDeals;
 if(!g||!['club','stake','cash'].includes(g.kind))return null;
 if(g.kind==='stake'){
  if(!/^c\d+$/.test(g.id)||!Number.isInteger(g.pct)||g.pct<1||g.pct>100)return null;
  const t=w.teams[g.id];
  if(!t)return {title:'Voormalige club',why:'De club is opgeheven. Kies een ander spaardoel.'};
  const v=q.ownerValue21(w,t),qty=g.pct-v.held,title=g.pct+'% van '+t.name;
  if(qty<=0)return {title,why:'Je bezit inmiddels '+v.held+'% van deze club.',action:jump('Eigendom','Mijn clubs','Mijn clubs')};
  if(qty>v.max||g.pct>50&&w.owner21?.active&&w.owner21.active!==t.id)return {title,why:'Dit belang is nu niet beschikbaar.'};
  return {title,target:q.shareQuote22(w,t,qty).ask,why:'Richtprijs voor '+qty+'% extra. De waarde kan veranderen.',action:btn('save10:show','Bekijk bod','tiny')};
 }
 if(g.kind==='club'){
  if(w.owner21?.active)return {title:'Eigen club',why:'Je hebt al zeggenschap over een club.',action:jump('Eigendom','Mijn clubs','Mijn clubs')};
  const cost=q.openingOwner21(w,me().country).cost;
  const extra=Number.isSafeInteger(g.extra)&&g.extra>0&&Number.isSafeInteger((cost+g.extra)*1000)?g.extra:0;
  return {title:'Eigen club',target:cost+extra,why:extra?cash(cost)+' voor de oprichting en '+cash(extra)+' in de clubkas voor spelers en andere kosten.':'Alleen de oprichting. Voor spelers en vaste lasten is dan nog niets gereserveerd.',action:btn('save10:found','Begroting','tiny')};
 }
 if(!Number.isSafeInteger(g.euros)||g.euros<1)return null;
 return {title:'Eigen bedrag',target:g.euros/1000,why:'Dit geld blijft vrij beschikbaar.'};
}
function wagePath49(target){
 const q=modWorldCoachFinance.savings49(w,target);
 if(!q.gap)return 'Nu betaalbaar. Daarna blijft '+cash(w.private21.cash-target)+' vrij.';
 if(q.day!=null)return 'Nog '+cash(q.gap)+' nodig. Mogelijk op '+dateLabel(w,q.day)+' als je loon op tijd komt en je niets uitgeeft.';
 return 'Nog '+cash(q.gap)+' nodig.'+(q.pay?' Ook met het resterende vaste loon ontbreekt dan '+cash(q.gap-q.pay)+'.':'');
}
function compareSavings49(){
 const q=modWorldDeals,F=modWorldCoachFinance,real=q.world42(w),a=w.private21;
 const country=real.teams[real.club]?.country||Object.keys(modWorldCompetitions.initialCo)[0];
 const {small,control}=F.opportunities49(w,country),holding=q.netOwner21(w);
 const item=x=>x?line15(x.pct+'% van '+esc(w.teams[x.id].name),cash(x.ask),
  (x.qty!==x.pct?'Nog '+x.qty+' procentpunten kopen. ':'')+wagePath49(x.ask))+
  btn('save10:peek-'+x.id+'-'+x.pct,'Bekijk '+x.pct+'% van '+esc(w.teams[x.id].name),'tiny'):'';
 const own=w.teams[w.owner21?.active];
 let budget='';
 if(own){
  budget=line15('Bijstorten bij '+esc(own.name),cash(a.cash),'Hoogstens het geld op je privérekening. De club kan er bestaande achterstanden mee betalen.')+
   btn('save10:deposit','Storting bekijken','tiny');
 }else{
  const open=q.openingOwner21(w,country),room=Math.ceil(open.running);
  budget=line15('Alleen de oprichting',cash(open.cost),wagePath49(open.cost))+
   line15('Met ruimte voor vaste lasten',cash(open.cost+room),wagePath49(open.cost+room))+
   quiet('Bij een lege selectie is tot seizoenseinde ongeveer '+cash(open.running)+' nodig voor de interim-trainer, staf, onderhoud en exploitatie. De inleg gaat in stappen van € 1.000. Reserveer daarnaast geld voor minstens vijf spelers.')+
   btn('save10:found','Oprichtingsbegroting','tiny');
 }
 return '<div class="compareSavings49">'+line15('Vrij op de bank',cash(a.cash))+
  line15('In clubbelangen',cash(holding.value),'Geschatte waarde. Alleen een uitgevoerde verkoop of uitkering levert geld op.')+
  line15('Vast loon tot seizoenseinde',cash(F.savings49(w,0).pay),'Nog te boeken bij ongewijzigd dienstverband. Achterstallig loon, premies en tekengeld zijn buiten deze raming gehouden.')+
  '<h3>Aandelen · '+esc(country)+'</h3>'+quiet('De laagste huidige vraagprijzen bij actieve clubs. Een prijs of aanbod kan veranderen voordat je tekent.')+
  (item(small)||quiet('Geen nieuw klein belang beschikbaar.'))+
  (own?quiet('Je hebt al een meerderheid.'):item(control)||quiet('Geen meerderheid beschikbaar.'))+
  '<h3>Eigen club</h3>'+budget+'</div>';
}
function savingsCard10(a){
 const g=savingGoal10(a);
 const edit=btn('save10:edit',g?'Aanpassen':'Spaardoel kiezen','tiny');
 if(!g)return '<div class="savePrompt10">'+edit+'<span>Volg de inleg voor een eigen club, een aandelenbelang of een zelfgekozen bedrag.</span></div>';
 const gap=g.target?Math.max(0,Math.round((g.target-a.cash)*1000)/1000):0;
 const pct=g.target?Math.min(100,100*a.cash/g.target):0;
 const progress=pct>=100?'100%':!pct?'0%':pct<.1?'&lt; 0,1%':Math.min(99.9,pct).toLocaleString('nl-NL',{maximumFractionDigits:1})+'%';
 return '<section class="saveCard10"><div class="privateHead10"><span>SPAARDOEL</span><strong>'+esc(g.title)+'</strong></div>'+
  (g.target?'<div class="privateTotal10"><b>'+(gap?'Nog '+cash(gap):'Doelbedrag beschikbaar')+'</b><small>'+progress+'</small></div><div class="saveTrack10" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Gespaard"><i style="width:'+pct+'%"></i></div><small>'+cash(a.cash)+' op de bank · doel '+cash(g.target)+'</small>':'')+
  '<p>'+esc(g.why)+'</p>'+(gap?'<p>'+esc(wagePath49(g.target))+'</p>':'')+'<div class="actions">'+edit+(g.action||'')+'</div></section>';
}
function salaryCard10(a){
 const c=a.contract,t=c&&w.teams[c.club],q=modWorldDeals;
 const pay=t?q.receivedSalary10(w,t):0;
 const entries=a.entries.filter(x=>x[0]===w.year&&x[5]&&x[3]>0);
 const total=entries.reduce((s,x)=>s+x[3],0);
 const salary=entries.filter(x=>x[2]==='Salaris').reduce((s,x)=>s+x[3],0);
 const due=Object.values(w.teams).reduce((s,team)=>s+(team.unpaid22||[]).reduce((sum,x)=>sum+(x.user?x.amount:0),0),0);
 const next=t&&q.nextSalary10(w,c);
 const context=next?'Gepland voor '+dateLabel(w,next.day):t?'Geen termijn meer gepland dit seizoen':'Geen lopend clubcontract';
 return '<div class="payCard10"><div class="privateHead10"><span>TRAINER · S'+w.year+'</span><strong>'+cash(total)+' ontvangen</strong></div>'+
 '<div class="privateSplit10"><div><small>Vast salaris</small><b>'+cash(salary)+'</b></div><div><small>Overige beloning</small><b>'+cash(total-salary)+'</b></div></div>'+
 (due?'<p class="unpaid10" role="status">'+cash(due)+' nog te ontvangen. Dit telt pas mee bij betaling.</p>':'')+
 (next?line15(context,cash(next.amount),t.name?'Salaristermijn · '+esc(t.name):'Salaristermijn','go15:Trainer:Contract'):'<p>'+esc(context)+'</p>')+
 '<details><summary>Contract en ontvangst</summary>'+(t?line15(teamHC21(c.club),cash(c.pay),'Afgesproken per seizoen')+modUiLicensing.scale11(c.pay,true)+line15('Salaris van deze club',cash(pay),'Gestort in seizoen '+w.year+' inclusief betaalde achterstanden'):'')+
 quiet('De club betaalt wekelijks. Een seizoen telt 52 loonweken op de verkorte spelkalender. Betaling hangt af van de clubkas. De bedragen erboven omvatten je trainersinkomsten bij alle clubs dit seizoen.')+
 (t?jump('Trainer','Contract','Mijn contract'):jump('Trainer','Vacatures','Vacatures'))+'</details></div>';
}
async function savingsAction10(key){
 const a=w.private21,d=$('#sheet');
 if(!a||w.custom)return true;
 const cost=modWorldDeals.openingOwner21(w,me().country).cost;
 if(key==='compare'){modal('Wat kan ik betalen?',compareSavings49());return true}
 if(key==='found'||key==='deposit'){
  d.close();go15('Eigendom',key==='found'?'Oprichten':'Organisatie');
  if(key==='found')$('.steps30 [data-step30="4"]')?.click();
  return true
 }
 if(key==='edit'){
  const own=w.owner21?.active;
  const view=a.goal10||{};
  modal('Privéspaardoel',quiet('Je spaardoel volgt het saldo van je privérekening. Je zet geen geld vast.')+
   (own?'':'<div class="saveEditor10"><h3>Eigen club · '+cash(cost)+'</h3>'+label('Extra startgeld voor de club (€)','<input type="number" inputmode="numeric" id="extra10" min="0" step="1000" value="'+(Number.isSafeInteger(view.extra)?view.extra*1000:0)+'">')+quiet('Kies een veelvoud van € 1.000. Denk aan vijf spelers, salarissen en onderhoud.')+btn('save10:club','Doel voor oprichting opslaan','primary')+'</div>')+
   '<div class="saveEditor10">'+label('Zelfgekozen bedrag in euro’s','<input type="number" inputmode="numeric" id="euros10" min="1" step="1" placeholder="Bedrag" value="'+(Number.isSafeInteger(view.euros)?view.euros:'')+'">')+btn('save10:cash','Bedrag opslaan')+'</div>'+
   quiet('Kies voor een aandelenbelang op de markt een club en percentage. Tik daar op ‘Als spaardoel’.')+
   '<div class="actions">'+btn('save10:market','Aandelenmarkt','tiny')+(a.goal10?btn('save10:clear','Doel wissen','tiny'):'')+'</div>');
  return true;
 }
 if(key==='market'){d.close();go15('Eigendom','Aandelen');return true}
 if(key==='show'||key.startsWith('peek-')){
  const parts=key.split('-'),peek=parts[0]==='peek';
  const g=peek?{kind:'stake',id:parts[1],pct:+parts[2]}:a.goal10,t=w.teams[g?.id];
  if(!t||g.kind!=='stake'||!savingGoal10({...a,goal10:g})?.target)return true;
  if(d.open)d.close();
  ownerSelected21=t.id;ownerCountry21=t.country;go15('Eigendom','Aandelen');
  const field=$('#ownQty21');
  if(field&&ownerSelected21===t.id){
   field.value=g.pct-modWorldDeals.ownerValue21(w,t).held;
   field.dispatchEvent(new Event('input'));
   field.closest('.stakeControls22')?.scrollIntoView({block:'center'});
  }
  return true
 }
 if(key==='budget'){
  const n=Number($('#ownCapital21')?.value)/1000;
  if(!Number.isSafeInteger(n*1000)||!Number.isSafeInteger(n)||n<cost){toast('Vul een hele inleg vanaf '+cash(cost)+' in.');return true}
  a.goal10={kind:'club',extra:n-cost};
  foundingBalance30(founderData22());
  await saveWorld(w);
  toast('Spaardoel bewaard · '+cash(n));return true
 }
 const input=key==='cash'?$('#euros10'):key==='club'?$('#extra10'):$('#ownQty21');
 const n=Number(input?.value)/(key==='club'?1000:1);
 if(key!=='clear'&&(!input?.value.trim()||!Number.isSafeInteger(n)||key==='cash'&&Math.round(n/1000*1000)!==n||n<(key==='club'?0:1)||key==='club'&&!Number.isSafeInteger((n+cost)*1000))){
  if(input){input.setCustomValidity(key==='club'?'Kies een veelvoud van € 1.000.':'Kies een geldig heel bedrag.');input.reportValidity();input.oninput=()=>input.setCustomValidity('')}
  return true
 }
 if(key==='stake'){
  const t=w.teams[ownerSelected21];
  if(!t)return true;
  const v=modWorldDeals.ownerValue21(w,t);
  if(n>v.max||n+v.held>50&&w.owner21?.active&&w.owner21.active!==t.id)return true;
  a.goal10={kind:key,id:t.id,pct:v.held+n};
 }else if(!d.open)return true;
 else if(key==='club')a.goal10={kind:key,extra:n};
 else if(key==='cash')a.goal10={kind:key,euros:n};
 else if(key==='clear')delete a.goal10;
 else return true;
 if(d.open)d.close();
 await saveWorld(w);
 if(key==='stake')go15('Trainer','Vermogen');
 else render();
 toast(key==='clear'?'Spaardoel gewist':'Spaardoel bewaard');return true;
}

