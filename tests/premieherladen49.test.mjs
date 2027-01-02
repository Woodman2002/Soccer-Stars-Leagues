import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,core_match:M}=await engine();

test('13-08 · Een opnieuw ontvangen uitslag betaalt de overeengekomen premies ook na laden slechts een keer',()=>{
 const w=C.createWorld('c0',4231),home=w.teams.c0,p=home.roster[0];
 const fixture=w.fixtures.find(x=>x.type==='league'&&x.h===home.id),away=w.teams[fixture.a];
 w.day=fixture.day;
 const pending=structuredClone(fixture);
 p.terms20=D.options20(w,home,p,{appearance:.5,goal28:.25});
 assert.equal(p.terms20.appearance,.5);
 assert.equal(p.terms20.goal28,.25);
 const play=M.createMatch(home,away,{perHalf:6,first:0});
 play.clock.elapsed=play.clock.regular;
 play.playerEvents[0][0]={goals:2};
 const before=home.flows?.bonus||0;
 assert.ok(C.commitMatch(w,fixture,[2,0],null,play,null,[home,away]));
 assert.equal(F.round9(before-home.flows.bonus),1);
 const paid=home.cash,total=home.flows.bonus;
 for(const state of [w,JSON.parse(JSON.stringify(w))]){
  const t=state.teams[fixture.h],visitor=state.teams[fixture.a];
  assert.equal(C.commitMatch(state,structuredClone(pending),[2,0],null,play,null,[t,visitor]),false);
  assert.equal(t.cash,paid);
  assert.equal(t.flows.bonus,total);
 }
});
