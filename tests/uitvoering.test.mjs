import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const main=await engine(),round=await engine('world/game-round.js'),live=await engine('ui/game.js','ui/month.js');
const {core_ai:A,core_match:M,core_players:U,core_execution:E,core_clock:K,core_penalties:PK,data_clubs:{clubs}}=main;
function start(seed=2381,options={}){
  return M.createMatch(U.teamFrom(clubs[1],5),U.teamFrom(clubs[6],7),{seed,first:0,perHalf:6,...options});
}
test('één loslaatmoment voor wedstrijd, ronde en scherm, identiek na hervatten',()=>{
  const m=start();
  M.advanceAim(m,K.preparation(m));
  M.autoSub(m,m.turn);
  const a=A.computerShot(m),p=A.chooseShot(m);
  assert.deepEqual(a.intent,{slot:p.slot,angle:p.angle,power:p.power});
  assert.notDeepEqual([p.angle,p.power],[a.angle,a.power]);
  for(const bundle of [round,live,main]){
    assert.deepEqual(bundle.core_ai.computerShot(structuredClone(m)),a);
  }
  // Identical plan, different release. No change of the board or the
  // chosen action by repeated planning, and no goal or club correction.
  const v=structuredClone(m);
  v.seed+=1;
  assert.deepEqual(A.chooseShot(v),p);
  assert.notDeepEqual(A.computerShot(v),a);
  const copy=structuredClone(m);
  copy.score=[0,5];copy.teams.reverse();copy.turn=1-m.turn;
  assert.deepEqual(E.release(copy,p,M.active(m,p.slot)),a);
  assert.deepEqual(A.computerShot(m),a);
});
test('richter, fitter en meer tijd geven kleinere spreiding zonder fysieke uitzondering',()=>{
  const m=start(),p=M.active(m,0),rush=E.pressure(m);
  assert.equal(rush,0);
  m.clock.aim=K.turnLimit(m)-1;
  assert.ok(E.pressure(m)>.99);
  m.clock.aim=0;m.clock.elapsed=K.boundary(m)-1;
  assert.ok(E.pressure(m)>.99);
  const rested={...p,fit:100,aim:95};
  for(const key of ['angle','power']){
    assert.ok(E.spread(rested)[key]<E.spread({...rested,aim:45})[key]);
    assert.ok(E.spread(rested)[key]<E.spread({...rested,fit:20})[key]);
    assert.ok(E.spread(rested)[key]<E.spread(rested,E.pressure(m))[key]);
  }
  const plan={slot:0,angle:0,power:.5},sigma=E.spread(rested,E.pressure(m));
  let x=0,y=0,xx=0,yy=0,xy=0;
  const n=6000;
  for(let seed=1;seed<=n;seed++){
    m.seed=seed;
    const a=E.release(m,plan,rested);
    assert.equal(U.releaseAngle(rested,a.angle),a.angle);
    assert.ok(a.power>=.035&&a.power<=1);
    const i=a.angle/sigma.angle,j=(a.power-.5)/sigma.power;
    x+=i;y+=j;xx+=i*i;yy+=j*j;xy+=i*j;
  }
  for(const sum of [x,y,xy])assert.ok(Math.abs(sum/n)<.05);
  for(const sum of [xx,yy])assert.ok(Math.abs(sum/n-1)<.09);
});
test('strafschop kent geen duikrichting, herstart geeft geen nieuwe trekking',()=>{
  const m=start(992,{penalties:true});
  for(const side of [0,1])assert.ok(PK.confirmOrder(m,side));
  const attempts=[-1,0,1].map(dir=>{
    const v=structuredClone(m);
    assert.ok(PK.keeperChoice(v,dir));
    assert.ok(PK.revealTaker(v));
    return PK.aiPenalty(v);
  });
  assert.deepEqual(attempts[0],attempts[1]);
  assert.deepEqual(attempts[1],attempts[2]);
  assert.ok(attempts[0].intent);
});
