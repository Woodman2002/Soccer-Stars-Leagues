import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const main=await engine('world/game-worker.js'),round=await engine('world/game-round.js');
const {world_career:C,core_match:M,core_match_stats:S,core_replay:R,core_ai:A,
 core_clock:K,core_strategy:G,core_formations:F,core_penalties:PK}=main;
const {teams:t}=C.createWorld('c0',123,['c0','c1','c2','c3']);
const fixture=(extra={})=>M.createMatch(t.c0,t.c1,{seed:123,perHalf:6,first:0,...extra});

test('trainer leest alleen uitgevoerde acties en herkent de speler na een positiewissel',()=>{
 const m=fixture();
 m.play20=[[],[]];m.actions20=[];
 const add=i=>{
  m.play20[1].push([true,true,1]);
  m.actions20.push({s:0,actor:1,depth19:.35,goal:-1},{s:1,actor:i,depth19:.22,attack:true,goal:-1});
 };
 add(2);add(2);add(2);
 assert.equal(G.gamePlan(m,0).mark,-1);
 add(2);add(2);
 const observed=G.gamePlan(m,0);
 assert.equal(observed.mark,7);
 assert(observed.banks>0&&observed.hard>0&&observed.block>0);
 m.on[1]=[2,1,0,3,4];assert.equal(G.gamePlan(m,0).mark,5);
 m.on[1][0]=5;assert.equal(G.gamePlan(m,0).mark,-1);
 for(let i=0;i<7;i++)add(i%5);
 assert.equal(G.gamePlan(m,0).mark,-1);
});

test('trainerskwaliteit en voorkeur wijzigen zoekwerk en openingsvorm, nooit de uitvoering',()=>{
 const log=[];
 for(const level of [35,95])for(const risk of [0,100]){
  const m=fixture(),t=m.teams[0];
  Object.assign(t.staff20,{attack:level,defence:level,adapt:level,management:level});
  t.boss20={id:'zelfde-trainer',values32:{risk,direct:risk,stubborn:100-risk}};
  m.actions20=Array.from({length:6},()=>({s:1,actor:1,goal:-1,depth19:.53}));
  m.play20=[[],Array.from({length:6},()=>[true,true,0])];
  const opening=F.adapt21(m,0,true),trace={};
  assert(F.legal(opening.points));
  A.direct13(m,trace);
  const a={slot:2,power:.9,angle:.5};
  assert(M.shoot(m,a));
  const {vx,vy}=m.board[2];
  log.push({level,risk,trials:trace.trials.length,read:trace.plan.banks,
   pressure:trace.plan.pressure,opening:opening.name,depth:opening.points.reduce((n,p)=>n+p[0]/5,0),vx,vy});
 }
 assert.equal(new Set(log.map(r=>[r.vx,r.vy].join())).size,1);
 for(const i of [0,1]){
  assert(log[i+2].trials>log[i].trials);
  assert(log[i+2].read>log[i].read);
  assert(log[i*2+1].pressure>log[i*2].pressure);
 }
 assert(new Set(log.map(r=>r.depth)).size>1);
 console.log('Trainers',log);
});

test('eindfase, tijdrekken, doelsaldo, totaalscore en beslissingsduel',()=>{
 const m=fixture();
 m.half=2;m.kick=false;m.clock.elapsed=m.clock.regular-300;
 const state=(score,draw=null,target19=1)=>{
  m.score=score;m.stakes=[draw?{draw,target19}:null,null];
  return {pressure:G.gamePlan(m,0).pressure,ticks:K.preparation(m),limit:K.turnLimit(m)};
 };
 const lead=state([4,0]),chase=state([0,4]),enough=state([0,0],'enough'),
  win=state([0,0],'needWin'),short=state([1,0],'needWin',2);
 assert(lead.pressure<0&&chase.pressure>0&&win.pressure>0&&short.pressure>0);
 assert.equal(enough.ticks,enough.limit);assert.equal(lead.ticks,lead.limit);
 assert(win.ticks<300&&short.ticks<300&&chase.ticks<300);
 m.agg=[0,3];m.leg=true;
 assert(G.gamePlan(m,0).pressure>0);
 m.agg=[0,0];m.leg=false;m.score=[0,0];m.stakes=[{draw:'enough'},null];
 M.advanceAim(m,K.preparation(m));
 assert.equal(m.phase,'done');assert.deepEqual(m.score,[0,0]);
 console.log('Laatste 300 ticks', {lead,chase,enough,win,short});
});

test('gelijke invoer geeft gelijke fysica, geen inzage in toekomstige seed, selectie of duik',()=>{
 const m=fixture(),shot=A.direct13(m);
 const rival=structuredClone(m);
 rival.seed=121212;
 for(const d of rival.board)d.restartSeed=99;
 F.plan21(rival,1,F.forms['Alles vooruit']);
 rival.teams[1].line14={priorities:{}};
 assert.deepEqual(A.direct13(rival),shot);
 assert.deepEqual(round.core_ai.direct13(m),shot);
 m.recordReplays=true;
 const human=structuredClone(m);
 const {slot,power,angle}=shot;
 assert(M.shoot(m,shot));assert(M.shoot(human,{slot,power,angle}));
 while(m.phase==='rolling'){M.tick(m);M.tick(human)}
 assert.deepEqual(m.board,human.board);
 assert.deepEqual(m.lastShot.digest23,human.lastShot.digest23);
 const pk=fixture({penalties:true});
 for(const s of [0,1])assert(PK.confirmOrder(pk,s));
 const take=(side,t)=>{
  const x=structuredClone(pk);
  assert(PK.keeperChoice(x,side,t));assert(PK.revealTaker(x));return PK.aiPenalty(x);
 };
 assert.deepEqual(take(-1,0),take(1,.34));
});

test('geheime rustwissel verandert het andere trainersbesluit niet',()=>{
 const m=fixture();
 m.clock.elapsed=K.boundary(m)-1;
 M.advanceAim(m,1);
 const copy=structuredClone(m);
 assert(M.setBreakLineup(copy,1,[5,6,2,3,4],F.forms['Laag blok']));
 M.autoSub(m,0);M.autoSub(copy,0);
 assert.deepEqual(copy.on[0],m.on[0]);
 assert.deepEqual(copy.pending21[0],m.pending21[0]);
});

test('geduwde verdediger kost geen cijfer, een eigen schot in eigen goal wel',()=>{
 const neutral=S.grade21({},90);
 assert.equal(S.grade21({ownGoals:1,pushed22:1},90),neutral);
 assert(S.grade21({ownGoals:1},90)<neutral);
 assert.equal(S.grade21({ownGoals:2,pushed22:1},90),S.grade21({ownGoals:1},90));
 assert.equal(S.grade21({viaOpponent11:800,xg21:800},90),neutral);
});

function goalTest(defX,defY,y,angle=0,teams=[t.c0,t.c1]){
 const m=M.createMatch(...teams,{seed:123,perHalf:6,first:0});
 m.recordReplays=true;m.kick=false;
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
 for(const [i,x,cy] of [[0,angle?360:480,y],[10,angle?240:600,y],[5,defX,defY]])Object.assign(m.board[i],{x,y:cy});
 assert(M.shoot(m,{slot:0,angle,power:1}));
 while(m.phase==='rolling')M.tick(m);
 assert.equal(m.goals.length,1);
 const replay=R.load21({film21:R.pack21(m)}).shots20[0];
 assert.equal(R.replayFrames(replay).goal,m.goals[0].side);
 return m;
}

test('schot op doel, afbuigen van een misser, duw en zelfstandige eigen goal',()=>{
 const on=goalTest(780,204,240),off=goalTest(760,372,336);
 const pushed=goalTest(540,240,240),self=goalTest(770,240,240,Math.PI);
 assert.equal(on.playerEvents[0][0].goals,1);
 assert.equal(on.playerEvents[1][0].ownGoals,0);
 assert.equal(on.actions20[0].on,true);
 assert.equal(off.actions20[0].on,false);
 for(const m of [off,pushed]){
  assert.equal(m.playerEvents[1][0].ownGoals,1);
  assert.equal(m.playerEvents[0][0].goals,0);
  assert.equal(m.goals[0].player,m.teams[1].roster[0].name);
  assert.equal(!!m.goals[0].pushed22,m===pushed);
  assert.equal(!!m.actions20[0].assist,false);
 }
 assert.equal(self.playerEvents[0][0].ownGoals,1);
 assert.equal(self.goals[0].side,1);
 assert.equal(!!self.goals[0].pushed22,false);
});

test('clubhistorie, topscorers en wedstrijd bewaren de juiste maker na een duw',()=>{
 const w=C.createWorld('c0',123);
 const f=w.fixtures.find(x=>x.type==='league'&&x.h==='c0');
 const teams=[w.teams[f.h],w.teams[f.a]],p=teams[1].roster[0];
 const m=goalTest(540,240,240,0,teams);
 assert(m.goals[0].pushed22);
 // Finish the rest by timing out each turn, so only this one goal can count.
 while(m.phase!=='done'){
  if(m.phase==='break')M.resumeHalf(m);
  M.advanceAim(m,K.turnLimit(m));
 }
 assert(C.commitMatch(w,f,m.score,m.winner,m,null,teams));
 assert(!C.commitMatch(w,f,m.score,m.winner,m,null,teams));
 assert.deepEqual(f.sc,[1,0]);
 assert.deepEqual(f.goals,m.goals);
 assert.equal(p.measured.club.ownGoals,1);
 assert.equal(p.measured.club.pushed22,1);
 assert.equal(p.life20.detail21[0][25],1);
 assert.equal(p.life20.goals,0);
 assert.equal(p.seasonStats.goals,0);
 assert.equal(Object.keys(w.globe20.leaders['league/'+f.code]).length,0);
});
