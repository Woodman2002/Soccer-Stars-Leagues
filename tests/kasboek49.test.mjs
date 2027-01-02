import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_accounts:A,ui_desk:B,ui_shared:U,world_finance:F,world_career:C,world_loans:L,world_deals:D,ui_licensing:V,core_players:Q}=await engine('ui/game.js','ui/career.js');
const sample=C.createWorld('c0',23901);
function closed(year){
 const ledger={income:11.013,merit:3,transition:2,prizes:1.824,gate:3.721,payroll:5.007,operating:7.325,maintenance:.12,interest:.31,fine:0,
  balance9:{cash:11.518,buildings:4,deferred:0,owed:0,assets:15.518,equity:15.518,opening:14.001,profit:1.517}};
 const flows={catering37:.875,repairs37:-.765,depot14:-.8,coach21:-1.6,sponsor20:2.1,term20:-.5,projects:1.301,sales:3,signings:8.102,
  fixed11:11.013,playerPaid11:5.007,cup:1.824,merch9:.227,goods9:-.19,event9:-.223};
 const opening=10.001;
 const incoming=11013+3000+2000+1824+3721+875+2100+3000+227;
 const outgoing=5007+7325+120+310+765+800+1600+500+1301+8102+190+223;
 const t={ledger,flows,opening,cash:(10001+incoming-outgoing)/1000};
 F.closeBooks(t,year);
 assert.ok(ledger.other===0);
 return {ledger,incoming,outgoing};
}
test('25-02/10 · geboekte inkomsten, kosten, depot en loon geven hetzelfde saldo op scherm en in export',()=>{
 const w=structuredClone(sample),t=w.teams.c0,{ledger,incoming,outgoing}=closed(1);
 const html=B.reportHTML(w,t,ledger);
 assert.match(html,/Afgesloten boekjaar · S1/);
 for(const key of ['Horeca en hospitality','Incidenteel herstel','Gereserveerd in depot','Geboekt resultaat'])assert.ok(html.includes(key),key);
 assert.ok(!html.includes('Weekloon van de selectie'));
 assert.ok(!html.includes('Prognose tot de seizoensafsluiting'));
 const cashbook=A.cashRows49(ledger);
 const amounts=cashbook.filter(([label,n])=>n!=null).map(([label,n])=>Math.round(n*1000));
 assert.equal(amounts.filter(n=>n>0).reduce((a,b)=>a+b),incoming);
 assert.equal(amounts.filter(n=>n<0).reduce((a,b)=>a-b,0),outgoing);
 assert.equal(Math.round((ledger.closing-ledger.opening)*1000),incoming-outgoing);
 for(const [label,n] of cashbook){
  if(!n)continue;
  assert.ok(html.includes(label),label);assert.ok(A.report(ledger).includes(label),label);
  assert.ok(html.includes(U.cash(n)),label);
 }
});
test('25-10 / S-089 · selecteer op seizoen en club, herhaal zonder de lopende carrière te wijzigen',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.year=4;t.ledger=closed(3).ledger;
 const second=closed(2).ledger;
 w.history=[{year:3,club:'c0',finance:t.ledger},{year:2,club:'c0',finance:second},{year:1,club:'c1',finance:closed(1).ledger}];
 const before=JSON.stringify(w);
 assert.deepEqual(B.books49(w,t).map(b=>b.year),[3,2]);
 const signed=B.reportHTML(w,t,second);
 assert.ok(signed.includes('Afgesloten boekjaar · S2'));
 assert.ok(!signed.includes('Afgesloten boekjaar · S3'));
 assert.equal(signed,B.reportHTML(w,t,second));
 assert.equal(JSON.stringify(w),before);
 t.name='FC <Oranje & Blauw>';delete second.opening;delete second.payroll;
 const legacy=B.reportHTML(w,t,second);
 assert.ok(legacy.includes('FC &lt;Oranje &amp; Blauw&gt;'));
 assert.ok(legacy.includes('Onbekend'));
 assert.doesNotMatch(legacy,/NaN|undefined|Infinity|<Oranje/);
});
test('25-18 · geen min-nul, + en − voor mutaties, geen ongeldige bedragen, centen bij echte restbedragen',()=>{
 for(const n of [0,-0,1e-9,-1e-9])assert.equal(U.changeCash49(n),'€\u00a00');
 for(const n of [Infinity,NaN,null,undefined])assert.equal(U.changeCash49(n),'–');
 assert.equal(U.changeCash49(1234.567),'+€\u00a01.234.567');
 assert.equal(U.changeCash49(-1234.567),'−€\u00a01.234.567');
 assert.equal(U.changeCash49(.0005),'+€\u00a00,50');
});
test('S-091 en H-F15 · MVV deelt de maatregel, het gerapporteerde resultaat en de kas, nooit de betaalagenda van de club',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 t.cash=-3;t.roster.length=4;t.watch11={level:6,deadline:35};
 w.history=[{year:0,profit44:{c32:3.214}}];
 const before=JSON.stringify(w);
 const html=V.clubReport11(w,t),notice=V.notice(w,t);
 assert.match(html,/Openbaar clubrapport/);assert.match(html,/Transferverbod/);
 assert.match(html,/Resultaat boekjaar S0/);assert.match(html,/3\.214/);
 assert.match(A.financesOf(w,t),/toezicht11:club:c32/);
 for(const secret of ['Vaste ontvangsten','Termijnen die je nog kunt innen','zonder deelname','Eerste minstand','maximaal','Roodstand gedekt','Herstelmogelijkheden','Vooruitzichten','Bedragen en betaaldata','Toekomstige betalingen','Verwacht tekort','Tekort volgens de bank']){
  assert.ok(!(html+notice).includes(secret),secret);
 }
 assert.equal(JSON.stringify(w),before);
 // The same club's own trainer may inspect and act on the dates.
 const mine=C.createWorld('c32',23901),m=mine.teams.c32;
 m.cash=-3;m.roster.length=4;
 const own=V.clubReport11(mine,m);
 assert.match(own,/Eerste minstand/);assert.match(own,/zonder deelname .*met deelname/);
});
for(const side of [1,2])test('S-053 en 26-07 · '+(side===1?'verhuurder roept terug':'huurder beëindigt')+' met restitutie en boete',()=>{
 const w=structuredClone(sample),a=w.teams.c0,b=w.teams.c1,p=b.roster.at(-1),fee=8;
 const before=[a.cash,b.cash];
 w.day=1;p.contract=3;
 p.loan={owner:a.id,year:w.year,start:1,option:null,fee,share:1,pact27:{goal:90,rights:3,refund42:'half',penalty42:2,start:Q.overall(p),home:0}};
 a.cash+=fee;b.cash-=fee;
 D.recordDeal(w,p,a.id,b.id,fee,'Huur');
 const d=w.deals[0];w.day=60;
 assert.ok(L.end27(w,b,p,side));
 const original=JSON.stringify(w);
 for(const [club,sign,key,opening] of [[a,1,'sales',before[0]],[b,-1,'signings',before[1]]]){
  const route=B.transferLines49(w,club,w.deals).get(d);
  assert.deepEqual(route.parts.map(x=>x[1]),[fee*sign,-4*sign,(side===1?-2:2)*sign]);
  assert.equal(club.flows[key],4);
  assert.equal(route.parts[2][1],club.flows.term20);
  const split=B.transferSummary49(w,club,club.flows);
  assert.deepEqual(split[key].map(x=>x[1]),[fee*sign,-4*sign]);
  assert.equal(split[key].reduce((s,[,value])=>s+value,0),club.flows[key]*sign);
  assert.equal(route.parts.reduce((sum,x)=>sum+x[1],0),F.round9(club.cash-opening));
  const html=B.reportHTML(w,club);
  assert.match(html,/Terugbetaling huur/);assert.match(html,/Vergoeding via termijncorrecties/);
  assert.match(html,/Ontvangsten en uitgaven/);
 }
 assert.equal(JSON.stringify(w),original);
});
test('S-053 · doorverkooprecht blijft zichtbaar voor de ontvanger, de koper en de verkoper',()=>{
 const w=structuredClone(sample),d={year:1,day:1,id:'p',from:'c0',to:'c1',beneficiary:'c2',type:'Transfer',share:15,fee:90};
 const parts=['c0','c1','c2'].map(id=>B.transferLines49(w,w.teams[id],[d]).get(d).parts[0][1]);
 assert.deepEqual(parts,[75,-90,15]);assert.equal(parts.reduce((a,b)=>a+b),0);
 const buyback={...d,beneficiary:d.to,fee:9,share:.5};
 const buyer=B.transferLines49(w,w.teams.c1,[buyback]).get(buyback).parts;
 const seller=B.transferLines49(w,w.teams.c0,[buyback]).get(buyback).parts;
 assert.deepEqual(buyer,[['Aankoop en huur',-9],['Verkoop en verhuur',.5]]);
 assert.deepEqual(seller,[['Verkoop en verhuur',8.5]]);
 assert.equal([...buyer,...seller].reduce((total,[,n])=>total+n,0),0);
});
test('426 en 25-17 · vier weken via bestaande meetpunten. Een privéstorting vergroot de kas maar niet het resultaat',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=0;F.saleDay9(w);
 const first=F.snapshot9(w,t);
 D.post20(t,'ownerCapital21',10.001);
 for(let day=1;day<=28;day++){w.day=day;F.saleDay9(w);D.careerDay21(w)}
 const last=F.snapshot9(w,t),before=JSON.stringify(w);
 const periods=A.months49(w,t);
 assert.deepEqual(periods.map(x=>x.day),[0,28]);
 const [[,bank],[,equity],[,change],[,result]]=periods[1].rows;
 assert.equal(bank,last.cash);assert.equal(equity,last.equity);
 assert.equal(change,F.round9(last.cash-first.cash));
 assert.equal(result,F.round9(last.equity-first.equity-10.001));
 const booked=A.cashRows49(A.current49(t)).reduce((sum,[,n])=>sum+n,0);
 assert.equal(F.round9(booked),F.round9(t.cash-t.opening));
 const html=B.reportHTML(w,t);
 assert.ok(html.includes('Vierwekenoverzicht · Dag 28'));
 assert.ok(html.includes(U.changeCash49(result)));
 assert.equal(JSON.stringify(w),before);
 t.period9.balances[0]=null;
 assert.equal(A.months49(w,t)[0].rows[2][1],null);
 assert.equal(A.months49(w,t)[0].rows[3][1],null);
 assert.equal(A.months49({...w,year:2},t).length,0);
 console.log('Vier weken',first.cash,last.cash,change,result,'inleg',10.001);
});

test('26-07 · Verkoop, winstdeel, aankoop en huur per richting apart, ook als niet alle oude regels beschikbaar zijn',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 const deal={year:w.year,day:1,id:'p',from:'c0',to:'c1',beneficiary:'c2',type:'Transfer',share:15,fee:90};
 const list=[deal,{...deal,id:'p2',from:'c1',to:'c0',beneficiary:'c0',fee:9,share:.5},
  {year:w.year,day:2,id:'p3',from:'c0',to:'c2',type:'Verhuur',fee:2.5},
  {year:w.year,day:3,id:'p4',from:'c2',to:'c0',type:'Huur',fee:8},
  {...deal,year:w.year-1,fee:187}];
 w.deals=list;
 const raw=JSON.stringify(w);
 const source={sales:78,signings:17};
 const split=B.transferSummary49(w,t,source);
 assert.deepEqual(split.sales,[['Spelers verkocht',90],['Winstdeel afgedragen',-15],['Winstdeel ontvangen',.5],['Spelers verhuurd',2.5]]);
 assert.deepEqual(split.signings,[['Spelers gekocht',-9],['Spelers gehuurd',-8]]);
 for(const [key,value] of [['sales',78],['signings',-17]])
  assert.equal(split[key].reduce((s,[,v])=>s+v,0),value);
 // Missing a single euro in a historic record invalidates only its own breakdown.
 const partial=B.transferSummary49(w,t,{...source,sales:78.001});
 assert.equal(partial.sales,null);
 assert.deepEqual(partial.signings,split.signings);
 assert.equal(JSON.stringify(w),raw);
});
