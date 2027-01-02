function player(team,seed,base,index,young=false,skillSeed){
  const r=random(seed),nat=team.nat||pickNat(team.country,team.division,{r,youth:young});
  const age=young?17+Math.floor(r()*3):19+Math.floor(r()*14);
  const p={id:'p'+seed.toString(36)+'-'+index,name:nameFor(nat,r),nat,age,fit:100,contract:1+Math.floor(r()*4),starts:0};
  // The number of draws used by a national naming convention must
  // never decide a new academy player's attributes. Opening teams keep
  // their original random stream for exact compatibility.
  skills24(p,base,skillSeed==null?r:random(hash(skillSeed+'/vaardigheden')));
  p.potential=estimate12(p,team);
  return p;
}
function teamFrom(spec,seed=1,cash=Math.round(250+valueFrom(spec.rating)*1.6),exhibition=true){
  const r=random(hash(seed+'-'+spec.id)),base=spec.rating, offsets=[2,1,0,-1,-2,-4,-6,-8,-10];
  return {...spec,manager:Math.round(clamp(38+base*.42+(r()-.5)*28,35,96)),style:r(),formSeed:Math.floor(r()*1e8),
    roster:spec.empty22||!exhibition?[]:offsets.map((v,i)=>player(spec,hash(seed+':'+spec.id+':'+i),base+v,i,i===8)),cash,prestige:base};
}
// Club strength is independent of the order on the team sheet.
// In an actual game the players on the pitch still determine field strength.
function quality(team){
 if(!team.roster.length)return null;
 const five=team.roster.map(overall).sort((a,b)=>b-a).slice(0,5);
 return five.reduce((sum,n)=>sum+n,0)/five.length;
}
// Offers belong to a real annual academy intake. Reopening the centre
// or losing a first-team player can never refresh this group.
function offerYouth14(w,t,p,year=w.year+1){
 if(t.intake14?.year!==year)t.intake14={year,players:[]};
 if(!t.intake14.players.some(a=>a.id===p.id))t.intake14.players.push(p);
}
function valueFrom(rating){return 200*4**((rating-50)/10)}
// A staff estimate starts with the observed qualities. The population
// mean of 4 + 12 * aptitude is 10. Only the school or current employer
// can use personal training records. Old saves may retain an internal
// estimate based on aptitude, which is not an observation.
function projection49(p,home=null,seen=p){
 const r=overall(seen),age=p.age??26;
 const room=1-(seen.power**2+seen.aim**2+seen.mass**2+seen.stamina**2)/(4*99**2);
 const runway=1/(1+Math.exp((age-23)/3.2));
 const recent=home?p.development?.slice(-3).filter(row=>Number.isFinite(row?.after)&&Number.isFinite(row.before)):null;
 const trend=recent?.length?recent.reduce((sum,row)=>sum+row.after-row.before,0)/recent.length:0;
 const hours=recent?.length?recent.reduce((sum,row)=>sum+(row.minutes||0)+(row.intl||0)+(row.outside42||0),0)/recent.length:p.life20?.min||0;
 // An outside observer knows neither the next training site nor the
 // next coach. Use the midpoint of both scales in that case.
 const access=home?(home.facilities?.training||0)/10+(home.manager||0)/100:1;
 const evidence=Math.min(1,hours/1200)+clamp(trend,-3,3)*.65+access*.7;
 const upside=(10*room+evidence)*runway+.65*Math.max(0,trend);
 return clamp(r+Math.round(Math.max(0,upside)),1,99)
}
// Market signal is distinct from talent, pay and a transfer's actual price.
function value(p,basis){
 const r=overall(p),age=p.age??26;
 // A report has a scout's projection. A real player's public reference
 // uses current qualities and public experience only.
 const peak=basis==='current'?r:p.confidence==null?projection49(p):p.potential??r;
 const runway=Math.max(0,peak-r)/(1+Math.exp((age-25)/3));
 const years=Math.max(0,p.contract||0);
 const ageProfile=.14*Math.tanh((26-age)/5)-.036*Math.max(0,age-30);
 const health=Math.log1p(p.med12?.injuries?.length||0)*.035+Math.max(0,85-(p.fit??100))*.0006;
 const skill=(Math.max(p.power,p.aim,p.mass,p.stamina)-r)*.003;
 const signal=p.market28;
 const proof=signal?signal[0]/(10+signal[1]):0;
 const exposure=p.mood17?.eligible?p.mood17.recent:[];
 const role=exposure.length?(exposure.reduce((a,b)=>a+b,0)-exposure.length*.5)/(12+exposure.length):0;
 const term=.17*Math.log((years+1)/3);
 const exponent=ageProfile+term+Math.log1p(runway*.022)+skill-health+proof+role*.23+(signal?.[2]||0);
 return Math.max(1,Math.round(valueFrom(r)*Math.exp(exponent)));
}
// Contract terms are in thousands of euros per week. Set the actual
// generated offer before the affordability and acceptance checks. Never
// change an accepted amount, a manually entered wage or a salary share.
function weeklyStep49(amount){
 return amount<.1?.001:amount<.25?.005:amount<1?.01:amount<2.5?.025:
  amount<5?.05:amount<20?.1:amount<100?.5:1;
}
function weeklyOffer49(amount,minimum=0,maximum=Infinity){
 if(!Number.isFinite(amount)||amount<0||!Number.isFinite(minimum)||minimum<0||
  !(Number.isFinite(maximum)||maximum===Infinity)||maximum<minimum)return NaN;
 // An exact whole euro must survive the conversion in either direction.
 // Never raise a ceiling or lower a floor that contains part of a euro.
 const edge=(x,round)=>{
  const near=Math.round(x*1000);
  return x===near/1000?near:round(x*1000);
 };
 const low=Math.max(amount>0?1:0,edge(minimum,Math.ceil)),high=edge(maximum,Math.floor);
 if(low>high)return NaN;
 const value=Math.min(high,Math.max(low,amount*1000)),step=weeklyStep49(value/1000)*1000;
 const first=Math.ceil(low/step),last=Math.floor(high/step);
 // If the whole agreed range lies between two ordinary steps, both
 // boundaries still apply. Use the closest admissible whole euro.
 return (first>last?Math.round(value):Math.max(first,Math.min(last,Math.round(value/step)))*step)/1000;
}
const scale11=rating=>.62*2.95**((rating-50)/10);
function wage(p){return p.week17|| (p.salaryFactor||1)*scale11(overall(p))}
// A launch strains tissue, a collision transfers kinetic energy. Hazard
// accumulates on those exposures alone. No draw for merely being selected.
// The career supplies a snapshot of the medical context, so this same
// calculation can run in a match worker, quick match or training session.
function assess12(p,exertion,shock,r,training=false){
 if(!(exertion>0||shock>0))return null;
 const prep=p.readiness12,care=prep?.care??0;
 const vulnerability=prep?.risk??(.69+(hash(p.id+'/kwetsbaarheid')%1000)*.00068);
 const energy=Math.max(0,shock||0)**2;
 const fatigue=(100-p.fit)/100;
 const age=Math.max(0,(p.age??24)-28);
 const strain=Math.max(0,exertion||0)*.00046*(training?.66:1);
 const contact=energy*.00285;
 const hazard=(strain+contact)*vulnerability*(1+fatigue*(1.9+fatigue))*(1+.024*age)*(1.26-.0045*p.stamina);
 if(r()>=-Math.expm1(-hazard))return null;
 // Only a recent injury can recur. An unrelated impact can still cause
 // an entirely different injury even late in a gradual return.
 const recurrence=!!(prep?.kind&&prep.rehab)&&r()<.7*prep.rehab/(1+care);
 const impact=r()*(strain+contact)<contact;
 const trauma=.62+.72*(impact?Math.sqrt(energy):fatigue)+.18*Number(recurrence);
 // Continuous, right-tailed healing time. Large traumas, occasionally
 // even in a fresh player, can carry through the off-season.
 const recovery=-Math.log1p(-r());
 const healing=impact?prep?.impactHealing??prep?.healing:prep?.healing;
 const days=Math.max(1,Math.ceil((1+3.3*recovery**2.25)*trauma*(healing??1)));
 const severity=days>=12?3:days>=4?2:1;
 const kind=recurrence?prep.kind:
  impact?(severity===1?'Kneuzing':severity===2?'Verstuikte enkel':days>80?'Kniebandletsel':'Enkelbandletsel'):
  (severity===1?'Spierklachten':severity===2?'Verrekking':days>80?'Peesletsel':'Spierscheur');
 return {severity,days,kind,recurrence};
}
// Expenditure is measured in current fitness points. Equal actions cost a
// smaller proportion of remaining reserves for an athlete with more stamina.
// Resting, choosing a formation and spending time on the pitch have no cost.
function kickCost12(power){return power*(.65+4.4*power)}
function exert12(p,effort,shock=0){
 if(p.out21||!(effort>0||shock>0))return 0;
 const impact=Math.max(0,shock);
 const resistance=(1.34-.0066*p.stamina)*(1+Math.max(0,(p.age??24)-29)*.014);
 // The lost energy from an impact scales with squared velocity change.
 const dose=(Math.max(0,effort)+.90*impact*impact)*resistance;
 const load=-p.fit*Math.expm1(-dose/100);
 p.fit-=load;
 p.effort21=(p.effort21||0)+load;
 if(impact>0){
  p.contacts12=(p.contacts12||0)+1;
  p.impacts12=(p.impacts12||0)+impact;
 }
 return load;
}
function injuryLoad12(p,issue){
 // Exertion has already been paid. Charge only the incremental loss
 // when a later contact worsens an existing injury.
 const factor=[1,.97,.87,.72];
 p.fit*=factor[issue.severity]/factor[p.hurt21||0];
 p.injury12=issue;p.hurt21=issue.severity;p.absence21=issue.days;
}
function pause12(p,minutes=15){
 if(p.out21||p.hurt21||!(minutes>0))return;
 // Short breaks can restore a fraction of acute expenditure, never repair
 // an injury or repurchase a rest day missed before the match.
 const room=Math.min(100,p.startFit12??(p.fit+(p.effort21||0)))-p.fit;
 if(room>0)p.fit-=room*Math.expm1(-minutes*(.0075+.0001*p.stamina));
}
const fraction12=fit=>Math.min(1,Math.max(0,(fit??100)*.01));
const capacity12=fit=>Math.sqrt(fraction12(fit));
const precision12=p=>p.aim*capacity12(p.fit);
// Retain the launch curves used by saved shots. Rules 7 leave rolling
// losses and the collision solver intact. Only the player's available
// launch speed and legal release directions change for new shots.
const launchBase=k=>275+1.4*k+.077*k*k+.00020*k*k*k;
const launch6=k=>415+2.35*k+.012*k*k+.000390*k*k*k;
const launchSpeed=k=>launch6(k)+.017*Math.max(0,k-40)**2;
const powerLimit=(p,fit=p.fit)=>launchSpeed(p.power)*capacity12(fit);
const shotLimit=(p,rules)=>rules<6?launchBase(p.power)*capacity12(p.fit):rules===6?launch6(p.power)*capacity12(p.fit):powerLimit(p);
// The same increase for every disc keeps their mass ratios intact.
// Recorded shots already carry their own masses.
const bodyMass=p=>1.05*(.79+1.24*(p.mass/78)**1.65);
const aimRange=(p,fit=p.fit)=>powerLimit(p,fit)*.235;

function angleIncrement(p){
 const precision=precision12(p);
 // Quantise symmetrically in four quadrants, with one tick per quadrant
 // when the disc can no longer resolve a finer direction.
 const ticks=4*Math.max(1,Math.round((52*capacity12(p.fit)+precision*precision*(.086+.00068*Math.max(0,precision-40)))/4));
 return 2*Math.PI/ticks;
}
function releaseAngle(p,angle){
 const increment=angleIncrement(p);
 return Math.round(angle/increment)*increment;
}

// Tactical composure is stable per individual, including players in old saves.
const insight=p=>hash(String(p.id??p.name??'speler'))%100;
function timeContribution(p){
 const composure=.60*p.aim+.40*insight(p);
 return Math.round((1.02+.0125*composure)*Math.sqrt(capacity12(p.fit))*100)/100;
}
function effective12(p){
 const speed=powerLimit(p),fit=p.fit??100;
 return {power:p.power*capacity12(fit),aim:precision12(p),mass:p.mass,stamina:p.stamina,fit,
   time:timeContribution(p),speed,range:speed*.235};
}
