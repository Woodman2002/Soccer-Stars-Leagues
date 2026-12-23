import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_training:T,core_strategy:S}=await engine();

test('Roulatiescore blijft na herladen gelijk bij gewijzigde trainersvaardigheden of voorkeuren',()=>{
  const w=C.createWorld('c0',32677),t=w.teams.c265,b=t.boss20;
  // Exercise both staff preferences even when the generated bench has no teenager.
  t.roster.at(-1).age=19;
  t.roster[0].age=30;
  const assess=club=>T.health21.plan14(w,club,club.roster,null,false,true)
    .rows.map(r=>[r.p.id,r.personnel]);
  const check=()=>{
    const fresh=structuredClone(t);
    const expected=assess(fresh);
    assert.deepEqual(assess(t),expected);
    assert.deepEqual(t.roster.map(p=>D.rotation17(w,t,p)),fresh.roster.map(p=>D.rotation17(w,fresh,p)));
    return expected;
  };
  // Change the mix of skills while retaining the same manager, level and style.
  const before=check();
  b.craft32={...b.craft32,youth:b.craft32.youth-3,management:b.craft32.management+3};
  const learned=check();
  assert.notDeepEqual(learned,before);
  b.values32={...b.values32,academy:2,experienced:98};
  assert.notDeepEqual(check(),learned);
});

test('Zonder trainer behoudt roulatie de eigen identiteit van de ploeg',()=>{
  const w=C.createWorld('c0',32677,['c0','c1','c2','c3']),t=w.teams.c1;
  assert.ok(!t.boss20);
  const skills=S.staff20(t),traits=S.traits22({id:t.formSeed},t.style);
  const all=t.roster.map(p=>D.rotation17(w,t,p,skills,traits));
  assert.deepEqual(t.roster.map(p=>D.rotation17(w,t,p)),all);
  const rotate=D.rotation17,seen=[];
  D.rotation17=(world,team,p,...args)=>{
    const score=rotate(world,team,p,...args);
    assert.equal(score,all[team.roster.indexOf(p)]);
    seen.push(p.id);
    return score;
  };
  try {T.health21.plan14(w,t,t.roster)} finally {D.rotation17=rotate}
  assert.deepEqual(seen,t.roster.map(p=>p.id));
});
