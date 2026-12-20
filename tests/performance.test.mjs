import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {core_match_stats:S,world_prices:P,core_players:U}=await engine();

function sample(v,{games=1,minutes=90,weight=1,motm=false}={}){
  const p={power:80,aim:80,mass:80,stamina:80,age:26,contract:2};
  const base=U.value(p);
  for(let i=0;i<games;i++)P.measure28(null,null,p,null,{grade:S.grade21(v,minutes),minutes,motm,v},weight);
  return U.value(p)/base;
}
test('een kansmeting en het foutsignaal zijn geen spelerbeoordeling',()=>{
  for(const v of [{},{goals:1,target21:1},{assists21:1,created21:1},{exposed21:1},{ownGoals:1,pushed22:1}]){
    const changed={...v,xg21:995,xa21:730,error21:1,big21:1,miss23:1};
    assert.equal(S.grade21(v,90),S.grade21(changed,90));
    assert.equal(sample(v),sample(changed));
  }
});
test('geen beurt, geen score en een korte invalbeurt geven op zichzelf geen korting',()=>{
  for(const weight of [.72,1,1.3,1.55]){
    for(const v of [{},{turns:1},{ownGoals:1,pushed22:1},{turns:1,loss23:1},{xg21:930,miss23:1}]){
      assert.equal(sample(v,{games:30,weight}),1);
    }
    assert.equal(sample({goals:1},{minutes:29.99,weight}),1);
    const p={market28:[.15,3,.02]};
    P.measure28(null,null,p,null,{grade:60,minutes:90,v:{}},weight);
    assert.deepEqual(p.market28,[.15,3,.02]);
  }
});
test('herhaalde prestaties geven een bescheiden signaal en riskant balverlies telt lichter',()=>{
  const goal={goals:1,target21:1,turns:1};
  for(const v of [goal,{assists21:1},{saves21:1},{blocks:1},{screen21:2}]){
    assert(sample(v)>1);
    assert(sample(v,{games:20})>sample(v));
  }
  assert(sample(goal,{minutes:30})<sample(goal));
  assert(sample(goal,{games:20})<sample({...goal,goals:2},{games:20}));
  const risk=sample({turns:1,exposed21:1,loss23:1},{games:20});
  assert(risk<1&&1-risk<sample(goal,{games:20})-1);
  // A single intrinsic rating point outweighs even this player's exceptional run.
  assert(sample({goals:4},{games:60,motm:true})<U.valueFrom(81)/U.valueFrom(80));
});

test('een xG-foutsignaal verandert ook de klassementen voor individuele prijzen niet',async()=>{
  const {world_career:W,core_ai:A}=await engine();
  const w=W.createWorld('c0',538931);
  const f=w.fixtures.find(v=>v.type==='league'&&v.h!==w.club&&v.a!==w.club);
  w.day=f.day;
  const played=A.simulate(W.matchFor(w,f));
  const result=flag=>{
    const game=structuredClone(played),world=structuredClone(w),fixture=world.fixtures.find(x=>x.id===f.id);
    const v=game.playerEvents[0][0];
    v.exposed21=1;
    v.error21=flag;
    assert(W.commitMatch(world,fixture,game.score,game.winner,game));
    const {table,month}=world.track32;
    assert(Object.keys(table).length&&Object.keys(month).length);
    return {table,month,measured:world.globe20.measure21};
  };
  assert.deepEqual(result(1),result(0));
});

test('recente clubgoals kunnen de belangstelling vergroten, zonder bod of prijstoeslag',()=>{
  const watch=(years,{fit=-.8,attr='power',day=20,long16=false}={})=>{
    const w={year:3,day,long16},p={id:'p',life20:{years},power:78,mass:70,aim:80,stamina:76,contract:1,age:26};
    const price=U.value(p);
    P.follow28(w,{id:'buyer'},p,{insight:.7,pressure:.1},fit,attr);
    assert.equal(U.value(p),price);
    assert.equal(w.offers,undefined);
    return w.follow28?.p?.buyer;
  };
  const entry=(g,y=3,n=10,c='team')=>[y,c,76,n,n*90,g,0,0,n];
  assert.equal(watch([]),undefined);
  assert.equal(watch([entry(0)]),undefined);
  assert.equal(watch([entry(1,3,1)]),undefined);
  assert(watch([entry(10)])>20);
  assert.equal(watch([entry(10)],{attr:'mass'}),undefined);
  assert.equal(watch([entry(10)],{fit:-6}),undefined);
  assert.equal(watch([entry(10,1)]),undefined);
  assert.equal(watch([entry(10,2)],{day:172}),undefined);
  assert(watch([entry(10,2)],{day:20,long16:true})>20);
  assert.equal(watch([entry(4,3,4),entry(6,3,6,'other')]),watch([entry(10)]));
  assert.equal(watch([entry(0)],{fit:1}),watch([],{fit:1}));
  assert(watch([entry(10)],{fit:1})>watch([],{fit:1}));
});
