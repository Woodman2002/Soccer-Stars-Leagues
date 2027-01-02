// Look for natural opening examples. No offers are made in the game world.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_market:M,world_finance:F,core_players:P}=await engine();
const first=Number(process.argv[2]||23901),amount=Number(process.argv[3]||16);
for(let seed=first;seed<first+amount;seed++){
 const w=C.createWorld(null,seed);
 const sorted=w.free.slice().sort((x,y)=>P.overall(y)-P.overall(x)),top=[];
 for(const p of sorted){
  if(P.overall(p)<92&&p!==sorted[0])break;
  const quotes=[];
  for(const t of Object.values(w.teams)){
   const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
   if(!q||!Number.isFinite(q.weekly))continue;
   const permit=M.permitBid11(w,t,0,q.fee,q.weekly);
   const covered=F.bridgeRoom44(w,t,q.weekly,q.fee);
   const fits=D.withinOwner21(t,0,q.weekly,w);
   const safe=F.sustainableSigning(w,t,{...p,week17:q.weekly},q.fee+D.due20(w,t),0,w.day,undefined,q);
   const full=Math.round(1000*(q.weekly*52*q.years+q.fee));
   quotes.push({years:q.years,full,safe,id:t.id,name:t.name,rating:t.rating,division:t.division,willing:q.willing,reason:q.reason,role:q.role,fee:q.fee,weekly:q.weekly,
    cash:t.cash,cover:covered,immediate:permit.ok,why:permit.reason,owner:fits});
  }
  assert.ok(quotes.length);
  const close=quotes.filter(q=>q.willing).sort((a,b)=>Math.abs(a.weekly-81)-Math.abs(b.weekly-81))[0];
  top.push({id:p.id,name:p.name,age:p.age,rating:P.overall(p),prior:p.prior20,close,quotes});
 }
 console.log(JSON.stringify({seed,free:w.free.length,top}));
}
