// Isolate academies from transfers, first-team turnover and changes to
// facilities. Compare identical seeds against SSL_SITE pointing at 2.34.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_facilities:G,world_birthdays:B,core_players:P}=await engine();
const seed=Number(process.argv[2]||23518);
for(const mode of G.setSupport?[-1,0,1]:[0]){
 const w=C.createWorld('c0',seed),teams=Object.values(w.teams);
 const values=[],gains=[];
 let empty=0;
 for(const t of teams.filter((t,i)=>i%8===0||t.id==='c30')){
  const scope={...w,teams:{[t.id]:t},club:t.id,free:[],news:[],year:1,day:0};
  if(mode)assert.ok(G.setSupport(scope,t,'academy',mode));
  M.intake12(scope,t,0,B.playerRegistry(scope));
  for(let i=0;i<10;i++){
   scope.year=i+1;
   scope.day=0;
   const calendar={year:scope.year,teams:{team:{roster:[],intake14:t.intake14}},free:[],day:0};
   B.birthdays(calendar,true);
   const group=t.intake14.players,arrivals=group.filter(p=>p.school29[1]===i+1);
   if(!arrivals.length)empty++;
   values.push(...arrivals.map(P.overall));
   const before=group.map(P.overall);
   for(let d=1;d<=172;d++){
    calendar.day=scope.day=d;B.birthdays(calendar);C.academy14.review(scope);
   }
   scope.day=172;
   M.intake12(scope,t,i+1,B.playerRegistry(scope));
   gains.push(...group.map((p,j)=>P.overall(p)-before[j]));

  }
 }
 const mean=a=>+(a.reduce((s,n)=>s+n,0)/a.length).toFixed(4);
 console.log(JSON.stringify({seed,mode,cohorts:teams.filter((t,i)=>i%8===0||t.id==='c30').length*10,empty,n:values.length,
  entry:mean(values),top:Math.max(...values),low:Math.min(...values),years:gains.length,growth:mean(gains)}));
}
