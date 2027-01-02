import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_board:B,world_deals:D,world_finance:F,world_competitions:K,core_players:Q,hall32:H}=await engine();
const sample=C.createWorld('c0',23901),fresh=()=>structuredClone(sample);
const league=(w,id='c0')=>w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(id)).sort((a,b)=>a.day-b.day);
const lose=(f,id='c0')=>{f.sc=id===f.h?[0,1]:[1,0];f.winner=id===f.h?f.a:f.h};
test('21-04/11 · een nieuwe trainer erft de stand, niet de vorige nederlagen of het krediet van zijn voorganger',()=>{
 const w=fresh(),t=w.teams.c0,ff=league(w);
 for(const f of ff.slice(0,5))lose(f);
 w.day=ff[4].day+1;
 const prior=B.boardReport(w);
 assert.ok(prior.form<0&&prior.results<0);
 const start=w.day;
 Object.assign(w.private21.contract,{start:w.year,startDay34:start});
 const first=B.boardReport(w);
 assert.equal(first.rank,prior.rank);
 assert.equal(first.played,5);
 assert.equal(first.managed,0);
 assert.equal(first.form,0);
 assert.equal(first.results,0);
 assert.equal(first.trust,50);
 const f=ff[5];lose(f);w.day=f.day;
 const one=B.boardReport(w);
 assert.equal(one.managed,1);
 assert.ok(one.form<0&&one.form>prior.form);
 f.summary23=[[[t.id===f.h?'ex':'visitor'],[t.id===f.a?'ex':'visitor']]];
 assert.equal(B.boardReport(w).managed,0);
});
test('21-04/11 · dezelfde nederlaag wordt beoordeeld met de werkelijke beschikbare tegenstander op die dag',()=>{
 function report(strong){
  const w=fresh(),t=w.teams.c0,ff=league(w);
  for(const f of ff.slice(0,4)){
   lose(f);w.day=f.day;
   const teams=[w.teams[f.h],w.teams[f.a]].map(x=>structuredClone(x));
   for(const team of teams){
    team.roster=structuredClone(t.roster);
    for(const p of team.roster){
     const n=team.id===t.id?60:strong?98:40;
     Object.assign(p,{power:n,aim:n,mass:n,stamina:n,fit:100});
    }
   }
   H.match(w,f,teams,{rows:[]});
  }
  B.boardMeeting(w);
  const review=structuredClone(t.review);
  B.boardMeeting(w);assert.deepEqual(t.review,review);
  const result=B.boardReport(w);
  assert.equal(result.measured,4);assert.equal(result.nextReview,ff[7].day);
  assert.equal(review.managed,4);assert.equal(review.goal,result.goals[0].label);
  assert.equal(review.chair,t.board20.name);
  t.board20=D.board20(w,t,'Testcontrole');
  assert.deepEqual(t.review,review);
  return result;
 }
 const heavy=report(true),light=report(false);
 assert.ok(heavy.form>light.form);
 assert.ok(heavy.trust>light.trust);
 console.log('Vier nederlagen, zware en zwakke tegenstanders',heavy.form,light.form,heavy.trust,light.trust);
});
test('21-06/12 · het mandaat blijft bij de club, met tussendoel en reden voor afsluiten na degradatie',()=>{
 const w=fresh(),t=w.teams.c8;w.club=t.id;
 const first=B.clubObjective(w),plan=first.goals.find(g=>g.until);
 assert.equal(plan.since,1);
 const chair=t.board20.name;
 assert.equal(plan.chair,chair);
 w.day=83;D.board20(w,t,'Bestuurswissel');assert.notEqual(chair,t.board20.name);
 assert.deepEqual(B.clubObjective(w).goals.find(g=>g.until),plan);
 w.year++;w.day=0;
 const second=B.clubObjective(w),continued=second.goals.find(g=>g.until);
 assert.equal(continued.chair,chair);assert.equal(continued.since,1);
 assert.equal(continued.until,3);
 assert.ok(second.goals[0].label);
 w.year++;t.division++;const third=B.clubObjective(w);
 assert.match(third.closedPlan49.reason,/degradatie/);
 assert.equal(third.closedPlan49.label,plan.label);
 assert.ok(!third.goals.includes(plan));
 assert.ok(!first.closedPlan49);
});
test('21-10/17/18 · een expliciete herziening noemt de premiegrondslag, blijft bewaard en kan niet tweemaal',()=>{
 const w=fresh(),t=w.teams.c0;
 for(const p of t.roster.slice(0,2))p.injuredUntil=w.day+11;
 const prior=structuredClone(t.objective45);
 const answer=D.askChair21(w,'goal');
 assert.equal(answer.answer,'Akkoord');
 assert.match(answer.text,/top 2/);assert.match(answer.text,/top 3/);
 assert.match(answer.text,/premie/);assert.match(answer.text,/13.000/);
 assert.equal(answer.considerations49.length>0,true);
 const next=t.objective45;
 assert.equal(next.target,3);assert.equal(next.revision49.before,prior.target);
 const snapshot=structuredClone(w.private21);
 assert.ok(D.askChair21(w,'goal').error);
 assert.deepEqual(w.private21,snapshot);
 delete t.assignment;
 assert.deepEqual(B.clubObjective(w).goals[0].revision49,next.revision49);
 console.log('Herzien',answer);
});
test('21-07/08/18/21 · akkoord, afwijzing, uitstel en tegenvoorstel bij dezelfde kas, met redenen na het besluit',()=>{
 for(const [risk,expected] of [[0,'Afgewezen'],[.25,'Uitgesteld'],[.5,'Tegenvoorstel'],[.75,'Akkoord']]){
  const w=fresh(),t=w.teams.c0;
  t.board20.risk=risk;
  const before=t.cash,b=D.careerSupport21(w,t).room;
  const reply=D.askChair21(w,'wages');
  assert.equal(reply.answer,expected);
  assert.ok(reply.considerations49.some(x=>x[1]==='koers'));
  assert.equal(t.cash,before);
  console.log('Salarisruimte',risk,b,JSON.stringify(reply));
  if(reply.answer==='Uitgesteld'){
   assert.equal(reply.due,5);w.day=5;
   t.board20.risk=1;
   D.careerDay21(w);
   assert.ok(reply.closed);
   assert.equal(w.private21.talks[0].answer,'Akkoord');assert.equal(w.private21.talks.length,2);
   D.careerDay21(w);assert.equal(w.private21.talks.length,2);
   assert.ok(D.careerSupport21(w,t).room>b);
  }else if(reply.answer==='Tegenvoorstel'){
   const restored=structuredClone(w);
   assert.equal(D.askChair21(restored,'wages','',true).answer,'Akkoord');
   const agreements=structuredClone(restored.private21.promises);
   assert.equal(agreements.filter(x=>x.key==='solvency').length,1);
   assert.ok(D.askChair21(restored,'wages','',true).error);
   assert.deepEqual(restored.private21.promises,agreements);
   const before=structuredClone(reply);
   w.day++;D.board20(w,t,'Onderlinge toets');
   assert.ok(D.askChair21(w,'wages','',true).error);assert.deepEqual(reply,before);
   t.board20.name=before.chair;
   assert.ok(D.askChair21(w,'wages','',true).error);assert.deepEqual(reply,before);
  }else assert.equal(D.careerSupport21(w,t).room>b,expected==='Akkoord');
 }
});
test('21-02/09/20 · degradatie, ruimte, slechte reeks en Europees prijzengeld met drie verschillende besturen',()=>{
 const rows=[];
 for(const n of [0,.5,1]){
  const w=fresh(),t=w.teams.c0;
  t.change20=-1;
  Object.assign(t.board20,{patience:1-n,risk:n,finance:1-n,immediate:n,ambition:n});
  const p=t.roster.find(p=>p.contract===1&&!p.loan);
  const available=D.careerSupport21(w,t).room;
  const budget=F.wagePlan10(w,t).outlook,base=F.budgetForecast(w,t).closing;
  const terms={renew:true,weekly:40,years:3};
  const application=F.commitment42(w,t,p,terms);
  const cash=t.cash,fixtures=structuredClone(w.fixtures);
  const game=league(w)[0],teams=C.matchTeams(w,game);
  const attributes=teams.map(x=>x.roster.map(y=>[y.id,y.power,y.mass,y.aim,y.fit]));
  assert.deepEqual(w.fixtures,fixtures);
  assert.equal(t.cash,cash);
  for(const f of league(w).slice(0,5)){lose(f);w.day=f.day}
  const bad=F.wagePlan10(w,t).outlook;
  assert.ok(bad.place>budget.place&&bad.estimated<budget.estimated);
  assert.equal(t.cash,cash);
  const expected=F.wagePlan10(w,t).outlook;
  w.nextEntries41=[[t.id],[],[]];
  const ticket=F.wagePlan10(w,t).outlook;
  assert.ok(ticket.known>0&&ticket.estimated>expected.estimated);
  assert.equal(t.cash,cash);
  rows.push({n,base,available,place:budget.place,estimate:budget.estimated,wage:application.ok,reason:application.reason,
   badPlace:bad.place,bad:bad.estimated,known:ticket.known,ticket:ticket.estimated,attributes});
 }
 for(const item of rows){
  assert.deepEqual(item.attributes,rows[0].attributes);
  assert.equal(item.base,rows[0].base);assert.equal(item.place,rows[0].place);
 }
 assert.ok(rows[0].estimate<rows[1].estimate&&rows[1].estimate<rows[2].estimate);
 assert.ok(rows[0].available<rows[1].available&&rows[1].available<rows[2].available);
 assert.equal(rows[0].wage,false);assert.equal(rows[2].wage,true);
 console.log('Drie aanvragen',JSON.stringify(rows.map(({attributes,...r})=>r)));
});
test('H-F06 · echte offertes vergelijken op dag 20. De observator raakt het besluit en de kas niet',async()=>{
 const {world_facilities:G}=await engine();
 const results=[];
 for(const focus of ['opleiding','scouting']){
  const w=fresh(),t=w.teams.c0;
  Object.assign(t.board20,{investment:1,risk:.65,patience:.9,youth:focus==='opleiding'?1:0,immediate:.25,finance:.1,growth:focus==='scouting'?1:0});
  w.day=18;F.saleDay9(w);w.day=20;
  const before=t.cash,copy=structuredClone(w),audit=[];
  G.considerBuilding(w,t,new Map(),audit);
  G.considerBuilding(copy,copy.teams.c0);
  assert.deepEqual(t,copy.teams.c0);
  assert.ok(audit.filter(x=>!x.contribution&&!x.unaffordable).length>=2);
  const picked=audit.filter(x=>x.value>0&&!x.unaffordable).sort((a,b)=>b.value-a.value)[0];
  const job=G.jobs(t)[0];
  assert.equal(picked?.kind,job?.kind);
  assert.equal(job?.type,picked?.type);
  assert.equal(before,copy.teams.c0.cash+(job?.cost||0));
  assert.equal(!!job,focus==='scouting');
  const snapshot=structuredClone(t);
  G.considerBuilding(w,t);assert.deepEqual(t,snapshot);
  console.log('Dag 20',focus,before,t.cash,JSON.stringify(audit));
  results.push(before);
 }
 assert.equal(results[0],results[1]);
});
test('21-12/13/16 · een bestuurswissel laat goedgekeurde afspraken bij de club. Na overname geen hoger bestuur',async()=>{
 const {world_facilities:G}=await engine();
 const w=fresh(),t=w.teams.c0;
 t.owner20='Consortium'; // Only a club with tradable shares can change hands.
 const reply=D.askChair21(w,'wages');assert.equal(reply.answer,'Tegenvoorstel');
 assert.equal(D.askChair21(w,'wages','',true).answer,'Akkoord');
 const mandate=structuredClone(w.private21.extra);
 const promises=structuredClone(w.private21.promises);
 const old=t.board20,oldTalks=structuredClone(w.private21.talks),oldOwner=t.owner20;
 w.day=20;
 D.board20(w,t,'Nieuwe termijn');
 assert.notEqual(t.board20.name,old.name);
 assert.equal(t.owner20,oldOwner);
 assert.equal(t.boards20[0][1],old.name);
 assert.deepEqual(w.private21.promises,promises);
 assert.deepEqual(w.private21.extra,mandate);
 assert.deepEqual(w.private21.talks,oldTalks);
 assert.ok(D.careerSupport21(w,t).wages);
 D.payPrivate21(w,1000000,'Eigen inleg');
 assert.match(D.tradeOwner21(w,t,51,D.shareQuote22(w,t,51).ask),/Je bezit nu 51%/);
 assert.equal(w.owner21.active,t.id);
 for(const f of league(w).slice(0,4))lose(f);
 const copy=structuredClone(t);B.boardMeeting(w);
 assert.ok(D.askChair21(w,'goal').error);
 G.considerBuilding(w,t);D.boardCheck20(w,t,true);D.councilDay24(w,t);
 assert.deepEqual(t,copy);assert.deepEqual(w.private21.promises,promises);
});
test('Jeugdafspraak · op de wedstrijddag tellen alle deelnemers t/m 22, ook invallers. Oefenduels tellen niet',()=>{
 for(const [age,friendly] of [[22,false],[23,false],[22,true]]){
  const w=fresh(),t=w.teams.c0,f=league(w)[0];
  for(const p of t.roster)p.age=age;
  w.day=f.day;
  if(friendly)f.type='friendly';
  C.simulateFixture(w,f);
  const played=t.roster.filter(p=>p.usage14?.recent.at(-1)?.[4]>0).length;
  assert.ok(played>=5&&played<t.roster.length);
  assert.equal(B.boardReport(w).plan.count,age===22&&!friendly?played:0);
  console.log('Jeugd',age,f.type,played,'deelnemers',t.assignment.count,'speelbeurten');
 }
});
test('Jeugdafspraak · de eis bij de start, de lopende verplichting en de termijn in het antwoord kloppen',()=>{
 for(const mode of ['nieuw','contract','geen jongere','vijf duels','tegenvoorstel','uitstel']){
  const w=fresh(),t=w.teams.c0,a=w.private21;
  t.board20.youth=mode==='tegenvoorstel'?.5:mode==='uitstel'?.25:1;
  if(mode==='uitstel')w.aug16=true;
  if(mode==='geen jongere')for(const p of t.roster)p.age=Math.max(22,p.age);
  if(mode==='vijf duels')for(const f of w.fixtures.filter(f=>f.type!=='friendly'&&[f.h,f.a].includes(t.id)).slice(5))f.sc=[0,0];
  if(mode==='contract'){
   a.contract.plan='jeugd';D.mandate21(w,true);
   const p=a.promises.find(x=>x.key==='project');
   assert.equal(p.value,5);
   p.terms='Vijf officiële speelbeurten voor de jeugd';
   assert.match(D.askChair21(w,'cooperation').text,/22 jaar of jonger in seizoen 1 samen minstens vijf/);
  }
  const old=structuredClone(a.promises);
  let r=D.askChair21(w,'project');
  if(['geen jongere','vijf duels'].includes(mode)){
   assert.equal(r.answer,'Afgewezen');
   assert.match(r.text,mode==='geen jongere'?/21 jaar of jonger.*22-jarigen/:/zes officiële clubduels/);
   assert.deepEqual(a.promises,old);
   continue;
  }
  if(mode==='uitstel'){
   assert.equal(r.answer,'Uitgesteld');assert.equal(r.due,5);
   assert.ok(r.text.includes(C.dateLabel(w,r.due)));
   assert.ok(D.askChair21(w,'project').error.includes(C.dateLabel(w,r.due)));
   assert.deepEqual(a.promises,old);
   w.day=r.due;t.board20.youth=1;D.careerDay21(w);
   r=a.talks[0];assert.ok(w.news[0].msg.includes(r.text));
  }else if(mode==='tegenvoorstel'){
   assert.equal(r.answer,'Tegenvoorstel');
   assert.match(r.text,/zes officiële speelbeurten.*minstens € 0/);
   assert.deepEqual(a.promises,old);
   r=D.askChair21(w,'project','',true);
   assert.equal(a.promises.filter(p=>p.key==='solvency').length,1);
  }
  assert.equal(r.answer,'Akkoord');
  assert.match(r.text,mode==='contract'?/blijft gelden.*seizoen 1 samen minstens vijf/:/22 jaar of jonger in seizoen 1 en 2 samen minstens zes/);
  if(mode==='contract')assert.deepEqual(a.promises,old);
  const rows=a.promises.filter(p=>p.key==='project');
  assert.deepEqual(rows.map(p=>[p.value,p.year,p.until]),[[mode==='contract'?5:6,1,mode==='contract'?1:2]]);
  assert.ok(D.askChair21(w,'project').error.includes(C.dateLabel(w,r.day)));
 }
});
test('Jeugdafspraak · na de eerste zomer tellen de eerdere speelbeurten één keer mee',()=>{
 for(const [next,status] of [[2,'Gemist'],[3,'Nagekomen']]){
  const w=fresh(),t=w.teams.c0,a=w.private21;
  t.board20.youth=1;a.contract.until=2;
  t.assignment.count=3;
  D.askChair21(w,'project');
  w.day=172;w.finished=true;
  w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,Array.from({length:5},(_,d)=>
  Object.values(w.teams).filter(x=>x.country===c&&x.division===d).map(x=>x.id))]));
  D.settlementCareer21(w);
  D.settlementCareer21(w);
  const p=a.promises.find(x=>x.key==='project');
  assert.equal(p.carried,3);assert.equal(p.result,undefined);
  w.year++;t.assignment.year=w.year;t.assignment.count=next;
  D.settlementCareer21(w);
  assert.equal(p.result,status);
 }
});
