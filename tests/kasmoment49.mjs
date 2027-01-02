import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,core_players:P}=await engine();
const sample=C.createWorld('c0',23901);
const salary=t=>F.cash(P.wage(t.roster[0]));
for(const kind of ['ruimte','verbod','eigenaar','trainer']){
 const w=kind==='trainer'?C.createWorld('c95',23901):structuredClone(sample);
 const t=w.teams[kind==='eigenaar'||kind==='trainer'?'c95':'c0'];
 if(kind==='eigenaar'){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 if(kind==='ruimte'){
  t.cash=.5;
  for(const p of t.roster)p.week17=.1;
  const [a]=F.paymentCalendar43(w,t),b=F.budgetForecast(w,t);
  console.log('Laag en herstel',a.first,a.recovery,b.closing);
  assert.equal(a.first.day,1);assert.equal(a.first.cash,-1.5);
  assert.equal(a.recovery.day,3);assert.ok(b.closing>0);
 }
 if(kind==='verbod'){
  t.cash=-3;t.watch11={level:6,action:'ban',ban:true,deadline:35,deficit:0,shortfall:3,initial:3,reserve:6,
   sinceYear:w.year,lateYear:w.year,lateDay:w.day,started:w.day};
  t.deadline22={year:1,day:21};
 }
 const name=t.roster[0].name,weekly=salary(t);
 writeFileSync(process.argv[2]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
 writeFileSync(process.argv[2]+'/'+kind+'-wage.json',JSON.stringify({name,weekly}));
 console.log(kind,t.name,name,weekly);
}
