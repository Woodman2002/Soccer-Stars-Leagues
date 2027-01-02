// Supplement to the main simulation. Two isolated copies, no artificial
// capital. Only the free-agent variant starts from a changed registration.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const {world_career:C,world_abroad:B,world_deals:D,world_international:I,world_market:M,
 world_recruitment:R,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);
const brazil=w=>B.employer42(w,'extBRA');
const id=brazil(sample).roster[0].id;
const player=w=>brazil(w).roster.find(p=>p.id===id);
const unique=w=>assert.equal([...Object.values(w.teams),...B.schools42(w),{roster:w.free}]
 .flatMap(t=>t.roster.filter(p=>p.id===id)).length,1);
const result={id,name:player(sample).name,age:player(sample).age,years:player(sample).contract,desks:[]};
for(const division of [0,2,4]){
 const desks=[];
 for(const controlled of [true,false]){
  const w=structuredClone(sample),t=Object.values(w.teams).find(t=>t.division===division);
  w.club=controlled?t.id:'c1';
  const s=brazil(w),p=player(w);
  assert.equal(D.controls42(w,t),controlled);
  assert.equal(T.filter(w,t,{nat:'BRA',country:s.country}).find(x=>x.p.id===id)?.p,p);
  assert.equal(T.longWatch(w,t,p,s).owner,s.id);
  const x=B.contract42(w,t,s,p),ask=B.quote42(w,s,p,t).ask;
  const report=R.report9(w,t,p);
  const bid={fee:ask,weekly:x.weekly,sign:x.fee,role:x.role,years:x.years};
  const rejection=B.submit42(w,t,s,p,{...bid,weekly:.001}).reason;
  const answer=B.submit42(w,t,s,p,bid);
  desks.push({club:t.name,division:division+1,source:s.id,cash:t.cash,report:report.confidence,bid,rejection,answer});
 }
 assert.deepEqual(desks[0],desks[1]);
 result.desks.push(desks[0]);
}
let w=structuredClone(sample);
const t=w.teams.c0,s=brazil(w),p=player(w),bid=result.desks[0].bid;
const paid=result.paid={before:[t.cash,s.cash],bid};
const counter=B.submit42(w,t,s,p,{...bid,fee:Math.floor(.79*bid.fee)});
assert.equal(counter.counter,bid.fee);
const selected=[id,...I.eligibleNationals(w,'nBRA').map(a=>a.id).filter(k=>k!==id).slice(0,8)];
w.coach='nBRA';
assert.ok(I.chooseNationals(w,'nBRA',selected));
const offer=B.submit42(w,t,s,p,bid);
assert.equal(offer.reason,'');
w.nationalCamp={year:w.year,start:0,end:10,squads:{nBRA:selected},members:Object.fromEntries(selected.map(k=>[k,true]))};
w=JSON.parse(JSON.stringify(w));
w.day=offer.due;B.settle42(w);B.settle42(w);unique(w);
const team=w.teams.c0,source=brazil(w),q=team.roster.find(a=>a.id===id);
assert.ok(q&&I.callups(w).nBRA.roster.includes(q));
assert.equal(w.foreignFlows42.length,1);
paid.after=[team.cash,source.cash];
const salary=B.contract42(w,source,team,q);
const returned={fee:bid.fee,weekly:salary.weekly,years:salary.years,role:salary.role,sign:salary.fee};
const second=B.submit42(w,source,team,q,returned);
assert.equal(second.reason,'');
assert.ok(B.decide42(w,id,source.id,true));
w.day=second.due;B.settle42(w);B.settle42(w);unique(w);
assert.equal(w.foreignFlows42.length,2);
assert.ok(source.roster.includes(q)&&I.callups(w).nBRA.roster.includes(q));
paid.returned=[team.cash,source.cash];paid.flows=w.foreignFlows42;
assert.equal(team.cash,+(t.cash-bid.sign).toFixed(3));
assert.equal(source.cash,+(s.cash-returned.sign).toFixed(3));

const z=structuredClone(sample),e=brazil(z),free=player(z),h=z.teams.c0;
free.prior20=D.previous42(z,e,free);e.roster.splice(e.roster.indexOf(free),1);
free.free20=0;free.contract=0;
for(const k of ['sellOn','loan','terms20','available20','week17','mood17','exit20'])delete free[k];
z.free.push(free);unique(z);
const terms=D.proposal(z,h,free,null,3);
assert.ok(M.offer(z,'free',id,0,3,0,terms.role,terms.weekly,{today14:true}));
// A same-day reply can set a later binding decision date. Resolve on
// that date and check duplicate processing, not an instant signature.
const until=z.offers.find(x=>x.id===id).expires;
const dates=[];
do{
 M.settleOffers(z);M.resolve28(z);M.resolve28(z,true);unique(z);
 const next=z.offers.find(x=>x.id===id);
 dates.push({day:z.day,state:next?.state,reason:next?.wait20,due:next?.due});
 if(h.roster.includes(free)||next?.state!=='open'||!(next.due>z.day))break;
 assert.ok(next.due<=until);
 z.day=next.due;
}while(true);
M.settleOffers(z);M.resolve28(z,true);unique(z);
assert.ok(h.roster.includes(free),JSON.stringify(dates));
assert.equal(h.cash,+(t.cash-terms.fee).toFixed(3));
assert.equal(e.cash,s.cash);
result.free={dates,fee:terms.fee,weekly:free.week17,cash:[h.cash,e.cash]};
console.log(JSON.stringify(result));
