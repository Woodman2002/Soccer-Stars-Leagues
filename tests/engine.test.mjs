import './wereldcontacten42.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Only the test process exposes internals. No test hooks in the deployed JS.
const map = JSON.parse(readFileSync('src/bundles.json'));
globalThis.self = {};
async function loadWorker(name) {
  const aliases = map[name].map((path, i) => {
    const id = path.split('.')[0].replace(/[/-]/g, '_');
    return 'module' + i + ' as ' + id;
  });
  const dir = mkdtempSync('dist/engine-');
  const file = dir + '/test.mjs';
  try {
    writeFileSync(file, readFileSync('dist/site/' + name, 'utf8') +
      '\nexport {' + aliases.join(',') + '};\n');
    return await import(pathToFileURL(file));
  } finally {
    rmSync(dir, {recursive:true});
  }
}
const main = await loadWorker('world/game-worker.js');
const round = await loadWorker('world/game-round.js');
const {core_physics:P, core_match:M, core_ai:AI, core_replay:replay,
       world_career:career, world_simulation_jobs:jobs} = main;
const ids = ['c0','c1','c2','c3'];
const league = () => career.createWorld('c0', 123, ids);
const {teams} = league();
function game(options={},match=M) {
  const m = match.createMatch(teams.c0, teams.c1, {seed:123, first:0, perHalf:6, ...options});
  m.recordReplays = true;
  return m;
}

test('272 clubs en 87 landen met alle bijbehorende afbeeldingen', () => {
  const {clubs} = main.data_clubs;
  const {nations, flagUrl} = main.data_nations;
  assert.equal(new Set(clubs.map(c => c.id)).size, 272);
  assert.equal(new Set(nations.map(n => n.c)).size, 87);
  for (const path of [...clubs.map(c => c.logo), ...nations.map(n => flagUrl(n.c))]) {
    assert.ok(path && existsSync('dist/site/' + path), path);
  }
});

test('botsing, kaats en hele bal over beide doellijnen', () => {
  assert.deepEqual([P.W,P.H,P.HZ,P.RULES], [840,480,120,10]);
  const ball = (x,y,vx) => ({...P.body(x,y,P.BALL,.68,-1,10), vx});
  for (const sign of [-1,1]) {
    const b = ball(sign > 0 ? P.W : 0, P.H/2, sign*800);
    assert.equal(P.step([b]), -2);
    assert.equal(P.step([b]), sign > 0 ? 0 : 1);
  }
  const b = ball(P.BALL + 1,70,-600);
  P.step([b]);
  assert.ok(b.vx > 0);
  const a = P.body(100,100,P.R,1,0,0), target = ball(138,100,0);
  a.vx = 400;
  P.step([a,target]);
  assert.ok(target.vx > 0 && a.vx < 400);
});

test('ongeldige schoten, wissels, tijdslimiet en rust', () => {
  const m = game();
  for (const a of [{slot:5,power:1},{slot:0,power:0},{slot:0,power:1.1},{slot:0,power:NaN}]) {
    assert.equal(M.shoot(m, {...a,angle:0}), false);
  }
  assert.equal(M.substitute(m,1,0,5), false);
  assert.equal(M.substitute(m,0,0,5), true);
  assert.equal(M.substitute(m,0,1,6), true);
  assert.equal(M.substitute(m,0,2,7), false);
  M.advanceAim(m, main.core_clock.turnLimit(m));
  assert.equal(m.turn, 1);
  m.clock.elapsed = main.core_clock.boundary(m)-1;
  M.advanceAim(m,1);
  assert.equal(m.phase,'break');
  M.resumeHalf(m);
  assert.deepEqual([m.phase,m.half,m.turn], ['aim',2,1]);
});

// A replay stores the actual masses at launch. Recreate that part of
// the old board as well, instead of giving old shots today's disc masses.
function historicalBoard(){
  const m=game();
  for(let i=0;i<10;i++)m.board[i].m=.79+1.24*(M.active(m,i).mass/78)**1.65;
  return m.board;
}

test('de vastgelegde opening van 32.24 blijft exact afspeelbaar', () => {
  const board=historicalBoard();
  Object.assign(board[0],{vx:522.2027248708,vy:-14.6515950006});
  const film=replay.replayFrames({board,rules:7,check23:[359,-1,1351849242],digest23:1050676417});
  assert.equal(film.frames.at(-1).step,359);
});

test('de vastgelegde opening van 32.25 blijft exact afspeelbaar', () => {
  const board=historicalBoard();
  Object.assign(board[0],{vx:522.0871420556,vy:-18.313142789});
  const film=replay.replayFrames({board,rules:8,check23:[351,-1,338415280],digest23:3978381646});
  assert.equal(film.frames.at(-1).step,351);
});

test('de vastgelegde openingen van 2.33.2 blijven exact afspeelbaar',()=>{
  for (const [slot,vx,vy,steps,final,digest23] of [
    [0,642.4001505508,-27.0448841751,393,4172063453,3410921599],
    [3,4.0269269432,512.7137202761,338,2675254340,804043401]
  ]) {
    const board=historicalBoard();
    Object.assign(board[slot],{vx,vy});
    const film=replay.replayFrames({board,rules:9,check23:[steps,-1,final],digest23});
    assert.equal(film.frames.at(-1).step,steps);
  }
});

test('de drie openingen van 2.33.4 spelen met hun oorspronkelijke massa en snelheid af',()=>{
  for(const [slot,vx,vy,steps,goal,final,digest23] of [
    [0,491.5755558315,-17.2428941844,406,-1,3780993904,2657036499],
    [3,12.0797872458,512.5872158375,341,-1,616171223,3528580289],
    [2,722.3579820771,-634.0238775064,97,0,110478090,1297578401]
  ]){
    const board=historicalBoard();
    Object.assign(board[slot],{vx,vy});
    const film=replay.replayFrames({board,rules:10,check23:[steps,goal,final],digest23});
    assert.equal(film.frames.at(-1).step,steps);
  }
});

test('AI op drie niveaus, schotbaan en herhaling met afgeronde hoeken', () => {
  // Keep the 2.37.2 inputs as independent replay fixtures. A change of
  // decision must never change the course of a previously played shot.
  for (const [level,steps,goal,final,digest,recorded] of [
    [null,348,-1,2325051041,2257893451,{slot:0,angle:-.028049934407051724,power:.49609375}],
    [null,273,-1,1596244176,2757710203,{slot:3,angle:1.0524335389525807,power:1}],
    [null,229,-1,1062894105,2259481584,{slot:3,angle:1.0131636307827083,power:.8359375}],
    [40,229,-1,1062894105,2259481584],
    [65,348,-1,2325051041,2257893451],
    [null,372,-1,1013955990,2913976919,{slot:2,angle:-.7203651944537105,power:.5}], // 2.39
    [92,312,-1,1604202294,10029817]
  ]) {
    const m = game();
    const shot = recorded??AI.chooseShot(m,level);
    if(!recorded)assert.deepEqual(round.core_ai.chooseShot(game(),level), shot);
    assert.equal(m.seed, 123);
    assert.equal(M.shoot(m,shot), true);
    for(let i=0; m.phase==='rolling' && i<1200; i++) M.tick(m);
    assert.deepEqual(m.lastShot.check23, [steps,goal,final]);
    assert.deepEqual(m.score,[0,0]); // Direct scoren uit de aftrap telt niet.
    assert.equal(m.kick,goal>=0);
    assert.equal(m.lastShot.digest23, digest);
    const film = replay.replayFrames(m.lastShot);
    assert.equal(film.frames.at(-1).step,steps);
    assert.throws(() => replay.replayFrames({...m.lastShot,digest23:1}), /Herhaling/);
  }
});

test('een aftrap die direct het doel in gaat geeft de aftrap aan de andere ploeg',()=>{
  const m=game();
  assert.ok(M.shoot(m,{slot:2,power:1,angle:-.7203651944537105}));
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.lastShot.goal,0);
  assert.equal(m.lastShot.valid,false);
  assert.deepEqual(m.score,[0,0]);
  assert.ok(m.kick&&m.turn===1);
});

// The last kick-offs follow a goal. Keep their two recorded formations as
// inputs via the normal planning API. Also replay that goal without orders,
// so today's coaches must choose their own restart in each worker.
function checkDuel(shots,manual,final,restart){
  function run(worker){
    const {core_match:match,core_ai:ai,core_clock:clock,core_replay:film,core_formations:formations}=worker;
    const history=game({},match);
    history.coaches17=[true,true];
    function play(m,[slot,angle,power,digest],plans){
      if(m.phase==='break'){
        for(const side of [0,1])match.autoSub(m,side);
        match.resumeHalf(m);
      }
      if(!manual||m.count>0){
        match.advanceAim(m,clock.preparation(m));
        match.autoSub(m,m.turn);
      }
      assert.ok(match.shoot(m,{slot,angle,power}));
      plans?.forEach(({points,name},side)=>assert.ok(formations.plan21(m,side,points,name)));
      while(m.phase==='rolling')match.tick(m);
      assert.equal(m.lastShot.digest23,digest);
      film.replayFrames(m.lastShot);
    }
    function finish(m){
      if(m.phase==='aim')match.advanceAim(m,clock.preparation(m));
      assert.deepEqual([m.phase,m.winner,m.score,m.count],['done',...final,shots.length]);
    }
    if(!restart){
      for(const shot of shots)play(history,shot);
      finish(history);
      return history;
    }
    for(const shot of shots.slice(0,-2))play(history,shot);
    const live=structuredClone(history);
    play(history,shots.at(-2),restart.plans);
    play(live,shots.at(-2));
    assert.deepEqual(history.active21,restart.plans);
    for(const [m,mark] of [[history,restart.past],[live,restart.present]]){
      assert.deepEqual([m.lastShot.valid,m.phase,m.kick,m.turn,m.score],[true,'aim',true,1,final[1]]);
      assert.deepEqual(film.mark23(m.board,0,-1),[0,-1,mark]);
    }
    play(history,shots.at(-1));
    finish(history);

    // From the new board compare the original input and a fresh AI decision.
    const chosen=ai.simulate(structuredClone(live));
    const oldChoice=structuredClone(live);
    play(oldChoice,[...restart.input247,restart.chosen]);
    finish(oldChoice);
    assert.equal(chosen.lastShot.digest23,restart.hand);
    film.replayFrames(chosen.lastShot);
    finish(chosen);
    play(live,[...shots.at(-1).slice(0,3),restart.fixed]);
    finish(live);
    for(const {lastShot} of [history,live,chosen]){
      assert.deepEqual([lastShot.kick,lastShot.goal,lastShot.valid],[true,-1,false]);
    }
    return {history,live,chosen};
  }
  assert.deepEqual(run(round),run(main));
}

test('2.38 behoudt iedere schotbaan, ook na het doelpunt en de nieuwe aftrap',()=>{
  const shots=[
    [2,-0.7103601223085201,0.859375,3061245619],
    [8,-1.9870573533955442,0.4765625,3906665062],
    [0,-1.304321949927905,1,41225819],
    [5,2.5906972593584077,0.87578125,3518606282],
    [0,0.15559774935232468,0.594140625,2056284923],
    [7,-0.10649466622338281,0.203125,1386376986],
    [9,3.3244366704653894,0.859375,2221745164],
    [4,1.8435693416275432,1,3698077107],
    [7,-0.9934951126736953,0.859375,1031245988],
    [4,-0.34577277633849923,1,480524948],
    [9,-3.0121314178649388,0.594140625,3300222643]
  ];
  checkDuel(shots,false,[null,[1,1]],{
    past:3434803824,present:3832856450,fixed:2005313043,chosen:2413804268,
    input247:[9,-2.6927937030769655,1],hand:3393549827,
    plans:[
      {name:'Middenblok · breed',points:[
        [0.2622892126474498,0.9333333333333333],
        [0.31428921264744974,0.5283922403824015],
        [0.3562892126474498,0.07411639426397743],
        [0.2832892126474498,0.38643103847039406],
        [0.10398130978222979,0.5709806009560037]
      ]},
      {name:'Hoge druk · breed',points:[
        [0.436382783090239,0.8754815243217895],
        [0.316382783090239,0.6001284064858105],
        [0.14331297383895664,0.43741974594636845],
        [0.436382783090239,0.1120024248674843],
        [0.39438278309023894,0.47496789837854736]
      ]}
    ]
  });
});

test('2.39 behoudt iedere schotbaan bij een automatische en een handmatige start',()=>{
  checkDuel([
    [2,-0.7103601223085201,0.5,1990073971],
    [6,1.3797535302928146,1,3095975592],
    [0,-0.203362024451125,0.694296875,2313618834],
    [9,-2.9753708200665234,0.69921875,3510930523],
    [3,2.0734511513692637,0.6953125,3491377031],
    [9,2.84441497014211,0.44921875,1600637346],
    [4,-1.5802022928236084,1,3084473885],
    [7,-1.9035921587429678,0.69921875,4052598357]
  ],false,[0,[1,0]]);
  checkDuel([
    [0,-0.028049934407051724,0.49609375,2257893451],
    [5,-2.322694094597193,0.6724609374999999,178695694],
    [2,-2.641339046330272,0.6484375,2592853584],
    [9,-2.6179938779914944,1,2466832002],
    [1,1.7080503747672662,0.84375,3822567679],
    [9,-2.7337063145878036,0.5,2037573376],
    [4,-1.5331724626800487,1,2010230232],
    [5,-1.7680944161507772,0.6953125,4149172725],
    [0,-2.061225949187873,0.90234375,1715097108],
    [7,-3.0350979873664103,1,373751237]
  ],true,[0,[1,0]],{
    past:1311079,present:3127763003,fixed:3553525801,chosen:1636714609,
    input247:[7,-3.0350979873664103,0.87109375],hand:3044577964,
    plans:[
      {name:'Counter · centraal',points:[
        [0.0872758216716555,0.6519984707848427],
        [0.39242814951828064,0.7573588421697283],
        [0.30788336722618287,0.24080709987599902],
        [0.05904821281770441,0.34616747126088454],
        [0.0380952380952381,0.49967903985800227]
      ]},
      {name:'Alles vooruit · breed',points:[
        [0.45265136640000003,0.625982292473561],
        [0.4226513664,0.890545106668039],
        [0.21265136639999999,0.4496070830105756],
        [0.45265136640000003,0.36141947827908294],
        [0.4226513664,0.09685666408460492]
      ]}
    ]
  });
});

// Captured from 2.47 f4699b8. Preserve every old input and checksum
// independently of what the current trainer chooses to do.
test('2.47 behoudt de twee volledige duels en de strafserie',()=>{
  checkDuel([
    [3,1.0288715940506574,1,843490370],
    [6,1.432820973765615,1,958665705],
    [0,2.0967325969271164,0.86484375,1146300519],
    [6,2.8138725566325844,0.62375,2192751609],
    [4,2.3891153712928364,0.16796875,1584344377],
    [5,-3.104192741047058,0.84921875,83326681],
    [8,2.7204371166955092,0.8515625,1037239196],
    [4,3.0099091291878253,1,1736982094],
    [5,2.5101941300741974,0.48828125,1038524989],
    [4,0.1208304866765305,0.47265625,3491806651]
  ],false,[1, [0, 3]]);
  checkDuel([
    [0,-0.028049934407051724,0.49609375,2257893451],
    [6,2.5047833319161863,0.8406250000000001,111245536],
    [0,-2.577533972604353,1,1162967065],
    [5,-1.3325712914515948,1,3175702988],
    [0,1.7822496784788249,1,3437626422],
    [9,-2.734349161457783,0.4921875,2325576712],
    [1,-3.0500899549415466,0.859375,3090623620],
    [6,1.9113186074287554,1,3551244115],
    [4,-0.5267340976078695,0.6742187500000001,2599733739],
    [7,-0.26623666555845704,0.25390625,39029905]
  ],true,[0, [1, 0]]);
  const series=[
    [0.03,0.03,-0.21738699165465086,0.6296010929435664,984973565],
    [0.84,0.05,-2.9182566829554477,0.6958930463679948,493808255],
    [-0.83,0.06,-0.21205750411731106,0.6036255936031176,2105009005],
    [0.98,0.03,2.9688050576423546,0.6936926131245491,373595540],
    [-0.85,0.02,-0.015250449774707733,0.6641537627243925,3349258574],
    [-0.82,0.04,-2.921900859632465,0.6379026301066372,922883494],
    [0.08,0.04,-0.2001014429038085,0.5498574638143975,1782964767]
  ];
  for(const worker of [main,round])for(const options of [{penalties:true},{durationSeconds:2,ko:true}]){
    const pk=worker.core_penalties,m=game(options,worker.core_match);
    while(m.phase!=='penalties'){
      assert.ok(['aim','break'].includes(m.phase));
      if(m.phase==='break')worker.core_match.resumeHalf(m);
      else worker.core_match.advanceAim(m,worker.core_clock.preparation(m));
    }
    for(const side of [0,1])pk.confirmOrder(m,side);
    for(const [dir,wait,angle,power,digest] of series){
      assert.ok(pk.keeperChoice(m,dir,wait));
      assert.ok(pk.revealTaker(m));
      assert.ok(pk.penaltyShot(m,{angle,power}));
      while(m.series.stage==='rolling')pk.penaltyTick(m);
      const shot=m.penReplays21.at(-1);
      assert.equal(shot.digest23,digest);
      worker.core_replay.replayFrames(shot);
      if(m.phase!=='done')assert.ok(pk.nextAttempt(m));
    }
    assert.deepEqual([m.phase,m.winner,m.series.goals],['done',0,[4,1]]);
    assert.equal(m.series.attempts.length,7);
    assert.equal(m.penReplays21.length,7);
  }
});

test('volledig duel, identieke simulatie in beide workers en hervatten',()=>{
  for(const [manual,winner,score,count] of [[false,1,[0,1],10],[true,null,[1,1],11]]){
    const m=game();
    if(manual)assert.ok(M.shoot(m,AI.chooseShot(m,65)));
    const full=AI.simulate(structuredClone(m));
    assert.deepEqual([full.phase,full.winner,full.score,full.count],['done',winner,score,count]);
    assert.deepEqual(round.core_ai.simulate(structuredClone(m)),full);

    // Interrupt both paths during the first shot, before any contact settles.
    if(!manual){
      m.coaches17=[true,true];
      M.advanceAim(m,main.core_clock.preparation(m));
      M.autoSub(m,m.turn);
      assert.ok(M.shoot(m,AI.computerShot(m)));
    }
    for(let i=0;i<20;i++)M.tick(m);
    assert.equal(m.phase,'rolling');
    const saved=structuredClone(m);
    const resumed=AI.simulate(m);
    assert.deepEqual(resumed,full);
    assert.deepEqual(round.core_ai.simulate(saved),resumed);
    const shots=replay.load21({film21:replay.pack21(resumed)}).shots20;
    assert.equal(shots.length,resumed.count);
    for(const shot of shots)replay.replayFrames(shot);
  }
});

test('strafserie, verlenging en het opnieuw afspelen van strafschoppen', () => {
  for (const options of [{penalties:true}, {durationSeconds:2,ko:true}]) {
    const m = AI.simulate(game(options));
    assert.deepEqual([m.phase,m.winner,m.series.goals],['done',0,[4,2]]);
    assert.equal(m.series.attempts.length,9);
    assert.equal(m.penReplays21.length,9);
    for (const shot of m.penReplays21) replay.replayFrames(shot);
  }
});

test('carrière, kalender, selecties en reproduceerbare speeldag', async () => {
  const w = career.createWorld('c0',123);
  assert.equal(Object.keys(w.teams).length,272);
  assert.equal(w.fixtures.length,1946);
  assert.equal(Object.keys(w.elo).length,87);
  assert.ok(Object.values(w.teams).every(t => t.roster.length >= 5));
  const custom = league();
  assert.equal(custom.fixtures.length,12);
  custom.perHalf = 6;
  const job = {job:'advance', w:custom, options:{until:1,stop:false}};
  const progress = [];
  const fallback = await jobs.runJob(job, p => progress.push(p), () => {throw Error('geen worker')});
  assert.equal(progress[0].fallback,true);
  assert.equal(custom.day,0);
  assert.equal(fallback.fixtures.filter(f=>f.sc).length,2);
  const sequential = structuredClone(custom);
  career.advance(sequential, job.options);
  assert.deepEqual(fallback.fixtures.map(f=>f.sc),sequential.fixtures.map(f=>f.sc));
  await assert.rejects(jobs.executeJob({job:'invalid',w:custom}), /Onbekende spelopdracht/);
});

test('Roda thuis voorspelt de opkomst zonder kaartverkoop te boeken',()=>{
 const w=career.createWorld('c23',123);
 const f=w.fixtures.find(x=>x.h==='c23'&&x.type==='league');
 const host=w.teams.c23,visitor=w.teams[f.a];
 w.day=18;
 main.world_finance.saleDay9(w);
 const before=JSON.stringify([host,f]);
 const seats=main.world_finance.matchCrowd(w,f,host,visitor);
 assert.equal(JSON.stringify([host,f]),before);
 main.world_finance.gameSales9(w,f,host,visitor);
 assert.equal(f.attendance,seats.attendance);
 assert.equal(f.capacity,seats.capacity);
 assert.ok(f.attendance>0&&f.attendance<=f.capacity);
});
