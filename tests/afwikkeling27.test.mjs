import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_facilities:Y,world_abroad:B,world_finance:F,world_licence:V,world_competitions:K,
 world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
const world=()=>structuredClone(sample);
const euro=n=>Math.round((n||0)*1000);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function start(w){
 w.day=1;D.day20(w);C.academy14.open(w);
 w.day=17;K.registration22(w);w.registered42=w.year;w.day=18;D.day20(w);
}
function close(w){
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
}
function threats(w,clubs){
 // Een gecontroleerd ongedekt tekort. De gewone bond verleent twee weken.
 for(const a of clubs)a.cash=-1e7;
 w.day=56;V.distress22(w);
 for(const a of clubs)assert.deepEqual(a.deadline22,{day:70,year:1});
 w.day=63;V.distress22(w);
 w.day=69;V.distress22(w);
 for(const a of clubs)assert.ok(a.deadline22&&!a.insolvent22);
 w.day=70;
}
test('27-16, 26 · twee tegenstanders vallen tegelijk uit, met jeugd, buitenlandse huur, abonnementen, premie en een aandeelhouder',async()=>{
 let w=world(),t=w.teams.c0,r=w.teams.c3;
 start(w);
 r.owner20='Lokale aandeelhouders';
 const cost=D.shareQuote22(w,r,1).ask;
 assert.ok(cost>0&&D.payPrivate21(w,cost,'Loopbaan',w.club));
 const result=D.tradeOwner21(w,r,1,cost);
 assert.equal(D.ownerValue21(w,r).held,1,result);
 const reserve=w.private21.cash,manager=r.boss20.id,owner=t.id;
 const before=t.roster.map(p=>p.id),youth=t.intake14.players.map(p=>p.id);
 assert.ok(youth.length&&Y.setSupport(w,t,'medical',1));
 const sales=t.commerce9.deferred;
 // De gecontroleerde bekertak legt één verdiende en één niet meer te verdienen premie vast.
 const cup=K.fixture(w,30,t.id,'c6','cup',t.country,0,true);
 const next=K.fixture(w,90,t.id,'c7','cup',t.country,1,true);
 w.day=26;
 const p=t.roster[5],b=B.contacts44(w,t,p,.75)[0];
 assert.ok(B.lend44(w,t,p,.75,b.t.id));B.settle42(w);
 assert.ok(p.loan.abroad44&&b.t.roster.includes(p)&&!t.roster.includes(p));
 const home=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id&&f.day<=55).sort((a,b)=>a.day-b.day);
 assert.equal(home[0].a,r.id);
 for(const f of [home[0],cup,...home.slice(1)]){
  w.day=f.day;
  if(f===cup)C.commitMatch(w,f,[3,1],0);
  else C.simulateFixture(w,f);
  assert.ok(f.sc);
 }
 assert.equal(cup.winner,t.id);
 assert.ok(cup.prizes[0]>0);assert.equal(cup.prizes[0],t.prize);
 const paid=t.prize,toReturn=t.commerce9.deferred;
 assert.ok(toReturn>0&&toReturn<sales);
 const remaining=home.at(-1).a;
 const atStandings=()=>K.standings(w,t.country,0).find(a=>a.id===remaining).gp;
 assert.equal(atStandings(),1);
 threats(w,[t,r]);
 const budget=F.settlement(w,t,null,D.portion11(w));
 const oldStaff=w.private21.contract.club;
 V.distress22(w);
 assert.equal(w.estates22.length,2);
 assert.equal(w.withdrawals22.length,2);
 assert.equal(w.bankruptcies,2);
 assert.equal(atStandings(),0);
 assert.ok(home.every(f=>f.withdrawn22)&&cup.withdrawn22);
 const played=w.withdrawals22.flatMap(x=>x.played11);
 const cancelled=w.withdrawals22.flatMap(x=>x.cancelled11);
 assert.equal(new Set(cancelled).size,cancelled.length);
 assert.equal(cancelled.filter(x=>x===next.id).length,1);
 assert.equal(played.filter(x=>x===cup.id).length,1);
 assert.equal(w.fixtures.filter(f=>f.id===home[0].id).length,1);
 assert.equal(w.fixtures.filter(f=>f.id===next.id).length,0);
 assert.ok(!next.prizes);
 assert.equal(t.ledger.prizes,paid);assert.equal(t.prize,0);
 const e=w.estates22.find(x=>x.id===owner),other=w.estates22.find(x=>x.id===r.id);
 assert.equal(e.refund11,toReturn);
 assert.equal(other.stake11,1);assert.equal(other.basis11,cost);
 assert.equal(w.private21.cash,reserve);assert.ok(!w.owner21.portfolio[r.id]);
 assert.ok(w.unemployed20&&!w.private21.contract&&!t.support35);
 assert.equal(w.private21.contracts.filter(x=>x.club===oldStaff&&x.reason==='Faillissement').length,1);
 assert.equal(w.jobHistory.filter(x=>x.reason==='Faillissement').length,1);
 assert.equal(w.globe20.coaches.filter(x=>x.id===manager).length,1);
 assert.equal(t.ledger.operating,budget.operating);
 assert.equal(t.ledger.maintenance,budget.maintenance);
 assert.ok(!b.t.roster.includes(p)&&!p.loan);
 assert.deepEqual(new Set(e.released11),new Set(before));
 for(const id of before)assert.equal(w.free.filter(p=>p.id===id).length,1);
 for(const q of w.estates22){
  assert.ok(q.unpaidCoach>0&&q.unpaidPlayers11>0);
  assert.equal(q.creditors11.reduce((n,x)=>n+euro(x.amount),0),euro(q.claims11));
 }
 const check=JSON.stringify([w.estates22,w.withdrawals22,t.ledger]);
 w=await restore(w);t=w.teams[owner];V.distress22(w);F.endSales9(w,t);
 assert.ok(S.validWorld(w));assert.equal(JSON.stringify([w.estates22,w.withdrawals22,t.ledger]),check);
 close(w);
 t=w.teams[owner];
 assert.ok(S.validWorld(w)&&w.unemployed20);
 assert.equal(t.roster.length,7);assert.equal(t.division,4);
 assert.equal(w.estates22.length,2);
 assert.ok(!t.roster.some(p=>before.includes(p.id)||youth.includes(p.id)));
 assert.ok(!t.intake14?.players.length);
 assert.equal(t.alumni29.released,youth.length);
 for(const id of youth)assert.equal(w.free.filter(p=>p.id===id).length,1);
});
test('27-16 · personeelslast naar rato van dezelfde jaarbegroting',()=>{
 const w=world(),clubs=['c0','c3','c271'].map(id=>w.teams[id]);
 start(w);threats(w,clubs);
 const charges=clubs.map(t=>euro(F.staffCost45(w,t)*D.portion11(w)));
 V.distress22(w);
 assert.deepEqual(clubs.map(t=>euro(-t.flows.staff20)),charges);
});
test('27-16, H-F12/13 · wederzijdse facturen blijven bij de juiste boedel en toekomstige termijnen bereiken de curator op hun vervaldag',async()=>{
 let w=world();
 start(w);
 const [a,b,payer]=['c0','c3','c1'].map(id=>w.teams[id]);
 const accounts=[a.id,b.id];
 const bill=(to,from,amount,day=71)=>({year:1,day,to:to.id,from:from.id,amount});
 w.globe20.bills.push(bill(payer,a,5),bill(payer,a,3,73),bill(a,b,13),bill(b,a,7),
  {...bill(a,b,23),conditional:true,base:0});
 threats(w,[a,b]);V.distress22(w);
 const estates=()=>accounts.map(id=>w.estates22.find(x=>x.id===id));
 for(const [i,e] of estates().entries()){
  const x=e.creditors11.filter(x=>x.kind==='transfer');
  assert.equal(x.length,1);
  assert.equal(x[0].amount,i?7:13);
  assert.equal(w.estates22[x[0].estate22-1].id,accounts[1-i]);
  assert.equal(e.received,0);
 }
 const basis=euro(w.private21.cash),opening=euro(payer.cash),owed=euro(estates()[0].unpaidCoach);
 assert.ok(owed>8000);
 const pay=(day,expected)=>{
  w.day=day;D.day20(w);
  const [e,b]=estates();
  assert.equal(euro(w.teams[payer.id].cash),opening-expected);
  assert.equal(euro(w.private21.cash),basis+expected);
  assert.equal(euro(b.received),0);
  assert.equal(euro(e.received),expected);
  assert.equal(euro(e.paid11),expected);
  assert.equal(euro(e.claims11)-euro(e.unpaid11),expected);
  assert.equal(w.teams[e.id].cash,0);
  assert.ok(e.payments11.every(x=>x.kind==='salary'));
 };
 pay(70,0);pay(71,5000);pay(71,5000);
 w=await restore(w);assert.ok(S.validWorld(w));pay(72,5000);pay(73,8000);pay(73,8000);
 assert.deepEqual(estates()[0].payments11.map(q=>q.day),[71,73]);
 assert.equal(w.globe20.bills.filter(q=>q.to===payer.id).length,0);
});

test('De bond bewaart een gemiste inschrijving vóór faillissement, inclusief na laden en jaarwisseling',async()=>{
 let w=world();start(w);
 const id='c26',t=w.teams[id];
 t.pending22=true;
 w.fixtures=w.fixtures.filter(f=>f.h!==id&&f.a!==id);
 threats(w,[t]);V.distress22(w);
 const get=w=>w.withdrawals22.find(x=>x.club===id&&x.year===1);
 assert.ok(get(w).unregistered49);
 w=await restore(w);
 assert.ok(get(w).unregistered49);
 close(w);
 const rec=w.history[0].clubs[id];
 assert.ok(rec.unregistered49);assert.equal(rec.place,null);assert.equal(rec.withdrawn11,70);
 assert.ok((await restore(w)).history[0].clubs[id].unregistered49);
});
