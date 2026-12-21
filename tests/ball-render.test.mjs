import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_pitch:{ballRotations}}=await engine('ui/game.js','core/practice.js');

const board=(x,y)=>[...Array(10),{x,y,r:10}];
const near=(q,target)=>assert.ok(q.every((v,i)=>Math.abs(v-target[i])<1e-10));

test('rolrichting volgt de verplaatsing en stopt bij stilstand of terugkaatsing',()=>{
  const arc=Math.PI*5;
  const frames=[board(0,0),board(arc,0),board(arc,0),board(0,0),board(0,arc)];
  const [start,right,still,back,down]=ballRotations(frames);
  near(start,[1,0,0,0]);
  near(right,[Math.SQRT1_2,0,Math.SQRT1_2,0]);
  near(still,right);
  near(back,start);
  near(down,[Math.SQRT1_2,-Math.SQRT1_2,0,0]);
});

test('rolpatroon is onafhankelijk van tussenbeelden en wijzigt een herhaling niet',()=>{
  const boards=[board(0,0),board(3,4),board(6,8),board(9,12),board(12,16)];
  const replay=boards.map((board,step)=>({board,step}));
  const before=structuredClone(replay);
  const frames=ballRotations(replay);
  near(frames.at(-1),ballRotations([boards[0],boards.at(-1)]).at(-1));
  assert.deepEqual(frames,ballRotations(boards));
  assert.deepEqual(replay,before);
});
