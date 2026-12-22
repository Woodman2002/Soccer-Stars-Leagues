// Independent paired exposures in the actual game worker. Change only the
// facility under review, never the coach, roster, player attributes or draws.
// These are separate trials, not consecutive seasons or guaranteed bonuses.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_training:{health21:H},world_birthdays:B,world_facilities:G,
 world_market:M,world_deals:D,core_players:P,core_random:R,talent29:T}=await engine();
const seed=Number(process.argv[2]||23718),w=C.createWorld('c0',seed);
const clubs=Object.values(w.teams),players=clubs.flatMap(t=>t.roster);
const trials=16,exposures=128,average=(s,n)=>+(s/n).toFixed(5);
function at(t,k,level){
 const team={...t};
 if(k==='academy')team.academy=level-1;
 else team.facilities={...t.facilities,[k]:level-1};
 assert.equal(G.effective(team,k),level);
 return team;
}
for(const level of [1,5,7,8,9,10]){
 const costs={};
 for(const k of ['training','medical','scouting','academy'])if(level>1){
  const t=at(clubs[0],k,level-1),q=G.buildingProposal(w,t,k);
  costs[k]={price:q.cost,days:q.days,year:G.estimate(w,t,q).annual};
 }
 let points=0,fit=0,hurt=0,lost=0,days=0,confidence=0,error=0,seen=0;
 let entered=0,rating=0,empty=0;
 for(const [i,t] of clubs.entries()){
  const field=at(t,'training',level),care=at(t,'medical',level),scout=at(t,'scouting',level);
  const scope={...w,club:t.id,teams:{...w.teams,[t.id]:scout}};
  days+=T.quote(scope,scout,'').days;
  for(const p of clubs[(i+1)%clubs.length].roster){
   confidence+=M.scouting20(scope,p);
   error+=Math.abs(M.guess20(scope,p,'rating')[2]-P.overall(p));
   seen++;
  }
  for(const p of t.roster){
   fit+=H.recovery(field,p,0,3,w);
   for(let j=0;j<trials;j++)
    points+=D.practice12({seed:seed+j,year:1},field,structuredClone(p),'aim',5);
   const actor={...p,fit:70,readiness12:H.ready(w,care,p)};
   for(let j=0;j<exposures;j++){
    const result=P.assess12(actor,4,1.5,R.random(R.hash([seed,p.id,j].join('/'))));
    if(result){hurt++;lost+=result.days}
   }
  }
 }
 for(let j=0;j<trials;j++){
  const scope={...w,seed:seed+j},register=B.playerRegistry(w);
  for(const t of clubs){
   const team=at(t,'academy',level);
   M.intake12(scope,team,0,register);
   if(!team.intake14.players.length)empty++;
   for(const p of team.intake14.players){entered++;rating+=P.overall(p)}
  }
 }
 assert.equal(seen,players.length);
 console.log(JSON.stringify({seed,level,costs,players:seen,
  training:{attempts:trials*seen,points,mean:average(points,trials*seen),threeDayRecovery:average(fit,seen)},
  medical:{exposures:exposures*seen,hurt,lost,daysPerInjury:average(lost,hurt)},
  scouting:{worldDays:average(days,clubs.length),confidence:average(confidence,seen),absoluteError:average(error,seen)},
  academy:{cohorts:clubs.length*trials,entered,empty,rating:average(rating,entered)}}));
}
