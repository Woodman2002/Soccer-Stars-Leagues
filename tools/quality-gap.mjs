// Compare the same two coaches, squads and kickoff in isolated exhibition matches.
// node tools/quality-gap.mjs [worlds] [firstSeed] [scenario ...]
// No simulated standings or expected win rates. These changes exist only in the probe.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [count='40',start='24151',...only]=process.argv.slice(2);
const n=Number(count),first=Number(start);
assert.ok(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(first)&&first>0);
const {core_ai:A,core_players:P,core_physics:F,core_strategy:S,core_formations:{forms},
  world_career:C,world_competitions:T}=await engine();

// Alternate home and away within each pairing. Both teams initially have
// quality 65. Keep the actual individual strengths and weaknesses, bench,
// personalities, ages and IDs. Vary only the named input from the 75/55 case.
const pairs=[['c57','c90'],['c91','c158'],['c159','c187'],['c188','c57']];
const tests={
  equal:{gap:0},quality:{},coach:{levels:[45,85]},shape:{opening:'Pressie'},
  injuries:{absent:2},tired:{fit:65}
};
const scenarios=only.length?[...new Set(only)]:Object.keys(tests);
assert.ok(scenarios.every(key=>Object.hasOwn(tests,key)));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const mean=xs=>sum(xs)/xs.length;
const round=x=>Number(x.toFixed(2));
const rows=Object.fromEntries(scenarios.map(name=>[name,[]]));

function prepare(t,i,traits,{gap=20,levels=[65,65],opening='Balans',absent=0,fit=100}){
  assert.equal(P.quality(t),65);
  t.manager=levels[i];
  t.style=t.boss20.style=.5;
  t.boss20.values32={...traits};
  for(const key of Object.keys(t.boss20.craft32))t.boss20.craft32[key]=levels[i];
  t.formation=structuredClone(forms[i?'Balans':opening]);
  t.policy21={...t.policy21,start18:{coach:t.boss20.id,points:t.formation}};
  t.lastDay=6;
  for(const [index,p] of t.roster.entries()){
    if(!i&&index<absent)p.injuredUntil=12;
    if(!i)p.fit=fit;
    for(const k of Object.keys(P.attributes)){
      p[k]+=(i?-1:1)*gap/2;
      assert.ok(p[k]>0&&p[k]<=99);
    }
  }
  assert.equal(P.quality(t),65+(i?-1:1)*gap/2);
}

for(let j=0;j<n;j++){
  const seed=first+j,side=j%2,pair=pairs[Math.floor(j/2)%pairs.length];
  const w=C.createWorld(null,seed),original=pair.map(id=>w.teams[id]);
  const traits=S.traits22(original[0].boss20,.5);
  w.day=6;
  assert.ok(!w.fixtures.some(f=>Math.abs(f.day-w.day)<3&&[f.h,f.a].some(id=>pair.includes(id))));
  const f=T.fixture(w,w.day,...(side?pair.toReversed():pair),'friendly','Voorbereiding');
  for(const name of scenarios){
    const variant=tests[name];
    for(const [i,t] of original.entries()){
      const copy=structuredClone(t);
      prepare(copy,i,traits,variant);
      w.teams[t.id]=copy;
    }
    const m=C.matchFor(w,f);
    assert.equal(m.clock.regular/F.HZ,240);
    const line=pair.map((id,i)=>{
      const s=i?1-side:side,t=m.teams[s],five=t.roster.slice(0,5);
      assert.equal(t.id,id);
      assert.deepEqual(m.open18[s].points,w.teams[id].formation);
      assert.equal(five.length,5);
      assert.ok(t.roster.every(p=>!(p.injuredUntil>w.day)));
      assert.ok(five.every(p=>p.fit===(i?100:variant.fit??100)));
      return [mean(five.map(P.overall)),mean(five.map(p=>P.overall(P.effective12(p)))),
        mean(five.map(p=>P.powerLimit(p))),mean(five.map(p=>P.angleIncrement(p)*180/Math.PI))];
    });
    const full=A.simulate(m),quick=C.projectLoad12(w,f,C.matchTeams(w,f));
    assert.equal(full.phase,'done');
    assert.equal(quick.quick13,true);
    assert.deepEqual(full.coaches17,[true,true]);
    for(const key of ['seed','count','score','stats','goals','subs','on','board','actions20']){
      assert.deepEqual(full[key],quick[key],name+' '+seed+' '+key);
    }
    rows[name].push({side,line,diff:full.score[side]-full.score[1-side],score:side?full.score.toReversed():full.score});
  }
}
for(const [test,games] of Object.entries(rows)){
  const teams=[0,1].map(i=>{
    const [startingFive,effective,speed,degrees]=games[0].line[i].map((_,k)=>round(mean(games.map(g=>g.line[i][k]))));
    return {startingFive,effective,speed,degrees,goals:sum(games.map(g=>g.score[i]))};
  });
  const result=group=>[1,0,-1].map(x=>group.filter(g=>Math.sign(g.diff)===x).length);
  console.log(JSON.stringify({test,first,n,teams,wdl:result(games),
    home:result(games.filter(g=>g.side===0)),away:result(games.filter(g=>g.side===1))}));
}
