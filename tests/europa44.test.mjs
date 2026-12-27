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
