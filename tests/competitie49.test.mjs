import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_competitions:K,world_finance:F,world_season_record:Y,core_ai:A}=await engine();
const {ui_competition_guide:G}=await engine('ui/game.js','ui/career.js');
const sample=C.createWorld('c0',23903),c='Nederland';
const reload=w=>JSON.parse(JSON.stringify(w));
test('22-04 · gelijke punten, saldo en goals van drie clubs, onderlinge 4, 3 en 1 punt beslissen',()=>{
 const games=[['A','B',1,0],['B','C',2,1],['C','A',0,0],['A','D',2,1],['A','E',0,1],
  ['B','D',1,0],['B','E',0,0],['C','D',1,0],['C','E',1,0]].map(([h,a,i,j])=>({h,a,sc:[i,j]}));
 for(const order of ['CBADE','ABCDE','DEBAC']){
  const rows=K.table([...order],games.reverse(),{}).slice(0,3);
  assert.deepEqual(rows.map(x=>[x.id,x.pts,x.gf,x.ga]),[...('ABC')].map(id=>[id,7,3,2]));
 }
 const tied=K.table(['C','A'],[games.find(f=>f.h==='C'&&f.a==='A')],{});
 assert.ok(tied.every(x=>x.shared21!=null));
});
test('22-05/06 · simultane beslissingen op alle grenzen en pas daarna playoffs en Europese plaatsen',()=>{
 const w=structuredClone(sample);
 for(const f of w.fixtures){
  if(f.type==='league')f.sc=[0,0];
  if(f.type==='wait'){f.sc=[2,0];if(f.stage===1)f.winner=f.h}
 }
 w.day=146;
 K.domesticTies21(w);
 assert.equal(Object.keys(w.tie21).length,32);
 assert.ok(K.standings(w,c,0).every(r=>r.shared21!=null));
 assert.ok(!w.fixtures.some(f=>f.type==='playoff'));
 for(const day of [148,153,157]){
  w.day=day;
  const games=w.fixtures.filter(f=>f.tie21&&f.day===day);
  assert.equal(games.length,128);
  assert.equal(new Set(games.flatMap(f=>[f.h,f.a])).size,256);
  for(const f of games){
   if(f===games[0]&&day===157){
    C.simulateFixture(w,f,true);
    assert.ok(f.stats&&f.winner);
   }else{f.sc=[0,1];f.winner=f.a}
  }
  K.settle21(w);
  const known=w.fixtures.length;K.settle21(w);assert.equal(w.fixtures.length,known);
 }
 K.afterDomestic(w,157);
 assert.equal(w.fixtures.filter(f=>f.type==='playoff').length,32);
 const qualified=K.qualifying28(w);
 for(const [country,tiers] of Object.entries(w.pyramid)){
  for(let d=0;d<4;d++){
   const games=w.fixtures.filter(f=>f.tie21==='league:'+country+'/'+d&&f.day===157);
   assert.deepEqual(tiers[d],games.flatMap(f=>[f.winner,f.winner===f.h?f.a:f.h]));
   const po=w.fixtures.find(f=>f.type==='playoff'&&f.code===country&&f.stage===d);
   assert.deepEqual([po.h,po.a],[tiers[d][6],tiers[d+1][1]]);
   assert.ok(K.standings(w,country,d).every(r=>r.decided21&&r.shared21==null));
  }
  const slots=K.slots[K.ranking(w).findIndex(r=>r.country===country)][0];
  assert.deepEqual(new Set(qualified[0].filter(id=>w.teams[id].country===country)),new Set(tiers[0].slice(0,slots)));
 }
});
test('22-10 · een lage club en een eerstedivisionist in de loting, twee uitslagen, zelfde wedstrijdregels',()=>{
 const w=structuredClone(sample);
 w.day=17;K.registration22(w);w.day=18;F.saleDay9(w);
 for(const f of w.fixtures.filter(f=>f.type==='cup'&&f.day===18))C.commitMatch(w,f,[1,0],0);
 K.afterDomestic(w,18);
 const first=w.fixtures.find(f=>f.type==='cup'&&f.day===51&&
  Math.max(w.teams[f.h].division,w.teams[f.a].division)>=3&&Math.min(w.teams[f.h].division,w.teams[f.a].division)===0);
 assert.ok(first);w.day=51;w.perHalf=20;
 const table=C.matchFor(w,first);
 assert.equal(table.clock.regular,240*120);assert.ok(table.ko);
 const real=A.simulate(table);
 assert.ok([0,1].includes(real.winner));
 console.log('Bekerloting',w.teams[first.h].name,w.teams[first.a].name,real.score);
 for(const side of [0,1]){
  const branch=structuredClone(w),f=branch.fixtures.find(g=>g.id===first.id);
  for(const g of branch.fixtures.filter(x=>x.type==='cup'&&x.day===51)){
   const away=g===f&&side===1;g.winner=away?g.a:g.h;g.sc=away?[0,1]:[1,0];
  }
  K.afterDomestic(branch,51);
  const field=branch.fixtures.filter(g=>g.day===79&&g.type==='cup').flatMap(g=>[g.h,g.a]);
  assert.equal(field.filter(id=>id===f.winner).length,1);
  assert.ok(!field.includes(side?f.h:f.a));
 }
});
test('22-13/15 · dezelfde eindstand met weigering, gedwongen degradatie, faillissement, play-off en sportieve daling in beide volgorden',()=>{
 const build=reverse=>{
  const w=structuredClone(sample);
  for(const country of Object.keys(K.initialCo)){
   w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
   w.winners[country]=w.pyramid[country][0][0];
  }
  const [a,b,d,e]=w.pyramid[c];
  const game=K.fixture(w,161,a[6],b[1],'playoff',c,0,true);game.winner=game.a;game.sc=[0,2];
  const records=Y.clubSeasonRecords(w);
  for(const r of Object.values(records)){
   if(r.division>0&&r.place===1)r.next--;
   if(r.division<4&&r.place===8)r.next++;
  }
  records[a[6]].next=1;records[b[1]].next=0;
  let cases=[[a[2],'drop'],[b[0],'refuse'],[e[7],'bankrupt']];
  if(reverse){cases.reverse();w.teams=Object.fromEntries(Object.entries(w.teams).reverse())}
  for(const [id,action] of cases){
   w.teams[id].licence={year:2,action};
   if(action==='bankrupt')w.teams[id].pending22=true;
  }
  w.day=172;w.finished=true;
  K.reseat11(w,records);
  const ids=w.pyramid[c].flat();
  assert.equal(records[a[2]].next,1);
  assert.equal(records[b[0]].next,1);
  assert.equal(records[b[1]].next,0);
  assert.equal(records[e[7]].next,4);
  assert.equal(records[d[7]].next,3);
  const levels=[0,1,2,3,4].map(i=>K.division(w,c,i).sort());
  assert.deepEqual(levels.map(g=>g.length),[8,8,8,8,1]);
  assert.equal(new Set(levels.flat()).size,33);
  for(const id of ids)assert.equal(records[id].next,w.teams[id].division);
  const entries=K.qualifying28(w);
  for(const [id] of cases)assert.ok(!entries.flat().includes(id));
  assert.equal(new Set(entries.flat()).size,32);
  const names=g=>g.map(id=>w.teams[id].name);
  if(!reverse)console.log('Nederland',JSON.stringify({voor:w.pyramid[c].map(names),na:levels.map(names),europa:entries.map(g=>names(g.filter(id=>w.teams[id].country===c)))}));
  return {levels,entries,decisions:ids.map(id=>[id,records[id].sport42,records[id].next]).sort()};
 };
 assert.deepEqual(build(false),build(true));
});
test('22-16 · strafpunten −3, −2 en 1 na herladen, zonder dubbeltelling',()=>{
 let w=structuredClone(sample);
 const id=w.club,t=w.teams[id],row=()=>K.standings(w,c,0).find(r=>r.id===id);
 t.licence={year:w.year,points:3,action:'points'};
 assert.equal(row().pts,-3);
 for(const [day,score,expected] of [[27,0,-2],[34,1,1]]){
  w=reload(w);w.day=day;
  const f=w.fixtures.find(x=>x.type==='league'&&x.day===day&&[x.h,x.a].includes(id));
  const result=f.h===id?[score,0]:[0,score],winner=score?Number(f.h!==id):null;
  assert.ok(C.commitMatch(w,f,result,winner));
  assert.equal(C.commitMatch(w,f,result,winner),false);
  assert.deepEqual([row().pts,row().earned42,row().deduction],[expected,expected+3,3]);
 }
 w.year++;assert.equal(row().pts,4);
});
test('22-14 · de doorstart kan na een afwijzing toch zijn ingeschreven. Geen bewijs van later jaren lenen',()=>{
 let w=structuredClone(sample);
 const id='c271',h={year:3,clubs:{[id]:{division:4,next:4,admitted42:false,place:2}}};
 w.year=4;w.history=[h];w.day=16;
 const lines=()=>G.archiveLines49(w,h,id).join(' ');
 assert.match(lines(),/nog niet bevestigd/);
 w.day=17;K.registration22(w);w.registered42=w.year;
 assert.match(lines(),/Alsnog ingeschreven in S4 · Wachtkamer/);
 w=reload(w);w.year=5;
 assert.match(lines(),/Geen inschrijving/);
 w.history.unshift({year:4,clubs:{[id]:{division:4,next:3,place:2}}});
 assert.match(lines(),/Alsnog ingeschreven in S4 · Wachtkamer/);
 assert.equal(h.clubs[id].admitted42,false);
});
test('22-17/19 · geen toelating, een incompleet programma en feitelijke uitschakeling blijven onderscheiden na herladen',()=>{
 const w=structuredClone(sample),id='c33',t=w.teams[id];
 const involves=f=>[f.h,f.a].includes(id),note=w=>G.emptyProgramme49(w,w.teams[id]);
 const excluded=structuredClone(w);
 excluded.teams[id].roster.length=4;
 excluded.day=17;K.registration22(excluded);excluded.registered42=1;
 assert.ok(!excluded.fixtures.some(involves));
 assert.match(note(reload(excluded)),/Geen toelating/);
 w.day=17;K.registration22(w);w.registered42=1;
 const missing=structuredClone(w);
 missing.fixtures=missing.fixtures.filter(f=>!involves(f));
 assert.match(note(reload(missing)),/wachtprogramma ontbreekt/);
 const games=w.fixtures.filter(involves).filter(f=>f.type==='cup'||f.type==='wait').sort((a,b)=>a.day-b.day);
 assert.deepEqual(games.map(f=>f.day),[18,153,157]);
 for(const f of games){f.winner=f.h===id?f.a:f.h;f.sc=f.h===id?[0,1]:[1,0]}
 w.day=157;K.afterDomestic(w,157);
 const po=w.fixtures.find(f=>f.type==='playoff'&&involves(f));
 assert.equal(po.a,id);
 assert.equal(note(w),'');
 w.day=161;po.winner=po.h;po.sc=[3,0];
 assert.match(note(reload(w)),/Uitgeschakeld in de beker.*play-off is verloren/);
 for(const x of [reload(w),reload(missing)]){
  x.year++;K.setupSeason(x);x.day=17;K.registration22(x);
  assert.deepEqual(x.fixtures.filter(involves).map(f=>f.day),[18,153,157]);
  assert.equal(note(x),'');
 }
 const registered=structuredClone(sample);registered.day=17;K.registration22(registered);
 registered.day=18;const f=registered.fixtures.find(g=>g.type==='cup'&&involves(g));
 registered.teams[id].roster.length=4;
 const m=C.matchFor(registered,f);assert.ok(m.forfeit14);
 assert.ok(C.commitMatch(registered,f,m.score,m.winner,m));
 assert.ok(f.forfeit14.reason&&!f.stats&&!f.sales9&&!f.attendance);
 assert.ok(registered.fixtures.some(g=>g.type==='wait'&&involves(g)));
 console.log(t.name,'wel ingeschreven, daarna',f.forfeit14.reason);
});
test('22-08 · de uitleg volgt het echte schema ook zonder zevende club of bij een groot veld',()=>{
 const w=structuredClone(sample);
 const d4=K.division(w,c,3);
 w.teams[d4.at(-1)].pending22=w.teams[d4.at(-2)].pending22=true;
 const offer=()=>G.waitingRoom(w,c,()=>'<table></table>');
 assert.match(offer(),/geen nummer zeven/);
 for(const id of d4)delete w.teams[id].pending22;
 const add=id=>w.teams[id]={id,name:id,division:4,country:c};
 const plan=()=>{
  w.fixtures=w.fixtures.filter(f=>f.code!==c||!['cup','wait'].includes(f.type));
  K.waitSetup21(w,c);
 };
 add('reserve');plan();
 assert.match(offer(),/Iedereen speelt uit en thuis/);
 assert.equal(w.fixtures.filter(f=>f.type==='wait'&&f.code===c).length,6);
 for(let i=3;i<96;i++)add('club'+i);
 plan();
 assert.match(offer(),/Iedereen speelt één keer/);
 assert.equal(w.fixtures.filter(f=>f.type==='wait'&&f.code===c).length,96*95/2);
});
