// A player and employer negotiate guaranteed work, ambition and freedom
// to move. The default amounts belong to this particular offer. They are
// independent of the displayed transfer estimate and are never repriced
// on a second review of an agreed package.
// A rival offer can change today's wage demand. Keep this employer's
// original package as the yardstick for the price of an exit. Otherwise
// even a losing outside bid would change two identical options.
function clauseReference42(p,q){
 const wageOffer=q?.weekly??wage(p);
 const fee=q?.fee??0;
 if(q?.comparisonWeekly42==null||q.comparisonFee42==null)return {wageOffer,fee};
 return {wageOffer:q.comparisonWeekly42,fee:q.comparisonFee42};
}
// The event records the new employer, including a sale initiated by a manager.
const acquisition45=kind=>['Transfervrij','Aankoop','Verkoop','Transfer','Concurrerend bod','Koopoptie'].includes(kind);
function clauseAmounts42(w,t,p,q,guaranteed=0,signing){
 const u=persona20(p),board=t.board20||{};
 const weeks=payWeeks49(q??{years:p.contract});
 const work=q?.access42??target17[q?.role??p.mood17?.role]??.5;
 const {wageOffer,fee}=clauseReference42(p,q);
 const annual=52*wageOffer;
 const commitment=wageOffer*weeks+(signing??fee);
 const career=Math.log1p(Math.max(0,32-p.age));
 const continuity=work*((board.ambition??.5)+(board.negotiation??.5));
 const future=career*(board.youth??.5)*(.5+work);
 const freedom=u.ambition*(1+u.risk)/(1+u.security+u.loyal);
 // A sale soon after investing in a player can leave a sizeable part
 // of the actual purchase cost unrecovered. Do not invent a fee for
 // free signings, and do not charge a new employer for an old purchase.
 // On purchase count the whole firm bid (including delayed instalments).
 // The signing payment is already in commitment. No contingent extras,
 // inherited price or automatic right to recover the outlay.
 const last=q?.renew&&p.life20?.events?.findLast(x=>x[3]===t.id&&acquisition45(x[2]));
 const spent=q?.renew?(last?last[4]/(1+Math.max(0,w.year-last[0])):0):guaranteed;
 const cover=commitment*(1+continuity+future)+spent;
 const ordinary=cover*(1+(board.finance??.5)+u.loyal)/(1+freedom);
 // Relegation changes the club's incentive to release committed wages
 // and the player's willingness to play at a lower level.
 const burden=annual/(annual+Math.max(0,t.cash||0));
 const retained=cover*(1+work*(board.ambition??.5))/(1+u.ambition+burden+(board.finance??.5));
 return {buyout:Math.max(1,Math.round(ordinary)),dropPrice42:Math.max(1,Math.round(retained))};
}
// Before the player talks, the buyer can offer the seller a share of
// the benefit of promotion. Use the buyer's own payroll and policy,
// never a hidden salary, potential or valuation of the target.
function promotionOffer42(t,p){
 if(!t.division)return 0;
 const board=t.board20||{};
 const pros=t.roster.filter(x=>!x.young42&&x.coverSlot==null);
 const payroll=pros.reduce((a,x)=>a+wage(x)*(x.loan?.share??1),0);
 const ambition=(board.ambition??.5)+(board.risk??.5);
 const investment=(board.youth??.5)*Math.tanh((29-p.age)/7);
 return Math.max(1,Math.round(52*payroll/Math.max(1,pros.length)*ambition*(1+investment)/(1+(board.finance??.5))));
}
function options20(w,t,p,flags={},bases=modWorldPlayerDialogue.amounts(wage(p)),q,guaranteed=0){
 const x={appearance:0,promotion:0,adjust:!!flags.adjust,release:!!flags.release,extend:!!flags.extend,buyout:0,split:!!flags.split,
  extra:flags.extra===true?promotionOffer42(t,p):flags.extra||0};
 const buyout=flags.releasePrice28??(flags.buyout===true?null:flags.buyout);
 const draft=(flags.buyout&&buyout==null||x.release&&flags.dropPrice42==null)?clauseAmounts42(w,t,p,q,guaranteed,flags.sign28):null;
 if(flags.buyout)x.buyout=buyout??draft.buyout;
 if(x.release)x.dropPrice42=flags.dropPrice42??draft.dropPrice42;
 // Boolean flags are the original proposal. A number is the negotiated
 // amount in thousands and must survive the second check on transfer day.
 for(const [key,base] of Object.entries(bases)){
  if(flags[key])x[key]=flags[key]===true?base:flags[key];
 }
 if(t.division===0){x.promotion=0;x.extra=0}
 if(flags.sign28!=null)x.sign28=flags.sign28;
 if(x.buyout)x.releasePrice28=x.buyout;
 if(flags.step42!=null)x.step42=flags.step42;
 if(flags.pact49)x.pact49=flags.pact49;
 return x
}
function negotiate20(w,t,p,q,flags,guaranteed=0){
 if(!q||!flags)return q;
 if(Object.hasOwn(flags,'pact49')&&!modWorldPlayerDialogue.pactChoices49(w,t,p).includes(flags.pact49))return null;
 const bases=modWorldPlayerDialogue.amounts(q.weekly);
 const money=n=>Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(n*1000);
 // A checked box requests a suggestion. The desk also reuses already
 // negotiated numeric options as input, with zero meaning not selected.
 if(flags.release!=null&&typeof flags.release!=='boolean'||
    flags.dropPrice42!=null&&(!flags.release||!money(flags.dropPrice42))||
    flags.releasePrice28!=null&&(!flags.buyout||!money(flags.releasePrice28))||
    typeof flags.buyout==='number'&&flags.releasePrice28!=null&&flags.buyout!==flags.releasePrice28||
    [flags.buyout,flags.extra].some(x=>x!=null&&typeof x!=='boolean'&&x!==0&&!money(x)))return null;
 const x=options20(w,t,p,flags,bases,q,guaranteed),u=persona20(p);
 const fee=flags.sign28??q.fee;
 if(flags.step42!=null&&(flags.step42!==true||!q.renew||p.loan||t.outside42||q.years<=p.contract))return null;
 if(x.step42&&q.stepReview42){
  // A promise is worth what this player believes the club will do.
  // Neither money nor the identity of a particular club guarantees trust.
  const {pressure,trust}=q.stepReview42;
  const credibility=trust/100;
  const benefit=credibility*(u.ambition+u.risk+u.patience+u.security*credibility);
  const delay=(q.years-p.contract)*(1-u.patience)*u.ambition;
  const doubt=1-credibility+Math.max(0,pressure-3)/3+delay;
  if(benefit>doubt)q={...q,reason:'',willing:true};
 }
 if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(fee*1000)||
    flags.buyout&&!money(x.buyout)||x.release&&!money(x.dropPrice42)||x.extra&&!money(x.extra))return null;
 for(const key of Object.keys(bases)){
  const amount=flags[key];
  if(amount!=null&&typeof amount!=='boolean'&&!modWorldPlayerDialogue.premium49(amount))return null;
 }
 const quote=package42(t,p,{...q,options20:x,fee});
 const unilaterallyRetained=x.extend?(.04+.045*u.ambition)*(1-u.security*.45):0;
 // Compare affordability against actual guaranteed pay. A more expensive
 // relegation right adds nothing if a cheaper general exit already exists.
 const original=clauseReference42(p,q);
 const weeks=payWeeks49(q),signing=weeklySigning49(q.fee,weeks);
 const fixed=weeks*original.wageOffer+(flags.sign28??original.fee);
 const option=amount=>amount?fixed/(fixed+amount):0;
 const general=option(x.buyout),drop=option(x.dropPrice42);
 const mobility=.09*u.ambition*general+.032*u.risk*Math.max(0,drop-general);
 const divisionRisk=x.adjust?.12*(.5-.4*Math.tanh((q.stage42??0)/10))*u.security:0;
 const leverage=1+unilaterallyRetained+divisionRisk-mobility;
 const reference42=(q.reference42??q.weekly+signing)*leverage;
 const certainty=quote.guarantee*(.88+.12*u.money);
 // Speculative rewards have diminishing utility and never replace all fixed pay.
 const offset=certainty+quote.bonus/(1+quote.bonus/Math.max(.001,q.weekly*(.12+.35*u.risk)));
 const requested=Math.max(reference42-offset,q.weekly/(1+u.money+u.risk));
 const minimum=euros17(Math.max((q.minimum+signing)*leverage-offset,q.minimum/(1+u.money+u.risk)));
 const weekly=modCorePlayers.weeklyOffer49(requested,minimum);
 return {...q,fee,options20:x,weekly,minimum,reference42,
  ...(q.comparisonReference42!=null?{comparisonReference42:q.comparisonReference42*leverage}:{})};
}
function spread20(w,buyer,seller,p,bid,x){
 if(!seller||!x)return;
 const part=x.split?Math.floor(bid/2):0;
 if(part){
  post20(buyer,'term20',part);post20(seller,'term20',-part);
  w.globe20.bills.push({year:w.year+1,day:1,to:buyer.id,from:seller.id,amount:part,name:p.name})
 }
 if(x.extra)w.globe20.bills.push({year:w.year+1,day:1,to:buyer.id,from:seller.id,amount:x.extra,name:p.name,base:buyer.division,conditional:true})
}
function due20(w,t){return (w.globe20?.bills||[]).reduce((s,x)=>s+(x.to===t.id&&modWorldFinance.billDue29(w,x)?x.amount:0),0)}
function employer42(w,id){
 return w.teams[id]||modWorldAbroad.employer42(w,id)
}
// Shared with archive headlines. Only use the rating at the time of sale.
const majorDeal346=(fee,rating)=>rating>84||fee>9000;
function move20(w,p,from,to,fee,type,loan){
 modWorldListings.close49(w,p);
 const g=w.globe20;if(!g)return;
 const source=employer42(w,from),t=employer42(w,to),a=g.activity;
 modWorldPrices.moved28(w,p,source,t,fee,loan);
 log20(w,p,type,to,fee,from);
 const tx=[w.year,w.day,p.id,p.name,from,to,fee,type,overall(p)];
 if(w.minute346!=null)tx.push(w.minute346);
 (g.transfers??=[]).unshift(tx);
 if(!loan&&source&&fee){
  const price=modCorePlayers.value(p);a.fees=(a.fees||0)+fee;a.paidValue=(a.paidValue||0)+price;
  if(fee<price)a.discount=(a.discount||0)+1;
 }
 if(loan)a.loans++;else if(!source)a.free++;else a.paid++;
 if(!loan&&source){
  best20(w,'Duurste transfer',p,fee,t);
  if(p.icon20===from&&!source.outside42){
   support49(w,source,Math.max(0,source.support20-7),'icon',p.name,to);
   rival20(w,from,to,2)
  }else if(!source.outside42&&fee>0&&p.school29?.[0]===from&&p.school29[4]===from&&p.school29[5]){
   // Only the selling club's own graduate with a senior appearance.
   // An established icon is already counted above. Loans are excluded.
   const loss=1+2*(source.culture20?.youth??.5);
   support49(w,source,Math.max(0,source.support20-loss),'academy',p.name,to);
  }
  if(p.icon20===to&&!t.outside42)support49(w,t,Math.min(100,t.support20+8),'return',p.name,from);
  if(fee>=modCorePlayers.valueFrom(source.prestige)*1.6)rival20(w,from,to,1)
 }
 if(t&&(p.icon20===to||p.icon20===from||majorDeal346(fee,tx[8])))news20(w,'Transfers',p.name+(p.icon20===to?' keert terug bij ':' naar ')+t.name+' · '+(fee?modWorldMarket.cash(fee):loan?'zonder huursom':'transfervrij'),t.id,p.id)
}
