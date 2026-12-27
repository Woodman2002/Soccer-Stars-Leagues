import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_coach_talk:T,world_jobs:J,world_deals:D,world_coach_finance:F,
 world_market:M,world_licence:L,world_finance:{round9:round},hall32:H}=await engine();
const {world_storage:S,ui_desk:UI,ui_coach_talk:talk}=await engine('ui/game.js','ui/career.js');
const detail='Het bestuur ontslaat je na tegenvallende prestaties.';
function reopen(w){
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy));
 D.init20(copy);H.sync(copy);T.migrate(copy);
 assert.ok(S.validWorld(copy));
 return copy
}
test('Tussentijds ontslag rekent loon en restcontract één keer af en sluit alleen het clubdienstverband',()=>{
 let w=C.createWorld('c0',13);
 const a=w.private21,c=a.contract,t=w.teams.c0,b=t.boss20,start=t.cash;
 Object.assign(t.board20,{finance:0,negotiation:0});
 Object.assign(c,{fullExit:true,until:2,years:2});
 b.record22=[{year:1,club:t.id,w:0,d:1,l:6,base:600,opposition:600}];
 w.day=85;
 D.payroll21(w,.25,t);
 const earned=D.accrual10(c.pay,D.portion11(w));
 w.watchlist=[t.roster[0].id];w.scout={due:90};
 assert.ok(T.dismissNow(w,detail));
 assert.equal(a.balance.Salaris,earned);
 assert.equal(a.balance.Ontslagvergoeding,round(2*c.pay-earned));
 assert.equal(a.cash,2*c.pay);
 assert.equal(t.cash,round(start-a.cash));
 assert.equal(a.contract,null);
 assert.equal(a.contracts[0].endDay34,85);
 assert.equal(b.record22[0].end34,85);
 assert.ok(b.record22[0].shared);
 assert.equal(w.jobHistory.at(-1).detail,detail);
 assert.equal(w.unemployed20.boss,b);
 assert.ok(t.boss20.caretaker21&&t.boss20.deal21.club===t.id);
 assert.equal(w.scout,null);
 assert.deepEqual(w.watchlist,[]);
 assert.equal(T.apply(w,t.id),false);
 assert.equal(w.alert16,true);
 w=reopen(w);
 w.day+=15;
 assert.equal(T.apply(w,t.id),false);
 const vacancies=talk.list(w,'Vacatures');
 assert.match(vacancies,/Na je ontslag kun je hier pas volgend seizoen/);
 assert.doesNotMatch(vacancies,/ct34:apply:c0"/);
 assert.equal(T.dismissNow(w,detail),false);
 D.payroll21(w,.75,w.teams.c0);
 assert.equal(w.private21.cash,2*c.pay);
 assert.equal(w.private21.entries.filter(e=>e[2]==='Ontslagvergoeding').length,1);
 assert.equal(w.hall32.spells.filter(x=>x.id==='me'&&x.why==='Ontslag'&&x.end).length,1);
 assert.equal(w.hall32.spells.filter(x=>x.c===t.id&&!x.end).length,1);
 assert.ok(!w.globe20.coaches.some(x=>x.id==='me'));
});
test('Een externe uitnodiging en schikking blijven bruikbaar na ontslag, herladen en een directe aanstelling',()=>{
 let w=C.createWorld('c23',23901);
 const a=w.private21,t=w.teams.c23,c=a.contract;
 Object.assign(t.board20,{negotiation:1,finance:1});
 Object.assign(c,{until:1,years:1,exit:5});
 w.day=77;
 const own=T.invite(w,t);
 assert.equal(own.state,'Uitnodiging');
 // Feed the real contact handler two shortlisted clubs, without simulating their scouting weeks.
 const ids=J.openings15(w).filter(x=>x.now).slice(0,2).map(x=>x.t.id);
 assert.equal(ids.length,2);
 const msg=T.contacts(w,ids.map(c=>({id:'me',c,stage:3,why:'Interim'})),[]);
 M.note(w,msg);
 const letter=w.news[0],id=ids[0];
 assert.equal(UI.category(msg),'Trainer');
 assert.ok(UI.mailbox(w,'Actie nodig').includes(msg));
 assert.ok(UI.letter(w,letter).includes('ct34:open:'+id+'"'));
 assert.match(UI.letter(w,letter),/Reageer uiterlijk/);
 assert.ok(T.dismissNow(w,detail));
 assert.equal(own.state,'Ingetrokken');
 assert.equal(T.apply(w,t.id),false);
 w=reopen(w);
 const r=T.current(w,id);
 w.day=r.until;
 J.coachInterest(w);
 assert.equal(T.current(w,id),r);
 assert.match(UI.letter(w,letter),/Reageer vandaag/);
 assert.ok(T.bargain(w,r));
 assert.equal(T.propose(w,r,{...r.terms,pay:Math.ceil(.78*r.terms.pay),sign:0}),'');
 // A live invitation cannot spend an insolvent employer's money. Test
 // the same signed terms again with the settlement funded in cash.
 const target=w.teams[id],opening=target.cash;
 target.cash=-1;
 assert.match(T.sign(w,r),/clubkas is onvoldoende/);
 assert.ok(w.unemployed20);
 assert.equal(T.current(w,id),r);
 target.cash=round(Math.max(0,opening)+F.severance(w,target.boss20.deal21)+target.boss20.deal21.pay);
 assert.equal(T.sign(w,r),'');
 assert.equal(w.club,id);
 assert.equal(w.private21.contract.buyout,0);
 assert.ok(!w.unemployed20);
 assert.doesNotMatch(UI.letter(w,letter),/ct34:open:|Reageer vandaag/);
 w=reopen(w);
 const old=w.teams.c23,bill=old.unpaid22.find(x=>x.settlement34);
 assert.equal(bill.amount,c.exit);
 const cash=w.private21.cash;
 assert.ok(F.decide(w,old,bill,'reject'));
 assert.equal(F.decide(w,old,bill,'reject'),false);
 assert.equal(w.private21.cash,round(cash+c.exit));
 assert.deepEqual(w.hall32.spells.filter(x=>x.id==='me'&&!x.end).map(x=>x.c),[id]);
 assert.ok(S.validWorld(w));
});
test('Eigenaar, getekende vervolgafspraken en vrijwillige opzegging zijn beschermd tegen dubbel vertrek',()=>{
 const w=C.createWorld('c0',15),a=w.private21;
 for(const [obj,k,v] of [[w,'owner21',{active:w.club}],[a,'next',{club:w.club}],[w,'jobOffer',{id:'c3',signed:true}],[a,'resign',true],[w,'finished',true]]){
  const before=obj[k];obj[k]=v;
  assert.equal(T.dismissNow(w,detail),false);
  obj[k]=before;
 }
 assert.equal(w.teams.c0.boss20.id,'me');
 assert.equal(a.entries.length,0);
 assert.equal(w.unemployed20,undefined);
});
test('De handtekening controleert opnieuw de oude loonperiode, open verplichtingen en de afkoop',()=>{
 const w=C.createWorld('c23',23901),t=w.teams.c0,source=w.teams.c23;
 J.cover(w,t);H.sync(w);w.day=77;
 const assistant=t.boss20,old=assistant.deal21,contract=w.private21.contract,buy=contract.buy;
 assert.ok(T.contacts(w,[{id:'me',stage:3,c:t.id,why:'Interim'}],[]));
 const r=T.current(w,t.id);
 assert.ok(T.bargain(w,r));
 assert.equal(T.propose(w,r,{...r.terms,pay:Math.ceil(.78*r.terms.pay),sign:1}),'');
 assert.equal(r.state,'Aanbod');
 const due=D.accrual10(old.pay,D.portion11(w)),upfront=buy+r.terms.sign;
 assert.ok(due>0&&buy>0);
 const balance=source.cash;
 // An offer was affordable at the time of negotiation. Since then the
 // club spent some of the cash and a transfer instalment fell due.
 t.cash=upfront;
 assert.ok(T.sign(w,r));
 w.globe20.bills.push({to:t.id,from:'c1',amount:3,year:w.year});
 t.cash=round(upfront+due+3-.001);
 assert.ok(T.sign(w,r));
 assert.equal(w.club,source.id);
 assert.equal(source.cash,balance);
 assert.equal(w.private21.contract,contract);
 assert.equal(t.boss20,assistant);
 assert.equal(old.paid,0);
 assert.equal(w.private21.entries.length,0);
 assert.equal(r.state,'Aanbod');
 // Even a fee-free replacement must leave room for both kinds of arrears.
 const outstanding={...t,cash:round(due+3+.005),salaryDue22:.002,playerDue11:.004};
 assert.equal(D.coachPermit11(w,outstanding,0,old.pay,true).ok,false);
 outstanding.cash=round(outstanding.cash+.001);
 assert.ok(D.coachPermit11(w,outstanding,0,old.pay,true).ok);
 t.cash=round(upfront+due+3);
 assert.equal(T.sign(w,r),'');
 assert.equal(t.cash,3);
 assert.equal(t.salaryDue22,0);
 assert.equal(t.assistant40.earned21,due);
 assert.equal(w.club,t.id);
});
test('Een assistent ontvangt ook achterstallig loon na terugkeer in de staf en bij uitkering uit de boedel',()=>{
 let w=C.createWorld('c23',23901),t=w.teams.c0;
 const boss=t.boss20;
 J.cover(w,t);H.sync(w);w.day=77;t.cash=0;
 D.payroll21(w,D.portion11(w),t);
 const id=t.boss20.id,debt=t.salaryDue22;
 assert.ok(debt>0);
 J.standDown(w,t);t.boss20=boss;H.sync(w);
 w=reopen(w);t=w.teams.c0;
 const before=t.boss20.earned21;
 t.cash=debt;
 D.settleSalary22(w,t);D.settleSalary22(w,t);
 assert.equal(t.assistant40.id,id);
 assert.equal(t.assistant40.earned21,debt);
 assert.equal(t.salaryDue22,0);
 w.estates22=[{id:t.id,received:0,paid11:0,claims11:2,payments11:[],
  creditors11:[{kind:'salary',id,paid:0,amount:2}]}];
 L.collectEstate11(w,1,1);
 L.collectEstate11(w,1,2);
 assert.equal(t.assistant40.earned21,round(debt+2));
 assert.equal(t.boss20.earned21,before);
});
