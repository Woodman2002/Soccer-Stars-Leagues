function post20(t,kind,amount){
 if(!Number.isFinite(amount))throw Error('Ongeldige boeking '+kind);
 if(!amount)return;
 t.cash+=amount;modWorldFinance.flow(t,kind,amount);
 if(kind==='bonus'){
  // Individual premiums are whole euros, but balances can already
  // contain cents. Remove only arithmetic drift at a cent boundary.
  // An exact final payment must not block a new licensing hearing.
  const posted=n=>{
   const cents=Math.round(n*100000)||0,exact=cents/100000;
   const drift=Number.EPSILON*(Math.abs(n-amount)+Math.abs(amount)+Math.abs(n));
   return Number.isSafeInteger(cents)&&Math.abs(n-exact)<=drift?exact:n;
  };
  t.cash=posted(t.cash);
  t.flows.bonus=posted(t.flows.bonus);
 }
}
// Only realised proceeds can cure arrears. An offer, add-on or future
// instalment is never used for paying a wage early.
function clearArrears11(w,t,opening=false){
 if(!t||t.insolvent22)return;
 if(t.playerDue11)modWorldFinance.settlePlayers11(w,t);
 if(t.salaryDue22)settleSalary22(w,t);
 const message=modWorldLicence.recheck44(w,t);
 // The morning desk already delivers its own notice via dutyNews.
 if(message&&!opening&&(controls42(w,t)||w.owner21?.portfolio?.[t.id]))modWorldMarket.note(w,message,t.id);
 return message;
}
// A restored pre-market desk can still hold yesterday's net proceeds.
// Pay only due claims. An open severance proposal remains a reservation.
function openingRecovery45(w,t){
 if(t.cash>0&&!t.insolvent22&&(t.playerDue11||t.salaryDue22)){
  if(t.bank10?.year!==w.year||t.bank10.day!==w.day)modWorldFinance.accrue10(w,t);
  return clearArrears11(w,t,true);
 }
 return modWorldLicence.recheck44(w,t);
}
function bill20(w,day){
 const g=w.globe20;if(!g)return;
 // Resolve the complete batch before judging who can now pay wages.
 // Otherwise the same outgoing invoice can be counted both as a debit
 // and as an outstanding claim, depending only on the array order.
 const recipients=new Set();
 g.bills=g.bills.filter(b=>{
  if(b.year>w.year||b.year===w.year&&(b.day??1)>day)return true;
  if(!modWorldFinance.billDue29(w,b))return false;
  if(b.estate22)modWorldLicence.collectEstate11(w,b.estate22,b.amount,recipients);
  else{post20(w.teams[b.from],'term20',b.amount);recipients.add(b.from)}
  post20(w.teams[b.to],'term20',-b.amount);return false
 });
 for(const id of recipients)clearArrears11(w,w.teams[id]);
}
function financial20(w,t,pos,staff=modWorldFinance.staffCost45(w,t)){
 modWorldFinance.settleSponsor11(w,t,1,true);post20(t,'staff20',-staff);
 modWorldFinance.financeYear10(w,t);
}
function movement11(w,t,pos,signed){
 const up=pos&&pos.division>t.division,down=pos&&pos.division<t.division;
 t.change20=up?1:down?-1:0;
 if(up||down){
  support49(w,t,bound20(t.support20+(up?8:-9),0,100),up?'promotion':'relegation',t.division);
  for(const p of t.roster){const deal=p.terms20;if(!deal||signed?.has(p.id))continue;
   if(up)post20(t,'bonus',-(deal.promotion||0));
   // The promotion bonus was earned this year. A new pay rate and
   // release clause only apply if this contract covers next year.
   if(p.contract<=1)continue;
   // Before a fixed sum was negotiable the contract specified 75% of
   // the value at relegation. Honour only that existing agreement.
   if(down&&deal.release)p.exit20=deal.dropPrice42??Math.round(modCorePlayers.value(p)*.75);
   if(deal.adjust)p.week17=modWorldFinance.levelPay49(wage(p),pos.division,t.division)
  }
 }
 // Only the licence decision establishes where the club will play.
 for(const p of t.roster){
  if(p.mood17?.promise20?.kind==='promotion')relations21.check(w,t,p,'division',up,{from:pos?.division});
  if(p.mood17&&!p.loan&&!modWorldMarket.agreement14(w,p))reviewLevel41(w,t,p,true);
 }
}
function boardCheck20(w,t,mid=false){
 if(!t.board20||t.policy21)return;
 const b=t.board20,r=roll20(w,t.id+(mid?'mid':'renew'));
 // Today's uncovered obligations matter. A covered overdraft and a
 // previous licence warning don't, by themselves, trigger a change.
 const limit=mid?.05:.18,pressure=r<limit?modWorldFinance.strain44(w,t):0;
 const unrest=t.support20<29,rotation=!mid&&r<.003+.016*pressure;
 const why=rotation?'Bestuurswissel':r<limit*pressure?'Herstel na tekorten':unrest&&r<(mid?.08:.20)?'Supportersdruk':!mid&&b.until<=w.year&&r<.49?'Einde bestuurstermijn':r<(mid?.003:.013)?'Vrijwillig vertrek':'';
 if(!why)return;
 // A new chair does not transfer shares, alter the legal form or
 // replace the owner. The coach meets the incoming board.
 const next=board20(w,t,why);
 if(rotation&&t.boss20?.id)hall32.link(w,t.boss20.id,'b',t.id+'|'+next.name,Math.sign(next.ambition-b.ambition)*3,'Bestuurswissel bij '+t.name,true,Math.round((next.patience-.5)*8));
}
