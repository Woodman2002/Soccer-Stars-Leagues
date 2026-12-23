import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const main=await engine(),round=await engine('world/game-round.js'),ui=await engine('ui/game.js','ui/month.js');
const {core_formations:F,core_players:U,core_match:M,core_strategy:S,core_clock:K,world_tactics:T,data_clubs:D}=main;
const clubs=D.clubs.filter(c=>!c.empty22);
const fixture=(seed=123)=>M.createMatch(U.teamFrom(clubs[0],seed),U.teamFrom(clubs[1],seed+7),{seed,first:seed%2});
const depth=points=>points.reduce((sum,[x])=>sum+x/5,0);

test('losse aftrap respecteert beide menselijke kanten en werkt gelijk in de drie bundels',()=>{
  for(const controls of [[0],[1],[0,1],[]]){
    const m=fixture(),original=structuredClone(m);
    M.setupCoaches(m,controls);
    for(const env of [round,ui])assert.deepEqual(env.core_match.setupCoaches(structuredClone(original),controls),m);
    for(const s of [0,1]){
      const points=m.active21[s].points;
      assert(F.legal(points));
      if(controls.includes(s)){
        assert.deepEqual(m.teams[s],original.teams[s]);
        assert.deepEqual(m.active21[s],original.active21[s]);
      }else assert.deepEqual(m.active21[s],F.adapt21(original,s,true));
      for(const [k,[x,y]] of points.entries()){
        const d=m.board[s*5+k];
        assert.equal(d.x,(s?1-x:x)*840);
        assert.equal(d.y,(s?1-y:y)*480);
        assert(Math.hypot(d.x-m.board[10].x,d.y-m.board[10].y)>=d.r+m.board[10].r);
      }
    }
    if(controls.length===2)assert.deepEqual(m,original);
  }
});

test('openingsplan gebruikt geen reputatie, aftraploting, verborgen spelers of tegentactiek',()=>{
  const m=fixture(),copy=structuredClone(m);
  copy.seed++;
  copy.board[10].y+=25;
  copy.teams[0].formation=F.forms.Counter;
  copy.active21[0].points=F.forms.Counter;
  copy.on[0]=[8,7,6,5,4];
  for(const p of copy.teams[0].roster)Object.assign(p,{mass:1,power:1,fit:1});
  assert.deepEqual(F.adapt21(copy,1,true),F.adapt21(m,1,true));
  copy.teams[0].prestige=35;
  const opening=S.gamePlan(copy,1,true);
  copy.teams[0].prestige=95;
  assert.deepEqual(S.gamePlan(copy,1,true),opening);
  copy.teams[1].prestige=35;
  assert.deepEqual(S.gamePlan(copy,1,true),opening);
  // Once tactics and discs are visible their range matters again.
  assert(S.gamePlan(copy,1).pressure>S.gamePlan(m,1).pressure);
});

test('De openbare selectie kan dekking rechtvaardigen. Meer eigen kwaliteit dwingt geen hoge druk af',()=>{
  const m=fixture();
  const pressure=(a,b)=>{m.public41=[a,b];return S.gamePlan(m,0,true).pressure};
  assert.ok(pressure(55,75)<pressure(65,65));
  assert.equal(pressure(75,55),pressure(65,65));
  delete m.public41;
  assert.equal(S.gamePlan(m,0,true).pressure,pressure(65,65));
});

test('De carrière toont de hele clubsterkte vóór de keuze, ongeacht afwezigheid en de besloten opstelling',()=>{
  const C=main.world_career,w=C.createWorld(null,21451);
  const f=w.fixtures.find(v=>v.type==='league');
  const t=w.teams[f.h];
  w.day=f.day;
  const strongest=t.roster.toSorted((a,b)=>U.overall(b)-U.overall(a))[0];
  strongest.injuredUntil=w.day+8;
  const plan=()=>C.matchFor(w,f);
  const m=plan();
  assert.equal(m.public41[0],U.quality(t));
  assert.ok(!m.teams[0].roster.some(p=>p.id===strongest.id));
  const opening=S.gamePlan(m,1,true);
  t.rating=1;t.prestige=99;
  assert.deepEqual(S.gamePlan(plan(),1,true),opening);
  for(const p of t.roster)for(const k of Object.keys(U.attributes))p[k]=90;
  assert.equal(plan().public41[0],90);
});

test('een clubafspraak, een ingepland ontwerp en een begonnen duel blijven intact',()=>{
  const m=fixture(),initial=structuredClone(m.active21[0]);
  for(const t of m.teams)t.boss20={id:'coach-'+t.id};
  const team=m.teams[1];
  team.policy21={start18:{coach:team.boss20.id,points:F.forms.Compact}};
  T.opening18({club:m.teams[0].id},{},m);
  assert.deepEqual(m.active21[0],initial);
  assert.deepEqual(m.active21[1].points,F.forms.Compact);
  const started=fixture(),rolling=fixture(),practice=fixture();
  M.advanceAim(started,1);
  assert(M.shoot(rolling,{slot:5*rolling.turn,power:.8,angle:0}));
  practice.practice=true;
  for(const state of [m,started,rolling,practice]){
    const before=structuredClone(state);
    M.setupCoaches(state,[]);
    assert.deepEqual(state,before);
  }
  const quick=fixture();
  F.plan21(quick,0,F.forms.Ruit,'Mijn ruit');
  const before=structuredClone(quick);
  M.setupCoaches(quick,[]);
  assert.deepEqual(quick,before);
});

test('stijl, totaalscore en tijd veranderen de veldbezetting, zonder verplaatsing tijdens het spel',()=>{
  const totals=[0,0,0],backs=[0,0],forwards=[0,0];
  for(const seed of [34,98,779,1566,5667,6600,9783,16380]){
    for(const [i,style] of [0,.5,1].entries()){
      const m=fixture(seed);
      m.teams[1].style=style;
      m.teams[0].prestige=m.teams[1].prestige;
      M.setupCoaches(m,[0]);
      totals[i]+=depth(m.active21[1].points);
    }
    for(const [i,agg] of [[0,2],[2,0]].entries()){
      const m=fixture(seed);
      Object.assign(m,{leg:true,agg,count:25,half:2,kick:false});
      m.clock.elapsed=Math.round(.9*m.clock.regular);
      const old=structuredClone(m.board);
      F.adapt21(m,1);
      assert.deepEqual(m.board,old);
      M.resetBoard(m);
      const {points}=m.active21[1];
      assert(F.legal(points));
      backs[i]+=points.filter(([x])=>x<.20).length;
      forwards[i]+=points.filter(([x])=>x>=.37).length;
    }
  }
  assert(totals[0]<totals[1]&&totals[1]<totals[2]);
  assert(backs[0]>backs[1]&&forwards[0]<forwards[1]);
});

test('de rust registreert alleen een echte formatiewijziging, ook als spelers van plek ruilen',()=>{
  for(const change of [false,true]){
    const m=fixture();
    m.clock.elapsed=K.boundary(m)-1;
    M.advanceAim(m,1);
    const points=change?F.forms.Counter:m.active21[0].points;
    assert(M.setBreakLineup(m,0,[1,0,2,3,4],points));
    M.resumeHalf(m);
    assert.deepEqual(m.active21[0].points,points);
    assert.equal(m.shapeEvents21?.length||0,Number(change));
    assert.equal(m.subs[0],0);
    assert.equal(m.changes[0].free,true);
  }
});

test('vrije lijnen op de middenstip komen overeen met het eerste contact in de spelmotor',()=>{
  const P=main.core_physics;
  const shapes=Object.values(F.forms);
  assert.equal(shapes.length,14);
  for(const points of shapes){
    assert(F.legal(points));
    const lanes=F.centreLanes(points);
    assert.deepEqual(round.core_formations.centreLanes(points),lanes);
    assert.deepEqual(ui.core_formations.centreLanes(F.mirror17(points)),lanes);
    const m=fixture();m.teams[0].formation=points;m.teams[1].formation=F.forms.Balans;
    M.resetBoard(m);m.board[10].y=P.H/2;
    for(const [slot,open] of lanes.entries()){
      const board=P.cloneBoard(m.board),d=board[slot];
      P.launch(board,{slot,angle:Math.atan2(P.H/2-d.y,P.W/2-d.x),power:1},1200);
      let hit=null;
      for(let j=0;j<180&&hit===null;j++)P.step(board,(kind,x,y)=>{
        if(kind==='disc'&&hit===null)hit=board.indexOf(x===d?y:x);
      });
      assert.notEqual(hit,null);
      assert.equal(hit===10,open);
    }
  }
  assert.equal(F.centreLanes(F.forms.Compact).filter(Boolean).length,2);
  assert.equal(F.centreLanes(F.forms.Aanvallend).filter(Boolean).length,3);
  const crowd=structuredClone(F.forms.Balans);crowd[3]=[.465,.5];
  assert(F.legal(crowd));assert.equal(F.centreLanes(crowd),null);
  const fewer=F.centreLanes(crowd,[false,false,false,true,false]);
  assert.equal(fewer[3],false);
});

test('spelers behouden eigen plekken wanneer een ontwerp met een invaller wordt gebruikt',()=>{
  const L=ui.world_lineups,m=fixture(),players=m.teams[0].roster;
  const points=structuredClone(F.forms.Compact);points[0]=[.10,.44];
  const w={};L.saveShape(w,'Mijn vijf',points,players.slice(0,5));
  const line=[4,3,7,0,1].map(i=>players[i]);
  const assigned=L.positionsFor(w,'Mijn vijf',points,line);
  assert.deepEqual(assigned,[4,3,2,0,1].map(i=>points[i]));
  assigned[1][1]=.9;
  assert.deepEqual(w.formationBook['Mijn vijf'],points);
  assert.deepEqual(line,[4,3,7,0,1].map(i=>players[i]));
});

test('trainer ontwerpt eigen vormen en bewaart alleen daadwerkelijk gebruikte plannen',()=>{
  const C=main.world_career,w=C.createWorld('c1',123,['c0','c1','c2','c3']);
  const f=w.fixtures.find(v=>v.h!==w.club&&v.a!==w.club);
  w.day=f.day;
  const m=C.matchFor(w,f);
  const before=structuredClone(m.open18);
  for(const [s,t] of m.teams.entries()){
    assert.equal(w.teams[t.id].customBook18,undefined);
    assert(F.legal(before[s].points));
    assert.deepEqual(F.adapt21(m,s,true),round.core_formations.adapt21(m,s,true));
  }
  assert(before.some(v=>!Object.values(F.forms).some(p=>F.same18(p,v.points))));
  main.core_ai.simulate(m);
  assert(C.commitMatch(w,f,m.score,m.winner,m));
  for(const [s,t] of m.teams.entries()){
    const b=w.teams[t.id],coach={id:String(b.formSeed),book18:b.customBook18};
    assert(F.validBook18(coach));
    assert(F.layouts18(coach).some(v=>F.same18(v.points,before[s].points)&&v.turns>0));
    const learned=structuredClone(coach);
    m.teams[s].boss20=coach;
    F.adapt21(m,s,true);
    assert.deepEqual(coach,learned);
  }
  assert.deepEqual(m.open18,before);
});

test('twee trainers kunnen met dezelfde vijf zelfstandig verschillende vrije openingen ontwerpen',()=>{
  const seed=321;
  const m=M.createMatch(U.teamFrom(D.clubs[25],seed),U.teamFrom(D.clubs[233],seed+7),{seed,first:1});
  const team=m.teams[1];
  team.formation=F.forms.Balans;
  const designs=[];
  for(const id of ['trainer1','trainer4']){
    team.boss20={id,values32:{risk:45,direct:68,stubborn:32}};
    const original=structuredClone(m),plan=F.adapt21(m,1,true);
    assert.deepEqual(m,original);
    assert.ok(F.legal(plan.points));
    assert.ok(F.centreLanes(plan.points).some(Boolean));
    assert.equal(new Set(plan.points.map(([x])=>x)).size,5);
    assert.ok(!Object.values(F.forms).some(p=>F.same18(p,plan.points)));
    assert.deepEqual(round.core_formations.adapt21(m,1,true),plan);
    assert.deepEqual(ui.core_formations.adapt21(m,1,true),plan);
    const replay=structuredClone(m);
    replay.seed+=1;
    replay.board[10].y+=12;
    F.plan21(replay,0,F.forms['Alles vooruit']);
    assert.deepEqual(F.adapt21(replay,1,true),plan);
    designs.push(plan.points);
  }
  // Een andere speler op dezelfde plek of alleen spiegelen telt niet.
  const {W,H,R}=main.core_physics;
  for(const other of [designs[1],F.mirror17(designs[1])]){
    assert.ok(designs[0].some(([x,y])=>other.every(([u,v])=>Math.hypot((u-x)*W,(v-y)*H)>R)));
  }
});
