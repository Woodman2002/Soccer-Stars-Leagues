import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};

// Read the same fragments as the career page, without adding a test API to the game.
const {world_career:C,world_finance:F,world_deals:D,ui_accounts:A,ui_shared:H,ui_desk:B,ui_tournament_panels:Y,ui_career:page}=
 await engine('ui/game.js','ui/team-picker.js',src=>src.replace('return {careerAction,getW,',
  "return {holding(world){w=world;return stakePanel22(me())},transfers(world){w=world;page15='Transfers';return finance15()},careerAction,getW,"));
const start=C.createWorld('c0',23901);
const sale='Verkoop toekomstige mediarechten';
const source='Investeerder of mediarechten';
function own(w,t){
 const z=D.owner21(w);
 z.active=t.id;
 z.portfolio[t.id]={pct:100,since:1,day:0,old:t.owner20};
}
test('Aandelen en transferoverzicht rekenen dezelfde depotbeweging, kosten en termijncorrectie',()=>{
 const w=structuredClone(start),t=w.teams.c0;
 own(w,t);
 for(const [deposit,net] of [[-.8,-5.052],[0,-4.252],[6,1.748]]){
  t.ledger={year:w.year,sales:4.5,signings:8.102,fees:.15,term20:-.5,depot14:deposit,
   result:3,entry:8,cup:2,prizes:13,gate:0,balance9:{profit:-1.3}};
  const before=JSON.stringify(t.ledger);
  const html=page.holding(w);
  assert.ok(html.includes('Transferkasstroom</span><strong>'+H.changeCash49(net)+'</strong>'),deposit);
  assert.ok(page.transfers(w).includes('Netto</span><b class="'+(net<0?'minus':'plus')+'">'+H.changeCash49(net)+'</b>'));
  assert.ok(html.includes('Prijzengeld</span><strong>'+H.cash(13)+'</strong>'));
  assert.ok(html.includes('Clubresultaat</span><strong>'+H.changeCash49(-1.3)+'</strong>'));
  assert.equal(JSON.stringify(t.ledger),before);
 }
});

test('Mediarechten hebben vóór en na afsluiting dezelfde naam en zijn geen aandeleninleg',()=>{
 const w=structuredClone(start),t=w.teams.c0;
 own(w,t);w.day=2;
 // Control only the terms of the offer. Let the actual decision post the advance.
 const a=t.media44={year:1,club:t.id,country:t.country,status:'held',pct:10,advance:100.123,
  lower:100,base:120,higher:140,until:10};
 const bank=t.cash;
 assert.ok(F.decideMedia44(w,t,true,F.mediaKey44(a)));
 assert.equal(t.cash,F.round9(bank+a.advance));
 assert.equal(F.snapshot9(w,t).funding,0);
 const entries=A.cashRows49(A.current49(t,w.year));
 assert.deepEqual(A.cashRows49(A.current49(t)),entries);
 assert.deepEqual(entries.filter(x=>x[0]===sale),[[sale,a.advance]]);
 assert.ok(!entries.some(x=>x[0]==='Investeerder'));
 assert.ok(B.reportHTML(w,t).includes(sale+'</td><td>'+H.changeCash49(a.advance)));
 t.ledger={...F.settlement(w,t),gate:0,prizes:0};
 F.closeBooks(t,1,w);
 const b=t.ledger;
 assert.equal(b.investor,a.advance);
 assert.ok(A.report(b).includes(sale));
 assert.ok(B.reportHTML(w,t,b).includes(sale));
 // The contract is still on the club in year two, but the advance belonged to year one.
 w.year=2;w.day=0;
 const legacy={...t,flows:{investor:a.advance}};
 assert.ok(A.cashRows49(A.current49(legacy,w.year)).some(x=>x[0]==='Investeerder'));
 assert.ok(!A.cashRows49(A.current49(legacy,w.year)).some(x=>x[0]===sale));
 for(const media44 of [{...a,status:'expired'},{...a,year:2},{...a,advance:a.advance+1}]){
  const old=A.report({...b,media44});
  assert.ok(old.includes('Investeerder</span>'));
  assert.ok(!old.includes(sale));
 }
});
test('Clubarchief en jaarboek benoemen alleen bewezen mediaontvangsten voor de juiste club en het juiste jaar',()=>{
 const w=structuredClone(start),id='c26',t=w.teams[id];
 const h={year:1,clubs:{},winners:{},reports:[],scores:[],unrankedMoney22:{[id]:[30,6,0,1,2,0,100]},profit44:{[id]:-5}};
 w.year=3;w.history=[h];
 const a={year:1,club:id,status:'signed',advance:100};
 const b={year:1,investor:100,media44:a};
 function check(label){
  const before=JSON.stringify([h,t]);
  const year=Y.archiveView(w,h.year,id),club=A.financesOf(w,t);
  assert.ok(year.includes(label+'</span><strong>'+H.cash(100)),label);
  assert.ok(club.includes(label+'</span><b class="plus">'+H.cash(100)),label);
  assert.ok(year.includes('Jaarresultaat</span><strong>'+H.cash(-5)));
  assert.equal(JSON.stringify([h,t]),before);
 }
 h.heritage42={[id]:{ledger:b}};check(sale);
 delete h.heritage42;t.ledger=b;check(sale);
 delete t.ledger;t.media44={...a,status:'settled'};check(sale);
 t.media44.year=2;check(source);
 delete t.media44;h.club='c1';h.finance={...b,media44:{...a,club:'c1'}};check(source);
 h.club=id;h.finance=b;check(sale);
 h.finance={year:1,investor:100};check('Investeerder');
 delete h.finance;check(source);
 h.clubs[id]={division:3,place:5,next:3,money:h.unrankedMoney22[id]};
 delete h.unrankedMoney22;
 t.ledger=b;check(sale);
});
