import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_licence:V}=await engine();
const sample=C.createWorld('c0',23901);
const reload=w=>JSON.parse(JSON.stringify(w));

function dossier(w,t,action='ban'){
 t.licence={year:w.year,action,points:action==='points'?3:0,years:1,ban:true};
 t.watch11={level:6,ban:true,action:'ban',deficit:0,shortfall:18.044,reserve:0,
  initial:18.044,started:0,sinceYear:1,lateDay:0,lateYear:1,deadline:28};
 t.cash=241.61;
}
function check(w,t,blocked){
 assert.equal(V.banned(t,w.year),blocked);
 assert.equal(V.report11(w,t).ban,blocked);
 assert.equal(M.permitBid11(w,t,0,0,.123).ok,!blocked);
 assert.equal(V.permit11(w,t,'loan',0,6.396).ok,!blocked);
 assert.equal(V.permit11(w,t,'renew',1,0).ok,!blocked);
}
test('De bond heft een werkelijk verbod op na herstel. De jaaruitspraak blijft staan zonder de bank opnieuw te blokkeren',()=>{
 const w=structuredClone(sample),t=w.teams.c169;
 dossier(w,t);
 // Het verkoopsaldo alleen is geen opheffing. De bond moet eerst oordelen.
 w.day=20;check(w,t,true);
 V.distress22(w);check(w,t,false);
 assert.equal(w.decisions11.findLast(x=>x.id===t.id).day,20);
 w.day=21;V.distress22(w);
 assert.equal(w.decisions11.filter(x=>x.id===t.id&&x.action==='clear').length,1);
 assert.equal(w.decisions11.findLast(x=>x.id===t.id).action,'clear');
 assert.equal(t.watch11,null);
 assert.equal(t.licence.action,'ban');
 check(w,t,false);
 const saved=reload(w),club=saved.teams[t.id];
 check(saved,club,false);
 // De betaaleis geldt nog steeds en een nieuw ernstig tekort telt meteen.
 assert.equal(M.permitBid11(saved,club,Math.ceil(club.cash)+1,0,.123).ok,false);
 club.cash=-1e6;saved.day=28;V.distress22(saved);
 assert.equal(club.watch11.level,6);
 check(saved,club,true);
});
test('Een lichter toezicht gaat over in opheffing zonder herleving van het transferverbod of verval van strafpunten',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 dossier(w,t,'points');
 t.roster[0].week17=500;
 t.cash=1;
 w.day=7;V.distress22(w);
 assert.equal(t.watch11?.level,1);
 check(w,t,false);
 t.cash=100000;
 w.day=28;V.distress22(w);
 assert.equal(t.watch11,null);
 check(w,t,false);
 const report=V.report11(w,t);
 assert.equal(report.action,'points');
 assert.equal(report.points,3);
});
test('Oud dossier zonder toezichtveld bewaart het jaarverbod tot de eerstvolgende beoordeling. Faillissement staat apart',()=>{
 const w=reload(sample),t=w.teams.c0;
 dossier(w,t);
 delete t.watch11;
 t.cash=100000;
 check(w,t,true);
 assert.equal(V.report11(w,t).action,'ban');
 assert.equal(V.banned(t,w.year+1),false);
 w.day=14;V.distress22(w);
 assert.equal(w.decisions11.findLast(x=>x.id===t.id).action,'clear');
 assert.equal(t.watch11,null);
 check(w,t,false);
 t.insolvent22=true;
 check(w,t,true);
});
