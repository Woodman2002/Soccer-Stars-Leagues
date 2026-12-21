import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const ui=await engine('ui/game.js','core/trial.js');
const {core_physics:P,core_replay:replay}=await engine();
const round=await engine('world/game-round.js');
const ball=(x,y,vx,vy)=>({...P.body(x,y,P.BALL,.68,-1,10),vx,vy});
const mirror=(x,y,sx,sy)=>[sx>0?x:P.W-x,sy>0?y:P.H-y];

test('een schuine bal kan in alle vier de hoeken beide lijnen volgen',()=>{
  for(const sx of [-1,1])for(const sy of [-1,1])for(const across of [true,false]){
    const [x,y]=mirror(across?16:29,across?29:16,sx,sy);
    const b=ball(x,y,-sx*(across?350:700),-sy*(across?700:350));
    for(let i=0;i<24;i++){
      const before=Math.hypot(b.vx,b.vy);
      assert.equal(P.step([b]),-2);
      assert.ok(Math.hypot(b.vx,b.vy)<before);
      assert.ok(P.fitsCorner(b.x,b.y,b.r));
    }
    const [u,v]=mirror(b.x,b.y,sx,sy);
    assert.ok(across?u>110&&v<25:v>110&&u<25);
  }
});

test('langs de band, frontaal en met hoge snelheid, ook voor de schijven',()=>{
  for(const r of [P.BALL,P.R]){
    const make=(x,y,vx,vy)=>({...P.body(x,y,r,1,r===P.R?0:-1,0),vx,vy});
    const b=make(100,r,-750,0);
    for(let i=0;i<24;i++){
      P.step([b]);
      assert.ok(P.fitsCorner(b.x,b.y,r)&&b.x>=r-1e-8&&b.y>=r-1e-8);
    }
    assert.ok(b.y>70&&b.x<r+5);
    const straight=make(40,40,-1800,-1800);
    P.step([straight]);P.step([straight]);
    assert.ok(straight.vx>0&&Math.abs(straight.vx-straight.vy)<1e-8);
    const fast=make(37,r+2,1500,-1200);
    P.step([fast]);
    assert.ok(fast.vx>1500&&fast.vy>0); // End of tick is past the bend.
  }
  const resting=ball(20,20,0,0);
  assert.equal(P.step([resting]),-1);
  assert.deepEqual(resting,ball(20,20,0,0));
});

test('de haakse hoek van 32.24 blijft in oude herhalingen behouden',()=>{
  const board=[ball(29,16,-350,-350)];
  const film=replay.replayFrames({board,rules:7,check23:[239,-1,3324080522],digest23:1731760017});
  assert.equal(film.frames.at(-1).step,239);
  const old=ball(10,10,120,240);
  P.step([old]);
  assert.deepEqual([old.x,old.y],[11,12]);
});

test('vooruitberekening, beide workers en live spel komen overeen bij hoekcontact',()=>{
  for(const [x,y,vx,vy] of [[85,85,-530,-530],[60,10,-820,0],[10,115,0,-740],[130,42,-945,-220]]){
    const board=[ball(x,y,vx,vy)],live=P.cloneBoard(board);
    let goal,steps=0;
    do {goal=ui.core_physics.step(live);steps++} while(goal===-2&&steps<1200);
    assert.notEqual(goal,-2);
    for(const physics of [P,round.core_physics,ui.core_physics]){
      const copy=P.cloneBoard(board);
      const result=physics.settle(copy);
      assert.deepEqual([result.goal,result.steps,copy],[goal,steps,live]);
    }
  }
});

test('oefenveld houdt rekening met de straal van bal en schijf',()=>{
  const {validScene,preset}=ui.core_practice;
  assert.ok(validScene(preset('hoek')));
  const scene=preset('direct');
  scene.positions[10]=[10,10];
  assert.ok(!validScene(scene)&&validScene(scene,false));
  scene.positions[10]=[20,20];
  assert.ok(validScene(scene));
  scene.positions[0]=[P.W-27,27];
  assert.ok(!validScene(scene));
  scene.positions[0]=[P.W-32,32];
  assert.ok(validScene(scene));
});

test('dezelfde hoekduels met een bal en een schijf in beide versies', t=>{
  const cases=[[29,16,101,114],[29,16,40,88],[25,29,72,63],
               [20,20,85,85],[22,22,96,39],[12,35,47,114]];
  let contacts=0,old=0,rounded=0,current=0;
  for(const [x,y,px,py] of cases){
    for(const speed of [250,400,550,700,850])for(let degree=-25;degree<=25;degree++){
      const board=[P.body(px,py,P.R,2,0,0),ball(x,y,0,0)];
      const angle=Math.atan2(y-py,x-px)+degree*Math.PI/180;
      P.launch(board,{slot:0,angle,power:1},speed);
      const stays=rules=>{
        const copy=P.cloneBoard(board);
        let hit=false;
        const event=k=>{if(k==='disc')hit=true};
        for(let i=0;i<1200;i++){
          if(P.step(copy,event,rules)===-2)continue;
          if(!hit)return null;
          const b=copy[1];
          if(rules===P.RULES){
            const preview=P.cloneBoard(board);
            P.settle(preview);
            assert.deepEqual(preview,copy);
          }
          return b.x<80&&b.y<80;
        }
        assert.fail('De zet kwam niet tot stilstand');
      };
      const a=stays(7),b=stays(8),c=stays(P.RULES);
      assert.equal(b===null,c===null);
      assert.equal(a===null,b===null);
      if(a!==null){contacts++;old+=Number(a);rounded+=Number(b);current+=Number(c)}
    }
  }
  t.diagnostic('Binnen 80 × 80 na '+contacts+' treffers, haaks '+old+', afgerond '+rounded+', nieuwe rolweerstand '+current);
  assert.ok(rounded<old&&current<old&&current>0);
});
