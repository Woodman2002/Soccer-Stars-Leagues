import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const worker=await engine();
const round=await engine('world/game-round.js');
const {world_career:W}=worker;

function boundaryInjury(engine,w,{half=2,ko=true,score=[0,0],agg=[0,0],goal,remaining=0,goldenGoal=false,kick=false,exhausted=false}){
  const {core_match:M,core_clock:C,core_physics:P}=engine;
  const m=M.createMatch(w.teams.c0,w.teams.c1,{seed:123,perHalf:6,first:0,ko,goldenGoal,agg});
  m.half=half;m.score=score.slice();m.kick=kick;m.phase='rolling';m.shotSteps=0;
  m.clock.elapsed=C.boundary(m)-1-remaining;
  if(exhausted)m.subs[0]=M.maxSubs;
  if(goal!=null)Object.assign(m.board[10],{x:goal===0?P.W+P.BALL-.1:-P.BALL+.1,y:P.H/2,vx:goal===0?200:-200,vy:0});
  m.injuries21=[{s:0,id:0,days:19,severity:3,kind:'Enkelbandletsel'}];
  M.tick(m);
  return m;
}

test('Uitval bij het eindsignaal blijft medisch geregistreerd zonder fictieve invalbeurt',()=>{
  const w=W.createWorld('c0',123);
  const m=boundaryInjury(worker,w,{ko:false});
  assert.equal(m.phase,'done');
  assert.equal(m.stats[0][10],0);
  assert.equal(m.changes?.length||0,0);
  assert.equal(m.teams[0].roster[0].injury12.days,19);
  const f=w.fixtures.find(x=>x.type==='league'&&x.h==='c0');
  f.a='c1';
  assert.ok(W.commitMatch(w,f,m.score,m.winner,m,null,[w.teams.c0,w.teams.c1]));
  const p=w.teams.c0.roster[0],r=W.usage14.summary(w,p);
  assert.equal(r.full,1);assert.equal(r.subOut,0);
  assert.equal(r.minutes,90);
  assert.equal(p.med12.injuries[0].days,19);
});

test('Bij resterend spel, verlenging of een strafserie is een noodwissel wel mogelijk',()=>{
  const w=W.createWorld('c0',123);
  for(const [options,phase,subs] of [
    [{score:[1,0]},'done',0], [{goal:0},'done',0],
    [{score:[1,0],goal:1},'break',1], [{score:[1,0],agg:[0,1]},'break',1],
    [{agg:[1,0]},'done',0], [{half:1},'break',1], [{half:3},'break',1],
    [{half:4},'penalties',1], [{half:4,score:[0,1]},'done',0],
    [{remaining:1,ko:false},'aim',1],
    [{half:3,goal:0,goldenGoal:true,remaining:10},'done',0],
    [{half:3,goal:0,remaining:10},'aim',1],
    [{goal:0,kick:true},'break',1], [{exhausted:true},'break',0],
    [{half:4,exhausted:true},'penalties',0]
  ]){
    const m=boundaryInjury(worker,w,options);
    assert.deepEqual(m,boundaryInjury(round,w,options));
    assert.equal(m.phase,phase);
    assert.equal(m.stats[0][10],subs);
    assert.equal(m.used[0].includes(0),!!subs);
    assert.equal(m.teams[0].roster[0].injury12.days,19);
    if(phase==='penalties')assert.equal(m.series.orders[0].includes(0),!!subs);
    if(phase==='break'&&subs){
      worker.core_match.resumeHalf(m);
      m.clock.elapsed+=80;
      assert.equal(worker.core_match_stats.minutes21(m,0,m.on[0][0]),1);
    }
  }
});
