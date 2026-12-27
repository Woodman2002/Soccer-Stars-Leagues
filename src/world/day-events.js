// world/day-events.js
const modWorldDayEvents=(()=>{
const {random,hash}=modCoreRandom;
const {overall,value}=modCorePlayers;
// Personal programmes use the same seven available sessions, fees and
// medical checks regardless of the identity of the coach. Coaches review
// their individual work once a week, staggered across the calendar.
function proposal12(w,t){
 if(w.day<=0||w.day>end16(w)-28||t.course12||t.pending22&&!modWorldTraining.preparing42(w,t)||t.insolvent22||
    t.id===w.club&&!w.unemployed20||t.absent9?.includes('training')||
    t.cash<=0||
    t.policy21&&!t.hire21||w.training?.club===t.id)return null;
 const forecast=modWorldFinance.budgetForecast(w,t);
 const free=Math.max(0,t.cash-modWorldDeals.due20(w,t)-(t.commerce9?.deferred||0));
 const staff=modCoreStrategy.staff20(t),board=t.board20||{};
 // A prudent projection is a planning choice, not a second licence test.
 const cautious=Math.max(0,Math.min(free,forecast.prudent29-Math.max(0,forecast.merit||0)));
 const budget=(cautious+(free-cautious)*(board.risk??.5))*((board.investment??.5)*.11+.045);
 if(!(budget>0))return null;
 const rng=random(hash([w.seed,w.year,w.day,t.id,'ontwikkelgesprek'].join('/')));
 // The coach can postpone a voluntary block. Compare only the added
 // pressure on dated payments, including still-open recruiting offers.
 // Reuse a quote only for the same cost within this single decision.
 const prices=new Map();
 let best=null,score=0;
 for(const p of t.roster){
  if(p.injuredUntil>w.day||p.fit<72||p.trainingYear===w.year&&p.blocks>=2||
     modWorldInternationalDuty.awayOnDuty(w,p)||p.loan&&p.loan.owner===t.id||p.coverSlot!=null)continue;
  const fee=modWorldTraining.trainingFee(p);
  if(fee>t.cash||!modWorldLicence.permit11(w,t,'project',fee,0).ok)continue;
  const health=modWorldTraining.health21.read(w,p);
  if(health.rehab||health.load>135)continue;
  const base=overall(p),estimate=modWorldDeals.potential12(w,t,p);
  const scope=Math.max(0,estimate.estimate-base);
  const weak=Object.keys(modCorePlayers.attributes).filter(key=>p[key]<99);
  const pro=modWorldDeals.persona20(p).pro;
  const invested=p.trainingYear===w.year?(p.blocks||0):0;
  // Compare expected learning opportunities to the cost, competing
  // priorities, remaining contract and the risk of overloading a player.
  const appetite=pro+staff.youth/100+(board.youth??.5)+scope/12;
  const cost=fee/Math.max(1,value(p))*(p.loan?2:1)*12;
  const benefit=appetite+Math.min(3,p.contract)*.18-(p.age>30?(p.age-30)/10:0);
  const need=benefit-cost-fee/budget-(100-p.fit)/18-invested*.6;
  for(const key of weak){
   const gap=(base-p[key])*.053;
   const focus=Number(t.policy21?.focus===key)*.7+(key==='stamina'&&health.load>60?.35:0)
     +Number(key===(t.style>.6?'power':t.style<.4?'mass':'aim'))*.24;
   const priority=need+gap+focus+(rng()-.5)*(1.5-staff.management*.009);
   if(priority<=score)continue;
   if(!prices.has(fee))prices.set(fee,modWorldFinance.payPressure44(w,t,null,{fee})?.penalty??0);
   const net=priority-prices.get(fee);
   if(net>score){best={p,attr:key,fee};score=net}
  }
 }
 return best;
}
function dailyNews(w){
 let item=null;
 for(const t of Object.values(w.teams)){
  const b=t.course12;
  if(!b){
   if(w.day%7!==(t.formSeed>>>0)%7)continue;
   const plan=proposal12(w,t);if(!plan)continue;
   const {p,attr,fee}=plan;
   if(!modWorldTraining.bookTraining42(w,t,p,attr))continue;
   if(t.id===w.owner21?.active)modWorldMarket.note(w,t.name+' · De trainer plant '+modCorePlayers.attributes[attr].toLowerCase()+' voor '+p.name+' · '+modWorldMarket.cash(fee)+'.');
   continue;
  }
  if(b.year!==w.year||t.insolvent22){delete t.course12;continue}
  const p=t.roster.find(a=>a.id===b.id);
  if(!p){delete t.course12;continue}
  if(!w.unemployed20&&t.id===w.club&&!w.training){
   w.training=b;delete t.course12;modWorldTraining.health21.prepare(w);continue;
  }
  if(w.day<b.due&&(w.day-b.start21)%4)continue;
  modWorldTraining.health21.prepareBlock12(w,t,b);
  if(w.day>=b.due){
   const outcome=modWorldTraining.finishBlock12(w,t,b);
   delete t.course12;
   if(!outcome)continue;
   const {before}=outcome;
   if(t.id===w.owner21?.active)item={msg:t.name+' · '+p.name+' · '+b.trained21+' sessies · '+modCorePlayers.attributes[b.attr]+' '+before+' → '+p[b.attr]+'.'};
  }
 }
 return item;
}

return {dailyNews,proposal12};
})();
