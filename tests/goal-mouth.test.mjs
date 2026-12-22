import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {core_physics:P,core_replay:R}=await engine();
const {H,W,GOAL,POST}=P;

// Approximate the recorded full-power K57/P64 attempt. Fix the velocity
// so the geometry test is independent of future changes in player ratings.
function clearance(side=0,flank=1){
  const x=d=>side?W-d:d,y=v=>flank>0?v:H-v;
  const disc=P.body(x(85.3),y(253.08),P.R,2,side,0);
  disc.vx=(side?1:-1)*506.3024963534;
  disc.vy=-flank*431.2588864052;
  return [disc,P.body(x(15.7),y(275.7),P.BALL,.68,-1,10)];
}

test('de oude kaats tegen de tweede paal blijft exact afspeelbaar',()=>{
  const film=R.replayFrames({board:clearance(),rules:9,check23:[187,-1,172244761],digest23:2986750237});
  assert.equal(film.frames.at(-1).board[1].x,15.7);
});

test('via paal, achterwand en zijnet de bal ruimen aan beide kanten van beide doelen',()=>{
  for(const side of [0,1])for(const flank of [-1,1]){
    const board=clearance(side,flank),preview=P.cloneBoard(board),hits=[];
    let result,steps=0;
    do {
      result=P.step(board,kind=>hits.push(kind));
      steps++;
      for(const b of board)for(const f of [-1,1]){
        const distance=Math.hypot(b.x-(side?W+POST:-POST),b.y-H/2-f*GOAL);
        assert.ok(distance>=b.r+POST-1e-8);
      }
    }while(result===-2&&steps<1200);
    assert.equal(result,-1);
    assert.deepEqual(hits,['post','rail','rail','disc']);
    assert.ok((side?W-board[1].x:board[1].x)>250);
    const predicted=P.settle(preview);
    assert.deepEqual([predicted.goal,predicted.steps,preview],[result,steps,board]);
  }
});

test('bij het passeren van de aansluiting binnen één stap bepaalt het raakpunt de kaats',()=>{
  for(const [x,vx,kind] of [[-2,-600,'rail'],[-6,600,'post']]){
    const b={...P.body(x,H/2-GOAL+POST+P.R+1,P.R,2,0,0),vx,vy:-200};
    const hits=[];
    P.step([b],k=>hits.push(k));
    assert.deepEqual(hits,[kind]);
    assert.ok(b.vy>0);
  }
});

test('de paal blijft raakbaar en een vrije bal moet helemaal over de doellijn',()=>{
  for(const side of [0,1])for(const flank of [-1,1]){
    const dir=side?-1:1,edge=side?W:0;
    const ball=offset=>({...P.body(edge+12*dir,H/2+flank*offset,P.BALL,.68,-1,10),vx:-600*dir});
    const clear=ball(GOAL-POST-P.BALL-.1),blocked=ball(GOAL);
    const hits=[];
    for(let i=0;i<4;i++)assert.equal(P.step([clear],kind=>hits.push(kind)),-2);
    assert.ok((clear.x-edge)*dir>-P.BALL);
    assert.equal(P.step([clear],kind=>hits.push(kind)),1-side);
    assert.equal(clear.x,edge-dir*P.BALL);
    assert.deepEqual(hits,[]);
    assert.equal(P.step([blocked],kind=>hits.push(kind)),-2);
    assert.deepEqual(hits,['post']);
    assert.ok(blocked.vx*dir>0);
  }
});
