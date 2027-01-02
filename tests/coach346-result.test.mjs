import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_coach_record:{resultAction346:action}}=await engine('ui/game.js','ui/career.js');
const game={day:47,h:'c19',a:'c23',code:'Nederland/2',type:'league',sc:[4,3],id:442};
const row=[47,'c23','league/Nederland/2',3,4,null,null,null,null,'c19',0,0,0,1];
test('Trainersuitslag verwijst alleen naar een uniek, bevestigd duel uit het gekozen seizoen',()=>{
 const w={year:2,fixtures:[game],history:[{year:1,reports:[game]}]};
 assert.equal(action(w,2,row),'report:442');
 assert.equal(action(w,1,row),'oldreport:1:0');
 assert.equal(action(w,0,row),'');
 w.history[0].scores=[['c19','c23',4,3,47,'league','Nederland/2',0]];
 assert.equal(action(w,1,row),''); // Twee treffers op dezelfde sleutel
 w.history[0].reports=[];
 assert.equal(action(w,1,row),'archscore:1:0');
 assert.equal(action(w,1,row.slice(0,10)),'archscore:1:0');
 for(const change of [{code:'Nederland/1'},{sc:[3,4]},{sc:null},{withdrawn22:true},{h:'c22'},{day:48}]){
  w.fixtures=[{...game,...change}];
  assert.equal(action(w,2,row),'');
 }
 w.fixtures=[{...game,sc:[3,4],a:'c19',h:'c23'}];
 assert.equal(action(w,2,row),'');
 assert.equal(action(w,2,row.slice(0,10)),'report:442');
});
