const roles17=['Jeugdspeler','Toekomstig talent','Reserve','Rotatiespeler','Belangrijke rotatiespeler','Basisspeler','Sleutelspeler','Sterspeler'];
const target17=[.055,.13,.19,.32,.45,.58,.69,.79];
const states17=['Tevreden','Twijfelt','Ontevreden','Wil vertrekken'];
const {hash:hash17,clamp:limit17}=modCoreRandom;
const trait17=(p,key)=>(hash17(p.id+'/17/'+key)>>>0)/4294967296;
const mean17=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const rate17=p=>mean17(p.mood17?.recent||[]);
const base17=p=>modCorePlayers.scale11(overall(p));
// Public information available to both negotiators at the end of the
// season. Compare competing employers of similarly skilled players.
// One-off windfalls, the bidder's cash and its own proposed wage cannot
// increase a quote. Nothing changes inside an existing contract.
function labourSurvey11(w){
 const peers=Array.from({length:100},()=>[]);
 // Public labour statistics are fixed before the first negotiation.
 // Salaries are ratios relative to the market for the same skill.
 const jobs={},pool={};
 for(const t of [...Object.values(w.teams),{roster:w.free}])for(const p of t.roster){
  if(p.loan)continue;
  const band=Math.round(overall(p)/5);
  const a=pool[band]??=[0,0];
  a[0]++;a[1]+=Number(!t.id||p.contract===1||p.available20===w.year||p.mood17?.request==='Transfer');
  if(t.id&&p.week17){
   const key=band+'/'+Math.floor((p.mood17?.role??3)/2);
   (jobs[key]??=[]).push(Math.log(wage(p)/base17(p)));
  }
 }
 w.labour42={pool,jobs:Object.fromEntries(Object.entries(jobs).map(([k,a])=>{
  a.sort((a,b)=>a-b);return [k,a.length/(a.length+6)*a[a.length>>1]];
 }))};
 for(const t of Object.values(w.teams)){
  if(t.insolvent22||t.pending22||t.roster.length<5||!t.ledger?.income)continue;
  const positions=t.roster.map(base17),weight=positions.reduce((a,b)=>a+b,0);
  const receipts=t.ledger.income-(t.ledger.wageAid42||0)+modWorldFinance.middlePrize41(w,t,t.ledger.division)+
   (t.flows?.sponsor20||0)+(t.ledger.leagueNet41??modWorldFinance.gatePlan41(w,t));
  const overhead=t.ledger.operating+t.ledger.maintenance+Math.max(0,-(t.flows?.staff20||0))+(t.flows?.coachPaid11||0)+2;
  const capacity=Math.max(0,receipts-overhead)/52;
  if(!capacity||!weight)continue;
  for(const rating of new Set(t.roster.map(overall)))peers[rating].push(capacity*modCorePlayers.scale11(rating)/weight);
 }
 w.labour11=peers.map((rows,i)=>{
  if(rows.length<3)return null;
  rows.sort((a,b)=>a-b);
  const mid=(rows[rows.length>>1]+rows[(rows.length-1)>>1])/2;
  // A negotiating reference combines the experience-based pay scale
  // with the observed purchasing power of comparable employers.
  return euros17(Math.sqrt(mid*modCorePlayers.scale11(i)));
 });
}
const wageAsk11=(w,p)=>w.labour11?.[overall(p)]||base17(p);
// A place in the Champions League is a personal goal, not a perk of
// the club name. A late agreement concerns next year. During the season
// use the entry list, never the number of rounds a team has survived.
function europe41(w,t,p,source,closing=false,currentLoan=false,u=persona20(p)){
 const next=!currentLoan&&(closing||w.finished||w.day>=164);
 const field=next?w.nextEntries41:w.entries;
 const qualified=!!field?.[0]?.includes(t.id);
 const undecided=next&&!field;
 const markets=Object.values(w.strength||{}).map(levels=>levels[0]);
 if(!markets.length||(!field&&!next))return {preference:0,pressure:0,discount:0,reason:'',label:'',hard:false,qualified:false};
 // Ambition alone does not establish a credible alternative. Compare
 // current ability with the active first-division labour markets.
 const prospects=1/(1+Math.exp((avg20(markets)-overall(p))/5));
 const focus=trait17(p,'kampioenen');
 const waiting=source?0:Math.log1p(searchYears41(w,p))*(1-u.patience)*(.12+.25*u.security);
 const preference=bound20(prospects*(.65*u.ambition+.55*focus+.14*u.fight-.16*u.money-.12*u.security)-waiting);
 const strict=preference>.79;
 const hard=strict&&!qualified&&!undecided;
 const reason=hard?'Hij tekent alleen bij een deelnemer aan de Champions League.':
  strict&&undecided?'Hij wacht op bevestiging van een Champions League-ticket voor volgend seizoen.':'';
 const label=strict?'Harde eis · Champions League':preference>.53?'Sterke voorkeur voor de Champions League':
  preference>.27?'Speelt graag Champions League':'';
 const pressure=hard?6:qualified||undecided?0:preference**2*(3+u.ambition);
 const discount=qualified&&preference>.27?.15*preference*(1-u.money):0;
 return {preference,pressure,discount,reason,label,hard,qualified};
}
// The gap is the extra level a player could realistically reach in this
// pyramid. A higher division still needs a willing employer.
function step41(w,t,p){
 const levels=w.strength[t.country],market=levels?.[t.division];
 if(!t.division||!Number.isFinite(market))return 0;
 // Recent registered opponents can already be stronger or weaker than
 // the slowly moving commercial reference, especially after promotions.
 const level=i=>{
  const actual=w.catchments25?.local?.[t.country+'/'+i];
  return actual?.count?(levels[i]+actual.sum/actual.count)/2:levels[i];
 };
 const here=level(t.division);
 const top=Math.max(...levels.slice(0,t.division).map((_,i)=>level(i)));
 return Math.max(0,Math.min(overall(p),top)-here);
}
function league41(w,t,p,source,u=persona20(p),wait=source?0:searchYears41(w,p)){
 const step=step41(w,t,p);
 const horizon=1/(1+Math.max(0,p.age-29)*(.05+.1*u.security));
 const attachment=source===t?u.loyal:0;
 // Missing out on work can change what an unattached player considers.
 // The wage in the new bid cannot alter a minimum sporting requirement.
 const search=1+Math.log1p(wait)*(1-u.patience)*(.5+u.security);
 const pressure=step*(.18+.62*u.ambition+.15*u.fight)*horizon/search;
 const preference=bound20(pressure/(10+4*attachment+2*u.money));
 const hard=preference>.79;
 const label=hard?'Harde eis · hoger competitieniveau':preference>.52?'Sterke voorkeur voor een hoger competitieniveau':
  preference>.27?'Voorkeur voor een hoger competitieniveau':'';
 const reason=hard?'Het competitieniveau past niet bij zijn ambitie. Hij tekent alleen op een hoger niveau.':'';
 return {step,pressure,preference,hard,label,reason};
}
// The offer screen and the player use the same sporting season. A
// provisional entry can still be lost at the day 17 registration check.
function offerSeason49(w,t,source,purpose){
 return w.year+Number(purpose!=='loan'&&(w.finished||w.day>=164||nextSeason41(w,t,source,purpose)));
}
function nextSeason41(w,t,source,purpose){
 // A temporary loan ends this season. An agreed purchase option or
 // deferred signing binds the player for the following one.
 return purpose==='option'||purpose==='expiry'||!['loan','academy'].includes(purpose)&&!!(source&&source!==t&&modWorldMarket.deferred14(w,source.id));
}
function promotionPact49(w,t,a,year){
 return a?.kind==='promotion'&&a.season===year&&a.coach===t.boss20?.id&&
  modWorldPrices.promotionResult49(w,t)!==0;
}
function levelChoice41(w,t,p,u=persona20(p),closing=false,league=league41(w,t,p,t,u),europe=europe41(w,t,p,t,closing,false,u)){
 const m=p.mood17;
 if(!m||p.loan)return {leave:false,pressure:0};
 const year=w.year+Number(closing||w.finished);
 const recent=m.year===year?m.eligible||0:0;
 const share=m.recent.length?rate17(p):target17[m.role];
 const drop=t.change20===-1&&(p.joined17??0)<year;
 const setback=drop?(2+4*share)/(1+recent/6):0;
 const career=league.pressure+europe.pressure+setback*u.ambition;
 const salary=Math.log(Math.max(.01,wage(p)/wageAsk11(w,p)));
 const security=(u.money+u.security)*Math.tanh(salary)*(1+p.contract);
 const attachment=3*u.loyal+2*u.patience+2*u.minutes*share+Math.max(0,p.age-29)*u.home*.45;
 const trust=relations21.bond(t,p);
 const pact=promotionPact49(w,t,m.promise20,year);
 const missed=m.failedPromotion42||p.rel21?.failedPromotion41;
 const doubt=missed?missed.weight/Math.max(1,year-missed.year):0;
 const belief=pact?(m.promise20.hard?5:2)*u.patience*trust/(60*(1+doubt)):0;
 const bidding=w.preBids42?.some(o=>o.id===p.id)||modWorldIncoming.both42(w).some(o=>o.id===p.id)||w.tenders28?.some(o=>o.id===p.id)||w.crossBids42?.some(o=>o.id===p.id)||
  w.offers?.some(o=>o.id===p.id)||w.teams[w.owner21?.active]?.offers22?.some(o=>o.id===p.id);
 const offers=bidding?agent28(w,t,p,league,europe,u).offers:0;
 const continental=(closing||w.finished||w.day>=164?w.nextEntries41:w.entries)?.some(g=>g.includes(t.id));
 // A breakthrough is established by senior appearances and evidence.
 // A strong performance can matter even without a division change.
 const stage=marketLevel42(w,t)??overall(p);
 const relative=Math.max(0,overall(p)-stage);
 const evidence=bound20((m.recent.length-3)/6)*share;
 let rise=evidence*relative*u.ambition*(.32+.46*bound20((p.life20?.form||0)/2));
 // A regular can outgrow his side even in a strong competition. Compare
 // with the project he accepted, never with the club's starting rating.
 // For an older dossier, use only observed growth this season.
 const agreed=p.role42?.club===t.id?p.role42.rating42:undefined;
 const base=p.growth12?.base;
 const then=agreed??(base?.length===4?Math.round(mean17(base)):undefined);
 if(evidence>0&&then<overall(p)&&!t.outside42){
  const gap=Math.max(0,overall(p)-(modCorePlayers.quality(t)??overall(p)));
  const progress=1-modCorePlayers.scale11(then)/base17(p);
  // A concrete approach already enters below. A scouting lead by itself
  // is never a job offer and does not create an exit request.
  rise=Math.max(rise,evidence*gap*progress*u.ambition*(1+u.fight*(1-u.loyal)));
 }
 // Wage arrears are booked per employer. Express them in weeks of its
 // actual payroll. A forecast deficit is not a missed payment.
 const payment=payRisk42(t,u);
 const project=t.hire21?.breached&&t.policy21?.transfer<t.hire21.budget?u.ambition*(1+u.pro)*(1-trust/100)*2:0;
 const target=t.policy21?.goal;
 const missedTarget=closing&&((target==='Promotie'&&t.change20!==1)||(target==='Europa'&&!continental&&w.nextEntries41));
 const setbackGoal=missedTarget&&!missed?u.ambition*(1+u.fight)*(1-u.patience)*2:0;
 const pressure=career+Math.max(0,rise-league.pressure)+Math.log1p(offers)*u.ambition*4+3*doubt-belief-
   attachment-security-(trust-50)*.04-(continental?2:0)+payment+project+setbackGoal;
 const cause=payment>Math.max(career,rise,3*doubt,project)?'Achterstallig spelersloon':
   missed?'Gemiste promotiebelofte':drop?'Degradatie':europe.hard?'Champions League':
   offers?'Concreet aanbod':setbackGoal?target==='Europa'?'Europees ticket gemist':'Promotiedoel gemist':
   project>career?'Investering uitgebleven':rise>league.pressure?'Doorbraak':'Competitieniveau';
 return {pressure,leave:europe.hard||league.hard||pressure>3,hard:europe.hard||league.hard,cause};
}
// The player's wish, formal request and club's promise are distinct.
 // Reaching a review date prompts a decision, never an automatic release.
function departure42(w,t,p,cause,sporting=false){
 const m=p.mood17;
 if(!m||p.loan||modWorldMarket.agreement14(w,p))return;
 let d=m.departure42;
 if(!d||d.status==='closed'){
  d=m.departure42={club:t.id,cause,status:'open',from:w.year,day:w.day,division:t.division,
   review:w.year,reviewDay:Math.min(end16(w),w.day+35),eligible:m.eligible,share:rate17(p),role:m.role,trust:relations21.bond(t,p)};
  log20(w,p,'Vertrekwens',t.id,0,cause);
 }
 if(sporting){
  d.sporting=true;m.sport41=true;
  if(cause==='Degradatie')d.step42??=step41(w,t,p);
 }
 if(d.status==='open'){
  d.noRenew=!!d.sporting||persona20(p).loyal<.55;
  m.request=d.sporting||!prefersLoan29(p)?'Transfer':'Verhuur';
  d.request=m.request;
 }
 return d;
}
function resolveDeparture42(w,t,p,reason,wait=false){
 const m=p.mood17,d=m?.departure42;
 if(!d||d.status==='closed')return;
 d.status=wait?'paused':'closed';d.reason=reason;d.until=w.year;d.end=w.day;d.noRenew=false;
 delete m.request;
 if(!wait)delete m.sport41;
 if(['sale','leave','loan'].includes(p.rel21?.ask))delete p.rel21.ask;
 log20(w,p,wait?'Vertrek uitgesteld':'Vertrekwens afgerond',t.id,0,reason);
 if(controls42(w,t))modWorldMarket.note(w,p.name+' · '+reason,t.id);
}
function reviewLevel41(w,t,p,closing=false){
 const m=p.mood17;
 if(!m||p.loan||modWorldMarket.agreement14(w,p))return;
 const u=persona20(p),choice=levelChoice41(w,t,p,u,closing);
 if(choice.leave){
  if(!m.sport41||!m.departure42){
   if(m.request!=='Transfer')w.requests17=(w.requests17||0)+1;
   m.state=3;
   const d=departure42(w,t,p,choice.cause,choice.cause!=='Achterstallig spelersloon');
   if(d&&choice.cause==='Achterstallig spelersloon'){d.noRenew=true;m.request=d.request='Transfer'}
  }
  if(m.departure42?.status==='paused'){
   m.departure42.status='open';m.departure42.noRenew=true;
   m.request='Transfer';delete m.departure42.reason;
  }
  const d=m.departure42;
  if(d&&(w.year>d.review||w.year===d.review&&w.day>=d.reviewDay)){
   d.review=w.year+Number(w.day>=end16(w));d.reviewDay=w.day>=end16(w)?26:Math.min(end16(w),w.day+35);
   d.eligible=m.eligible;d.last='Mijn verzoek staat nog open.';
  }
  if(!closing)relations21.request(w,t,p,'sale');
  return;
 }
 if(m.sport41&&!m.departure42)departure42(w,t,p,'Eerder vertrekverzoek',true);
 const d=m.departure42;
 if(!d||d.status==='closed')return;
 if(d.cause==='Achterstallig spelersloon'){
  if(t.playerDue11>0)return;
  if(relations21.bond(t,p)>=d.trust||u.security+u.loyal>u.money||
     m.recent.length>=6&&rate17(p)>=target17[m.role]&&relations21.bond(t,p)>=60&&!m.run){
   resolveDeparture42(w,t,p,'De loonachterstand is ingelopen.');
   if(!m.run)m.state=0;
   return;
  }
 }
 if(promotionPact49(w,t,m.promise20,w.year+Number(closing||w.finished))){
  if(d.status==='open')resolveDeparture42(w,t,p,'Ik wacht de promotie af.',true);
  if(!m.run)m.state=0;
  return;
 }
 // Only a promotion pledge can pause this request. Resume its normal
 // review without judging the promise before the licence decision.
 if(d.status==='paused'){
  d.status='open';d.noRenew=!!d.sporting;m.request=d.request;delete d.reason;
 }
 const raised=t.division<d.division||d.cause==='Champions League'&&europe41(w,t,p,t,closing).qualified;
 // Review the actual objection. A breakthrough or a transfer approach
 // is not a request for more minutes. A regular playing every minute
 // cannot play 120%, nor can maximum trust rise by ten more points.
 const share=rate17(p),target=target17[m.role];
 const trust=relations21.bond(t,p);
 const delivered=m.recent.length>=6&&share>=target;
 const opportunity=delivered&&!m.run&&(d.share<target||trust>=d.trust||share>d.share);
 const settled=(trust/100+u.loyal+u.patience+u.minutes*(share-target))/(1+u.ambition);
 // More minutes in the same lower division alone do not repair a
 // relegation. Reassess after progress in the competition or a new campaign.
 const setback=d.cause==='Degradatie'&&t.change20===-1&&t.division>=d.division&&
   step41(w,t,p)>=(d.step42??0);
 const reconsider=d.sporting&&!setback&&delivered&&trust>=Math.min(d.trust,60)&&
   choice.pressure<3*settled&&!m.run;
 const due=w.year>d.review||w.year===d.review&&(w.day>=d.reviewDay||m.eligible>=d.eligible+6);
 const firm=['leave','bid'].includes(m.promise20?.kind);
 if(!firm&&d.cause!=='Achterstallig spelersloon'&&(raised||due&&(d.sporting?reconsider:opportunity))){
  resolveDeparture42(w,t,p,raised||d.sporting?'Het sportieve perspectief voldoet weer.':'Ik krijg nu genoeg kansen en wil blijven.');
  if(!m.run)m.state=0;
 }else if(due){
  d.review=w.year+Number(w.day>=end16(w));d.reviewDay=w.day>=end16(w)?26:Math.min(end16(w),w.day+35);
  d.eligible=m.eligible;d.last=closing?'Na de seizoensafrekening wil ik nog steeds een andere stap zetten.':'Mijn verzoek staat nog open.';
 }
}
