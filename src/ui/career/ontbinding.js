// The confirmation belongs to one open sheet, one player and one club.
// A restored game must request a fresh quote before it can settle anything.
const signedExits=new WeakMap();
function exitReview(t,p,q){
 const G=modUiTransferTerms.squadOutlook,now=G.at(w,t,w.day);
 const plan=modWorldRecruitment.registration43(w,t);
 const after=now.ready.filter(x=>x.id!==p.id);
 const future=modWorldRecruitment.entryGroup43(w,t).filter(x=>x.id!==p.id);
 const closed=modWorldDeals.releaseRisk42(w,t,p).next45;
 const risks=[];
 if(closed)risks.push(saleTerms14(t.id,p.id));
 else if(after.length<5)risks.push('Vandaag zijn er minder dan vijf spelers inzetbaar. Zonder vijftal riskeer je een reglementaire nederlaag.');
 if(!closed&&future.length<5)risks.push('Voor de inschrijving zijn er nog onvoldoende inzetbare spelers met een contract.');
 if(q.fee>q.remaining)risks.push('De vergoeding is hoger dan het resterende vaste loon.');
 if(q.budget-q.fee<q.pay.coach+q.pay.players)risks.push('De resterende kas dekt na reserveringen niet de hele volgende loonbetaling. Inkomsten en uitgaven kunnen dit veranderen.');
 const open=modWorldIncoming.all28(w).filter(x=>x.id===p.id).length+(w.crossBids42||[]).filter(x=>x.id===p.id&&x.from===t.id).length;
 if(open)risks.push('Bij akkoord vervallen ook de open biedingen op deze speler.');
 if(p.sellOn)risks.push('Er is geen verkoopwinst. Het recht van de vorige club op een aandeel in een latere verkoop vervalt.');
 if(w.training?.id===p.id||t.course12?.id===p.id)risks.push('De lopende training stopt. De gemaakte kosten blijven staan.');
 const forecast=q.share==null?'onbekend':modUiShared.minuteShare49(q.share);
 const saving=modWorldFinance.round9(q.remaining-q.fee);
 const amount=n=>'<b class="exitCash49">'+cash(n)+'</b>';
 return '<section class="renew15 reviewSale49 separationSheet">'+authority49(t)+'<h3>'+esc(p.name)+' · direct transfervrij</h3>'+
  quiet('De speler is akkoord. Als je bevestigt, vertrekt hij vandaag. Je club krijgt geen transfersom.')+
  line15('Je betaalt nu',cash(q.fee))+
  line15('Clubkas na vertrek',cash(t.cash-q.fee),'Nu '+amount(t.cash))+
  line15('Loon dat vervalt',cash(q.remaining),amount(q.weekly)+' per week t/m '+contract16(w,p.contract))+
  line15(saving<0?'Extra kosten':saving===0?'Verschil':'Besparing',cash(Math.abs(saving)),'Tot de einddatum, zonder vervanger of voorwaardelijke premies')+
  (q.pay.day==null?'':line15('Spelersloon op '+dateLabel(w,q.pay.day),cash(q.pay.players),'Als hij blijft '+amount(q.before.players)))+
  line15('Achterstallig loon en termijnen',cash(q.reserved),'Eerder verdiend loon en openstaande rekeningen blijven verschuldigd.')+
  line15('Nu inzetbaar',now.ready.length+' → '+after.length)+
  line15('Verwacht bij inschrijving · seizoen '+plan.year,plan.available+' → '+future.length,'Alleen spelers met een contract. Hersteldagen kunnen nog veranderen.')+
  line15('Rol die vrijkomt',esc(modWorldDeals.roles17[q.role]||'Onbekend'),'Verwachte speeltijd als hij fit is · '+forecast)+
  risks.map(reason=>'<p class="warning17">'+esc(reason)+'</p>').join('')+
  (closed?'':G.delta(w,t,now.ready,after,null,'Verwachte opstelling en inzet bij direct vertrek.'))+
  '<div class="actions">'+btn('close','Contract behouden')+btn('approveExit','Contract nu beëindigen','primary')+'</div></section>';
}
function proposeExit(id){
 const t=me(),p=t.roster.find(x=>x.id===id);
 const q=modWorldMarket.separation.quote(w,t,p);
 if(!p||!q.open){
  modal('Contract blijft lopen',authority49(t)+'<p>'+esc(q.reason)+'</p>'+btn('close','Terug'));
  return;
 }
 modal('In overleg uit elkaar','<div class="renew15 reviewSale49 separationSheet">'+authority49(t)+'<h3>'+esc(p.name)+'</h3>'+
  quiet('Hij vertrekt vandaag als jullie allebei akkoord gaan. Je kunt het voorstel eerst controleren.')+
  line15('Weekloon',cash(q.weekly),esc(modWorldDeals.roles17[q.role]||'')+' · t/m '+contract16(w,p.contract))+
  line15('Resterend vast loon',cash(q.remaining))+'<p>'+esc(q.preference)+'</p>'+
  line15('De speler vraagt',cash(q.ask),'Eenmalige betaling door de club')+
  label('Jouw voorstel in euro’s','<input id="exitPayment" type="text" required data-euros="1" inputmode="numeric" value="'+Math.round(q.ask*1000)+'">')+
  '<p id="exitReply" role="status"></p><div class="actions">'+btn('close','Contract behouden')+
  btn('checkExit','Voorstel controleren','primary')+'</div></div>');
 const input=$('#exitPayment'),button=$('#sheet [data-act="checkExit"]');
 const update=()=>{
  const euros=readEuros49(input),offer=modWorldMarket.separation.quote(w,t,p,Number.isSafeInteger(euros)?euros/1000:NaN);
  $('#exitReply').textContent=offer.reason||'De speler stemt in. Controleer eerst de gevolgen voor de club.';
  button.disabled=!offer.ok;
  signedExits.set(button,{t,p,offer});
 };
 input.oninput=update;update();
}
