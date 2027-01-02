// Reproduce both the observed boundary and synthetic exact half thousands.
import assert from 'node:assert/strict';
import {engine,observeFinance} from './bundle.mjs';
const {world_career:C,world_finance:F,core_players:P}=await engine('world/game-worker.js',undefined,observeFinance('coverage10'));
const w=C.createWorld(null,23901),t=w.teams.c55,players=t.roster;
assert.equal(t.name,'Burnley');

const variations=Array.from({length:10},(_,i)=>[...t.roster.slice(i),...t.roster.slice(0,i)]);
for(const [i,roster]of variations.entries()){
 const team={...t,roster},cost=roster.reduce((s,p)=>s+P.wage(p),0)*52;
 const booked=F.coverage10(w,team);
 const offered=F.credit9(w,{...team,cash:248.026});
 assert.equal(offered,100);
 console.log(i,cost,booked.room,offered);
}
const service=n=>Math.min(n,Math.round(n*.24)+1)*1000+55*n;
for(const [i,roster] of [[0,variations[0]],[1,variations.find(g=>52*g.reduce((s,p)=>s+P.wage(p),0)>=1475.5)]]){
 assert.ok(roster);
 for(let n=1;n<263;n++){
  const cash=(217526+service(n))/1000;
  const team={...t,roster,cash};
  const get=change=>F.credit9(w,{...team,cash:cash+change/1000});
  const signals=[get(-1),get(-.01),get(0),get(.01),get(1)];
  assert.deepEqual(signals,[n-1,n-1,n,n,n],JSON.stringify({n,cash,signals}));
 }
 console.log('Volgorde',i,'alle kredietgrenzen gecontroleerd');
}

const round=n=>Math.round(n*1000);
for(const num of [10,20,50,99]){
 for(const base of [5000,10000,50000,100000,500000]){
 let errors=0,max=0,seen;
 for(let k=0;k<200;k++){
  const jobs=Array.from({length:num-1},(_,i)=>base+((i*k+4)*913%2000));
  const sum=jobs.reduce((s,n)=>s+n,0)+base;
  jobs.push(base+((125-sum)%250+250)%250);
  const correct=52*jobs.reduce((s,n)=>s+n,0);
  if(correct%1000!==500)throw Error('numerator');
  t.roster=jobs.map((euros,i)=>({...players[i%players.length],id:'test'+i,week17:euros/1000}));
  const s=F.settlement(w,t,null,1,true),money=F.marketIncome(w,t);
  const other=1000*(Math.round(money*(.008+t.manager*.000067))+t.boss20.deal21.pay+2)+round(s.operating)+round(s.maintenance);
  const receipts=round(s.income)+round(F.gatePlan41(w,t));
  const n=1+k,service=1000*Math.min(n,Math.round(n*.24)+1)+55*n;
  const cash=(1000*Math.round(correct/1000)+other-receipts+service)/1000;
  for(const cents of [-100,-1,0,1,100]){
   t.cash=cash+cents/100000;
   const offer=F.credit9(w,t);
   const answer=cents<0?n-1:n;
   if(offer!==answer){
    errors++;
    if(!seen)seen=[k,correct,cents,offer,answer,F.coverage10(w,t).room-service/1000];
    max=Math.max(max,Math.abs(F.coverage10(w,t).room-service/1000));
   }
  }
 }
 assert.equal(errors,0,JSON.stringify({num,base,errors,max,seen}));
 }
}
console.log('20.000 combinaties van weekloon, aantal spelers en kas gecontroleerd');
