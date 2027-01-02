import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const lib=await engine();
const worker=await engine('world/game-round.js');
const {core_ai:A,core_match:M,core_players:P,core_clock:K,world_career:C,world_competitions:T}=lib;
const w=C.createWorld(null,23901);
const fixture=(h='c103',a='c32')=>C.matchFor(w,T.fixture(w,0,h,a,'friendly','Niveau'));
const base=fixture();
const copy=structuredClone;
function solo(m){
 return M.createMatch(...m.teams,{seed:m.seed,first:m.first,perHalf:m.perHalf,public41:m.public41});
}
function line(team,other,far=false){
 const m=M.createMatch(team,other,{first:0,perHalf:20,seed:23901});
 m.kick=false;
 const positions=[[far?75:240,240],[50,60],[120,60],[50,420],[120,420],[640,150],[640,330],[480,420],[600,60],[750,420],[far?600:430,240]];
 m.board.forEach((v,i)=>{[v.x,v.y]=positions[i]});
 return m;
}
function state(m){
 return {board:m.board,clock:m.clock,score:m.score,phase:m.phase,turn:m.turn,count:m.count,on:m.on,fit:m.teams.map(t=>t.roster.map(p=>p.fit))};
}
function play(m,action,api=M){
 assert.ok(api.shoot(m,action));
 const speed=Math.hypot(m.board[action.slot].vx,m.board[action.slot].vy);
 while(m.phase==='rolling')api.tick(m);
 return speed;
}
const fixed={slot:0,angle:0,power:1};
test('N-10 · identiteit en clubkleuren geven geen andere lancering, zicht of afwerking',()=>{
 const [real,mvv]=base.teams;
 const result=[];
 for(const [a,b] of [[real,mvv],[mvv,real]]){
  const m=line(a,b,true),renamed=copy(m);
  for(const [i,t] of renamed.teams.entries()){
   const rival=m.teams[1-i];
   t.name=rival.name;t.logo=rival.logo;
  }
  assert.notEqual(m.teams[0].name,renamed.teams[0].name);
  assert.notEqual(m.teams[0].logo,renamed.teams[0].logo);
  assert.deepEqual(A.computerShot(m),A.computerShot(renamed));
  // Keep the restart formation fixed too. It is drawn anew after the goal.
  const replace=(t,u)=>({...t,roster:u.roster,formation:u.formation,formSeed:u.formSeed});
  const swapped=line(replace(b,a),replace(a,b),true);
  assert.deepEqual(swapped.board,m.board);
  const a1=play(m,fixed);
  for(const x of [renamed,swapped]){
   assert.equal(play(x,fixed),a1);
   assert.deepEqual(state(x),state(m));
  }
  result.push([a.name,a1,m.score[0]]);
 }
 assert.ok(result[0][1]>result[1][1]);
 assert.equal(result[0][2],1);assert.equal(result[1][2],0);
 console.log('N-10',JSON.stringify(result));
});
test('N-05 · beide trainers proberen dezelfde vrije kans met hun eigen speler',()=>{
 for(const [a,b] of [base.teams,[...base.teams].reverse()]){
  const m=line(a,b);
  let on=0,net=0,attempt=0;
  for(let seed=23901;seed<23917;seed++){
   const x=copy(m);x.seed=seed;
   M.advanceAim(x,K.preparation(x));
   const move=A.computerShot(x),intended=copy(x);
   play(intended,move.intent);
   play(x,move);
   const r=x.actions20.at(-1);
   if(!x.score[0])console.log('N-05 afwijking',JSON.stringify({seed,move,goalIfExact:intended.score[0],ball:x.board[10]}));
   attempt+=+r.attack;on+=+r.on;net+=x.score[0];
  }
  console.log('N-05',a.name,JSON.stringify({attempt,on,net}));
  assert.ok(attempt&&on&&net);
 }
});
test('N-12 · dezelfde schijf, aftrap en invoertijd op vier routes, daarna vrije keuzes',()=>{
 for(const m of [base,fixture('c32','c103'),fixture('c23','c30'),fixture('c23','c2')]){
  const modes=[copy(m),solo(m),copy(m),solo(m)];
  const decision=[];
  const seconds=5;
  for(const [i,x] of modes.entries()){
   const {core_ai:ai,core_match:api,core_physics:ph}=i<2?lib:worker;
   assert.deepEqual(state(x),state(m));
   api.advanceAim(x,seconds*ph.HZ);
   const a=ai.computerShot(x);
   const free=copy(x);play(free,a,api);
   decision.push({slot:a.slot,angle:a.angle,power:a.power,ball:[free.board[10].x,free.board[10].y],score:free.score});
   play(x,{slot:m.turn*5+1,angle:m.turn?Math.PI-.106:-.106,power:.91},api);
   assert.deepEqual(state(x),state(modes[0]));
  }
  assert.deepEqual(decision.slice(0,2),decision.slice(2));
  console.log('N-12',m.teams[0].id,m.teams[1].id,JSON.stringify(decision.slice(0,2)));
 }
});
test('N-11 · trainerwissel bij dezelfde stukken, speelruimte, aftrap en inzet',()=>{
 const rows=[];
 for(const pair of [base.teams,fixture('c23','c30').teams]){
  for(const [level,rival] of [[50,50],[15,85],[85,15]]){
   const sides=copy(pair);
   for(const [s,t] of sides.entries()){
    const n=s?rival:level;
    t.manager=n;
    t.boss20.craft32=Object.fromEntries(Object.keys(t.staff20).map(k=>[k,n]));
   }
   const x=M.createMatch(...sides,{seed:23901,first:0,perHalf:20});
   assert.equal(x.teams[0].staff20.management,level);
   const plain=M.createMatch(...pair,{seed:23901,first:0,perHalf:20});
   assert.deepEqual(state(x),state(plain));
   assert.deepEqual(x.teams.map(t=>t.roster),plain.teams.map(t=>t.roster));
   const decisions=[];
   for(let j=0;j<6;j++){
    const t={};M.advanceAim(x,5*lib.core_physics.HZ);
    const a=A.computerShot(x,null,undefined,t),top=t.finalists[0];
    const speed=P.powerLimit(M.active(x,a.slot));
    const actual=play(x,a);
    assert.ok(Math.abs(speed*a.power-actual)<1e-8);
    const covered=x.board.slice(t.chosen.slot<5?0:5,t.chosen.slot<5?5:10).filter(p=>t.chosen.slot<5?p.x<210:p.x>630).length;
    decisions.push({covered,slot:a.slot,power:a.power,angle:a.angle,level:t.level,sight:t.sight,budget:t.budget,
     risk:top.risk?.avg,reply:top.reply?.type,follow:!!top.follow,type:a.type});
   }
   rows.push({team:pair[0].name,level,rival,decisions,score:x.score});
  }
  const ends=rows.slice(-3).map(r=>r.decisions[0]);
  assert.equal(new Set(ends.map(a=>a.sight)).size,1);
  assert.equal(new Set(ends.map(a=>a.level)).size,3);
 }
 console.log('N-11',JSON.stringify(rows));
});
test('N-01 · een geschorste aanvalsleider en een verhuurde ster leveren geen bereik of tijd',()=>{
 for(const why of ['verhuurd','geschorst']){
  const u=copy(w),team=u.teams.c103;
  const star=team.roster.find(p=>p.id===M.active(base,0).id);
  if(why==='verhuurd'){
   // Isolate match eligibility. A real request for this starter is rejected.
   // The contract is tested separately in cijfers49 and huurdeelname46.
   const employer=u.teams.c2;
   team.roster.splice(team.roster.indexOf(star),1);
   star.loan={owner:team.id,share:.75};
   employer.roster.push(star);
   assert.ok(!team.roster.includes(star));
  }else star.suspended20=17;
  const current=()=>{
   const m=C.matchFor(u,T.fixture(u,u.day,'c103','c32','friendly','Niveau'));
   const five=m.on[0].map((_,i)=>M.active(m,i));
   assert.ok(!m.teams[0].roster.some(p=>p.id===star.id));
   assert.equal(new Set(five.map(p=>p.id)).size,5);
   return {five:five.map(p=>p.id),speed:five.map(p=>P.powerLimit(p)),mass:five.map(P.bodyMass),time:K.fieldTicks(five,false)};
  };
  const without=current();
  Object.assign(star,{power:1,mass:1,stamina:1,aim:1});
  assert.deepEqual(current(),without);
  console.log('N-01',why,JSON.stringify(without));
 }
});
test('V-6.02, H-108 · publieke verwachting, actueel risico en schot van dezelfde speler',()=>{
 for(const team of [0,1])for(const golden of [false,true])for(const close of [false,true]){
  const m=line(base.teams[team],base.teams[1-team],true);
  m.ko=true;m.half=golden?3:2;
  if(close)m.clock.elapsed=K.boundary(m)-12;
  const samples=[];
  for(const [pub,score] of [[[1,99],[0,1]],[[99,1],[1,0]],[[1,99],[0,0]],[[99,1],[0,0]]]){
   const a=copy(m);a.public41=pub;a.score=score;
   const slot=0;
   const p=M.active(a,slot);
   assert.ok(M.shoot(a,{slot,angle:.054,power:.97}));
   const launch=copy(a.board);
   while(a.phase==='rolling')M.tick(a);
   // Rest between periods is real. Only a drawn game earns that recovery at 90 minutes.
   samples.push({launch,board:a.board,events:a.injuries21,effort:p.effort21,fit:p.fit,phase:a.phase,clock:a.clock});
  }
  for(const {fit,phase,...physics} of samples){
   const {fit:initial,phase:state,...before}=samples[0];
   assert.deepEqual(physics,before);
   if(phase===state)assert.equal(fit,initial);
   else {
    assert.ok(close);
    assert.deepEqual(new Set([phase,state]),new Set(['break','done']));
    assert.ok(phase==='break'?fit>initial:initial>fit);
   }
  }
  assert.deepEqual(samples[2],samples[3]);
  const b=copy(m);
  M.active(b,0).power=M.active(b,0).power>50?10:96;
  assert.ok(M.shoot(b,{slot:0,angle:.054,power:.97}));
  assert.notDeepEqual(b.board,samples[0].launch);
 }
});
