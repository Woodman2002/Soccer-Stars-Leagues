import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_abroad:B,world_listings:A,world_emergency:E,
 world_market:M}=await engine();

test('Verkoop zonder reserve – de bestuurder kan kiezen en draagt het sportieve risico',()=>{
 const source=C.createWorld('c32',23901);
 for(const accept of [false,true]){
  const w=structuredClone(source),t=w.teams.c32,p=t.roster[0],cash=t.cash;
  t.roster=t.roster.slice(0,5);
  assert.deepEqual(D.releaseRisk42(w,t,p),{later:false,available:4,short:1});
  assert.ok(A.putOnMarket(w,p.id,500));
  const s=B.employer42(w,'extESP'),d=B.contract42(w,s,t,p);
  assert.ok(d.willing);
  const x=B.submit42(w,s,t,p,{years:d.years,role:d.role,weekly:d.weekly,sign:d.fee,fee:500});
  assert.equal(x.reason,'');
  assert.ok(B.decide42(w,p.id,s.id,accept));
  w.day=x.due;B.settle42(w);B.settle42(w);
  assert.equal(Math.round(t.cash*1000),Math.round(cash*1000)+(accept?500000:0));
  assert.equal(t.roster.length,accept?4:5);
  assert.equal(s.roster.includes(p),accept);
  const verdict=E.shortage14(w,{h:t.id,a:'c0',type:'league',day:27});
  if(accept)assert.deepEqual(verdict.score,[0,3]);
  else assert.equal(verdict,null);
 }
});
test('Een dunne selectie geeft een bestuurskeuze, een getekende clausule blijft bindend',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c32,p=t.roster[0];
 t.roster.splice(5);
 const before=t.cash;
 Object.assign(t.board20,{risk:.01,patience:.9,ambition:1,finance:.4});
 assert.equal(D.canRelease11(w,t,p),true);
 assert.equal(D.combinedSale42(w,t,p),false);
 p.exit20=700;
 const bundle=fee=>new Map([[p.id,{best:{p,seller:t,fee}}]]);
 assert.equal(D.combinedSale42(w,t,p,bundle(699)),false);
 assert.equal(D.combinedSale42(w,t,p,bundle(700)),true);
 delete p.exit20;
 t.cash=-300;t.board20.risk=.95;t.board20.finance=.95;p.available20=w.year;
 assert.ok(D.combinedSale42(w,t,p,bundle(600)));
 w.day=65;
 assert.ok(M.deferred14(w,t.id));
 // Two contracts also end before this club's next registration.
 assert.equal(t.roster.slice(1).filter(x=>x.contract===1).length,2);
 assert.deepEqual(D.releaseRisk42(w,t,p),{later:true,available:2,short:3});
 for(const x of t.roster.slice(1))x.contract=2;
 assert.deepEqual(D.releaseRisk42(w,t,p),{later:true,available:4,short:1});
 assert.ok(D.combinedSale42(w,t,p,bundle(600)));
 t.cash=before;p.loan={owner:'c1'};
 assert.ok(!D.canRelease11(w,t,p));assert.ok(!D.combinedSale42(w,t,p));
});
