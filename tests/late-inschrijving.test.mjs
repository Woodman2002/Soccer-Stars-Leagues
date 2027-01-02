import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_competitions:T,world_recruitment:R}=await engine();
const sample=C.createWorld('c134',23901);
const owns=t=>f=>[f.h,f.a].includes(t.id);
const posted=w=>(w.deals||[]).filter(x=>x.id==='pxrkhmj-8');
const cash=(...clubs)=>clubs.map(t=>Math.round(t.cash*1000));
function waiting(day,base=sample){
 const w=structuredClone(base),t=w.teams.c134,s=w.teams.c17,p=s.roster.find(a=>a.name==='Tariq Nwosu');
 t.pending22=true;t.roster.length=4;t.search28={[p.id]:[s.id,26]};
 w.fixtures=w.fixtures.filter(f=>!owns(t)(f));
 delete w.invitation;
 w.day=w.prepared=day;
 assert.equal(t.name,'Huesca');assert.equal(p.id,'pxrkhmj-8');
 assert.equal(p.contract,1);assert.equal(T.registrationGap42(w,t),1);
 return {w,t,s,p};
}
for(const day of [16,17]){
 test('X-13 · Alleen de getekende vijfde telt op dag '+day+'. Eén huurbetaling en één bekerwedstrijd bij controle',()=>{
  const {w,t,s,p}=waiting(day),before=structuredClone(w);
  assert.deepEqual(T.entryDates(w,t,p),[18,153,157]);
  assert.equal(R.minutes42(w,t,p,undefined,'now',undefined,L.halfLoanEnd42(w)).minutes,90);
  assert.equal(L.pathway42(w,s,t,p).minutesAway,90);
  assert.equal(R.minutes42(w,t,t.roster[0],undefined,'now').games,0);
  assert.deepEqual(w,before);
  const quote=L.loanTerms(w,s.id,p.id,1,false);
  assert.ok(quote&&quote.end42===86&&quote.fee===9);
  assert.equal(w.fixtures.filter(owns(t)).length,0);
  assert.equal(C.entryOutlook49(w,t).issues,true);
  const [buyer,owner]=cash(t,s);
  assert.ok(L.borrow(w,s.id,p.id,1,false));
  assert.equal(L.borrow(w,s.id,p.id,1,false),false);
  assert.equal(t.roster.length,5);assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(p.loan.end42,86);
  assert.equal(R.minutes42(w,t,p,undefined,'now').minutes,90);
  assert.equal(C.entryOutlook49(w,t).issues,false);
  assert.equal(T.registrationGap42(w,t),0);
  assert.deepEqual(cash(t,s),[buyer-9000,owner+9000]);
  assert.equal(posted(w).length,1);
  assert.deepEqual(w.fixtures.filter(owns(t)).map(f=>f.day),[18,153,157]);
  assert.ok(!t.pending22);
  assert.notEqual(w.registered42,w.year);
  if(day===17){
   C.advance(w,{until:17});
   assert.equal(w.registered42,w.year);assert.equal(w.day,18);
   assert.ok(!t.pending22);assert.equal(posted(w).length,1);
   const cup=w.fixtures.filter(f=>owns(t)(f)&&f.type==='cup');
   assert.equal(cup.length,1);assert.equal(cup[0].day,w.day);
   const m=C.matchFor(w,cup[0]);
   assert.ok(m.teams.some(team=>team.roster.some(x=>x.id===p.id)));
  }
 });
}
test('X-13 · Dag 17 na het besluit of dag 18. Te laat voor Huesca en nog altijd vrij voor een andere huurclub',()=>{
 for(const team of ['c134','c17']){
  const {w,t,s,p}=waiting(17,team==='c17'?C.createWorld(team,23901):sample);
  const [buyer,owner]=cash(t,s);
  if(team===t.id){
   const initial=L.loanTerms(w,s.id,p.id,1,false);
   assert.ok(initial);C.advance(w,{until:17});
   assert.equal(w.day,17);assert.equal(w.registered42,w.year);
   assert.ok(w.news.some(n=>n.msg.includes('Huesca is bij de controle niet toegelaten')));
   for(const day of [17,18]){
    w.day=day;
    assert.deepEqual(T.entryDates(w,t,p),[]);
    assert.equal(L.loanPermit11(w,t,p,initial).ok,false);
    assert.equal(L.borrow(w,s.id,p.id,1,false),false);
    assert.deepEqual(cash(t,s),[buyer,owner]);
    assert.ok(t.pending22&&!p.loan&&s.roster.includes(p));
    assert.equal(posted(w).length,0);assert.equal(w.fixtures.filter(owns(t)).length,0);
   }
  }else{
   T.registration22(w);w.registered42=w.year;
   const available=L.loanDestinations(w,p.id);
   assert.ok(available.length>0&&available.every(x=>x.t!==t));
   const other=available.find(x=>x.t.name==='Helmond Sport')?.t;
   assert.ok(other);
   assert.equal(L.lend(w,p.id,t.id,1,false),false);
   assert.ok(L.lend(w,p.id,other.id,1,false));
   assert.ok(other.roster.includes(p)&&!s.roster.includes(p)&&!t.roster.includes(p));
   assert.equal(posted(w).length,1);assert.equal(posted(w)[0].to,other.id);
   assert.deepEqual(cash(t,s),[buyer,owner+1000*p.loan.fee]);
  }
 }
});
test('Geen speeldagen voor ongeoorloofde, te vroege of onvolledige inschrijving. Prognose vervuilt geen ander gesprek',()=>{
 const {w,t,s,p}=waiting(16);
 const report=R.report9(w,t,p);
 const injured={...report,injuredUntil:17};
 R.withViews14(w,()=>{
  for(const [x,count] of [[p,3],[injured,0],[report,3],[t.roster[0],0],[s.roster[1],3]]){
   assert.equal(R.minutes42(w,t,x,undefined,'now').games,count);
  }
  assert.equal(R.minutes42(w,t,p,undefined,'next').games,0);
 });
 for(const x of [injured,{...report,suspended20:17},{...report,coverSlot:0},{...report,contract:0}]){
  assert.deepEqual(T.entryDates(w,t,x),[]);
 }
 for(const change of [{absent9:['medical']},{founded21:{wait42:w.year}},{withdrawn22:w.year},{roster:t.roster.slice(0,3)}]){
  const trial=structuredClone(w),club=trial.teams[t.id];Object.assign(club,change);
  assert.deepEqual(T.entryDates(trial,club,p),[]);
 }
});
test('De prognose volgt per club exact de ingelote ronden, inclusief een vrije dag of vrijstelling',()=>{
 for(const count of [1,2,3,7,33,45]){
  const {w,t,s,p}=waiting(16);
  if(count===1)w.teams.c135.pending22=true;
  for(let i=2;i<count;i++){
   const id='extra'+i;
   w.teams[id]={id,country:t.country,division:4,roster:[]};
  }
  const dates=T.entryDates(w,t,p);
  assert.ok(!w.fixtures.some(owns(t)));
  s.roster.splice(s.roster.indexOf(p),1);t.roster.push(p);
  assert.ok(T.enrol22(w,t));
  assert.deepEqual(w.fixtures.filter(owns(t)).map(f=>f.day),dates);
 }
});
test('X-13 · Nieuwe blessure na een geldige huur. De bond trekt de deelname in zonder een tweede kasboeking',()=>{
 const {w,t,s,p}=waiting(16);
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 const paid=cash(t,s);
 assert.ok(w.fixtures.some(owns(t)));
 w.day=w.prepared=17;
 C.health21.injury(w,p,{kind:'Spierblessure',days:4},t);
 assert.equal(T.registrationGap42(w,t),1);
 C.advance(w,{until:17});
 assert.equal(w.day,17);assert.equal(w.registered42,w.year);
 assert.ok(t.pending22&&!w.fixtures.some(owns(t)));
 assert.equal(posted(w).length,1);assert.deepEqual(cash(t,s),paid);
 assert.ok(p.loan&&t.roster.includes(p)&&!s.roster.includes(p));
});
