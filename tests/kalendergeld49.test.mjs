import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};

// Read the same events as the agenda and the month grid, before browser startup.
const {world_career:C,world_finance:F,world_deals:D,ui_accounts:A,ui_career:page}=
 await engine('ui/game.js','ui/team-picker.js',src=>
  src.replace('return {careerAction,getW,','return {agenda49(world,trainer){w=world;return calendarEvents28([],trainer)},careerAction,getW,')
     .replace(/return \{([^{}\n]*\btransferReceipts49,)/,'return {cashLab42,$1')
 );
const sample=C.createWorld('c0',23901);
const world=()=>structuredClone(sample);
const money=(w,trainer=false)=>page.agenda49(w,trainer).filter(e=>e.kind==='money');
const terms=(w,trainer=false)=>money(w,trainer).filter(e=>e.title.startsWith('Transfertermijn'));
const banks=(w,trainer=false)=>money(w,trainer).filter(e=>e.title.startsWith('Bank'));
const event=(e,day,route,n,link='go15:Geld:Overzicht')=>{
 assert.equal(e.day,day);
 assert.equal(e.status,route);
 assert.ok(e.title.includes(F.cash(n)),e.title);
 assert.ok(e.links.some(([a])=>a===link));
 assert.ok(!e.action);
};
const calendar=(w,t)=>A.cashLab42(w,t,F.commitment42(w,t))
 .match(/<summary>Betaalkalender<\/summary>(.*?)<\/details>/s)?.[1]||'';
function invoice(name,amount,extra={}){
 return {to:'c0',from:'c1',year:1,name,amount,...extra};
}
function owner(w){
 const o=w.teams.c95;
 o.owner20='Consortium';
 const price=D.shareQuote22(w,o,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,o,51,price);
 assert.equal(w.owner21.active,o.id);
 return o;
}

test('VID-25-01 · dag nul, standaarddag één, koper, verkoper en echte termijnboeking',()=>{
 const w=world(),{c0:t,c1:s}=w.teams;
 w.globe20.bills=[
  invoice('Later',89,{year:2,day:1}),invoice('Ontvangst',73,{to:s.id,from:t.id}),
  invoice('J. <Start>',81,{day:0}),invoice('Derden',555,{day:0,to:'c2',from:'c3'}),
 ];
 const before=JSON.stringify(w);
 const today=terms(w);
 assert.equal(today.length,2);
 event(today.find(x=>x.day===0),0,t.name+' → '+s.name,81);
 event(today.find(x=>x.day===1),1,s.name+' → '+t.name,73);
 assert.match(today.find(x=>x.day===0).summary,/J\. <Start>/);
 const html=calendar(w,t);
 assert.ok(html.includes('J. &lt;Start&gt;<time>5 jul 2026</time>'));
 assert.ok(html.includes('Ontvangst<time>6 jul 2026</time>'));
 assert.ok(html.includes('Later<time>6 jul 2027</time>'));
 assert.doesNotMatch(html,/Derden|<Start>/);
 for(const label of [t.name+' → '+s.name,s.name+' → '+t.name,F.cash(-81),F.cash(73),F.cash(-89)])assert.ok(html.includes(label),label);
 assert.equal(JSON.stringify(w),before);
 D.day20(w);
 assert.deepEqual([t.flows.term20,s.flows.term20],[-81,81]);
 assert.deepEqual(terms(w).map(e=>e.day),[1]);
 w.day=1;D.day20(w);
 assert.deepEqual([t.flows.term20,s.flows.term20],[-8,8]);
 assert.deepEqual(terms(w),[]);
 assert.deepEqual(w.globe20.bills.map(x=>x.name),['Later']);
});

test('VID-25-01 · promotie van de koper, vervallen voorwaarde, mogelijke bonus en boedel',()=>{
 const w=world(),t=w.teams.c0;
 w.estates22=[{name:'West & Oost'}];
 w.globe20.bills=[
  invoice('Vervallen',80,{base:t.division,conditional:true}),
  invoice('Promotie',90,{base:t.division+1,conditional:true}),
  invoice('Toekomst',100,{base:t.division+1,conditional:true,year:2}),
  invoice('Boedel',51,{from:'estate22',estate22:1,day:2})
 ];
 const rows=terms(w);
 assert.equal(rows.length,2);
 const first=rows.find(x=>x.day===1);
 event(first,1,t.name+' → '+w.teams.c1.name,90);
 assert.match(first.summary,/Promotie behaald/i);
 event(rows.find(x=>x.day===2),2,t.name+' → Boedel van West & Oost',51);
 const html=calendar(w,t);
 assert.doesNotMatch(html,/Vervallen/);
 assert.match(html,/Toekomst.*Bij promotie/s);
 assert.match(html,/Boedel van West &amp; Oost/);
 w.day=1;D.day20(w);
 assert.equal(t.flows.term20,-90);
 assert.equal(w.teams.c1.flows.term20,90);
 assert.deepEqual(terms(w).map(x=>x.day),[2]);
});

for(const [long,day,date] of [[false,172,'24 dec 2026'],[true,320,'21 jun 2027']]){
 test('VID-25-01 · aflossing, leenrente en roodstand sluiten aan bij de afrekening op '+date,()=>{
  const w=world(),t=w.teams.c0;
  w.long16=w.aug16=long;
  t.debt20=100;t.cash=-300;
  F.accrue10(w,t);
  const old=JSON.stringify(w),entries=banks(w);
  assert.equal(entries.length,1);
  const e=entries[0],name=t.name+' → bank';
  event(e,day,name,42.5);
  assert.match(e.title,/raming/i);
  const html=calendar(w,t);
  assert.ok(html.includes('<time>'+date+'</time>')&&html.includes(name)&&html.includes(F.cash(-42.5)));
  for(const [n,part] of [[25,'aflossing'],[5.5,'leenrente'],[12,'rente op roodstand']]){
   const label=F.cash(n)+' '+part;
   assert.ok(e.summary.includes(label)&&html.includes(label),label);
  }
  assert.equal(JSON.stringify(w),old);
  w.day=day;
  const overdraft=F.settlement(w,t).interest;
  F.financeYear10(w,t);
  assert.deepEqual([t.flows.principal20,t.flows.finance20,overdraft,t.debt20],[-25,-5.5,12,75]);
  assert.equal(overdraft-t.flows.principal20-t.flows.finance20,42.5);
  assert.deepEqual(banks(w),[]);
  assert.equal(A.bankLine49(w,t),null);
 });
}

test('VID-25-01 · alleen al opgebouwde rente blijft verschuldigd na volledige tussentijdse aflossing',()=>{
 const w=world(),t=w.teams.c0;
 assert.deepEqual(banks(w),[]);
 t.debt20=100;
 F.accrue10(w,t);
 w.day=86;F.accrue10(w,t);
 t.debt20=0;t.cash-=100;
 const [e]=banks(w);
 event(e,172,t.name+' → bank',2.75);
 assert.doesNotMatch(e.summary,/aflossing|roodstand/);
 assert.match(e.summary,/leenrente/);
 w.day=172;F.financeYear10(w,t);
 assert.equal(t.flows.finance20,-2.75);
 assert.deepEqual(banks(w),[]);
});

test('VID-25-01 · roodstand zonder lening, herstel in de loop van het seizoen en latere afrekening',()=>{
 const w=world(),t=w.teams.c0;
 t.cash=-300;
 F.accrue10(w,t);
 event(banks(w)[0],172,t.name+' → bank',12);
 w.day=43;F.accrue10(w,t);
 t.cash=100;
 const [e]=banks(w);
 event(e,172,t.name+' → bank',3);
 assert.doesNotMatch(e.summary,/aflossing|leenrente/);
 assert.match(e.summary,/roodstand/);
 w.day=172;
 assert.equal(F.settlement(w,t).interest,3);
 F.financeYear10(w,t);
 assert.deepEqual(banks(w),[]);
});

test('VID-25-01 · twee functies, gedeelde factuur één keer, twee gelijke betalingen blijven apart',()=>{
 const w=world(),o=owner(w),t=w.teams.c0,s=w.teams.c1;
 const link='office42:Geld:Overzicht';
 t.debt20=100;o.debt20=200;
 const shared=invoice('Gezamenlijk',66,{from:o.id,day:3});
 w.globe20.bills=[shared,invoice('Eerste',52,{to:o.id,day:6}),invoice('Tweede',52,{to:o.id,day:6})];
 const rows=terms(w);
 assert.equal(rows.length,3);
 event(rows.find(e=>e.day===3),3,t.name+' → '+o.name,66);
 const both=rows.filter(e=>e.day===6);
 assert.deepEqual(both.map(e=>e.summary).sort(),['Eerste','Tweede']);
 for(const e of both)event(e,6,o.name+' → '+s.name,52,link);
 const bank=banks(w);
 assert.equal(bank.length,2);
 event(bank.find(e=>e.status.startsWith(o.name)),172,o.name+' → bank',60,link);
 event(bank.find(e=>e.status.startsWith(t.name)),172,t.name+' → bank',30.5);
 assert.deepEqual(terms(w,true),[]);
 assert.deepEqual(banks(w,true),[]);
 assert.ok(money(w).some(e=>e.day===1&&e.title.includes('Licentiekosten')&&e.status===o.name+' → bond'));
 const salary=D.nextSalary10(w,w.private21.contract);
 event(money(w).find(e=>e.title.startsWith('Trainersloon')),salary.day,'Clubkas → privé',salary.amount,'go15:Trainer:Vermogen');
});

test('VID-25-01 · eigenaar zonder trainersbaan ziet precies de eigen financiering',()=>{
 const w=C.createWorld(null,123),o=owner(w);
 o.debt20=20;
 w.globe20.bills=[invoice('Van een ander',55),invoice('Van de eigenaar',99,{from:o.id,day:5})];
 assert.equal(terms(w).length,1);
 event(terms(w)[0],5,w.teams.c0.name+' → '+o.name,99,'office42:Geld:Overzicht');
 event(banks(w)[0],172,o.name+' → bank',7.1,'office42:Geld:Overzicht');
 assert.ok(!money(w).some(e=>e.title.startsWith('Trainersloon')));
 w.finished=true;
 assert.deepEqual(banks(w),[]);
 assert.deepEqual(terms(w),[]);
});
