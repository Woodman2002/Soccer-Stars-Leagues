import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {core_physics:P,core_chance:C,core_players:U,core_match:M,core_match_stats:S,
       core_ai:A,world_career:W,world_competitions:L}=await engine();

test('xG verfijnt een grensgeval, houdt de echte inzet buiten de proef en bewaart de startpositie',()=>{
  const player={power:75,mass:70,aim:75,fit:95};
  const board=Array.from({length:10},(_,i)=>
    P.body(i ? 120+60*i : 535, i?90:240,P.R,U.bodyMass(player),+(i>=5),i%5));
  board.push(P.body(620,240,P.BALL,.68,-1,10));
  const copy=structuredClone(board),speed=U.powerLimit(player);
  function wouldScore(power){
    const trial=P.cloneBoard(board);
    P.launch(trial,{slot:0,angle:0,power},speed);
    return P.settle(trial).goal===0;
  }
  let low=.035,high=1;
  assert(!wouldScore(low)&&wouldScore(high));
  for(let i=0;i<20;i++){
    const power=(low+high)/2;
    if(wouldScore(power))high=power;else low=power;
  }
  const original=P.launch, samples=[];
  P.launch=(b,a,v)=>{samples.push([a.angle,a.power]);original(b,a,v)};
  const estimates=[];
  try {
    for(const power of [high*.99,high,high*1.01,.035,.036,.985,.99,1]){
      samples.length=0;
      const {xg,test23}=C.estimate10(board,0,{slot:0,angle:0,power},player);
      assert.deepEqual(board,copy);
      assert(samples.every(([angle,f])=>f>=.035&&f<=1&&(angle!==0||f!==power)));
      assert.equal(new Set(samples.map(String)).size,samples.length);
      assert(Number.isInteger(xg)&&xg>=0&&xg<=1000);
      if(estimates.length<3){
        assert.equal(test23[13],1);
        assert.equal(samples.length,16);
        assert.equal(test23[14],estimates.length);
        // Only a wider, stronger trial reaches the goal below threshold.
        assert.equal(xg,[3,407,997][estimates.length]);
        estimates.push(xg);
      }
    }
    // Change the effective launch speed so the same crossing lies just
    // inside or outside the range of a full-power shot. All power trials
    // on that angle must be physically legal and strictly below 100%.
    for(const [i,ratio] of [1.001,1.004,1.006].entries()){
      const tired={...player,fit:player.fit*(high*ratio)**2};
      samples.length=0;
      const result=C.estimate10(board,0,{slot:0,angle:0,power:1},tired);
      assert.equal(result.test23[13],0);
      assert.equal(result.test23[14],i);
      // A single success at full power has only weaker neighbours.
      assert.equal(result.xg,[22,944,961][i]);
      assert.equal(samples.length,16);
      assert.equal(new Set(samples.map(String)).size,16);
      assert(samples.every(([angle,f])=>f>=.035&&f<=1&&(angle!==0||f<1)));
      assert.deepEqual(board,copy);
    }
  }finally{P.launch=original}
  assert(estimates[0]<estimates[1]&&estimates[1]<estimates[2]);
});

test('xG kan de beslissing, het schot, de klok of de score niet sturen',()=>{
  const {teams}=W.createWorld('c0',123,['c0','c1','c2','c3']);
  const game=()=>M.createMatch(teams.c0,teams.c1,{seed:123,perHalf:6,first:0});
  const run=()=>{
    const m=game();
    m.recordReplays=true;
    A.simulate(m);
    const r=S.report21(m);
    for(const s of [0,1]){
      assert.equal(m.expected[s][1],r.actions.reduce((v,a)=>v+(a[1]===s?a[7]:0),0));
      assert.equal(m.expected[s][1],r.rows.reduce((v,a)=>v+(a.s===s&&a.v.xg21||0),0));
    }
    return {winner:m.winner,score:m.score,clock:m.clock,seed:m.seed,subs:m.subs,
      grades:r.rows.map(x=>[x.id,x.grade,x.parts,x.motm]),
      board:m.board,teams:m.teams,shots:m.shots20.map(({xg21,...shot})=>shot)};
  };
  const expected=run(),original=C.estimateChance;
  try {
    for(const xg of [0,1000]){
      let measured=0;
      C.estimateChance=(...args)=>{measured++;return {...original(...args),xg}};
      assert.deepEqual(run(),expected);
      assert.ok(measured>0);
    }
  }finally{C.estimateChance=original}
});

test('een eerder opgeslagen kans blijft bij hervatting gelijk, ook in het samengepakte verslag',()=>{
  const {teams}=W.createWorld('c0',824,['c0','c1','c2','c3']);
  const m=M.createMatch(teams.c0,teams.c1,{seed:824,first:0});
  m.recordReplays=true;
  // Use the recorded 2.33.2 inputs. A newly planned kickoff can go
  // straight in and trigger another kickoff, which has no xG record.
  assert(M.shoot(m,{slot:2,angle:.14592097024870623,power:.42046874999999995}));
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.kick,false);
  const side=m.turn;
  const intended={slot:6,angle:.400202885807617,power:1};
  const legacy=C.estimate10(m.board,side,intended,M.active(m,intended.slot));
  assert(M.shoot(m,intended));
  // A legacy save contains its committed forecast and only the old probe pair.
  m.tracking.xg10=445;
  m.tracking.prior21=legacy.goals;
  m.tracking.near21=legacy.near;
  m.tracking.test23=legacy.test23.slice(0,14);
  const resumed=structuredClone(m);
  while(resumed.phase==='rolling')M.tick(resumed);
  assert.equal(resumed.expected[side][1],445);
  assert.equal(resumed.lastShot.xg21,445);
  const saved=S.unpackReport23(S.packReport23(S.report21(resumed)));
  assert.equal(saved.actions.at(-1)[7],445);
  assert.deepEqual(saved.extra23.at(-1)[8],[
    ...m.tracking.test23.slice(0,5),...m.tracking.test23.slice(13)
  ]);
});

test('club, trainer en tegenstander lezen dezelfde kanswaarden, de ranglijst volgt de score',()=>{
  const w=W.createWorld('c0',538931);
  const f=w.fixtures.find(v=>v.type==='league'&&v.h!==w.club&&v.a!==w.club);
  w.day=f.day;
  const teams=[w.teams[f.h],w.teams[f.a]],t=teams[0];
  const played=A.simulate(W.matchFor(w,f));
  assert(played.expected.some(x=>x[1]>0));
  assert(W.commitMatch(w,f,played.score,played.winner,played));
  assert.deepEqual(f.expected,played.expected);
  for(const s of [0,1]){
    const coach=teams[s].boss20.record22.at(-1);
    assert.deepEqual([coach.xgf,coach.xga,coach.measured],[f.expected[s][1],f.expected[1-s][1],1]);
  }
  const table=L.standings(w,t.country,t.division);
  assert.equal(table.find(r=>r.id===f.h).pts,played.winner===null?1:played.winner===0?3:0);
  f.expected=[[1,0],[1,999]];
  assert.deepEqual(L.standings(w,t.country,t.division),table);
});
