import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {core_ai:A,core_match:M,core_players:U,data_clubs:{clubs}}=await engine();
const {core_ai:round}=await engine('world/game-round.js');
const {core_ai:ui}=await engine('ui/game.js','ui/month.js');
const make=(id,seed)=>U.teamFrom(clubs.find(c=>c.id===id),seed);
const fixture=(id='c33',seed=23801)=>M.createMatch(make(id,seed),make('c23',seed+7),{first:0,seed});
function read(m,level=null){
  const trace={};
  A.chooseShot(m,level,A.defaultWeights,trace);
  return trace;
}

test('een fijnere waarneming blijft symmetrisch en verlaagt de gemiddelde meetfout',()=>{
  let last=Infinity;
  for(let level=1;level<=99;level++){
    const grid=A.planningGrid(level);
    // One whole period, centred samples to exclude rounding ties.
    let squared=0;
    for(let i=0;i<9000;i++){
      const x=(i+.5)*6/9000,y=A.landmark(x,grid);
      assert.equal(A.landmark(-x,grid),-y);
      assert.ok(Math.abs(y-x)<=grid/2+1e-10);
      squared+=(x-y)**2;
    }
    assert.ok(squared<=last && (level<=45||squared<last),String(level));
    last=squared;
  }
  const m=fixture('c68'),a=read(m,82),b=read(m,99);
  assert.ok(b.budget>a.budget&&b.grid<a.grid);
  assert.equal(a.left,b.left);
  assert.equal(a.study,b.study);
});

test('dezelfde spelers en trainer nemen hun spelinzicht mee naar een andere club',()=>{
  for(const seed of [123,773,72593]){
    const strong=fixture('c68',seed),weak=fixture('c230',seed);
    const top=read(strong),small=read(weak);
    assert.ok(top.level>small.level&&top.budget>small.budget&&top.grid<small.grid);
    // Retain every person, tactic, position and role, swap only club labels.
    const labels=m=>{
      const {id,name,rating,prestige}=m.teams[0];return {id,name,rating,prestige};
    };
    const first=labels(strong),second=labels(weak);
    Object.assign(strong.teams[0],second);
    Object.assign(weak.teams[0],first);
    assert.deepEqual(read(strong),top);
    assert.deepEqual(read(weak),small);
    assert.deepEqual(round.direct13(strong),top.chosen);
    assert.deepEqual(ui.direct13(weak),small.chosen);
  }
});

test('alleen de huidige veldspelers en de relevante trainersvaardigheden tellen mee',()=>{
  const m=fixture(),t=m.teams[0],bench=t.roster[5];
  const initial=read(m);
  Object.assign(t.staff20,{finance:1,youth:99,social:1,market:99});
  Object.assign(bench,{aim:99,fit:100});
  assert.deepEqual(read(m).chosen,initial.chosen);
  assert.equal(read(m).level,initial.level);
  assert.ok(M.substitute(m,0,0,5));
  const fresh=read(m);
  assert.ok(fresh.level>initial.level);
  bench.fit=25;
  assert.ok(read(m).level<fresh.level);
  bench.out21=true;m.board[0].off21=true;
  const absent=read(m);
  bench.aim=1;bench.fit=100;
  assert.equal(read(m).level,absent.level);
  const coach=value=>Object.assign(t.staff20,{attack:value,defence:value,management:value,adapt:value});
  coach(30);const low=read(m);
  coach(95);const high=read(m);
  assert.ok(high.budget>low.budget&&high.tactics>low.tactics&&high.trials.length>low.trials.length);
  assert.equal(high.grid,low.grid);
  assert.equal(high.sight,low.sight);
  for(const id of m.on[0])t.roster[id].fit=0;
  assert.ok(A.direct13(m).skip21);
});

test('vaste oefenniveaus werken ook als ze toevallig gelijk zijn aan het trainerscijfer',()=>{
  for(const id of ['c33','c102']){
    const m=fixture(id),previous=structuredClone(m);
    for(const level of [40,65,92]){
      const trace=read(m,level);
      assert.equal(trace.level,level);
      assert.deepEqual(ui.chooseShot(m,level),trace.chosen);
      assert.deepEqual(round.chooseShot(m,level),trace.chosen);
    }
    assert.deepEqual(m,previous);
    m.teams[0].manager=65;
    assert.equal(read(m,65).level,65);
    assert.equal(read(m).level,read(previous).level);
    assert.deepEqual(A.chooseShot(m),A.direct13(m));
  }
});

test('een eenvoudige kans blijft af te maken en wordt exact als handmatige invoer verwerkt',()=>{
  for(const id of ['c230','c33','c68','c102']){
    const m=fixture(id);
    m.kick=false;
    m.board.forEach((v,i)=>Object.assign(v,{x:(i+1)*72,y:60}));
    Object.assign(m.board[0],{x:624,y:240});
    Object.assign(m.board[10],{x:702,y:240});
    const before=structuredClone(m),a=A.direct13(m);
    assert.deepEqual(m,before);
    const {slot,power,angle}=a;
    assert.equal(angle,U.releaseAngle(M.active(m,slot),angle));
    assert.ok(M.shoot(m,a)&&M.shoot(before,{slot,power,angle}));
    while(m.phase==='rolling'){M.tick(m);M.tick(before)}
    assert.deepEqual(m.board,before.board);
    assert.deepEqual(m.score,[1,0]);
    assert.deepEqual(before.score,m.score);
  }
});

test('een grove inschatting plaatst een schijf niet door de achterwand',()=>{
  for(const first of [0,1]){
    const m=M.createMatch(make('c68',123),make('c68',123),{first,seed:123});
    m.kick=false;
    // Everything except the disc on the cushion is on the six-unit grid.
    const side=first*5;
    m.board.forEach((v,i)=>Object.assign(v,{x:(i+1)*72,y:420}));
    Object.assign(m.board[side],{x:first?840-27:27,y:90});
    Object.assign(m.board[10],{x:first?840-162:162,y:138});
    const direct=a=>a.slot===side&&a.type==='doel'&&a.power===1;
    const visible=A.candidates(m,m.board,first,40).find(direct);
    const trace=read(m,40);
    assert.equal(trace.grid,6);
    assert.equal(trace.trials.find(direct).angle,visible.angle);
  }
});

// A recorded trajectory refers to the original observation grid. Keep
// reproducing its precise contacts, then test today's live choice as well.
function recordedLevel(m){
 const {pressure,skills}=read(m).plan;
 const {management,adapt,attack,defence}=skills;
 const coach=.42*management+.18*adapt+.40*(pressure>0?attack:defence);
 const people=m.on[m.turn].map(i=>m.teams[m.turn].roster[i]);
 return .45*coach+.55*people.reduce((s,p)=>s+.8*U.precision12(p)+.2*U.insight(p),0)/people.length;
}

test('een op papier veilige aftrap kan bij een kleine afwijking een directe tegenkans geven',async()=>{
  const {core_clock:K}=await engine();
  // The two recorded 2.38 openings still have to survive the actual
  // reply. With the new observation the second danger is already visible
  // on the central line. Also cover two risks visible only on a variation.
  for(const [seed,slot,angle,power,kind] of [
    [24072,3,.6987953240874635,.671875,'opening'],
    [24084,0,-.8049111612458321,.31640625,'centre'],
    [24008,4,-1.105375192929742,1,'variation'],
    [24012,4,.26688287105738534,1,'variation']
  ]){
    const m=M.createMatch(make('c68',seed),make('c102',seed+7),{seed,first:0,perHalf:20});
    M.setupCoaches(m,[]);m.coaches17=[true,true];
    const prepare=game=>{
      M.advanceAim(game,K.preparation(game));
      M.autoSub(game,game.turn);
    };
    prepare(m);
    const before=structuredClone(m),live=read(m),level=recordedLevel(m),trace=read(m,level);
    assert.deepEqual(m,before);
    const risky=trace.finalists.find(a=>a.slot===slot&&a.angle===angle&&a.power===power);
    const best=trace.finalists[0];
    assert.equal(best.counter321??0,0);
    if(kind==='centre'){
      assert.equal(risky.reply.goal,1);
      assert.ok(risky.threat>best.threat);
    }else if(kind==='variation'){
      assert.equal(risky.reply.goal,-1);
      assert.ok(risky.counter321>0);
    }
    if(kind!=='opening'||risky){
      assert.equal(risky.risk.samples,4);
      assert.ok(best.score>risky.score);
    }
    assert.deepEqual(round.direct13(m),live.chosen);
    assert.deepEqual(round.chooseShot(m,level),trace.chosen);
    assert.deepEqual(ui.direct13(m),live.chosen);
    assert.deepEqual(ui.chooseShot(m,level),trace.chosen);
    function afterReply(first,recorded=true){
      const game=structuredClone(m);
      const play=action=>{
        assert.ok(M.shoot(game,action));
        while(game.phase==='rolling')M.tick(game);
      };
      play(first);
      assert.equal(game.turn,1);
      assert.equal(game.kick,false);
      prepare(game);
      play(recorded?A.chooseShot(game,recordedLevel(game)):A.direct13(game));
      return game.score;
    }
    assert.deepEqual(afterReply({slot,angle,power}),[0,1]);
    // The alternate level reproduces the danger. The live team decides
    // how much time to spend on the actual continuation.
    assert.deepEqual(afterReply(live.chosen,false),[0,0]);
  }
});

test('de extra inschatting van de aanloop volgt de mensen en de beschikbare bedenktijd',()=>{
  const seeds=[121,221,321];
  for(const seed of seeds){
    const low=fixture('c33',seed),high=fixture('c68',seed);
    const counts=m=>[...new Set(read(m).finalists.filter(e=>e.risk).map(e=>e.risk.samples))];
    assert.deepEqual(counts(low),[2]);
    assert.deepEqual(counts(high),[4]);
    // Keep the shirt and the club record, exchange the playing personnel
    // and coach. Neither side gets a permanent depth of analysis.
    for(const key of ['roster','boss20','staff20','manager']){
      const a=low.teams[0],b=high.teams[0];
      [a[key],b[key]]=[b[key],a[key]];
    }
    for(const m of [low,high])M.resetBoard(m);
    assert.deepEqual(counts(low),[4]);
    assert.deepEqual(counts(high),[2]);
    M.advanceAim(low,1);
    assert.deepEqual(counts(low),[2]);
  }
});

test('een kortere kaats kan nog voor rust een counter toelaten als de hoofdzet zou uitrollen',async()=>{
  const {core_clock:K}=await engine();
  const seed=24008;
  const m=M.createMatch(make('c68',seed),make('c102',seed+7),{seed,first:0});
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  M.advanceAim(m,K.preparation(m));
  M.autoSub(m,0);
  m.clock.elapsed=K.boundary(m)-275;
  const trace=read(m,recordedLevel(m));
  const exposed=trace.finalists.find(a=>a.slot===2&&a.angle===.25442475715691987&&a.power===.640625);
  assert.ok(exposed.steps>trace.left);
  assert.equal(exposed.reply,undefined);
  assert.equal(exposed.counter321,1);
  assert.ok(exposed.threat>0&&exposed.threat<530);
  m.clock.elapsed=K.boundary(m)-K.reaction(m,1);
  const last=read(m);
  assert.ok(last.finalists.every(a=>!a.reply&&!a.counter321&&!a.threat));
});

test('ervaring en bereik veranderen de tactische inschatting van de huidige vijf',()=>{
 const m=fixture('c68',782),t=m.teams[0];
 for(const p of t.roster)p.readingMinutes42=0;
 const rookie=read(m);
 const reserve=t.roster.find((p,i)=>!m.on[0].includes(i));
 reserve.readingMinutes42=30000;
 assert.equal(read(m).tactics,rookie.tactics);
 for(const id of m.on[0])t.roster[id].readingMinutes42=8500;
 const veterans=read(m);
 assert.ok(veterans.tactics>rookie.tactics);assert.equal(veterans.grid,rookie.grid);
 for(const id of m.on[0])t.roster[id].power=10;
 assert.ok(read(m).tactics<veterans.tactics);
});

test('een tweede verdedigingsroute krijgt een zelfstandig vervolg met het echte resterende bereik',()=>{
 const m=fixture('c68',23901),base=structuredClone(m);
 const tr=read(m,99),second=tr.finalists.find(x=>x.alternative);
 assert.ok(second);
 assert.ok(second.follow);assert.ok(second.alternative.follow);
 const a=second.alternative.follow;
 const actor={...M.active(m,a.slot)};
 if(second.slot===a.slot)U.exert12(actor,U.kickCost12(second.power));
 assert.ok(Math.abs(a.angle-U.releaseAngle(actor,a.angle))<1e-10);
 assert.deepEqual(m,base);
 assert.equal(read(m,40).finalists.some(x=>x.alternative),false);
});
