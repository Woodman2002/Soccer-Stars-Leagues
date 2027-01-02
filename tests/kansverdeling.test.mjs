import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const main=await engine(),round=await engine('world/game-round.js'),ui=await engine('ui/game.js','ui/month.js');
const {core_chance:Q,core_execution:E,core_players:U,core_physics:P,core_match:M,
 core_match_stats:S,data_clubs:{clubs}}=main;
const player=Object.freeze({power:75,mass:70,aim:75,fit:95});
function position(){
 const board=Array.from({length:10},(_,i)=>
  P.body(i?120+60*i:535,i?90:240,P.R,U.bodyMass(player),+(i>=5),i%5));
 board.push(P.body(620,240,P.BALL,.68,-1,10));
 return board;
}

test('xG telt de verdeling op het beginbord, ook na afronding en begrenzing',()=>{
 const board=Object.freeze(position().map(Object.freeze)),original=structuredClone(board);
 const {launch}=P,{release,vary}=E;
 try{
  E.release=()=>assert.fail('de schatter mag de hand niet trekken');
  // Buiten bereik, gemengd, rakelings mis en vrije baan. Ook de twee
  // krachtgrenzen krijgen hun werkelijke kansmassa.
  for(const [power,angle,n] of [[.035,.05,40],[.284,.05,40],[.284,.33,120],[1,.05,120],[1,.22,40]]){
   const aimed=Object.freeze({slot:0,power,angle}),sigma=Object.freeze(E.spread(player));
   const samples=[],paths=new Set();
   E.vary=(a,p,spread,z,f)=>{
    assert.equal(a,aimed);assert.equal(p,player);assert.equal(spread,sigma);
    const shot=vary(a,p,spread,z,f);
    assert.ok(shot.power>=.035&&shot.power<=1);
    assert.equal(shot.angle,U.releaseAngle(p,shot.angle));
    samples.push({shot,z,f});return shot;
   };
   P.launch=(copy,sample,speed)=>{
    assert.notEqual(copy,board);assert.deepEqual(copy,board);
    assert.equal(speed,U.powerLimit(player));
    launch(copy,sample,speed);
    const key=[copy[0].vx,copy[0].vy].join(',');
    assert.ok(!paths.has(key));paths.add(key);
   };
   const value=Q.estimateChance(board,0,aimed,player,sigma);
   assert.equal(samples.length,n);assert.equal(value.samples,n);
   assert.equal(value.test23.at(-1),n);
   for(const axis of ['z','f']){
    const values=samples.map(v=>v[axis]).sort((a,b)=>a-b);
    assert.equal(new Set(values).size,n);
    assert.ok(values.every((v,i)=>v===-values[n-1-i]&&v!==0));
    if(n===120)assert.deepEqual(samples.slice(0,40).map(v=>v[axis]).sort((a,b)=>a-b),
     values.filter((_,i)=>i%3===1));
   }
   for(const z of [-1,1])for(const f of [-1,1])
    assert.equal(samples.filter(v=>v.z*z>0&&v.f*f>0).length,n/4);
   if(power===.035||power===1){
    assert.equal(samples.filter(v=>v.shot.power===power).length,n/2);
    assert.ok(paths.size<samples.length);
   }
   // Independent count with the live tick, including duplicate legal launches.
   let goals=0;
   for(const {shot} of samples){
    const trial=P.cloneBoard(board);launch(trial,shot,U.powerLimit(player));
    let end=-2;
    for(let i=0;i<1200&&end===-2;i++)end=P.step(trial);
    assert.notEqual(end,-2);goals+=+(end===0);
   }
   assert.equal(goals,value.goals);assert.equal(value.xg,Math.round(goals*1000/n));
   assert.deepEqual(board,original);
  }
 }finally{P.launch=launch;E.vary=vary;E.release=release}
});

test('Vijf stellingen rond de doellijn, dezelfde schatting in alle bundels en toets aan 1.024 afzonderlijke trekkingen',()=>{
 const board=position();
 for(const [count,power,angle,ticks] of [[1,.254,0,300],[2,.284,.05,300],[3,.314,.03,300],
  [4,.314,.09,60],[5,.320,.24,60]]){
  const m={clock:{regular:6000,aim:0,elapsed:0},limit21:ticks,half:1,count};
  const aim={slot:0,power,angle},sigma=E.spread(player,E.pressure(m));
  const q=Q.estimateChance(board,0,aim,player,sigma);
  assert.ok(q.xg>50&&q.xg<950);
  for(const {core_chance,core_execution} of [round,ui])
   assert.deepEqual(core_chance.estimateChance(board,0,aim,player,
    core_execution.spread(player,core_execution.pressure(m))),q);
  // These releases are drawn only AFTER the frozen prediction is complete.
  let goals=0;
  for(let seed=24801001;seed<24801001+1024;seed++){
   const release=E.release({...m,seed},aim,player),trial=P.cloneBoard(board);
   P.launch(trial,release,U.powerLimit(player));goals+=+(P.settle(trial).goal===0);
  }
  console.log({power,angle,ticks,xg:q.xg/1000,goals,draws:1024});
  // Allow for the finite grid and sampling error of the comparison set.
  assert.ok(Math.abs(q.xg/1000-goals/1024)<.08);
 }
});

test('Een bedoeling, verschillende uitvoeringen en uitslagen, dezelfde xG in de wedstrijd en het bewaarde verslag',()=>{
 const teams=clubs.slice(0,2).map(t=>U.teamFrom(t,123));
 const m=M.createMatch(...teams,{seed:123,first:0});
 m.recordReplays=true;m.kick=false;m.board=position();
 Object.assign(M.active(m,0),player);
 const aim={slot:0,power:.314,angle:.09};
 const normal=Q.estimateChance(m.board,0,aim,player).xg;
 m.clock.aim=main.core_clock.turnLimit(m)-60;m.clock.elapsed=m.clock.aim;
 const rushed=Q.estimateChance(m.board,0,aim,player,E.spread(player,E.pressure(m))).xg;
 assert.ok(rushed>0&&rushed<1000);assert.notEqual(rushed,normal);
 const scores=new Set();
 for(const [seed,power] of [[123,.20],[456,.60]]){
  const game=structuredClone(m);game.seed=seed;
  assert.ok(M.shoot(game,{slot:0,angle:0,power,intent:aim}));
  assert.equal(game.tracking.xg10,rushed);
  const resumed=structuredClone(game);
  while(resumed.phase==='rolling')M.tick(resumed);
  scores.add(resumed.score[0]);
  assert.equal(resumed.expected[0][1],rushed);
  const report=S.unpackReport23(S.packReport23(S.report21(resumed)));
  assert.equal(report.actions[0][7],rushed);
  assert.equal(report.extra23[0][8][5],40);
 }
 assert.deepEqual([...scores],[0,1]);
 // Manual input retains the very angle and power entered, with the same
 // pre-launch reference distribution and no AI motor sample.
 const copy=P.cloneBoard(m.board);
 P.launch(copy,{...aim,angle:U.releaseAngle(player,aim.angle)},U.powerLimit(player));
 assert.ok(M.shoot(m,aim));assert.equal(m.tracking.xg10,rushed);
 assert.deepEqual(m.board,copy);
});
