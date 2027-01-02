import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const main=await engine();
const {core_clock:K,core_strategy:G,core_match:M,core_ai:A,world_career:C,core_chance:Q,core_execution:E}=main;
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
const fixture=()=>M.createMatch(teams.c0,teams.c1,{seed:123,first:0});
test('Een schatting hoort bij de gekozen zet vóór lancering, ook als het scorebord verandert',()=>{
 const m=fixture();m.kick=false;m.recordReplays=true;
 const a=A.chooseShot(m);
 const p=M.active(m,a.slot),prior=Q.estimateChance(m.board,m.turn,a.intent??a,p,E.spread(p,E.pressure(m)));
 const saved=structuredClone(m);
 for(const score of [[0,0],[4,2],[0,9]]){
  const copy=structuredClone(m);copy.score=score;
  M.shoot(copy,a);
  assert.equal(copy.tracking.xg10,prior.xg);
  assert.equal(copy.shotSteps||0,0);
  while(copy.phase==='rolling')M.tick(copy);
  assert.equal(copy.expected[0][1],prior.xg);
 }
 assert.deepEqual(m,saved);
});
test('Dezelfde waarnemingen, andere keuzes bij andere voorkeuren en identiek bij herhaling',()=>{
 const m=fixture();let changed=0,seen=0;
 for(let turn=0;turn<18&&m.phase==='aim';turn++){
  const inspect=(risk,direct)=>{
   const u=structuredClone(m),t=u.teams[u.turn];
   t.boss20={...t.boss20,values32:{...t.boss20?.values32,risk,direct}};
   const plan=G.gamePlan(u,u.turn),trace={};
   M.advanceAim(u,K.preparation(u));
   const a=A.chooseShot(u,null,undefined,trace);
   return {a,view:trace.sight,risk:plan.riskAppetite};
  };
  const safe=inspect(10,20),attack=inspect(90,80);
  assert.deepEqual(attack,inspect(90,80));
  assert.equal(attack.view,safe.view);
  assert.ok(attack.risk>safe.risk);
  if(['angle','slot','power'].some(k=>attack.a[k]!==safe.a[k]))changed++;
  seen++;
  M.advanceAim(m,K.preparation(m));
  if(m.phase!=='aim')break;
  M.shoot(m,A.chooseShot(m));while(m.phase==='rolling')M.tick(m);
 }
 console.log({seen,changed});assert.ok(changed>0);
});
test('Herhalingen gebruiken dezelfde grensnotatie als de schotkaart',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 const {ui_shared:S}=await engine('ui/game.js','ui/install.js');
 assert.deepEqual([0,2,5,497,994,995,1000].map(S.shotChance),['<0,01','<0,01','0,01','0,50','0,99','>0,99','>0,99']);
 assert.deepEqual([15,145,285,495,575].map(S.shotChance),['0,02','0,15','0,29','0,50','0,58']);
 assert.equal(S.shotLabel(100),'xG 0,10 · geschatte scoringskans 10%');
 assert.equal(S.shotLabel(0),'xG <0,01 · geen treffers in de proef');
 assert.equal(S.shotLabel(2),'xG <0,01 · geschatte scoringskans 0,2%');
 assert.equal(S.shotLabel(998),'xG >0,99 · geschatte scoringskans 99,8%');
 assert.equal(S.shotLabel(1000),'xG >0,99 · alle proeven raak');
 assert.equal(S.shotLabel(null),'geen kansmeting');
});
