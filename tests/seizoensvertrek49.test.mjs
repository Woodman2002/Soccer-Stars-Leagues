import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_jobs:J,world_board:B,world_deals:D,
 world_coach_finance:F,world_competitions:L,world_simulation_jobs:S}=await engine();

function slot(){
 const w=C.createWorld('c0',13),t=w.teams.c0,a=w.private21,c=a.contract;
 Object.assign(t.board20,{negotiation:0,finance:0});
 Object.assign(c,{fullExit:true,until:3,years:3});
 delete w.invitation;
 w.finished=true;w.day=w.prepared=172;
 for(const f of w.fixtures)f.sc=f.h===w.club?[0,5]:f.a===w.club?[5,0]:[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[country,
  Array.from({length:5},(_,d)=>L.standings(w,country,d).map(t=>t.id))]));
 a.trust[w.club]=-12;
 t.boss20.record22=[{year:1,club:w.club,w:0,d:0,l:14,base:900,opposition:850}];
 return {w,t,a,c};
}

test('Ontslag gaat vóór een verouderde vertrekknop. Afgewezen opdracht boekt en wijzigt niets',async()=>{
 const {w,t,a,c}=slot(),r=B.boardReport(w);
 assert.deepEqual([r.rank,r.trust,c.pay],[8,5,242]);
 const decision=J.closingChoice49(w,r);
 assert.ok(decision.reason);assert.equal(decision.canQuit,false);
 const original=JSON.stringify(w);
 await assert.rejects(S.executeJob({job:'season',w,options:{quit:true}}),/bestuursbeslissing/);
 assert.equal(JSON.stringify(w),original);
 w.quit20=true;
 assert.equal(J.dismissal(w),decision.reason);
 const balance=t.cash;
 D.settlementCareer21(w,J.dismissal(w),null);
 assert.equal(a.balance.Ontslagvergoeding,484);
 assert.equal(a.balance.Salaris,242);
 assert.equal(F.severance(w,c),0);
 assert.equal(F.exit(w,t,c),0);
 assert.equal(t.flows.coach21,-726);
 assert.equal(Math.round(t.cash*1000),Math.round(balance*1000)-726000);
});

test('Ontslag vóór een ondertekende verlenging rekent het nieuwe contract precies één keer af',()=>{
 const {w,t,a,c}=slot();
 c.until=c.years=1;
 const next=a.next={...c,start:2,years:2,until:3,pay:211,sign:20};
 const decision=J.closingChoice49(w);
 assert.ok(decision.reason);assert.equal(decision.canQuit,false);
 assert.equal(F.severance(w,next),422);
 D.settlementCareer21(w,decision.reason,null);
 assert.equal(a.balance.Ontslagvergoeding,422);
 assert.equal(t.flows.coach21,-664);
 assert.equal(a.next,undefined);
 assert.equal(a.contracts.filter(e=>e.reason==='Ontslag vóór verlenging').length,1);
 assert.equal(F.exit(w,t,next),0);
});

test('Een eerdere opzegging blijft geldig. De cluboptie werkt alleen bij voldoende vertrouwen en zonder getekende afspraak',()=>{
 const {w,t,a,c}=slot();
 a.resign=true;
 const choice=J.closingChoice49(w);
 assert.equal(choice.reason,null);assert.equal(choice.canQuit,false);assert.equal(choice.resigned,true);
 c.until=c.years=1;c.extend=true;
 const trust=35-Math.round(t.board20.patience*6);
 assert.equal(J.option49(w,{trust}),false);
 delete a.resign;
 assert.equal(J.option49(w,{trust:trust-1}),false);
 assert.equal(J.option49(w,{trust}),true);
 assert.equal(J.closingChoice49(w).expires,true);
 w.jobOffer={id:'c3',signed:true};
 assert.equal(J.option49(w,{trust}),false);
 assert.equal(J.closingChoice49(w).canQuit,false);
 delete w.jobOffer;
 a.resign=true;w.quit20=true;
 D.settlementCareer21(w,J.dismissal(w),null);
 assert.equal(c.until,1);assert.equal(a.balance.Ontslagvergoeding||0,0);
});
