import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_shot_measurement:A,core_players:P}=await engine('ui/game.js','ui/practice.js');
const player={aim:70,power:70,mass:70,stamina:70,fit:100};
const rad=Math.PI/180;
function close(x,y){assert.ok(Math.abs(x-y)<1e-10,`${x} ≠ ${y}`)}

test('50 vaste, verschillende en haalbare combinaties van richting en kracht',()=>{
 const attempts=Array.from({length:50},(_,i)=>A.target(i));
 assert.equal(A.target(50),null);
 assert.equal(A.target(-1),null);
 assert.equal(new Set(attempts.map(row=>JSON.stringify(row))).size,50);
 const directions=new Set(attempts.map(row=>row.angle));
 assert.equal(directions.size,10);
 for(const angle of directions){
  close(P.releaseAngle(player,angle),angle);
  const values=attempts.filter(row=>row.angle===angle).map(row=>row.power).sort();
  assert.deepEqual(values,[.30,.50,.70,.85,.95]);
 }
 const all=A.report(attempts);
 assert.deepEqual([all.aantal,all.totaal],[50,50]);
 for(const x of Object.values(all.gemiddeldAbsoluut))close(x,0);
 assert.deepEqual(attempts,Array.from({length:50},(_,i)=>A.target(i)));
});

test('Kortste hoek over de noordlijn, hand vóór het afronden en schijf erna',()=>{
 const {angle,power}=A.target(0),delta=P.angleIncrement(player)*.40;
 const input=Object.freeze({angle:angle-delta,power:power-.025,input:'pen',sensitivity:'laag',width:320});
 const r=A.report([input]).schoten[0];
 close(r.handGraden,360-delta/rad);close(r.doelGraden,0);
 close(r.handFoutGraden,-delta/rad);close(r.schijfFoutGraden,0);
 close(r.foutProcentpunt,-2.5);
 assert.equal(r.gevoeligheid,'laag');assert.equal(r.bediening,'pen');
 const right=A.report([{angle:angle+4*rad,power}]).schoten[0];
 close(right.handFoutGraden,4);close(right.schijfFoutGraden,(P.releaseAngle(player,angle+4*rad)-angle)/rad);
});

test('Deels voltooid en tegengestelde afwijkingen heffen elkaar niet op',()=>{
 assert.equal(A.report([]).gemiddeldAbsoluut.krachtPunten,null);
 const shots=[A.target(0),A.target(1)].map((s,i)=>({
  angle:s.angle+(i?1:-1)*10*rad,power:s.power+(i?1:-1)*.08
 }));
 const partial=A.report(shots);
 assert.equal(partial.aantal,2);
 close(partial.gemiddeldAbsoluut.handGraden,10);
 close(partial.gemiddeldAbsoluut.krachtPunten,8);
});
