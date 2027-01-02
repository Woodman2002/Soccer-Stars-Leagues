import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_licensing:L}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_deals:D,world_finance:F,world_licence:V,world_competitions:K}=await engine();
const sample=C.createWorld('c4',23901);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function owner(){
 const w=structuredClone(sample),t=w.teams.c0;
 t.owner20='Lokale aandeelhouders';
 const cost=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,cost,'Loopbaan',w.club);
 assert.match(D.tradeOwner21(w,t,51,cost),/Je bezit/);
 w.year++;w.day=16;
 t.debt20=0;t.cash=10000;
 t.ledger={year:w.year-1,balance9:{profit:200}};
 return {w,t};
}
function restriction(w,t){
 t.watch11={level:6,ban:true,action:'ban',deficit:0,shortfall:1,reserve:0,
  initial:1,started:0,sinceYear:w.year,lateDay:0,lateYear:w.year,deadline:28};
 t.licence={year:w.year,action:'points',points:2,ban:true,years:1};
}
function rights(w,t){
 const player=w.free.find(p=>D.persona20(p).security>.5);
 return {credit:F.credit9(w,t),dividend:D.ownerDividend21(w,t),transfer:V.permit11(w,t,'transfer',0,1).ok,
  player:D.outlook(w,t,player,null).diff};
}
test('H-017, H-020 en 27-12 · historische puntenaftrek blijft, actuele beperkingen eindigen na herstel',async()=>{
 const {w,t}=owner(),baseline=rights(w,t);
 assert.ok(baseline.credit>0&&baseline.dividend>0);
 restriction(w,t);
 const blocked=rights(w,t);
 assert.equal(blocked.credit,0);assert.equal(blocked.dividend,0);assert.equal(blocked.transfer,false);
 assert.notEqual(blocked.player,baseline.player);
 t.cash=0;t.playerDue11=.001;
 assert.equal(V.recheck44(w,t),false);
 const copy=await restore(w),club=copy.teams[t.id];
 const history=structuredClone(club.licence);
 club.cash=10000.001;
 F.settlePlayers11(copy,club);
 V.recheck44(copy,club);
 const count=copy.decisions11.length;
 V.recheck44(copy,club);V.distress22(copy);
 assert.equal(copy.decisions11.length,count);
 assert.equal(V.report11(copy,club).points,2);
 assert.deepEqual(club.licence,history);
 const restored=rights(copy,club);
 console.log('Publieke maatregel',baseline,blocked,restored);
 assert.deepEqual(restored,baseline);
 const loaded=await restore(copy),team=loaded.teams[club.id];
 assert.deepEqual(rights(loaded,team),baseline);
 delete team.watch11;
 assert.deepEqual(rights(loaded,team),blocked);
 team.licence.year=w.year-1;
 assert.deepEqual(rights(loaded,team),baseline);
});

test('27-12 · oude bankbeperking zonder actueel dossier eindigt na een toets, de historische teller blijft',async()=>{
 const {w,t}=owner(),baseline=rights(w,t);
 assert.ok(baseline.credit>0);delete t.watch11;
 t.licence={years:1};
 assert.equal(F.credit9(w,t),0);
 assert.equal(V.banned(t,w.year),false);
 assert.ok(V.permit11(w,t,'transfer',0,1).ok);
 const saved=await restore(w),club=saved.teams[t.id];
 assert.equal(F.credit9(saved,club),0);
 const balance=club.cash;
 club.playerDue11=.001;
 assert.equal(V.recheck44(saved,club),false);
 assert.equal(F.credit9(saved,club),0);
 F.settlePlayers11(saved,club);
 assert.equal(club.cash,F.round9(balance-.001));
 V.recheck44(saved,club);
 assert.ok(F.credit9(saved,club)>0);
 assert.deepEqual(club.licence,{years:1});
 assert.notEqual(club.watch11,undefined);
 const again=await restore(saved);
 assert.equal(F.credit9(again,again.teams[t.id]),F.credit9(saved,club));
 for(const action of ['plan','oversight','limit']){
  t.licence={years:1,year:w.year,action};
  assert.equal(F.credit9(w,t),0);
  t.licence.year=w.year-1;
  assert.equal(F.credit9(w,t),baseline.credit);
 }
 t.licence={years:1,year:w.year,action:'warning'};
 assert.equal(F.credit9(w,t),baseline.credit);
 t.licence={years:1};t.watch11=null;
 assert.deepEqual(rights(w,t),baseline);
});
