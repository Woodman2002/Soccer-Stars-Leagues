import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,core_players:Q}=await engine();
const sample=C.createWorld(null,23901);
const profile=(p,r,age=25,contract=3)=>Object.assign(p,{power:r,aim:r,mass:r,stamina:r,fit:100,age,contract,
 profile:'Anker',potential:r,confidence:90,week17:Q.scale11(r),injuredUntil:0,suspended20:0});
function squad(quality=[95,94,93,92,91,90,88]){
 const w=structuredClone(sample),t=w.teams.c170;
 w.day=24;
 w.fixtures=Array.from({length:14},(_,i)=>({day:27+7*i,h:t.id,a:'c35',type:i?'league':'cup'}));
 t.roster=t.roster.slice(0,quality.length).map((p,i)=>profile(p,quality[i]));
 t.cash=35000;
 const read=()=>R.recruitmentNeed(t,R.view14(w,t));
 const quote=(p,fee,years=1,role=2,n=read())=>{
  const deal={willing:true,years,weekly:Q.wage(p),fee:1,role};
  const sport=R.recruitScore(t,p,0,n);
  return R.strategy42(w,t,p,n,sport,{deal,fee});
 };
 return {w,t,read,quote};
}

test('BM1. Volledige bank telt de twee wissels en de voorziene roulatie niet bovenop elkaar',()=>{
 const {t,read}=squad();
 const n=read(),d=n.depth;
 assert.ok(d.needSubs<2&&d.ready42===7&&d.rest>0&&d.contingencies>0);
 assert.ok((n.coverPlan?.immediate||0)<=Math.max(0,d.target-7)+1e-10);
 const before=t.roster.length;
 t.roster.pop();
 assert.ok(read().coverPlan.immediate>=1);
 t.roster.pop();
 assert.ok(read().coverPlan.immediate>=2);
 assert.equal(before,7);
});

test('BM2. Een dure achtste speler met weinig perspectief is geen oplossing voor een al bezette bank',()=>{
 const {w,t,read,quote}=squad();
 const reserve=profile({id:'reserve'},76,36),before=structuredClone(t);
 const n=read(),forecast=R.minutes42(w,t,reserve,2,'now');
 assert.ok(forecast.games===14&&forecast.minutes<30);
 const paid=quote(reserve,4600);
 assert.ok(Number.isFinite(paid.score)&&paid.score<0);
 const key=profile({id:'direct'},94,25);
 const better=quote(key,4600,1,6);
 assert.ok(better.score>0&&better.score>paid.score);
 assert.deepEqual(t,before);
});

test('BM3. Dezelfde kandidaat krijgt meer ruimte bij echte uitval, daarna vervalt de extra dekking',()=>{
 const {t,read,quote}=squad([85,85,85,85,85,85,85,85]);
 const reserve=profile({id:'reserve'},70,29),before=quote(reserve,90);
 for(const p of t.roster.slice(0,3))p.suspended20=55;
 const blocked=read(),urgent=quote(reserve,90);
 assert.equal(blocked.depth.ready42,5);
 assert.ok(blocked.coverPlan.immediate>=2&&urgent.score>0&&urgent.score>before.score);
 for(const p of t.roster.slice(0,3))p.suspended20=27;
 assert.equal(read().depth.ready42,8);
 for(const p of t.roster)p.suspended20=0;
 assert.equal(quote(reserve,90).score,before.score);
});

test('BM4. De inschrijving, de lege bank en de opvolging van vertrekkers zijn verschillende kosten',()=>{
 const {w,t,read,quote}=squad([86,85,84,83,82,81,80,79,78]);
 const p=profile({id:'nieuw'},79,21);
 p.potential=81;
 const base=read(),earlier=quote(p,300,3,1);
 for(const q of t.roster.slice(0,5))q.contract=1;
 const thin=read();
 assert.equal(thin.coverPlan.registration,1);
 assert.ok(thin.coverPlan.future>0&&!thin.coverPlan.immediate);
 assert.equal(thin.coverPlan.gap,Math.max(thin.coverPlan.registration,thin.coverPlan.future));
 assert.ok((base.coverPlan?.future||0)<thin.coverPlan.future);
 const short=quote(p,300,1,1),long=quote(p,300,3,1);
 assert.ok(long.score>short.score&&long.score>earlier.score);
 assert.ok(long.cost>short.cost&&short.weeks<52&&long.weeks>104);
 assert.ok(R.minutes42(w,t,p,1,'now').share<R.minutes42(w,t,p,1,'next').share);
});

test('BM5. Duurdere rechten leggen méér beslag bij nauwelijks verwachte inzet, ook bij identiek salaris en sportoordeel',()=>{
 const {w,t,read}=squad([84,84,84,84,84,84,84,84]);
 const n=read(),deal={willing:true,years:1,weekly:1,fee:2,role:0};
 function exposure(r){
  const p=profile({id:'speler'},r,26),measure=fee=>R.strategy42(w,t,p,n,4,{deal,fee});
  const free=measure(0),paid=measure(1000);
  assert.ok(Number.isFinite(paid.score)&&paid.score<free.score);
  assert.equal(Math.round((paid.cost-free.cost)*1000),1e6);
  return free.score-paid.score;
 }
 assert.ok(exposure(70)>exposure(84));
});

test('BM6. Een bereikbare ontwikkelingsplaats blijft een optie zonder directe basisminuten',()=>{
 const {w,t,read,quote}=squad([85,84,83,82,81,80,79,78]);
 const p=profile({id:'talent'},76,18);
 const n=read(),untrained=quote(p,100,3,0);
 const talent={...p,potential:92};
 const long=quote(talent,100,3,0);
 assert.ok(R.minutes42(w,t,talent,0,'now').share<.3);
 assert.ok(R.marginal42(t,talent,n).gain===0);
 assert.ok(long.score>untrained.score);
 const q=profile({id:'opvolger'},78,18);
 q.potential=92;
 t.roster[0].contract=1;t.roster[1].contract=1;
 t.roster[2].contract=1;t.roster[3].contract=1;
 assert.ok(quote(q,100,3,0).score>0);
 assert.equal(quote(q,1e9,3,0).score,-Infinity);
});


test('BM7. Een kandidaat die de inschrijfdatum mist biedt geen dekking voor dat moment',()=>{
 const {w,t,read,quote}=squad([86,85,84,83,82,81,80,79,78]);
 for(const q of t.roster.slice(0,5))q.contract=1;
 const n=read(),deadline=R.squad42(w,t,1).day+17;
 assert.equal(n.coverPlan.registration,1);
 const p=profile({id:'inschrijving'},79,21);
 const next=player=>R.marginal42(t,player,n).shifts.later;
 for(const key of ['suspended20','injuredUntil']){
  const eligible={...p,[key]:deadline},late={...p,[key]:deadline+1},blocked={...p,[key]:deadline+366};
  assert.ok(next(eligible)>0);
  assert.equal(next(eligible),next(p));
  assert.equal(next(late),0);
  assert.equal(next(blocked),0);
  assert.ok(R.minutes42(w,t,late,1,'next').share>0);
  assert.equal(R.minutes42(w,t,blocked,1,'next').share,0);
  assert.ok(quote(eligible,300,3,1,n).score>quote(blocked,300,3,1,n).score);
 }
});
