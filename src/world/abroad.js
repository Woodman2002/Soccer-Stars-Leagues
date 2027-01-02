// world/abroad.js
const modWorldAbroad=(()=>{
const {random,hash,clamp}=modCoreRandom;
const {overall,quality,wage,value,player}=modCorePlayers;
const round=n=>Math.round(n*1000)/1000;
const scope=w=>Object.values(w.globe20?.nations||{});
function attach(n){
 const t=n?.employer42;
 if(!t)return null;
 // Only depth21 is serialized. Rebuild the views after structuredClone,
 // worker handoff or save import. Never keep a second copy of a player.
 if(t.roster!==n.depth21)Object.defineProperty(t,'roster',{configurable:true,value:n.depth21});
 if(!Object.hasOwn(t.intake14,'players'))Object.defineProperty(t.intake14,'players',{
  configurable:true,get:()=>n.depth21.filter(p=>p.young42)});
 return t;
}
function employer42(w,id){
 if(typeof id!=='string'||!id.startsWith('ext'))return null;
 const n=w.globe20?.nations?.['n'+id.slice(3)];
 return n?.employer42?.id===id?attach(n):null;
}
const schools42=w=>scope(w).filter(n=>n.employer42).map(attach);
function identify(w,t,p,initial){
 p.origin42??={code:t.code,employer:t.id,year:w.year,initial,rating:overall(p)};
 p.birth??=modWorldBirthdays.birthday(w,p);
}
// A starting estimate of the local network and schooling. It is not a
// player rating. Two equally strong national sides can have different
// resources. Subsequent generations follow the employer's actual means.
function foundation42(w,spec){
 const r=random(hash([w.seed,spec.nat,'lokale voetbalscholen'].join('/')));
 const tradition=1/(1+Math.exp((58-spec.rating)/18));
 const reach=Math.exp(.8*(tradition-.5)+.78*(r()+r()-1));
 const education=(tradition+r()+r())/3;
 return {reach,education};
}
function open42(w,n,spec,opening=false,register){
 if(n.employer42)return attach(n);
 const id='ext'+spec.nat,r=random(hash([w.seed,id,'werkgever'].join('/')));
 const team=modCorePlayers.teamFrom({...spec,id,empty22:true},hash(w.seed+id));
 const level=()=>Math.floor(10*r());
 const base=foundation42(w,spec);
 const facilities={training:level(),medical:level(),scouting:level(),maintenance:0,stand:0,commerce:0};
 const t=n.employer42={...team,code:spec.nat,outside42:true,name:'Club buiten de speelbare competities · '+spec.country,
  facilities,academy:1+level(),intake14:{year:w.year},education42:(base.education+facilities.training/10)/2,
  reach42:base.reach,style:r(),board20:{youth:r(),risk:r(),finance:r(),ambition:r(),debt:r(),patience:r(),negotiation:r(),growth:r()},cash:0};
 delete t.roster;delete t.empty22;
 if(opening){
  // Price each application on its own original random stream. Declining a
  // contract cannot re-roll another candidate's wage or the local economy.
  for(const p of n.depth21)p.week17=modCorePlayers.weeklyOffer49(wage(p)*(.8+.4*r()));
  n.depth21=modWorldInternational.priorJobs42(t,n.depth21);
  for(const p of n.depth21)register(p,null);
 }
 attach(n);
 for(const p of t.roster){
  identify(w,t,p,true);
  if(p.contract==null){p.contract=1+Math.floor(r()*3);p.inferred42=true}
  if(!p.week17&&p.contract>0)p.week17=Math.max(.001,round(wage(p)*(.8+.4*r())));

  if(!p.mood17&&p.contract>0){
   const order=t.roster.filter(x=>overall(x)>overall(p)).length;
   modWorldDeals.reset17(p,clamp(7-order,0,7),id,w.year);
  }
  if(opening)modWorldCareer.startExperience42(p);
 }
 const cost=t.roster.reduce((s,p)=>s+(p.contract>0?52*wage(p):0),0);
 // An empty roster still has a local economy. Do not equate salary
 // expenditure with repeatable revenue or pay for a missing player.
 const audience=52*modCorePlayers.scale11(spec.rating)*base.reach;
 t.receipts42=round((cost+audience)*(.74+.43*r()));
 t.cash=round(cost*(.16+.69*r()));
 t.opening42=t.cash;
 t.market42=quality(t)??spec.rating;
 return t;
}
function migrate42(w){
 if(w.custom||!w.globe20||w.externalRegistry42)return;
 for(const n of modDataNations.nations){
  const s=w.globe20.nations['n'+n.c];
  if(s?.depth21)open42(w,s,modWorldInternational.nationalSpec(n));
 }
 w.externalRegistry42=true;
}
function class42(w,n,spec,register,opening){
 const t=open42(w,n,spec,opening,register);
 if(t.cohort42===w.year)return;
 // The school is operated throughout a cohort, even if all its pupils
 // move on. Do not invoice a cohort already opened under the old rules.
 t.schoolFrom??=w.year;
 t.cohort42=w.year;t.intake14={year:w.year};
 const r=random(hash([w.seed,t.id,w.year,'opleiding buitenland'].join('/')));
 // The number of applicants depends on local reach. Their instruction
 // is independent of head count, departures, international results and Elo.
 const opportunities=t.reach42*(.5+r());
 for(let time=-Math.log(1-r()),i=0;time<opportunities;time-=Math.log(1-r()),i++){
  const seed=hash([w.seed,w.year,t.id,i,'instroom'].join('/'));
  const base=talent29.entry42(w,t.id,w.year-1,t.education42,r);
  const origin=modWorldInternational.originSpec42(w,spec,seed,true);
  const p=player(origin,seed,base,i,true,seed);
  register(p,null);identify(w,t,p,false);
  if(origin.family49)p.origin42.family49=origin.family49;
  if(p.nat!==spec.nat)modWorldInternational.family49(p,modWorldInternational.originSpec42(w,spec,hash(seed+'/tweede ouder'),true).nat);
  p.young42=true;p.contract=0;p.school29=[t.id,w.year,overall(p)];
  n.depth21.push(p);
 }
 attach(n);
}
function loanWages42(w,t){
 // A borrower starts sharing the bill on the day of the move. Earlier
 // saves keep that date only on the loan contract, not the register.
 let active;
 return (t.outgoing42||[]).reduce((sum,l)=>{
  const start=l.start??(active??=modWorldLoans.onLoan22(w,t)).find(p=>p.id===l.id)?.loan?.start??0;
  const weeks=52*(1-modWorldDeals.portion11(w,start));
  return sum+l.weekly*(52-l.share*weeks);
 },0);
}
function payroll42(w,t){
 return t.roster.reduce((sum,p)=>sum+(p.contract>0?52*wage(p)*
  (p.loan?p.loan.share*(1-modWorldDeals.portion11(w,p.loan.start)):1):0),0)+loanWages42(w,t)+(t.payAdjustment||0);
}
// Use the same yearly instruction bill as in the playable leagues. No
// building or coach is bought here. Tuition is paid once by the school.
// The forecast includes its next cohort even for a legacy save.
function tuition(t,next=false){
 if(!t?.outside42||!t.intake14||!next&&t.schoolFrom==null)return 0;
 return modWorldFacilities.departmentCost(t,'academy',modWorldFacilities.level(t,'academy'));
}
function closing42(w,t){
 return t.cash+t.receipts42-payroll42(w,t)-tuition(t);
}
// A paid signing bonus is already absent from cash. The wage of a
// summer arrival falls due only after the current payroll settles.
function nextRoom42(w,t,cash=t.cash){
 const committed=t.roster.reduce((s,p)=>s+(p.contract>1&&!p.loan?52*wage(p):0),0);
 const promised=w.summer42?.length?modWorldMarket.summers42(w,t).weekly:0;
 return round(cash+t.receipts42-tuition(t,true)-committed-52*promised);
}
function preRoom42(w,t){
 const settled=w.finished&&w.abroadClosed42===w.year;
 const closing=settled?t.cash:closing42(w,t);
 const back=!settled&&t.outgoing42?.length?modWorldLoans.onLoan22(w,t)
  .reduce((n,p)=>n+(p.contract>1&&!p.loan.must28?52*wage(p):0),0):0;
 return {cash:round(Math.min(t.cash,closing)),closing:round(closing),annual:round(nextRoom42(w,t,closing)-back)};
}
function room42(w,t){
 // This projection allows scouting. Receipts do not become spendable
 // cash until settlement. The offer still needs funding today.
 if(t.cash<0)return 0;
 const closing=round(closing42(w,t));
 return Math.max(0,w.summer42?.length&&modWorldMarket.summers42(w,t).incoming.length?Math.min(closing,preRoom42(w,t).annual):closing);
}
function canHire42(w,t,deal,price=0,held=0,futurePay=0){
 const due=price+deal.fee+held;
 if(!(due>=0&&due<=t.cash&&(deal.weekly>0||deal.lease44&&deal.weekly===0)))return false;
 const room=preRoom42(w,t),current=52*(1-modWorldDeals.portion11(w))*deal.weekly;
 if(round(due+current)>room.closing)return false;
 // Match sign17, including a short first period at the end of summer.
 // Existing pre-contract wages are already included in room.annual.
 const future=deal.years>1||(!w.finished&&w.day>=164);
 return round(due+current+52*(futurePay+(future?deal.weekly:0)))<=room.annual;
}
function signYouth42(w,t,p,best,origin=t){
 const source=origin.outside42?origin.roster:origin.intake14?.players;
 if(!t.outside42||origin.outside42&&!p.young42||!source?.includes(p)||!canHire42(w,t,best))return false;
 if(t!==origin){
  source.splice(source.indexOf(p),1);
  t.roster.push(p);
  modWorldRecruitment.invalidate14(origin);
 }
 modWorldDeals.life20(p,t,w);
 t.cash=round(t.cash-best.fee);t.fees42=round((t.fees42||0)+best.fee);
 modWorldFinance.splitPastWages(w,null,0,t,best.weekly);
 modWorldDeals.sign17(p,t,w,{...best,options20:{}});
 delete p.young42;
 p.school29[3]=w.year;p.school29[4]=t.id;p.school29[6]=overall(p);
 modWorldDeals.log20(w,p,'Jeugdcontract',t.id,p.week17);
 return true;
}
function return42(w,t,p){
 const l=p.loan,owner=employer42(w,l?.owner);
 if(!l?.outside42||l.abroad44||t.outside42||!owner||!t.roster.includes(p)||owner.roster.some(x=>x.id===p.id))return false;
 const i=t.roster.indexOf(p);if(i>=0)t.roster.splice(i,1);
 const duration=Math.max(0,modWorldDeals.portion11(w)-modWorldDeals.portion11(w,l.start));
 owner.payAdjustment=(owner.payAdjustment||0)-52*wage(p)*l.share*duration;
 owner.outgoing42=owner.outgoing42?.filter(row=>row.id!==p.id);
 modWorldListings.close49(w,p);
 delete p.loan;owner.roster.push(p);
 modWorldDeals.reset17(p,l.homeRole42??3,owner.id,w.year);
 modWorldDeals.log20(w,p,'Einde huur',owner.id,0,t.id);
 return true;
}
// The outside borrower has no simulated club fixtures. Use the same
// dated activity estimates as for its contracted players, never official
// minutes. No early recall, option or permanent transfer is implied.
function returnBorrowed44(w,t,p,closing,paid){
 const l=p.loan,owner=w.teams[l?.owner]||employer42(w,l?.owner);
 if(!l?.abroad44||!owner||owner===t||!t.outside42||!t.roster.includes(p)||
    owner.roster.some(x=>x.id===p.id))return false;
 const D=modWorldDeals;
 const through=closing?D.portion11(w):1;
 const salary=wage(p)*52*l.share*Math.max(0,through-D.portion11(w,l.start));
 // The owner will again appear with a full year's contractual salary.
 // Offset the part already earned abroad, unless the owner has settled.
 if(!paid||owner.outside42)owner.payAdjustment=(owner.payAdjustment||0)-salary;
 if(owner.outside42)owner.outgoing42=owner.outgoing42?.filter(row=>row.id!==p.id);
 t.payAdjustment=(t.payAdjustment||0)+salary;
 modWorldInternational.return21(w);
 if(!owner.outside42)modWorldCareer.recover(w,owner);
 t.roster.splice(t.roster.indexOf(p),1);
 modWorldListings.close49(w,p);
 delete p.loan;p.mood17=l.paused17;
 owner.roster.push(p);
 D.log20(w,p,'Einde huur',owner.id,0,t.id);
 modWorldLoans.loanChange22(w);
 modWorldRecruitment.invalidate14(t);modWorldRecruitment.invalidate14(owner);
 return true;
}
function day42(w){
 if(w.custom||!w.globe20||w.day<=0)return;
 const camp=w.nationalCamp;
 for(const t of schools42(w)){
  if(t.day42===w.day&&t.season42===w.year)continue;
  t.season42=w.year;t.day42=w.day;
  const eligible=t.roster.filter(p=>!p.young42&&!(p.injuredUntil>w.day||p.suspended20>w.day||camp?.members[p.id]||
    camp?.released42?.day===w.day&&camp.released42.ids.includes(p.id)));
  // A local estimate on regular playing dates, never an official appearance.
  const playing=modWorldCompetitions.leagueDays.includes(w.day);
  const shares=playing?new Map(modWorldRecruitment.allocation42(t,eligible,0,t.board20.youth).map(x=>[x.p,x.share])):null;
  for(const p of t.roster){
   const before=p.growth12?.year===w.year?p.growth12.outside42||0:0;
   modWorldDeals.outsideDay42(w,p,t.education42,90*(shares?.get(p)||0),t.market42);
   if(p.growth12?.outside42>before)talent29.schoolUse44(t,p,p.growth12.outside42-before);
  }
 }
}
function close42(w){
 if(w.abroadClosed42===w.year)return;
 w.abroadClosed42=w.year;
 const employers=schools42(w);
 for(const t of employers){
  const payroll=round(t.roster.reduce((s,p)=>s+(p.young42?0:52*wage(p)),0)+(t.payAdjustment||0));
  const teaching=tuition(t);
  const result={year:w.year,opening:t.opening42,receipts:t.receipts42,fees:t.fees42||0,payroll,teaching,
   scouts:t.scoutCost42||0,proceeds:round(t.cash-t.opening42+(t.fees42||0)+(t.scoutCost42||0))};
  t.cash=round(t.cash+t.receipts42-payroll-teaching);
  result.closing=t.opening42=t.cash;
  (t.years42??=[]).push(result);
  t.payAdjustment=t.fees42=t.scoutCost42=0;
  // Use the closed ledger, including scouting, transfers and signing
  // bonuses. Next year's audience is still a forecast. A positive year
  // first covers any inherited deficit. Scale the response by the same
  // local value of the network as at opening, without a new cash charge.
  const network=52*modCorePlayers.scale11(t.market42)*t.reach42;
  const turnover=result.receipts+Math.abs(payroll)+teaching+result.fees+result.scouts+Math.abs(result.proceeds);
  const available=round(Math.min(result.closing,result.closing-result.opening));
  const confidence=Math.tanh(available/Math.max(.001,turnover+network));
  const level=quality({roster:t.roster.filter(p=>!p.young42)});
  // Local audience can expand or contract with actual performances and
  // reputation. It cannot change the ability of a new intake.
  if(level!=null){
   const appeal=Math.tanh((level-t.market42)/12);
   t.market42=round(.75*t.market42+.25*level);
   t.prestige=round(.75*t.prestige+.25*t.market42);
   t.receipts42=round(t.receipts42*Math.exp(appeal*.1));
  }
  // Local schools can attract staff and contacts after good years or
  // lose them when operations consume the proceeds. No vacancy signal.
  const schooling=t.education42;
  t.education42=schooling+schooling*(1-schooling)*confidence*t.board20.youth;
  t.reach42*=Math.exp(confidence*t.board20.growth/5);
  for(const [id,seen] of Object.entries(t.eyes29||{}))if(seen[0]+3<=w.year)delete t.eyes29[id];
 }
 // A competing foreign employer may itself have several expiring
 // contracts. Settle all budgets, compare all offers against the same
 // season, then sign or release. No country gets a second deduction.
 const decisions=new Map();
 for(const t of employers){
  const fixed=t.roster.filter(p=>!p.young42&&p.contract>1).concat(modWorldRecruitment.summerRoster42(w,t));
  const capacity=Math.max(0,nextRoom42(w,t));
  // One renewal cannot yet produce a playable five. Zero minutes in
  // this forecast do not mean that everyone's work is dispensable.
  const short=fixed.length+1<5;
  for(const p of t.roster){
   if(p.young42||p.contract!==1||modWorldMarket.agreement14(w,p)?.summer42)continue;
   const R=modWorldRecruitment,D=modWorldDeals;
   const merit=R.impact42(w,t,p,'next');
   const risk=52*wage(p)/Math.max(1,t.receipts42);
   const priority=merit.gain+merit.bench+merit.share+t.board20.youth*Math.tanh((25-p.age)/4)-risk*t.board20.finance;
   // An expiring foreign contract restarts next season. Compare
   // expiry dates on the same calendar as a summer signing.
   const terms=short||priority>0?D.horizons42(w,t,p,true,{
    contribution:merit.gain+merit.bench+merit.share,pressure:risk
   }):[];
   const elsewhere=(w.expiring42||[]).filter(o=>o.id===p.id&&o.from===t.id).map(o=>{
    const buyer=w.teams[o.to]||employer42(w,o.to);
    return buyer&&expiryCheck42(w,buyer,t,p,o);
   }).filter(x=>x?.deal);
   // A credible alternative raises urgency only to the extent that the
   // job matters and the employer can finance it. No matching of private
   // rival terms. The player independently compares the actual packages.
   const stake=Math.max(0,merit.gain+merit.bench)+Number(merit.vacancy);
   let deal,tooCostly=false;
   for(const years of terms){
    const d=D.proposal(w,t,p,t,years);
    if(!d?.willing)continue;
    const urgency=elsewhere.length?stake/(1+stake)*capacity/(capacity+52*d.weekly+d.fee):0;
    const offer=D.bid42(w,t,p,D.negotiate20(w,t,p,d,{}),p,{renew:true,urgency});
    if(!offer)continue;
    if(offer.fee>t.cash||round(offer.fee+52*offer.weekly)>capacity){tooCostly=true;continue}
    deal=offer;break;
   }
   const rival=elsewhere.reduce((m,o)=>Math.max(m,o.score),-Infinity);
   decisions.set(p,{priority,tooCostly,deal:deal&&D.package42(t,p,deal).score>=rival?deal:null});
  }
  if(!short)continue;
  const room=nextRoom42(w,t),places=5-fixed.length;
  const candidates=t.roster.filter(p=>{
   const d=decisions.get(p)?.deal;
   return d&&d.fee<=t.cash&&round(d.fee+52*d.weekly)<=room;
  });
  if(!candidates.length)continue;
  // Value an open job against the going wage for equivalent quality.
  // Compare only affordable, willing players who prefer these terms.
  const roster=fixed.concat(candidates).sort((a,b)=>a.id.localeCompare(b.id));
  const order=modWorldRecruitment.recruitmentNeed(t,{roster,fatigue:0}).ranked;
  const scarcity=Math.min(1,places/candidates.length);
  for(const {p} of order.filter(x=>decisions.has(x.p)).slice(0,places)){
   const row=decisions.get(p),d=row.deal;
   const rate=w.labour11?.[overall(p)]||modCorePlayers.scale11(overall(p));
   row.priority+=scarcity*Math.log1p(52*rate/(d.fee+52*d.weekly));
  }
 }
 for(const t of employers){
  // Keep the budget independent of birthdays, contract decrements and
  // the order in which the other expiring employees are removed.
  let room=nextRoom42(w,t);
  // Public totals for contracts decided at expiry. A retirement or
  // a pre-contract is a different route and is not a failed renewal.
  const contracts=t.years42.at(-1).contracts={renewed:0,funds:0,notNeeded:0,perspective:0,noDeal:0};
  for(const p of t.roster.slice().sort((a,b)=>(decisions.get(b)?.priority??0)-(decisions.get(a)?.priority??0)||a.id.localeCompare(b.id))){
   if(p.young42)continue;
   // As in the eight pyramids, only a contract effective next
   // season (including a funded renewal) offers job security.
   const row=decisions.get(p),deal=row?.priority>0&&row.deal;
   const cost=deal&&round(deal.fee+52*deal.weekly);
   const renew=!!deal&&deal.fee<=t.cash&&cost<=room;
   if(modWorldDeals.stop12(w,t,p,0,p.contract>1||renew||!!modWorldMarket.agreement14(w,p)?.summer42)){
    if(p.contract>1)room=round(room+52*wage(p));
    // Preserve the final employer and count the same professional exit
    // in the career total as in the detailed retirement register.
    modWorldDeals.retire20(w,p,t);w.retired++;
    t.roster.splice(t.roster.indexOf(p),1);continue;
   }
   // As in the playable leagues, only a continuing employer can
   // provide summer care. A released player recovers independently.
   // An official start before an international transfer belongs to the
   // year just assessed. Keep the dated history, clear the yearly counter.
   p.starts=0;
   modWorldTraining.health21.summer(w,p,p.contract>1||renew?t:null);
   if(p.contract>1){p.contract--;continue}
   if(renew){
    contracts.renewed++;
    room=round(room-cost);
    t.cash=round(t.cash-deal.fee);t.fees42=round(t.fees42+deal.fee);
    modWorldDeals.sign17(p,t,w,{...deal,renew:true});continue;
   }
   // Never pass a newly released player through the just-completed
   // domestic development and retirement pass a second time.
   t.roster.splice(t.roster.indexOf(p),1);
   p.prior20=modWorldDeals.previous42(w,t,p);
   p.prior20.exit42=p.prior20.higher41?'perspective':deal||!row?.deal&&row?.tooCostly?'funds':
    row?.priority<=0?'notNeeded':'noDeal';
   if(!modWorldMarket.agreement14(w,p)?.summer42)contracts[p.prior20.exit42]++;
   modWorldDeals.log20(w,p,'Einde contract',t.id);
   p.contract=0;p.free20=w.year;
   for(const k of ['terms20','week17','young42','mood17','race29','exit20','available20','sellOn'])delete p[k];
   w.free.push(p);
  }
  // Resolve the entire class against the same group of remaining pros.
  const pupils=t.intake14.players,staff=talent29.staff(t,w);
  for(const p of pupils){
   const progress=p.development.at(-1); // finishDepth12 already processed this pupil
   // The school still has the player when it reviews the cohort.
   modWorldTraining.health21.summer(w,p,t);
   const route=talent29.route42(w,t,p,w.year+1,true,progress,staff);
   if(route!=='stay')t.roster.splice(t.roster.indexOf(p),1);
  }
 }
 w.crossBids42=[];
}
// Foreign employers quote a gross asking price. A concession depends
// on the buyer's actual offer, remaining term, current depth and wages.
function quote42(w,t,p,buyer,loan=false,share=1,compare=true){
 const D=modWorldDeals;
 if(!t?.outside42||!t.roster.includes(p)||p.young42||p.loan||!p.contract)return {reason:'Geen lopend profcontract bij deze werkgever.'};
 const group=t.roster.filter(x=>!x.young42);
 const starter=group.filter(x=>overall(x)>overall(p)).length<5;
 const left=group.filter(x=>x!==p).sort((a,b)=>overall(b)-overall(a));
 const scarcity=left.length<5?1:Math.tanh(Math.max(0,overall(p)-overall(left[4]))/9);
 const pressure=Math.max(0,Math.min(t.cash,room42(w,t)))/(1+Math.max(0,t.receipts42));
 const youth=t.board20.youth*Math.tanh((25-p.age)/5);
 const released=modWorldPrices.clause28(p);
 const urgency=t.cash<0||p.available20===w.year||p.mood17?.request==='Transfer';
 const motive=scarcity*(.48+pressure/(1+pressure))+.13*youth+.1*(p.contract-2)+(starter?.15:-.14)-(urgency?.32:0);
 // The guide is a starting point. Losing a starter can require a
 // much more expensive replacement. Offloading a spare contract can
 // instead be worth the full fee to an employer under payroll pressure.
 let ask;
 if(loan)ask=modWorldLoans.loanFee12(w,p,share,false,t,buyer);
 else{
  const owed=wage(p)*52*Math.max(0,p.contract-D.portion11(w));
  const shortfall=Math.max(0,-closing42(w,t));
  const saving=starter?0:Math.min(owed,shortfall)*t.board20.finance;
  const cover=left[4]??left.at(-1);
  const gap=cover?Math.max(0,modCorePlayers.valueFrom(overall(p))-modCorePlayers.valueFrom(overall(cover))):0;
  const exposure=starter?gap*scarcity*t.board20.ambition:0;
  // A second desk can receive a new quote after a real bid. Do
  // not let invalid offers, scouting or today's own offer move it.
  let other=0;
  if(compare)for(const o of w.crossBids42||[]){
   if(o.id!==p.id||o.from!==t.id||o.to===buyer?.id||o.year!==w.year||o.due<w.day||
      o.loan||!o.authorized||o.fee<=other)continue;
   const alternative=w.teams[o.to]||employer42(w,o.to);
   if(alternative&&!check42(w,alternative,t,p,o,false).reason)other=o.fee;
  }
  const proceeds=value(p)*Math.exp(motive)+exposure-saving;
  ask=Math.min(released,Math.max(other,Math.round(proceeds)));
 }
 const delay=modWorldPrices.recent28(w,t,p);
 // Outside employers use the very same estimated dates as in day42.
 // Neither a national selection nor a fictitious match supplies a job.
 const period=loan&&(buyer?.outside42?modWorldCompetitions.leagueDays.some(d=>d>=w.day):
  modWorldLoans.hasLoanFixtures14(w,buyer));
 const reason=loan&&(w.day>26||p.contract<=1||!period)?'Geen resterende huurperiode of onvoldoende contractduur.':
  loan&&!modWorldLoans.canLend29(w,t,p)?(p.injuredUntil>w.day?'De speler is geblesseerd. Huren kan pas na herstel.':'Deze speler kan nu niet verhuurd worden.'):
  (loan&&starter&&scarcity>.25)||delay>.6&&!urgency?'De werkgever wil hem nu behouden.':'';
 return {ask,starter,reason,listed:urgency,release:released};
}
function contract42(w,buyer,seller,p,years=3,role,sign){
 const D=modWorldDeals;
 const owner=p.mood17?.club;
 const expiry=!seller&&w.day>26&&p.contract===1&&!p.young42&&!p.loan&&
  (w.teams[owner]||employer42(w,owner))?.roster.includes(p);
 // By the foreign comparison at year end, playable clubs have already
 // deducted one contract year. Everyone left is available next season.
 const settled=expiry&&!buyer.outside42&&w.finished&&w.abroadClosed42===w.year;
 const q=D.proposal(w,buyer,p,seller,years,role,expiry?'expiry':undefined,settled?new Set():undefined);
 return !q?null:D.negotiate20(w,buyer,p,q,sign==null?{}:{sign28:sign});
}
// A proposal conditional on expiry is neither a registration nor a
// reservation. The player can renew, leave earlier, retire or decline.
// A saved scouting card can still refer to a former registration.
// Neither the federation nor a detached club object owns a contract.
function currentDesk(w,t){
 return !!t&&(t.outside42?employer42(w,t.id):w.teams[t.id])===t;
}
function expiryCheck42(w,buyer,seller,p,bid){
 const D=modWorldDeals,M=modWorldMarket,F=modWorldFinance;
 const no=reason=>({reason});
 if(!currentDesk(w,buyer)||!currentDesk(w,seller)||!seller.outside42||seller===buyer||!seller.roster.includes(p)||p.young42||p.contract!==1||
    p.loan||bid.loan||bid.fee!==0||w.custom||M.agreement14(w,p))return no('Geen aflopend contract bij deze werkgever.');
 if(w.preBids42?.some(x=>x.to===buyer.id&&x.id===p.id))return no('Er ligt al een voorstel voor een voorcontract.');
 if(!(bid.weekly>0&&bid.weekly<=100000)||!Number.isSafeInteger(bid.sign)||bid.sign<0)return no('Controleer je loon en tekengeld.');
 const q=contract42(w,buyer,null,p,bid.years,bid.role,bid.sign);
 if(!q?.willing)return no(q?.reason||'De speler gaat hier niet op in.');
 const reply=D.response42(w,buyer,p,q,bid.weekly);
 if(!reply.agreed)return {reason:'De speler wijst je contractvoorstel af.',salary:reply.counter};
 const deal={...q,weekly:bid.weekly};
 if(buyer.outside42){
  // A conditional free transfer must be able to pass the same cash
  // test as the eventual free offer after the year changes.
  const room=preRoom42(w,buyer);
  if(q.fee>room.cash||room.annual<round(q.fee+52*deal.weekly))return no('Onvoldoende ruimte voor dit contract.');
 }else{
  const permission=M.permitBid11(w,buyer,0,q.fee,deal.weekly);
  if(!permission.ok)return no(permission.reason);
  if(!D.withinOwner21(buyer,0,deal.weekly,w)||buyer.insolvent22)return no('Geen ruimte binnen het mandaat.');
  const review=F.commitment42(w,buyer,p,{fee:q.fee,weekly:deal.weekly,years:q.years,start:end16(w)});
  if(!review.ok)return no(review.reason);
 }
 return {deal,score:D.package42(buyer,p,deal).score,reason:''};
}
// Only proposals a club actually submits are known at this point.
// No private bids, rejected shortlists or guessed bids enter the clock.
function queue42(w,ready,search=false){
 const M=modWorldMarket,buyers=new Map();
 for(const {t,p,deal} of ready)if(deal){
  if(!buyers.has(p.id))buyers.set(p.id,[]);
  buyers.get(p.id).push(t.id);
 }
 for(const {t,p,x} of ready)if(x){
  const live=p&&M.offer(modWorldDeals.office42(w,t)||w,'free',p.id,0,x.years,0,x.role,x.weekly,{sign28:x.sign},buyers.get(p.id));
  M.note(w,t.name+' · '+x.name+(live?' is vrij. Je bod loopt nu op de vrije markt.':p?' is vrij. Controleer je voorwaarden en bied zo nodig opnieuw.':' is niet vrijgekomen. Je voorstel vervalt.'),t.id);
 }
 for(const {t,p,deal} of ready)if(deal){
  const start=w.tenders28?.length||0;
  M.hold28(w,t,{seller:null,p,fee:0,deal},true,buyers.get(p.id));
  // Today's foreign search precedes domestic scouting. Its fresh bids
  // may compete immediately but cannot prompt an extra round of calls.
  if(search&&w.tenders28?.length>start)w.tenders28[start].searchDay42=w.day;
 }
}
function activate42(w){
 const items=w.expiring42||[];
 if(!items.length||w.finished||w.day!==0||!items.some(x=>x.year<w.year))return;
 const M=modWorldMarket,D=modWorldDeals,ready=[];
 w.expiring42=items.filter(x=>x.year===w.year);
 // No club may close a bid immediately just because its application
 // is visited first. The ordinary free-agent queue decides at day end.
 for(const x of items.filter(x=>x.year===w.year-1).sort((a,b)=>a.id.localeCompare(b.id)||a.to.localeCompare(b.to))){
  const t=w.teams[x.to]||employer42(w,x.to);
  if(!t)continue;
  const p=w.free.find(p=>p.id===x.id&&p.prior20?.club===x.from);
  if(D.controls42(w,t))ready.push({t,p,x});
  else if(p){
   const q=contract42(w,t,null,p,x.years,x.role,x.sign);
   const bid=q?.willing&&{year:w.year,owner:'free',id:p.id,buyer:t.id,fee:0,sellOn:0,deal:{...q,weekly:x.weekly},due:0,until:end16(w)};
   if(bid&&M.tender28(w,bid))ready.push({t,p,deal:bid.deal});
  }
 }
 queue42(w,ready);
}
function check42(w,buyer,seller,p,bid,compare=true){
 const D=modWorldDeals,M=modWorldMarket,L=modWorldLoans,R=modWorldRecruitment;
 const {fee,loan=false,share=1}=bid;
 const no=reason=>({reason});
 if(!currentDesk(w,buyer)||!currentDesk(w,seller)||!p||!seller.roster.includes(p)||buyer===seller||!seller.outside42&&!buyer.outside42||
    p.young42||p.loan||M.agreement14(w,p)||!p.contract||w.custom||!M.windowOpen(w)||w.finished)return no('Overstap is nu niet mogelijk.');
 if(loan&&seller.outside42&&buyer.outside42&&(
    loan!==true||bid.years!=null&&bid.years!==1||bid.sign!=null&&bid.sign!==0||
    bid.weekly!=null&&bid.weekly!==wage(p)*share||bid.option!=null||bid.must28||bid.purchase42||
    bid.agreed17||bid.pact27||bid.end42!=null))return no('Alleen huur tot de seizoensafsluiting zonder koop- of terughaalrecht.');
 if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(fee*1000))return no('Controleer de vergoeding.');
 let q,refusal=false;
 if(seller.outside42){
  if(!buyer.outside42&&(L.availablePlaces(w,buyer)<=0||buyer.insolvent22))return no('Er is geen vrije plaats.');
  const ask=quote42(w,seller,p,buyer,loan,share,compare);
  if(ask.reason&&(loan||fee<ask.release))return no(ask.reason);
  const relief=loan?share*wage(p)*52*(1-D.portion11(w)):0;
  const flexibility=(.05+seller.board20.risk*.17+(ask.listed?.14:0))/(1+Number(ask.starter));
  const floor=Math.round(ask.ask*(1-flexibility));
  if(fee<floor)return {reason:'De werkgever wijst de vergoeding af.',counter:fee+relief>=floor*.65?ask.ask:undefined};
  if(loan){
   // currentDesk validated both employers. quote42 checks current
   // availability again when deciding the bid, for either borrower.
   if(![0,.5,.75,1].includes(share))return no('Controleer het loonaandeel.');
   const intent=D.proposal(w,buyer,p,seller,2,undefined,'loan');
   if(!intent?.willing)return no(intent?.reason||'De speler kiest niet voor deze huur.');
   const route=L.pathway42(w,seller,buyer,p);
   const away=R.minutes42(w,buyer,p,undefined,'now');
   if(!away.games||!route.willing)return no(route.reason||'Geen verwachte wedstrijden in deze huurperiode.');
   // No minutes, development or salary relief for the employer? A loan
   // must at least compensate for the actual use surrendered.
   const salary=wage(p)*52*(1-D.portion11(w));
   const service=Math.max(0,-route.prospect)*seller.board20.youth+Math.max(0,-route.gain)*seller.board20.ambition;
   if(fee+relief<salary*service)return no('Het verlies aan inzet en begeleiding weegt voor de verhuurder zwaarder.');
   q={lease44:true,weekly:wage(p)*share,years:1,fee:0,role:away.role,share42:route.away,home:route.home,benefit42:route.player,options20:{}};
  }
 }else{
  if(!buyer.outside42||!D.canRelease11(w,seller,p))return no('Geen toestemming voor vertrek.');
  if(loan){
   if(w.day>26||p.contract<2||!L.canLend29(w,seller,p))return no('Geen volledig huurseizoen met doorlopend contract.');
   if(![0,.5,.75,1].includes(share))return no('Controleer het loonaandeel.');
   const route=L.pathway42(w,seller,buyer,p);
   const intent=D.proposal(w,buyer,p,seller,2,undefined,'loan');
   if(!intent?.willing||!route.willing||!(route.minutesAway>0))
    return no(intent?.reason||route.reason||'Geen uitzicht op inzet bij deze werkgever.');
   const ask=L.loanFee12(w,p,share,false,seller,buyer,{pathway:route});
   if(fee<ask)return {reason:'De club vraagt een hogere huursom.',counter:ask};
   // These contracts have no recall or minutes guarantee. Price the
   // actual loan for the lender, without pretending to sell the player.
   if(!D.controls42(w,seller)){
    const terms={rights:0,goal:0,fee28:fee,refund42:'none'};
    const pact=L.offer27(w,seller,buyer,p,share,false,terms,2);
    if(!pact.ok)return no(pact.reason);
   }
   q={lease44:true,weekly:wage(p)*share,years:1,fee:0,role:intent.role,
    share42:route.away,home:route.home,benefit42:route.player,options20:{}};
  }else if(!D.controls42(w,seller)){
   const current=M.feeRace42(w,seller,p,buyer,modWorldPrices.acceptance28(w,seller,p,buyer,{}),fee);
   if(fee<modWorldPrices.clause28(p)){
    const promised=modWorldPrices.promised42(w,seller,p,buyer);
    if(!D.sellerOpen11(w,seller,p,buyer)||current.replace&&!promised)return no('De club houdt de speler.');
    // A club open to negotiation can communicate its asking price
    // without disclosing the private minimum to the international desk.
    if(modWorldPrices.rejectOpening49(seller,fee,current))return no('De verkoper vindt het bod te laag.');
    if(fee<current.min)return {reason:'De club vraagt een hogere vergoeding.',counter:current.ask};
    // A sporting promise only breaks once the bidder and player can
    // actually complete the proposed move. Preserve the checks below.
    if(!promised&&D.deliveryRisk46(w,seller,p,buyer,fee))return no('De club houdt de speler.');
    refusal=modWorldPrices.refusesStep42(w,seller,p,buyer,fee,current);
   }
  }
 }
 if(!loan){
  q=contract42(w,buyer,seller,p,bid.years,bid.role,bid.sign);
  if(!q?.willing)return no(q?.reason||'Controleer de contractvoorwaarden.');
  const reply=D.response42(w,buyer,p,q,bid.weekly);
  if(!reply.agreed)return {reason:'De speler wijst de voorwaarden af.',salary:reply.counter};
  q.weekly=bid.weekly;
 }
 if(buyer.outside42){
  if(!canHire42(w,buyer,q,fee))return no('De buitenlandse werkgever heeft onvoldoende ruimte.');
 }else{
  const permission=M.permitBid11(w,buyer,fee,q.fee,q.weekly);
  if(!permission.ok)return no(permission.reason);
  if(!D.withinOwner21(buyer,fee,q.weekly,w))return no('Het mandaat van de eigenaar is ontoereikend.');
  const review=modWorldFinance.commitment42(w,buyer,p,{fee:fee+q.fee,weekly:q.weekly,years:q.years,loan,share});
  if(!review.ok)return no(review.reason);
 }
 // No consequences from an enquiry. Only the bidding desk can record
 // a refusal, and only after the player and the financier agreed.
 if(refusal)return {reason:'De club houdt de speler.',declinedStep42:true};
 // The parent continues to pay the contracted salary in every scenario.
 // Its absolute size is not an incentive to prefer a temporary move.
 const score=loan?q.benefit42:D.package42(buyer,p,q).score;
 return {deal:q,score,reason:''};
}
function answerDate(w,seller,p,loan=false){
 const local=!seller.outside42&&!loan?modWorldMarket.decision42(w,seller.id,p.id):null;
 return local??w.crossBids42?.find(x=>x.id===p.id&&x.from===seller.id&&x.year===w.year&&x.due>=w.day)?.due??Math.min(w.day+1+Math.round(modWorldDeals.persona20(p).patience*2),w.day<=26?26:end16(w));
}
function submit42(w,buyer,seller,p,bid){
 return submitRequest44(w,buyer,seller,p,bid,false);
}
function submitRequest44(w,buyer,seller,p,bid,parentProposal){
 if(!modWorldDeals.validOffice49(w))return {reason:'Je bent niet meer bevoegd om voor deze club een bod uit te brengen.'};
 const D=modWorldDeals;
 w=D.world42(w);
 if(bid.expiry){
  if(w.finished||w.day<=26)return {reason:'Benader de speler na de eerste transferperiode.'};
  const check=expiryCheck42(w,buyer,seller,p,bid);
  if(check.reason)return check;
  const list=w.expiring42??=[];
  const item={id:p.id,name:p.name,from:seller.id,to:buyer.id,fee:0,weekly:bid.weekly,sign:bid.sign,role:bid.role,years:bid.years,
   year:w.year,day:w.day,expiry:true};
  const index=list.findIndex(x=>x.to===item.to&&x.id===item.id);
  if(index<0)list.push(item);else list[index]=item;
  return {expiry:true,reason:''};
 }
 const check=check42(w,buyer,seller,p,bid);
 if(check.declinedStep42)D.declinedStep42(w,seller,p,buyer,bid.fee);
 if(check.reason)return check;
 const list=w.crossBids42??=[];
 // A contract acquired in the meantime belongs to the new employer.
 // A stale request to a former employer cannot shorten its decision day.
 const due=answerDate(w,seller,p,bid.loan);
 const item={id:p.id,from:seller.id,to:buyer.id,due,year:w.year,day:w.day,fee:bid.fee,weekly:check.deal.weekly,sign:check.deal.fee,
  years:check.deal.years,role:check.deal.role,loan:!!bid.loan,share:bid.share??1,
  authorized:!D.controls42(w,seller)||parentProposal&&!!bid.loan||!bid.loan&&bid.fee>=modWorldPrices.clause28(p)};
 const old=list.findIndex(x=>x.id===p.id&&x.to===buyer.id);
 if(old<0)list.push(item);else list[old]=item;
 if(!item.authorized){
  modWorldMarket.note(w,seller.name+' · '+buyer.name+' biedt '+modWorldMarket.cash(item.fee)+' voor '+p.name+'. Beslis bij Transfers vóór het einde van dag '+due+'.',seller.id);w.alert16||='transfer';
 }
 return {due,reason:''};
}
function decide42(w,id,to,accept){
 if(!modWorldDeals.validOffice49(w))return false;
 const club=w.club;
 w=modWorldDeals.world42(w);
 if(accept==='expiry'){
  const pos=w.expiring42?.findIndex(x=>x.id===id&&x.to===to&&x.to===club&&x.year===w.year);
  if(!(pos>=0)||!modWorldDeals.controls42(w,club))return false;
  w.expiring42.splice(pos,1);return true;
 }
 const i=w.crossBids42?.findIndex(x=>x.id===id&&x.to===to&&[x.from,x.to].includes(club)&&x.due>=w.day);
 if(!(i>=0)||!modWorldDeals.controls42(w,club))return false;
 const offer=w.crossBids42[i];
 if(accept){
  const seller=w.teams[offer.from],p=seller?.roster.find(x=>x.id===id);
  if(offer.from!==club||offer.year!==w.year||w.finished||!modWorldMarket.windowOpen(w)||!modWorldDeals.canRelease11(w,seller,p))return false;
 }
 if(offer.from===club&&!offer.loan){
  const seller=w.teams[club],buyer=employer42(w,to),p=seller?.roster.find(x=>x.id===id);
  if(p&&offer.fee>=modWorldPrices.clause28(p))return false;
  if(!accept&&!offer.authorized&&offer.year===w.year&&modWorldPrices.promised42(w,seller,p,buyer)&&
     check42(w,buyer,seller,p,offer).deal)modWorldDeals.declinedStep42(w,seller,p,buyer,offer.fee);
 }
 if(!accept)w.crossBids42.splice(i,1);
 else if(offer.from===club)offer.authorized=true;
 else return false;
 return true;
}
function settle42(w){
 const D=modWorldDeals,R=modWorldRecruitment,F=modWorldFinance;
 if(!w.crossBids42?.length)return;
 // The last local counter may have been answered just before closing.
 // Compare it before removing a valid alternative from the common market.
 if(w.crossBids42.some(x=>x.authorized&&!x.loan&&x.due<=w.day&&x.year===w.year&&w.teams[x.from]&&
    w.tenders28?.some(y=>y.id===x.id&&y.owner===x.from&&y.due<=w.day)))modWorldMarket.resolve28(w,true);
 const eligible=w.crossBids42.filter(x=>x.due<=w.day&&x.year===w.year);
 w.crossBids42=w.crossBids42.filter(x=>x.due>w.day&&x.year===w.year);
 for(const id of [...new Set(eligible.map(x=>x.id))].sort()){
  const items=eligible.filter(o=>o.id===id);
  // A prior bid and a new one can mature together after a resale.
  // Only the current registration can be delivered, in either order.
  const seller=items.map(o=>w.teams[o.from]||employer42(w,o.from)).find(t=>t?.roster.some(x=>x.id===id));
  const p=seller?.roster.find(x=>x.id===id);
  const refused=[];
  const bids=items.flatMap(o=>{
   if(!o.authorized||!p||o.from!==seller.id)return [];
   const buyer=w.teams[o.to]||employer42(w,o.to);
   const q=modWorldAbroad.check42(w,buyer,seller,p,o);
   if(q.declinedStep42)refused.push({buyer,o});
   return q.reason?[]:[{buyer,o,...q}];
  });
  const tie=x=>hash([w.seed,w.year,id,x.o.to,'keuze'].join('/'));
  bids.sort((a,b)=>b.score-a.score||b.o.fee-a.o.fee||tie(a)-tie(b));
  const winner=bids[0];
  for(const x of items)if(x!==winner?.o&&D.controls42(w,x.to))modWorldMarket.clock346.transfer(w,'Internationaal bod vervallen · '+(p?.name||id)+' · gewijzigde dekking, voorwaarden of een ander aanbod.',x.to);
  if(!winner){
   for(const {buyer,o} of refused)D.declinedStep42(w,seller,p,buyer,o.fee);
   continue;
  }
  const {buyer,o,deal}=winner,t=buyer.outside42?seller:buyer,ext=seller.outside42?seller:buyer;
  modWorldInternational.return21(w);
  if(!t.outside42)modWorldCareer.recover(w,t);
  const old=wage(p),fee=o.fee;
  if(!o.loan&&p.terms20?.step42===true)D.keptStep42(w,seller,buyer,p);
  seller.roster.splice(seller.roster.indexOf(p),1);
  modWorldMarket.cashDay44(w,buyer,fee+deal.fee,seller);
  seller.cash=round(seller.cash+fee);buyer.cash=round(buyer.cash-fee-deal.fee);
  if(buyer.outside42)buyer.fees42=round((buyer.fees42||0)+deal.fee);
  else if(deal.fee)F.flow(buyer,'fees',deal.fee);
  if(o.loan){
   if(seller.outside42)(seller.outgoing42??=[]).push({id:p.id,weekly:old,share:o.share,start:w.day});
   else D.relations21.exit(w,seller,p,true);
   p.loan={owner:seller.id,year:w.year,start:w.day,share:o.share,fee,option:null,outside42:true,homeRole42:p.mood17?.role,
    ...(buyer.outside42?{abroad44:true,paused17:p.mood17}:{})};
   // No simulated fixtures or early recall at a foreign destination.
   if(!seller.outside42)D.relations21.placement49(w,seller,p,true);
   D.reset17(p,deal.role,buyer.id,w.year);
   D.cycle12(w,p).loan=buyer.id;
  }else{
   F.splitPastWages(w,seller,old,buyer,deal.weekly);
   D.sign17(p,buyer,w,deal);
  }
  buyer.roster.push(p);
  modWorldMarket.lost14(w,p,buyer);
  D.recordDeal(w,p,seller.id,buyer.id,fee,o.loan?'Huur':'Transfer');
  if(o.loan)modWorldLoans.loanChange22(w);else w.moves++;
  R.invalidate14(seller);R.invalidate14(buyer);
  if(t.pending22)modWorldCompetitions.enrol22(w,t);
  (w.foreignFlows42??=[]).push({year:w.year,day:w.day,id:p.id,club:t.outside42?null:t.id,external:ext.id,
   from:seller.id,to:buyer.id,age:p.age,weekly:deal.weekly,years:deal.years,role:deal.role,price:fee,
   fee:t.outside42?0:seller===ext?-fee:fee,signing:deal.fee,loan:o.loan,share:o.loan?o.share:0});
  if(D.controls42(w,t))modWorldMarket.clock346.transfer(w,p.name+' · '+seller.name+' → '+buyer.name+' · '+modWorldMarket.cash(fee),t.id);
 }
}
// The same five places may be shared by six credible professionals or
// surrounded by expensive reserves with no realistic route to the pitch.
// Estimate cover from the concentration of the club's own playing shares.
// This forecast never books a minute or peeks at another club's players.
function marketPlan42(w,t,budget=room42(w,t)){
 const R=modWorldRecruitment,plan=R.plans14(w,t);
 const roster=t.roster.filter(p=>!p.young42);
 const healthy=roster.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day));
 const shares=R.allocation42(t,healthy,0,t.board20.youth);
 const expected=healthy.length<5?healthy.length:25/shares.reduce((s,x)=>s+x.share*x.share,0);
 const pressure=5+2*plan.rotation-expected;
 // A return is available next season only while under contract. Do not
 // credit a future signing for an expression of interest in a free agent.
 const secured42=R.externalFuture42(w,t);
 const departing42=w.summer42?.length?new Set(modWorldMarket.summers42(w,t).outgoing.map(x=>x.id)):null;
 const depth={roster,plan,available:healthy.length,expected,pressure,workload:0,fatigue:0,secured42,departing42,
  wageRoom:Math.min(t.receipts42-tuition(t),budget)/52};
 const need=R.recruitmentNeed(t,depth);
 const means=budget/(budget+modCorePlayers.valueFrom(need.q)+52*modCorePlayers.scale11(need.q));
 const threat=Math.max(0,pressure)+Math.log1p(need.exposure)*plan.insight;
 const initiative=1+means*(plan.ambition+threat);
 const search=budget>0?initiative/(initiative+Math.max(0,healthy.length-4)):0;
 const urgency=means*threat/(1+threat);
 return {need,plan,budget,search,urgency};
}
// Public leads compete for a scout's time. A chance introduction remains
// possible for any player. A private estimate follows only after contact.
function lead42(w,t,pool,r,seen,desk){
 const R=modWorldRecruitment,{plan,budget}=desk;
 let choice=pool[Math.floor(r()*pool.length)];
 if(r()>plan.insight)return choice;
 let best=-Infinity;
 const contacts=1+t.facilities.scouting;
 for(let j=0;j<=contacts;j++){
  const row=j?pool[Math.floor(r()*pool.length)]:choice;
  const {p,seller}=row;
  if(seller===t||seen.has(p.id)||!R.known42(w,t,p,seller))continue;
  const signal=R.signal42(w,p,seller);
  const expiry=seller&&(modWorldMarket.preOpen42(w,p)||seller.outside42&&p.contract===1&&w.day>26);
  const money=52*modCorePlayers.scale11(signal)+(seller&&!expiry?modCorePlayers.valueFrom(signal):0);
  const lead=signal-10*Math.log1p(money/budget)+plan.youth*(25-p.age);
  if(lead>best){best=lead;choice=row}
 }
 return choice;
}
// Quantify how much more of the cash reserve this commitment may use.
// Existing wages fall away on expiry. Receipts beyond this season are
// an estimate, never a new inflow or a mandate to spend the surplus.
function hireCost42(t,desk,d,fee,start=0){
 const annual=52*d.weekly,now=fee+d.fee+annual;
 let extra=0;
 for(let year=1;year<d.years;year++){
  let due=0;
  for(const p of desk.need.next)if(p.contract>year+start)due+=52*wage(p);
  extra+=Math.max(0,annual-Math.max(0,t.receipts42-tuition(t,true)-due));
 }
 const {plan,budget}=desk;
 return (now*(1+plan.finance)+extra*(1-plan.risk)*plan.insight)/budget;
}
// Both an introduction by the parent and the foreign desk's own search
// use its scouting estimate and current resources. Compare a season's
// services with existing alternatives without valuing resale rights.
function rental44(w,t,seller,p,desk,report,shares=[0,.5,.75,1]){
 if(!t?.outside42||!seller||seller===t||w.day>26||p.contract<2||!modWorldLoans.canLend29(w,seller,p))return;
 const R=modWorldRecruitment,L=modWorldLoans;
 const before=w.preBids42?.filter(o=>o.to===t.id)||[];
 const held=before.reduce((n,o)=>n+o.sign,0),promised=before.reduce((n,o)=>n+o.weekly,0);
 desk??=marketPlan42(w,t,room42(w,t)-held);
 if(!(desk.budget>0))return;
 report??=R.report9(w,t,p,undefined,true);
 const fit=R.recruitScore({...t,roster:desk.need.players},report,0,desk.need,true);
 if(!(fit>0))return;
 const path=L.pathway42(w,seller,t,p);
 if(!path.willing||!(path.minutesAway>0))return;
 let best;
 for(const share of shares){
  const fee=L.loanFee12(w,p,share,false,seller,t,{pathway:path});
  const bid={loan:true,share,fee};
  const reply=check42(w,t,seller,p,bid);
  if(!reply.deal||!canHire42(w,t,reply.deal,fee,held,promised))continue;
  const cost=fee+reply.deal.weekly*52*(1-modWorldDeals.portion11(w));
  const score=fit-(1+desk.plan.finance)*cost/desk.budget;
  if(score>(best?.score??0))best={seller,p,bid,fee,score,deal:reply.deal,t};
 }
 return best;
}
function contacts44(w,seller,p,share){
 if(!modWorldDeals.controls42(w,seller)||!seller?.roster.includes(p)||![0,.5,.75,1].includes(share))return [];
 return schools42(w).filter(t=>!w.crossBids42?.some(x=>x.to===t.id)&&!w.tenders28?.some(x=>x.buyer===t.id))
  .map(t=>rental44(w,t,seller,p,null,null,[share])).filter(Boolean).sort((a,b)=>a.t.name.localeCompare(b.t.name));
}
function lend44(w,seller,p,share,to){
 const proposal=contacts44(w,seller,p,share).find(x=>x.t.id===to);
 if(!proposal)return false;
 const result=submitRequest44(w,proposal.t,seller,p,proposal.bid,true);
 return !result.reason;
}
// External employers contact a rotating set of players. Search uses the
// same reports as a playable desk. They have no guaranteed takers.
function buyers42(w){
 if(w.custom||w.finished)return;
 const R=modWorldRecruitment,D=modWorldDeals,open=modWorldMarket.windowOpen(w);
 const schools=schools42(w).sort((a,b)=>a.id.localeCompare(b.id)),desks=[];
 // Outside a transfer window a professional in any country can
 // discuss a summer contract when the same legal period has opened.
 // The older, conditional expression of interest remains available.
 const clubs=[...Object.values(w.teams),...schools];
 const pool=w.free.filter(p=>!modWorldMarket.agreement14(w,p)).map(p=>({seller:null,p}));
 for(const seller of clubs)if(!seller.insolvent22)for(const p of seller.roster){
  if(p.young42||p.loan||!(p.contract>0)||modWorldMarket.agreement14(w,p))continue;
  if(!open&&!(seller.outside42&&p.contract===1)&&!modWorldMarket.preOpen42(w,p))continue;
  pool.push({seller,p});
 }
 pool.sort((a,b)=>a.p.id.localeCompare(b.p.id));
 const available=new Map(pool.map(row=>[row.p.id,row]));
 const messages=R.responses42(w,true);
 for(const t of schools){
  if(t.mission29||t.scouts42?.length)talent29.reviewAI(w,t);
  const r=random(hash([w.seed,w.year,w.day,t.id,'scout'].join('/')));
  if(w.crossBids42?.some(x=>x.to===t.id)||w.tenders28?.some(x=>x.buyer===t.id))continue;
  const pending=w.preBids42?.filter(x=>x.to===t.id)||[];
  const held=pending.reduce((n,x)=>n+x.sign,0),futurePay=pending.reduce((n,x)=>n+x.weekly,0);
  const budget=room42(w,t)-held;
  const cash=t.cash-held,weeks=52*(1-D.portion11(w));
  if(budget<=0)continue;
  const desk=marketPlan42(w,t,budget);
  const search=r()<=desk.search;
  const calls=(messages.get(t.id)||[]).map(p=>available.get(p.id)).filter(Boolean);
  if(!search&&!calls.length)continue;
  const {need,plan,urgency}=desk,options=[];
  const club={...t,roster:need.players};
  const contacts=2+t.facilities.scouting;
  const reports=Object.entries(t.eyes29||{}).filter(([id,x])=>x[0]===w.year&&available.has(id));
  const seen=new Set(pending.map(x=>x.id));
  let target;
  for(let i=0;i<calls.length+(search?contacts:0)&&pool.length;i++){
   const {seller,p}=calls[i]||(i===calls.length&&reports.length?
    available.get(reports[Math.floor(r()*reports.length)][0]):lead42(w,t,pool,r,seen,desk));
   if(seller===t||seen.has(p.id))continue;
   seen.add(p.id);
   const report=R.report9(w,t,p),fit=R.recruitScore(club,report,0,need);
   if(seller&&modWorldMarket.preOpen42(w,p)){
    const early=R.preCandidate42(w,t,seller,p,report,need,{held,futurePay});
    if(early)options.push({...early,score:early.fit});
   }
   // A player's public record may warrant following him. The
   // subsequent bid still has to pass the desk's own full assessment.
   if(!seller||search&&open)modWorldPrices.follow28(w,t,p,plan,fit,need.attr);
   if(search&&seller&&open&&w.day<=26){
    const loan=rental44(w,t,seller,p,desk,{...report,potential:overall(report)});
    if(loan)options.push(loan);
   }
   if((seller&&!search&&!open)||!(fit>0))continue;
   const years=D.horizons42(w,t,report,w.day>=164)[0];
   const negotiation={urgency:urgency*fit/(1+fit)};
   if(!seller){
    const q=contract42(w,t,null,p,years),deal=D.bid42(w,t,p,q,report,negotiation);
    if(deal&&canHire42(w,t,deal,0,held,futurePay))
     options.push({seller:null,p,deal,fee:0,score:fit-hireCost42(t,desk,deal,0)});
    continue;
   }
   if(!talent29.prior(w,t,p)&&(!target||fit>target.fit))target={seller,p,reserve:0,fee:0,fit};
   if(seller.outside42&&p.contract===1&&w.day>26){
    const future=modWorldAbroad.expiryCandidate42(w,t,seller,p,report,fit,plan,0,need);
    if(future)options.push({...future,score:future.fit});
   }
   if(!open)continue;
   // Use the ordinary scout assessment and own replacement plans. A
   // player's published valuation is neither a mandate nor a maximum.
   const ceiling=Math.max(0,Math.min(Math.floor(cash),Math.floor(budget-weeks*report.week17),
    modWorldPrices.ceiling28(w,t,report,need.depth,need)));
   const request=D.controls42(w,seller)?modWorldPrices.humanDemand49(w,t,seller,p,report).ask:
    Math.min(modWorldPrices.clause28(p),modWorldPrices.publicAsk42(w,seller,p,t)??
     (seller.outside42?quote42(w,seller,p,t):modWorldPrices.terms28(w,seller,p,0,t)).ask);
   const fee=modWorldPrices.openingFee42(w,t,p,seller,report,need.depth,request,ceiling).fee;
   if(!fee&&request>0)continue;
   const q=contract42(w,t,seller,p,years);
   const deal=D.bid42(w,t,p,q,report,negotiation);
   if(deal&&canHire42(w,t,deal,fee,held,futurePay)){
    const score=fit-hireCost42(t,desk,deal,fee);
    const room=Math.min(cash,budget-weeks*deal.weekly)-deal.fee;
    // A counter must still pass the original financial and sporting case.
    const limit=Math.min(ceiling,room,fee+score*budget/(1+plan.finance));
    options.push({seller,p,deal,fee,ceiling:limit,score});
   }
  }
  desks.push({t,options,target,plan});
 }
 // Everyone evaluates the same market before a rival can submit. An
 // immediate decision still compares all offers made on that day.
 const ready=[];
 for(const {t,options,target,plan} of desks){
  for(const x of options.sort((a,b)=>b.score-a.score)){
   if(x.score<=0)break;
   if(!x.seller){
    ready.push({t,p:x.p,deal:x.deal});
    break;
   }
   const bid=x.bid||{...x.deal,fee:x.fee,sign:x.deal.fee};
   const result=x.pre42?modWorldMarket.preBid42(w,t,x.seller,x.p,bid):modWorldAbroad.submit42(w,t,x.seller,x.p,bid);
   if(!result.reason)break;
   if(result.counter>bid.fee&&result.counter<=x.ceiling&&
      !modWorldAbroad.submit42(w,t,x.seller,x.p,{...bid,fee:result.counter}).reason)break;
  }
  if(target&&!options.some(x=>x.p===target.p))talent29.aiObserve(w,t,target,plan);
 }
 modWorldListings.delivered49(w,true);
 queue42(w,ready.filter(({t,deal})=>canHire42(w,t,deal)),true);
}
function expiryCandidate42(w,t,seller,p,report,fit,policy,reserve,need,pledges){
 if(w.day<=26||p.contract!==1||p.loan||p.young42||modWorldMarket.agreement14(w,p)||w.preBids42?.some(o=>o.to===t.id&&o.id===p.id)||w.expiring42?.some(o=>o.to===t.id&&o.id===p.id))return;
 const D=modWorldDeals,years=D.horizons42(w,t,report,true)[0];
 const q=contract42(w,t,null,p,years);
 const deal=q?.willing&&D.bid42(w,t,p,q,report);
 if(!deal||deal.fee+reserve>(t.outside42?t.cash:modWorldFinance.bridgeRoom44(w,t,0,deal.fee+reserve)))return;
 const bid={expiry:true,fee:0,years:deal.years,role:deal.role,weekly:deal.weekly,sign:deal.fee};
 const answer=expiryCheck42(w,t,seller,p,bid);
 if(answer.reason)return;
 const wait=(end16(w)-w.day)/end16(w);
 if(!t.outside42){
  const R=modWorldRecruitment;
  need??=R.recruitmentNeed(t,R.view14(w,t));
  const grade=R.strategy42(w,t,report,need,fit-wait*(1+policy.ambition),{...pledges,fee:0,deal:answer.deal,start:end16(w)});
  if(grade.score>0)return {seller,p,fee:0,deal:answer.deal,reserve,bid,fit:grade.score};
  return;
 }
 const budget=preRoom42(w,t).annual-reserve;
 if(budget<=0)return;
 const desk={need:need||marketPlan42(w,t,budget).need,plan:policy,budget};
 return {seller,p,fee:0,deal,reserve,bid,fit:fit-hireCost42(t,desk,deal,0,1)-wait*(1+policy.ambition)};
}
function candidate42(w,t,seller,p,report,need,fit,policy,reserve,pledges){
 const D=modWorldDeals,R=modWorldRecruitment;
 const d=need.depth;
 const limit=modWorldPrices.ceiling28(w,t,report,d,need);
 const quote=quote42(w,seller,p,t);
 const urgency=modWorldPrices.urgency28(w,d);
 const price=modWorldPrices.openingFee42(w,t,p,seller,report,d,quote.ask,limit).fee;
 const cash=R.spending44(t,d,w)-reserve-modWorldFinance.dueNow42(w,t);
 const weeks=need.build?.weeks??0;
 let best;
 if((!quote.reason||price>=quote.release)&&(price>0||quote.ask===0)&&price<=cash){
  const years=D.horizons42(w,t,report,w.day>=164)[0];
  const q=contract42(w,t,seller,p,years);
  const deal=D.bid42(w,t,p,q,report,{urgency});
  if(deal&&deal.fee+price+weeks*deal.weekly<=cash){
   const bid={fee:price,years,role:deal.role,weekly:deal.weekly,sign:deal.fee};
   let result=check42(w,t,seller,p,bid);
   if(result.counter>price&&result.counter<=limit&&result.counter+deal.fee+weeks*deal.weekly<=cash){
    bid.fee=result.counter;
    result=check42(w,t,seller,p,bid);
   }
   if(!result.reason&&!t.outside42){
    const grade=R.strategy42(w,t,report,need,fit,{...pledges,fee:bid.fee,deal:result.deal});
    if(grade.score>0)best={seller,p,fee:bid.fee,deal:result.deal,reserve,bid,fit:grade.score};
   }else if(!result.reason){
    const costs=bid.fee+deal.fee+52*deal.weekly;
    best={seller,p,fee:bid.fee,deal,reserve,bid,fit:fit-(1+policy.finance)*costs/Math.max(1,cash)};
   }
  }
 }
 if(w.day<=26&&p.contract>1&&R.minutes42(w,t,report,null,'now').games){
  let review;
  for(const share of [0,.5,.75,1]){
   const loan=quote42(w,seller,p,t,true,share);
   if(loan.reason||loan.ask>cash)continue;
   const bid={fee:loan.ask,loan:true,share};
   const q=check42(w,t,seller,p,bid);
   if(q.reason||loan.ask+weeks*q.deal.weekly>cash)continue;
   // Only the employer is abroad. The borrower still has the same
   // scout, other targets, payroll and opportunities for its own bench.
   // There is no domestic partnership, recall right or purchase option.
   const L=modWorldLoans;
   review??={...L.borrower49(w,t,p,report),depth:d,need,held:reserve,
    heldBids:pledges?.held,heldPay:pledges?.heldPay,delayedPay:pledges?.delayedPay,school:pledges?.school};
   const fit=L.tenant42(w,t,p,{priority:0},bid,review).score;
   if(fit>(best?.fit??0))best={seller,p,fee:loan.ask,deal:q.deal,reserve,bid,fit};
  }
 }
 return best;
}
// Free agents can compete on the same tender as a local buyer without
// a transfer fee. Only the employer pays the signing fee and wages.
function freeOffer42(w,t,p,x){
 if(!t?.outside42||x.owner!=='free'||x.fee!==0||!p||p.loan||modWorldMarket.agreement14(w,p)||w.finished||!x.deal||w.year!==x.year||w.day>x.until)return;
 const D=modWorldDeals,d=x.deal;
 if(!(d.weekly>0&&d.weekly<=100000)||!Number.isSafeInteger(d.fee)||d.fee<0||!canHire42(w,t,d))return;
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,d.years,d.role,'standalone'),{sign28:d.fee});
 // This is a valuation of an existing bid, not a new conversation.
 // A stale offer below the floor is ineligible. Asking the agent for a
 // counter here would cause two such bids to re-evaluate one another.
 if(!q?.willing||!(d.weekly>=q.minimum))return;
 const best={seller:null,p,fee:0,deal:{...q,weekly:d.weekly}};
 return {buyer:t,best,score:modWorldRecruitment.preference9(t,best),row:x};
}
function signFree42(w,t,p,deal){
 if(!w.free.includes(p)||modWorldMarket.agreement14(w,p)||!t.outside42||!canHire42(w,t,deal))return false;
 w.free.splice(w.free.indexOf(p),1);
 t.cash=round(t.cash-deal.fee);t.fees42=round((t.fees42||0)+deal.fee);
 modWorldFinance.splitPastWages(w,null,0,t,deal.weekly);
 modWorldDeals.sign17(p,t,w,deal);t.roster.push(p);
 modWorldDeals.recordDeal(w,p,'free',t.id,0,'Transfervrij');
 w.moves++;modWorldMarket.lost14(w,p,t);return true;
}
return {answerDate,tuition,payroll42,rental44,contacts44,lend44,returnBorrowed44,loanWages42,canHire42,preRoom42,hireCost42,marketPlan42,check42,expiryCandidate42,activate42,foundation42,signFree42,freeOffer42,candidate42,buyers42,contract42,close42,quote42,submit42,settle42,decide42,schools42,employer42,open42,migrate42,class42,room42,signYouth42,return42,day42};
})();
