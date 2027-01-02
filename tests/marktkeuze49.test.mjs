import assert from 'node:assert/strict';
import {test} from 'node:test';
import {start,desk49,rent,due,pay,ado,seller,player,C,B,M,D,L,F,Q,G} from './marktkeuze49.mjs';
import {summer} from './voorcontractpad.mjs';
const unique=(w,p,id)=>{
 const found=Object.values(w.teams).filter(t=>t.roster.some(a=>a.id===p.id));
 assert.deepEqual(found.map(t=>t.id),[id]);
 assert.equal(found[0].roster.filter(a=>a.id===p.id).length,1);
 assert.ok(!w.free.some(a=>a.id===p.id));
};

test('KV-09 · bod op Lucas Prins, afwijzing met reden en zonder kosten of inschrijving',()=>{
 const w=start(),t=w.teams[ado],s=w.teams.c19,p=s.roster.find(a=>a.id==='p1y82t4k-3'),cash=t.cash;
 const q=D.proposal(w,t,p,s,2,6);
 assert.ok(M.offer(w,s.id,p.id,1,2,0,6,q.weekly,{today14:true}));
 M.settleOffers(w);M.settleOffers(w);
 assert.equal(w.bidLog.length,1);
 assert.equal(w.bidLog[0].state,'Afgewezen');
 assert.match(w.bidLog[0].reason17,/te laag|vervanging/);
 assert.equal(w.offers.length,0);assert.equal(t.cash,cash);
 unique(w,p,s.id);
 console.log('Afgewezen',p.name,w.bidLog[0].reason17,cash);
});

test('KV-09 · Vincent Kouamé op de laatste dag. Wachten en op tijd instemmen gaan uiteen',()=>{
 const w=start(),t=w.teams[ado],s=w.teams.c14,p=s.roster.find(a=>a.id==='pd9t2b7-7'),cash=t.cash;
 w.day=26;
 const q=D.proposal(w,t,p,s,2,6);
 assert.ok(M.offer(w,s.id,p.id,172,2,0,6,q.weekly,{today14:true}));
 M.settleOffers(w);
 const [o]=w.offers;
 assert.equal(o.state,'counter');assert.equal(o.expires,26);
 const refused=structuredClone(w);
 assert.ok(!M.acceptCounter(refused,p.id));unique(refused,p,s.id);
 assert.match(refused.bidLog[0].reason17,/jaarafrekening/);
 // Same cash injection in both branches. A late agreement still fails.
 t.cash+=600;
 const v=structuredClone(w);
 assert.ok(M.acceptCounter(v,p.id),JSON.stringify([v.bidLog,v.offers]));unique(v,p,t.id);
 assert.equal(F.round9(v.teams[t.id].cash),F.round9(cash+600-o.ask-o.signing));
 w.day++;assert.ok(!M.acceptCounter(w,p.id));assert.ok(!M.revisedBid(w,p.id,o.ask));
 M.settleOffers(w);M.settleOffers(w);
 assert.equal(w.bidLog.length,1);assert.equal(w.bidLog[0].state,'Verlopen');
 assert.equal(t.cash,cash+600);unique(w,p,s.id);
 console.log('Deadline',p.name,o.ask,o.expires,w.bidLog[0].reason17);
});

test('KV-09 · Tygo Brouwer ontvangt tekengeld nu en loon bij aansluiting, één registratie',()=>{
 const w=start(),t=w.teams[ado],s=w.teams.c2,p=s.roster.find(a=>a.id==='p1owife6-7'),cash=t.cash;
 w.day=86;
 const q=B.contract42(w,t,null,p,3),o=M.preBid42(w,t,s,p,{role:q.role,years:3,weekly:q.weekly,sign:q.fee});
 assert.equal(o.reason,'');assert.equal(t.cash,cash);
 w.day=o.due;M.resolvePre42(w);M.resolvePre42(w);
 const x=M.agreement14(w,p);
 assert.equal(x.to,t.id);assert.equal(x.start,173);unique(w,p,s.id);
 assert.equal(t.cash,F.round9(cash-q.fee));assert.equal(M.summers42(w,t).weekly,q.weekly);
 summer(w);
 M.arrivePre42(w);unique(w,p,t.id);
 const a=w.teams[ado].roster.find(a=>a.id===p.id);
 assert.equal(Q.wage(a),q.weekly);assert.equal(a.contract,3);
 assert.equal(a.life20.events.filter(e=>e[2]==='Voorcontract uitgevoerd').length,1);
 console.log('Voorcontract',a.name,o.due,x.start,q.fee,q.weekly);
});

test('KV-09 · dezelfde aanvraag bij ADO in vier starts. De jaarprognose bepaalt de toestemming',()=>{
 for(const [current,owner] of [[false,false],['beide',false],['beide',true],['voorDuur',false],['voorDuur',true],[true,false],[true,true]]){
  const {w,desk,t,s,p}=desk49(owner,current);
  const terms=L.loanTerms(desk,s.id,p.id,.75,true);
  assert.ok(L.offer27(desk,s,t,p,.75,true,null,2).ok);
  assert.deepEqual([terms.fee,terms.share,terms.option],[69,.75,330]);
  const before=F.commitment42(desk,t).rows[0],after=F.commitment42(desk,t,p,L.budget42(terms)).rows[0];
  const annual=F.round9(52*Q.wage(p)*terms.share);
  assert.equal(F.round9(before.cash-after.cash),F.round9(terms.fee+annual));
  const intermediate=current==='voorDuur'||current==='beide';
  assert.deepEqual([t.cash,before.payroll,Q.wage(p),after.cash],current==='voorDuur'?[266.362,593.32,1.175,-52.625]:intermediate?
   [267.107,593.32,1.175,-51.88]:current?[293.662,593.32,1.175,-25.325]:[292.891,591.656,1.179,-24.588]);
  const permit=L.loanPermit11(desk,t,p,terms);
  assert.equal(permit.ok,!intermediate||owner);
  assert.match(permit.warning,/jaarafrekening/);
  if(current===true){
   const cash=t.cash;
   assert.ok(L.borrow(desk,s.id,p.id,.75,true));
   assert.equal(F.round9(cash-t.cash),terms.fee);
   unique(w,p,t.id);
   continue;
  }
  if(!intermediate||owner)continue;
  assert.match(permit.reason,/jaarafrekening/);
  const balances=()=>[t.cash,s.cash,t.flows,s.flows,w.globe20?.transfers,w.moves];
  const original=structuredClone(balances());
  for(const share of [.75,.5,0,1,.75]){
   const quote=L.loanTerms(desk,s.id,p.id,share,true);
   assert.match(L.loanPermit11(desk,t,p,quote).reason,/jaarafrekening/);
   assert.equal(L.borrow(desk,s.id,p.id,share,true),false);
   unique(w,p,s.id);
   assert.ok(!p.loan);
   assert.deepEqual(balances(),original);
  }
 }
});

test('KV-09 · zes keer bank, zes korte invalbeurten en zes basisduels bij dezelfde leenafspraak',()=>{
 const {w}=rent();
 for(const minutes of [0,1,90]){
  const v=structuredClone(w),t=v.teams[ado],p=t.roster.find(a=>a.id===player);
  const fs=v.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(0,6);
  for(const f of fs){
   v.day=f.day;
   const k=t.roster.indexOf(p),i=minutes===90?0:5;
   [t.roster[k],t.roster[i]]=[t.roster[i],t.roster[k]];
   const teams=[v.teams[f.h],v.teams[f.a]],side=teams.indexOf(t);
   const g=G.createMatch(...teams,{perHalf:6,first:side});
   if(minutes===1){
    g.half=2;g.clock.elapsed=g.clock.regular*89/90;
    assert.ok(G.substitute(g,side,0,5));
   }
   g.clock.elapsed=g.clock.regular;
   assert.ok(C.commitMatch(v,f,[0,0],null,g,null,teams));
   assert.ok(!C.commitMatch(v,f,[0,0],null,g,null,teams));
  }
  const q=L.progress27(v,t,p);
  assert.equal(q.available,540);assert.equal(q.minutes,6*minutes);
  assert.equal(q.gap>0,minutes!==90);
  assert.equal(p.mood17.state>0,minutes!==90);
  console.log('Speeltijd',p.name,q.target,q.minutes,q.available,p.mood17.state);
 }
});

test('KV-09 · prijs, loonaandeel, eerstvolgende betaling en eenmalige overname op beide kantoren',()=>{
 for(const [owner,current] of [[false,false],[true,false],[true,'voorDuur'],[false,true],[true,true]]){
  const {w,t,s,p,desk}=due(owner,600,current),before=t.cash,beforeParent=s.cash,l=p.loan;
  w.day--;
  assert.equal(L.buyLoan(desk,p.id),false);
  w.day++;
  const wait=structuredClone(w),unbought=wait.teams[t.id];
  const early=F.shortTerm42(desk,t),paid=t.flows.playerPaid11;
  assert.ok(L.buyLoan(desk,p.id));assert.ok(!L.buyLoan(desk,p.id));
  const next=F.shortTerm42(desk,t);
  assert.equal(F.round9(t.cash),F.round9(before-l.option));assert.equal(F.round9(s.cash),F.round9(beforeParent+l.option));
  assert.equal(Q.wage(p),l.agreed17.weekly);assert.equal(p.contract,l.agreed17.years+1);
  assert.equal(p.mood17.role,l.agreed17.role);
  assert.equal(next.day,early.day);assert.equal(next.day,D.payDay11(w,50));
  pay(w,50);pay(w,50);pay(wait,50);
  assert.equal(F.round9(t.flows.playerPaid11-paid),next.players);
  assert.equal(F.round9(unbought.flows.playerPaid11-paid),early.players);
  unique(w,p,t.id);
  console.log('Optie',owner,current,l.fee,l.option,l.share,before,next.day,early.players,next.players);
 }
});

test('KV-09 · laatste dag, niets doen, oude optie en geweigerde betaling',()=>{
 const source=due().w;
 for(const action of ['vandaag','wachten','oud','onbetaalbaar']){
  const w=structuredClone(source),t=w.teams[ado],s=w.teams[seller],p=t.roster.find(a=>a.id===player),l=p.loan;
  w.day=172;
  if(action==='oud')delete l.agreed17;
  if(action==='onbetaalbaar')t.cash=0;
  const before=t.cash,parent=s.cash;
  if(action==='wachten'){
   L.reviewLoanOptions(w);
   assert.ok(p.loan);
   w.finished=true;
   assert.ok(!L.buyLoan(w,p.id));
   L.returnLoans(w);L.returnLoans(w);
   unique(w,p,s.id);
   assert.ok(!p.loan);
   assert.equal(t.cash,before);assert.equal(s.cash,parent);
  }else if(action==='onbetaalbaar'){
   assert.ok(!L.optionPermit14(w,t,p).ok);assert.ok(!L.buyLoan(w,p.id));
   assert.ok(p.loan);assert.equal(t.cash,before);assert.equal(s.cash,parent);
  }else{
   const weekly=l.agreed17?.weekly??Q.wage(p);
   assert.ok(L.buyLoan(w,p.id));unique(w,p,t.id);
   assert.equal(p.contract,4);assert.equal(Q.wage(p),weekly);
   assert.equal(F.round9(t.cash-before),-l.option);
  }
 }
});

test('KV-09 · één keuze voor de kalender, beide kantoren en de bevestiging',()=>{
 const {w,p}=rent();
 assert.equal(L.optionalPurchase49(w,p),true);
 assert.equal(L.optionalPurchase49(w,{...p,loan:null}),false);
 for(const [terms,ok] of [[{option:null},false],[{option:0},true],[{year:w.year-1},false],
  [{end42:86},false],[{must28:true},false],[{purchase42:{trigger:'promotion'}},false],[{owner:'weg'},false]]){
  assert.equal(L.optionalPurchase49(w,{...p,loan:{...p.loan,...terms}}),ok);
 }
});

test('KV-09 · een Europese koopvoorwaarde geeft op de openingsdag geen oproep om zelf te kopen',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1,p=s.roster[7];
 p.contract=3;p.available20=w.year;t.cash=8766.396;t.roster.splice(4);
 const terms={rights:0,goal:0,must28:true,trigger42:'europe',security42:'none'};
 assert.ok(L.borrow(w,s.id,p.id,.75,true,terms));
 w.day=L.optionDay14(w);w.prepared=w.day-1;w.registered42=w.year;
 C.advance(w,{arrive:w.day,until:w.day});
 assert.equal(w.prepared,w.day);
 assert.equal(p.loan.purchase42.trigger,'europe');
 assert.ok(w.news.some(x=>x.msg?.includes?.('transfermarkt is weer open')));
 assert.ok(!w.news.some(x=>x.msg?.includes?.('koopopties')));
 assert.ok(!L.buyLoan(w,p.id));
});

test('KV-09 · de echte opening meldt een vrije koopoptie één keer aan het juiste kantoor',()=>{
 for(const owner of [false,true]){
  const {w,t,p}=rent(owner);
  w.day=L.optionDay14(w);w.prepared=w.day-1;w.registered42=w.year;
  for(let i=0;i<2;i++)C.advance(w,{arrive:w.day,until:w.day});
  assert.equal(w.prepared,w.day);assert.ok(p.loan);
  const notices=w.news.filter(x=>x.msg?.includes?.('koopopties'));
  assert.equal(notices.length,1,JSON.stringify(notices));
  assert.equal(notices[0].office32,t.id);
  assert.equal(!!notices[0].owner32,owner);
 }
});
