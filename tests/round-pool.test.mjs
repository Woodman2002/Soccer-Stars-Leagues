import assert from 'node:assert/strict';
import {test} from 'node:test';
import {roundPool} from '../tools/round-pool.mjs';
import {engine} from './bundle.mjs';
const {world_career:C,core_match:M,core_ai:A}=await engine();

test('Onafhankelijke duels op de browserworker behouden uitslagen, acties en kalender',async()=>{
 const pool=roundPool(2);
 try{
  const w=C.createWorld('c23',23901,['c23','c33','c68','c102']);
  const games=[['c23','c33'],['c102','c68'],['c68','c33']].map(([h,a],i)=>
    M.createMatch(w.teams[h],w.teams[a],{seed:23901+i,first:i%2,perHalf:20}));
  const completed=await pool.batch(games);
  assert.deepEqual(completed,games.map(m=>A.simulate(m)));
  w.perHalf=20;
  const copy=structuredClone(w),options={until:4,stop:false};
  C.advance(w,options);
  await C.advanceInBatches(copy,options,pool.batch);
  assert.deepEqual(copy,w);
 }finally{await pool.close()}
});

test('Een al bewegende bal en een reglementaire uitslag blijven ongewijzigd na overdracht',async()=>{
 const pool=roundPool(1);
 try{
  const w=C.createWorld('c23',23901,['c23','c33']);
  const m=M.createMatch(w.teams.c23,w.teams.c33,{seed:23901,first:0,perHalf:20});
  assert(M.shoot(m,A.chooseShot(m)));
  M.tick(m);
  assert(m.board.some(b=>b.vx||b.vy));
  const result={phase:'done',forfeit14:{reason:'Onvoldoende spelers'},score:[0,3],winner:1};
  const completed=await pool.batch([m,result]);
  assert.deepEqual(completed,[A.simulate(m),A.simulate(result)]);
 }finally{await pool.close()}
});
