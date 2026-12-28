import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {core_ai:A,core_match:M,core_players:U,core_clock:K,core_penalties:PK,data_clubs:{clubs}}=await engine();
const {ui_shot_input:input,core_match:live,core_penalties:series}=await engine('ui/game.js','ui/month.js');
const make=(id,seed)=>U.teamFrom(clubs.find(c=>c.id===id),seed);
const close=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<tol,`${x} ≠ ${y}`);

// Reconstruct the vector through the actual pointer handler. Project
// continuous coordinates, independently of any one phone's pixel density.
function drag(m,{slot,angle,power},correction=0){
  const field={getBoundingClientRect:()=>({width:840,height:480,left:0,top:0}),setPointerCapture(){}};
  const b=m.board[slot],limit=m.series?98:153;
  let shown,released;
  input.bindShotInput(field,{
    project:e=>e,select:p=>({slot:m.series?m.series.striker:input.pickDisc(m.board,p)}),
    center:i=>m.board[i],legal:()=>true,pullLimit:limit,
    preview:a=>{if(a)shown=a},submit:a=>released=a
  });
  const point=(kind,pointerId,{x,y})=>field['onpointer'+kind]({
    pointerId,pointerType:'touch',button:0,x,y,preventDefault(){}
  });
  const heading=angle-correction/1000;
  const length=power===1?limit+1:22+(power-.035)*(limit-22)/.965;
  const end=p=>({x:p.x-length*Math.cos(heading),y:p.y-length*Math.sin(heading)});
  point('down',1,b);
  // A stationary first finger and a pull in open space work at either rail.
  const p=end(b);
  if(!m.series&&(p.x<0||p.y<0||p.x>840||p.y>480)){
    assert.equal(correction,0);
    const origin={x:420,y:240};
    point('down',2,origin);point('move',2,end(origin));point('up',1,b);
  }else{
    point('move',1,p);
    if(correction){
      point('down',2,b);
      point('move',2,{x:b.x-correction*Math.sin(heading),y:b.y+correction*Math.cos(heading)});
      point('up',2,b);
      point('move',1,{x:p.x,y:p.y+1});
    }
    point('up',1,p);
  }
  assert.ok(released);
  assert.equal(released,shown);
  assert.equal(released.slot,slot);
  close(released.power,power);
  const player=M.active(m,slot);
  close(Math.cos(U.releaseAngle(player,released.angle)-U.releaseAngle(player,angle)),1);
  return released;
}

function compareBoards(a,b,afterGoal=false){
  assert.deepEqual(a.score,b.score);
  assert.equal(a.phase,b.phase);
  // After a goal the AI may select a new formation for the next kickoff.
  // The replay checksums cover every tick through the scoring instant.
  if(!afterGoal)for(const [i,d] of a.board.entries())for(const k of ['x','y','vx','vy'])close(d[k],b.board[i][k],1e-6);
  for(const side of [0,1])for(const [i,p] of a.teams[side].roster.entries())close(p.fit,b.teams[side].roster[i].fit);
}
function playPair(m,action){
  const human=structuredClone(m);
  human.coaches17[m.turn]=false;
  m.recordReplays=human.recordReplays=true;
  const input=action.skip21?action:drag(human,action);
  assert.ok(live.shoot(human,input));
  assert.ok(M.shoot(m,action));
  compareBoards(human,m);
  while(m.phase==='rolling'){
    M.tick(m);live.tick(human);
    assert.equal(human.phase,m.phase);
  }
  if(!action.skip21){
    assert.equal(m.lastShot.digest23,human.lastShot.digest23);
    assert.deepEqual(m.lastShot.check23,human.lastShot.check23);
  }
  compareBoards(human,m,!action.skip21&&m.lastShot.valid);
}
for(const decide of [A.direct13,A.computerShot])test('computerzetten zijn ook via de aanraakbediening uitvoerbaar, aan beide kanten · '+decide.name,t=>{
  let shots=0;
  for(const [i,h] of ['c68','c33','c23','c102'].entries()){
    const seed=23950+i;
    const m=M.createMatch(make(h,seed),make(i%2?'c68':'c33',seed+7),{seed,first:i%2,perHalf:20});
    m.coaches17=[true,true];
    while(m.phase!=='done'){
      if(m.phase==='break'){
        for(const s of [0,1])M.autoSub(m,s);
        M.resumeHalf(m);continue;
      }
      const side=m.turn;
      M.advanceAim(m,K.preparation(m));
      if(m.phase!=='aim'||side!==m.turn)continue;
      M.autoSub(m,side);
      const a=decide(m);
      if(!a.skip21)shots++;
      playPair(m,a);
    }
  }
  assert.ok(shots>80);
  t.diagnostic(shots+' schoten van de worker met de spelbediening herhaald');
});

test('handmatige richtingen, kracht en fijnregeling hebben hetzelfde effect bij de computer',()=>{
  for(const first of [0,1])for(const power of [.035,.12,.537,1]){
    const m=M.createMatch(make('c68',123),make('c33',321),{seed:123,first});
    const slot=first*5+4;
    m.coaches17=[true,true];
    const human=structuredClone(m);
    human.coaches17[first]=false;
    // Use the entire power range, including the precise engagement boundary.
    const action=drag(m,{slot,angle:(first?Math.PI:0)+.017,power},17);
    const cpu={slot,angle:U.releaseAngle(M.active(m,slot),action.angle),power:action.power,type:'controle'};
    assert.ok(live.shoot(human,action)&&M.shoot(m,cpu));
    compareBoards(human,m);
    while(m.phase==='rolling'){M.tick(m);live.tick(human)}
    compareBoards(human,m);
  }
});

test('strafschoppen gebruiken dezelfde richtingen, inzet en instellingen voor de keeper',()=>{
  for(let seed=101;seed<=116;seed++){
    const m=M.createMatch(make('c68',seed),make('c33',seed+7),{seed,first:seed%2,penalties:true});
    for(const s of [0,1])assert.ok(PK.confirmOrder(m,s));
    const human=structuredClone(m);
    const dive=PK.aiKeeper(m),wait=PK.keeperWait21(m);
    assert.ok(PK.keeperChoice(m,dive,wait)&&PK.revealTaker(m));
    assert.ok(series.keeperChoice(human,Math.round(100*dive)/100,Math.round(100*wait)/100)&&series.revealTaker(human));
    const action=PK.aiPenalty(m);
    const shot=drag(human,{...action,slot:m.series.striker});
    assert.ok(PK.penaltyShot(m,action)&&series.penaltyShot(human,shot));
    compareBoards(human,m);
    while(m.series.stage==='rolling'){PK.penaltyTick(m);series.penaltyTick(human)}
    compareBoards(human,m);
    assert.deepEqual(m.series.attempts,human.series.attempts);
  }
});

test('dezelfde ploeg en dezelfde kracht laten ruimte voor een goede en een verkeerde hoek',()=>{
  for(const first of [0,1]){
    const m=M.createMatch(make('c68',123),make('c68',321),{seed:123,first});
    const slot=first*5;
    m.coaches17=[!!first,!first];m.kick=false;
    m.board.forEach((v,i)=>Object.assign(v,{x:(i+1)*72,y:60}));
    Object.assign(m.board[slot],{x:first?636:204,y:240});
    Object.assign(m.board[10],{x:first?492:348,y:240});
    const scores=[];
    for(const delta of [0,.056,-.056]){
      const copy=structuredClone(m);
      const shot=drag(copy,{slot,angle:(first?Math.PI:0)+delta,power:1});
      assert.ok(live.shoot(copy,shot));
      while(copy.phase==='rolling')live.tick(copy);
      scores.push(copy.score[first]);
    }
    assert.deepEqual(scores,[1,0,0]);
  }
});
