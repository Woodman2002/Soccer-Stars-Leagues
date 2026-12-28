// Voor de inschrijvingsproef staan negen profs onder contract. Vijf zijn tijdelijk geschorst.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,world_prices:P}=await engine();
const sample=C.createWorld('c0',23901);

function situation(){
 const w=structuredClone(sample),t=w.teams.c34;
 w.day=42;
 for(const p of t.roster){
  Object.assign(p,{fit:100,age:25,contract:3,injuredUntil:0,suspended20:0});
  p.mood17.state=0;delete p.mood17.request;
 }
 function dates(...days){
  w.fixtures=days.map(day=>({type:'league',h:t.id,a:'c35',day}));
 }
 function read(){
  const d=R.depth12(w,t),need=R.recruitmentNeed(t,d);
  return {d,need,risk:R.exposure14(w,t,d)};
 }
 return {w,t,dates,read};
}

test('Interlandafwezigheid vraagt aandacht maar levert alleen vacatures op bij een overlappend clubduel',()=>{
 const {w,t,dates,read}=situation();
 w.nationalCamp={year:w.year,start:39,end:44,members:Object.fromEntries(t.roster.map(p=>[p.id,true]))};
 dates(48,51,55,62);
 const later=read();
 assert.equal(later.d.available,0);
 assert.ok(R.watchCover42(w,t)&&R.attention14(w,t,'markt'));
 assert.equal(later.risk.expected,t.roster.length);
 assert.equal(later.d.ready42,t.roster.length);
 assert.equal(later.need.coverPlan,null);
 const p=R.report9(w,t,w.free.find(p=>p.id==='p1pnehky-0')??w.free[0]);
 const ordinary=R.recruitScore(t,p,0,later.need);
 dates(44,48,51,55,62);
 const early=read();
 assert.equal(early.risk.expected,0);
 assert.equal(early.d.ready42,0);
 assert.equal(early.need.coverPlan.available,0);
 assert.ok(early.need.coverPlan.immediate>=7);
 assert.ok(R.recruitScore(t,p,0,early.need)>ordinary);
 dates(45,48,51,55,62);
 assert.equal(read().d.ready42,t.roster.length);
 assert.equal(read().need.coverPlan,null);
});

test('Schorsing, blessure en herstel tellen op de eerste speeldag elk voor de juiste speler',()=>{
 const {w,t,dates,read}=situation();
 dates(48,52);
 const [a,b,c,d]=t.roster;
 a.suspended20=48;b.injuredUntil=w.day+1;
 c.injuredUntil=w.day+45;c.suspended20=49;
 d.suspended20=49;
 const {d:depth,risk,need}=read();
 assert.equal(depth.available,t.roster.length-4);
 assert.equal(depth.ready42,t.roster.length-2);
 assert.equal(risk.expected,depth.ready42);
 assert.deepEqual(need.coverDates.map(x=>x.fit.length),[depth.ready42,depth.ready42+1]);
 const fit=b.fit;
 b.fit=40;
 assert.equal(read().d.ready42,depth.ready42);
 assert.ok(read().d.risk>depth.risk);
 b.fit=fit;
 b.injuredUntil=w.day;
 const baseline=read();
 assert.equal(baseline.d.available,depth.available+1);
 b.fit=40;
 assert.equal(read().d.ready42,depth.ready42);
 assert.ok(read().d.fitness>baseline.d.fitness);
 b.fit=fit;
 dates(84); // Geen duel in de eerstvolgende vier weken.
 c.injuredUntil=0;
 assert.equal(read().d.ready42,t.roster.length);
 c.suspended20=85;
 assert.equal(read().d.ready42,t.roster.length-1);
});

test('Vóór dag 17 telt de inschrijving ook zonder gepubliceerde wedstrijden. Daarna telt de eerstvolgende speeldag',()=>{
 const {w,t,dates,read}=situation();
 t.roster.splice(9);assert.equal(t.roster.length,9);
 dates();
 w.day=16;
 t.roster.slice(0,5).forEach(p=>p.suspended20=18);
 const early=read();
 assert.equal(early.d.coverDay42,17);
 assert.equal(early.d.ready42,4);
 assert.equal(early.risk.expected,4);
 assert.ok(early.need.coverPlan.immediate>=3);
 w.day=17;
 assert.equal(read().d.ready42,4);
 w.day=18;
 dates(26);
 t.roster.slice(0,5).forEach(p=>p.suspended20=26);
 const late=read();
 assert.equal(late.d.available,4);
 assert.equal(late.d.ready42,9);
 assert.equal(late.risk.expected,9);
 const control={...late.d,available:9};
 assert.equal(P.urgency28(w,late.d),P.urgency28(w,control));
 assert.equal(R.initiative42(w,t,late.need),R.initiative42(w,t,{...late.need,depth:control}));
 w.day=26;
 assert.equal(read().d.available,9);
 dates();
 t.roster.slice(0,5).forEach(p=>p.suspended20=30);
 const closed=read();
 assert.ok(closed.d.coverDay42>30);
 assert.equal(closed.d.available,4);
 assert.equal(closed.d.ready42,9);
});
