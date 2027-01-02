import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T,world_international_duty:N}=await engine();
const sample=C.createWorld('c8',249037);
const involves=(f,id)=>f.h===id||f.a===id;
const own=(w,id)=>w.fixtures.filter(f=>involves(f,id));

test('32 volledige divisies, 1.792 unieke competitieduels en geen dubbele boekingen',()=>{
 const games=sample.fixtures.filter(f=>f.type==='league');
 assert.equal(games.length,1792);
 const codes=new Set(games.map(f=>f.code));
 assert.equal(codes.size,32);
 for(const code of codes){
  const ff=games.filter(f=>f.code===code),ids=new Set(ff.flatMap(f=>[f.h,f.a]));
  assert.equal(ids.size,8);
  assert.equal(ff.length,56);
  assert.equal(new Set(ff.map(f=>f.h+'/'+f.a)).size,56);
  for(const id of ids){
   const list=ff.filter(f=>involves(f,id));
   assert.equal(list.filter(f=>f.h===id).length,7);
   assert.equal(list.filter(f=>f.a===id).length,7);
   assert.equal(new Set(list.map(f=>f.day)).size,14);
   assert.equal(new Set(list.map(f=>f.stage)).size,14);
   assert.doesNotMatch(list.map(f=>f.h===id?'T':'U').join(''),/UUU|TTT/);
  }
 }
 for(const id of Object.keys(sample.teams)){
  const all=own(sample,id);
  assert.equal(all.length,new Set(all.map(f=>f.day)).size);
 }
});

test('Geen planningsbevoegdheid voor de navigatieclub van een vrije trainer',()=>{
 const w=C.createWorld(null,249037),id=w.club;
 assert.notEqual(id,'c1');
 const before=w.fixtures.length;
 assert.equal(C.friendlyDateOpen(w,6),false);
 assert.equal(C.planFriendly(w,'c1',6),false);
 assert.equal(w.fixtures.length,before);
});

test('Uitnodigen, weigeren, aannemen, vrije datum, dubbele boeking en afzegging',()=>{
 const w=structuredClone(sample);
 const invitation={club:'c9',day:12,until:8};
 w.invitation={...invitation};assert.equal(C.answerFriendly(w,false),true);
 assert.equal(w.friendlyCount,0);
 w.invitation={...invitation};assert.equal(C.answerFriendly(w,true),true);
 assert.equal(C.answerFriendly(w,true),false);
 assert.equal(w.friendlyCount,1);
 assert.equal(C.planFriendly(w,'c10',10),false);
 // Exactly two rest days are legal. To exercise a full agenda use
 // invitations already agreed by the opponents on these exact dates.
 for(const [club,day] of [['c10',9],['c11',6]]){
  w.invitation={club,day,until:day-2};
  assert.equal(C.answerFriendly(w,true),true);
 }
 assert.equal(C.planFriendly(w,'c12',3),false);
 assert.equal(w.friendlyCount,3);
 // A newly scheduled official game for the opponent also takes precedence.
 T.fixture(w,11,'c9','c10','cup','Nederland',1,true);
 assert.equal(w.friendlyCount,1);
 assert.deepEqual(w.fixtures.filter(f=>f.type==='friendly').map(f=>f.day),[6]);
 assert.equal(w.news.filter(n=>n.msg.includes('vervalt door een officiële wedstrijd')).length,2);
 w.invitation={...invitation};T.fixture(w,12,'c9','c12','league','Nederland/1');
 assert.ok(!w.invitation);
 assert.equal(C.answerFriendly(w,true),false);
});

// Isolate a four-way tie in a Champions League group. All four clubs are
// level before the decision. Put c8 through one round in the collision case.
// These are classification fixtures, not a sporting prediction.
function undecided(scenario){
 const w=structuredClone(sample),t=w.teams.c8,group=[t.id,'c42','c76','c110'];
 w.day=93;
 const games=T.rounds(group,false).flatMap((rr,r)=>rr.map(([h,a])=>
  Object.assign(T.fixture(w,T.euDays[r],h,a,'euro','0',r),{sc:[0,0]})));
 if(scenario==='friendly')assert.ok(C.planFriendly(w,'c9',103));
 T.resolve21(w,'euro:0:0',T.table(group,games,w.teams),[1],[100,102],
   {type:'decider',source:'euro',code:'0'},games);
 if(scenario==='league'){
  w.day=96;
  const players=t.roster.slice(0,3);
  for(const p of players)p.nat='NED';
  w.nationalCamp={year:w.year,start:96,end:98,members:{},squads:{nNED:players.map(p=>p.id)},reserves16:{}};
  N.prepareDuty(w);
  assert.ok(players.every(p=>N.awayOnDuty(w,p)));
  const late=own(w,t.id).find(f=>f.originalDay===96);
  assert.equal(late.postponedFor,t.id);
  assert.equal(late.day,102);
  assert.equal(own(w,late.a).filter(f=>f.id===late.id).length,1);
 }
 return w;
}
function settle(w,qualifies){
 for(const f of w.fixtures.filter(f=>f.tie21==='euro:0:0'&&f.day===100)){
  f.winner=involves(f,'c8')?(qualifies?'c8':'c110'):f.h;
  f.sc=f.winner===f.h?[1,0]:[0,1];
 }
 w.day=100;T.settle21(w);
}

for(const scenario of ['league','friendly'])for(const qualifies of [true,false]){
 test('Dag 102 · '+scenario+(qualifies?' wijkt voor beslisduel':' blijft bij uitschakeling'),()=>{
  const w=structuredClone(undecided(scenario));
  settle(w,qualifies);
  const games=own(w,'c8');
  const onDate=games.filter(f=>f.day===102);
  if(qualifies||scenario==='league'){
   assert.equal(onDate.length,1);
   assert.equal(onDate[0].type,qualifies?'decider':scenario);
  }else{
   assert.equal(onDate.length,0);
   assert.equal(games.find(f=>f.day===103)?.type,'friendly');
  }
  if(scenario==='league'){
   const f=games.find(f=>f.originalDay===96);
   assert.equal(f.day,qualifies?104:102);
   for(const id of [f.h,f.a]){
    assert.equal(own(w,id).filter(g=>g.id===f.id).length,1);
    assert.ok(!own(w,id).some(g=>g.id!==f.id&&Math.abs(g.day-f.day)<2));
   }
  }else assert.equal(w.friendlyCount,qualifies?0:1);
  const before=structuredClone(w.fixtures);
  T.settle21(w);
  assert.deepEqual(w.fixtures,before);
 });
}

test('Grotere en oneven wachtgroepen gebruiken echte, unieke speeldagen',()=>{
 for(let n=3;n<=96;n++){
  const ids=Array.from({length:n},(_,i)=>'club'+i);
  const {days,lists}=T.waitRounds42(ids,32+n,2);
  assert.equal(days.length,new Set(days).size);
  assert.equal(lists.length,days.length);
  const pairs=new Set(lists.flat().map(([h,a])=>h+'/'+a));
  assert.equal(pairs.size,lists.flat().length);
  for(const id of ids){
   const played=days.filter((day,k)=>lists[k].some(pair=>pair.includes(id)));
   assert.ok([n-1,2*(n-1)].includes(played.length));
   if(n<=30)assert.ok(played.every((d,i)=>!i||d-played[i-1]>=2));
   const home=lists.flat().filter(([h])=>h===id).length;
   assert.ok(Math.abs(2*home-played.length)<=1);
  }
 }
});
