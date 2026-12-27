import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_competitions:K,world_career:C}=await engine();
// Reconstructed point sums, not the original fixtures. One unit = 1/20.
function schedule(country,year,cl,el,co){
 const w={year,teams:{},euroGroups:[[['a','b']],[['e']],[['c']]],fixtures:[]};
 for(const id of ['a','b','e','c','x'])w.teams[id]={country:id==='x'?'België':country};
 function games(h,code,results){
  results.forEach((v,stage)=>w.fixtures.push({type:'euro',code,stage,h,a:'x',sc:[v,1],
   winner:stage===5?h:undefined}));
 }
 // The two Champions League clubs also earn four entry points.
 games('a','0',cl.slice(0,3));games('b','0',cl.slice(3));games('e','1',el);games('c','2',co);
 return w;
}
for(const [country,year,units,cl,el,co] of [
 ['Duitsland',5,307,[2,1,0,2,1,0],[0,0,0],[2,2,2,2,2,1]],
 ['Frankrijk',5,181,[2,0,0,2,0,0],[0,0,0],[2,1,0]],
 ['Spanje',9,561,[2,2,2,2,2,1],[2,2,2,2,0,1],[2,2,2,2,0,1]],
 ['Frankrijk',10,233,[2,1,0,2,1,0],[1,0,0],[2,1,0]]
])test(country+' S'+year+' · halve duizendste omhoog en volgorde onafhankelijk',()=>{
 const w=schedule(country,year,cl,el,co),correct=Math.floor((units*50+2)/4)/1000;
 assert.equal(K.europeContribution(w)[country],correct);
 w.fixtures.reverse();assert.equal(K.europeContribution(w)[country],correct);
});
test('Vijf bijdragen, CL-grenzen, recentste jaar en een reproduceerbaar lot bij volledig gelijke stand',()=>{
 const names=Object.keys(K.initialCo);
 const co=Array.from({length:6},()=>Object.fromEntries(names.map(c=>[c,1.001])));
 co[0].België=500;
 const w={year:8,seed:23901,co};
 const order=()=>K.ranking(w).map(r=>r.country);
 const tie=order();
 assert.deepEqual(order(),tie);assert.equal(K.ranking(w)[0].points,5.005);
 assert.notDeepEqual(order(),K.ranking({...w,seed:397}).map(r=>r.country));
 for(const cut of [2,6]){
  const lower=tie[cut];
  co[5][lower]=1.002;assert.equal(order()[0],lower);
  co[1][lower]=1;assert.equal(order()[0],lower);
  co[1][lower]=.999;assert.equal(order().at(-1),lower);
  assert.equal(K.slots[cut-1][0],K.slots[cut][0]+1);
  co[1][lower]=co[5][lower]=1.001;
 }
});
test('Een bestaande ticketlijst en oude bijdragen blijven onaangeraakt bij een projectie',async()=>{
 const w=C.createWorld(null,23901);
 w.co[2].Frankrijk=2.262;w.year=7;
 w.entries=[['c0'],[],[]];w.euOrder11=Object.keys(K.initialCo);
 const copy=structuredClone(w);
 const UI=(await engine('ui/game.js','world/lineups.js')).ui_competition_guide;
 assert.match(UI.coefficients(w),/2,262/);
 assert.deepEqual(w,copy);
});

function season44(){
 const w=C.createWorld(null,23901);
 for(const country in K.initialCo){
  w.pyramid[country]=Array.from({length:5},(_,i)=>K.division(w,country,i));
  w.winners[country]=w.pyramid[country][0][0];
 }
 return w;
}
test('De derde en zevende plaats veranderen bij een duizendste het echte deelnemersveld, pas in de juiste cyclus',()=>{
 for(const cut of [2,6]){
  const w=season44(),country=Object.keys(K.initialCo);
  w.year=5;
  w.co=Array.from({length:5},()=>Object.fromEntries(country.map((c,i)=>[c,8-i])));
  const a=country[cut-1],b=country[cut];
  for(const entry of w.co)entry[b]=entry[a];
  w.co[4][b]-=.001;
  const count=groups=>groups[0].filter(id=>w.teams[id].country===b).length;
  const current=K.qualifying28(w);
  assert.equal(count(current),cut===2?2:1);
  w.co[4][b]+=.002;
  const next=K.qualifying28(w);
  assert.equal(count(next),count(current)+1);
  assert.equal(new Set(next.flat()).size,32);
  K.updateEurope(w);
  assert.deepEqual(w.entries,next);
  const closed=structuredClone(w.entries);
  w.year++;w.co[4][b]-=.002;
  assert.equal(count(K.qualifying28(w)),count(current));
  assert.deepEqual(w.entries,closed);
 }
});
test('Gelijktijdige uitsluiting van kampioen en nummer twee laat per verschoven Europees ticket één juiste herkomst zien',()=>{
 const w=season44(),country='Engeland',group=w.pyramid[country][0];
 const previous=K.qualifying28(w);
 for(const id of group.slice(0,2))w.teams[id].licence={action:'drop'};
 const expect=K.qualifying28(w);
 assert.equal(new Set(expect.flat()).size,32);
 assert.equal((w.placements11||[]).length,0);
 K.updateEurope(w);
 assert.deepEqual(w.entries,expect);
 const shifts=(w.placements11||[]).filter(r=>r.country===country);
 console.log('Doorschuivers',shifts.map(r=>[w.teams[r.id].name,w.teams[r.source]?.name]));
 for(let i=0;i<3;i++){
  const entrants=expect[i].filter(id=>!previous[i].includes(id));
  const outgoing=previous[i].filter(id=>!expect[i].includes(id));
  assert.deepEqual(entrants.map(id=>shifts.find(r=>r.id===id)?.source),outgoing);
 }
 const last=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,{division:t.division,place:w.pyramid[t.country][t.division].indexOf(t.id)+1}]));
 w.history.unshift({year:1,clubs:last,winners:w.winners});w.year++;K.setupSeason(w);
 w.day=17;
 const club=w.teams[expect[0].find(id=>w.teams[id].country==='Nederland')];
 club.roster.length=4;
 const saved=JSON.parse(JSON.stringify(w));
 for(const state of [w,saved]){
  K.registration22(state);
  assert.equal(state.placements11.filter(r=>r.country===country&&r.reason.includes('voor ')).length,shifts.length);
  assert.equal(new Set(state.entries.flat()).size,32);
  assert(!state.entries.flat().includes(club.id));
 }
 assert.deepEqual(saved.entries,w.entries);
});
