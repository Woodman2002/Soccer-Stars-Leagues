// Three complete ordinary opening days. Repeat the same decisions with one
// different board preference. Keep original calendars, offers and day seed.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {openingO42} from '../tests/openingO42.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_market:M,world_competitions:K,world_recruitment:R,core_players:P}=await engine();
const sample=C.createWorld(null,23901);
sample.exact=true;sample.perHalf=20;
const euro=v=>Number.isFinite(v)?Math.round(v*1000):null;
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const original=sha(sample);
function describe(w,t){
 const roster=t.roster.filter(p=>p.coverSlot==null).map(p=>({id:p.id,name:p.name,rating:P.overall(p),age:p.age,weekly:euro(P.wage(p)),years:p.contract})).sort((a,b)=>b.rating-a.rating);
 const amounts=F.commitment42(w,t);
 return {club:t.name,cash:euro(t.cash),debt:euro(t.debt20||0),players:roster.length,
  quality:roster.length>=5?roster.slice(0,5).reduce((a,p)=>a+p.rating,0)/5:null,
  bench:roster.slice(5,7).map(p=>p.rating),weekly:roster.reduce((s,p)=>s+p.weekly,0),
  forecast:amounts.rows.slice(0,3).map(r=>[r.year,euro(r.cash),euro(r.downside)]),roster};
}
function day(c,finance){
 const w=structuredClone(sample),deals=[],inner=D.aiDeal;
 if(c!=null)w.teams[c].board20.finance=finance;
 const normalized=structuredClone(w);
 if(c!=null)normalized.teams[c].board20.finance=sample.teams[c].board20.finance;
 assert.equal(sha(normalized),original);
 D.aiDeal=function(v,t,p,s,price,relief,flags,fee,report,info){
  const ans=inner.apply(this,arguments);
  if(w.teams[t.id]===t&&ans?.willing)deals.push({club:t.id,id:p.id,name:p.name,from:s?.id||'vrij',age:p.age,fee:euro(fee),sign:euro(ans.fee),weekly:euro(ans.weekly),years:ans.years});
  return ans;
 };
 try{C.advance(w,{until:0,stop:false})}finally{D.aiDeal=inner}
 assert.equal(w.day,1);
 return {w,deals};
}
const baseline=day();
const counts=Object.entries(sample.teams).map(([id,t])=>{
 const names=new Set(t.roster.map(p=>p.id));
 return {id,n:new Set(baseline.deals.filter(x=>x.club===id).map(x=>x.id)).size,
  signed:baseline.w.teams[id].roster.some(x=>!names.has(x.id))};
}).filter(x=>x.n>0&&x.signed).sort((a,b)=>b.n-a.n||a.id.localeCompare(b.id));
// Fixed before the alternatives. No selection on the sign of a difference.
const who=counts[0].id,base=sample.teams[who],before=describe(sample,base);
function observe({w,deals}){
 const t=w.teams[who],after=describe(w,t);
 const other=Object.values(w.teams).filter(q=>q.id!==who&&sha(q)!==sha(baseline.w.teams[q.id])).map(q=>q.name);
 const changes=after.roster.filter(p=>!before.roster.some(x=>x.id===p.id));
 const bids=(w.tenders28||[]).filter(o=>o.buyer===who).map(o=>[o.id,o.due,euro(o.fee)]);
 return {finance:t.board20.finance,changes,bids,other,after,quotes:deals.filter(x=>x.club===who),moves:w.moves};
}
const tests=[baseline,day(who,.05),day(who,.95)];
const regular={id:who,before,selected:counts[0],opening:original,branches:tests.map(observe)};
const sought=new Set(regular.branches.flatMap(x=>[...x.changes.map(p=>p.id),...x.bids.map(r=>r[0])]));
for(const b of tests)C.advance(b.w,{until:2,stop:false});
for(const [i,t] of tests.entries()){
 assert.equal(t.w.day,3);
 const final=observe(t);delete final.quotes;
 final.others=Object.values(t.w.teams).filter(q=>q.id!==who&&sha(q)!==sha(baseline.w.teams[q.id])).map(q=>q.name);
 final.sought=Array.from(sought,id=>{
  const club=Object.values(t.w.teams).find(q=>q.roster.some(p=>p.id===id));
  const p=(club?.roster||t.w.free).find(p=>p.id===id);
  return {id,name:p?.name,employer:club?.name||(p?'vrij':'elders'),wage:club?euro(P.wage(p)):null};
 });
 regular.branches[i].day2=final;
}
function disputed(finance){
 const w=structuredClone(sample),t=w.teams.c23;
 t.cash=235.599;
 const people=openingO42(w,'pulvodp-0','p1xgjdmm-0');
 const candidates=people.map(p=>{
  const report=R.report9(w,t,p);
  const deal=D.aiDeal(w,t,p,null,0,0,null,0,report);
  assert.ok(deal.willing);
  return {seller:null,p,fee:0,deal,report};
 });
 const opening=describe(w,t);
 t.board20.finance=finance;
 const need=R.recruitmentNeed(t,R.view14(w,t));
 const options=candidates.map(x=>{
  const v=R.strategy42(w,t,x.report,need,R.recruitScore(t,x.report,0,need),x);
  const q=F.commitment42(w,t,x.p,x.deal);
  return {name:x.p.name,score:v.score,weekly:euro(x.deal.weekly),fee:euro(x.deal.fee),cost:euro(v.cost),years:x.deal.years,exposed:euro(v.uncovered),ok:q.ok};
 });
 const choices=candidates.map((x,i)=>({...x,fit:options[i].ok?options[i].score:-Infinity})).filter(x=>x.fit>0).sort((a,b)=>b.fit-a.fit);
 const preferred=choices[0]?.p.name;
 if(choices.length)R.resolveBids42(w,[{buyer:t,choices}]);
 const pending=w.tenders28?.find(x=>x.buyer===t.id);
 if(pending){w.day=pending.due;M.resolve28(w,true)}
 const signed=describe(w,t);
 const selected=signed.roster.filter(p=>!opening.roster.some(x=>x.id===p.id));
 assert.equal(selected.length,1);
 assert.equal(selected[0].name,preferred);
 assert.equal(w.moves,1);
 assert.equal(w.free.some(p=>p.id===selected[0].id),false);
 // Compare the actual next invoice and payroll in isolation, no later
 // market decisions or fabricated results credited to either branch.
 assert.ok(w.day<=1,'De termijn viel na de eerste afrekening op dag '+w.day);
 const answerDay=w.day;w.day=1;F.licence9(w,t);
 const due=D.payDay11(w,1);w.day=due;
 F.month11(w,1/52);D.payroll21(w,1/52);
 const settled=describe(w,t);
 return {finance,answerDay,club:t.name,opening,options,preferred,selected,signed,due,settled,arrears:euro(t.playerDue11||0)};
}
const individual=[disputed(.05),disputed(.95)];
assert.notEqual(individual[0].preferred,individual[1].preferred);
assert.equal(sha(sample),original);
console.log(JSON.stringify({regular,individual},null,1));
