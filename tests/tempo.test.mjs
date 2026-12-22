import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const main=await engine(),round=await engine('world/game-round.js');
const ui=await engine('ui/game.js','ui/month.js');
const {core_clock:K,core_strategy:G,core_match:M,world_career:C}=main;
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
function scene(minute,score,stake,seconds=240){
  const m=M.createMatch(teams.c0,teams.c1,{seed:123,first:0,durationSeconds:seconds});
  m.half=minute<45?1:minute<90?2:minute<105?3:4;
  m.clock.elapsed=Math.round(minute*m.clock.regular/90);
  m.kick=false;m.score=score;m.count=6;
  m.stakes=[stake,null];
  const points=[[204,240],[105,90],[131,392],[437,411],[430,72],[769,240],
    [621,76],[695,408],[282,64],[522,363],[348,240]];
  points.forEach(([x,y],i)=>Object.assign(m.board[i],{x,y}));
  return m;
}
const win=target19=>({draw:'needWin',target19});
const enough={draw:'enough'};
function decide(m,modules=main){
  const {core_clock:clock,core_ai:ai,core_match:match}=modules;
  const ticks=clock.preparation(m),trace={};
  match.advanceAim(m,Math.max(0,ticks-m.clock.aim));
  assert.equal(m.phase,'aim');
  const shot=ai.direct13(m,trace);
  return {ticks,shot,trace};
}

test('bij voorsprong telt de vrije tegenzet mee zonder de eigen zoekactie te verkorten',()=>{
  function position(x,y){
    const m=scene(55,[1,0]);
    Object.assign(m.board[8],{x,y});
    m.teams[0].boss20={id:'coach',values32:{patience:90,security:75}};
    return m;
  }
  // Both opponents are outside the shooting lane. Only one could reach
  // the ball immediately if the planned move leaves it where it is.
  const safe=position(600,141),risk=position(371,177);
  const a=K.timing(safe),b=K.timing(risk);
  assert.equal(a.normal,b.normal);
  assert.ok(a.normal<=a.ticks&&a.ticks<b.ticks&&b.ticks<K.turnLimit(risk));
  const before=structuredClone(risk);
  const first=decide(structuredClone(risk));
  assert.equal(first.trace.study,1);
  assert.equal(decide(safe).trace.study,1);
  M.advanceAim(risk,Math.floor(b.ticks/2));
  assert.deepEqual(K.timing(risk),b);
  assert.deepEqual(decide(structuredClone(risk),round),first);
  assert.deepEqual(decide(structuredClone(risk),ui),first);
  before.seed+=42;
  before.board.forEach(d=>d.restartSeed=99);
  assert.deepEqual(K.timing(before),b);
  before.teams[0].boss20.values32={patience:0,security:0};
  assert.ok(K.preparation(before)<b.ticks);
});

test('de waarde van tijd bij voorsprong volgt het tempo en de overgebleven kansen',()=>{
  const timing=(minute,interval,half=2)=>{
    const m=scene(minute,[2,1]);
    m.actions20=[4,3,2,1].map(n=>({s:n%2,h:half,clock:m.clock.elapsed-n*interval}));
    const {normal,ticks}=K.timing(m);
    assert.ok(ticks>=normal&&ticks<K.turnLimit(m));
    return ticks;
  };
  assert.ok(timing(55,600)<timing(80,600));
  assert.ok(timing(70,300)<timing(70,900));
  assert.equal(timing(70,300,1),timing(70,900,1));
  const covered=scene(74,[1,0]);
  const free=structuredClone(covered);
  Object.assign(free.board[0],{x:625,y:240});
  Object.assign(free.board[5],{x:765,y:115});
  Object.assign(free.board[10],{x:710,y:240});
  assert.ok(K.preparation(free)<K.preparation(covered));
});

test('dezelfde lijn in minuut 70 vraagt meer haast naarmate meer goals nodig zijn',()=>{
  const ticks=(minute,score,stake,seconds)=>K.preparation(scene(minute,score,stake,seconds));
  const push=ticks(70,[1,0],win(2));
  assert(ticks(15,[1,0],win(2))>push);
  assert(push>ticks(87,[1,0],win(2)));
  assert(push>ticks(70,[1,0],win(3)));
  assert(push>ticks(70,[1,0],win(2),60));
  assert(ticks(70,[0,1])<ticks(70,[0,0]));
  assert(ticks(70,[0,0],win(1))<ticks(70,[0,0],enough));
  assert(ticks(70,[1,0],win(1))>push);
  assert(G.gamePlan(scene(70,[1,0],win(3)),0).pressure>G.gamePlan(scene(70,[1,0],win(2)),0).pressure);
});

test('geduld bij een smalle schietlijn koopt extra onderzoek, zonder kracht of precisie te wijzigen',()=>{
  const attempt=patience=>{
    const m=scene(70,[0,1]);
    m.teams[0].boss20={id:'coach',values32:{patience,pressure:90,direct:60,risk:50}};
    const before=structuredClone(m),ticks=K.preparation(m);
    assert.deepEqual(m,before);
    M.advanceAim(m,Math.floor(ticks/2));
    const a=decide(structuredClone(m));
    assert.equal(a.ticks,ticks);
    assert.deepEqual(decide(structuredClone(m),round),a);
    assert.deepEqual(decide(structuredClone(m),ui),a);
    const {slot,power,angle}=a.shot;
    const human=structuredClone(m);
    assert(M.shoot(m,a.shot)&&M.shoot(human,{slot,power,angle}));
    while(m.phase==='rolling'){M.tick(m);M.tick(human)}
    assert.deepEqual(m.board,human.board);
    return a;
  };
  const careful=attempt(100),quick=attempt(0);
  assert(careful.ticks>quick.ticks);
  assert(careful.trace.trials.length>quick.trace.trials.length);
});

test('scoredoel wordt opnieuw bekeken bij elk doelpunt, ook met gescoorde goals als tiebreaker',()=>{
  const m=scene(89,[1,0],{...win(3),credit19:1});
  assert.equal(K.objective19(m,0).short,2);
  assert(K.preparation(m)<K.turnLimit(m));
  m.score=[2,0];
  assert.equal(K.objective19(m,0).short,1);
  m.score=[3,1];
  assert.equal(K.preparation(m),K.turnLimit(m));
  m.score=[3,2];
  assert(K.preparation(m)<K.turnLimit(m));
  m.stakes=[null,null];
  m.context=[{stake19:{draw:'needGoal',credits19:[2],target19:1}},null];
  for(const [goals,ok] of [[1,false],[2,true],[3,false]]){
    m.score=[goals,goals];
    assert.equal(K.objective19(m,0).secure,ok);
    assert.equal(K.preparation(m)===K.turnLimit(m),ok);
    assert.equal(G.gamePlan(m,0).pressure<0,ok);
  }
});

test('een laatste aftrap mag tijd kosten bij een toereikende stand, ook bij een return',()=>{
  for(const minute of [89,119]){
    const m=scene(minute,[0,0],enough);
    m.kick=true;
    assert.equal(K.preparation(m),K.turnLimit(m));
    m.agg=[0,2];m.leg=true;m.ko=true;m.score=[1,0];
    assert(K.preparation(m)<K.boundary(m)-m.clock.elapsed);
    m.score=[3,0];
    M.advanceAim(m,K.preparation(m));
    assert.equal(m.phase,'done');
    assert.equal(m.winner,0);
  }
  const half=scene(44,[1,0]);
  assert(K.preparation(half)<K.boundary(half)-half.clock.elapsed);
});

test('de laatste aftrap bij achterstand laat zo mogelijk tijd voor de tegenzet',()=>{
  const make=(id,rating)=>main.core_players.teamFrom({id,nat:'NED',rating},731);
  const m=M.createMatch(make('c9',62),make('c238',83),{seed:123,perHalf:20,first:1});
  M.setupCoaches(m,[0]);
  Object.assign(m,{half:2,count:29,score:[2,1]});
  m.clock.elapsed=m.clock.regular-300;
  const {shot,trace}=decide(m);
  assert(trace.trials.some(x=>x.goal<0&&x.steps<trace.left));
  assert(M.shoot(m,shot));
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.phase,'aim');
  assert.equal(m.turn,0);
  assert(!m.kick);
});

test('een mogelijke plek beschermen weegt anders dan een verplichte grote zege',()=>{
  const uncertain=scene(82,[1,0],{...win(1),secure19:4,secureCredit19:1});
  const required=scene(82,[1,0],win(4));
  const enough=scene(82,[1,0],win(1));
  assert.equal(K.objective19(uncertain,0).short,3);
  assert(K.preparation(required)<K.preparation(uncertain));
  assert(K.preparation(uncertain)<K.preparation(enough));
  assert(G.gamePlan(uncertain,0).pressure<G.gamePlan(required,0).pressure);
  uncertain.score=[4,1];
  assert(K.objective19(uncertain,0).secure);
  uncertain.score=[4,2];
  assert.equal(K.objective19(uncertain,0).short,1);
});

test('alleen gespeelde beurten wegen mee bij de inschatting van het resterende aantal kansen',()=>{
  const m=scene(70,[1,0],win(3));
  const withInterval=t=>{
    m.actions20=[0,1,2,3].map(i=>({s:i%2,h:2,clock:m.clock.elapsed-(4-i)*t}));
    return K.preparation(m);
  };
  const fast=withInterval(300),slow=withInterval(1000);
  assert(slow<fast);
  m.actions20.forEach(a=>a.h=1);
  assert.equal(K.preparation(m),K.preparation(scene(70,[1,0],win(3))));
});

test('de tegenzet en het vervolg moeten ook nog kunnen worden ingezet voor de rust',()=>{
  const m=scene(44,[0,1]);
  m.limit21=500;
  assert.notEqual(K.turnLimit(m,1),K.turnLimit(m,0));
  const {trace}=decide(m);
  const foe=K.reaction(m,1),us=K.reaction(m,0);
  for(const entry of trace.finalists){
    if(entry.reply)assert(entry.steps+foe<trace.left);
    if(entry.follow)assert(entry.steps+foe+entry.reply.steps+us<trace.left);
  }
  assert(trace.finalists.some(x=>x.steps+foe>=trace.left));
  assert.equal(trace.finalists[0].goal,m.turn);
});

test('een specifieke remise kan zekerheid geven waar een andere remise dat niet doet',()=>{
  const m=scene(89,[1,1],{draw:'possible',secure19:1,secureCredit19:2});
  assert.equal(K.objective19(m,0).optional,true);
  assert(K.preparation(m)<K.turnLimit(m));
  m.score=[2,2];
  assert(K.objective19(m,0).secure);
  assert.equal(K.preparation(m),K.turnLimit(m));
});

test('een uitslag van dezelfde speeldag is afgeschermd tot en met de echte schotkeuze',()=>{
  const w=C.createWorld('c0',123,['c0','c1','c2','c3']);
  const prior=[[0,1],[1,0],[1,0],[1,0],[0,0],[0,0],[0,1],[0,3],[0,1],[0,3]];
  prior.forEach((sc,i)=>w.fixtures[i].sc=sc);
  const f=w.fixtures[10],other=w.fixtures[11];
  assert.equal(f.day,other.day);
  w.day=f.day;
  const outcomes=[];
  for(const score of [null,[0,8],[5,0],[0,0]]){
    const world=structuredClone(w),g=world.fixtures[11];
    if(score)Object.assign(g,{sc:score,winner:score[0]>score[1]?g.h:score[1]>score[0]?g.a:null,goals:[]});
    const m=C.matchFor(world,world.fixtures[10]);
    m.half=2;m.clock.elapsed=Math.round(70*m.clock.regular/90);m.score=[2,0];
    const opening={on:m.on,shape:m.active21,stakes:m.stakes,context:m.context};
    outcomes.push({opening,...decide(m)});
  }
  for(const sample of outcomes.slice(1))assert.deepEqual(sample,outcomes[0]);
});

test('twee vergelijkbare aanlopen vragen meer bedenktijd bij een afgeschermd doel',()=>{
  const m=scene(25,[0,0]);
  const points=[[420,300],[120,36],[102,366],[125,270],[233,40],
    [771,240],[657,36],[213,411],[111,105],[720,396],[540,240]];
  points.forEach(([x,y],i)=>Object.assign(m.board[i],{x,y}));
  const single=K.preparation(m);
  // De eerste aanloop en het zicht op doel blijven gelijk. Vanaf de
  // andere kant ontstaat een spiegelbeeldige mogelijkheid.
  Object.assign(m.board[1],{x:420,y:180});
  const choice=K.preparation(m);
  assert.ok(choice>single&&choice<K.turnLimit(m));
  assert.equal(choice,round.core_clock.preparation(m));
  assert.equal(choice,ui.core_clock.preparation(m));
  M.advanceAim(m,Math.floor(choice/2));
  const saved=structuredClone(m);
  saved.seed+=1;
  assert.equal(K.preparation(saved),choice);
  assert.equal(decide(saved).trace.study,1);
  m.board[1].off21=true;
  assert.equal(K.preparation(m),single);
});
