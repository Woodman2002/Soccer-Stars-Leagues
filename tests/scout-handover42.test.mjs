import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_jobs:J,world_market:M,world_coach_talk:A,
 world_prices:P,world_recruitment:R,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);
function buy(w,t){
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 return D.office42(w,t);
}
function hire(w,t){
 const hire=D.ownerCandidates21(w,t).find(x=>!x.reason);
 assert.ok(hire);
 assert.match(D.offerOwner21(w,t,hire.id,hire.pay,hire.freedom),/Aangesteld/);
 return D.office42(w,t);
}
function sendAI(w,t,p){
 const start=t.cash;
 for(let d=0;d<25;d++){
  w.day=d;
  const q=T.quote(w,t,null,true);
  T.aiObserve(w,t,{p,fee:0,reserve:0},R.plans14(w,t));
  if(t.mission29){
   assert.equal(t.mission29[0],p.id);
   assert.equal(t.mission29[1],q.due);
   assert.equal(t.cash,Math.round((start-q.price)*1000)/1000);
   return q;
  }
 }
 assert.fail('Geen echte AI-opdracht gevonden');
}
function leads(w){
 const t=w.teams.c2,p=w.free[1];
 P.follow28(w,t,p,R.plans14(w,t),2);
 return structuredClone(w.follow28);
}
test('Nieuwe trainer neemt een lopende AI-opdracht over, inclusief prijs, doel, capaciteit en inleverdag',()=>{
 const w=structuredClone(sample),t=w.teams.c95,p=w.free[0];
 t.facilities.scouting=0;
 const q=sendAI(w,t,p),cost=t.cash,contacts=leads(w);
 assert.equal(T.capacity42(t),1);
 J.changeEmployer(w,t.id,false,true);
 assert.deepEqual(w.follow28,contacts);
 assert.equal(w.club,t.id);assert.equal(t.mission29,undefined);assert.equal(t.studies42,undefined);
 assert.equal(w.scout.price29,q.price);assert.equal(w.scout.due,q.due);
 assert.equal(T.orders42(w).length,1);assert.equal(w.scout.target20,p.id);
 assert.ok(!T.start(w,'','power',null,0,{},w.free[2].id));
 w.day=q.due-1;T.complete(w);
 assert.ok(!w.reports15?.length);
 ++w.day;T.complete(w);T.complete(w);
 assert.equal(t.cash,cost);assert.equal(T.orders42(w).length,0);
 assert.equal(w.reports15.length,1);assert.equal(w.reports15[0].rows[0].id,p.id);
 assert.ok(M.survey21(w,p).full);
});
test('Na ontslag blijven de brede en gerichte zoekopdrachten bij de betalende club',async()=>{
 let w=structuredClone(sample);w.day=8;
 let t=w.teams.c0;
 t.facilities.scouting=9;
 // The focused report must concern someone outside the broad search.
 // A free player's previous employer can now place him in that search.
 const p=w.free.find(x=>w.teams[x.prior20?.club]?.country!=='Nederland');
 assert.ok(p);
 assert.ok(T.start(w,'Nederland','power',null,0,{maxrating:95}));
 assert.ok(T.start(w,'','aim',null,0,{},p.id));
 const due=Math.max(...T.orders42(w).map(q=>q.due)),contacts=leads(w);
 assert.ok(A.dismissNow(w,'Andere koers'));
 assert.deepEqual(w.follow28,contacts);assert.equal(w.scout,null);
 assert.equal(T.orders42(w).length,0);
 assert.equal(t.scouts42.length,2);
 assert.ok(S.validWorld(w));
 w=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 t=w.teams.c0;const cash=t.cash;
 const target=w.free.find(x=>x.id===p.id);
 assert.ok(target);
 T.aiObserve(w,t,{p:target,fee:0,reserve:0},{insight:1,finance:1,youth:1});
 assert.ok(!t.mission29);
 w.day=due;
 M.settleOffers(w);T.reviewAI(w,t);T.reviewAI(w,t);
 assert.ok(!t.scouts42?.length);assert.equal(t.cash,cash);
 assert.equal(t.scoutReports42.length,2);assert.equal(T.prior(w,t,p),52);
 assert.ok(!w.reports15?.length);
 const broad=t.scoutReports42.find(x=>!x.focused21).rows;
 assert.ok(broad.length&&!broad.some(x=>x.id===p.id));
 assert.equal(T.prior(w,t,broad[0]),39);
 assert.ok(S.validWorld(w));
 J.changeEmployer(w,t.id,false,true);
 assert.equal(w.reports15.length,2);assert.ok(!t.scoutReports42);
 assert.equal(T.orders42(w).length,0);
});
test('Overname en verkoop wisselen de bevoegde balie zonder tweede betaling of inzage voor de werkgever',()=>{
 const w=structuredClone(sample),t=w.teams.c95,p=w.free[0];
 t.facilities.scouting=0;
 const q=sendAI(w,t,p),desk=buy(w,t);
 assert.equal(w.club,'c0');assert.ok(!w.scout);assert.equal(T.orders42(w).length,0);
 assert.equal(T.orders42(desk).length,1);
 assert.equal(desk.scout.target20,p.id);assert.equal(desk.scout.price29,q.price);
 assert.ok(!T.start(desk,'','power',null,0,{},w.free[2].id));
 assert.ok(!t.mission29);
 // Only the shareholding date is backdated to exercise a permitted sale.
 w.owner21.portfolio[t.id].since=w.year-1;
 assert.match(D.tradeOwner21(w,t,-2),/Verkocht/);
 assert.equal(t.scouts42.length,1);assert.ok(!t.desk42);
 const cash=t.cash;
 T.aiObserve(w,t,{p:w.free[2],fee:0,reserve:0},{insight:10,finance:1,youth:1});
 assert.ok(!t.mission29);
 w.day=q.due;T.reviewAI(w,t);T.reviewAI(w,t);
 assert.equal(t.cash,cash);assert.equal(t.scoutReports42.length,1);
 assert.equal(t.scoutReports42[0].rows[0].id,p.id);
 assert.equal(T.prior(w,t,p),52);assert.equal(T.prior(w,w.teams.c0,p),0);
 assert.ok(!w.reports15?.length);
});
test('Eigenaar draagt het bureau aan zichzelf over en neemt het terug zonder dubbele taken',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 buy(w,t);t.facilities.scouting=9;w.day=28;
 const ids=w.free.slice(0,2).map(p=>p.id),contacts=leads(w);
 for(const id of ids)assert.ok(T.start(w,'','aim',null,0,{},id));
 const dates=T.orders42(w).map(q=>q.due);
 const desk=hire(w,t);
 assert.deepEqual(T.orders42(w),[]);assert.deepEqual(T.orders42(desk).map(q=>q.target20),ids);
 assert.deepEqual(w.follow28,contacts);
 assert.match(D.ownerSelf21(w,t),/traint nu/);
 assert.deepEqual(T.orders42(w).map(q=>q.target20),ids);
 assert.deepEqual(T.orders42(w).map(q=>q.due),dates);assert.ok(!t.desk42);
 const cash=t.cash;
 w.day=Math.max(...dates);M.settleOffers(w);D.ownerDay22(w);M.settleOffers(w);
 assert.equal(w.reports15.length,2);
 assert.deepEqual(w.reports15.map(x=>x.rows[0].id).sort(),ids.sort());
 assert.equal(t.cash,cash);assert.ok(S.validWorld(w));
});
test('Oudere dubbele opdracht wordt één dossier op de vroegste datum, zonder fictieve prijs',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.facilities.scouting=9;
 const [p,r]=w.free;
 assert.ok(T.start(w,'','power',null,0,{},p.id));
 const cash=t.cash;
 t.studies42=[[p.id,2,'free']];t.mission29=[r.id,5,'free'];
 assert.deepEqual(T.orders42(w).map(q=>[q.target20,q.due]),[[p.id,2],[r.id,5]]);
 assert.equal(T.orders42(w).length,2);
 w.day=2;T.complete(w);
 assert.equal(w.reports15.length,1);assert.equal(w.reports15[0].rows[0].id,p.id);
 assert.equal(w.scout.target20,r.id);assert.equal(w.scout.price29,undefined);
 w.day=5;T.complete(w);T.complete(w);
 assert.equal(w.reports15.length,2);assert.equal(w.reports15[0].rows[0].id,r.id);
 assert.equal(t.cash,cash);
});
