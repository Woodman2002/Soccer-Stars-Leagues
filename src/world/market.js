// world/market.js
const modWorldMarket=(()=>{
const {askingPrice}=modWorldPrices;
const {restructure,upgrades}=modWorldFacilities;
const {banned,licenceReview}=modWorldLicence;
const {sustainableSigning}=modWorldFinance;
const {flow,closeBooks,settlement,splitPastWages}=modWorldFinance;
const {recruitScore,recruitmentNeed,recruitBetweenSeasons}=modWorldRecruitment;
const {recordDeal,contractQuote,needsScore}=modWorldDeals;
const {availablePlaces,returnLoans}=modWorldLoans;
const {overall,value,wage,player,quality,valueFrom}=modCorePlayers;
const {hash,random,clamp}=modCoreRandom;
const money42=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
const cash=n=>money42.format(n*1000||0).replace(/,00$/,'');
function note(w,msg){w.news.unshift({day:w.day,year:w.year,aug16:!!w.aug16,msg});w.news=w.news.slice(0,55)}
const choose=(arr,r)=>arr[Math.floor(r()*arr.length)];
// The calendar restricts moves between two employers. A free agent
// remains free across the deadline and can negotiate on any playing day.
const windowOpen=(w,owner=null)=>!w.finished&&(owner==='free'||w.day<=26||w.day>=164);
// A signed purchase and a registration are distinct events. During the
// intervening days the only live player object belongs to the seller.
// User and owner desks use shallow world views, so index by the shared book.
const canBuy14=(w,owner=null)=>!w.custom&&!w.finished&&(owner==='free'||w.day>=0&&w.day<=end16(w));
const deferred14=(w,owner)=>canBuy14(w,owner)&&!windowOpen(w,owner);
const books14=new WeakMap();
const none14=Object.freeze({incoming:Object.freeze([]),outgoing:Object.freeze([]),weekly:0,paid:0,fees:0});
function book14(w,list=w?.forward14){
 if(!list?.length)return null;
 let index=books14.get(list);
 if(index?.n===list.length)return index;
 const parties=new Map(),players=new Map();
 function club(id){
  if(!parties.has(id))parties.set(id,{incoming:[],outgoing:[],weekly:0,paid:0,fees:0});
  return parties.get(id);
 }
 for(const x of list){
  const t=club(x.to);
  players.set(x.id,x);club(x.from).outgoing.push(x);
  t.incoming.push(x);t.weekly+=x.weekly;t.fees+=x.fee;t.paid+=x.fee+x.signing;
 }
 index={parties,players,n:list.length};books14.set(list,index);return index;
}
// A season has 52 wage weeks, compressed into 172 (legacy 320) days.
// A promise starts in the following wage year, never in the January window.
const preOpen42=(w,p)=>!!p&&!w.custom&&!w.finished&&w.day>=Math.ceil(end16(w)/2)&&w.day<=end16(w)&&
 p.contract===1&&!p.loan&&!p.young42&&p.coverSlot==null;
const employerPre42=(w,id)=>w.teams[id]||modWorldAbroad.employer42(w,id);
const summers42=(w,t)=>book14(w,w.summer42||null)?.parties.get(t?.id??t)||none14;
function preCheck42(w,buyer,seller,p,bid){
 const D=modWorldDeals,B=modWorldAbroad;
 const no=reason=>({reason});
 if(!preOpen42(w,p))return no('Dit kan alleen in de laatste zes contractmaanden van een eigen profspeler.');
 if(!buyer||!seller||buyer===seller||employerPre42(w,buyer.id)!==buyer||employerPre42(w,seller.id)!==seller||
    !seller.roster.includes(p)||seller.insolvent22||buyer.insolvent22||D.linked21(w,buyer.id,seller.id))
  return no('Ongeldige registratie of een belangenconflict.');
 if(agreement14(w,p))return no('De speler heeft al getekend voor een overstap.');
 if(p.terms20?.extend)return no('De huidige club heeft nog een eenzijdige verlengoptie.');
 if(!bid||bid.loan||bid.fee!=null&&bid.fee!==0||![1,2,3,4].includes(bid.years)||!Number.isInteger(bid.role)||!D.roles17[bid.role]||
   !Number.isSafeInteger(bid.sign)||bid.sign<0||!Number.isSafeInteger(bid.sign*1000)||
   !(bid.weekly>0&&bid.weekly<=100000)||Math.round(bid.weekly*1000)/1000!==bid.weekly)
  return no('Controleer speeltijd, duur, weekloon en tekengeld. Er is geen transfersom.');
 const q=B.contract42(w,buyer,null,p,bid.years,bid.role,bid.sign);
 if(!q?.willing)return no(q?.reason||'De speler gaat hier niet op in.');
 const reply=D.response42(w,buyer,p,q,bid.weekly);
 if(!reply.agreed)return {reason:'De speler wijst dit loonvoorstel af.',salary:reply.counter};
 const deal={...q,weekly:bid.weekly};
 const room=preFunds42(w,buyer,p,deal);
 if(room.reason)return room;
 return {deal,indication44:q.weekly,score:D.package42(buyer,p,deal).score,reason:''};
}
// Do not reopen a personal negotiation when the current employer asks
// whether a reported alternative still has financial backing.
function preFunds42(w,buyer,p,deal){
 const D=modWorldDeals,F=modWorldFinance,B=modWorldAbroad;
 const no=reason=>({reason});
 if(buyer.outside42){
  const room=B.preRoom42(w,buyer);
  if(deal.fee>room.cash||F.round9(deal.fee+52*deal.weekly)>room.annual)return no('Het toekomstige contract past niet binnen de begroting.');
 }else{
  if(banned(buyer,w.year)||availablePlaces(w,buyer)<=0)return no('Er is een transferverbod of geen vrije inschrijving.');
  const permission=permitBid11(w,buyer,0,deal.fee,deal.weekly);
  if(!permission.ok)return no(permission.reason);
  if(!D.withinOwner21(buyer,0,deal.weekly,w))return no('Het weekloon ligt buiten het mandaat van de eigenaar.');
  const plan=F.commitment42(w,buyer,p,{fee:deal.fee,weekly:deal.weekly,years:deal.years,start:end16(w),summer42:true});
  if(!plan.ok)return no(plan.reason);
 }
 return {reason:''};
}
function preDrop42(w,t,id){
 const i=w.preBids42?.findIndex(x=>x.id===id&&x.to===t?.id);
 if(!(i>=0)||employerPre42(w,t.id)!==t)return false;
 w.preBids42.splice(i,1);return true;
}
// A conditional enquiry is a known contact, never a binding bid.
// Share only the club identity. An agent cannot disclose its terms.
function expiryLeads42(w,seller,p,before=Infinity){
 const leads=new Set();
 if(seller.outside42)for(const o of w.expiring42||[]){
  if(o.expiry&&o.year===w.year&&o.day<before&&o.id===p.id&&o.from===seller.id)leads.add(o.to);
 }
 return leads;
}
// A contract that clears the player's minimum is a live option. It is
// still possible to let it expire and look for another job. Compare the
// best available offer with that risk, using only information known today.
function preferenceOpen42(w,p,seller,buyer,deal,bidders=[]){
 const D=modWorldDeals,u=D.persona20(p),m=p.mood17;
 const renew=seller===buyer,r=overall(p),band=Math.round(r/5);
 const role=m?.role??deal.role,previous=m?.recent?.length?D.rate17(p):D.target17[role]??0;
 const access=(deal.access42??deal.share42??D.target17[deal.role]??0)*(deal.credibility42??1);
 const paid=Math.max(0,1-D.portion11(w));
 // Current pay is evidence of earning power, never guaranteed after
 // expiry. An occasional substitute has less reason to bank on it.
 const experience=w.labour42?.jobs?.[band+'/'+Math.floor(role/2)]||0;
 const benchmark=(w.labour11?.[r]||D.base17(p))*Math.exp(experience);
 const market=(benchmark+previous*(p.week17||benchmark))/(1+previous);
 const pay=deal.weekly+D.package42(buyer,p,deal).extras;
 const reference=deal.comparisonReference42??deal.reference42??market;
 // A lead is only a reason for optimism. Do not count the bidders whose
 // offers the player is deciding on, or confidential scouting reports.
 const contacts=new Set(D.liveInterest42(w,buyer,p));
 for(const id of expiryLeads42(w,seller,p))contacts.add(id);
 contacts.delete(seller.id);
 contacts.delete(buyer.id);
 for(const x of bidders)contacts.delete(x.buyer.id);
 for(const id of contacts){
  const t=employerPre42(w,id);
  if(!t||t.insolvent22||banned(t,w.year)||t.licence?.action==='bankrupt'||D.linked21(w,id,seller.id))contacts.delete(id);
 }
 const [supply,available]=w.labour42?.pool?.[band]||[0,0];
 const crowd=supply?available/supply:1;
 const search=u.patience*(paid+Math.log1p(contacts.size))+u.risk;
 const years=Math.max(1,deal.years-Number(renew));
 const risk=(1-u.risk+u.security*Math.log1p(years))*Math.log1p(crowd/(1+search+previous));
 // Separate the value of keeping a career open from the comparison
 // between employers. Do not award extra playing time to a higher bid.
 const salary=u.money*Math.log(market/pay);
 const terms=D.comparison42(u)*Math.log(reference/pay);
 const minutes=u.minutes*(previous-access);
 const gain=(Math.max(salary,terms)+minutes)*search;
 const wait=gain>risk;
 const reason=wait?(minutes>Math.max(salary,terms)?'Hij wacht op een geloofwaardiger perspectief op speeltijd.':
  salary>terms?'Hij verwacht op de markt betere financiële voorwaarden.':
  'Hij houdt zijn mogelijkheden voor volgend seizoen liever open.'):'';
 return {wait,reason,contacts:contacts.size,paid,previous,access,market,pay,reference,risk,gain};
}
// Remember only this bidder's own terms, public quote and projection on
// the day of its bid. Neither the player's private view nor rival pay is
// used to decide whether to approach him again.
function preMinutes44(w,t,p,role){
 const R=modWorldRecruitment;
 return Math.round(R.minutes42(w,t,R.report9(w,t,p),role,'next').minutes);
}
function preReply44(w,t,seller,p,bid,ask){
 const notes=t.preReply44;
 if(!notes||notes.year!==w.year)return null;
 const prefix=seller.id+'/'+p.id+'/';
 let last;
 if(bid)last=notes.items[prefix+bid.years+'/'+bid.role];
 else for(const [key,row] of Object.entries(notes.items)){
  if(key.startsWith(prefix)&&(!last||last[6]<row[6]))last=row;
 }
 if(!last)return null;
 const [weekly,years,role,minutes,sign,indication,day,reason]=last;
 const summary={weekly,years,role,minutes,sign,indication,day,reason};
 if(!bid)return summary;
 const current=preMinutes44(w,t,p,role);
 const quote=ask??modWorldAbroad.contract42(w,t,null,p,years,role,bid.sign)?.weekly;
 const improved=talent29.reconsider44(last,{weekly:bid.weekly,years,role,minutes:current,fee:bid.sign,indication:quote});
 return {...summary,current,improved};
}
function declinedPre44(w,p,offers,reason){
 for(const {buyer:t,row:o} of offers){
  if(t.preReply44?.year!==w.year)t.preReply44={year:w.year,items:{}};
  const key=o.from+'/'+p.id+'/'+o.years+'/'+o.role;
  // A proposal from a previous save may lack the original indication.
  const [minutes,indication]=o.known44??[preMinutes44(w,t,p,o.role),null];
  t.preReply44.items[key]=[o.weekly,o.years,o.role,minutes,o.sign,indication,w.day,reason];
 }
}
function preBid42(w,buyer,seller,p,bid){
 const checked=preCheck42(w,buyer,seller,p,bid);
 if(!checked.deal)return checked;
 const D=modWorldDeals,offers=w.preBids42??=[];
 const first=offers.find(x=>x.id===p.id);
 // A player can sign today, consult other interested clubs or give
 // his current employer time. A new counter cannot reset this clock.
 const clock=first||decisionPlan42(w,buyer,p,seller.id,0,[],checked.deal);
 if(!first){
  const u=D.persona20(p);
  const confidence=(p.mood17?.state||0)===0?u.loyal:0;
  const time=Math.max(0,Math.expm1(-checked.score));
  const view=preferenceOpen42(w,p,seller,buyer,checked.deal);
  const doubt=Math.max(time,view.gain-view.risk);
  if((confidence+u.patience)*(u.security+Math.min(1,doubt))>u.risk)
   clock.due=Math.min(end16(w),Math.max(clock.due,w.day+1));
  notifyDecision42(w,p,clock);
  if(clock.due>w.day)for(const id of expiryLeads42(w,seller,p,w.day)){
   const t=w.teams[id];
   if(!t||t===buyer||!D.controls42(w,t)||clock.watchers.includes(t)||t.insolvent22||
      banned(t,w.year)||D.linked21(w,id,seller.id))continue;
   note(w,t.name+' · '+p.name+' overweegt een voorcontract. Je voorstel onder voorbehoud telt niet mee. Je kunt zelf een voorcontract bieden tot en met '+modWorldCareer.dateLabel(w,clock.due)+'.');
   w.alert16=true;
  }
 }
 const {weekly,sign,role,years}=bid;
 const row={year:w.year,day:w.day,due:clock.due,id:p.id,name:p.name,from:seller.id,to:buyer.id,weekly,sign,role,years};
 row.known44=[preMinutes44(w,buyer,p,role),checked.indication44];
 preDrop42(w,buyer,p.id);offers.push(row);
 if(w.expiring42?.length)w.expiring42=w.expiring42.filter(x=>x.id!==p.id||x.to!==buyer.id);
 if(!first&&D.controls42(w,seller)){
  note(w,seller.name+' · '+p.name+' overweegt een voorcontract. Je kunt nog verlengen tot en met '+modWorldCareer.dateLabel(w,row.due)+'.');
  w.alert16=true;
 }
 return {...checked,due:row.due};
}
function preAlternatives42(w,p){
 if(!w.preBids42?.length)return [];
 const items=[];
 for(const a of w.preBids42){
  if(a.id!==p.id||a.year!==w.year||a.due<w.day)continue;
  const buyer=employerPre42(w,a.to),seller=employerPre42(w,a.from);
  const check=preCheck42(w,buyer,seller,p,a);
  if(check.deal)items.push({...check,buyer,seller,row:a});
 }
 return items.sort((a,b)=>b.score-a.score||(tie42(w,p,a.buyer,b.buyer)?-1:1));
}
// The old employer may offer a real extension. Never infer a salary
// from someone else's bid, or sign a renewal on the user's behalf.
function preRetention42(w,t,p,assessment){
 const D=modWorldDeals;
 if(D.controls42(w,t)){assessment.home='manager';return}
 if(t.insolvent22){assessment.home='insolvent';return}
 if(['sale','bid','leave'].includes(p.mood17?.promise20?.kind)){assessment.home='sale';return}
 if(!t.outside42){
  const d=D.retention20(w,t,p);
  const deal=(d.retain||d.bridge)&&D.renewPlan20(w,t,p,d);
  assessment.home=deal?'offer':d.exit?'exit':d.retain?'terms':'selection';
  return deal;
 }
 const impact=modWorldRecruitment.impact42(w,t,p,'next');
 const stake=impact.bench+impact.gain+impact.share;
 if(stake<=0&&!impact.vacancy){assessment.home='selection';return}
 const pressure=52*wage(p)/Math.max(1,t.receipts42);
 const durations=D.horizons42(w,t,p,false,{contribution:stake,pressure});
 const room=modWorldAbroad.preRoom42(w,t);
 assessment.home='exit';
 for(const years of durations){
  const q=D.proposal(w,t,p,t,years);
  if(!q?.willing)continue;
  if(assessment.home==='exit')assessment.home='terms';
  const deal=D.bid42(w,t,p,D.negotiate20(w,t,p,q,{}),p,{renew:true,urgency:stake/(1+Math.abs(stake))});
  if(!deal)continue;
  const extra=deal.fee+(deal.weekly-wage(p))*52*(1-D.portion11(w));
  if(deal.fee<=t.cash&&modWorldFinance.round9(extra)<=room.closing&&modWorldFinance.round9(extra+52*deal.weekly)<=room.annual){
   assessment.home='offer';return deal;
  }
  assessment.home='funds';
 }
}
function preChoice42(w,p,offers,renewal){
 const {buyer,seller,deal,score}=offers[0];
 const homeScore=renewal?modWorldDeals.package42(seller,p,renewal).score:null;
 const keep=homeScore!=null&&homeScore>=score;
 const view=preferenceOpen42(w,p,seller,keep?seller:buyer,keep?renewal:deal,offers);
 return {...view,homeScore,score,keep,choice:view.wait?'wait':keep?'renew':'move'};
}
// End the old overdraft period before changing either bank balance.
// Only the part actually paid today counts, including the signing fee.
function cashDay44(w,buyer,payment,seller){
 if(!buyer.outside42&&buyer.cash<payment)modWorldFinance.accrue10(w,buyer);
 if(seller&&!seller.outside42&&seller.cash<0)modWorldFinance.accrue10(w,seller);
}
function prePay42(w,t,fee){
 cashDay44(w,t,fee);
 t.cash=modWorldFinance.round9(t.cash-fee);
 if(t.outside42)t.fees42=modWorldFinance.round9((t.fees42||0)+fee);
 else flow(t,'fees',fee);
}
function clearPre42(w,id,text){
 if(!w.preBids42?.length)return;
 const lost=w.preBids42.filter(x=>x.id===id);
 if(!lost.length)return;
 w.preBids42=w.preBids42.filter(x=>x.id!==id);
 if(text)for(const x of lost)if(modWorldDeals.controls42(w,x.to))note(w,x.name+' · '+text);
}
function resolvePre42(w){
 if(w.finished||!w.preBids42?.length&&!w.closingReview42?.length)return;
 const D=modWorldDeals;
 const seen=new Set(),decisions=new Map();
 for(const x of (w.preBids42||[]).slice().sort((a,b)=>a.due-b.due||a.day-b.day||a.id.localeCompare(b.id))){
  if(seen.has(x.id))continue;
  seen.add(x.id);
  const seller=employerPre42(w,x.from),p=seller?.roster.find(a=>a.id===x.id);
  if(!preOpen42(w,p)||agreement14(w,p)||p.terms20?.extend){
   clearPre42(w,x.id,'Het contract is niet meer beschikbaar.');continue;
  }
  if(x.due>w.day)continue;
  const offers=preAlternatives42(w,p),best=offers[0];
  if(!best){clearPre42(w,p.id,'Er is geen geldig voorcontract meer.');continue}
  const {buyer,deal}=best;
  const assessment={valid:offers.length};
  const renewal=preRetention42(w,seller,p,assessment);
  const choice=preChoice42(w,p,offers,renewal);
  decisions.set(p.id,{...assessment,...choice,best:buyer.id,role:deal.role,old:p.week17,
   ...(renewal?{renewal:[renewal.weekly,renewal.years,renewal.role,renewal.fee]}:{})});
  if(choice.wait){
   declinedPre44(w,p,offers,choice.reason);
   clearPre42(w,p.id,choice.reason);
   if(D.controls42(w,seller))note(w,p.name+' legt zich nog niet vast. '+choice.reason);
   continue;
  }
  if(choice.keep){
   if(seller.outside42){
    splitPastWages(w,seller,wage(p),seller,renewal.weekly);
    prePay42(w,seller,renewal.fee);D.sign17(p,seller,w,renewal);
   }else signRenewal42(w,seller,p,renewal);
   clearPre42(w,p.id,'Hij verlengt bij '+seller.name+'.');continue;
  }
  // The signing payment buys the commitment today. His existing
  // employment and match registration are unchanged through closing day.
  prePay42(w,buyer,deal.fee);
  const pact={year:w.year,day:w.day,start:end16(w)+1,summer42:true,id:p.id,name:p.name,from:seller.id,to:buyer.id,
   weekly:deal.weekly,years:deal.years,role:deal.role,signing:deal.fee,fee:0,by32:buyer.boss20?.id};
  (w.summer42??=[]).push(pact);books14.delete(w.summer42);
  preDrop42(w,buyer,p.id);clearPre42(w,p.id,'Hij koos voor '+buyer.name+'.');
  for(const key of ['tenders28','inbox28','crossBids42','expiring42'])if(w[key]?.length)w[key]=w[key].filter(o=>o.id!==p.id);
  if(w.saleListings)delete w.saleListings[p.id];
  if(w.incoming?.id===p.id)w.incoming=null;
  modWorldRecruitment.invalidate14(buyer);modWorldRecruitment.invalidate14(seller);
  if(!seller.outside42)D.relations21.forwardPromise14(w,seller,p);
  lost14(w,p,buyer);
  D.log20(w,p,'Voorcontract',buyer.id,deal.weekly,'Vanaf seizoen '+(w.year+1));
  announce14(w,pact,p.name+' tekent voor '+buyer.name+' vanaf volgend seizoen. Hij blijft tot contracteinde bij '+seller.name+'.');
 }
 // Domestic and overseas sales have now also settled. Only meetings
 // actually deferred this morning can resume. A player's choice to
 // wait, a transfer or a signature is final, even after a desk switch.
 if(w.closingReview42?.length&&w.day===end16(w)){
  const pending=w.closingReview42;
  delete w.closingReview42;
  for(const [id,players] of pending){
   const club=w.teams[id];
   if(club)finalReview42(w,club,new Set(players.filter(pid=>!decisions.has(pid))));
  }
 }
 return decisions;
}
function endPre42(w,t){
 if(w.preBids42?.length)w.preBids42=w.preBids42.filter(x=>x.from!==t.id&&x.to!==t.id);
 if(!w.summer42?.length)return;
 w.summer42=w.summer42.filter(x=>{
  // The old employer owes neither a player nor a fee. The player
  // signed his new contract directly and waits until its start date.
  if(x.to!==t.id){
   if(x.from===t.id)announce14(w,x,x.name+' komt vrij door het faillissement van '+t.name+'. Het voorcontract blijft gelden vanaf volgend seizoen.');
   return true;
  }
  announce14(w,x,'Het voorcontract van '+x.name+' vervalt door het faillissement van '+t.name+'. Het betaalde tekengeld blijft bij de speler.');
  return false;
 });
}
function arrivePre42(w){
 if(!w.summer42?.length||w.day!==0||w.finished)return;
 const due=w.summer42.filter(x=>x.year===w.year-1);
 w.summer42=w.summer42.filter(x=>x.year===w.year);
 for(const x of due){
  const buyer=employerPre42(w,x.to);
  const i=w.free.findIndex(p=>p.id===x.id&&p.prior20?.club===x.from);
  if(i<0||!buyer||buyer.insolvent22||modWorldDeals.linked21(w,x.to,x.from)){
   announce14(w,x,x.name+' kan zijn voorcontract niet uitvoeren door het einde van zijn loopbaan, het wegvallen van de registratie of een belangenconflict. Het tekengeld blijft bij de speler.');
   continue;
  }
  const [p]=w.free.splice(i,1);
  modWorldDeals.sign17(p,buyer,w,{...x,fee:x.signing,options20:modWorldDeals.options20(w,buyer,p,{sign28:x.signing})});
  buyer.roster.push(p);
  recordDeal(w,p,'free',buyer.id,0,'Transfervrij',x.by32);w.moves++;
  modWorldRecruitment.invalidate14(buyer);
  announce14(w,x,p.name+' sluit volgens zijn voorcontract aan bij '+buyer.name+'. Zijn nieuwe weekloon gaat nu in.');
 }
}
function agreement14(w,p){return book14(w)?.players.get(p?.id??p)||book14(w,w.summer42||null)?.players.get(p?.id??p)||null}
function commitments14(w,t){return book14(w)?.parties.get(t?.id??t)||none14}
function local14(w,x){return modWorldDeals.controls42(w,x.from)||modWorldDeals.controls42(w,x.to)}
function announce14(w,x,text){if(local14(w,x))note(w,text)}
function schedule14(w,buyer,seller,p,fee,deal,sellOn=0){
 if(!seller||!buyer||buyer===seller||!p||!deal?.willing||!deferred14(w,seller.id)||
    w.teams[buyer.id]!==buyer||w.teams[seller.id]!==seller||buyer.insolvent22||seller.insolvent22||
    modWorldDeals.linked21(w,buyer.id,seller.id)||banned(buyer,w.year)||p.loan||!seller.roster.includes(p)||
    agreement14(w,p)||availablePlaces(w,buyer)<=0||!modWorldDeals.sellerOpen11(w,seller,p,buyer))return false;
 const {role,weekly,years}=deal,signing=deal.fee||0,options20={...modWorldDeals.options20(w,buyer,p),...(deal.options20||{})};
 if(![0,10,20].includes(sellOn)||options20.split||options20.dependent||!Number.isSafeInteger(fee)||fee<0||
    !Number.isSafeInteger(signing)||signing<0||!Number.isFinite(weekly)||weekly<=0||
    !Number.isInteger(role)||!modWorldDeals.roles17[role]||![1,2,3,4].includes(years))return false;
 const terms=modWorldDeals.negotiate20(w,buyer,p,modWorldDeals.proposal(w,buyer,p,seller,years,role),{...options20,sign28:signing});
 if(!terms?.willing||weekly<terms.minimum||
    !permitBid11(w,buyer,fee,signing,weekly).ok||!modWorldDeals.withinOwner21(buyer,fee,weekly,w)||
    !sustainableSigning(w,buyer,{...p,week17:weekly},fee+signing+modWorldDeals.due20(w,buyer),0,164,undefined,deal))return false;
 if(modWorldPrices.promised42(w,seller,p,buyer)&&!modWorldDeals.controls42(w,seller)){
  const quote=modWorldPrices.acceptance28(w,seller,p,buyer,{sellOn,flags:options20});
  if(fee<quote.min)return false;
  if(modWorldPrices.refusesStep42(w,seller,p,buyer,fee,quote)){
   modWorldDeals.declinedStep42(w,seller,p,buyer,fee);return false
  }
 }
 const row={id:p.id,name:p.name,from:seller.id,to:buyer.id,fee,signing,weekly,role,years,
  year:w.year,day:w.day,start:164,sellOn,options20};
 if(!modWorldFinance.reserve14(w,buyer,fee+signing,row))return false;
 row.by32=buyer.boss20?.id;(w.forward14??=[]).push(row);books14.delete(w.forward14);
 modWorldRecruitment.invalidate14(seller);modWorldRecruitment.invalidate14(buyer);
 modWorldDeals.relations21.forwardPromise14(w,seller,p);
 clearPre42(w,p.id,'Er is een bindende transfer afgesproken.');
 if(w.saleListings)delete w.saleListings[p.id];
 if(w.tenders28?.length)w.tenders28=w.tenders28.filter(o=>o.id!==p.id);
 if(w.inbox28?.length)w.inbox28=w.inbox28.filter(o=>o.id!==p.id);
 lost14(w,p,buyer);
 announce14(w,row,p.name+' gaat op '+modWorldCareer.dateLabel(w,row.start)+' van '+seller.name+' naar '+buyer.name+
  ' voor '+cash(fee)+'. Tot die dag blijft hij bij '+seller.name+'.');
 return true;
}
function remove14(w,x){
 const index=w.forward14.indexOf(x);if(index<0)return;
 w.forward14.splice(index,1);books14.delete(w.forward14);
 for(const id of [x.from,x.to])if(w.teams[id])modWorldRecruitment.invalidate14(w.teams[id]);
}
function cancel14(w,x,reason){
 const buyer=w.teams[x.to];
 if(!buyer||!modWorldFinance.refund14(w,buyer,x))throw Error('Ontbrekend transferdepot bij terugbetaling.');
 remove14(w,x);
 announce14(w,x,'De overstap van '+x.name+' vervalt door '+reason+'. Het depot van '+cash(x.fee+x.signing)+' is teruggestort bij '+buyer.name+'.');
}
function cancelClub14(w,t){
 for(const x of [...w.forward14||[]])if(x.from===t.id||x.to===t.id)cancel14(w,x,'faillissement');
}
// Binding terms are honoured even if the player is now injured or the
// new coach disagrees. Do not recover a player or resolve the negotiation
// again, and never reconstruct a missing player from the agreement.
function processForward14(w){
 if(!w.forward14?.length||w.day<164||w.finished)return;
 for(const x of [...w.forward14]){
  if(x.year!==w.year||w.day<x.start)continue;
  const buyer=w.teams[x.to],seller=w.teams[x.from],p=seller?.roster.find(a=>a.id===x.id);
  if(!p||!p.contract||p.loan||buyer?.insolvent22||seller?.insolvent22||!buyer||modWorldFinance.closed11(w,buyer)||modWorldFinance.closed11(w,seller)||buyer.roster.some(a=>a.id===x.id)){
   cancel14(w,x,'het wegvallen van de club of registratie');continue
  }
  if(modWorldDeals.linked21(w,x.to,x.from)){
   cancel14(w,x,'een belangenconflict na een eigenaarswissel');continue
  }
  if(!modWorldFinance.release14(w,buyer,seller,x))throw Error('Ontbrekend transferdepot bij aansluiting.');
  remove14(w,x);
  modWorldLoans.handoff12(w,seller,buyer,p,false,true);
  splitPastWages(w,seller,wage(p),buyer,x.weekly);
  seller.roster.splice(seller.roster.indexOf(p),1);
  modWorldDeals.spread20(w,buyer,seller,p,x.fee,x.options20);
  // The reservation stores the transfer price in fee. A player contract
  // uses fee for the signing bonus, including a negotiated zero.
  modWorldDeals.sign17(p,buyer,w,{...x,fee:x.signing});
  buyer.roster.push(p);
  recordDeal(w,p,x.from,x.to,x.fee,'Transfer',x.by32);
  if(x.sellOn)p.sellOn={club:x.from,holder:x.to,price:x.fee,percent:x.sellOn};
  w.moves++;
  announce14(w,x,p.name+' is aangesloten bij '+buyer.name+'. '+seller.name+' ontvangt de overeengekomen '+cash(x.fee)+' vóór eventuele doorverkoopclausules.');
 }
}

function openingDuration42(t,p,responsibility,draw){
 const b=t.board20;
 const continuity=.44*responsibility+.3*b.patience+.26*(p.age<24?b.youth:b.tradition);
 return clamp(Math.round(1.6+2.6*continuity+2*(draw-.5)-Math.max(0,p.age-29)*.29),1,4);
}
// A new career opens with unattached players drawn from the actual division
// strengths. The pool is generated once and then follows ordinary contracts.
// A new deal can be a renewal or a change of personnel. Reconstruct
// only the unresolved cases at the boundary before a NEW career. No
// division gets a stock of free agents, and no departed role is refilled.
// None of this is applied at load, after retirement or on later windows.
// A reconstructed contract is a counterfactual, never an event in the
// user's season. Keep the signed jobs of the returning squad. The new
// arrival competes for the old job, so cannot depress the old player's
// past salary or position simply by being counted as a tenth colleague.
function openingExit42(previous,t,p,arrival,priorManager,previousTerm){
 const D=modWorldDeals,R=modWorldRecruitment;
 const group=t.roster.filter(x=>x!==arrival).map(x=>({...x,contract:x.contract+1}));
 // Historical jobs have no observed team sheet or substitutions.
 // Keep their wider dispersion confined to these temporary employers.
 const prior={...t,historical44:true,manager:priorManager??t.manager,boss20:{id:'M'+previous.seed+t.id},
  roster:[...group,p]};
 previous.teams[t.id]=prior;
 const role=D.fitRole(prior,p);
 p.week17=D.initialWage12(prior,p,role,previousTerm);
 D.reset17(p,role,t.id,previous.year-previousTerm);
 const place=R.allocation42(prior,prior.roster,0,t.board20.investment).find(x=>x.p===p).share;
 const d=D.retention20(previous,prior,p);
 const review={},offer=d.retain&&D.renewPlan20(previous,prior,p,d,undefined,review);
 const record={club:t.id,wage:p.week17,year:0,played42:previous.strength[t.country]?.[t.division],
  openingRole42:place,oldYears42:previousTerm};
 let reason;
 if(d.exit)reason='perspective';
 else if(!d.retain)reason='surplus';
 else if(!offer){
  // Use only obstacles that actually arose. A mixed review can include
  // a refusal followed by an acceptable but unaffordable alternative.
  if(review.funding||review.signing)reason='funds';
  else if(review.policy)reason='payPolicy';
  else if(!review.offers&&review.refused)reason='refusedRole';
  else reason='terms';
 }
 else if(preferenceOpen42(previous,p,prior,prior,offer).wait)reason='wait';
 // An affordable renewal can still be passed up for the known replacement.
 // Compare their projected use and contractual cost at this club, including
 // a fee paid up front, and the board's willingness to develop a successor.
 else{
  const b=t.board20;
  const utility=(x,share,weekly,term,sign)=>{
   const longTerm=Math.tanh((25-x.age)/6)*b.youth;
   const cost=weekly*52+sign/Math.max(1,term);
   const expense=cost/(cost+p.week17*52)*(b.finance+Math.max(0,d.pressure));
   return share*(1+b.immediate)+longTerm*b.patience-expense;
  };
  const incoming=R.allocation42(prior,[...group,arrival],0,b.investment).find(x=>x.p===arrival).share;
  const existing=utility(p,place,offer.weekly,offer.years-1,offer.fee);
  const replacement=utility(arrival,incoming,wage(arrival),arrival.contract,0);
  if(existing>=replacement)return null;
  reason='replacement';
 }
 return {...record,exit42:reason};
}
// A past job can belong to someone ALREADY employed on day one.
// Resolve the identity of the former employee before generating another
// person. Only first-year contracts that represent a change of personnel
// can explain an exit. Match each such contract at most once.
function openingJob42(w,t,p,term,jobs){
 const D=modWorldDeals;
 const r=random(hash([w.seed,p.id,'vorige werkkring'].join('/')));
 // The unmatched hypothesis is one independent local worker. Competing
 // explanations are actual new hires from the same age cohort. The
 // observed salary and skills are evidence, not hard eligibility gates.
 const expected=modCorePlayers.scale11(overall(p));
 let sum=1,match;
 for(const job of jobs){
  const {p:x,t:buyer}=job;
  if(buyer.id===t.id||x.age<17+term)continue;
  const age=Math.abs(p.age-x.age),pay=Math.abs(Math.log(wage(x)/expected));
  const local=buyer.country===t.country||x.nat===modDataNations.LEAGUE[t.country];
  const reach=local?1:job.reach;
  const fit=reach/(1+age)**2*Math.exp(-pay*term)*(p.profile===x.profile?1:t.board20.risk);
  sum+=fit;
  if(r()*sum<fit)match=job;
 }
 if(!match)return false;
 const {p:x,t:buyer,priorManager}=match;
 // Was the named hire actually willing to accept his observed job on
 // these terms, coming from this employer? There is no fictitious bid,
 // second contract, fee, appearance or transaction in the career.
 const target={...buyer,historical44:true,manager:priorManager??buyer.manager,boss20:{id:'M'+w.seed+buyer.id},
  roster:buyer.roster.filter(a=>a!==x).map(a=>({...a,contract:a.contract+1}))};
 const worker={...x,contract:1},former={...t,roster:t.roster.filter(a=>a!==p)};
 const role=D.fitRole(former,worker);
 worker.week17=D.initialWage12(former,worker,role,term);
 D.reset17(worker,role,t.id,-term);
 former.roster.push(worker);
 w.teams[former.id]=former;
 w.teams[buyer.id]=target;
 const q=D.proposal(w,target,worker,null,x.contract,x.mood17.role,'expiry');
 w.teams[former.id]=t;
 w.teams[buyer.id]=buyer;
 if(!q?.willing||wage(x)<q.minimum)return false;
 jobs.delete(match);
 return true;
}
// Invert the same professional pay scale used to quote contracts.
// Salary is in thousands per week. Skill and final terms are still drawn
// independently of the assumed job, for both an incumbent and a predecessor.
function openingGrade(t,weekly){
 const scale=modCorePlayers.scale11,reference=scale(t.rating);
 return t.rating+Math.log(weekly/reference)/Math.log(scale(t.rating+1)/reference);
}
function initialFreeAgents(w,fresh){
 const pool=[],register=modWorldBirthdays.playerRegistry(w);
 // Nobody controls the previous employer. Its books are used only for
 // an affordability check. There are no fabricated matches or bid logs.
 const previous={seed:w.seed,calendar16:true,roles20:1,year:0,day:end16(w),club:null,
  teams:{...w.teams},strength:w.strength,free:[],offers:[],fixtures:[],news:[],co:w.co,
  rights41From:0,finance30From:0};
 const D=modWorldDeals;
 D.labourSurvey11(previous);
 const jobs=new Set(),candidates=[];
 for(const job of fresh){
  const {t,p:arrival}=job;
  const b=t.board20,u=D.persona20(arrival);
  const r=random(hash([w.seed,t.id,arrival.id,'contractverleden'].join('/')));
  // A new name on this contract need not have displaced an expiring
  // contract. A renewal, sale or a newly created place has no free agent.
  const continuity=(b.patience+u.loyal+b.tradition+D.target17[arrival.mood17.role])/4;
  if(r()<continuity)continue;
  const coach={...t,manager:job.priorManager??t.manager,boss20:{id:'M'+w.seed+t.id}};
  jobs.add({...job,reach:talent29.staff(coach).reach});
  candidates.push({job,r});
 }
 // Remove any priority from the order of the supplied clubs.
 candidates.sort((a,b)=>hash(a.job.p.id+'/volgorde')-hash(b.job.p.id+'/volgorde'));
 for(const {job:{t,p:arrival,priorManager},r} of candidates){
  const expiry=r();
  // Estimate the old job from the replacement and another paid role
  // on the same payroll. Both wages carry their own negotiation history.
  // Do not add a team-mate's entire star premium to another star.
  const colleague=choose(t.roster,r);
  const base=openingGrade(t,Math.sqrt(wage(arrival)*wage(colleague)));
  const seed=hash(arrival.id+'/vorige-overeenkomst');
  const p=player(t,seed,base,0,false,seed);
  p.age=colleague.age+1;
  p.contract=1;
  p.potential=modCorePlayers.estimate12(p,null);
  // The predecessor had a separate agreement. The term negotiated by
  // the incoming player cannot determine when that agreement ended.
  const fifth=Math.min(...t.roster.slice(0,5).map(overall));
  const responsibility=Math.exp(Math.min(0,overall(p)-fifth)/6);
  const previousTerm=Math.min(p.age-17,openingDuration42(t,p,responsibility,r()));
  if(expiry*previousTerm>=1)continue;
  if(D.stop12(previous,t,p,0,false))continue;
  const prior=openingExit42(previous,t,p,arrival,priorManager,previousTerm);
  const known=prior&&openingJob42(previous,previous.teams[t.id],p,previousTerm,jobs);
  previous.teams[t.id]=t;
  if(!prior||known)continue;
  register(p,null);
  p.contract=0;p.free20=0;
  delete p.mood17;delete p.week17;
  p.prior20=prior;
  pool.push(p);
 }
 return pool;
}
function shortlist(w){
 const r=random(hash([w.seed,w.year,Math.floor(w.day/15),w.club].join('/'))),me=w.teams[w.club],q=quality(me),items=[];
 for(const t of Object.values(w.teams)){
  if(t===me||!t.roster.length)continue;
  const pool=t.roster.slice(-4).filter(p=>modWorldDeals.sellerOpen11(w,t,p,me));
  if(!pool.length)continue;
  const p=choose(pool,r);
  items.push({owner:t.id,p,sort:Math.abs(modWorldRecruitment.signal42(w,p,t)-q-1)+r()*21});
 }
 for(const p of w.free)if(!agreement14(w,p))items.push({owner:'free',p,sort:Math.abs(modWorldRecruitment.signal42(w,p,null)-q)+r()*12});
 return items.sort((a,b)=>a.sort-b.sort).slice(0,35);
}
function locate(w,owner,id){const roster=owner==='free'?w.free:w.teams[owner]?.roster;return roster&&[roster,roster.find(p=>p.id===id)]}
function logBid(w,o,state){
 if(!o.buyer&&o.personal17)modWorldPlayerDialogue.complete(w.teams[w.club],o);
 if(o.buyer)modWorldDeals.relations21.bidResult(w,o,state);
 if(w.globe20&&o.state!=='counter'&&(o.insult28||state==='Ingetrokken'&&o.ask&&!o.personal17)){
  modWorldPrices.remember28(w,w.teams[w.club],w.teams[o.buyer||o.owner],o.insult28?-.12:-.06);
 }
 const row={club:w.club,year:w.year,day:w.day,aug16:!!w.aug16,name:o.name||locate(w,o.owner,o.id)?.[1]?.name||'Speler',amount:o.price??o.bid,incoming:!!o.buyer,other:o.buyer||o.owner,reason17:o.reason17,role17:o.role17??o.deal17?.role,week17:o.week17??o.deal17?.weekly,state};
 (w.bidLog??=[]).unshift(row);w.bidLog.length=Math.min(120,w.bidLog.length);
}
// The entire guaranteed transfer price counts, including the deferred
// instalment. An unresolved sale cannot be counted as wage relief.
function permitBid11(w,t,price,sign,weekly,conditional=false,delta28=false,later=0,review=null){
 if(![price,sign??0].every(n=>Number.isSafeInteger(n)&&n>=0&&Number.isSafeInteger(n*1000))||
   !Number.isFinite(weekly)||weekly<0&&!delta28||Math.abs(weekly)>100000)return {ok:false,reason:'Ongeldig betalingsvoorstel.'};
 const total=price+(sign||0),limit=modWorldLicence.permit11(w,t,'transfer',total,52*weekly);
 if(!limit.ok||conditional)return limit;
 if(!Number.isSafeInteger(later)||later<0||later>price)return {ok:false,reason:'Ongeldige betaaltermijn.'};
 const due=modWorldFinance.dueNow42(w,t)+(t.salaryDue22||0)+(t.playerDue11||0);
 if(review)review.cashDue=due;
 const payment=total-later+due;
 return payment>modWorldFinance.bridgeRoom44(w,t,weekly,payment)+.0001?{ok:false,reason:'De directe betaling en opeisbare verplichtingen zijn niet gedekt.'}:limit;
}
// A bid is not a reservation. Only a fully funded offer acceptable to
// both the seller and the player is a competing alternative. Never post a
// salary or debit the club until the regular settlement rechecks the deal.
function standing14(w,t,o,p){
 if(!t||!p||o.state!=='open'||o.id!==p.id||p.loan||w.day>o.expires||
    !canBuy14(w,o.owner)||agreement14(w,p)||banned(t,w.year)||availablePlaces(w,t)<=0||
    modWorldDeals.linked21(w,t.id,o.owner)||t.id===o.owner)return;
 const seller=w.teams[o.owner],amount=o.bid,weekly=o.week17;
 if(!(weekly>0)||!(amount>=0)||o.owner!=='free'&&!seller)return;
 if(!(seller?.roster||w.free).includes(p))return;
 if(seller){
  if(modWorldPrices.closed17(w,seller,p,t)||o.flags?.split&&amount>=modWorldPrices.clause28(p))return;
  const x=modWorldPrices.acceptance28(w,seller,p,t,o);
  if(x.replace||amount<x.min||modWorldPrices.refusesStep42(w,seller,p,t,amount,x))return;
 }
 const current=modWorldDeals.negotiate20(w,t,p,modWorldDeals.proposal(w,t,p,seller,o.years||3,o.role17,'standalone'),{...o.flags,sign28:o.signing});
 if(!current?.willing||weekly<current.minimum)return;
 const fee=o.signing||0,now=(o.flags?.split?Math.ceil(amount/2):amount)+fee;
 if(!permitBid11(w,t,amount,fee,weekly,false,false,amount+fee-now).ok||
    !modWorldDeals.withinOwner21(t,amount,weekly,w)||
    !sustainableSigning(w,t,{...p,week17:weekly},now+modWorldDeals.due20(w,t),0,deferred14(w,o.owner)?164:w.day,undefined,{...current,weekly,instalment:amount+fee-now}))return;
 const best={seller,p,fee:amount,deal:{...current,weekly}};
 return {buyer:t,best,score:modWorldRecruitment.preference9(t,best)}
}
function entries14(w){
 const owner=w.teams[w.owner21?.active],rows=[];
 if(!w.unemployed20&&w.offers?.length)rows.push([w.teams[w.club],w.offers]);
 if(w.otherBids14?.offers?.length)rows.push([w.teams[w.otherBids14.club],w.otherBids14.offers]);
 if(owner?.offers22?.length&&(owner.id!==w.club||w.unemployed20))rows.push([owner,owner.offers22]);
 return rows;
}
// Resolve a genuine tie using the same stable player preference on each
// desk. The order of processing, and who controls a club, are immaterial.
function tie42(w,p,candidate,incumbent){
 const rank=t=>hash([w.seed,w.year,p.id,t.id].join('/'));
 return rank(candidate)<rank(incumbent);
}
function strongest14(w,p,exclude){
 let best;
 for(const [t,offers] of entries14(w)){
  if(!t||t===exclude)continue;
  const o=offers.find(x=>x.id===p.id);if(!o)continue;
  const terms=standing14(w,t,o,p);
  if(terms?.best.seller&&o.due<=w.day){
   const seller=terms.best.seller;
   const price=modWorldPrices.acceptance28(w,seller,p,t,o);
   if(o.bid<feeRace42(w,seller,p,t,price,o.bid,o.flags?.split).min)continue;
  }
  if(terms&&(!best||terms.score>best.score||
     terms.score===best.score&&tie42(w,p,t,best.buyer)))best=terms
 }
 return best;
}
function lost14(w,p,to){
 for(const [t,offers] of entries14(w)){
  if(!t||t===to)continue;
  const i=offers.findIndex(o=>o.id===p.id&&o.state!=='done');
  if(i<0)continue;
  const [o]=offers.splice(i,1);
  o.state='done';o.reason17=p.name+' kiest voor '+to.name+'.';
  if(t===w.teams[w.club]&&!w.unemployed20)logBid(w,o,'Ander aanbod');
  else if(w.otherBids14?.club===t.id)logBid({...w,club:t.id,bidLog:w.otherBids14.bidLog},o,'Ander aanbod');
  else modWorldDeals.ownerDesk22(w,t,desk=>logBid(desk,o,'Ander aanbod'));
  note(w,t.name+' · Bod vervallen. '+o.reason17);
 }
}
// The first concrete comparison sets the decision day for every desk.
// Scouting interest alone is not an offer. A free agent can keep talking
// after the summer transfer window has closed.
function decision42(w,owner,id){
 let due;
 // A paid offer for the same registration can also arrive from abroad.
 // Offers awaiting a seller's consent cannot start the player's clock.
 if(id&&owner!=='free'&&w.teams[owner]&&w.crossBids42?.some(x=>x.id===id&&x.from===owner)){
  const p=w.teams[owner].roster.find(a=>a.id===id);
  if(p)due=crossChoice44(w,p)?.row.due;
 }
 if(id)for(const x of w.tenders28||[]){
  if(x.id!==id||x.owner!==owner||x.year!==w.year||x.until<w.day)continue;
  due=Math.min(due??x.due,x.due);
 }
 // A funded bid on the manager's or owner's desk can be the first
 // proposal. A request to hear back today is not the final decision.
 if(id)for(const [,list] of entries14(w)){
  const o=list.find(x=>x.owner===owner&&x.id===id&&x.state==='open');
  const date=owner==='free'?o?.freeUntil42:o?.transferUntil42;
  if(Number.isInteger(date)&&o.expires>=w.day)due=Math.min(due??date,date);
 }
 return due;
}
function bidDates14(w,owner,today14=false,id){
 const end=owner!=='free'&&w.day<=26?26:end16(w);
 const deadline=Math.min(end,decision42(w,owner,id)??end);
 return {due:Math.min(deadline,w.day+(today14?0:2)),expires:Math.min(deadline,w.day+7)};
}
// Keep the exact amounts accepted by the player and offered to the
// selling club, even if an input was left blank to accept a suggestion.
function agreedFlags42(flags,terms){
 return {...flags,...(terms.buyout?{releasePrice28:terms.buyout}:{}),
  ...(terms.release?{dropPrice42:terms.dropPrice42}:{}),...(flags.extra?{extra:terms.extra}:{})};
}
function offer(w,owner,id,bid,years=3,sellOn=0,role,weekly,flags={},simultaneous){
 if(![0,10,20].includes(sellOn)||owner==='free'&&sellOn||!Number.isSafeInteger(bid)||!Number.isSafeInteger(bid*1000)||bid<0)return false;
 if(owner==='free'&&bid!==0||deferred14(w,owner)&&(flags.split||flags.dependent))return false;
 const src=locate(w,owner,id),me=w.teams[w.club],p=src?.[1];
 if(!p||w.custom||agreement14(w,p))return false;
 const q=modWorldDeals.negotiate20(w,me,p,modWorldDeals.proposal(w,me,p,w.teams[owner],years,role),flags,bid);
 if(!q||!q.willing)return false;
 if(owner!=='free'&&bid>=modWorldPrices.clause28(p)&&flags.split)return false;
 weekly??=q.weekly;
 if(!Number.isFinite(weekly)||weekly<.001||weekly>100000||weekly*1000>Number.MAX_SAFE_INTEGER)return false;
 if(modWorldDeals.linked21(w,owner,w.club)||banned(me,w.year)||w.finished||!canBuy14(w,owner)||owner===w.club||!p||!modWorldDeals.withinOwner21(me,Math.round(bid),modWorldDeals.euros17(weekly),w)||p.loan||availablePlaces(w,me)<=0||!contractQuote(p,years)||!Number.isFinite(bid)||bid<0||w.offers.some(o=>o.id===id)||owner!=='free'&&!modWorldDeals.sellerOpen11(w,w.teams[owner],p,me))return false;
 if(!permitBid11(w,me,Math.round(bid),q.fee,modWorldDeals.euros17(weekly),flags.dependent,false,flags.split?Math.floor(bid/2):0).ok)return false;
 const conversation=modWorldPlayerDialogue.find(w,me,p,owner);
 if(conversation){
  if(weekly<q.minimum||!modWorldPlayerDialogue.ready(w,me,p,owner,modWorldPlayerDialogue.snapshot(q,weekly)))return false;
  modWorldPlayerDialogue.complete(me,p);
 }
 if(owner==='free'&&weekly>=q.minimum)p.lead29=[w.year,w.day];
 flags=agreedFlags42(flags,q.options20);
 const o={owner,id,name:p.name,years,sellOn,flags,prior20:w.moves,signing:q.fee,role17:q.role,week17:modWorldDeals.euros17(weekly),bid:Math.round(bid),...bidDates14(w,owner,flags.today14,id),state:'open'};
 w.offers.push(o);note(w,'Bod uitgebracht op '+p.name);
 registerDecision42(w,me,p,o,simultaneous);
 return true;
}
function revisedBid(w,id,amount){
 if(banned(w.teams[w.club],w.year))return false;
 const o=w.offers.find(x=>x.id===id);
 if(!o||o.personal17||o.state!=='counter'||o.revised||w.day>o.expires||!canBuy14(w,o.owner)||!Number.isInteger(amount)||amount<=o.bid||amount>=o.ask)return false;
 const p=locate(w,o.owner,id)?.[1],seller=w.teams[o.owner],buyer=w.teams[w.club];
 // A counter does not survive a binding sale, expiry, a loan or a new
 // mandate. Recheck availability before mutating the open offer.
 if(!seller||!p||!modWorldDeals.canRelease11(w,seller,p)||availablePlaces(w,buyer)<=0||
    modWorldDeals.linked21(w,buyer.id,o.owner)||!modWorldDeals.withinOwner21(buyer,amount,o.week17,w)||
    o.flags?.split&&amount>=modWorldPrices.clause28(p))return false;
 if(!permitBid11(w,w.teams[w.club],amount,o.signing,o.week17,o.flags?.dependent,false,o.flags?.split?Math.floor(amount/2):0).ok)return false;
 o.revised=true;o.bid=amount;o.state='open';o.due=Math.min(o.expires,w.day+1);return true;
}
function improve29(w,id,weekly,package34=null){
 const o=w.offers.find(x=>x.id===id),buyer=w.teams[w.club];
 if(!o||!o.personal17||o.state!=='counter'||o.payReply29||w.day>o.expires||banned(buyer,w.year)||
    !Number.isSafeInteger(weekly)||weekly<1||weekly>100000000||!canBuy14(w,o.owner))return false;
 const pay=weekly/1000,p=locate(w,o.owner,id)?.[1];
 if(!p||p.loan||agreement14(w,p)||!modWorldDeals.withinOwner21(buyer,o.ask,pay,w)||
    availablePlaces(w,buyer)<=0||modWorldDeals.linked21(w,buyer.id,o.owner)||
    o.owner!=='free'&&(!modWorldDeals.canRelease11(w,w.teams[o.owner],p)||o.flags?.split&&o.ask>=modWorldPrices.clause28(p)))return false;
 if(package34){
  const {years,role}=package34,f=o.flags||{};
  const flags={...package34.flags,split:f.split,dependent:f.dependent,extra:f.extra,today14:f.today14};
  const q=modWorldDeals.negotiate20(w,buyer,p,modWorldDeals.proposal(w,buyer,p,w.teams[o.owner],years,role),flags,o.ask);
  if(!q?.willing||pay<q.minimum||!permitBid11(w,buyer,o.ask,q.fee,pay,flags.dependent,false,flags.split?Math.floor(o.ask/2):0).ok||
    !modWorldPlayerDialogue.ready(w,buyer,p,o.owner,modWorldPlayerDialogue.snapshot(q,pay)))return false;
  o.years=years;o.role17=role;o.signing=q.fee;o.flags=agreedFlags42(flags,q.options20);
  modWorldPlayerDialogue.complete(buyer,p);
 }else if(weekly<=o.week17*1000||modWorldPlayerDialogue.find(w,buyer,p,o.owner)||
   !permitBid11(w,buyer,o.ask,o.signing,pay,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0).ok)return false;
 o.week17=pay;o.bid=o.ask;o.payReply29=true;o.accepted28=true;o.due=w.day;o.state='open';
 settleOffers(w);
 return true;
}
function acceptCounter(w,id){
 if(banned(w.teams[w.club],w.year))return false;
 const o=w.offers.find(x=>x.id===id),buyer=w.teams[w.club];
 if(!o||o.state!=='counter'||w.day>o.expires||!canBuy14(w,o.owner)||availablePlaces(w,buyer)<=0)return false;
 const src=locate(w,o.owner,id);
 if(!src?.[1]||(o.owner!=='free'&&(!modWorldDeals.sellerOpen11(w,w.teams[o.owner],src[1],buyer)||o.flags?.split&&o.ask>=modWorldPrices.clause28(src[1]))))return false;
 if(agreement14(w,src[1])||src[1].loan||modWorldDeals.linked21(w,buyer.id,o.owner)||
    !modWorldDeals.withinOwner21(buyer,o.ask,o.personal17??o.week17,w)||
    o.personal17&&modWorldPlayerDialogue.find(w,buyer,src[1],o.owner))return false;
 if(!permitBid11(w,buyer,o.ask,o.signing,o.personal17??o.week17,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0).ok)return false;
 if(o.personal17)o.week17=o.personal17;o.accepted28=true;
 o.bid=o.ask;o.due=w.day;o.state='open';settleOffers(w);
 if(o.state==='counter'&&o.personal17)return true;
 return !!o.future14||!!o.wait20&&o.state==='open'||buyer.roster.some(p=>p.id===id);
}
// Every competing proposal starts as a winning bid on a buying desk.
// Store IDs, not cloned players or teams. Validate again before any signing.
function tender28(w,x,verifyRefusal=false){
 const t=w.teams[x.buyer],s=w.teams[x.owner],p=(s?.roster||w.free).find(p=>p.id===x.id);
 if(!t&&x.owner==='free')return modWorldAbroad.freeOffer42(w,modWorldAbroad.employer42(w,x.buyer),p,x);
 if(!t||!p||p.loan||x.year!==w.year||w.finished||!x.deal||w.day>x.until||
   t.insolvent22||t===s||banned(t,w.year)||availablePlaces(w,t)<=0||
   agreement14(w,p)||modWorldDeals.linked21(w,t.id,x.owner)||modWorldDeals.controls42(w,t))return;
 const d=x.deal,f=d.options20||{};
 const now=f.split?Math.ceil(x.fee/2):x.fee;
 if(!Number.isSafeInteger(x.fee)||x.fee<0||!Number.isSafeInteger(d.fee)||d.fee<0||!(d.weekly>0)||
    !permitBid11(w,t,x.fee,d.fee,d.weekly,false,false,x.fee-now).ok||!modWorldDeals.withinOwner21(t,x.fee,d.weekly,w)||
    !sustainableSigning(w,t,{...p,week17:d.weekly},now+d.fee+modWorldDeals.due20(w,t),0,deferred14(w,x.owner)?164:w.day,undefined,{...d,instalment:x.fee-now}))return;
 if(s){
  const release=modWorldPrices.clause28(p);
  if(x.fee<0||modWorldDeals.controls42(w,s)&&x.fee<release||
     !modWorldDeals.sellerOpen11(w,s,p,t)||f.split&&(deferred14(w,s.id)||x.fee>=release))return;
  const price=modWorldPrices.acceptance28(w,s,p,t,{sellOn:x.sellOn,flags:f});
  if(x.fee<price.min||!verifyRefusal&&(price.replace||modWorldPrices.refusesStep42(w,s,p,t,x.fee,price)))return;
 }else if(x.owner!=='free'||x.fee)return;
 const current=modWorldDeals.negotiate20(w,t,p,modWorldDeals.proposal(w,t,p,s,d.years,d.role,'standalone'),{...f,sign28:d.fee});
 if(!current?.willing||d.weekly<current.minimum)return;
 const best={seller:s,p,fee:x.fee,deal:{...current,weekly:d.weekly}};
 return {buyer:t,best,score:modWorldRecruitment.preference9(t,best),row:x};
}
// A rejected shortlist entry has no consequences. Only call this for
// a bid actually selected and refused by the selling club. Recheck all
// other conditions, including any live competing offer, without a sale.
function declinedBid42(w,x,joint=false){
 const s=w.teams[x.owner],t=w.teams[x.buyer],p=s?.roster.find(a=>a.id===x.id);
 if(!modWorldPrices.promised42(w,s,p,t)||modWorldDeals.controls42(w,s)||x.fee>=modWorldPrices.clause28(p)||
    !canBuy14(w,s.id)||!tender28(w,x,true)||strongest14(w,p,t)||live28(w,p,t))return;
 if(!joint&&!modWorldPrices.refusesStep42(w,s,p,t,x.fee,modWorldPrices.terms28(w,s,p,0,t)))return;
 modWorldDeals.declinedStep42(w,s,p,t,x.fee);
}
// Value each real alternative independently. This avoids a circular
// bidding war in which both offers raise the other's qualifying wage.
function alternatives42(w,p,exclude){
 const quotes=new Map();
 for(const x of w.tenders28||[]){
  if(x.id!==p.id||x.buyer===exclude.id)continue;
  const bid=tender28(w,x);
  if(bid)quotes.set(x.buyer,bid.best.deal.weekly);
 }
 for(const [club,list] of entries14(w)){
  if(!club||club===exclude)continue;
  const o=list.find(x=>x.id===p.id);
  if(o&&standing14(w,club,o,p))quotes.set(club.id,o.week17);
 }
 return [...quotes.values()];
}
// A seller can reopen its price in response to a better, executable
// proposal. Check the original deals independently. Do not feed counters
// back into a reservation price, or credit a withdrawn/unfunded bid.
// The desks receive a counter, never the terms of a competing proposal.
function feeRace42(w,s,p,t,current,fee,split=false){
 const P=modWorldPrices,D=modWorldDeals;
 if(!s||fee>=P.clause28(p)||D.controls42(w,s))return current;
 const distress=s.cash<=0&&modWorldDeals.recoverySale11(w,s);
 const deferred=distress?s.board20.finance:0;
 const proceeds=(amount,delay)=>delay?amount-Math.floor(amount/2)*deferred:amount;
 const own=proceeds(fee,split);
 let other=0;
 for(const x of w.tenders28||[]){
  if(x.id!==p.id||x.owner!==s.id||x.buyer===t.id||x.fee<=own)continue;
  const price=proceeds(x.fee,x.deal?.options20?.split);
  if(price>other&&tender28(w,x))other=price;
 }
 for(const [club,list] of entries14(w)){
  if(!club||club===t||club.id===t.id)continue;
  const o=list.find(x=>x.id===p.id&&x.owner===s.id&&x.state==='open');
  if(!o||o.bid<=own)continue;
  const price=proceeds(o.bid,o.flags?.split);
  if(price>other&&standing14(w,club,o,p))other=price;
 }
 if(other<=own)return current;
 const b=s.board20,clause=P.clause28(p);
 // A club in need of cash values a rival's immediate proceeds. A
 // commitment to help this player move makes a cash gap easier to accept.
 const leverage=b.negotiation+b.finance+Number(distress);
 const willingness=b.patience+Number(P.promised42(w,s,p,t))+Number(p.mood17?.request==='Transfer');
 const insist=leverage/(leverage+willingness+1);
 const minimum=Math.round(other*insist+current.min*(1-insist));
 if(own>=minimum||minimum>other)return current;
 const factor=split?1-deferred/2:1;
 const min=Math.min(clause,Math.max(current.min,Math.ceil(minimum/factor)));
 const ask=Math.min(clause,Math.max(min,current.ask,Math.round(other*(1+current.margin)/factor)));
 return {...current,min,ask,competition:true};
}
function liveCandidate44(w,p,x){
 const r=tender28(w,x);
 if(r?.best.seller&&x.due<=w.day){
  const f=x.deal.options20;
  const price=modWorldPrices.acceptance28(w,r.best.seller,p,r.buyer,{sellOn:x.sellOn,flags:f});
  if(x.fee<feeRace42(w,r.best.seller,p,r.buyer,price,x.fee,f?.split).min)return;
 }
 return r;
}
function live28(w,p,exclude){
 let best;
 for(const x of w.tenders28||[]){
  if(x.id!==p.id||x.buyer===exclude?.id)continue;
  const r=modWorldMarket.liveCandidate44(w,p,x);
  if(r&&(!best||r.score>best.score||r.score===best.score&&tie42(w,p,r.buyer,best.buyer)))best=r;
 }
 return best;
}
// Compare binding purchases of a domestic registration on the same
// player preference scale. An invitation, lease or stale authorization
// is never an alternative. Keep the winning terms inside this decision.
function crossChoice44(w,p,local,exclude){
 if(!w.crossBids42?.length)return local;
 let best=local;
 for(const row of w.crossBids42){
  if(row.id!==p.id||row.loan||!row.authorized||row.year!==w.year||row.due<w.day||
     row.to===exclude?.id||!w.teams[row.from]?.roster.includes(p))continue;
  const buyer=modWorldAbroad.employer42(w,row.to),seller=w.teams[row.from];
  if(!buyer||buyer.insolvent22||seller.insolvent22)continue;
  const q=modWorldAbroad.check42(w,buyer,seller,p,row,false);
  if(q.deal&&(!best||q.score>best.score||q.score===best.score&&tie42(w,p,buyer,best.buyer)))
   best={buyer,row,score:q.score,cross44:true};
 }
 return best;
}
// The first viable free-agent proposal sets the player's clock. Pricing
// and player preferences are unchanged. Today's callback may report
// that the player is still considering the offer, on any buying desk.
function decisionPlan42(w,t,p,owner,fee,simultaneous=[],deal){
 const pending=decision42(w,owner,p.id);
 if(pending!=null)return {due:pending,watchers:[]};
 const base=modWorldDeals.world42(w),contacts=new Set(modWorldDeals.liveInterest42(w,t,p)),watchers=[];
 let collective=false;
 for(const id of simultaneous)if(id!==t.id){contacts.add(id);collective=true}
 const active=club=>club&&club.id!==t.id&&!banned(club,w.year)&&club.licence?.action!=='bankrupt';
 // A manager and a majority owner may have distinct watchlists.
 function watch(club,desk){
  if(!active(club)||club.id===owner||!desk?.watchlist?.some(x=>x.id===p.id))return;
  contacts.add(club.id);watchers.push(club);
 }
 const me=base.unemployed20?null:base.teams[base.club],office=base.teams[base.owner21?.active];
 watch(me,base);
 if(office!==me)watch(office,office?.desk42);
 const u=modWorldDeals.persona20(p);
 contacts.delete(owner);
 const free=owner==='free';
 const until=!free&&w.day<=26?26:end16(w);
 const release=!free&&fee>=modWorldPrices.clause28(p);
 const interest=free?modWorldDeals.freeReview42(w,t,p,deal,contacts.size,collective,u):modWorldDeals.comparison42(u)*contacts.size;
 const wait=release||u.patience*interest<.55?0:Math.max(1,Math.ceil(u.patience*2));
 return {due:Math.min(until,w.day+wait),watchers};
}
function notifyDecision42(w,p,{due,watchers}){
 if(due<=w.day)return;
 const base=modWorldDeals.world42(w);
 for(const club of watchers){
  const separate=club.id===base.owner21?.active&&(base.unemployed20||club.id!==base.club);
  const bids=separate?club.offers22:base.offers;
  if(bids?.some(o=>o.id===p.id&&o.state!=='done'))continue;
  const target=separate?'Eigendom › Spelers':'Transfers';
  note(w,club.name+' · '+p.name+' van je volglijst heeft een voorstel. Je kunt nu zelf een bod doen via '+target+'. De speler beslist '+(due===w.day+1?'morgen':'over '+(due-w.day)+' dagen')+'.');
  w.alert16=true;
 }
}
function registerDecision42(w,t,p,o,simultaneous){
 const key=o.owner==='free'?'freeUntil42':'transferUntil42';
 if(o[key]!=null)return;
 const valid=standing14(w,t,o,p);
 if(!valid)return;
 const plan=decisionPlan42(w,t,p,o.owner,o.bid,simultaneous,valid.best.deal);
 o[key]=Math.min(o.expires,plan.due);
 o.due=Math.min(o.due,o[key]);
 o.expires=o[key];
 notifyDecision42(w,p,{...plan,due:o[key]});
}
function hold28(w,t,b,queueToday=false,simultaneous){
 const s=b.seller,p=b.p;
 if(!s&&b.deal.weekly>=b.deal.minimum)p.lead29=[w.year,w.day];
 const owner=s?.id||'free',until=s&&w.day<=26?26:end16(w);
 const pending=decision42(w,owner,p.id);
 const other=strongest14(w,p,t);
 const desks=entries14(w);
 const earlier=other&&desks.find(([a])=>a===other.buyer)?.[1].find(o=>o.id===p.id&&o.state==='open');
 const plan=decisionPlan42(w,t,p,owner,b.fee,simultaneous,b.deal);
 let due=plan.due;
 // A synchronous offer by one of several employers must remain open
 // until the end of today's comparison, even if nobody wants to wait.
 if(!queueToday&&!other&&pending==null&&due===w.day)return false;
 // Older careers may have an open bid without a separate decision day.
 if(earlier&&earlier.freeUntil42==null&&earlier.transferUntil42==null)due=Math.min(due,earlier.due);
 for(const [,list] of desks)for(const o of list){
  if(o.id!==p.id||o.owner!==owner||o.state==='done')continue;
  if(o.state==='open')o.due=Math.min(o.due,due);
  o.expires=Math.min(o.expires,o.state==='counter'?Math.max(w.day,due-1):due);
 }
 const rows=w.tenders28??=[];
 for(const x of rows)if(x.id===p.id&&x.owner===owner)x.due=Math.min(x.due,due);
 if(!rows.some(x=>x.id===p.id&&x.buyer===t.id))
  rows.push({year:w.year,owner:s?.id||'free',buyer:t.id,id:p.id,fee:b.fee,deal:b.deal,sellOn:b.sellOn||0,due,until});
 if(plan?.watchers.length&&due>w.day&&live28(w,p))notifyDecision42(w,p,{...plan,due});
 return true;
}
function insult42(seller,offer,min){
 return (min-offer)*seller.board20.negotiation>Math.max(1,offer)*(seller.board20.patience+.2);
}
// Only the player compares packages. A club may receive a personal
// counter, never the competing wage, transfer price, bonuses or clauses.
function comparisonQuote42(w,t,p,terms,weekly,other,agent){
 if(!other)return;
 const D=modWorldDeals;
 const score=modWorldRecruitment.preference9(t,{p,deal:{...terms,weekly}});
 if(score>other.score||score===other.score&&!tie42(w,p,other.buyer,t))return;
 agent??=D.agent28(w,t,p);
 if(score===other.score||agent.firm<=agent.patience)return {lost:true};
 const value=D.package42(t,p,terms);
 const reference=Math.max(.001,terms.comparisonReference42??terms.reference42??D.base17(p));
 const parity=reference*Math.exp(other.score/(4+4*D.persona20(p).money))-value.extras;
 // Let the player test the two whole-euro offers around parity. Matching
 // another package can leave him preferring the other employer. Quote
 // only his own minimum to the club, never the competing terms.
 const pay=Math.max(terms.weekly,Math.floor(parity*1000)/1000,D.euros17(weekly+.001));
 const level=modWorldRecruitment.preference9(t,{p,deal:{...terms,weekly:pay}});
 const enough=level>other.score||level===other.score&&!tie42(w,p,other.buyer,t);
 return {lost:true,counter:enough?pay:D.euros17(pay+.001)};
}
// The price or the player's demands may have changed since the seller
// first agreed to wait. Give a computer desk the same chance to accept a
// new quote before comparing live offers. A lookup never submits a bid.
function reviewCounters42(w){
 if(!w.tenders28?.length)return;
 const D=modWorldDeals,P=modWorldPrices,R=modWorldRecruitment;
 w=D.world42(w);
 const answers=[];
 for(const x of w.tenders28){
  if(x.reviewed42||x.due!==w.day||x.year!==w.year||w.day>x.until||w.finished)continue;
  const t=w.teams[x.buyer]||(x.owner==='free'&&modWorldAbroad.employer42(w,x.buyer)),s=w.teams[x.owner];
  if(!t||D.controls42(w,t)||D.controls42(w,s))continue;
  x.reviewed42=true;
  const p=(s?.roster||w.free).find(p=>p.id===x.id);
  if(!p||p.loan||agreement14(w,p)||banned(t,w.year)||t.insolvent22||!t.outside42&&availablePlaces(w,t)<=0)continue;
  const d=x.deal,f=d.options20||{};
  let fee=x.fee,weekly=d.weekly;
  if(s){
   if(!D.sellerOpen11(w,s,p,t))continue;
   const terms=P.acceptance28(w,s,p,t,{sellOn:x.sellOn,flags:f});
   const reply=modWorldMarket.feeRace42(w,s,p,t,terms,fee,f.split);
   if(reply.replace)continue;
   if(fee<reply.min){
    if((!reply.competition&&insult42(s,fee,reply.min))||reply.ask>P.buyerLimit28(w,t,p)||f.split&&reply.ask>=P.clause28(p))continue;
    fee=reply.ask;
   }
  }
  const q=D.negotiate20(w,t,p,D.proposal(w,t,p,s,d.years,d.role,'standalone'),{...f,sign28:d.fee});
  if(!q?.willing)continue;
  const personal=D.response42(w,t,p,q,weekly);
  if(!personal.agreed){
   if(!personal.counter||personal.counter>D.opening42(w,t,R.report9(w,t,p),personal.counter).ceiling)continue;
   weekly=personal.counter;
  }
  // Request one reply to the player's own quote on the decision day.
  // All other proposals in this pass still contain the original terms.
  const ai=live28(w,p,t),manager=strongest14(w,p,t);
  const rival=crossChoice44(w,p,!manager||ai&&ai.score>=manager.score?ai:manager,t);
  const quote=comparisonQuote42(w,t,p,q,weekly,rival);
  if(quote?.counter&&personal.agreed){
   const cap=D.opening42(w,t,R.report9(w,t,p),q.weekly).ceiling;
   if(quote.counter<=cap)weekly=quote.counter;
  }
  if(fee===x.fee&&weekly===d.weekly)continue;
  const revised={...x,fee,deal:{...d,weekly}};
  if(tender28(w,revised))answers.push([x,revised]);
 }
 for(const [x,answer] of answers)Object.assign(x,answer);
}
function resolve28(w,closing=false){
 reviewCounters42(w);
 if(!w.tenders28?.length)return;
 const ids=new Set(w.tenders28.filter(x=>x.due<=w.day).map(x=>x.id));
 for(const id of ids){
  const first=w.tenders28.find(x=>x.id===id&&x.due<=w.day);
  if(!first)continue;
  // An older save can have a binding bid due after the competing
  // decision. Run its regular checks before awarding the contract.
  for(const [t,list] of entries14(w)){
   const o=list.find(x=>x.id===id&&x.owner===first.owner&&x.state==='open');
   if(!o||o.due<=w.day||o.expires<w.day||o.wait20&&o.wait20!=='Bekijkt alternatieven')continue;
   o.due=o.expires=w.day;
   if(t.id===w.club&&!w.unemployed20)settleOffers(w);
   else modWorldDeals.ownerDesk22(w,t,settleOffers);
   if(o.state==='counter'&&o.reply29===w.day)w.alert16=true;
  }
  // Only an actual response made today may await a decision until the day ends.
  // Expiry is tied to the first proposal, never reset by a second buyer.
  if(!closing&&first.due===w.day&&entries14(w).some(([a,list])=>
    list.some(o=>o.id===id&&o.state==='counter'&&o.reply29===w.day&&o.expires>=w.day)))continue;
  const src=locate(w,first.owner,id),p=src?.[1],win=p&&modWorldMarket.live28(w,p);
  if(!win&&p?.terms20?.step42===true)
   for(const x of w.tenders28)if(x.id===id&&x.due<=w.day)declinedBid42(w,x);
  w.tenders28=w.tenders28.filter(x=>x.id!==id);
  // Overseas settlement handles its own accounting and registration.
  // Never complete a lower-ranked domestic deal just because this desk
  // closes first. Do not book fees or wages on the losing desk.
  if(!win||crossChoice44(w,p,win)?.cross44)continue;
  const {buyer:t,best:{seller:s,deal,fee},row}=win;
  if(t.outside42){modWorldAbroad.signFree42(w,t,p,deal);continue}
  if(s&&deferred14(w,s.id)){schedule14(w,t,s,p,fee,deal,row.sellOn);continue}
  cashDay44(w,t,(deal.options20?.split?Math.ceil(fee/2):fee)+deal.fee,s);
  modWorldLoans.handoff12(w,s,t,p);splitPastWages(w,s,wage(p),t,deal.weekly);
  modWorldDeals.spread20(w,t,s,p,fee,deal.options20);
  t.cash-=fee+deal.fee;flow(t,'fees',deal.fee);if(s)s.cash+=fee;
  src[0].splice(src[0].indexOf(p),1);modWorldDeals.sign17(p,t,w,deal);t.roster.push(p);
  recordDeal(w,p,row.owner,t.id,fee,s?'Transfer':'Transfervrij');
  if(row.sellOn)p.sellOn={club:s.id,holder:t.id,price:fee,percent:row.sellOn};
  modWorldRecruitment.invalidate14(t);if(s)modWorldRecruitment.invalidate14(s);
  w.moves++;lost14(w,p,t);
 }
}
function survey21(w,p){
 let latest=null,gain=0,full=false;
 for(const x of w.reports15||[]){
  if(x.club!==w.club||!x.rows.some(row=>row.id===p.id))continue;
  const age=Math.max(0,w.year-x.year);
  latest??=x;
  if(x.focused21&&!age)full=true;
  gain=Math.max(gain,(x.focused21?52:39)-age*18);
 }
 const extra=talent29.tracking(w,p).gain,prior=talent29.prior(w,w.teams[w.club],p);
 return {latest,gain:Math.max(gain,prior)+extra,full:full||prior>=52}
}
function scouting20(w,p){
 const own=w.teams[w.club],level=modWorldFacilities.edge(own,'scouting')||0;
 if(own.roster.includes(p))return 100;
 return Math.min(97,(own.absent9?.includes('scouting')?18:33)+level*5+Math.round(modWorldDeals.staff20(own).market*.12)+survey21(w,p).gain)
}
function guess20(w,p,k,confidence=scouting20(w,p)){
 if(k==='potential'){
  const observation=modWorldDeals.potential12(w,w.teams[w.club],p);
  return [observation.low,observation.high,observation.estimate]
 }
 if(k==='rating'&&confidence<100){
  const values=Object.keys(modCorePlayers.attributes).map(key=>guess20(w,p,key,confidence));
  return [0,1,2].map(i=>Math.round(values.reduce((s,v)=>s+v[i],0)/4))
 }
 const value=k==='rating'?modCorePlayers.overall(p):p[k];
 if(confidence===100)return [value,value,value];
 const width=Math.max(1,Math.round((100-confidence)*.085));
 const bias=(modCoreRandom.hash(w.seed+p.id+k+w.club+(w.observer14||w.teams?.[w.club]?.boss20?.id||''))%1001)/500-1;
 const mid=Math.round(modCoreRandom.clamp(value+width*bias*1.25,1,99));
 return [Math.max(1,mid-width),Math.min(99,mid+width),mid]
}
function profile42(w,p,confidence=scouting20(w,p)){
 const values={};
 for(const k of Object.keys(modCorePlayers.attributes))values[k]=guess20(w,p,k,confidence)[2];
 return modCorePlayers.shape24(values)
}
function settleOffers(w){
 reviewCounters42(w);
 const me=w.teams[w.club];
 for(const o of [...w.offers]){
  if(o.state==='done')continue;
  if(!locate(w,o.owner,o.id)?.[1]||locate(w,o.owner,o.id)[1].loan){
   o.reason17='De speler is niet meer beschikbaar bij de oorspronkelijke aanbieder.';o.state='done';continue
  }
  if(banned(me,w.year)){o.reason17='Transferverbod · er kunnen geen nieuwe spelers worden ingeschreven.';o.state='done';continue}
  if(o.state==='done'||o.due>w.day)continue;
  const src=locate(w,o.owner,o.id),p=src?.[1];
  if(!canBuy14(w,o.owner)||o.owner!=='free'&&o.expires<=26&&w.day>26){o.state='done';o.reason17='De inschrijfperiode is verstreken.';continue}
  delete o.rival;
  if(!p||p.loan||w.day>o.expires||availablePlaces(w,me)<=0){o.state='done';continue}
  if(o.owner!=='free'&&!agreement14(w,p)&&modWorldPrices.closed17(w,w.teams[o.owner],p,me)&&
     w.day<o.expires&&o.bid>=modWorldPrices.terms28(w,w.teams[o.owner],p,o.sellOn,me).floor){
   if(o.wait20!=='Wacht op vervanger')note(w,p.name+' · de verkoper wil eerst vervanging regelen. Je bod is nog niet bindend.');
   o.state='open';o.wait20='Wacht op vervanger';o.due=w.day+1;continue
  }
  if(o.owner!=='free'&&!modWorldDeals.sellerOpen11(w,w.teams[o.owner],p,me)){
   o.state='done';o.reason17='De verkoper kan deze speler niet meer missen.';continue
  }
  // A fast reply and the choice of a club are separate. A rival that
  // signs up later cannot move a promised decision in either direction.
  if(o.state==='open'){
   // An initial underbid or conditional offer may only become a viable
   // option later. Legacy agreements keep their advertised review date.
   if(o.accepted28||o.revised||o.flags?.dependent)registerDecision42(w,me,p,o);
   const due=decision42(w,o.owner,p.id);
   if(due>w.day&&(o.freeUntil42??o.transferUntil42)!=null){
    o.wait20='Bekijkt alternatieven';o.due=Math.min(o.expires,due);
    note(w,p.name+' bekijkt je bod en beslist '+(o.due===w.day+1?'morgen':'over '+(o.due-w.day)+' dagen')+'.');
    continue;
   }
  }
  const competitor=crossChoice44(w,p,live28(w,p,me),me);
  if(competitor){
   o.rival={id:competitor.buyer.id};
   // Before decision day the last reply must precede the morning review.
   // A fresh counter on that day remains answerable until the day closes.
   o.expires=Math.min(o.expires,Math.max(w.day,competitor.row.due-1));
  }
  if(o.state==='counter')continue;
  // Two independently managed desks can pursue the same player.
  if(w.owner21?.active){
   const other=strongest14(w,p,me);
   if(other){
    const mine=standing14(w,me,o,p);
    if(!mine||other.score>mine.score||other.score===mine.score&&tie42(w,p,other.buyer,me)){
     o.reason17=p.name+' verkiest het bod van '+other.buyer.name+'.';o.state='done';note(w,o.reason17);continue
    }
   }
  }
  const personal=modWorldDeals.negotiate20(w,me,p,modWorldDeals.proposal(w,me,p,w.teams[o.owner],o.years||3,o.role17,'standalone'),{...o.flags,sign28:o.signing});
  const upfront=o.flags?.split?Math.ceil(o.bid/2):o.bid;
  if(o.flags?.dependent&&modWorldFinance.bridgeRoom44(w,me,o.week17,upfront+o.signing)<upfront+o.signing&&w.day<o.expires){o.due=w.day+1;o.wait20='Wacht op verkoop';continue}
  delete o.wait20;
  if(agreement14(w,p)||!personal?.willing||modWorldPrices.closed17(w,w.teams[o.owner],p,me)||o.flags?.split&&o.bid>=modWorldPrices.clause28(p)){
   o.state='done';o.reason17=personal?.reason||(agreement14(w,p)?'Er is al een bindend akkoord.':o.flags?.split&&o.bid>=modWorldPrices.clause28(p)?'Een afkoopclausule vereist directe betaling.':'De club wil hem houden.');note(w,'Bod afgewezen · '+p.name+' · '+o.reason17);continue
  }
  o.week17??=personal.weekly;
  const seller=w.teams[o.owner],agent=modWorldDeals.agent28(w,me,p);
  const x=seller?modWorldMarket.feeRace42(w,seller,p,me,
   modWorldPrices.acceptance28(w,seller,p,me,o),o.bid,o.flags?.split):{min:0,ask:0};
  const reservation=x.min;
  if(seller&&!x.competition&&o.bid<x.min&&insult42(seller,o.bid,x.min)){
   o.state='done';o.insult28=true;o.reason17=modWorldDeals.noFieldRisk45(w,seller,p)?'De verkoper vindt je bod te laag.':'Het bod ligt voor deze club te ver onder de kosten van vervanging.';note(w,p.name+' · '+o.reason17);continue
  }
  if(o.bid<reservation){
   if(o.revised||o.accepted28){
    o.reason17='De verkoper wil onder de huidige omstandigheden meer ontvangen.';o.state='done';note(w,p.name+' · '+o.reason17);continue
   }
   o.state='counter';o.reply29=w.day;o.ask=x.ask;
   note(w,'Tegenbod voor '+p.name+' · '+cash(o.ask)+(o.rival?' · ook een bod van '+(w.teams[o.rival.id]||modWorldAbroad.employer42(w,o.rival.id))?.name:''));continue
  }
  const comparison=comparisonQuote42(w,me,p,personal,o.week17,competitor,agent);
  if(comparison?.lost){
   if(comparison.counter&&!o.personal17&&!o.accepted28){
    o.state='counter';o.reply29=w.day;o.ask=o.bid;o.personal17=comparison.counter;
    note(w,p.name+' vergelijkt het aanbod van '+competitor.buyer.name+' en vraagt '+cash(o.personal17)+' per week.');continue
   }
   o.reason17='Hij verkiest het sportieve en financiële voorstel van '+competitor.buyer.name+'.';o.state='done';note(w,p.name+' · '+o.reason17);continue
  }
  const wageReply=modWorldDeals.response42(w,me,p,personal,o.week17,agent);
  if(!wageReply.agreed){
   if(!wageReply.counter||o.personal17){
    o.state='done';o.reason17='Zijn zaakwaarnemer beëindigt het gesprek. Het geboden weekloon is te laag.';note(w,'Bod afgewezen · '+p.name+' vindt het salaris te laag.');continue;
   }
   o.state='counter';o.reply29=w.day;o.ask=o.bid;o.personal17=personal.weekly;
   note(w,'Tegenbod van '+p.name+' · '+cash(o.personal17)+' per week. De transfersom staat vast.');continue;
  }
  const consent=permitBid11(w,me,o.bid,o.signing,o.week17,false,false,o.bid-upfront);
  if(!consent.ok&&o.flags?.dependent&&w.day<o.expires){o.due=w.day+1;o.wait20='Wacht op verkoop';continue}
  if(!consent.ok){o.reason17=consent.reason;note(w,p.name+' · '+consent.reason);o.state='done';continue}
  if(modWorldDeals.linked21(w,me.id,o.owner)||!modWorldDeals.withinOwner21(me,o.bid,o.week17,w)||!sustainableSigning(w,me,{...p,week17:o.week17},upfront+(o.signing||0)+modWorldDeals.due20(w,me),0,deferred14(w,o.owner)?164:w.day,undefined,{...personal,weekly:o.week17,instalment:o.bid-upfront})){
   o.reason17='Onvoldoende dekking voor het loon.';note(w,'Contract afgewezen · '+p.name+' wil meer zekerheid over de loonbetaling.');o.state='done';continue
  }
  if(seller&&modWorldPrices.refusesStep42(w,seller,p,me,o.bid,x)){
   modWorldDeals.declinedStep42(w,seller,p,me,o.bid);
   o.reason17='De verkoper wil hem niet missen zonder voldoende vervanging.';
   note(w,p.name+' · '+o.reason17);o.state='done';continue
  }
  if(deferred14(w,o.owner)){
   o.future14=schedule14(w,me,w.teams[o.owner],p,o.bid,{...personal,weekly:o.week17,fee:o.signing},o.sellOn||0);
   if(!o.future14)o.reason17='De voorwaarden voor de latere aansluiting zijn gewijzigd.';
   o.state='done';continue
  }
  cashDay44(w,me,upfront+(o.signing||0),seller);
  modWorldDeals.spread20(w,me,w.teams[o.owner],p,o.bid,personal.options20);me.cash-=o.bid+(o.signing||0);flow(me,'fees',o.signing);if(o.owner!=='free')w.teams[o.owner].cash+=o.bid;
  modWorldLoans.handoff12(w,w.teams[o.owner],me,p);splitPastWages(w,w.teams[o.owner],wage(p),me,o.week17);
  src[0].splice(src[0].indexOf(p),1);modWorldDeals.sign17(p,me,w,{...personal,weekly:o.week17});me.roster.push(p);recordDeal(w,p,o.owner,w.club,o.bid,o.owner==='free'?'Transfervrij':'Aankoop');lost14(w,p,me);if(o.sellOn)p.sellOn={club:o.owner,holder:w.club,price:o.bid,percent:o.sellOn};o.state='done';w.moves++;note(w,p.name+' tekent voor '+p.contract+' seizoen(en)');
 }
 for(const o of w.offers)if(o.state==='done')logBid(w,o,o.future14?'Vastgelegd':me.roster.some(p=>p.id===o.id)?'Afgerond':w.day>o.expires?'Verlopen':'Afgewezen');
 w.offers=w.offers.filter(o=>o.state!=='done');
 if(w.scout||w.teams[w.club]?.scouts42?.length)talent29.complete(w);
}
function scout(w,scope,attr,need=null,maxFee=0){return talent29.start(w,scope,attr,need,maxFee)}
function renewalTerms(w,id,years=4,role,weekly,flags={}){
 const team=w.teams[w.club],p=team.roster.find(q=>q.id===id);
 if(!p||w.finished||p.loan||agreement14(w,p)||years<=p.contract)return null;
 const q=modWorldDeals.negotiate20(w,team,p,modWorldDeals.proposal(w,team,p,team,years,role),flags);if(!q)return null;
 const requested=weekly??q.weekly,offer=Number.isFinite(requested)&&requested>=.001?modWorldDeals.euros17(requested):NaN;
 const valid=Number.isFinite(offer)&&offer>=.001&&offer<=100000;
 const consent=modWorldDeals.renewPermit11(w,team,p,q.fee,offer,q);
 const alternatives=valid&&preAlternatives42(w,p);
 const choice=alternatives?.length&&preChoice42(w,p,alternatives,{...q,weekly:offer});
 const prefers=choice&&choice.choice!=='renew';
 return {...q,reason:q.reason||consent.reason||choice?.reason||(prefers?'Hij geeft de voorkeur aan een ander aanbod voor volgend seizoen.':''),offer,affordable:valid&&consent.ok,accept:valid&&!prefers&&!!modWorldDeals.response42(w,team,p,q,offer).agreed};
}
function renew(w,id,years=4,role,weekly,flags={}){
 const q=renewalTerms(w,id,years,role,weekly,flags);if(!q?.affordable||!q.accept)return false;
 const t=w.teams[w.club],p=t.roster.find(x=>x.id===id);
 if(modWorldPlayerDialogue.find(w,t,p,t.id)&&!modWorldPlayerDialogue.ready(w,t,p,t.id,modWorldPlayerDialogue.snapshot(q,q.offer)))return false;
 signRenewal42(w,t,p,{...q,weekly:q.offer});
 note(w,'Contract verlengd · '+p.name+' · '+modWorldDeals.roles17[q.role]+' · '+years+' seizoenen · '+cash(q.offer)+'/week');return true;
}
function signRenewal42(w,t,p,q){
 cashDay44(w,t,q.fee);
 splitPastWages(w,t,wage(p),t,q.weekly);
 t.cash-=q.fee;flow(t,'fees',q.fee);
 modWorldDeals.sign17(p,t,w,q);
}
// The seller can postpone a renewal for a real, actionable purchase.
// Check the same buyer, agent and funding terms used at settlement.
function activeSale42(w,t,p){
 if(strongest14(w,p)||live28(w,p))return true;
 return !!w.crossBids42?.some(o=>{
  if(o.id!==p.id||o.from!==t.id||o.year!==w.year||o.due<w.day||!o.authorized||o.loan)return false;
  const buyer=modWorldAbroad.employer42(w,o.to);
  return buyer&&!!modWorldAbroad.check42(w,buyer,t,p,o).deal;
 });
}
// One last review on the playable deadline. At this point no team knows
// the development results, the licence decision or the settled balance.
// The closing season counts towards every renewal on every desk.
function finalReview42(w,t,unresolved=null){
 if(w.finished||w.day!==end16(w)||modWorldDeals.controls42(w,t)||t.insolvent22||t.licence?.action==='bankrupt')return;
 // Commit scarce room to the contracts this board values most. The
 // order of registration alone cannot give a reserve first refusal.
 const review=[],pending=[];
 for(const p of t.roster){
  if(unresolved&&!unresolved.has(p.id)||p.contract!==1||p.loan||p.coverSlot!=null||agreement14(w,p))continue;
  if(w.preBids42?.some(x=>x.id===p.id)||activeSale42(w,t,p)){
   if(!unresolved)pending.push(p.id);
   continue;
  }
  const d=modWorldDeals.retention20(w,t,p);
  if(!(d.retain||d.bridge)||['sale','leave','bid'].includes(p.mood17?.promise20?.kind))continue;
  review.push({p,d});
 }
 // Only IDs cross a possible save, withdrawal or manual response on
 // closing day. A failed transfer creates no right to an old offer.
 if(pending.length)(w.closingReview42??=[]).push([t.id,pending]);
 review.sort((a,b)=>b.d.contribution-a.d.contribution||a.p.id.localeCompare(b.p.id));
 let changed=false;
 for(const item of review){
  const {p}=item;
  const d=changed?modWorldDeals.retention20(w,t,p):item.d;
  if(!d.retain&&!d.bridge)continue;
  const available=modWorldFinance.bridgeRoom44(w,t,0,modWorldDeals.due20(w,t));
  const exposed=modWorldCoachFinance.arrears45(w,t)||available<modWorldDeals.due20(w,t)||t.watch11?.level>=3;
  if(p.terms20?.extend&&available>=0&&!exposed&&p.mood17?.state!==3&&extendOption(w,t,p)){changed=true;continue}
  // renewPlan20 has already obtained permission for these exact years,
  // the agent's terms and the immediate fee. Today's annualised payroll
  // includes other expiring contracts and would veto a funded extension.
  const q=modWorldDeals.renewPlan20(w,t,p,d);
  if(!q)continue;
  signRenewal42(w,t,p,q);
  changed=true;
 }
}
// A club option uses the agreed terms. Exercising it is a one-off
// extension, without renegotiation of salary, bonuses or role.
function optionTerms42(p){
 // Any conditional fee on the original transfer is already in the ledger.
 return {renew:true,years:p.contract+1,weekly:wage(p),fee:0,options20:{...p.terms20,extend:false,extra:0}};
}
function extendOption(w,t,p,result={}){
 const reject=reason=>{result.reason=reason;return false};
 if(w.finished)return reject('Het seizoen is afgelopen. De termijn voor deze optie is verstreken.');
 if(!p?.terms20?.extend||p.contract<1||p.contract>=4||p.loan||!t?.roster.includes(p))
  return reject('Deze cluboptie is niet meer beschikbaar.');
 if(agreement14(w,p))return reject('Er is al een bindende afspraak over de transfer.');
 const terms=optionTerms42(p);
 const permit=modWorldDeals.renewPermit11(w,t,p,0,terms.weekly,terms);
 if(!permit.ok)return reject(permit.reason);
 p.terms20.extend=false;
 p.contract++;clearPre42(w,p.id,'De huidige club heeft de optie gelicht.');
 modWorldDeals.log20(w,p,'Optie gelicht',t.id);
 modWorldDeals.relations21.check(w,t,p,'extension');
 return true;
}
function saleQuote(w,id,sellOn=0){
 if(![0,10,20].includes(sellOn))return null;
 const t=w.teams[w.club],p=t.roster.find(p=>p.id===id);
 if(!modWorldDeals.canRelease11(w,t,p)||w.finished||!canBuy14(w,t.id))return null;
 const o=w.incoming;
 if(!o||o.owner!==t.id||o.id!==id||o.until<w.day||o.buyer===t.id)return null;
 const buyer=w.teams[o.buyer];
 if(!buyer)return null;
 const report=modWorldRecruitment.report9(w,buyer,p),plan=modWorldRecruitment.plans14(w,buyer);
 const {available:resale}=modWorldRecruitment.resale45(report,plan,o.deal17?.options20);
 const upside=Math.max(0,resale-o.price);
 const share=sellOn/100*plan.finance*upside;
 const price=o.price===0?0:Math.min(modWorldPrices.clause28(p),Math.round(o.price/(1+share/o.price)));
 if(!buyer||modWorldDeals.linked21(w,t.id,buyer.id)||price<0||banned(buyer,w.year)||availablePlaces(w,buyer)<=0)return null;
 const split=!!o.deal17?.options20?.split,now28=split?Math.ceil(price/2):price;
 if(split&&(deferred14(w,t.id)||price>=modWorldPrices.clause28(p)))return null;
 let deal=o.deal17||modWorldDeals.aiDeal(w,buyer,p,t,price);
 if(!deal||modWorldFinance.bridgeRoom44(w,buyer,deal.weekly,now28+deal.fee)<now28+deal.fee)return null;
 if(o.deal17){
  const promised=o.deal17,now=modWorldDeals.negotiate20(w,buyer,p,modWorldDeals.proposal(w,buyer,p,t,promised.years,promised.role),{...promised.options20,sign28:promised.fee});
  if(!now?.willing||promised.weekly<now.minimum||!sustainableSigning(w,buyer,{...p,week17:promised.weekly},now28+promised.fee+modWorldDeals.due20(w,buyer),0,deferred14(w,t.id)?164:w.day,undefined,{...promised,instalment:price-now28}))return null;
  if(!permitBid11(w,buyer,price,promised.fee,promised.weekly,false,false,price-now28).ok||!modWorldDeals.withinOwner21(buyer,price,promised.weekly,w))return null;
  deal=promised;
 }
 return {buyer:buyer.id,price,deal};
}
function sell(w,id,expected=null,sellOn=0){
 const quote=saleQuote(w,id,sellOn);
 if(!quote||expected&&(expected.buyer!==quote.buyer||expected.price!==quote.price))return false;
 const t=w.teams[w.club],p=t.roster.find(p=>p.id===id),b=w.teams[quote.buyer],price=quote.price;
 if(deferred14(w,t.id)){
  if(!schedule14(w,b,t,p,price,quote.deal,sellOn))return false;
  if(w.incoming?.id===id){logBid(w,{...w.incoming,price},'Vastgelegd');w.incoming=null}
  return true
 }
 if(w.saleListings)delete w.saleListings[id];if(w.incoming?.id===id){logBid(w,{...w.incoming,price},'Afgerond');w.incoming=null;}
 // spread20 already changes both balances by the deferred instalment.
 cashDay44(w,b,(quote.deal.options20?.split?Math.ceil(price/2):price)+quote.deal.fee,t);
 modWorldDeals.spread20(w,b,t,p,price,quote.deal.options20);
 modWorldLoans.handoff12(w,t,b,p);splitPastWages(w,t,wage(p),b,quote.deal.weekly);b.cash-=quote.deal.fee;flow(b,'fees',quote.deal.fee);
 t.roster.splice(t.roster.indexOf(p),1);b.roster.push(p);t.cash+=price;b.cash-=price;modWorldDeals.sign17(p,b,w,quote.deal);
 recordDeal(w,p,w.club,b.id,price,'Verkoop');if(sellOn)p.sellOn={club:t.id,holder:b.id,price,percent:sellOn};w.moves++;note(w,p.name+' naar '+b.name+' · '+cash(price));return true;
}
// Only registered clubs with players supply information about a market.
// Keep a single pre-intake snapshot per world, including across saves.
function active25(w,t){
 return !t.pending22&&!t.insolvent22&&t.withdrawn22!==w.year&&t.licence?.action!=='bankrupt'&&t.roster.length>0;
}
function catchments25(w,cohort){
 if(w.catchments25?.cohort===cohort)return w.catchments25;
 const local={},country={};
 for(const t of Object.values(w.teams)){
  if(!active25(w,t))continue;
  const region=country[t.country]??={sum:0,count:0};
  const pool=local[t.country+'/'+t.division]??={sum:0,count:0};
  for(const p of t.roster){
   const q=overall(p);region.sum+=q;region.count++;pool.sum+=q;pool.count++;
  }
 }
 return w.catchments25={cohort,country,local};
}
function youth(w,t,i,r,cohort=w.year,register=modWorldBirthdays.playerRegistry(w)){
 // Keep the pro-market snapshot for league preferences (step41).
 // A temporary signing or a loan never changes a pupil's skills.
 catchments25(w,cohort);
 // A common distribution of individual variation has open tails at every level.
 // Four draws preserve the rest of each cohort's arrival process.
 const prod=talent29.entry42(w,t.id,cohort,talent29.education42(w,t,cohort),r);
 const seed=hash([w.seed,cohort,t.id,i,'youth'].join('/'));
 const p=player(t,seed,prod,Math.floor(r()*5),true,seed);
 modWorldInternational.pupil42(w,t,p,seed);
 register(p,t);
 // Apply this exact offer if accepted. A subsequent signing must not
 // retroactively alter the salary that passed the board's budget test.
 p.week17=modWorldDeals.initialWage12(t,p);
 return p
}
// This is an evaluation of a real named candidate. A first rejection
// does not erase the player's academy registration during this season.
function youthScore14(w,t,p,forecast=modWorldRecruitment.depth12(w,t)){
 const staff=modWorldDeals.staff20(t),youthFocus=t.board20?.youth??.5;
 const need=recruitmentNeed(t,forecast);
 const scope=modWorldDeals.potential12(w,t,p),quality=overall(p);
 const upside=Math.max(0,scope.estimate-quality)*(.15+.40*youthFocus+.20*staff.youth/100);
 const role=(p[need.attr]-quality)*.22+Number(!t.roster.some(x=>x.profile===p.profile));
 const room=forecast.pressure*(3+forecast.plan.insight*2)+forecast.loss*.7-
   need.youth*(1-forecast.plan.youth)+Math.max(0,5-forecast.available)*2;
 return quality+upside+role+room-(need.q-3);
}
function intake12(w,t,cohort=w.year,register=modWorldBirthdays.playerRegistry(w)){
 talent29.intake(w,t,cohort,(world,team,i,r,year)=>youth(world,team,i,r,year,register));
}
function updateLeagues(w,positions){
 // Use the division that hosted the games. Transfers, promotions and
 // returned loanees cannot count as appearances for a second league.
 const markets=new Map();
 for(const t of Object.values(w.teams)){
  const rec=positions[t.id],level=modWorldDeals.playedLevel42(w,t);
  if(!rec||level==null)continue;
  const key=t.country+'/'+rec.division;
  let m=markets.get(key);
  if(!m)markets.set(key,m={sum:0,count:0});
  m.sum+=level;m.count++;
 }
 for(const [country,levels] of Object.entries(w.strength))for(let i=0;i<levels.length;i++){
  const m=markets.get(country+'/'+i);if(!m)continue;
  levels[i]+=(m.sum/m.count-levels[i])*(i===4?.025:.065);
 }
}
// Test recurring wages against the team's own operating budget. A club
// can use actual unpledged reserves. Never replace a sold starter with
// a pair of automatic academy contracts it cannot pay.
function wageCover11(w,t,extra=0,fee=0){
 const plan=modWorldFinance.wagePlan10(w,t);
 const costs=modWorldDeals.due20(w,t)+fee;
 if(costs>modWorldFinance.closingRoom41(w,t,52*extra)+.0001)return false;
 const free=Math.max(0,t.cash-costs);
 return 52*(plan.weekly+extra)<=plan.capacity+free*modWorldDeals.careerSupport21(w,t).room&&
  modWorldDeals.withinOwner21(t,0,extra,w);
}
function canPromoteYouth11(w,t,p){

 return !modWorldCoachFinance.arrears45(w,t)&&!(t.watch11?.level>=3)&&wageCover11(w,t,wage(p));
}
function annual(w,positions={},humanId=w.unemployed20?null:w.club,coachClaims34,staff45){
 // Settle the season in the league actually played. A provisional
 // sporting promotion does not trigger a cash bonus or a salary change.
 for(const t of Object.values(w.teams))if(positions[t.id]&&t.withdrawn22!==w.year)t.division=positions[t.id].division;
 function rest16(p,t){modWorldTraining.health21.summer(w,p,t)}
 // Assess all players once, before loans end and contracts expire. This
 // preserves the actual training environment of the borrowing club.
 for(const t of Object.values(w.teams))for(const p of t.roster)modWorldDeals.develop12(w,t,p);
 hall32.development(w);
 for(const p of w.free)modWorldDeals.develop12(w,null,p);
 for(const name of returnLoans(w))note(w,'Einde huur · '+name);
 w.free=w.free.filter(p=>{
  // Expiring contracts join the list after the annual review. Entrants
  // present at the season opening already spent this season searching.
  const years=w.year-(p.free20??=p.prior20?.year??w.year)+(p.prior20?0:1);
  const next=!!agreement14(w,p)?.summer42;
  if(modWorldDeals.stop12(w,null,p,next?0:years,next)){
   modWorldDeals.retire20(w,p);
   if(!p.life20?.outside)w.retired++;
   const office=w.teams[w.owner21?.active]?.desk42;
   const tracked=w.watchlist?.some(x=>x.id===p.id)||office?.watchlist?.some(x=>x.id===p.id);
   if(tracked&&w.watchlist)w.watchlist=w.watchlist.filter(x=>x.id!==p.id);
   if(tracked&&office?.watchlist)office.watchlist=office.watchlist.filter(x=>x.id!==p.id);
   if(tracked||!w.unemployed20&&p.school29?.[0]===w.club&&!p.school29?.[4]){
    note(w,p.name+(p.life20?.outside?' kiest voor ander werk na '+years+' seizoen'+(years===1?'':'en')+' zonder contract.':' beëindigt zijn spelerscarrière.'));
    w.news[0].career29=p.id;
   }
   return false
  }
  return true
 });

 for(const t of Object.values(w.teams)){
  delete t.academyCover;
  if(t.withdrawn22===w.year)continue;
  const q=quality(t),old=t.prestige, anchor=w.strength[t.country][t.division];
  modWorldFinance.endSales9(w,t);
  const budget=settlement(w,t,positions[t.id]);
  const rep=t.rep20;
  t.prestige=rep?clamp(.36*rep.history+.41*rep.sport+.12*rep.world+.11*rep.finance,28,98):old;
  modWorldFinance.accruePlayers11(w,t,1);delete t.payAdjustment;
  t.ledger={...budget,division:positions[t.id]?.division??t.division,gate:t.gateIncome||0,payroll:t.flows?.playerPaid11||0,prizes:Math.round(t.prize||0)};
  const sales=t.commerce9?.year===w.year?t.commerce9:null;
  t.ledger.leagueNet41=sales?.leagueNet41||0;
  t.ledger.leagueDates41=sales?.leagueDates41||0;
  t.ledger.leaguePrice41=sales?.leaguePrice41??modWorldFinance.ref9(t);
  t.cash+=budget.income-modWorldFinance.paidIncome11(w,t)+budget.merit+budget.transition-budget.operating-budget.maintenance-budget.interest;
  t.prize=0;t.gateIncome=0;modWorldDeals.financial20(w,t,positions[t.id],staff45?.get(t.id));modWorldFinance.settlePlayers11(w,t);t.ledger.payroll=t.flows?.playerPaid11||0;modWorldDeals.settleSalary22(w,t);modWorldDeals.boardCheck20(w,t);
 }
 modWorldDeals.labourSurvey11(w);
 for(const t of Object.values(w.teams))if(t.withdrawn22!==w.year)restructure(w,t);
 licenceReview(w,positions,msg=>note(w,msg));
 // Between the licence hearing and the new calendar, negotiations
 // concern the actual new field. Keep last season's entries for reports.
 w.nextEntries41=modWorldCompetitions.qualifying28(w);
 const signed42=modWorldLoans.resolve42(w,positions);
 for(const t of Object.values(w.teams)){
  if(t.licence?.action==='bankrupt'||!positions[t.id])continue;
  const pos=positions[t.id];
  modWorldDeals.movement11(w,t,pos,signed42);
  if(pos.division===t.division)continue;
  t.ledger.transition=settlement(w,t,pos).transition;
  t.cash+=t.ledger.transition;
  modWorldFinance.settlePlayers11(w,t);modWorldDeals.settleSalary22(w,t);
  t.ledger.payroll=t.flows?.playerPaid11||0;
  modWorldDeals.news20(w,'Competitie',t.name+' · '+(t.division<pos.division?'Promotie':'Degradatie')+' naar '+modWorldCompetitions.divName(t.division),t.id);
 }
 const qualified28=new Set(w.nextEntries41.flat());
 modWorldCoachFinance.finishSeason(w,positions,qualified28,coachClaims34);
 for(const t of Object.values(w.teams)){
  const rec=positions[t.id];
  if(!rec||t.withdrawn22===w.year||t.licence.action==='bankrupt')continue;
  const title=rec.place===1&&rec.division<4;
  for(const p of t.roster){
   const x=p.terms20;
   if(!x||signed42.has(p.id))continue;
   const due=(title?x.title28||0:0)+(qualified28.has(t.id)?x.europe28||0:0);
   if(due)modWorldDeals.post20(t,'bonus',-due);
  }
 }
 updateLeagues(w,positions);
 for(const t of Object.values(w.teams)){
  if(t.licence.action==='bankrupt')continue;
  if(positions[t.id]?.division<t.division){
   const advice=modWorldDeals.careerSupport21(w,t);
   const payroll=modWorldFinance.wagePlan10(w,t);
   const free=Math.max(0,t.cash-modWorldDeals.due20(w,t));
   positions[t.id].policy11={room:advice.room,risk:advice.risk,free,available:modWorldFinance.round9(advice.room*free),before:modWorldFinance.round9(payroll.weekly*52),
    capacity:modWorldFinance.round9(payroll.capacity),contracts:t.roster.filter(p=>p.contract>1).length};
  }
  const original=t.roster.slice(),pending41=new Set(original);
  for(const p of original){
   pending41.delete(p);
   p.contract--;
   if(modWorldDeals.stop12(w,t,p,0,p.contract>0||!!agreement14(w,p)?.summer42)){t.roster.splice(t.roster.indexOf(p),1);modWorldDeals.retire20(w,p,t);w.retired++;continue}
   if(p.contract<=0){
    p.contract=1;
    // Classification only. Nothing here can reopen a closed negotiation.
    const human=t.id===humanId||t.id===w.owner21?.active;
    const alreadySigned=agreement14(w,p)?.summer42;
    const d=!alreadySigned&&!human&&modWorldDeals.retention20(w,t,p,pending41);
    const key=alreadySigned?'preSigned42':human?'releasedUser':d.exit?'refusedRole':!d.retain?'notNeeded':'noDeal';
    const a=w.globe20.activity;a[key]=(a[key]||0)+1;
    t.roster.splice(t.roster.indexOf(p),1);delete p.sellOn;delete p.available20;delete p.review29;delete p.terms20;delete p.exit20;
    p.prior20=modWorldDeals.previous42(w,t,p,positions[t.id]?.division);
    p.prior20.exit42=key;p.free20=w.year;
    modWorldDeals.relations21.exit(w,t,p,false);
    modWorldDeals.log20(w,p,'Contract afgelopen',t.id);w.free.push(p);continue;
   }
   p.starts=0;rest16(p,t);
  }
  // The actual cohort is reviewed once after the transfer desk closes.
  // Expired contracts and retirements do not create extra candidates.
  if(t.id!==humanId)t.roster.sort((a,b)=>overall(b)-overall(a));
 }
 for(const p of w.free){p.starts=0;rest16(p);p.contract=0;delete p.mood17;delete p.week17;delete p.salaryFactor}
 // Transfers are negotiated on real calendar days. There is no extra
 // transfer round running between the expired and new financial years.
 modWorldDeals.init17(w);
 for(const t of Object.values(w.teams))if(t.insolvent22||t.pending22)modWorldLicence.restart22(w,t);
 const register=modWorldBirthdays.playerRegistry(w);
 for(const t of Object.values(w.teams)){
  delete t.mission29;
  intake12(w,t,w.year,register);
 }
 modWorldDeals.init17(w);
 for(const t of Object.values(w.teams)){
  if(t.id!==humanId)t.roster.sort((a,b)=>overall(b)-overall(a));
  
 }
 for(const t of Object.values(w.teams)){
  const policy=positions[t.id]?.policy11;
  if(policy){
   policy.after=modWorldFinance.round9(modWorldFinance.wagePlan10(w,t).weekly*52);
   const text=t.name+' · Na degradatie en contractclausules gaat de jaarlijkse spelersloonsom bij de selectieherziening van '+cash(policy.before)+' naar '+cash(policy.after)+'. Van de vrije reserves wilde het bestuur in beginsel '+cash(policy.available)+' voor extra loonlasten gebruiken.';
   modWorldDeals.news20(w,'Bestuur',text,t.id);
   if(modWorldDeals.controls42(w,t)||w.owner21?.portfolio?.[t.id])note(w,text);
  }
  if(t.ledger)t.ledger.payroll=t.flows?.playerPaid11||0;
  modWorldFacilities.ageSites(w,t);
  closeBooks(t,w.year,w);
  if(w.globe20&&t.ledger.other)w.globe20.activity.audit=(w.globe20.activity.audit||0)+Math.abs(t.ledger.other)
 }
}

return {entries14,cashDay44,liveCandidate44,expiryLeads42,activeSale42,feeRace42,declinedBid42,preOpen42,preReply44,preCheck42,preFunds42,preDrop42,preBid42,preAlternatives42,summers42,resolvePre42,arrivePre42,endPre42,clearPre42,tie42,openingGrade,openingDuration42,openingJob42,openingExit42,tender28,finalReview42,alternatives42,updateLeagues,improve29,hold28,resolve28,live28,decision42,canBuy14,deferred14,agreement14,commitments14,schedule14,processForward14,cancelClub14,standing14,strongest14,lost14,bidDates14,intake12,youthScore14,wageCover11,canPromoteYouth11,permitBid11,survey21,scouting20,guess20,profile42,logBid,acceptCounter,annual,cash,initialFreeAgents,note,offer,renew,renewalTerms,optionTerms42,extendOption,revisedBid,saleQuote,scout,sell,settleOffers,shortlist,windowOpen,youth};
})();
