import {test} from "node:test";
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_abroad:A,world_deals:D,world_recruitment:R,core_players:Q}=await engine();
const sample=C.createWorld(null,23901);
function desk(n=7,change=()=>{}){
 const w=structuredClone(sample),t=w.teams.c103,s=A.employer42(w,'extPOR');
 w.day=25;
 const domestic=w.teams.c136,p=domestic.roster.find(a=>a.id==='ppzf3cl-6');
 t.cash=50000;
 p.contract=3;
 w.fixtures=Array.from({length:15},(_,i)=>({day:27+7*i,h:t.id,a:'c35',type:'league'}));
 t.roster=t.roster.slice(0,n).map((q,i)=>{
  const r=[95,93,92,91,91,89,85][i];
  return Object.assign(q,{power:r,aim:r,mass:r,stamina:r,fit:100,age:26,contract:3,profile:'Anker',
   potential:r,confidence:87,week17:Q.scale11(r),injuredUntil:0,suspended20:0});
 });
 const make=(rating,source=p)=>Object.assign(R.report9(w,t,source),{power:rating,aim:rating,mass:rating,stamina:rating,fit:100,
  profile:'Aanvaller',confidence:87,potential:rating});
 change(w,t);
 const depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 const grade=(r,fee,share=0)=>{
  const report=make(r),review=L.review42(w,domestic,t,p,report);
  const x=L.tenant42(w,t,p,{priority:0},{fee,share,...(p.contract===1?{end42:L.halfLoanEnd42(w)}:{})},
    {...review,options:[],depth,need});
  const terms={willing:true,years:3,weekly:3,fee:15,role:0,options20:{}};
  const fixed=R.strategy42(w,t,report,need,6,{deal:terms,fee:300});
  return {x,review,fixed};
 };
 return {w,t,s,p,domestic,depth,need,grade,make};
}
test('Dezelfde reserve kan de huur waard worden bij minder kosten, echte minuten of een plaats in de vijf',()=>{
 const {w,t,p,grade}=desk(6);
 const before=structuredClone(w);
 const reserve=grade(76,650,1),cheaper=grade(76,30,0),free=grade(76,0,0),rotation=grade(89,650,1);
 assert.ok(reserve.review.chance<.001&&reserve.x.interest>0);
 assert.ok(Number.isFinite(reserve.x.score)&&reserve.x.score<0);
 assert.ok(free.x.score>cheaper.x.score&&cheaper.x.score>0);
 assert.ok(rotation.review.chance>D.target17[2]&&rotation.x.score>0);
 assert.equal(rotation.x.idle,0);
 assert.equal(free.x.idle,0);
 assert.deepEqual(w,before);
 const missing=desk(4).grade(76,650,1);
 assert.equal(missing.review.chance,1);
 assert.ok(missing.x.score>0&&missing.x.idle===0);
 // A smaller self-chosen wage fraction must not make the unused
 // portion of the very same estimated service more expensive.
 assert.ok(reserve.x.idle>grade(76,650,.5).x.idle);
 const cost=650+52*L.remaining42(w,p)*Q.wage(p);
 const basis=52*(1-D.portion11(w))*Q.scale11(76);
 const unused=1-reserve.review.chance/D.target17[2];
 assert.ok(Math.abs(reserve.x.idle-unused*cost/basis)<1e-8);
 assert.equal(t.roster.length,6);
});
test('Een al ingediend buitenlands huurbod zonder eigen loon kan dezelfde reserveplek dekken',()=>{
 const {w,t,s,grade,depth}=desk(6);
 const first=s.roster.find(a=>a.id==='p55z64n-5');
 const before=grade(85,650,1),service=grade(89,650,1);
 const pending={year:1,day:25,id:first.id,from:s.id,to:t.id,loan:true,due:26,weekly:0,fee:150};
 w.crossBids42=[pending];
 const after=grade(85,650,1);
 assert.ok(before.x.score>0&&after.x.score<0&&after.x.overlap>0);
 assert.ok(before.fixed.score>after.fixed.score);
 assert.equal(after.fixed.cost,before.fixed.cost);
 assert.equal(service.x.score,grade(89,650,1).x.score);
 assert.equal(service.fixed.score,grade(89,650,1).fixed.score);
 assert.equal(t.roster.length,6);
 w.crossBids42.push({...pending});
 assert.equal(grade(85,650,1).x.score,after.x.score);
 w.crossBids42=[pending];pending.due=depth.coverDay42+1;
 assert.equal(grade(85,650,1).x.score,before.x.score);
 pending.due=26;first.suspended20=depth.coverDay42+1;
 assert.equal(grade(85,650,1).x.score,before.x.score);
 first.suspended20=0;
 const old=structuredClone(w);
 grade(85,650,1);
 assert.deepEqual(w,old);
});
test('Hetzelfde buitenlands aanbod volgt het rapport van de huurder en zijn volledige huurafweging',()=>{
 const {w,t,s,depth,need,make}=desk(6),p=s.roster.find(a=>a.id==='p55z64n-5');
 assert.equal(p.name,'Nicolai Nielsen');
 const quote=rating=>{
  const report=make(rating,p),fit=R.recruitScore(t,report,0,need);
  assert.ok(fit>0);
  const hire=L.tenant42,sale=R.strategy42,loans=[],purchases=[];
  L.tenant42=function(g,club,player,pact,terms,review){
   const q=hire.apply(this,arguments);
   if(club===t&&p===player)loans.push({offer:terms,result:q});
   return q;
  };
  R.strategy42=function(g,club,player){
   const q=sale.apply(this,arguments);
   if(club===t&&p.id===player.id)purchases.push(q.score);
   return q;
  };
  let best;
  try{best=A.candidate42(w,t,s,p,report,need,fit,depth.plan,0,{})}
  finally{L.tenant42=hire;R.strategy42=sale}
  assert.ok(loans.length>0);
  const review={...L.borrower49(w,t,p,report),depth,need,held:0};
  for(const x of loans){
   const local=L.tenant42(w,t,p,{priority:0},x.offer,review);
   assert.equal(x.result.score,local.score);
  }
  assert.equal(best?.fit||0,Math.max(0,...purchases,...loans.map(a=>a.result.score)));
  return {best,loans};
 };
 const earlier=L.pathway42(w,s,t,p);
 const modest=quote(62),wanted=quote(76);
 assert.ok(!modest.best?.bid.loan);
 assert.ok(wanted.loans.some(q=>q.result.score>0));
 assert.ok(wanted.best.fit>0);
 assert.deepEqual(L.pathway42(w,s,t,p),earlier);
 assert.ok(!p.loan&&s.roster.includes(p)&&!t.roster.includes(p));
});
test('Een gewone korte huur laat loon na terugkeer uit de vergelijking',()=>{
 const {w,p,grade}=desk(6);
 const long=grade(80,650,1);
 p.contract=1;
 const short=grade(80,650,1);
 assert.ok(short.x.idle<long.x.idle&&short.x.burden<long.x.burden);
 const elapsed=D.portion11(w,L.halfLoanEnd42(w))-D.portion11(w);
 const fraction=(650+Q.wage(p)*52*elapsed)/(650+Q.wage(p)*52*(1-D.portion11(w)));
 assert.ok(Math.abs(short.x.burden/long.x.burden-fraction)<1e-8);
});

test('Alleen beschikbare reserves die sportief voorgaan delen het resterende werk',()=>{
 const baseline=desk(7);
 const {x,review}=baseline.grade(87,10);
 assert.ok(x.interest>0&&review.chance<D.target17[2]);
 const open=baseline.need.coverPlan.immediate;
 // One incumbent reserve ranks ahead, the other ranks behind this
 // report. Only the former reduces insurance work on the next date.
 const unused=1-review.chance/D.target17[2];
 assert.ok(Math.abs(x.work-(1-unused/(1+open)))<1e-8);
 const on=baseline.depth.coverDay42;
 const absent=desk(7,(w,t)=>{t.roster[0].suspended20=on+1});
 const recovered=desk(7,(w,t)=>{t.roster[0].suspended20=on});
 const behind=desk(7,(w,t)=>{t.roster[6].suspended20=on+1});
 assert.equal(absent.depth.ready42,6);assert.equal(behind.depth.ready42,6);
 assert.equal(absent.grade(87,10).x.work,1);
 assert.ok(behind.grade(87,10).x.work<1);
 assert.equal(recovered.grade(87,10).x.work,x.work);
 assert.equal(baseline.grade(89,10).x.work,1);
});

test('Een koopverplichting geeft geen speelminuten als dezelfde spelers ook volgend jaar blijven',()=>{
 const evaluate=(duration,must28)=>{
  const {w,t,depth,need,p,domestic,make}=desk(7,(w,t)=>{
   for(const q of t.roster.slice(-3))q.contract=duration;
  });
  const report=make(87),review=L.review42(w,domestic,t,p,report);
  const x=R.minutes42(w,t,report,null,'next');
  const terms={fee:444,share:.75,option:2200,must28,agreed17:{weekly:4,years:2,willing:true,options20:{}}};
  const context={...review,options:[],depth,need,limit:2500};
  const before=structuredClone(w);
  const result=L.tenant42(w,t,p,{priority:0},terms,context);
  // A repeated review on the same desk can use the fixed prediction.
  assert.deepEqual(L.tenant42(w,t,p,{priority:0},terms,context),result);
  assert.deepEqual(w,before);
  return {...result,now:review.chance,next:x.share};
 };
 const crowded=evaluate(3,false),bought=evaluate(3,true),opening=evaluate(1,true),option=evaluate(1,false);
 assert.equal(crowded.now,bought.now);assert.equal(crowded.next,bought.next);
 assert.equal(crowded.now,crowded.next);assert.ok(crowded.now<D.target17[2]);
 assert.equal(bought.idle,crowded.idle);assert.equal(bought.work,crowded.work);
 assert.ok(bought.idle>0&&bought.work<1);
 assert.equal(crowded.now,opening.now);
 assert.ok(opening.next>D.target17[2]);
 assert.ok(opening.idle===0&&opening.work===1&&opening.score>0);
 assert.ok(bought.idle>option.idle&&option.idle>opening.idle);
});

test('Een betaalbare huurprijs verlaagt de sportieve waarde niet nog voor de vergelijking van totale kosten',()=>{
 const {w,t,p,depth,need,grade,make}=desk(6);
 const base=grade(89,0,1).x,extra=grade(89,450,1).x;
 assert.ok(base.interest>0&&base.score>0&&extra.burden>base.burden);
 assert.equal(base.interest,extra.interest);
 assert.equal(base.idle,0);assert.equal(extra.idle,0);
 // Same direct outlay through a lower wage share and a higher fee.
 // A liquidity difference would still be relevant on the due dates.
 const total=52*L.remaining42(w,p)*Q.wage(p);
 const upfront=grade(89,total,0).x;
 assert.ok(Math.abs(upfront.burden-base.burden)<1e-10);
 assert.equal(upfront.interest,base.interest);
 assert.equal(extra.interest,L.interest42(t,make(89),450,need).interest);
 assert.equal(L.interest42(t,make(89),R.spending44(t,depth)+1,need).interest,-Infinity);
 const charge=(extra.burden-base.burden)*(1+depth.plan.finance);
 assert.ok(Math.abs(base.score-extra.score-charge)<1e-8);
});
test('Een mogelijk positief extern huurbod past door de eerste selectie op sportieve koopwaarde',()=>{
 for(const size of [4,6,7]){
  const {w,t,s,depth,need,make}=desk(size),p=s.roster.find(a=>a.id==='p55z64n-5');
  for(const grade of [62,76,85,89,96]){
   const report=make(grade,p);
   const fit=R.recruitScore(t,report,0,need);
   const full=L.tenant42(w,t,p,{priority:0},{fee:0,share:0},{...L.borrower49(w,t,p,report),depth,need,options:[]});
   const loan=R.recruitScore(t,report,0,need,true);
   assert.ok(fit>=loan&&loan>=full.score);
   assert.ok(fit>0||full.score<=0);
  }
 }
});
