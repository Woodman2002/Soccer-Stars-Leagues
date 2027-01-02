import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_competitions:K,world_career:C,world_licence:L,world_recruitment:R}=await engine();
const {ui_competition_guide:UI}=await engine('ui/game.js','world/lineups.js');
const seed=23901,base=C.createWorld('c0',seed);
const countries=K.ranking(base).map(x=>x.country),country=countries.at(-1);
for(const c of countries){
 base.pyramid[c]=Array.from({length:5},(_,i)=>K.division(base,c,i));
 base.winners[c]=base.pyramid[c][0][0];
}
function perCountry(w,c=country,entries=w.entries){
 return entries.map(xs=>xs.filter(id=>w.teams[id].country===c));
}
function next(w){
 const clubs={};
 for(const tiers of Object.values(w.pyramid))tiers.forEach((g,division)=>g.forEach((id,j)=>{
  clubs[id]={division,place:j+1,next:w.teams[id].division};
  if(w.teams[id].licence)clubs[id].licence={...w.teams[id].licence};
 }));
 const proposed=K.qualifying28(w);
 K.updateEurope(w);
 assert.deepEqual(w.entries,proposed);
 w.history.unshift({year:w.year,clubs,winners:w.winners});w.year++;
 K.setupSeason(w);
 w.day=17;
 return clubs;
}
function intact(w){
 assert.deepEqual(w.entries.map(g=>g.length),[16,8,8]);
 assert.equal(new Set(w.entries.flat()).size,32);
 for(const [k,g] of w.entries.entries()){
  assert.deepEqual(w.euroGroups[k].flat().sort(),g.slice().sort());
  const games=w.fixtures.filter(f=>f.type==='euro'&&f.code===String(k));
  for(const id of g)assert.equal(games.filter(f=>f.h===id||f.a===id).length,3,id);
 }
}
test('Alle acht coëfficiëntenplaatsen, bekerwinst binnen en buiten de CL, lagere divisies en geen winnaar',()=>{
 const w=structuredClone(base);
 let count=0;
 for(const [rank,c] of countries.entries()){
  const all=w.pyramid[c].flat(),n=rank<2?3:rank<6?2:1;
  for(const cup of [...all,null]){
   w.winners[c]=cup;
   const field=K.qualifying28(w);
   const cl=all.slice(0,n),el=cup&&!cl.includes(cup)?cup:all[n];
   const co=all.find(x=>!cl.includes(x)&&x!==el);
   assert.deepEqual(perCountry(w,c,field),[cl,[el],[co]]);
   assert.equal(new Set(field.flat()).size,32);
   count++;
   if(rank===7&&[all[0],all[1],all[3],all[8]].includes(cup))console.log('Laatste land',c,'bekerwinnaar op plaats',all.indexOf(cup)+1,'CL EL CC',perCountry(w,c,field).map(g=>g.map(x=>all.indexOf(x)+1)));
  }
 }
 console.log('Getoetst',count,'indelingen');
});
test('Alleen een geldige bekerwinnaar gaat voor. Dag 17 houdt de reeds verdiende aantallen en schuift in sportieve volgorde door',()=>{
 for(const [cup,fail,expected] of [[4,[4],[1,2,3]],[4,[1],[2,4,3]],[2,[1],[2,3,4]],[1,[1],[2,3,4]],[4,[1,4],[2,3,5]],[4,[2],[1,4,3]]]){
  const w=structuredClone(base),g=w.pyramid[country][0];
  w.winners[country]=g[cup-1];
  next(w);
  w.co.at(-1)[country]=100;
  for(const p of fail)w.teams[g[p-1]].roster.length=4;
  const copy=JSON.parse(JSON.stringify(w));
  delete copy.euOrder11;
  for(const x of [w,copy]){
   K.registration22(x);
   assert.deepEqual(perCountry(x),expected.map(k=>[g[k-1]]));
   intact(x);
  }
  assert.deepEqual(copy.entries,w.entries);
 }
});
for(const type of ['kampioen','bekerwinnaar','teruggetrokken'])test('Andere bond keurt op dag 17 een club af. Geen ticket via een doorstart als '+type,()=>{
 const w=structuredClone(base),g=w.pyramid[country][0],x=g[type==='bekerwinnaar'?4:0],failed=w.teams[x];
 w.winners[country]=type==='bekerwinnaar'?x:g[3];
 if(type==='teruggetrokken')g.splice(0,1);
 failed.division=4;
 failed.licence={action:'bankrupt',year:2,bankruptcies:1};
 w.estates22=[{id:x,year:1}];
 const previous=next(w);
 if(type==='teruggetrokken')previous[x]={place:null,division:0,next:4,withdrawn11:91,licence:{...failed.licence}};
 L.openRestarts43(w);
 assert.equal(failed.licence.action,'ok');
 const before=perCountry(w);
 assert.ok(!before.flat().includes(x));
 w.teams[w.entries[0][0]].roster.length=4;
 K.registration22(w);
 console.log('Hercontrole',type,x,before,perCountry(w));
 assert.deepEqual(perCountry(w),before);
 intact(w);
});
test('Volledige gelijke stand wordt op het veld beslist. De bekerwinnaar schuift naar de CL als hij het beslissingsduel wint',()=>{
 const w=structuredClone(base),ids=w.pyramid[country][0],key='league:'+country+'/0';
 const games=w.fixtures.filter(f=>f.type==='league'&&f.code===country+'/0');
 for(const f of games)f.sc=[0,0];
 w.day=146;
 const table=K.table(ids,games,w.teams,true,1);
 assert.ok(table.every(r=>r.shared21===1));
 K.resolve21(w,key,table,[1,2,3,4,5,6,7],[148,153,157],{type:'decider',source:'league',code:country+'/0'},games);
 for(const day of [148,153,157]){
  w.day=day;
  for(const f of w.fixtures.filter(f=>f.tie21===key&&f.day===day)){f.sc=[0,1];f.winner=f.a}
  K.settle21(w);
 }
 const result=K.standings(w,country,0);
 assert.ok(result.every(r=>r.decided21&&!r.shared21));
 const order=result.map(r=>r.id);
 assert.notDeepEqual(order,ids);
 w.winners[country]=order[0];
 w.pyramid[country][0]=order;
 assert.deepEqual(perCountry(w,country,K.qualifying28(w)),order.slice(0,3).map(x=>[x]));
});
test('De latere vijfjaarsperiode vervangt uitsluitend het oudste jaar. Loting en vooruitblik worden in de juiste cyclus toegepast',()=>{
 const w=structuredClone(base);
 w.year=9;
 const year=v=>Object.fromEntries(countries.map(c=>[c,v]));
 w.co=[year(1),year(2),year(3),year(4),year(5)];
 w.co[0][country]=100;
 w.euroGroups=[[],[],[]];
 const live=K.europeContribution(w);
 const projected=K.ranking({year:10,seed,co:[...w.co.slice(-4),live]});
 assert.equal(K.ranking(w)[0].country,country);
 assert.deepEqual(K.ranking({year:10,seed,co:[...w.co.slice(-4),live]}),projected);
 K.updateEurope(w);w.year++;
 assert.deepEqual(w.co,[year(2),year(3),year(4),year(5),year(0)]);
 assert.deepEqual(K.ranking(w),projected);
 assert.equal(perCountry(w)[0].length,3);
 assert.deepEqual(w.euOrder11[0],country);
 const guide=UI.europeanPlaces(base,country);
 assert.match(guide,/nummer 2/i);assert.match(guide,/Conference League/);assert.match(guide,/22 jul 2027/);
});
test('Een oude licentie-uitspraak telt geen tweede jaar mee. De nieuwe Europese uitsluiting blijft bindend',()=>{
 const w=structuredClone(base),g=w.pyramid[country][0];
 w.winners[country]=g[4];w.day=164;
 for(const action of ['refuse','drop']){
  w.teams[g[4]].licence={year:w.year,action};
  assert.deepEqual(perCountry(w,country,K.qualifying28(w)),[[g[0]],[g[4]],[g[1]]]);
  assert.equal(R.depth12(w,w.teams[g[4]]).europe,true);
  w.teams[g[4]].licence.year++;
  assert.equal(R.depth12(w,w.teams[g[4]]).europe,false);
  assert.deepEqual(perCountry(w,country,K.qualifying28(w)),[[g[0]],[g[1]],[g[2]]]);
 }
});
test('Een bekerwinnaar uit de lagere divisies verliest zijn ticket niet door een promotie of hercontrole',()=>{
 const w=structuredClone(base),g=w.pyramid[country][0],cup=w.pyramid[country][1][0];
 w.winners[country]=cup;
 w.teams[cup].division=0;
 w.teams[g[7]].division=1;
 next(w);
 w.teams[w.entries[0][0]].roster.length=4;
 K.registration22(w);
 assert.deepEqual(perCountry(w),[[g[0]],[cup],[g[1]]]);
 intact(w);
});
test('Geen geschikte reserve in een land. Elke vrijgevallen plaats gaat één keer op volgorde van de bonden door',()=>{
 const w=structuredClone(base);
 const eligible=w.pyramid[country][0][0],head=countries[0],arr=w.pyramid[head][0];
 for(const id of w.pyramid[country].flat())if(id!==eligible)w.teams[id].licence={action:'drop',year:2};
 next(w);
 assert.deepEqual(perCountry(w),[[eligible],[],[]]);
 assert.deepEqual(perCountry(w,head),[arr.slice(0,3),[arr[3],arr[5]],[arr[4],arr[6]]]);
 intact(w);
});

test('Een verlopen uitspraak in een oud archief kan op dag 17 geen nieuw verbod opleggen',()=>{
 const w=structuredClone(base),g=w.pyramid[country][0];
 w.winners[country]=g[4];
 w.teams[g[4]].licence={year:1,action:'drop'};
 const previous=next(w);
 assert.equal(previous[g[4]].licence.year,1);
 w.teams[g[4]].licence={action:'ok',year:2};
 w.teams[w.entries[0][0]].roster.length=4;
 K.registration22(w);
 assert.deepEqual(perCountry(w),[[g[0]],[g[4]],[g[1]]]);
 intact(w);
});
test('Een club zonder tegenstander krijgt geen Europese plaats via de stand, wel via een gewonnen beker',()=>{
 const w=structuredClone(base),g=w.pyramid[country][0];
 const [one]=w.pyramid[country][4];
 w.pyramid[country][4]=[one];
 for(const id of w.pyramid[country].flat())if(![g[0],g[1],one].includes(id))w.teams[id].licence={action:'refuse',year:2};
 const places=()=>perCountry(w,country,K.qualifying28(w));
 w.winners[country]=g[0];
 assert.deepEqual(places(),[[g[0]],[g[1]],[]]);
 w.winners[country]=one;
 assert.deepEqual(places(),[[g[0]],[one],[g[1]]]);
});
test('De nieuwe selectieplanning telt ook het extra Europese ticket uit een andere bond',()=>{
 const w=structuredClone(base),head=countries[0],arr=w.pyramid[head][0];
 for(const id of w.pyramid[country].flat())w.teams[id].licence={action:'refuse',year:2};
 w.day=172;w.finished=true;
 const field=w.nextEntries41=K.qualifying28(w);
 const reserve=w.teams[arr[5]];
 assert.ok(field[0].includes(reserve.id));
 assert.equal(R.depth12(w,reserve).europe,true);
});
test('Toelating in archief, uitsluiting per jaar en toelichting van alle acht bonden volgen de actuele verdeling',()=>{
 const w=structuredClone(base),ids=w.pyramid[country][0],cup=ids[3],club=w.teams[cup];
 const view=(last,blocked,winner=cup)=>K.europeanCandidates44(w,country,ids,winner,2,last,blocked);
 const noCup={order:ids.filter(x=>x!==cup),cup:null};
 for(const record of [{place:null},{withdrawn11:91},{admitted42:false},{licence:{action:'bankrupt',year:2}}]){
  assert.deepEqual(view({[cup]:record}),noCup);
 }
 assert.deepEqual(view(null,new Set([cup])),noCup);
 assert.deepEqual(view(null,null,w.pyramid[countries[0]][0][1]),{order:ids,cup:null});
 club.licence={action:'ok',year:2,restarted43:2};
 assert.deepEqual(view({[cup]:{place:4}}),noCup);
 w.winners[country]=cup;club.name='A & B';
 for(const action of ['bankrupt','drop','refuse']){
  club.licence={action,year:1};
  assert.deepEqual(view(),{order:ids,cup});
  assert.match(UI.europeanPlaces(w,country),/A &amp; B<\/p>/);
  club.licence.year=2;
  assert.deepEqual(view(),noCup);
  assert.match(UI.europeanPlaces(w,country),/A &amp; B · niet toegelaten/);
 }
 for(const [rank,c] of countries.entries()){
  const guide=UI.europeanPlaces(w,c),cl=rank<2?3:rank<6?2:1;
  assert.match(guide,/voor S2 · 2027\/28/);
  assert.match(guide,/22 jul 2027/);
  assert.ok(guide.includes(cl+' CL · 1 EL · 1 Conference League.'));
  assert.equal(guide.includes('Wint nummer 4 de beker?'),rank>=6);
  assert.ok(guide.includes('Wint nummer '+(cl+1)+' zelf de beker?'));
 }
});
