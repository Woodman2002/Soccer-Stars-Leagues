import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_licensing:L,world_finance:F,world_deals:D}=await engine('ui/game.js','ui/continental.js');
test('Een volledig trainersjaar toont de echte 52 termijnen, ook bij een rest in hele euro’s',()=>{
 for(const pay of [1,26,52,100,124.075,1000000,...Array.from({length:52},(_,i)=>200+i/1000)]){
  const amounts=new Map();
  let paid=0;
  for(let week=1;week<=52;week++){
   const total=D.accrual10(pay,week/52),value=F.round9(total-paid);
   amounts.set(value,(amounts.get(value)||0)+1);
   paid=total;
  }
  assert.equal(paid,pay);
  const known=[...amounts].sort(([a],[b])=>a-b).map(([v,n])=>n+' × '+F.cash(v)).join(' en ');
  assert.equal(L.weeklySchedule49(pay),known);
  assert.ok(L.scale11(pay,true).includes(known));
  assert.ok(L.scale11(pay,true).includes(F.cash(pay)));
 }
 assert.ok(L.weeklySchedule49(100).includes('48 × '+F.cash(1.923)+' en 4 × '+F.cash(1.924)));
});
test('Een spelerscontract blijft op het werkelijk gekozen weekloon, ook in een oudere carrière',()=>{
 for(const pay of [.031,1.923,5.133,230.055]){
  const html=L.scale11(pay*52);
  assert.ok(html.includes('Per week</span><b>'+F.cash(pay)+'</b>'));
  assert.ok(html.includes('Per seizoen</span><b>'+F.cash(pay*52)+'</b>'));
 }
});
