import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {core_physics:P,core_replay:R,core_match:M,world_career:C}=await engine();
const ball=(x,y,vx,vy=0)=>({...P.body(x,y,P.BALL,.68,-1,10),vx,vy});
function run(board,rules=P.RULES){
  const copy=P.cloneBoard(board);
  let rails=0;
  for(let steps=1;steps<=1200;steps++){
    const goal=P.step(copy,event=>{if(event==='rail')rails++},rules);
    if(goal!==-2)return {steps,goal,rails,copy};
  }
  assert.fail('Langer dan de maximale herhaling');
}

test('uitrollen na een tik en na de band, dezelfde schijven en botsingsimpuls',t=>{
  for(const speed of [60,150,290,415,500,-600]){
    const b=ball(P.BALL,100,speed),old=run([b],8),now=run([b]);
    const d=now.copy[0].x-b.x,previous=old.copy[0].x-b.x;
    assert.equal(now.rails,+(speed<0));
    assert.equal(now.rails,old.rails);
    assert.ok(d>previous);
    // Closed form and discrete 120 Hz steps should agree to within one tick.
    const expected=P.rollDistance(speed<0?-speed*.49:speed,true);
    assert.ok(Math.abs(d-expected)<Math.abs(speed)*P.DT);
    t.diagnostic('v='+speed+' · '+previous.toFixed(1)+' → '+d.toFixed(1));
  }
  for(const speed of [100,550,900]){
    const d={...P.body(260,165,P.R,2,0,0),vx:speed,vy:-.3*speed};
    assert.deepEqual(run([d]),run([d],8));
    const hit=rules=>{
      const b=ball(P.BALL,140,-speed);
      let impulse;
      P.step([b],(kind,a,o,v,j)=>{impulse=j},rules);
      return impulse;
    };
    assert.equal(hit(P.RULES),hit(8));
  }
});

test('vooruitberekening volgt de livebaan ook bij kettingkaatsen en heel kleine snelheden',()=>{
  const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
  const boards=[.00001,.6,1,1.9,75,480,1000,1500].map(v=>[ball(30,46,-.9*v,-v)]);
  for(const seed of [1,54,784,1546]){
    const {board}=M.createMatch(teams.c0,teams.c1,{seed,first:0});
    for(let i=0;i<80;i++){
      const trial=P.cloneBoard(board),slot=i%10,d=trial[slot],b=trial[10];
      const angle=Math.atan2(b.y-d.y,b.x-d.x)+((i*13)%31-15)*.01;
      P.launch(trial,{slot,angle,power:1},150+(i*79)%920);
      boards.push(trial);
    }
  }
  for(const board of boards){
    const live=run(board),preview=P.cloneBoard(board),{steps,goal}=P.settle(preview);
    assert.deepEqual([steps,goal,preview],[live.steps,live.goal,live.copy]);
  }
});

test('een hoekkaats uit 32.25 en een opgeslagen rollende bal behouden hun hele baan',()=>{
  const board=[ball(130,42,-945,-220)];
  const film=R.replayFrames({board,rules:8,check23:[299,-1,1040034498],digest23:1840845903});
  const resumed=structuredClone(film.frames[8]);
  const end=run(resumed.board,8);
  assert.equal(end.steps+resumed.step,299);
  assert.deepEqual(end.copy,film.frames.at(-1).board);
});
