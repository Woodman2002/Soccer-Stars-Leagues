// Geïsoleerde controle. Geen wijzigingen in het spel of in een lopende meting.
// Roep aan vanuit een map met dist/. Geef de projectmap mee bij starten buiten het project.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const {engine}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/bundle.mjs')));
const {world_career:C,world_deals:D,world_loans:L,world_training:T,world_recruitment:R,world_facilities:B,
 world_licence:V,world_emergency:E,world_international_duty:I,core_execution:X,core_players:Q,core_clock:K,core_physics:G}=await engine();
const sample=C.createWorld('c0',123),fresh=()=>structuredClone(sample);
const out={kern:createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex')};
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-7,a+' tegenover '+b);
const standard={fit:100,age:24,power:70,aim:70,stamina:70,mass:70,profile:'Allrounder'};
{
 const w=fresh(),{c0:t,c1:s,c2:r}=w.teams,p=s.roster[7],candidate=r.roster[7];
 const old=t.roster.splice(4);
 p.contract=3;p.available20=w.year;
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:30,rights:0}));
 t.roster.push(...old.slice(0,2));R.invalidate14(t);
 for(const x of t.roster){
  Object.assign(x,standard);
  delete x.injuredUntil;
  delete x.suspended20;
  delete x.health21;
  delete x.med12;
  x.life20.inj=0;
  if(x!==p)x.mood17.role=6;
 }
 const end=L.halfLoanEnd42(w);w.day=end-16;
 const dates=[w.day,w.day+2,end-7,end,end+7];
 w.fixtures=dates.map((day,i)=>({id:'m'+i,day,h:t.id,a:r.id,type:i?'league':'friendly'}));
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,54,90,1]],recent:[]};
 assert.ok(L.talk27(w,t,p,2,'commit'));
 assert.deepEqual(p.loan.pact27.pledge,[54,90,80]);
 assert.ok(D.relations21.pact(w,t,p,'minutes',true));
 p.usage14.rows[0][8]=180;
 p.fit=86;p.health21=[w.year,w.day,0,0,0,45];
 const report={...R.report9(w,t,candidate),...standard,contract:1};
 const prior=structuredClone(t);
 const quote=(goal,until=end)=>{
  const spells=[];
  const q=R.minutes42(w,t,report,2,'now',undefined,until,goal,{spells,warnings49:true});
  if(process.env.SSL_TRACE)console.error(q,spells);
  return {...q,spells};
 };
 const zero=quote(0),promised=quote(95),claims=R.claim49(w,t,p,4);
 const previous=R.minutes42(w,t,p,undefined,'now');
 const pace=(2.12+.043*70+.055*B.effective(t,'training')+.076*B.effective(t,'medical'))*(1-45/(45+38)*.36);
 near(T.health21.recoveryView49(t,p,T.health21.read(w,p))(2),2*pace);
 const calendar={peak:1-2/7,workload:1-2/7};
 const check=(day,added)=>{
  const fit=Math.min(100,86+(day-w.day)*pace);
  const rows=R.allocation42(t,added?[...t.roster,report]:t.roster,calendar.peak+.35*calendar.workload,
   R.plans14(w,t).rotation,new Map([[p,fit]]));
  near(rows.reduce((n,x)=>n+x.share,0),5);
  return {fit,old:rows.find(x=>x.p===p).share,candidate:rows.find(x=>x.p===report)?.share??0};
 };
 const days=dates.map((day,i)=>({day,...check(day,day<end),before:check(day,false).old}));
 const expected=days.slice(1,3).reduce((s,x)=>s+x.candidate*90,0);
 const loss=days.slice(1,3).reduce((s,x)=>s+90*(x.before-x.old),0);
 near(zero.official49.minutes,expected);
 near(zero.minutes,expected+90*days[0].candidate);
 near(zero.conflict49,loss/180);
 near(claims.loan,90);
 near(claims.demand,90);
 near(zero.otherClaims,6*.69+1);
 near(zero.claim49,.19*90);near(promised.claim49,.95*90);
 assert.equal(zero.overbooked,2);
 assert.equal(zero.warnings49.length,1);
 near(zero.warnings49[0].loss,loss);
 near(previous.official49.minutes,zero.warnings49[0].prior);
 assert.equal(zero.warnings49[0].id,p.id);
 for(const key of ['minutes','share','official49','warnings49','role','conflict49','firstFive'])assert.deepEqual(zero[key],promised[key]);
 assert.deepEqual(t,prior);
 out.bezetting={club:t.name,huurling:p.name,tot:end,claims,days,zero,promised};
}
{
 const t=sample.teams.c0;
 const trace=({exposure=0,history=0,injury=0,observed=172,access=1,outside=0,intl=0,age=35}={})=>{
  const w={...sample,long16:false,year:2,day:172,unemployed20:{}};
  const p={id:t.roster[0].id,age,power:65,mass:65,aim:65,stamina:65,fit:100,contract:3,exposure42:exposure};
  if(injury)p.med12={injuries:[{days:injury,year:2}]};
  const minutes=900-intl-outside;
  D.year20(w,t,p)[4]=minutes;
  Object.assign(p.life20,{min:history+minutes,countryMin21:intl,challenge42:Array(4).fill(69),lost:injury});
  const c=D.cycle12(w,p);
  c.intl=intl;c.outside42=outside;
  const healthy=observed-Math.min(observed,injury);
  c.work42=[observed,healthy,healthy*access,healthy*access*.75];
  c.test42=Array(4).fill(69*(900-outside));c.measured42=900-outside;
  if(outside)c.outsideTest42=Array(4).fill(69*outside);
  const rows=[];const first=D.develop12(w,t,p,x=>rows.push(x));
  assert.equal(first,D.develop12(w,t,p,x=>rows.push(x)));
  assert.equal(rows.length,4);
  const {prior,games,experience,available,wear,trauma,gain,loss}=rows[0];
  return {prior,games,experience,available,wear,trauma,gain,loss};
 };
 const a=trace(),b=trace({exposure:2600}),c=trace({history:2600}),d=trace({history:2600,intl:180,outside:360});
 near(b.experience,c.experience);
 near(b.wear,a.wear);
 assert.ok(c.wear>b.wear);
 assert.deepEqual(c,d);
 const e=trace({injury:20}),f=trace({injury:20,observed:0}),g=trace({access:.5}),h=trace({age:20});
 near(e.available,152/172);near(e.trauma,Math.log1p(1/90));near(e.available,f.available);
 near(g.available,.5);assert.ok(g.gain<a.gain);
 assert.ok(h.wear<a.wear);
 out.ontwikkeling={basis:a,schatting:b,echt:c,gemengd:d,letsel:e,oudeStand:f,halveToegang:g,jong:h};
}
{
 const t=sample.teams.c0,w={...sample,year:2,day:172};
 const ids=Object.values(sample.teams).flatMap(t=>t.roster.map(x=>x.id)).slice(0,1000);
 const run=(age,played,contract)=>{
  const stopped=[];
  for(const id of ids){
   const p={id,age,power:65,mass:65,aim:65,stamina:65,fit:100,contract};
   D.year20(w,t,p)[4]=played;
   const before=D.stop12(w,t,p);
   p.development=[{year:w.year,minutes:played}];
   assert.equal(D.stop12(w,t,p),before);
   if(before)stopped.push(id);
  }
  return stopped;
 };
 const subsets=[run(37,0,0),run(37,900,0),run(37,900,1),run(33,900,1)];
 for(let i=1;i<subsets.length;i++){
  const prior=new Set(subsets[i-1]);
  assert.ok(subsets[i].length>0&&subsets[i].length<prior.size);
  assert.ok(subsets[i].every(x=>prior.has(x)));
 }
 out.pensioen={aantal:ids.length,stopt:subsets.map(x=>x.length)};
}
{
 const w=fresh(),t=w.teams.c0;
 // Geïsoleerde ondergrens van het toezicht, niet de volledige aanbieding.
 t.cash=100;t.playerDue11=0;t.salaryDue22=0;
 const levels=[];
 for(const level of [3,4,5,6]){
  t.watch11={level,reserve:70,ban:level>=6};
  const ok=(fee,wage,relief=0)=>V.permit11(w,t,'loan',fee,wage,relief).ok;
  levels.push([level,ok(10,20),ok(10,20.001),ok(10,20,20),ok(0,0)]);
 }
 assert.deepEqual(levels,[[3,true,false,true,true],[4,false,false,true,true],
  [5,false,false,false,true],[6,false,false,false,false]]);
 const vet=(watch)=>{
  t.licence={ban:true,year:w.year};t.watch11=watch;
  return V.permit11(w,t,'loan',0,0).ok;
 };
 assert.equal(vet(undefined),false);assert.equal(vet(null),true);
 out.toezicht={kas:100,reserve:70,niveaus:levels};
}
{
 const w=fresh(),t=w.teams.c0,r=w.teams.c1;
 const start=t.roster.slice(0,9);
 assert.equal(start.length,9);t.roster=start;
 for(const [i,p] of start.entries()){
  Object.assign(p,standard,{contract:3,injuredUntil:0,suspended20:0});
  Object.assign(p.mood17,{year:w.year,club:t.id,starts14:i<5?12:0,chances14:12,eligible:12,recent:[]});
 }
 w.day=40;
 const check=(...absent)=>{
  w.nationalCamp={end:44,members:Object.fromEntries(absent.map(i=>[start[i].id,true]))};
  return I.needsPostponement(w,t);
 };
 const checks=[check(0,1),check(6,7,8),check(0,1,8)];
 assert.deepEqual(checks,[false,false,true]);
 t.roster=t.roster.slice(0,5);
 assert.equal(check(4),true);
 const match={id:'isolatie',h:t.id,a:r.id,type:'league',day:40};
 const noMatch=E.shortage14(w,match);
 assert.deepEqual(noMatch.score,[0,3]);
 assert.equal(check(),false);
 assert.equal(E.shortage14(w,match),null);
 t.roster[0].suspended20=w.day+1;
 assert.equal(check(),false);assert.deepEqual(E.shortage14(w,match).score,[0,3]);
 r.roster=r.roster.slice(0,4);
 const both=E.shortage14(w,match);assert.deepEqual(both.score,[0,0]);
 assert.equal(both.winner,null);assert.ok(both.double);
 assert.equal(match.sc,undefined);
 out.inzet={negen:checks,vierBijOproep: noMatch.score,beideVier:both.score};
}
{
 const p={...standard,id:'sterk'},q={...p,fit:64};
 near(Q.powerLimit(q)/Q.powerLimit(p),.8);near(Q.precision12(q),56);
 const values=x=>({fit:x.fit,tijd:Q.timeContribution(x),snelheid:Q.powerLimit(x),
  stap:Q.angleIncrement(x)*180/Math.PI,massa:Q.bodyMass(x),spreiding:X.spread(x,0).angle*180/Math.PI});
 const a=values(p),b=values(q);
 near(a.massa,b.massa);near(b.spreiding,a.spreiding+.72*.36);
 near(X.spread(q,1).angle/X.spread(q,0).angle,1.38);
 const team=[p,p,p,p,q],ticks=K.fieldTicks(team);
 assert.equal(ticks,Math.round((a.tijd*4+b.tijd)*G.HZ));
 assert.equal(K.fieldTicks(team,true),Math.round(1.5*(a.tijd*4+b.tijd)*G.HZ));
 const m={seed:123,half:1,count:5,turn:0,limit21:ticks,clock:{regular:240*G.HZ,elapsed:500,aim:0},score:[0,0]};
 const action={slot:4,angle:1.04,power:.86};
 assert.deepEqual(X.release(m,action,q),X.release({...m,score:[5,0]},action,q));
 assert.equal(X.pressure(m),0);assert.equal(X.pressure({...m,clock:{...m.clock,aim:ticks}}),1);
 out.veld={fit:a,moe:b,ticks};
}
console.log(JSON.stringify(out,null,2));
