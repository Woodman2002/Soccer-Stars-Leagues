import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_deals:D,world_coach_finance:I}=await engine();
const w=C.createWorld(null,23901);
const t=w.teams.c4,qty=10,price=D.shareQuote22(w,t,qty).ask;
assert(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
D.tradeOwner21(w,t,qty,price);
assert(I.allot42(w,t,price));
for(let day=0;day<=2;day++)C.advance(w,{until:day,stop:false});
const quotes=[];
for(const t of Object.values(w.teams)){
 const a=t.media44;if(!a)continue;
 const early=a.status==='signed'&&a.day===2;
 const j=early?a.judge:F.mediaJudgment44(w,t),q=F.debt10(w,t);
 const f=F.fieldUse44(w,t),p=F.commitment42(w,t).rows;
 quotes.push({name:t.name,id:t.id,level:t.division+1,early,stake:a.pct,advance:a.advance,base:a.base,up:a.higher,down:a.lower,cash:t.cash,debt:t.debt20,schedule:q.limit,school:f?.net,rate:Math.round((a.base/a.advance-1)*1000)/10,board:t.board20.debt,plan:p.map(x=>x.cash),...j});
}

// Isolate the same funding decision from later wage and transfer traffic.
// The genuine loan or refusal must match the terms, with no second payment.
F.mediaDay44(w);
for(const a of quotes){
 const t=w.teams[a.id];
 if(a.riskChoice==='lenen'){
  assert.equal(t.media44.status,'refused');
  assert.equal(t.debt20,a.funding.amount);
 }
 if(a.sign){
  assert.equal(t.media44.status,'signed');assert.equal(t.flows.investor,a.advance);
 }
 console.log(JSON.stringify({...a,day3:t.media44.status,paid:t.flows.investor||0,borrowed:t.flows.principal20||0}));
}
