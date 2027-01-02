import {oudeBeginstand} from './beginstand.mjs';
// Alleen de vergelijking met pushed242X.json vereist het oorspronkelijke verdedigende team met Tyrone Neslo.
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const main=await engine('world/game-worker.js'),round=await engine('world/game-round.js');
const {world_career:C,core_match:M,core_match_stats:S,core_replay:R,core_ai:A,
 core_clock:K,core_strategy:G,core_formations:F,core_penalties:PK}=main;
const {teams:t}=C.createWorld('c0',123,['c0','c1','c2','c3']);
const fixture=(extra={})=>M.createMatch(t.c0,t.c1,{seed:123,perHalf:6,first:0,...extra});

test('trainer leest alleen uitgevoerde acties en herkent de speler na een positiewissel',()=>{
 const m=fixture();
 m.play20=[[],[]];m.actions20=[];
 const add=i=>{
  m.play20[1].push([true,true,1]);
  m.actions20.push({s:0,actor:1,depth19:.35,goal:-1},{s:1,actor:i,depth19:.22,attack:true,goal:-1});
 };
 add(2);add(2);add(2);
 assert.equal(G.gamePlan(m,0).mark,-1);
 add(2);add(2);
 const observed=G.gamePlan(m,0);
 assert.equal(observed.mark,7);
 assert(observed.banks>0&&observed.hard>0&&observed.block>0);
 m.on[1]=[2,1,0,3,4];assert.equal(G.gamePlan(m,0).mark,5);
 m.on[1][0]=5;assert.equal(G.gamePlan(m,0).mark,-1);
 for(let i=0;i<7;i++)add(i%5);
 assert.equal(G.gamePlan(m,0).mark,-1);
});

test('trainerskwaliteit en voorkeur wijzigen zoekwerk en openingsvorm, nooit de uitvoering',()=>{
 const log=[];
 for(const level of [35,95])for(const risk of [0,100]){
  const m=fixture(),t=m.teams[0];
  Object.assign(t.staff20,{attack:level,defence:level,adapt:level,management:level});
  t.boss20={id:'zelfde-trainer',values32:{risk,direct:risk,stubborn:100-risk}};
  m.actions20=Array.from({length:6},()=>({s:1,actor:1,goal:-1,depth19:.53}));
  m.play20=[[],Array.from({length:6},()=>[true,true,0])];
  const opening=F.adapt21(m,0,true),trace={};
  assert(F.legal(opening.points));
  A.direct13(m,trace);
  const a={slot:2,power:.9,angle:.5};
  assert(M.shoot(m,a));
  const {vx,vy}=m.board[2];
  log.push({level,risk,trials:trace.trials.length,read:trace.plan.banks,
   pressure:trace.plan.pressure,opening:opening.name,depth:opening.points.reduce((n,p)=>n+p[0]/5,0),vx,vy});
 }
 assert.equal(new Set(log.map(r=>[r.vx,r.vy].join())).size,1);
 for(const i of [0,1]){
  assert(log[i+2].trials>log[i].trials);
  assert(log[i+2].read>log[i].read);
  assert(log[i*2+1].pressure>log[i*2].pressure);
 }
 assert(new Set(log.map(r=>r.depth)).size>1);
 console.log('Trainers',log);
});

test('eindfase, tijdrekken, doelsaldo, totaalscore en beslissingsduel',()=>{
 const m=fixture();
 m.half=2;m.kick=false;m.clock.elapsed=m.clock.regular-300;
 const state=(score,draw=null,target19=1)=>{
  m.score=score;m.stakes=[draw?{draw,target19}:null,null];
  return {pressure:G.gamePlan(m,0).pressure,ticks:K.preparation(m),limit:K.turnLimit(m)};
 };
 const lead=state([4,0]),chase=state([0,4]),enough=state([0,0],'enough'),
  win=state([0,0],'needWin'),short=state([1,0],'needWin',2);
 assert(lead.pressure<0&&chase.pressure>0&&win.pressure>0&&short.pressure>0);
 assert.equal(enough.ticks,enough.limit);assert.equal(lead.ticks,lead.limit);
 assert(win.ticks<300&&short.ticks<300&&chase.ticks<300);
 m.agg=[0,3];m.leg=true;
 assert(G.gamePlan(m,0).pressure>0);
 m.agg=[0,0];m.leg=false;m.score=[0,0];m.stakes=[{draw:'enough'},null];
 M.advanceAim(m,K.preparation(m));
 assert.equal(m.phase,'done');assert.deepEqual(m.score,[0,0]);
 console.log('Laatste 300 ticks', {lead,chase,enough,win,short});
});

test('gelijke invoer geeft gelijke fysica, geen inzage in toekomstige seed, selectie of duik',()=>{
 const m=fixture(),shot=A.direct13(m);
 const rival=structuredClone(m);
 rival.seed=121212;
 for(const d of rival.board)d.restartSeed=99;
 F.plan21(rival,1,F.forms['Alles vooruit']);
 rival.teams[1].line14={priorities:{}};
 assert.deepEqual(A.direct13(rival),shot);
 assert.deepEqual(round.core_ai.direct13(m),shot);
 m.recordReplays=true;
 const human=structuredClone(m);
 const {slot,power,angle}=shot;
 assert(M.shoot(m,shot));assert(M.shoot(human,{slot,power,angle}));
 while(m.phase==='rolling'){M.tick(m);M.tick(human)}
 assert.deepEqual(m.board,human.board);
 assert.deepEqual(m.lastShot.digest23,human.lastShot.digest23);
 const pk=fixture({penalties:true});
 for(const s of [0,1])assert(PK.confirmOrder(pk,s));
 const take=(side,t)=>{
  const x=structuredClone(pk);
  assert(PK.keeperChoice(x,side,t));assert(PK.revealTaker(x));return PK.aiPenalty(x);
 };
 assert.deepEqual(take(-1,0),take(1,.34));
});

test('geheime rustwissel verandert het andere trainersbesluit niet',()=>{
 const m=fixture();
 m.clock.elapsed=K.boundary(m)-1;
 M.advanceAim(m,1);
 const copy=structuredClone(m);
 assert(M.setBreakLineup(copy,1,[5,6,2,3,4],F.forms['Laag blok']));
 M.autoSub(m,0);M.autoSub(copy,0);
 assert.deepEqual(copy.on[0],m.on[0]);
 assert.deepEqual(copy.pending21[0],m.pending21[0]);
});

test('geduwde verdediger kost geen cijfer, een eigen schot in eigen goal wel',()=>{
 const neutral=S.grade21({},90);
 assert.equal(S.grade21({ownGoals:1,pushed22:1},90),neutral);
 assert(S.grade21({ownGoals:1},90)<neutral);
 assert.equal(S.grade21({ownGoals:2,pushed22:1},90),S.grade21({ownGoals:1},90));
 assert.equal(S.grade21({viaOpponent11:800,xg21:800},90),neutral);
});

// Fixed physical positions. The digests below and the saved action in pushed242X.json
// are from 2.42X, before the change of credit. No synthetic ball-contact records.
function position({teams=[t.c0,t.c1],side=0,own=false,sub=false,x=480,y=240,ball=600,mate,def}={}){
 const m=M.createMatch(...teams,{seed:123,perHalf:6,first:side});
 m.recordReplays=true;m.kick=false;
 if(sub)assert(M.substitute(m,side,0,5));
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40});
 const left=side!==Number(own);
 for(const [i,point] of [[5*side,[x,y]],[10,[ball,y]],[5*side+1,mate],[5*(1-side),def]]){
  if(point)Object.assign(m.board[i],{x:left?840-point[0]:point[0],y:point[1]});
 }
 return {m,shot:{slot:side*5,angle:left?Math.PI:0,power:1}};
}

function finishShot(m,engine=M){
 const hits=[];
 while(m.phase==='rolling')engine.tick(m,(kind,a,b)=>{
  if(kind==='disc'&&(a.side===-1||b.side===-1)){
   const d=a.side===-1?b:a;
   hits.push(5*d.side+d.slot);
  }
 });
 assert.equal(m.goals.length,1);
 const replay=R.load21({film21:R.pack21(m)}).shots20[0];
 assert.equal(R.replayFrames(replay).goal,m.goals[0].side);
 return hits;
}

function goalTest(options,contacts,digest,{mateScores=false,creator}={}){
 const {m,shot}=position(options),side=m.turn,index=m.on[side][0],own=!!options.own;
 assert(M.shoot(m,shot));
 assert.deepEqual(m.tracking.shooter42,[side,index]);
 const saved=JSON.parse(JSON.stringify(m));
 assert.deepEqual(finishShot(m),contacts);
 assert.deepEqual(finishShot(saved,round.core_match),contacts);
 assert.equal(m.lastShot.digest23,digest);
 assert.equal(saved.lastShot.digest23,digest);
 assert.deepEqual(saved.goals,m.goals);
 assert.deepEqual(saved.playerEvents,m.playerEvents);
 const a=m.actions20[0],g=m.goals[0],v=m.playerEvents[side][index];
 const finisher=mateScores?1:index;
 assert.equal(g.player,m.teams[side].roster[finisher].name);
 assert.equal(m.lastShot.player,m.teams[side].roster[index].name);
 assert.equal(a.scorer346,mateScores?1:undefined);
 assert.equal(g.side,own?1-side:side);
 assert.equal(g.own,own);
 assert.equal(!!g.pushed22,false);
 assert.equal(a.actor,index);
 assert.equal(a.converted,!own);
 assert.equal(a.ownGoal22,own);
 assert.equal(!!a.assist,creator!=null);
 assert.equal(a.creator,creator);
 if(!own){
  assert(a.on&&a.attack);
  assert.deepEqual(m.stats[side].slice(2,5),[1,1,0]);
  assert.equal(v.target21,1);
 }
 for(const s of [0,1])for(const [i,r] of Object.entries(m.playerEvents[s])){
  const starter=s===side&&+i===index;
  assert.equal(r.goals,+(s===side&&+i===finisher&&!own));
  assert.equal(r.ownGoals,+(starter&&own));
  assert.equal(r.pushed22||0,0);
  assert.equal(r.assists21||0,+(s===side&&+i===creator));
 }
 return m;
}

const push={def:[540,240]},pass={x:450,ball:550};

test('laatste eigen balcontact geeft de goal, ook bij een duw, en de poging blijft van de starter',()=>{
 goalTest({def:[780,204]},[0,5],2134829416);
 goalTest({def:[760,372],y:336},[0,5],2463733892);
 const m=goalTest(push,[5],848479293);
 assert(m.actions20[0].detail23[4]&128); // the physical push was still observed
 assert.equal(m.playerEvents[0][0].direct,0);
 assert.equal(S.grade21(m.playerEvents[1][0],90),S.grade21({},90));
 goalTest({mate:[540,240]},[1],1128601959,{mateScores:true});
 goalTest({side:1,sub:true,mate:[540,240]},[6],736951078,{mateScores:true});
});

test('alleen de starter van de eigen beurt maakt een eigen doelpunt, ook na wissel of via de tegenstander',()=>{
 goalTest({own:true,def:[70,240]},[0],11650558);
 goalTest({own:true,side:1,sub:true,mate:[540,240]},[6],737265947);
 goalTest({...pass,own:true,mate:[665,241]},[0,1,0],1785489895);
 for(const side of [0,1]){
  const m=goalTest({...push,own:true,side,sub:true},[5*(1-side)],side?933706941:70189050);
  assert(m.actions20[0].bad);
  assert(S.grade21(m.playerEvents[side][5],90)<S.grade21({},90));
  assert.equal(S.grade21(m.playerEvents[1-side][0],90),S.grade21({},90));
 }
});

test('aangever en afmaker na een of meer kaatsen, een wissel of een afbuiging',()=>{
 goalTest({mate:[780,204]},[0,1],1263074610,{mateScores:true,creator:0});
 goalTest({...pass,mate:[665,241]},[0,1,0],758763438,{creator:1});
 goalTest({...pass,mate:[635,249]},[0,1,0,8,9],784334563,{creator:1});
 goalTest({...pass,mate:[690,241],side:1,sub:true},[5,6,5],2082877287,{creator:1});
 // Alleen de laatste ononderbroken combinatie telt.
 goalTest({...pass,mate:[590,241]},[0,1,0,1],1062829203,{mateScores:true,creator:0});
 goalTest({...pass,mate:[590,262]},[0,1,7,0],2572032122);
});

test('echte AI-keuze en dezelfde handmatige invoer geven dezelfde duw, registratie en fysica',()=>{
 const {m}=position(push),manual=structuredClone(m);
 const action=A.direct13(m),{slot,power,angle}=action;
 assert.equal(slot,0);
 assert(M.shoot(m,action));assert(M.shoot(manual,{slot,power,angle}));
 assert.deepEqual(finishShot(m),[5]);
 assert.deepEqual(finishShot(manual),[5]);
 assert.deepEqual(manual.lastShot.digest23,m.lastShot.digest23);
 assert.deepEqual(manual.goals,m.goals);
 assert.deepEqual(manual.stats,m.stats);
 assert.deepEqual(manual.playerEvents,m.playerEvents);
 assert.equal(m.goals[0].player,m.lastShot.player);
 assert.equal(m.goals[0].own,false);
});

const previous=JSON.parse(readFileSync(new URL('./pushed242X.json',import.meta.url)));
function commitOne(w,f,teams,m){
 while(m.phase!=='done'){
  if(m.phase==='break')M.resumeHalf(m);
  M.advanceAim(m,K.turnLimit(m));
 }
 assert(C.commitMatch(w,f,m.score,m.winner,m,null,teams));
 assert(!C.commitMatch(w,f,m.score,m.winner,m,null,teams));
 assert.deepEqual(f.sc,m.score);
 assert.deepEqual(f.goals,m.goals);
 assert.equal(R.replayFrames(R.load21(f).shots20[0]).goal,f.goals[0].side);
 return w.globe20.leaders['league/'+f.code];
}

test('competitie en loopbaan tellen de schutter en eventuele assistgever precies eenmaal',()=>{
 const base=C.createWorld('c0',123);
 for(const kind of ['duw','eigen','assist','archief']){
  const w=kind==='archief'?oudeBeginstand(123):structuredClone(base),f=w.fixtures.find(x=>x.type==='league'&&x.h===previous.h&&x.a===previous.a);
  const teams=[w.teams[f.h],w.teams[f.a]],p=teams[1].roster[0],[actor,mate]=teams[0].roster;
  const legacy=kind==='archief',own=kind==='eigen',assist=kind==='assist';
  const {m,shot}=position({teams,own,...(assist?{...pass,mate:[665,241]}:push)});
  assert(M.shoot(m,shot));
  M.tick(m);
  assert.equal(m.phase,'rolling');
  // Restore the actual X tracking state including the original xG samples.
  if(legacy){
   m.tracking=structuredClone(previous.afterTick);
   // A modern shot with the archived tracking state has two extra plans.
   // Verify them, then restore the historical input before completing it.
   const modern=JSON.parse(JSON.stringify(m));
   finishShot(modern);
   const expanded=structuredClone(previous.film21);
   expanded[0][0].plans49=m.active21.map(v=>({points:v.points,name:v.name||main.core_formations.label21(v.points)}));
   assert.deepEqual(JSON.parse(JSON.stringify(R.pack21(modern))),expanded);
   delete m.currentShot.plans49;
  }
  const loaded=JSON.parse(JSON.stringify(m));
  finishShot(loaded);
  if(legacy){
   // Compare to an actual saved action, including statistics of the pushed defender.
   for(const k of ['expected','stats','goals','play20','actions20','playerEvents'])
    assert.deepEqual(JSON.parse(JSON.stringify(loaded[k])),previous[k],k);
   assert.deepEqual(JSON.parse(JSON.stringify(R.pack21(loaded))),previous.film21);
  }
  const leaders=commitOne(w,f,teams,loaded);
  assert.deepEqual(f.sc,own?[0,1]:[1,0]);
  assert.equal(f.goals[0].player,legacy?p.name:actor.name);
  assert.equal(!!f.goals[0].pushed22,legacy);
  assert.equal(f.goals[0].own,legacy||own);
  assert.equal(p.measured.club.ownGoals,+legacy);
  assert.equal(p.measured.club.pushed22||0,+legacy);
  assert.equal(p.life20.detail21[0][25],+legacy);
  assert.equal(p.life20.goals,0);
  assert.equal(p.seasonStats.goals,0);
  const goal=+(assist||kind==='duw');
  assert.equal(actor.measured.club.ownGoals,+own);
  assert.equal(actor.life20.detail21[0][25],+own);
  assert.equal(actor.measured.club.goals,goal);
  assert.equal(actor.life20.goals,goal);
  assert.equal(actor.seasonStats.goals,goal);
  assert.equal(actor.life20.assists21||0,0);
  assert.equal(mate.life20.assists21||0,+assist);
  assert.equal(mate.life20.detail21[0][7],+assist);
  assert.deepEqual(f.summary23[3].map(r=>r.slice(2)),[[+own,+assist],[+legacy,0]]);
  assert.deepEqual(leaders,goal?{[actor.id]:[actor.name,1,teams[0].id]}:{});
 }
});
