import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_deals:D,world_recruitment:P,world_prices:Price,world_incoming:I}=await engine();
const sample=C.createWorld('c0',23901),R=D.relations21;
function squad(){
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[0];
 R.ensure(w,t,p);
 return {w,t,p};
}
function talk(w,t,p){
 const forecast=R.roleTalk11(w,t,p),mood=structuredClone(p.mood17),trust=p.life20.trust;
 const key='outlook11',question=p.rel21.ask;
 assert.ok(forecast);assert.match(forecast.line,/De staf schat/);
 assert.equal(R.answer(w,t,p,key),forecast.reply);
 assert.equal(p.rel21.ask,question);
 const now=structuredClone(p);
 assert.equal(R.answer(w,t,p,key),forecast.reply);
 assert.deepEqual(p,now);
 assert.deepEqual(p.mood17,mood);assert.equal(p.life20.trust,trust);
 assert.ok(p.rel21.notes[0][2].includes(forecast.reply));
 return forecast;
}
test('11-20 · Een concurrent verandert de staframing. Een lagere voorkeur verandert geen afspraak of spelerseis.',()=>{
 const {w,t,p}=squad();
 t.roster.splice(5);
 const before=R.roleTalk11(w,t,p);
 const newcomer=structuredClone(w.teams.c1.roster[0]);
 Object.assign(newcomer,{power:96,aim:96,mass:96,stamina:96});
 t.roster.push(newcomer);
 const after=R.roleTalk11(w,t,p);
 assert.ok(before.route.minutes>after.route.minutes);
 assert.ok(R.plan(w,t,p,2));
 R.request(w,t,p,'minutes');
 assert.equal(p.rel21.ask,'minutes');
 const message=talk(w,t,p);
 assert.equal(message.plan,2);assert.match(message.line,/als reserve/);
 assert.match(message.reply,/rekende ik op meer|kleinere rol/);
 assert.equal(message.route.minutes,after.route.minutes);
 assert.ok(R.plan(w,t,p,null));
 assert.equal(R.roleTalk11(w,t,p).plan,after.route.role);
});
test('11-20 · Schorsing en volledig gemist seizoen. De raming telt alleen minuten in werkelijk beschikbare duels.',()=>{
 const {w,t,p}=squad();
 t.roster.splice(5);
 p.suspended20=45;
 const {route,line}=talk(w,t,p);
 assert.ok(route.games>route.available);
 assert.equal(route.minutes,route.available*90);
 assert.match(line,/90 minuten per beschikbaar duel/);
 p.suspended20=180;
 assert.equal(R.roleTalk11(w,t,p),null);
 assert.equal(R.answer(w,t,p,'outlook11'),null);
 delete p.suspended20;
 w.day=172;
 const next=P.minutes42(w,t,p,p.mood17.role);
 assert.ok(next.next);
 assert.equal(R.roleTalk11(w,t,p),null);
});
test('11-20 · Concept, overeengekomen minuten en voornemen blijven onderscheiden na uitleg van een toekomstig plan.',()=>{
 const {w,t}=squad(),p=t.roster.at(-1);
 R.ensure(w,t,p);
 R.request(w,t,p,'minutes');
 assert.ok(R.answer(w,t,p,'minutes34'));
 const draft=structuredClone(R.minutesPlan(w,t,p));
 const answer=talk(w,t,p).reply;
 assert.ok(answer.includes('voorstel van '+draft.goal+' minuten is nog niet bevestigd'));
 assert.deepEqual(R.minutesPlan(w,t,p),draft);
 assert.equal(p.mood17.promise20,undefined);
 assert.ok(R.answer(w,t,p,'confirm34'));
 assert.ok(R.plan(w,t,p,4));
 D.track17(w,t,p,.25,90);
 const agreement=structuredClone(p.mood17.promise20);
 assert.ok(agreement.left===2&&agreement.total===22.5);
 assert.ok(talk(w,t,p).reply.includes('afspraak over '+draft.goal+' minuten'));
 assert.deepEqual(p.mood17.promise20,agreement);
 const x=t.roster[2];
 R.ensure(w,t,x);
 assert.ok(R.answer(w,t,x,'try-start'));
 assert.match(talk(w,t,x).reply,/een basisplaats proberen/);
});
test('11-20 · Een voorcontract van de concurrent schuift de huidige speler niet vooruit. Eigen overstap noemt alleen de tijd tot vertrek.',()=>{
 const {w,t,p}=squad();
 w.day=97;
 const before=R.roleTalk11(w,t,p);
 const offer=x=>({to:'c1',from:t.id,year:w.year,day:w.day,start:164,id:x.id,name:x.name,
  role:7,years:2,weekly:3.71,signing:0,fee:0,summer42:true});
 w.summer42=[offer(t.roster[2])];
 assert.deepEqual(R.roleTalk11(w,t,p),before);
 w.summer42=[...w.summer42,offer(p)];
 const keep=structuredClone(w.summer42);
 assert.match(talk(w,t,p).line,/tot je overstap/);
 assert.deepEqual(w.summer42,keep);
 w.unemployed20={year:w.year};
 assert.equal(R.answer(w,t,p,'outlook11'),null);
});
test('11-20 · Huurgesprek bewaart het oorspronkelijke doel en de afzonderlijke toezegging aan de verhuurder',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 p.available20=w.year;p.contract=3;
 t.cash=8766.396;t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:55,rights:3,refund42:'rest',penalty42:2}));
 R.ensure(w,t,p);
 assert.match(talk(w,t,p).reply,/55% speeltijd/);
 w.day=32;
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,180,2]],recent:[]};
 assert.ok(L.talk27(w,t,p,2,'commit'));
 const before=structuredClone(p.loan),late=talk(w,t,p);
 assert.match(late.line,/rest van je huur/);
 assert.ok(late.reply.includes(before.pact27.pledge[2]+'% speeltijd'));
 assert.deepEqual(p.loan,before);
});

test('11-20 · Reserve volgens de trainer, toch veel minuten volgens de staf. Een open bod blijft open met dezelfde rol.',()=>{
 const {w,t,p}=squad(),buyer=w.teams.c1;
 const role=7;
 assert.equal(p.mood17.role,role);
 assert.ok(R.plan(w,t,p,2));
 Price.follow28(w,buyer,p,{insight:1,pressure:0},4,'aim');
 I.submit28(w,buyer,{seller:t,p,fee:1000,deal:{weekly:1,role:5}});
 assert.equal(R.bid29(w,t,p)?.deal17.role,5);
 const before=structuredClone(w.incoming),cash=t.cash;
 const forecast=talk(w,t,p);
 assert.match(forecast.line,/90 minuten/);
 assert.match(forecast.reply,/kleinere rol/);
 assert.doesNotMatch(forecast.reply,/vaker spelen|op meer/);
 assert.deepEqual(w.incoming,before);
 assert.equal(t.cash,cash);
 assert.equal(p.mood17.role,role);
});
