import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_career:C,world_abroad:B,world_deals:D,world_finance:F,world_market:M,ui_transfer_terms:T,
 ui_shared:{cash}}=await engine('ui/game.js','ui/career.js');
const G=T.squadOutlook;

test('13-15 · Weekloon, gedeeltelijk seizoen, vaste looptijd, termijnen en premies blijven apart',()=>{
 const w=oudeBeginstand(23901);w.day=86;
 const terms={weekly:1.123,years:3,fee:69,instalment:61,options20:{goal28:4,promotion:13,appearance:1,title28:15,europe28:16,extra:17,adjust:true,extend:true}};
 assert.equal(D.portion11(w),.5);
 const before=JSON.stringify(terms),f=G.fixedSchedule(w,terms);
 assert.deepEqual(f.rows,[{year:1,salary:29.198,remaining:true},{year:2,salary:58.396,remaining:false},{year:3,salary:58.396,remaining:false}]);
 assert.equal(f.wages,145.99);assert.equal(f.fixed,275.99);
 assert.equal(JSON.stringify(terms),before);
 const full=G.fixedTerms(w,terms);
 for(const price of [1.123,4,13,15,16,17,29.198,58.396,69,61,145.99,275.99])assert.ok(full.includes(cash(price)),String(price));
 assert.match(full,/Per doelpunt/);assert.match(full,/Cluboptie|cluboptie/);assert.match(full,/aan verkoper/);
 assert.equal(G.fixedSchedule(w,{...terms,weekly:-1}),null);
 assert.equal(G.fixedTerms(w,{...terms,instalment:NaN}),'');
 assert.equal(G.fixedSchedule(w,{...terms,options20:{}}).fixed,f.fixed);
 assert.equal(G.fixedSchedule(w,{...terms,summer42:true,fee:7,instalment:0}).fixed,182.188);
 assert.equal(G.fixedSchedule(w,{loan:true,weekly:0,fee:11}).fixed,11);
});

test('13-15 · Eén speler op dezelfde dag verlengt, komt over of begint volgend jaar. De werkelijke looptijd volgt de ondertekening',()=>{
 for(const long16 of [false,true])for(const day of [0,86,163,164,170])for(const renew of [false,true]){
  const w=oudeBeginstand(23901),t=w.teams.c0,p=renew?t.roster[0]:w.free[0];
  Object.assign(w,{day,long16});
  const terms={renew,weekly:12.833,years:4,role:5,fee:89,options20:{}};
  const fixed=G.fixedSchedule(w,terms);
  const old=F.shortTerm42(w,t);
  assert.equal(G.contractDates(w,t,p,terms).years,fixed.rows.length);
  assert.deepEqual(F.shortTerm42(w,t),old);
  D.sign17(p,t,w,terms);
  assert.equal(p.contract,fixed.rows.length);
  assert.equal(fixed.fixed,F.round9(terms.weekly*52*(p.contract-D.portion11(w))+terms.fee));
 }
});

test('13-15 · Buitenlandse reactie. Begindatum en afrekening na het antwoord, geen begindag bij het indienen',()=>{
 const w=C.createWorld('c0',23901),s=B.employer42(w,'extBRA'),t=w.teams.c0,p=s.roster[0];
 const q=B.contract42(w,t,s,p);
 const fee=B.quote42(w,s,p,t).ask;
 t.cash=500000;
 const start=B.answerDate(w,s,p),cashBefore=t.cash;
 const terms={weekly:q.weekly,years:q.years,fee:fee+q.fee,start};
 const fixed=G.fixedSchedule(w,terms);
 assert.ok(start>w.day&&fixed.rows[0].remaining);
 assert.ok(fixed.fixed<G.fixedSchedule(w,{...terms,start:w.day}).fixed);
 const bid={weekly:q.weekly,years:q.years,role:q.role,sign:q.fee,fee};
 const answer=B.submit42(w,t,s,p,bid);
 assert.equal(answer.reason,'');assert.equal(answer.due,start);assert.equal(t.cash,cashBefore);
 w.day++;
 assert.equal(B.answerDate(w,s,p),start);
 w.day=start;B.settle42(w);
 assert.ok(t.roster.includes(p));
 assert.equal(p.week17,q.weekly);assert.equal(t.cash,F.round9(cashBefore-fixed.fee));
 assert.equal(fixed.wages,F.round9(52*p.week17*(p.contract-D.portion11(w))));
 assert.equal(fixed.rows.length,p.contract);
});

test('13-14 · Clubprijs, loon en wijzigingen apart. Een ander concept verandert het ontvangen bod niet',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,p=w.teams.c1.roster.at(-1);
 const incoming={owner:'c1',id:p.id,years:2,bid:156,ask:251,signing:17,state:'counter',flags:{split:true},week17:8,role17:6};
 const personal={...incoming,ask:156,personal17:9};
 const old=structuredClone(personal);
 const show=(o,x)=>T.counterPlan42(w,t,o,x);
 const price=show(incoming);
 assert.match(price,/Je bood/);assert.match(price,/Tegenbod/);
 assert.match(price,/156.000/);assert.match(price,/251.000/);
 assert.match(price,/125.000/);
 assert.match(show(personal),/class="askedChange">€\s9.000/);
 const copy=show(personal,{weekly:8.6,fee:18,years:3});
 assert.ok(copy.includes(cash(8.6)));assert.ok(copy.includes(cash(18)));
 assert.match(copy,/Looptijd 2 → 3/);
 assert.doesNotMatch(copy.split('Wijzigingen tegenover het tegenbod')[1].split('<\/small>')[0],/Transfersom/);
 assert.deepEqual(personal,old);
 assert.equal(show({...incoming,state:'open'}),'');
 assert.equal(show(incoming,{price:0.98}),'');
});

test('13-14 · Een tegenvoorstel noemt ook gewijzigde premies en voorwaarden, gelijkblijvende alleen in de vergelijking',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,p=w.teams.c1.roster.at(-1);
 const flags={buyout:true,releasePrice28:1300,appearance:5,goal28:6,title28:8,extend:true};
 const offer={owner:'c1',id:p.id,years:2,bid:156,ask:156,personal17:9,signing:17,state:'counter',flags,week17:8,role17:6};
 const terms={...D.options20(w,t,p,flags),extend:false,goal28:0,buyout:900,releasePrice28:900,title28:8,adjust:true};
 const plan=T.counterPlan42(w,t,offer,{options20:terms});
 const [head,summary]=plan.split('Wijzigingen tegenover het tegenbod');
 assert.ok(summary);
 const changes=summary.split('</small>')[0];
 for(const item of ['per duel','per doelpunt','divisietitel','Afkoopsom','Cluboptie'])assert.ok(head.includes(item),item);
 for(const item of ['900.000','1.300.000','per doelpunt','Zonder cluboptie','Met loon'])assert.ok(changes.includes(item),item);
 for(const item of ['Tekengeld','Transfersom','per duel','divisietitel','Weekloon'])assert.ok(!changes.includes(item),item);
 assert.doesNotMatch(T.counterPlan42(w,t,offer,{options20:D.options20(w,t,p,flags)}),/Wijzigingen tegenover/);
});

test('35-06 · Bieden verplaatst nog geen geld. Termijnen, tekengeld, depot en latere rechten blijven apart',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,p=w.teams.c1.roster.at(-1),start=t.cash;
 const o={owner:'c1',id:p.id,years:2,bid:251,signing:17,state:'open',flags:{split:true,extra:31},sellOn:10,week17:8,role17:6,due:3};
 const show=q=>T.paymentLines49(w,t,q).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const first=show(o);
 assert.match(first,/Transfersom € 251.000 Eerste termijn € 126.000 Tekengeld € 17.000 Bij akkoord € 143.000/);
 assert.match(first,/Tweede termijn volgend seizoen € 125.000/);
 assert.match(first,/Alleen bij promotie € 31.000 Bij doorverkoop 10% van de winst/);
 assert.doesNotMatch(first,/Nu te betalen|depot/);
 const plain={...o,flags:{},sellOn:0};
 assert.doesNotMatch(show({...plain,owner:'free',bid:0}),/Transfersom|termijn|promotie/);
 w.day=163;
 assert.match(show({...plain,due:163}),/Bij akkoord in depot € 268.000/);
 assert.doesNotMatch(show({...plain,due:164}),/depot/);
 assert.match(show({...plain,due:164,state:'counter',ask:300}),/Bij akkoord in depot € 317.000/);
 w.day=164;
 assert.doesNotMatch(show({...plain,due:163}),/depot/);
 assert.equal(t.cash,start);
});

test('H-M13 · De speler vergelijkt een direct bedrag over dezelfde betaalweken als de kostenstaat van de club',()=>{
 for(const long16 of [false,true]){
  const w=C.createWorld('c0',23901),t=w.teams.c0;
  w.long16=long16;
  const end=long16?320:172;
  for(const day of [0,14,26,27,86,163,164,end-1,end]){
   w.day=day;
   for(const [route,p,source,purpose] of [
    ['verlenging',t.roster[0],t],['vrije speler',w.free[0],null],
    ['koop',w.teams.c1.roster[0],w.teams.c1],['voorcontract',w.teams.c1.roster[0],null,'expiry']
   ]){
    const q=D.proposal(w,t,p,source,3,5,purpose);
    const start=route==='koop'&&day>26&&day<164?164:day;
    const schedule=G.fixedSchedule(w,{...q,start,summer42:route==='voorcontract',weekly:12,fee:117});
    const weeks=schedule.wages/12;
    const value=D.package42(t,p,{...q,weekly:12,fee:117});
    const label=route+' op dag '+day+' van '+end;
    assert.ok(Math.abs(value.guarantee*weeks-117)<1e-8,label);
    assert.ok(Math.abs((q.reference42-q.weekly)*weeks-q.fee)<1e-8,label);
    const plain=D.package42(t,p,{...q,weekly:12+117/weeks,fee:0});
    assert.ok(Math.abs(value.score-plain.score)<1e-10,label);
   }
  }
 }
});
