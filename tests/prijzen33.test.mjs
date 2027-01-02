import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,hall32:H}=await engine();

function world(){
 const w=C.createWorld('c0',23901);
 const [home,away,other]=[w.teams.c0,w.teams.c1,w.teams.c2];
 const a=home.roster[0],b=away.roster[0],c=other.roster[0];
 for(const p of [a,b,c])delete p.life20.award21;
 const y=H.current(w),g=w.globe20;
 g.measure21={};
 const league='league/'+home.country+'/0',cup='cup/'+home.country;
 const enter=(p,team,key,min,grade,blocks=0,passes=0,goals=0)=>{
  const n=grade!=null?1:0,s=grade||0;
  y.elig[p.id]=20;
  (y.table[key]??={})[p.id]=[team.id,1,min,goals,n,s,s**2,blocks,passes,1,0];
  (g.measure21[key]??={})[p.id]=[p.name,team.id,p.id,goals,0,20,min,1,n,s,blocks,passes,0,0,0,0,0,min];
 };
 return {w,a,b,c,home,away,other,y,league,cup,enter};
}
function verdict(w){
 H.finish(w,{});
 const awards={};
 D.awards21(w,awards,[],{});
 return awards;
}
test('De wereldprijs en de competitie hebben elk hun eigen prestatievolgorde en meetperiode',()=>{
 const {w,a,b,c,home,away,other,y,league,cup,enter}=world();
 enter(a,home,league,90,82,2);
 enter(b,away,league,90,69,1);
 enter(c,other,league,44.999,99,10,5,1);
 enter(a,home,cup,90,52);
 enter(b,away,cup,90,94,0,9);
 enter(c,other,cup,90,82,10,5,1);
 const before=[a,b,c].map(({power,aim,mass,stamina,week17})=>[power,aim,mass,stamina,week17]);
 const result=verdict(w),list=result.groups21[league],global=result.stars[0];
 assert.deepEqual(list.top.map(q=>q[2]),[a.id,b.id]);
 assert.equal(list.young[2],a.id);
 assert.equal(list.goals[0][2],c.id);
 assert.equal(global[2],y.prizes.find(r=>r[0]==='@wereld'&&r[1]==='P')[2]);
 assert.equal(global[2],result.nominees[0][2]);
 assert.equal(result.defence[2],c.id);
 assert.ok(result.attack[11]>0);
 assert.equal(new Set(result.stars.map(r=>r[2])).size,result.stars.length);
 assert.deepEqual([a,b,c].map(({power,aim,mass,stamina,week17})=>[power,aim,mass,stamina,week17]),before);
});
test('Geen cijfer levert geen nominatie op. Gedeelde topscorers blijven gekoppeld aan hun eigen club',()=>{
 const {w,a,b,c,home,away,other,league,enter}=world();
 a.name=b.name;
 enter(a,home,league,45,68,1,1,2);
 enter(b,away,league,45,68,1,1,2);
 enter(c,other,league,90,null,12,10,0);
 const result=verdict(w),top=result.groups21[league];
 assert.deepEqual(top.top.map(x=>x[2]),[a.id,b.id]);
 assert.deepEqual(top.goals.map(x=>[x[1],x[2]]).sort(),[[home.id,a.id],[away.id,b.id]].sort());
 assert.deepEqual(result.scorers21.map(x=>x[2]).sort(),[a.id,b.id].sort());
 assert.deepEqual(result.nominees.map(x=>x[2]),[a.id,b.id]);
});
test('Een betere prestatie van een speler met 82 wint van een tegenstander met 97',()=>{
 const {w,a,b,home,away,league,enter}=world();
 for(const key of ['power','aim','mass','stamina']){a[key]=82;b[key]=97}
 enter(a,home,league,90,79,6,3);
 enter(b,away,league,90,69,0,0);
 const result=verdict(w);
 assert.equal(result.stars[0][2],a.id);
 assert.equal(result.groups21[league].top[0][2],a.id);
});
test('Kampioen en uitdager wisselen de trainersprijs bij ander bewijs tegen sterkere tegenstand',()=>{
 const rows=[];
 for(const effort of [48,82]){
  const {w,a,b,home,away,league,enter,y}=world();
  enter(a,home,league,270,80);enter(b,away,league,270,77);
  // Preserve the championship in both situations. The individual
  // award also considers delivery against the actual opposition.
  const title=home.boss20.id,student=away.boss20.id;
  y.prizes.push([league,'C',title,home.id,0,0]);
  for(const [id,t,value,rating,wins] of [[title,home,63,61,3],[student,away,effort,70,2]]){
   y.form[id]=[1,2,3].map(d=>[d,t.id,league,d<=wins?2:1,1,value,rating]);
  }
  const result=verdict(w);
  assert.equal(result.trainer[3],result.groups21[league].coach[3]);
  rows.push(result.trainer[3]===title?'kampioen':result.trainer[3]===student?'uitdager':'onbekend');
 }
 assert.deepEqual(rows,['kampioen','uitdager']);
});
test('Een gelijk record houdt beide identiteiten. Een hoger aantal vervangt de houders',()=>{
 const {w,a,b,home,away}=world();
 a.name=b.name;
 const f={type:'league',code:home.country+'/0',h:home.id,a:away.id,sc:[1,1]};
 const teams=[home,away],played={teams};
 const run=(i,j)=>D.seasonStats21(w,f,teams,played,{rows:[a,b].map((p,s)=>({
  s,id:p.id,i:0,minutes:90,grade:65,start:true,v:{assists21:s?j:i},load:0
 }))});
 const read=()=>w.globe20.records['Meeste gemeten assists'];
 run(1,1);run(0,0);
 assert.equal(read().id,a.id);
 assert.deepEqual(read().ties33,[[b.id,b.name,away.id,w.year]]);
 run(0,1);
 assert.equal(read().id,b.id);
 assert.equal(read().value,2);
 assert.equal(read().ties33,undefined);
 run(1,0);
 assert.deepEqual(read().ties33,[[a.id,a.name,home.id,w.year]]);
});
test('Een oefenduel en een reglementaire overwinning tellen niet mee bij de sportieve reeks',()=>{
 const {w,home,away}=world();
 const record=()=>w.globe20.records['Ongeslagen reeks'];
 const f={type:'league',day:2,code:home.country+'/0',h:home.id,a:away.id,sc:[2,2]};
 D.match20(w,f,[home,away]);
 assert.equal(record().value,1);
 assert.equal(record().ties33[0][0],away.id);
 D.match20(w,{...f,type:'friendly'},[home,away]);
 D.match20(w,{...f,sc:[3,0],forfeit14:{winner:0}},[home,away]);
 assert.equal(record().value,1);
 assert.equal(home.streak20,1);
 assert.equal(away.streak20,1);
 assert.equal(w.globe20.records['Grootste zege'],undefined);
});
