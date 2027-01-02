import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {core_formations:F,world_career:C,world_competitions:T,core_match:M,core_clock:K}=await engine();
const {world_lineups:L}=await engine('ui/game.js','ui/month.js');
const unique=[[.115,.49],[.23,.14],[.25,.84],[.45,.29],[.43,.68]];
test('04-01/05 · dezelfde vijf bij thuis, uit en andere speelrichting, per schijf getoetst',()=>{
 const w=C.createWorld('c0',23903),club=w.teams.c0;
 const players=[2,4,0,6,3].map(i=>club.roster[i]),ids=players.map(p=>p.id);
 L.saveShape(w,'Flank',unique,players);
 const original=structuredClone(w.formationBook);
 const worst=[0,0,0,0,0];
 let n=0;
 for(const [name,points] of Object.entries({...F.forms,...L.ownShapes(w)})){
  for(const s of [0,1]){
   const f=T.fixture(w,w.day,s?'c1':'c0',s?'c0':'c1','friendly','');
   f.start17={club:'c0',name,points,ids};
   const m=C.matchFor(w,f);
   assert.equal(m.active21[s].name,name);
   assert.deepEqual(m.active21[s].points,points);
   for(const [i,[x,y]] of points.entries()){
    const k=5*s+i,p=m.board[k];
    assert.equal(M.active(m,k).id,ids[i]);
    const measured=[s?840-p.x:p.x,s?480-p.y:p.y];
    for(const vertical of [false,true]){
     const [a,b]=vertical?[measured[1],420-measured[0]]:measured;
     const [u,v]=vertical?[y*480,420-x*840]:[x*840,y*480];
     worst[i]=Math.max(worst[i],Math.hypot(a-u,b-v));
     n++;
    }
   }
   delete f.start17;
  }
 }
 console.log({n,worst});
 assert(worst.every(x=>x<1e-10));
 for(const slot of [0,1,2]){
  club.formation=structuredClone(unique);club.shapeName22='Flank';
  assert.ok(L.saveLineup(club,slot,players));
  club.formation=F.forms.Balans;club.shapeName22='Balans';club.roster.reverse();
  assert.equal(L.useLineup(club,slot,w.day).replaced,0);
  assert.deepEqual(club.roster.slice(0,5).map(p=>p.id),ids);
  assert.deepEqual(club.formation,unique);
 }
 assert.deepEqual(w.formationBook,original);
});
test('04-08/09 · ongeldige aftrap, opslag, wissel, geldige goal, rust en terugname',()=>{
 const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
 let m=M.createMatch(teams.c0,teams.c1,{seed:123,first:0,perHalf:6});
 m.recordReplays=true;
 const before=structuredClone(m.board);
 assert.ok(F.plan21(m,1,unique,'Flank'));
 assert.deepEqual(m.board,before);
 assert.ok(F.plan21(m,1,null));assert.equal(m.pending21[1],null);
 assert.deepEqual(m.board,before);
 assert.ok(M.shoot(m,{slot:2,power:1,angle:-.7203651944537105}));
 assert.ok(F.plan21(m,1,unique,'Flank'));
 while(m.phase==='rolling')M.tick(m);
 assert.equal(m.lastShot.goal,0);
 assert.equal(m.lastShot.valid,false);
 assert.equal(m.pending21[1].name,'Flank');
 assert.notDeepEqual(m.active21[1].points,unique);
 m=JSON.parse(JSON.stringify(m));
 const xy=()=>m.board.map(({x,y})=>[x,y]),same=xy();
 assert(M.substitute(m,1,1,5));assert.deepEqual(xy(),same);
 assert.equal(m.pending21[1].name,'Flank');
 assert.ok(M.shoot(m,{slot:5,power:.1,angle:0}));
 while(m.phase==='rolling')M.tick(m);
 assert.equal(m.kick,false);
 assert.ok(M.shoot(m,{slot:0,power:.1,angle:0}));
 // Testfixture for a legal goal using the real line crossing and restart.
 Object.assign(m.board[10],{x:840+m.board[10].r-.25,y:240,vx:150,vy:0});
 while(m.phase==='rolling')M.tick(m);
 assert.equal(m.lastShot.valid,true);
 assert.equal(m.active21[1].name,'Flank');
 assert.deepEqual(m.active21[1].points,unique);
 assert.equal(m.pending21[1],null);
 const after=xy();
 m.clock.elapsed=K.boundary(m)-1;M.advanceAim(m,1);
 assert.equal(m.phase,'break');
 m=JSON.parse(JSON.stringify(m));M.resumeHalf(m);
 assert.equal(m.half,2);assert.equal(m.active21[1].name,'Flank');
 assert.deepEqual(xy().slice(5,10),after.slice(5,10));
 assert.equal(m.on[1][1],5);
});

test('04-07/18 · doorloop via de lange band met een andere schutter en zonder specialist',async()=>{
 const {ui_tactic_library:library}=await engine('ui/game.js','ui/app.js');
 const w=C.createWorld('c0',23903),club=w.teams.c0;
 const plan=[[.112,.48],[240/840,113/480],[285/840,53/480],[.27,.84],[.45,.65]];
 const ps=club.roster.slice(0,5),spare=club.roster[5];
 L.saveShape(w,'Overloop',plan,ps);
 const variants={basis:ps,wissel:[ps[0],ps[2],ps[1],ps[3],ps[4]],afwezig:[ps[0],spare,...ps.slice(2)]};
 const available=club.roster.filter(p=>p!==ps[1]);
 const missing=L.lineupFor(w,'Overloop',available);
 assert.equal(missing.missing,1);
 for(const i of [0,2,3,4])assert.equal(missing.players[i],ps[i]);
 function act(m,slot,deg,power){
  const events=[];
  assert.ok(M.shoot(m,{slot,power,angle:deg*Math.PI/180}));
  while(m.phase==='rolling')M.tick(m,(type,p,q)=>{
   if(type==='rail'||type==='disc')events.push([type,p.side,p.slot,q?.side,q?.slot,Math.round(p.x),Math.round(p.y)]);
  });
  return events;
 }
 for(const against of ['Compact','Breed'])for(const [version,five] of Object.entries(variants)){
  const team={...club,roster:[...five,...available.filter(p=>!five.includes(p))],formation:plan};
  const source=M.createMatch(team,{...w.teams.c1,formation:F.forms[against]},{seed:23903,first:0,perHalf:20});
  const direct=act(structuredClone(source),1,-62,1);
  assert.deepEqual(direct[0].slice(0,5),['disc',0,1,0,2]);
  let previous;
  for(const idea of ['compact','breed','druk','counter','schutter','band']){
   const {points,idea:received}=library.readCode(library.share(plan,idea));
   assert.equal(received,idea);
   const m=M.createMatch({...team,formation:points},{...w.teams.c1,formation:F.forms[against]},{seed:23903,first:0,perHalf:20});
   assert.equal(M.active(m,1).id,five[1].id);
   if(version==='afwezig')assert.ok(!m.teams[0].roster.some(p=>p.id===ps[1].id));
   act(m,2,0,.4);
   act(m,5,50,.12);
   const trace=act(m,1,-62,1);
   assert.deepEqual(trace[0].slice(0,3),['rail',0,1]);
   assert.deepEqual(trace[1].slice(0,5),['disc',0,1,-1,10]);
   if(previous)assert.deepEqual(m,previous);
   else console.log(against,version,M.active(m,1).name,trace.slice(0,2).map(t=>t.slice(-2)));
   previous=m;
  }
 }
});
