import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const main=await engine('world/game-worker.js'), round=await engine('world/game-round.js');
const {teams}=main.world_career.createWorld('c0',123,['c0','c1','c2','c3']);
const game=(opt={})=>main.core_match.createMatch(teams.c0,teams.c1,{seed:123,perHalf:6,first:0,...opt});

// A valid shot on a clear board, immediately in front of either goal.
function position(half,{kick=false,own=false,atLimit=false,goldenGoal=true}={}) {
  const m=game({ko:true,goldenGoal});
  m.half=half;
  m.clock.elapsed=atLimit?main.core_clock.boundary(m)-1:Math.round(m.clock.regular*(half===3?1:half===4?7/6:.5));
  m.kick=kick;
  m.board[0].x=own?99:741;m.board[0].y=240;
  m.board[10].x=own?46:794;m.board[10].y=240;
  for(let i=1;i<10;i++){m.board[i].x=100+i*60;m.board[i].y=60}
  m.recordReplays=true;
  assert.ok(main.core_match.shoot(m,{slot:0,angle:own?Math.PI:0,power:1}));
  main.core_match.tick(m);
  return structuredClone(m);
}
function finish(m,engine) {
  for(let i=0;m.phase==='rolling'&&i<1200;i++)engine.core_match.tick(m);
  assert.notEqual(m.phase,'rolling');
  return m;
}
test('Golden Goal eindigt bij het eerste geldige doelpunt, ook na hervatting en in blessuretijd',()=>{
  for(const half of [3,4])for(const own of [false,true])for(const atLimit of [false,true]){
    const moving=position(half,{own,atLimit});
    const result=finish(structuredClone(moving),main);
    assert.deepEqual(result,finish(moving,round));
    assert.equal(result.phase,'done');
    assert.equal(result.resolution,'Golden Goal');
    assert.equal(result.winner,+own);
    assert.equal(result.periods.at(-1).half,half);
    assert.deepEqual(result.periods.at(-1).score,own?[0,1]:[1,0]);
    assert.equal(result.goals.length,1);
    assert.equal(main.core_replay.replayFrames(result.lastShot).frames.at(-1).step,result.shotSteps);
  }
});
test('Geen Golden Goal in reguliere tijd, bij aftrap of zonder gekozen optie',()=>{
  assert.equal(game({goldenGoal:true}).goldenGoal,undefined);
  for(const [half,opts] of [[2,{}],[3,{goldenGoal:false}],[4,{kick:true}]]){
    const m=finish(position(half,opts),main);
    assert.equal(m.phase,'aim');
    assert.deepEqual(m.score,opts.kick?[0,0]:[1,0]);
  }
});
test('Geen beslissing na verlenging leidt ook bij Golden Goal tot de gewone strafserie',()=>{
  const results=[false,true].map(goldenGoal=>main.core_ai.simulate(game({ko:true,durationSeconds:2,goldenGoal})));
  assert.equal(results[1].phase,'done');
  assert.deepEqual(results[0].series.attempts,results[1].series.attempts);
  assert.ok(results[1].series.attempts.length>0);
});
function controller(navigator={},storage=new Map()) {
  const scope={document:{hidden:false},navigator,performance:{now:()=>scope.time},time:0,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},modUiShared:{btn:id=>id}};
  scope.input=runInNewContext(readFileSync('src/ui/shot-input.js','utf8')+'\nmodUiShotInput',scope);
  return scope;
}
test('Instelbare sleepafstand behoudt annuleren, richting en maximaal vermogen',()=>{
  const storage=new Map(),{input}=controller({},storage);
  const c={getBoundingClientRect:()=>({left:0,top:0,width:400,height:800}),setPointerCapture(){}};
  let shot;
  input.bindShotInput(c,{project:e=>e,select:()=>({slot:0}),legal:()=>true,preview(){},deselect(){},submit:a=>shot=a});
  const p=x=>({pointerId:1,x,y:5,pointerType:'touch',button:0,preventDefault(){}});
  function pull(d,returnToOrigin=false){
    shot=null;c.onpointerdown(p(200));c.onpointermove(p(200-d));
    c.onpointerup(p(returnToOrigin?200:200-d));return shot;
  }
  for(const scale of [1,.75,1.25]){
    assert.equal(pull(21),null);
    assert.equal(pull(150,true),null);
    assert.equal(pull(22+131*scale).power,1);
    assert.equal(pull(300).power,1);
    assert.equal(pull(100).angle,0);
    assert.equal(pull(100).power,.035+.965*(78/(131*scale)));
    input.changePreference('sensitivity');
  }
  assert.equal(storage.get('ssl-sensitivity'),'normaal');
});
test('Trillingen zijn optioneel, begrensd en uitgeschakeld in een verborgen venster',()=>{
  const calls=[],storage=new Map(),device={vibrate:n=>calls.push(n)};
  const {input,document}=controller(device,storage);
  input.pulse('shot');assert.equal(calls.length,0);
  assert.ok(!controller().input.preferences().includes('haptics'));
  input.changePreference('haptics');input.pulse('impact');assert.equal(calls.length,1);
  document.hidden=true;input.pulse('goal');assert.equal(calls.length,1);
  const again=controller(device,storage);
  again.input.pulse('goal');again.time=200;again.input.pulse('impact');
  assert.deepEqual(JSON.parse(JSON.stringify(calls)),[12,[18,42,24],8]);
  again.input.changePreference('haptics');again.input.pulse('shot');
  assert.equal(calls.length,3);
  assert.doesNotThrow(()=>controller({vibrate(){throw Error()}},new Map([['ssl-haptics','on']])).input.pulse('goal'));
});
