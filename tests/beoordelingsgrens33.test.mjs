import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,core_match:M,core_match_stats:S}=await engine();
const {teams:{c0:home,c1:away}}=C.createWorld('c0',23903);
test('Bij 30 ongeronde minuten telt het eerste cijfer, ook na hervatten in verlenging',()=>{
 let n=0;
 for(const perHalf of [6,10,16,20,25])for(const extra of [true,false])for(const delta of [-1,0,1]){
  const m=M.createMatch(home,away,{perHalf,first:0,ko:true});
  // Bring a substitute on around 60' (or 90' for an extra-time finish).
  const end=m.clock.regular*(extra?4:3)/3,perMinute=m.clock.regular/90;
  m.half=2;m.clock.elapsed=end-30*perMinute-delta;
  if(extra&&delta<=0)m.half=3;
  assert.ok(M.substitute(m,0,0,5));
  const resumed=JSON.parse(JSON.stringify(m));
  for(const board of [m,resumed]){
   board.clock.elapsed=end;board.half=extra?4:2;
   const report=S.report21(board);
   const fromSave=S.unpackReport23(S.packReport23(report));
   const key=r=>r.s===0&&r.i===5;
   for(const r of [report.rows.find(key),fromSave.rows.find(key)]){
    assert.ok(Math.abs(r.minutes-(30+delta/perMinute))<1e-10);
    assert.equal(r.grade==null,delta===-1);
    if(delta>=0)assert.ok(r.grade>0);
   }
   n++;
  }
 }
 assert.equal(n,60);
});
