import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_players:Q,world_career:C,world_deals:D,world_finance:F,world_loans:L,world_recruitment:R}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A,ui_transfer_terms:T,world_storage:S}=await engine('ui/game.js','ui/month.js');
const same=(e,a)=>assert.ok(Math.abs(e-a)<.00101,e+' tegenover '+a);

test('Meerjarenplan – gelijke loonsom vandaag, doorlopende verplichtingen of concrete vacatures morgen',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,p=w.free[0];
 w.day=5;
 const quote=years=>{
  for(const q of t.roster)q.contract=years;
  return F.commitment42(w,t,p,{years:4,weekly:28});
 };
 const short=quote(1),long=quote(4);
 assert.equal(short.rows.length,4);
 assert.equal(short.rows[0].payroll,long.rows[0].payroll);
 const existing=52*t.roster.reduce((s,q)=>s+Q.wage(q),0);
 for(let year=1;year<4;year++){
  const a=short.rows[year],b=long.rows[year];
  same(a.payroll,52*28);
  same(b.payroll-a.payroll,existing);
  assert.equal(a.cover.openings.length,5);
  assert.equal(a.cover.missing,4);
  assert.ok(a.annual>0);
  assert.equal(b.annual,0);
  assert.ok(a.downside<a.cash);
  assert.ok(b.downside<b.cash);
 }
 // The board can spend actual reserves, once. One year's surplus cannot
 // cover a deficit in every later year of the same deal.
 t.cash=1000;
 assert.equal(quote(4).ok,false);
 t.cash=100000;
 assert.equal(quote(4).ok,true);
 const late=F.commitment42(w,t,p,{years:4,weekly:28,start:164,options20:{extend:true}});
 assert.equal(late.rows[4].payroll,52*28);
 assert.equal(late.rows[5].payroll,0);
 assert.equal(late.rows[5].option,52*28);
});

test('Vier gehuurde basisspelers tegelijk terug – iedere reserve kan één plek overnemen',()=>{
 const w=C.createWorld('c3',23901),t=w.teams.c3;
 for(const p of t.roster)p.contract=3;
 const starters=R.squad42(w,t).five.slice(0,4);
 const owned=F.commitment42(w,t);
 assert.equal(owned.rows[1].cover.openings.length,0);
 for(const p of starters)p.loan={owner:'c1',year:w.year,start:0,fee:0,share:1,option:null};
 L.loanChange22(w);
 const roster=JSON.stringify(t.roster);
 const rental=F.commitment42(w,t),next=rental.rows[1];
 same(rental.rows[0].payroll,owned.rows[0].payroll);
 same(owned.rows[1].payroll-next.payroll,52*starters.reduce((s,q)=>s+Q.wage(q),0));
 assert.equal(next.cover.openings.length,4);
 assert.equal(new Set(next.cover.openings.map(x=>x.successor)).size,4);
 assert.equal(next.cover.missing,0);
 assert.ok(next.cover.rotation>0);
 assert.match(A.commitment42(w,t),/4 basisplaatsen/);
 assert.equal(JSON.stringify(t.roster),roster);
 const original=R.squad42(w,t);
 t.roster=original.five.concat(original.bench[0]);
 const sparse=F.commitment42(w,t).rows[1].cover;
 assert.equal(sparse.openings.filter(x=>x.successor).length,1);
 assert.equal(sparse.missing,3);
 assert.ok(sparse.starters>0);
 assert.equal(t.roster.length,6);
 t.roster=[];
 const empty=F.commitment42(w,t).rows[1].cover;
 assert.equal(empty.missing,5);
 assert.equal(empty.starters,0);
 assert.equal(t.roster.length,0);
});

test('Eén kas – nieuw tekengeld, termijnen, voorwaardelijke bonus en optie zijn afzonderlijk zichtbaar',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,p=w.teams.c1.roster.at(-1);
 const deal={weekly:8,years:3,fee:407,instalment:393,options20:{title28:7,extra:31}};
 const before=F.commitment42(w,t);
 const bill={to:t.id,from:'c2',year:w.year+1};
 w.globe20.bills.push({...bill,amount:127},{...bill,amount:11,conditional:true,base:2});
 const plan=F.commitment42(w,t,p,deal),next=plan.rows[1];
 assert.equal(plan.reserved,127);
 same(plan.free,t.cash-127-407);
 same(before.rows[0].cash-plan.rows[0].cash,407+52*8);
 same(before.rows[1].cash-next.cash,407+2*52*8+127+393);
 assert.equal(next.instalments,127+393);
 assert.equal(next.conditional-before.rows[1].conditional,7+31+11);
 assert.equal(plan.rows[2].instalments,0);
 assert.equal(plan.rows[2].conditional-before.rows[2].conditional,7);
 const html=A.commitment42(w,t,p,deal);
 assert.match(html,/Na betaling en reserveringen/);
 assert.match(html,/Kas bij tegenvallers/);
 assert.match(html,/Voorwaardelijke bedragen/);
 assert.match(T.terms17(w,p,'c1'),/contractPlan42/);
 assert.match(T.loanControls,/value="0"/);
 assert.doesNotMatch(html+T.knowledge20(w,p),/NaN|undefined|Infinity/);
});

test('Geen loonaandeel is iets anders dan geen huursom – opslaan, terughaalrecht, schorsing en terugbetaling',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1,p=s.roster[5];
 w.day=5;p.contract=3;
 assert.equal(L.borrow(w,s.id,p.id,0,false,{rights:1,goal:0}),false);
 t.roster.splice(4);
 const home=F.playerCost11(w,s),away=F.playerCost11(w,t),opening=t.cash;
 assert.ok(L.borrow(w,s.id,p.id,0,false,{rights:1,goal:0}));
 assert.ok(p.loan.fee>0);
 same(t.cash,opening-p.loan.fee);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 same(F.playerCost11(w,s).payroll,home.payroll);
 same(F.playerCost11(w,t).payroll,away.payroll);
 w.day=54;p.suspended20=60;
 // The date alone does not mean PSV could field the player. Keep both
 // the original pro-rata case and the new protection before first use.
 const unused=JSON.parse(JSON.stringify(w));
 const club=unused.teams[t.id],suspended=club.roster.find(a=>a.id===p.id);
 assert.equal(L.progress27(unused,club,suspended).available,0);
 assert.match(L.end27(unused,club,suspended,1),/nog niet inzetbaar/);
 same(club.cash,opening);
 assert.equal(suspended.suspended20,60);
 p.usage14={rows:[[w.year,t.id,'*',1,0,0,0,67,90,1]],recent:[]};
 assert.equal(L.progress27(w,t,p).available,90);
 const expected=opening-p.loan.fee+L.refund27(w,p.loan);
 assert.equal(L.end27(w,t,p,2),false);
 assert.match(L.end27(w,t,p,1),/nog niet inzetbaar/);
 assert.equal(p.suspended20,60);
 assert.equal(L.end27(w,t,p,1),false);
 same(t.cash,expected);
 same(F.playerCost11(w,s).payroll,home.payroll);
 same(F.playerCost11(w,t).payroll,away.payroll);
 assert.deepEqual([s.roster.filter(q=>q.id===p.id).length,t.roster.filter(q=>q.id===p.id).length],[1,0]);
});

test('Huur met optie en verplichte overname – de vervolglonen staan bij de juiste werkgever',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1);
 p.contract=3;
 const option={loan:true,weekly:9,years:3,fee:2,share:.75,option:117};
 const original=F.commitment42(w,t),voluntary=F.commitment42(w,t,p,option);
 const mandatory=F.commitment42(w,t,p,{...option,must28:true,fee:119});
 assert.equal(voluntary.rows[0].option,117);
 assert.equal(mandatory.rows[0].option,0);
 same(voluntary.rows[0].payroll-original.rows[0].payroll,.75*52*Q.wage(p));
 same(mandatory.rows[0].payroll-voluntary.rows[0].payroll,
  (9-.75*Q.wage(p))*52*(1-D.portion11(w,L.optionDay14(w))));
 for(let i=1;i<=3;i++){
  same(voluntary.rows[i].payroll,original.rows[i]?.payroll??0);
  same(voluntary.rows[i].option-(original.rows[i]?.option??0),9*52);
  same(mandatory.rows[i].payroll-voluntary.rows[i].payroll,9*52);
 }
});

test('Tegenbod en cluboptie – direct voorstel verandert de raming, geen afschrijving vóór een akkoord',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,p=w.teams.c1.roster.at(-1),q=t.roster[0];
 const offer={owner:'c1',id:p.id,years:3,ask:251,signing:17,state:'counter',flags:{split:true},personal17:8};
 const initial=t.cash;
 const projected=T.counterPlan42(w,t,offer);
 assert.match(projected,/Nieuwe vaste termijn/);
 assert.match(projected,/125.000/);
 assert.notEqual(T.counterPlan42(w,t,offer,{price:200}),projected);
 assert.notEqual(T.counterPlan42(w,t,offer,{weekly:9}),projected);
 assert.equal(T.counterPlan42(w,t,{...offer,state:'open'}),'');
 q.contract=2;
 q.terms20={extend:true};
 const renewal=T.optionPlan42(w,t,q);
 assert.match(renewal,/Na betaling en reserveringen/);
 assert.equal(q.contract,2);
 assert.ok(q.terms20.extend);
 assert.equal(t.cash,initial);
 assert.equal(D.due20(w,t),0);
 assert.doesNotMatch(renewal+projected+A.business9(w,t),/NaN|undefined|Infinity/);
});

test('Opleidingshuur zonder huursom – minuten, volgende toezegging en vertrouwen bij terugkeer',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1);
 w.day=5;
 // Four fit players leave a genuine vacancy. The parent still has three
 // contract years after return and values the player's development.
 t.roster.splice(4);
 s.board20.youth=t.board20.youth=1;
 p.contract=4;p.potential=95;p.mood17.role=0;
 const payroll=F.playerCost11(w,t).payroll;
 assert.equal(L.loanTerms(w,s.id,p.id,0,false).fee,0);
 assert.ok(L.borrow(w,s.id,p.id,.5,false,{rights:1,goal:80}));
 assert.equal(p.loan.fee,0);
 same(F.playerCost11(w,t).payroll-payroll,52*(1-D.portion11(w))*.5*Q.wage(p));
 w.day=28;
 // Two identical starts in a controlled minute log. A second request
 // without any new available minutes cannot create a fresh promise.
 p.usage14={rows:[[w.year,t.id,'*',2,0,0,0,0,180]]};
 assert.ok(L.talk27(w,t,p,1,'request'));
 assert.equal(L.talk27(w,t,p,1,'request'),false);
 assert.equal(p.loan.pact27.warning,180);
 assert.ok(p.loan.pact27.pledge);
 const result=minutes=>{
  const copy=JSON.parse(JSON.stringify(w));
  const buyer=copy.teams[t.id],parent=copy.teams[s.id],q=buyer.roster.at(-1);
  copy.day=90;
  q.usage14.rows[0][7]=minutes;
  q.usage14.rows[0][8]=1080;
  same(L.progress27(copy,buyer,q).follow,minutes/900);
  assert.ok(L.end27(copy,buyer,q,1));
  assert.equal(L.end27(copy,buyer,q,1),false);
  const memory=L.memory27(copy,parent,buyer);
  assert.equal(memory.n,1);
  return memory.trust;
 };
 assert.ok(result(900)>0);
 assert.ok(result(0)<0);
});
