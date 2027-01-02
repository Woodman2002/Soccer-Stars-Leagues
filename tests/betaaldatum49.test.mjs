import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {world_finance:F,ui_accounts:A,ui_shared:UI,ui_transfer_terms:Forms}=await engine('ui/game.js','ui/month.js',
 source=>source.replace(/return \{([^{}\n]*\btransferReceipts49,)/,'return {cashLab42,$1'));
const w=oudeBeginstand(23901,'c93'),t=w.teams.c93;

test('Huidige, oude en lange speelseizoenen volgen de kalender bij een tekort',()=>{
 const risk={first:0,day:17,peak:1.999,without:0,extra:1.999};
 for(const [world,first,day] of [[w,'5 jul 2026','22 jul 2026'],
   [{...w,aug16:true},'5 aug 2026','22 aug 2026'],
   [{...w,long16:true},'5 jul 2026','21 mei 2027']]){
  const msg=A.payText44({...risk,day:world.long16?320:17},world);
  assert.ok(msg.includes(first)&&msg.includes(day),msg);
  assert.ok(msg.includes(UI.cash(risk.peak)));
  assert.match(msg,/Zonder deze keuze/);
  assert.doesNotMatch(msg,/Op dag|Vanaf dag|NaN|undefined/);
 }
 assert.equal(A.payText44(null,w),'');
});
test('Een bestaand tekort en het aandeel van het voorstel zijn aparte bedragen',()=>{
 const q={first:17,day:17,peak:2.543,extra:.001,without:2.542,reservedPay:.1};
 const msg=A.payText44(q,w);
 assert.equal(msg.split('22 jul 2026').length,2,msg);
 assert.ok(msg.includes(UI.cash(q.peak))&&msg.includes(UI.cash(q.extra)));
 assert.match(msg,/andere biedingen/);
 assert.doesNotMatch(msg,/Zonder deze keuze|,00/);
});
test('Betaalkalender toont de oorspronkelijke dag nul, standaarddag één, nieuwe jaargang en werkelijke bedragen',()=>{
 const world=structuredClone(w),team=world.teams[t.id];
 const bill=(name,year,day,amount)=>({name,year,day,to:team.id,from:'c0',amount});
 world.globe20.bills=[bill('Eind',2,1,1.3),bill('Later',1,undefined,.8),bill('Begin',1,0,.4)];
 const before=JSON.stringify(world.globe20.bills);
 const view=()=>A.cashLab42(world,team,F.commitment42(world,team));
 for(const [aug,month] of [[false,'jul'],[true,'aug']]){
  world.aug16=aug;
  const html=view(),entries=html.match(/<summary>Betaalkalender<\/summary>(.*?)<\/details>/s)?.[1];
  assert.ok(entries);
  const a=entries.indexOf('Begin<time>5 '+month+' 2026</time>'),b=entries.indexOf('Later<time>6 '+month+' 2026</time>'),c=entries.indexOf('Eind<time>6 jul 2027</time>');
  assert.ok(a>=0&&b>a&&c>b,entries);
  for(const x of world.globe20.bills)assert.ok(entries.includes(UI.cash(-x.amount)));
  assert.equal(JSON.stringify(world.globe20.bills),before);
 }
});
test('Bij huur met latere koop staat de termijn één keer op dezelfde datum in afspraak en kalender',()=>{
 const world=structuredClone(w),team=world.teams[t.id];
 const p=team.roster[0];
 world.aug16=true;
 world.globe20.bills=[];
 p.loan={owner:'c0',must28:false,option:3000,purchase42:{trigger:'games',games:3,deposit:1500,advance:0,later:750}};
 assert.match(Forms.inputs27(world),/Helft op 6 jul 2027/);
 const due=Forms.loanPurchase49(world,p,p.loan,false).rows;
 assert.deepEqual(due.slice(-2),[['Te betalen bij overname',750],['Termijn op 6 jul 2027',750]]);
 for(const bound of [false,true]){
  p.loan.must28=bound;p.loan.purchase42.met=bound;
  const html=A.instalments49(world,team);
  assert.equal(html.split('6 jul 2027').length,2);
  assert.equal(html.split(UI.cash(-750)).length,3);
  assert.equal(html.includes('Na 3 officiële duels'),!bound);
  assert.ok(html.includes('Bij overname'));
  assert.equal(html.includes('16 jan 2027'),bound);
  assert.equal(html.includes('Restant op 6 jul 2027'),!bound);
 }
 delete p.loan;
 world.globe20.bills.push({year:2,day:1,to:team.id,from:'c0',amount:750,name:p.name});
 const html=A.instalments49(world,team);
 assert.equal(html.split(UI.cash(-750)).length,2);
 assert.equal(html.split('6 jul 2027').length,2);
});
test('Een voorwaardelijke termijn verwijst bij beide clubs naar promotie van de koper',()=>{
 const first={id:'a',roster:[]},second={id:'b',roster:[]};
 const world={year:2,teams:{a:first,b:second},globe20:{bills:[{from:'a',to:'b',name:'J. <Test>',year:3,amount:12,conditional:true}]}};
 const seller=A.instalments49(world,first),buyer=A.instalments49(world,second);
 assert.ok(seller.includes('6 jul 2028</time><small>Bij promotie van de koper')&&seller.includes(UI.cash(12)));
 assert.ok(buyer.includes('6 jul 2028</time><small>Bij promotie')&&buyer.includes(UI.cash(-12)));
 assert.doesNotMatch(seller+buyer,/<Test>/);
});

test('Na de divisiewissel toont de betaalagenda alleen een werkelijk verdiende promotietermijn',()=>{
 const seller={id:'a',roster:[],division:0},buyer={id:'b',roster:[],division:2};
 const bill={from:'a',to:'b',name:'J. Junior',year:2,day:1,amount:157,conditional:true,base:2};
 const world={year:2,day:0,teams:{a:seller,b:buyer},globe20:{bills:[bill]}};
 for(const d of [2,3,1]){
  buyer.division=d;
  const before=JSON.stringify(world);
  for(const t of [seller,buyer]){
   const html=A.instalments49(world,t);
   assert.equal(F.billDue29(world,bill),d===1);
   if(d!==1)assert.equal(html,'');
   else{
    assert.match(html,/6 jul 2027/);
    assert.ok(html.includes(UI.cash(t===buyer?-157:157)));
    assert.ok(html.includes(t===buyer?'Promotie behaald':'Koper gepromoveerd'));
   }
  }
  assert.equal(JSON.stringify(world),before);
 }
});

test('Termijn voor een failliete verkoper blijft voor de koper een schuld aan de boedel',()=>{
 const team={id:'b',roster:[],division:1};
 const bill={from:'estate22',estate22:1,to:'b',name:'J. Junior',year:2,day:1,amount:157};
 const world={year:2,day:1,teams:{b:team},estates22:[{name:'West & Oost'}],globe20:{bills:[bill]}};
 assert.equal(F.dueNow42(world,team),157);
 const raw=JSON.stringify(world);
 const html=A.instalments49(world,team);
 assert.ok(html.includes(UI.cash(-157)));
 assert.match(html,/Boedel van West &amp; Oost/);
 assert.equal(JSON.stringify(world),raw);
});
