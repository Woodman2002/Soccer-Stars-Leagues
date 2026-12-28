import {oudeBeginstand} from './beginstand.mjs';
// De nagerekende weekruimte hoort bij het aantal lopende contracten en de recette uit de oorspronkelijke start.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_recruitment:R,world_finance:F,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);
const tune=(p,level)=>Object.assign(p,{power:level,aim:level,mass:level,stamina:level,
 profile:'Anker',fit:100,age:25,contract:3});

test('Alle vijf plaatsen, de echte vervanger en de looptijd tellen apart mee bij dezelfde bank en kas',()=>{
 const w=structuredClone(sample),t=w.teams.c34;
 t.roster.splice(9);assert.equal(t.roster.length,9);
 t.roster.forEach((p,i)=>tune(p,[84,83,82,81,80,54,53,52,51][i]));
 const p=tune({...t.roster[0],id:'kandidaat',potential:79,confidence:85},79);
 // Freeze the general workload to isolate the individual succession plan.
 const d=R.view14(w,t);
 function assess(){
  const need=R.recruitmentNeed(t,d),x=R.marginal42(t,p,need);
  assert.equal(need.q,80);assert.equal(x.gain,0);
  return {search:R.initiative42(w,t,need),cover:x.cover,
   score:R.recruitScore(t,p,0,need),loan:R.recruitScore(t,p,0,need,true)};
 }
 const start=assess();
 for(let i=0;i<5;i++){
  t.roster[i].age=36;
  const older=assess();
  assert.ok(older.search>start.search&&older.search<1);
  assert.ok(older.cover>start.cover&&older.score>start.score);
  assert.equal(older.loan,start.loan);
  t.roster[i].age=25;
 }
 t.roster[3].age=36;
 const exposed=assess();
 tune(t.roster[5],79);
 assert.ok(assess().cover<exposed.cover);
 t.roster[5].contract=1;
 d.secured42=R.squad42(w,t,1).players;
 assert.ok(assess().cover>0);
 const funded=assess();
 t.cash=0;d.wageRoom=0;
 assert.ok(assess().search<funded.search);
});

test('Een aflopend loon drukt uitsluitend op de verschuldigde weken. Langlopende contracten en tegenbiedingen blijven meetellen',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c1,p=w.free[0];
 w.day=164;t.cash=7000;
 // Include the revised gate and venue forecasts. The weekly margin
 // falls short of the offer, but expiring wages still fit this year.
 for(const x of t.roster){x.contract=1;x.week17=21.4}
 const q={fee:4,years:4,weekly:3,start:w.day};
 const first=F.commitment42(w,t,p,q),strain=R.funding42(w,t,p,q);
 assert.ok(first.ok&&first.rows.every(x=>x.cash>0));
 assert.ok(strain>0&&strain<1);
 const room=R.view14(w,t).wageRoom;
 assert.ok(room>0&&q.weekly>room);
 assert.equal(R.funding42(w,t,p,q,first.rows[0].cash+1),Infinity);
 for(const x of t.roster)x.contract=4;
 assert.ok(!F.commitment42(w,t,p,q).ok);
 assert.equal(R.funding42(w,t,p,q),Infinity);
 assert.equal(t.cash,7000);
});

test('Een onbekende buitenlandse prof kan binnen het bestaande zoekbudget een eerste beoordeling krijgen',()=>{
 const w=structuredClone(sample),t=w.teams.c34;
 w.teams={c0:w.teams.c0,c34:t};w.teams.c0.roster=[];w.free=[];
 t.cash=500000;t.roster=t.roster.slice(-5);t.absent9=['scouting'];
 for(const p of t.roster)tune(p,55);
 while(w.day<26&&!R.attention14(w,t,'markt'))w.day++;
 assert.ok(R.attention14(w,t,'markt'));
 // Leave only previously unknown, registered professionals in the market.
 for(const s of B.schools42(w)){
  const unseen=s.roster.filter(p=>!p.young42&&!R.known42(w,t,p,s));
  s.roster.splice(0,s.roster.length,...unseen);
 }
 const candidate=B.candidate42,checked=new Set();
 B.candidate42=(world,buyer,seller,p,report,...rest)=>{
  assert.ok(seller.outside42&&!R.known42(w,t,p,seller));
  const desk={...world,club:t.id};
  assert.deepEqual(report,R.report9(desk,t,p));
  assert.equal(T.prior(w,t,p),0);
  assert.ok(!checked.has(p.id));checked.add(p.id);
  return candidate(world,buyer,seller,p,report,...rest);
 };
 try{R.recruitBetweenSeasons(w,()=>0,true)}finally{B.candidate42=candidate}
 assert.ok(checked.size>0);
 assert.ok(!t.mission29||t.mission29[4]>0&&t.mission29[1]>w.day);
 assert.ok(!w.crossBids42?.length||w.crossBids42.every(bid=>checked.has(bid.id)));
});
