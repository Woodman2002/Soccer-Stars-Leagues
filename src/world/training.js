// world/training.js
const modWorldTraining=(()=>{
const {flow}=modWorldFinance;
const {attributes,wage}=modCorePlayers;
const {note,cash}=modWorldMarket;
const sessionCount49=n=>Number.isFinite(n)?n+(n===1?' sessie':' sessies'):'Aantal sessies onbekend';

// health21 keeps the five legacy slots and an optional sixth for exertion.
// Minutes build match rhythm. Tissue strain and recovery are driven by
// physical work, not the mere presence of a player in a line-up.
const health21=(()=>{
 const clamp=modCoreRandom.clamp;
 const trait=(p,key)=>(modCoreRandom.hash(p.id+'/'+key)%1000)/1000;
 const round=x=>Math.round(x*100)/100;
 const facility=(t,key)=>!t?.facilities?0:modWorldFacilities.effective(t,key);
 const centre=t=>facility(t,'medical')/10;
 // Ordinary fatigue depends on the facilities. Clinical care also depends
 // on staffing. Contact trauma is less responsive than muscle overload.
 function careOf(t,mode=modWorldFacilities.support(t,'medical')){
  const base=centre(t);
  return !base?0:mode<0?base*.7:mode>0?base+.14+.08*base:base;
 }
 // Legacy saves may only record a clearance date. The elapsed period
 // since the last recorded event remains stable across daily updates.
 const duration=(a,p)=>a?.[4]||Math.max(0,(p.injuredUntil||0)-(a?.[1]||0));
 function read(w,p){
  const a=Array.isArray(p.health21)&&p.health21[0]===w.year?p.health21:null;
  const age=Math.max(0,w.day-(a?.[1]??0)),base=a?.[2]??(p.mood17?.recent?.length?Math.min(72,38+p.mood17.recent.reduce((s,n)=>s+n,0)*5):36);
  const rhythm=clamp(base*Math.exp(-age/38),0,100);
  const load=(a?.[3]||0)*Math.exp(-age/5),acute=(a?.[5]||0)*Math.exp(-age/4);
  const days=Math.max(0,(p.injuredUntil||0)-w.day);
  const length=duration(a,p);
  const clear=p.med12?.clear??p.injuredUntil;
  const span=p.med12?.returnSpan??Math.ceil(Math.sqrt(length)*2.5);
  const since=clear==null?Infinity:w.day-clear;
  const rebound=days>0||since<0||!span?0:Math.max(0,1-since/span);
  return {rhythm,load,days,length,acute,rehab:rebound>0,rebound};
 }
 function used(w,p,minutes,effort=0,type='Wedstrijd'){
  if(!(minutes>0||effort>0))return;
  const h=read(w,p);
  minutes=Math.max(0,minutes||0);effort=Math.max(0,effort||0);
  p.health21=[w.year,w.day,round(100-(100-h.rhythm)*Math.exp(-minutes/185)),round(h.load+minutes),h.length,round(h.acute+effort)];
  const med=p.med12??={};
  const rows=med.recent??=[];
  rows.unshift({year:w.year,day:w.day,minutes,effort:round(effort),type});
  if(rows.length>12)rows.length=12;
 }
 function injury(w,p,result,t,context='Wedstrijd'){
  const days=Math.max(0,Math.round(result?.days??((p.injuredUntil||0)-w.day)));
  if(!days)return;
  const until=w.day+days,history=p.med12??={};
  // Legacy saves may already hold a return date and no separate diagnosis.
  const entries=history.injuries??=[];
  if(history.clear===until&&entries[0]?.day===w.day&&entries[0].year===w.year)return;
  const h=read(w,p),kind=result?.kind||'Blessure',recurrence=!!result?.recurrence;
  const club=t?.id||p.mood17?.club||'';
  delete history.period49;
  history.clear=p.injuredUntil=until;
  history.returnSpan=Math.ceil(Math.sqrt(days)*(2.2+trait(p,'hervatten'))*(1-.26*careOf(t)));
  p.health21=[w.year,w.day,round(h.rhythm),round(h.load),days,round(h.acute)];
  entries.unshift({year:w.year,day:w.day,kind,days,context,recurrence,club});
  if(w.globe20&&p.coverSlot==null){
   const log=modWorldDeals.life20(p,t,w);
   log.lost=(log.lost||0)+Math.min(days,Math.max(0,end16(w)-w.day));
   if(days>=20)log.inj=(log.inj||0)+1;
   modWorldDeals.log20(w,p,'Blessure',club,days);
  }
  // During international duty the medical staff can belong to a country.
  // Route the notice to the player's current club, not the manager's open desk.
  const recipient=[w.unemployed20?null:w.club,w.owner21?.active].find(id=>id&&w.teams?.[id]?.roster.includes(p));
  if(recipient){
   w.hurt16=w.day;
   note(w,p.name+' · '+kind.toLowerCase()+' tijdens '+context.toLowerCase()+(recurrence?' (terugval)':'')+'. '+advice(w,t,p).estimate+'.',recipient).medical32=true;
  }
 }
 function rate(t,p){
  const age=Math.max(0,(p.age??24)-27);
  const natural=.85+.3*trait(p,'hersteltempo');
  const history=1+.016*Math.sqrt(p.life20?.inj||0)+age*.015;
  return (2.12+.043*p.stamina+.055*facility(t,'training')+.76*centre(t))*natural/history;
 }
 // Integrate the fatigue-specific exponential recovery over the elapsed
 // interval. Splitting an interval into individual days gives the same
 // result. While injured, rest rebuilds only a little capacity. The
 // rehabilitation phase continues beyond medical clearance.
 function recovery(t,p,from,to,w,mode){
  // Sparse academy sessions can straddle the day the department changed.
  const s=t?.support35?.medical;
  if(mode==null&&s&&s.year===w?.year&&from<s.day){
   return recovery(t,p,from,Math.min(to,s.day),w,s.previous)+recovery(t,p,s.day,to,w,s.mode);
  }
  if(!(to>from))return 0;
  const a=p.health21,care=careOf(t,mode),pace=rate(t,p);
  const current=a&&(!w||a[0]===w.year),length=duration(current?a:null,p);
  const load=current&&a[5]||0,last=current&&a[1]||0;
  const injured=Math.max(0,Math.min(p.injuredUntil||0,to)-from);
  const partial=pace*injured*(.27+.16*care)/(1+length*.16);
  const start=from+injured;
  if(start>=to)return partial;
  const integral=(a,b,horizon)=>horizon*(Math.exp(-a/horizon)-Math.exp(-b/horizon));
  const fatigue=load/(load+38)*integral(Math.max(0,start-last),Math.max(0,to-last),4);
  const cleared=p.med12?.clear??p.injuredUntil;
  const rehab=cleared!=null&&length>0&&cleared<=start?
   (.28-.11*care)*integral(start-cleared,to-cleared,Math.sqrt(length)):0;
  return partial+pace*(to-start-fatigue*.59-rehab);
 }
 function summer(w,p,t){
  if(p.health21?.[0]===w.year+1)return;
  const offset=(epoch16({year:w.year+1})-epoch16(w))/86400000;
  const gap=Math.max(0,offset-w.day),h=read(w,p);
  if(p.fit<100)p.fit=clamp(p.fit+recovery(t,p,w.day,w.day+gap,w),0,100);
  const remaining=Math.max(0,(p.injuredUntil||0)-offset);
  if(remaining)p.injuredUntil=remaining;else delete p.injuredUntil;
  // Suspension deadlines, including ones from an imported career, use
  // the same season-relative dates as medical clearance.
  if(p.suspended20>offset)p.suspended20-=offset;
  else if(p.suspended20!=null)delete p.suspended20;
  if(p.med12?.clear!=null)p.med12.clear-=offset;
  if(p.life20)p.life20.lost=Math.min(remaining,172);
  p.health21=[w.year+1,0,round(h.rhythm*Math.exp(-gap/38)),round(h.load*Math.exp(-gap/5)),h.length,round(h.acute*Math.exp(-gap/4))];
  delete p.readiness12;
 }
 function ready(w,t,p){
  const h=read(w,p),care=careOf(t);
  const history=Math.sqrt(p.life20?.inj||0);
  const predisposition=.69+.68*trait(p,'kwetsbaarheid');
  const strain=1+h.acute/75+.11*history+h.rebound*(.8-.35*care);
  const healing=(1.19-.38*trait(p,'hersteltempo'))*(1+Math.max(0,(p.age??24)-28)*.013+history*.036);
  const impactCare=centre(t)+.35*(care-centre(t));
  return {impactHealing:healing/(1+.28*impactCare),risk:predisposition*strain/(1+.38*care),care,healing:healing/(1+.28*care),
   rehab:h.rebound,kind:h.rehab?p.med12?.injuries?.[0]?.kind||'':''};
 }
 const risk=(w,t,p)=>ready(w,t,p).risk;
 function onDuty49(w,p){
  const back=w.nationalCamp?.released42;
  return p.growth12?.year===w.year&&p.growth12.lastCapDay42===w.day||
   modWorldInternationalDuty.awayOnDuty(w,p)||back?.day===w.day&&back.ids.includes(p.id);
 }
 function session12(w,t,p,attr,effort=2,r){
  if(!p||!(effort>0)||p.injuredUntil>w.day||onDuty49(w,p))return false;
  const actor={id:p.id,age:p.age,fit:p.fit,stamina:p.stamina,readiness12:ready(w,t,p)};
  const spend=modCorePlayers.exert12(actor,effort);
  if(!spend)return false;
  actor.readiness12.risk*=1.08-.025*facility(t,'training');
  const draw=r||modCoreRandom.random(modCoreRandom.hash([w.seed,w.year,w.day,p.id,attr,'oefening'].join('/')));
  const result=modCorePlayers.assess12(actor,spend,0,draw,true);
  if(result)modCorePlayers.injuryLoad12(actor,result);
  p.fit=actor.fit;
  used(w,p,0,spend,'Training');
  if(!result)return true;
  injury(w,p,result,t,'Training');return false;
 }
 function prepare(w){
  const b=w.training;if(!b)return;
  const t=w.teams[b.club];
  if(!t?.roster.some(p=>p.id===b.id)){
   w.training=null;
   note(w,'Trainingsblok beëindigd · '+b.name+' is vertrokken. '+sessionCount49(b.trained21??0)+' voltooid. De club krijgt geen geld terug.');
   return;
  }
  prepareBlock12(w,t,b);
 }
 // The same calendar and medical decision applies to a human or AI.
 function conflict49(w,t,day){
  return w.fixtures.find(f=>!f.sc&&!f.withdrawn22&&f.day>=day&&f.day<=day+1&&(f.h===t.id||f.a===t.id));
 }
 function pause49(w,t,p){
  if(t.absent9?.includes('training')||t.insolvent22)return 'v';
  if(p.injuredUntil>w.day)return 'b';
  if(onDuty49(w,p))return 'i';
  const h=read(w,p);
  if(h.rehab)return 'r';
  if(p.fit<77||h.acute>32)return 'h';
  if(conflict49(w,t,w.day))return 'w';
 }
 function prepareBlock12(w,t,b){
  if(!b||!Number.isFinite(b.start21)||w.day<=b.start21||w.day>b.due||(w.day-b.start21)%4||b.checked21===w.day)return;
  const p=t?.roster.find(q=>q.id===b.id);if(!p)return;
  const j=(w.day-b.start21)/4-1,slots=slots49(w,b).split('');
  b.checked21=w.day;
  modWorldCareer.recover(w,t);
  const pause=pause49(w,t,p);
  if(pause||slots[j]==='-'){
   slots[j]=pause||'o';b.rest21=(b.rest21||0)+1;
  }else{
   b.doneOn21=w.day;
   if(session12(w,t,p,b.attr)){
    b.before42??=p[b.attr];
    modWorldDeals.practice12(w,t,p,b.attr,1);
    b.trained21=(b.trained21||0)+1;b.credited42=(b.credited42||0)+1;
    slots[j]='g';
   }else{
    // Physical work was incurred, learning was not. Keep this event
    // separate from both completed work and voluntary rest.
    slots[j]='x';
   }
  }
  b.slots49=slots.join('');
 }
 const priority=f=>!f?0:f.ko||f.type==='playoff'?1:f.type==='euro'?.88:f.type==='friendly'?.16:.58;
 // Scores below are a coach's estimates, expressed as differences in perceived
 // quality. No score, hypothetical load or anticipation is written to players.
 // The physical engine still decides the cost of each actual action.
 // Both the match plan and a longer minutes forecast may use observed
 // fatigue, never a player's hidden recovery trait. Keep the two forecasts
 // on the same scale. Only the match engine performs actual recovery.
 function recoveryView49(t,p,h){
  const pace=(2.12+.043*p.stamina+.055*facility(t,'training')+.76*centre(t))/
    (1+Math.max(0,(p.age??24)-27)*.015+Math.sqrt(p.life20?.inj||0)*.016);
  const factor=1-h.acute/(h.acute+38)*.36-h.rebound*.2;
  return days=>pace*days*factor;
 }
 function plan14(w,t,valid,f,rotate=false,explain=false){
  const day=f?.day??w.day,side=Number(f?.a===t.id);
  const official=f?.type!=='friendly'&&f?.type!=='intl';
  const opponent=f&&w.teams?.[side?f.h:f.a];
  const context=opponent&&f.type?modWorldStakes.matchContext(w,f)?.[side]:null;
  const person=modCoreStrategy.traits22(t.boss20||t,t.style),staff=modCoreStrategy.staff20(t);
  const rotationTraits=t.boss20?person:modCoreStrategy.traits22({id:t.formSeed??t.id},t.style);
  const relevance=Math.max(priority(f),context?.importance||0,f?.tie21?1:0);
  const importance=rotate?relevance*.45:relevance;
  // The same club policy informs purchases, rotation and the confidence
  // attached to a manager's own observations. Fewer meetings leave more
  // room for an entrenched preference for experience or immediate promise.
  const policy=modWorldRecruitment.plans14(w,t),youth=policy.youth;
  const readGame=staff.adapt/100,trust=person.stubborn/100;
  const planning=(staff.management/100*.65+careOf(t)*.24+.32)*(1+(t.policy21?.rest||0))*(1.25-policy.risk*.5);
  // Same public strength as matchFor, even when the editor passes a
  // match-day selection. Neither club prestige nor today's hidden XI
  // describes the quality of the registered five.
  const own=opponent&&w.teams[t.id];
  const gap=own?.roster.length&&opponent.roster.length?
    clamp((modCorePlayers.quality(own)-modCorePlayers.quality(opponent))/24,-1,1):0;
  const pressure=clamp(((t.style??.5)-.5)*.8+((context?.push||0)+gap*.5)*readGame,-1,1);
  const next=[];
  const camps=[];
  for(const g of w.fixtures||[]){
   if(g.sc||g.withdrawn22||g.day<=day||g.day>day+8)continue;
   if(g.h===t.id||g.a===t.id)next.push(g);
   if(g.type==='intl')camps.push(g);
  }
  next.sort((a,b)=>a.day-b.day);
  const shape=modCoreFormations.teamForm(t);
  const reference=rotate?(Array.isArray(t.lineups?.[0]?.players)?t.lineups[0].players:t.roster.slice(0,5).map(x=>x.id)):[];
  const rows=valid.map(p=>{
   const h=read(w,p),now=modCorePlayers.effective12(p);
   const forms=p.med12?.recent?.filter(x=>x.minutes>0).slice(0,5)||[];
   const sample=forms.reduce((s,x)=>s+x.minutes,0);
   // Recent work per 90 with one neutral prior game. Time alone never
   // consumes fitness. Short outings provide proportionately less evidence.
   const prior=modCorePlayers.kickCost12(.85)*(w.perHalf||20)/5*(1.34-.0066*p.stamina);
   const effort=(forms.reduce((s,x)=>s+(x.effort||0),0)+prior)/(1+sample/90);
   // Estimate recovery using observable condition, staff and previous work.
   // The engine's hidden vulnerability and exact recovery genes are not read.
   const restBy=recoveryView49(t,p,h);
   let risk=0;
   const look=(g,chance)=>{
    const gap=g.day-day;
    const capacity=restBy(gap);
    const shortfall=Math.min(effort,Math.max(0,100-p.fit+effort-capacity));
    risk+=chance*priority(g)*shortfall/(1+gap*.25);
   };
   for(const g of next)look(g,1);
   if(p.caps15)for(const g of camps)if(g.h==='n'+modWorldInternational.nation49(p)||g.a==='n'+modWorldInternational.nation49(p))look(g,.5);
   const fatigue=Math.max(0,90-p.fit)*.09+h.acute*.08+h.rebound*5.4;
   const rest=planning*((.98-importance*.57)*fatigue+risk*(.45-.30*importance));
   const a=p.mood17,played=a?.recent?.slice(-3)||[];
   const use=played.length?played.reduce((s,n)=>s+n,0)/played.length:0;
   const promise=a?.promise20;
   // Expose the reason to the adviser. The weight belongs in rotation17
   // alone, not once for the candidate and again for the position.
   const promised=official&&promise?.kind==='start';
   const plan=a?.plan14!=null?(a.plan14-a.role)*.45:0;
   const choices=modWorldDeals.rotation17(w,t,p,staff,rotationTraits,official)-modCorePlayers.overall(now);
   const continuity=(h.rhythm-40)*.019*importance;
   const roomForGrowth=clamp((25-p.age)/7,0,1);
   const growth=roomForGrowth*(1-importance)*youth*(f?.type==='friendly'?13:5);
   const rotation=use*policy.rotation*(1-importance)*4+(rotate?8*Math.max(use,reference.includes(p.id)?.8:0):0);
   // Balance the value of playing today with form, promises and development.
   const known=clamp((p.rel21?.met||0)/30,0,1);
   const familiarity=use*trust+(1-known)*(1-readGame)*policy.confidence;
   const duels=modWorldDeals.experience24(p),experience=duels/(duels+40);
   const preference=experience*(1-2*youth)*(1+familiarity*2+importance*policy.pressure);
   const personnel=choices*(1.18-.48*importance)+continuity+growth+plan-rotation+preference;
   const tactical=shape.map(([x,y])=>{
    const location=clamp((x-.27)*4.8,-1,1),wide=Math.abs(y-.5)*2;
    const advance=(now.power+now.aim)/2-now.mass;
    return (.62+.38*readGame)*((location*.21+pressure*.12)*advance+
      wide*(now.aim-now.power)*.06+(now.time-1.8)*1.8);
   });
   const base=modCorePlayers.overall(now)+personnel-rest;
   return {p,now,base,rest,growth,rotation,promised,rehab:h.rebound,personnel,
    scores:tactical.map(x=>base+x),tactical};
  });
  rows.sort((a,b)=>b.base-a.base);
  const players=rows.map(r=>r.p);
  if(rows.length>=5){
   // The 32 masks correspond to occupied discs. Each candidate can take at
   // most one place. This lets a specialist complement the other four players
   // without requiring a keeper, attacker or any other traditional position.
   const best=new Float64Array(32).fill(-Infinity),paths=Array(32);best[0]=0;
   for(const row of rows)for(let mask=30;mask>=0;mask--){
    if(best[mask]===-Infinity)continue;
    for(let i=0;i<5;i++){
     if(mask&(1<<i))continue;
     const target=mask|(1<<i),score=best[mask]+row.scores[i];
     if(score>best[target]+1e-8){
      best[target]=score;paths[target]={prev:paths[mask],i,p:row.p};
     }
    }
   }
   const first=[];
   for(let path=paths[31];path;path=path.prev)first[path.i]=path.p;
   players.splice(0,players.length,...first,...players.filter(p=>!first.includes(p)));
  }
  const five=players.slice(0,5),rest=[],priorities={};
  for(const row of rows){
   const {p}=row,task=p.mood17?.promise20;
   // Attribute an omission to rest only if it could change the decision.
   if(!five.includes(p)&&five.some((q,i)=>row.scores[i]+row.rest+row.rotation>rows.find(x=>x.p===q).scores[i]+1e-8))rest.push(p.id);
   priorities[p.id]={care:row.rest,rotation:row.rotation,
     recovery:task?.kind==='recover',minutes:official&&task?.kind==='minutes'?
      Math.max(0,(task.goal||0)-(task.total||0))/(90*Math.max(1,task.left||1))*(staff.social/100):0};
  }
  return {players,rest,priorities,...(explain?{official,importance,rows,next:next[0],context,opponent,pressure}:null)};
 }
 function arrange(w,t,valid,f){
  const mine=t.id===w.club&&!w.unemployed20&&valid.length>=5;
  const advice=plan14(w,t,valid,f);
  if(!mine)valid.splice(0,valid.length,...advice.players);
  else{
   // Fill vacancies in place. A single absence should not move four other
   // starters to different discs or silently change the saved first choice.
   const fixed=t.roster.slice(0,5);
   const bench=valid.filter(p=>!fixed.includes(p));
   valid.splice(0,valid.length,...fixed.map(p=>valid.includes(p)?p:bench.shift()),...bench);
  }
  const first=valid.slice(0,5),record=t.rest14;
  const rest=mine?(f&&record?.year===w.year&&record.fixture===f.id&&Array.isArray(record.players)?
   valid.slice(5).filter(p=>record.players.includes(p.id)).map(p=>p.id):[]):advice.rest;
  return {rest,priorities:advice.priorities,captain:first.length?modWorldDeals.relations21.captain(t,first)?.id:null};
 }
 function advice(w,t,p){
  const h=read(w,p),care=careOf(t),fit=Math.round(p.fit);
  const warning=h.days>0?'':h.rehab?'Extra gevoelig na terugkeer':h.acute>36-15*care?'Hoge recente inspanning':
    h.acute>18-6*care&&care>.3&&risk(w,t,p)>1.26?'Medische staf adviseert minder belasting':'';
  const phrase=h.days>0?'Revalidatie':h.rehab?'Rentree':fit<72||h.acute>42?'Rust':fit<84||warning?'Doseren':h.rhythm<29?'Opbouwen':'Inzetbaar';
  const tomorrow=Math.round(Math.min(100,p.fit+recovery(t,p,w.day,w.day+1,w)));
  const estimate=interval14(t,p,w.day).text;
  const kind=h.days>0||h.rehab?p.med12?.injuries?.[0]?.kind||'Blessure':'';
  let text=h.days>0?estimate+'. Geen extra training.':
   h.rehab?'Medisch vrij. Begin met een invalbeurt en stel extra training uit.':
   phrase==='Rust'?'Sla extra training over en laat een ploeggenoot starten.':
   phrase==='Doseren'?'Overweeg een wissel in de rust. Houd ruimte voor herstel.':
   phrase==='Opbouwen'?'Weinig wedstrijdritme. Bouw minuten op in een oefenduel of als invaller.':'Kan starten. Let op de belasting tijdens de wedstrijd.';
  if(care>=.4&&fit<99&&!h.days)text+=' Verwacht na een rustdag '+tomorrow+'% fit.';
  return {...h,phrase,text,tomorrow,cleared:h.days===0,kind,estimate,warning};
 }
 // A diagnosis books the whole layoff once. Until clearance the observer
 // has only seen the days already missed. The start can lie in last season.
 function knownDays49(p,event,today){
  if(event!==p.med12?.injuries?.[0]||!(p.injuredUntil>0)||p.injuredUntil<=today)return event.days;
  return Number.isInteger(today)?Math.max(0,event.days-(p.injuredUntil-today)):0;
 }
 function longHistory49(p,today){
  const total=p.life20?.inj||0,last=p.med12?.injuries?.[0];
  return total&&last?.days>=20&&knownDays49(p,last,today)<20?total-1:total;
 }
 // Round the original clinical finding once for this staff. Re-rounding
 // the hidden time left each day would reveal differences inside that band.
 // Legacy careers without a diagnosis use the interval at first load.
 // There is no inferred start date or new item in the injury history.
 function interval14(t,p,today){
  const remaining=(p.injuredUntil||0)-today;
  if(remaining<=0)return {low:0,high:0,estimate:0,text:''};
  const initial=p.med12?.injuries?.[0]?.days??p.med12?.period49??p.health21?.[4];
  const days=Number.isInteger(initial)&&initial>=remaining?initial:remaining;
  const elapsed=days-remaining;
  const span=Math.max(1,days*(.34-.23*careOf(t)));
  const unit=days>=85?30:days>=11?7:1;
  const low=Math.max(1,Math.max(1,Math.floor((days-span)/unit))*unit-elapsed);
  const high=Math.max(low,Math.ceil((days+span)/unit)*unit-elapsed);
  const scale=low%unit||high%unit?1:unit;
  const text='Verwachte terugkeer over '+low/scale+'–'+high/scale+' '+(scale===30?'maanden':scale===7?'weken':'dagen');
  return {low,high,estimate:Math.round((low+high)*.5),text};
 }
 return {recoveryView49,knownDays49,longHistory49,onDuty49,conflict49,careOf,interval14,read,used,injury,summer,recovery,risk,ready,session12,prepare,prepareBlock12,arrange,plan14,advice};
})();
const trainingFee=p=>Math.max(8,Math.round(wage(p)*2));
// A new club can start work on its own site before its first draw.
// Losing a licence, withdrawal and insolvency are separate situations.
function preparing42(w,t){
 return !!t?.pending22&&t.founded21?.year===w.year&&!!w.owner21?.foundings?.includes(t.id)&&
  !t.insolvent22&&t.withdrawn22!==w.year&&t.licence?.action!=='bankrupt';
}
// A conversation can concern a later start. The calendar, facilities and
// player's annual allowance are the same as for an actual booking.
function blockFits42(w,club,p,attr,day){
 if(!p||!club?.roster.includes(p)||w.custom||w.finished||day>end16(w)-28||
    !Object.hasOwn(attributes,attr)||
    club.pending22&&!preparing42(w,club)||club.absent9?.includes('training')||p.coverSlot!=null||
    p.injuredUntil>day||p[attr]>=99||(p.trainingYear===w.year&&p.blocks>=2))return false;
 return true;
}
function guidance42(w,club,p){
 const plan=w.training?.club===club.id?w.training:club.course12;
 const busy=plan&&!plan.completed12&&(plan.year==null||plan.year===w.year)&&plan.due>=w.day;
 if(busy&&plan.id===p.id){
  // A session already completed also counts after an injury. With none
  // so far, the last session falls on the due date itself.
  if(plan.due<=end16(w)&&((plan.trained21??7)>0||
    plan.checked21!==plan.due&&!(p.injuredUntil>plan.due)&&!club.absent9?.includes('training')&&
     (!plan.slots49||Array.from(plan.slots49).some((k,i)=>k==='+'&&
      plan.start21+4*(i+1)>=Math.max(w.day,p.injuredUntil||0)))))return true;
  // Closing an unproductive block still uses one of this year's places.
  if(p.trainingYear===w.year&&p.blocks>=1)return false;
 }
 const start=Math.max(w.day,p.injuredUntil||0,busy?plan.due:0);
 return p.age<=25&&Object.keys(attributes).some(attr=>blockFits42(w,club,p,attr,start));
}
// A seven-character block, never a permanent training diary. Prior days of
// an imported programme may have totals without a day-by-day explanation.
const steps49={g:'Getraind',x:'Uitgevallen bij training',i:'Interlandreis',h:'Belasting te hoog',
 r:'Revalidatie',b:'Geblesseerd',v:'Trainingsveld dicht',w:'Wedstrijd op dezelfde of de volgende dag',
 o:'Extra sessie overgeslagen','?':'Niet bijgehouden'};
const slots49=(w,b)=>b?.slots49??Array.from({length:7},(_,i)=>{
 const day=b?.start21+(i+1)*4;
 return day<w.day||day===b?.checked21?'?':'+';
}).join('');
const validPlan49=s=>typeof s==='string'&&/^[+-]{7}$/.test(s);
function changeTraining49(w,p,requested){
 const b=w.training,t=w.teams[w.club];
 if(!b||b.club!==t?.id||!t?.roster.includes(p)||w.unemployed20||modWorldDeals.world42(w)!==w||
    w.finished||w.custom||b.id!==p.id||!Number.isFinite(b.start21)||!validPlan49(requested))return false;
 const previous=slots49(w,b);
 const next=Array.from(previous,(key,i)=>'+-'.includes(key)&&b.start21+4*(i+1)>w.day?requested[i]:key).join('');
 if(previous===next)return false;
 b.slots49=next;
 return true;
}
// Shared execution for either coach. The booking itself, including
// payment and the number of sessions, never depends on the controller.
function bookTraining42(w,club,p,attr,slots='+++++++'){
 if(!validPlan49(slots)||!slots.includes('+')||!blockFits42(w,club,p,attr,w.day)||modWorldDeals.world42(w)!==w||
    w.training?.club===club.id||club.course12)return false;
 const fee=trainingFee(p);
 if(club.cash<fee||!modWorldLicence.permit11(w,club,'project',fee,0).ok)return false;
 const manual=!w.unemployed20&&w.club===club.id;
 if(manual&&w.training)return false;
 club.cash-=fee;flow(club,'projects',fee);
 const plan={year:w.year,id:p.id,name:p.name,attr,due:w.day+28,club:club.id,starts:p.starts||0,start21:w.day,trained21:0,rest21:0,slots49:slots,paid49:fee};
 if(manual){
  w.training=plan;
  note(w,p.name+' begint vier weken '+attributes[attr].toLowerCase()+' · '+cash(fee));
 }else club.course12=plan;
 return true;
}
function scheduleTraining(w,id,attr,slots){
 if(w.unemployed20)return false;
 const club=w.teams[w.club],p=club?.roster.find(q=>q.id===id);
 return bookTraining42(w,club,p,attr,slots);
}
function releaseTraining12(w){
 const plan=w.training,t=w.teams[plan?.club];
 w.training=null;
 if(plan&&t&&!t.insolvent22&&!t.course12&&t.roster.some(p=>p.id===plan.id)&&
    (plan.year==null||plan.year===w.year)){
  // A change of employer can coincide with the final training day.
  // Never carry an expired programme across a season boundary.
  if(w.day>=plan.due){
   health21.prepareBlock12(w,t,plan);
   finishBlock12(w,t,plan);
   return;
  }
  plan.year??=w.year;
  plan.start21??=plan.due-28;
  plan.rest21??=0;
  plan.trained21??=Math.max(0,Math.floor((w.day-plan.start21)/4));
  t.course12=plan;
 }
}
function finishBlock12(w,t,plan){
 const p=t?.roster.find(q=>q.id===plan.id);
 if(!p||w.day<plan.due||plan.completed12)return null;
 plan.completed12=true;
 if(p.trainingYear!==w.year){p.blocks=0;p.trainingYear=w.year}
 p.blocks++;
 const before=plan.before42??p[plan.attr];
 // Preserve completed sessions on transfer or later injury. Earlier saves
 // can contain sessions whose benefits were deferred until this report.
 const sessions=plan.trained21??7;
 const trained=sessions>0;
 if(trained){
  const pending=sessions-(plan.credited42||0);
  if(pending>0)modWorldDeals.practice12(w,t,p,plan.attr,pending,true);
  modWorldDeals.relations21.check(w,t,p,'training');
 }
 if(p.life20)p.life20.block24={year:w.year,day:w.day,club:t.id,attr:plan.attr,sessions,rest:plan.rest21||0,before,after:p[plan.attr],trained,
  ...(plan.slots49?{slots49:plan.slots49,paid49:plan.paid49}:{})};
 return {before,after:p[plan.attr],sessions};
}
function completeTraining(w){
 const plan=w.training;
 if(!plan||w.day<plan.due)return;
 w.training=null;
 const t=w.teams[plan.club],p=t?.roster.find(q=>q.id===plan.id);
 if(!p){note(w,'Trainingsblok beëindigd · '+plan.name+' is vertrokken. '+sessionCount49(plan.trained21??0)+' voltooid. De club krijgt geen geld terug.');return}
 const {before,sessions}=finishBlock12(w,t,plan);
 const injuries=plan.slots49?.split('x').length-1||0;
 const result=before===p[plan.attr]?'geen meetbare verandering':before+' → '+p[plan.attr];
 modWorldMarket.clock346.report(w,'Trainingsrapport · '+p.name+' · '+attributes[plan.attr]+' · '+result+(plan.trained21==null?'':' · '+sessionCount49(sessions)+', '+(plan.rest21??0)+' overgeslagen'+(injuries?' · '+injuries+' uitgevallen':'')),16);
}

return {steps49,slots49,sessionCount49,changeTraining49,preparing42,completeTraining,scheduleTraining,bookTraining42,guidance42,trainingFee,health21,finishBlock12,releaseTraining12};
})();
