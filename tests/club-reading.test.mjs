import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {core_ai:A,core_match:M,core_players:U,data_clubs:{clubs}}=await engine();
const {core_ai:round}=await engine('world/game-round.js');
const {core_ai:ui}=await engine('ui/game.js','ui/month.js');
const make=(id,seed)=>U.teamFrom(clubs.find(c=>c.id===id),seed);
const fixture=(id='c33',seed=23801)=>M.createMatch(make(id,seed),make('c23',seed+7),{first:0,seed});
function read(m,level=null){
  const trace={};
  A.chooseShot(m,level,A.defaultWeights,trace);
  return trace;
}

test('dezelfde spelers en trainer nemen hun spelinzicht mee naar een andere club',()=>{
  for(const seed of [123,773,72593]){
    const strong=fixture('c68',seed),weak=fixture('c230',seed);
    const top=read(strong),small=read(weak);
    assert.ok(top.level>small.level&&top.budget>small.budget&&top.grid<small.grid);
    // Retain every person, tactic, position and role, swap only club labels.
    const labels=m=>{
      const {id,name,rating,prestige}=m.teams[0];return {id,name,rating,prestige};
    };
    const first=labels(strong),second=labels(weak);
    Object.assign(strong.teams[0],second);
    Object.assign(weak.teams[0],first);
    assert.deepEqual(read(strong),top);
    assert.deepEqual(read(weak),small);
    assert.deepEqual(round.direct13(strong),top.chosen);
    assert.deepEqual(ui.direct13(weak),small.chosen);
  }
});

test('alleen de huidige veldspelers en de relevante trainersvaardigheden tellen mee',()=>{
  const m=fixture(),t=m.teams[0],bench=t.roster[5];
  const initial=read(m);
  Object.assign(t.staff20,{finance:1,youth:99,social:1,market:99});
  Object.assign(bench,{aim:99,fit:100});
  assert.deepEqual(read(m).chosen,initial.chosen);
  assert.equal(read(m).level,initial.level);
  assert.ok(M.substitute(m,0,0,5));
  const fresh=read(m);
  assert.ok(fresh.level>initial.level);
  bench.fit=25;
  assert.ok(read(m).level<fresh.level);
  bench.out21=true;m.board[0].off21=true;
  const absent=read(m);
  bench.aim=1;bench.fit=100;
  assert.equal(read(m).level,absent.level);
  const coach=value=>Object.assign(t.staff20,{attack:value,defence:value,management:value,adapt:value});
  coach(30);const low=read(m);
  coach(95);const high=read(m);
  assert.ok(high.budget>low.budget&&high.grid<low.grid&&high.trials.length>low.trials.length);
  for(const id of m.on[0])t.roster[id].fit=0;
  assert.ok(A.direct13(m).skip21);
});

test('vaste oefenniveaus werken ook als ze toevallig gelijk zijn aan het trainerscijfer',()=>{
  for(const id of ['c33','c102']){
    const m=fixture(id),previous=structuredClone(m);
    for(const level of [40,65,92]){
      const trace=read(m,level);
      assert.equal(trace.level,level);
      assert.deepEqual(ui.chooseShot(m,level),trace.chosen);
      assert.deepEqual(round.chooseShot(m,level),trace.chosen);
    }
    assert.deepEqual(m,previous);
    m.teams[0].manager=65;
    assert.equal(read(m,65).level,65);
    assert.equal(read(m).level,read(previous).level);
    assert.deepEqual(A.chooseShot(m),A.direct13(m));
  }
});

test('een eenvoudige kans blijft af te maken en wordt exact als handmatige invoer verwerkt',()=>{
  for(const id of ['c230','c33','c68','c102']){
    const m=fixture(id);
    m.kick=false;
    m.board.forEach((v,i)=>Object.assign(v,{x:(i+1)*72,y:60}));
    Object.assign(m.board[0],{x:624,y:240});
    Object.assign(m.board[10],{x:702,y:240});
    const before=structuredClone(m),a=A.direct13(m);
    assert.deepEqual(m,before);
    const {slot,power,angle}=a;
    assert.equal(angle,U.releaseAngle(M.active(m,slot),angle));
    assert.ok(M.shoot(m,a)&&M.shoot(before,{slot,power,angle}));
    while(m.phase==='rolling'){M.tick(m);M.tick(before)}
    assert.deepEqual(m.board,before.board);
    assert.deepEqual(m.score,[1,0]);
    assert.deepEqual(before.score,m.score);
  }
});

test('een grove inschatting plaatst een schijf niet door de achterwand',()=>{
  for(const first of [0,1]){
    const m=M.createMatch(make('c68',123),make('c68',123),{first,seed:123});
    m.kick=false;
    // Everything except the disc on the cushion is on the six-unit grid.
    const side=first*5;
    m.board.forEach((v,i)=>Object.assign(v,{x:(i+1)*72,y:420}));
    Object.assign(m.board[side],{x:first?840-27:27,y:90});
    Object.assign(m.board[10],{x:first?840-162:162,y:138});
    const direct=a=>a.slot===side&&a.type==='doel'&&a.power===1;
    const visible=A.candidates(m,m.board,first,40).find(direct);
    const trace=read(m,40);
    assert.equal(trace.grid,6);
    assert.equal(trace.trials.find(direct).angle,visible.angle);
  }
});
