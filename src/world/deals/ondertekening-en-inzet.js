function sign17(p,t,w,deal){
 if(w.preBids42?.length)modWorldMarket.clearPre42(w,p.id,'Hij tekent bij '+t.name+'.');
 modWorldPlayerDialogue.complete(t,p);
 talent29.graduate(w,t,p);
 if(w.globe20){
  const renew=p.mood17?.club===t.id&&!p.loan;
  if(!renew)p.intent32={club:t.id,sign:deal.fee||deal.signing||0};
  p.terms20=deal.options20||options20(w,t,p,{});
  p.role42={club:t.id,coach:t.boss20?.id||t.id,by:t.id===w.owner21?.active?'Eigenaar':t.boss20?.name||t.name,
   year:w.year,day:w.day,role:deal.role,years:deal.years,rating42:overall(p)};
  delete p.lead29;delete p.free20;delete p.prior20;delete p.available20;delete p.review29;delete p.recovery43;delete p.exit20;if(renew)w.globe20.activity.renew++;
  const prior=p.mood17?.club&&employer42(w,p.mood17.club);
  if(!renew&&prior)relations21.exit(w,prior,p,false);
  log20(w,p,renew?'Verlenging':'Contract',t.id,deal.weekly,roles17[deal.role]+' · '+deal.years+' jr');
  if(renew&&p.terms20.step42)log20(w,p,'Stap hoger afgesproken',t.id,0,'Meewerken aan een sportieve stap hoger');
 }
 if(deal.years>0&&p.mood17?.club!==t.id)p.joined17=w.year;p.week17=deal.weekly;p.contract=deal.years+Number(!deal.renew&&!w.finished&&(w.day>=164||!!p.loan));delete p.salaryFactor;
 const old=p.mood17;
 if(old?.club===t.id){
  if(!p.loan){
   const sporting=old.departure42?.sporting&&old.departure42.status!=='closed';
   resolveDeparture42(w,t,p,'Nieuwe voorwaarden overeengekomen');
   // Clear the resolved objection in both representations. A concurrent
   // dispute about playing time survives the signature.
   if(sporting&&!old.run&&rate17(p)>=target17[deal.role])old.state=0;
  }
  if(deal.role>old.role)delete old.raise;old.run=Math.max(0,old.run-1);old.role=deal.role}
 else reset17(p,deal.role,t.id,w.year);
 if(w.globe20){relations21.ensure(w,t,p);relations21.check(w,t,p,'contract')}
}
function aiDeal(w,t,p,source,fee,relief=0,flags=null,guaranteed=fee,report,review=null,duration){
 // The optional observer receives only the actual first obstacle. It
 // never reruns a negotiation, changes an offer or enters the save.
 const reject=(rejection,reason)=>{
  if(review)Object.assign(review,{rejection,reason});
  return null;
 };
 if(linked21(w,t.id,source?.id)||!Number.isFinite(fee)||fee<0)return reject('scope');
 report??=modWorldRecruitment.report9(w,t,p);
 const years=duration??horizons42(w,t,report,w.day>=164||!!source&&modWorldMarket.deferred14(w,source.id))[0];
 if(![1,2,3,4].includes(years))return reject('scope');
 if(review)review.duration=years;
 let q=proposal(w,t,p,source,years,modWorldRecruitment.minutes42(w,t,report).role);
 if(!q.willing&&q.role>=5)q=proposal(w,t,p,source,years,q.role-1);
 if(!q?.willing)return reject('player',q?.reason);
 // Contract options change what the player will accept. Agree on those
 // before negotiating the wage, just as in an offer from the manager.
 q=negotiate20(w,t,p,q,flags??{extend:p.age<23&&t.board20?.youth>.6,adjust:t.board20?.finance>.5},source?guaranteed:0);
 if(!q)return reject('options');
 const policy=modWorldRecruitment.plans14(w,t),judgment=staff20(t).market/100;
 const deadline=modWorldPrices.urgency28(w,modWorldRecruitment.view14(w,t)),confidence=policy.confidence;
 const patience=modCoreStrategy.traits22(t.boss20||t,t.style).patience/100;
 const haste=policy.ambition*(1-judgment)*(deadline+policy.pressure*confidence)*(1.3-.6*patience);
 const premium=haste*(1-policy.finance)*policy.risk;
 q=bid42(w,t,p,q,report,{urgency:deadline,premium,owner:source?.id||'free'});
 if(!q)return reject('wage');
 const weekly=q.weekly;
 const start=source&&modWorldMarket.deferred14(w,source.id)?164:w.day;
 const terms={...q,instalment:Math.max(0,guaranteed-fee)};
 if(review)Object.assign(review,{proposedWeekly:weekly,proposedSigning:q.fee});
 const permit=modWorldMarket.permitBid11(w,t,guaranteed,q.fee,weekly,false,false,terms.instalment,review);
 if(!permit.ok)return reject('permit',permit.reason);
 if(!withinOwner21(t,guaranteed,weekly,w))return reject('owner');
 if(!modWorldFinance.sustainableSigning(w,t,{...p,week17:weekly},fee+q.fee+due20(w,t),relief,start,null,terms))return reject('budget');
 return q;
}
// A coach may value continuity or a young reserve more highly than a
// colleague. This only ranks candidates, never modifies match attributes.
function rotation17(w,t,p,staff=staff20(t),traits=modCoreStrategy.traits22(t.boss20||{id:t.formSeed??t.id},t.style)){
 const brief=t.policy21,m=p.mood17;
 const played=m?.club===t.id&&m.recent?.length?rate17(p):null;
 const debt=played===null?0:Math.max(0,(target17[m.role]||0)-played);
 const habit=played===null?0:played*(traits.stubborn*.036+traits.loyalty*.014);
 const promise=m?.promise20?.kind;
 const intent=promise==='minutes'?Math.max(0,m.promise20.goal-m.promise20.total)/Math.max(1,m.promise20.left)/90*6:promise==='recover'?-7:0;
 const current=modCorePlayers.effective12(p);
 const skill=(current.power+current.aim+p.mass+p.stamina)/4;
 const attention=.7+staff.adapt*.003-traits.stubborn*.002;
 const ability=overall(p)*(1-attention)+skill*attention;
 const youth=p.age<=22?(brief?.young||0)+(staff.youth-50)*.027+(traits.academy-50)*.022:p.age>=28?(traits.experienced-50)*.025:0;
 const fitStyle=((t.style??.5)-.5)*(current.power-p.mass)*.12;
 const plan=p.loan?.pact27;
 let agreement=0;
 if(plan){
  const q=modWorldLoans.progress27(w,t,p);
  const target=Math.max(q.target,(plan.pledge?.[2]||0)/100);
  const shortfall=Math.max(0,target-(q.follow??q.share??target));
  agreement=(shortfall+(plan.warning!=null&&q.gap>0?q.gap*.5:0))*staff.social/100*(1-traits.stubborn/100)*5;
 }
 return ability+agreement+intent+habit+youth+fitStyle-(100-p.fit)*(brief?.rest||0)+
  (p.life20?.form||0)*.62+debt*(4+staff.management*.08);
}

function resaleProfit45(price,percent,fee){
 return Math.round(Math.max(0,fee-price)*percent/100);
}
function resaleShare(p,from,fee){
 const c=p.sellOn;
 return c&&c.holder===from?resaleProfit45(c.price,c.percent,fee):0;
}
function recordDeal(w,p,from,to,fee,type,by32){
 const loan=type==='Huur'||type==='Verhuur';
 move20(w,p,from,to,fee,type,loan);const c=p.sellOn,beneficiary=c&&w.teams[c.club];
 const share=!loan&&beneficiary&&w.teams[from]?resaleShare(p,from,fee):0;
 if(share){
  modWorldMarket.cashDay44(w,w.teams[from],share,beneficiary);
  w.teams[from].cash-=share;beneficiary.cash+=share;flow(beneficiary,'sales',share);
  if([from,c.club].some(id=>controls42(w,id)))w.news.unshift({day:w.day,year:w.year,msg:'Doorverkoop · '+p.name+' · '+beneficiary.name+' ontvangt € '+(share*1000).toLocaleString('nl-NL')});
 }
 if(!loan)delete p.sellOn;
 if(!loan)talent29.sale(w,p,from,fee-share);
 hall32.transaction(w,p,from,to,fee,type,by32,fee-share);
 if(w.teams[from])flow(w.teams[from],'sales',fee-share);
 if(share)clearArrears11(w,beneficiary);
 if(fee>share&&w.teams[from])clearArrears11(w,w.teams[from]);
 if(w.teams[to])flow(w.teams[to],'signings',fee);
 // All transfer desks submit the same complete application, including
 // a domestic free signing. A promise by itself cannot admit the club.
 const entrant=w.teams[to];
 if(entrant?.pending22&&entrant.roster.includes(p)&&!w.finished)
  modWorldCompetitions.enrol22(world42(w),entrant);
 w.deals??=[];w.deals.unshift({year:w.year,day:w.day,id:p.id,name:p.name,from,to,fee,type,...(share?{share,beneficiary:c.club}:{})});
 // User-club deals are retained for the whole career. Keep recent world deals for browsing.
 let count=0;w.deals=w.deals.filter(d=>controls42(w,d.from)||controls42(w,d.to)||controls42(w,d.beneficiary)||++count<=120);
}
function contractQuote(player,years=3){
 if(![1,2,3,4].includes(years))return null;
 const base=base17(player);
 const premium=years===1?1.12:years===2?1.05:years===4&&player.age<26?1.10:1;
 const signing=player.contract===0?Math.max(3,8-Math.max(0,player.age-28)*.55):0;
 return {years,weekly:base*premium,fee:Math.round(base*premium*((years-1)*.7+signing)),premium};
}
function needsScore(p,need){
 if(need==='anchor')return .62*p.mass+.28*p.stamina+.10*p.aim;
 if(need==='creator')return .73*p.aim+.17*p.stamina+.10*p.power;
 if(need==='shooter')return .59*p.power+.32*p.aim+.09*p.stamina;
 if(need==='talent')return p.potential*.6+(p.potential-overall(p))*.45-Math.max(0,p.age-22)*2;
 return overall(p);
}
const feeEstimate=(p,owner)=>owner==='free'?0:value(p);
