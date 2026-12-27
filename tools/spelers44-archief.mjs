// Fixed-random-stream checks only. No season, deal or calendar is advanced.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_abroad:B,world_recruitment:R,core_players:Q,data_nations:A,core_random:{hash,random},talent29:Y}=await engine();
const w=C.createWorld(null,23901);
const targets=[['Giacomo Bianco','ITA',93,'Lazio'],['Iker Domínguez','ESP',91,'Real Betis'],['Lennart Schmidt','GER',90,'Frankfurt'],['Freddie Cooper','ENG',99],['Désiré Bonnet','FRA',99],['Nicolò Bianchi','ITA',79]];
const records=[];
for(const t of Object.values(w.teams)){
 for(let cohort=0;cohort<11;cohort++){
  const r=random(hash([w.seed,cohort,t.id,'lichting'].join('/')));
  // Upper bound from production() (academy <= 10, path <= 1, skill <= 100).
  const weather=hash([w.seed,cohort,t.id,'cohort'].join('/'))/4294967296;
  const capacity=(.66+.34*Math.sqrt(10)+.42+.39+.24+.16)*(.79+.42*weather);
  for(let i=20,wait=0;(wait-=Math.log(1-r()))<=capacity;i++){
   const base=Y.entry42(w,t.id,cohort,1,r);
   const seed=hash([w.seed,cohort,t.id,i,'youth'].join('/'));
   const k=Math.floor(r()*5),p=Q.player(t,seed,base,k,true,seed);
   for(const [name,nat,rating,school] of targets){
    if(school&&!t.name.includes(school)||Q.overall(p)<rating)continue;
    const draws=random(seed);
    draws();
    const migrant=A.nameFor(nat,draws);
    const age=17+Math.floor((()=>{const rng=random(seed);rng();return rng()})()*3);
    const local=random(seed);local();local();
    if(A.nameFor(nat,local)!==name&&migrant!==name)continue;
    assert.equal(age,p.age);
    const value=education=>Q.overall(Q.player(t,seed,base-53*(1-education**1.35),k,true,seed));
    let low=0,high=1;
    for(let n=0;n<40;n++){
     const mid=(low+high)/2;
     if(value(mid)<rating)low=mid;else high=mid;
    }
    const candidate=Q.player(t,seed,base-53*(1-high**1.35),k,true,seed);
    Object.assign(candidate,{name,nat,school29:[t.id,cohort+1,rating]});
    candidate.week17=D.initialWage12(t,candidate);
    assert.equal(Q.overall(candidate),rating);
    const profile={};
    const scope={...w,year:cohort+1,teams:{...w.teams}};
    const own=scope.teams[t.id]={...t,intake14:{year:scope.year,players:[candidate]}};
    if(name!=='Nicolò Bianchi')for(const day of [0,26,164,172]){
     scope.day=day;
     const seen=[],considered=[];
     for(const who of Object.values(scope.teams).concat(B.schools42(scope))){
      if(!Y.seen(scope,who,own,candidate))continue;
      seen.push(who.id);
      const depth=R.view14(scope,who);
      const d=who.outside42?{...depth,wageRoom:B.room42(scope,who)/52}:depth;
      const score=Y.wanted(scope,who,own,candidate,d,R.recruitmentNeed(who,d));
      if(who!==own&&!(score>0))continue;
      const ask=Y.ask(scope,who,own,candidate,undefined,3);
      const reason=Y.blocked(scope,who,own,candidate,ask);
      considered.push([who.id,+score.toFixed(3),ask.weekly,Math.round(ask.minutes),reason,!!ask.accept]);
     }
     profile[day]={seen,considered};
    }
    const a=Object.fromEntries(['power','aim','mass','stamina'].map(key=>[key,+Q.ability12(p,key).toFixed(3)]));
    records.push({name,school:t.name,club:t.id,year:cohort+1,id:p.id,age,level:rating,applicant:+wait.toFixed(3),
     minEducation:+high.toFixed(4),aptitude:a,maximum:value(1),profile,draws:[2,3,4].map(y=>+(hash([w.seed,cohort+y,p.id,'proefperiode'].join('/'))/4294967296).toFixed(3))});
   }
  }
 }
}
console.log(JSON.stringify(records,null,2));
