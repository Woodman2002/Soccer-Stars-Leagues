import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// Keep the position, the active player and his impulse fixed. Vary only the
// physical masses of the pieces involved in the deflection on the other side.
test('X-06. Dezelfde kaats blijft bij herhalen gelijk en reageert op de massa van de verdedigers',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 globalThis.localStorage={getItem(){}};
 const {core_practice:D,core_match:M,core_players:U,core_execution:E,core_physics:P,data_clubs:{clubs}}=await engine('ui/game.js','ui/month.js');
 function start(i){
  const m=M.createMatch(U.teamFrom(clubs[0],123),U.teamFrom(clubs[i],130),{seed:123,perHalf:6,first:0});
  assert.ok(D.resetPractice(m,D.preset('band')));
  m.practice=true;
  return m;
 }
 const source=start(102);
 function play(copy,other=copy){
  const m=structuredClone(copy);
  for(let i=5;i<10;i++)m.board[i].m=other.board[i].m;
  assert.ok(M.shoot(m,{slot:4,power:1,angle:Math.atan2(-150,128)}));
  const x=m.tracking.xg10,init=[m.board[4].vx,m.board[4].vy];
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.stats[0][6],1);
  assert.equal(m.lastShot.xg21,x);
  return {x,init,score:m.score,hits:m.actions20[0].detail23[5]};
 }
 const first=play(source);
 assert.deepEqual(first,play(source));
 const output=[];
 for(let i=34;i<272;i+=34){
  const opponent=start(i),r=play(opponent);
  assert.deepEqual(play(source,opponent),r);
  assert.deepEqual(r.init,first.init);
  output.push([i,r.x,r.score,r.hits.length/3]);
 }
 // Mirrored angular errors now travel with the attacking side. The
 // contact sequence, actual velocity and final outcome stay the same.
 assert.deepEqual(output[1],[68,175,[1,0],3]);
 assert.deepEqual(output[2],[102,0,[0,0],3]);
 function halton(k,b){
  let r=1,s=0;
  while(k){r/=b;s+=r*(k%b);k=Math.floor(k/b)}
  return s;
 }
 for(const [club,expected] of [[68,1546],[102,0]]){
  const m=start(club),player=M.active(m,4),sigma=E.spread(player,E.pressure(m));
  const plan={slot:4,power:1,angle:Math.atan2(-150,128)};
  let hits=0;
  for(let k=1;k<=8192;k++){
   const radius=Math.sqrt(-2*Math.log(halton(k,2))),a=2*Math.PI*halton(k,3);
   const board=P.cloneBoard(m.board);
   P.launch(board,E.vary(plan,player,sigma,radius*Math.cos(a),radius*Math.sin(a)),U.powerLimit(player));
   hits+=Number(P.settle(board).goal===0);
  }
  assert.equal(hits,expected);
 }
 console.log('PSV, andere tegenstanders',output);
});
