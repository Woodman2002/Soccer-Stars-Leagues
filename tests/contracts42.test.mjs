import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M,world_recruitment:R,talent29:T,core_players:Q}=await engine();

// Diagnostics are outside the save. They record only observations already
// returned by the game and use no draws of their own.
const journal=(event,data)=>console.log(JSON.stringify({event,...data}));
const setLevel=(p,r)=>Object.assign(p,{power:r,mass:r,aim:r,stamina:r,fit:100,contract:3});
const school=()=>{
 const w=C.createWorld('c0',23901);
 w.day=1;C.academy14.open(w);
 return w;
};

test('Alle spelers krijgen bij onderbroken opleiding één bestemming en behouden hun geschiedenis',()=>{
 const w=school(),audit=[];
 const pupils=['c0','c1','c2','c3'].flatMap(id=>{
  const t=w.teams[id];
  return T.list(w,t).map(p=>({p,t,initial:Q.overall(p)}));
 });
 assert.ok(pupils.some(({p})=>p.id==='p1welbbk-2'));
 for(const t of new Set(pupils.map(x=>x.t))){
  t.absent9=['academy'];
  M.intake12(w,t,1);M.intake12(w,t,1);
  assert.equal(t.intake14,undefined);
 }
 for(const {p,t,initial} of pupils){
  const free=w.free.filter(x=>x.id===p.id),retired=w.globe20.retired.filter(x=>x[0]===p.id);
  assert.equal(free.length+retired.length,1,p.id);
  assert.ok(Object.values(w.teams).every(c=>!c.roster.some(x=>x.id===p.id)));
  const history=retired.length?JSON.parse(retired[0][9]):p.life20;
  const origin=retired.length?history.school29:p.school29;
  assert.equal(origin[0],t.id);
  assert.ok(history.events.some(x=>x.includes('Jeugdopleiding onderbroken')));
  if(free.length)assert.equal(p.contract,0);
  else assert.ok(history.outside);
  audit.push({id:p.id,owner:t.id,atEntry:initial,rating:Q.overall(p),destination:free.length?'free':'archive'});
 }
 journal('onderbreking',{audit});
});

test('Vijf gelijkwaardige concurrenten en vier reserves geven een andere route dan vijf betere',()=>{
 const w=school(),t=w.teams.c0,p=T.list(w,t)[0],rows=[];
 setLevel(p,66);
 for(const level of [66,67,80]){
  t.roster.forEach((other,i)=>setLevel(other,i<5?level:60));
  const q=T.ask(w,t,t,p,5),forecast=R.minutes42(w,t,p);
  assert.equal(q.route,forecast.share);assert.equal(q.role,forecast.role);
  rows.push({level,route:q.route,role:q.role,minutes:q.minutes,weekly:q.weekly,indication:q.indication});
 }
 assert.ok(rows[0].route>rows[1].route&&rows[1].route>rows[2].route);
 assert.ok(rows[0].route-rows[1].route<rows[1].route-rows[2].route);
 assert.ok(rows[0].route<5/6);
 assert.ok(rows[0].role>rows[2].role);
 journal('speelruimte',{owner:t.id,id:p.id,rating:Q.overall(p),rows});
});

test('Dresden en Modena krijgen dezelfde kans op de deadline. Herladen, volgorde en een vervallen bod',()=>{
 const base=school();base.day=26;
 const pupil=T.list(base,base.teams.c0)[0];setLevel(pupil,66);
 const offers=['c98','c160'];
 for(const id of offers){
  const t=base.teams[id];
  (t.eyes29??={})[pupil.id]=[base.year,base.day,'c0'];
  t.cash=50000;
 }
 for(const [order,withdraw] of [[offers,false],[offers.toReversed(),false],[offers,true]]){
  const w=JSON.parse(JSON.stringify(base)),origin=w.teams.c0,p=T.list(w,origin)[0];
  const alternatives=[];
  for(const id of order){
   const t=w.teams[id],report=T.grades(w,t,p);
   assert.ok(T.seen(w,t,origin,p));
   const q=T.ask(w,t,origin,p,5,3);
   assert.ok(q.accept);
   assert.equal(T.offer(w,t,origin,p,q.weekly,q.years,true),'');
   alternatives.push({id,club:t.name,estimate:report.r,confidence:report.n,role:q.role,weekly:q.weekly,fee:q.fee,route:q.route,score:q.score});
   assert.equal(t.cash,50000);
  }
  assert.equal(p.race29.offers.length,2);
  const [preferred,second]=alternatives.toSorted((a,b)=>b.score-a.score);
  assert.notEqual(preferred.score,second.score);
  if(withdraw)w.teams[preferred.id].cash=0;
  // A deliberately inadequate counter from the school is the last
  // response. No registration has taken place before this point.
  assert.equal(T.offer(w,origin,origin,p,.001,3),'');
  const winner=withdraw?second.id:preferred.id,other=withdraw?preferred.id:second.id;
  assert.equal(p.school29[4],winner);assert.ok(w.teams[winner].roster.includes(p));
  assert.equal(p.race29,undefined);assert.equal(p.week17,5);
  assert.equal(w.teams[winner].cash,50000-alternatives.find(x=>x.id===winner).fee);
  assert.equal(w.teams[other].cash,withdraw?0:50000);
  assert.ok(!T.list(w,origin).includes(p)&&!w.free.includes(p));
  assert.equal(Object.values(w.teams).flatMap(c=>c.roster).filter(x=>x.id===p.id).length,1);
  journal('eerste contract',{id:p.id,origin:origin.id,owner:winner,plays:p.mood17.club,rating:Q.overall(p),alternatives,withdraw});
 }
});

test('Een scout kan één talent volgen. Een eerste profloon is geen kopie van een jeugdindicatie',()=>{
 const w=school(),t=w.teams.c0,{t:origin,p}=T.prospects(w,t)[0];
 const before=T.grades(w,t,p);
 const old=p.week17;
 const q=T.ask(w,t,origin,p);
 p.week17=.001;
 assert.equal(T.ask(w,t,origin,p).weekly,q.weekly);
 p.week17=old;
 assert.ok(T.start(w,origin.country,'aim',null,0,{},p.id));
 assert.equal(T.start(w,origin.country,'aim',null,0,{},p.id),false);
 w.day=w.scout.due;T.complete(w);
 const after=T.grades(w,t,p);
 assert.ok(after.n>before.n);
 assert.equal(w.reports15[0].rows[0].rating,after.r);
 assert.equal(w.reports15[0].rows[0].price,Q.value(after.g));
 const copy=JSON.parse(JSON.stringify(w));
 const candidate=T.locate(copy,p.id);
 assert.deepEqual(T.grades(copy,copy.teams[t.id],candidate.p),after);
 journal('jeugdrapport',{id:p.id,origin:origin.id,club:t.id,rating:Q.overall(p),before:[before.n,before.r],after:[after.n,after.r],quote:q.weekly,fee:w.scout.price29});
});

test('Een rustiger speler behoudt een open verzoek na degradatie en kan de reden bespreken',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c1,p=t.roster.find(a=>a.id==='p1ad8vj-7');
 t.division=1;D.movement11(w,t,{division:0});
 assert.equal(p.mood17.sport41,true);
 for(let i=0;i<30;i++)D.track17(w,t,p,1,90,true);
 assert.equal(p.mood17.state,0);
 assert.equal(p.mood17.request,'Transfer');
 assert.equal(p.mood17.departure42.status,'open');
 assert.equal(p.mood17.departure42.cause,'Degradatie');
 assert.equal(D.proposal(w,t,p,t,4,7).willing,false);
 assert.match(D.relations21.answer(w,t,p,'future42'),/verzoek/);
 journal('degradatie',{id:p.id,owner:t.id,rating:Q.overall(p),request:p.mood17.request,mood:p.mood17.state,decision:p.mood17.departure42});
});

test('Bindende promotieafspraak overleeft een trainerswissel. Mislukken blijft bespreekbaar',()=>{
 const base=C.createWorld('c8',123),t=base.teams.c8,p=t.roster[0],room=D.relations21;
 assert.ok(room.answer(base,t,p,'yes-promotion'));
 t.boss20.id='ander';A.handover(base,t);
 const w=JSON.parse(JSON.stringify(base)),club=w.teams.c8,x=club.roster[0];
 assert.equal(x.mood17.promise20.coach,'ander');
 w.day=172;w.finished=true;
 D.movement11(w,club,{division:1});
 assert.equal(x.mood17.promise20,undefined);
 assert.ok(x.mood17.failedPromotion42.weight>0);
 assert.equal(x.mood17.departure42.status,'open');
 assert.equal(x.life20.pacts34[0].kept,false);
 assert.equal(x.life20.pacts34[0].coach,'me');
 assert.ok(A.validate(w));
 journal('belofte',{id:x.id,owner:club.id,rating:Q.overall(x),promise:x.life20.pacts34[0],decision:x.mood17.departure42});
});
