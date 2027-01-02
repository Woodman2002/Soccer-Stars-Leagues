// A public listing offers a conversation only. It belongs to this
// season and employer and may be withdrawn without cancelling proposals.
function advertised49(w,t,p){
 const ad=p?.rentList49;
 return !!ad&&ad.year===w.year&&ad.club===t?.id&&t.roster.includes(p)&&!p.loan&&modWorldDeals.controls42(w,t);
}
function advertise49(w,id,on){
 if(typeof on!=='boolean'||w.custom||w.finished||!modWorldMarket.marketDesk49(w))return false;
 const team=w.teams[w.club],p=team?.roster.find(x=>x.id===id);
 if(!p||!modWorldDeals.controls42(w,team))return false;
 if(!on){
  if(!advertised49(w,team,p))return false;
  delete p.rentList49;
  return true;
 }
 if(!mayOffer49(w,team,p,1,false)||team.withdrawn22===w.year)return false;
 p.rentList49={club:team.id,year:w.year};
 return true;
}
function closeRentDesk49(w,t){
 if(!t)return;
 for(const p of t.roster)delete p.rentList49;
 if(!w.rentRequests49)return;
 w.rentRequests49=w.rentRequests49.filter(r=>r.owner!==t.id&&r.buyer!==t.id);
 if(!w.rentRequests49.length)delete w.rentRequests49;
}
// An invitation to either desk is no sale or reservation. Keep the
// agreed terms, not a scout report or a link into a mutable roster.
function recipient49(r){return r.named49?r.buyer:r.owner}
// A lender can withdraw its own invitation when the group it expected
// to keep is no longer available. A new enquiry remains a separate choice.
function placementRoom49(w,t,p){
 return modWorldEmergency.playable(w,t,p)&&
  t.roster.filter(q=>q!==p&&q.coverSlot==null&&modWorldEmergency.playable(w,t,q)).length>=5;
}
// A postponement can arise after a private offer but before the
// recipient answers it. Quote the actual decision day without revealing
// any teammate's injury or extending the original deadline.
function offerReview49(w,r){
 if(!r?.named49)return 0;
 const base=modWorldDeals.world42(w),t=base.teams[r.owner],buyer=base.teams[r.buyer];
 const p=t.roster.find(q=>q.id===r.id);
 return p?reviewDay49(base,t,p,until49(base,p,buyer,null,r.end42)):0;
}
function offered49(w,r){
 return !!r?.named49&&!r.closed&&w.rentRequests49?.includes(r)&&requestLive49(w,r);
}
// A refusal or a missed deadline closes this introduction until the
// window ends. No reservation and no repeat through a different office.
function passOffer49(w,r){
 if(r.named49&&w.rentRequests49?.includes(r))r.closed=r.day<=26?26:end16(w);
}
function requestLive49(w,r,checkTerms=false){
 const parent=w.teams[r.owner],buyer=w.teams[r.buyer];
 if(w.custom||w.finished||r.year!==w.year||r.day>w.day||r.until<w.day||r.review49<w.day||
    !parent||!buyer||buyer===parent||parent.insolvent22||buyer.insolvent22||
    parent.withdrawn22===w.year||buyer.withdrawn22===w.year||
    (r.named49?modWorldDeals.controls42(w,parent)||authority49(w,buyer)!==r.named49:
      r.review49?modWorldDeals.controls42(w,parent)||authority49(w,buyer)!==r.desk49:
      !modWorldDeals.controls42(w,parent)||modWorldDeals.controls42(w,buyer))||
    modWorldDeals.linked21(w,r.owner,r.buyer)||!modWorldMarket.windowOpen(w)||
    modWorldIncoming.both42(w).some(o=>o.buyer===r.buyer&&o.id===r.id)||
    banned(buyer,w.year)||r.option!=null&&w.day>=optionDay14(w))return false;
 const p=parent.roster.find(v=>v.id===r.id);
 if(!p||wage(p)!==r.weekly||(p.contract===1?halfLoanEnd42(w):null)!==(r.end42??null))return false;
 if((r.named49||r.fromOffer49)&&!placementRoom49(w,parent,p))return false;
 if(checkTerms&&!r.review49&&!r.named49)return !!lenderTerms49(w,parent,buyer,p,r.share,r.option!=null,requestedTerms49(r));
 return canLend29(w,parent,p)&&!pendingLoan44(w,parent,p)&&
  availablePlaces(w,buyer)>0&&hasLoanFixtures14(w,buyer,w.day,r.end42);
}
function requestedTerms49(r){
 return {rights:r.rights,goal:r.goal,refund42:r.refund42,cause42:r.cause42,penalty42:r.penalty42,fee28:r.fee,
  price28:r.option,must28:r.must28,trigger42:r.trigger42,games42:r.games42,security42:r.security42,split42:r.split42};
}
function requests49(w,all=false){
 if(!modWorldDeals.validOffice49(w))return [];
 const world=modWorldDeals.world42(w);
 if(!all&&!modWorldMarket.marketDesk49(w))return [];
 return (world.rentRequests49||[]).filter(r=>!r.review49&&r.named49!=='auto'&&!r.closed&&(all||recipient49(r)===w.club)&&requestLive49(world,r)).map(r=>({...r,...(r.purchase42?{purchase42:{...r.purchase42}}:{})}));
}
function requested49(w,parent,buyer,p,includeNamed=true){
 return w.rentRequests49?.some(r=>(includeNamed||!r.named49)&&r.year===w.year&&r.owner===parent.id&&r.buyer===buyer.id&&r.id===p.id&&
   (r.until>=w.day||r.closed&&r.closed>=w.day));
}
function pruneRequests49(w){
 if(!w.rentRequests49)return;
 w.rentRequests49=w.rentRequests49.filter(r=>{
  if(r.named49){
   if(r.year!==w.year||modWorldDeals.controls42(w,r.owner)||authority49(w,w.teams[r.buyer])!==r.named49)return false;
   if(!r.closed&&!requestLive49(w,r))passOffer49(w,r);
   return !r.closed||r.closed>=w.day;
  }
  if(r.review49){
   if(requestLive49(w,r))return true;
   decline49(w,r);return closeReview49(w,r);
  }
  if(r.year!==w.year||!modWorldDeals.controls42(w,r.owner)||modWorldDeals.controls42(w,r.buyer))return false;
  if(r.closed)return r.closed>=w.day;
  if(requestLive49(w,r,true))return true;
  if(w.day>r.until&&modWorldMarket.windowOpen(w)){
   r.closed=r.until+Math.max(1,r.until-r.day);
   return true;
  }
  return false;
 });
 if(!w.rentRequests49.length)delete w.rentRequests49;
}
// A reply by a computer club belongs to exactly one requesting office.
// The player, money and place in the squad remain free until signature.
function authority49(w,t){
 if(w.owner21?.active===t.id)return 'owner';
 return !w.unemployed20&&w.club===t.id?'trainer':'auto';
}
function waiting49(w,all=false){
 const D=modWorldDeals,base=D.world42(w);
 if(!D.validOffice49(w)||!all&&!modWorldMarket.marketDesk49(w))return [];
 return (base.rentRequests49||[]).filter(r=>r.review49&&r.desk49!=='auto'&&
  (all||r.buyer===w.club)&&requestLive49(base,r)).map(r=>({...r,...(r.purchase42?{purchase42:{...r.purchase42}}:{})}));
}
// A withdrawn or unsuccessful review must not restart the same invitation.
function closeReview49(w,r){
 if(!r.fromOffer49)return false;
 r.named49=r.desk49;
 delete r.desk49;delete r.review49;delete r.fromOffer49;
 passOffer49(w,r);
 return true;
}
function withdraw49(w,r){
 const base=modWorldDeals.world42(w);
 if(!r||!waiting49(w).some(x=>JSON.stringify(x)===JSON.stringify(r)))return false;
 base.rentRequests49=base.rentRequests49.filter(q=>q.buyer!==r.buyer||q.id!==r.id||q.owner!==r.owner||closeReview49(base,q));
 if(!base.rentRequests49.length)delete base.rentRequests49;
 return true;
}
function inform49(w,r,msg){
 if(r.desk49==='auto'||authority49(w,w.teams[r.buyer])!==r.desk49)return;
 modWorldMarket.note(w,w.teams[r.buyer].name+' · '+msg,r.buyer);
 w.alert16||='transfer';
}
function endRequests49(w,p,to,loan){
 for(const r of w.rentRequests49)if(r.review49&&r.id===p.id){
  const text=loan&&to===r.buyer?'Gehuurd · '+p.name+' van '+w.teams[r.owner].name+'.':
   'Huurvoorstel voor '+p.name+' vervallen na een andere overeenkomst.';
  inform49(w,r,text);
 }
 w.rentRequests49=w.rentRequests49.filter(r=>r.id!==p.id);
 if(!w.rentRequests49.length)delete w.rentRequests49;
}
function decline49(w,r){
 const p=w.teams[r.owner]?.roster.find(x=>x.id===r.id);
 inform49(w,r,'Geen huurovereenkomst'+(p?' voor '+p.name:'')+' met '+w.teams[r.owner].name+'. De voorwaarden of de bezetting laten de huur niet meer toe.');
}
function endReview49(w){
 if(!w.rentRequests49)return;
 w.rentRequests49=w.rentRequests49.filter(r=>{
  if(!r.review49||r.review49>w.day)return true;
  decline49(w,r);return closeReview49(w,r);
 });
 if(!w.rentRequests49.length)delete w.rentRequests49;
}
// Do not delay a transfer simply because more money might arrive tomorrow.
// A return, the end of a suspension or a signed reinforcement can restore
// a missing substitute. Use the team's medical estimate, never a hidden date.
function reviewDay49(w,t,p,until){
 const D=modWorldDeals,R=modWorldRecruitment;
 if(w.day>=until||D.controls42(w,t)||D.recoverySale11(w,t)||!modWorldEmergency.playable(w,t,p))return 0;
 let count=0,day=Infinity;
 for(const x of t.roster)if(x!==p&&x.contract>0&&x.coverSlot==null){
  if(modWorldEmergency.playable(w,t,x)){count++;continue}
  const when=Math.max(R.expectedReturn49(w,t,x),x.suspended20||0,
   w.nationalCamp&&modWorldInternationalDuty.awayOnDuty(w,x)?w.nationalCamp.end+1:0);
  if(when>w.day&&(!x.loan?.end42||x.loan.end42>when))day=Math.min(day,when);
 }
 if(count>=R.matchGroup42||count>=5&&t.board20.risk>=t.board20.immediate)return 0;
 for(const x of modWorldMarket.commitments14(w,t).incoming)if(x.start>w.day)day=Math.min(day,x.start);
 // With an intact matchday group or no game before the return, there is
 // no sporting reason to risk losing today's offer.
 return day<=until&&R.nextFixtureDay(w,t,w.day)<day?day:0;
}
function waitForCover49(w,bid){
 const {t,p,buyer,option,end42}=bid;
 const due=reviewDay49(w,t,p,until49(w,p,buyer,option,end42));
 return !!due&&inviteRequest49(w,bid,due);
}
// A previously submitted price cannot acquire different wages, a new
// purchase clause or a fresh deadline. Current consent still matters.
function pendingTerms49(w,r,buyer,p,t,review){
 if(!requestLive49(w,r)||offerReview49(w,r)>r.until)return null;
 const custom=requestedTerms49(r),choice=r.option!=null,share=r.share;
 if(!r.named49&&r.desk49!=='auto'){
  const desk=r.desk49==='owner'?modWorldDeals.office42(w,buyer):w;
  if(!desk)return null;
  const terms=loanTerms(desk,t.id,p.id,share,choice,custom);
  if(!terms||choice&&terms.agreed17.weekly!==r.optionPay49||!loanPermit11(desk,buyer,p,terms).ok)return null;
  const pact=offer27(desk,t,buyer,p,share,choice,custom,2);
  const answer=modWorldDeals.proposal(desk,buyer,p,t,2,undefined,'loan');
  if(!answer?.willing||!pact.ok)return null;
  // No ranking of a manager's own wishes. Each is a separate instruction.
  const bid={p,t,buyer,...terms,pact,score:0,held49:r};
  return Object.assign(bid,preference42(desk,t,buyer,p,bid,answer));
 }
 const quote=choice?modWorldPrices.terms28(w,t,p,0,buyer):null;
 const agreed17=choice?optionDeal14(w,buyer,p,t):null;
 if(choice&&(quote.replace||!agreed17||agreed17.weekly!==r.optionPay49))return null;
 const fee=loanFee12(w,p,share,choice,t,buyer,review);
 const interest=interest42(buyer,review.report,fee,review.need).interest;
 const basis={owner:t.id,share,fee,option:quote?.ask??null,agreed17,interest};
 const terms=priced28(w,buyer,p,basis,custom,0,review);
 if(!terms)return null;
 return {terms,pact:offer27(w,t,buyer,p,share,choice,custom,0,review)};
}
function until49(w,p,buyer,option,end42){
 const days=Math.ceil(2+modWorldDeals.persona20(p).patience*5);
 let until=Math.min(w.day+days,w.day<=26?26:end16(w),option==null?Infinity:optionDay14(w)-1);
 // A reply is still possible before kick-off on the final match day.
 // An applicant awaiting registration has no published programme yet.
 if(!buyer.pending22)while(until>w.day&&!hasLoanFixtures14(w,buyer,until,end42))until--;
 return until;
}
function inviteRequest49(w,bid,review49=0,named=false){
 const {t,buyer,p,pact,fee,share,option=null,purchase42:x,end42}=bid;
 if(requested49(w,t,buyer,p,!review49))return false;
 const source=review49&&bid.held49?.named49?bid.held49:null;
 const until=Math.min(until49(w,p,buyer,option,end42),source?.until??Infinity);
 const r={id:p.id,owner:t.id,buyer:buyer.id,year:w.year,day:w.day,until,fee,share,option,weekly:wage(p),
  goal:pact.goal,rights:pact.rights,refund42:pact.refund42,cause42:pact.cause42,penalty42:pact.penalty42};
 if(named){
  if(review49||option!=null||reviewDay49(w,t,p,until))return false;
  r.named49=authority49(w,buyer);
 }
 if(end42)r.end42=end42;
 if(x){
  r.purchase42={...x};r.must28=true;r.trigger42=x.trigger;r.games42=x.games;
  r.security42=x.advance===option?'paid':x.advance?'part':x.deposit===option?'full':x.deposit?'half':'none';
  r.split42=x.later>0;
 }
 if(review49){
  if(review49<=w.day||review49>until)return false;
  r.review49=review49;r.desk49=authority49(w,buyer);
  if(source)r.fromOffer49=true;
  if(option!=null)r.optionPay49=bid.agreed17.weekly;
 }
 if(!requestLive49(w,r,true))return false;
 if(review49&&w.rentRequests49)w.rentRequests49=w.rentRequests49.filter(q=>
  !q.named49||q.owner!==r.owner||q.buyer!==r.buyer||q.id!==r.id);
 (w.rentRequests49??=[]).push(r);
 if(named){
  if(r.named49!=='auto'){
   modWorldMarket.note(w,t.name+' biedt '+p.name+' aan voor verhuur aan '+buyer.name+'. Bekijk het voorstel bij Transfers.',buyer.id).rentRequest49=[t.id,p.id];
   w.alert16||='transfer';
  }
  return true;
 }
 if(review49){
  inform49(w,r,t.name+' wil eerst de bezetting beoordelen. Antwoord over '+p.name+' op '+modWorldCareer.dateLabel(w,review49)+'. Er is nog geen akkoord.');
  return true;
 }
 modWorldMarket.note(w,buyer.name+' wil '+p.name+' huren van '+t.name+'. Bekijk het voorstel bij Transfers.',t.id).rentRequest49=[buyer.id,p.id];
 w.alert16||='transfer';
 return true;
}
function replyRequest49(w,request,accept){
 const base=modWorldDeals.world42(w);
 const no=reason=>({ok:false,reason});
 if(typeof accept!=='boolean'||!request||!modWorldMarket.marketDesk49(w))return no('Dit kantoor kan het voorstel niet beantwoorden.');
 const r=requests49(w).find(v=>v.owner===request.owner&&v.buyer===request.buyer&&v.id===request.id&&v.year===request.year&&v.day===request.day);
 if(!r)return no('Het huurvoorstel is niet meer beschikbaar.');
 if(Object.keys(r).some(k=>k!=='purchase42'&&r[k]!==request[k])||
    JSON.stringify(r.purchase42)!==JSON.stringify(request.purchase42))return no('Open het actuele huurvoorstel opnieuw.');
 if(!accept){
  const record=base.rentRequests49.find(q=>q.owner===r.owner&&q.buyer===r.buyer&&q.id===r.id);
  if(r.named49)passOffer49(base,record);
  else record.closed=Math.max(r.until,base.day+Math.max(1,r.until-r.day));
  return {ok:true,reason:'Je hebt het huurvoorstel afgewezen.'};
 }
 const custom=requestedTerms49(r);
 if(r.named49){
  const due=offerReview49(base,r);
  if(due>r.until)return no('De verhuurder wil pas op '+modWorldCareer.dateLabel(base,due)+' beslissen. Dan is dit voorstel al verlopen.');
  if(!borrow49(w,r.owner,r.id,r.share,false,custom,r))return no('De speler, de verhuurder of je budget laat deze huur niet meer toe.');
  if(due)return {ok:true,reason:'In beraad tot '+modWorldCareer.dateLabel(base,due)+'. Er is nog geen akkoord.'};
  return {ok:true,reason:'Gehuurd van '+base.teams[r.owner].name+'.'};
 }
 if(!lend(w,r.id,r.buyer,r.share,r.option!=null,custom))
  return no('De speler of huurclub kan niet meer akkoord gaan met deze voorwaarden.');
 return {ok:true,reason:'De verhuur aan '+base.teams[r.buyer].name+' is rond.'};
}
function validRequests49(w){
 if(w.rentRequests49==null)return true;
 if(!Array.isArray(w.rentRequests49)||w.custom)return false;
 const money=x=>Number.isSafeInteger(x)&&x>=0&&Number.isSafeInteger(x*1000);
 const unique=new Set();
 for(const r of w.rentRequests49){
  if(!r||typeof r.owner!=='string'||typeof r.buyer!=='string'||typeof r.id!=='string'||!r.id||r.id.includes(':')||!Object.hasOwn(w.teams,r.owner)||!Object.hasOwn(w.teams,r.buyer)||
     r.owner===r.buyer||r.year!==w.year||!Number.isInteger(r.day)||r.day<0||r.day>w.day||
     !modWorldMarket.windowOpen({day:r.day})||!Number.isInteger(r.until)||r.until<r.day||
     r.until>Math.min(r.day+7,r.day<=26?26:end16(w))||
     r.closed!=null&&(!Number.isInteger(r.closed)||r.closed<r.until||r.closed>(r.named49?(r.day<=26?26:end16(w)):r.until+7))||
     !money(r.fee)||!Number.isFinite(r.weekly)||r.weekly<0||![0,.5,.75,1].includes(r.share)||
     !Number.isInteger(r.goal)||r.goal<0||r.goal>100||!Number.isInteger(r.rights)||r.rights<0||r.rights>3||
     r.end42!=null&&(r.end42!==halfLoanEnd42(w)||r.option!=null)||
     typeof r.refund42!=='string'||!Object.hasOwn(returns42,r.refund42)||!money(r.penalty42)||
     r.penalty42!==0&&r.penalty42!==Math.round(r.weekly)||
     !['any','minutes','injuries','poor'].includes(r.cause42)||exitProblem49(r)||
     r.option!=null&&(!money(r.option)||!r.option||r.until>=optionDay14(w)))return false;
  if(r.fromOffer49!==undefined&&(r.fromOffer49!==true||r.review49==null||r.option!=null))return false;
  if(r.named49!==undefined){
   if(!['auto','trainer','owner'].includes(r.named49)||r.review49!=null||r.option!=null)return false;
   const p=w.teams[r.owner].roster.find(x=>x.id===r.id);
   if(!r.closed&&(!p||r.until>r.day+Math.ceil(2+modWorldDeals.persona20(p).patience*5)))return false;
  }
  if(r.review49!=null){
   const p=w.teams[r.owner].roster.find(q=>q.id===r.id);
   if(!p||r.until>r.day+Math.ceil(2+modWorldDeals.persona20(p).patience*5)||
      !Number.isInteger(r.review49)||r.review49<=r.day||r.review49>r.until||r.closed!=null||
      !['trainer','owner','auto'].includes(r.desk49)||
      (r.option!=null?!Number.isFinite(r.optionPay49)||r.optionPay49<0:r.optionPay49!=null))return false;
  }else if(r.desk49!=null||r.optionPay49!=null)return false;
  if(r.must28){
   if(r.must28!==true||r.option==null||r.rights!==0||!r.purchase42||typeof r.split42!=='boolean'||
      typeof r.trigger42!=='string'||!Object.hasOwn(triggers42,r.trigger42)||typeof r.security42!=='string'||!Object.hasOwn(security42,r.security42))return false;
   const deposit=r.security42==='full'?r.option:r.security42==='half'?Math.ceil(r.option/2):0;
   const advance=r.security42==='paid'?r.option:r.security42==='part'?Math.ceil(r.option/2):0;
   const x=r.purchase42;
   if(x.trigger!==r.trigger42||x.games!==r.games42||x.advance!==advance||x.deposit!==deposit||
      x.later!==(r.split42?Math.floor((r.option-deposit-advance)/2):0)||
      !Number.isSafeInteger(x.games)||(x.trigger==='games'?x.games<1:x.games!==0))return false;
  }else if(r.purchase42||r.must28!=null||r.split42!=null||r.security42!=null||r.trigger42!=null||r.games42!=null)return false;
  const key=JSON.stringify([r.owner,r.buyer,r.id]);
  if(unique.has(key))return false;
  unique.add(key);
 }
 return true;
}
