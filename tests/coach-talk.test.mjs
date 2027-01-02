import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_coach_talk:T,world_jobs:J,world_deals:D,world_board:B,world_competitions:L,world_finance:F,hall32:H}=await engine();
const newGame=(club='c0')=>C.createWorld(club,13);
const reload=w=>{const x=JSON.parse(JSON.stringify(w));D.init20(x);H.sync(x);T.migrate(x);return x};
function vacancies(w,ids){
 if(w.private21.contract)w.private21.contract.buy=0;
 for(const id of ids){
  J.cover(w,w.teams[id]);
  assert.ok(T.apply(w,id));
  assert.equal(T.apply(w,id),false);
 }
 w.day+=4;J.coachInterest(w);
 return ids.map(id=>T.current(w,id))
}
function bid(w,r,year=w.year,sign=0){
 assert.equal(r.state,'Uitnodiging');
 assert.ok(T.bargain(w,r));
 assert.equal(T.sign(w,r).length>0,true);
 assert.equal(T.propose(w,r,{...r.terms,start:year,pay:Math.ceil(.78*r.terms.pay),sign}),'');
 assert.equal(r.state,'Aanbod');
 return r
}
function end(w,lose=false){
 // Isolate the transition from match physics. Use the actual league tables
 // and real fixtures with controlled scores rather than simulating a season.
 w.finished=true;w.day=172;
 for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=lose&&f.h===w.club?[0,5]:lose&&f.a===w.club?[5,0]:[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
 if(lose){
  w.private21.trust[w.club]=-12;
  w.teams[w.club].boss20.record22=[{year:1,club:w.club,w:0,d:0,l:14,base:900,opposition:850}];
 }
}
test('Eerste concept, vrij pakket, tegenvoorstel, akkoord, herladen en precies één handtekening',()=>{
 let w=newGame();
 // Het bestuur kan de gevraagde bekerbonus betalen uit de kas van V bij zaad 13.
 w.teams.c0.cash=9780.881;
 assert.ok(T.first(w));
 C.advance(w,{until:0,stop:false});
 assert.equal(w.day,0);
 const r=T.current(w,w.club);
 assert.equal(w.private21.contract,null);
 assert.equal(T.propose(w,r,{...r.terms,pay:330,years:3,stay34:10,cup34:30,raise34:7},'project'),'');
 assert.equal(r.state,'Tegenvoorstel');
 assert.ok(r.terms.pay<330);
 assert.ok(T.respond(w,r,'accept'));
 assert.equal(w.private21.contract,null);
 assert.ok(T.validate(w));
 w=reload(w);
 const opened=T.current(w,w.club);
 assert.equal(opened.state,'Akkoord');
 assert.equal(T.sign(w,opened),'');
 const c=w.private21.contract;
 assert.equal(c.cup34,30);
 assert.equal(c.raise34,7);
 assert.equal(c.pay,r.terms.pay);
 assert.ok(T.sign(w,opened));
 assert.equal(w.private21.contracts.length,1);
 assert.equal(reload(w).private21.contract.pay,c.pay);
});
test('Restloon vervangt een vaste ontslagvergoeding en is geen korting op die vergoeding',()=>{
 const original=newGame();
 assert.ok(T.first(original));
 function offer(fullExit,exit){
  const w=structuredClone(original),r=T.current(w,w.club);
  assert.ok(r.terms.exit>0);
  assert.equal(T.propose(w,r,{...r.terms,fullExit,exit},'trade'),'');
  return r
 }
 const rest=offer(true,0);
 assert.match(rest.message,/nog geen concessie/);
 assert.equal(rest.sent.exit,0);
 assert.deepEqual(offer(true,9999),rest);
 const fixed=offer(false,0);
 assert.match(fixed.message,/We zien je concessie/);
});
test('Direct vrij of na afwijzing, geen fictief dienstverband of salaris en tijd kan doorlopen',()=>{
 for(const team of [null,'c0']){
  const w=newGame(team);
  if(team){
   T.first(w);assert.ok(T.respond(w,T.current(w,w.club),'decline'));
  }
  assert.ok(w.unemployed20);
  assert.equal(w.private21.contract,null);
  assert.equal(w.private21.contracts.length,0);
  assert.equal(w.hall32.spells.filter(x=>x.id==='me').length,0);
  C.advance(w,{until:1,stop:false});
  assert.ok(w.day>0);
  D.payroll21(w,.5);
  assert.equal(w.private21.cash,0);
  assert.ok(Object.values(w.teams).every(t=>t.boss20.id!=='me'));
 }
});
test('Twee concrete aanbiedingen, bewijs, bedenktijd, pauze, hervatten en verlopen',()=>{
 const w=newGame(null);w.day=40;
 const [r,s]=vacancies(w,['c3','c4']);
 bid(w,r);bid(w,s);
 assert.equal(T.offers(w).length,2);
 assert.equal(T.propose(w,r,{...r.terms},'proof'),'');
 assert.match(r.message,/concreet/);
 const due=s.until;
 assert.ok(T.respond(w,s,'time')&&s.until>due);
 assert.equal(T.respond(w,s,'time'),false);
 assert.ok(T.respond(w,s,'pause'));
 assert.equal(T.offers(w).length,1);
 assert.ok(T.respond(w,s,'resume'));
 w.day=due+1;J.coachInterest(w);
 assert.equal(r.state,'Verlopen');assert.ok(T.sign(w,r));
 assert.equal(w.jobOffer.id,s.id);
 assert.ok(T.respond(w,s,'stop'));
 assert.equal(T.apply(w,s.id),false);
 w.day+=5;assert.ok(T.apply(w,s.id,null,true));
 assert.equal(T.current(w,s.id).state,'Interesse');
});
test('Overdreven eisen en herhaalde bluf leveren geen blijvende korting op',()=>{
 const w=newGame();T.first(w);const r=T.current(w,w.club);
 assert.ok(T.propose(w,r,{...r.terms,pay:-1}));
 assert.equal(T.propose(w,r,{...r.terms,pay:999999}),'');
 assert.equal(r.state,'Onderhandeling');
 assert.ok(T.sign(w,r));
 const c={...r.terms,pay:205,years:1};
 assert.equal(T.propose(w,r,c,'last'),'');
 assert.equal(T.propose(w,r,{...c,pay:210},'options'),'');
 assert.ok(r.cred<0);assert.ok(r.lines.some(x=>x.text.includes('uiterste bod')));
 for(let i=0;i<14;i++)assert.equal(T.propose(w,r,c,'project'),'');
 assert.ok(r.cred< -5);assert.ok(r.lines.length<=10);
 assert.ok(T.validate(w));
});
test('Zelf verlengen of uitnodiging bestuur, onvoldoende vertrouwen blijft een bezwaar',()=>{
 for(const board of [false,true]){
  const w=newGame(),a=w.private21;
  a.contract.until=1;
  w.day=101;
  if(board)J.coachInterest(w);else T.invite(w,w.teams.c0);
  const r=T.current(w,'c0');
  assert.match(r.why,board?/bestuur/:/Verlenging/);
  bid(w,r,2);
  assert.equal(T.sign(w,r),'');
  assert.equal(a.next.start,2);
  assert.equal(a.contract.until,1);
  assert.equal(w.jobOffer,undefined);
  end(w);assert.ok(C.newSeason(w));
  assert.equal(w.private21.contract.start,2);
  assert.equal(w.private21.contract.pay,r.terms.pay);
  assert.equal(w.private21.next,undefined);
 }
 const w=newGame();
 end(w,true);w.private21.contract.until=1;
 assert.ok(B.boardReport(w).trust<33);
 const r=T.invite(w,w.teams.c0);
 assert.equal(r.state,'Afgewezen');
 assert.match(r.message,/lager salaris/);
 const result=D.coachDeal21(w,w.club,{...w.private21.contract,start:2,pay:1});
 assert.ok(result.refused);
});
test('Vrijwillig vertrek betaalt verdiend loon, terugkeer vormt een nieuwe periode',()=>{
 const w=newGame(),a=w.private21;
 w.day=38;
 const due=D.accrual10(a.contract.pay,D.portion11(w));
 assert.ok(T.leave(w));assert.equal(a.cash,due);
 assert.equal(T.leave(w),false);assert.equal(T.apply(w,'c0'),false);
 w.day=55;assert.ok(T.apply(w,'c0'));w.day+=4;J.coachInterest(w);
 const r=T.current(w,'c0');
 bid(w,r);assert.equal(T.sign(w,r),'');
 assert.equal(w.club,'c0');assert.ok(!w.unemployed20);
 D.payroll21(w,D.portion11(w));assert.equal(a.cash,due);
 const spells=w.hall32.spells.filter(x=>x.id==='me'&&x.c==='c0');
 assert.equal(spells.length,2);
 assert.ok(spells.some(x=>x.end&&x.why==='Vrijwillig vertrek'));
 assert.equal(spells.filter(x=>!x.end).length,1);
});
test('Directe overstap, geen dubbel loon en een andere werkgever na herladen',()=>{
 const w=newGame(),a=w.private21;
 w.day=40;
 const [r]=vacancies(w,['c4']);
 a.contract.buy=9;
 const due=D.accrual10(a.contract.pay,D.portion11(w));
 bid(w,r,w.year,2);
 const prev=w.teams.c0.cash;
 assert.equal(T.sign(w,r),'');
 assert.equal(w.teams.c0.cash,F.round9(prev+9-due));
 assert.equal(w.teams.c0.boss20.caretaker21,true);
 assert.equal(a.cash,due+2);
 assert.equal(w.club,'c4');
 D.payroll21(w,D.portion11(w));assert.equal(a.cash,due+2);
 const again=reload(w);
 assert.equal(again.private21.cash,a.cash);
 assert.equal(Object.values(again.teams).filter(t=>t.boss20.id==='me').length,1);
});
test('Getekende overstap blijft uitgesteld tot de seizoenswissel, ook na herladen',()=>{
 let w=newGame();w.day=40;
 const [r,s]=vacancies(w,['c3','c4']);
 bid(w,r,2,2);bid(w,s);
 const old=w.private21.contract;
 assert.equal(T.sign(w,r),'');
 assert.equal(s.state,'Teruggetrokken');
 assert.equal(w.club,'c0');
 assert.equal(w.private21.cash,0);
 assert.equal(w.private21.contract,old);
 assert.equal(w.jobOffer.signed,true);
 assert.equal(T.leave(w),false);
 w=reload(w);end(w);
 assert.equal(C.newSeason(w,'c4'),false);
 assert.ok(C.newSeason(w));
 assert.equal(w.club,'c3');
 assert.equal(w.private21.contract.club,'c3');
 assert.equal(w.private21.contract.pay,r.terms.pay);
 assert.equal(w.private21.entries.filter(e=>e[2]==='Tekengeld').length,1);
 assert.equal(w.teams.c3.boss20.id,'me');
 assert.equal(w.jobOffer,undefined);
});
test('Ontslag bij tegenvallende resultaten en contractafloop blijven verschillende gebeurtenissen',()=>{
 for(const fired of [true,false]){
  const w=newGame(),t=w.teams.c0,c=w.private21.contract;
  Object.assign(c,{fullExit:true,extend:false,until:fired?3:1,years:fired?3:1});
  Object.assign(t.board20,{negotiation:0,finance:0});
  end(w,true);
  assert.equal(!!J.dismissal(w),fired);
  assert.ok(C.newSeason(w));
  assert.ok(w.unemployed20);
  assert.equal(w.private21.contract,null);
  assert.equal(w.jobHistory.at(-1).reason,fired?'Ontslag':'Einde contract');
  assert.equal(w.private21.entries.filter(e=>e[2]==='Ontslagvergoeding').reduce((n,e)=>n+e[3],0),fired?2*c.pay:0);
 }
});
test('Oud voorstel zonder gespreksrecord krijgt de oorspronkelijke termijn en blijft tekenbaar',()=>{
 const w=newGame();w.day=90;
 w.jobOffer={id:'c4',signed:false,until:93};
 T.migrate(w);T.migrate(w);
 assert.equal(T.offers(w).length,1);
 const r=T.current(w,'c4');
 assert.equal(r.until,93);
 assert.ok(T.validate(w));
 assert.equal(T.sign(w,r),'');
 assert.equal(w.private21.next.club,'c4');
});
test('Bij faillissement van de nieuwe club na vrijgave herleeft het oude contract niet',()=>{
 const w=newGame();w.day=40;w.private21.contract.until=1;
 const [r]=vacancies(w,['c3']);bid(w,r,2,2);
 assert.equal(T.sign(w,r),'');
 end(w);
 const to=w.teams.c3;to.opening=to.cash=-1000000;
 assert.ok(C.newSeason(w));
 assert.ok(to.licence.bankruptcies);
 assert.ok(w.unemployed20);
 assert.equal(w.private21.contract,null);
 assert.ok(!w.private21.next&&!w.jobOffer);
 assert.ok(w.teams.c0.boss20.caretaker21);
 assert.ok(!w.private21.entries.some(x=>x[2]==='Tekengeld'));
 assert.ok(!w.hall32.spells.some(x=>x.id==='me'&&!x.end));
});
test('Een eerste afwijzing verandert de inschattingen van een beginnende trainer niet',()=>{
 const free=newGame(null),b=free.unemployed20;
 for(const id of ['c0','c27','c261']){
  const w=newGame(id);T.first(w);T.respond(w,T.current(w,id),'decline');
  const current=w.unemployed20;
  assert.equal(current.rating,b.rating);
  assert.equal(current.rep,b.rep);
  assert.deepEqual(current.boss.craft32,b.boss.craft32);
  assert.equal(current.boss.style,b.boss.style);
  assert.equal(D.draftCoach21(w,w.teams.c4,1,D.applicant10(w)).pay,D.draftCoach21(free,free.teams.c4,1,D.applicant10(free)).pay);
 }
});
test('Werkelijke interim-vacatures kunnen door de AI worden ingevuld en de juiste trainers krijgen loon',()=>{
 const w=newGame(null),open=J.openings15(w).map(x=>[x.t,x.t.boss20]);
 assert.ok(open.length);
 for(w.day=7;w.day<=35;w.day+=7)J.coachInterest(w);
 const changed=open.filter(([t,b])=>t.boss20.id!==b.id);
 assert.ok(changed.length);
 for(const [t,b] of changed){
  assert.equal(t.boss20.deal21.club,t.id);
  assert.ok(b.deal21.paid>0);
  assert.equal(t.boss20.deal21.startDay34,t.coachAppointment.day);
  assert.equal(w.hall32.spells.filter(x=>x.c===t.id&&!x.end).length,1);
 }
 assert.equal(w.private21.cash,0);
});
test('Vrijwillige opzegging gaat vóór een latere negatieve beoordeling',()=>{
 const w=newGame();
 w.private21.resign=true;
 end(w,true);
 assert.equal(J.dismissal(w),null);
 assert.ok(C.newSeason(w));
 assert.equal(w.jobHistory.at(-1).reason,'Vrijwillig vertrek');
 assert.ok(!w.private21.entries.some(x=>x[2]==='Ontslagvergoeding'));
 assert.ok(!w.private21.settlementDue34);
 end(w);
 assert.ok(C.newSeason(w));
 assert.equal(w.history[0].board,undefined);
 assert.ok(w.history[0].unemployed20);
});
test('Een externe club ziet haar eigen voorstel nooit als bewijs van een concurrent',()=>{
 const w=newGame(null);w.day=40;
 const [r]=vacancies(w,['c3']);bid(w,r);
 assert.equal(T.propose(w,r,{...r.terms},'proof'),'');
 assert.match(r.message,/geen ander voorstel/);
});
