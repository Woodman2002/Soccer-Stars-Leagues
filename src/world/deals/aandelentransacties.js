// A new issue funds the club. The investor already owns a fraction of
// the pre-money value. Solve (held*value+deposit)/(value+deposit) for the
// requested final holding. Existing shares are diluted, never cashed out.
function issue11(w,t,confirm=false){
 if(!t||w.custom||w.finished||w.teams[t.id]!==t||t.insolvent22||t.pending22||t.founded21&&t.policy21||
    t.issue11?.year===w.year||t.watch11?.level<3||!t.watch11)return null;
 const v=ownerValue21(w,t),held=v.held;
 if(!v.max||held>=50||!v.value)return null;
 const gap=modWorldFinance.round9(Math.max((t.playerDue11||0)+(t.salaryDue22||0)-t.cash,-modWorldFinance.budgetForecast(w,t).closing));
 if(gap<=0)return null;
 const board=t.board20;
 const room=Math.min(v.max,50-held,Math.floor((100-held)*(1-board.tradition)/(2-board.finance*.5)));
 if(room<1)return null;
 const qty=Math.min(room,Math.ceil(gap*(100-held)/(v.value+gap))),pct=held+qty;
 const cost=Math.ceil(v.value*qty/(100-pct));
 if(!Number.isSafeInteger(cost)||cost<1)return null;
 const terms={held,qty,pct,cost,gap,value:v.value,affordable:(w.private21?.cash||0)>=cost};
 if(!confirm)return terms;
 if(!terms.affordable||confirm!==JSON.stringify([t.id,w.year,w.day,terms]))return null;
 if(!ownerEntry21(w,t,-cost,'Emissie '+qty+'%'))return null;
 const z=owner21(w),a=z.portfolio[t.id]??={since:w.year,pct:0,old:t.owner20};
 // The two outside shareholders are diluted together. Keep the
 // percentage sum integral even when both hold a fractional claim.
 if(v.fund)z.fund49[t.id].pct=Math.round(v.fund*(100-pct)/(100-held));
 a.pct=pct;a.since=w.year;a.day=w.day;delete z.offers[t.id];chair21(w,t);
 modWorldFinance.accrue10(w,t);
 post20(t,'ownerCapital21',cost);clearArrears11(w,t);
 t.issue11={year:w.year,day:w.day,pct,qty,cost};
 stockMark22(w,t.id);
 news20(w,'Toezicht',t.name+' haalt '+modWorldMarket.cash(cost)+' op via een aandelenuitgifte. Het herstel wordt opnieuw beoordeeld.',t.id);
 return terms;
}
function sharePrice49(v,board,qty,held){
 const control=qty+held>50&&held<=50;
 const concession=control?Math.max(0,.14+.32*board.tradition+.13*board.ambition-.2*v.pressure):0;
 // The premium is for control of the club, even if a single share tips the balance.
 return Math.ceil(v.value*(qty/100*v.premium+concession));
}
function shareQuote22(w,t,qty){
 const v=ownerValue21(w,t),control=qty+v.held>50&&v.held<=50;
 const ask=sharePrice49(v,t.board20,qty,v.held);
 const investor=modWorldCoachFinance.investors(w,t,v);
 const sale=Number.isSafeInteger(qty)&&qty>0&&qty<=investor.max?modWorldFinance.round9(investor.per*qty):0;
 return {control,ask,sale,investor}
}
function stake22(w,t){
 const pct=pct21(w,t.id),value=ownerValue21(w,t).value*pct/100;
 const entries=(w.owner21?.book||[]).filter(x=>x.id===t.id);
 const net=entries.reduce((s,x)=>s+x.amount,0);
 const dividends=entries.reduce((s,x)=>s+(x.what==='Dividend'?x.amount:0),0);
 const result=value+net,details=equityResult21({owner21:{book:entries}},{result,value,dividends});
 return {pct,value,dividends,result,...details}
}
function netOwner21(w){
 let value=0,dividends=0,net=0;
 for(const [id,a] of Object.entries(w.owner21?.portfolio||{}))value+=ownerValue21(w,w.teams[id]).value*a.pct/100;
 for(const x of w.owner21?.book||[]){net+=x.amount;if(x.what==='Dividend')dividends+=x.amount}
 return {value,dividends,result:value+net};
}
function ownerEntry21(w,t,amount,what){
 if(modWorldCoachFinance.balance44(w.private21?w.private21.cash:0,amount)==null||
    amount&&!modWorldDeals.payPrivate21(w,amount,what+' · '+t.name))return false;
 owner21(w).book.unshift({year:w.year,day:w.day,id:t.id,amount,what});return true;
}
function chair21(w,t){
 const z=owner21(w),a=z.portfolio[t.id],base=world42(w);
 // Only a change of desk ends the seller's quoted prices. A continuing
 // trainer keeps authority. Leave invitations without a price and actual
 // bids alone. On acquisition, do not revive a former owner's private offer.
 const trainer=!base.unemployed20&&base.club===t.id&&t.licence?.action!=='bankrupt';
 if((a.pct>50)!==(z.active===t.id)&&!trainer){
  modWorldLoans.closeRentDesk49(base,t);
  for(const [id,row] of Object.entries(base.saleListings||{})){
   if(row?.owner!==t.id)continue;
   const player=t.roster.find(p=>p.id===id);
   if(a.pct<=50||!player||modWorldPrices.publicAsk42(base,t,player)==null)delete base.saleListings[id];
  }
 }
 if(a.pct>50){
  const acquired=z.active!==t.id;
  z.active=t.id;
  if(acquired){talent29.takeScouts42(w,t);delete t.agentReply49}
  t.owner20=a.pct===100?'Privébezit · jij':'Consortium · jij hebt de meerderheid';
  t.policy21??={style:t.style,vision:'Balans',goal:'Opbouwen',transfer:null,cap:null,relation:50};
 }else{
  if(z.active===t.id){
   talent29.handover31(w,t);
   if(w.unemployed20||w.club!==t.id){talent29.leaveScouts42(w,t);delete t.playerTalk34}
   z.active=null;delete t.policy21;delete t.desk42;delete t.offers22
  }
  t.owner20=a.old;
 }
 if(!a.pct)delete z.portfolio[t.id];
}
// A full block may need a new buyer. Identical circumstances within
// the season produce the same mandate. Reopening the dialog never draws
// new investors, adds to club funds or changes an existing valuation.
function takeover42(w,t){
 const a=w.owner21?.portfolio?.[t?.id];
 if(!a||w.teams[t.id]!==t||a.pct<=50||t.insolvent22||w.finished||w.custom)return null;
 const v=ownerValue21(w,t),investor=modWorldCoachFinance.investors(w,t,v);
 if(!investor.unlocked||!v.value)return null;
 const r=modCoreRandom.random(modCoreRandom.hash([w.seed,t.id,w.year,'overnamemandaat'].join('/')));
 const capital=modWorldCoachFinance.balance44(investor.cash,w.owner21.market42??0);
 if(capital==null)return null;
 const room=Math.max(0,v.income-v.shortfall);
 const support=Math.max(0,t.support20||0)/100;
 const pressure=Math.tanh((v.due+v.shortfall)/Math.max(1,v.value));
 const proceeds=v.ground+v.players+Math.max(0,t.cash)-v.due;
 const opportunity=room*(.4+support+r())+proceeds*(.55+.4*r());
 const offer=Math.min(capital,Math.floor(Math.min(v.value,opportunity)*(1-.4*pressure)*a.pct/100));
 return {pct:a.pct,capital,sale:Math.max(0,offer),year:w.year};
}
function sellControl42(w,t,expected){
 const q=takeover42(w,t);
 if(!q||!q.sale||expected!==q.sale)return 'Er is geen geldig overnamebod voor dit bedrag.';
 const z=w.owner21,stake=z.portfolio[t.id];
 const investor=modWorldCoachFinance.investors(w,t,ownerValue21(w,t));

 // Spend local buyers' savings first. Any balance comes out of a
 // separate acquisition fund. Neither payment enters the club treasury.
 const local=Math.min(q.sale,investor.cash);
 const CF=modWorldCoachFinance;
 const draft={...w,owner21:{...z,investors34:{...z.investors34}}};
 if(!CF.transfer(draft,t,-local,investor.cash)||!CF.take44(draft,CF.balance44(q.sale,-local))||
    !ownerEntry21(w,t,q.sale,'Verkoop '+q.pct+'%'))return 'De koopsom kon niet worden geboekt.';
 for(const k of ['investors34','market42','origins44'])z[k]=draft.owner21[k];
 (z.acquisitions42??=[]).push({...q,id:t.id,day:w.day});
 stake.pct=0;stake.old='Investeringsgroep';chair21(w,t);z.refused[t.id]=w.year;
 news20(w,'Bestuur',t.name+' is overgenomen. Het nieuwe bestuur respecteert de lopende contracten.',t.id);
 return 'Je hele belang is verkocht voor '+modWorldMarket.cash(q.sale)+'.';
}
function tradeOwner21(w,t,qty,bid){
 if(!t||w.teams[t.id]!==t||w.custom||w.finished||t.insolvent22||!Number.isInteger(qty)||!qty)return 'Kies een heel percentage.';
 const v=ownerValue21(w,t),held=v.held,stake=held+qty;
 if(stake<0||stake>100)return 'Controleer je belang.';
 if(qty<0){
  const z=w.owner21;
  if(z.portfolio[t.id].since>=w.year||z.portfolio[t.id].since===w.year-1&&w.day<(z.portfolio[t.id].day||0))return 'De aandelen zijn tot een vol seizoen na aankoop geblokkeerd.';
  const {sale:amount,investor}=shareQuote22(w,t,-qty);
  if(amount<=0||!modWorldCoachFinance.transfer(w,t,-amount,investor.cash,
     ()=>ownerEntry21(w,t,amount,'Verkoop '+(-qty)+'%')))return 'Er is geen koper voor dit belang.';
  z.portfolio[t.id].pct=stake;chair21(w,t);z.refused[t.id]=w.year;
  return 'Verkocht voor '+modWorldMarket.cash(amount)+'.';
 }
 if(qty>v.max)return v.association?'Deze ledenclub geeft geen aandelen uit.':'De aandeelhouders gaan niet zo ver.';
 if(stake>50&&(w.jobOffer?.signed&&w.jobOffer.id===t.id||w.private21?.next?.club===t.id))return 'Rond eerst de lopende aanstelling bij deze club af.';
 if(stake>50&&w.owner21?.active&&w.owner21.active!==t.id)return 'Eén controlerend belang tegelijk. Verkoop eerst je meerderheid elders.';
 if(stake>50&&t.licence?.action==='bankrupt')return 'Wacht op de afronding van de doorstart.';
 if(!Number.isSafeInteger(bid)||bid<1)return 'Bied in hele duizenden euro’s.';
 const {ask:price}=shareQuote22(w,t,qty);
 if(bid<price){
  const z=owner21(w);
  const n=z.offers[t.id]?.year===w.year?z.offers[t.id].n+1:1;
  z.offers[t.id]={year:w.year,n,price,qty};
  if(n>=3||bid<.55*price){z.refused[t.id]=w.year;return 'Het bod lag te laag. De eigenaar breekt de gesprekken af voor dit seizoen.'}
  return 'Tegenvoorstel voor '+qty+'% van de aandelen · '+modWorldMarket.cash(price)+'.';
 }
 const parts=sellers49(v,qty,bid);
 if(!settleFund49(w,t,parts.toLocal,parts.toFund,
    ()=>ownerEntry21(w,t,-bid,'Aankoop '+qty+'%')))return 'De koopsom kan niet uit het beschikbare vermogen worden betaald.';
 releaseFund49(w,t,parts.fund);
 const z=w.owner21;
 if(stake>50){if(w.jobOffer?.id===t.id)delete w.jobOffer;for(const x of w.applications||[])if(x.id===t.id&&x.state==='In behandeling')x.state='Teruggetrokken'}
 const a=z.portfolio[t.id]??={since:w.year,pct:0,old:t.owner20};
 a.pct=stake;a.since=w.year;a.day=w.day;delete z.offers[t.id];chair21(w,t);if(!held)stockMark22(w,t.id);
 if(stake>50&&held<=50)news20(w,'Bestuur',t.name+' krijgt een nieuwe meerderheidsaandeelhouder.',t.id);
 return 'Je bezit nu '+stake+'%. De verkoper ontvangt de koopsom.';
}
function dividendLimit42(w,t){
 const b=t.ledger;
 if(!b||b.year!==w.year-1||w.finished||w.custom||t.insolvent22||t.pending22||t.owner20==='Ledenvereniging'||
    t.salaryDue22||t.playerDue11||modWorldLicence.restricted49(t,w.year)||t.dividend21===w.year||t.cash<=0||t.debt20>0)return 0;
 // Deposits, principal and advance tickets are not distributable profit.
 const profit=b.balance9?.profit??((b.net||0)-(b.ownerCapital21||0)-(b.takeover20||0)-(b.investor||0)-(b.rescue||0)-Math.max(0,b.principal20||0)-(b.liquidation||0));
 if(!(profit>0))return 0;
 const v=ownerValue21(w,t),plan=modWorldFinance.budgetForecast(w,t);
 const liabilities=Math.max(v.due,modWorldFinance.dueNow42(w,t));
 // Cash and bills are kept in euros. Subtract in the same unit before
 // taking whole thousands. Half of an odd payroll still reserves 50 cents.
 const euros=n=>Math.round(n*1000);
 const room=Math.min(euros(t.cash)-euros(liabilities),euros(plan.prudent29))-euros(plan.payroll)/2-euros(plan.maintenance);
 return Math.max(0,Math.floor(Math.min(profit,room/1000)));
}
function ownerDividend21(w,t){
 const a=w.owner21?.portfolio?.[t.id];
 if(!a||a.since>=w.year)return 0;
 return a.pct>50?dividendLimit42(w,t):distribution42(w,t);
}
function distribution42(w,t){
 const b=t.board20;
 // A return to shareholders competes with the next investment cycle.
 const appetite=Math.max(0,(b.business+b.finance-b.investment-b.growth)/2);
 return appetite?Math.floor(dividendLimit42(w,t)*appetite+1e-8):0;
}
function payDividend42(w,t,payout){
 const pct=pct21(w,t.id),share=modWorldFinance.round9(payout*pct/100);
 const fund=modWorldFinance.round9(payout*fundStake49(w,t.id)/100);
 const other=modWorldCoachFinance.balance44(payout,-modWorldFinance.round9(share+fund));
 const left=modWorldCoachFinance.balance44(modWorldFinance.round9(t.cash),-payout);
 if(other==null||left==null||!settleFund49(w,t,other,fund,
    ()=>!share||ownerEntry21(w,t,share,'Dividend')))return false;
 post20(t,'dividend21',-payout);t.cash=left;t.dividend21=w.year;
 return true;
}
function shareholderDay42(w,t){
 const a=w.owner21?.portfolio?.[t.id];
 if(w.teams[t.id]!==t||w.day!==1||t.policy21||a&&(a.pct>=50||a.since>=w.year))return;
 const payout=distribution42(w,t);
 if(!payout||!payDividend42(w,t,payout))return;
 // Some holders retain their share of the distribution for this club;
 // others commit it to acquiring a new interest. Never pledge it twice.
 const others=modWorldFinance.round9(payout-modWorldFinance.round9(payout*((a?.pct||0)+fundStake49(w,t.id))/100));
 modWorldCoachFinance.allot42(w,t,modWorldFinance.round9(others*(1-t.board20.investment)));
}
function invest42(w,t,n,external=false){
 // Voluntary injections accept whole euros. The automatic investment
 // process still budgets in whole thousands. Test both sides before debit.
 if(!t||w.teams[t.id]!==t||t.insolvent22||w.custom||!validOffice49(w)||n<=0||
    (external?!Number.isSafeInteger(n):w.finished||modWorldCoachFinance.balance44(0,n)==null))return false;
 const before=modWorldFinance.round9(t.cash),after=modWorldFinance.round9(t.cash+n);
 if(!Number.isSafeInteger(Math.round(after*1000))||modWorldFinance.round9(after-before)!==n)return false;
 if(external){
  const cash=w.owner21?.investors34?.[t.id]??0;
  if(t.policy21||pct21(w,t.id)+fundStake49(w,t.id)>=50||t.owner20==='Ledenvereniging'||n>cash||
    !modWorldCoachFinance.transfer(w,t,-n,cash))return false;
 }else if(pct21(w,t.id)<=50||w.owner21.active!==t.id||!ownerEntry21(w,t,-n,'Kapitaalstorting'))return false;
 modWorldFinance.accrue10(w,t);
 post20(t,'ownerCapital21',n);t.cash=modWorldFinance.round9(t.cash);clearArrears11(w,t);
 return true;
}
function repaymentRoom49(w,t){
 const due=modWorldFinance.dueNow42(w,t)+(t.salaryDue22||0)+(t.playerDue11||0);
 return Math.max(0,Math.min(t.debt20||0,Math.floor(t.cash-due)));
}
function ownerFund21(w,t,mode,n){
 const a=w.owner21?.portfolio?.[t?.id];
 if(!a||w.teams[t.id]!==t||t.insolvent22||!validOffice49(w)||w.custom)return 'Je bezit geen actieve aandelen.';
 if(mode==='dividend'){
  const limit=ownerDividend21(w,t);
  if(n!=null&&(!Number.isSafeInteger(n)||n<0||n>limit||a.pct<=50&&n&&n!==limit))return 'Kies een geldige uitkering binnen de beschikbare winst.';
  if(n===0)return 'Geen uitkering. De winst blijft bij de club.';
  const payout=n??limit,share=modWorldFinance.round9(payout*a.pct/100);
  if(!payout||!payDividend42(w,t,payout))return 'Geen uitkeerbare winst of onvoldoende vrije kas.';
  return 'Dividend ontvangen · '+modWorldMarket.cash(share)+'.';
 }
 if(a.pct<=50||n<=0||(mode==='inject'?modWorldCoachFinance.balance44(0,n)==null:!Number.isSafeInteger(n)))return 'Een meerderheid en een positief bedrag zijn nodig.';
 if(mode==='debt'){
  if(n>repaymentRoom49(w,t))return 'Betaal eerst opeisbare termijnen en achterstallige lonen. Controleer ook de restschuld.';
  modWorldFinance.accrue10(w,t);post20(t,'principal20',-n);t.debt20-=n;return t.debt20?'Extra aflossing geboekt.':'Lening afgelost. Opgebouwde rente volgt bij de jaarafsluiting.';
 }
 if(mode!=='inject'||!invest42(w,t,n))return 'Controleer je persoonlijke vermogen.';
 return 'Het bedrag is als eigen vermogen geboekt, zonder extra aandelen.';
}
