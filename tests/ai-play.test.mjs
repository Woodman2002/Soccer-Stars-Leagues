import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {core_ai:A,core_match:M,core_players:U,core_physics:P,world_career:C}=await engine();
const {core_ai:round}=await engine('world/game-round.js');
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
const fixture=seed=>M.createMatch(teams.c0,teams.c1,{seed,first:0,perHalf:6});
function position(coords){
  const m=fixture(123);
  m.kick=false;
  m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=60});
  for(const [i,x,y] of coords)Object.assign(m.board[i],{x,y});
  return m;
}

test('een afgeschermd doel vraagt om een schot met marge op de eigen richtstappen',()=>{
  // All centres lie on the observable grid. Measure the actual freedom to
  // aim a step either side of the chosen finish, without moving the marker.
  const m=position([[0,480,240],[10,660,240],[5,780,240]]);
  const before=structuredClone(m),trace={};
  const action=A.direct13(m,trace);
  assert.deepEqual(m,before);
  assert.deepEqual(round.direct13(m),action);
  const player=M.active(m,action.slot);
  assert.equal(action.angle,U.releaseAngle(player,action.angle));
  assert.equal(trace.finalists[0].robust.scores,5);
  for(const n of [-1,0,1]){
    const copy=P.cloneBoard(m.board);
    P.launch(copy,{...action,angle:U.releaseAngle(player,action.angle+n*U.angleIncrement(player))},U.powerLimit(player));
    assert.equal(P.settle(copy).goal,m.turn);
  }
});

test('de trainer onderscheidt een smalle tegenkans van een vrije afwerking',()=>{
  const threats=[];
  for(let seed=1;seed<=12;seed++){
    const m=fixture(seed),trace={};
    const shot=A.direct13(m,trace);
    for(const entry of trace.finalists){
      if(entry.reply?.goal===1-m.turn)threats.push(entry.threat);
    }
    // A changed hidden restart stream cannot affect the assessment.
    m.seed=seed+777;
    for(const b of m.board)b.restartSeed=999;
    const second={};
    assert.deepEqual(A.direct13(m,second),shot);
    assert.deepEqual(second.finalists,trace.finalists);
  }
  assert.ok(threats.every(Number.isFinite));
  assert.ok(threats.some(v=>v===530)&&threats.some(v=>v<530));
});

test('ook een zachte pass voor het eigen blok wordt op balverlies gecontroleerd',()=>{
  const soft=[];
  for(const y of [150,188,216,240]){
    const m=position([[0,280,y],[10,300,y+48],[5,780,288],[6,780,228],[7,780,168]]);
    const trace={};
    A.direct13(m,trace);
    soft.push(...trace.finalists.filter(a=>a.power<=.5&&a.risk));
  }
  assert.ok(soft.length);
  for(const {risk} of soft)assert.ok(risk.worst>=risk.avg&&risk.avg>=0);
});

function checkStart(m){
  const ball=m.board[10];
  assert.equal(ball.x,P.W/2);
  assert.ok(ball.y>=ball.r&&ball.y<=P.H-ball.r);
  for(const d of m.board.slice(0,10)){
    if(!d.off21)assert.ok(Math.hypot(d.x-ball.x,d.y-ball.y)>=d.r+ball.r+1);
  }
  return ball.y;
}

test('een vrije aftrap blijft gelijk en een geblokkeerde start laat ruimte voor andere openingen',t=>{
  assert.equal(checkStart(fixture(123)),236.8541630744934);
  const shots=new Set(),actors=new Set();
  for(let seed=1;seed<=36;seed++){
    const game=first=>M.createMatch(teams.c2,teams.c3,{seed,first,perHalf:6});
    const m=game(0),y=checkStart(m);
    assert.ok(Math.abs(y-P.H/2)+P.BALL<=65);
    assert.equal(checkStart(game(1)),y);
    const shot=A.direct13(m);
    actors.add(shot.slot);
    shots.add([shot.slot,shot.angle,shot.power].join('/'));
  }
  t.diagnostic('Ajax tegen AZ, 36 starts met '+shots.size+' verschillende zetten en '+actors.size+' aftrappers');
  assert.ok(actors.size>1&&shots.size>actors.size);
});

test('twee verspringende rijen tot aan de zijlijn laten de hele bal vrij binnen het veld',()=>{
  const formation=(side,ys)=>ys.map(y=>[.465,side?1-y/P.H:y/P.H]);
  const home={...teams.c0,formation:formation(0,[36,126,216,306,396])};
  const away={...teams.c1,formation:formation(1,[81,171,261,351,441])};
  for(let seed=1;seed<=16;seed++){
    const y=checkStart(M.createMatch(home,away,{seed,first:seed%2}));
    assert.ok(y<13||y>465);
  }
});
