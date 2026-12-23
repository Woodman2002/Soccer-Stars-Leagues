import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_jobs:J,world_coach_market:M,
 world_international:I,hall32:H}=await engine();

function annualReview(w){
 w.day=172;w.finished=true;
 w.history=[{year:w.year,clubs:{},board:{trust:50}}];
 D.season20(w,{});
}
test('Dezelfde leeftijd kan een andere keuze geven, hervatten verandert die keuze niet',()=>{
 const w=C.createWorld('c23',23901),choices=new Set();
 for(const t of Object.values(w.teams)){
  const b={...t.boss20,age:71};
  if(b.id==='me')continue;
  const decision=M.retiring25(w,b);
  assert.equal(decision,M.retiring25({seed:w.seed,year:w.year},JSON.parse(JSON.stringify(b))));
  choices.add(decision);
 }
 assert.equal(choices.size,2);
 assert.equal(M.retiring25(w,{id:'me',age:98}),false);
});
test('Een club zonder geld voor de opvolger laat haar eigen assistent het werk hervatten',()=>{
 const w=C.createWorld('c23',23901),t=w.teams.c0,b=t.boss20,level=t.manager;
 w.day=29;J.cover(w,t);const a=t.boss20;H.sync(w);
 w.day=53;J.standDown(w,t);H.leave(w,a,'Einde interim');
 t.boss20=b;t.manager=level;H.sync(w);
 w.day=172;w.finished=true;b.age=79;t.cash=0;t.watch11={level:5};
 assert(M.retiring25(w,b));
 const r=M.coachReview(w,t,2,2);
 H.sync(w);
 assert.equal(r.name,a.name);assert.equal(t.boss20.id,a.id);
 assert.equal(t.assistant40,undefined);
 assert.equal(t.boss20.year,2);
 assert.equal(H.live(w).has(b.id),false);
 assert.equal(H.data(w).spells.findLast(s=>s.id===b.id).why,'Pensioen');
 assert.equal(t.cash,0);
});
test('Pensioen van de reserve achter een menselijke bondscoach creëert geen tweede baan',()=>{
 const w=C.createWorld('c23',23901),id='nPOR',n=w.globe20.nations[id],b=n.coach;
 b.age=98;n.until=w.year;w.coach=id;H.sync(w);
 annualReview(w);
 H.sync(w);
 assert.notEqual(n.coach.id,b.id);assert.equal(n.until,1);
 assert.equal(H.data(w).people[b.id].a,99);
 assert.equal(H.live(w).has(b.id),false);
 assert.deepEqual(H.data(w).spells.filter(s=>s.c===id&&!s.end).map(s=>s.id),['me']);
 assert.equal(I.generateNational(w,id,[]).boss20.id,'me');
 delete w.coach;H.sync(w);
 assert.equal(I.generateNational(w,id,[]).boss20.id,n.coach.id);
});
test('Ex-spelers kiezen verschillend, beginnen op hun eigen leeftijd en krijgen geen baan cadeau',()=>{
 const w=C.createWorld('c23',23901),p=w.teams.c0.roster[0],choices=new Set(),starters=[];
 for(let i=0;i<36;i++){
  const person=structuredClone(p);
  person.id='test-retired-'+i;person.age=40;
  Object.assign(person.life20,{gp:0,caps:20,countryMin21:900});
  D.retire20(w,person,null);
  const a=JSON.parse(w.globe20.retired.at(-1)[9]);
  const b=w.globe20.coaches.find(x=>x.id==='ex'+person.id);
  assert.equal(!!a.coach26,!!b);
  choices.add(!!b);
  if(!b)continue;
  assert.equal(b.name,person.name);
  assert.equal(b.age,40);assert.deepEqual(b.jobs,[]);
  starters.push(b.id);
 }
 assert.equal(choices.size,2);
 const other=structuredClone(p);
 other.id='other-job';Object.assign(other.life20,{gp:200,outside:true,job29:2});
 D.retire20(w,other,null);
 assert(!w.globe20.coaches.some(x=>x.id==='ex'+other.id));
 annualReview(w);
 for(const id of starters)assert.equal(H.live(w).get(id).b.age,40);
});
