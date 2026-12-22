import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const main=await engine(),round=await engine('world/game-round.js'),ui=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_opposition:O,core_match:M,core_formations:F,core_strategy:G,
 world_season_record:archive,core_clock:K,core_ai:A}=main;
const ids=['c0','c1','c2','c3'];
const sample=()=>C.createWorld(ids[0],123,ids);
const grid=points=>points.map(([x,y])=>Math.round(x*140)*100+Math.round(y*80)).sort((a,b)=>a-b);
function result(day,h='c0',a='c1'){
 return {day,h,a,sc:[1,2],stats:[[15,13,6,3,3,0,9],[14,12,7,5,2,1,1]],
  summary23:[[],['Privénaam','Breed'],null,[],[grid(F.forms.Compact),grid(F.forms.Breed)]]};
}

test('dezelfde zes openbare metingen uit de kalender en beide archieven, geen duels van vandaag',()=>{
 const w={year:2,day:9,fixtures:[result(9),result(10),{...result(8),forfeit14:{}},result(4),
  {...result(5),stats:null},{...result(6),sc:null},result(7,'c1','c0'),{...result(3),summary23:null}],
  history:[{year:1,reports:[result(55),result(35)],scores:[archive.compactResult(result(67)),archive.compactResult(result(40))]}]};
 const before=structuredClone(w),r=O.report(w,'c0');
 assert.deepEqual(w,before);
 assert.deepEqual(r.rows.map(x=>x.day),[7,4,3,67,55,40]);
 assert.deepEqual([r.rows[0].gf,r.rows[0].ga,r.rows[0].banks,r.rows[0].against],[2,1,1,3]);
 assert.equal(r.summary.starts.length,5);
 assert.equal(r.rows[2].points,null);
 assert(!JSON.stringify(r).includes('Privénaam'));
 assert.deepEqual(ui.world_opposition.report(w,'c0'),r);
 const cup={round:3,games:[1,2,3,4].map(round=>({...result(round),day:undefined,round}))};
 assert.deepEqual(O.report(cup,'c1').rows.map(x=>x.day),[2,1]);
 assert.equal(O.report(cup,'c3').summary,null);
});

test('alleen de gespeelde aftrap wordt gemeten, ook bij overslaan en een verlopen eerste beurt',()=>{
 const {teams}=sample();
 for(const kind of ['shot','skip','timeout']){
  const m=M.createMatch(teams.c0,teams.c1,{seed:12,first:0});
  M.setupCoaches(m,[]);
  const actual=m.active21.map(v=>grid(v.points));
  assert.equal(m.openingGrid,undefined);
  F.plan21(m,1,F.forms.Pressie);
  if(kind==='shot')assert(M.shoot(m,{slot:3,power:.6,angle:.4}));
  if(kind==='skip')assert(M.shoot(m,{skip21:true}));
  if(kind==='timeout')M.advanceAim(m,K.turnLimit(m));
  assert.deepEqual(m.openingGrid,actual);
  while(m.phase==='rolling')M.tick(m);
  M.resetBoard(m);
  assert.deepEqual(m.openingGrid,actual);
 }
});

test('AI tegen AI en tegen de speler gebruikt dezelfde bronnen, ook in een verkort verslag',()=>{
 const w=sample();
 w.perHalf=6;
 const day=w.fixtures[0].day;
 w.day=day;
 for(const f of w.fixtures.filter(f=>f.day===day)){
  assert(!C.matchFor(w,f).opposition);
  C.simulateFixture(w,f);
  assert(f.sc&&f.summary23[4]);
 }
 assert.equal(O.report(w,w.club).summary,null);
 w.day=w.fixtures[2].day;
 for(const f of w.fixtures.filter(f=>f.day===w.day)){
  const m=C.matchFor(w,f);
  const expected=[f.h,f.a].map(id=>ui.world_opposition.report(w,id).summary);
  assert.deepEqual(m.opposition,expected);
  assert(expected.every(r=>r.games===1&&r.starts.length===1));
  assert.deepEqual(ui.world_career.matchFor(structuredClone(w),f).active21,m.active21);
  const replay=JSON.parse(JSON.stringify(m));
  for(let s=0;s<2;s++){
   const plan=G.gamePlan(m,s,true);
   assert(plan.preparation>0);
   assert.deepEqual(round.core_strategy.gamePlan(replay,s,true),plan);
   if(m.teams[s].id===w.club)assert.deepEqual(m.active21[s].points,F.teamForm(w.teams[w.club]));
   else assert(m.open18[s]);
  }
  assert.deepEqual(round.core_ai.direct13(replay),A.direct13(m));
 }
});

test('eerdere metingen veranderen de afweging, het zichtbare spel verdringt de inschatting',()=>{
 const w=sample(),f=w.fixtures.find(g=>g.h!=='c0'&&g.a!=='c0');
 w.day=f.day=31;
 const g=result(20,f.h,f.a);
 w.fixtures.push(g);
 const m=C.matchFor(w,f),copy=structuredClone(m);
 const s=1,plan=G.gamePlan(m,s,true);
 delete copy.opposition;
 assert(plan.banks>G.gamePlan(copy,s,true).banks);
 assert.notEqual(plan.pressure,G.gamePlan(copy,s,true).pressure);
 const hidden=structuredClone(w);
 hidden.teams[f.h].formation=F.forms['Alles vooruit'];
 hidden.teams[f.h].roster.reverse();
 hidden.fixtures.push(result(31,f.h,f.a),result(32,f.a,f.h));
 const x=C.matchFor(hidden,f);
 assert.deepEqual(x.opposition,m.opposition);
 assert.deepEqual(x.active21[s],m.active21[s]);
 assert.deepEqual(x.active21[0],F.adapt21(x,0,true));
 for(const b of [m,copy]){
  b.kick=false;b.count=20;
  b.play20=[Array.from({length:10},()=>[false,true,1]),[]];
 }
 assert.deepEqual(G.gamePlan(m,s),G.gamePlan(copy,s));
 assert.deepEqual(A.direct13(m),A.direct13(copy));
});

test('dezelfde statistieken met andere zichtbare startposities kunnen andere dekking opleveren',()=>{
 const w=sample(),f=w.fixtures.find(g=>g.h!=='c0'&&g.a!=='c0');
 w.day=f.day=25;
 const fresh=M.createMatch(...C.matchTeams(w,f),{seed:123,first:1});
 const past={day:25,year:1,fixtures:[result(10,f.h,f.a),result(14,f.h,f.a),result(19,f.h,f.a)]};
 const alternatives=structuredClone(past);
 for(const g of alternatives.fixtures)g.summary23[4][0]=grid(F.forms['Alles vooruit']);
 // Compare before selecting either opening. Individual coaches may keep
 // their preferred system against both opponents.
 const changed=[];
 for(let i=0;i<12;i++){
  const a=structuredClone(fresh);
  a.teams[1].boss20={id:'trainer'+i};
  const b=structuredClone(a);
  O.prepare(a,past,f);O.prepare(b,alternatives,f);
  assert.deepEqual(G.gamePlan(a,1,true),G.gamePlan(b,1,true));
  assert.deepEqual(F.adapt21(a,0,true),F.adapt21(b,0,true));
  changed.push(!F.same18(F.adapt21(a,1,true).points,F.adapt21(b,1,true).points));
 }
 assert(changed.some(Boolean));
});
