import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_accounts:A,world_finance:F,world_career:C,ui_licensing:V}=await engine('ui/game.js','ui/career.js');

test('S-014 · opheffing in dezelfde jaargang en sportieve maatregel naast een hersteld transferverbod',()=>{
 const w=C.createWorld('c4',23901),t=w.teams.c4;
 const row=(action,day,title)=>({id:t.id,year:w.year,day,name:t.name,country:t.country,action,title,reason:'Uitspraak'});
 const ban=row('ban',0,'Transferverbod');
 const agreement=row('agreement',2,'Betalingsregeling');
 const release=row('clear',2,'Toezicht beëindigd');
 const current=row('ban',2,'Transferverbod');
 const prior={...row('points',172,'Puntenaftrek'),year:0,points:3,effective:1};
 w.decisions11=[prior,ban,agreement,release,current];
 w.day=2;w.aug16=true;
 t.licence={year:1,action:'points',points:3,ban:true,years:1};
 t.watch11={level:6,ban:true,action:'ban'};
 t.deadline22={year:1,day:7};
 const cards=[...V.ordered11(w.decisions11.filter(V.spending49))];
 assert.deepEqual(cards,[current,release,agreement,ban]);
 assert.match(V.record11(w,current),/Nog van kracht.*Herbeoordeling.*dag 7/);
 const earlier=V.record11(w,ban);
 assert.match(earlier,/Toezicht beëindigd op S1.*7 aug.*dag 2/);
 assert.doesNotMatch(earlier,/Nog van kracht/);
 assert.match(V.record11(w,prior),/Van kracht in seizoen 1.*3 competitiepunten/);
 const later={...w,year:2,aug16:false,history:[{year:1,aug16:true}]};
 assert.match(V.record11(later,ban),/5 aug.*dag 0.*7 aug.*dag 2/);
 t.watch11=null;
 assert.doesNotMatch(V.record11(w,current),/Nog van kracht/);
});

test('27-10 · eerder opgelegde licentieboete telt eenmaal als last zonder nieuwe boeking uit de historie',()=>{
 const t={ledger:{income:0,merit:0,transition:0,prizes:0,gate:0,payroll:0,operating:0,maintenance:0,interest:0,fine:.145},
  flows:{},cash:1.855,opening:2};
 F.closeBooks(t,1);
 const resumed=JSON.parse(JSON.stringify(t)),b=resumed.ledger;
 assert.equal(b.other,0);
 assert.equal(b.net,-.145);
 for(let i=0;i<2;i++){
  const rows=A.cashRows49(b).filter(([name])=>name==='Licentieboete');
  assert.equal(rows.length,1);assert.equal(rows[0][1],-.145);
  assert.equal(resumed.cash,1.855);
 }
});
