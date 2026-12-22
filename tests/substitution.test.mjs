import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {core_clock:K,core_match:M,core_physics:P,core_players:U,core_formations:F,world_career:C}=await engine();
const {core_match:round}=await engine('world/game-round.js');
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
function fixture(side=0){
  const pair=side?[teams.c1,teams.c0]:[teams.c0,teams.c1];
  const m=M.createMatch(...pair,{seed:123,perHalf:12,first:side});
  m.half=2;m.count=20;m.clock.elapsed=Math.round(.92*m.clock.regular);
  m.score[1-side]=1;
  const team=m.teams[side],r=team.roster;
  Object.assign(team.staff20,{adapt:95,management:75,attack:70,defence:70});
  team.boss20={id:'coach',values32:{risk:50,direct:50,stubborn:50}};
  r.forEach((p,i)=>{
    const value=i<5?75:30;
    Object.assign(p,{power:value,mass:value,aim:value,stamina:value,fit:100});
  });
  team.formation=F.forms.Balans;
  M.resetBoard(m);
  return {m,r};
}

test('een invaller met bereik kan een vrije bal halen, ook na spiegelen',()=>{
  for(const s of [0,1])for(const blocked of [true,false]){
    const {m,r}=fixture(s);
    m.kick=false;
    const set=(slot,x,y)=>Object.assign(m.board[slot],{x:s?P.W-x:x,y:s?P.H-y:y});
    m.board.forEach((v,i)=>set(i,60+(i%5)*90,(i<5)===!s?60:420));
    const slot=s*5+4;
    set(slot,115,240);set(10,730,240);
    if(blocked)set((1-s)*5,410,240);
    Object.assign(r[4],{power:50,mass:75,aim:80,stamina:75});
    Object.assign(r[5],{power:75,mass:65,aim:72,stamina:62});
    assert.ok(U.overall(r[5])<U.overall(r[4]));
    const needed=730-115-P.R-P.BALL;
    assert.ok(P.rollDistance(U.powerLimit(r[4]))<needed);
    assert.ok(P.rollDistance(U.powerLimit(r[5]))>needed);
    const copy=structuredClone(m),limit=K.turnLimit(m);
    assert.equal(M.autoSub(m,s),!blocked);
    assert.equal(round.autoSub(copy,s),!blocked);
    assert.deepEqual(copy.on,m.on);
    assert.equal(m.on[s][4],blocked?4:5);
    assert.equal(K.turnLimit(m),limit);
    const trial=P.cloneBoard(m.board);
    P.launch(trial,{slot,angle:s?Math.PI:0,power:1},U.powerLimit(M.active(m,slot)));
    assert.equal(P.settle(trial).goal,blocked?-1:s);
  }
});

test('dezelfde vermoeide middenvelder krijgt bij een andere opdracht een andere vervanger',()=>{
  for(const lead of [false,true]){
    const {m,r}=fixture();
    m.score=lead?[1,0]:[0,1];r[2].fit=53;
    Object.assign(r[5],{power:92,mass:38,aim:92,stamina:75});
    Object.assign(r[6],{power:62,mass:99,aim:62,stamina:75});
    const before=m.board.map(({x,y})=>[x,y]);
    assert.ok(M.autoSub(m,0));
    assert.deepEqual(m.on[0],[0,1,lead?6:5,3,4]);
    assert.deepEqual(m.board.map(({x,y})=>[x,y]),before);
    assert.equal(m.board[2].m,U.bodyMass(r[m.on[0][2]]));
    assert.equal(m.changes[0].reason,'Vermoeidheid');
  }
});

test('een vroege blessure kan een wissel rechtvaardigen, ook kort na de eerste',()=>{
  const {m,r}=fixture();
  m.half=1;m.count=3;m.clock.elapsed=Math.round(m.clock.regular*.1);
  m.lastSub=[1,null];m.subs[0]=1;m.used[0]=[8];
  Object.assign(r[2],{fit:54,hurt21:2});
  Object.assign(r[5],{power:74,mass:74,aim:74,stamina:74});
  assert.ok(M.autoSub(m,0));
  assert.equal(m.on[0][2],5);
  assert.equal(m.changes[0].reason,'Blessure');
  assert.equal(M.remainingSubs(m,0),0);
  assert.equal(M.autoSub(m,0),false);
});

test('rust bekijkt de hele vijf en telt alleen invallers bij de hervatting',()=>{
  for(const spent of [0,1,2]){
    const {m,r}=fixture();
    m.phase='break';m.half=1;m.clock.elapsed=m.clock.regular/2;
    m.subs[0]=spent;m.used[0]=[8,7].slice(0,spent);
    Object.assign(r[0],{power:90,aim:90,mass:45});
    Object.assign(r[4],{power:60,aim:60,mass:95});
    Object.assign(r[5],{power:97,aim:97,mass:82,stamina:80});
    Object.assign(r[6],{power:85,aim:75,mass:99,stamina:80});
    assert.ok(M.autoSub(m,0));
    const {points,name}=m.pending21[0],ids=m.on[0];
    assert.equal(ids.filter(i=>i>=5).length,2-spent);
    assert.equal(new Set(ids).size,5);
    assert.equal(m.subs[0],spent);
    assert.ok(points[ids.indexOf(0)][0]>points[ids.indexOf(spent===0?6:4)][0]);
    const saved=structuredClone(m);
    assert.equal(M.autoSub(saved,0),false);
    M.resumeHalf(saved);
    assert.equal(saved.subs[0],2);
    assert.equal(new Set(saved.used[0]).size,2);
    assert.deepEqual(saved.active21[0],{name,points});
  }
});

test('een ongeldige rustwissel laat de opstelling en het handmatige plan intact',()=>{
  const {m,r}=fixture();m.phase='break';m.half=1;
  r[5].out21=true;
  const before=structuredClone(m);
  assert.equal(M.setBreakLineup(m,0,[0,1,2,3,5],F.forms.Breed),false);
  assert.equal(M.setBreakLineup(m,0,[0,1,6,7,8],F.forms.Breed),false);
  assert.deepEqual(m,before);
  F.plan21(m,0,F.forms.Breed,'Eigen keuze');
  const manual=structuredClone(m);
  assert.equal(M.autoSub(m,0),false);
  assert.deepEqual(m,manual);
});
