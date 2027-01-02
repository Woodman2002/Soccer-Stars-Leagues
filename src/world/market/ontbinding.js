// A wish to leave is evidence for a conversation, never advance consent.
// Both desks can ask the same player and must subscribe to the same terms.
// Money values are in thousands. Recompute the quote at the actual exit.
const separation=(()=>{
 function preference(w,t,p,remaining){
  const D=modWorldDeals,m=p.mood17,u=D.persona20(p),promised=D.target17[m?.role]||0;
  const path=modWorldRecruitment.minutes42(w,t,p,m?.role,p.contract>1&&w.day>=164?'next':'now');
  // Playing below one's role because of injury is different from being
  // overlooked while fit. An unknown calendar is no evidence of a snub.
  const share=path.available?path.minutes/(90*path.available):null;
  const recent=m?.recent?.length||0;
  const used=recent?D.rate17(p):null;
  const evidence=recent/(recent+2);
  const gap=Math.max(0,promised-(share??promised));
  const history=evidence*Math.max(0,promised-(used??promised));
  const unhappy=m?.request==='Transfer'||m?.departure42?.status==='open';
  const lowTrust=Math.max(0,.5-(p.life20?.trust??50)/100);
  const unsettled=(gap+history)*(u.minutes+u.ambition)+lowTrust+
   (unhappy?u.risk+u.minutes+u.ambition:0)+(m?.state||0)/3*(1-u.patience);
  const security=u.money+u.security+(1-u.risk);
  const attachment=(u.loyal+u.home)*(1-lowTrust)+
   (share??used??promised)*(u.minutes+u.ambition)+u.patience*evidence;
  const interest=unsettled-attachment;
  // A release gives up a paid job. The player values the opportunity
  // to look for work against the certainty of the remaining salary.
  const open=interest>0;
  // Comparable earnings are a bargaining reference, never a new job.
  // Above-market pay and time lost to injury make a waiver costlier.
  const typical=w.labour11?.[overall(p)]||D.base17(p);
  const rest=Math.max(0,(p.injuredUntil||0)-w.day);
  const term=Math.max(0,(p.contract-D.portion11(w))*end16(w));
  const available=term?Math.max(0,1-rest/term):0;
  const replaceable=Math.min(1,typical/wage(p))*available;
  const concession=Math.min(1,interest/Math.max(.001,security))*replaceable;
  const ask=open?modWorldFinance.round9(remaining*(1-concession)):null;
  const reason=!open?unhappy?'Hij zoekt een transfer, maar wil pas weg als hij een andere baan heeft.':
   'Hij wil zijn contract houden. Een vergoeding alleen trekt hem niet over de streep.':
   history>gap?'Hij speelde minder dan afgesproken en wil elders spelen.':
   gap>0?'Hij verwacht hier te weinig speeltijd en wil zijn opties verkennen.':
   'Hij wil vrij kunnen onderhandelen, ook zonder nieuwe club.';
  return {open,ask,preference:reason,share,used,unhappy};
 }
 function quote(w,t,p,amount){
  const D=modWorldDeals,F=modWorldFinance;
  const no=reason=>({ok:false,reason});
  if(!w||w.custom||w.finished||!t||w.teams[t.id]!==t||t.insolvent22)return no('Er is geen actief clubcontract om te beëindigen.');
  if(!p||!t.roster.includes(p)||p.loan||p.coverSlot!=null||!(p.contract>0))return no('Dit is geen eigen spelerscontract. Een lopende huur heeft eigen afspraken.');
  if(agreement14(w,p))return no('De speler heeft al een bindende overstap afgesproken.');
  if(!D.canRelease11(w,t,p))return no('De club kan deze speler niet laten vertrekken.');
  const elapsed=D.portion11(w),weekly=wage(p);
  const remaining=F.round9(52*weekly*Math.max(0,p.contract-elapsed));
  const offer=preference(w,t,p,remaining);
  const fee=amount===undefined?offer.ask:amount;
  // Leave ALL salary earned through today in the normal payroll. Existing
  // adjustments include any time spent with a previous employer.
  const adjustment=(t.payAdjustment||0)+52*weekly*elapsed;
  const after={...t,payAdjustment:adjustment,roster:t.roster.filter(x=>x!==p)};
  const pay=F.shortTerm42(w,after),before=F.shortTerm42(w,t);
  const reserved=F.round9(F.reserved44(w,t)+pay.arrears);
  const budget=F.round9(t.cash-reserved);
  const terms={...offer,weekly,adjustment,remaining,pay,before,reserved,budget,fee,
   role:p.mood17?.role,contract:p.contract,club:t.id,id:p.id,day:w.day,year:w.year};
  function result(reason){return {...terms,ok:!reason,reason}}
  if(!offer.open)return result(offer.preference);
  if(!Number.isFinite(fee)||fee<0||!Number.isSafeInteger(Math.round(fee*1000))||F.round9(fee)!==fee)
   return result('Vul de vergoeding in hele euro’s in. Nul mag ook.');
  if(fee<offer.ask)return result('Hij vraagt minimaal '+cash(offer.ask)+' om nu te vertrekken.');
  const permit=modWorldLicence.permit11(w,t,'release',fee,0,52*weekly);
  if(!permit.ok)return result(permit.reason);
  if(fee>0&&fee>budget)return result('De clubkas is te klein na aftrek van achterstanden en bindende termijnen.');
  return result('');
 }
 function settle(w,t,p,q){
  const D=modWorldDeals,F=modWorldFinance;
  const text=p.name+' en '+t.name+' beëindigen het contract in onderling overleg. Hij is nu transfervrij.';
  modWorldLoans.handoff12(w,t,null,p);
  t.payAdjustment=q.adjustment;
  if(q.fee){
   t.cash=F.round9(t.cash-q.fee);
   flow(t,'fees',q.fee);
  }
  p.prior20={...D.previous42(w,t,p),exit42:'mutual',day:w.day};
  p.free20=w.year;
  D.relations21.exit(w,t,p,false,'Contract ontbonden');
  modWorldPlayerDialogue.complete(t,p);
  // There is no sale price and no buyer. Keep instalments from past
  // purchases and earned bonuses untouched. Cancel unsigned business.
  const base=D.world42(w);
  if(base.rentRequests49)modWorldLoans.endRequests49(base,p,null,false);
  clearPre42(w,p.id,'Zijn contract is in onderling overleg beëindigd.');
  lost14(w,p,null,p.name+' is nu transfervrij.');
  for(const x of [w.incoming,...w.inbox28||[]])if(x?.id===p.id)logBid(w,x,'Ontbinding');
  modWorldPrices.moved28(w,p,t,null,0,false);
  if(w.saleListings)delete w.saleListings[p.id];
  if(w.crossBids42)w.crossBids42=w.crossBids42.filter(x=>x.id!==p.id);
  if(t.course12?.id===p.id)delete t.course12;
  if(w.training?.id===p.id&&w.training.club===t.id)w.training=null;
  t.roster.splice(t.roster.indexOf(p),1);
  p.contract=0;
  for(const k of ['mood17','week17','salaryFactor','available20','review29','recovery43','sellOn','terms20','exit20','role42','intent32'])delete p[k];
  w.free.push(p);
  modWorldRecruitment.invalidate14(t);
  D.log20(w,p,'Contract ontbonden',t.id,q.fee,'Wederzijds akkoord');
  D.news20(w,'Contract',text,t.id,p.id);
  if(D.controls42(w,t))note(w,text+(q.fee?' De club betaalt '+cash(q.fee)+'.':' Geen vertrekvergoeding.'),t.id);
  else if(w.owner21?.portfolio?.[t.id])note(w,text,t.id);
  return true;
 }
 function accept(w,expected){
  const t=w.teams[w.club],D=modWorldDeals;
  if(!expected?.ok||!t||w.unemployed20||!D.controls42(D.world42(w),t)||expected.club!==t.id)return false;
  const p=t.roster.find(x=>x.id===expected.id);
  const q=quote(w,t,p,expected.fee);
  if(!q.ok||['day','year','ask','contract','role','weekly','budget','remaining'].some(k=>q[k]!==expected[k]))return false;
  return settle(w,t,p,q);
 }
 // Reconsider a previously advertised job after observing the market.
 // A club will not pay to lose needed cover or an active sale prospect.
 function consider(w,t,p){
  const D=modWorldDeals;
  if(!w||w.finished||w.custom||!t||w.teams[t.id]!==t||D.controls42(w,t)||!D.canRelease11(w,t,p)||
    p.available20!==w.year||!D.listingAge43(w,t,p)||!p.mood17||p.recovery43?.club!==t.id||
    w.preBids42?.some(x=>x.id===p.id)||w.crossBids42?.some(x=>x.id===p.id&&x.due>=w.day)||
    entries14(w).some(([,bids])=>bids.some(x=>x.id===p.id&&x.state!=='done')))return false;
  const b=t.board20,days=D.listingAge43(w,t,p);
  // A scout's visit increases the chance of an offer, without becoming
  // a veto. The value of waiting falls with unsuccessful advertising.
  const leads=Math.log1p(D.liveInterest42(w,t,p).length);
  const opportunity=modWorldPrices.askingPrice(w,t,p)/(1+days/((1+26*b.patience)*(1+leads)));
  const remaining=modWorldFinance.round9(52*wage(p)*Math.max(0,p.contract-D.portion11(w)));
  if(remaining<=opportunity||activeSale42(w,t,p))return false;
  const q=quote(w,t,p);
  if(!q.ok||q.remaining-q.fee<=opportunity||q.fee>0&&q.fee>q.budget-q.pay.players-q.pay.coach)return false;
  const d=D.retention20(w,t,p);
  if(d.starter||d.shortage>0||d.bridge||d.retain||d.contribution>0)return false;
  // Unlike a sale, an agreed release takes effect immediately, even
  // outside a transfer window. Do not lose an essential fifth player.
  const R=modWorldRecruitment;
  if(R.fixtureRisk46(w,t,p,undefined,w.day).games)return false;
  const next=R.entryGroup43(w,t);
  if(next.length<=5&&next.some(x=>x.id===p.id))return false;
  return settle(w,t,p,q);
 }
 return {quote,accept,consider};
})();
