import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const {world_career:C,world_facilities:G,world_finance:F,world_coach_market:M}=await engine();
const sample=C.createWorld('c0',23718);
function project(){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=151;t.site37.stand.state=52;t.cash=t.opening=10345;
 assert.ok(G.buildFacility(w,t,'stand','tier'));
 w.day=172;w.finished=true;
 return {w,t};
}
test('slotzitting annuleert via de gedeelde rij en betaalt een enkele keer terug',()=>{
 const {w,t}=project(),refund=G.progress(w,t.construction).refund;
 assert.ok(refund>0);t.cash=-1;
 assert.ok(G.cancelForRecovery44(w,t));
 assert.ok(w.finished);assert.equal(t.cash,F.round9(refund-1));
 assert.equal(G.cancelForRecovery44(w,t),false);
 assert.equal(t.cash,F.round9(refund-1));assert.deepEqual(w.buildQueue,[]);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
});
test('twee opdrachten houden één vermelding tot de laatste sluit, ook bij liquidatie',()=>{
 const {w,t}=project();w.finished=false;w.day=151;
 assert.ok(G.buildFacility(w,t,'medical','renew'));
 const copy={...w};
 assert.ok(G.cancel(copy,t,'stand',true));
 assert.equal(t.construction.kind,'medical');assert.deepEqual(w.buildQueue,[t.id]);
 G.closeProjects(copy,t);assert.deepEqual(w.buildQueue,[]);
 assert.ok(S.validWorld(w));
});
test('alleen een aantoonbaar geannuleerde slotopdracht wordt bij het lezen opgeruimd',()=>{
 const {w,t}=project();G.closeProjects(w,t);w.buildQueue=[t.id];
 w.year++;w.day=0;w.finished=false;
 const original=JSON.stringify(w);
 assert.equal(S.validWorld(w),false);
 const read=()=>JSON.parse(original);
 for(const change of [x=>x.buildQueue.push(t.id),x=>x.buildQueue=['c9999'],x=>x.teams.c0.site37.history[0][0]--,
  x=>delete x.teams.c0.projects9,x=>x.teams.c0.parallel37={},x=>x.teams.c0.projects9[0][2]='medical']){
  const x=read();change(x);const before=JSON.stringify(x);
  S.restoreQueue45(x);assert.equal(JSON.stringify(x),before);assert.equal(S.validWorld(x),false);
 }
 const restored=read();S.restoreQueue45(restored);S.restoreQueue45(restored);
 assert.deepEqual(restored,{...read(),buildQueue:[]});
 assert.ok(S.validWorld(restored));
});
test('trainersarchief gebruikt de divisie waarin de opdracht gold',()=>{
 for(const [division,next,label] of [[4,3,'Stroom door naar divisie 4'],[3,4,'Promoveer rechtstreeks of via de play-offs']]){
  const w=structuredClone(sample),t=w.teams.c1;
  const r={club:t.id,year:w.year,w:0,d:0,l:0};
  t.division=next;t.boss20.record22=[r];t.objective45={type:'up',year:w.year};
  M.year22(w,t,{division,place:1,next},[],1);assert.equal(r.goal,label);
 }
});
test('een oudere augustuskalender en een ontbrekende opdracht blijven onderscheiden',()=>{
 for(const day of [172,320]){
  const {w,t}=project();w.aug16=true;w.long16=day===320;w.day=day;
  G.closeProjects(w,t);w.lastAug16=w.year;w.year++;w.day=0;
  w.finished=w.aug16=w.long16=false;w.buildQueue=[t.id];
  S.restoreQueue45(w);assert.deepEqual(w.buildQueue,[]);
 }
 const {w}=project();w.buildQueue=[];S.restoreQueue45(w);assert.equal(S.validWorld(w),false);
});
