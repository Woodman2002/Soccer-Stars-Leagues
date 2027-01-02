import {oudeBeginstand} from './beginstand.mjs';
// Voor de aflopende binnenlandse verbintenis geldt het oude loon bij de biedgrens van 24,3.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_abroad:B,world_finance:F,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);
const terms={sign28:5,appearance:true,adjust:true,release:true};
function scenario(external=false){
 const w=external?structuredClone(sample):oudeBeginstand(23901);w.day=172;
 const employer=id=>w.teams[id]||B.employer42(w,id);
 const s=employer(external?'extPOR':'c0'),p=s.roster.find(a=>a.id===(external?'p420rcr-1':'p11iec7e-1'));
 assert.equal(p.contract,1);
 const offer=(buyer,extra=0)=>{
  const t=employer(buyer),q=B.contract42(w,t,null,p,3);
  const bid={role:q.role,years:q.years,weekly:F.round9(q.weekly+extra),sign:q.fee};
  const result=M.preBid42(w,t,s,p,bid);
  assert.ok(result.deal,result.reason);
  return t;
 };
 const quote=flags=>D.negotiate20(w,s,p,D.proposal(w,s,p,s,3),flags);
 const compare=(q,weekly)=>D.package42(s,p,{...q,weekly}).score;
 return {w,s,p,offer,quote,compare};
}

test('Een verliezend voorcontract kan dezelfde aanvaardbare verlenging niet alsnog uit de vergelijking drukken',()=>{
 const {w,s,p,offer}=scenario();
 const renew=weekly=>M.renewalTerms(w,p.id,3,7,weekly,terms);
 const first=offer('c35',5);
 const one=renew(24.3);
 assert.ok(one.accept&&one.affordable,one.reason);
 const best=M.preAlternatives42(w,p)[0];
 const other=offer('extGER');
 const [a,b]=M.preAlternatives42(w,p);
 assert.equal(a.buyer,first);assert.equal(b.buyer,other);
 assert.ok(a.score>b.score);assert.equal(a.score,best.score);
 const two=renew(24.3);
 assert.ok(two.weekly>one.weekly,'de extra concrete belangstelling verhoogt de vraagprijs');
 assert.ok(two.minimum<24.3);
 assert.ok(two.accept&&two.affordable,two.reason);
 assert.equal(renew(.001).accept,false);
 assert.equal(M.renew(w,p.id,3,7,24.3,terms),true);
 assert.equal(p.week17,24.3);assert.equal(p.mood17.club,s.id);
 assert.equal(w.preBids42.length,0);assert.equal(M.agreement14(w,p),null);
});

for(const external of [false,true])test('Dezelfde voorwaarden houden hun waarde tijdens de biedronde bij '+(external?'een externe werkgever':'een club uit de acht landen'),()=>{
 const {w,s,p,offer,quote,compare}=scenario(external);
 // A checkbox asks for a fresh suggestion based on today's wage demand.
 // Keep the accepted euro amount fixed when comparing identical packages.
 const initial=quote(terms),fixed={...terms,appearance:initial.options20.appearance};
 assert.ok(fixed.appearance>0);
 const base=quote(fixed),bare=quote({sign28:5}),weekly=external?36:24;
 const outside=offer(external?'extPOL':'c35',5);
 const one=quote(fixed);
 const rival=offer(external?'c0':'extGER');
 const two=quote(fixed);
 assert.deepEqual([one.options20.appearance,two.options20.appearance],[fixed.appearance,fixed.appearance]);
 assert.ok(quote(terms).options20.appearance>fixed.appearance);
 assert.equal(D.agent28(w,s,p).offers,2);
 assert.ok(two.minimum>one.minimum&&one.minimum>base.minimum);
 assert.ok(D.response42(w,s,p,two,weekly).agreed);
 assert.equal(two.options20.dropPrice42,base.options20.dropPrice42);
 assert.equal(one.options20.dropPrice42,base.options20.dropPrice42);
 assert.equal(compare(two,weekly),compare(base,weekly));
 assert.equal(compare(one,weekly),compare(base,weekly));
 assert.equal(compare(quote({sign28:5}),weekly),compare(bare,weekly));
 assert.notEqual(compare(two,weekly),compare(bare,weekly),'opties en variabele premies blijven meetellen');
 assert.ok(compare(quote({...fixed,sign28:30}),weekly)>compare(two,weekly));
 assert.ok(compare(two,weekly+1)>compare(two,weekly));
 assert.ok(!D.response42(w,s,p,two,F.round9(two.minimum-.001)).agreed);
 w.preBids42.reverse();
 assert.equal(compare(quote(fixed),weekly),compare(two,weekly));
 rival.cash=0;
 assert.equal(quote(fixed).minimum,one.minimum);
 assert.ok(M.preDrop42(w,outside,p.id));
 assert.equal(quote(fixed).minimum,base.minimum);
 assert.equal(compare(quote(fixed),weekly),compare(base,weekly));
});

test('De externe werkgever kan de speler behouden en een hoger bod kan de keuze keren',()=>{
 for(const factor of [1,1.15]){
  const {w,s,p}=scenario(true);w.day=86;
  const t=B.employer42(w,'extPOL'),cash=t.cash;
  const {bid}=R.preCandidate42(w,t,s,p,R.report9(w,t,p),B.marketPlan42(w,t).need);
  const q=M.preBid42(w,t,s,p,{...bid,weekly:F.round9(factor*bid.weekly)});
  assert.ok(q.deal,q.reason);
  w.day=q.due;M.resolvePre42(w);
  assert.ok(s.roster.includes(p));
  assert.equal(w.preBids42.length,0);
  if(factor===1){
   assert.equal(M.agreement14(w,p),null);
   assert.ok(p.contract>1);
   assert.equal(t.cash,cash);
  }else{
   assert.equal(M.agreement14(w,p).to,t.id);
   assert.equal(p.contract,1);
   assert.equal(t.cash,F.round9(cash-bid.sign));
  }
 }
});
