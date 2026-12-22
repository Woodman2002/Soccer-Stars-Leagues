import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_facilities:G,world_finance:F,world_training:{health21:H},
 world_market:M,core_players:P,talent29:T,world_deals:D}=await engine();

test('doorlopende blessure, gewone rust en de aard van het letsel',()=>{
 const w=C.createWorld('c0',23518),t=w.teams.c0,[p,q]=t.roster;
 w.day=2;p.fit=56;
 H.injury(w,p,{kind:'Kniebandletsel',days:104},t);
 w.day=19;
 const old=structuredClone(t),ready=H.ready(w,t,q),fit=P.effective12(q);
 const rest=H.recovery(t,q,19,20,w),progress=H.recovery(t,p,2,19,w);
 assert.ok(G.setSupport(w,t,'medical',1));
 assert.deepEqual(t.roster,old.roster);
 assert.deepEqual(P.effective12(q),fit);
 assert.equal(H.recovery(t,q,19,20,w),rest);
 assert.equal(H.recovery(t,p,2,19,w),progress);
 assert.ok(H.recovery(t,p,2,24,w)>H.recovery(old,p,2,24,w));
 const a=H.advice(w,t,p);
 assert.equal(a.days,87);assert.equal(a.cleared,false);
 assert.equal(a.kind,'Kniebandletsel');assert.match(a.estimate,/Verwachte/);
 const intensive=H.ready(w,t,q);
 assert.ok(intensive.risk>0&&intensive.risk<ready.risk);
 assert.ok(intensive.healing/ready.healing<intensive.impactHealing/ready.impactHealing);
 const severe=(prep,shock)=>{const draws=[0,.5,.995];return P.assess12({...q,readiness12:prep},shock?0:10,shock,()=>draws.shift())};
 for(const shock of [0,2]){
  const x=severe(intensive,shock);
  assert.equal(x.severity,3);
  assert.ok(x.days<=severe(ready,shock).days);
 }
 w.day=106;assert.ok(H.advice(w,t,p).rehab);
});

test('afrekening, begroting, gedeeltelijke sluiting en nieuwe seizoenen',()=>{
 const w=C.createWorld('c30',23519),t=w.teams.c30;
 w.day=86;
 const initial=F.settlement(w,t),cash=t.cash,forecast=F.budgetForecast(w,t);
 assert.equal(initial.medical35,2);assert.equal(initial.school29,3);
 const old=structuredClone(t);
 for(const k of ['academy','medical']){
  const q=G.supportOffer(w,t,k,1);
  assert.equal(q.change,F.round9(q.extra*(1-D.portion11(w))));
  assert.ok(G.setSupport(w,t,k,1));
  assert.ok(!G.setSupport(w,t,k,-1));
 }
 assert.equal(t.cash,cash);
 const b=F.settlement(w,t),diff=F.round9(b.operating-initial.operating);
 assert.equal(diff,F.round9(b.medical35+b.school29-5));
 assert.equal(F.round9(forecast.closing-F.budgetForecast(w,t).closing),diff);
 const part=D.portion11(w);
 assert.equal(F.settlement(w,t,null,part).operating,F.settlement(w,old,null,part).operating);
 assert.deepEqual(F.settlement(w,JSON.parse(JSON.stringify(t))),b);
 w.year++;w.day=0;
 assert.equal(F.settlement(w,t).operating-initial.operating,9);
 assert.ok(G.setSupport(w,t,'academy',-1));assert.ok(G.setSupport(w,t,'medical',-1));
 assert.equal(F.settlement(w,t).operating,initial.operating-2);
 t.absent9=['academy'];assert.equal(G.supportOffer(w,t,'academy',1),null);
 assert.equal(F.settlement(w,t).school29,0);
});

test('jeugdstaf werkt via opleiding, zonder terugwerkende kracht of scoutbonus',()=>{
 const w=C.createWorld('c0',23520),t=w.teams.c0;
 M.intake12(w,t,0);w.day=120;
 const players=structuredClone(t.intake14),before=T.staff(t);
 assert.ok(G.setSupport(w,t,'academy',1));
 assert.deepEqual(t.intake14,players);
 assert.equal(T.staff(t).reach,before.reach);
 assert.ok(before.education<T.staff(t,w).education&&T.staff(t,w).education<T.staff(t).education);
 assert.equal(T.overhead(t).network,F.settlement(w,t).network29);
});

test('AI kiest onder dezelfde begrotingsregels, zonder ingreep bij de manager',()=>{
 const w=C.createWorld('c0',23521);w.day=20;
 const counts={};
 for(const t of Object.values(w.teams)){
  const old=F.settlement(w,t);
  G.reviewSupport(w,t);
  let change=0;
  for(const k of ['medical','academy']){
   const m=G.support(t,k);counts[m]=(counts[m]||0)+1;
   if(m)change+=G.supportOffer(w,{...t,support35:null},k,m).change;
  }
  assert.equal(F.settlement(w,t).operating,F.round9(old.operating+change));
 }
 assert.equal(w.teams.c0.support35,undefined);
 assert.ok(counts[-1]&&counts[0]&&counts[1]);
 console.log(counts);
});

test('bouw, zorgniveau en lopende begroting gebruiken dezelfde afdeling',()=>{
 const w=C.createWorld('c0',23522),t=w.teams.c0;
 for(const k of ['academy','medical']){
  const old=F.settlement(w,t);
  assert.ok(G.setSupport(w,t,k,1));
  const baseline=F.settlement(w,t),q=G.buildingProposal(w,t,k);
  assert.ok(baseline.operating>old.operating);
  const care=H.careOf(t),education=T.staff(t).education;
  assert.ok(G.buildFacility(w,t,k));
  const planned=F.settlement(w,t);
  const annual=T.overhead(t,t.construction).total-T.overhead(t).total;
  assert.equal(q.staff29,annual);
  // Round each invoice in euros before comparing. Medical base care
  // costs the same at both levels, only the intensive surcharge changes.
  const fee=n=>F.round9(2+(2+n*n)*(1-D.portion11(w)));
  const due=k==='medical'?fee(q.level+1)-fee(q.level):annual;
  assert.equal(F.round9(planned.operating-baseline.operating),F.round9(due));
  assert.equal(H.careOf(t),care);assert.equal(T.staff(t).education,education);
  w.day=t.construction.due;G.completeBuildings(w);
  assert.equal(F.settlement(w,t).operating,planned.operating);
  if(k==='medical')assert.ok(H.careOf(t)>care);
  else assert.ok(T.staff(t).education>education);
 }
});
