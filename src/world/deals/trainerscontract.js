// Financial units follow the club ledger (thousands of euros). Private
// transactions retain euro precision. Weekly salary is assessed to the nearest euro.
function private21(w){
 return w.private21??={cash:0,earned:0,entries:[],years:[],contracts:[],talks:[],promises:[],balance:{},trust:{},refusals:{}}
}
function payPrivate21(w,amount,description,employer=''){
 const a=private21(w);
 if(!Number.isFinite(amount)||!Number.isSafeInteger(Math.round(amount*1000))||!description)return false;
 const euro=Math.round(amount*1000),next=Math.round(a.cash*1000)+euro;
 if(!Number.isSafeInteger(next)||next<0)return false;
 if(!euro)return true;
 a.cash=next/1000;
 a.entries.unshift([w.year,w.day,String(description),euro/1000,a.cash,employer]);
 if(employer&&euro>0){a.earned=modWorldFinance.round9(a.earned+euro/1000);a.balance[description]=modWorldFinance.round9((a.balance[description]||0)+euro/1000)}
 return true
}
// A coach contract is priced against the same domestic salary scale as
// players. Player wages in a particular roster are an expense, never a way
// of bidding up the manager's own salary. No owner funds are assumed.
function salaryGuide10(w,t,candidate=null,future=false){
 const quality=candidate?.rating??t.manager;
 const reputation=candidate?(candidate.reputation??quality):(t.boss20?.reputation??quality);
 const income=modWorldFinance.marketIncome(w,t,t.division,future);
 // Quote the package in force when the appointment would start.
 const reference=income/8.6;
 const salaries=t.roster.map(p=>52*wage(p)).sort((a,b)=>a-b),mid=salaries.length>>1;
 const median=salaries.length?(salaries[mid]+salaries[(salaries.length-1)>>1])/2:0;
 const payroll=t.roster.reduce((s,p)=>s+wage(p)*52*(p.loan?.share??1),0)+
  modWorldLoans.onLoan22(w,t).reduce((s,p)=>s+wage(p)*52*(1-(p.loan.share??1)),0);
 const contracted=payroll+(t.facilities?.maintenance||0)+(t.salaryDue22||0)+(t.playerDue11||0)+(t.debt20||0)+due20(w,t);
 const funds=t.cash+(t.pending22?0:income)-(t.commerce9?.deferred||0);
 // At equal skill and reputation 60, the baseline is half of one
 // representative player contract. A weak balance sheet limits a new offer.
 const request=reference*(.2+.003*quality+.002*reputation);
 const affordability=bound20(funds/Math.max(1,contracted+request));
 const pay=Math.max(1,Math.round(request*affordability));
 return {pay,reference,median,quality,reputation,affordability,request}
}
function wageBase21(w,t,candidate=null){return salaryGuide10(w,t,candidate).pay}
function applicant10(w){
 const current=w.teams[w.club],free=w.unemployed20;
 return {rating:free?.rating??current.manager,reputation:free?.boss?.reputation??free?.rep??current.boss20?.reputation}
}
function draftCoach21(w,t,start=w.year,candidate=null){
 const b=t.board20,base=salaryGuide10(w,t,candidate,start>w.year).pay,years=1+Math.round(b.patience+(.5*b.growth));
 return {club:t.id,start,until:start+years-1,years,stay34:0,cup34:0,fullExit:false,raise34:0,cut34:0,pay:base,sign:0,bonus:Math.round(base*.055),promote:t.division?Math.round(base*.2):0,title:t.division<4?Math.round(base*.2):0,europe:t.division===0?Math.round(base*.16):0,
  buy:Math.round(base*(.25+b.negotiation*.46)),exit:Math.round(base*.23),extend:true,freedom:b.risk>.78?2:b.finance>.88?0:1,policy:'evenwicht',style:'flexibel',plan:'balans',horizon:'ontwikkeling',target:'volgens plan'}
}
// Interim cover is salaried from the day of appointment. It has no
// severance clause and expires at the end of the current season.
function interimPay10(w,t){
 // Limited duties of a caretaker. Same rate in the founding quote and contract.
 const base=modWorldFinance.marketIncome(w,t);
 return Math.max(3,Math.round(base*(.004+.000113*t.manager)))
}
function interimContract22(w,t){
 const offer=draftCoach21(w,t),pay=interimPay10(w,t);
 return {...offer,pay,bonus:0,title:0,promote:0,europe:0,years:1,until:w.year,exit:0,buy:0,sign:0,paidYear:w.year,paid:accrual10(pay,portion11(w))};
}
function syncCareer21(w){
 // The personal contract belongs to the employer, even while looking
 // through another club's office. A desk must never create a new job.
 w=world42(w);
 if(w.custom)return;
 const a=private21(w);
 if(w.unemployed20||a.first34){a.contract=null;return a}
 const club=w.teams[w.club];
 if(a.contract?.club!==club.id&&a.next?.club===club.id&&a.next.start===w.year){a.contract={...a.next}}
 if(a.contract?.club!==club.id){
  a.contract=draftCoach21(w,club);
  a.contracts.unshift({...a.contract,reason:'Aanstelling'});
 }
 return a
}
function initCareer21(w){
 if(w.custom)return;
 const a=syncCareer21(w);
 for(const t of Object.values(w.teams)){
  const boss=t.boss20;
  if(!boss||boss.id==='me'||t.insolvent22)continue;
  const d=boss.deal21;
  if(d?.renew22?.start===w.year){
   if(d.startDay34)d.startDay34=0; // Renewal takes effect on opening day, not the original hire date.
   Object.assign(d,d.renew22,{exit:Math.ceil(d.renew22.pay*.25),sign:0});
   delete d.renew22;
   if(t.hire21)t.hire21.pay=d.pay;
  }
  if(!boss.deal21||boss.deal21.club!==t.id||boss.deal21.until<w.year){
   if(boss.caretaker21){boss.deal21=interimContract22(w,t);continue}
   const draft=draftCoach21(w,t);
   // At the start of a new world, some coaches will only cover the
   // preseason search when a short, restrictive job offers too little security.
   if(w.year===1&&w.day===0&&!w.hall32&&draft.years===1){
    const prefs=modCoreStrategy.traits22(boss,t.style);
    if(prefs.security>78+17*t.board20.patience&&prefs.loyalty<55&&draft.freedom<2){
     boss.caretaker21=true;boss.cover11=true;boss.deal21=interimContract22(w,t);continue
    }
   }
   // No new discretionary commitment above the authorised salary. A
   // paid caretaker covers essential duties if the old contract expires.
   // Licensing and payroll can still change after the first review.
   // Use the same coach decision on the final, unsigned proposal.
   const refused=d?.until===w.year-1&&t.coachReviewSeason===d.until&&modWorldJobs.declinesRenewal(w,t,draft);
   if(refused||!coachPermit11(w,t,0,draft.pay).ok){
    if(d){
     w.globe20.coaches.push({...boss,rating:t.manager,style:t.style,jobs:[...(boss.jobs||[]),t.id],lastPay41:d.pay,deal21:null});
     hall32.leave(w,boss,refused?'Vrijwillig vertrek':'Einde contract')
    }
    modWorldJobs.cover(w,t,w.year,!w.hall32);
    news20(w,'Trainers',refused?boss.name+' wijst het nieuwe contract bij '+t.name+' af. De assistent neemt voorlopig over.':
     t.name+' zet een betaalde interim-trainer in. Het contractvoorstel valt buiten de financiële kaders.',t.id);
   }else boss.deal21=draft
  }
 }
 if(!a.years.length)a.years.push([w.year-1,a.cash,0,a.cash]);
}
// Contract totals use k€. Cumulative accrual and settlement use whole
// euros, including an appointment or handover between two pay dates.
function accrual10(pay,portion){return Math.round(pay*1000*bound20(portion))/1000}
function dueSalary10(w,c,portion){
 if(!c||c.start>w.year||c.until<w.year)return 0;
 const assessed=c.paidYear===w.year?(c.paid||0):0;
 return modWorldFinance.round9(Math.max(0,accrual10(c.pay,portion)-assessed))
}
function receivedSalary10(w,t){
 if(!t)return 0;
 return modWorldFinance.round9((w.private21?.entries||[]).reduce((n,[year,day,kind,amount,bal,id])=>
  year===w.year&&kind==='Salaris'&&id===t.id?n+amount:n,0))
}
// The fixture calendar is condensed. Its endpoints are exactly 52 pay
// weeks apart. Interpolate within each week for mid-week transfers.
const payDay11=(w,week)=>Math.round(end16(w)*week/52);
function portion11(w,day=w.day){
 const d=Math.min(end16(w),Math.max(0,day));
 if(d===end16(w))return 1;
 let n=Math.floor(d*52/end16(w));
 if(payDay11(w,n+1)<=d)n++;
 const start=payDay11(w,n);
 return (n+(d-start)/(payDay11(w,n+1)-start))/52
}
function nextSalary10(w,c){
 if(!c||w.private21?.settled===w.year)return null;
 for(let q=1;q<=52;q++){
  const day=payDay11(w,q),amount=dueSalary10(w,c,q/52);
  if(day>=w.day&&amount>0)return {day,amount,week:q}
 }
 return null
}
// The owner desk may be acting for a different club from the employer.
function coachContract11(w,t){
 w=world42(w);
 return t.id===w.club&&!w.unemployed20&&w.private21?.contract?.club===t.id?w.private21.contract:t.boss20?.deal21
}
function coachPermit11(w,t,upfront,pay,immediate=false){
 const current=coachContract11(w,t);
 if(immediate){
  // An accepted offer can outlive the quote. Reserve outstanding obligations
  // and the outgoing coach's newly accrued pay before either job is closed.
  const earned=dueSalary10(w,current,portion11(w));
  const room=modWorldFinance.round9(t.cash-earned-(t.salaryDue22||0)-(t.playerDue11||0)-modWorldFinance.dueNow42(w,t));
  if(upfront>room)return {ok:false,reason:'De clubkas is onvoldoende voor de eindafrekening en de directe kosten van je aanstelling.'}
 }
 return modWorldLicence.permit11(w,t,'coach',upfront,pay-(current?.renew22?.pay??current?.pay??0))
}
function managerCost21(w,t){
 const c=coachContract11(w,t);
 return c?.club===t.id?Math.max(0,c.pay-(c.paidYear===w.year?c.paid||0:0)):wageBase21(w,t)
}
// The creditor may have moved on or returned to the staff since this wage
// was booked. Resolve the original person for ordinary and estate payments.
function creditCoach40(w,t,id,amount){
 if(!id)return;
 const boss=t?.boss20?.id===id?t.boss20:t?.assistant40?.id===id?t.assistant40:hall32.live(w).get(id)?.b;
 if(boss)boss.earned21=modWorldFinance.round9((boss.earned21||0)+amount)
}
// Debt remains on the balance sheet until wages actually change hands.
// Revisit in booking order after new receipts, including season settlement.
function settleSalary22(w,t,redeem=false){
 if(!t.unpaid22?.length||t.insolvent22)return;
 for(const bill of t.unpaid22){
  if(bill.settlement34){
   if(!redeem&&!modWorldCoachFinance.expired(w,bill.settlement34))continue;
   delete bill.settlement34;
  }
  const n=Math.min(bill.amount,Math.floor(t.cash*1000+1e-7)/1000);
  // Later settlement offers may still expire even with an empty treasury.
  if(n<=0)continue;
  if(bill.user&&!payPrivate21(w,n,bill.text,t.id))throw Error('Privérekening niet beschikbaar');
  if(bill.appointment49){
   // Positive expenses in the 'Nieuwe trainer' column. Count only
   // the amount actually disbursed, on its real settlement date.
   t.cash=modWorldFinance.round9(t.cash-n);
   modWorldFinance.flow(t,'coach',n);
   t.flows.coach=modWorldFinance.round9(t.flows.coach)
  }else{
   post20(t,'coach21',-n);t.cash=modWorldFinance.round9(t.cash);
   t.flows.coach21=modWorldFinance.round9(t.flows.coach21)
  }
  if(bill.text==='Salaris'||bill.text==='Interim')t.flows.coachPaid11=modWorldFinance.round9((t.flows.coachPaid11||0)+n);
  if(!bill.user)creditCoach40(w,t,bill.id,n);
  bill.amount=modWorldFinance.round9(bill.amount-n)
 }
 t.unpaid22=t.unpaid22.filter(b=>b.amount>0);
 t.salaryDue22=modWorldFinance.round9(t.unpaid22.reduce((s,b)=>s+b.amount,0))
}
function payCoach21(w,t,c,text,amount,user,boss=t.boss20,settlement34=null){
 if(!amount)return;
 if(!Number.isSafeInteger(Math.round(amount*1000))||modWorldFinance.round9(amount)!==amount||amount<0||c.club!==t.id)throw Error('Ongeldige trainersboeking');
 const bill={year:w.year,day:w.day,text,amount,user,id:user?'me':boss?.id};
 if(!user&&c.arrival49&&text==='Tekengeld')bill.appointment49=true;
 if(settlement34){bill.settlement34=settlement34;w.private21.settlementDue34=true}
 (t.unpaid22??=[]).push(bill);
 settleSalary22(w,t);
 if(t.salaryDue22&&(user||t.id===w.owner21?.active))modWorldMarket.note(w,t.name+' · '+modWorldMarket.cash(t.salaryDue22)+' aan trainersvergoedingen staat nog open.');
}
function payroll21(w,portion=1,only=null){
 w=world42(w);
 for(const t of only?[only]:Object.values(w.teams)){
  if(t.insolvent22)continue;
  const user=t.id===w.club&&!w.unemployed20,c=user?w.private21?.contract:t.boss20?.deal21;
  if(c?.club!==t.id||c.start>w.year||c.until<w.year)continue;
  if(c.paidYear!==w.year){c.paidYear=w.year;c.paid=0}
  const due=dueSalary10(w,c,portion);
  if(due>0){payCoach21(w,t,c,'Salaris',due,user);c.paid=modWorldFinance.round9(c.paid+due)}
 }
}
function managerExit21(w,t,reason){
 const boss=t.boss20,c=boss?.deal21;
 if(!reason||!c||c.club!==t.id||c.released)return;
 modWorldCoachFinance.exit(w,t,c,false);
}
function canTalk21(w,t){
 return !!t&&!w.custom&&!t.insolvent22&&!t.pending22&&!w.private21?.next&&!w.jobOffer?.signed&&
  (t.id===w.club&&!w.unemployed20&&t.id!==w.owner21?.active||modWorldJobs.allowed(w,t)&&!!modWorldCoachTalk.current(w,t.id))
}
const questions21={policy:['evenwicht','kas bewaken','investeren'],style:['flexibel','aanvallen','controle'],plan:['balans','jeugd','ervaren kern','gerichte aankoop'],horizon:['ontwikkeling','direct resultaat'],target:['volgens plan','stap hoger']};
const moneyTerms21=['pay','sign','bonus','promote','title','europe','buy','exit'];
function validateTerms21(c,renewal=false){
 return c&&moneyTerms21.every(k=>Number.isSafeInteger(c[k])&&c[k]>=0&&c[k]<=1000000)&&c.pay>0&&([1,2,3,4].includes(c.years)||renewal&&c.years===5)&&[0,1,2].includes(c.freedom)&&typeof c.extend==='boolean'&&Object.entries(questions21).every(([k,l])=>l.includes(c[k]))
}
// A cup win can qualify a lower-tier champion for Europe in the same
// season as promotion. The top tier has no promotion and the waiting
// competition has no title bonus. Once the first tier is known, count
// signing money only in that season. A later season may be in tiers 2–4.
function peakExtras10(c,firstTier){
 const always=c.bonus+c.europe+(c.stay34||0)+(c.cup34||0);
 const opening=c.sign+(firstTier===0?0:c.promote)+(firstTier===4?0:c.title);
 return always+Math.max(opening,c.years>1||c.extend?c.promote+c.title:0)
}
// A response is only a quote. Only coach-talk.sign may bind the parties.
function coachDeal21(w,id,inputs,argument=0){
 const t=w.teams[id],a=private21(w);
 if(!canTalk21(w,t))return {error:'Dit gesprek is niet meer beschikbaar.'};
 const same=t.id===w.club&&!w.unemployed20,current=a.contract,first=a.first34===id;
 const today=first||!w.finished&&inputs?.start===w.year&&!same;
 if(today&&!first&&!modWorldCoachTalk.current(w,id)?.now)return {error:'Het bestuur bespreekt alleen een start na dit seizoen.'};
 const standard=draftCoach21(w,t,w.year+Number(!today),applicant10(w)),terms={...standard};
 if(!validateTerms21(inputs,same&&!first)||!modWorldCoachTalk.validExtras(inputs))return {error:'Controleer bedragen en looptijd.'};
 for(const k of [...moneyTerms21,...Object.keys(questions21),'freedom','extend','years','fullExit','raise34','cut34','stay34','cup34'])terms[k]=inputs[k]??standard[k];
 if(terms.fullExit)terms.exit=0;
 terms.until=terms.start+terms.years-1;
 const dateError=modWorldCoachTalk.termError49(w,t,terms);
 if(dateError)return {error:dateError};
 if(same&&!first&&modWorldJobs.dismissal(w))return {error:'De directie neemt na dit seizoen afscheid.'};
 const b=t.board20,base=standard.pay,person=hall32.me(w);
 const review={};
 const trust=same&&!first?modWorldBoard.boardReport(w,review).trust:50;
 const fit={skills:person.craft32,score:(first?0:modWorldJobs.suitability(w,t,person,undefined,review))+((review.payTrust??trust)-50)*.29+argument};
 const buyout=!same&&current?.until>=terms.start&&!w.unemployed20&&!modWorldJobs.dismissal(w)?current.buy:0;
 const plan=terms.plan==='jeugd'?b.youth*(fit.skills.youth-55)*.32:terms.plan==='ervaren kern'?b.immediate*2-2*b.youth:terms.plan==='gerichte aankoop'?b.investment*4-2:0;
 const fitPolicy=terms.policy==='kas bewaken'?b.finance*4-2:terms.policy==='investeren'?(b.risk+b.investment-b.finance-.5)*3:0;
 const horizon=terms.horizon==='direct resultaat'?b.immediate*4-2:b.growth*4-2;
 const style=terms.style==='flexibel'?0:(t.style-.5)*(terms.style==='aanvallen'?6:-6);
 const score=fit.score+plan+fitPolicy+horizon+style+(terms.target==='stap hoger'&&modWorldBoard.higherRank45(w,t)?1:0);
 const ceiling=value=>base*bound20(1.20+value*.012+.13*b.ambition-.1*b.negotiation-.05*(terms.years-2)-.08*(terms.freedom-1)+(terms.extend?0:.03),.73,1.76);
 const cap=ceiling(score);
 // Signing money is due in full on day one. A coach can leave or
 // renegotiate next year, so later years cannot fund this first payment.
 // Assess new employers and extensions against the same first-year budget.
 const liability=terms.pay+terms.sign+.38*terms.bonus+.14*terms.promote+.1*terms.title+.15*terms.europe+.1*terms.exit+.50*terms.stay34+.12*terms.cup34+
  terms.pay*((terms.fullExit?.09*terms.years:0)+terms.raise34*.004-terms.cut34*.0015);
 // Expected cost alone would allow an oversized success fee at a club
 // likely to qualify. Also reserve for the highest payable combination,
 // using the board's normal bonus package as its contingency allowance.
 const movement=w.finished?modWorldBoard.projected(w,t):null;
 const firstTier=movement?t.division+Number(movement.down)-Number(movement.up):null;
 const reserve=peakExtras10({...standard,years:terms.years,extend:terms.extend},firstTier);
 const funded=cap+reserve;
 const peak=terms.pay+peakExtras10(terms,firstTier);
 const upfront=terms.sign+buyout,available=Math.max(0,Math.floor(t.cash*.2)-due20(w,t));
 const abort=message=>({refused:true,message});
 if(same&&!first&&trust<33)return abort('Ook met een lager salaris ontbreekt het vertrouwen in onze samenwerking.');
 if(!first&&score< -12)return abort('Je ervaring en laatste prestaties passen onvoldoende bij de vacature.');
 if(buyout>available)return abort('De club kan de afkoopsom van je huidige contract niet dragen.');
 if(terms.sign&&liability>cap*2.35)return abort('Het volledige tekengeld is bij aanvang verschuldigd. Met je salaris en premies gaat dat ver boven onze begroting voor het eerste seizoen.');
 if(liability>cap*2.35||terms.exit>base*3||terms.buy>base*5)return abort('Je eisen liggen te ver boven de begroting.');
 if(peak>funded*2.35)return abort('De maximale uitbetaling in een succesvol seizoen gaat ver boven onze begroting.');
 const risk=terms.years>2&&terms.fullExit&&b.patience<.6||!first&&trust<44&&terms.years>1&&current?.until<=w.year;
 const needsCounter=(fit,limit)=>risk||peak>limit+reserve||liability>limit||upfront>available||
  terms.freedom===2&&(b.finance>b.risk+.28&&fit<12)||terms.buy<base*.12;
 if(needsCounter(score,cap)){
  const counter={...terms,freedom:Math.min(1,terms.freedom),pay:Math.max(1,Math.floor(Math.min(terms.pay,cap*.82))),sign:Math.min(terms.sign,Math.floor(base*.07),available-buyout),buy:Math.max(terms.buy,Math.ceil(base*.2)),exit:Math.min(terms.exit,Math.floor(base*.25))};
  if(risk){counter.years=Math.max(1,(same?current?.until??w.year:w.year)-terms.start+1);counter.until=terms.start+counter.years-1;counter.fullExit=false}
  // The board may have removed the very season for which signing
  // money was requested. Price and sign the revised term, not the bid.
  const unchanged=same&&!first&&counter.until===current.until;
  if(unchanged)counter.sign=0;
  const periodError=modWorldCoachTalk.termError49(w,t,counter);
  if(periodError)return {error:periodError};
  for(const key of ['bonus','promote','title','europe','cup34','stay34'])counter[key]=Math.min(terms[key],Math.floor(base*.14));
  const remaining=cap-counter.sign-.38*counter.bonus-.14*counter.promote-.1*counter.title-.15*counter.europe-.1*counter.exit-.50*counter.stay34-.12*counter.cup34-
   counter.pay*((counter.fullExit?.09*counter.years:0)+counter.raise34*.004);
  counter.pay=Math.max(1,Math.min(counter.pay,Math.floor(remaining),Math.floor(funded-peakExtras10(counter,firstTier))));
  if(counter.pay>remaining||counter.pay+peakExtras10(counter,firstTier)>funded)return abort('Zelfs het laagste vaste loon past met deze voorwaarden niet in de begroting.');
  const message=risk&&unchanged?'We houden de huidige einddatum aan. De nieuwe voorwaarden gelden vanaf seizoen '+counter.start+', zonder nieuw tekengeld.':
   risk?'We willen eerst één seizoen zien hoe de samenwerking loopt. Kies voor een korter contract of minder bescherming bij ontslag.':
   terms.freedom>counter.freedom&&b.finance>b.risk+.28?'De financiële risico’s zijn te groot voor een ruim mandaat. We willen samen over aankopen beslissen.':
   terms.buy<base*.12?'We verlangen meer compensatie van een club die je tussentijds overneemt.':
   terms.sign>counter.sign?'Het hele tekengeld telt mee in het eerste seizoen. Dit bedrag en de volgende voorwaarden passen binnen onze begroting.':peak>funded?'Ook als alle haalbare premies tegelijk vallen, moeten we ze kunnen betalen. Bekijk ons tegenvoorstel.':'We willen de vaste kosten beperken en zeggenschap delen. Bekijk ons tegenvoorstel.';
  return {counter,buyout,message}
 }
 const termination=!same&&t.boss20?.deal21?.until>=terms.start?modWorldCoachFinance.severance(w,t.boss20.deal21):0;
 const permitted=coachPermit11(w,t,upfront+termination,terms.pay);
 if(!permitted.ok)return {error:permitted.reason};
 // Only call the training decisive when removing its hiring evidence,
 // with exactly these terms and this board, changes the response.
 const without=score-(review.diploma?.weight||0);
 const decisive=without< -12||needsCounter(without,ceiling(without));
 return {ok:true,terms,buyout,message:'Het bestuur gaat akkoord met dit pakket. Controleer de afspraken vóór je tekent.',
  ...(decisive?{decisive49:true}:{})};
}
