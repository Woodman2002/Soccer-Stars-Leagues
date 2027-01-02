import {calendar48} from './kalender48.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_stakes:S,world_competitions:T,core_clock:K}=await engine();
const {core_clock:round}=await engine('world/game-round.js');

function groups(type,results,places=2){
  const natGroups=results.map((_,g)=>[0,1,2,3].map(i=>'t'+(g*4+i)));
  const code='Groepsfase',fixtures=[];
  natGroups.forEach(([a,b,c,d],group)=>{
    [[a,c],[b,d],[a,d],[b,c],[a,b],[c,d]].forEach(([h,a],i)=>{
      fixtures.push({type,code,day:1+Math.floor(i/2),group,h,a,sc:results[group][i]});
    });
  });
  return {teams:{},fixtures,natGroups,tournaments:[{title:code,places,start:0,count:natGroups.length}]};
}

function unknownResults(w,f){
  const snapshot=world=>[S.fixtureStakes(world,f),S.matchContext(world,f)];
  const expected=snapshot(w);
  const hidden=structuredClone(w);
  for(const game of hidden.fixtures)if(game.day>=f.day)for(const key of ['sc','winner']){
    Object.defineProperty(game,key,{get(){assert.fail('Ongepubliceerde uitslag geraadpleegd')}});
  }
  assert.deepEqual(snapshot(hidden),expected);
  for(const sc of [[0,0],[0,9],[9,0],[5,5]]){
    const copy=structuredClone(w);
    for(const game of copy.fixtures)if(game.day>=f.day){
      game.sc=sc;
      game.winner=sc[0]>sc[1]?game.h:game.a;
    }
    assert.deepEqual(snapshot(copy),expected);
  }
}

test('vier ploegen met drie punten, één parallel duel en twee tickets',()=>{
  for(const type of ['intl','euro'])for(const [won,lost,draw] of [[3,1,'enough'],[1,4,'needWin'],[1,1,'possible']]){
    const w=groups(type,[[[won,0],[1,0],[0,lost],[0,1]]]);
    const f=w.fixtures[4];
    const before=S.matchContext(w,f);
    assert.equal(before[0].stake19?.draw,draw);
    unknownResults(w,w.fixtures[2]);
    unknownResults(w,f);
    const reversed=w.fixtures[4]={...f,h:f.a,a:f.h};
    assert.deepEqual(S.fixtureStakes(w,reversed)[1],before[0].stake19);
  }
});

test('een mogelijke plek en een zekere plek hebben een eigen marge',()=>{
  const w=groups('intl',[[[0,2],[0,0],[0,0],[0,0]]]);
  // Same input as the standalone national cup, which has no cross-ranking.
  delete w.natGroups;
  const f=w.fixtures[4],context=S.matchContext(w,f);
  unknownResults(w,f);
  const [a,b]=S.fixtureStakes(w,f);
  assert.deepEqual([a.draw,a.target19,a.secure19],['needWin',1,4]);
  assert.deepEqual([b.draw,b.secure19],['possible',1]);
  for(const [margin,optional,secure] of [[0,false,false],[1,true,false],[3,true,false],[4,false,true]]){
    const objective=K.objective19({context,score:[margin,0]},0);
    assert.deepEqual([objective.optional,objective.secure],[optional,secure]);
  }
  // A 3–0 is insufficient if C loses 6–5 on the other pitch.
  const ids=w.fixtures.slice(0,2).flatMap(x=>[x.h,x.a]);
  for(const [margin,rank] of [[3,3],[4,2]]){
    const rows=T.table(ids,[...w.fixtures.slice(0,4),{...f,sc:[margin,0]},{...w.fixtures[5],sc:[5,6]}],{});
    assert.equal(rows.findIndex(x=>x.id===f.h)+1,rank);
  }
  // If both rivals can tie on points only one side can profit from a
  // large margin: its opponent must lose by the same number of goals.
  w.fixtures[1].sc=[1,0];
  const needed=S.fixtureStakes(w,f)[0];
  assert.deepEqual([needed.target19,needed.secure19],[2,3]);
  unknownResults(w,f);
});

test('een beslissingsduel bij 1–1 en zekere plaatsing bij 2–2',()=>{
  const w=groups('intl',[[[0,0],[1,1]]]);
  const [a,b,c]=w.natGroups[0];
  w.fixtures=[[a,c,[0,0]],[b,c,[1,1]],[a,b]].map(([h,a,sc],day)=>({h,a,sc,day,type:'intl',code:'Groepsfase',group:0}));
  const f=w.fixtures[2],stakes=S.fixtureStakes(w,f);
  assert.deepEqual([stakes[0].credit19,stakes[0].secureCredit19],[1,2]);
  assert.ok(K.objective19({stakes,score:[1,1]},0).optional);
  assert.ok(K.objective19({stakes,score:[2,2]},0).secure);
  unknownResults(w,f);
});

test('de beste nummer twee heeft aan één punt genoeg bij twee onderlinge slotduels',()=>{
  const w=groups('intl',[
    [[2,0],[3,0],[0,0],[0,0]],
    [[1,0],[1,0],[0,0],[0,0]]
  ],3);
  const f=w.fixtures[4],stake=S.fixtureStakes(w,f)[0];
  assert.equal(stake.draw,'enough');
  assert.equal(stake.rank,3);
  unknownResults(w,f);
  unknownResults(w,w.fixtures[2]);
  const context=S.matchContext(w,f);
  assert.equal(K.objective19({context,score:[1,1]},0).secure,true);
});

for(const previous of [true,false])test('dezelfde titelgrens voor de jager en de koploper, ook in de rondeworker · '+(previous?'2.48':'gespreid'),()=>{
  const w=C.createWorld('c0',123,['c0','c1','c2','c3']);
  const prior=[[0,1],[1,0],[1,0],[1,0],[0,0],[0,0],[0,1],[0,3],[0,1],[0,3]];
  // Preserve previous results per pair, never by position in a new draw.
  const layout=structuredClone(w);
  calendar48(layout,'c0');
  if(previous)w.fixtures=layout.fixtures;
  const rename=id=>previous?id:({c0:'c0',c1:'c3',c2:'c1',c3:'c2'})[id];
  prior.forEach((sc,i)=>{
    const {h,a}=layout.fixtures[i];
    const game=w.fixtures.find(x=>x.h===rename(h)&&x.a===rename(a));
    assert.ok(game.day<w.fixtures[10].day);
    game.sc=sc;
  });
  const f=w.fixtures[10];
  w.day=f.day;
  unknownResults(w,f);
  const m=C.matchFor(w,f);
  assert.equal(m.stakes[0].target19,4);
  assert.equal(m.stakes[1].floor19,-3);
  assert.match(m.stakes[1].label,/maximaal 3 goals/);
  for(const margin of [2,3,4,5])for(const extra of [0,1,5]){
    m.score=[margin+extra,extra];
    const table=T.table(w.custom,[...w.fixtures,{...f,sc:m.score}],w.teams);
    for(const side of [0,1]){
      const objective=K.objective19(m,side);
      assert.deepEqual(round.objective19(m,side),objective);
      assert.equal(objective.secure,table[0].id===[f.h,f.a][side]);
      assert.equal(objective.short,Math.max(0,side?margin-3:4-margin));
    }
  }
  // With the other pair still in reach, losing by one is unsafe.
  for(const game of w.fixtures.slice(0,6))game.sc=[0,0];
  assert.equal(S.fixtureStakes(w,f)[1].floor19,undefined);
});

test('de return gebruikt alleen het eerdere heenduel en de eigen actuele stand',()=>{
  const w=C.createWorld('c0',123,['c0','c1','c2','c3']);
  const game=(id,day,h,a,extra)=>({id,day,h,a,type:'euro',code:'1',...extra});
  const first=game('a',12,'c1','c0',{stage:3,sc:[3,1]});
  const f=game('b',18,'c0','c1',{stage:4,leg:first.id,ko:true});
  w.fixtures=[first,f,game('c',18,'c2','c3',{stage:4,ko:true}),game('d',26,'c2','c3',{stage:5,ko:true})];
  w.day=f.day;
  unknownResults(w,f);
  const observe=()=>{
    const m=C.matchFor(structuredClone(w),f);
    m.score=[1,0];
    return [m.agg,m.stakes,m.context,K.objective19(m,0)];
  };
  const before=observe();
  assert.deepEqual(before[0],[1,3]);
  assert.equal(before[3].short,1);
  w.fixtures[2].sc=[0,5];w.fixtures[3].sc=[7,0];
  assert.deepEqual(observe(),before);
  first.sc=[0,1];
  assert.ok(observe()[3].secure);
});

test('virtuele poulestand gebruikt alleen eerdere dagen van de eigen poule en de live score',()=>{
  for(const type of ['intl','euro']){
    const w=groups(type,[
      [[0,0],[0,0],[0,0],[0,0]],
      [[9,0],[0,8],[7,2],[5,4]]
    ]);
    const f=w.fixtures[4],ids=w.natGroups[0];
    w.fixtures.push({...f,day:f.day+1},{...f,day:1,code:'Ander toernooi',sc:[9,9]});
    for(const game of w.fixtures)if(game.day>=f.day)for(const key of ['sc','winner']){
      Object.defineProperty(game,key,{get(){assert.fail('Virtuele stand leest een ongepubliceerde uitslag')}});
    }
    const fixtures=S.programme(w,f);
    assert.deepEqual(fixtures.map(x=>[x.day,x.h,x.a]),[[3,'t0','t1'],[3,'t2','t3'],[4,'t0','t1']]);
    assert.ok(fixtures.every(x=>!('sc' in x)&&!('winner' in x)));
    for(const score of [[1,1],[1,2],[3,2]]){
      const expected=T.table(ids,[...w.fixtures.slice(0,4),{h:f.h,a:f.a,sc:score}],w.teams);
      const rows=S.virtualTable(w,f,score);
      assert.deepEqual(rows,expected);
      assert.equal(rows.reduce((n,r)=>n+r.gp,0),10);
      if(score[0]===score[1])assert.deepEqual(rows.map(r=>r.shared21),[1,1,3,3]);
    }
  }
});

test('virtuele stand telt de lopende wedstrijd eenmaal en puntenaftrek alleen in de competitie',()=>{
  for(const type of ['league','custom','wait']){
    const w=groups(type,[[[2,0],[0,1],[1,1],[3,2],[9,0],[8,0]]]);
    const f=w.fixtures[4],ids=w.natGroups[0],score=[0,2];
    if(type==='wait')for(const game of w.fixtures)game.pool21=true;
    w.teams[f.a]={licence:{points:2}};
    w.fixtures.push({...f,day:1,sc:[7,0],withdrawn22:true});
    const before=structuredClone(w);
    const expected=T.table(ids,[...w.fixtures.slice(0,4),{h:f.h,a:f.a,sc:score}],w.teams,type==='league');
    const rows=S.virtualTable(w,structuredClone(f),score);
    assert.deepEqual(rows,expected);
    assert.equal(rows.find(r=>r.id===f.a).pts,type==='league'?4:6);
    assert.deepEqual(w,before);
  }
});

test('geen virtuele stand voor beslissingsduels, knock-out, oefenduels of ingetrokken duels',()=>{
  for(const extra of [
    {tie21:'mini:0'},{ko:true},{leg:'heen'},{withdrawn22:true},
    {type:'decider'},{type:'cup'},{type:'friendly'},{type:'playoff'},
    {type:'euro',stage:3},{type:'wait',pool21:false}
  ]){
    const w=groups('intl',[[[2,0],[0,1],[1,1],[3,2]]]);
    const f=Object.assign(w.fixtures[4],extra);
    assert.equal(S.virtualTable(w,f,[1,0]),null);
    assert.equal(S.programme(w,f).length,0);
  }
});
