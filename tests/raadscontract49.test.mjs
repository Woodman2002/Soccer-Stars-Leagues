import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F}=await engine();
const sample=C.createWorld('c0',23901);
test('Een AI-bestuur en een trainer delen de echte arbeidsovereenkomst zonder kopie tussen de afspraken',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 const c=t.boss20.deal21;
 assert.ok(c&&c.club===t.id);
 const prior={manager:t.boss20.id,trust:{[t.id]:2},talks:[],promises:[],extra:{}};
 t.council24={...structuredClone(prior),contract:c};
 const loaded=JSON.parse(JSON.stringify(w));
 assert.notEqual(loaded.teams.c1.council24.contract,loaded.teams.c1.boss20.deal21);
 for(const game of [w,loaded]){
  const team=game.teams.c1,contract=team.boss20.deal21;
  const before=structuredClone(contract);
  D.councilDay24(game,team);
  assert.deepEqual(team.council24,prior);
  assert.deepEqual(contract,before);
  game.day=D.payDay11(game,1);
  F.month11(game,1/52);
  D.payroll21(game,1/52);
  assert.equal(contract.paidYear,game.year);
  assert.equal(contract.paid,D.accrual10(contract.pay,1/52));
 }
 assert.deepEqual(JSON.parse(JSON.stringify(t)),JSON.parse(JSON.stringify(loaded.teams.c1)));
});
test('Een echt bestuursgesprek bewaart afspraken en besluiten door de eerste daaropvolgende loonronde',()=>{
 const w=structuredClone(sample);
 w.day=12;
 for(const t of Object.values(w.teams))D.councilDay24(w,t);
 const councils=Object.values(w.teams).filter(t=>t.council24?.talks?.length);
 assert.ok(councils.length>0);
 assert.ok(councils.some(t=>t.council24.promises.length||Object.keys(t.council24.extra).length));
 const loaded=JSON.parse(JSON.stringify(w));
 for(const game of [w,loaded]){
  game.day=D.payDay11(game,4);
  F.month11(game,4/52);
  D.payroll21(game,4/52);
 }
 for(const t of councils){
  assert.ok(!Object.hasOwn(t.council24,'contract'));
  assert.deepEqual(JSON.parse(JSON.stringify(t.council24)),loaded.teams[t.id].council24);
  assert.equal(t.boss20.deal21.paid,loaded.teams[t.id].boss20.deal21.paid);
 }
});
