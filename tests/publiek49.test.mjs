import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_shared:U}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld('c0',23718);
function market(){
 const w=structuredClone(sample),t=w.teams.c0;
 t.cash=t.opening=20000;t.fans9=22000;
 w.owner21={active:t.id,portfolio:{c0:{pct:100}}};
 F.prices9(w,t,{ticket:11,pass:51,premium:30,shirt:47,scarf:15,partner:'vast',ask:0});
 w.day=18;F.saleDay9(w);
 const games=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id).sort((a,b)=>a.day-b.day);
 const f=games[0],v=w.teams[f.a];
 return {w,t,games,f,v};
}
function verify(q){
 const {single,holders,served,away,closed}=q.sales9||q;
 assert.ok([single,holders,served,away,closed,q.attendance,q.capacity].every(n=>Number.isSafeInteger(n)&&n>=0));
 assert.ok(away<=single&&served<=holders&&single+holders<=q.capacity);
 assert.equal(away+(served+single-away),q.attendance);
 const unsold=q.capacity-holders-single;
 assert.equal(unsold+(holders-served)+q.attendance,q.capacity);
}
test('20-09, 26-03 en 26-16 · sluiting, voorverkoop, bezoek, niet bezette stoelen en afgelaste duels',async()=>{
 const {w,t,f,v}=market(),s=t.commerce9;
 assert.ok(G.buildFacility(w,t,'stand','section'));
 const a=F.matchCrowd(w,f,t,v);
 verify(a);
 assert.ok(a.away>0&&a.closed>0&&a.holders>a.served);
 assert.equal(a.closed+a.capacity,G.seats(t));
 const cash=t.cash,gate=t.gateIncome;
 const net=F.gameSales9(w,f,t,v),x=f.sales9;
 verify(f);
 for(const k of ['single','holders','served','away','closed','price'])assert.equal(a[k],x[k],k);
 assert.equal(net,F.round9(x.price*x.single/1000));
 assert.equal(x.shirts*23+x.scarves*6,Math.round(1000*x.cost));
 assert.equal(x.shirts*s.shirt+x.scarves*s.scarf,Math.round(1000*x.revenue));
 assert.equal(t.cash,F.round9(cash+net+x.revenue+x.hospitality-x.cost-x.organisation));
 assert.equal(F.gameSales9(w,f,t,v),0);
 const old=structuredClone(f);delete old.sales9.away;delete old.sales9.closed;
 const html=U.crowdReport(f);
 assert.match(html,/Uitvak/);assert.match(html,/Niet verkocht/);assert.match(html,/Tijdelijk gesloten/);
 assert.doesNotMatch(U.crowdReport(old),/Uitvak|Tijdelijk gesloten/);
 assert.ok(!U.crowdReport({}));
 console.log('bouw',JSON.stringify({attendance:f.attendance,capacity:f.capacity,...x}));
 F.endSales9(w,t);
 assert.equal(s.refund,F.round9(s.money-x.released));
 assert.equal(t.gateIncome,F.round9(gate+net-s.refund));
});
test('26-15 · één toeslag bij derby én Europa én knock-out. Geen toeslag op een abonnement',()=>{
 const {w,t,f,v}=market(),s=t.commerce9;
 w.globe20.rivals[[f.h,f.a].sort().join('/')]={n:6};
 for(const premium of [0,15,30]){
  s.premium=premium;
  const a=F.matchCrowd(w,f,t,v),b=F.matchCrowd(w,{...f,id:'eu',type:'euro',ko:true},t,v);
  assert.equal(a.price,Math.round(s.ticket*(1+premium/100)));
  assert.equal(a.price,b.price);assert.equal(b.holders,0);assert.equal(a.holders,s.members);assert.equal(s.pass,51);
  verify(a);verify(b);
 }
 const before=F.matchCrowd(w,f,t,v);
 v.fans9=0;
 const none=F.matchCrowd(w,f,t,v);
 assert.ok(before.away>none.away);assert.equal(none.away,0);
 s.ticket=400;
 const high=F.matchCrowd(w,f,t,v);
 assert.equal(high.away,0);assert.equal(high.single,0);
 s.members=G.seats(t);s.ticket=1;
 const all=F.matchCrowd(w,f,t,v);
 assert.equal(all.single,0);assert.equal(all.away,0);assert.ok(all.served<all.holders);
});
test('26-16 · dezelfde tegenstander na zes zeges, zes nederlagen en een daling naar de volgende klasse',()=>{
 const results=[];
 for(const [goals,division] of [[[3,0],0],[[0,3],0],[[0,3],1]]){
  const {w,t,games}=market();
  for(const g of games.slice(0,6)){
   F.gameSales9(w,g,t,w.teams[g.a]);g.sc=goals;D.match20(w,g,[t,w.teams[g.a]]);
   verify(g);
  }
  t.division=division;
  const f=games[6],q=F.matchCrowd(w,f,t,w.teams[f.a]);
  verify(q);results.push([goals,division,t.support20,q.attendance,q.away]);
 }
 console.log('reeks',results);
 assert.ok(results[0][2]>results[1][2]);
 assert.ok(results[0][3]>results[1][3]&&results[1][3]>results[2][3]);
});
test('26-14 · de prijsproef boekt niets en waarschuwt precies wanneer diezelfde prijs steun kost',()=>{
 const {w,t,f,v}=market(),s=t.commerce9;
 const sold={cash:t.cash,money:s.money,members:s.members,pass:s.pass};
 const report=ticket=>F.commercial42(w,t,{...s,ticket,pass:10000})[0];
 const normal=report(5),high=report(98);
 assert.ok(normal.attendance>high.attendance);
 assert.equal(normal.discontent,0);assert.ok(high.discontent>0);
 assert.equal(high.members,sold.members);assert.equal(high.turnover,sold.money);
 assert.deepEqual({cash:t.cash,money:s.money,members:s.members,pass:s.pass},sold);
 const start=t.support20;
 assert.match(F.prices9(w,t,{...s,ticket:98,pass:10000,ask:0}),/thuisduel/);
 F.gameSales9(w,f,t,v);
 assert.equal(t.support20,start-high.discontent);
 assert.equal(s.pass,sold.pass);
 const other=F.prices9(w,v,{...s,ticket:1});
 assert.match(other,/Alleen de eigenaar/);
});
test('26-14 · een wachtclub zonder thuisdatum verkoopt vooraf geen abonnementen',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id);
 const q=F.preview9(w,t),estimate=F.commercial42(w,t,{ticket:5,pass:1,shirt:34,scarf:10})[0];
 assert.equal(q.n,0);assert.equal(q.members,0);assert.equal(estimate.members,0);assert.equal(estimate.turnover,0);
});
