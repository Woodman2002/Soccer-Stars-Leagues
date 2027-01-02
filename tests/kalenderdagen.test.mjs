import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T,world_birthdays:B,world_deals:D,world_player_dialogue:A,world_market:M,world_coach_talk:Coach}=await engine();
const sample=C.createWorld('c0',123);
const start=()=>structuredClone(sample);
const owns=(f,id='c0')=>[f.h,f.a].includes(id);
function quietDays(){
 const w=start();
 // Isolate dates between two rounds, preserving staffing, payroll,
 // incoming news, scouting, training, fitness, injury and actual rosters.
 w.day=w.prepared=28;delete w.invitation;
 for(const f of w.fixtures)if(f.day<28)f.sc=[0,0];
 const t=w.teams.c0,p=t.roster[0];
 p.birth={key:804,year:2026-p.age-1};p.fit=42;
 t.lastDay=w.day;
 C.health21.injury(w,p,{kind:'Kneuzing',days:2},t);
 delete w.hurt16;
 return w;
}
test('Eén keer vooruit, per dag, en onderbroken met hervatting geven dezelfde volledige carrière op 6 augustus',async()=>{
 const direct=quietDays(),daily=structuredClone(direct),paused=structuredClone(direct);
 const age=direct.teams.c0.roster[0].age;
 const options={until:32,arrive:32,stop:false};
 C.advance(direct,options);
 for(let d=29;d<=32;d++)C.advance(daily,{until:d,arrive:d,stop:false,single:true});
 const completed=[];
 await C.advanceInBatches(paused,options,()=>{throw Error('Geen duel verwacht op deze vier dagen')},null,e=>{
  if(e.dayDone)completed.push(e.day);
  return completed.length===2;
 });
 assert.equal(paused.day,30);assert.equal(paused.prepared,30);
 assert.deepEqual(completed,[28,29]);
 const p=paused.teams.c0.roster[0];
 assert.equal(p.age,age+1);
 assert.equal(p.injuredUntil,paused.day);
 assert.equal(paused.news.filter(n=>n.msg.startsWith(p.name+' is vandaag')).length,1);
 const resumed=structuredClone(paused);C.advance(resumed,options);
 assert.equal(direct.day,32);assert.equal(direct.prepared,32);
 assert.deepEqual(direct,daily);
 assert.deepEqual(direct,resumed);
 const before=structuredClone(direct);
 C.advance(direct,options);
 assert.deepEqual(direct,before);
});
function negotiation(){
 const w=start();w.day=30;
 delete w.invitation;
 const t=w.teams.c0,p=t.roster[0];t.cash=8766.396;p.contract=1;
 const flags={goal28:12,appearance:4,europe28:31,title28:89,adjust:true,sign28:7,buyout:true,releasePrice28:9000};
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,D.fitRole(t,p)),flags);
 const a=A.respond(w,t,p,t.id,'offer',A.snapshot(q,D.euros17(q.minimum*.93)),'bonus');
 assert.equal(a.phase,'counter');
 return {w,t,p,a};
}
test('Laatste contractdag stopt vóór passeren. Datum blijft handelbaar. Na ondertekening geen tweede stop',()=>{
 const {w,t,p,a}=negotiation();
 w.day=w.prepared=a.until-1;
 for(const f of w.fixtures)if(f.day<a.until)f.sc=[0,0];
 assert.ok(!C.calendarReplies(w).length);
 assert.ok(C.calendarReplies(w,true).some(x=>x.day===a.until&&x.id===p.id));
 C.advance(w,{until:a.until+1});
 assert.equal(w.day,a.until);
 assert.ok(C.calendarReplies(w).some(x=>x.id===p.id));
 const late=structuredClone(w);late.day++;
 assert.ok(!C.calendarReplies(late).some(x=>x.id===p.id));
 assert.equal(A.stage(late,late.teams.c0.playerTalk34[0]),'expired');
 const x=a.counter;
 A.respond(w,t,p,t.id,'offer',x,'package');
 assert.ok(A.ready(w,t,p,t.id,x));
 assert.ok(M.renew(w,p.id,x.years,x.role,x.weekly,x.flags));
 assert.ok(!C.calendarReplies(w).some(x=>x.id===p.id));
});
test('Een afkoopsom blijft een keuze op de einddatum, ook voor een vrije trainer na ontslag',()=>{
 const w=start(),t=w.teams.c0;t.cash=0;
 assert.ok(C.requestFriendly(w,'c1',5));
 assert.ok(Coach.dismissNow(w,'Bestuursbesluit'));
 assert.ok(w.unemployed20&&!w.friendlyRequests&&!w.invitation);
 const due=C.calendarReplies(w,true).find(x=>x.kind==='settlement');
 assert.ok(due);
 w.day=due.day;
 assert.ok(C.calendarReplies(w).some(x=>x.kind==='settlement'));
 w.day++;
 assert.ok(!C.calendarReplies(w).some(x=>x.kind==='settlement'));
 assert.ok(!C.planFriendly(w,'c1',w.day+5));
});
test('Kerstvakantie, contractjaar, leeftijd, kalender en belastbaarheid na de werkelijke seizoenswisseling',()=>{
 const w=start(),t=w.teams.c0;
 const p=t.roster.find(p=>p.age<30);p.contract=3;
 const years=p.contract,age=p.age;
 p.birth={key:101,year:2026-age};
 // Isolate closing and opening. Inject the championship order, no season
 // worth of synthetic player appearances, injuries or training sessions.
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(T.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>T.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 const lastDay=Date.UTC(2026,6,5)+172*86400000;
 const days=(Date.UTC(2027,6,5)-lastDay)/86400000;
 assert.equal(days,193);
 p.fit=28;p.suspended20=370;
 C.health21.injury(w,p,{kind:'Revalidatie',days:201},t,'Training');
 const before=structuredClone(p);
 C.health21.summer(w,before,t);
 assert.ok(C.newSeason(w));
 assert.equal(w.year,2);assert.equal(w.day,0);
 assert.equal(w.history[0].year,1);
 assert.ok(t.roster.includes(p));
 assert.equal(p.age,age+1);assert.equal(p.contract,years-1);
 assert.equal(p.injuredUntil,8);assert.equal(p.suspended20,5);
 assert.equal(p.fit,before.fit);
 const after=structuredClone(p.health21),fit=p.fit;
 C.recover(w,t);B.birthdays(w,true);
 assert.equal(p.age,age+1);assert.deepEqual(p.health21,after);assert.equal(p.fit,fit);
 const league=w.fixtures.filter(f=>f.type==='league'&&owns(f));
 assert.equal(league.length,14);assert.equal(Math.min(...league.map(f=>f.day)),27);
 assert.equal(league.filter(f=>f.h===t.id).length,7);
 assert.equal(new Set(league.map(f=>f.day)).size,14);
 assert.equal(C.newSeason(w),false);
});
test('Verjaardag vóór en na oud en nieuw volgt alleen de geboortedatum, zonder jaarlijkse spelerskopie',()=>{
 const w=start(),p=w.teams.c0.roster[0],age=p.age,history=w.history.length;
 w.aug16=true;w.long16=true;
 p.birth={key:101,year:2026-age};
 const first=(Date.UTC(2027,0,1)-Date.UTC(2026,7,5))/86400000;
 for(const [delta,expected,count] of [[-1,age,0],[0,age+1,1],[0,age+1,0],[1,age+1,0]]){
  w.day=first+delta;
  assert.equal(B.birthdays(w).filter(x=>x.startsWith(p.name+' is vandaag')).length,count);
  assert.equal(p.age,expected);
 }
 assert.equal(w.history.length,history);
});
