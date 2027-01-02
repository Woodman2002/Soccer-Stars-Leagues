import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_competitions:K,world_finance:F}=await engine();
const sample=C.createWorld(null,23901);
const countries=Object.keys(K.initialCo);
const draw=()=>countries.flatMap((c,i)=>K.division(sample,c,0).slice(0,K.slots[i][0]));
const owns=id=>f=>[f.h,f.a].includes(id);
function opening(ids,k=0){
 const w=structuredClone(sample);
 w.year=2;w.entries=[[],[],[]];w.entries[k]=ids;K.setupSeason(w);
 w.day=17;K.registration22(w);w.registered42=w.year;w.day=18;F.saleDay9(w);
 return w;
}
test('23-05/07/12 · eerste echte groepsduel na vrije ronde krijgt één keer startgeld',()=>{
 for(const k of [0,1,2]){
  const n=k===0?15:7,w=opening(draw().slice(0,n),k);
  const first=w.euroGroups[k].find(g=>g.length===3);
  const matches=id=>w.fixtures.filter(f=>f.type==='euro'&&owns(id)(f));
  const id=first.find(id=>matches(id)[0].stage===1),t=w.teams[id];
  const [a,b]=matches(id),amount=[4300,1634,817][k];
  const notYet=()=>F.wagePlan10(w,t).outlook.entry;
  assert.equal(notYet(),amount);assert.ok(!t.flows.entry);
  w.day=38;assert.equal(notYet(),amount);
  w.day=a.day;
  const side=Number(a.a===id),result=side?[2,1]:[1,2];
  assert.ok(C.commitMatch(w,a,result,1-side));
  assert.equal(t.flows.entry,amount);
  assert.equal(a.prizes[side],amount);
  assert.equal(notYet(),0);
  assert.equal(C.commitMatch(w,a,result,1-side),false);
  const x=JSON.parse(JSON.stringify(w));
  const next=x.fixtures.find(f=>f.id===b.id);x.day=next.day;
  C.commitMatch(x,next,[0,0],null);
  assert.equal(x.teams[id].flows.entry,amount);
  assert.equal(next.prizes[Number(next.a===id)],[180,68,34][k]);
  console.log(t.name,K.euros[k],a.day,b.day,amount);
 }
});
test('23-07/12 · vervallen eerste pouleduel laat het startgeld staan voor de eerste afrekening',()=>{
 const w=opening(draw()),id=draw()[0],t=w.teams[id];
 const games=w.fixtures.filter(f=>f.type==='euro'&&owns(id)(f));
 const [cancelled,middle,last]=games;
 const gone=cancelled.h===id?cancelled.a:cancelled.h;
 w.fixtures=w.fixtures.filter(f=>!owns(gone)(f));
 w.euroGroups[0].find(g=>g.includes(id)).splice(w.euroGroups[0].find(g=>g.includes(id)).indexOf(gone),1);
 w.withdrawals22=[{year:2,cup:0,club:gone,voided:[]}];
 assert.equal(F.wagePlan10(w,t).outlook.entry,4300);
 w.day=middle.day;C.commitMatch(w,middle,[0,0],null);
 assert.equal(t.flows.entry,4300);assert.equal(t.flows.result,180);
 w.day=last.day;C.commitMatch(w,last,[0,0],null);
 assert.equal(t.flows.entry,4300);assert.equal(t.flows.result,360);
 assert.ok(!cancelled.prizes&&!w.teams[gone].flows.entry);
});
test('23-05 · reguliere en overtekende lotingen met maximaal haalbare landenspreiding',()=>{
 const sets=[draw(),countries.flatMap((c,i)=>K.division(sample,c,0).slice(0,i<4?4:0)),countries.flatMap((c,i)=>K.division(sample,c,0).slice(0,[6,4,3,2,1][i]||0))];
 for(const ids of sets){
  const min=countries.reduce((sum,c)=>sum+Math.max(0,ids.filter(id=>sample.teams[id].country===c).length-4),0);
  for(let seed=1;seed<=120;seed++){
   const groups=K.drawGroups(ids,sample.teams,seed,4);
   assert.deepEqual(new Set(groups.flat()),new Set(ids));
   assert.ok(groups.every(g=>g.length===4));
   const clashes=groups.reduce((s,g)=>s+g.length-new Set(g.map(id=>sample.teams[id].country)).size,0);
   assert.equal(clashes,min,'loting '+seed+' · '+ids.join(' '));
  }
 }
});
