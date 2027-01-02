import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_market:M,world_loans:L,world_finance:F,world_deals:D,world_competitions:T,core_players:P}=await engine();

function copyCase(sample){
 const teams={...sample.teams};
 for(const id of ['c0','c1','c2'])teams[id]=structuredClone(teams[id]);
 return {...sample,teams,globe20:structuredClone(sample.globe20)};
}
const controls=w=>JSON.stringify([w.teams.c0,w.teams.c1,w.globe20,w.news]);
function setup(seed=23901,club='c0'){
 const w=oudeBeginstand(seed,club),{c1:parent,c0:tenant,c2:other}=w.teams;
 w.day=w.prepared=17;parent.cash=20000;
 for(const t of [parent,tenant,other])t.licenceYear9=w.year;
 const [p,r,s]=parent.roster.splice(4);
 function loan(x,t,weekly,share){
  x.contract=3;x.week17=weekly;
  x.loan={owner:parent.id,year:w.year,start:4,option:null,fee:12,share,paused17:x.mood17,
   pact27:{goal:66,rights:1,refund42:'half',penalty42:2,cause42:'any',start:P.overall(x),home:0}};
  D.reset17(x,2,t.id,w.year);
  t.roster.push(x);
 }
 loan(p,tenant,.801,.5);L.loanChange22(w);
 function step(){
  C.advance(w,{until:17,stop:false});
  assert.equal(w.day,18);
  assert.equal(w.registered42,w.year);
 }
 return {w,parent,tenant,other,p,r,s,loan,step};
}
test('Na de laatste biedingen kan een vijfde speler vóór zijn eerste huurminuut terugkomen',()=>{
 const {w,parent,tenant,p,step}=setup();
 assert.equal(T.registrationGap42(w,parent),1);
 assert.equal(L.progress27(w,tenant,p).available,0);
 const owner=F.playerCost11(w,parent,1,true),guest=F.playerCost11(w,tenant,1,true),cash=tenant.cash;
 const due=L.settlement42(w,p.loan,1).net;
 const salary=52*L.remaining42(w,p)*p.week17*p.loan.share;
 assert.equal(due,8);
 step();
 assert.ok(parent.roster.includes(p)&&!p.loan&&!tenant.roster.includes(p));
 assert.equal(parent.pending22??false,false);
 assert.equal(parent.cash,20000-due);assert.equal(tenant.cash,cash+due);
 const invoice=F.playerCost11(w,parent),released=F.playerCost11(w,tenant);
 assert.equal(invoice.payroll,Math.round((owner.payroll+salary)*1000+1e-7)/1000);
 assert.equal(released.payroll,Math.round((guest.payroll-salary)*1000+1e-7)/1000);
 assert.equal(p.life20.events.at(-1)[6][4],'recall');
 assert.ok(w.news.some(x=>x.msg?.includes(p.name)&&x.msg?.includes('inschrijving')));
});
test('Een herstelde bezetting, een tijdelijk gat en een nieuw tekort worden op de inschrijfdatum opnieuw beoordeeld',()=>{
 for(const seed of [123,23903]){
  const {w,parent,p,r}=setup(seed);
  w.day=16;
  L.review27(w);
  assert.deepEqual(L.recallEntry49(w),[]);
  assert.ok(p.loan);
  parent.roster.push(r);
  w.day=17;
  assert.deepEqual(L.recallEntry49(w),[]);
  assert.ok(p.loan);
  r.suspended20=18;
  assert.equal(L.recallEntry49(w).length,1);
  assert.ok(!p.loan);
  const once=JSON.stringify(w);
  assert.deepEqual(L.recallEntry49(w),[]);
  assert.equal(JSON.stringify(w),once);
 }
});

test('Geen terugroep buiten het recht, zonder inzetbare speler, zonder inschrijfmogelijkheid of uit de menselijke directiekamer',()=>{
 const sample=setup().w;
 const cases={
  'geen recht':({a})=>a.rights=0,
  'alleen huurder':({a})=>a.rights=2,
  'speeltijd gehaald':({a})=>a.cause42='minutes',
  'geen blessure':({a})=>a.cause42='injuries',
  'voorwaardelijke koop':({l})=>l.purchase42={trigger:'title'},
  'koopverplichting':({l})=>l.must28=true,
  'geblesseerd':({p})=>p.injuredUntil=18,
  'geschorst':({p})=>p.suspended20=18,
  'tijdelijke invaller':({p})=>p.coverSlot=0,
  'zelfde dag':({l})=>l.start=17,
  'voorbij':({l})=>l.end42=17,
  'jaar verlopen':({l})=>l.year--,
  'twee vacatures':({parent})=>parent.roster.pop(),
  'stadion ontbreekt':({parent})=>parent.absent9=['stand'],
  'opbouwjaar':({parent,w})=>(parent.founded21={wait42:w.year}),
  'failliet':({parent})=>parent.insolvent22=true,
  'huurder failliet':({tenant})=>tenant.insolvent22=true,
  'huurder teruggetrokken':({tenant,w})=>tenant.withdrawn22=w.year,
  'teruggetrokken':({parent,w})=>parent.withdrawn22=w.year,
  'trainer':({parent,w})=>w.club=parent.id,
  'werkgever':({parent,w})=>w.employer22=parent.id,
  'eigenaar':({parent,w})=>(w.owner21={active:parent.id}),
  'controle voorbij':({w})=>w.registered42=w.year,
  'seizoen voorbij':({w})=>w.finished=true,
  'aangepaste competitie':({w})=>w.custom=true,
 };
 for(const [label,change] of Object.entries(cases)){
  const w=copyCase(sample),{c0:tenant,c1:parent}=w.teams,p=tenant.roster.at(-1),l=p.loan;
  change({w,parent,tenant,p,l,a:l.pact27});
  const old=controls(w);
  assert.deepEqual(L.recallEntry49(w),[],label);
  assert.equal(controls(w),old,label);
 }
});

test('Geen terugroep bij een onbetaalbare vergoeding, open factuur, te duur contract of verboden uitgave',()=>{
 const sample=setup().w;
 const cases={
  'één euro te weinig':({parent})=>parent.cash=7.999,
  'loonachterstand':({parent})=>{parent.cash=8;parent.playerDue11=.001},
  'vervallen factuur':({parent,w})=>{parent.cash=8;w.globe20.bills.push({year:w.year,day:17,to:parent.id,from:'c2',amount:.001})},
  'toezicht':({parent})=>parent.watch11={level:5},
  'ongunstige jaarlast':({p,parent})=>{parent.cash=1e6;p.week17=1e5},
  'volgende loonweek':({parent,w})=>{parent.cash=8;w.globe20.bills.push({year:w.year,day:20,to:parent.id,from:'c2',amount:1e6})},
 };
 for(const [label,change] of Object.entries(cases)){
  const w=copyCase(sample),{c0:tenant,c1:parent}=w.teams,p=tenant.roster.at(-1);
  change({w,parent,tenant,p});
  const old=controls(w);
  assert.deepEqual(L.recallEntry49(w),[],label);
  assert.equal(controls(w),old,label);
 }
});

test('Bij twee vacatures werkt alleen een haalbare combinatie. Ook een korte huur telt tot de echte einddag',()=>{
 const {w,parent,tenant,other,p,r,s,loan}=setup();
 parent.roster.pop();
 loan(r,other,.37,1);loan(s,tenant,.015,.5);
 s.contract=1;s.loan.end42=L.halfLoanEnd42(w);
 p.loan.pact27.penalty42=1e5;
 L.loanChange22(w);
 const old=F.playerCost11(w,parent,1,true).payroll;
 const extra=[r,s].reduce((n,x)=>n+x.week17*x.loan.share*52*L.remaining42(w,x),0);
 const total=parent.cash+tenant.cash+other.cash;
 const notes=L.recallEntry49(w);
 assert.equal(notes.length,1);
 assert.ok(p.loan&&!r.loan&&!s.loan);
 assert.equal(parent.cash,20000-16);
 assert.equal(F.round9(total),F.round9(parent.cash+tenant.cash+other.cash));
 assert.equal(T.registrationGap42(w,parent),0);
 assert.equal(F.playerCost11(w,parent).payroll,Math.round((old+extra)*1000+1e-7)/1000);
});

test('Herstart op de controledag en doorspelen bewaren dezelfde verrekening en spelersgeschiedenis',()=>{
 const {w,p,step}=setup();
 const loaded=JSON.parse(JSON.stringify(w));
 step();
 C.advance(loaded,{until:17,stop:false});
 assert.ok(!p.loan);
 assert.deepEqual(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(loaded)));
});
test('Hetzelfde transfervrije aanbod sluit de laatste vacature alleen bij een handtekening vóór de controle',()=>{
 for(const [day,due] of [[15,17],[17,19]]){
  const {w,parent,p,step}=setup(23903);
  w.day=day;
  const a=w.free.find(x=>x.id==='p1fapjro-0');
  const deal=D.aiDeal(w,parent,a,null,0);
  assert.ok(deal&&M.hold28(w,parent,{seller:null,p:a,deal,fee:0},true));
  assert.equal(w.tenders28.at(-1).due,due);
  w.day=17;
  assert.equal(parent.roster.length,4);
  step();
  assert.ok(!parent.pending22);
  assert.equal(parent.roster.includes(a),due===17);
  assert.equal(!!p.loan,due===17);
  assert.equal(parent.roster.includes(p),due!==17);
 }
});
test('Een betaalbare terugkeer met blessuregrond kan. Een terugkeer zonder meerkosten hoeft een bestaande schuld niet meteen op te lossen',()=>{
 for(const free of [false,true]){
  const {w,parent,p,r}=setup();
  p.loan.pact27.cause42='injuries';
  r.injuredUntil=w.day+5;parent.roster.push(r);
  if(free){
   p.loan.share=0;p.loan.pact27.refund42='none';p.loan.pact27.penalty42=0;
   parent.cash=0;parent.watch11={level:5};parent.playerDue11=1e5;
  }
  const old=F.playerCost11(w,parent);
  assert.equal(L.recallEntry49(w).length,1);
  assert.ok(!p.loan);
  if(free){
   assert.equal(parent.cash,0);assert.equal(parent.playerDue11,1e5);
   assert.deepEqual(F.playerCost11(w,parent),old);
  }
 }
});
test('Bij een tweede tekort door een terugroep krijgt de andere verhuurder een eigen beoordeling',()=>{
 const {w,tenant,parent,other,p,loan}=setup();
 const fifth=tenant.roster[5];
 tenant.roster.splice(4,tenant.roster.length-5);
 assert.equal(tenant.roster.length,5);assert.ok(tenant.roster.includes(p));
 loan(fifth,other,.110,.5);
 fifth.loan.owner=tenant.id;
 tenant.cash=25000;w.club='c3';
 L.loanChange22(w);
 L.recallEntry49(w);
 assert.ok(parent.roster.includes(p)&&!p.loan);
 assert.ok(tenant.roster.includes(fifth)&&!fifth.loan);
 assert.equal(T.registrationGap42(w,parent),0);assert.equal(T.registrationGap42(w,tenant),0);
 assert.equal(tenant.cash,25000);
});
test('De club kiest zelf tussen sportief belang en een betaalbare lichtere loonlast. De huurder kan het besluit niet met een ander kassaldo veranderen',()=>{
 for(const focus of ['kas','spel'])for(const balance of [-1000,1e6]){
  const {w,parent,p,r,tenant,other,loan}=setup(123);
  loan(r,other,.801,.5);p.week17=2.6;
  tenant.cash=balance;other.cash=5000-balance;
  Object.assign(parent.board20,focus==='kas'?{finance:.9,risk:.15,immediate:.2}:{finance:.1,risk:.85,immediate:.8});
  L.loanChange22(w);
  assert.ok(P.overall(p)>P.overall(r));
  assert.equal(parent.roster.length,4);
  L.recallEntry49(w);
  assert.equal(parent.roster.length,5);
  assert.equal(parent.roster.includes(p),focus==='spel');
  assert.equal(parent.roster.includes(r),focus==='kas');
 }
});
test('De tweede termijn blijft bij de koper. Een nog te ontvangen bedrag financiert de terugkeer niet',()=>{
 const sample=setup(123).w;
 for(const scenario of ['zonder','betalen','beide']){
  const w=structuredClone(sample),{c0:tenant,c1:parent,c2:other}=w.teams,p=tenant.roster.at(-1);
  // A strong sporting case that is slightly more expensive than the
  // protected rights. Keep the comparison at identical cash balances.
  Object.assign(parent.board20,{finance:.1,risk:.85,immediate:.8});
  p.week17=110;
  const amount=20000,initial=parent.cash;
  if(scenario!=='zonder'){
   // Record both halves as in the actual market and equalise opening
   // balances so that only the deferred instalment varies at this desk.
   parent.cash+=amount;other.cash=20000;
   D.post20(parent,'signings',-2*amount);
   D.post20(other,'sales',2*amount);
   D.spread20(w,parent,other,other.roster[0],2*amount,{split:true});
   // In spread20, 'to' is the buying club that owes the invoice.
   // The selling club in 'from' has only a claim until collection.
   const [bill]=w.globe20.bills;
   assert.deepEqual([bill.to,bill.from,bill.amount,bill.day,bill.year],[parent.id,other.id,amount,1,w.year+1]);
   assert.equal(D.due20(w,parent),amount);
   assert.equal(D.due20(w,other),0);
   if(scenario==='beide'){
    tenant.cash=5*amount;
    w.globe20.bills.push({year:w.year,day:20,to:tenant.id,from:parent.id,amount});
   }
  }
  assert.equal(parent.cash,initial);
  L.recallEntry49(w);
  assert.equal(!p.loan,scenario==='zonder',scenario);
  if(scenario==='betalen'){
   w.year++;w.day=1;
   parent.cash=40000;
   const control=structuredClone(w);control.globe20.bills=[];
   D.day20(control);D.day20(w);
   assert.equal(parent.cash,control.teams.c1.cash-amount);
   assert.equal(other.cash,control.teams.c2.cash+amount);
   assert.equal(D.due20(w,parent),0);assert.equal(w.globe20.bills.length,0);
   const paid=[parent.cash,other.cash];
   D.day20(w);assert.deepEqual([parent.cash,other.cash],paid);
  }
 }
});
test('Een wederzijdse terugkeer opent een tweede beoordeling. Elke huur en vergoeding komt precies één keer terug',()=>{
 const {w,parent,p,r,tenant,other,loan}=setup();
 w.club='c3';tenant.cash=20000;
 const x=tenant.roster[5];
 tenant.roster.splice(4,tenant.roster.length-5);
 parent.roster.pop();
 loan(x,parent,.5,.5);x.loan.owner=tenant.id;
 loan(r,other,5,1);
 Object.assign(parent.board20,{finance:1,risk:0,immediate:0});
 L.loanChange22(w);
 assert.equal(T.registrationGap42(w,parent),1);
 assert.equal(T.registrationGap42(w,tenant),0);
 const balance=other.cash;
 L.recallEntry49(w);
 assert.equal(parent.cash,19992);assert.equal(tenant.cash,20000);assert.equal(other.cash,balance+8);
 for(const a of [p,r,x]){
  assert.ok(!a.loan);
  const target=a===x?tenant:parent;
  assert.equal(target.roster.filter(b=>b.id===a.id).length,1);
  const history=a.life20.events.filter(e=>e[0]===w.year&&e[1]===17&&e[6]?.[4]==='recall');
  assert.equal(history.length,1);assert.equal(history[0][6][7],8);
 }
 assert.equal(T.registrationGap42(w,parent),0);
 assert.equal(T.registrationGap42(w,tenant),0);
 const old=controls(w);
 L.recallEntry49(w);assert.equal(controls(w),old);
});
test('De eigenaar van de huurclub ontvangt de beslissing op de eigen balie. Hervatten boekt niets dubbel',()=>{
 const {w,parent,p,tenant}=setup();
 w.club='c3';
 w.owner21={active:tenant.id,portfolio:{[tenant.id]:{pct:60}}};
 C.advance(w,{until:17});
 assert.equal(w.day,17);assert.equal(w.registered42,w.year);
 assert.ok(!p.loan);
 const messages=()=>w.news.filter(n=>n.msg?.includes(p.name)&&n.msg?.includes('inschrijving'));
 assert.equal(messages().length,1);
 assert.equal(messages()[0].office32,tenant.id);
 assert.equal(messages()[0].owner32,true);
 const amounts=[parent.cash,tenant.cash];
 C.advance(w,{until:17});
 assert.equal(w.day,18);
 assert.deepEqual([parent.cash,tenant.cash],amounts);
 assert.equal(messages().length,1);
});
